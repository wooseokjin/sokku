<?php
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function out($data,$status=200){
    http_response_code($status);
    echo json_encode($data);
    exit;
}
function fail($status=400,$code=''){out(['error'=>true,'code'=>$code],$status);}
// 횟수 제한. 실패해도 센 값이 남도록 따로 저장한다.
function limit($name,$max,$span){
    global $db;
    $k=hash('sha256',$name);
    $db->beginTransaction();
    run('DELETE FROM limits WHERE expiry<=?',[time()]);
    run('INSERT OR IGNORE INTO limits VALUES(?,0,?)',[$k,time()+$span]);
    run('UPDATE limits SET num=num+1 WHERE k=?',[$k]);
    $num=(int)run('SELECT num FROM limits WHERE k=?',[$k])->fetchColumn();
    $db->commit();
    if($num>$max)fail(429);
}
function cookie($token,$life=31536000){
    setcookie('bg_owner',$token,['expires'=>time()+$life,'path'=>rtrim(dirname($_SERVER['SCRIPT_NAME']),'/').'/','secure'=>!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off','httponly'=>true,'samesite'=>'Lax']);
}
// 이 방을 연 기기를 하나 더 등록한다. 비밀번호를 바꾸면 다른 기기는 모두 내보낸다.
function enter($id,$only=false){
    $token=bin2hex(random_bytes(32));
    if($only){
        run('DELETE FROM sessions WHERE id=?',[$id]);
        run('UPDATE rooms SET owner=? WHERE id=?',[hash('sha256',random_bytes(32)),$id]);
    }
    run('DELETE FROM sessions WHERE expiry<=?',[time()]);
    run('INSERT INTO sessions VALUES(?,?,?)',[hash('sha256',$token),$id,time()+31536000]);
    return $token;
}
function nick($n){return is_string($n)&&trim($n)!==''&&preg_match('/^[^\p{Cc}]{1,10}$/uD',$n);}
function run($sql,$args=[]){
    global $db;
    $s=$db->prepare($sql);
    $s->execute($args);
    return $s;
}
if($_SERVER['REQUEST_METHOD']!=='POST'||($_SERVER['HTTP_X_BANGGEUT']??'')!=='1')fail(403);
$p=json_decode(file_get_contents('php://input',false,null,0,2049),true);
if(!is_array($p))fail();
$op=$p['op']??'';
$n=$p['n']??'';
$id=$p['id']??'';
$token=$_COOKIE['bg_owner']??'';
if(!is_string($token))fail();
try{
    // 준비가 덜 된 서버는 번호로 알려 준다. S1 PDO_SQLite 없음, F1 비공개 폴더 없음, F2 폴더에 쓸 수 없음, S2 DB 오류. 경로는 내보내지 않는다.
    if(!in_array('sqlite',PDO::getAvailableDrivers(),true))fail(503,'S1');
    $root=realpath($_SERVER['DOCUMENT_ROOT']);
    if(!$root || dirname($root)===$root)fail(503,'F1');
    $dir=dirname($root).'/banggeut-private';
    if(!is_dir($dir)&&!@mkdir($dir,0700)&&!is_dir($dir))fail(503,'F1');
    if(!is_writable($dir))fail(503,'F2');
    $new=!is_file($dir.'/rooms.sqlite');
    $db=new PDO('sqlite:'.$dir.'/rooms.sqlite',null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $db->exec('PRAGMA busy_timeout=4000;
      CREATE TABLE IF NOT EXISTS rooms(id TEXT PRIMARY KEY,owner TEXT UNIQUE,name TEXT,look INTEGER);
      CREATE TABLE IF NOT EXISTS visits(seq INTEGER PRIMARY KEY,id TEXT,n TEXT,a TEXT,at INTEGER);
      CREATE INDEX IF NOT EXISTS visits_room ON visits(id,seq);
      CREATE TABLE IF NOT EXISTS limits(k TEXT PRIMARY KEY,num INTEGER,expiry INTEGER);
      CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY,login TEXT UNIQUE,pass TEXT);
      CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,id TEXT,expiry INTEGER);
      CREATE TABLE IF NOT EXISTS seen(id TEXT PRIMARY KEY,seq INTEGER)');
    if($new)@chmod($dir.'/rooms.sqlite',0600); // 폴더를 707로 열어도 DB 파일은 PHP 계정만 읽는다
    $me=hash('sha256',$token);
    $mine=run('SELECT id,name,look FROM rooms WHERE owner=? OR id=(SELECT id FROM sessions WHERE token=? AND expiry>?)',[$me,$me,time()])->fetch(PDO::FETCH_ASSOC);
    $login=$mine?run('SELECT login FROM accounts WHERE id=?',[$mine['id']])->fetchColumn():false;
    if($op==='mine'){
        if(!$mine)out(['mine'=>null,'records'=>[]]);
        $rows=run('SELECT seq,n,a,at FROM visits WHERE id=? ORDER BY seq',[$mine['id']])->fetchAll(PDO::FETCH_ASSOC);
        date_default_timezone_set('Asia/Seoul');
        foreach($rows as &$row)$row['time']=date('m/d H:i',$row['at']);
        out(['mine'=>$mine,'records'=>$rows,'seen'=>(int)run('SELECT seq FROM seen WHERE id=?',[$mine['id']])->fetchColumn(),'login'=>$login?:null]);
    }
    if($op==='seen'){
        if(!$mine||!is_int($p['seq']??null))fail();
        $top=(int)run('SELECT MAX(seq) FROM visits WHERE id=?',[$mine['id']])->fetchColumn();
        $old=(int)run('SELECT seq FROM seen WHERE id=?',[$mine['id']])->fetchColumn();
        run('INSERT OR REPLACE INTO seen VALUES(?,?)',[$mine['id'],max($old,min($p['seq'],$top))]);
        out(['ok'=>true]);
    }
    // 아이디와 비밀번호로 내 방 지키기. 이메일은 받지 않는다.
    if($op==='protect'||$op==='login'){
        $user=$p['user']??'';$pass=$p['pass']??'';
        if(!is_string($user)||!is_string($pass))fail();
        $user=strtolower($user);
        if($op==='protect'){
            if(!$mine)fail(403);
            if($login)$user=$login;
            if(!preg_match('/^[a-z0-9]{4,16}$/D',$user))fail(400,'user');
            if(strlen($pass)<6||strlen($pass)>72||$pass===$user)fail(400,'pass');
            limit('protect'.$_SERVER['REMOTE_ADDR'],20,3600);
            $hash=password_hash($pass,PASSWORD_DEFAULT);
            $db->beginTransaction();
            run('INSERT OR IGNORE INTO accounts VALUES(?,?,?)',[$mine['id'],$user,$hash]);
            // 다른 방이 쓰는 아이디면 위에서 들어가지 않아 여기서 걸린다.
            if(run('SELECT login FROM accounts WHERE id=?',[$mine['id']])->fetchColumn()!==$user){$db->rollBack();fail(409,'taken');}
            run('UPDATE accounts SET pass=? WHERE id=?',[$hash,$mine['id']]);
            $new=enter($mine['id'],true);
            $db->commit();
            cookie($new);
            out(['login'=>$user]);
        }
        // 지키지 않은 방을 가진 브라우저가 다른 방으로 들어가면 그 방을 영영 잃는다.
        if($mine&&!$login)fail(409,'unsafe');
        limit('login'.$_SERVER['REMOTE_ADDR'],30,600);
        limit('login'.$_SERVER['REMOTE_ADDR'].'|'.$user,8,600);
        limit('login|'.$user,60,3600);
        $row=run('SELECT id,pass FROM accounts WHERE login=?',[$user])->fetch(PDO::FETCH_ASSOC);
        // 없는 아이디도 같은 시간이 걸리고 같은 말을 듣는다.
        if(!password_verify($pass,$row?$row['pass']:'$2y$10$abcdefghijklmnopqrstuuMPSrzmJgFTXqXnKzT6w9mCkZFlCRE6e')||!$row)fail(401,'login');
        $db->beginTransaction();
        $new=enter($row['id']);
        $db->commit();
        cookie($new);
        out(['ok'=>true]);
    }
    if($op==='leave'){
        if(!$mine||!$login)fail(409,'unsafe');
        run('DELETE FROM sessions WHERE token=?',[$me]);
        run('UPDATE rooms SET owner=? WHERE owner=?',[hash('sha256',random_bytes(32)),$me]);
        cookie('',-3600);
        out(['ok'=>true]);
    }
    if($op==='create'&&$mine)out($mine);
    if($op==='visit'||$op==='view'){
        if(!is_string($id)||!preg_match('/^[a-f0-9]{32}$/D',$id))fail();
        $room=run('SELECT id,name,look FROM rooms WHERE id=?',[$id])->fetch(PDO::FETCH_ASSOC);
        if(!$room)fail(404);
        // 방문객에게는 남은 흔적만 준다. 누가 언제 했는지는 주인의 CCTV에만 있다.
        if($op==='view')out(['room'=>$room,'hasMine'=>(bool)$mine,'nick'=>$mine?$mine['name']:'','marks'=>run('SELECT a FROM visits WHERE id=? ORDER BY seq',[$id])->fetchAll(PDO::FETCH_COLUMN)]);
        if(!in_array($p['a']??'', ['rock','dog','snack','poop','gift','clean'],true))fail();
    }elseif($op!=='create'||!is_int($p['look']??null)||$p['look']<0||$p['look']>4)fail();
    if(!nick($n))fail();
    limit($op.$_SERVER['REMOTE_ADDR'],$op==='create'?30:60,$op==='create'?3600:60);
    $db->beginTransaction();
    if($op==='create'){
        $id=bin2hex(random_bytes(16));
        $token=bin2hex(random_bytes(32));
        run('INSERT INTO rooms VALUES(?,?,?,?)',[$id,hash('sha256',$token),$n,$p['look']]);
        $db->commit();
        cookie($token);
        out(['id'=>$id]);
    }
    run('INSERT INTO visits(id,n,a,at) VALUES(?,?,?,?)',[$id,$n,$p['a'],time()]);
    run('DELETE FROM visits WHERE id=? AND seq NOT IN (SELECT seq FROM visits WHERE id=? ORDER BY seq DESC LIMIT 40)',[$id,$id]);
    $db->commit();
    out(['ok'=>true]);
}catch(Throwable $e){error_log('sokku: '.$e->getMessage());fail(503,'S2');}
