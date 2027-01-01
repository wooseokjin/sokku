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
// 모습은 숫자 여섯 개. 부품 수는 maker.js와 같아야 한다(check-server.mjs가 비교).
const PARTS=[20,20,12,26,26,6];
const TRICKS=['rock','dog','snack','poop','gift','clean'];
// 창밖 동네. 이름은 places.js와 같아야 한다.
const REGIONS=['sea','city','country','snow'];
const LOOKS=[[1,0,0,9,1,0],[2,1,1,14,4,0],[11,3,1,7,0,1],[4,4,1,8,15,0],[6,19,1,9,2,0]];
function look($a){
    if(!is_array($a)||count($a)!==6)return false;
    foreach(PARTS as $i=>$n)if(!is_int($a[$i]??null)||$a[$i]<0||$a[$i]>=$n)return false;
    return true;
}
// 예전 방에는 다섯 모습 가운데 번호 하나만 저장돼 있다.
function shape($v){
    if($v===null)return null;
    $a=array_map('intval',explode(',',(string)$v));
    return look($a)?$a:(LOOKS[(int)$v]??LOOKS[0]);
}
function region($v){if(!in_array($v,REGIONS,true))fail();return $v;}
function decor($v){if(!is_string($v)||!preg_match('/^[0-3]{5}$/D',$v))fail();return $v;}
// 침대·책상·동물 번호 및 두 가구의 중심 하단 좌표
const DEFAULT_LAYOUT=[0,0,0,169,233,31,233];
function layout($v){
    if(!is_array($v)||array_keys($v)!==range(0,6))fail();
    foreach($v as $n)if(!is_int($n))fail();
    [$bed,$desk,$pet,$x,$y,$u,$z]=$v;
    if(min($bed,$desk,$pet)<0||max($bed,$desk,$pet)>2||min($x,$u)<31||max($x,$u)>169||min($y,$z)<200||max($y,$z)>280)fail();
    if(abs($x-$u)<64&&abs($y-$z)<64)fail();
    return implode(',',$v);
}
function words($t,$min){
    if(!is_string($t)||!preg_match('/^[^\p{Cc}]{'.$min.',60}$/uD',$t)||($min&&trim($t)===''))fail(400,'text');
    return trim($t);
}
function notes($id){
    $out=[];
    foreach(run('SELECT seq,n,look,t,at,reply,a FROM notes WHERE id=? ORDER BY seq',[$id])->fetchAll(PDO::FETCH_ASSOC) as $v)
        $out[]=['seq'=>(int)$v['seq'],'n'=>$v['n'],'look'=>shape($v['look']),'t'=>$v['t'],'day'=>date('n/j',$v['at']),'reply'=>$v['reply'],'a'=>$v['a']];
    return $out;
}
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
date_default_timezone_set('Asia/Seoul');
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
    if((int)$db->query('PRAGMA user_version')->fetchColumn()<1){
        // 예전 DB에 방문객 모습 칸과 방명록을 더한다. 동시에 들어와 이미 더해졌으면 지나간다.
        try{$db->exec('ALTER TABLE visits ADD COLUMN look TEXT');}catch(PDOException $e){if(strpos($e->getMessage(),'duplicate')===false)throw $e;}
        $db->exec('CREATE TABLE IF NOT EXISTS notes(seq INTEGER PRIMARY KEY AUTOINCREMENT,id TEXT,n TEXT,look TEXT,t TEXT,at INTEGER,reply TEXT,pin TEXT);
          CREATE INDEX IF NOT EXISTS notes_room ON notes(id,seq);
          PRAGMA user_version=1');
    }
    if((int)$db->query('PRAGMA user_version')->fetchColumn()<2){
        // 예전 방은 모두 바다마을에서 시작한다.
        try{$db->exec("ALTER TABLE rooms ADD COLUMN region TEXT DEFAULT 'sea'");}catch(PDOException $e){if(strpos($e->getMessage(),'duplicate')===false)throw $e;}
        $db->exec('PRAGMA user_version=2');
    }
    if((int)$db->query('PRAGMA user_version')->fetchColumn()<3){
        // 장난 뒤에 쓴 방명록의 꼬리표. 예전 글과 그냥 쓴 글은 비어 있다.
        try{$db->exec('ALTER TABLE notes ADD COLUMN a TEXT');}catch(PDOException $e){if(strpos($e->getMessage(),'duplicate')===false)throw $e;}
        $db->exec('PRAGMA user_version=3');
    }
    if((int)$db->query('PRAGMA user_version')->fetchColumn()<4){
        try{$db->exec("ALTER TABLE rooms ADD COLUMN decor TEXT NOT NULL DEFAULT '00000'");}catch(PDOException $e){if(strpos($e->getMessage(),'duplicate')===false)throw $e;}
        $db->exec('PRAGMA user_version=4');
    }
    if((int)$db->query('PRAGMA user_version')->fetchColumn()<5){
        try{$db->exec("ALTER TABLE rooms ADD COLUMN layout TEXT NOT NULL DEFAULT '0,0,0,169,233,31,233'");}catch(PDOException $e){if(strpos($e->getMessage(),'duplicate')===false)throw $e;}
        $db->exec('PRAGMA user_version=5');
    }
    if($new)@chmod($dir.'/rooms.sqlite',0600); // 폴더를 707로 열어도 DB 파일은 PHP 계정만 읽는다
    $me=hash('sha256',$token);
    $mine=run('SELECT id,name,look,region,decor,layout FROM rooms WHERE owner=? OR id=(SELECT id FROM sessions WHERE token=? AND expiry>?)',[$me,$me,time()])->fetch(PDO::FETCH_ASSOC);
    if($mine){$mine['look']=shape($mine['look']);$mine['layout']=array_map('intval',explode(',',$mine['layout']));}
    $login=$mine?run('SELECT login FROM accounts WHERE id=?',[$mine['id']])->fetchColumn():false;
    if($op==='mine'){
        if(!$mine)out(['mine'=>null,'records'=>[]]);
        $rows=run('SELECT seq,n,a,at,look FROM visits WHERE id=? ORDER BY seq',[$mine['id']])->fetchAll(PDO::FETCH_ASSOC);
        foreach($rows as &$row){$row['time']=date('m/d H:i',$row['at']);$row['look']=shape($row['look']);$row['seq']=(int)$row['seq'];}
        out(['mine'=>$mine,'records'=>$rows,'seen'=>(int)run('SELECT seq FROM seen WHERE id=?',[$mine['id']])->fetchColumn(),'login'=>$login?:null,'notes'=>notes($mine['id']),'seenNote'=>(int)run('SELECT seq FROM seen WHERE id=?',[$mine['id'].':note'])->fetchColumn()]);
    }
    if($op==='seen'){
        $book=isset($p['note']);$to=$p[$book?'note':'seq']??null;
        if(!$mine||!is_int($to))fail();
        $k=$mine['id'].($book?':note':'');
        $top=(int)run('SELECT MAX(seq) FROM '.($book?'notes':'visits').' WHERE id=?',[$mine['id']])->fetchColumn();
        $old=(int)run('SELECT seq FROM seen WHERE id=?',[$k])->fetchColumn();
        run('INSERT OR REPLACE INTO seen VALUES(?,?)',[$k,max($old,min($to,$top))]);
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
    if($op==='answer'){
        if(!$mine||!is_int($p['seq']??null))fail();
        run('UPDATE notes SET reply=? WHERE seq=? AND id=?',[words($p['t']??null,0),$p['seq'],$mine['id']]);
        out(['notes'=>notes($mine['id'])]);
    }
    // 떼기: 방 주인은 모두, 쓴 사람은 받은 열쇠로 자기 것만.
    if($op==='peel'){
        if(!is_int($p['seq']??null)||!is_string($id)||!is_string($p['pin']??null))fail();
        if($mine&&$mine['id']===$id)run('DELETE FROM notes WHERE seq=? AND id=?',[$p['seq'],$id]);
        elseif(!run('DELETE FROM notes WHERE seq=? AND id=? AND pin=?',[$p['seq'],$id,hash('sha256',$p['pin'])])->rowCount())fail(403);
        out(['notes'=>notes($id)]);
    }
    if($op==='wear'){
        if(!$mine||!nick($n)||!look($p['look']??null))fail();
        run('UPDATE rooms SET name=?,look=?,region=?,decor=?,layout=? WHERE id=?',[$n,implode(',',$p['look']),region($p['region']??$mine['region']),decor($p['decor']??$mine['decor']),layout($p['layout']??$mine['layout']),$mine['id']]);
        out(['ok'=>true]);
    }
    if($op==='visit'||$op==='view'||$op==='note'){
        if(!is_string($id)||!preg_match('/^[a-f0-9]{32}$/D',$id))fail();
        $room=run('SELECT id,name,look,region,decor,layout FROM rooms WHERE id=?',[$id])->fetch(PDO::FETCH_ASSOC);
        if(!$room)fail(404);
        $room['look']=shape($room['look']);
        $room['layout']=array_map('intval',explode(',',$room['layout']));
        // 방문객에게는 남은 흔적만 준다. 누가 언제 했는지는 주인의 CCTV에만 있다.
        if($op==='view')out(['room'=>$room,'hasMine'=>(bool)$mine,'nick'=>$mine?$mine['name']:'','look'=>$mine?$mine['look']:null,'notes'=>notes($id),'marks'=>run('SELECT a FROM visits WHERE id=? ORDER BY seq',[$id])->fetchAll(PDO::FETCH_COLUMN)]);
        if($op==='note')$text=words($p['t']??null,1);
        if(($op==='visit'||isset($p['a']))&&!in_array($p['a']??'',TRICKS,true))fail();
    }elseif($op!=='create'||!look($p['look']??null))fail();
    if(!nick($n))fail();
    if($op==='create')$region=region($p['region']??'sea');
    limit($op.$_SERVER['REMOTE_ADDR'],['create'=>30,'visit'=>60,'note'=>10][$op],$op==='create'?3600:60);
    $db->beginTransaction();
    if($op==='create'){
        $id=bin2hex(random_bytes(16));
        $token=bin2hex(random_bytes(32));
        run('INSERT INTO rooms(id,owner,name,look,region,decor,layout) VALUES(?,?,?,?,?,?,?)',[$id,hash('sha256',$token),$n,implode(',',$p['look']),$region,decor($p['decor']??'00000'),layout($p['layout']??DEFAULT_LAYOUT)]);
        $db->commit();
        cookie($token);
        out(['id'=>$id]);
    }
    // 내 방이 있는 손님은 내 미니미로 온다.
    $as=$mine?implode(',',$mine['look']):(look($p['look']??null)?implode(',',$p['look']):null);
    run('INSERT INTO visits(id,n,a,at,look) VALUES(?,?,?,?,?)',[$id,$n,$op==='note'?'note':$p['a'],time(),$as]);
    run('DELETE FROM visits WHERE id=? AND seq NOT IN (SELECT seq FROM visits WHERE id=? ORDER BY seq DESC LIMIT 40)',[$id,$id]);
    if($op==='note'){
        $pin=bin2hex(random_bytes(12));
        run('INSERT INTO notes(id,n,look,t,at,reply,pin,a) VALUES(?,?,?,?,?,?,?,?)',[$id,$n,$as,$text,time(),'',hash('sha256',$pin),$p['a']??null]);
        $seq=(int)$db->lastInsertId();
        run('DELETE FROM notes WHERE id=? AND seq NOT IN (SELECT seq FROM notes WHERE id=? ORDER BY seq DESC LIMIT 100)',[$id,$id]);
        $db->commit();
        out(['seq'=>$seq,'pin'=>$pin,'notes'=>notes($id)]);
    }
    $db->commit();
    out(['ok'=>true]);
}catch(Throwable $e){error_log('sokku: '.$e->getMessage());fail(503,'S2');}
