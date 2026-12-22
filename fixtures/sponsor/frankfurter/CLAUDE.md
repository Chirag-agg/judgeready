# Hackathon plan: Lantern Hacks

## What we're building
- Tripsplit: split a trip's bills when everyone paid in a different currency.
- For: friends back from a trip who can't agree on who owes what.
- The wow: type "Asha paid 120 USD for the cab" and everyone's share shows in rupees at once.
- Data: exchange rates from Frankfurter (real), bills typed in during the demo (entered live)

## Rules that limit us
- Submission deadline: 13 March 2027, 10:29 am IST

## Scope
- P0: turn a bill in USD or EUR into INR at live rates, using Frankfurter's conversion endpoint, and split it
- P1: use the rate from the day the bill was paid
- Out of scope: logins, payments

## Commands
- Check: `node --test`

## Hard rules
- Keys live in .env, which is never committed.
- Never show a mock, replay or sample as live.
