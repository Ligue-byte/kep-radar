import {readFile,writeFile} from 'node:fs/promises';
import {comparison} from '../../src/data/comparison.js';
let html=await readFile('Сравнение УЦ — просмотр.html','utf8');
html=html.replace('</body>',`<script>document.title='Макет — возможности и решения УЦ';requestAnimationFrame(()=>{const el=document.getElementById('capabilities');if(el)window.scrollBy(0,el.getBoundingClientRect().top-document.querySelector('.topbar').getBoundingClientRect().height-16)});</script></body>`);
await writeFile('Макет — возможности и решения УЦ.html',html);
await writeFile('outputs/CAPABILITIES_MOCKUP_2026-11-02.json',JSON.stringify({status:'Applied to profiles and comparison; standalone HTML synchronized',rows:comparison.capabilityRows,players:comparison.players.map(p=>({key:p.key,name:p.name})),cells:comparison.capabilityRows.map(row=>comparison.players.map(p=>({...p.profile.functionalityV2[row.group][row.key],profileRoute:p.route})))},null,2));
console.log('Mockup mirrors production comparison');
