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
function cookie($token,$life=31536000,$name='bg_owner'){
    setcookie($name,$token,['expires'=>time()+$life,'path'=>rtrim(dirname($_SERVER['SCRIPT_NAME']),'/').'/','secure'=>!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off','httponly'=>true,'samesite'=>'Lax']);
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
// 소품 다섯 개의 위치와 방향을 저장한다. 0은 보관 중이며 같은 자리를 공유할 수 없다.
function props($v){
    if(!is_array($v)||array_keys($v)!==range(0,4))fail();
    $used=[];
    foreach($v as $n){
        if(!is_int($n)||$n<0||$n>19||$n===10)fail();
        if(!$n)continue;
        if(isset($used[$n%10]))fail();
        $used[$n%10]=true;
    }
    return implode(',',$v);
}
// 배치 정보가 없는 기존 방은 예전 가구 좌표와 소품 번호로 표시한다.
function placement($v){
    if(!is_array($v))fail();
    $sizes=['bed'=>30,'desk'=>31,'chair'=>16,'shelf'=>15,'lamp'=>9,'plant'=>8,'guitar'=>7,'fridge'=>12,'chest'=>18,'rock'=>10];
    foreach($v as $key=>$pos){
        if(in_array($key,['curtain','rug','pet','pictures','lights','wallGuitar'],true)){
            if($pos!==true)fail();
            continue;
        }
        if(!isset($sizes[$key])||!is_array($pos)||array_keys($pos)!==[0,1,2])fail();
        [$x,$y,$flip]=$pos;
        if(!is_int($x)||!is_int($y)||!in_array($flip,[0,1],true))fail();
        // 이전 버전에서 놓을 수 있었던 가장자리 좌표도 다시 저장할 수 있다.
        if($key==='fridge'&&$x===19&&$y===224)continue;
        if($key==='chest'&&$x===173&&$y===212)continue;
        $limit=in_array($key,['bed','desk'],true)?220:(96-$sizes[$key])*3;
        if(abs($x-100)*3+abs($y-219)*5>$limit)fail();
    }
    return json_encode((object)$v);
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
    if((int)$db->query('PRAGMA user_version')->fetchColumn()<6){
        try{$db->exec("ALTER TABLE rooms ADD COLUMN props TEXT NOT NULL DEFAULT '1,0,0,0,0'");}catch(PDOException $e){if(strpos($e->getMessage(),'duplicate')===false)throw $e;}
        $db->exec('PRAGMA user_version=6');
    }
    if((int)$db->query('PRAGMA user_version')->fetchColumn()<7){
        try{$db->exec("ALTER TABLE rooms ADD COLUMN placement TEXT");}catch(PDOException $e){if(strpos($e->getMessage(),'duplicate')===false)throw $e;}
        $db->exec('PRAGMA user_version=7');
    }
    if($new)@chmod($dir.'/rooms.sqlite',0600); // 폴더를 707로 열어도 DB 파일은 PHP 계정만 읽는다
    $me=hash('sha256',$token);
    // 방을 만들기 전에도 회원 세션은 유지한다. 공개 응답에는 아이디를 싣지 않는다.
    $mine=run('SELECT r.id,r.name,r.look,r.region,r.decor,r.layout,r.props,r.placement,a.login
        FROM rooms r LEFT JOIN accounts a ON a.id=r.id
        WHERE r.owner=? OR r.id=(SELECT id FROM sessions WHERE token=? AND expiry>?)',[$me,$me,time()])->fetch(PDO::FETCH_ASSOC);
    $login=$mine['login']??null;
    if($mine){
        unset($mine['login']);
        $mine['look']=shape($mine['look']);
        $mine['layout']=array_map('intval',explode(',',$mine['layout']));
        $mine['props']=array_map('intval',explode(',',$mine['props']));
        if($mine['placement']!==null)$mine['placement']=json_decode($mine['placement']);
    }
    $account=$mine['id']??null;
    if(!$mine){
        $member=run('SELECT a.id,a.login FROM sessions s JOIN accounts a ON a.id=s.id WHERE s.token=? AND s.expiry>?',[$me,time()])->fetch(PDO::FETCH_ASSOC);
        $account=$member['id']??null;
        $login=$member['login']??null;
    }
    // 이 브라우저에서 로그인 전에 쓰던 게스트 방만 복원할 수 있다.
    $saved=$_COOKIE['bg_guest']??'';
    $resume=!$account&&is_string($saved)&&$saved!==''&&run('SELECT 1 FROM rooms r WHERE owner=? AND NOT EXISTS (SELECT 1 FROM accounts WHERE id=r.id)',[hash('sha256',$saved)])->fetchColumn();
    if($op==='resume'){
        if(!$resume)fail(409,'changed');
        cookie($saved);
        out(['ok'=>true]);
    }
    if($op==='mine'){
        if(!$mine)out(['mine'=>null,'records'=>[],'login'=>$login,'account'=>$account,'resume'=>$resume]);
        $rows=run('SELECT seq,n,a,at,look FROM visits WHERE id=? ORDER BY seq',[$mine['id']])->fetchAll(PDO::FETCH_ASSOC);
        foreach($rows as &$row){$row['time']=date('m/d H:i',$row['at']);$row['look']=shape($row['look']);$row['seq']=(int)$row['seq'];}
        out(['mine'=>$mine,'records'=>$rows,'seen'=>(int)run('SELECT seq FROM seen WHERE id=?',[$mine['id']])->fetchColumn(),'login'=>$login,'notes'=>notes($mine['id']),'seenNote'=>(int)run('SELECT seq FROM seen WHERE id=?',[$mine['id'].':note'])->fetchColumn()]);
    }
    if(in_array($op,['wear','seen','answer'],true)&&isset($p['account'])&&$p['account']!==$account)fail(409,'changed');
    if($op==='seen'){
        $book=isset($p['note']);$to=$p[$book?'note':'seq']??null;
        if(!$mine||!is_int($to))fail();
        $k=$mine['id'].($book?':note':'');
        $top=(int)run('SELECT MAX(seq) FROM '.($book?'notes':'visits').' WHERE id=?',[$mine['id']])->fetchColumn();
        $old=(int)run('SELECT seq FROM seen WHERE id=?',[$k])->fetchColumn();
        run('INSERT OR REPLACE INTO seen VALUES(?,?)',[$k,max($old,min($to,$top))]);
        out(['ok'=>true]);
    }
    if($op==='signup'||$op==='protect'||$op==='login'){
        $user=$p['user']??'';$pass=$p['pass']??'';
        if(!is_string($user)||!is_string($pass)||strpos($pass,chr(0))!==false)fail();
        $user=strtolower($user);
        if($op!=='login'){
            if($op==='signup'&&$account)fail(409,'changed');
            if($op==='protect'&&!$account)fail(403);
            if($account&&($p['id']??$account)!==$account)fail(409,'changed');
            if($login)$user=$login;
            if(!preg_match('/^[a-z0-9]{4,16}$/D',$user))fail(400,'user');
            if(strlen($pass)<6||strlen($pass)>72||$pass===$user)fail(400,'pass');
            limit('protect'.$_SERVER['REMOTE_ADDR'],20,3600);
            if($login){
                $old=run('SELECT pass FROM accounts WHERE id=?',[$account])->fetchColumn();
                if(!is_string($p['current']??null)||!$old||!password_verify($p['current'],$old))fail(401,'password');
            }
            $hash=password_hash($pass,PASSWORD_DEFAULT);
            $db->beginTransaction();
            if($login){
                if(!run('UPDATE accounts SET pass=? WHERE id=? AND pass=?',[$hash,$account,$old])->rowCount())fail(409,'changed');
            }else{
                if($mine&&!run('SELECT 1 FROM rooms WHERE id=? AND owner=?',[$account,$me])->fetchColumn())fail(409,'changed');
                $account=$account??bin2hex(random_bytes(16));
                if(!run('INSERT OR IGNORE INTO accounts VALUES(?,?,?)',[$account,$user,$hash])->rowCount())fail(409,'taken');
            }
            $new=enter($account,true);
            $db->commit();
            cookie($new);
            out(['login'=>$user,'id'=>$account]);
        }
        // 전환하려는 게스트 방이 맞는지 확인한다. 인증 실패 시 쿠키를 바꾸지 않는다.
        if(($mine&&!$login?$account:null)!==($p['guest']??null))fail(409,'unsafe');
        if($login)fail(409,'changed');
        limit('login'.$_SERVER['REMOTE_ADDR'],30,600);
        limit('login'.$_SERVER['REMOTE_ADDR'].'|'.$user,8,600);
        limit('login|'.$user,60,3600);
        $row=run('SELECT id,pass FROM accounts WHERE login=?',[$user])->fetch(PDO::FETCH_ASSOC);
        // PHP 버전에 따라 달라지는 기본 bcrypt 비용을 없는 아이디에도 적용한다.
        $dummy=sprintf('$2y$%02d$abcdefghijklmnopqrstuuMPSrzmJgFTXqXnKzT6w9mCkZFlCRE6e',PASSWORD_BCRYPT_DEFAULT_COST);
        if(!password_verify($pass,$row?$row['pass']:$dummy)||!$row)fail(401,'login');
        $db->beginTransaction();
        if(run('SELECT pass FROM accounts WHERE id=?',[$row['id']])->fetchColumn()!==$row['pass'])fail(409,'changed');
        $new=enter($row['id']);
        $db->commit();
        if($mine)cookie($token,31536000,'bg_guest');
        cookie($new);
        out(['ok'=>true,'id'=>$row['id']]);
    }
    if($op==='leave'){
        if(!$login)fail(409,'unsafe');
        if(($p['id']??$account)!==$account)fail(409,'changed');
        run('DELETE FROM sessions WHERE token=?',[$me]);
        run('UPDATE rooms SET owner=? WHERE owner=?',[hash('sha256',random_bytes(32)),$me]);
        cookie('',-3600);
        out(['ok'=>true]);
    }
    // 회원 탈퇴와 게스트 방 삭제는 서로 바꿔 요청할 수 없다.
    if($op==='withdraw'||$op==='deleteRoom'){
        $member=$op==='withdraw';
        if(!$account||$id!==$account||$member!==(bool)$login)fail(403,'changed');
        if(($p['confirm']??'')!==($member?'회원 탈퇴':'방 삭제'))fail(400,'confirm');
        if(($p['name']??null)!==($mine['name']??null))fail(409,'changed');
        if($member){
            limit('withdraw'.$id,8,600);
            $hash=run('SELECT pass FROM accounts WHERE id=?',[$id])->fetchColumn();
            if(!$hash||!is_string($p['pass']??null)||!password_verify($p['pass'],$hash))fail(401,'password');
        }
        $db->beginTransaction();
        if($member){
            if(!run('DELETE FROM accounts WHERE id=? AND pass=? AND EXISTS
                (SELECT 1 FROM sessions WHERE id=? AND token=? AND expiry>?)',[$id,$hash,$id,$me,time()])->rowCount())fail(409,'changed');
        }elseif(!run('SELECT 1 FROM rooms r WHERE id=? AND owner=? AND NOT EXISTS (SELECT 1 FROM accounts WHERE id=r.id)',[$id,$me])->fetchColumn())fail(409,'changed');
        if($mine){
            if(!run('DELETE FROM rooms WHERE id=? AND name=?',[$id,$mine['name']])->rowCount())fail(409,'changed');
        }elseif(run('SELECT 1 FROM rooms WHERE id=?',[$id])->fetchColumn())fail(409,'changed');
        run('DELETE FROM notes WHERE id=?',[$id]);
        run('DELETE FROM visits WHERE id=?',[$id]);
        run('DELETE FROM seen WHERE id IN (?,?)',[$id,$id.':note']);
        run('DELETE FROM sessions WHERE id=?',[$id]);
        $db->commit();
        cookie('',-3600);
        out(['ok'=>true]);
    }
    if($op==='create'&&($mine||$resume||$account!==($p['account']??null)))fail(409,'changed');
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
        $plan=array_key_exists('placement',$p)?placement($p['placement']):null;
        run('UPDATE rooms SET name=?,look=?,region=?,decor=?,layout=?,props=?,placement=COALESCE(?,placement) WHERE id=?',[
            $n,implode(',',$p['look']),region($p['region']??$mine['region']),decor($p['decor']??$mine['decor']),
            layout($p['layout']??$mine['layout']),props($p['props']??$mine['props']),$plan,$mine['id']
        ]);
        out(['ok'=>true]);
    }
    if($op==='visit'||$op==='view'||$op==='note'){
        if(!is_string($id)||!preg_match('/^[a-f0-9]{32}$/D',$id))fail();
        $room=run('SELECT id,name,look,region,decor,layout,props,placement FROM rooms WHERE id=?',[$id])->fetch(PDO::FETCH_ASSOC);
        if(!$room)fail(404);
        $room['look']=shape($room['look']);
        $room['layout']=array_map('intval',explode(',',$room['layout']));
        $room['props']=array_map('intval',explode(',',$room['props']));
        if($room['placement']!==null)$room['placement']=json_decode($room['placement']);
        // 방문객에게는 남은 흔적만 준다. 누가 언제 했는지는 주인의 CCTV에만 있다.
        if($op==='view')out(['room'=>$room,'hasMine'=>(bool)$mine,'home'=>(bool)$account||$resume,'nick'=>$mine?$mine['name']:'','look'=>$mine?$mine['look']:null,'notes'=>notes($id),'marks'=>run('SELECT a FROM visits WHERE id=? ORDER BY seq',[$id])->fetchAll(PDO::FETCH_COLUMN)]);
        if($op==='note')$text=words($p['t']??null,1);
        if(($op==='visit'||isset($p['a']))&&!in_array($p['a']??'',TRICKS,true))fail();
    }elseif($op!=='create'||!look($p['look']??null))fail();
    if(!nick($n))fail();
    if($op==='create')$region=region($p['region']??'sea');
    limit($op.$_SERVER['REMOTE_ADDR'],['create'=>30,'visit'=>60,'note'=>10][$op],$op==='create'?3600:60);
    $db->beginTransaction();
    if($op==='create'){
        $id=$account??bin2hex(random_bytes(16));
        if($account&&!run('SELECT 1 FROM sessions WHERE token=? AND id=? AND expiry>?',[$me,$id,time()])->fetchColumn())fail(409,'changed');
        $token=bin2hex(random_bytes(32));
        $plan=array_key_exists('placement',$p)?placement($p['placement']):(isset($p['layout'])||isset($p['props'])?null:'{}');
        run('INSERT INTO rooms(id,owner,name,look,region,decor,layout,props,placement) VALUES(?,?,?,?,?,?,?,?,?)',[$id,hash('sha256',$token),$n,implode(',',$p['look']),$region,decor($p['decor']??'00000'),layout($p['layout']??DEFAULT_LAYOUT),props($p['props']??[1,0,0,0,0]),$plan]);
        $db->commit();
        if(!$account)cookie($token);
        out(['id'=>$id]);
    }
    if(!run('SELECT 1 FROM rooms WHERE id=?',[$id])->fetchColumn())fail(404);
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
