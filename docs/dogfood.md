# Trying the skills on real projects

## Round 1: six winners of two hackathons that ended in December 2026
Run on 22 and 23 December 2026 with Sonnet. Read-only: nobody's code was installed, built or run, and nothing was sent to anyone.
The projects' own problems aren't listed here. This page is about the skills.

| Event | Rules page | Projects |
|---|---|---|
| ETHGlobal Agentic Markets, 3 to 10 December | ethglobal.com/events/agenticmarkets/info/details | onchAIn, NanoFetch and trenches.sh (finalists), ShelfLife (prize winner) |
| CrossBar Dabao Hackathon, closed 15 December | crossbar-inc.com/pages/dabao-hackathon | Tiffin (1st), Trust Issues (2nd) |

**hackathon-rules** read both live pages with no help. Every quote matched, and 12:00 pm EST became 10:30 pm IST. No fixes needed.

**hackathon-presubmit** made 22 must-fix findings on the first pass. 21 were checked against the code by hand, and all were factually
right. One was too strict. Tiffin got none on the first pass, and on the second one small but correct point about a count. Typical finds: a README feature that the project's own task list says isn't
built, a claim one file makes and another denies, and no record of AI use although the rules ask for it.

**hackathon-judge** gave finalists mostly 2s, 3s and 4s. The score doesn't predict who wins. The fixes were specific and useful.

| What went wrong | Fix | Checked by |
|---|---|---|
| The key search printed about 240 false alarms: wallet and token addresses, published test data, databases on localhost | Skips them, groups by file, and marks test files for a person to check | evals/test-presubmit-script.mjs, and the same six repos |
| 28 links to a block explorer were called dead. It answers 404 to scripts and draws pages with JavaScript | Compares the page with the site's front page before calling it dead | the same |
| `LICENSE-APACHE` and a "Develop" section weren't recognised | Wider patterns | the same |
| A slogan was a must-fix | Slogans are should-fix at most | rerun on NanoFetch |
| The judge saw a blank page on several sites drawn by JavaScript | Takes a picture and the drawn text with the installed Chrome or Edge | judge rerun on four projects |
| The judge's folder missed a live link labelled "Website" | Looks for more words | rerun on NanoFetch |

After the fixes, broken-repo, clean-repo and judge-fresh each pass once.

**Not covered:** projects that didn't win, so nothing here says the skills can tell winners from losers. The story, plan, sponsor and
judge-path skills, which need to write in a project. Running anyone's app.

**Cost for one project:** presubmit 0.66 to 1.16 USD at list price and up to 73 turns, the judge 0.20 to 0.48 USD.

## Round 2: the whole chain on two finished projects of our own
Run on 23 December 2026 with Sonnet, on copies. Both had won at real hackathons. All seven skills ran in order, one session each, with presubmit
and the judge both before and after the demo and plan steps. The demos it built were then installed and clicked through by hand, and both worked.

| | Project A | Project B |
|---|---|---|
| Must-fixes found first | 9 | 3 |
| Judge, before | 2.2 of 5 | No score: the rules list no criteria |
| Judge, after | 2.6 of 5 | 3 of 5 overall |
| Time and list price | 20 minutes, 5.14 USD | 23 minutes, 5.23 USD |

The score rose where a judge could now run the app. It didn't rise for technical work, because no new measurements were made.

| What went wrong | Fix |
|---|---|
| The rules page needed JavaScript, so the rules skill gave up | It opens the page once in Chrome or Edge |
| The sample demo left a made-up "1204 ms" in a timeline. presubmit caught it | Sample mode must show no measurements anywhere |
| The judge took a demo GIF for the live link | Pictures and videos are skipped |
| With no criteria in the rules, the score table didn't pass its own check | One "Overall" score |
| "tell" inside "intelligent" looked like a rule about AI use | Whole words only |

Still weak: without permission to install packages, four steps could only read the code and say so.
