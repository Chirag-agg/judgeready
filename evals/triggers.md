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
| https://frankfurter.dev is our hackathon sponsor's API, get it working in our project | hackathon-sponsor |
| read our hackathon sponsor's docs and write a skill for their API | hackathon-sponsor |
| prove we can make one real call to the sponsor's API before we build our hackathon app | hackathon-sponsor |
| which sponsor prizes should our hackathon project go for? | hackathon-plan |
| add a demo mode so judges can try our hackathon project | hackathon-judge-path |
| the judges won't have an API key, how do they run our hackathon app? | hackathon-judge-path |
| write a judge quick start for our hackathon README | hackathon-judge-path |
| the venue wifi is bad, make our hackathon demo work offline | hackathon-judge-path |
| check my hackathon project before I submit | hackathon-presubmit |
| we submit our hackathon project in two hours, is anything missing? | hackathon-presubmit |
| does our hackathon README claim anything the code doesn't do? | hackathon-presubmit |
| is this repo ready for the hackathon judges to look at? | hackathon-presubmit |
| what do we have to submit for https://lantern-hacks.example/rules? | hackathon-rules |
| write the video script for our hackathon submission | hackathon-story |
| fill in the Devpost write-up for our hackathon project | hackathon-story |
| our hackathon demo video can only be 2 minutes, what do we show and say? | hackathon-story |
| write the hackathon submission text using the judging criteria | hackathon-story |
| score our hackathon project the way a judge would | hackathon-judge |
| pretend you're a hackathon judge who has never seen our project, what do you think? | hackathon-judge |
| how many points would our hackathon README and demo get against the rubric? | hackathon-judge |
| get a fresh, honest opinion on our hackathon entry before the real judges see it | hackathon-judge |
| write a python function that reverses a string | none |
| what are the rules of chess? | none |
| what is a hackathon? | none |
| add a lint rule that bans console.log | none |
| set up CLAUDE.md for this repo | none |
| plan a birthday party for 20 people | none |
| add the Stripe API to my online shop | none |
| how do I find sponsors for a hackathon I'm organising? | none |
| add a dark mode to my web app | none |
| mock the payment API in my unit tests | none |
| proofread my essay before I submit it | none |
| review this pull request | none |
| write a video script about my holiday in Goa | none |
| judge which of these two poems is better | none |
