# Findings the skills are built on

Sources: the "What big Devpost winners do, and Claude Code tips from it" Doc (round 1: 38 winners of 24 big
Devpost hackathons, read in depth; round 2: 3,205 winning repos from 202 hackathons, Jan 2025 to Dec 2026),
plus the round 2 notes (devpost-online, collegiate, web3, other-platforms) and repo-analysis.md. Read 21-22 Dec 2026.
Limits: winners only (no non-winner baseline), so these are habits of winners, not causes. Repos were read after
judging. Detection used top-level files and README headings.

## Numbers (3,205 repos)
- Agent file (CLAUDE.md/.claude, AGENTS.md, .cursor, .kiro, .codex/.agents, GEMINI.md): 5% (2025 H1) -> 14% -> 29% -> 45% (2026 H2).
- Agent-file users vs not: median commits 76 vs 33; tests 31% vs 17%; .env.example 47% vs 22%; CI 9% vs 3%; licence 37% vs 23%.
- Top prize (636) vs others: commits 52 vs 36; agent file 25% vs 20%; tests 25% vs 18%. Small gaps: polish alone doesn't explain wins.
- Basics: tests 20%, licence 26%, README setup 59%, demo link/section in README 25%, CI 4%. 1.3% committed .env, 8% .DS_Store. 16% made 10 or fewer commits.
- Agent tools: CLAUDE.md/.claude 429 repos, AGENTS.md 244, Cursor 133, Codex 84, Kiro 24.
- Company-run online Devpost winners: 71% licence, 72% setup in README. College winners: 12% licence.

## What hand-written agent files contain (346 files, 150+ words; median 705 words, middle half 406-1,417)
Hard rules 83%, commands 77%, spec/plan file to read 75%, hackathon/demo/judges 72%, verify-before-done 70%,
architecture/file map 69%, secrets 66%, mock/fallback/demo mode 42%, team ownership 39%, sponsor docs 38%, gotchas 15%.

## Patterns, with examples
1. Rules in the agent file: deadline in own time zone, 3-min video, "judges read the commit history, commit small" (video2urdf, Meta Global AI Dev Hackathon); banned project types + file of what was built during the event (ORCA); sponsor hard requirements + code freeze tagged demo-ready 3 h early (FirstHour, LA Hacks 2026); rules word for word in COMPETITION.md, submit 2 h early (Consentinel).
2. Hard gates and weights: Gemini 3 Vibe Code reviewed only entries with Gemini 3 API + video + live URL, then Impact 40 / Technical 30 / Creativity 20 / Presentation 10. Kaggle Gemma: Impact 40, Video 30, Technical 30. Demo/presentation is 10% (AWS) to 40% (Cloud Run, GKE). AWS weighted sponsor use at 50%.
3. AI disclosure: NASA Space Apps requires a "Use of AI" section; Codex x TwitchCon required the Codex session ID; Kiro required a write-up of Kiro use. SwampHacks XI had a "Least Vibecoded Project" prize.
4. Demo first: "maximize demo wow for minimum effort", indoor demo mode with mock data allowed (AR Plane Identifier, HackGT 13); 3-min demo script, fallback built in the first hour (Re-collection, Cal Hacks 13); P0-P2 and banned scope (SpideyIRL, Hack the North 2026).
5. Sponsor as spine: every online round-1 winner built on one sponsor feature and named it (Elastic semantic_text, Fivetran connector PR, Rovo agents, Twitch EventSub). Bounty map + "if we remove ENS, the product breaks" (EthTwin, ETHPrague 2026); bounty map with status (ParlayCity, ETHDenver 2026); max two sponsors, no mocks outside one step (BombayLocal, ETHGlobal Mumbai 2026).
6. Sponsor skills before product code: Chatdom (Codex x TwitchCon 1st) wrote Twitch API/EventSub skills first; "Skills mattered more than prompts". drone-copilot's first commit was a Gemini Live validation script (phase 0).
7. Teams: "I am Track A/B", files each track owns, contract table nobody changes alone, merge every 2 h (Interlude, Cal Hacks 13); "Who owns what" (Refund Hunter); handoff log (Dor).
8. Done means a check passed: run make test, check UI in the browser (Wrench Board, Built with Opus 4.7); typecheck (Interlude); svelte-check (Accordion); "done means demonstrated" (Chatdom: 76 lanes, 1,381 commits, 877 test files in 4 days).
9. Judge path: Judge Quick Start table with test login, live URLs, health endpoint (EcoLafaek, AWS 1st); replay mode "try it without a drone" (drone-copilot); one-click demo with nightly-reset accounts (Olva); separate judging deployment with health checks (Seedubator).
10. Honesty: never mark a stub/replay/mock as live (Dor); quote only measured latency (FirstHour); emergency call as a labelled drill (ResourcePilot). one winner has a public "hard coded project" comment. One winner's README said <100 ms where the write-up said <50 ms.
11. Fresh-context review: Polyfork's judge agent ran "in a fresh session, or it agreed with whatever the builder had just told it"; Chatdom had an adversarial read-only critic.
12. Video and write-up: product on screen at 0:09 (Shepherd), 0:19 (FaceTimeOS), ~0:20 (Polyfork); mostly live footage; write-ups reuse rubric words (ORION); open with a number (Lucid Voice: AAC users speak at 8 wpm vs 150); real use numbers (Payout: 17,000+ users); stack bonuses (SalesShortcut's Bonuses section).
13. Claude Code hackathon winners (Built with Opus 4.6 / 4.7): 2 days of specs before code (Maieutic); eval as the first commit (MaestrIA); 4 parallel sessions (Medkit); brainstorm-then-plan skills (Wrench Board); last day for the video (Virtual Puppet Theater); Claude wrote the tests (CrossBeam).
14. Mistakes: .env committed (one winner); dead or wrong video link (one repo is now 404; a winner linked an unrelated clip); repo re-created after the deadline / one squashed commit (two winners); private tooling published by accident (one team untracked .claude before going public).
