import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const forbiddenPatterns = [
  /<[^>]*class=["'][^"']*\b(?:eyebrow|conclusion-label)\b[^"']*["'][^>]*>\s*вывод\s+radar\s*<\/[^>]+>[\s\S]{0,500}?<[^>]*class=["'][^"']*\banalysis-note\b[^"']*["']/i,
  /<[^>]*class=["'][^"']*\banalysis-note\b[^"']*["'][^>]*>[\s\S]{0,500}?\bвывод\s+radar\b/i
];

export async function checkAnalysisLabels(files) {
  const targets = [...new Set(files.map((file) => resolve(file)))];
  const violations = [];

  for (const file of targets) {
    let html;
    try {
      html = await readFile(file, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    if (forbiddenPatterns.some((pattern) => pattern.test(html))) violations.push(file);
  }

  if (violations.length) {
    throw new Error(`Запрещённая служебная подпись аналитического вывода найдена в: ${violations.join(', ')}`);
  }

  console.log(`Analysis-label check passed for ${targets.length} HTML file(s).`);
}

async function defaultTargets() {
  const rootFiles = await readdir('.', { withFileTypes: true });
  return [
    'dist/index.html',
    ...rootFiles
      .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
      .map((entry) => entry.name)
  ];
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  await checkAnalysisLabels(process.argv.slice(2).length ? process.argv.slice(2) : await defaultTargets());
}
