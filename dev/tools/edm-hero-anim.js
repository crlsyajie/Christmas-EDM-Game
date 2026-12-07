/* Email hero loop, injected into the game's title screen (see edm-hero.mjs).
   The finished title stays put. Snow falls, and along the bottom a loading-screen line runs across:
   Niko chasing the four presents in one row, each bouncing a beat after the one in front, so the row makes a wave.
   Every moving thing loops exactly every DUR seconds, so the GIF has no seam and its first frame (Outlook's still) is complete.
   __heroSetup() once, then __heroRender(t) for each frame (t in seconds). Everything is drawn from t, so frames are exact. */
(() => {
  const q = (s) => document.querySelector(s);
  const DUR = 5;
  let g, back, front, W, H, flakes = [];
  // soft round glow dot (no hard square edges)
  const dot = (x, y, r, col, a) => { if (r <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(.45, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
  const looping = (a) => a.effect && a.effect.getTiming().iterations === Infinity;

  window.__heroSetup = () => {
    W = innerWidth; H = innerHeight;
    window.requestAnimationFrame = () => 0;            // freeze the town where it is; we draw everything else
    // the title's intro animations jump to their end, so every frame shows the whole title; looping ones are driven by t
    document.getAnimations().forEach((a) => { if (looping(a)) a.pause(); else { try { a.finish(); } catch (e) { } } });
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    cv.style.cssText = 'position:fixed;inset:0;z-index:5;pointer-events:none';
    document.body.appendChild(cv); back = cv.getContext('2d');
    const cv2 = cv.cloneNode(); cv2.style.zIndex = 7; document.body.appendChild(cv2); front = cv2.getContext('2d'); front.imageSmoothingEnabled = false;
    const title = q('#title'); title.style.zIndex = 6; title.style.background = 'transparent';
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    flakes = Array.from({ length: 46 }, () => ({ x: rnd() * W, y: rnd() * H, d: .4 + rnd() * .8, s: rnd() * 6.3, big: rnd() < .22, k: Math.floor(rnd() * 12), n: 1 + Math.floor(rnd() * 2) }));
  };

  window.__heroRender = (t) => {
    t = ((t % DUR) + DUR) % DUR;
    g = back; back.clearRect(0, 0, W, H); front.clearRect(0, 0, W, H);
    // night vignette so the title and the sprites pop off the town
    const v = g.createRadialGradient(W / 2, H * .45, H * .2, W / 2, H * .5, W * .7);
    v.addColorStop(0, 'rgba(18,13,36,0)'); v.addColorStop(1, 'rgba(10,7,22,.72)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    // faint, still god-rays behind the title (rotating ones repaint every pixel and bloat the GIF)
    g.save(); g.translate(W / 2, H * .3); g.rotate(.1);
    for (let i = 0; i < 14; i++) { g.rotate(Math.PI * 2 / 14); g.fillStyle = 'rgba(255,190,90,.06)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, -46); g.lineTo(W, 46); g.closePath(); g.fill(); }
    g.restore();
    // snow: soft dots plus a few of the game's snowflake sprites; each falls a whole number of screens per loop
    for (const f of flakes) {
      const y = (f.y + (t / DUR) * H * f.n) % H, x = f.x + Math.sin((t / DUR) * Math.PI * 2 + f.s) * 14 * f.d;
      if (f.big && typeof flakeImg !== 'undefined' && flakeImg.complete) { const r = FLAKE_R[f.k % FLAKE_R.length], u = 1.6; g.save(); g.globalAlpha = .45 + .45 * f.d; g.shadowColor = 'rgba(200,220,255,.9)'; g.shadowBlur = 8; g.drawImage(flakeImg, r[0], r[1], r[2], r[3], x - r[2] * u / 2, y - r[3] * u / 2, r[2] * u, r[3] * u); g.restore(); }
      else dot(x, y, f.d > .9 ? 4.5 : 2.6, '#eef4ff', .5 + .4 * f.d);
    }
    g = front;
    // the loading-screen line: Niko at the back, the four presents ahead, one row moving right and wrapping round
    const SC = 4, ground = H - 58, gap = 140, lap = W + gap, step = 96;
    const crew = [{ fr: NICO[Math.floor(t * 10) % 2], glow: null }].concat(PU.map((p, i) => ({ fr: giftSprite(i, Math.floor(t * 8 + i) % 2), glow: p.col })));
    crew.forEach((c, i) => {
      const x = ((t / DUR) * lap + i * step) % lap - gap / 2;
      const hop = Math.max(0, Math.sin((t / DUR) * Math.PI * 2 * 10 - i * .8)), y = ground - hop * 36;
      const w = c.fr.width * SC, hh = c.fr.height * SC;
      dot(x, ground + hh / 2 - 4, w * .42 * (1 - hop * .45), 'rgba(0,0,0,.6)', .55);
      g.save(); if (c.glow) { g.shadowColor = c.glow; g.shadowBlur = 16; } g.drawImage(c.fr, Math.round(x - w / 2), Math.round(y - hh / 2), w, hh); g.restore();
    });
    // looping CSS animations (sparkles, shine, button pulse) run a whole number of cycles per loop, so the GIF has no seam
    document.getAnimations().forEach((a) => { if (looping(a)) { const d = +a.effect.getTiming().duration || 1000, n = Math.max(1, Math.round(DUR * 1000 / d)); try { a.currentTime = (t / DUR) * n * d; } catch (e) { } } });
    return 1;
  };
})();
