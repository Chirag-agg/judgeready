# Progress

## Done
(Up to session 7 the rules tests used three real rules pages. They were replaced with invented ones before publishing, since the text
wasn't ours. The originals are kept outside the repo.)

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

- Session 3 (22 Dec 2026): hackathon-sponsor, built. Model tests: see "Model tests" below.
  - Done: plan, trigger prompts, three fixtures, expected answers, SKILL.md, save-docs, start-phase0 and check-sponsor.
  - Tested by hand: validation passes. The phase 0 script passes against the real Frankfurter API. Node and Python versions
    give the right reason for a missing key, a refused key, a rate limit, a redirect, a wrong answer and a server that's
    down, and never print the key. check-sponsor accepts a good output and catches 10 broken ones.
  - Changed from the plan: start-phase0.mjs writes the phase 0 script, so the key handling is tested code and not rewritten
    by the agent each time. The no-key fixture is a Python-only project, to test that choice too.

- Session 4 (22 Dec 2026): hackathon-judge-path, built. Model tests: see "Model tests" below.
  - Done: plan, trigger prompts, fixture app, expected answers, SKILL.md, try-app, offline and check-judge-path.
  - Validation passes. The evals ran in full with a stand-in for `claude` that writes hand-made results: 2 good ones pass,
    and 11 of 11 broken ones fail for the right reason (replay looked up by today's date, another input's answer, hidden
    fallback, no label, label always on, needs .env, invented recording, leaked key, Mac/Linux-only command).
  - Added to the plan: try-app.mjs starts the app as a judge would (fresh copy, no key, network blocked, 10 days later).

- Session 5 (22 Dec 2026): hackathon-presubmit, built. Model tests: see "Model tests" below.
  - Done: plan, trigger prompts, broken-repo and clean-repo with evals/build-repos.mjs, expected answers, SKILL.md, presubmit.mjs.
  - Validation passes. On broken-repo the script alone finds 6 of the 9 planted problems. The other three (the hard-coded
    number, the unbuilt feature, the missing video link) are judgement, so only a model run can prove them.
    On clean-repo it finds nothing wrong.
  - The evals ran in full with a stand-in for `claude`: 2 good reports pass, 21 of 21 broken ones fail for the right reason.
  - Changed from the plan: the skill, not the script, compares commit dates with the event's dates.

- Session 6 (22 Dec 2026): hackathon-story, hackathon-judge and agents/hackathon-judge.md, built. Model tests: see
  "Model tests" below. The user said "Plan and proceed", so the plan was not reviewed before the build.
  - Validation passes, the agent file included. With a stand-in for `claude`: 3 good results pass, 21 of 21 broken ones fail for
    the right reason (planned numbers, wrong source line, over the cap, judge not fresh, plan opened, wrong sums and so on).
  - The judge sees only a temporary folder with the README, RUBRIC.md and the live page's text. Its agent has only Read and
    `omitClaudeMd: true`, because subagents normally load the project's CLAUDE.md, which holds our plan.

- Model tests for sessions 3 to 6 (22 Dec 2026, Sonnet, CLI 2.1.355):
  - Triggers: 45 of 45 with all seven skills loaded. The first run was 42 of 45; three descriptions were sharpened.
  - Fixtures, after the last change to each skill: sponsor-keyed 2 of 2, judge-path 4 of 4, presubmit-clean 2 of 2, story-no-ai 2 of 2,
    judge-fresh 2 of 2. sponsor-frankfurter 2 of 2 and sponsor-no-key 2 of 2 ran just before one table column was added.
  - story 1 of 2, presubmit-broken 1 of 2 and plan-over-scope 1 of 2 on the test's word checks. The outputs were read: each did what
    was asked in other words. The patterns were widened and checked on the saved outputs, not with a new model run.
  - rules 4 of 4 and plan 3 of 3 others, rerun with the changed test code.
  - presubmit found all nine planted problems in every run that was read, but once put the config.js key and the single commit under
    Should fix. The skill now says both are Must fix; the next two runs did that.
  - Two fresh sessions reviewed the five skills: 20 findings, all fixed. Most of their examples were run against the fixed scripts; none were run before the fix.

- Session 7, part 1 (22 and 23 Dec 2026): tried on six winners of two hackathons from December 2026. See docs/dogfood.md.
  - rules read both live pages correctly. presubmit's findings held up; its script had many false alarms on crypto repos, now fixed.
    The judge now gets a picture of the live page. New quick test without a model: `node evals/test-presubmit-script.mjs` (12 of 12).
  - presubmit-broken, presubmit-clean and judge-fresh pass once each after the changes. Triggers weren't rerun: no description changed.

- Session 8 (23 Dec 2026): history cleaned (old rules pages, personal email and names next to mistakes are out; a backup is kept
  outside the repo). Four invented rules pages pass. All three install routes deliver seven skills in clean folders, one installed skill
  fires, and the judge's fallback works without the plugin's agent. New icon, header, GIF and README.

  - Final round: triggers 45 of 45. Fixtures 14 of 18 on the first run. Three misses were word checks (the outputs were read, and the widened
    checks pass on them). One was real: hackathon-rules listed a page's "what gets videos sent back" rules only as a question. The checker
    now catches "don't" lists, and that page then passed 3 of 3, the other rules pages 1 of 1 each.
  - A fresh reader said they'd install it. Their points led to four README fixes.
  - The README looked to the user like only the presubmit skill, so it now shows all seven. The user also had two lines taken out: the
    list of what isn't tested, and "38 studied in depth". hackathon-build was planned and shelved.
  - Tagged v0.1.0 locally. Nothing pushed.

## Next
The user publishes: create the GitHub repo, push with the tag, then test the three install routes from the real address.
Session 7, part 2 is done: the whole chain ran on two of the user's own finished projects. Five skill fixes came out of it. See docs/dogfood.md.

## Open doubts
- hackathon-rules has only been run with Sonnet, on this Windows machine, on saved files. Pasted text, a live link end to
  end and Codex are untried. The scripts need Node 18+; the by-hand fallback is untested.
- On the Devpost page it sometimes stretches "Banned or low-scoring projects" to rules that aren't bans.
- Most Devpost pages refuse scripts, so users must save or paste them. The README has to say so, and the GIF in
  session 8 needs a page that allows scripts, or a pasted one.
- Before going public (31 Dec): the saved rules pages are other people's full text. Decide whether to ship them,
  cut them down, or keep only the links.
- The trigger evals use Sonnet by default. Other models may pick skills differently.
- A bare question such as "what's the submission cutoff for our hackathon?" fired hackathon-rules only 1 time in 5. Claude
  asks for the link itself, and in the one such case tried the skill fired once the link came. Questions with a link: 3 of 3.
- Don't name test prompts in a skill's description: it passes that prompt and nothing else gets better.
- hackathon-plan: the four questions in chat are untested, since headless runs can't answer them. "Over scope" is tested
  up to the proposal, not the edits after a yes. Whether the plans are good is a judgement; Quorum in session 7 is the test.
- Team plans run a little over 1,000 words.
- hackathon-judge-path: only a small Node web app is covered. Logins, streams, phone apps and other languages are untested.
- hackathon-presubmit: the key search uses names and known formats, so an oddly named key can slip through.
- hackathon-judge: in 4 runs the judge opened only its folder and repeated nothing from the plan. It can still read any path it's told
  about, and older Claude Code versions may ignore omitClaudeMd.
- hackathon-judge and hackathon-presubmit have close prompts ("is this repo ready for the judges?"). Watch this in the trigger evals.
- hackathon-story: the Devpost and ETHGlobal headings are from general knowledge, marked [inferred], not from research/.
- hackathon-sponsor: Claude Code asks before writing in `.claude`, and no setting can say yes in advance. The test plays the user's yes.
  In a headless run the skill can't be installed; it says so and leaves the text for the user.
- Codex is still untried for all seven skills, and only Sonnet has run them.
- The judge's scores don't predict winners: finalists got mostly 2s to 4s. The README must not suggest they do.
- presubmit on a real repo takes up to 73 turns. Someone on a small plan will notice.
