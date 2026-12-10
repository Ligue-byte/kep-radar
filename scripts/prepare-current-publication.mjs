import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {market} from '../src/data/market.js';
const id=market.kepOverview.periodEnd.slice(0,7),root='publications/'+id;
const catalog=JSON.parse(await fs.readFile('publications/catalog.json','utf8'));
if(catalog.periods.some(p=>p.id===id))throw Error('Release already archived: '+id);
let publishedAt=new Date().toISOString();
try{publishedAt=(await fs.readFile(root+'/index.html','utf8')).match(/Date.parse\("([^"]+)"\)/)[1];}catch(error){if(error.code!=='ENOENT')throw error;}
const files=[];
const head=(await fs.readFile('.git/HEAD','utf8')).trim();
const sourceCommit=head.startsWith('ref: ')?(await fs.readFile('.git/'+head.slice(5),'utf8')).trim():head;
async function copy(directory){for(const e of await fs.readdir(directory,{withFileTypes:true})){const p=path.posix.join(directory,e.name);if(e.isDirectory())await copy(p);else await save(p,await fs.readFile(p));}}
async function save(p,bytes){const target=path.join(root,p);await fs.mkdir(path.dirname(target),{recursive:true});try{await fs.writeFile(target,bytes,{flag:'wx'});}catch(e){if(e.code!=='EEXIST'||!(await fs.readFile(target)).equals(bytes))throw e;}files.push({path:p,sha256:createHash('sha256').update(bytes).digest('hex')});}
await copy('src');await save('.nojekyll',Buffer.from(''));
let html=await fs.readFile('index.html','utf8');
html=html.replace('<html lang="ru">','<html lang="ru" data-radar-period="'+id+'">')
 .replace('href="./src/publication-history.css"','href="../../src/publication-history.css" data-radar-history')
 .replace('src="./src/publication-history-bootstrap.js"','src="../../src/publication-history-bootstrap.js" data-radar-history');
const clock='const __radarPublicationTime=Date.parse('+JSON.stringify(publishedAt)+');const __radarOriginalDate=Date;window.Date=new Proxy(__radarOriginalDate,{construct(t,a){return Reflect.construct(t,a.length?a:[__radarPublicationTime]);},get(t,k){return k==="now"?()=>__radarPublicationTime:Reflect.get(t,k);}});';
html=html.replace('<script type="module"',()=>'<script data-radar-history>'+clock+'</script><script type="module"');
await save('index.html',Buffer.from(html));
catalog.periods.unshift({id,periodStart:market.kepOverview.periodStart,periodEnd:market.kepOverview.periodEnd,href:root+'/index.html',previewHref:'outputs/period-previews/'+id+'.html',commit:null,sourceCommit,publishedAt,publicationStatus:'prepared',files});
await fs.writeFile('publications/catalog.json',JSON.stringify(catalog,null,2)+'\n');
console.log('Prepared immutable publication '+id+' with '+files.length+' files.');
