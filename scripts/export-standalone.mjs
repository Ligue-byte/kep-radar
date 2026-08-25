import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const dist = join(root, 'dist');
const [main, market, competitors, styles] = await Promise.all([
  readFile(join(dist, 'src', 'main.js'), 'utf8'),
  readFile(join(dist, 'src', 'data', 'market.js'), 'utf8'),
  readFile(join(dist, 'src', 'data', 'competitors.js'), 'utf8'),
  readFile(join(dist, 'src', 'styles.css'), 'utf8'),
]);

const inlineModule = (source) => source
  .replace(/^import[^;]+;\s*/gm, '')
  .replace(/\bexport\s+/g, '');

const script = `${inlineModule(market)}\n${inlineModule(competitors)}\n${inlineModule(main)}`
  .replace(/<\/script/gi, '<\\/script');

const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Радар рынка удостоверяющих центров">
  <title>Радар рынка УЦ</title>
  <style>${styles}</style>
</head>
<body>
  <div id="app"></div>
  <script>${script}</script>
</body>
</html>
`;

const output = join(root, 'Рынок УЦ — просмотр.html');
await writeFile(output, html, 'utf8');
console.log(`Standalone preview written to ${output}`);
