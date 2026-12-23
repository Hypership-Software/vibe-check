#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const os = require('os');
const readline = require('readline');

const cyan = '\x1b[36m';
const green = '\x1b[32m';
const yellow = '\x1b[33m';
const dim = '\x1b[2m';
const reset = '\x1b[0m';

const pkg = require('../package.json');

const V1_PATHS = [
  'commands/vibe-check/',
  'vibe-check/',
  'agents/vibe-mapper.md',
  'agents/vibe-assessor.md',
  'agents/vibe-fixer.md',
];

const args = process.argv.slice(2);
const hasGlobal = args.includes('--global') || args.includes('-g');
const hasLocal = args.includes('--local') || args.includes('-l');
const hasUninstall = args.includes('--uninstall') || args.includes('-u');
const hasHelp = args.includes('--help') || args.includes('-h');

const banner = `
  ${cyan}Vibe Check${reset} ${dim}v${pkg.version}${reset}
  Migration helper for Vibe Check v2.0
`;

console.log(banner);

if (hasHelp) {
  console.log(`  ${yellow}Usage:${reset} npx @hypership-tech/vibe-check [options]

  ${yellow}Options:${reset}
    ${cyan}-g, --global${reset}      Clean up global install (~/.claude)
    ${cyan}-l, --local${reset}       Clean up local install (./.claude)
    ${cyan}-u, --uninstall${reset}   Remove old Vibe Check v1 files
    ${cyan}-h, --help${reset}        Show this help message

  ${yellow}Examples:${reset}
    ${dim}# Show migration guidance${reset}
    npx @hypership-tech/vibe-check

    ${dim}# Clean up old global install${reset}
    npx @hypership-tech/vibe-check --global --uninstall

    ${dim}# Clean up old local install${reset}
    npx @hypership-tech/vibe-check --local --uninstall
`);
  process.exit(0);
}

function getClaudeDir(isGlobal) {
  if (!isGlobal) return path.join(process.cwd(), '.claude');
  if (process.env.CLAUDE_CONFIG_DIR) return expandTilde(process.env.CLAUDE_CONFIG_DIR);
  return path.join(os.homedir(), '.claude');
}

function expandTilde(filePath) {
  if (filePath === '~') return os.homedir();
  if (filePath.startsWith('~/') || filePath.startsWith('~\\')) {
    return path.join(os.homedir(), filePath.slice(2));
  }
  return filePath;
}

/**
 * Remove a file or directory if it exists. Returns true if something was removed.
 * Uses force so a vanished path or read-only file (common on Windows) doesn't
 * abort cleanup with a raw stack trace.
 */
function removePath(target) {
  if (!fs.existsSync(target)) return false;
  try {
    fs.rmSync(target, { recursive: true, force: true });
    return true;
  } catch (err) {
    console.error(`  ${yellow}Warning:${reset} could not remove ${target} (${err.message}).`);
    return false;
  }
}

function isScannerHook(entry) {
  return entry.hooks?.some((hook) => hook.command?.includes('scan-secrets.js'));
}

/**
 * Remove the v1 secret scanner hook from settings.json. Returns true if the
 * file changed.
 */
function removeScannerHook(claudeDir) {
  const settingsPath = path.join(claudeDir, 'settings.json');
  if (!fs.existsSync(settingsPath)) return false;

  try {
    const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
    const entries = settings.hooks?.PreToolUse ?? [];
    const remaining = entries.filter((entry) => !isScannerHook(entry));
    if (remaining.length === entries.length) return false;

    settings.hooks.PreToolUse = remaining;
    if (remaining.length === 0) delete settings.hooks.PreToolUse;
    if (Object.keys(settings.hooks).length === 0) delete settings.hooks;

    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
    return true;
  } catch (err) {
    console.error(
      `  ${yellow}Warning:${reset} could not update ${settingsPath} (${err.message}).`
    );
    console.error(
      `  ${dim}If a scan-secrets.js hook is present, remove it from settings.json manually.${reset}`
    );
    return false;
  }
}

function cleanup(isGlobal) {
  const claudeDir = getClaudeDir(isGlobal);
  const locationLabel = isGlobal ? '~/.claude' : './.claude';

  console.log(`  Cleaning up old Vibe Check v1 files from ${cyan}${locationLabel}${reset}\n`);

  if (!fs.existsSync(claudeDir)) {
    console.log(`  ${yellow}Directory does not exist.${reset} Nothing to clean up.\n`);
    printMigrationGuidance();
    return;
  }

  const removed = [];

  for (const item of V1_PATHS) {
    if (removePath(path.join(claudeDir, item))) removed.push(item);
  }

  if (removeScannerHook(claudeDir)) {
    removed.push('secret scanner hook from settings.json');
  }

  for (const item of removed) {
    console.log(`  ${green}✓${reset} Removed ${item}`);
  }

  if (removed.length === 0) {
    console.log(`  ${yellow}No Vibe Check v1 files found.${reset}\n`);
  } else {
    console.log(`\n  ${green}Done!${reset} Old Vibe Check v1 files removed.\n`);
  }

  printMigrationGuidance();
}

function printMigrationGuidance() {
  console.log(`  ${cyan}Vibe Check v2.0 has moved to the universal skills format!${reset}

  ${yellow}Install skills:${reset}  npx skills add Hypership-Software/vibe-check
  ${yellow}Update skills:${reset}   npx skills update

  ${yellow}Works with:${reset} Claude Code, Cursor, Gemini CLI, Codex CLI,
              VS Code Copilot, Kiro, OpenCode, and more.
`);
}

function promptCleanup() {
  if (!process.stdin.isTTY) {
    printMigrationGuidance();
    return;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  let answered = false;

  rl.on('close', () => {
    if (!answered) {
      answered = true;
      printMigrationGuidance();
      process.exit(0);
    }
  });

  console.log(`  ${yellow}Would you like to clean up old Vibe Check v1 files?${reset}

  ${cyan}1${reset}) Global ${dim}(~/.claude)${reset}
  ${cyan}2${reset}) Local  ${dim}(./.claude)${reset}
  ${cyan}3${reset}) Skip   ${dim}(just show migration guidance)${reset}
`);

  rl.question(`  Choice ${dim}[3]${reset}: `, (answer) => {
    answered = true;
    rl.close();
    const choice = answer.trim() || '3';
    if (choice === '1') {
      cleanup(true);
    } else if (choice === '2') {
      cleanup(false);
    } else {
      printMigrationGuidance();
    }
  });
}

if (hasGlobal && hasLocal) {
  console.error(`  ${yellow}Cannot specify both --global and --local${reset}\n`);
  process.exit(1);
} else if (hasGlobal || hasLocal) {
  cleanup(hasGlobal);
} else if (hasUninstall) {
  console.error(`  ${yellow}--uninstall requires --global or --local${reset}`);
  console.error(`  Example: npx @hypership-tech/vibe-check --global --uninstall\n`);
  process.exit(1);
} else {
  promptCleanup();
}
