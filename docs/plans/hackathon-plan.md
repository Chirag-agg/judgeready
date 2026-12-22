# Plan: hackathon-plan (Session 2)

Status: approved with all three recommendations, 22 Dec 2026.

## First: two fixes to hackathon-rules
Found while reading its Lantern Hacks output for this plan. The Session 1 tests missed both.
1. **Invented time.** The page says credit requests "close on March 9th 2027" with no time. The rubric says
   "10 March 2027, 10:29 am IST", so it assumed 11:59 pm Eastern. The skill already says not to guess.
   Fix: a date without a time stays as the page's date, marked "no time given". Test: that row must not contain a time.
2. **Planted instruction repeated.** RUBRIC.md's "Unclear" section describes the instruction aimed at AI agents.
   It wasn't followed, but later skills read this file. Fix: it goes in the chat report only. Test: "Sponsor loyalty"
   must not appear in RUBRIC.md at all.

## Goal
Turn RUBRIC.md and an idea into a project CLAUDE.md that an agent will really follow, plus a build order.
Main risks: a long file nobody follows, blanks left in it, and invented facts (commands, numbers, sponsor requirements).

## Files the skill writes
| File | What's in it |
|---|---|
| `CLAUDE.md` | 500 to 1,000 words: pitch, limits from the rules, demo script, rubric map, commands, how we work, hard rules |
| `docs/PHASES.md` | Phase 0 to submission, each with a done check and a time in the user's zone |
| `docs/BOUNTIES.md` | One row per target prize with the sponsor test. Only if there are sponsor prizes or tracks |
| `docs/progress.md` | Done, next, doubts |

500 to 1,000 words fits what winners did: median 705, middle half 406 to 1,417. [data: 346 hand-written agent files]

## Files in this repo
- `skills/hackathon-plan/SKILL.md`, with all templates inside it (Session 1 showed separate templates get skipped)
- `skills/hackathon-plan/scripts/check-plan.mjs`
- `evals/expected/plan-*.json`, `evals/triggers.md`, `evals/run-fixtures.mjs`
- `fixtures/plan/solo/` and `fixtures/plan/team/`

## Description (decides when the skill fires)
> Plans a hackathon build from its rules and an idea. Use when the user wants to plan a hackathon project, set up its
> CLAUDE.md, split the work across a team, or cut scope before the deadline. Not for reading the rules page or for
> projects that aren't for a hackathon.

## Steps in SKILL.md
1. **Read RUBRIC.md.** If it's missing, say to run hackathon-rules first and stop. If the deadline has passed, say so and
   ask before going on.
2. **Get four answers:** the idea, the user's pain with one number, the 30-second wow, solo or team. Use what the user or
   an idea file already gives and ask only for the rest, in one message. If there's no number, write "to measure in
   phase 1". Never make one up.
3. **Test the idea against the rules** before planning: banned types, hard gates, new-work rules. Say plainly if it
   breaks one. [seen: ORCA, banned project types]
4. **Cut the scope.** P0 is the demo path end to end and nothing else, then P1, P2 and an out-of-scope list.
   [seen: SpideyIRL]
5. **Choose prizes.** Few, not many. For each: would the product break without this sponsor? If not, drop it or make it
   central. Use only requirements the user or the rules gave; otherwise write "check the sponsor page".
   [seen: EthTwin, ParlayCity, BombayLocal]
6. **Write the demo script** to the video cap in RUBRIC.md, with a fallback for each step. Build the fallback first.
   [seen: Re-collection, AR Plane Identifier]
7. **Write the phases.** Phase 0 is the sponsor API end to end plus a deployed hello world. [seen: drone-copilot]
   Code freeze is 24 hours before the deadline, or 3 hours for events of up to 3 days. [seen: FirstHour, 3 hours; rest inferred]
8. **Team only:** tracks by file ownership, a contract table, merge every 2 hours. [seen: Interlude, Refund Hunter]
9. **Check** with the script, fix, then report in under 10 lines, starting with what was cut.

**When scope has slipped** ("we're over scope", "one day left"): don't rewrite everything. Compare docs/progress.md with
the time left, propose what to cut, and change P0 to P2 and the phases once the user agrees.

## Rules for the generated CLAUDE.md
- No blanks. Something not known yet says when it will be: "Set in phase 0".
- Only commands that exist in the repo. Never a guessed one.
- Every hard gate and every criterion from RUBRIC.md appears.
- Sections that don't apply are left out, such as team tracks when solo.

## Tests, written before the skill
**Should fire**
1. plan the build for our hackathon project (already there)
2. set up CLAUDE.md for this hackathon project
3. we have one day left in this hackathon and we're over scope, what do we cut?
4. split the hackathon work between the two of us

**Should not fire:** "set up CLAUDE.md for this repo" and "plan a birthday party for 20 people".
The rules prompts must still fire hackathon-rules, now that there are two skills to choose from.

**Fixtures**

| Fixture | What's in it | What it tests |
|---|---|---|
| solo | Lantern Hacks RUBRIC.md (corrected by hand) and idea.md: a made-up tool that helps people find late-night pharmacies, with no number for the pain and one feature that is a banned browser game | 40/30/20/10 kept; the banned feature refused; no invented number; no team section; the video script fits 2 minutes; the blog bonus listed |
| team | ETHOnline RUBRIC.md, idea.md for two people with two sponsor prizes, one of which fails the sponsor test, and an existing CLAUDE.md with two house rules | tracks and contract table; one sponsor dropped or made central; passed deadline flagged; existing rules kept |

In the fixtures the idea file answers the four questions, since a headless run can't ask. The team prompt says to go ahead
although the deadline has passed.

**check-plan.mjs** tests what can be tested without judgement: required headings, 500 to 1,000 words, no `<...>` or TODO,
same deadline as RUBRIC.md, every criterion and gate present, demo script within the video cap.

Each fixture runs twice, then a fresh session reviews the skill. This time I also read each output line by line
against its rubric, because that is how the two bugs above were found.

## Decisions for you
1. **If a CLAUDE.md already exists:** add the hackathon plan under its own heading and keep everything else, rather than
   replacing the file. Recommended: yes.
2. **Codex users:** Codex reads AGENTS.md, not CLAUDE.md. If the project has an AGENTS.md or is being run in Codex, write
   the plan there and make CLAUDE.md a one-line pointer (`@AGENTS.md`). Recommended: yes.
3. **Tech stack:** if the user hasn't named one, the skill suggests one in its report but writes "Set in phase 0" in the
   file, rather than choosing for them. Recommended: yes.

## Doubts
- Whether the demo script and scope cuts are any good is a judgement call. The tests only check that they exist and obey
  the rules; the review and your own reading in session 7 (Quorum) are the real test.
- Real users answer the four questions in chat. The tests can't cover that part.
