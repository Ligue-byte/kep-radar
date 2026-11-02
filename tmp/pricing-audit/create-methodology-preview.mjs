import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const input = 'УЦ Контур — просмотр.html';
const output = 'Превью — источники и методика.html';
let html = await readFile(input,'utf8');
const original = '<span><span class="eyebrow">ИСТОЧНИКИ И МЕТОДИКА</span><strong>Как читать данные и откуда информация</strong></span>';
assert.equal(html.split(original).length-1,1,'Expected one shared methodology renderer');
html = html.replace(original,'<span class="methodology-label" role="heading" aria-level="2">ИСТОЧНИКИ И МЕТОДИКА</span>');
html = html.replace('</head>',`<style>
/* Preview-only overrides; production source and standalone pages are unchanged. */
html { scroll-behavior: auto !important; }
.methodology-fold { border-top: 1px solid var(--line); }
.methodology-fold > summary { min-height: 0; padding: 20px 0; gap: 16px; }
.methodology-fold .methodology-label { color: var(--muted); font-size: 14px; font-weight: 700; line-height: 1.4; letter-spacing: .055em; }
.methodology-fold > summary i { color: var(--muted); font-size: 13px; font-weight: 600; }
.methodology-fold > summary:hover .methodology-label,
.methodology-fold > summary:hover i,
.methodology-fold > summary:focus-visible .methodology-label,
.methodology-fold > summary:focus-visible i { color: var(--navy); }
.methodology-fold .fold-content { padding-top: 8px; padding-bottom: 28px; }
</style></head>`);
html = html.replace('</body>',`<script>
document.title = 'Превью — компактные источники и методика';
requestAnimationFrame(() => {
  const summary = document.querySelector('.methodology-fold > summary');
  if (summary) window.scrollBy(0, summary.getBoundingClientRect().top - innerHeight * .7);
});
</script></body>`);
await writeFile(output,html,'utf8');
console.log(output);
