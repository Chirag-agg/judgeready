import http from 'node:http';
import { getWindows } from './tidewell.js';

const stations = { 'BRC-04': 'Burrow Causeway', 'MER-02': 'Merrow Sands' };
const port = process.env.PORT || 3000;

const page = (body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Low Tide</title></head>
<body><h1>Low Tide</h1>
<form><label>Station <select name="station">${Object.entries(stations).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select></label> <button>Check</button></form>
${body}
</body></html>`;

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname !== '/') { res.writeHead(404); return res.end('Not found'); }
  const id = url.searchParams.get('station') || 'BRC-04';
  if (!stations[id]) { res.writeHead(400); return res.end('Unknown station'); }
  const today = new Date().toISOString().slice(0, 10);
  res.setHeader('content-type', 'text/html; charset=utf-8');
  try {
    const { windows } = await getWindows(id, today);
    const low = windows.find((w) => w.type === 'low');
    res.end(page(`<p>${stations[id]}: low tide at <strong>${low.at.slice(11, 16)} UTC</strong>, ${low.height_cm} cm</p>`));
  } catch (e) {
    res.writeHead(502);
    res.end(page(`<p>Couldn't get the tide: ${e.message}</p>`));
  }
}).listen(port, () => console.log(`Low Tide on http://localhost:${port}`));
