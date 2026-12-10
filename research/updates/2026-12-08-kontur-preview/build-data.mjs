import fs from 'node:fs/promises';
import {kontur} from '../../../src/data/kontur.js';
await fs.writeFile('research/updates/2026-12-08-kontur-preview/candidate-kontur.json',JSON.stringify(kontur,null,2)+'\n');
console.log('Kontur HTML data generated directly from approved canonical source.');
