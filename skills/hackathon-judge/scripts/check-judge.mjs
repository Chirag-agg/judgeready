#!/usr/bin/env node
// Checks JUDGE.md against RUBRIC.md. Run it in the project folder.
import fs from 'node:fs';

const problems = [];
const fix = (m) => problems.push(m);
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : '');
const plain = (s) => s.replace(/[“”"‘’'`*_\\]/g, '').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();
const section = (text, name) => (text.split(/^(?=## )/m).find((p) => p.startsWith('## ') && plain(p.split('\n')[0].slice(3)) === plain(name)) || '').split('\n').slice(1).join('\n');
const rows = (text) => text.split('\n').filter((l) => /^\s*\|/.test(l)).map((l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim())).slice(2);

const rubric = read('RUBRIC.md');
const text = read('JUDGE.md');
if (!text) fix('JUDGE.md is missing');
else {
  for (const h of ['Scores', 'Required items', "Couldn't try", 'Top 3 fixes']) if (!section(text, h).trim()) fix(`"## ${h}" is missing or empty`);
  const scores = rows(section(text, 'Scores'));
  const criteria = rows(section(rubric, 'judging criteria')).filter((r) => !/^not stated$/i.test(r[0]) && !/^n\/a$/i.test(r[1] || ''));
  if (!criteria.length) criteria.push(['Overall', 'Not stated']); // the page gives none
  let sum = 0, weights = 0;
  for (const [name, weight = ''] of criteria) {
    const row = scores.find((r) => plain(r[0]) === plain(name));
    if (!row) { fix(`no score for "${name}"`); continue; }
    if (plain(row[1] || '') !== plain(weight)) fix(`the weight of ${name} should be ${weight}, not ${row[1]}`);
    if (/^can[’']?t tell$/i.test(row[2] || '')) { if (!(row[3] || '').trim()) fix(`"Can't tell" for ${name} needs a reason`); continue; }
    const score = Number((row[2] || '').replace(/\s*\/\s*5$/, ''));
    if (!(score >= 1 && score <= 5)) fix(`the score for ${name} must be 1 to 5, not "${row[2]}"`);
    if (!(row[3] || '').trim()) fix(`the score for ${name} has no reason`);
    const w = weight.match(/^(\d+(?:\.\d+)?) ?%/)?.[1];
    if (w) { sum += Number(w) * score; weights += Number(w); }
  }
  for (const r of scores) if (!criteria.some((c) => plain(c[0]) === plain(r[0]))) fix(`"${r[0]}" isn't a criterion in RUBRIC.md`);
  if (weights) {
    const said = Number(text.match(/^\**Weighted score:\**\s*(\d(?:\.\d+)?)/m)?.[1]);
    if (!(Math.abs(said - sum / weights) <= 0.06)) fix(`the weighted score should be ${(sum / weights).toFixed(1)}, not ${said}`);
  }
  const fixes = section(text, 'Top 3 fixes').split('\n').filter((l) => /^\d+\. /.test(l)).length;
  if (fixes !== 3) fix(`"## Top 3 fixes" has ${fixes} fixes`);
  if (/<[a-z.][^<>\n]*>/i.test(text.replace(/`[^`\n]*`/g, ''))) fix('there is a blank left in it');
}
problems.forEach((p) => console.log(`FIX  ${p}`));
console.log(`JUDGE.md checked, ${problems.length} problems`);
process.exitCode = problems.length ? 1 : 0;
