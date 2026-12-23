'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const SCRIPTS_DIR = path.resolve(__dirname, '../../../skills/check/scripts');
const SCANNER = path.join(SCRIPTS_DIR, 'scan-secrets.js');
const { rules } = JSON.parse(
  fs.readFileSync(path.join(SCRIPTS_DIR, 'secret-patterns.json'), 'utf8')
);

const ALLOWED = 0;
const BLOCKED = 2;

function scan(toolInput) {
  return spawnSync(process.execPath, [SCANNER], {
    input: JSON.stringify({ tool_input: toolInput }),
    encoding: 'utf8',
  });
}

test('every pattern compiles in the runtime that runs the hook', () => {
  const broken = rules.filter((rule) => {
    try {
      new RegExp(rule.regex, 'gi');
      return false;
    } catch {
      return true;
    }
  });

  assert.deepEqual(broken.map((rule) => rule.id), []);
});

test('blocks a write that contains a secret, without echoing the secret', () => {
  const secret = `ghp_${'a'.repeat(36)}`;

  const result = scan({ file_path: '/app/.vibe-check/report.md', content: `token: ${secret}` });

  assert.equal(result.status, BLOCKED);
  assert.match(result.stderr, /GitHub Personal Access Token/);
  assert.ok(!result.stderr.includes(secret));
});

test('blocks an edit that introduces a secret', () => {
  const result = scan({
    file_path: '/app/.vibe-check/report.md',
    new_string: `Authorization: Bearer ${'a1'.repeat(16)}`,
  });

  assert.equal(result.status, BLOCKED);
  assert.match(result.stderr, /Bearer Token/);
});

test('allows clean assessment text', () => {
  const result = scan({
    file_path: '/app/.vibe-check/report.md',
    content: 'OpenAI API key found in config.js:15. Basic auth is enabled on /admin.',
  });

  assert.equal(result.status, ALLOWED);
});

test('ignores writes outside .vibe-check', () => {
  const result = scan({ file_path: '/app/src/index.js', content: `ghp_${'a'.repeat(36)}` });

  assert.equal(result.status, ALLOWED);
});
