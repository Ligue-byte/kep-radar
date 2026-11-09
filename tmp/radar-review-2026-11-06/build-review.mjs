import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {Workbook,SpreadsheetFile} from '@oai/artifact-tool';
const base=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/,'$1'));
const root=path.resolve(base,'../..');
const content=JSON.parse(await fs.readFile(path.join(base,'review-content.json'),'utf8'));
const wb=Workbook.create();
const ink='#143C54',muted='#647080',rule='#D8E0E6';
function sheet(name,title,note,headers,rows,widths){
 const s=wb.worksheets.add(name);s.showGridLines=false;
 const last=String.fromCharCode(64+headers.length),end=6+rows.length;
 const area=s.getRange(`A1:${last}${end}`);
 area.format.font={name:'Arial',size:10,color:ink};
 area.format.verticalAlignment='top';
 s.getRange(`A2:${last}2`).merge();s.getRange('A2').values=[[title]];
 s.getRange('A2').format.font={name:'Arial',size:15,bold:true,color:ink};
 s.getRange(`A2:${last}2`).format.rowHeight=27;
 s.getRange(`A3:${last}4`).merge();s.getRange('A3').values=[[note]];
 s.getRange(`A3:${last}4`).format.wrapText=true;
 s.getRange('A3').format.font={name:'Arial',size:10,color:muted};
 s.getRange(`A5:${last}5`).format.borders={bottom:{style:'thin',color:rule}};
 s.getRange(`A6:${last}6`).values=[headers];
 s.getRange(`A6:${last}6`).format={fill:ink,font:{name:'Arial',size:10,bold:true,color:'#FFFFFF'},wrapText:true,verticalAlignment:'center',rowHeight:32};
 s.getRange(`A7:${last}${end}`).values=rows;
 s.getRange(`A7:${last}${end}`).format.wrapText=true;
 widths.forEach((w,i)=>s.getRange(`${String.fromCharCode(65+i)}1:${String.fromCharCode(65+i)}${end}`).format.columnWidth=w);
 for(let i=0;i<rows.length;i++){
  const r=i+7;
  const lines=Math.max(...rows[i].map((v,c)=>String(v??'').split('\n').reduce((sum,t)=>sum+Math.max(1,Math.ceil(t.length/(widths[c]*1.04))),0)));
  s.getRange(`A${r}:${last}${r}`).format.rowHeight=Math.max(40,lines*15+13);
  if(i%2===1)s.getRange(`A${r}:${last}${r}`).format.fill='#F3F6F8';
 }
 const t=s.tables.add(`A6:${last}${end}`,true,'Review'+name.replace(/[^A-Za-z0-9]/g,'')+wb.worksheets.items.length);
 t.style='TableStyleLight1';t.showFilterButton=true;
 s.freezePanes.freezeRows(6);s.freezePanes.freezeColumns(2);
 return s;
}
const c=sheet('К согласованию','Радар: предложения к обновлению на 6 ноября 2026',
 'Пять подтверждённых предложений и одна карточка с условием дополнительной проверки. Тексты — на соседнем листе. Сайт не изменён. Поле «Решение» оставлено для согласования.',
 ['ID','Страница','Раздел','Что обновить','Почему это значимо','Период / публикация','Источники','Решение'],
 content.changes,[7,24,25,47,56,28,43,23]);
c.tabColor=ink;
c.getRange('H7:H11').dataValidation={rule:{type:'list',values:['На согласование','Согласовано','Не менять','Обсудить']}};
c.getRange('H7:H12').format.fill='#FFF3CE';
c.getRange('H12').format.font={name:'Arial',size:10,bold:true,color:'#8F5B00'};
const texts=sheet('Тексты','Тексты и показатели для согласования',
 'ID связывает текст с предложением на первом листе. Здесь приведены готовые формулировки без изменения дизайна и структуры блоков.',
 ['ID','Страница','Элемент','Предлагаемый текст'],content.texts,[9,25,26,115]);
const results=sheet('Проверка разделов','Что оставить без изменений и что требует подтверждения',
 'Проверены семь действующих страниц: Рынок, Контур, четыре профиля конкурентов и Сравнение. «Не подтверждено» означает отсутствие достаточного основания для замены, а не доказательство отсутствия изменений.',
 ['Страница','Раздел','Решение','Результат проверки','Основание / ограничение'],content.coverage,[28,39,29,101,66]);
const stats=wb.worksheets.add('Расчёты КЭП');stats.showGridLines=false;
stats.getRange('A1:J23').format.font={name:'Arial',size:10,color:ink};
stats.getRange('A1:J23').format.verticalAlignment='center';
stats.getRange('A2:J2').merge();stats.getRange('A2').values=[['Сопоставимые показатели за январь–сентябрь']];stats.getRange('A2').format.font={name:'Arial',size:15,bold:true,color:ink};
stats.getRange('A3:E3').merge();stats.getRange('A3').values=[['2025: https://t.me/ep_uc/4100']];
stats.getRange('F3:J3').merge();stats.getRange('F3').values=[['2026: https://t.me/ep_uc/5686']];
stats.getRange('A4:J4').merge();stats.getRange('A4').values=[['Квалифицированные сертификаты. Доля — в коммерческом сегменте. Места — после объединения СКБ Контур и Сертум-Про. Исходные числа округлены источником.']];
stats.getRange('A4:J4').format.wrapText=true;stats.getRange('A4:J4').format.rowHeight=30;
stats.getRange('A6:J6').values=[['Игрок / показатель','2025, шт.','2026, шт.','Изменение, шт.','Динамика','Доля 2025','Доля 2026','Изменение, п.п.','Место 2025','Место 2026']];
stats.getRange('A6:J6').format={fill:ink,font:{name:'Arial',size:10,bold:true,color:'#FFFFFF'},wrapText:true,rowHeight:34};
const src=JSON.parse(await fs.readFile(path.join(root,'research/market/kep-observations-2026-11-02.json'),'utf8'));
const prev=src.series.find(x=>x.id==='kep-2025-09-ytd'),curr=src.series.find(x=>x.id==='kep-2026-09-ytd');
const val=(s,id)=>s.players.find(p=>p.entityId===id).value;
const data=[
 ['Весь рынок',prev.marketTotal,curr.marketTotal],
 ['ФНС России',val(prev,'fns'),val(curr,'fns')],
 ['ИИТ / Госключ',val(prev,'iit'),val(curr,'iit')],
 ['Федеральное казначейство',val(prev,'treasury'),val(curr,'treasury')],
 ['Коммерческие УЦ',null,null],
 ['СКБ Контур',val(prev,'skb-kontur'),val(curr,'skb-kontur')],
 ['Сертум-Про',val(prev,'sertum-pro'),val(curr,'sertum-pro')],
 ['Контур: группа',null,null],
 ['АйТи Мониторинг',val(prev,'it-monitoring'),val(curr,'it-monitoring')],
 ['Тензор',val(prev,'tenzor'),val(curr,'tenzor')],
 ['Основание / Аналитический центр',val(prev,'analytical-center'),val(curr,'analytical-center')],
 ['СберКорус',val(prev,'sbercorus'),val(curr,'sbercorus')]
];
stats.getRange('A7:C18').values=data;
stats.getRange('B11:C11').formulas=[['=B7-SUM(B8:B10)','=C7-SUM(C8:C10)']];
stats.getRange('B14:C14').formulas=[['=SUM(B12:B13)','=SUM(C12:C13)']];
const grouped=s=>{
 const rows=s.players.filter(x=>!['skb-kontur','sertum-pro'].includes(x.entityId)).map(x=>({id:x.entityId,value:x.value}));
 rows.push({id:'kontur',value:val(s,'skb-kontur')+val(s,'sertum-pro')});return rows.sort((a,b)=>b.value-a.value);
};
for(let r=7;r<=18;r++){
 stats.getRange(`D${r}:E${r}`).formulas=[[`=C${r}-B${r}`,`=C${r}/B${r}-1`]];
 if(r===11||r>=12)stats.getRange(`F${r}:H${r}`).formulas=[[`=B${r}/$B$11`,`=C${r}/$C$11`,`=(G${r}-F${r})*100`]];
}
for(const[r,id]of [[14,'kontur'],[15,'it-monitoring'],[16,'tenzor'],[17,'analytical-center'],[18,'sbercorus']])stats.getRange(`I${r}:J${r}`).values=[[grouped(prev).findIndex(x=>x.id===id)+1,grouped(curr).findIndex(x=>x.id===id)+1]];
stats.getRange('B7:D18').setNumberFormat('#,##0');stats.getRange('E7:G18').setNumberFormat('0.0%');stats.getRange('H7:H18').setNumberFormat('0.0');stats.getRange('I7:J18').setNumberFormat('0');
stats.getRange('B7:J18').format.horizontalAlignment='right';
for(const [col,width]of Object.entries({A:34,B:18,C:18,D:20,E:14,F:16,G:16,H:18,I:14,J:14}))stats.getRange(`${col}1:${col}23`).format.columnWidth=width;
stats.getRange('A7:J18').format.rowHeight=28;
for(const r of [11,14,16,17])stats.getRange(`A${r}:J${r}`).format.fill='#EEF4F7';
stats.getRange('A20:J21').merge();stats.getRange('A20').values=[['Доли и изменения в п.п. рассчитываются по исходным значениям до округления. Объединение Контура влияет на нумерацию мест: исходные места СКБ Контур и Сертум-Про не подменяют место группы.']];stats.getRange('A20:J21').format.wrapText=true;
stats.freezePanes.freezeRows(6);stats.freezePanes.freezeColumns(1);
wb.recalculate();
assert.equal(stats.getRange('B14').values[0][0],665000);
assert.equal(stats.getRange('C14').values[0][0],808000);
assert.equal(stats.getRange('B11').values[0][0],5040000);
assert.equal(stats.getRange('C11').values[0][0],5720000);
assert.ok(Math.abs(stats.getRange('E16').values[0][0]-(419000/326000-1))<1e-10);
assert.ok(Math.abs(stats.getRange('E17').values[0][0]-(276000/327000-1))<1e-10);
const hashes=JSON.parse(await fs.readFile(path.join(base,'site-hashes-before.json'),'utf8'));
for(const[n,hash]of Object.entries(hashes))assert.equal(crypto.createHash('sha256').update(await fs.readFile(path.join(root,'src/data',n))).digest('hex'),hash,'Site data changed: '+n);
const out=path.join(root,'outputs','Радар — обновления на согласование 06.11.2026.xlsx');
await fs.mkdir(path.dirname(out),{recursive:true});
const xlsx=await SpreadsheetFile.exportXlsx(wb);await xlsx.save(out);
for(const name of ['К согласованию','Тексты','Расчёты КЭП']){
 const png=await wb.render({sheetName:name,range:name==='К согласованию'?'A1:H12':name==='Тексты'?'A13:D26':'A1:J18',scale:1,format:'png'});
 await fs.writeFile(path.join(base,`preview-${name}.png`),new Uint8Array(await png.arrayBuffer()));
}
await fs.writeFile(path.join(base,'verification.json'),JSON.stringify({output:out,proposals:content.changes.length,confirmedProposals:5,conditionalProposal:'U6',reviewedPages:7,coverageRows:content.coverage.length,formulaChecks:'passed',siteDataUnchanged:true,inspection:await wb.inspect({kind:'region',sheetId:'Расчёты КЭП',range:'A11:J18',maxChars:2600})},null,2));
console.log(JSON.stringify({output:out,proposals:content.changes.length,sheets:4,formulaChecks:'passed',siteDataUnchanged:true}));
