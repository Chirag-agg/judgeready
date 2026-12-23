#!/usr/bin/env node
// Saves a rules page word for word as COMPETITION.md in the current folder.
// A page that needs JavaScript is opened once in Chrome or Edge, if one is installed, in a throwaway profile.
// Usage: node save-rules.mjs <url or text file> [source url, when given a file]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [input, source] = process.argv.slice(2);
// Throws instead of process.exit(), which crashes Node on Windows while a request is still closing.
process.on('uncaughtException', (e) => { console.error(e.stop ? `STOP  ${e.message}` : e); process.exitCode = 1; });
const stop = (msg) => { throw Object.assign(new Error(msg), { stop: true }); };
if (!input) stop('give a link or a text file');

function htmlToText(h) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…', bull: '•', copy: '©' };
  return h.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|svg|head)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<h([1-6])\b[^>]*>/gi, (m, n) => `\n\n${'#'.repeat(n)} `)
    .replace(/<\/t[dh]>/gi, ' | ')
    .replace(/<br\s*\/?>|<\/?(p|div|section|article|tr|ul|ol|table|h[1-6]|header|footer|nav|main)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (m, x) => String.fromCodePoint(parseInt(x, 16)))
    .replace(/&#(\d+);/g, (m, x) => String.fromCodePoint(Number(x)))
    .replace(/&(\w+);/g, (m, x) => named[x] ?? m)
    .split('\n').map((l) => l.replace(/[ \u00a0]+/g, ' ').trim()).join('\n')
    .replace(/\n{3,}/g, '\n\n').trim();
}

// Gives back the page as the browser drew it, or '' if there is no browser or it takes over 40 seconds.
function drawn(url) {
  const pf = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
  const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'];
  const exe = [process.env.CHROME_PATH, ...pf.flatMap((d) => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ...(process.env.PATH || '').split(path.delimiter).flatMap((d) => names.map((n) => path.join(d, n)))].find((f) => f && fs.existsSync(f));
  if (!exe) return '';
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'rules-browser-'));
  return new Promise((resolve) => {
    let out = '';
    const child = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions', `--user-data-dir=${profile}`, '--virtual-time-budget=15000', '--dump-dom', url], { stdio: ['ignore', 'pipe', 'ignore'] });
    const timer = setTimeout(() => child.kill(), 40000);
    child.stdout.on('data', (d) => { out += d; });
    const end = () => { clearTimeout(timer); try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* left for the system */ } resolve(out); };
    child.on('error', end);
    child.on('close', end);
  });
}

const isUrl = /^https?:\/\//i.test(input);
let text;
if (isUrl) {
  const byHand = 'Ask the user to open it in a browser and save the text as rules-page.txt.';
  let res;
  try { res = await fetch(input, { signal: AbortSignal.timeout(30000) }); } catch (e) { stop(`could not reach the page (${e.message}). ${byHand}`); }
  if (!res.ok) stop(`the site answered ${res.status}. ${byHand}`);
  const type = res.headers.get('content-type') || '';
  if (!/text|html/.test(type)) stop(`the link is ${type || 'not a web page'}, not text. ${byHand}`);
  const raw = await res.text();
  text = /html/.test(type) ? htmlToText(raw) : raw.trim();
  if (/html/.test(type) && text.split(/\s+/).length < 100) text = htmlToText(await drawn(res.url)) || text;
  if (text.split(/\s+/).length < 100) stop(`the page has almost no text, so it probably loads with JavaScript. ${byHand}`);
} else {
  if (!fs.existsSync(input)) stop(`no file called ${input}`);
  const raw = fs.readFileSync(input, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
  if (raw.startsWith('%PDF') || raw.includes('\0')) stop(`${input} is not a text file. Ask the user to copy its text into rules-page.txt.`);
  text = /\.html?$/i.test(input) || /^<(!doctype|html)/i.test(raw) ? htmlToText(raw) : raw;
  if (!text) stop(`${input} is empty`);
}

const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const mark = '\n----\n\n';
const doc = `# Competition rules, word for word\n\nSource: ${source || input}\nRead: ${today}\n${mark}${text}\n`;
let out = 'COMPETITION.md';
if (fs.existsSync(out)) {
  const old = fs.readFileSync(out, 'utf8').replace(/\r\n/g, '\n').split(mark).slice(1).join(mark).trim();
  out = old === text ? null : 'COMPETITION.new.md';
}
if (!out) console.log('COMPETITION.md already has this exact text. Nothing changed.');
else {
  fs.writeFileSync(out, doc);
  console.log(`Saved ${text.split(/\s+/).length} words to ${out}.`);
}
if (out === 'COMPETITION.new.md') console.log('COMPETITION.md already exists with different text. Compare the two and tell the user what changed.');
