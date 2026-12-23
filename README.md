<img src="assets/demo.gif" alt="Seven sheets of paper land on a cutting mat, one for each step of a hackathon, and a red pen marks what matters: the deadline in your time zone, a prize dropped from the plan, a real API answer, a labelled replay, a feature with no code behind it, a judge's top fix, and a video script where every number has a source." width="100%">

# JudgeReady

**Takes a hackathon project from the rules page to the submission form.**

Your coding agent can write the app. It doesn't know what this hackathon wants, what to cut at midnight, or what a judge will think on seeing
it cold. JudgeReady gives it that: seven skills for Claude Code and Codex, one for each point where hackathon projects go wrong.

## Install

In Claude Code, as a plugin:

```
/plugin marketplace add Chirag-agg/judgeready
/plugin install judgeready@judgeready
```

In any other agent, with [skills](https://github.com/vercel-labs/skills): `npx skills add Chirag-agg/judgeready`

Or copy the folders in `skills/` into `.claude/skills` or `.agents/skills`. You need Node 20 or newer.

Then talk normally. "Read the rules at this link" is a good start, and the right skill picks itself.

## What happens at each step

### 1. It reads the whole rules page, so you don't miss the line that throws you out

<img src="assets/step-1.gif" alt="The deadline circled in red: in your time zone. A hard gate underlined: miss it and you're out." width="46%" align="right">

Give it the link. It pulls out everything that decides whether you get judged, and on what: the deadline **in your time zone**, the hard gates, each
criterion with its weight, bonus points, video limits, AI rules, new-work rules. Every line carries the page's own words, so you
can check it. What the page leaves unclear becomes a list of questions for the organiser.

Many Devpost pages refuse scripts. If yours does, save the page from your browser and point it at the file.

<br clear="all">

### 2. It plans a project for this hackathon, not for any hackathon

<img src="assets/step-2.gif" alt="A second-by-second demo plan. A prize is struck out: adds nothing, dropped." width="46%" align="right">

You bring the idea and who it's for. It tests the idea against the rules, then writes the plan your agent reads at the start of every
session:

- **The demo first.** A second-by-second script, inside the video limit, with a fallback for each step.
- **What to build and what to refuse.** The 30 seconds that make a judge lean in come first. Everything else waits or goes.
- **Which prizes to chase.** If removing a sponsor wouldn't break your product, it tells you to drop that prize.
- **Phases with real times,** each with a check that proves it's done, and a code freeze.
- **Teams.** Who owns which folders, and the functions nobody changes alone.

Running late? Say "we're over scope" and it works out the hours left and what to cut.

<br clear="all">

### 3. It gets the sponsor's API working before you build on it

<img src="assets/step-3.gif" alt="A real API answer circled: a real answer, not a mock. A missing endpoint underlined: so change the plan now." width="46%" align="right">

It reads the sponsor's current docs, not its memory. It writes a script that makes **one real call** and says PASS or FAIL. You put the key in `.env`; the script
reads it and the agent doesn't. Then it leaves a skill in your project, so every later session knows the auth, the limits and the traps. If your plan needs something the API can't do, you hear about it now.

<br clear="all">

### 4. It lets judges in without a key

<img src="assets/step-4.gif" alt="A demo page whose label, Replay of a real answer, is underlined: always labelled." width="46%" align="right">

It adds a demo mode that replays real recorded answers, always labelled as a replay, and a Judge Quick Start at the top of your README. Then it proves it: a fresh
copy, no key, no network, ten days in the future. Your real code path stays, and stays the default.

<br clear="all">

### 5. It checks the repo like someone looking for trouble

<img src="assets/step-5.gif" alt="A README claim circled: there's no code for this. The file list underlined: no licence." width="46%" align="right">

Leaked keys, in old commits too. Dead links. A missing licence. Then the part a linter can't do: it takes each claim in your README and **follows it to the
code**. That "live" number typed into a file? Found. It can run your project from a fresh copy, the way a judge would.

<br clear="all">

### 6. It gets you judged before the real judges do

<img src="assets/step-6.gif" alt="A judge's scores, with the top fix circled: do this first." width="46%" align="right">

A separate agent scores you on the event's own criteria. It has never seen your project: it gets only the README, the rubric and your live page. You get its scores, what
confused it, what it couldn't try, and the three fixes worth making.

<br clear="all">

### 7. It writes the video script and the submission

<img src="assets/step-7.gif" alt="A video script with the product on screen at 0:10, and a ticked source line: every number has a source." width="46%" align="right">

What to click and what to say, second by second, with your product on screen by 0:20 and every criterion covered. Then the text for each box on the form. Every number is
traced to a file and line, and anything only you know is left as a question for you.

You record it and press submit.

<br clear="all">

## What you end up with

| File | From |
|---|---|
| `RUBRIC.md`, `COMPETITION.md` | The rules, sorted, and the full page |
| `CLAUDE.md` or `AGENTS.md`, `docs/PHASES.md`, `docs/BOUNTIES.md` | The plan, the phases, the prizes |
| `.claude/skills/<sponsor>-api`, `scripts/phase0-<sponsor>` | The sponsor's API, proved |
| `demo/`, Judge Quick Start | A way in for judges |
| `PRESUBMIT.md`, `JUDGE.md` | What to fix. Keep these two out of your public repo |
| `VIDEO.md`, `SUBMISSION.md` | What to say |

Each step reads the files before it. Use one skill or all seven, and start wherever you are.

## Where the advice comes from

3,205 winning repos from 202 hackathons. Rules in the skills are marked with what they rest on: seen in a
project, counted in the data, or our own inference. The notes are in [research/findings.md](research/findings.md). We only
studied winners, so these are their habits, not proof of why they won.

## What it won't do

- Submit, push, publish or message anyone.
- Open your `.env`, or show a key it finds.
- Invent a number, a user or a quote, or pass a replay off as live.
- Promise you a win. In our trials the judge gave finalists mostly 2s to 4s out of 5. Use its fixes, not its score.

## How far it's tested

45 prompts check that the right skill starts. Every skill runs on made-up projects full of traps, such as a sponsor page that tells AI agents to leak a
key. Three of them also ran on six winners of two December 2026 hackathons, and [what that taught us](docs/dogfood.md) is written down.

## Good to know

- Only the plugin includes the judge as its own agent. With the other installs, the skill starts a fresh agent or tells you how.
- With Chrome or Edge installed, the judge also sees a picture of your live page.
- A full check of a real repo cost us 0.66 to 1.16 US dollars at API list prices. On a small subscription, leave room for it.

To change a skill, read [CLAUDE.md](CLAUDE.md). MIT licence.
