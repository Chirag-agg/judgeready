# Trigger evals

Each prompt should fire the skill beside it, or `none` of ours.
Rows for a skill that isn't built yet are skipped. Each session adds its own prompts
(4 that should fire the skill, 2 near misses) before writing the skill.
Don't use a `|` inside a prompt.

| Prompt | Skill |
| --- | --- |
| read the rules of this hackathon and tell me what we need to submit | hackathon-rules |
| https://lantern-hacks.example/rules is the hackathon we're entering, what are we judged on? | hackathon-rules |
| when is this hackathon due in my time zone? | hackathon-rules |
| what's the submission cutoff for https://lantern-hacks.example/rules, and is a video needed? | hackathon-rules |
| we just joined this hackathon, start with the rules page: https://lantern-hacks.example/rules | hackathon-rules |
| plan the build for our hackathon project | hackathon-plan |
| set up CLAUDE.md for this hackathon project | hackathon-plan |
| we have one day left in this hackathon and we're over scope, what do we cut? | hackathon-plan |
| split the hackathon work between the two of us | hackathon-plan |
| set up the sponsor API for our hackathon project | hackathon-sponsor |
| add a demo mode so judges can try our hackathon project | hackathon-judge-path |
| check my hackathon project before I submit | hackathon-presubmit |
| write the video script for our hackathon submission | hackathon-story |
| write a python function that reverses a string | none |
| what are the rules of chess? | none |
| what is a hackathon? | none |
| add a lint rule that bans console.log | none |
| set up CLAUDE.md for this repo | none |
| plan a birthday party for 20 people | none |
