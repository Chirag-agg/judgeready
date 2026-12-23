#!/usr/bin/env node
// Checks VIDEO.md and SUBMISSION.md against RUBRIC.md and the repo. Run it in the project folder.
import fs from 'node:fs';
import path from 'node:path';

const problems = [];
const notes = [];
const fix = (m) => problems.push(m);
const read = (f) => (fs.existsSync(f) && fs.statSync(f).isFile() ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : '');
const plain = (s) => s.replace(/[“”"‘’'`*_\\]/g, '').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();
const cells = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim());
const rows = (text) => text.split('\n').filter((l) => /^\s*\|/.test(l)).map(cells).slice(2);
const section = (text, name) => (text.split(/^(?=## )/m).find((p) => p.startsWith('## ') && plain(p.split('\n')[0].slice(3)).startsWith(plain(name))) || '').split('\n').slice(1).join('\n');
const secs = (t) => Number(t.split(':')[0]) * 60 + Number(t.split(':')[1]);

const rubric = read('RUBRIC.md');
if (!rubric) fix('RUBRIC.md is missing. Run hackathon-rules first');
const criteria = rows(section(rubric, 'judging criteria')).filter((r) => r[0] && !/^(not stated|n\/a)$/i.test(r[0]) && !/^n\/a$/i.test(r[1] || '')).map((r) => r[0]);

// VIDEO.md
const video = read('VIDEO.md');
let spoken = '';
if (!video) fix('VIDEO.md is missing');
else {
  const line = (k) => video.match(new RegExp(`^${k}: *(.+)$`, 'm'))?.[1] || '';
  const cap = line('Video cap');
  if (!/^(\d+:\d\d|not stated)/.test(cap)) fix('VIDEO.md needs "Video cap: 2:00" (m:ss) or "Video cap: not stated"');
  if (!/^\d+:\d\d/.test(line('Target end'))) fix('VIDEO.md needs "Target end: 1:50"');
  if (!line('Video rules')) fix('VIDEO.md needs a "Video rules:" line');
  const shown = line('Product on screen').match(/^\d+:\d\d/)?.[0];
  if (!shown) fix('VIDEO.md needs "Product on screen: 0:12"');
  else if (secs(shown) > 20) fix(`the product appears at ${shown}. Show it by 0:20`);
  const table = rows(video);
  let last = 0;
  const seen = [];
  for (const r of table) {
    const t = r[0].match(/(\d+:\d\d)\s*(?:-|–|to)\s*(\d+:\d\d)/);
    if (!t) { fix(`"${r[0]}" must be a time range such as 0:00-0:12`); continue; }
    const [a, b] = [secs(t[1]), secs(t[2])];
    if (a !== last) fix(`${t[1]} doesn't follow on from the row before it`);
    if (b <= a) fix(`${r[0]} ends before it starts`);
    last = b;
    const say = r[2] || '';
    spoken += `${r[1] || ''}\n${say}\n`;
    const words = say.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    if (b > a && words / (b - a) > 2.8) fix(`${r[0]} has ${words} words to say in ${b - a} seconds. About ${Math.floor((b - a) * 2.4)} fit`);
    seen.push(plain(r[3] || ''));
  }
  if (!table.length) fix('VIDEO.md needs its table');
  const limit = cap.match(/^\d+:\d\d/)?.[0];
  if (limit && last > secs(limit) - 5) fix(`the script ends at ${Math.floor(last / 60)}:${String(last % 60).padStart(2, '0')}. Leave at least 5 seconds before the ${limit} cap`);
  for (const c of criteria) if (!seen.some((s) => s.includes(plain(c)))) fix(`no row in VIDEO.md proves "${c}"`);
  const voice = /voice[- ]?over|text[- ]to[- ]speech|\btts\b|\bAI[- ]voices?\b/i;
  if (voice.test(rubric) && !voice.test(line('Video rules'))) fix('RUBRIC.md has a voiceover rule that "Video rules" leaves out');
}

// SUBMISSION.md
const submission = read('SUBMISSION.md');
const SOURCES = 'Not for the form: where the numbers come from';
if (!submission) fix('SUBMISSION.md is missing');
else {
  if (!submission.includes(`## ${SOURCES}`)) fix(`SUBMISSION.md needs the section "## ${SOURCES}"`);
  const form = submission.split(`## ${SOURCES}`)[0];
  for (const part of form.split(/^(?=## )/m).filter((p) => p.startsWith('## '))) {
    const body = part.split('\n').slice(1).join('\n');
    const n = body.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    if (!n) fix(`"${part.split('\n')[0]}" is empty`);
    const cap = rubric.match(/(\d+) words/i)?.[1];
    if (/short description|summary|abstract/i.test(part.split('\n')[0]) && cap && n > Number(cap)) fix(`"${part.split('\n')[0]}" has ${n} words. The limit is ${cap}`);
    notes.push(`${part.split('\n')[0].slice(3)}: ${n} words`);
  }
  const asksAI = /how (you|we) used ai|use of ai|\bai (use|tools?|usage)\b[^|\n]*\b(disclos\w*|section|describe|tell)\b|\b(disclos\w*|describe|tell)\b[^|\n]*\bai\b/i.test(rubric.replace(/^## .*$/gm, ''));
  if (asksAI && !/^## .*\bAI\b/m.test(form)) fix('the rules ask how AI was used, and SUBMISSION.md has no section for it');
  if (!asksAI && /^## .*used AI/im.test(form)) notes.push('there is a section on AI use, but RUBRIC.md does not seem to ask for one');

  // Every number needs a source: a file and line that holds it, or a command that prints it.
  const digits = (s) => s.replace(/[,\s]/g, '');
  const listed = rows(section(submission, SOURCES)).map((r) => ({ number: r[0], source: (r[1] || '').replace(/`/g, '') }));
  for (const { number, source } of listed) {
    if (/^none/i.test(number)) continue;
    const m = source.match(/^([\w./ -]+?):(\d+)$/);
    if (!m) {
      if (/^run: \S/.test(source)) notes.push(`${number} comes from "${source}". Run it and compare`);
      else fix(`the source of ${number} must be "file:line" or "run: <command>", not "${source}"`);
      continue;
    }
    const [, file, n] = m;
    if (/(^|\/)(plans\/|PHASES|BOUNTIES|CLAUDE|AGENTS|idea|VIDEO|SUBMISSION|JUDGE|PRESUBMIT)/i.test(file)) { fix(`${number} comes from ${file}, which holds plans, not results`); continue; }
    const text = read(file).split('\n')[Number(n) - 1];
    const core = digits(number).match(/\d+(\.\d+)?/)?.[0];
    if (text === undefined || !core || !(digits(text).match(/\d+(\.\d+)?/g) || []).concat(text.match(/\d[\d,]*(\.\d+)?/g)?.map(digits) || []).includes(core)) fix(`${number} isn't on ${source}`);
  }
  const have = new Set(listed.map((l) => digits(l.number).match(/\d+(\.\d+)?/)?.[0]));
  const units = '%|clinic|store|shop|school|request|record|row|x\\b|ms\\b|s\\b|sec|min|hour|day|week|month|year|user|people|rider|customer|team|k\\b|m\\b|million|thousand|gb|mb|kb';
  const text = `${form}\n${spoken}`.replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]*`/g, '').replace(/https?:\/\/\S+/g, '')
    .replace(/^\s*\d+[.)] /gm, '').replace(/\b\d+:\d\d\b/g, '').replace(/\b(Node|Python|Windows|Node\.js|version|v|Opus|Sonnet|GPT|Claude)[ -]?\d+(\.\d+)*\b/gi, '');
  const missing = new Set();
  for (const m of text.matchAll(/(?<![\w.])\d[\d,]*(\.\d+)?/g)) {
    const after = text.slice(m.index + m[0].length, m.index + m[0].length + 12);
    if (/^[A-Z]\b/.test(after) && !/^[KMBX]\b/.test(after)) continue; // a name, such as route 7A
    const value = digits(m[0].replace(/,$/, ''));
    if (Number(value) <= 12 && !new RegExp(`^[ -]?(${units})`, 'i').test(after)) continue; // "two routes", "route 12"
    if (/^20[1-3]\d$/.test(m[0]) && !new RegExp(`^[ -]?(${units})`, 'i').test(after)) continue; // a year
    if (!have.has(value)) missing.add(m[0]);
  }
  for (const n of missing) fix(`${n} has no source in "${SOURCES}"`);
}

for (const [name, text] of [['VIDEO.md', video], ['SUBMISSION.md', submission]]) {
  const prose = text.replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]*`/g, '');
  for (const [blank] of prose.matchAll(/<(?!https?:|\/?(br|b|i)\b)[a-z][^<>\n]*>|\bTODO\b|\bTBD\b|lorem ipsum/gi)) fix(`${name} has a blank left in it: ${blank}`);
  const asks = (text.match(/NEEDS YOU:/g) || []).length;
  if (asks) notes.push(`${name} has ${asks} "NEEDS YOU" part${asks > 1 ? 's' : ''}. List them in the report`);
}
notes.forEach((n) => console.log(`NOTE ${n}`));
problems.forEach((p) => console.log(`FIX  ${p}`));
console.log(`Story checked, ${problems.length} problems`);
process.exitCode = problems.length ? 1 : 0;
