// Email hero GIF: the game's title screen over the town, "Happy holidays!", snow, and Niko chasing the presents in a waving line.
// One universal GIF for every company. Needs the game running locally (node serve.cjs).
// usage: node dev/tools/edm-hero.mjs
// writes edm/hero.gif (600x338) and edm/hero-still.png (first frame, for previews)
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'edm');
const BASE = process.env.BASE || 'http://localhost:8765';
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const GIFSICLE = process.env.GIFSICLE || 'gifsicle';
const PORT = 9341, W = 1200, H = 676, FPS = +(process.env.FPS || 10), FRAMES = FPS * 5;   // 5 s loop, rendered frame by frame by edm-hero-anim.js
const list = [['Happy holidays!', '']];
mkdirSync(OUT, { recursive: true });

const prof = path.join(tmpdir(), 'edm-hero-prof');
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
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });

// the title screen becomes the email hero: no ribbon, no greeting paragraph; "Happy holidays!" sits in the game's
// own dark message panel (the 11:55 PM clock on its top edge), then the game's Start button. Everything has a solid backing.
const dress = (name) => `(()=>{const q=s=>document.querySelector(s),e=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  q('#forline').style.display='none';q('#greet').style.display='none';q('#hint').style.display='none';if(q('#skipBtn'))q('#skipBtn').style.display='none';
  const f=q('#forName');f.classList.remove('hidden');f.innerHTML='<span class="fx name" data-t="'+e(${JSON.stringify(name)})+'"><b>'+e(${JSON.stringify(name)})+'</b></span>';
  f.style.cssText+='white-space:nowrap;margin:.2em 0 0;font-size:42px';
  q('.tmsg').style.cssText+='padding:1em 2.4em .6em;max-width:max-content;margin-top:2.3em;margin-bottom:1.7em';
  const h=q('#title h1');h.style.fontSize=(parseFloat(getComputedStyle(h).fontSize)*.86)+'px';h.style.marginTop='.35em';
  q('#title .tcard').style.transform='translateY(-14px)';
  q('.presents').style.textShadow='0 2px 0 #141022,0 0 10px #141022,0 0 18px #141022';
  q('#nameForm').style.display='';q('#nameForm').style.marginTop='0';
  dispatchEvent(new Event('resize'));return 1;})()`;

for (const [name, slug] of list) {
  await send('Page.navigate', { url: `${BASE}/${slug}` });
  await sleep(2600);
  await evalJs(dress(name));
  await sleep(1400);
  const dir = path.join(tmpdir(), 'edm-hero-frames'); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
  await evalJs(readFileSync(path.join(ROOT, 'dev/tools/edm-hero-anim.js'), 'utf8') + ';__heroSetup();1');
  for (let f = 0; f < FRAMES; f++) {
    await evalJs(`__heroRender(${f / FPS})`);
    const r = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(path.join(dir, `f${String(f).padStart(3, '0')}.png`), Buffer.from(r.data, 'base64'));
  }
  const gif = path.join(OUT, 'hero.gif');
  execFileSync(FFMPEG, ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 'f%03d.png'), '-vf',
    'scale=600:338:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', gif]);
  // lossy LZW squeeze: no dither above, so gifsicle can merge near-identical pixels between frames
  try { execFileSync(GIFSICLE, ['-O3', `--lossy=${process.env.LOSSY || 60}`, '-b', gif]); } catch (e) { console.log('gifsicle not found, GIF left uncompressed'); }
  execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', path.join(dir, 'f000.png'), '-vf', 'scale=600:338:flags=lanczos', path.join(OUT, 'hero-still.png')]);
  rmSync(dir, { recursive: true, force: true });
  console.log('done');
}
ws.close(); chrome.kill(); process.exit(0);
