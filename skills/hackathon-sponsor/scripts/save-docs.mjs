#!/usr/bin/env node
// Saves one page of a sponsor's docs as text in docs/sponsor/<sponsor>/, and lists the other pages it links to.
// Usage: node save-docs.mjs <sponsor> <url or saved file> [source url, when given a file]
import fs from 'node:fs';
import path from 'node:path';

// Throws instead of process.exit(), which crashes Node on Windows while a request is still closing.
process.on('uncaughtException', (e) => { console.error(e.stop ? `STOP  ${e.message}` : e); process.exitCode = 1; });
const stop = (msg) => { throw Object.assign(new Error(msg), { stop: true }); };
const [sponsor, input, source] = process.argv.slice(2);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(sponsor || '') || !input) stop('usage: save-docs.mjs <sponsor, lowercase-with-dashes> <url or saved file> [source url]');

const isUrl = /^https?:\/\//i.test(input);
if (!isUrl && source && !/^https?:\/\//i.test(source)) stop('the source must be a link starting with http');

function htmlToText(h) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…', bull: '•', copy: '©' };
  const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (m, x) => String.fromCodePoint(parseInt(x, 16)))
    .replace(/&#(\d+);/g, (m, x) => String.fromCodePoint(Number(x)))
    .replace(/&(\w+);/g, (m, x) => named[x] ?? m);
  const code = []; // line breaks matter inside <pre>, so code is put back at the end
  return decode(h.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|svg|head)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (m, c) => `<p>@@CODE${code.push(c.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')) - 1}@@</p>`)
    .replace(/\s+/g, ' ')
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<h([1-6])\b[^>]*>/gi, (m, n) => `\n\n${'#'.repeat(n)} `)
    .replace(/<\/t[dh]>/gi, ' | ')
    .replace(/<br\s*\/?>|<\/?(p|div|section|article|tr|ul|ol|table|h[1-6]|header|footer|nav|main|details|summary|dl|dt|dd)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ''))
    .split('\n').map((l) => l.replace(/[ \u00a0]+/g, ' ').trim()).join('\n')
    .replace(/@@CODE(\d+)@@/g, (m, i) => `\n\`\`\`\n${decode(code[i]).replace(/^\n+|\s+$/g, '')}\n\`\`\`\n`)
    .replace(/\n{3,}/g, '\n\n').trim();
}

const base = isUrl ? input : source;
let raw, html, from = base || input;
if (isUrl) {
  const byHand = 'Ask the user to open the page in a browser and save it in this folder. Do not fill the gap from memory.';
  let res;
  try { res = await fetch(input, { signal: AbortSignal.timeout(30000) }); } catch (e) { stop(`could not reach the page (${e.message}). ${byHand}`); }
  if (!res.ok) stop(`the site answered ${res.status}. ${byHand}`);
  const type = res.headers.get('content-type') || '';
  if (!/text|html|json|yaml|xml/.test(type)) stop(`the link is ${type || 'of an unknown type'}, not text. ${byHand}`);
  raw = await res.text();
  html = /html/.test(type);
  from = res.url;
  if (html && htmlToText(raw).split(/\s+/).length < 100) {
    stop(`the page has almost no text, so it probably loads with JavaScript. Try ${new URL('/llms.txt', res.url)} or the same link with .md on the end. If neither works: ${byHand}`);
  }
} else {
  if (!fs.existsSync(input)) stop(`no file called ${input}`);
  if (/^\.env(\.|$)/.test(path.basename(input))) stop('that is a key file, not a docs page');
  raw = fs.readFileSync(input, 'utf8').replace(/^\uFEFF/, '');
  if (raw.startsWith('%PDF') || raw.includes('\0')) stop(`${input} is not a text file. Ask the user to copy its text into a .txt file.`);
  html = /\.html?$/i.test(input) || /^\s*<(!doctype|html)/i.test(raw);
}
const text = (html ? htmlToText(raw) : raw.replace(/\r\n/g, '\n')).trim();
if (!text) stop('the page is empty');

const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const slug = (from.replace(/^https?:\/\//i, '').replace(/#.*$/, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'page').slice(0, 80);
const dir = path.join('docs', 'sponsor', sponsor);
fs.mkdirSync(dir, { recursive: true });
const out = path.join(dir, `${slug}.md`);
fs.writeFileSync(out, `Source: ${from}\nRead: ${today}\n\n----\n\n${text}\n`);
const words = text.split(/\s+/).length;
console.log(`Saved ${words} words to ${out.replace(/\\/g, '/')}. Source: ${from}. Read: ${today}.`);
if (words > 8000) console.log('That is a long page. Search it for the parts you need instead of reading it all.');

if (html && base) {
  const site = new URL(from).hostname.split('.').slice(-2).join('.');
  const links = new Set();
  for (const [, href] of raw.matchAll(/<a\b[^>]*\bhref\s*=\s*["']?([^"'\s>]+)/gi)) {
    let u;
    try { u = new URL(href.replace(/&amp;/g, '&'), from); } catch { continue; }
    u.hash = '';
    if (/^https?:$/.test(u.protocol) && u.hostname.endsWith(site) && u.href !== from) links.add(u.href);
  }
  const all = [...links];
  const useful = /auth|key|token|limit|quota|pric|error|terms|support|reference|api|quick|start|llms|changelog|deprecat|v\d/i;
  const show = [...all.filter((l) => useful.test(l)), ...all.filter((l) => !useful.test(l))].slice(0, 40);
  if (show.length) console.log(`\nPages it links to on the same site (${show.length} of ${all.length}):\n${show.join('\n')}`);
}
