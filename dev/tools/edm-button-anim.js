/* Email button GIF: "Start the hunt", words only (no icon), styled like the game's title:
   a night-blue pill with a gold outline, the title's gold lettering with its dark drop, a soft glow that breathes,
   and one shine across the words per loop. White surround for a plain Outlook email.
   Injected into the game page (see edm-button.mjs) for the game's fonts. Drawn at 2x; a 5 s seamless loop.
   __btnSetup() once (returns the height), then __btnRender(t) per frame. */
(() => {
  const DUR = 5, H = 172;
  let box, pill, word;
  window.__btnSetup = () => {
    window.requestAnimationFrame = () => 0;
    box = document.createElement('div');
    box.style.cssText = `position:fixed;left:0;top:0;width:${innerWidth}px;height:${H}px;z-index:99999;background:${window.__btnBG || '#ffffff'};display:flex;align-items:center;justify-content:center`;
    box.innerHTML = `<div id="btp" style="padding:20px 64px 16px;border-radius:999px;background:linear-gradient(180deg,#2e2452,#1a1430);border:5px solid #ffd166">
      <span id="btw" style="display:block;font:400 64px/1 'Bangers';letter-spacing:4px;white-space:nowrap;filter:drop-shadow(0 4px 0 #7a3b12)">Start the hunt</span></div>`;
    document.body.appendChild(box);
    pill = box.querySelector('#btp'); word = box.querySelector('#btw');
    return H;
  };
  window.__btnRender = (t) => {
    t = ((t % DUR) + DUR) % DUR;
    const breathe = .5 + .5 * Math.sin((t / DUR) * Math.PI * 2 * 2);      // two slow breaths per loop
    pill.style.boxShadow = `0 0 0 3px rgba(255,209,102,.18), 0 6px 0 #141022, 0 0 ${18 + 22 * breathe}px rgba(255,154,60,${.35 + .35 * breathe})`;
    const s = Math.min(1, Math.max(0, (t - .6) / 1.2)), x = -30 + s * 160;    // one shine across the words
    word.style.background = `linear-gradient(105deg, #ffd166 ${x - 12}%, #fffbe8 ${x}%, #ffd166 ${x + 12}%)`;
    word.style.webkitBackgroundClip = 'text'; word.style.backgroundClip = 'text'; word.style.color = 'transparent';
    return 1;
  };
})();
