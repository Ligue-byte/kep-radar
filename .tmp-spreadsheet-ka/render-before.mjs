import { mkdir, writeFile } from 'node:fs/promises';
import { FileBlob, SpreadsheetFile } from '@oai/artifact-tool';

const inputPath = 'C:/Users/ligue/Downloads/datacompetitor_metrics_2026H1 (1).xlsx';
const previewDir = 'C:/Users/ligue/.codex/worktrees/349e/kep-radar/.tmp-spreadsheet-ka/previews';

await mkdir(previewDir, { recursive: true });
const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(inputPath));
const image = await workbook.render({
  sheetName: 'конкуренты',
  range: 'P1:R22',
  scale: 2,
  format: 'png',
});
await writeFile(`${previewDir}/kaluga-before.png`, new Uint8Array(await image.arrayBuffer()));
