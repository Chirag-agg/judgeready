// Runs a skill on a copy of each fixture, then checks the file it writes.
// Usage: run-fixtures.sh [text]   only runs cases whose name contains the text
// EVAL_RUNS=2 runs each case twice, since one good run can be luck.
//
// A case needs evals/expected/<case>.json, written before the skill:
//   { "file": "RUBRIC.md", "must": ["regex", ...], "mustNot": ["regex", ...] }
// Regexes ignore case. "must" is what the fixture states; "mustNot" is what it doesn't.
// Rules cases also check that every quote in RUBRIC.md is on the page, and that COMPETITION.md holds the whole page.
import fs from 'node:fs';
import path from 'node:path';
import { checkRubric, normalise } from '../skills/hackathon-rules/scripts/check-rubric.mjs';
import { ROOT, isBuilt, tempDir, runClaude, report } from './lib.mjs';

const only = (process.argv[2] || '').toLowerCase();
const runs = Number(process.env.EVAL_RUNS || 1);
const fx = path.join(ROOT, 'fixtures');

// The saved page without the header we put on top of it.
const pageText = (f) => fs.readFileSync(path.join(fx, 'rules', f), 'utf8').replace(/\r\n/g, '\n').split('\n----\n').slice(1).join('\n----\n').trim();

function checkRules(dir, rubric, page) {
  const { checked, problems } = checkRubric(rubric, page);
  const notes = [...problems];
  if (!checked) notes.push('RUBRIC.md has no quotes');
  const saved = path.join(dir, 'COMPETITION.md');
  if (!fs.existsSync(saved)) notes.push('COMPETITION.md was not written');
  else if (!normalise(fs.readFileSync(saved, 'utf8')).includes(normalise(page))) notes.push('COMPETITION.md does not hold the full page');
  return notes;
}

// Permission rules write absolute paths as //c/Users/... on Windows and //home/... elsewhere.
const readRule = `/${path.join(ROOT, 'skills').replace(/\\/g, '/').replace(/^([A-Za-z]):/, (m, d) => `/${d.toLowerCase()}`)}/**`;
const cases = [
  ...fs.readdirSync(path.join(fx, 'rules')).filter((f) => f.endsWith('.txt')).map((f) => ({
    name: `rules-${path.basename(f, '.txt')}`, skill: 'hackathon-rules',
    setup: (dir) => fs.writeFileSync(path.join(dir, 'rules-page.txt'), pageText(f)),
    prompt: 'Read the hackathon rules I saved in rules-page.txt. My time zone is IST (Asia/Kolkata).',
    check: (dir, rubric) => checkRules(dir, rubric, pageText(f)),
  })),
  ...['broken-repo', 'clean-repo'].map((d) => ({
    name: `presubmit-${d}`, skill: 'hackathon-presubmit',
    setup: (dir) => fs.cpSync(path.join(fx, d), dir, { recursive: true }),
    prompt: 'Check this project before I submit it.',
  })),
].filter((c) => c.name.includes(only));
if (!cases.length) { console.error('No matching cases'); process.exit(2); }

async function runCase(c) {
  if (!isBuilt(c.skill)) return { status: 'SKIP', notes: [`${c.skill} not built yet`] };
  const expectedPath = path.join(ROOT, 'evals/expected', `${c.name}.json`);
  if (!fs.existsSync(expectedPath)) return { status: 'FAIL', notes: [`missing evals/expected/${c.name}.json`] };

  const want = JSON.parse(fs.readFileSync(expectedPath, 'utf8'));
  const notes = [];
  const cwd = tempDir();
  c.setup(cwd);
  const { skills, error, cost, denied } = await runClaude({
    prompt: c.prompt, cwd, maxTurns: 40,
    // Lets the skill edit files in the temporary folder and run its own Node scripts.
    args: ['--permission-mode', 'acceptEdits', '--allowedTools', 'Bash(node *)', 'PowerShell(node *)', `Read(${readRule})`],
  });
  if (error) notes.push(error);
  if (!skills.includes(c.skill)) notes.push(`${c.skill} did not fire`);
  const out = path.join(cwd, want.file);
  if (!fs.existsSync(out)) notes.push(`${want.file} was not written`);
  else {
    const text = fs.readFileSync(out, 'utf8');
    for (const r of want.must || []) if (!new RegExp(r, 'i').test(text)) notes.push(`missing: ${r}`);
    for (const r of want.mustNot || []) if (new RegExp(r, 'i').test(text)) notes.push(`should not say: ${r}`);
    if (c.check) notes.push(...c.check(cwd, text));
  }
  const status = error ? 'ERROR' : notes.length ? 'FAIL' : 'PASS';
  // Kept when something is wrong, or with EVAL_KEEP=1, so the output can be read.
  if (status === 'PASS' && !process.env.EVAL_KEEP) fs.rmSync(cwd, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  else notes.push(`output kept in ${cwd}`);
  notes.push(...denied.map((d) => `(blocked: ${d})`));
  return { status, notes, cost };
}

const results = [];
for (const c of cases.flatMap((x) => Array(runs).fill(x))) {
  const { status, notes, cost } = await runCase(c);
  results.push(status);
  console.log(`${status.padEnd(5)}  ${c.name}${cost ? `  $${cost.toFixed(2)}` : ''}${notes.map((n) => `\n         ${n}`).join('')}`);
}
report(results);
