// Embeds vo/clips/*.mp3 (listed in vo/manifest.json) into index.html as window.VO_DATA, so the game stays one file.
//   node vo/embed.mjs           embed the clips in the manifest
//   node vo/embed.mjs --clear   remove all voice clips from the game (it falls back to babble)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DIR, GAME } from './lines.mjs';

const START = '<!--VO-DATA-->', END = '<!--/VO-DATA-->';

export function embed({ clear = false } = {}) {
  const MANIFEST = join(DIR, 'manifest.json');
  const manifest = !clear && existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};
  const data = {};
  for (const [key, file] of Object.entries(manifest)) {
    const p = join(DIR, 'clips', file);
    if (existsSync(p)) data[key] = 'data:audio/mpeg;base64,' + readFileSync(p).toString('base64');
  }
  const block = `${START}<script>window.VO_DATA=${JSON.stringify(data).replace(/</g, '\\u003c')};</script>${END}`;
  let html = readFileSync(GAME, 'utf8');
  const a = html.indexOf(START), b = html.indexOf(END);
  if (a < 0 || b < 0) throw new Error('VO-DATA markers not found in index.html');
  html = html.slice(0, a) + block + html.slice(b + END.length);
  writeFileSync(GAME, html);
  const kb = Math.round(Buffer.byteLength(block) / 1024);
  console.log(`Embedded ${Object.keys(data).length} voice clips into index.html (${kb} KB).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) embed({ clear: process.argv.includes('--clear') });
