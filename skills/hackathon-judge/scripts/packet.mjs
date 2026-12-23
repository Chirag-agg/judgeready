#!/usr/bin/env node
// Makes a folder with only what a judge sees first: README, its pictures, RUBRIC.md and the live page's text.
// If Chrome, Edge or Chromium is installed, it also takes a picture of the live page, in a throwaway profile.
// Usage: node packet.mjs [live url]   (run it in the project folder; without a url it looks for one in the README)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.on('uncaughtException', (e) => { console.error(e.stop ? `STOP  ${e.message}` : e); process.exitCode = 1; });
const stop = (m) => { throw Object.assign(new Error(m), { stop: true }); };
const readme = fs.readdirSync('.').find((f) => /^readme(\.\w+)?$/i.test(f));
if (!readme) stop('there is no README, so there is nothing for a judge to read');
if (!fs.existsSync('RUBRIC.md')) stop('RUBRIC.md is missing. Run hackathon-rules first');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-packet-'));
const text = fs.readFileSync(readme, 'utf8');
fs.writeFileSync(path.join(dir, 'README.md'), text);
fs.copyFileSync('RUBRIC.md', path.join(dir, 'RUBRIC.md'));
fs.copyFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../references/judge-brief.md'), path.join(dir, 'judge-brief.md'));

const root = path.resolve('.');
const pictures = [...text.matchAll(/!\[[^\]]*\]\(([^)\s]+)|<img\b[^>]*\bsrc=["']([^"']+)/gi)].map((m) => m[1] || m[2]).filter((p) => !/^(https?:|data:)/i.test(p));
for (const p of new Set(pictures)) {
  const from = path.resolve(decodeURIComponent(p.split(/[?#]/)[0]));
  if (!from.startsWith(root + path.sep) || !/\.(png|jpe?g|gif|webp|svg)$/i.test(from) || !fs.existsSync(from)) { console.log(`Picture not found: ${p}`); continue; }
  const to = path.join(dir, path.relative(root, from));
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

// The live link: the one given, or the first one on a README line that says live, demo or try. Badges are pictures, not links to
// the app, and a localhost address only counts when there's nothing else.
const links = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<img\b[^>]*>/gi, ' ').split('\n').filter((l) => /\b(live|demo|try it|app|website|playground)\b/i.test(l)).flatMap((l) => l.match(/https?:\/\/[^\s<>"'`)\]]+/g) || [])
  .map((u) => u.replace(/[.,;:!?*]+$/, '')).filter((u) => !/youtu\.?be|vimeo|loom\.com|\/\/(www\.)?github\.com|devpost\.com|shields\.io|badge|pypi\.org|npmjs\.com|githubusercontent|\.(png|jpe?g|gif|webp|svg|webm|mp4)([?#]|$)/i.test(u));
const url = process.argv[2] || links.find((u) => !/\/\/(localhost|127\.|0\.0\.0\.0)/.test(u)) || links[0];
const visible = (html) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|head|noscript)\b[\s\S]*?<\/\1>/gi, '')
  .replace(/<\/(p|div|h\d|li|tr|section|button|a|td|th)>/gi, '\n').replace(/<(img|canvas|svg|video|iframe|map)\b[^>]*>/gi, ' [$1] ').replace(/<(input|select|button|textarea)\b[^>]*>/gi, ' [$1] ')
  .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
const wordCount = (s) => (s.replace(/\[\w+\]/g, ' ').match(/[\p{L}\p{N}]+/gu) || []).length;

function findBrowser() {
  const pf = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
  const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'];
  return [process.env.CHROME_PATH, ...pf.flatMap((d) => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    ...(process.env.PATH || '').split(path.delimiter).flatMap((d) => names.map((n) => path.join(d, n)))].find((f) => f && fs.existsSync(f));
}
// Runs the browser once and gives back what it printed. Stops it after 40 seconds.
const browse = (exe, args) => new Promise((resolve) => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-browser-'));
  let out = '';
  const child = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions', '--mute-audio', '--hide-scrollbars', `--user-data-dir=${profile}`, '--window-size=1280,1800', '--virtual-time-budget=12000', ...args], { stdio: ['ignore', 'pipe', 'ignore'] });
  const timer = setTimeout(() => child.kill(), 40000);
  child.stdout.on('data', (d) => { out += d; });
  const end = () => { clearTimeout(timer); try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* left for the system */ } resolve(out); };
  child.on('error', end);
  child.on('close', end);
});
let picture = '';
let page = 'There is no live link in the README.';
if (url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
    const html = await res.text();
    let seen = visible(html);
    const exe = findBrowser();
    if (exe && res.ok) {
      const shot = path.join(dir, 'live-page.png');
      const [dom] = await Promise.all([browse(exe, ['--dump-dom', url]), browse(exe, [`--screenshot=${shot}`, url])]);
      const drawn = visible(dom);
      if (wordCount(drawn) > wordCount(seen)) seen = drawn;
      if (fs.existsSync(shot)) picture = 'live-page.png';
    }
    page = `${url}\nAnswered ${res.status}.${picture ? ` Picture: ${picture}, the top of the page as a visitor sees it.` : ''}\n\nText and parts on the page:\n${seen.slice(0, 8000) || '(nothing)'}\n`;
    if (wordCount(seen) < 20) page += '\nNote: there is almost no text here. The page may be drawn by JavaScript in a way this copy cannot show.\n';
  } catch (e) { page = `${url}\nDid not open: ${e.cause?.code || e.message}\n`; }
}
fs.writeFileSync(path.join(dir, 'live-page.txt'), page);
console.log(`Packet: ${dir.replace(/\\/g, '/')}\nLive link: ${url || 'none found'}\n${page.split('\n').slice(1, 2).join('')}`);
