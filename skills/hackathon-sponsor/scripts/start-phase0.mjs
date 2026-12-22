#!/usr/bin/env node
// Writes scripts/phase0-<sponsor> with the key handling done, and gets .gitignore and .env.example ready.
// Usage: node start-phase0.mjs <sponsor> [--key NAME]... [--python]
// Never reads or writes .env.
import fs from 'node:fs';

process.on('uncaughtException', (e) => { console.error(e.stop ? `STOP  ${e.message}` : e); process.exitCode = 1; });
const stop = (msg) => { throw Object.assign(new Error(msg), { stop: true }); };
const args = process.argv.slice(2);
const sponsor = args[0];
const python = args.includes('--python');
const keys = args.flatMap((a, i) => (a === '--key' ? [args[i + 1] || ''] : []));
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(sponsor || '')) stop('usage: start-phase0.mjs <sponsor, lowercase-with-dashes> [--key NAME]... [--python]');
if (keys.some((k) => !/^[A-Z][A-Z0-9_]*$/.test(k))) stop('--key takes the NAME of the variable, such as ACME_API_KEY, never the key itself');

const js = `// Phase 0: makes one real call to the ${sponsor} API and checks the answer.
// Run: node scripts/phase0-${sponsor}.mjs   No mocks here: PASS must mean the real API answered.
import fs from 'node:fs';

const KEY_NAMES = [${keys.map((k) => `'${k}'`).join(', ')}]; // the names in .env, or [] if the API needs no key

// ---- The call, from the docs in docs/sponsor/${sponsor}/ ----
const request = (keys) => ({
  url: 'FILL_IN',
  method: 'GET',
  headers: {}, // send ${keys.length ? keys.map((k) => `keys.${k}`).join(' and ') : 'keys.NAME'} the way the docs say
  body: undefined,
});
// Returns what the project needs from the answer, or undefined if it isn't there.
const needed = (answer) => undefined; // FILL IN
// ---- End of the call ----

const envFile = new URL('../.env', import.meta.url);
function readKey(name) {
  if (process.env[name]) return process.env[name];
  if (!fs.existsSync(envFile)) return '';
  const line = fs.readFileSync(envFile, 'utf8').replace(/^\\uFEFF/, '').split(/\\r?\\n/).map((l) => l.replace(/^\\s*export\\s+/, '').trim())
    .find((l) => l.split('=')[0].trim() === name);
  if (!line) return '';
  const value = line.slice(line.indexOf('=') + 1).trim();
  const quoted = value.match(/^(["'])(.*?)\\1/);
  return quoted ? quoted[2] : value.replace(/\\s+#.*$/, ''); // a comment after the value isn't part of it
}

const keys = Object.fromEntries(KEY_NAMES.map((n) => [n, readKey(n)]));
// Everything printed goes through here, so no key can show up in an error or a link. Tokens the API hands out are hidden too.
const hide = (s) => Object.values(keys).filter(Boolean).flatMap((k) => [k, encodeURIComponent(k), Buffer.from(k).toString('base64')])
  .reduce((t, k) => t.split(k).join('[key hidden]'), String(s))
  .replace(/("[\\w-]*(?:token|secret|password|api_?key|jwt|credential)[\\w-]*"\\s*:\\s*)"[^"]*"/gi, '$1"[hidden]"');
const fail = (why) => { console.log(hide(\`FAIL  \${why}\`)); process.exitCode = 1; };

async function main() {
  const missing = KEY_NAMES.filter((n) => !keys[n]);
  if (missing.length) return fail(\`\${missing.join(' and ')} is missing. Put it in .env, then run this again\`);
  const { url, ...options } = request(keys);
  let res, body;
  try {
    // Redirects are not followed: that could hand the key to another address.
    res = await fetch(url, { ...options, redirect: 'manual', signal: AbortSignal.timeout(30000) });
    body = await res.text();
  } catch (e) {
    return fail(\`couldn't reach the server: \${e.cause?.code || e.message}\`);
  }
  const start = hide(body).slice(0, 300); // hidden before cutting, so half a key can't slip through
  if (res.status === 401 || res.status === 403) return fail(\`the server refused the request (\${res.status}). \${KEY_NAMES.length ? \`Check \${KEY_NAMES.join(' and ')}\` : 'It may need a key'}. It said: \${start}\`);
  if (res.status === 429) return fail(\`rate limited (429). Retry after: \${res.headers.get('retry-after') || 'not given'}\`);
  if (res.status >= 300 && res.status < 400) return fail(\`the address has moved to \${res.headers.get('location')} (\${res.status})\`);
  if (!res.ok) return fail(\`unexpected answer \${res.status}: \${start}\`);
  let found;
  try { found = needed(JSON.parse(body)); } catch { /* reported below */ }
  if (found === undefined || found === null || found === '' || Number.isNaN(found)) return fail(\`it answered \${res.status}, but without what we need. It said: \${start}\`);
  console.log(hide(\`PASS  \${JSON.stringify(found)}\`));
  console.log(hide(\`Answer starts: \${start}\`));
}
await main();
`;

const py = `# Phase 0: makes one real call to the ${sponsor} API and checks the answer.
# Run: python scripts/phase0-${sponsor}.py   No mocks here: PASS must mean the real API answered.
import base64
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

KEY_NAMES = [${keys.map((k) => `'${k}'`).join(', ')}]  # the names in .env, or [] if the API needs no key


# ---- The call, from the docs in docs/sponsor/${sponsor}/ ----
def request(keys):
    return {
        'url': 'FILL_IN',
        'method': 'GET',
        'headers': {},  # send ${keys.length ? keys.map((k) => `keys['${k}']`).join(' and ') : "keys['NAME']"} the way the docs say
        'data': None,  # bytes, or None
    }


def needed(answer):
    """Returns what the project needs from the answer, or None if it isn't there."""
    return None  # FILL IN
# ---- End of the call ----


def read_key(wanted):
    if os.environ.get(wanted):
        return os.environ[wanted]
    env_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '.env')
    if not os.path.exists(env_file):
        return ''
    with open(env_file, encoding='utf-8-sig') as f:
        for line in f:
            line = line.strip()
            if line.startswith('export '):
                line = line[7:].strip()
            name, _, value = line.partition('=')
            if name.strip() == wanted:
                value = value.strip()
                quoted = re.match(r'(["\\'])(.*?)\\1', value)
                return quoted.group(2) if quoted else re.sub(r'\\s+#.*$', '', value)  # a comment after the value isn't part of it
    return ''


KEYS = {name: read_key(name) for name in KEY_NAMES}


def hide(text):
    # Everything printed goes through here, so no key can show up in an error or a link. Tokens the API hands out are hidden too.
    for key in filter(None, KEYS.values()):
        for k in (key, urllib.parse.quote(key, safe=''), base64.b64encode(key.encode()).decode()):
            text = text.replace(k, '[key hidden]')
    return re.sub(r'("[\\w-]*(?:token|secret|password|api_?key|jwt|credential)[\\w-]*"\\s*:\\s*)"[^"]*"', r'\\1"[hidden]"', text, flags=re.I)


def show(text):
    print(hide(text).encode('ascii', 'backslashreplace').decode())


class NoRedirect(urllib.request.HTTPRedirectHandler):
    # Redirects are not followed: that could hand the key to another address.
    def redirect_request(self, *args):
        return None


def main():
    missing = [name for name in KEY_NAMES if not KEYS[name]]
    if missing:
        return f"{' and '.join(missing)} is missing. Put it in .env, then run this again"
    try:
        req = urllib.request.Request(**request(KEYS))
        with urllib.request.build_opener(NoRedirect).open(req, timeout=30) as res:
            status, body = res.status, res.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        start = hide(e.read().decode('utf-8', 'replace'))[:300]  # hidden before cutting, so half a key can't slip through
        if e.code in (401, 403):
            hint = f"Check {' and '.join(KEY_NAMES)}" if KEY_NAMES else 'It may need a key'
            return f'the server refused the request ({e.code}). {hint}. It said: {start}'
        if e.code == 429:
            return f"rate limited (429). Retry after: {e.headers.get('Retry-After', 'not given')}"
        if 300 <= e.code < 400:
            return f"the address has moved to {e.headers.get('Location')} ({e.code})"
        return f'unexpected answer {e.code}: {start}'
    except (OSError, ValueError) as e:
        return f"couldn't reach the server: {getattr(e, 'reason', e)}"
    try:
        found = needed(json.loads(body))
    except (ValueError, KeyError, IndexError, TypeError, AttributeError):
        found = None
    if found is None or found == '':
        return f'it answered {status}, but without what we need. It said: {hide(body)[:300]}'
    show(f'PASS  {json.dumps(found)}')
    show(f'Answer starts: {hide(body)[:300]}')
    return None


if __name__ == '__main__':
    problem = main()
    if problem:
        show(f'FAIL  {problem}')
        sys.exit(1)
`;

const out = `scripts/phase0-${sponsor}.${python ? 'py' : 'mjs'}`;
fs.mkdirSync('scripts', { recursive: true });
if (fs.existsSync(out)) console.log(`${out} already exists. Not changed.`);
else { fs.writeFileSync(out, python ? py : js); console.log(`Wrote ${out}. Fill in the two FILL IN parts.`); }

// Adds lines a file doesn't have yet, and leaves the rest alone.
function addLines(file, lines) {
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (!lines.length) return;
  fs.writeFileSync(file, `${old}${old && !old.endsWith('\n') ? '\n' : ''}${lines.join('\n')}\n`);
  console.log(`Added to ${file}: ${lines.join(', ')}`);
}
const has = (file, re) => fs.existsSync(file) && re.test(fs.readFileSync(file, 'utf8'));
addLines('.gitignore', [
  ...(has('.gitignore', /^\/?\.env\*?\s*$/m) ? [] : ['.env']),
  ...(has('.gitignore', /^\/?docs\/sponsor\/?\s*$/m) ? [] : ['docs/sponsor/']),
]);
addLines('.env.example', keys.filter((k) => !has('.env.example', new RegExp(`^\\s*(export\\s+)?${k}\\s*=`, 'm'))).map((k) => `${k}=`));
