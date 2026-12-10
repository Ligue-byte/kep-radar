import fs from 'node:fs/promises';
const path='research/market/editorial-2026-12-08-approved.json';
const approved=JSON.parse(await fs.readFile(path,'utf8'));
await fs.writeFile(new URL('./editorial-before-second.json',import.meta.url),JSON.stringify(approved,null,2)+'\n');
const card={title:'Основной прирост рынка обеспечивает ИИТ / Госключ',fact:'За январь–октябрь 2026 года на ИИТ / Госключ пришлось около 66% прироста выпуска год к году. Коммерческие УЦ выросли на 11,4%; их доля осталась на уровне январь–сентябрьского среза — 35,9%, против 38,3% годом ранее.',implication:'Общий рост рынка во многом связан с Госключом и сам по себе не свидетельствует о сопоставимом расширении коммерческого сегмента.'};
approved.conclusions[1]=card;
approved.history.push({date:'2026-12-10',scope:'conclusions[1]',approval:'research/updates/2026-12-10-team-conclusions-method/second-card-approval.json'});
await fs.writeFile(path,JSON.stringify(approved,null,2)+'\n');
await fs.writeFile(new URL('./second-card-approval.json',import.meta.url),JSON.stringify({date:'2026-12-10',card,table:{sheet:'Market',row:23,item:1,card:2},approvedInChat:true,cardsThreeAndFour:'Checked against methodology; unchanged',cardOne:'Current wording questioned; revised proposal pending approval',published:false},null,2)+'\n');
