<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function respond(int $status,array $data): never {http_response_code($status);echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);exit;}
if(getenv('LEXBL_TEST_INTAKE')!=='true')respond(503,['error'=>'Test intake disabled']);
if($_SERVER['REQUEST_METHOD']!=='POST')respond(405,['error'=>'POST required']);
$origin=getenv('LEXBL_ALLOWED_ORIGIN');
if(!$origin||($_SERVER['HTTP_ORIGIN']??'')!==$origin)respond(403,['error'=>'Origin denied']);
if(strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE']??'')[0]))!=='application/json')respond(415,['error'=>'JSON required']);
$raw=file_get_contents('php://input',false,null,0,8193);
if($raw===false||strlen($raw)>8192)respond(413,['error'=>'Payload too large']);
try{$data=json_decode($raw,true,16,JSON_THROW_ON_ERROR);}catch(Throwable $e){respond(400,['error'=>'Invalid JSON']);}
if(!is_array($data)||($data['consent']??null)!=='fictional-only')respond(422,['error'=>'Fictional test consent required']);
$record=[];
foreach(['organisation'=>120,'state'=>80,'city'=>80] as $key=>$max){$v=$data[$key]??null;if(!is_string($v)||trim($v)===''||strlen($v)>$max||preg_match('/[\x00-\x1F\x7F]/',$v))respond(422,['error'=>'Invalid '.$key]);$record[$key]=trim($v);}
// Fictional test mode: validate contact format but never persist contact fields or free-text notes.
foreach(['name'=>120,'email'=>150,'mobile'=>10] as $key=>$max){$v=$data[$key]??null;if(!is_string($v)||trim($v)===''||strlen($v)>$max||preg_match('/[\x00-\x1F\x7F]/',$v))respond(422,['error'=>'Invalid '.$key]);}
if(!filter_var($data['email'],FILTER_VALIDATE_EMAIL)||!preg_match('/^[0-9]{10}$/D',$data['mobile']))respond(422,['error'=>'Invalid contact format']);
if(!preg_match('/@example\.(com|org|net)$/iD',$data['email'])||$data['mobile']!=='0000000000')respond(422,['error'=>'Use example.com, example.org or example.net and 0000000000 for fictional testing']);
foreach(['pin'=>6,'area'=>80,'school'=>160,'notes'=>500] as $key=>$max){$v=$data[$key]??'';if(!is_string($v)||strlen($v)>$max)respond(422,['error'=>'Invalid '.$key]);}
if(($data['pin']??'')!==''&&!preg_match('/^[0-9]{6}$/D',$data['pin']))respond(422,['error'=>'Invalid PIN code']);
foreach(['profile'=>['Existing school owner','Education promoter','Real estate developer','Landowner','Investor','Introducer','Other'],'entity'=>['Trust','Society','Section 8 company','Other','Not yet decided'],'pathway'=>['New school','Existing school','Institutional alliance','Exploratory'],'budget'=>['Below ₹5 crore','₹5–8 crore','₹8–12 crore','Above ₹12 crore','To be discussed'],'land'=>['Owned land','Land identified','Existing operational school','Searching for land','Not yet decided'],'opening'=>['Within 6 months','6–12 months','12–24 months','Over 24 months','Exploratory'],'contact'=>['Confidential discussion','Campus visit','Telephone discussion']] as $key=>$allowed){$v=$data[$key]??null;if(!in_array($v,$allowed,true))respond(422,['error'=>'Invalid '.$key]);$record[$key]=$v;}
unset($record['organisation'],$record['city'],$record['state']);
$dir=realpath(getenv('LEXBL_DATA_DIR')?:'/nonexistent');$doc=realpath($_SERVER['DOCUMENT_ROOT']??'');
if(!$dir||!$doc||$doc==='/'||$dir===$doc||str_starts_with($dir,$doc.DIRECTORY_SEPARATOR)||!is_dir($dir)||!is_writable($dir))respond(503,['error'=>'Private storage unavailable']);
$record['id']=bin2hex(random_bytes(16));$record['created_at']=gmdate('c');$record['mode']='fictional-test';$record['consent']='fictional-only';
umask(0077);$tmp=tempnam($dir,'.lexbl-');if($tmp===false)respond(503,['error'=>'Storage unavailable']);
try{$json=json_encode($record,JSON_THROW_ON_ERROR|JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE);if(file_put_contents($tmp,$json,LOCK_EX)!==strlen($json)||!chmod($tmp,0600)||!rename($tmp,$dir.'/'.$record['id'].'.json'))throw new RuntimeException('write failed');}catch(Throwable $e){@unlink($tmp);respond(503,['error'=>'Storage unavailable']);}
respond(201,['id'=>$record['id'],'mode'=>'fictional-test']);
