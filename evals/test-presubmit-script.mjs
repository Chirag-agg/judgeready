// Quick test of presubmit.mjs on things real winning repos had in them. No model, no internet needed.
// Usage: node evals/test-presubmit-script.mjs
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { ROOT, removeTemp, tempDir } from './lib.mjs';

const hex = (n) => 'a1b2c3d4e5f60718'.repeat(8).slice(0, n);
const key = 'zq81mfke73nxp05tw9ab'; // made up
const files = {
  // None of these is a key.
  'web/config.js': `export const token = "0x${hex(40)}";\nexport const tokenHash = "${hex(64)}";\nexport const t = process.env.API_TOKEN;\n`,
  '.github/workflows/ci.yml': 'env:\n  DATABASE_URL: postgres://app:app_test1@localhost:5432/app\n',
  'tests/vectors.json': `{ "hmac_key": "${hex(64)}", "api_key": "${key}" }\n`,
  '.env.example': 'API_TOKEN=your-key-here-1234567890\n',
  'LICENSE-APACHE': 'Apache License\n',
  '.gitignore': '.env\n',
  // These are.
  'src/a.js': `const apiKey = "${key}";\n`,
  'src/b.js': `const MONGO = "mongodb+srv://admin:${key}@cluster0.example.net";\n`,
  'deploy.sh': `export PRIVATE_KEY=0x${hex(64)}\n`,
};
const dir = tempDir();
// A site that answers 404 to every page but the first, and one that is really missing a page.
const server = http.createServer((q, r) => {
  const app = '<script src="/app.js"></script>';
  r.writeHead(q.url === '/' ? 200 : 404, { 'content-type': 'text/html' });
  r.end(q.url.startsWith('/gone') ? '<h1>Not found</h1>' : app);
});
await new Promise((ok) => server.listen(0, '0.0.0.0', ok));
const site = `http://lvh.me:${server.address().port}`;
files['README.md'] = `# x\n\n## Develop\n\n[app](${site}/topic/1) [gone](${site}/gone)\n`;
for (const [f, t] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); }
const git = (...a) => spawnSync('git', ['-c', 'user.name=eval', '-c', 'user.email=eval@example.com', ...a], { cwd: dir });
git('init', '-q'); git('add', '-f', '.'); git('commit', '-qm', 'one');

const out = await new Promise((resolve) => {
  let s = '';
  const c = spawn(process.execPath, [path.join(ROOT, 'skills/hackathon-presubmit/scripts/presubmit.mjs')], { cwd: dir });
  c.stdout.on('data', (d) => { s += d; }); c.stderr.on('data', (d) => { s += d; }); c.on('close', () => resolve(s));
});
server.closeAllConnections(); server.close(); removeTemp(dir);

const online = !/lvh\.me.*(could not be checked|no such site)/.test(out); // lvh.me points to this computer, but needs DNS
const checks = [
  ['finds a plain key', /^FOUND .*src\/a\.js:1/m.test(out)],
  ['finds a password in a link', /^FOUND .*src\/b\.js:1/m.test(out)],
  ['finds a private key in a shell file', /^FOUND .*deploy\.sh:1/m.test(out)],
  ['no alarm for addresses, hashes or variables', !/config\.js/.test(out)],
  ['no alarm for a database on this computer', !/ci\.yml/.test(out)],
  ['no alarm for a placeholder', !/\.env\.example/.test(out)],
  ['test files are for a person to check', /^LOOK .*tests\/vectors\.json/m.test(out)],
  ['knows LICENSE-APACHE', /^OK .*LICENSE-APACHE/m.test(out)],
  ['knows a "Develop" section is setup', /^OK .*setup steps/m.test(out)],
  ['never prints a key', !out.includes(key) && !out.includes(hex(64))],
  ...(online ? [['a page drawn by JavaScript is not dead', /^LOOK .*lvh\.me.*JavaScript/m.test(out)], ['a missing page is dead', /^FOUND .*\/gone/m.test(out)]] : []),
];
for (const [name, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
if (!online) console.log('SKIP  link checks: no internet');
if (checks.some(([, ok]) => !ok)) { console.log(out); process.exitCode = 1; }
