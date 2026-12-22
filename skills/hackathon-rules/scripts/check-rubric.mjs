#!/usr/bin/env node
// Checks that every quote in RUBRIC.md really is in the rules text.
// Usage: node check-rubric.mjs [RUBRIC.md] [COMPETITION.md]
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

// Ignores differences that don't change the words: spacing, case, quote marks, dashes, markdown marks, link targets.
export const normalise = (s) => s
  .replace(/\]\([^)\s]*\)/g, ']')
  .replace(/[“”"‘’'`*_[\]\\]/g, '')
  .replace(/[–—]/g, '-')
  .replace(/^\s*[-•#>]+\s+/gm, ' ')
  .replace(/\s+/g, ' ').trim().toLowerCase();

// Reads the "Page's words" column of every table. Cells may join two quotes with [...].
export function checkRubric(rubric, page) {
  const text = normalise(page);
  const problems = [];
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
    if (/^not stated\.?$/i.test(cell)) continue;
    const parts = cell.split(/\[(?:\.\.\.|…)\]/).map((p) => normalise(p).replace(/[.,;:]+$/, '')).filter(Boolean);
    if (!parts.length) problems.push(`no quote for "${cells[0]}" in: ${section}`);
    for (const p of parts) {
      checked++;
      if (!text.includes(p)) problems.push(`not on the page (${section} / ${cells[0]}): ${p}`);
    }
  }
  return { checked, problems };
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const [rubric = 'RUBRIC.md', page = 'COMPETITION.md'] = process.argv.slice(2);
  const { checked, problems } = checkRubric(fs.readFileSync(rubric, 'utf8'), fs.readFileSync(page, 'utf8'));
  problems.forEach((p) => console.log(`FIX  ${p}`));
  console.log(`${checked} quotes checked, ${problems.length} problems`);
  process.exitCode = problems.length ? 1 : 0;
}
