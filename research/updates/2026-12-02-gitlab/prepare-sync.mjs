import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sourceCommit = '87a4098';
const sourceBase = '42170cd';
const gitlabBase = '7d8972c8d75b338ddace3d8c79eb6bae1bd958d6';
const recordDirectory = 'research/updates/2026-12-02-gitlab';
const git = (...args) => execFileSync('git', args, { maxBuffer: 64 * 1024 * 1024 });
const diff = git('diff', '--name-status', '--no-renames', '-z', sourceBase, sourceCommit).toString('utf8').split('\0');
const actions = [];
const files = [];
for (let index = 0; index < diff.length - 1; index += 2) {
  const [status, path] = diff.slice(index, index + 2);
  if (!['A', 'M', 'D'].includes(status)) throw new Error(`Unsupported action: ${status}`);
  if (status === 'D') {
    actions.push({ action: 'delete', file_path: path });
    files.push({ path, action: 'delete' });
    continue;
  }
  const content = git('show', `${sourceCommit}:${path}`);
  const action = status === 'A' ? 'create' : 'update';
  actions.push({ action, file_path: path, encoding: 'base64', content: content.toString('base64') });
  files.push({ path, action, bytes: content.length, gitBlob: git('rev-parse', `${sourceCommit}:${path}`).toString('utf8').trim(), sha256: createHash('sha256').update(content).digest('hex') });
}
const plan = {
  date: '2026-12-02',
  authorization: 'Теперь надо внести обновление папок в репозитории с учетом сегодняшних данных и выложить на сайт',
  sourceCommit: git('rev-parse', sourceCommit).toString('utf8').trim(),
  sourceBase: git('rev-parse', sourceBase).toString('utf8').trim(),
  repository: 'https://git.skbkontur.ru/kep-radar/kep-radar',
  targetBranch: 'MVP-v2',
  gitlabBase,
  approvals: ['research/updates/2026-12-02/approval.json', 'research/updates/2026-12-02/approval-addendum.json', 'research/updates/2026-12-02-kontur-categories/approval.json'],
  validation: { syntax: true, testsPassed: 41, testsFailed: 0, buildPages: true },
  files,
  publicationStatus: 'Prepared; publication not yet verified'
};
mkdirSync(recordDirectory, { recursive: true });
writeFileSync(join(recordDirectory, 'plan.json'), JSON.stringify(plan, null, 2) + '\n');
const planBytes = Buffer.from(JSON.stringify(plan, null, 2) + '\n');
actions.push({ action: 'create', file_path: `${recordDirectory}/plan.json`, encoding: 'base64', content: planBytes.toString('base64') });
const payloadDirectory = mkdtempSync(join(tmpdir(), 'radar-gitlab-sync-2026-12-02-'));
const batchPaths = [];
let batch = [];
let batchBytes = 0;
function saveBatch() {
  if (!batch.length) return;
  const path = join(payloadDirectory, `batch-${batchPaths.length}.json`);
  writeFileSync(path, JSON.stringify(batch));
  batchPaths.push(path);
  batch = [];
  batchBytes = 0;
}
for (const action of actions) {
  const size = JSON.stringify(action).length;
  if (batchBytes + size > 2000000) saveBatch();
  batch.push(action);
  batchBytes += size;
}
saveBatch();
console.log(JSON.stringify({ planPath: `${recordDirectory}/plan.json`, payloadDirectory, batchPaths, actions: actions.length, sourceBytes: files.reduce((total, file) => total + (file.bytes || 0), 0), filesByRoot: files.reduce((result, file) => { const root = file.path.includes('/') ? file.path.split('/')[0] : 'root'; result[root] = (result[root] || 0) + 1; return result; }, {}) }));
