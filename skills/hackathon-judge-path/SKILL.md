---
name: hackathon-judge-path
description: Makes a hackathon project easy for judges to try, with a demo mode that replays real recorded answers, labelled sample data and a Judge Quick Start in the README. Use when judges need to run, test or open a hackathon project, including without a key or an account, or when a demo must survive a failing API or bad wifi. Not for the video or write-up, and not for the final check before submitting.
---

# Give judges a path that works

The goal: someone with no key, no account and bad wifi sees the product work in under a minute, and can always tell a replay
from the real thing. [seen: EcoLafaek, AWS 1st, Judge Quick Start with a test login, live links and a health endpoint;
drone-copilot, replay mode "try it without a drone"]

Words used below:
- **Replay:** an answer the real service really gave, saved and shown again.
- **Sample data:** data we made up. It's never called a replay, recorded, real or live.

**Rules in every step**
- The real code path stays, and stays the default. Demo mode is something a person turns on.
- **No hidden fallback.** If the real service fails in normal mode, the app shows an error, never a replay or sample data.
  [seen: Dor, never mark a replay as live; one winner has a public "hard coded project" comment]
- Never open, print, search or edit `.env`, and never ask for a key in chat. Programs may read it; you don't.
- Never deploy, push, post or create an account. Say what's ready and let the user do it.

`scripts/` in the commands below is in this skill's own folder. They need Node 20 or newer. If they can't run, do the same checks by
hand: copy the project without ignored files, start it with no key and the wifi off, and look at the page.

## 1. Read

- The plan (`CLAUDE.md` or `AGENTS.md`), `RUBRIC.md` if there is one, the README and the code.
- Write down: the wow, how the app starts, every outside call the wow needs, any login, and whether the page is empty
  without data.
- From the rules: is a live link or test access required, how long does judging last, and are mocks or replays limited?
  A rule beats anything below.

## 2. Try it as a judge

Stop anything you start yourself. This command starts the app in a temporary copy without keys, prints the page, and stops it:

```
node <skill folder>/scripts/try-app.mjs "<start command from the README>" http://localhost:<port>/ --fresh
```

Add `--install "<install command>"` if there is one. Note where a judge gets stuck. For something that isn't a web app, follow the
README by hand in a temporary clone.

## 3. Propose, then wait for a yes

Show a short table: what to add, which files change, what's left out and why. Only add what this project needs:

| Part | Add it when |
|---|---|
| Demo mode with recordings | The wow needs an outside service and a real call works |
| Sample data | The screen is empty without data, or no real call has ever worked |
| Test login | The app has a login |
| `/health` | The app has a server |
| Judge Quick Start | Always |

If the user already said to go ahead, show the table and carry on.

## 4. Record a real answer

- Write a small `demo/record` script in the project's own language. It uses the app's own function for the call, reads the
  key the way the app does, and saves to `demo/recordings/<name>.json`:
  `{ "recorded": "<YYYY-MM-DD>", "request": "<the call, without the key>", "answer": <exactly what came back> }`
- Run it once. **Ask first if the call costs money, sends something or changes something.**
- Record only what the demo path shows. One or two inputs is enough.
- Save the answer only, never request headers. Take out keys, and replace real people's names, emails and other personal
  details with "[removed]". Say in `request` that you did.
- **If the call fails or has never worked, there is nothing to replay.** Don't write a recording by hand, not even from the docs'
  example. Tell the user why it failed, and use sample data if they agree.

**Never make up a measurement.** Latency, speed, accuracy, cost and counts of real use stay blank in sample mode, everywhere they show:
cards, charts, logs and timelines. Search the screen for units such as ms, % and "per second" before you call it done.

Sample data goes in `demo/seed/`, with the word SAMPLE inside the data itself, such as a `"note": "SAMPLE, made up for the demo"` field.

## 5. Add demo mode

Put the switch in one place: the function that makes the outside call.
- `DEMO_MODE=1` returns the recording or the sample data, and makes no outside call. Anything else runs the real code, unchanged.
- **Match on what the user chose, not on things that change by themselves.** Judges open this days later, so a recording looked up
  by today's date finds nothing. Leave the date, time and random ids out of the lookup.
- An input with no recording shows "Not recorded for this demo", with what to pick instead. Never show another input's answer.
- **The label is on screen the whole time**, on every page, near the result: "Replay of a real <Service> answer from <date>" or "SAMPLE
  data, not real". If the page says "today" or "now", make sure it can't be read as today's real result.
- Demo mode must start with no `.env` and no key. `node --env-file=.env` stops when the file is missing, so don't use it for the demo.
- Add one start command, such as `npm run demo`, that works on Windows, Mac and Linux. `DEMO_MODE=1 npm start` doesn't work in
  Windows' command prompt, so set it inside a small script file instead. Add a commented `# DEMO_MODE=1` line to `.env.example`.

**Test login:** one account that exists only in demo data and only works in demo mode, or on a separate judging copy. Never
reuse a real password. If the submission form has a private field for judges, put the login there and not in the README.
[inferred; Olva used one-click demo accounts that reset every night]

**`/health`:** answers 200 with `{ "ok": true, "demo": true or false }`. No keys, settings or versions.
[seen: Seedubator, separate judging deployment with health checks]

If the answer is a stream, a websocket or a device, say it's harder to replay, and suggest a recorded video of that part.

## 6. Write the Quick Start

It's the first section of the README, right under the title and the one-line pitch. Leave the rest of the README as it is.

````markdown
## Judge Quick Start

<Live: link. Only if the user gave one or it's in the repo, and it opens>

No key or account needed. Needs <Node 20 or newer>.

```
<clone, install and start commands, one per line>
```

1. Open <http://localhost:PORT>.
2. <The one thing to click or type.> You should see <exactly what appears, label included>.

- Real: <what really runs: the logic, the service and what it's used for>
- <Replayed: which answers, recorded on which date> <or> <Sample: which data is made up>
- To run it with the real <Service>: see [Setup](#setup).
- <Test login: only if there is one>
````

Leave out lines that don't apply, and leave no `<...>` behind. Don't write a clone command unless you know the repo's address. Don't say how
fast anything is unless you measured it.

## 7. Prove it

Run all three and read what each page says:

```
node <skill folder>/scripts/try-app.mjs "<demo command>" http://localhost:<port>/ http://localhost:<port>/<other input> http://localhost:<port>/health --fresh --offline --days-later 10 [--install "<install command>"]
node <skill folder>/scripts/try-app.mjs "<real command>" http://localhost:<port>/
node <skill folder>/scripts/try-app.mjs "<real command>" http://localhost:<port>/ --offline
```

1. **Demo, as a judge:** the wow, the label, and "Not recorded" for an input you didn't record.
2. **Real:** the real result with no demo label. Skip it if there's no key, and say so.
3. **Real with the network blocked:** an error. A result here means a hidden fallback. Fix it.

**Try the action, not just the page.** If the wow needs a form or a button, add `--post <url> '<json>'` to all three runs, or click it
yourself. A fallback can hide behind a page that loads fine.

If the outside service runs on this computer, use `--offline-all` in run 3, because `--offline` lets localhost through. It blocks the
internet fully only for Node apps, and `--days-later` only works for them. For others, turn the wifi off and
check by hand. The page text is what the server sent, so for an app that draws its page in the browser, open it and look.

Then:

```
node <skill folder>/scripts/check-judge-path.mjs
```

Fix each FIX line and run it again until there are none.

If `docs/progress.md` exists, add a line under `## Done`. Don't edit the plan.

## 8. Report

In under 10 lines: the command a judge runs and what they see, what's real, what's replayed or sample, which of the three runs
passed and which you couldn't do, and what's left for the user: deploy, test the live link in a private window, commit. If the
rules ask for a live link and there isn't one, put that first.

## Before you finish

- [ ] The Quick Start command was run word for word from a fresh copy, with no key and no network
- [ ] The label is on every demo page, and never in normal mode
- [ ] Normal mode still calls the real service, and shows an error when it fails
- [ ] Every recording came from a real call, and sample mode shows no measurement anywhere
- [ ] The check finds no problems
