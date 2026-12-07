/* Email second GIF: "the four power-ups", injected into the game page (see edm-powerups.mjs) for the game's fonts and sprites.
   Pairs with the hero GIF: the hero tells the story (the presents ran off), this one shows the prize.
   Four soft cards, one per power-up: its present hops above its name and what it does. A spotlight passes card to card,
   each present pops with a soft burst as it lights. Frame 0 is fully readable (Outlook shows only the first frame).
   Drawn at 2x. __puSetup() once (returns the height), then __puRender(t) per frame, a 5 s seamless loop. */
(() => {
  const DUR = 5, BG = '#1e1638', CARD = '#2a2148', GOLD = '#ffd166', CREAM = '#fff4e0', MUTED = '#a99cc4';
  let root, fx, g, W, H, cards = [];
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const dot = (x, y, r, col, a) => { if (r <= 0 || a <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(.4, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; };
  const twinkle = (x, y, L, col, a) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = 14; g.lineWidth = Math.max(2.5, L * .16);
    g.beginPath(); g.moveTo(x - L, y); g.lineTo(x + L, y); g.moveTo(x, y - L * 1.25); g.lineTo(x, y + L * 1.25); g.stroke(); g.restore(); dot(x, y, L * .4, '#ffffff', a); };
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  window.__puSetup = () => {
    window.requestAnimationFrame = () => 0;
    W = innerWidth;
    root = document.createElement('div');
    root.style.cssText = `position:fixed;left:0;top:0;width:${W}px;z-index:99999;background:${BG};`;
    const card = (p, i) => `<div class="pc" style="flex:1;padding:150px 14px 26px;text-align:center">
        <div style="font:400 44px/46px 'Bangers';letter-spacing:1.5px;color:${p.col};text-shadow:0 0 18px ${hexA(p.col, .45)}">${p.title.replace(': ', ':<br>')}</div>
        <div style="margin-top:10px;font:600 23px/30px 'Alegreya Sans';color:${CREAM}">${p.effect}</div></div>`;
    root.innerHTML = `<canvas id="puf" style="position:absolute;left:0;top:0"></canvas>
      <div style="position:relative;z-index:1;padding:30px 20px 34px">
        <div style="text-align:center;font:800 24px/32px 'Alegreya Sans';letter-spacing:7px;color:#ff9a3c">INSIDE THE FOUR PRESENTS</div>
        <div id="pur" style="display:flex;gap:16px;margin-top:22px;align-items:stretch">${PU.map(card).join('')}</div>
        <div style="margin-top:28px;text-align:center;font:700 34px/42px 'Alegreya Sans';color:${CREAM}"><span style="color:${GOLD}">Catch all four</span> before midnight.</div>
      </div>`;
    document.body.appendChild(root);
    H = root.offsetHeight; root.style.height = H + 'px';
    fx = root.querySelector('#puf'); fx.width = W; fx.height = H; g = fx.getContext('2d'); g.imageSmoothingEnabled = false;
    cards = [...root.querySelectorAll('.pc')].map((el) => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; });
    return H;
  };

  window.__puRender = (t) => {
    t = ((t % DUR) + DUR) % DUR;
    g.clearRect(0, 0, W, H);
    // spotlight passes card to card: card i peaks at t = .6 + i * 1.1, then a beat of rest before the loop
    const lit = (i) => { const d = t - (.6 + i * 1.1); return Math.max(0, 1 - Math.abs(d) / .55); };
    cards.forEach((c, i) => {
      const p = PU[i], L = lit(i), e = L * L * (3 - 2 * L);
      // card: soft fill, a border in the power-up's colour that brightens and glows when lit
      g.save(); rr(c.x, c.y, c.w, c.h, 20); g.fillStyle = CARD; g.fill();
      g.shadowColor = p.col; g.shadowBlur = 8 + 26 * e; g.strokeStyle = hexA(p.col, .45 + .55 * e); g.lineWidth = 3 + 2 * e; g.stroke(); g.restore();
      // a soft colour wash rising from the bottom while lit
      if (e > 0) { const gr = g.createLinearGradient(0, c.y + c.h, 0, c.y); gr.addColorStop(0, hexA(p.col, .22 * e)); gr.addColorStop(.7, hexA(p.col, 0)); g.save(); rr(c.x, c.y, c.w, c.h, 20); g.clip(); g.fillStyle = gr; g.fillRect(c.x, c.y, c.w, c.h); g.restore(); }
      // the present: hops in the hero's wave; when lit it jumps higher and bursts
      const cx = c.x + c.w / 2, gy = c.y + 120, fr = giftSprite(i, Math.floor(t * 8 + i) % 2), SC = 5 + e * .8, w = fr.width * SC, hh = fr.height * SC;
      const hop = Math.max(0, Math.sin((t / DUR) * Math.PI * 2 * 10 - i * .8)) * 16 + e * 22;
      dot(cx, gy + 4, w * .42 * (1 - hop / 90), 'rgba(0,0,0,.7)', .5);
      dot(cx, gy - hh / 2 - hop, 70 * e + 10, hexA(p.col, .5), .35 + .4 * e);
      g.save(); g.shadowColor = p.col; g.shadowBlur = 14 + 16 * e; g.drawImage(fr, Math.round(cx - w / 2), Math.round(gy - hh - hop), w, hh); g.restore();
      // the burst: a ring of soft dots and twinkles flying out while lit
      if (e > 0) { const d = t - (.6 + i * 1.1) + .55, k = Math.min(1, Math.max(0, d / 1.1)), cy = gy - hh / 2 - hop;
        for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2 + i, r = 20 + k * 70; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .8;
          if (j % 2) twinkle(x, y, 9 * (1 - k * .5), j % 4 === 1 ? '#ffffff' : p.col, (1 - k) * .9); else dot(x, y, 7, p.col, (1 - k) * .8); } }
    });
    // two slow twinkles near the bottom line
    [[W * .2, H - 50, 0], [W * .8, H - 60, 2.6]].forEach(([x, y, o]) => { const q = Math.max(0, Math.sin((t / DUR) * Math.PI * 4 + o)); twinkle(x, y, 6 + q * 10, GOLD, q * .9); });
    return 1;
  };
})();
