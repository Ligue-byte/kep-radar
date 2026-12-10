import fs from 'node:fs/promises';
import {market} from '../src/data/market.js';
import {kontur} from '../src/data/kontur.js';
import {competitors} from '../src/data/competitors.js';
import {marketPeriodsData} from '../src/data/market-periods.js';
const approved=JSON.parse(await fs.readFile('research/updates/2026-12-10-november-release/editorial-review-followup-2.json','utf8')).proposals;
market.structure.conclusion=approved.marketStructure;
market.konturPosition.conclusion='Контур растёт быстрее коммерческого сегмента (+20,0% против +14,6%), увеличивая долю в нём с 13,4% до 14,0%. Во всём рынке его доля остаётся около 5,0%: общий выпуск растёт примерно тем же темпом, что и выпуск Контура.';
market.conclusions[0]={title:'Контур укрепляет долю, но растёт медленнее Тензора',fact:'За январь–ноябрь выпуск Контура вырос на 20,0% при 14,6% у коммерческих УЦ. Его доля в коммерческом выпуске увеличилась с 13,4% до 14,0%. Тензор растёт быстрее — на 27,1%.',implication:'Тензор постепенно увеличивает свой выпуск относительно Контура. Если различие темпов сохранится, преимущество Контура по масштабу может уменьшиться.'};
kontur.marketComparison.conclusion=approved.kontur;
competitors.tenzor.marketComparison.conclusion=approved.saby;
competitors.osnovanie.marketComparison.conclusion='Основание уступило десятую строку Т-Банку в рейтинге за январь–октябрь. За январь–ноябрь Т-Банк сохранил её с выпуском 342 тыс. КЭП. Текущий выпуск Основания не указан, поэтому оценить его динамику нельзя.';
marketPeriodsData.analyses={
 '2026-09': 'ФНС лидирует по выпуску, ИИТ / Госключ сокращает отставание. Среди коммерческих УЦ крупнейшим остаётся АйТи Мониторинг. Тензор и АйТи Мониторинг растут быстрее Контура: +28,5% и +27,0% против +21,5%. Поэтому увеличение доли Контура сопровождается более быстрым ростом этих конкурентов.',
 '2026-10': 'ФНС сохраняет лидерство, ИИТ / Госключ сокращает отставание по выпуску. Среди коммерческих УЦ крупнейшим остаётся АйТи Мониторинг. Тензор растёт быстрее него и Контура: +28,1% против +22,2% и +20,6%. Это усиливает его относительную позицию, хотя по выпуску он уступает обоим игрокам.',
 '2026-11': approved.marketPlayersNovember
};
// Replace only conclusion strings, retaining helpers and every unrelated profile field.
for(const [file,profiles] of [['src/data/kontur.js',[['kontur',kontur]]],['src/data/competitors.js',[['osnovanie',competitors.osnovanie],['tenzor',competitors.tenzor]]]]){
 let source=await fs.readFile(file,'utf8');
 for(const [id,p]of profiles){const start=id==='kontur'?0:source.indexOf('  '+id+': {');if(start<0)throw Error(id);const mc=source.indexOf('"marketComparison"',start);const pos=source.indexOf('"conclusion":',mc);const end=pos+source.slice(pos).match(/^"conclusion":\s*"(?:\\.|[^"\\])*"/)[0].length;source=source.slice(0,pos)+'"conclusion": '+JSON.stringify(p.marketComparison.conclusion)+source.slice(end);}
 await fs.writeFile(file,source);
}
await fs.writeFile('src/data/market.js','export const market = '+JSON.stringify(market,null,2)+';\n');
await fs.writeFile('src/data/market-periods.js','export const marketPeriodsData = '+JSON.stringify(marketPeriodsData,null,2)+';\n');
const notes={
 '2026-09':{totals:[13200000,15920000],analysis:marketPeriodsData.analyses['2026-09'],periodMatch:'I–III кварталы 2026|Январь–сентябрь 2026|Янв–сен 2026|I квартал, II квартал, III квартал 2026'},
 '2026-10':{totals:[14900000,17700000],analysis:marketPeriodsData.analyses['2026-10'],periodMatch:'Январь–октябрь 2026|Янв–окт 2026|I–III кварталы, октябрь 2026|I квартал, II квартал, III квартал, октябрь 2026'}
};
await fs.writeFile('src/data/market-review-notes.js','export const marketReviewNotes = '+JSON.stringify(notes,null,2)+';\n');
console.log('Approved editorial follow-up applied; unrelated profile data retained.');
