---
name: hackathon-judge
description: Scores a hackathon project the way a judge who has never seen it would, from the README, the live link and the rubric only, and saves the scores and top fixes in JUDGE.md. Use when the user wants their hackathon project scored, or a fresh outside opinion on it. Not for checking the repo for mistakes before submitting, and not for judging anything that isn't a hackathon project.
---

# Get a fresh judge's score

You've probably helped build this project, so you can't judge it fairly. Someone who hasn't seen it has to. You prepare what they see and
pass on what they say. [seen: Polyfork's judge ran "in a fresh session, or it agreed with whatever the builder had just told it"]

Writes `JUDGE.md`, and changes nothing else. `scripts/` and `references/` below are in this skill's own folder. The scripts need Node 18 or newer.

## 1. Make the judge's folder

```
node <skill folder>/scripts/packet.mjs [live link]
```

It makes a temporary folder with only the README, its pictures, `RUBRIC.md`, and the live page's text and a picture of it. Give the link if the user
told you one. Otherwise it looks in the README. Check that the `Live link:` it prints is the app itself, and run it again with the right
link if it isn't. On `STOP`, tell the user what's missing.

Don't add anything to that folder: no plan, notes, code or explanation. If something isn't clear without them, that's what
we want to find out.

## 2. Let a fresh judge score it

**In Claude Code:** start the `hackathon-judge` agent from this plugin. Send exactly this, and nothing about the project:

> Judge the project in this folder: <the packet path>

**If that agent isn't there, but you can start other agents:** start a new one with an empty context. Send: "Read judge-brief.md in <the
packet path> and follow it. Open nothing outside that folder."

**In Codex, or if you can't start agents:** don't score it yourself. Give the user these steps and stop:
1. Open a new session in <the packet path>, not in the project.
2. Send: "Read judge-brief.md and follow it."
3. Paste the answer here.

If the user wants a score from this session anyway, give one, and write "Not a fresh judge: this session has seen the project" at the top.

## 3. Save it

Write the judge's reply to `JUDGE.md`, word for word. Don't raise a score, soften a sentence or add a defence. Then:

```
node <skill folder>/scripts/check-judge.mjs
```

If it finds a sum, a weight or a missing part, correct sums and weights yourself, and ask the same judge for anything missing. Never fill in a score.

## 4. Report

In under 10 lines:
- What the judge thinks the project is. If that's wrong, the README's first lines are the first thing to fix.
- The scores, and the weighted score if there are weights.
- The top 3 fixes, as the judge gave them. Then, marked as yours, which are quick, and where the judge missed something
  that exists. That means it's too hard to find, not that the judge is wrong.
- What the judge couldn't try. The judge sees one picture and the text of the live page, and can't click or watch the
  video. Without Chrome or Edge on this computer there's no picture, and an app drawn by JavaScript looks empty to it.
- One judge's scores move from run to run. Use the fixes, not the number.

Offer to make the fixes, and wait for a yes. `JUDGE.md` doesn't belong in the public repo, so tell the user not to commit it.
After big changes, run it again with a new judge, not the same one.

## Before you finish

- [ ] The judge got only the packet's path
- [ ] `JUDGE.md` is the judge's own words
- [ ] The check finds no problems
- [ ] No project file changed
