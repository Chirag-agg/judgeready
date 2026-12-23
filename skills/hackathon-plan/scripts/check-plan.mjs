#!/usr/bin/env node
// Checks the plan in CLAUDE.md or AGENTS.md against RUBRIC.md, plus docs/PHASES.md.
// Usage: node check-plan.mjs   (run it in the project folder)
import fs from 'node:fs';

const problems = [];
const notes = [];
const fix = (msg) => problems.push(msg);
// A "# comment" inside a code block is not a heading, so those lines are indented.
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').replace(/^```[\s\S]*?^```/gm, (b) => b.replace(/^#/gm, ' #')) : '');
const plain = (s) => s.replace(/[“”"‘’'`*_\\]/g, '').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();

// The text under "## name", up to the next heading of the same or a higher level.
const section = (text, name) => {
  const parts = text.split(/^(?=##? )/m);
  return (parts.find((p) => p.startsWith('## ') && plain(p.split('\n')[0].slice(3)).startsWith(plain(name))) || '').split('\n').slice(1).join('\n');
};
const rows = (text) => text.split('\n').filter((l) => /^\s*\|/.test(l))
  .map((l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim())).slice(2);

const rubric = read('RUBRIC.md');
if (!rubric) fix('RUBRIC.md is missing. Run hackathon-rules first');

let plan = '';
const file = ['AGENTS.md', 'CLAUDE.md'].find((f) => /^# Hackathon plan: \S/m.test(read(f)));
if (!file) fix('no "# Hackathon plan: <name>" heading in CLAUDE.md or AGENTS.md');
else {
  if (file === 'AGENTS.md' && !/^@AGENTS\.md\s*$/m.test(read('CLAUDE.md'))) fix('CLAUDE.md needs the line @AGENTS.md');
  plan = read(file).split(/^(?=# )/m).find((p) => p.startsWith('# Hackathon plan:'));

  const needed = ["What we're building", 'Rules that limit us', 'Judging', 'Demo script', 'Scope', 'Commands', 'Files', 'How we work', 'Hard rules'];
  for (const h of needed) if (!section(plan, h).trim()) fix(`"## ${h}" is missing or empty`);

  const words = plan.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  if (words > 1400) fix(`the plan is ${words} words. Cut it below 1,400, best 500 to 1,000`);
  else if (words < 500 || words > 1000) notes.push(`the plan is ${words} words. 500 to 1,000 is best, but don't pad it`);

  const deadline = rows(section(rubric, 'dates')).find((r) => /^submission deadline$/i.test(r[0]))?.[1];
  if (deadline && !plain(section(plan, 'rules that limit us')).includes(plain(deadline))) fix(`the deadline must be copied exactly: ${deadline}`);

  if (!/^- \**Data\b.*\b(real|live|sample)\b/im.test(section(plan, "what we're building"))) fix('"What we\'re building" needs a "- Data:" line that says real, entered live or sample');

  const dataLine = section(plan, "what we're building").match(/^- \**Data\b.*(\n(?!- ).*)*/m)?.[0] || '';
  const table = section(plan, 'demo script').split('\n').filter((l) => /^\s*\|/.test(l)).join('\n');
  const madeUp = plan.match(/\b(seeded|seed data|demo data|mock(ed)? data|dummy data|fake data)\b/i);
  if (madeUp && !/\bsample\b/i.test(dataLine)) fix(`the plan mentions "${madeUp[0]}", so the "Data" line must call it sample data`);
  if (/\bsample\b/i.test(dataLine) && !/\b(no|not|never) sample\b/i.test(dataLine) && !/\bsample\b/i.test(table)) fix('the demo table must show where sample data is labelled "sample" on screen');

  const limits = plain(section(plan, 'rules that limit us'));
  for (const [gate] of rows(section(rubric, 'hard gates'))) {
    if (!/^not stated$/i.test(gate) && !limits.includes(plain(gate))) fix(`hard gate missing from "Rules that limit us": ${gate}`);
  }

  const judging = rows(section(plan, 'judging'));
  for (const [name, weight = ''] of rows(section(rubric, 'judging criteria'))) {
    if (/^n\/a$/i.test(weight) || /^not stated$/i.test(name)) continue;
    const row = judging.find((r) => plain(r[0]) === plain(name));
    if (!row) fix(`criterion missing from "Judging": ${name}`);
    else if (plain(row[1] || '') !== plain(weight)) fix(`weight of ${name} should be ${weight}, not ${row[1]}`);
  }

  const demo = section(plan, 'demo script');
  const secs = (t) => Number(t.split(':')[0]) * 60 + Number(t.split(':')[1]);
  const cap = demo.match(/^Video cap: (.+)$/m)?.[1];
  if (!/^(\d+:\d\d|not stated)/.test(cap || '')) fix('"Demo script" needs a line that starts "Video cap: 4:00" (the page\'s limit as m:ss) or "Video cap: not stated"');
  if (!/^Video rules: \S/m.test(demo)) fix('"Demo script" needs a "Video rules:" line');
  const voice = /voice[- ]?over|text[- ]to[- ]speech|\btts\b|\bAI[- ]voices?\b/i;
  if (voice.test(rubric) && !voice.test(demo)) fix('RUBRIC.md has a voiceover rule that "Video rules" leaves out');
  const times = rows(demo).flatMap((r) => r[0].match(/\d+:\d\d/g) || []).map(secs);
  if (!times.length) fix('the demo script needs times such as 0:20 in its first column');
  const limit = cap?.match(/\d+:\d\d/)?.[0];
  if (limit && times.some((t) => t > secs(limit))) fix(`the demo script runs past the ${limit} cap`);

  const scope = section(plan, 'scope');
  for (const k of ['P0', 'P1', 'Out of scope']) if (!new RegExp(`^\\s*[-*] \\**${k}\\b`, 'm').test(scope)) fix(`"Scope" needs a "- ${k}:" line`);
}

const phases = read('docs/PHASES.md');
if (!phases) fix('docs/PHASES.md is missing');
else {
  const parts = phases.split(/^(?=## )/m).filter((p) => /^## Phase \d/i.test(p));
  if (!/^## Phase 0/i.test(parts[0] || '')) fix('docs/PHASES.md must start with "## Phase 0"');
  for (const p of parts) {
    const title = p.split('\n')[0].slice(3);
    if (!/done when/i.test(p)) fix(`${title} has no "Done when:"`);
    if (!/\bby\b\W*:/i.test(p)) fix(`${title} has no "By:" time`);
  }
  if (!/freeze/i.test(phases)) fix('docs/PHASES.md has no code freeze');
}
if (!read('docs/progress.md')) fix('docs/progress.md is missing');

// Only what this skill wrote: the user's own lines may hold a TODO, and code may hold <types>.
for (const [name, text] of [[file, plan], ['docs/PHASES.md', phases], ['docs/BOUNTIES.md', read('docs/BOUNTIES.md')]]) {
  const prose = text.replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]*`/g, '');
  for (const [blank] of prose.matchAll(/<(?!https?:|\/?(br|details|summary)\b)[a-z][^<>\n]*>|<\.\.\.>|\bTODO\b|\bTBD\b|lorem ipsum/gi)) fix(`${name} has a blank left in it: ${blank}`);
}

notes.forEach((n) => console.log(`NOTE ${n}`));
problems.forEach((p) => console.log(`FIX  ${p}`));
console.log(`${file || 'no plan'} checked, ${problems.length} problems`);
process.exitCode = problems.length ? 1 : 0;
