import fs from 'node:fs/promises';
const path='research/market/editorial-2026-12-08-approved.json';
const data=JSON.parse(await fs.readFile(path,'utf8'));
await fs.writeFile(new URL('./editorial-before-first-final.json',import.meta.url),JSON.stringify(data,null,2)+'\n');
const card={title:'Рост доли Контура не гарантирует удержания позиций',fact:'За январь–октябрь выпуск Контура вырос на 20,6% при 11,4% у коммерческих УЦ. Его доля в коммерческом выпуске увеличилась с 13,1% до 14,1%. При этом Тензор и АйТи Мониторинг растут быстрее.',implication:'Текущего роста может оказаться недостаточно для удержания конкурентной позиции: если разница в темпах сохранится, Тензор продолжит сокращать отставание, а АйТи Мониторинг — увеличивать отрыв.'};
data.conclusions[0]=card;
data.history.push({date:'2026-12-10',scope:'conclusions[0]',approval:'research/updates/2026-12-10-team-conclusions-method/first-card-final-approval.json'});
await fs.writeFile(path,JSON.stringify(data,null,2)+'\n');
await fs.writeFile(new URL('./first-card-final-approval.json',import.meta.url),JSON.stringify({date:'2026-12-10',card,approvedInChat:true,fact:'Exact user wording; three sentences explicitly approved as an exception to the usual one-to-two sentence guideline.',table:{sheet:'Market',row:22,item:5,card:1},crossPageReview:'Kontur and Tensor profiles: same period and growth figures; IT Monitoring grows faster and has larger issuance. Conditional future implication is consistent with current statistics.',published:false},null,2)+'\n');
