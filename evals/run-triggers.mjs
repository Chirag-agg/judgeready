// Checks that each prompt in triggers.md fires the skill it should, or none.
// Usage: run-triggers.sh [text]   only runs rows whose prompt or skill contains the text
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, isBuilt, tempDir, removeTemp, runClaude, report } from './lib.mjs';

const only = (process.argv[2] || '').toLowerCase();
const rows = fs.readFileSync(path.join(ROOT, 'evals/triggers.md'), 'utf8').split(/\r?\n/)
  .filter((l) => l.startsWith('|'))
  .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
  .slice(2) // header and divider
  .map(([prompt, skill]) => ({ prompt, skill }))
  .filter((r) => `${r.prompt} ${r.skill}`.toLowerCase().includes(only));
if (!rows.length) { console.error('No matching rows in evals/triggers.md'); process.exit(2); }

// Prompts don't affect each other, so a few run at once. EVAL_JOBS=1 runs them one by one.
const results = [];
async function runRow({ prompt, skill }) {
  let status, note;
  if (skill !== 'none' && !isBuilt(skill)) {
    status = 'SKIP'; note = 'not built yet';
  } else {
    // An empty folder, so this repo's own CLAUDE.md can't hint at the answer.
    const cwd = tempDir();
    const { skills, error } = await runClaude({ prompt, cwd, maxTurns: 3, stopOnSkill: true });
    removeTemp(cwd);
    const fired = skills[0] || 'none';
    status = error ? 'ERROR' : fired === skill ? 'PASS' : 'FAIL';
    note = error || `fired ${fired}`;
  }
  results.push(status);
  console.log(`${status.padEnd(5)}  want ${skill.padEnd(21)}  ${note}  <- "${prompt}"`);
}
const queue = [...rows];
await Promise.all(Array.from({ length: Number(process.env.EVAL_JOBS || 5) }, async () => { while (queue.length) await runRow(queue.shift()); }));
report(results);
