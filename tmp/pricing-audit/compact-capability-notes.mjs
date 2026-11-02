import {readFile,writeFile} from 'node:fs/promises';
import {comparison} from '../../src/data/comparison.js';
const updates={kontur:{personalAccount:'Заявки, статусы, сертификаты и заявки на обновление.',certificateManagement:'Массовый выпуск, контроль сроков, обновление и отзыв через администраторов.',apiIntegrations:'API КЦР — сертификаты; API Контур.Доверенности — МЧД.',mchd:'Создание, регистрация и отзыв; контроль полномочий в КЦР зависит от тарифа.'},astral:{remoteScenarios:'Физлица: выпуск и продление по действующей КЭП либо КЭП Госключа.'}};
for(const file of ['src/data/kontur.js','src/data/competitors.js']){
 let s=await readFile(file,'utf8');
 for(const p of comparison.players){
  if(file.endsWith('kontur.js')!==(p.key==='kontur'))continue;
  for(const row of comparison.capabilityRows){
   const d=p.profile.functionalityV2[row.group][row.key],note=updates[p.key]?.[row.key];
   if(note)s=s.replace('"comparisonNote": '+JSON.stringify(d.comparisonNote),'"comparisonNote": '+JSON.stringify(note));
  }
 }
 await writeFile(file,s);
}
let css=await readFile('src/styles.css','utf8');await writeFile('src/styles.css',css.trimEnd()+'\n');
