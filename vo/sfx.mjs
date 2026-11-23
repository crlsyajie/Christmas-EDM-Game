// Generates the game's sound effects with ElevenLabs and embeds them into index.html as window.SFX_DATA.
//   node vo/sfx.mjs            generate missing or changed effects, then embed
//   node vo/sfx.mjs --redo id  regenerate one effect (e.g. --redo bark)
//   node vo/sfx.mjs --clear    remove all embedded effects (the game falls back to synth sounds)
// Needs an API key with the "Sound Effects" permission, in vo/.env (ELEVENLABS_API_KEY=...).
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { DIR, GAME } from './lines.mjs';

const START = '<!--SFX-DATA-->', END = '<!--/SFX-DATA-->';
const OUT = join(DIR, 'sfx'), MANIFEST = join(DIR, 'sfx-manifest.json');
mkdirSync(OUT, { recursive: true });
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};

function embed(clear = false) {
  const data = {};
  if (!clear) for (const [id, file] of Object.entries(manifest)) { const p = join(OUT, file); if (existsSync(p)) data[id] = 'data:audio/mpeg;base64,' + readFileSync(p).toString('base64'); }
  const block = `${START}<script>window.SFX_DATA=${JSON.stringify(data)};</script>${END}`;
  let html = readFileSync(GAME, 'utf8');
  const a = html.indexOf(START), b = html.indexOf(END);
  if (a < 0 || b < 0) throw new Error('SFX-DATA markers not found in index.html');
  writeFileSync(GAME, html.slice(0, a) + block + html.slice(b + END.length));
  console.log(`Embedded ${Object.keys(data).length} sound effects (${Math.round(Buffer.byteLength(block) / 1024)} KB).`);
}
if (process.argv.includes('--clear')) { embed(true); process.exit(0); }

const env = existsSync(join(DIR, '.env')) ? readFileSync(join(DIR, '.env'), 'utf8') : '';
const KEY = (env.match(/^\s*ELEVENLABS_API_KEY\s*=\s*(\S+)/m) || [])[1] || process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.error('No ElevenLabs key. Put ELEVENLABS_API_KEY=... in vo/.env.'); process.exit(1); }
const CFG = JSON.parse(readFileSync(join(DIR, 'sfx.json'), 'utf8'));

const redo = process.argv.includes('--redo') ? process.argv[process.argv.indexOf('--redo') + 1] : null;
if (redo && manifest[redo]) { rmSync(join(OUT, manifest[redo]), { force: true }); delete manifest[redo]; }

let made = 0;
for (const [id, fx] of Object.entries(CFG.effects)) {
  const hash = createHash('sha1').update(`${fx.prompt}|${fx.seconds}|${CFG.prompt_influence}`).digest('hex').slice(0, 10);
  const file = `${id}-${hash}.mp3`;
  if (manifest[id] === file && existsSync(join(OUT, file))) continue;
  const r = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
    method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: fx.prompt, duration_seconds: fx.seconds, prompt_influence: CFG.prompt_influence }),
  });
  if (!r.ok) { console.error(`✗ ${id}: ${r.status} ${await r.text()}`); continue; }
  if (manifest[id]) rmSync(join(OUT, manifest[id]), { force: true });
  writeFileSync(join(OUT, file), Buffer.from(await r.arrayBuffer()));
  manifest[id] = file; made++;
  console.log(`✓ ${id.padEnd(9)} ${fx.prompt}`);
}
for (const id of Object.keys(manifest)) if (!CFG.effects[id]) delete manifest[id];
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
console.log(`\n${made} new effects, ${Object.keys(manifest).length} in total.`);
embed();
