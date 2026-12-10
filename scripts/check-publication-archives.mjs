import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

export async function checkPublicationArchives(root='publications'){
  const directory=path.resolve(root),catalog=JSON.parse(await fs.readFile(path.join(directory,'catalog.json'),'utf8'));
  const ids=new Set();let checked=0;
  for(const period of catalog.periods){
    if(ids.has(period.id))throw new Error('Duplicate archived period: '+period.id);ids.add(period.id);
    if(period.periodEnd.slice(0,7)!==period.id)throw new Error('Archive period mismatch: '+period.id);
    for(const entry of period.files){
      const filename=path.resolve(directory,period.id,entry.path);
      if(!filename.startsWith(directory+path.sep))throw new Error('Archive path outside publications');
      const bytes=await fs.readFile(filename),sha=createHash('sha256').update(bytes).digest('hex');
      if(sha!==entry.sha256)throw new Error('Archived publication changed: '+period.id+'/'+entry.path);
      checked++;
    }
  }
  console.log('Publication archive check passed for '+checked+' files.');
  return {periods:ids.size,files:checked};
}
