import {readFile,writeFile} from 'node:fs/promises';
const root='research/updates/2026-12-02/';
const a=JSON.parse(await readFile(root+'approval.json','utf8'));
let cs=await readFile('src/data/competitors.js','utf8');
cs=cs.replace('Акция на четыре КЭП сотрудников с КриптоПро CSP завершилась 30 ноября 2026 года. С 1 сентября по 30 ноября комплект предлагался за 12 750 ₽ вместо 17 000 ₽.','Акция на четыре комплекта «Для корпоративных систем ЭДО + КриптоПро CSP» завершилась 30 ноября 2026 года. С 1 сентября по 30 ноября комплект предлагался за 12 750 ₽ вместо 17 000 ₽.');
cs=cs.replaceAll('Прайс Такскома для Москвы и МО от 02.11.2026 ↗','Прайс Такскома для Москвы и МО · действует с 02.11.2026 ↗');
await writeFile('src/data/competitors.js',cs);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rows=a.rows.map(r=>({...r,after:a.pendingDrafts[r.number]?.text??r.after,version:a.pendingDrafts[r.number]?a.pendingDrafts[r.number].version.replace('ожидает согласования','согласовано в чате 02.12.2026'):r.version}));
for(const r of rows){
 if([8,9].includes(r.number))r.after=r.after.replace('Для расчёта его выпуска, доли и годовой динамики за январь–октябрь требуется отдельное значение','Данные за октябрь по Основанию в источнике отсутствуют').replace('Для оценки динамики Основания нужен его фактический накопительный выпуск за январь–октябрь.','Данные за октябрь по Основанию в источнике отсутствуют.');
 if([12,16].includes(r.number))r.after='На сайте в выпуске 02.12.2026 не размещается. Наблюдение хранится во внутреннем журнале источников рабочего репозитория. Отдельного раздела исследований на сайте нет.';
 if(r.number===14)r.after='Объединено с согласованным пунктом 13: в «Продукты и цены → Акции и специальные предложения» Такскома размещён текст о завершении акции.';
 r.releaseStatus=a.approved.includes(r.number)?'Применено в выпуске 02.12.2026':r.number===14?'Учтено через пункт 13':[12,16].includes(r.number)?'В выпуск не входит':'На вычитке · новая редакция';
}
await writeFile(root+'review-current.json',JSON.stringify({date:'2026-12-02',rows},null,2)+'\n');
const old=await readFile('reviews/2026-12-01-all-pages.html','utf8'),style=old.match(/<style>([\s\S]*?)<\/style>/)[1];
const link='https://docs.google.com/spreadsheets/d/1oa-QubX3hyzqpLXZiq3uiNLHn35OBPaO5c-piu8AQlo/edit#gid=1945117190&fvid=814538864';
const html='<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Radar — решения по обновлениям · 02.12.2026</title><style>'+style+'</style></head><body><main><p class="status">На вычитке · оставшиеся пункты</p><h1>Решения по актуальным обновлениям Radar</h1><p>В выпуск 2 декабря входят 14 согласованных пунктов: '+a.approved.join(', ')+'. Пункт 14 учтён через пункт 13. Редакции №5 v3 и №11 v4 согласованы в чате 2 декабря. Пункты 12 и 16 в этот выпуск не входят.</p><p><a href="'+esc(link)+'">Открыть таблицу для комментариев и согласования</a>. D — последнее предложение, G — ответ, F — ваше решение, I — результат применения. Прежние периоды скрыты фильтром «Актуальные обновления».</p>'+rows.map(r=>'<article class="review-item" id="change-'+r.number+'"><h2>'+r.number+'. '+esc(r.page)+'</h2><p class="status">'+esc(r.releaseStatus)+'</p><p>'+esc(r.version)+'</p><div class="comparison"><div class="before"><h3>Было на сайте</h3><div class="copy">'+esc(r.before)+'</div></div><div><h3>'+(a.approved.includes(r.number)?'Редакция выпуска':'Текущее решение / предложение')+'</h3><div class="copy">'+esc(r.after)+'</div></div></div><div class="sources"><strong>Источники</strong>'+r.sources.map((href,i)=>'<a href="'+esc(href)+'" target="_blank" rel="noreferrer">Источник '+(i+1)+' ↗</a>').join('')+'</div></article>').join('')+'</main></body></html>';
await writeFile('reviews/2026-12-01-all-pages.html',html);
console.log('Prepared current review copy and exact approved price wording.');
