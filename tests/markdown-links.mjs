#!/usr/bin/env node
// Fail on relative pointers under skills/ that do not resolve from the file holding them.
// Checks markdown links, and backticked `.md` paths that name a file of the same skill.
// A backticked name found nowhere in the skill names a file in the user's repo and is skipped.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..'));

function markdownFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? markdownFiles(path) : entry.name.endsWith('.md') ? [path] : [];
  }).sort();
}

const skillNames = new Map();
function namesInSkill(file) {
  let dir = dirname(file);
  while (dir.startsWith(root) && !existsSync(join(dir, 'SKILL.md'))) dir = dirname(dir);
  if (!dir.startsWith(root)) return new Set();
  if (!skillNames.has(dir)) skillNames.set(dir, new Set(markdownFiles(dir).map(f => basename(f))));
  return skillNames.get(dir);
}

const broken = [];
for (const file of markdownFiles(join(root, 'skills'))) {
  let fence = null;
  readFileSync(file, 'utf8').split(/\r?\n/).forEach((line, index) => {
    if (fence) {
      const close = line.match(/^\s*(`{3,}|~{3,})\s*$/);
      if (close && close[1][0] === fence.char && close[1].length >= fence.length) fence = null;
      return;
    }
    const open = line.match(/^\s*(`{3,}|~{3,})/);
    if (open) {
      fence = { char: open[1][0], length: open[1].length };
      return;
    }
    const targets = [];
    for (const match of line.replace(/`[^`]*`/g, '').matchAll(/\]\(([^)\s]+)(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g)) {
      targets.push({ target: match[1], link: true });
    }
    for (const match of line.matchAll(/`([^`\s]+\.md)(?:#[^`\s]*)?(?::[\d–-]+)?`/g)) {
      targets.push({ target: match[1], link: false });
    }
    for (const { target, link } of targets) {
      const path = target.split('#')[0];
      if (!path || /^[a-z][a-z0-9+.-]*:/i.test(path) || /[{<*]/.test(path)) continue;
      if (existsSync(resolve(dirname(file), path))) continue;
      if (!link && !namesInSkill(file).has(basename(path))) continue;
      broken.push(`${relative(root, file)}:${index + 1}: ${target} does not resolve from this file`);
    }
  });
}

for (const line of broken) console.error(line);
if (broken.length) process.exit(1);
console.log('All relative skill pointers resolve.');
