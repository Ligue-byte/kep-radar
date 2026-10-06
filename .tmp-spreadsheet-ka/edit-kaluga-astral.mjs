import { mkdir, writeFile } from 'node:fs/promises';
import { FileBlob, SpreadsheetFile } from '@oai/artifact-tool';

const inputPath = 'C:/Users/ligue/Downloads/datacompetitor_metrics_2026H1 (1).xlsx';
const outputDir = 'C:/Users/ligue/.codex/worktrees/349e/kep-radar/outputs/kaluga-astral-revenue';
const outputPath = `${outputDir}/datacompetitor_metrics_2026H1 (1).xlsx`;

await mkdir(outputDir, { recursive: true });
const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(inputPath));
const sheet = workbook.worksheets.getItem('конкуренты');

// УЦ Калуга Астрал: реквизиты и бухгалтерская выручка именно АО «КАЛУГА АСТРАЛ».
sheet.getRange('Q7').values = [[4029017981]];
sheet.getRange('Q8').values = [['АО «КАЛУГА АСТРАЛ»']];
sheet.getRange('Q14').values = [['1,176 млрд ₽']];
sheet.getRange('R14').values = [['https://bo.nalog.gov.ru/organizations-card/5757619']];

await workbook.recalculate();

const verification = await workbook.inspect({
  kind: 'table',
  range: 'конкуренты!P1:R22',
  include: 'values,formulas',
  tableMaxRows: 22,
  tableMaxCols: 3,
  tableMaxCellChars: 2000,
});
console.log(verification.ndjson);

const formulaErrors = await workbook.inspect({
  kind: 'match',
  searchTerm: '#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A',
  options: { useRegex: true, maxResults: 100 },
  summary: 'Formula error scan after Kaluga Astral update',
});
console.log(formulaErrors.ndjson);

const preview = await workbook.render({
  sheetName: 'конкуренты',
  range: 'P1:R22',
  scale: 2,
  format: 'png',
});
await writeFile(`${outputDir}/kaluga-astral-after.png`, new Uint8Array(await preview.arrayBuffer()));

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
console.log(JSON.stringify({ outputPath }));
