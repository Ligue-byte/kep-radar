// Approved January–November release. One calculation feeds Market and profile data.
import fs from 'node:fs/promises';
import {market} from '../src/data/market.js';
import {kontur} from '../src/data/kontur.js';
import {competitors} from '../src/data/competitors.js';
const input='research/market/kep-observations-2026-12-10.json';
const observations=JSON.parse(await fs.readFile(input,'utf8'));
const derived=JSON.parse(await fs.readFile('research/market/kep-derived-periods-2026-11-02.json','utf8'));
const current=observations.series.find(s=>s.id==='kep-2026-11-ytd');
const previous=derived.periods.find(s=>s.id==='kep-2025-11-ytd-derived');
const values=s=>Object.fromEntries(s.players.map(p=>[p.entityId,p.value]));
const pv=values(previous),cv=values(current);
const summary=(s,v)=>({total:s.marketTotal,state:v.fns+v.treasury,iit:v.iit,commercial:s.marketTotal-v.fns-v.treasury-v.iit,kontur:v['skb-kontur']+v['sertum-pro']});
const p=summary(previous,pv),c=summary(current,cv);
const num=(n,d=1)=>n.toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=n=>num(n)+'%',signed=n=>(n<0?'−':'+')+pct(Math.abs(n));
const rate=id=>(c[id]/p[id]-1)*100;
const vol=(n,d=3)=>num(n/1e6,d)+' млн';
const change=n=>'+'+(n<1e6?num(n/1000,0)+' тыс.':vol(n,2));
const contribution=Math.round((c.iit-p.iit)/(c.total-p.total)*100);
const baseNote='База января–ноября 2025 рассчитана как итог 2025 года минус декабрь. Значения приблизительные: исходные публикации округлены.';
market.period={...market.period,current:'Январь–ноябрь 2026',previous:'Январь–ноябрь 2025',updatedAt:'10.12.2026'};
market.kepOverview={periodStart:current.periodStart,periodEnd:current.periodEnd,approximate:true,input,sources:[{seriesId:previous.id,label:'База 2025: год и декабрь',href:'https://t.me/ep_uc/4478',publishedAt:'2026-01-13T10:00:53'},{seriesId:current.id,label:'Январь–ноябрь 2026',href:'https://t.me/ep_uc/5948',publishedAt:'2026-12-04T05:03:20Z'}],previous:p,current:c,comparisonNote:baseNote};
market.hero.eyebrow='РЫНОК УЦ · ЯНВАРЬ–НОЯБРЬ 2026';market.hero.title='Рынок КЭП: что изменилось за январь–ноябрь 2026';
market.hero.text=`За январь–ноябрь 2026 года удостоверяющие центры выпустили около ${vol(c.total,1)} квалифицированных сертификатов — на ${pct(rate('total'))} больше, чем за тот же период 2025 года.`;
market.hero.conclusion=`${contribution}% абсолютного прироста рынка обеспечил ИИТ / Госключ. Рынок коммерческих УЦ вырос на ${pct(rate('commercial'))}, а Контур — на ${pct(rate('kontur'))}.`;
for(const card of market.hero.cards){const id=card.id;card.volume=id==='kontur'?num(c[id]/1000,0)+' тыс.':vol(c[id],2);card.growth=signed(rate(id));if(id==='commercial')card.share=pct(c.commercial/c.total*100)+' всего рынка';if(id==='kontur')card.shares=[pct(c.kontur/c.commercial*100)+' коммерческих УЦ',pct(c.kontur/c.total*100)+' всего рынка'];}
for(const s of market.structure.segments){s.previous={volume:vol(p[s.id]),share:+(p[s.id]/p.total*100).toFixed(1)};s.current={volume:vol(c[s.id]),share:+(c[s.id]/c.total*100).toFixed(1)};s.growth=signed(rate(s.id));s.change=change(c[s.id]-p[s.id]);}
market.structure.conclusion=`ИИТ / Госключ обеспечил около ${contribution}% всего прироста рынка. Коммерческие УЦ добавили ${num((c.commercial-p.commercial)/1000,0)} тыс. сертификатов и выросли на ${pct(rate('commercial'))}; их доля снизилась с ${pct(p.commercial/p.total*100)} до ${pct(c.commercial/c.total*100)}.`;
for(const row of market.konturPosition.growth){row.value=+rate(row.id).toFixed(1);row.display=signed(rate(row.id));}
market.konturPosition.conclusion='Контур растёт быстрее коммерческого сегмента, но медленнее Тензора. Доля Контура в коммерческом выпуске увеличилась с 13,4% до 14,0%; во всём рынке она осталась около 5,0%.';
const commonPeriod='Январь–ноябрь 2025 → Январь–ноябрь 2026';
const profileSources={name:'КЭП: январь–ноябрь 2025 и 2026',links:[{label:'Январь–ноябрь 2026 ↗',href:'https://t.me/ep_uc/5948'},{label:'База 2025: год и декабрь ↗',href:'https://t.me/ep_uc/4478'}]};
for(const profile of[kontur,competitors.tenzor,competitors.osnovanie]){const groups=profile.methodologyV2.sources;const i=groups.findIndex(g=>g.links?.some(l=>/ep_uc\/(4241|5838|5948|4478)$/.test(l.href)));if(i<0)groups.push(structuredClone(profileSources));else groups[i]=structuredClone(profileSources);}
for(const profile of[kontur,competitors.tenzor,competitors.osnovanie]){profile.marketComparison.period=commonPeriod;profile.marketComparison.comparisonNote=baseNote;for(const g of profile.marketComparison.growth){if(g.id==='commercial'){g.value=+rate('commercial').toFixed(1);g.display=signed(rate('commercial'));}if(g.id==='kontur'){g.value=+rate('kontur').toFixed(1);g.display=signed(rate('kontur'));}if(g.id==='total'){g.value=+rate('total').toFixed(1);g.display=signed(rate('total'));}}}
kontur.marketComparison.kpis[0]={...kontur.marketComparison.kpis[0],value:'815 → 978 тыс.',note:'+163 тыс. (+20,0%)'};
kontur.marketComparison.kpis[2]={...kontur.marketComparison.kpis[2],value:'13,4% → 14,0%',note:'+0,6 п.п.'};
kontur.marketComparison.conclusion='За январь–ноябрь 2026 года Контур выпустил около 978 тыс. КЭП: +163 тыс. (+20,0%) год к году. Он растёт быстрее коммерческого сегмента (+14,6%) и АйТи Мониторинга (+17,7%), но медленнее Тензора (+27,1%). Доля в коммерческом выпуске выросла с 13,4% до 14,0%.';
const t=competitors.tenzor.marketComparison;
t.kpis[0]={...t.kpis[0],value:'406 → 516 тыс.',note:'+110 тыс. (+27,1%)'};t.kpis[2]={...t.kpis[2],value:'6,7% → 7,4%',note:'+0,7 п.п.'};
const tg=t.growth.find(g=>g.id==='competitor');tg.value=27.1;tg.display='+27,1%';
t.conclusion='За январь–ноябрь 2026 года Тензор выпустил около 516 тыс. КЭП: +110 тыс. (+27,1%) год к году. По темпу роста он опережает АйТи Мониторинг (+17,7%), Контур (+20,0%) и коммерческий сегмент (+14,6%). Доля выросла с 6,7% до 7,4%, место в общем рейтинге — с девятого до восьмого.';
const o=competitors.osnovanie.marketComparison;
o.kpis[0]={...o.kpis[0],value:'417 тыс. → Нет данных',note:'Выпуск Основания за январь–ноябрь 2026 в источнике не указан.'};
o.kpis[1]={...o.kpis[1],value:'Нет данных → Вне топ-10',note:'За 2025 год прямой рейтинг этого периода не подтверждён; за 2026 — опубликованный топ-10.'};
o.kpis[2]={...o.kpis[2],value:'6,9% → Нет данных',note:'Январь–ноябрь 2025 → 2026'};
o.conclusion='Основание отсутствует в опубликованном топ-10 отдельных УЦ за январь–ноябрь 2026 года. Десятую строку сохранил Т-Банк с выпуском 342 тыс. КЭП. Отсутствие Основания в десятке не означает нулевой выпуск; его текущий объём и динамику по этому источнику оценить нельзя.';
const event=competitors.osnovanie.events.find(e=>e.id.startsWith('osnovanie-top10-'));
Object.assign(event,{id:'osnovanie-top10-november-2026',eventDate:'2026-12-04',publishedAt:'2026-12-04',date:'ДЕК 2026',title:'Основание остаётся вне опубликованного топ-10 по выпуску КЭП',summary:'В рейтинге отдельных УЦ за январь–ноябрь 2026 года Основание отсутствует. Десятую строку сохранил Т-Банк с выпуском 342 тыс. КЭП.',details:'Основание отсутствует в опубликованной десятке за январь–октябрь и январь–ноябрь 2026 года. Точное место и объём выпуска за пределами топ-10 не раскрыты.',whyItMatters:'Публичный топ-10 не позволяет оценить текущий выпуск и динамику Основания; отсутствие строки не означает остановку выдачи КЭП.',sources:[{label:'Об ЭП и УЦ',shortLabel:'Об ЭП и УЦ',href:'https://t.me/ep_uc/5948'},{label:'Об ЭП и УЦ — январь–октябрь',shortLabel:'Об ЭП и УЦ',href:'https://t.me/ep_uc/5838'}]});
// Replace only these three data properties; preserve all other source content verbatim.
function replaceProperty(source,key,value,start=0){const quoted='"'+key+'"';let pos=source.indexOf(quoted,start);if(pos<0)throw Error('Missing property '+key);let a=source.indexOf('{',pos+quoted.length),depth=0,str=false,escape=false,b=a;for(;b<source.length;b++){const ch=source[b];if(str){if(escape)escape=false;else if(ch==='\\')escape=true;else if(ch==='"')str=false;}else if(ch==='"')str=true;else if(ch==='{')depth++;else if(ch==='}'&&--depth===0){b++;break;}}return source.slice(0,a)+JSON.stringify(value,null,2)+source.slice(b);}
let ks=await fs.readFile('src/data/kontur.js','utf8');ks=replaceProperty(ks,'marketComparison',kontur.marketComparison);ks=replaceProperty(ks,'methodologyV2',kontur.methodologyV2);await fs.writeFile('src/data/kontur.js',ks);
let cs=await fs.readFile('src/data/competitors.js','utf8');for(const id of['osnovanie','tenzor']){let start=cs.indexOf('  '+id+': {');if(start<0)throw Error('Missing profile '+id);cs=replaceProperty(cs,'marketComparison',competitors[id].marketComparison,start);if(id==='osnovanie'){// Event data needs the same approved November scope; preserve other profile fields.
const marker=cs.indexOf('"events":',start),a=cs.indexOf('[',marker);let depth=0,str=false,esc=false,b=a;for(;b<cs.length;b++){const ch=cs[b];if(str){if(esc)esc=false;else if(ch==='\\')esc=true;else if(ch==='"')str=false;}else if(ch==='"')str=true;else if(ch==='[')depth++;else if(ch===']'&&--depth===0){b++;break;}}cs=cs.slice(0,a)+JSON.stringify(competitors[id].events,null,2)+cs.slice(b);}}
for(const id of['osnovanie','tenzor']){const start=cs.indexOf('  '+id+': {');if(start<0)throw Error('Missing profile '+id);cs=replaceProperty(cs,'methodologyV2',competitors[id].methodologyV2,start);}
await fs.writeFile('src/data/competitors.js',cs);
await fs.writeFile('src/data/market.js',`export const market = ${JSON.stringify(market,null,2)};\n`);
console.log('January–November statistics and dependent profile analyses generated from verified source data.');
