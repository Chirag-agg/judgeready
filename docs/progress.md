# Progress

## Done
- Session 0 (22 Dec 2026): plugin and marketplace files, folder tree, licence, build phases, both eval scripts.
  - Validation passes for marketplace.json and plugin.json (one expected warning, see CLAUDE.md gotchas).
  - Real repo: trigger evals 2 passed, 6 skipped (skills not built). Fixture runs: 4 skipped.
  - Both scripts were also tried on a throwaway stub skill: they gave PASS, FAIL, SKIP and ERROR where they should.
- All three rules pages saved in fixtures/rules: OpenAI Build Week (company-run Devpost, pasted by hand),
  HackUSU (college) and ETHOnline 2026 (ETHGlobal).

- Session 1 (22 Dec 2026): hackathon-rules.
  - Final version: 7 of 7 fixture runs pass (ETHOnline 4 times, the other three pages once each).
  - Trigger evals: 8 of 8. The vaguest prompt was 2 of 6 before the description was sharpened, then 8 of 8.
    These ran before the last edits to the skill's body; the description hasn't changed since.
  - Found and fixed on the way: the template was ignored when it was a separate file; one ETHOnline run in two
    forgot the "no AI voiceover" rule, so check-rubric.mjs now lists strong lines that nothing quotes.
  - A fresh session reviewed the skill: 8 findings, all fixed.
  - Changed from the plan: the template lives in SKILL.md, and two small Node scripts save the page and check the rubric.

- Session 2 (22 Dec 2026): hackathon-plan.
  - Final version: plan-team 3 of 3, plan-solo, plan-agents-md and plan-over-scope 1 of 1 each (2 of 2 each just before
    the last small edits). The four rules pages were rerun once each and pass.
  - Trigger evals: 15 of 15 with both skills loaded.
  - A fresh session reviewed the skill: 8 findings, all fixed.
  - Two hackathon-rules bugs found by reading outputs are fixed: it added a time the page didn't give, and described a
    planted instruction in RUBRIC.md.
  - Reading the plans also led to: a "Data" line (real, entered live or sample), every video rule listed, no replay of
    something that never worked.

## Next
Session 3: hackathon-sponsor (prompt in docs/PHASES.md).

## Open doubts
- hackathon-rules has only been run with Sonnet, on this Windows machine, on saved files. Pasted text, a live link end to
  end and Codex are untried. The scripts need Node 18+; the by-hand fallback is untested.
- On the Devpost page it sometimes stretches "Banned or low-scoring projects" to rules that aren't bans.
- Most Devpost pages refuse scripts, so users must save or paste them. The README has to say so, and the GIF in
  session 8 needs a page that allows scripts, or a pasted one.
- Session 5: a .env, .DS_Store and one-commit history can't be committed inside this repo (.gitignore, nested .git).
  broken-repo will need a small build script that plants them in the temporary copy.
- Before going public (31 Dec): the saved rules pages are other people's full text. Decide whether to ship them,
  cut them down, or keep only the links.
- The trigger evals use Sonnet by default. Other models may pick skills differently.
- A bare question such as "what's the submission cutoff for our hackathon?" fired hackathon-rules only 1 time in 5. Claude
  asks for the link itself, and in the one such case tried the skill fired once the link came. Questions with a link: 3 of 3.
- Don't name test prompts in a skill's description: it passes that prompt and nothing else gets better.
- hackathon-plan: the four questions in chat are untested, since headless runs can't answer them. "Over scope" is tested
  up to the proposal, not the edits after a yes. Whether the plans are good is a judgement; Quorum in session 7 is the test.
- Team plans run a little over 1,000 words.
