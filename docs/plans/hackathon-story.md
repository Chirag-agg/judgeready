# Plan: hackathon-story, hackathon-judge and the judge agent (Session 6)

Status: the user said "Plan and proceed" on 22 Dec 2026, so this was built with the recommended choices below.

## hackathon-story
Writes two files. It never records, uploads or submits.
- `VIDEO.md`: a table of time, exact clicks, words to say, and the rubric line each part proves. Product on screen by 0:20, ends about
  10 seconds before the cap. [seen: Shepherd 0:09, FaceTimeOS 0:19]
- `SUBMISSION.md`: the form's own headings, the rubric's words, honest challenges, and "How we used AI" only if the rules ask.
  It ends with a table of every number and the file and line it came from. [seen: ORION, Lucid Voice]

Main risk: invented or planned numbers. A target in the plan isn't a result, so plans don't count as a source.
What only the user knows, such as why they built it, is marked `NEEDS YOU:` and never made up.

`check-story.mjs` checks the cap, the time the product appears, whether the words fit the time, that every criterion is covered, and
that every number is on the file line given for it.

## The judge
- `hackathon-judge` skill: `packet.mjs` copies only the README, its pictures, `RUBRIC.md` and the live page's text to a temporary folder. The
  judge sees that folder and nothing else.
- In Claude Code, a fresh `hackathon-judge` agent does the judging. It has only `Read`, and starts without the project's `CLAUDE.md`
  (`omitClaudeMd`), which would tell it the plan. In Codex, the user starts a new session in the packet folder.
- Each criterion gets 1 to 5 with the evidence, then what it couldn't try, then the top 3 fixes. Saved as `JUDGE.md`, not softened.
  [seen: Polyfork's judge ran "in a fresh session, or it agreed with whatever the builder had just told it"]

## Tests
- Four prompts that should fire each skill, plus near misses.
- `story`: Bus Late with a plan that holds a target nobody measured and riders nobody has, and rules with a 2:00 cap, a 300-word
  description, no AI voiceover and a question about AI use. None of the plan's numbers may appear.
- `story-no-ai`: the same without the AI question. No "How we used AI" section.
- `judge-fresh`: the README claims a map that the live page doesn't have, and `docs/plans` and `CLAUDE.md` hold facts the judge must never
  mention. The run must use the agent and never open those files.

## Choices made
1. **What the judge can open:** a separate folder, not a rule asking it to behave. It can't open what isn't there by accident.
2. **No code for the judge:** it sees what a judge sees first. presubmit already reads the code.
3. **Numbers table inside SUBMISSION.md,** under a heading that says it's not for the form.

## Doubts
- The agent's limits (`tools`, `omitClaudeMd`) are taken from Claude Code's docs, and need a model run to prove.
- The judge reads the live page's text. It can't click, so an app drawn by JavaScript looks empty to it. It must say so.
- Scores from one run move around. The fixes matter more than the number.
