import fs from 'node:fs/promises';import path from 'node:path';import {createHash} from 'node:crypto';
const root=path.resolve('dist'),manifest=JSON.parse(await fs.readFile(path.join(root,'release.json'),'utf8'));
for(const file of manifest.files){const filename=path.resolve(root,file.path);if(!filename.startsWith(root+path.sep))throw Error('Release path outside dist');const b=await fs.readFile(filename);if(createHash('sha256').update(b).digest('hex')!==file.sha256)throw Error('Release mismatch: '+file.path);}
console.log(`Verified ${manifest.files.length} approved files for ${manifest.id}`);
