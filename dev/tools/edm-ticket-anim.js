/* Email second GIF: the invitation, as a wide admission ticket with a tear-off stub. Injected into the game page
   (see edm-ticket.mjs) for the game's fonts and sprites. Drawn at 2x; a 5 s seamless loop that pairs with the hero GIF.
   Main part: ADMIT ONE, "You're invited", when / where / mission. Stub: the four presents hopping in the hero's wave
   and "Your spot: by the tree". The gold dashed border marches round, a foil shine sweeps the ticket once, the clock's
   colon blinks, soft twinkles pulse at the corners. No game title and no button: the hero already has both.
   Frame 0 is complete (Outlook shows only the first frame). __ticketSetup() once (returns the height), __ticketRender(t) per frame. */
(() => {
  const DUR = 5, BG = window.__ticketBG || '#1e1638', FILL = '#2a2148', GOLD = '#ffd166', ORANGE = '#ff9a3c', CREAM = '#fff4e0', MUTED = '#a99cc4';
  let root, g, fxc, W, H, tk, perfX, stub, title, colon;
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const dot = (x, y, r, col, a) => { if (r <= 0 || a <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(.4, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; };
  const twinkle = (x, y, L, col, a) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = 14; g.lineWidth = Math.max(2.5, L * .16);
    g.beginPath(); g.moveTo(x - L, y); g.lineTo(x + L, y); g.moveTo(x, y - L * 1.25); g.lineTo(x, y + L * 1.25); g.stroke(); g.restore(); dot(x, y, L * .4, '#ffffff', a); };

  window.__ticketSetup = () => {
    window.requestAnimationFrame = () => 0;
    W = innerWidth;
    const row = (k, v) => `<div style="display:flex;align-items:baseline;gap:18px;margin-top:8px"><span style="width:118px;flex:none;font:800 21px/30px 'Alegreya Sans';letter-spacing:4px;color:${MUTED}">${k}</span><span style="font:700 30px/38px 'Alegreya Sans';color:${CREAM}">${v}</span></div>`;
    root = document.createElement('div');
    root.style.cssText = `position:fixed;left:0;top:0;width:${W}px;z-index:99999;background:${BG};`;
    root.innerHTML = `<canvas id="tkx" style="position:absolute;left:0;top:0"></canvas>
      <div style="position:relative;z-index:1;display:flex;padding:14px">
        <div id="tkm" style="flex:1;padding:34px 30px 36px 50px">
          <div style="font:800 21px/28px 'Alegreya Sans';letter-spacing:6px;color:${ORANGE}">ADMIT ONE &middot; NEW YEAR'S EVE</div>
          <div id="tkt" style="margin:4px 0 10px;font:400 92px/96px 'Bangers';letter-spacing:2px;color:${GOLD};filter:drop-shadow(0 5px 0 #7a3b12)">You're invited</div>
          ${row('WHEN', `31 Dec 2026 &middot; 11<span id="tkcol">:</span>55 PM`)}
          ${row('WHERE', 'Our little pixel town')}
          ${row('MISSION', `<span style="color:${GOLD}">Catch all four</span> before midnight`)}
        </div>
        <div id="tks" style="width:236px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 0 38px">
          <div style="font:800 19px/26px 'Alegreya Sans';letter-spacing:5px;color:${MUTED}">YOUR SPOT</div>
          <div style="font:400 40px/44px 'Bangers';letter-spacing:1.5px;color:${CREAM}">By the tree</div>
        </div>
      </div>`;
    document.body.appendChild(root);
    H = root.offsetHeight; root.style.height = H + 'px';
    fxc = root.querySelector('#tkx'); fxc.width = W; fxc.height = H; g = fxc.getContext('2d'); g.imageSmoothingEnabled = false;
    tk = { x: 14, y: 14, w: W - 28, h: H - 28 };
    perfX = root.querySelector('#tks').getBoundingClientRect().left;
    stub = { cx: perfX + 118, top: tk.y + 40 };
    title = root.querySelector('#tkt'); colon = root.querySelector('#tkcol');
    return H;
  };

  window.__ticketRender = (t) => {
    t = ((t % DUR) + DUR) % DUR;
    const ph = (k) => (t / DUR) * Math.PI * 2 * k;
    g.clearRect(0, 0, W, H);
    // ticket body with the tear-off notches cut at the perforation
    g.save(); rr(tk.x, tk.y, tk.w, tk.h, 22); g.fillStyle = FILL; g.fill();
    // the foil shine: one soft diagonal band across the ticket per loop
    const s = Math.min(1, Math.max(0, (t - .3) / 1.4)), bx = tk.x - 300 + s * (tk.w + 600);
    if (s > 0 && s < 1) { g.clip(); const gr = g.createLinearGradient(bx - 160, 0, bx + 160, 0); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(.5, 'rgba(255,240,200,.10)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
      g.setTransform(1, 0, -.35, 1, .35 * H / 2, 0); g.fillStyle = gr; g.fillRect(bx - 160, 0, 320, H); g.setTransform(1, 0, 0, 1, 0, 0); }
    g.restore();
    for (const y of [tk.y, tk.y + tk.h]) { g.fillStyle = BG; g.beginPath(); g.arc(perfX, y, 22, 0, 7); g.fill(); }
    // marching gold dashed border, the notch arcs, and the dotted perforation
    g.save(); g.strokeStyle = GOLD; g.lineWidth = 5; g.lineCap = 'round'; g.shadowColor = 'rgba(255,209,102,.55)'; g.shadowBlur = 10;
    g.setLineDash([18, 12]); g.lineDashOffset = -(t / DUR) * 30 * 8; rr(tk.x, tk.y, tk.w, tk.h, 22); g.stroke();
    g.setLineDash([9, 8]); g.lineDashOffset = 0;
    g.beginPath(); g.arc(perfX, tk.y, 22, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(perfX, tk.y + tk.h, 22, Math.PI, Math.PI * 2); g.stroke(); g.restore();
    g.save(); g.strokeStyle = '#5a4a86'; g.lineWidth = 4; g.lineCap = 'round'; g.setLineDash([2, 14]); g.beginPath(); g.moveTo(perfX, tk.y + 34); g.lineTo(perfX, tk.y + tk.h - 34); g.stroke(); g.restore();
    // cover the notch-crossing bits of the marching border
    for (const y of [tk.y, tk.y + tk.h]) { g.fillStyle = BG; g.beginPath(); g.arc(perfX, y, 19, 0, 7); g.fill(); }
    // title shine, blinking colon
    const ts = Math.min(1, Math.max(0, (t - .5) / 1.1)), sx = -30 + ts * 160;
    title.style.background = `linear-gradient(105deg, ${GOLD} ${sx - 12}%, #fffbe8 ${sx}%, ${GOLD} ${sx + 12}%)`;
    title.style.webkitBackgroundClip = 'text'; title.style.backgroundClip = 'text'; title.style.color = 'transparent';
    colon.style.opacity = (t % 1) < .5 ? 1 : .15;
    // stub: the four presents in a 2x2, hopping in the hero's wave
    const SC = 4.5;
    PU.forEach((p, i) => {
      const fr = giftSprite(i, Math.floor(t * 8 + i) % 2), w = fr.width * SC, hh = fr.height * SC;
      const x = stub.cx + (i % 2 ? 46 : -46), gy = stub.top + (i < 2 ? 78 : 168), hop = Math.max(0, Math.sin(ph(10) - i * .8)) * 18;
      dot(x, gy + 2, w * .4 * (1 - hop / 60), 'rgba(0,0,0,.7)', .5);
      g.save(); g.shadowColor = p.col; g.shadowBlur = 16; g.drawImage(fr, Math.round(x - w / 2), Math.round(gy - hh - hop), w, hh); g.restore();
    });
    // soft twinkles at the corners and at the title's ends
    const r = document.createRange(); r.selectNodeContents(title); const b = r.getBoundingClientRect();
    [[tk.x + 8, tk.y + 8, 0], [tk.x + tk.w - 8, tk.y + 8, 1.6], [tk.x + 8, tk.y + tk.h - 8, 3.1], [tk.x + tk.w - 8, tk.y + tk.h - 8, 4.7], [b.right + 26, b.top + b.height * .25, 2.3]]
      .forEach(([x, y, o]) => { const q = Math.max(0, Math.sin(ph(2) + o)); twinkle(x, y, 6 + q * 12, q > .5 ? CREAM : GOLD, q); });
    return 1;
  };
})();
