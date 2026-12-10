import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

// One-time import of the public copies verified during the approved prototype.
const sourceRoot=path.resolve('prototypes/publication-history');
const targetRoot=path.resolve('publications');
const evidence=JSON.parse(await fs.readFile(path.join(sourceRoot,'snapshot-evidence.json'),'utf8'));
const catalog={version:1,periods:[]};
for(const releaseId of ['2026-11','2026-12']){
  const release=evidence.commits.find(item=>item.id===releaseId);
  const source=path.join(sourceRoot,'snapshots',releaseId);
  const {market}=await import(new URL('../prototypes/publication-history/snapshots/'+releaseId+'/src/data/market.js',import.meta.url));
  const periodEnd=market.kepOverview?.periodEnd||(releaseId==='2026-11'?'2026-09-30':'2026-10-31');
  const periodStart=market.kepOverview?.periodStart||periodEnd.slice(0,4)+'-01-01';
  const id=periodEnd.slice(0,7),directory=path.join(targetRoot,id),files=[];
  for(const entry of evidence.files.filter(item=>item.id===releaseId)){
    if(entry.path.split(/[\\/]/).includes('..')||path.isAbsolute(entry.path))throw new Error('Unexpected archive path');
    let bytes=await fs.readFile(path.join(source,entry.path));
    const originalSha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
    if(originalSha!==entry.gitBlobSha)throw new Error('Source hash mismatch: '+entry.path);
    if(entry.path==='index.html'){
      const clock='const __radarPublicationTime=Date.parse('+JSON.stringify(release.publishedAt)+');const __radarOriginalDate=Date;window.Date=new Proxy(__radarOriginalDate,{construct(target,args){return Reflect.construct(target,args.length?args:[__radarPublicationTime]);},apply(){return new __radarOriginalDate(__radarPublicationTime).toString();},get(target,key){return key==="now"?()=>__radarPublicationTime:Reflect.get(target,key);}});';
      const html=bytes.toString('utf8').replace('<html lang="ru">','<html lang="ru" data-radar-period="'+id+'">')
        .replace('</head>','<link rel="stylesheet" href="../../src/publication-history.css" data-radar-history>\n</head>')
        .replace('<script type="module"',()=>'<script data-radar-history>'+clock+'</script>\n<script type="module"')
        .replace('</body>','<script type="module" src="../../src/publication-history-bootstrap.js" data-radar-history></script>\n</body>');
      bytes=Buffer.from(html);
    }
    const target=path.join(directory,entry.path);await fs.mkdir(path.dirname(target),{recursive:true});
    try{if(!(await fs.readFile(target)).equals(bytes))throw new Error('Refusing to overwrite an existing archive: '+target);}
    catch(error){if(error.code!=='ENOENT')throw error;await fs.writeFile(target,bytes);}
    files.push({path:entry.path,sourceGitBlobSha:originalSha,sha256:createHash('sha256').update(bytes).digest('hex')});
  }
  catalog.periods.push({id,periodStart,periodEnd,href:'publications/'+id+'/index.html',previewHref:'outputs/period-previews/'+id+'.html',commit:release.sha,publishedAt:release.publishedAt,workflowUrl:release.workflowUrl,files});
}
catalog.periods.sort((a,b)=>b.id.localeCompare(a.id));
await fs.writeFile(path.join(targetRoot,'catalog.json'),JSON.stringify(catalog,null,2));
console.log('Imported '+catalog.periods.length+' published periods with verified source hashes.');
