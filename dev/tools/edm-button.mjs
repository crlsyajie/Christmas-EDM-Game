// Email button GIF: "Start the hunt" (edm-button-anim.js), on white.
// Needs the game running locally (node serve.cjs). usage: FFMPEG=/path/to/ffmpeg node dev/tools/edm-button.mjs
// writes edm/button.gif (320 wide) and edm/button-still.png (first frame)
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'edm');
const BASE = process.env.BASE || 'http://localhost:8765';
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const PORT = 9344, W = 640, OUTW = 320, FPS = +(process.env.FPS || 10), FRAMES = FPS * 5;   // drawn at 2x, 5 s loop

const prof = path.join(tmpdir(), 'edm-bt-prof');
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${prof}`, '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value;

let tabs;
for (let k = 0; k < 40; k++) { try { tabs = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (tabs.length) break; } catch { } await sleep(250); }
ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
ws.onmessage = (e) => { const m = JSON.parse(e.data); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${BASE}/` });
await sleep(2600);
await evalJs('document.fonts.ready.then(()=>1)');
const BG = process.env.BTN_BG || '', NAME = process.env.BTN_NAME || 'button';   // BTN_BG=#1e1638 BTN_NAME=button-dark for a dark email
if (BG) await evalJs(`window.__btnBG=${JSON.stringify(BG)};1`);
const H = await evalJs(readFileSync(path.join(ROOT, 'dev/tools/edm-button-anim.js'), 'utf8') + ';__btnSetup()');
const dir = path.join(tmpdir(), 'edm-bt-frames'); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
for (let f = 0; f < FRAMES; f++) {
  await evalJs(`__btnRender(${f / FPS})`);
  const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
  writeFileSync(path.join(dir, `f${String(f).padStart(3, '0')}.png`), Buffer.from(r.data, 'base64'));
}
const oh = Math.round(H * OUTW / W / 2) * 2;
execFileSync(FFMPEG, ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 'f%03d.png'), '-vf',
  `scale=${OUTW}:${oh}:flags=lanczos,split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`, '-loop', '0', path.join(OUT, NAME + '.gif')]);
// lossy LZW squeeze (needs gifsicle; skipped if missing)
try { execFileSync(process.env.GIFSICLE || 'gifsicle', ['-O3', `--lossy=${process.env.LOSSY || 60}`, '-b', path.join(OUT, NAME + '.gif')]); } catch (e) { console.log('gifsicle not found, GIF left uncompressed'); }
execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', path.join(dir, 'f000.png'), '-vf', `scale=${OUTW}:${oh}:flags=lanczos`, path.join(OUT, NAME + '-still.png')]);
rmSync(dir, { recursive: true, force: true });
console.log(`edm/${NAME}.gif ${OUTW}x${oh}`);
ws.close(); chrome.kill(); process.exit(0);
