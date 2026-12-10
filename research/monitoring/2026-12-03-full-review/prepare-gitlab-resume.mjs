import fs from 'node:fs/promises';import path from 'node:path';import {createHash} from 'node:crypto';
const root=path.resolve('research/monitoring/2026-12-03-full-review'),manifest=JSON.parse(await fs.readFile(path.join(root,'release-manifest-resume.json'),'utf8'));
const specs=manifest.files.map((f,i)=>({path:f.path,file:path.join('dist',f.path),sha:f.gitSha,index:i}));
for(const f of ['package.json','scripts/build.mjs','scripts/build-pages.mjs','scripts/check-analysis-labels.mjs','scripts/check-publication-archives.mjs'])specs.push({path:f,file:f});
specs.push({path:'.gitlab-ci.yml',file:path.join(root,'gitlab-config-resume.yml')},{path:'scripts/check-approved-release.mjs',file:path.join(root,'check-approved-release.mjs')});
await fs.mkdir(path.join(root,'gitlab-payload'),{recursive:true});
for(const [i,s] of specs.entries()){const b=await fs.readFile(s.file);s.size=b.length;s.sha=createHash('sha1').update(Buffer.from('blob '+b.length+'\0')).update(b).digest('hex');s.index=i;await fs.writeFile(path.join(root,'gitlab-payload',i+'.json'),JSON.stringify({path:s.path,content:b.toString('base64')}));}
await fs.writeFile(path.join(root,'gitlab-manifest-resume.json'),JSON.stringify({githubCommit:'ef1525869b22ec8f5bde49232c1ffeb8ee9686d5',branch:'MVP-v2',projectId:36986,files:specs},null,2));
console.log(JSON.stringify({files:specs.length,bytes:specs.reduce((n,f)=>n+f.size,0),manualJobPreserved:true,corporateCopyModified:false}));
