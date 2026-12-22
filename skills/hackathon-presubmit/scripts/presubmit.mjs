#!/usr/bin/env node
// Checks a hackathon repo for what needs no judgement. Run it in the project folder. It changes nothing.
// Usage: node presubmit.mjs                  prints FOUND, LOOK (a person must check) and OK lines
//        node presubmit.mjs --check-report   checks PRESUBMIT.md itself
// It never prints a key, only the file and line.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const git = (...args) => { const r = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28 }); return r.status === 0 ? r.stdout : null; };
const isGit = git('rev-parse', '--is-inside-work-tree') !== null;
const SKIP = /(^|\/)(node_modules|\.git|venv|\.venv|__pycache__)\//;
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => {
    const p = path.posix.join(dir, f.name);
    return SKIP.test(`${p}/`) ? [] : f.isDirectory() ? walk(p) : [p];
  });
}
const tracked = isGit ? git('ls-files', '-z').split('\0').filter(Boolean) : [];
const files = (isGit ? git('ls-files', '-co', '--exclude-standard', '-z').split('\0').filter(Boolean) : walk('.')).filter((f) => !SKIP.test(f) && fs.existsSync(f));
const tooBig = [];
const readText = (f) => {
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return '';
  if (fs.statSync(f).size > 2e7) { if (!tooBig.includes(f)) tooBig.push(f); return ''; }
  const t = fs.readFileSync(f, 'utf8');
  return t.includes('\0') ? '' : t.replace(/\r\n/g, '\n');
};

// Keys.
const KNOWN = ['sk-ant-[A-Za-z0-9_-]{20,}', 'sk-(proj-)?[A-Za-z0-9_-]{24,}', 'sk_live_[A-Za-z0-9]{16,}', 'gh[pousr]_[A-Za-z0-9]{30,}', 'github_pat_[A-Za-z0-9_]{30,}',
  'AKIA[0-9A-Z]{16}', 'AIza[0-9A-Za-z_-]{35}', 'xox[abpr]-[A-Za-z0-9-]{20,}', '-----BEGIN [A-Z ]*PRIVATE KEY-----',
  'eyJ[A-Za-z0-9_-]{10,}[.][A-Za-z0-9_-]{10,}[.][A-Za-z0-9_-]{5,}'];
const known = new RegExp(KNOWN.join('|'));
const named = /\b\w*(?:api_?key|secret|token|passwo?r?d|private_?key|access_?key|[a-z0-9]_key)\w*["']?\s*[:=]\s*(["'`]?)([A-Za-z0-9_+/=.~-]{12,})\1/gi;
const inUrl = /[a-z][a-z0-9+.-]*:\/\/[^\s:/@"']+:([^\s@/"']{4,})@/gi;
const placeholder = /your|example|change-?me|placeholder|dummy|xxxx|goes-?here|insert|replace|<|\.\.\./i;
// Things that only look like keys: wallet and token addresses, database links to this computer, and hashes under a name that isn't a private key.
const harmless = (value, line) => /^0x[0-9a-f]{40}$/i.test(value) || /@(localhost|127\.0\.0\.1|0\.0\.0\.0|db|postgres|mysql|redis|mongo)[:/]/i.test(line)
  || (/^(0x)?[0-9a-f]{64}$/i.test(value) && !/(private|priv|secret|signer|deployer|wallet)\w*["']?\s*[:=]|_key["']?\s*[:=]/i.test(line));
const TEST = /(^|\/)(tests?|__tests__|fixtures?|testdata|vectors?|mocks?|examples?)\/|\.(test|spec)\.\w+$|vectors?\.\w+$|_test\.\w+$/i;
const LOCK = /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|poetry\.lock|uv\.lock|Cargo\.lock|Gemfile\.lock|composer\.lock|bun\.lockb?|go\.sum)$/;
function keysIn(file) {
  if (LOCK.test(file)) return [];
  const settings = /(^|\/)(\.env|Dockerfile|Procfile)|\.(ya?ml|ini|toml|cfg|conf|properties|sh|bash|zsh|ps1|bat|tfvars)$/i.test(file);
  const out = [];
  readText(file).split('\n').forEach((line, i) => {
    const k = line.match(known);
    if (k && !placeholder.test(k[0])) return out.push({ file, line: i + 1, value: k[0] });
    if (line.length > 5000) return; // built files: known formats only
    for (const [, value] of line.matchAll(inUrl)) if (!placeholder.test(value) && !harmless(value, line) && !/^(\$|\{|%|pass(word)?$|postgres$|root$|user$)/i.test(value)) return out.push({ file, line: i + 1, value });
    for (const [, quote, value] of line.matchAll(named)) {
      if (!quote && !settings) continue; // without quotes it's code, not a value
      if (!/\d/.test(value) || !/[a-z]/i.test(value) || placeholder.test(value) || harmless(value, line)) continue;
      out.push({ file, line: i + 1, value });
      break;
    }
  });
  return out;
}
const envFile = /(^|\/)\.env(\.(local|production|development|prod|dev))?$/;
const keys = files.flatMap(keysIn);

if (process.argv[2] === '--check-report') checkReport();
else await run();

async function run() {
  const lines = [];
  const found = (m) => lines.push(`FOUND  ${m}`);
  const look = (m) => lines.push(`LOOK   ${m}`);
  const ok = (m) => lines.push(`OK     ${m}`);

  if (!isGit) look("this isn't a git project, so tracked files and history weren't checked");
  const byFile = new Map();
  for (const k of keys) if (!(envFile.test(k.file) && isGit && !tracked.includes(k.file))) byFile.set(k.file, [...(byFile.get(k.file) || []), k]);
  for (const [file, list] of byFile) {
    const at = `${file}:${list.slice(0, 5).map((k) => k.line).join(', ')}${list.length > 5 ? ` and ${list.length - 5} more lines` : ''}`;
    // Test files often hold made-up or published values, but a known key format is never fine.
    if (TEST.test(file) && !list.some((k) => known.test(k.value))) look(`test files hold what look like keys, at ${at}. Fine if they're made up or published test values`);
    else found(`what looks like a key at ${at}`);
  }
  if (!keys.length) ok(`no keys found in ${files.length} files, by name and known format. An oddly named key can still slip through`);
  for (const f of tooBig) look(`${f} is too big to search for keys`);
  for (const f of tracked.filter((x) => envFile.test(x))) found(`${f} is committed to git`);
  for (const f of tracked.filter((x) => /(^|\/)(\.DS_Store|Thumbs\.db)$/.test(x))) found(`${f} is committed to git`);
  if (tracked.some((f) => /(^|\/)node_modules\//.test(f))) found('node_modules is committed to git');
  if (isGit) {
    const gone = [...new Set((git('log', '--all', '--diff-filter=A', '--format=', '--name-only', '--', '.env', '*/.env', '.env.*', '*/.env.*') || '').split('\n').filter((f) => envFile.test(f) && !tracked.includes(f)))];
    for (const f of gone) found(`${f} was removed, but it's still in the git history`);
    const old = (git('log', '--all', '--format=%h', '-E', `-G${KNOWN.join('|')}`) || '').split('\n').filter(Boolean);
    if (old.length) look(`commits that add or remove something shaped like a key: ${old.slice(0, 5).join(', ')}`);
    if (!tracked.some((f) => envFile.test(f)) && !gone.length) ok('no .env in git or its history');
  }

  const licence = files.find((f) => /^(LICEN[CS]E|COPYING)([-._][\w.-]+)?$/i.test(f));
  if (licence) ok(`licence: ${licence}, "${readText(licence).split('\n').find((l) => l.trim())?.trim()}"`);
  else found('no LICENSE file');
  // Ask git, so nested .gitignore files and patterns such as *.env count.
  const apps = [...new Set(['.', ...files.filter((f) => /(^|\/)(package\.json|requirements\.txt|pyproject\.toml|\.env[^/]*)$/.test(f)).map((f) => path.posix.dirname(f))])];
  const open = isGit ? apps.filter((d) => spawnSync('git', ['check-ignore', '-q', '--no-index', path.posix.join(d, '.env')]).status !== 0) : [];
  // The root only matters when the app lives there.
  const bare = open.filter((d) => d !== '.' || apps.length === 1 || files.some((f) => /^(package\.json|requirements\.txt|pyproject\.toml|\.env[^/]*)$/.test(f)));
  const usesEnv = files.some((f) => /(^|\/)\.env/.test(f)) || files.some((f) => /\.(m?[jt]sx?|py|rb|go|rs|php)$/.test(f) && /process\.env|import\.meta\.env|os\.environ|getenv|dotenv|env::var/.test(readText(f)));
  if (bare.length && !usesEnv) ok('nothing here reads a .env');
  else if (bare.length) found(`git doesn't ignore .env in: ${bare.map((d) => (d === '.' ? 'the project folder' : d)).join(', ')}`);
  else if (isGit) ok('git ignores .env');

  const readmeName = files.find((f) => /^readme(\.\w+)?$/i.test(f));
  const readme = readText(readmeName || '');
  if (!readme) found('no README');
  else {
    if (/^#+ .*(setup|install|quick ?start|getting started|run|usage|use|develop|build)\b/im.test(readme)) ok('the README has setup steps');
    else found('the README has no setup section');
    await links(readmeName, readme, { found, look, ok });
  }

  if (isGit) {
    const dates = (git('log', '--format=%aI') || '').split('\n').filter(Boolean).sort((a, b) => new Date(a) - new Date(b));
    const range = dates.length ? `${dates.length} commit${dates.length === 1 ? '' : 's'}, from ${dates[0]} to ${dates.at(-1)}` : 'no commits';
    (dates.length < 2 ? found : ok)(`history: ${range}. Compare with the dates in RUBRIC.md`);
    if (git('rev-parse', '--is-shallow-repository')?.trim() === 'true') look('this is a shallow clone, so older commits are not counted');
    const dirty = (git('status', '--porcelain') || '').split('\n').filter((l) => l && !/ (PRESUBMIT|JUDGE)\.md$/.test(l));
    if (dirty.length) found(`${dirty.length} changed files aren't committed: ${dirty.slice(0, 5).map((l) => l.slice(3)).join(', ')}`);
    const ahead = git('rev-list', '--count', '@{upstream}..HEAD');
    if (ahead === null) look("this branch isn't linked to a remote, so whether judges have the latest code is unknown");
    else if (Number(ahead)) found(`${ahead.trim()} commits aren't pushed`);
    else if (!dirty.length) ok('everything is committed and pushed, as far as this computer knows');
  }

  console.log(lines.sort((a, b) => 'FLO'.indexOf(a[0]) - 'FLO'.indexOf(b[0])).join('\n'));
}

async function links(name, text, { found, look, ok }) {
  const at = (s) => `${name}:${text.slice(0, text.indexOf(s)).split('\n').length}`;
  const prose = text.replace(/^```[\s\S]*?^```/gm, (b) => b.replace(/[^\n]/g, ' '));
  const urls = [...new Set((prose.match(/https?:\/\/[^\s<>"'`)\]]+/g) || []).map((u) => u.replace(/[.,;:!?*]+$/, '')))].filter((u) => !/\/\/(localhost|127\.|0\.0\.0\.0)/.test(u));
  const local = [...new Set([...prose.matchAll(/\]\((?!https?:|#|mailto:)([^)\s]+)/g)].map((m) => m[1].split(/[?#]/)[0]).filter(Boolean))];
  for (const f of local) if (!fs.existsSync(decodeURIComponent(f))) found(`${at(`](${f}`)} links to ${f}, which doesn't exist`);
  const drawn = new Map(), roots = new Map();
  const sameShell = async (u, body) => {
    if (u.pathname === '/' || !/<script/i.test(body)) return null;
    if (!roots.has(u.origin)) roots.set(u.origin, fetch(u.origin, { signal: AbortSignal.timeout(20000) }).then(async (r) => (r.ok ? r.text() : ''), () => ''));
    const scripts = (h) => [...h.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)/gi)].map((m) => m[1]).sort().join();
    const root = await roots.get(u.origin);
    return root && scripts(root) && scripts(root) === scripts(body) ? u.origin : null;
  };
  const open = async (u) => {
    const id = u.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]+)/)?.[1];
    const video = Boolean(id);
    // YouTube answers 200 even for a video that doesn't exist, so ask its public lookup instead.
    const res = await fetch(video ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}` : u, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (link check)', accept: 'text/html,*/*' } });
    if (video) {
      if (res.ok) return look(`video ${u} opens. Its title is "${(await res.json()).title}". Check that it's yours, and its length`);
      return found(`${at(u)} video ${u} is missing or private (${res.status})`);
    }
    if (res.status === 404 || res.status === 410) {
      // Some sites answer 404 to every page but the first and let JavaScript draw it. Then a script can't tell.
      const shell = await sameShell(new URL(u), await res.text());
      if (shell) return drawn.set(shell, [...(drawn.get(shell) || []), u]);
      return found(`${at(u)} dead link: ${u} (${res.status})`);
    }
    if (!res.ok) return look(`${at(u)} ${u} answered ${res.status} to a script. Open it by hand`);
    if (/(accounts\.google|login|signin|sign-in|\/auth\b)/i.test(res.url) && res.url !== u) return look(`${at(u)} ${u} leads to a sign-in page. Judges may not be able to open it`);
    if (/(drive\.google|docs\.google|loom\.com|vimeo\.com|dropbox\.com)/i.test(u)) return look(`${at(u)} ${u} answers, but may still be private. Open it in a private window`);
    return ok(`link opens: ${u}`);
  };
  await Promise.all(urls.map((u) => open(u).catch((e) => {
    const code = e.cause?.code || e.name;
    if (code === 'ENOTFOUND') found(`${at(u)} dead link: ${u} (no such site)`);
    else look(`${at(u)} ${u} could not be checked (${code}). Open it by hand`);
  })));
  for (const [site, list] of drawn) look(`${list.length} links to ${site} can't be checked by a script, because the site answers 404 and draws its pages with JavaScript. Open one or two by hand, such as ${list[0]}`);
  if (!urls.length) look('the README has no web links');
}

function checkReport() {
  const problems = [];
  const text = readText('PRESUBMIT.md');
  if (!text) problems.push('PRESUBMIT.md is missing');
  else {
    const heads = ['Must fix', 'Should fix', 'Passed', 'Not checked'];
    const parts = Object.fromEntries(text.split(/^(?=## )/m).filter((p) => p.startsWith('## ')).map((p) => [p.split('\n')[0].slice(3).trim(), p.split('\n').slice(1).join('\n')]));
    for (const h of heads) if (!(parts[h] || '').trim()) problems.push(`"## ${h}" is missing or empty. Write "None." if there's nothing`);
    const items = (parts['Must fix'] || '').split('\n').filter((l) => /^(\d+\.|[-*]) /.test(l)).length;
    const said = text.match(/^\**(\d+) must[- ]fix/im)?.[1];
    if (said === undefined) problems.push('the top needs a line that starts "<number> must fix"');
    else if (Number(said) !== items) problems.push(`the top says ${said} must fix, but the section lists ${items}`);
    for (const h of ['Must fix', 'Should fix']) {
      for (const item of (parts[h] || '').split(/^(?=(?:\d+\.|[-*]) )/m).filter((p) => /^(\d+\.|[-*]) /.test(p))) {
        if (!/\bFix:/.test(item)) problems.push(`no "Fix:" for: ${item.split('\n')[0].slice(0, 80)}`);
      }
    }
    for (const [, f, n] of text.matchAll(/`([\w./-]+\.\w+|\.env[\w.]*|\.DS_Store):(\d+)`/g)) {
      if (!fs.existsSync(f)) problems.push(`it points to ${f}, which doesn't exist`);
      else if (Number(n) < 1 || Number(n) > readText(f).split('\n').length) problems.push(`it points to line ${n} of ${f}, which has fewer lines`);
    }
    if (keys.some((k) => text.includes(k.value))) problems.push('PRESUBMIT.md has a key in it. Take it out and give only the file and line');
    if (/<[a-z][^<>\n]*>/i.test(text.replace(/`[^`\n]*`/g, '').replace(/<https?:[^>]*>/g, ''))) problems.push('there is a blank left in it');
  }
  problems.forEach((p) => console.log(`FIX  ${p}`));
  console.log(`PRESUBMIT.md checked, ${problems.length} problems`);
  process.exitCode = problems.length ? 1 : 0;
}
