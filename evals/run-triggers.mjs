// Checks that each prompt in triggers.md fires the skill it should, or none.
// Usage: run-triggers.sh [text]   only runs rows whose prompt or skill contains the text
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, isBuilt, tempDir, runClaude, report } from './lib.mjs';

const only = (process.argv[2] || '').toLowerCase();
const rows = fs.readFileSync(path.join(ROOT, 'evals/triggers.md'), 'utf8').split(/\r?\n/)
  .filter((l) => l.startsWith('|'))
  .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
  .slice(2) // header and divider
  .map(([prompt, skill]) => ({ prompt, skill }))
  .filter((r) => `${r.prompt} ${r.skill}`.toLowerCase().includes(only));
if (!rows.length) { console.error('No matching rows in evals/triggers.md'); process.exit(2); }

const results = [];
for (const { prompt, skill } of rows) {
  let status, note;
  if (skill !== 'none' && !isBuilt(skill)) {
    status = 'SKIP'; note = 'not built yet';
  } else {
    // An empty folder, so this repo's own CLAUDE.md can't hint at the answer.
    const cwd = tempDir();
    const { skills, error } = await runClaude({ prompt, cwd, maxTurns: 3, stopOnSkill: true });
    fs.rmSync(cwd, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
    const fired = skills[0] || 'none';
    status = error ? 'ERROR' : fired === skill ? 'PASS' : 'FAIL';
    note = error || `fired ${fired}`;
  }
  results.push(status);
  console.log(`${status.padEnd(5)}  want ${skill.padEnd(21)}  ${note}  <- "${prompt}"`);
}
report(results);
