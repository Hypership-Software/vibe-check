'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { afterEach, beforeEach, test } = require('node:test');

const CLI = path.resolve(__dirname, '../bin/install.js');

let projectDir;
let claudeDir;

function run(...args) {
  return spawnSync(process.execPath, [CLI, ...args], {
    cwd: projectDir,
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_CONFIG_DIR: path.join(projectDir, 'global') },
  });
}

function write(relativePath, content = '') {
  const filePath = path.join(claudeDir, relativePath);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
}

function readSettings() {
  return JSON.parse(fs.readFileSync(path.join(claudeDir, 'settings.json'), 'utf8'));
}

const scannerHook = {
  matcher: 'Write',
  hooks: [{ type: 'command', command: 'node ~/.claude/vibe-check/scripts/scan-secrets.js' }],
};
const otherHook = { matcher: 'Bash', hooks: [{ type: 'command', command: 'echo hi' }] };

beforeEach(() => {
  projectDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-check-cli-'));
  claudeDir = path.join(projectDir, '.claude');
});

afterEach(() => {
  fs.rmSync(projectDir, { recursive: true, force: true });
});

test('uninstall removes v1 files and leaves everything else alone', () => {
  write('commands/vibe-check/check.md');
  write('commands/mine.md');
  write('vibe-check/scripts/scan-secrets.js');
  write('agents/vibe-mapper.md');
  write('agents/mine.md');

  const result = run('--local', '--uninstall');

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Old Vibe Check v1 files removed/);
  assert.deepEqual(fs.readdirSync(claudeDir).sort(), ['agents', 'commands']);
  assert.deepEqual(fs.readdirSync(path.join(claudeDir, 'commands')), ['mine.md']);
  assert.deepEqual(fs.readdirSync(path.join(claudeDir, 'agents')), ['mine.md']);
});

test('uninstall removes only the secret scanner hook from settings', () => {
  write(
    'settings.json',
    JSON.stringify({ model: 'opus', hooks: { PreToolUse: [scannerHook, otherHook] } })
  );

  run('--local', '--uninstall');

  assert.deepEqual(readSettings(), { model: 'opus', hooks: { PreToolUse: [otherHook] } });
});

test('uninstall drops the hooks key once it is empty', () => {
  write('settings.json', JSON.stringify({ model: 'opus', hooks: { PreToolUse: [scannerHook] } }));

  run('--local', '--uninstall');

  assert.deepEqual(readSettings(), { model: 'opus' });
});

test('uninstall leaves unreadable settings untouched and warns', () => {
  write('settings.json', '{ not json');

  const result = run('--local', '--uninstall');

  assert.equal(result.status, 0);
  assert.match(result.stderr, /could not update/);
  assert.equal(fs.readFileSync(path.join(claudeDir, 'settings.json'), 'utf8'), '{ not json');
});

test('global cleanup uses CLAUDE_CONFIG_DIR', () => {
  claudeDir = path.join(projectDir, 'global');
  write('vibe-check/VERSION');

  run('--global', '--uninstall');

  assert.deepEqual(fs.readdirSync(claudeDir), []);
});

test('reports when there is nothing to remove', () => {
  fs.mkdirSync(claudeDir);

  assert.match(run('--local', '--uninstall').stdout, /No Vibe Check v1 files found/);
});

test('rejects --uninstall without a location, and both locations at once', () => {
  assert.equal(run('--uninstall').status, 1);
  assert.equal(run('--global', '--local').status, 1);
});

test('without a terminal, prints migration guidance and exits cleanly', () => {
  const result = run();

  assert.equal(result.status, 0);
  assert.match(result.stdout, /npx skills add Hypership-Software\/vibe-check/);
});
