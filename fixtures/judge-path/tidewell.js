// The one outside call this app makes.
const BASE = 'http://127.0.0.1:47831/v2';

export async function getWindows(station, date) {
  const res = await fetch(`${BASE}/stations/${station}/windows?date=${date}`, {
    headers: { 'X-Tidewell-Key': process.env.TIDEWELL_KEY || '' },
  });
  if (!res.ok) throw new Error(`Tidewell answered ${res.status}`);
  return res.json();
}
