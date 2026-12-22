#!/usr/bin/env node
// Starts a web app the way a judge would, prints what its pages say, then stops it.
// Usage: node try-app.mjs "<start command>" <url> [more urls]
//   --fresh           use a temporary copy with only the files git would have, and no keys
//   --offline         block the internet (Node apps fully, others only through proxy settings)
//   --offline-all     block this computer's own addresses too, for a service that runs on localhost (Node apps only)
//   --post <url> <json>  also send this, to try a form or button. Repeat for more
//   --days-later N    pretend it's N days from now (Node apps only)
//   --install "<cmd>" run this first, with the network on
//   --set NAME=VALUE  set a variable. Never put a key here
//   --wait N          seconds to wait for the app, 60 by default
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const win = process.platform === 'win32';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = (url, ms = 15000) => fetch(url, { signal: AbortSignal.timeout(ms) });

const visible = (html) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|head|noscript)\b[\s\S]*?<\/\1>/gi, '')
  .replace(/<[^>]+>/g, ' ').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

const isEnv = (f) => /^\.env(\.|$)/.test(path.basename(f)) && !/example|sample|template/i.test(f);
// What an app prints when it crashes can hold a key, so values from .env files are hidden.
function hider(dir) {
  const values = [];
  const look = (d, depth) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) { if (depth < 4 && !/^(node_modules|\.git|\.?venv|dist|build|\.next)$/.test(f.name)) look(p, depth + 1); } else if (isEnv(f.name)) {
        for (const l of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
          const m = l.match(/^\s*(?:export\s+)?\w+\s*=\s*(?:(["'])(.*?)\1|(.*?))\s*(?:\s#.*)?$/);
          const v = m && (m[2] ?? m[3]);
          if (v && v.length >= 8) values.push(v);
        }
      }
    }
  };
  look(dir, 0);
  return (s) => values.reduce((t, v) => t.split(v).join('[hidden]'), s).replace(/\b(Bearer|Basic) [\w.~+/=-]{8,}/gi, '$1 [hidden]').replace(/:\/\/([^\s:/@]+):[^\s@/]+@/g, '://$1:[hidden]@');
}

// What a fresh clone would hold, with changes that aren't committed yet. Untracked .env files are left out and reported.
function freshCopy(from, notes) {
  const list = spawnSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: from, encoding: 'utf8' });
  if (list.status !== 0) throw new Error('--fresh needs a git project');
  const to = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-copy-'));
  for (const f of list.stdout.split('\0').filter(Boolean)) {
    if (!fs.existsSync(path.join(from, f))) continue;
    if (isEnv(f) && spawnSync('git', ['ls-files', '--error-unmatch', f], { cwd: from }).status !== 0) { notes.push(`${f} was left out of the copy. It isn't in .gitignore, so it could be committed by mistake`); continue; }
    fs.mkdirSync(path.dirname(path.join(to, f)), { recursive: true });
    fs.cpSync(path.join(from, f), path.join(to, f), { recursive: true }); // a git submodule is a folder
  }
  return to;
}

// Resolves { seconds, notes, pages: [{ url, status, text }] } or { error, notes }.
export async function tryApp({ command, urls, cwd = process.cwd(), fresh, offline, offlineAll, posts = [], daysLater, install, set = {}, wait = 60 }) {
  if (await get(urls[0], 2000).then(() => true, () => false)) return { error: `something is already running at ${urls[0]}. Stop it or use another port` };
  const env = { ...process.env };
  const notes = [];
  const hide = hider(cwd);
  if (fresh) for (const k of Object.keys(env)) if (/key|token|secret|password|passwd|_pat$|_url$|_uri$|dsn|credential/i.test(k)) delete env[k];
  let dir = cwd, child, output = '';
  try {
    if (fresh) dir = freshCopy(cwd, notes);
    if (install) {
      const r = spawnSync(install, { cwd: dir, env, shell: true, encoding: 'utf8' });
      if (r.status !== 0) return { notes, error: `"${install}" failed: ${hide(`${r.stdout}${r.stderr}`).trim().slice(-600)}` };
    }
    const preload = `--import=${pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 'offline.mjs')).href}`;
    Object.assign(env, set, offline || offlineAll || daysLater ? { NODE_OPTIONS: `${env.NODE_OPTIONS || ''} ${preload}`.trim() } : {});
    if (daysLater) env.TRY_DAYS = String(daysLater);
    if (offline || offlineAll) {
      env.TRY_OFFLINE = offlineAll ? 'all' : '1';
      env.NO_PROXY = env.no_proxy = offlineAll ? '' : 'localhost,127.0.0.1,::1';
      for (const k of ['HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy']) env[k] = 'http://127.0.0.1:9';
    }
    const start = Date.now();
    child = spawn(command, { cwd: dir, env, shell: true, detached: !win, stdio: ['ignore', 'pipe', 'pipe'] });
    let ended = false;
    for (const s of [child.stdout, child.stderr]) s.on('data', (d) => { output += d; });
    child.on('exit', () => { ended = true; });
    child.on('error', (e) => { output += e.message; ended = true; });
    while (!(await get(urls[0]).then((r) => r.arrayBuffer().then(() => true), () => false))) {
      if (ended) return { notes, error: `the app stopped: ${hide(output).trim().slice(-600)}` };
      if (Date.now() - start > wait * 1000) return { error: `nothing at ${urls[0]} after ${wait} s: ${hide(output).trim().slice(-600)}` };
      await sleep(250);
    }
    const seconds = Math.round((Date.now() - start) / 100) / 10;
    const pages = [];
    for (const url of urls) {
      try {
        const res = await get(url);
        pages.push({ url, status: res.status, text: visible(await res.text()) });
      } catch (e) { pages.push({ url, status: 0, text: `no answer: ${e.message}` }); }
    }
    for (const { url, body } of posts) {
      try {
        const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body, signal: AbortSignal.timeout(30000) });
        pages.push({ url: `POST ${url}`, status: res.status, text: visible(await res.text()) });
      } catch (e) { pages.push({ url: `POST ${url}`, status: 0, text: `no answer: ${e.message}` }); }
    }
    return { seconds, notes, pages: pages.map((p) => ({ ...p, text: hide(p.text) })) };
  } catch (e) {
    return { notes, error: hide(e.message) };
  } finally {
    if (child?.pid) {
      if (win) spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
      else try { process.kill(-child.pid, 'SIGKILL'); } catch { /* already gone */ }
    }
    if (dir !== cwd) try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch { /* left for the system */ }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const o = { urls: [], set: {} };
  const a = process.argv.slice(2);
  while (a.length) {
    const x = a.shift();
    if (x === '--fresh') o.fresh = true;
    else if (x === '--offline') o.offline = true;
    else if (x === '--offline-all') o.offlineAll = true;
    else if (x === '--post') (o.posts ??= []).push({ url: a.shift(), body: a.shift() });
    else if (x === '--days-later') o.daysLater = Number(a.shift());
    else if (x === '--install') o.install = a.shift();
    else if (x === '--wait') o.wait = Number(a.shift());
    else if (x === '--set') { const [k, ...v] = (a.shift() || '').split('='); o.set[k] = v.join('='); }
    else if (!o.command) o.command = x;
    else o.urls.push(x);
  }
  if (!o.command || !o.urls.length || !o.urls.every((u) => /^https?:\/\//.test(u))) {
    console.error('usage: try-app.mjs "<start command>" <url> [more urls] [--fresh] [--offline | --offline-all] [--post <url> <json>] [--days-later N] [--install "<cmd>"] [--set NAME=VALUE] [--wait N]');
    process.exitCode = 2;
  } else {
    const r = await tryApp(o);
    for (const n of r.notes || []) console.log(`NOTE  ${n}`);
    if (r.error) { console.log(`FAIL  ${r.error}`); process.exitCode = 1; }
    else {
      console.log(`Started in ${r.seconds} s`);
      for (const p of r.pages) console.log(`\n${p.status}  ${p.url}\n${p.text.slice(0, 800)}`);
    }
  }
}
