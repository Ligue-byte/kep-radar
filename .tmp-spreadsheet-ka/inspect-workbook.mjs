import { FileBlob, SpreadsheetFile } from '@oai/artifact-tool';

const inputPath = 'C:/Users/ligue/Downloads/datacompetitor_metrics_2026H1 (1).xlsx';
const input = await FileBlob.load(inputPath);
const workbook = await SpreadsheetFile.importXlsx(input);

const overview = await workbook.inspect({
  kind: 'workbook,sheet,table',
  maxChars: 16000,
  tableMaxRows: 12,
  tableMaxCols: 20,
  tableMaxCellChars: 120,
});
console.log(overview.ndjson);

const matches = await workbook.inspect({
  kind: 'match',
  searchTerm: 'Калуга Астрал|АСТРАЛ-СОФТ|4027145240|4029017981|Выручка',
  options: { useRegex: true, maxResults: 200 },
  maxChars: 20000,
  summary: 'Locate Kaluga Astral identifiers and revenue',
});
console.log(matches.ndjson);

const kaluga = await workbook.inspect({
  kind: 'table',
  range: 'конкуренты!P1:R22',
  include: 'values,formulas',
  tableMaxRows: 22,
  tableMaxCols: 3,
  tableMaxCellChars: 2000,
});
console.log(kaluga.ndjson);
