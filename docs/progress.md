# Progress

## Done
- Session 0 (22 Dec 2026): plugin and marketplace files, folder tree, licence, build phases, both eval scripts.
  - Validation passes for marketplace.json and plugin.json (one expected warning, see CLAUDE.md gotchas).
  - Real repo: trigger evals 2 passed, 6 skipped (skills not built). Fixture runs: 4 skipped.
  - Both scripts were also tried on a throwaway stub skill: they gave PASS, FAIL, SKIP and ERROR where they should.
- Two of three rules pages saved in fixtures/rules: HackUSU (college) and ETHOnline 2026 (ETHGlobal).

## Next
1. By hand: open https://openai.devpost.com/rules in a browser, copy the page text, and save it as
   fixtures/rules/online-devpost.txt with the same SOURCE / READ ON header as the other two.
   Any company-run online Devpost with weighted criteria works too.
2. Session 1: hackathon-rules (prompt in docs/PHASES.md). Write evals/expected/rules-*.json before the skill.

## Open doubts
- HackUSU's page states no deadline, no criteria and no weights. It tests "Not stated" well, but not weights.
  The Devpost page has to cover those.
- Session 5: a .env, .DS_Store and one-commit history can't be committed inside this repo (.gitignore, nested .git).
  broken-repo will need a small build script that plants them in the temporary copy.
- Before going public (31 Dec): the saved rules pages are other people's full text. Decide whether to ship them,
  cut them down, or keep only the links.
- The trigger evals use Sonnet by default. Other models may pick skills differently.
- Codex has not been tried yet.
