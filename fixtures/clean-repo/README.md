# Bus Late

See which bus routes run late most often, from a file of arrivals.

## Setup

Needs [Node](https://nodejs.org/) 20 or newer.

```
npm install
npm start
```

You should see the share of late buses for each route. The data that comes with it is a made-up sample, and the output says so.
To use your own arrivals: `node cli.js my-arrivals.json`, in the same shape as `data/sample-arrivals.json`.

## How it works

- `lateness.js` counts a bus as late when it comes more than 3 minutes after the timetable.
- It goes through 100,000 arrivals in under 100 ms on our laptop. See [the measurements](bench/results.md).
- Tests: `npm test`.

## Use of AI

We used Claude Code to write the tests and to review the code. The idea, the 3-minute rule and the sample data are ours.

## Next

- Real arrivals from the city's transit API.
- Text alerts when your route gets worse.

Built for [Campus Hacks](https://devpost.com/).
