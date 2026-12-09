import config from '../data/launch.json' with {type:'json'};
const [source,medium,campaign,content]=process.argv.slice(2);
if(!config.productionReleaseApproved||!config.approvedOfficialOrigin||!config.approvedPublicPath)throw Error('Approved production destination required');
const origin=new URL(config.approvedOfficialOrigin);if(origin.protocol!=='https:'||origin.pathname!=='/'||origin.search||origin.hash||origin.username||origin.password||/stage\.|localhost|127\.0\.0\.1/i.test(origin.hostname))throw Error('Invalid approved origin');
if(!/^\/[a-zA-Z0-9/_-]*\/$/.test(config.approvedPublicPath))throw Error('Invalid approved path');
const u=new URL(config.approvedPublicPath,origin);
for(const [k,v] of Object.entries({utm_source:source,utm_medium:medium,utm_campaign:campaign,utm_content:content})){if(!v&&k==='utm_content')continue;if(!v||!/^[A-Za-z0-9_-]{1,80}$/.test(v))throw Error('Use approved non-personal campaign codes');u.searchParams.set(k,v)}console.log(u.href);
