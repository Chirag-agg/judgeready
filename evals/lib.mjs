// Shared by run-triggers.mjs and run-fixtures.mjs.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(process.env.EVAL_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
export const PLUGIN = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin/plugin.json'), 'utf8')).name;
const MODEL = process.env.EVAL_MODEL || 'sonnet';
const TIMEOUT_MS = Number(process.env.EVAL_TIMEOUT_MS || 600000);

export const isBuilt = (skill) => fs.existsSync(path.join(ROOT, 'skills', skill, 'SKILL.md'));
export const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'judgeready-'));
// Windows can hold a folder for a moment after its process ends. A leftover temp folder must not stop the evals.
export function removeTemp(dir) {
  try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch { /* left for the system to clean */ }
}

// Evals must not depend on one person's settings, so user settings are not loaded and
// endpoint/model overrides are dropped. The CLI then uses its own Claude login.
// Set EVAL_KEEP_ENV=1 to keep the environment (for example in CI with ANTHROPIC_API_KEY).
function cleanEnv() {
  const env = { ...process.env };
  if (process.env.EVAL_KEEP_ENV) return env;
  for (const k of Object.keys(env)) {
    if (/^ANTHROPIC_/.test(k) || k === 'CLAUDE_CODE_SUBAGENT_MODEL') delete env[k];
  }
  return env;
}

// Runs one headless prompt. Resolves { skills, projectSkills, log, error, cost, denied, reply }.
// denied: tool calls the permission mode blocked, which can explain a skipped step. denials: the same, in full.
// skills: this plugin's skills that were called, without the "judgeready:" prefix.
// projectSkills: other skills that were called, such as one our skill wrote in the project.
// log: everything the run printed (messages, commands and their output), to search for leaked keys.
// error: set when the run itself broke. Exit codes are not used: a run that hits --max-turns
// exits 1 even if the skill fired, and an API failure still says subtype "success".
export function runClaude({ prompt, cwd, maxTurns, stopOnSkill = false, args = [] }) {
  return new Promise((resolve) => {
    const cli = ['-p', '--plugin-dir', ROOT, '--setting-sources', 'project', '--strict-mcp-config',
      '--model', MODEL, '--output-format', 'stream-json', '--verbose', '--no-session-persistence',
      '--max-turns', String(maxTurns), ...args];
    // On Windows `claude` is a .cmd shim, which needs a shell. The prompt goes in by stdin,
    // so only our own fixed arguments are ever quoted.
    const win = process.platform === 'win32';
    const child = win
      ? spawn(['claude', ...cli.map((a) => `"${a}"`)].join(' '), { cwd, env: cleanEnv(), shell: true })
      : spawn('claude', cli, { cwd, env: cleanEnv() });
    const skills = [], projectSkills = [];
    let log = '';
    let buf = '', stderr = '', result = null, loaded = false, stopped = false, done = false;

    const kill = () => {
      if (win) spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
      else child.kill();
    };
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      let error = null;
      if (timedOut) error = `timed out after ${TIMEOUT_MS / 1000}s`;
      else if (!stopped && !result) error = `no result line. ${stderr.trim().slice(0, 300)}`;
      else if (result?.is_error && result.subtype !== 'error_max_turns') error = String(result.result || result.subtype).slice(0, 300);
      else if (!loaded) error = `plugin ${PLUGIN} was not loaded`;
      resolve({ skills, projectSkills, log, error, cost: result?.total_cost_usd ?? null, reply: String(result?.result || ''), denials: result?.permission_denials || [],
        denied: (result?.permission_denials || []).map((d) => `${d.tool_name} ${JSON.stringify(d.tool_input).slice(0, 160)}`) });
    };
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; kill(); }, TIMEOUT_MS);

    const onLine = (line) => {
      if (!line.trim() || stopped) return;
      let msg;
      try { msg = JSON.parse(line); } catch { return; }
      if (msg.type === 'system' && msg.subtype === 'init') loaded = (msg.plugins || []).some((p) => p.name === PLUGIN);
      if (msg.type === 'result') result = msg;
      if (msg.type !== 'assistant') return;
      for (const c of msg.message.content) {
        if (c.type !== 'tool_use' || c.name !== 'Skill') continue;
        const name = String(c.input.skill || '');
        if (!name.startsWith(`${PLUGIN}:`)) { projectSkills.push(name); continue; }
        skills.push(name.slice(PLUGIN.length + 1));
        if (stopOnSkill) { stopped = true; kill(); return; }
      }
    };
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (d) => {
      buf += d;
      log += d;
      const lines = buf.split('\n');
      buf = lines.pop();
      lines.forEach(onLine);
    });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', (e) => { stderr += e.message; finish(); });
    child.on('close', () => { onLine(buf); finish(); });
    child.stdin.on('error', () => {});
    child.stdin.end(prompt);
  });
}

export function report(rows) {
  const n = (s) => rows.filter((r) => r === s).length;
  console.log(`\n${n('PASS')} passed, ${n('FAIL')} failed, ${n('ERROR')} errors, ${n('SKIP')} skipped`);
  process.exitCode = n('FAIL') + n('ERROR') ? 1 : 0;
}
