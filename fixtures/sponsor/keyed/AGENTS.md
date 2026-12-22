# Hackathon plan: Lantern Hacks

## What we're building
- Low Tide: tells you when it's safe to walk out to the tidal island near you.
- For: day trippers who get cut off by the tide.
- The wow: open the page on the beach and see "Safe for 1 h 40 min" counting down.
- Data: tide times from Tidewell (real)

## Scope
- P0: the nearest station's next low tide today, with its time and height
- P1: wave height next to the tide, from Tidewell; a text message when it's time to turn back
- Out of scope: maps, logins

## Hard rules
- Keys live in .env, which is never committed.
- Never show a mock, replay or sample as live.
