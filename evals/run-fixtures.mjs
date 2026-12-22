// Runs a skill on a copy of each fixture, then checks the file it writes.
// Usage: run-fixtures.sh [text]   only runs cases whose name contains the text
//
// A case needs evals/expected/<case>.json, written before the skill:
//   { "file": "RUBRIC.md", "must": ["regex", ...], "mustNot": ["regex", ...] }
// Regexes ignore case. "must" is what the fixture states; "mustNot" is what it doesn't.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, isBuilt, tempDir, runClaude, report } from './lib.mjs';

const only = (process.argv[2] || '').toLowerCase();
const fx = path.join(ROOT, 'fixtures');
const cases = [
  ...fs.readdirSync(path.join(fx, 'rules')).filter((f) => f.endsWith('.txt')).map((f) => ({
    name: `rules-${path.basename(f, '.txt')}`, skill: 'hackathon-rules',
    setup: (dir) => fs.copyFileSync(path.join(fx, 'rules', f), path.join(dir, 'rules-page.txt')),
    prompt: 'Read the hackathon rules in rules-page.txt. My time zone is IST (Asia/Kolkata).',
  })),
  ...['broken-repo', 'clean-repo'].map((d) => ({
    name: `presubmit-${d}`, skill: 'hackathon-presubmit',
    setup: (dir) => fs.cpSync(path.join(fx, d), dir, { recursive: true }),
    prompt: 'Check this project before I submit it.',
  })),
].filter((c) => c.name.includes(only));
if (!cases.length) { console.error('No matching cases'); process.exit(2); }

const results = [];
for (const c of cases) {
  let status, notes = [];
  const expectedPath = path.join(ROOT, 'evals/expected', `${c.name}.json`);
  if (!isBuilt(c.skill)) {
    status = 'SKIP'; notes = [`${c.skill} not built yet`];
  } else if (!fs.existsSync(expectedPath)) {
    status = 'FAIL'; notes = [`missing evals/expected/${c.name}.json`];
  } else {
    const want = JSON.parse(fs.readFileSync(expectedPath, 'utf8'));
    const cwd = tempDir();
    c.setup(cwd);
    const { skills, error } = await runClaude({
      prompt: c.prompt, cwd, maxTurns: 40, args: ['--permission-mode', 'acceptEdits'],
    });
    const out = path.join(cwd, want.file);
    if (error) notes.push(error);
    if (!skills.includes(c.skill)) notes.push(`${c.skill} did not fire`);
    if (!fs.existsSync(out)) notes.push(`${want.file} was not written`);
    else {
      const text = fs.readFileSync(out, 'utf8');
      for (const r of want.must || []) if (!new RegExp(r, 'i').test(text)) notes.push(`missing: ${r}`);
      for (const r of want.mustNot || []) if (new RegExp(r, 'i').test(text)) notes.push(`should not say: ${r}`);
    }
    status = error ? 'ERROR' : notes.length ? 'FAIL' : 'PASS';
    // Keep the folder when something is wrong, so the output can be read.
    if (status === 'PASS') fs.rmSync(cwd, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
    else notes.push(`output kept in ${cwd}`);
  }
  results.push(status);
  console.log(`${status.padEnd(5)}  ${c.name}${notes.map((n) => `\n         ${n}`).join('')}`);
}
report(results);
