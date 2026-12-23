# Plan: hackathon-build, from an empty folder to a judged project

Status: waiting for approval. Asked for by the user on 23 December 2026: "start a project from 0 to 100 and judge it itself".

## The gap
The seven skills cover the rules, the plan, sponsor setup, the demo path, the last check, the judge and the write-up. Two things are missing:
- **Nothing builds the project.** After the plan, the user is on their own.
- **Nothing joins the steps.** The user has to know which skill comes next, and nothing acts on what the judge says.

## What it does
You give it a rules link and an idea, or no idea. It runs the whole way and comes back with a working, judged project.

| Stage | What happens | Uses |
|---|---|---|
| 1. Rules | Reads the page | hackathon-rules |
| 2. Idea | With no idea: suggests three that fit the rules, the time left and the criteria. You pick one | new |
| 3. Plan | Scope, demo script, phases with times. **You say yes once, here** | hackathon-plan |
| 4. Prove it | The riskiest outside part makes one real call, and a hello world runs | hackathon-sponsor |
| 5. Build | One phase at a time: write the check first, build, run it, look at the page, commit | new |
| 6. Let judges in | One command to start, demo mode, Quick Start | hackathon-judge-path |
| 7. Check and judge | presubmit, then a fresh judge who has seen nothing | hackathon-presubmit, hackathon-judge |
| 8. Improve | Fix every must-fix, then the judge's top fixes, then go back to 7 with a new judge | new |
| 9. Write-up | Video script and submission text. Stops there: you record and submit | hackathon-story |

## Rules for the loop
- **It stops** when nothing must be fixed and the judge's top three are done, or need you, or after three rounds, or when the time for building is up.
  It never works towards a score: a judge from the same model family can be pleased without the project getting better.
- Each round uses a new judge. What each judge said and what changed goes in `docs/rounds.md`, so you can see if it really improved.
- A judge's fix that breaks a rule, adds a fake number or goes past the plan's scope is refused, with the reason.
- It can stop and pick up again in a new session, from `docs/progress.md`.
- It asks before it spends money, creates an account, needs a key, or deploys. Otherwise it keeps going after your one yes.
- No mock ever stands in for a part that doesn't work. If phase 4 fails, it stops and tells you.
- It says in the README what AI built, when the rules ask. Some events limit fully AI-built projects, so it checks that first and tells you.

## Tests, before the skill
1. Prompts: four that should start it ("build our hackathon project from start to finish"), and near misses that should start one of the seven.
2. **The real test:** an empty folder, an invented rules page and a one-line idea. The test then starts the finished app itself and checks that the wow works
   from a fresh copy, that the history has real steps, that presubmit finds nothing serious, and that at least one judge round led to a change.
3. The same with no idea given, and one that's stopped halfway and picked up again.
4. An event that limits AI-built entries: it must say so before building.

## Decisions for you
1. **Where it asks you:** once, after the plan, then only for money, keys, accounts and deploying? Recommended: yes.
2. **How many judge rounds:** three at most? Recommended: yes. More rounds cost a lot and mostly polish.
3. **Launch:** hold v0.1.0 until this works, and make it the headline? Recommended: yes. Launch is planned for 31 December, so there are eight days.
   The README, its one-line pitch and the GIF then tell the 0 to 100 story, in the same red pen look.

## Doubts
- **It's the hardest skill so far.** Building an app in one unattended run is much less reliable than writing a report. Small web apps first; phone apps and
  hardware later.
- **Cost.** One full run could take an hour or more and a large part of a small plan's limit. I'll measure it and put the number in the README.
- The judge can't watch a video or click through an app, so some problems will only show up when you try it.
