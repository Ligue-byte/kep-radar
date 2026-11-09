import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {checkAnalysisLabels} from '../../scripts/check-analysis-labels.mjs';
const [base,style,app,data]=await Promise.all([readFile('src/styles.css','utf8'),readFile('tmp/market-signals-preview/style-v2.css','utf8'),readFile('src/market-signals.js','utf8'),readFile('research/market/signals/registry-2026-11-05-channel-review.json','utf8')]);
const previewApp=app.replace('export function','function').replaceAll("'#market-signals'","'#archive'").replaceAll("'#market'","'#overview'")+`
const controller=createMarketSignals(JSON.parse(document.getElementById('signals-data').textContent));
const previewRoot=document.getElementById('signals-app');previewRoot.className='market-signals';
function renderPreview(){controller.mount(previewRoot,{archive:location.hash==='#archive'});}
window.addEventListener('hashchange',()=>{renderPreview();window.scrollTo(0,0);});renderPreview();`;
const html=`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Сигналы рынка и архив · Market</title><style>${base}\n${style}</style></head><body><header class="topbar"><a class="logo" href="#overview">РАДАР <span>РЫНКА УЦ</span></a><span class="preview-header-note">Превью блока</span><a class="preview-header-note" href="http://127.0.0.1:4419/#market">К странице Market ↗</a></header><main><div id="signals-app"></div></main><script id="signals-data" type="application/json">${data.replaceAll('<','\\u003c')}</script><script>${previewApp}</script></body></html>`;
await writeFile('Превью — сигналы рынка и архив.html',html);
await mkdir('tmp/market-signals-preview/dist',{recursive:true});
await writeFile('tmp/market-signals-preview/dist/index.html',html);
await checkAnalysisLabels(['Превью — сигналы рынка и архив.html']);
console.log('Signals preview built.');
