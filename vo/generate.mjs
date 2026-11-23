// Voices every game line with ElevenLabs, then embeds the clips into index.html.
//   node vo/generate.mjs            generate missing clips, then embed
//   node vo/generate.mjs --voices   list the voices on the account and who would get which
//   node vo/generate.mjs --redo dex re-record one character (or a full line key)
// The API key is read from vo/.env (ELEVENLABS_API_KEY=...) or the environment. It is never written into the game.
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { DIR, readLines } from './lines.mjs';
import { embed } from './embed.mjs';

const env = existsSync(join(DIR, '.env')) ? readFileSync(join(DIR, '.env'), 'utf8') : '';
const KEY = (env.match(/^\s*ELEVENLABS_API_KEY\s*=\s*(\S+)/m) || [])[1] || process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.error('No ElevenLabs key. Put ELEVENLABS_API_KEY=... in vo/.env (see vo/.env.example).'); process.exit(1); }

const CFG = JSON.parse(readFileSync(join(DIR, 'cast.json'), 'utf8'));
const CLIPS = join(DIR, 'clips'), MANIFEST = join(DIR, 'manifest.json');
mkdirSync(CLIPS, { recursive: true });
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};
const api = (path, opts = {}) => fetch(`https://api.elevenlabs.io${path}`, { ...opts, headers: { 'xi-api-key': KEY, ...(opts.headers || {}) } });

const res = await api('/v1/voices');
let voices = [];
if (res.ok) voices = (await res.json()).voices;
else console.warn(`Voice list unavailable (${res.status}); casting by voice_id from cast.json only.`);
const byName = new Map(voices.map((v) => [v.name.split(/\s+[-–]/)[0].trim().toLowerCase(), v]));
const pick = (who) => {
  const c = CFG.cast[who];
  if (!c) return null;
  if (c.voice_id) return voices.find((v) => v.voice_id === c.voice_id) || { voice_id: c.voice_id, name: c.voice_id };
  for (const n of c.names) { const v = byName.get(n.toLowerCase()); if (v) return v; }
  return voices[0];
};

const { lines, skipped } = readLines();
const todo = lines.filter((l) => !CFG.skip.includes(l.who));

if (process.argv.includes('--voices')) {
  console.log('Voices on this account:\n  ' + voices.map((v) => `${v.name} (${v.voice_id})`).join('\n  '));
  console.log('\nCasting:');
  for (const who of Object.keys(CFG.cast)) console.log(`  ${who.padEnd(7)} → ${pick(who)?.name}`);
  process.exit(0);
}

const redo = process.argv[process.argv.indexOf('--redo') + 1];
if (process.argv.includes('--redo') && redo) {
  for (const k of Object.keys(manifest)) if (k === redo || k.startsWith(redo + '|')) { rmSync(join(CLIPS, manifest[k]), { force: true }); delete manifest[k]; }
}

// Natural pace: v3 ignores the speed setting, so clips are tightened afterwards with ffmpeg:
// pauses longer than post.max_pause are cut down to it, then speech is sped up by post.tempo (pitch kept).
function tighten(path, tempo) {
  const p = CFG.post; if (!p) return;
  const tmp = path + '.raw.mp3';
  try {
    writeFileSync(tmp, readFileSync(path));
    const mp = p.max_pause ?? 0.2;
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', tmp, '-af',
      `silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03:stop_periods=-1:stop_duration=${mp + 0.04}:stop_threshold=-45dB:stop_silence=${mp},atempo=${tempo ?? p.tempo ?? 1}`,
      '-b:a', '64k', path]);
  } catch (e) { console.warn('  (ffmpeg not available; clip left untightened)'); }
  rmSync(tmp, { force: true });
}

let made = 0, chars = 0;
for (const l of todo) {
  const voice = pick(l.who), c = CFG.cast[l.who];
  if (!voice) { console.warn(`No cast entry for "${l.who}", skipped`); continue; }
  const spoken = (CFG.speech[l.text] || l.text).replace(/\([^)]*\)\s*/g, '').replace(/\b[A-Z]{2,}(?:\s+[A-Z]{2,})*\b/g, (w) => w.toLowerCase());
  const id = createHash('sha1').update(`${voice.voice_id}|${CFG.model_id}|${spoken}|${c.stability}|${c.style}|${c.speed ?? CFG.speed}|${JSON.stringify(CFG.post || {})}|${c.tempo ?? ''}`).digest('hex').slice(0, 10);
  const file = `${l.who}-${id}.mp3`;
  if (manifest[l.key] === file && existsSync(join(CLIPS, file))) continue;
  const r = await api(`/v1/text-to-speech/${voice.voice_id}?output_format=${CFG.output_format}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: spoken, model_id: CFG.model_id, voice_settings: CFG.model_id.startsWith('eleven_v3') ? { stability: c.stability ?? CFG.stability ?? 0.5 } : { stability: c.stability ?? 0.5, similarity_boost: 0.8, style: c.style ?? 0.25, use_speaker_boost: true, speed: c.speed ?? CFG.speed ?? 1 } }),
  });
  if (!r.ok) { console.error(`✗ ${l.key}: ${r.status} ${await r.text()}`); continue; }
  writeFileSync(join(CLIPS, file), Buffer.from(await r.arrayBuffer()));
  tighten(join(CLIPS, file), c.tempo);
  manifest[l.key] = file; made++; chars += spoken.length;
  console.log(`✓ ${l.who.padEnd(7)} (${voice.name}) ${spoken}`);
}
for (const k of Object.keys(manifest)) if (!lines.some((l) => l.key === k)) delete manifest[k]; // lines removed from the game
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
console.log(`\n${made} new clips (${chars} characters), ${Object.keys(manifest).length} voiced lines in total.`);
if (skipped.length) console.log(`Not voiced (template text with no vo override):\n  ${skipped.join('\n  ')}`);
embed();
