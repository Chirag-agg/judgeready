// Draws the README pictures. Needs Node 22 or newer, Edge or Chrome, ffmpeg and internet for the fonts.
// Set GIFSICLE to the path of gifsicle to make the GIFs about a third smaller, as in the repo.
// Usage: node assets/src/render.mjs            makes ../demo.gif, ../header.png and ../icon.png
//        node assets/src/render.mjs demo|steps|stills   makes only those
//        node assets/src/render.mjs look '?t=5.8' out.png   draws one moment, to look at
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const exe = [process.env.CHROME_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((f) => f && fs.existsSync(f));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'judgeready-art-'));
const browser = spawn(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${path.join(tmp, 'profile')}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const address = await new Promise((ok) => { let s = ''; browser.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); });
const port = new URL(address).port;
const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((ok) => { ws.onopen = ok; });
let id = 0;
const waiting = new Map();
ws.onmessage = ({ data }) => { const m = JSON.parse(data); waiting.get(m.id)?.(m.result); waiting.delete(m.id); };
const send = (method, params = {}) => new Promise((ok) => { waiting.set(++id, ok); ws.send(JSON.stringify({ id, method, params })); });
const run = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value;
async function open(file, query, width, height, scale) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await send('Page.navigate', { url: `${pathToFileURL(path.join(here, file)).href}${query}` });
  for (let i = 0; i < 200 && !(await run('window.READY === true')); i++) await new Promise((r) => setTimeout(r, 100));
}
const shot = async (out) => fs.writeFileSync(out, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

async function film(query, width, height, out, colours, wide) {
  await open('demo.html', query, width, height, 1);
  const name = path.basename(out, '.gif'), fps = 20, length = await run('DURATION'), first = (await run('window.FIRST')) || 0, frames = Math.round(length * fps);
  for (let i = 0; i < frames; i++) { await run(`draw(${(first + i / fps) % length})`); await shot(path.join(tmp, `${name}-${String(i).padStart(4, '0')}.png`)); }
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(tmp, `${name}-%04d.png`), '-vf', `scale=${wide}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=${colours}:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`, out], { stdio: 'inherit' });
  if (process.env.GIFSICLE) spawnSync(process.env.GIFSICLE, ['-O3', '--lossy=60', '-b', out], { stdio: 'inherit' });
}
const [what = 'all', query, out] = process.argv.slice(2), assets = path.join(here, '..'), want = (x) => what === 'all' || what === x;
if (what === 'look') { const step = query.includes('step'); await open('demo.html', query, step ? 800 : 1280, step ? 600 : 640, 1); await shot(out); }
if (want('stills')) {
  await open('icon.html', '', 1024, 1024, 1); await shot(path.join(assets, 'icon.png'));
  await open('demo.html', '?still', 1280, 640, 2); await shot(path.join(assets, 'header.png'));
}
if (want('demo')) await film('', 1280, 640, path.join(assets, 'demo.gif'), 48, 1040);
if (want('steps')) for (let i = 0; i < 7; i++) await film(`?step=${i}`, 800, 600, path.join(assets, `step-${i + 1}.gif`), 32, 640);
ws.close();
browser.kill();
