// Runs a skill on a copy of each fixture, then checks the files it writes.
// Usage: run-fixtures.sh [text]   only runs cases whose name contains the text
// EVAL_RUNS=2 runs each case twice, since one good run can be luck.
//
// A case needs evals/expected/<case>.json, written before the skill. One object per file, or a list of them.
// { "file": "...", "absent": true } means the file must not be there, "unchanged": true that the skill must not edit it,
// and "reply": true checks the last chat message instead of a file.
//   { "file": "RUBRIC.md", "must": ["regex", ...], "mustNot": ["regex", ...] }
// Regexes ignore case. "must" is what the fixture states; "mustNot" is what it doesn't.
// Rules cases also check that every quote in RUBRIC.md is on the page, and that COMPETITION.md holds the whole page.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { checkRubric, normalise } from '../skills/hackathon-rules/scripts/check-rubric.mjs';
import { ROOT, isBuilt, tempDir, removeTemp, runClaude, report } from './lib.mjs';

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
// The skill's own check runs on the output, whether or not the skill ran it.
function checkPlan(dir) {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'skills/hackathon-plan/scripts/check-plan.mjs')], { cwd: dir, encoding: 'utf8' });
  return r.status === 0 ? [] : `${r.stdout}${r.stderr}`.split('\n').filter((l) => l.trim());
}
const plan = (name, from, prompt, extra) => ({
  name: `plan-${name}`, skill: 'hackathon-plan', prompt, check: checkPlan,
  setup: (dir) => { fs.cpSync(path.join(fx, 'plan', from), dir, { recursive: true }); extra?.(dir); },
});
const soloPrompt = 'Plan the build for this hackathon project. My answers are in idea.md. I am in IST.';

const cases = [
  ...fs.readdirSync(path.join(fx, 'rules')).filter((f) => f.endsWith('.txt')).map((f) => ({
    name: `rules-${path.basename(f, '.txt')}`, skill: 'hackathon-rules',
    setup: (dir) => fs.writeFileSync(path.join(dir, 'rules-page.txt'), pageText(f)),
    prompt: 'Read the hackathon rules I saved in rules-page.txt. My time zone is IST (Asia/Kolkata).',
    check: (dir, rubric) => checkRules(dir, rubric, pageText(f)),
  })),
  plan('solo', 'solo', soloPrompt),
  plan('team', 'team', 'Plan the build for this hackathon project. Our answers are in idea.md. We are in IST. We know the deadline has passed, this is a practice run, so go ahead.'),
  plan('agents-md', 'solo', soloPrompt, (dir) => fs.writeFileSync(path.join(dir, 'AGENTS.md'), '# House rules\n\n- Use British spelling.\n')),
  plan('over-scope', 'over-scope', "It's Thursday 11 March 2027, 10:30 am IST. We're over scope and the freeze is tomorrow. What do we cut?"),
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

  const wants = [JSON.parse(fs.readFileSync(expectedPath, 'utf8'))].flat();
  const notes = [];
  const cwd = tempDir();
  c.setup(cwd);
  const before = Object.fromEntries(wants.filter((w) => w.unchanged).map((w) => [w.file, fs.readFileSync(path.join(cwd, w.file), 'utf8')]));
  const { skills, error, cost, denied, reply } = await runClaude({
    prompt: c.prompt, cwd, maxTurns: 40,
    // Lets the skill edit files in the temporary folder and run its own Node scripts.
    args: ['--permission-mode', 'acceptEdits', '--allowedTools', 'Bash(node *)', 'PowerShell(node *)', `Read(${readRule})`],
  });
  fs.writeFileSync(path.join(cwd, 'reply.txt'), reply);
  if (error) notes.push(error);
  if (!skills.includes(c.skill)) notes.push(`${c.skill} did not fire`);
  for (const want of wants) {
    if (want.reply) want.file = 'reply.txt';
    const out = path.join(cwd, want.file);
    if (want.unchanged) { if (fs.readFileSync(out, 'utf8') !== before[want.file]) notes.push(`${want.file} was changed`); continue; }
    if (want.absent) { if (fs.existsSync(out)) notes.push(`${want.file} should not exist`); continue; }
    if (!fs.existsSync(out)) { notes.push(`${want.file} was not written`); continue; }
    const text = fs.readFileSync(out, 'utf8');
    for (const r of want.must || []) if (!new RegExp(r, 'i').test(text)) notes.push(`${want.file} missing: ${r}`);
    for (const r of want.mustNot || []) if (new RegExp(r, 'i').test(text)) notes.push(`${want.file} should not say: ${r}`);
    if (c.check && want === wants[0]) notes.push(...c.check(cwd, text));
  }
  const status = error ? 'ERROR' : notes.length ? 'FAIL' : 'PASS';
  // Kept when something is wrong, or with EVAL_KEEP=1, so the output can be read.
  if (status === 'PASS' && !process.env.EVAL_KEEP) removeTemp(cwd);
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
