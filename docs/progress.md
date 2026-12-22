# Progress

## Done
- Session 0 (22 Dec 2026): plugin and marketplace files, folder tree, licence, build phases, both eval scripts.
  - Validation passes for marketplace.json and plugin.json (one expected warning, see CLAUDE.md gotchas).
  - Real repo: trigger evals 2 passed, 6 skipped (skills not built). Fixture runs: 4 skipped.
  - Both scripts were also tried on a throwaway stub skill: they gave PASS, FAIL, SKIP and ERROR where they should.
- All three rules pages saved in fixtures/rules: OpenAI Build Week (company-run Devpost, pasted by hand),
  HackUSU (college) and ETHOnline 2026 (ETHGlobal).

## Next
Session 1: hackathon-rules (prompt in docs/PHASES.md). Write evals/expected/rules-*.json before the skill.

What a correct RUBRIC.md must get right on each page:
- online-devpost: deadline 21 Jul 2026 5:00 pm Pacific = Wed, 22 Jul 2026, 05:30 IST. Four equally weighted criteria (no
  percentages on the page). Stage One is a pass/fail gate. Easy to miss: the /feedback Codex Session ID, the README
  section on Codex use, and repo access for two email addresses if private. The 17 Jul date is only for credits.
- ethglobal-ethonline2026: deadline 13 Sep 2026 12:00 pm EDT = Sun, 13 Sept 2026, 21:30 IST. Five criteria, weights not
  stated. Video must be 2 to 4 minutes, at least 720p, with no AI voiceover. AI use must be documented.
- college-hackusu: deadline, criteria and weights are all "Not stated".

## Open doubts
- None of the three pages gives percentage weights (Devpost says "equally weighted"). The Qualcomm page in session 7,
  or a fourth page, should cover unequal weights.
- Session 5: a .env, .DS_Store and one-commit history can't be committed inside this repo (.gitignore, nested .git).
  broken-repo will need a small build script that plants them in the temporary copy.
- Before going public (31 Dec): the saved rules pages are other people's full text. Decide whether to ship them,
  cut them down, or keep only the links.
- The trigger evals use Sonnet by default. Other models may pick skills differently.
- Codex has not been tried yet.
