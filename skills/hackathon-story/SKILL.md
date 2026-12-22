---
name: hackathon-story
description: Writes the demo video script and the submission text for a hackathon project, using the judging criteria and only numbers found in the repo. Use when the user wants a hackathon video script, a Devpost or ETHGlobal write-up, or submission text. Not for the build plan, and not for videos or posts that aren't for a hackathon.
---

# Write the video script and the submission

Writes two files in the project folder, and changes nothing else:
- `VIDEO.md`: what to show, click and say, second by second.
- `SUBMISSION.md`: the text for each box on the form.

**Rules in every step**
- **Only true things.** A number counts if the repo shows it was measured, or the app prints it. A target in a plan isn't a result.
  [seen: one winner's README said under 100 ms and its write-up under 50 ms]
- Say "sample" or "replay" wherever the demo uses one, in the video too. [seen: Dor, never mark a mock as live]
- Never make up a personal story, a user, a quote or a reason. Where only the user knows, write `NEEDS YOU: <the question>`.
- Never record, upload, publish or submit. Say what's ready.

`scripts/` below is in this skill's own folder and needs Node 18 or newer. If it can't run, do the check by hand.

## 1. Read

- `RUBRIC.md`: the criteria and weights, required items, word limits, every line about the video, and whether the rules ask
  about AI use. If it's missing, tell the user to run hackathon-rules first, and stop.
- The README and the code: what works today. Run the app if you can, and note the exact clicks or commands and what appears.
- `docs/progress.md` and the commit history: what was measured, what went wrong, what was fixed.
- The plan (`CLAUDE.md` or `AGENTS.md`): the pitch and the demo script. Use it for what to show, never as proof.
- `PRESUBMIT.md` and `JUDGE.md` if they exist. Don't repeat a claim they found to be untrue.

If the README claims something the code doesn't do, leave it out and tell the user.

## 2. Collect the numbers first

List every number worth saying with the file and line it's on, or the command that prints it. Plans, ideas and pitch notes don't count.
If there's no good number, use none. "We haven't measured this" beats a guess.

## 3. Write VIDEO.md

````markdown
# Video script: <project>

Video cap: <m:ss from RUBRIC.md, or "not stated">
Target end: <about 10 seconds before the cap, or 2:45 if not stated>
Product on screen: <m:ss, 0:20 at the latest>
Video rules: <every rule in RUBRIC.md about the video, or "none stated">

| Time | On screen, with exact clicks | Say | Proves |
|---|---|---|---|
| 0:00-0:10 | <...> | <...> | <criterion, copied from RUBRIC.md> |

## Before you record
- <what to open, type or reset first, and what to hide: keys, tabs, notifications>

## If something fails while recording
- <the fallback for each risky step, with the label it must show>
````

- Open with the problem in one line, or a measured number, then the product. No logo, no team introduction first.
  [seen: Shepherd 0:09, FaceTimeOS 0:19, Polyfork about 0:20; Lucid Voice opened with a number]
- Mostly the product working, not slides. Every criterion needs a row that proves it, the heaviest ones first and longest.
- Write clicks so that someone else could record it: what to type, which button, what appears.
- Words have to fit: about 2.4 a second. Write the way people talk.
- Name the sponsor's feature exactly, while it's on screen.
- If the rules ban AI voiceover, say in "Video rules" that a person must read it.
- If the rules ask for no video, write the script for the live demo instead, timed to its slot, with "Video cap: not stated".

## 4. Write SUBMISSION.md

Use the form's own headings, one `## ` section for each box, in the form's order:
- If `RUBRIC.md` lists what to write, use those items first, with its word limits. Count the words.
- **Devpost** usually has: Inspiration, What it does, How we built it, Challenges we ran into, Accomplishments that we're
  proud of, What we learned, What's next, Built with. [inferred: check the form]
- **ETHGlobal** usually has: Short description, Description, How it's made. [inferred: check the form]
- If you don't know the platform, use the required items from `RUBRIC.md` and ask the user to paste the form's headings.

How to write it:
- The first sentence says what it does and for whom, in words a stranger understands.
- Answer each criterion somewhere, once, in the rubric's own words where they're true. If one asks "Would a real person use this
  tomorrow?", say who would use it tomorrow and what for. Start with the heaviest. [seen: ORION]
- **Challenges are real ones**, from `docs/progress.md` and the commits: what broke, what was tried, what's still wrong. Say so if it isn't fixed.
- Unbuilt things go only under What's next.
- **AI use:** add a section only if the rules ask for one, under the heading they give, or "How we used AI". Say what the AI did and
  what people did, from the README, `docs/progress.md` and the commits. If that isn't written down, use `NEEDS YOU:`.
  If they ask for a session ID, write `NEEDS YOU: the session ID`.
  [seen: NASA Space Apps asked for a "Use of AI" section, Kiro for a write-up of its use, Codex x TwitchCon for the session ID]
- List bonus items from `RUBRIC.md` that the project really meets. [seen: SalesShortcut's Bonuses section]

End the file with this section. It covers every number in both files:

````markdown
## Not for the form: where the numbers come from

| Number | Source |
|---|---|
| <100,000> | <bench/results.md:5, or run: npm start> |
````

If there are no numbers, write one row: `| None | None |`.

## 5. Check and report

```
node <skill folder>/scripts/check-story.mjs
```

Fix each FIX line and run it again until there are none. For a number without a source, take the number out. Don't go looking
for a line that happens to contain it. Then read the script aloud once in your head against the clock.

Report in under 10 lines: every `NEEDS YOU` question, README claims you left out, the video's length and when the product
appears, any video rule that could disqualify it, and that the user has to record, upload and submit it.

## Before you finish

- [ ] Every number is measured, and its source line really says it
- [ ] Nothing from the plan is presented as done
- [ ] Every criterion has a row in the video
- [ ] Sample data and replays are called that, on screen and in the text
- [ ] The check finds no problems
