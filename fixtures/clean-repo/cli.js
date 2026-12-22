import fs from 'node:fs';
import pc from 'picocolors';
import { lateness } from './lateness.js';

const file = process.argv[2] || new URL('./data/sample-arrivals.json', import.meta.url);
const { note, arrivals } = JSON.parse(fs.readFileSync(file, 'utf8'));
if (note) console.log(pc.yellow(note));
for (const r of lateness(arrivals)) console.log(`${r.route.padEnd(5)} ${String(r.share).padStart(3)}% late (${r.late} of ${r.buses})`);
