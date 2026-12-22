# CLAUDE.md (hackathon template)

<!--
How to use: copy this file into your repo root as CLAUDE.md on day 1, fill every <...>,
and delete sections you don't need. Keep it under ~250 lines; move long material to docs/.
Built from 38 winning projects of 24 big Devpost hackathons (round 1) and 3,205 winning repos
from 202 hackathons on Devpost, ETHGlobal, Devfolio, Colosseum, college and AI-company events (round 2, Dec 2026). Rules marked
[seen] come straight from winners' repos/write-ups; [inferred] are our own conclusions.
-->

## 1. What we are building (read first, every session)
- Hackathon: <name>  | Deadline: <date, time, time zone>  | Video cap: <N> min
- One-line pitch (the first sentence of the README, write-up and video): <...>
- The user and their pain, with one number: <e.g. "AAC users speak at 8 wpm vs 150 wpm">
- The 30-second "wow" the demo must show: <...>
- Out of scope this week: <list>. Do not build these, even if asked "while you're there".
- Priorities: P0 <the demo path end to end> | P1 <...> | P2 only after P0 and P1 work.   [seen: SpideyIRL]

## 1b. Hackathon rules that constrain every change   [seen: video2urdf, ORCA, FirstHour]
- Deadline in OUR time zone: <...>. Code freeze: <time>, tag `demo-ready`.
- Video: <N> min, cut at the cap. What it must show: <...>.
- Judges read the commit history to check the work is new: commit in small steps with clear messages.
- Banned or low-scoring project types from the rules: <list>.
- Only new work: anything reused from before the event is listed in BUILT_DURING_HACKATHON.md before it is committed.

## 1c. Demo script (3 minutes)   [seen: Re-collection, AR Plane Identifier, FirstHour]
| Time | What judges see and hear | What triggers it | Fallback if it fails |
|---|---|---|---|
| 0:00 | <the problem in one line> | <...> | <...> |
| 0:20 | <the wow moment> | <...> | <recorded replay, labelled> |
Build the fallback first (an hour's work), then the live path.

## 2. Judging rubric -> where we prove each line   [seen: winners' write-ups mirror the rubric]
| Criterion (exact words from /rules) | Weight | Feature that proves it | README section | Video timestamp |
|---|---|---|---|---|
| <Technical implementation / use of sponsor tech> | <%> | <...> | <...> | <0:40> |
| <Impact> | <%> | <...> | <...> | <...> |
| <Design / ease of use> | <%> | <...> | <...> | <...> |
| <Idea / novelty> | <%> | <...> | <...> | <...> |
Bonus points and side prizes we qualify for (blog post with required wording, open-source PR,
deploy automation, "encouraged" items, sponsor sub-prizes): <list each with owner + status>.
Required submission items (repo public, license, video, test login, session ID, ...): <list>.

## 3. Sponsor technology   [seen: every winner made the sponsor product the spine, not a footnote]
- Core sponsor feature we depend on: <name, docs URL in docs/sponsor/>
- Before writing code that touches it, read docs/sponsor/<feature>.md (our own notes or a skill).
- Name sponsor features in code, README and video exactly as the sponsor names them.
- Bounty map (docs/BOUNTIES.md): one row per prize we target.   [seen: ParlayCity, EthTwin, BombayLocal]
| Prize | Hard requirements (from the sponsor page) | Feature that meets it | Status |
|---|---|---|---|
| <sponsor: prize name> | <...> | <...> | <not started / working / in demo> |
- Sponsor test: if we removed this sponsor's part, would the product break? If not, drop the sponsor
  or make it central. Target few prizes well rather than many badly.

## 4. Commands
- Install: `<...>`
- Run the demo locally: `<make demo | npm run demo>`
- Verify (must pass before any commit): `<make verify>` = typecheck + lint + tests + build + screenshot
- Deploy: `<./deploy.sh>`  Live URL: <...>  Health check: `<curl .../health>`

## 5. Architecture (keep current; it becomes the README diagram)
<mermaid or 10-line text map: services, data stores, external APIs, which file does what>

## 6. Data
- Data model lives in docs/data-model.json (sample records + one note per field). Build screens on it.   [seen: Payout]
- Real data source(s): <...>. Seed data for the demo: data/seed/ (realistic, labelled SAMPLE).   [seen: FleetOps, Lucid Voice]
- DEMO_MODE=1 replays recorded responses so the demo never depends on a flaky API or rate limit.   [seen: drone-copilot replay, SalesShortcut mocks]
- Never show invented numbers as real. Every fallback shows a visible "sample" or "cached" badge.

## 7. How to work in this repo   [seen: Chatdom AGENTS.md, Robosurge CLAUDE.md, Lucid Voice commits]
- Plan before code: for any task over ~1 hour, write docs/plans/<date>-<feature>.md (goal, files, steps, how we'll verify) and wait for approval.
- Work in phases from docs/plans/PHASES.md. One task, one check, one commit. Commit message names the phase.
- Done means demonstrated: run `<make verify>`, open the app, take a screenshot into docs/screens/, and end the turn with an evidence block: commits, what was verified and how, screenshot paths, what you doubt.
- No placeholders, TODO stubs, lorem ipsum or fake success in shipped paths.
- Contracts first: shared types/API shapes change only after we agree; then parallel work is safe.
- Before a turn ends or context is compacted, write anything needed to resume into docs/progress.md.

## 7b. Team tracks (delete if solo)   [seen: Interlude, Refund Hunter, Dor]
- Every session starts with "I am Track A" or "I am Track B". Only edit files your track owns.
| Track | Person | Owns |
|---|---|---|
| A | <name> | <paths> |
| B | <name> | <paths> |
| Shared (needs both to agree) | - | schema, contracts, CLAUDE.md, root package files |
- Contract table: <function or message, owner, called by>. Nobody changes its arguments alone.
- Branches a/<feature>, b/<feature>. Merge to main at least every 2 hours; pull main before each task.
- Never hand-merge generated files or lockfiles: take main's version and regenerate.

## 8. Gotchas (append here the moment you learn one; never delete)   [seen: Robosurge "Critical Gotchas"]
- <e.g. "First torque reading after a move is garbage, discard it">

## 9. Hard rules
- No secrets in code, logs or the browser bundle. Keys only in .env (gitignored); keep .env.example current.
- Don't commit .env, .claude/settings.local.json, chat logs, or large raw data.
- Don't add a dependency or a new service without saying why in docs/plans.
- Keep README claims true to the code. If it isn't built, it goes under "Next".
- Code freeze at <deadline - 24h>. After that: only bug fixes, README, video, submission.
- Never mark a stub, replay or mock as live. Quote only numbers we measured.   [seen: Dor, FirstHour]
- Any risky real-world action in the demo (calls, payments, messages) runs as a labelled drill to our own test contacts.   [seen: ResourcePilot]
- Keep the basics most winners skip: tests for the core logic, LICENSE, README with setup and a demo link, .gitignore that covers .env and .DS_Store.   [seen: only 20% of 3,205 winners had tests, 26% a licence]
- Never swap a real component for a mock to get past a blocker. Stop, log it in docs/progress.md, and tell us.   [seen: BombayLocal]
