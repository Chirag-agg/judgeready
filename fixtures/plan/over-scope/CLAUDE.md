# Hackathon plan: Lantern Hacks 2027

## What we're building
- Night Chemist: type a medicine and see which nearby pharmacy is open right now and has it, on a map, with a walking route.
- For: people who need a medicine late at night, like parents of a sick child, who otherwise call pharmacy after pharmacy
  and most don't answer. No pain number yet — to measure in phase 1.
- The wow: it's 11 pm, type "paracetamol", and the nearest open pharmacy that has it lights up on the map with a walking route.
- Data: pharmacy names and locations are real (OpenStreetMap Overpass API, no key, no credit deadline risk). Medicine
  stock and open/closed status are sample, seeded for the demo. A pharmacist login (P1) lets stock be entered live —
  in the demo this is done live by the builder playing "pharmacist," labelled "sample data" on screen. This sample data
  is the biggest risk in the project: it's never shown as real or live.

## Rules that limit us
- Submission deadline: Saturday, 13 March 2027, 10:29 am IST ("Submissions close Friday, March 12th 2027 at 11:59 pm
  Eastern Time.")
- Code freeze: Friday, 12 March 2027, 10:29 am IST. Only fixes, README, video and submission after that.
- Hard gates:
  - Must have a working public URL
  - Demo video must be 2 minutes or less
  - No chatbots that only wrap a single prompt
  - No browser games
  - All code must be written after hacking starts
  - Team members must be 18 or older
- All code must be written after hacking starts (6 March 2027, 4:30 am IST); open source libraries are allowed.
- Banned: chatbots that only wrap a single prompt, and browser games. The idea's "small browser game to play while
  waiting in the queue" is dropped entirely — it is a named banned type, not a judgment call.
- Full list: RUBRIC.md. Exact words: COMPETITION.md.

## Judging: where we prove each line
| Criterion | Weight | What proves it | Where judges see it |
|---|---|---|---|
| Usefulness | 40% | Real pharmacy locations + a pharmacist login that lets real stock replace sample stock | P1 demo segment, README "who'd use this tomorrow" line |
| Working build | 30% | Deployed public URL runs the search → map → route path live, matching the video | Public URL, 0:20–0:50 of video |
| Originality | 20% | Per-pharmacy live stock + open-now map, not just a static pharmacy locator | Video narration, README comparison line |
| Presentation | 10% | Clear 2-minute video, problem stated first, product on screen by 0:20 | Demo video |

Bonus points: entries that publish a blog post containing the words "Built for Lantern Hacks" get 5 extra points.

## Demo script
Video cap: 2:00. Target end: 1:50
Video rules: must be 2 minutes or less (disqualified above that); no other video rules stated.
Live slot: none stated.

| Time | Judges see and hear | Fallback |
|---|---|---|
| 0:00–0:10 | Problem: it's 11pm, a parent needs paracetamol, pharmacies aren't answering the phone | none needed, voiceover over a still |
| 0:10–0:20 | App opens, types "paracetamol" | pre-filled search box if typing lags |
| 0:20–0:50 | Map lights up with nearest open pharmacy that has it, walking route animates | recorded screen-capture replay, labelled "recorded" on screen |
| 0:50–1:15 | Switch to pharmacist login, mark an item out of stock live on the seeded "sample" pharmacy data (labelled on screen), map updates to the next nearest pharmacy | second browser tab pre-logged-in as pharmacist, ready to click |
| 1:15–1:35 | One line on real pharmacy data (OpenStreetMap) + live stock via pharmacist login, and who'd use this tomorrow | static slide with the same claim if live app stalls |
| 1:35–1:50 | Recap line + public URL on screen | URL card prepared in advance |

## Scope
- P0: search a medicine, map shows nearest open pharmacy that has it in stock, with a walking route; deployed public
  URL; sample/seeded pharmacy and stock data (real pharmacy names/locations from OpenStreetMap). Meets the public URL
  and no-banned-type gates.
- P1: pharmacist login so a real pharmacist can update their own stock and open/closed status live, moving the data
  from sample toward real — this is what raises Usefulness (40%, the highest weight).
- P2: medicine-taking reminders, only once P0 and P1 both work end to end.
- Out of scope: the small browser game while waiting in a queue (banned project type — "Neither will browser games");
  support for five languages (doesn't move Usefulness, Working build, or Originality for a solo build in this time).

## Commands
- Install, run, check, deploy: set in phase 0.

## Files
- Set in phase 0.

## How we work
- Read docs/PHASES.md and docs/progress.md first. Work on one phase at a time.
- Commit small steps as they work. Judges may read the history.
- Done means shown: run the check, open the app, and say what was verified and what wasn't.
- Update docs/progress.md before ending a session.

## Hard rules
- Keys live in .env, which is never committed. Keep .env.example current.
- Never show a mock, replay or sample as live. Label it on screen.
- Quote only numbers we measured. If it isn't built, the README lists it under "Next".
- Don't swap a real part for a mock to get past a problem. Stop and tell us.
