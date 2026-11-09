import {readFile,writeFile} from 'node:fs/promises';
const path='research/market/signals/registry-2026-11-06-approved-five.json';
const data=JSON.parse(await readFile(path,'utf8'));
const event=data.events.find(e=>e.id==='epd-mandatory-2026');
event.sources[0].label='Минтранс — правила обмена ЭПД';
const edition=data.editions.find(e=>e.id==='2026-11-06-approved-five');
edition.entries.find(e=>e.eventId===event.id).snapshot=structuredClone(event);
await writeFile(path,JSON.stringify(data,null,2)+'\n');
