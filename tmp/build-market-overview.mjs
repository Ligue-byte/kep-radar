import { mkdtemp, cp, copyFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const root=process.cwd();
const stage=await mkdtemp(join(root,'tmp','market-overview-build-'));
await cp(join(root,'src'),join(stage,'src'),{recursive:true});
await copyFile(join(root,'index.html'),join(stage,'index.html'));
process.chdir(stage);
await import(pathToFileURL(join(root,'scripts','build.mjs')));
await import(pathToFileURL(join(root,'scripts','export-standalone.mjs')));
// Copy only the two changed runtime files. Keep dist/reviews and unrelated outputs.
await copyFile(join(stage,'dist','src','main.js'),join(root,'dist','src','main.js'));
await copyFile(join(stage,'dist','src','data','market.js'),join(root,'dist','src','data','market.js'));
await copyFile(join(stage,'Рынок УЦ — просмотр.html'),join(root,'Рынок УЦ — просмотр.html'));
console.log(`Market build verified in ${stage}; targeted runtime and standalone artifacts refreshed.`);
