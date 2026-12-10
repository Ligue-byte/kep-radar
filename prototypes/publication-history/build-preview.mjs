import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const evidence = JSON.parse(await fs.readFile(path.join(root, 'snapshot-evidence.json'), 'utf8'));
const publications = [];
const viewers = {};
const names = { '2026-10': 'Октябрь 2026', '2026-11': 'Ноябрь 2026', '2026-12': 'Декабрь 2026' };

for (const release of evidence.commits) {
  const dir = path.join(root, 'snapshots', release.id);
  const entries = evidence.files.filter(x => x.id === release.id);
  const hashes = [];
  const assets = new Map();
  for (const entry of entries) {
    const bytes = await fs.readFile(path.join(dir, entry.path));
    const sha = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
    if (sha !== entry.gitBlobSha) throw new Error(`Snapshot hash mismatch: ${release.id}/${entry.path}`);
    hashes.push({ path: entry.path, gitBlobSha: sha, sha256: createHash('sha256').update(bytes).digest('hex') });
    if (/\.(png|svg|jpe?g|webp)$/i.test(entry.path)) {
      const mime = entry.path.endsWith('.svg') ? 'image/svg+xml' : entry.path.endsWith('.png') ? 'image/png' : 'image/jpeg';
      assets.set(entry.path, `data:${mime};base64,${bytes.toString('base64')}`);
    }
  }
  const embedAssets = text => {
    for (const [asset, url] of assets) text = text.split('./' + asset).join(url).split(asset).join(url);
    return text;
  };
  const modules = new Set();
  const bundled = [];
  const visit = async filename => {
    if (modules.has(filename)) return;
    modules.add(filename);
    let text = await fs.readFile(path.join(dir, filename), 'utf8');
    const imports = [...text.matchAll(/^\s*import\s+([^;]+?)\s+from\s+['"]([^'"]+)['"]\s*;/gm)];
    for (const item of imports) {
      const dependency = path.posix.normalize(path.posix.join(path.posix.dirname(filename), item[2]));
      await visit(dependency);
      const binding = item[1].trim();
      if (!binding.startsWith('{')) throw new Error(`Unsupported import: ${filename}`);
      text = text.replace(item[0], `\nconst ${binding.replace(/\s+as\s+/g, ': ')} = __radarModules[${JSON.stringify(dependency)}];`);
    }
    const exports = [];
    text = text.replace(/\bexport\s+(const|let|var|function|class)\s+(\w+)/g, (_, type, name) => {
      exports.push(name);
      return `${type} ${name}`;
    });
    text = text.replace(/\bexport\s*\{([^}]+)\}\s*;?/g, (_, list) => {
      exports.push(...list.split(',').map(x => x.trim()).filter(Boolean));
      return '';
    });
    if (/^\s*(import |export )/m.test(text)) throw new Error(`Unbundled module statement: ${filename}`);
    bundled.push(`__radarModules[${JSON.stringify(filename)}] = (() => {\n${embedAssets(text)}\nreturn { ${exports.join(', ')} };\n})();`);
  };
  await visit('src/main.js');
  const main = await fs.readFile(path.join(dir, 'src/main.js'), 'utf8');
  const data = await import(new URL(`./snapshots/${release.id}/src/data/competitors.js`, import.meta.url));
  const { market } = await import(new URL(`./snapshots/${release.id}/src/data/market.js`, import.meta.url));
  const periodLabel = market.period.current;
  const monthNames = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
  const lastMonth = periodLabel.toLowerCase().match(/[–—-]([а-яё]+)/u)?.[1];
  const periodId = market.kepOverview?.periodEnd?.slice(0,7) ?? periodLabel.match(/20\d{2}/)[0]+'-'+String(monthNames.indexOf(lastMonth)+1).padStart(2,'0');
  const modernMenu = main.includes('publishedCompetitors');
  const competitors = (data.competitorList ?? Object.values(data.competitors)).filter(c => c.showInMenu !== false && (!modernMenu || c.hero && c.marketComparison)).map(c => ({ slug: c.slug, label: c.shortName ?? c.name }));
  const comparison = /<a\b[^>]*href=["']#comparison["']/.test(main);
  const css = embedAssets(await fs.readFile(path.join(dir, 'src/styles.css'), 'utf8'));
  const clock = `const __publicationTime = Date.parse(${JSON.stringify(release.publishedAt)}); const __OriginalDate = Date; window.Date = new Proxy(__OriginalDate, { construct(target, args) { return Reflect.construct(target, args.length ? args : [__publicationTime]); }, apply() { return new __OriginalDate(__publicationTime).toString(); }, get(target, key) { return key === 'now' ? () => __publicationTime : Reflect.get(target, key); } });`;
  const script = `${clock}\nconst __radarModules = Object.create(null);\n${bundled.join('\n')}`.replace(/<\/script/gi, '<\\/script');
  const html = (await fs.readFile(path.join(dir, 'index.html'), 'utf8'))
    .replace(/<link[^>]*href=["']\.\/src\/styles\.css["'][^>]*>/, () => `<style>${css}\n.topbar{display:none!important}html{scroll-behavior:auto}</style>`)
    .replace(/<script[^>]*src=["']\.\/src\/main\.js["'][^>]*>\s*<\/script>/, () => `<script>${script}</script>`);
  viewers[release.id] = html;
  publications.push({ id: release.id, label: names[release.id], periodId, periodLabel, publishedAt: release.publishedAt, commit: release.sha, workflowUrl: release.workflowUrl, competitors, comparison, fileHashes: hashes });
}
const monthAbbreviations = new Map([
  ['январь','янв'],['февраль','фев'],['март','мар'],['апрель','апр'],
  ['май','май'],['июнь','июн'],['июль','июл'],['август','авг'],
  ['сентябрь','сен'],['октябрь','окт'],['ноябрь','ноя'],['декабрь','дек']
]);
const shortPeriodLabel = label => label.replace(/[А-Яа-яЁё]+/gu,(word,offset)=>{
  const short = monthAbbreviations.get(word.toLowerCase());
  return short ? (offset===0 ? short[0].toUpperCase()+short.slice(1) : short) : word;
});
const periods = [...new Map(publications.map(p=>[p.periodId,{id:p.periodId,label:p.periodLabel,shortLabel:shortPeriodLabel(p.periodLabel),publicationId:p.id}])).values()].sort((a,b)=>b.id.localeCompare(a.id));
const catalog = { currentId:'2026-12', latestPeriodId:periods[0].id, timeZone:'Asia/Yekaterinburg', publications, periods, menuPeriodIds:periods.filter(p=>p.id>='2026-09').map(p=>p.id) };
await fs.writeFile(path.join(root, 'catalog.json'), JSON.stringify(catalog, null, 2));
const pickerCss = await fs.readFile(path.join(root, 'period-picker.css'), 'utf8');
const payload = JSON.stringify({ catalog, viewers, pickerCss }).replace(/</g, '\\u003c');
const css = await fs.readFile(path.join(root, 'prototype.css'), 'utf8');
const js = await fs.readFile(path.join(root, 'prototype.js'), 'utf8');
const shell = await fs.readFile(path.join(root, 'prototype-shell.html'), 'utf8');
const output = shell.replace('<!-- PROTOTYPE_STYLE -->', () => `<style>${css}\n${pickerCss}</style>`).replace('<!-- PROTOTYPE_DATA -->', () => `<script id="publication-data" type="application/json">${payload}</script>`).replace('<!-- PROTOTYPE_SCRIPT -->', () => `<script>${js}</script>`);
await fs.writeFile(path.join(root, 'index.html'), output);
console.log(JSON.stringify({ publications: publications.map(p => ({ id: p.id, comparison: p.comparison, competitors: p.competitors.map(c => c.slug) })), sourceFilesVerified: evidence.files.length, standaloneBytes: Buffer.byteLength(output) }));
