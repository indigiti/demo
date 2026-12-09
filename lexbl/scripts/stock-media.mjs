import {readFileSync,writeFileSync,mkdirSync,existsSync,statSync,renameSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const path='data/article-media.json',registry=JSON.parse(readFileSync(path,'utf8'));
const [action,slug,provider,arg]=process.argv.slice(2);
const m=registry[slug];assert(m,'Unknown article slug');
assert(['pixabay','pexels'].includes(provider),'Choose pixabay or pexels');
const cache='.media-cache';mkdirSync(cache,{recursive:true});
const key=process.env[provider==='pixabay'?'PIXABAY_API_KEY':'PEXELS_API_KEY'];
function secure(raw,hosts){const u=new URL(raw);assert(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&hosts.includes(u.hostname),'Unexpected source host');return u}
async function bounded(url,headers={},limit=20*1024*1024){let res;try{res=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(25000)})}catch{throw Error('Provider request failed (URL and credentials redacted)')}assert(res.ok,'Provider returned '+res.status);assert(Number(res.headers.get('content-length')||0)<=limit,'Response too large');const chunks=[];let size=0;for await(const chunk of res.body){size+=chunk.length;if(size>limit)throw Error('Response too large');chunks.push(chunk)}return Buffer.concat(chunks)}
const cached=cache+'/'+slug+'-'+provider+'.json';
if(action==='search'){
 assert(key,'Set provider API key in your local environment; never commit it');
 let candidates;
 if(existsSync(cached)&&Date.now()-statSync(cached).mtimeMs<86400000)candidates=JSON.parse(readFileSync(cached,'utf8'));
 else {
 const endpoint=provider==='pixabay'?new URL('https://pixabay.com/api/'):new URL('https://api.pexels.com/v1/search');
 if(provider==='pixabay'){for(const [k,v] of Object.entries({key,q:m.query,image_type:'photo',orientation:'horizontal',safesearch:'true',per_page:'12',min_width:'1200'}))endpoint.searchParams.set(k,v)}
 else {for(const [k,v] of Object.entries({query:m.query,orientation:'landscape',size:'large',per_page:'12'}))endpoint.searchParams.set(k,v)}
 const j=JSON.parse(await bounded(endpoint,provider==='pexels'?{Authorization:key}:{},2*1024*1024));
 candidates=(provider==='pixabay'?j.hits.map(h=>({id:String(h.id),author:h.user,source:h.pageURL,download:h.largeImageURL,preview:h.previewURL,alt:h.tags})):j.photos.map(h=>({id:String(h.id),author:h.photographer,source:h.url,download:h.src.large2x,preview:h.src.medium,alt:h.alt}))).filter(c=>/^\d+$/.test(c.id)&&c.author&&c.source&&c.download);
 writeFileSync(cached,JSON.stringify(candidates,null,2));
 }
 console.log(JSON.stringify(candidates.map(({download,...c})=>c),null,2));
 console.log('Candidates only. Review the original photo, content license and any third-party rights before approving.');
}else if(action==='import'){
 assert(arg&&/^\d+$/.test(arg),'Choose one candidate ID');
 assert(existsSync(cached),'Search this article/provider first');
 const c=JSON.parse(readFileSync(cached,'utf8')).find(c=>c.id===arg);assert(c,'Candidate not found');
 const review=JSON.parse(readFileSync(process.env.MEDIA_REVIEW_FILE||'media-review.json','utf8'));
 assert(review.approved===true&&review.slug===slug&&review.provider===provider&&String(review.id)===arg&&review.reviewer&&review.rightsNote&&review.alt&&/^\d{4}-\d{2}-\d{2}$/.test(review.reviewedAt),'Explicit asset-specific editorial and rights approval required');
 const source=secure(c.source,provider==='pixabay'?['pixabay.com']:['www.pexels.com']).href;
 const asset=secure(c.download,provider==='pixabay'?['cdn.pixabay.com','pixabay.com']:['images.pexels.com']);
 const bytes=await bounded(asset);const img=sharp(bytes,{limitInputPixels:60_000_000});const meta=await img.metadata();assert(['jpeg','png','webp','avif'].includes(meta.format)&&meta.width>=640&&meta.height>=360,'Unsupported or undersized photo');
 const hash=createHash('sha256').update(bytes).digest('hex');assert(!Object.entries(registry).some(([s,x])=>s!==slug&&x.stock&&(x.stock.sha256===hash||(x.stock.provider===provider&&String(x.stock.id)===arg))),'Duplicate stock image across articles');
 const file='editorial-stock/'+provider+'-'+arg+'.webp';mkdirSync('public/media/editorial-stock',{recursive:true});
 await img.rotate().resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).webp({quality:85}).toFile('public/media/'+file);
 m.stock={provider,id:arg,source,author:c.author,alt:review.alt,file,approved:true,reviewer:review.reviewer,reviewedAt:review.reviewedAt,rightsNote:review.rightsNote,sha256:hash,license:provider==='pixabay'?'https://pixabay.com/service/license-summary/':'https://www.pexels.com/license/'};
 writeFileSync(path+'.tmp',JSON.stringify(registry,null,2)+'\n');renameSync(path+'.tmp',path);console.log('Approved local asset saved. Run npm run build and review the Git diff before publishing.');
}else if(action==='remove'){m.stock=null;writeFileSync(path+'.tmp',JSON.stringify(registry,null,2)+'\n');renameSync(path+'.tmp',path);console.log('Article reverted to its local default. Review unused stock assets before deleting.')}
else throw Error('Usage: npm run media:stock -- search|import|remove ARTICLE_SLUG pixabay|pexels [ID]');
