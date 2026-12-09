<?php
declare(strict_types=1);
require __DIR__.'/../lib/lead-store.php';
require_live();
if(($_SERVER['REQUEST_METHOD']??'')!=='POST')reply(405,['error'=>'POST required']);
$origin=getenv('LEXBL_PUBLIC_ORIGIN')?:'';
if(!str_starts_with($origin,'https://')||($_SERVER['HTTP_ORIGIN']??'')!==$origin)reply(403,['error'=>'Origin denied']);
$d=read_body();
if(($d['consent']??null)!=='accepted'||($d['privacyVersion']??null)!==getenv('LEXBL_PRIVACY_VERSION')||($d['website']??'')!=='')reply(422,['error'=>'Consent or form validation failed']);
$key=field($d,'requestId',36);if(!preg_match('/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/Di',$key))reply(422,['error'=>'Invalid request reference']);
$r=[];foreach(['name'=>120,'organisation'=>120,'email'=>150,'mobile'=>10,'state'=>80,'city'=>80] as $k=>$n)$r[$k]=field($d,$k,$n);
$r['email']=strtolower($r['email']);if(!filter_var($r['email'],FILTER_VALIDATE_EMAIL)||!preg_match('/^[6-9][0-9]{9}$/D',$r['mobile']))reply(422,['error'=>'Invalid contact format']);
$sets=['profile'=>['Existing school owner','Education promoter','Real estate developer','Landowner','Investor','Introducer','Other'],'entity'=>['Trust','Society','Section 8 company','Other','Not yet decided'],'pathway'=>['New school','Existing school','Institutional alliance','Exploratory'],'budget'=>['Below ₹5 crore','₹5–8 crore','₹8–12 crore','Above ₹12 crore','To be discussed'],'land'=>['Owned land','Land identified','Existing operational school','Searching for land','Not yet decided'],'opening'=>['Within 6 months','6–12 months','12–24 months','Over 24 months','Exploratory'],'contact'=>['Confidential discussion','Campus visit','Telephone discussion']];
foreach($sets as $k=>$values)$r[$k]=choice($d,$k,$values);
foreach(['pin'=>6,'area'=>80,'school'=>160,'grades'=>80,'board'=>80,'capacity'=>12,'notes'=>500] as $k=>$n)$r[$k]=field($d,$k,$n,false);
if($r['pin']!==''&&!preg_match('/^[0-9]{6}$/D',$r['pin']))reply(422,['error'=>'Invalid PIN']);
if($r['pathway']!=='Existing school'&&$r['land']!=='Existing operational school')foreach(['school','board','capacity'] as $k)$r[$k]='';
$r['attribution']=[];foreach(['utm_source','utm_medium','utm_campaign','utm_content','utm_term'] as $k){$v=$d['attribution'][$k]??'';if(is_string($v)&&preg_match('/^[A-Za-z0-9_-]{1,80}$/D',$v))$r['attribution'][$k]=$v;}
$dir=store_dir();$secret=getenv('LEXBL_STORE_KEY');$id=hash_hmac('sha256','lead:'.$key,$secret);$fingerprint=hash_hmac('sha256',$r['email'].'|'.$r['mobile'],$secret);$ip=hash_hmac('sha256',$_SERVER['REMOTE_ADDR']??'unknown',$secret);
$result=locked($dir,function()use($dir,$id,$r,$fingerprint,$ip){$p=$dir.'/lead-'.$id.'.json';if(is_file($p)){$old=read_record($p);if(!hash_equals($old['fingerprint'],$fingerprint))reply(409,['error'=>'Request conflict']);return ['reference'=>$old['reference'],'duplicate'=>true];}
$ratePath=$dir.'/rate.json';$rate=is_file($ratePath)?read_record($ratePath):[];$now=time();$rate=array_filter($rate,fn($v)=>is_array($v)&&($v['until']??0)>$now);$bucket=$rate[$ip]??['until'=>$now+3600,'count'=>0];if($bucket['count']>=10||count($rate)>20000)reply(429,['error'=>'Please retry later']);$bucket['count']++;$rate[$ip]=$bucket;atomic_record($ratePath,$rate);
foreach(glob($dir.'/lead-*.json')?:[] as $existing){$old=read_record($existing);if(($old['createdEpoch']??0)>$now-86400&&hash_equals($old['fingerprint']??'', $fingerprint))return ['reference'=>$old['reference'],'duplicate'=>true];}
$ref='LX-'.strtoupper(bin2hex(random_bytes(8)));$record=['id'=>$id,'reference'=>$ref,'createdAt'=>gmdate('c'),'createdEpoch'=>$now,'privacyVersion'=>getenv('LEXBL_PRIVACY_VERSION'),'fingerprint'=>$fingerprint,'data'=>$r,'stage'=>'New','owner'=>'','revision'=>0,'handoff'=>'Pending','history'=>[['at'=>gmdate('c'),'action'=>'Received','actor'=>'intake']]];atomic_record($p,$record);return ['reference'=>$ref,'duplicate'=>false];});
reply($result['duplicate']?200:201,$result+['mode'=>'live','received'=>true]);
