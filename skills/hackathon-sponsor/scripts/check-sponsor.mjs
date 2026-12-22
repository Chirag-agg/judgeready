#!/usr/bin/env node
// Checks the project skill and phase 0 script for one sponsor against the saved docs pages.
// Usage: node check-sponsor.mjs <sponsor>   (run it in the project folder)
// It looks inside .env only to make sure no value from it was copied elsewhere, and never prints one.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const problems = [];
const fix = (msg) => problems.push(msg);
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : '');
const plain = (s) => s.replace(/[“”"‘’'`*_\\]/g, '').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();
const sponsor = process.argv[2] || '';
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(sponsor)) { console.error('usage: check-sponsor.mjs <sponsor>'); process.exit(2); }

// The docs pages as saved.
const docsDir = path.join('docs', 'sponsor', sponsor);
const pages = fs.existsSync(docsDir) ? fs.readdirSync(docsDir).map((f) => read(path.join(docsDir, f))) : [];
if (!pages.length) fix(`no saved docs pages in docs/sponsor/${sponsor}/. Save them with save-docs.mjs`);
const docs = pages.map((p) => p.split('\n----\n').slice(1).join('\n----\n')).join('\n');
const docsPlain = plain(docs);

// The project skill, in one or two folders.
const rel = `skills/${sponsor}-api/SKILL.md`;
const places = ['.claude', '.agents'].map((d) => `${d}/${rel}`).filter((f) => fs.existsSync(f));
if (!places.length) fix(`no project skill at .claude/${rel}`);
if (fs.existsSync('AGENTS.md') && places.length < 2) fix(`the project has AGENTS.md, so the skill must be in both .claude/${rel} and .agents/${rel}`);
if (places.length === 2 && read(places[0]) !== read(places[1])) fix(`${places[0]} and ${places[1]} differ. Copy one over the other`);
const skill = read(places[0] || '');
const section = (name) => (skill.split(/^(?=## )/m).find((p) => plain(p.split('\n')[0].slice(3)) === plain(name)) || '').split('\n').slice(1).join('\n');

const url = /https?:\/\/[^\s"'`<>)\]|]+/g;
// An address counts as documented if its server is in the docs, and its version too when it has one.
const checkUrl = (u, where) => {
  const m = u.match(/^(https?:\/\/[^/?#${]+)(\/v\d+(?:\.\d+)?(?=[/?#]|$))?/i);
  if (m && !docs.toLowerCase().includes(m[0].toLowerCase())) fix(`${where} uses ${m[0]}, which isn't in the saved docs. If it's your account's own address, put it in .env under a name such as ${sponsor.toUpperCase().replace(/-/g, '_')}_URL and read it from there. Don't edit the saved docs`);
};

if (skill) {
  const front = skill.match(/^---\n([\s\S]*?)\n---\n/)?.[1] || '';
  if (!new RegExp(`^name: ${sponsor}-api$`, 'm').test(front)) fix(`the skill must start with frontmatter that has "name: ${sponsor}-api"`);
  if (!/^description: .{20,}/m.test(front)) fix('the skill needs a "description:" that says when to use it');
  if (/^description: (?!["']).*: /m.test(front)) fix('the description has ": " in it, which breaks the frontmatter. Reword it or put it in quotes');
  for (const h of ['Auth', 'Calls', 'Working example', 'Limits', 'Gotchas', "What it doesn't do", 'Docs']) if (!section(h).trim()) fix(`"## ${h}" is missing or empty`);

  const passed = /^Phase 0: PASS on \d{4}-\d\d-\d\d/m.test(skill);
  const unproved = /^Not proved yet: \S/m.test(skill);
  if (passed === unproved) fix('the skill needs one status line: "Phase 0: PASS on YYYY-MM-DD, ..." or "Not proved yet: <why>"');

  const quotes = [...skill.matchAll(/Docs say: ["“](.+?)["”](?=\s|$|[.,;)|])/g)].map((m) => m[1]);
  for (const q of quotes) for (const part of q.split(/\s*(?:\.\.\.|…)\s*/)) if (part && !docsPlain.includes(plain(part))) fix(`this quote isn't in the saved docs: "${part}"`);
  for (const h of ['Auth', 'Limits']) if (section(h).trim() && !/Docs say: ["“]|not stated in the pages read/i.test(section(h))) fix(`"## ${h}" needs a line 'Docs say: "<exact words>"' or "Not stated in the pages read"`);

  const calls = section('Calls').split('\n').filter((l) => /^\s*\|/.test(l)).slice(2);
  if (section('Calls').trim() && !calls.length) fix('"## Calls" needs its table');
  if (calls.length > 5) fix(`"## Calls" has ${calls.length} calls. Keep the 5 the project needs most`);
  for (const row of calls) {
    const p = row.match(/\b(?:GET|POST|PUT|PATCH|DELETE)\b[`\s|]*(\/[^\s`|?{:<]*)/)?.[1].replace(/\/$/, '');
    if (p && !docs.includes(p) && !docs.includes(p.replace(/^\/v\d+(\.\d+)?/, ''))) fix(`this call isn't in the saved docs: ${p}`);
  }
  if (/api\.|https?:/.test(section('Docs')) === false) fix('"## Docs" needs links to the pages read');
  for (const line of section('Docs').split('\n').filter((l) => /https?:/.test(l))) {
    if (!/\d{4}-\d\d-\d\d/.test(line)) fix(`this docs link needs the date it was read: ${line.trim()}`);
    for (const u of line.match(url) || []) if (!pages.some((p) => p.startsWith(`Source: ${u.replace(/[.,]$/, '')}`))) fix(`"## Docs" lists a page that wasn't saved: ${u}`);
  }
  const code = skill.slice(0, skill.indexOf('\n## Docs'));
  for (const u of new Set(code.match(url) || [])) checkUrl(u, 'the skill');
  const prose = skill.replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]*`/g, '').replace(/"[^"\n]*"/g, '');
  for (const [blank] of prose.matchAll(/<(?!https?:)[a-z][^<>\n]*>|\bTODO\b|\bTBD\b|FILL[_ ]IN/gi)) fix(`the skill has a blank left in it: ${blank}`);
}

// The phase 0 script.
const scriptFile = ['mjs', 'py'].map((e) => `scripts/phase0-${sponsor}.${e}`).find((f) => fs.existsSync(f));
const script = read(scriptFile || '');
let keyNames = [];
if (!scriptFile) fix(`no scripts/phase0-${sponsor}.mjs or .py. Make it with start-phase0.mjs`);
else {
  keyNames = [...(script.match(/^(?:const )?KEY_NAMES = \[(.*?)\]/m)?.[1] || '').matchAll(/\w+/g)].map((m) => m[0]);
  if (/FILL_IN|undefined; \/\/ FILL IN|return None {2}# FILL IN/.test(script)) fix(`${scriptFile} still has a part to fill in`);
  for (const u of new Set(script.match(url) || [])) checkUrl(u, scriptFile);
  // A package is only fine when the project already lists it.
  const listed = ['package.json', 'requirements.txt', 'pyproject.toml'].map(read).join('\n').toLowerCase();
  const packages = [...script.matchAll(/^import .* from ['"]([^'"]+)['"]/gm)].map((m) => m[1]).filter((m) => !m.startsWith('node:'));
  packages.push(...[...script.matchAll(/^(?:import|from) (requests|httpx|aiohttp|dotenv)\b/gm)].map((m) => m[1]));
  for (const m of packages) if (!listed.includes(m.toLowerCase())) fix(`${scriptFile} needs ${m}, which the project doesn't list. Use plain HTTP, or add the package if the API only works through it`);
  for (const k of keyNames) if (skill && !skill.includes(k)) fix(`the skill doesn't name the key, ${k}`);
}

// Keys.
for (const k of keyNames) if (!new RegExp(`^\\s*(export\\s+)?${k}=\\s*$`, 'm').test(read('.env.example'))) fix(`.env.example needs the line ${k}= with no value`);
const ignored = read('.gitignore').split('\n').map((l) => l.trim());
if (!ignored.some((l) => /^\/?\.env\*?$/.test(l))) fix('.gitignore needs the line .env');
if (!ignored.some((l) => /^\/?docs\/sponsor\/?$/.test(l))) fix('.gitignore needs the line docs/sponsor/');
const tracked = spawnSync('git', ['ls-files', '.env', 'docs/sponsor'], { encoding: 'utf8' });
if (tracked.status === 0 && tracked.stdout.trim()) fix(`git already tracks ${tracked.stdout.trim().split('\n')[0]}. Tell the user: it must come out of git, and a key that was pushed must be replaced`);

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
const secrets = envSecrets(keyNames);
const written = [...places, scriptFile, '.env.example', 'README.md', 'CLAUDE.md', 'AGENTS.md', 'docs/progress.md', 'docs/PHASES.md', 'docs/BOUNTIES.md'].filter(Boolean);
for (const f of written) if (secrets.some((s) => read(f).includes(s))) fix(`${f} has a key from .env in it. Take it out, and tell the user which file it was in`);

// A token the API handed out isn't in .env, so look for its shape.
for (const f of [...places, scriptFile].filter(Boolean)) {
  if (/"[\w-]*(token|secret|password|jwt)[\w-]*"\s*:\s*"(?!\[|<|your|x{3})[^"\s]{16,}"/i.test(read(f)) || /\bBearer [\w.~+/-]{20,}/.test(read(f)) || /\beyJ[\w-]{10,}\.[\w-]{10,}\./.test(read(f))) fix(`${f} has what looks like a token in it. Replace its value with "[hidden]"`);
}

problems.forEach((p) => console.log(`FIX  ${p}`));
console.log(`${sponsor} checked, ${problems.length} problems`);
process.exitCode = problems.length ? 1 : 0;
