<?php
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function out($data,$status=200){
    http_response_code($status);
    echo json_encode($data);
    exit;
}
function fail($status=400){out(['error'=>true],$status);}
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
    $root=realpath($_SERVER['DOCUMENT_ROOT']);
    if(!$root || dirname($root)===$root)fail(503);
    $dir=dirname($root).'/banggeut-private';
    if(!is_dir($dir)&&!@mkdir($dir,0700)&&!is_dir($dir))fail(503);
    $db=new PDO('sqlite:'.$dir.'/rooms.sqlite',null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $db->exec('PRAGMA busy_timeout=4000;
      CREATE TABLE IF NOT EXISTS rooms(id TEXT PRIMARY KEY,owner TEXT UNIQUE,name TEXT,look INTEGER);
      CREATE TABLE IF NOT EXISTS visits(seq INTEGER PRIMARY KEY,id TEXT,n TEXT,a TEXT,at INTEGER);
      CREATE INDEX IF NOT EXISTS visits_room ON visits(id,seq);
      CREATE TABLE IF NOT EXISTS limits(k TEXT PRIMARY KEY,num INTEGER,expiry INTEGER)');
    $mine=run('SELECT id,name,look FROM rooms WHERE owner=?',[hash('sha256',$token)])->fetch(PDO::FETCH_ASSOC);
    if($op==='mine'){
        if(!$mine)out(['mine'=>null,'records'=>[]]);
        $rows=run('SELECT seq,n,a,at FROM visits WHERE id=? ORDER BY seq',[$mine['id']])->fetchAll(PDO::FETCH_ASSOC);
        date_default_timezone_set('Asia/Seoul');
        foreach($rows as &$row)$row['time']=date('m/d H:i',$row['at']);
        out(['mine'=>$mine,'records'=>$rows]);
    }
    if($op==='create'&&$mine)out($mine);
    if($op==='visit'||$op==='view'){
        if(!is_string($id)||!preg_match('/^[a-f0-9]{32}$/D',$id))fail();
        $room=run('SELECT id,name,look FROM rooms WHERE id=?',[$id])->fetch(PDO::FETCH_ASSOC);
        if(!$room)fail(404);
        if($op==='view')out(['room'=>$room,'hasMine'=>(bool)$mine]);
        if(!in_array($p['a']??'', ['rock','dog','snack','poop','gift','clean'],true))fail();
    }elseif($op!=='create'||!is_int($p['look']??null)||$p['look']<0||$p['look']>4)fail();
    if(!nick($n))fail();
    $db->beginTransaction();
    $span=$op==='create'?3600:60;
    $k=hash('sha256',$op.$_SERVER['REMOTE_ADDR']);
    run('DELETE FROM limits WHERE expiry<=?',[time()]);
    run('INSERT OR IGNORE INTO limits VALUES(?,0,?)',[$k,time()+$span]);
    run('UPDATE limits SET num=num+1 WHERE k=?',[$k]);
    if(run('SELECT num FROM limits WHERE k=?',[$k])->fetchColumn()>($op==='create'?30:60))fail(429);
    if($op==='create'){
        $id=bin2hex(random_bytes(16));
        $token=bin2hex(random_bytes(32));
        run('INSERT INTO rooms VALUES(?,?,?,?)',[$id,hash('sha256',$token),$n,$p['look']]);
        $db->commit();
        setcookie('bg_owner',$token,['expires'=>time()+31536000,'path'=>rtrim(dirname($_SERVER['SCRIPT_NAME']),'/').'/','secure'=>!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off','httponly'=>true,'samesite'=>'Lax']);
        out(['id'=>$id]);
    }
    run('INSERT INTO visits(id,n,a,at) VALUES(?,?,?,?)',[$id,$n,$p['a'],time()]);
    run('DELETE FROM visits WHERE id=? AND seq NOT IN (SELECT seq FROM visits WHERE id=? ORDER BY seq DESC LIMIT 40)',[$id,$id]);
    $db->commit();
    out(['ok'=>true]);
}catch(Throwable $e){fail(503);}
