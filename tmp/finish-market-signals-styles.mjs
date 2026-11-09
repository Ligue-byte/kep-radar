import {readFile,writeFile} from 'node:fs/promises';
const path='src/styles.css';
const existing=await readFile(path,'utf8');
const marker='/* Market: editorial signals and publication archive. */';
const css=`
.market-signals .signals-title-row { display:flex; justify-content:space-between; align-items:flex-start; gap:32px; margin-bottom:30px; }
.market-signals .signals-title-row h1, .market-signals .signals-title-row h2 { font-size:36px; line-height:1.15; max-width:900px; letter-spacing:-.02em; margin:0; }
.market-signals .signals-archive-link { flex-shrink:0; color:var(--navy); font-size:14px; font-weight:600; margin-top:8px; text-decoration:none; }
.market-signals .signals-archive-link:hover { text-decoration:underline; }
.market-signals .signal-card { display:flex; flex-direction:column; padding:25px 25px 23px; }
.market-signals .signal-card h3 { font-size:23px; line-height:1.2; margin:0 0 15px; }
.market-signals .signal-card>p:not(.event-status) { font-size:16px; line-height:1.5; }
.market-signals .signal-meta-line { display:flex; gap:10px; justify-content:space-between; align-items:center; margin-bottom:8px; }
.market-signals .signal-status { font-size:12px; font-weight:600; color:var(--muted); margin:0; }
.market-signals .event-status { font-size:13px; font-weight:600; color:var(--navy); margin:0 0 12px; }
.market-signals .carry-tag { font-size:10px; white-space:nowrap; color:var(--navy); background:var(--soft); border-radius:3px; padding:4px 6px; }
.market-signals .signal-actions { margin-top:auto; padding-top:18px; gap:12px; }
.market-signals .signal-actions>a { font-size:13px; }
.market-signals .signal-detail-meta { color:var(--muted); font-size:13px; }
.market-signals .signal-panel { margin:0 0 24px; }
.market-signals .signal-panel-content { padding:25px; }
.market-signals .signal-panel-sources a { display:block; margin-bottom:13px; }
.market-signals .event-history { margin-top:20px; color:var(--muted); font-size:13px; }
.market-signals .event-history summary { cursor:pointer; font-weight:600; color:var(--navy); }
.market-signals .event-history ol { list-style:none; padding:0; }
.market-signals .event-history li { display:flex; gap:20px; margin:12px 0; }
.market-signals .event-history time { white-space:nowrap; }
.market-signals .signals-intro { color:var(--muted); max-width:800px; font-size:16px; line-height:1.6; }
.market-signals .archive-filters { display:flex; flex-wrap:wrap; align-items:flex-end; gap:22px; margin:28px 0 18px; }
.market-signals .archive-filters label { display:flex; flex-direction:column; gap:7px; font-size:12px; color:var(--muted); }
.market-signals .archive-filters select { min-height:42px; min-width:175px; border:1px solid var(--line); background:white; color:var(--navy); border-radius:4px; padding:9px 30px 9px 11px; font:inherit; font-size:14px; }
.market-signals .reset-filters { border:0; background:none; color:var(--muted); font:inherit; font-size:13px; padding:12px 0; cursor:pointer; text-decoration:underline; }
.market-signals .archive-count { font-size:13px; color:var(--muted); margin:0 0 25px; }
.market-signals .archive-empty { padding:35px 0; color:var(--muted); }
.market-signals .analysis-note { margin-top:20px; }
.market-signals .signal-row-one { grid-template-columns:1fr; }
.market-signals .signal-row { margin-bottom:20px; }
.market-signals a:focus-visible, .market-signals button:focus-visible, .market-signals select:focus-visible, .market-signals summary:focus-visible { outline:2px solid var(--orange); outline-offset:3px; }
@media(max-width:1024px) {
  .market-signals .signals-title-row { flex-direction:column; gap:12px; }
  .market-signals .signals-title-row h1, .market-signals .signals-title-row h2 { font-size:32px; }
  .market-signals .signals-archive-link { margin-top:0; }
  .market-signals .signal-row { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .market-signals .signal-row-one { grid-template-columns:1fr; }
}
@media(max-width:640px) {
  .market-signals .signal-row { grid-template-columns:1fr; }
  .market-signals .signals-title-row h1, .market-signals .signals-title-row h2 { font-size:28px; }
  .market-signals .signal-card { padding:22px; }
  .market-signals .signal-card h3 { font-size:22px; }
  .market-signals .archive-filters { gap:15px; }
  .market-signals .archive-filters label, .market-signals .archive-filters select { width:100%; }
}
`;
await writeFile(path,existing.split(marker)[0]+marker+'\n'+css);
