// Refresh only the three KEP overview blocks from the verified cumulative facts.
// Other Market sections have independent sources and retain their own periods.
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const inputPath = 'research/market/kep-observations-2026-11-02.json';
const input = JSON.parse(await readFile(inputPath, 'utf8'));
const candidates = input.series.filter(s => s.periodStart.endsWith('-01-01') && Number.isFinite(s.marketTotal));
const current = candidates.sort((a,b) => b.periodEnd.localeCompare(a.periodEnd))[0];
assert.ok(current, 'A verified cumulative period is required');
const year = Number(current.periodStart.slice(0,4));
const previous = input.series.find(s => s.periodStart === `${year-1}-01-01` && s.periodEnd === `${year-1}${current.periodEnd.slice(4)}`);
assert.ok(previous, 'The same period of the previous year is required');
const periods = [previous, current].map(s => {
  const values = Object.fromEntries(s.players.map(p => [p.entityId,p.value]));
  for (const id of ['fns','treasury','iit','skb-kontur','sertum-pro']) assert.ok(Number.isFinite(values[id]), `Missing ${id} in ${s.id}`);
  assert.ok(Number.isFinite(s.marketTotal));
  const state = values.fns + values.treasury;
  return { total:s.marketTotal, state, iit:values.iit, commercial:s.marketTotal-state-values.iit, kontur:values['skb-kontur']+values['sertum-pro'] };
});
const [p,c] = periods;
const n = (value,digits=1) => value.toLocaleString('ru-RU',{minimumFractionDigits:digits,maximumFractionDigits:digits});
const pct = (value,digits=1) => `${n(value,digits)}%`;
const growth = id => (c[id]/p[id]-1)*100;
const positive = value => `${value>=0?'+':'−'}${n(Math.abs(value))}%`;
const volume = (value,digits=3) => `${n(value/1e6,digits)} млн`;
const change = value => `${value>=0?'+':'−'}${Math.abs(value)<1e6?n(Math.abs(value)/1000,0)+' тыс.':volume(Math.abs(value),2)}`;
const monthNames = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const endMonth = Number(current.periodEnd.slice(5,7));
const span = endMonth===1?'январь':`январь–${monthNames[endMonth-1]}`;
const label = y => `${span[0].toUpperCase()+span.slice(1)} ${y}`;
const contribution = Math.round((c.iit-p.iit)/(c.total-p.total)*100);
const commercialShare = r => r.kontur/r.commercial*100;
const marketShare = r => r.kontur/r.total*100;
const deltaShare = (fn,digits=1) => `${fn(c)-fn(p)>=0?'+':'−'}${n(Math.abs(fn(c)-fn(p)),digits)} п.п.`;
const provenance = {
  periodStart:current.periodStart,periodEnd:current.periodEnd,approximate:true,
  input:inputPath,
  sources:[previous,current].map(s=>{const source=input.sources.find(x=>x.id===s.sourceImage);assert.ok(source?.messageUrl);return {seriesId:s.id,label:label(Number(s.periodStart.slice(0,4))),href:source.messageUrl,publishedAt:source.publishedAt};}),
  previous:p,current:c
};
const hero = {
  eyebrow:`РЫНОК УЦ · ${span.toUpperCase()} ${year}`,
  title:`Рынок КЭП: что изменилось за ${span} ${year}`,
  text:`За ${span} ${year} года удостоверяющие центры выпустили ${volume(c.total,2)} квалифицированных сертификатов — на ${pct(growth('total'))} больше, чем годом ранее.`,
  conclusion:`${contribution}% абсолютного прироста рынка обеспечил ИИТ / Госключ. Рынок коммерческих УЦ вырос на ${pct(growth('commercial'))}, а Контур — на ${pct(growth('kontur'))}.`,
  cards:[
    {id:'total',title:'Весь рынок',volume:volume(c.total,2),unit:'сертификатов',growth:positive(growth('total'))},
    {id:'commercial',title:'Коммерческие УЦ',volume:volume(c.commercial,2),unit:'сертификатов',growth:positive(growth('commercial')),share:`${pct(c.commercial/c.total*100)} всего рынка`},
    {id:'kontur',title:'Контур',subtitle:'СКБ Контур + Сертум-Про',volume:`${n(c.kontur/1000,0)} тыс.`,unit:'сертификатов',growth:positive(growth('kontur')),shares:[`${pct(commercialShare(c))} коммерческих УЦ`,`${pct(marketShare(c))} всего рынка`],info:'Доля по выпускам не равна доле клиентов или выручки.',href:'#kontur'}
  ]
};
const old = (await import('../src/data/market.js')).market;
const structure = {
  segments:old.structure.segments.map(segment=>({...segment,growth:positive(growth(segment.id)),change:change(c[segment.id]-p[segment.id]),previous:{volume:volume(p[segment.id]),share:Number(n(p[segment.id]/p.total*100).replace(',','.'))},current:{volume:volume(c[segment.id]),share:Number(n(c[segment.id]/c.total*100).replace(',','.'))}})),
  conclusion:`ИИТ / Госключ обеспечил около ${contribution}% всего прироста рынка. Рынок коммерческих УЦ добавил ${n((c.commercial-p.commercial)/1000,0)} тыс. сертификатов и вырос на ${pct(growth('commercial'))}. Его доля во всём рынке снизилась с ${pct(p.commercial/p.total*100)} до ${pct(c.commercial/c.total*100)}.`
};
const konturPosition = {
  growth:old.konturPosition.growth.map(item=>({...item,value:Number(growth(item.id).toFixed(1)),display:positive(growth(item.id))})),
  shares:[
    {title:'Контур во всем рынке',values:`${pct(marketShare(p),2)} → ${pct(marketShare(c),2)}`,delta:deltaShare(marketShare,2)},
    {title:'Контур на рынке коммерческих УЦ',values:`${pct(commercialShare(p))} → ${pct(commercialShare(c))}`,delta:deltaShare(commercialShare)}
  ],
  conclusion:`Контур увеличил выпуск на ${pct(growth('kontur'))}, опередив рост коммерческих УЦ (${positive(growth('commercial'))}). Доля Контура в коммерческом сегменте выросла с ${pct(commercialShare(p))} до ${pct(commercialShare(c))}; во всём рынке почти не изменилась.`
};
let source = await readFile('src/data/market.js','utf8');
const block = (key,value) => `  ${key}: ${JSON.stringify(value,null,2).replaceAll('\n','\n  ')},\n`;
source = source.replace(/  hero: \{[\s\S]*?(?=  ranking: \{)/,block('hero',hero)+block('structure',structure)+block('konturPosition',konturPosition));
source = source.replace(/  period: \{[^\n]+\},/,`  period: ${JSON.stringify({...old.period,current:label(year),previous:label(year-1)})},`);
if(source.includes('  kepOverview: ')) source=source.replace(/  kepOverview: \{[\s\S]*?(?=  period: )/,block('kepOverview',provenance));
else source=source.replace(/export const market = \{\r?\n/,'export const market = {\n'+block('kepOverview',provenance));
await writeFile('src/data/market.js',source);
console.log(`Updated three KEP overview blocks: ${label(year)} / ${label(year-1)}. Other sections retained.`);
