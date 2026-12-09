<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function send(int $code,array $payload): never {http_response_code($code);echo json_encode($payload,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);exit;}
if(getenv('LEXBL_TEST_LIFECYCLE')!=='true')send(503,['error'=>'Test lifecycle disabled']);
$token=getenv('LEXBL_LIFECYCLE_TOKEN')?:'';
if(strlen($token)<32||!hash_equals('Bearer '.$token,$_SERVER['HTTP_AUTHORIZATION']??''))send(401,['error'=>'Authentication required']);
$dir=realpath(getenv('LEXBL_DATA_DIR')?:'/nonexistent');$doc=realpath($_SERVER['DOCUMENT_ROOT']??'');
if(!$dir||!$doc||$doc==='/'||$dir===$doc||str_starts_with($dir,$doc.DIRECTORY_SEPARATOR)||!is_dir($dir)||!is_writable($dir))send(503,['error'=>'Private storage unavailable']);
$method=$_SERVER['REQUEST_METHOD']??'';
$id=$_GET['id']??'';
if(!is_string($id)||!preg_match('/^[a-f0-9]{32}$/D',$id))send(400,['error'=>'Valid test record id required']);
$recordPath=$dir.'/'.$id.'.json';
if(is_link($recordPath)||!is_file($recordPath))send(404,['error'=>'Record unavailable']);
$record=json_decode((string)file_get_contents($recordPath),true);
if(!is_array($record)||($record['mode']??null)!=='fictional-test'||($record['id']??null)!==$id)send(404,['error'=>'Record unavailable']);
$stages=['New','Qualification','Feasibility','Due diligence','Agreement review','Launch preparation','Quality review','Closed'];
$statePath=$dir.'/'.$id.'.lifecycle.json';
$lockPath=$dir.'/'.$id.'.lifecycle.lock';
umask(0077);
if(is_link($statePath)||is_link($lockPath))send(503,['error'=>'Storage unavailable']);
$lock=fopen($lockPath,'c');
if(!$lock||!flock($lock,LOCK_EX))send(503,['error'=>'Storage unavailable']);
$state=['id'=>$id,'mode'=>'fictional-test','revision'=>0,'stage'=>'New','checks'=>array_fill(0,6,false),'history'=>[]];
if(is_file($statePath)){$saved=json_decode((string)file_get_contents($statePath),true);if(!is_array($saved)||($saved['id']??null)!==$id)send(503,['error'=>'Invalid stored state']);$state=$saved;}
if($method==='GET')send(200,$state);
if($method!=='POST')send(405,['error'=>'GET or POST required']);
if(strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE']??'')[0]))!=='application/json')send(415,['error'=>'JSON required']);
$raw=file_get_contents('php://input',false,null,0,4097);
if($raw===false||strlen($raw)>4096)send(413,['error'=>'Payload too large']);
try{$data=json_decode($raw,true,12,JSON_THROW_ON_ERROR);}catch(Throwable $e){send(400,['error'=>'Invalid JSON']);}
if(!is_array($data)||!is_int($data['revision']??null)||!in_array($data['stage']??null,$stages,true)||!is_array($data['checks']??null)||!array_is_list($data['checks'])||count($data['checks'])!==6)send(422,['error'=>'Invalid lifecycle fields']);
foreach($data['checks'] as $check){if(!is_bool($check))send(422,['error'=>'Invalid checklist']);}
if($data['revision']!==$state['revision'])send(409,['error'=>'Revision conflict','revision'=>$state['revision']]);
$state['revision']++;$state['stage']=$data['stage'];$state['checks']=$data['checks'];$state['history'][]=['revision'=>$state['revision'],'stage'=>$state['stage'],'at'=>gmdate('c')];$state['history']=array_slice($state['history'],-100);
$tmp=tempnam($dir,'.lexbl-');if($tmp===false)send(503,['error'=>'Storage unavailable']);
try{$json=json_encode($state,JSON_THROW_ON_ERROR|JSON_PRETTY_PRINT);if(file_put_contents($tmp,$json,LOCK_EX)!==strlen($json)||!chmod($tmp,0600)||!rename($tmp,$statePath))throw new RuntimeException('write failed');}catch(Throwable $e){@unlink($tmp);send(503,['error'=>'Storage unavailable']);}
send(200,$state);
