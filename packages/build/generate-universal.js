#!/usr/bin/env node
/**
 * generate-universal.js
 *
 * Reads harness-config.json and generates per-harness skill directories
 * from the canonical skills/ source at repo root into dist/universal/.
 *
 * Usage:
 *   node generate-universal.js          # generate files only
 *   node generate-universal.js --zip    # generate + create zip archive
 */

'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const yaml = require('js-yaml');

const PKG_DIR = __dirname;
const REPO_ROOT = path.resolve(PKG_DIR, '..', '..');
const SKILLS_DIR = path.join(REPO_ROOT, 'skills');
const SHARED_DIR = path.join(SKILLS_DIR, 'shared');
const DIST_DIR = path.join(REPO_ROOT, 'dist', 'universal');
const ZIP_PATH = path.join(REPO_ROOT, 'dist', 'vibe-check-universal.zip');
const CONFIG_PATH = path.join(PKG_DIR, 'harness-config.json');

const ZIP_FLAG = process.argv.includes('--zip');

// Agents are authored once under skills/check/agents/ (the canonical source) and
// copied into the skills that reuse them at build time. This keeps every shipped
// skill self-contained without duplicating agent files in source.
const CANONICAL_AGENTS_SKILL = 'check';
const SHARED_AGENTS = {
  refresh: ['mapper.md', 'assessor.md'],
  'map-codebase': ['mapper.md'],
  fix: ['fixer.md'],
};

/**
 * Split a SKILL.md into its frontmatter mapping and the body after the closing
 * fence. Throws when the frontmatter is missing or malformed, because every
 * harness needs at least a name and description.
 */
function parseFrontmatter(content) {
  // Normalize line endings so CRLF-authored files parse identically.
  const match = content.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---(?=\n|$)([\s\S]*)$/);
  if (!match) throw new Error('SKILL.md has no YAML frontmatter.');

  const [, rawYaml, body] = match;
  const data = yaml.load(rawYaml);
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('SKILL.md frontmatter is not a YAML mapping.');
  }

  return { data, body };
}

/**
 * Serialise a frontmatter data object back to a YAML string. Uses a real YAML
 * emitter so nested structures (object-list `args`, nested `hooks` blocks) round
 * trip faithfully. lineWidth -1 disables line wrapping so long descriptions stay
 * on one line.
 */
function serializeFrontmatter(data) {
  return yaml
    .dump(data, { lineWidth: -1, noRefs: true })
    .replace(/\n$/, '');
}

/**
 * Transform frontmatter data according to harness rules.
 */
function transformFrontmatter(data, harnessConfig) {
  const result = { ...data };
  const fm = harnessConfig.frontmatter || {};

  if (!fm.keepUserInvocable) {
    delete result['user-invocable'];
  }

  if (!fm.keepArgs) {
    if (fm.convertArgsToHint && result.args) {
      // Convert args to an argument-hint string: [NAME=<value>] ...
      // Entries are objects ({ name, description, required }); tolerate bare
      // strings ("name" or "name: description") for forward compatibility.
      const args = Array.isArray(result.args) ? result.args : [result.args];
      const hint = args
        .map((a) => {
          const name =
            a && typeof a === 'object' && a.name
              ? String(a.name)
              : String(a).split(':')[0];
          return `[${name.trim().toUpperCase()}=<value>]`;
        })
        .join(' ');
      result['argument-hint'] = hint;
    }
    delete result.args;
  }

  // Hooks are Claude Code-specific; strip them for harnesses that don't run them.
  if (!fm.keepHooks) {
    delete result.hooks;
  }

  return result;
}

/**
 * Load shared content files into a map keyed by filename (e.g. "persona.md").
 */
function loadSharedContent() {
  return Object.fromEntries(
    fs
      .readdirSync(SHARED_DIR)
      .filter((name) => name.endsWith('.md'))
      .map((name) => [name, fs.readFileSync(path.join(SHARED_DIR, name), 'utf8')])
  );
}

/**
 * Inline <!-- inline:shared/X.md --> markers in content with loaded shared files.
 */
function inlineSharedContent(content, sharedContent) {
  return content.replace(
    /<!-- inline:shared\/([\w.-]+) -->/g,
    (_, filename) => {
      if (sharedContent[filename] === undefined) {
        throw new Error(`Inline marker references missing file: shared/${filename}`);
      }
      return sharedContent[filename];
    }
  );
}

/**
 * Process a single SKILL.md file: transform frontmatter + inline shared content.
 */
function processSkillMd(content, harnessConfig, sharedContent) {
  const { data, body } = parseFrontmatter(content);
  const transformedData = transformFrontmatter(data, harnessConfig);
  const processed = `---\n${serializeFrontmatter(transformedData)}\n---${body}`;

  // Round-trip guard: the regenerated frontmatter must parse back to the same
  // data, so a serialization regression fails the build instead of shipping
  // corrupt frontmatter.
  assert.deepStrictEqual(parseFrontmatter(processed).data, transformedData);

  return inlineSharedContent(processed, sharedContent);
}

/**
 * Copy the shared agents a skill reuses from the canonical source.
 */
function copySharedAgents(skillName, skillDest) {
  const sharedAgents = SHARED_AGENTS[skillName];
  if (!sharedAgents) return;

  const agentsDest = path.join(skillDest, 'agents');
  fs.mkdirSync(agentsDest, { recursive: true });
  for (const agentFile of sharedAgents) {
    fs.copyFileSync(
      path.join(SKILLS_DIR, CANONICAL_AGENTS_SKILL, 'agents', agentFile),
      path.join(agentsDest, agentFile)
    );
  }
  console.log(`  copied shared agents → ${skillName}: ${sharedAgents.join(', ')}`);
}

/**
 * Write dist/universal/README.txt with brief install instructions.
 */
function writeReadme() {
  const content = `Vibe Check — Universal Skill Distribution
==========================================

This archive contains per-harness skill directories.
Copy the appropriate folder to your project root.

Harness directories:
  .claude/skills/   — Claude Code (claude.ai/claude-code)
  .cursor/skills/   — Cursor IDE
  .codex/skills/    — OpenAI Codex CLI
  .gemini/skills/   — Gemini CLI
  .agents/skills/   — VS Code Copilot / Antigravity
  .kiro/skills/     — Kiro
  .opencode/skills/ — OpenCode
  .pi/skills/       — Pi

Installation:
  1. Unzip this archive (if zipped).
  2. Copy the folder matching your AI harness into your project root.
     Example (Claude Code):
       macOS/Linux: cp -r universal/.claude/skills .claude/skills
       Windows:     xcopy /E /I universal\\.claude\\skills .claude\\skills
  3. Follow the harness-specific setup guide at:
       https://vibe-check.cloud/download

Generated: ${new Date().toISOString()}
`;
  fs.writeFileSync(path.join(DIST_DIR, 'README.txt'), content, 'utf8');
}

/**
 * Create vibe-check-universal.zip from dist/universal/. Throws on failure so a
 * release cannot go out without its download.
 */
function createZip() {
  console.log(`Creating zip: ${path.relative(REPO_ROOT, ZIP_PATH)}`);
  fs.rmSync(ZIP_PATH, { force: true });

  if (process.platform === 'win32') {
    execFileSync(
      'powershell',
      [
        '-NoProfile',
        '-Command',
        `Compress-Archive -Path '${DIST_DIR}' -DestinationPath '${ZIP_PATH}'`,
      ],
      { stdio: 'inherit' }
    );
  } else {
    execFileSync('zip', ['-r', ZIP_PATH, path.basename(DIST_DIR)], {
      cwd: path.dirname(DIST_DIR),
      stdio: 'inherit',
    });
  }
}

function build() {
  const { harnesses } = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const sharedContent = loadSharedContent();
  const skillNames = fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'shared')
    .map((entry) => entry.name);

  console.log(`Shared files : ${Object.keys(sharedContent).join(', ')}`);
  console.log(`Skill folders: ${skillNames.join(', ')}\n`);

  fs.rmSync(DIST_DIR, { recursive: true, force: true });

  for (const [harnessName, harnessConfig] of Object.entries(harnesses)) {
    const destBase = path.join(DIST_DIR, harnessConfig.dir, 'vibe-check');
    console.log(`[${harnessName}] → ${path.relative(REPO_ROOT, destBase)}`);

    for (const skillName of skillNames) {
      const skillDest = path.join(destBase, skillName);
      fs.cpSync(path.join(SKILLS_DIR, skillName), skillDest, { recursive: true });
      copySharedAgents(skillName, skillDest);

      const skillMdPath = path.join(skillDest, 'SKILL.md');
      const original = fs.readFileSync(skillMdPath, 'utf8');
      fs.writeFileSync(skillMdPath, processSkillMd(original, harnessConfig, sharedContent), 'utf8');
    }
  }

  writeReadme();
  if (ZIP_FLAG) createZip();

  console.log('\nDone.');
}

build();
