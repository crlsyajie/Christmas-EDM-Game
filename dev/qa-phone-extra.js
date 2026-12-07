// Extra phone checks on top of __qa(): the town tags, the banners and the toast must sit fully on screen.
// Load in the page with: (0,eval)(await (await fetch('/dev/qa-phone-extra.js')).text()); await __qaExtra()
window.__qaExtra = async function () {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const W = innerWidth, H = innerHeight, issues = [];
  const off = (el, name) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    if (r.left < 2 || r.right > W - 2 || r.top < 0 || r.bottom > H) issues.push(`${name} off screen (${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)} of ${W}x${H})`);
  };
  const tags = [[0, 'Power restored'], [1, 'Next stop: 2027'], [2, 'New high score: 100'], [3, 'Snow in the tropics']];
  for (const [i, t] of tags) {
    layerTag(i, t);
    await sleep(700);
    off(document.querySelector('#layerTag .lt-t span'), `tag "${t}"`);
    off(document.querySelector('#layerTag .lt-k'), `tag label ${i + 1}`);
  }
  await sleep(2200);
  const banners = [
    { kick: '11:55 PM', title: 'GAME START', sub: 'Catch 4 power-ups before midnight', col: '#ff5c02' },
    { kick: 'Happy holidays, Engine Service Design', title: 'SEE YOU IN 2027', col: '#ff5c02' },
  ];
  for (const b of banners) {
    banner(b);
    await sleep(1300);
    off(document.querySelector('#banner .bn-title'), `banner "${b.title}" title`);
    off(document.querySelector('#banner .bn-sub:not(.hidden)'), `banner "${b.title}" subtext`);
    off(document.querySelector('#banner .bn-kick'), `banner "${b.title}" kicker`);
    document.querySelector('#banner').dispatchEvent(new PointerEvent('pointerdown'));
    await sleep(900);
  }
  toast('2/4 · Follow the arrow to the next power-up', 1500);
  await sleep(500);
  off(document.querySelector('#toast'), 'toast');
  return issues;
};
