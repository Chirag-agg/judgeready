#!/usr/bin/env node
// Checks that RUBRIC.md has the template's headings and that every quote in it really is in the rules text.
// Also lists strongly worded lines of the page that no quote covers, since a forgotten rule is as bad as an invented one.
// Usage: node check-rubric.mjs [RUBRIC.md] [COMPETITION.md]
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

// The template in SKILL.md, in order.
const HEADINGS = ['Dates', 'Hard gates', 'Judging criteria', 'Required submission items', 'Prizes and bonus items',
  'New-work rules', 'AI use and disclosure', 'Banned or low-scoring projects', 'Team and eligibility', 'Unclear: ask the organiser'];

// Ignores differences that don't change the words: spacing, case, quote marks, dashes, markdown marks, link targets.
export const normalise = (s) => s
  .replace(/\]\([^)\s]*\)/g, ']')
  .replace(/[“”"‘’'`*_[\]\\]/g, '')
  .replace(/[–—]/g, '-')
  .replace(/^[ \t]*[-•#>]+(?=[ \t]|$)/gm, ' ')
  .replace(/\s+/g, ' ').trim().toLowerCase();

// Reads the "Page's words" column of every table. Cells may join two quotes with [...].
export function checkRubric(rubric, page) {
  const text = normalise(page);
  const problems = [];
  const found = [...rubric.matchAll(/^## +(.+?)\s*$/gm)].map((m) => m[1]);
  if (found.join('|') !== HEADINGS.join('|')) problems.push(`headings must be exactly: ${HEADINGS.join(' | ')}. Found: ${found.join(' | ')}`);
  if (!/^\|\s*Submission deadline\s*\|/m.test(rubric)) problems.push('no "Submission deadline" row in: Dates');
  for (const part of rubric.split(/^## +/m).slice(1)) {
    const [name, ...body] = part.split(/\r?\n/);
    const isList = name.startsWith('Unclear');
    const rows = body.filter((l) => (isList ? /^\s*([-*]|\d+\.)\s+\S|^none\b/i : /^\s*\|/).test(l)).length - (isList ? 0 : 2);
    if (rows < 1) problems.push(`nothing under "${name.trim()}". Write "${isList ? '- None' : 'Not stated'}" if the page is silent`);
  }
  const quotes = [];
  let checked = 0, col = -1, section = '';
  for (const line of rubric.split(/\r?\n/)) {
    if (line.startsWith('#')) section = line.replace(/^#+\s*/, '');
    if (!line.trim().startsWith('|')) { col = -1; continue; }
    const cells = line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim());
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    if (col < 0) {
      col = cells.findIndex((c) => /^page['’]s words$/i.test(c));
      if (col < 0) { problems.push(`table without a "Page's words" column in: ${section}`); col = Infinity; }
      continue;
    }
    if (col === Infinity) continue;
    const cell = cells[col] || '';
    const weight = section === 'Judging criteria' && (cells[1] || '').match(/\d+(\.\d+)?/);
    if (weight && !new RegExp(`(^|[^\\d.])${weight[0].replace('.', '\\.')}(?![\\d]|\\.\\d)`).test(cell)) problems.push(`the weight ${cells[1]} for "${cells[0]}" is not in its quote`);
    if (/^not stated\.?$/i.test(cell)) continue;
    if (section === 'Dates' && /\d[:.]\d\d|\d ?[ap]\.?m\b/i.test(cells[1] || '') && !/\d[:.]\d\d|\d ?[ap]\.?m\b|noon|midnight/i.test(cell)) problems.push(`"${cells[0]}" has a time but its quote doesn't. Write the page's date and "no time given"`);
    const parts = cell.split(/\[(?:\.\.\.|…)\]/).map((p) => normalise(p).replace(/[.,;:]+$/, '')).filter(Boolean);
    if (!parts.length) problems.push(`no quote for "${cells[0]}" in: ${section}`);
    for (const p of parts) {
      checked++;
      quotes.push(p);
      if (!text.includes(p)) problems.push(`not on the page (${section} / ${cells[0]}): ${p}`);
    }
  }
  const strong = /\b(must|do not|don['’]t|cannot|can['’]t|won['’]t|will not|required|disqualif\w*|reject\w*|not (allowed|eligible|accepted|permitted)|only)\b/i;
  // A "don't" list often has no strong word in its items, only in the line above it or as a sign in front.
  const warns = /\b(send\w* .*back|sent back|avoid|mistakes?|don['’]t|do not|never|not allowed|banned|disqualif\w*|reject\w*)\b.*:\s*$/i;
  let listed = false;
  const matters = page.split(/\r?\n/).filter((l) => {
    const item = /^\s*([-*•]|\d+[.)]|🚫|❌|⛔|🚨|✗|✖)\s*\S/u.test(l);
    if (warns.test(l)) listed = true; else if (l.trim() && !item) listed = false;
    return strong.test(l) || /^\s*[-*•]?\s*(🚫|❌|⛔|🚨|✗|✖)/u.test(l) || (listed && item);
  });
  const uncovered = matters.map((l) => [l.trim(), normalise(l)])
    .filter(([, n]) => !quotes.some((q) => n.includes(q) || q.includes(n))).map(([l]) => l);
  return { checked, problems, uncovered };
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const [rubric = 'RUBRIC.md', page = 'COMPETITION.md'] = process.argv.slice(2);
  const { checked, problems, uncovered } = checkRubric(fs.readFileSync(rubric, 'utf8'), fs.readFileSync(page, 'utf8'));
  problems.forEach((p) => console.log(`FIX  ${p}`));
  uncovered.forEach((l) => console.log(`LOOK ${l.length > 220 ? `${l.slice(0, 220)}...` : l}`));
  console.log(`${checked} quotes checked, ${problems.length} problems, ${uncovered.length} strongly worded lines not quoted`);
  process.exitCode = problems.length ? 1 : 0;
}
