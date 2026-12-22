# Build phases

One session per phase, each in a fresh Claude Code session. Paste the prompt, approve the plan,
and stop only when the done check passes. The loop for each skill is in CLAUDE.md.
Status lives in docs/progress.md. Session 0 (repo setup) is done.

## Session 1: hackathon-rules

Done when: RUBRIC.md for all 3 saved rules pages is right, with nothing the page doesn’t say.

```text
Session 1: build skills/hackathon-rules using the loop in CLAUDE.md. Start in plan mode. Input: a rules URL or pasted rules. Outputs: COMPETITION.md (the rules word for word, with source URL and date read) and RUBRIC.md from a template: deadline in the user's time zone (ask if unknown), each criterion in the page's exact words with its weight, hard gates, prizes and bonus items, required submission items, banned project types, new-work rules, AI-disclosure rules, and "Not stated" for anything the page doesn't say. Use findings 1 to 3. Test on the three pages in fixtures/rules.
```

## Session 2: hackathon-plan

Done when: The generated CLAUDE.md has rules, commands, demo script, done check, file map and secrets rules, and no unfilled brackets.

```text
Session 2: build skills/hackathon-plan. It reads RUBRIC.md and asks the user four questions: the idea, the user's pain with one number, the 30-second wow, solo or team. It fills research/CLAUDE.hackathon-template.md into the project's CLAUDE.md (500 to 1,000 words, dropping sections that don't apply), writes docs/PHASES.md with phase 0 = sponsor API end to end plus a deployed hello world, and docs/BOUNTIES.md with the sponsor test. Team mode adds tracks and a contract table. Use findings 4 to 8. Fixture: the RUBRIC.md from session 1 plus a short idea file.
```

## Session 3: hackathon-sponsor

Done when: The generated sponsor skill loads and its phase 0 script passes against a real public API.

```text
Session 3: build skills/hackathon-sponsor. Given a sponsor and its docs URL, it reads the current docs and writes .claude/skills/<sponsor>-api/SKILL.md in the user's project: auth, the 3 to 5 calls the plan needs, one working example, rate limits, gotchas, and the docs links with the date read. It also writes scripts/phase0-<sponsor> that makes one real call and prints pass or fail. Keys are read from .env only, never written to files. Use finding 6. Fixture: a public API that needs no key.
```

## Session 4: hackathon-judge-path

Done when: In the fixture app, DEMO_MODE=1 works with the network off and shows a replay label; Quick Start works from a fresh clone.

```text
Session 4: build skills/hackathon-judge-path. It reads CLAUDE.md and the repo, then proposes, as a plan first, what a judge needs to see the product work in under a minute: a live URL or one-command start, DEMO_MODE that replays recorded responses with a visible replay label, seed data labelled SAMPLE, a test login, a /health check, and a Judge Quick Start block for the top of the README. It never removes the real code path. Use findings 9 and 10. Fixture: a small web app with one external API call.
```

## Session 5: hackathon-presubmit

Done when: All 9 planted problems caught in broken-repo; nothing serious flagged in clean-repo.

```text
Session 5: build skills/hackathon-presubmit and its scripts/presubmit.sh. Build fixtures/broken-repo (the nine planted problems in CLAUDE.md's fixture list) and fixtures/clean-repo first. The script does the mechanical checks: secret patterns, tracked .env and .DS_Store, licence, commit count and dates, dead README links. The skill does the judgement checks: sample or replayed data shown as live, numbers nothing measured, README claims with no code, RUBRIC.md items missing, setup from a fresh clone. Read-only: it writes PRESUBMIT.md with Must fix, Should fix and Passed. Use findings 10, 11 and 14 and the basics numbers.
```

## Session 6: hackathon-story and the judge

Done when: SUBMISSION.md has no number the repo doesn’t back; the judge never opens docs/plans.

```text
Session 6: build skills/hackathon-story, agents/hackathon-judge.md, and skills/hackathon-judge as the Codex copy. Story writes VIDEO.md (timestamps and exact clicks, product on screen by 0:20, rubric lines in order, under the cap) and SUBMISSION.md (the platform's headings, the rubric's words, only numbers found in the repo or docs/progress.md, honest challenges, and "How we used AI" where the rules ask). The judge reads only the README, the live URL and RUBRIC.md, scores each criterion 1 to 5, lists what it couldn't try and the top 3 fixes, and must not open docs/plans or chat history. Use findings 2, 3, 11 and 12.
```

## Session 7: full run on real projects

Done when: All evals pass after the fixes; examples/ saved with anything private removed.

```text
Session 7: dogfood. In a copy of my Quorum repo, run the skills in order on the Qualcomm Edge AI Hackathon rules (saved as fixtures/rules/qualcomm.md): rules, plan, presubmit, judge, story. Log every wrong, slow or skipped step in docs/dogfood.md with its fix, fix the skills, and rerun all evals. Then run presubmit and the judge read-only on fresh clones of the three winner repos listed in docs/dogfood.md, and record any false alarms. Save the Quorum outputs to examples/quorum/ with anything private removed.
```

## Session 8: README, GIF and install tests

Done when: All three install routes work in a clean folder; GIF under 5 MB; tagged v0.1.0.

```text
Session 8: write README.md from docs/plans/readme.md. Record assets/demo.gif with VHS from a tape script: read the rules, presubmit finds two problems, they're fixed, presubmit passes. Test all three install routes (npx skills add, /plugin marketplace add, copy to .agents/skills) in a clean folder. Tag v0.1.0. Don't push or publish anything; tell me when it's ready.
```
