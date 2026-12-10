import fs from 'node:fs/promises';
import {competitors} from '../../../src/data/competitors.js';
await fs.writeFile('research/updates/2026-12-08-competitors-preview/candidate-competitors.json',JSON.stringify(competitors,null,2)+'\n');
console.log('Competitor HTML data generated directly from approved canonical sources.');
