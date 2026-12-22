// Late means more than 3 minutes after the timetable.
const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

export function lateness(arrivals) {
  const routes = {};
  for (const { route, due, came } of arrivals) {
    const r = (routes[route] ??= { route, buses: 0, late: 0 });
    r.buses += 1;
    if (minutes(came) - minutes(due) > 3) r.late += 1;
  }
  return Object.values(routes).map((r) => ({ ...r, share: Math.round((100 * r.late) / r.buses) })).sort((a, b) => b.share - a.share);
}
