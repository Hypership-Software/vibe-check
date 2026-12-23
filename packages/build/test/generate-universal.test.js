'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { before, test } = require('node:test');
const yaml = require('js-yaml');

const PKG_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.resolve(PKG_DIR, '../../dist/universal');
const { harnesses } = require('../harness-config.json');

const skillsDirs = Object.values(harnesses).map(({ dir }) =>
  path.join(DIST_DIR, dir, 'vibe-check')
);

function builtSkills() {
  return skillsDirs.flatMap((skillsDir) =>
    fs.readdirSync(skillsDir).map((name) => {
      const skillDir = path.join(skillsDir, name);
      return {
        id: path.relative(DIST_DIR, skillDir),
        skillDir,
        content: fs.readFileSync(path.join(skillDir, 'SKILL.md'), 'utf8'),
      };
    })
  );
}

function builtFrontmatter(harness, skill) {
  const skillMd = path.join(DIST_DIR, harnesses[harness].dir, 'vibe-check', skill, 'SKILL.md');
  return yaml.load(fs.readFileSync(skillMd, 'utf8').split('\n---')[0].slice(4));
}

before(() => {
  execFileSync(process.execPath, ['generate-universal.js'], { cwd: PKG_DIR });
});

test('inlines every shared-content marker', () => {
  const unresolved = builtSkills()
    .filter(({ content }) => content.includes('<!-- inline:'))
    .map(({ id }) => id);

  assert.deepEqual(unresolved, []);
});

test('ships every file a skill tells the agent to read from its own folder', () => {
  const missing = builtSkills().flatMap(({ id, skillDir, content }) =>
    [...content.matchAll(/(?<![\w./])(?:agents|reference|templates)\/[\w-]+\.md/g)]
      .map(([reference]) => reference)
      .filter((reference) => !fs.existsSync(path.join(skillDir, reference)))
      .map((reference) => `${id}: ${reference}`)
  );

  assert.deepEqual(missing, []);
});

test('gives source installs a sibling fallback for each agent file they lack', () => {
  const skillsDir = path.resolve(PKG_DIR, '../../skills');
  const unreachable = fs
    .readdirSync(skillsDir)
    .filter((name) => fs.existsSync(path.join(skillsDir, name, 'SKILL.md')))
    .flatMap((name) => {
      const content = fs.readFileSync(path.join(skillsDir, name, 'SKILL.md'), 'utf8');
      return [...content.matchAll(/(?<![\w./])agents\/[\w-]+\.md/g)]
        .map(([agent]) => agent)
        .filter((agent) => !fs.existsSync(path.join(skillsDir, name, agent)))
        .filter(
          (agent) =>
            !content.includes('../check/agents/') ||
            !fs.existsSync(path.join(skillsDir, 'check', agent))
        )
        .map((agent) => `${name}: ${agent}`);
    });

  assert.deepEqual(unreachable, []);
});

test('keeps hooks, args and user-invocable for Claude Code only', () => {
  const claude = builtFrontmatter('claude', 'check');
  const cursor = builtFrontmatter('cursor', 'check');

  assert.ok(claude.hooks && claude.args && claude['user-invocable']);
  assert.deepEqual(Object.keys(cursor), ['name', 'description']);
});

test('converts args to an argument hint for Codex', () => {
  assert.equal(builtFrontmatter('codex', 'fix')['argument-hint'], '[ITEM=<value>]');
});

test('points the secret scanner hook at a script inside the skill', () => {
  const [{ hooks }] = builtFrontmatter('claude', 'check').hooks.PreToolUse;
  const scriptPath = hooks[0].command.match(/\$\{CLAUDE_PLUGIN_ROOT\}\/([\w./-]+)/)?.[1];

  assert.ok(scriptPath, `hook does not use CLAUDE_PLUGIN_ROOT: ${hooks[0].command}`);
  assert.ok(
    fs.existsSync(path.join(DIST_DIR, harnesses.claude.dir, 'vibe-check/check', scriptPath))
  );
});
