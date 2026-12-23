# Plan: README, icon, GIF, install tests and v0.1.0 (Session 8)

Status: approved 23 Dec 2026, with all four recommendations.

## Goal
Someone finds the repo, understands it in 30 seconds, installs it and gets a useful result. Nothing in the README is untrue.
Done when all three install routes work in a clean folder, the GIF is under 5 MB, and v0.1.0 is tagged locally. Nothing is pushed or published.

## 1. Make the repo safe to show (first, because it changes history)
Nothing has been pushed yet, so this is the one easy moment. A backup bundle of the repo is made first.

| Problem | Plan |
|---|---|
| Three saved rules pages are other people's full text (about 8,700 words) | Replace each with a page I write, with the same shape and traps, and links to the real ones. Remove the originals from the history. They stay on this computer, outside the repo, for testing |
| All commits carry a personal email address | Rewrite them to the GitHub no-reply address |
| Skills and research name winners next to their mistakes, in 9 or so places | Keep the lesson and drop the name: "[seen: a winner]". Praise keeps its names |
| docs/progress.md and docs/plans/ are work notes | Keep them: they show how the pack was tested. Read them once more for anything private |

After this, all tests that used the old pages run again on the new ones.

## 2. README.md
Under about 150 lines, in this order:
1. One line: what it is. Then the GIF.
2. Install: three routes, one command each.
3. The seven skills in a table: what you say, what you get, when in the hackathon to use it.
4. A short example: real lines from a real run on our own test project, not on someone else's.
5. What it won't do: submit, push, invent numbers, open `.env`, promise a win.
6. How it was built and tested: the research (3,205 winning repos, winners only, so habits and not causes), what the tests cover,
   and what they don't.
7. Needs: Node 20 or newer. Chrome or Edge if you want the judge to see the page. Usage: a full check of a real repo is a long run.
8. Limits: tested with Sonnet on Windows. Codex is supported in design but untested, unless that changes before launch.
9. Next, contributing, licence.

No badges for things that don't exist, and no "trusted by". Each number links to where it comes from.

## 3. Icon and manifest
- `assets/icon.png`, 1024 by 1024: a plain mark that still reads at small size. Drawn as SVG and exported.
- `plugin.json` gets homepage, repository and version 0.1.0. The directory check (`--profile directory`) must pass.

## 4. The GIF
Story, about 25 seconds: ask for a check, presubmit finds two problems, they're fixed, it passes.
- Made on a small project of our own with two planted problems.
- The words come from one real run, saved and then replayed at a readable speed. A line on screen says "Replay of a real run, sped up".
  That's the same rule the pack gives its users.
- Recorded with VHS in Docker, since VHS isn't installed here. The tape file is kept, so anyone can remake it.
- Checked frame by frame for names, paths and account details.

**Changed on 23 December:** the user rejected the first look (a navy icon and a terminal recording). After studying ten well-designed sites, the
pictures became one scene: a README printed on a cutting mat, marked with a judge's red pen. It uses the words of the real run. Source and
renderer are in assets/src/, so VHS and Docker aren't needed.

## 5. Install tests, each in a clean folder
| Route | How it's proved |
|---|---|
| `npx skills add <owner>/judgeready` | From a local copy, since there's no public repo yet. All seven arrive with their scripts, and one prompt fires the right skill. A first check today already lists all seven |
| `/plugin marketplace add <owner>/judgeready`, then install | From a local copy, with a throwaway Claude settings folder, so your own setup isn't touched. The judge agent must load too |
| Copy `skills/` to `.agents/skills` | Files and links are complete and every script runs from there |

The judge agent only comes with the plugin route. With the other two, the skill uses its fallback, and the README says so.
The real GitHub addresses can only be tested after you push. That's a short list for launch day.

## 6. Finish
Full tests once more, a fresh session reads the README as a stranger and tries it, then tag v0.1.0. I'll give you the exact commands
to publish, and stop there.

## Decisions for you
1. **Rules pages:** replace them with pages I write, and take the originals out of the history? Recommended: yes. They're not ours to publish.
2. **Winners' mistakes:** drop the names? Recommended: yes. The lesson works without them, and those teams may read this.
3. **Email in the commits:** use the GitHub no-reply address? Recommended: yes. It can't be taken back after a push.
4. **Repo address:** your signed-in GitHub account and the name `judgeready`? Recommended: yes. I found no repo or npm package with that name.

## Doubts
- **Codex isn't installed here,** so that route is checked by files only. If you can install it, I'll test it properly.
- Four skills (plan, sponsor, judge-path, story) have only run on my test projects. A run on your Quorum repo before launch would be the best
  extra proof. The launch is planned for 31 December, so there's time.
- Pages I write are easier than real ones. The originals stay as a local extra test.
- Docker has to be running for the GIF. If VHS doesn't work there, I'll use another recorder and tell you.
