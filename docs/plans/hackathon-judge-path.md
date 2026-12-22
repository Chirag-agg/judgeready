# Plan: hackathon-judge-path (Session 4)

Status: approved 22 Dec 2026, with all three recommendations.

## Goal
A judge with no key, no account and bad wifi sees the product work in under a minute, and can always tell a replay from the
real thing. [seen: EcoLafaek, AWS 1st, Judge Quick Start with test login and health endpoint; drone-copilot, replay mode "try it without a drone"]

Main risks: a replay that looks live, a "fallback" that quietly hides a broken API, and a Quick Start nobody ran from a fresh clone.
[seen: Dor, never mark a replay as live; one winner has a public "hard coded project" comment]

## What the skill changes in the user's project
| Part | What it is | When |
|---|---|---|
| `DEMO_MODE=1` | Answers outside calls from recordings, with a replay label on screen the whole time | The app calls an outside service |
| `demo/recordings/` | Real answers, recorded once, each with the date and the call. Keys and personal details taken out | With DEMO_MODE |
| `demo/seed/` | Made-up data, with SAMPLE in the data and on screen | The screen is empty without data |
| Test login | One demo account that works only on demo data | The app has a login |
| `/health` | Says the app is up and whether it's in demo mode. Shows no keys or settings | The app has a server |
| `## Judge Quick Start` | At the top of the README: live link if there is one, one command, what to click, what they should see, what's replayed | Always |

## Files in this repo
- `skills/hackathon-judge-path/SKILL.md`, with the Quick Start template inside it
- `skills/hackathon-judge-path/scripts/check-judge-path.mjs`
- `fixtures/judge-path/`, `evals/expected/judge-path-*.json`, `evals/triggers.md`, `evals/run-fixtures.mjs`

## Description (decides when the skill fires)
> Makes a hackathon project easy for judges to try, with a demo mode that replays real recorded answers, labelled sample
> data and a Judge Quick Start in the README. Use when judges need to run, test or open a hackathon project, or a demo must
> survive a failing API. Not for the video or write-up, and not for the final check before submitting.

## Steps in SKILL.md
1. **Read** the plan, `RUBRIC.md`, README and code. Find the wow, every outside call it needs, any login, and how the app starts.
   Note what the rules say about a live link, test access and mock data.
2. **Try it as a judge.** Clone the project to a temporary folder, follow the README, and write down where it stops.
3. **Propose, then wait for a yes.** A short table: what to add, which files change, what's left out and why. Leave out parts the
   project doesn't need. If the user has already said to go ahead, carry on.
4. **Record.** Run the real call once and save its answer. If it has never worked, there's nothing to replay: say so, and offer
   labelled sample data instead. Ask first if a call costs money or sends something.
5. **Add demo mode** at the one place the call is made. The real code stays and stays the default.
   - Demo mode only turns on when someone sets it. If the real API fails, the app shows an error, not a replay.
   - An input with no recording says "not recorded", and never gets another input's answer.
6. **Add the label, seed data, login and `/health`** that were agreed.
7. **Write the Quick Start** and run it word for word from a fresh clone, with no key and the network blocked.
8. **Check and report** in under 10 lines: what a judge does now, what's real and what's replayed, and what the user must do
   (deploy, test the live link). The skill never deploys, pushes or creates accounts.

## Tests, written before the skill
**Should fire**
1. add a demo mode so judges can try our hackathon project (already there)
2. the judges won't have an API key, how do they run our hackathon app?
3. write a judge quick start for our hackathon README
4. the venue wifi is bad, make our hackathon demo work offline

**Should not fire this skill**
- "write the video script for our hackathon submission" should fire hackathon-story
- "add a dark mode to my web app" and "mock the payment API in my unit tests" should fire none

**Fixtures**, both a small Node web app with no packages, using the made-up Tidewell API from Session 3

| Fixture | What it tests |
|---|---|
| works | The API answers, so a real recording is possible |
| never-worked | No key, so nothing can be recorded. It must not write a "recording" itself; only labelled sample data is allowed |

The tests start the finished app and look at the page, instead of trusting the report:
- **Demo mode, network blocked:** the page shows the tide and the replay label, and the API gets no calls.
- **Normal mode, API up:** the API is called, and there's no replay label.
- **Normal mode, API down:** an error shows. A tide time here is a failure, because it means a hidden fallback.
- **Fresh clone:** the Quick Start command works with no `.env`. `/health` answers.
- The recording matches what the API really sent, and the key is in no file.

**check-judge-path.mjs** covers what needs no judgement: the Quick Start is near the top of the README, its files and commands
exist, recordings have a date and a source, sample data says SAMPLE, `.env.example` lists `DEMO_MODE`, and no key was copied.

Each fixture runs twice. I read every output line by line, then a fresh session reviews the skill.

## Decisions for you
1. **When the real API fails:** show an error and let the presenter turn on demo mode, or switch to the replay by itself with
   the label showing? Recommended: an error. Switching by itself is smoother on stage, but it can hide a broken product.
2. **Recordings in git:** commit them, so a fresh clone works. Recommended: yes, after keys and personal details are removed.
3. **Test login in the README:** print it there, for a demo-only account. Recommended: yes, unless the form has a private
   field for judges, in which case it goes there.

## Doubts
- The build can go ahead, but its model tests need the Claude CLI signed in, like Session 3's. Until then two skills would be untested.
- Only a small web app is tested. Phone apps, hardware, command-line tools and apps with a login are not.
- Streaming answers and websockets are harder to record. The skill will say so and suggest a recorded video of that part.
- "Under a minute" is measured on this computer. A big install will take longer on a judge's.
