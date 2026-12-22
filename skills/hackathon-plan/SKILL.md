---
name: hackathon-plan
description: Plans a hackathon build from its rules and an idea. Use when the user wants to plan a hackathon project, set up its CLAUDE.md or AGENTS.md, choose which prizes or tracks to aim for, split the work across a team, or cut scope before the deadline. Not for reading the rules page, and not for projects that aren't for a hackathon.
---

# Plan a hackathon build

Writes these files in the project folder:
- `CLAUDE.md`: the plan every coding session reads first. In some projects it's `AGENTS.md`, see step 1.
- `docs/PHASES.md`: the build order, with a done check and a time for each phase.
- `docs/BOUNTIES.md`: the prizes to aim for. Only when there are sponsor prizes or tracks to choose from.
- `docs/progress.md`: done, next, doubts.

`scripts/` below is in this skill's own folder. The script needs Node 18 or newer. If it can't run, do the check by hand.

**If a plan already exists and time is running out, go to "When scope has slipped" at the end.**

## 1. Read what's there

- `RUBRIC.md`, from the hackathon-rules skill. If it's missing, tell the user to run hackathon-rules first, and stop.
- If the submission deadline has passed, say so and ask before going on. If the user has already said to go on, do.
- An idea file, a README, and the existing code, if any.
- **Which file gets the plan:** `AGENTS.md` if the project already has one or you are running in Codex, otherwise
  `CLAUDE.md`. If it's `AGENTS.md`, also make sure `CLAUDE.md` has the line `@AGENTS.md`, and put no plan in it.
- **If that file already has content, keep every line of it** and add the plan below. Its rules win over this skill's
  defaults. If it already holds a "# Hackathon plan" part, update only that part.

## 2. Get four answers

1. The idea, in a sentence or two.
2. Who it's for and what hurts, with one number.
3. The wow: what a judge sees in 30 seconds that makes them lean in.
4. Solo or a team? If a team: names, and who is good at what.

Use what the user or an idea file already says. Ask only for what's missing, all in one message.
If they have no number, write "to measure in phase 1" and don't make one up.

## 3. Test the idea against the rules

Compare the idea and every feature with the hard gates, banned types and new-work rules in `RUBRIC.md`. If something breaks
a rule, leave it out of the plan and say so first in your report. [seen: ORCA, banned project types in the agent file]

Then ask where each piece of data in the wow comes from. It's one of: a real source you can name, something a person enters
during the demo, or sample data we make up. Seeded data is sample data. So is anything a team member types while playing
someone else, such as a shop owner updating stock. Say which in the plan's "Data" line, using the word "sample". If the wow only works on sample data,
that's the biggest risk in the project: put it first in Doubts, tell the user, label it "sample" on screen in the demo
script, and never call it real or live in the plan. [seen: one winner has a public "hard coded project" comment]

## 4. Cut the scope

- **P0** is the wow, working end to end, plus whatever the hard gates need. Nothing else.
- **P1** raises the score on the criterion with the most weight. If weights are equal or not stated, pick the criterion the
  wow proves least, and say which in the report. **P2** waits until P0 and P1 work.
- **Out of scope** names every other feature the user mentioned, so nobody builds it "while we're there".

[seen: SpideyIRL, Hack the North 2026]

## 5. Choose prizes

Skip this step if there are no sponsor prizes or tracks. General placings and bonus points go in the plan, not in `BOUNTIES.md`.

- Aim for few prizes, and never more than the rules allow. [seen: BombayLocal, at most two sponsors]
- **Sponsor test:** if this sponsor's part were removed, would the product break? If not, drop the prize, or make the part
  central if that also makes the product better. [seen: EthTwin, ETHPrague 2026]
- Use only the requirements that the rules or the user gave you, in their words. Otherwise write "check the sponsor's page".

## 6. Write the demo script

- Find the video limit in `RUBRIC.md`. End about 10 seconds before it, and after the minimum if there is one.
  If no limit is stated, plan for 3:00 and say "not stated".
- If judges see it live instead of on video, time the script to that slot. If there's no video, write "Video cap: not stated"
  and "Video rules: no video asked for".
- Problem in one line, then the product on screen by 0:20. [seen: Shepherd at 0:09, FaceTimeOS at 0:19]
- Every step has a fallback, such as a recorded replay with a visible label. Build the fallback first.
  A replay can only show something that really worked at least once. If it never has, simplify the step or cut it.
  [seen: Re-collection, Cal Hacks 13]
- Search all of `RUBRIC.md` for "video", not only the gates, and list every rule. If the page bans something, such as AI voiceover, the fallback can't use it either.

## 7. Write the plan

Put this in the file chosen in step 1, with these headings in this order. Aim for 500 to 1,000 words. Don't pad a
short one, and stay under 1,400. [data: 346 hand-written agent files, median 705 words, middle half 406 to 1,417]

````markdown
# Hackathon plan: <hackathon name>

## What we're building
- <Project>: <one-line pitch, also the first line of the README and the video>
- For: <who, and what hurts, with the number or "to measure in phase 1">
- The wow: <what judges see in 30 seconds>
- Data: <each piece of data the wow needs, and whether it's real (name the source), entered live, or sample>

## Rules that limit us
- Submission deadline: <copied exactly from the "When" column in RUBRIC.md>
- Code freeze: <time>. Only fixes, README, video and submission after that.
- Hard gates: <each gate, with its name copied from RUBRIC.md>
- <new-work, AI and banned-type rules that affect daily work>
- Full list: RUBRIC.md. Exact words: COMPETITION.md.

## Judging: where we prove each line
| Criterion | Weight | What proves it | Where judges see it |
|---|---|---|---|

Bonus points: <each bonus and its exact wording, or leave this line out>

## Demo script
Video cap: <the page's own limit as m:ss, or "not stated">. Minimum: <m:ss, or leave out>. Target end: <m:ss>
Video rules: <every other rule in RUBRIC.md about the video: length, sound, voiceover, hosting, what it must show>
Live slot: <length and format of any pitch or judging visit in RUBRIC.md, or "none stated">

| Time | Judges see and hear | Fallback |
|---|---|---|

## Scope
- P0: <...>
- P1: <...>
- P2: <...>
- Out of scope: <...>

## Sponsors
<only with sponsor prizes: each sponsor we use, what breaks without it, link to docs/BOUNTIES.md>

## Commands
- Install, run, check, deploy: <only commands that work in this repo today, otherwise "Set in phase 0">

## Files
<what lives where. For an empty repo: "Set in phase 0".>

## How we work
- Read docs/PHASES.md and docs/progress.md first. Work on one phase at a time.
- Commit small steps as they work. Judges may read the history.
- Done means shown: run the check, open the app, and say what was verified and what wasn't.
- Update docs/progress.md before ending a session.

## Team
<only for a team, see step 8>

## Hard rules
- Keys live in .env, which is never committed. Keep .env.example current.
- Never show a mock, replay or sample as live. Label it on screen.
- Quote only numbers we measured. If it isn't built, the README lists it under "Next".
- Don't swap a real part for a mock to get past a problem. Stop and tell us.
````

- "What proves it" must agree with the Data line: don't claim real or current data where the plan says sample.
- Copy each criterion's name and weight from `RUBRIC.md`. Rows with weight "n/a" aren't criteria. If weights aren't
  stated, write "Not stated".
- Leave no blanks and no `<...>`. If something isn't known yet, say when it will be: "Set in phase 0".
- Never write a command you haven't seen in the repo. If the user hasn't picked a stack, suggest one in your report only.
- Call each sponsor and its feature by its exact name everywhere, in the phases too. [seen: round 1 online winners]
- Leave out sections marked "only" when they don't apply.

## 8. Team only

Under `## Team`, write:
- **Tracks:** `| Track | Person | Owns |`, with folders or parts, so two people never edit the same files.
- **Contract:** `| Function or message | Owner | Used by |` for what crosses between tracks. Nobody changes one alone.
- Start each session with "I am Track A" or "I am Track B". Merge to main at least every 2 hours.

[seen: Interlude, Cal Hacks 13; Refund Hunter]

## 9. Write the phases

`docs/PHASES.md` has one `## Phase N: name` heading per phase. Under each: what to build, `Done when:` a check someone can
see, and `By:` a time in the user's zone. Work out times with a command, not in your head:

```
node -e "const end = new Date('DEADLINE_ISO'); for (const h of [0, 3, 24, 48, 96]) console.log(h + 'h before', new Date(end - h * 36e5).toLocaleString('en-GB', {timeZone: 'USER_ZONE', dateStyle: 'full', timeStyle: 'short'}))"
```

`DEADLINE_ISO` looks like `2027-03-12T23:59:00-05:00`: the time and zone in the rubric's "Page's words". The `0h before` line must
match the "When" column. If it doesn't, your offset is wrong.

- **Phase 0:** the riskiest outside part (the sponsor's API or the main data source) works end to end with real data, and a hello world
  is deployed. No feature work before that. [seen: drone-copilot, whose first commit tested the API]
- **Phase 1:** P0, with its fallback first. Then a phase for P1, and one for P2 if there's time.
- **Code freeze:** 3 hours before the deadline for events of 3 days or less [seen: FirstHour, LA Hacks 2026], and 24 hours
  for longer ones [inferred]. If the start isn't stated, use 24 hours and add it to Doubts.
- **Last phase:** README, video, every required item in `RUBRIC.md`, then submit with time to spare.
- If the rules say work starts at a set time, begin the file with the line "No code before: <time>", and plan none. Reading docs and planning are fine unless the rules say not.
- If the deadline has passed, isn't stated or has no time, or the start isn't stated, give times as "hours before the
  deadline". A deadline that isn't clear goes first in Doubts.

`docs/BOUNTIES.md`, if needed: `| Prize | Requirements | What meets them | Sponsor test | Status |`. Keep dropped prizes
in the table with status "dropped" and the reason, so nobody picks them up again.

`docs/progress.md`: the headings `## Done`, `## Next` and `## Doubts`. Next is phase 0. If the file exists, add to it.

## 10. Check and report

```
node <skill folder>/scripts/check-plan.mjs
```

Fix each FIX line and run it again until there are none. By hand: compare the plan with the headings above, count the
words, and check the deadline, gates and criteria against `RUBRIC.md`.

Then report in under 10 lines: anything that breaks a rule, what you cut and why, prizes dropped, the first thing to do,
and what you still need from the user. Suggest a stack here if there isn't one.

## When scope has slipped

For "we're over scope" or "one day left":
1. Read the plan, `docs/PHASES.md`, `docs/progress.md` and the recent commits. Work out the hours left with a command.
2. List what's done, what P0 still needs, and what can go. Protect the hard gates and the demo path first.
3. Propose the cuts in chat and wait for a yes.
4. Then change only Scope, the demo script and the phases. Leave the rest alone, and run the check again.

If there's no plan to read, ask what works today and when it's due, then propose cuts the same way.

## Before you finish

- [ ] Nothing in the plan breaks a rule in `RUBRIC.md`
- [ ] Everything the user mentioned is in P0, P1, P2 or out of scope
- [ ] No invented numbers, commands or sponsor requirements
- [ ] Existing content in `CLAUDE.md` or `AGENTS.md` is still there
- [ ] The check finds no problems
