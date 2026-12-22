#!/usr/bin/env node
// Starts a web app the way a judge would, prints what its pages say, then stops it.
// Usage: node try-app.mjs "<start command>" <url> [more urls]
//   --fresh           use a temporary copy with only the files git would have, and no keys
//   --offline         block the network (Node apps fully, others only through proxy settings)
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

// What a fresh clone would hold, with changes that aren't committed yet.
function freshCopy(from) {
  const list = spawnSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: from, encoding: 'utf8' });
  if (list.status !== 0) throw new Error('--fresh needs a git project');
  const to = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-copy-'));
  for (const f of list.stdout.split('\0').filter(Boolean)) {
    if (!fs.existsSync(path.join(from, f))) continue;
    fs.mkdirSync(path.dirname(path.join(to, f)), { recursive: true });
    fs.copyFileSync(path.join(from, f), path.join(to, f));
  }
  return to;
}

// Resolves { seconds, pages: [{ url, status, text }] } or { error }.
export async function tryApp({ command, urls, cwd = process.cwd(), fresh, offline, daysLater, install, set = {}, wait = 60 }) {
  if (await get(urls[0], 2000).then(() => true, () => false)) return { error: `something is already running at ${urls[0]}. Stop it or use another port` };
  const env = { ...process.env };
  if (fresh) for (const k of Object.keys(env)) if (/key|token|secret|password/i.test(k)) delete env[k];
  let dir = cwd, child, output = '';
  try {
    if (fresh) dir = freshCopy(cwd);
    if (install) {
      const r = spawnSync(install, { cwd: dir, env, shell: true, encoding: 'utf8' });
      if (r.status !== 0) return { error: `"${install}" failed: ${`${r.stdout}${r.stderr}`.trim().slice(-600)}` };
    }
    const preload = `--import=${pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 'offline.mjs')).href}`;
    Object.assign(env, set, offline || daysLater ? { NODE_OPTIONS: `${env.NODE_OPTIONS || ''} ${preload}`.trim() } : {});
    if (daysLater) env.TRY_DAYS = String(daysLater);
    if (offline) {
      env.TRY_OFFLINE = '1';
      for (const k of ['HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy']) env[k] = 'http://127.0.0.1:9';
    }
    const start = Date.now();
    child = spawn(command, { cwd: dir, env, shell: true, detached: !win, stdio: ['ignore', 'pipe', 'pipe'] });
    let ended = false;
    for (const s of [child.stdout, child.stderr]) s.on('data', (d) => { output += d; });
    child.on('exit', () => { ended = true; });
    child.on('error', (e) => { output += e.message; ended = true; });
    while (!(await get(urls[0]).then((r) => r.arrayBuffer().then(() => true), () => false))) {
      if (ended) return { error: `the app stopped: ${output.trim().slice(-600)}` };
      if (Date.now() - start > wait * 1000) return { error: `nothing at ${urls[0]} after ${wait} s: ${output.trim().slice(-600)}` };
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
    return { seconds, pages };
  } catch (e) {
    return { error: e.message };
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
    else if (x === '--days-later') o.daysLater = Number(a.shift());
    else if (x === '--install') o.install = a.shift();
    else if (x === '--wait') o.wait = Number(a.shift());
    else if (x === '--set') { const [k, ...v] = (a.shift() || '').split('='); o.set[k] = v.join('='); }
    else if (!o.command) o.command = x;
    else o.urls.push(x);
  }
  if (!o.command || !o.urls.length || !o.urls.every((u) => /^https?:\/\//.test(u))) {
    console.error('usage: try-app.mjs "<start command>" <url> [more urls] [--fresh] [--offline] [--days-later N] [--install "<cmd>"] [--set NAME=VALUE] [--wait N]');
    process.exitCode = 2;
  } else {
    const r = await tryApp(o);
    if (r.error) { console.log(`FAIL  ${r.error}`); process.exitCode = 1; }
    else {
      console.log(`Started in ${r.seconds} s`);
      for (const p of r.pages) console.log(`\n${p.status}  ${p.url}\n${p.text.slice(0, 800)}`);
    }
  }
}
