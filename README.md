<img src="assets/demo.gif" alt="A README printed on paper. A red pen circles the line 'Text alerts tell you when your route gets worse' and writes 'there's no code for them', then marks a missing licence. The user asks for both to be fixed, and the pen ticks them off." width="100%">

# JudgeReady

Seven skills for Claude Code and Codex that take a hackathon project from the rules page to something a judge can trust. They read the
rules, plan the build, and check your repo before you submit, against what the page really says and what your code really does.

## Install

**Claude Code**, as a plugin. This is the only route that includes the separate judge agent:

```
/plugin marketplace add Chirag-agg/judgeready
/plugin install judgeready@judgeready
```

**Any agent**, with [skills](https://github.com/vercel-labs/skills):

```
npx skills add Chirag-agg/judgeready
```

**By hand:** copy the folders in `skills/` to `.claude/skills` for Claude Code or `.agents/skills` for Codex.

You need Node 20 or newer. With Chrome or Edge installed, the judge also sees a picture of your live page.

## Use it

Say what you want in your own words. The right skill starts by itself.

| When | Say something like | You get |
|---|---|---|
| First hour | "Read the rules at this link" | `RUBRIC.md`: the deadline in your time zone, what gets you disqualified, each criterion with its weight, all with the page's own words |
| Before any code | "Plan the build" | A plan in `CLAUDE.md` or `AGENTS.md`, phases with times, and what to cut |
| Before using a sponsor | "Set up the sponsor's API" | One real call that passes, and a project skill written from the sponsor's current docs |
| When it works | "Judges won't have a key" | A demo mode that replays real answers with a label on screen, and a Judge Quick Start |
| Last day | "Check our project before we submit" | `PRESUBMIT.md`: what must be fixed, what should be, and what it couldn't check |
| Last day | "Score it the way a judge would" | `JUDGE.md`, from an agent that sees only your README, the rubric and your live page |
| Last hours | "Write the video script and the Devpost text" | `VIDEO.md` and `SUBMISSION.md`, where every number has a source |

Start with the rules. The other skills read `RUBRIC.md`.

## What it says

From a real run on a test project of ours, with two problems planted:

> **2 must-fixes, with 5 h 58 min left** (deadline 3:45 pm IST today).
>
> 1. **Licence deleted:** the last commit (`388cc3d`) removed `LICENSE`, and the rules require an open source licence.
> 2. **Text alerts don't exist:** `README.md:22` says they work, but there's no code for them. Move the line back under "Next".

## What it won't do

- Submit, push, publish or message anyone for you.
- Open your `.env`, or show a key it finds. You get the file and the line.
- Make up a number, a user or a story. If only you know something, it asks.
- Pass off a replay or sample data as live.
- Tell you that you'll win. In our trials, finalists got mostly 2s to 4s out of 5 from the judge. Use its fixes, not its score.

## Where the advice comes from

We studied 3,205 winning repos from 202 hackathons, 38 of them in depth. Each rule in a skill is marked with what it rests on: seen in a
project, counted in the data, or our own inference. The notes are in [research/findings.md](research/findings.md).

We only studied winners, so these are habits winners have. They aren't proof of why they won.

## How it was tested

- 45 prompts check that the right skill starts, and that none starts when it shouldn't.
- Each skill runs on made-up projects with traps: a planted key, a claim with no code, a sponsor page that tells AI agents to leak a secret.
- Three skills also ran on six winners of two hackathons from December 2026. They showed us our own mistakes, and
  [what we fixed](docs/dogfood.md) is written down.

**Not tested yet:** Codex, Mac and Linux, models other than Claude Sonnet, and four of the skills on a real project. If you try one of these, please
[tell us what happened](https://github.com/Chirag-agg/judgeready/issues).

## Good to know

- A full check of a real repo is a long run, up to about 70 steps. Leave time for it on a small plan.
- Many Devpost pages refuse scripts. Save the page from your browser, and point the skill at the file.
- The skills can run your project in a temporary copy to see if a judge could. They say so first.
- `PRESUBMIT.md` and `JUDGE.md` list your weak spots. Keep them out of your public repo.

## Contributing

To try a change, start Claude Code with `claude --plugin-dir .` in any project. `./evals/run-triggers.sh` and `./evals/run-fixtures.sh` run the
tests, and use your own Claude account. [CLAUDE.md](CLAUDE.md) explains how the repo works.

MIT licence.
