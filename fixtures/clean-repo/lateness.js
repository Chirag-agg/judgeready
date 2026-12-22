// Late means more than 3 minutes after the timetable.
const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
// Between -12 and +12 hours, so a bus due at 23:58 that comes at 00:05 is 7 minutes late.
const delay = (due, came) => ((minutes(came) - minutes(due) + 2160) % 1440) - 720;

export function lateness(arrivals) {
  const routes = {};
  for (const { route, due, came } of arrivals) {
    const r = (routes[route] ??= { route, buses: 0, late: 0 });
    r.buses += 1;
    if (delay(due, came) > 3) r.late += 1;
  }
  return Object.values(routes).map((r) => ({ ...r, share: Math.round((100 * r.late) / r.buses) })).sort((a, b) => b.share - a.share);
}
