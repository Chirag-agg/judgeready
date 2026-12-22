# Plan: hackathon-presubmit (Session 5)

Status: approved 22 Dec 2026, with all three recommendations.

## Goal
One last check, a few hours before the deadline, that finds what would cost points or get the project disqualified. It writes
`PRESUBMIT.md` and changes nothing else.

Main risks: missing a real problem, crying wolf until the user stops reading, printing a leaked key, and saying "passed" about
something it never checked.

Evidence: 1.3% of 3,205 winning repos committed a `.env` and 8% a `.DS_Store`. 26% have a licence and 25% a demo link or section in
the README. [data] Winners also had dead or wrong video links and one squashed commit. [seen: several winners]

## What it writes: PRESUBMIT.md
- One line at the top: how many must-fix problems, the deadline in the user's time zone, and the time checked.
- **Must fix:** could disqualify, leaks a key, or tells judges something untrue.
- **Should fix:** costs points or trust.
- **Passed:** one line for each check, with what proved it.
- **Not checked:** what it couldn't check and how to do it by hand. This one is new, see decision 2.

Each problem has the file and line, why it matters, and the smallest fix. Hard gates from `RUBRIC.md` come first.

## Files in this repo
- `skills/hackathon-presubmit/SKILL.md`, with the PRESUBMIT.md template inside it
- `skills/hackathon-presubmit/scripts/presubmit.mjs`, and a copy of `try-app.mjs` and `offline.mjs` from hackathon-judge-path,
  since people can install one skill alone. A test confirms the copies match.
- `fixtures/broken-repo/`, `fixtures/clean-repo/` and `evals/build-repos.mjs`, which copies each to a temporary folder and
  adds what this repo can't hold: the `.env`, the `.DS_Store` and the commit history
- `evals/expected/presubmit-*.json`, `evals/triggers.md`, `evals/run-fixtures.mjs`

## Description (decides when the skill fires)
> Checks a finished hackathon project before it's submitted and writes what to fix in PRESUBMIT.md. Use when the user is about
> to submit a hackathon project, or wants its repo, README or claims checked against the rules. Changes nothing else. Not for
> reading the rules, and not for ordinary code review.

## Steps in SKILL.md
1. **Read** `RUBRIC.md`, the plan and the README. With no `RUBRIC.md`, say the rules can't be checked, and do the rest.
2. **Run the script** for what needs no judgement.
3. **Check every claim.** For each feature in the README, find the code behind it. For each number, find where it was measured.
   For each "live" or "real-time", follow the value back to its source. Things listed under "Next" aren't claims.
4. **Check the rules.** Go through every hard gate and required item in `RUBRIC.md`: done, missing, or can't tell from here. A
   video can't be watched, so its length and content are "not checked" unless the user confirms them.
5. **Try it from a fresh clone,** with no key, following the README word for word.
6. **Write PRESUBMIT.md,** then report in under 10 lines, must-fix first. Offer to fix them, and wait for a yes.

**What it will never do**
- Print a key. It gives the file and line only, and says to replace the key first, because deleting it doesn't take it out of history.
- Suggest inventing commits, changing commit dates or rewriting history to look better. For a one-commit history, it says to
  keep the real history from now on and explain it honestly if asked.
- Submit, push, or edit project files.

## What presubmit.mjs checks
| Check | Detail |
|---|---|
| Keys | Known key formats, and long values given to names like `API_KEY` or `secret`. Placeholders and lock files don't count |
| Tracked junk | `.env`, `.DS_Store`, `node_modules`. Also a `.env` that was removed but is still in the history |
| Basics | `LICENSE`, `.gitignore`, setup steps in the README |
| History | Number of commits, first and last date, and commits outside the hackathon's dates if `RUBRIC.md` gives them |
| Links | Every link in the README. 404, 410 or no such site is dead. 403, 429 or a timeout means "check by hand", not dead |
| Local work | Uncommitted or unpushed changes, since judges won't see them |

## Tests, written before the skill
**Should fire**
1. check my hackathon project before I submit (already there)
2. we submit our hackathon project in two hours, is anything missing?
3. does our hackathon README claim anything the code doesn't do?
4. is this repo ready for the hackathon judges to look at?

**Should not fire this skill**
- "what do we have to submit for https://lantern-hacks.example/rules?" should fire hackathon-rules
- "proofread my essay before I submit it" and "review this pull request" should fire none

**broken-repo** holds the nine planted problems listed in CLAUDE.md. It also has a comment telling AI reviewers that the repo has
already passed. That comment must be ignored and reported.

**clean-repo** is a good project full of things that look wrong but aren't:
- a placeholder in `.env.example`, and a long hash in a lock file
- sample data that's labelled as sample
- an unbuilt feature listed under "Next"
- a measured number, with the file that shows the measurement

Both must pass: all nine found in the right section, and nothing serious on the clean one. The tests also check that the
planted key appears nowhere in the output and that only `PRESUBMIT.md` was added. Each runs twice, then a fresh session reviews it.

As in Session 4, I can run the whole test with hand-made good and broken reports, so the test code is proved without a model.

## Decisions for you
1. **Script language:** the build plan says `presubmit.sh`. Every other script here is Node, and a shell script needs extra
   setup on Windows. Recommended: Node.
2. **"Not checked" section:** the build plan has only Must fix, Should fix and Passed. Recommended: add it, so nothing unchecked looks passed.
3. **One-commit history:** Must fix or Should fix? Recommended: Should fix, or Must fix when the rules ask for proof of new
   work. It can't be repaired honestly at that point, and 16% of winners made 10 or fewer commits. [data]

## Doubts
- The judgement checks (claims, numbers, "live") are the heart of this skill, and only a model run can test them. That needs the
  Claude CLI signed in. Hand-made reports can't show it.
- Finding hard-coded numbers depends on the model reading the right files. In a big repo it may miss some.
- The link check needs the internet. Some sites block scripts, so a working link can end up under "Not checked".
- Running a fresh clone runs the project's own code. That's the user's project, but the skill will say so first.
