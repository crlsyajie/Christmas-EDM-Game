// Reads every L(who, text[, vo]) line out of ../index.html. The game looks clips up by `${who}|${vo || text}`,
// so this is the single source of truth: change a line in the game, re-run generate.mjs, and only that line is re-voiced.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const DIR = dirname(fileURLToPath(import.meta.url));
export const GAME = join(DIR, '..', 'index.html');

const STR = String.raw`'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\`(?:\\.|[^\`\\])*\``;
const RE = new RegExp(String.raw`\bL\(\s*'(\w+)'\s*,\s*(${STR})(?:\s*,\s*(${STR}))?\s*\)`, 'g');
const unq = (s) => s.slice(1, -1).replace(/\\(.)/g, '$1');

export function readLines() {
  const src = readFileSync(GAME, 'utf8').replace(/data:[^"'`]{200,}/g, '');
  const out = new Map(), skipped = [];
  for (const m of src.matchAll(RE)) {
    const [, who, text, vo] = m;
    const spoken = vo ? unq(vo) : unq(text);
    if (!vo && text.startsWith('`') && text.includes('${')) { skipped.push(`${who}: ${unq(text)}`); continue; }
    const key = `${who}|${spoken}`;
    if (!out.has(key)) out.set(key, { key, who, text: spoken });
  }
  return { lines: [...out.values()], skipped };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { lines, skipped } = readLines();
  for (const l of lines) console.log(`${l.who.padEnd(7)} ${l.text}`);
  console.log(`\n${lines.length} lines`);
  if (skipped.length) console.log(`Not voiced (template text with no vo override):\n  ${skipped.join('\n  ')}`);
}
