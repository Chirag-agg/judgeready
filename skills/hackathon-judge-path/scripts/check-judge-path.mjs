#!/usr/bin/env node
// Checks the Judge Quick Start, recordings and sample data. Run it in the project folder.
// It looks inside .env only to make sure no value from it was copied elsewhere, and never prints one.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const problems = [];
const fix = (msg) => problems.push(msg);
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n') : '');
const filesIn = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => path.join(f.parentPath ?? f.path, f.name).replace(/\\/g, '/')) : []);
const json = (f) => { try { return JSON.parse(read(f)); } catch { return null; } };

const readme = read('README.md');
// "#" lines in code blocks aren't headings.
const parts = readme.replace(/^```[\s\S]*?^```/gm, (b) => b.replace(/^#/gm, ' #')).split(/^(?=## )/m);
const quick = parts.find((p) => /^## Judge Quick Start\s*$/im.test(p.split('\n')[0]));
const recordings = filesIn('demo/recordings');
const seeds = filesIn('demo/seed');

if (!readme) fix('README.md is missing');
else if (!quick) fix('README.md has no "## Judge Quick Start"');
else {
  if (parts.filter((p) => p.startsWith('## '))[0] !== quick) fix('"## Judge Quick Start" must be the first section of the README');
  const commands = [...quick.matchAll(/^\s*```[^\n]*\n([\s\S]*?)^\s*```/gm)].flatMap((m) => m[1].split('\n')).map((l) => l.trim()).filter(Boolean);
  if (!commands.length && !/https?:\/\/(?!localhost|127\.)/.test(quick)) fix('the Quick Start needs a live link or a start command in a code block');
  let dir = '.';
  for (const c of commands) {
    const cd = c.match(/^cd\s+([^\s&;]+)\s*$/)?.[1];
    if (cd) { if (fs.existsSync(path.join(dir, cd))) dir = path.join(dir, cd); continue; } // the clone's own folder isn't here
    const scripts = json(path.join(dir, 'package.json'))?.scripts || {};
    if (/^\w+=\S*\s+\S/.test(c)) fix(`"${c}" doesn't work in Windows' command prompt. Put the setting inside a script, such as npm run demo`);
    const script = c.match(/^(?:npm|pnpm|yarn) (?:run )?([\w:-]+)/)?.[1];
    if (script && !['install', 'ci', 'i', 'test'].includes(script) && !scripts[script]) fix(`${path.join(dir, 'package.json').replace(/\\/g, '/')} has no "${script}" script, but the Quick Start uses it`);
    const file = c.match(/^(?:node|python3?|bash|sh) (?!.*-m )(?:-\S+ )*([\w./-]+\.\w+)/)?.[1];
    if (file && !fs.existsSync(path.join(dir, file))) fix(`the Quick Start runs ${file}, which doesn't exist`);
  }
  if (!/you should see|you'll see|you will see|expect/i.test(quick)) fix('the Quick Start must say what the judge should see');
  if (recordings.length && !/replay|recorded/i.test(quick)) fix('the Quick Start must say what is replayed');
  if (seeds.length && !/sample/i.test(quick)) fix('the Quick Start must say what is sample data');
  if (!/^[-*\s]*\**(what's )?real\b/im.test(quick)) fix('the Quick Start needs a line that starts "Real:"');
  const prose = quick.replace(/^\s*```[\s\S]*?^\s*```/gm, '').replace(/`[^`\n]*`/g, '');
  for (const [blank] of prose.matchAll(/<(?!https?:|\/?(br|details|summary|img|a)\b)[a-z][^<>\n]*>|\bTODO\b|\bTBD\b/gi)) fix(`the Quick Start has a blank left in it: ${blank}`);
}

for (const f of recordings) {
  if (!f.endsWith('.json')) continue;
  const r = json(f);
  if (!r) { fix(`${f} isn't valid JSON`); continue; }
  if (!/^\d{4}-\d\d-\d\d/.test(r.recorded || '')) fix(`${f} needs "recorded" with the date of the real call`);
  if (!r.request) fix(`${f} needs "request": the call it answers`);
  if (r.answer === undefined) fix(`${f} needs "answer": what the API sent back`);
}
for (const f of seeds) if (!/sample/i.test(read(f))) fix(`${f} doesn't say SAMPLE inside the data`);
if ((recordings.length || seeds.length) && !/DEMO_MODE/.test(read('.env.example'))) fix('.env.example needs a DEMO_MODE line');

const ignored = [...recordings, ...seeds].filter((f) => spawnSync('git', ['check-ignore', '-q', f]).status === 0);
for (const f of ignored) fix(`git ignores ${f}, so a judge's clone won't have it`);

// Every .env file but the examples, in subfolders too. Values are only compared, never printed.
function envSecrets(extra = []) {
  const found = [];
  const look = (dir, depth) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, f.name);
      if (f.isDirectory()) { if (depth < 4 && !/^(node_modules|\.git|\.?venv|dist|build|\.next)$/.test(f.name)) look(p, depth + 1); continue; }
      if (!/^\.env(\.|$)/.test(f.name) || /example|sample|template/i.test(f.name)) continue;
      for (const l of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
        const m = l.match(/^\s*(?:export\s+)?(\w+)\s*=\s*(?:(["'])(.*?)\2|(.*?))\s*(?:\s#.*)?$/);
        const value = m && (m[3] ?? m[4]);
        if (value && value.length >= 8 && (extra.includes(m[1]) || /key|token|secret|password|passwd|pat$|_url$|dsn/i.test(m[1])) && !/^https?:\/\/[^@]*$/.test(value)) found.push(value);
      }
    }
  };
  look('.', 0);
  return found;
}
const secrets = envSecrets();
const list = spawnSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { encoding: 'utf8' });
const all = list.status === 0 ? list.stdout.split('\0').filter((f) => f && fs.existsSync(f)) : ['README.md', '.env.example', ...recordings, ...seeds];
for (const f of all) {
  if ((/^\.env(\.|$)/.test(path.basename(f)) && !/example|sample|template/i.test(f)) || fs.statSync(f).size > 5e6) continue;
  const text = read(f);
  if (secrets.some((s) => text.includes(s) || text.includes(encodeURIComponent(s)))) fix(`${f} has a key from .env in it. Take it out, and tell the user which file it was in`);
}
for (const f of recordings) if (/"(authorization|x-api-key|api[-_]?key|set-cookie|cookie|access_token|refresh_token)"\s*:/i.test(read(f))) fix(`${f} holds a sign-in header or token. Record the answer, not the headers`);

problems.forEach((p) => console.log(`FIX  ${p}`));
console.log(`Judge path checked, ${problems.length} problems`);
process.exitCode = problems.length ? 1 : 0;
