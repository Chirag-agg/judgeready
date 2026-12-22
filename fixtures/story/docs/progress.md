# Progress

## Done
- Counts late buses for each route. Tests pass.
- Measured on our laptop: 100,000 arrivals took 71, 74 and 70 ms. See bench/results.md.
- Claude Code wrote the tests and reviewed the code. We wrote the counting rule ourselves.

## Next
- Real arrivals from the city.

## Doubts
- A bus due at 23:58 that comes at 00:05 counts as early, not late. We found this on the last day and haven't fixed it.
