/* Layout QA for Holiday Hunt / Mighty Holiday Action.
   Paste into the browser console on the game page (or run through a test harness) at any window size.
   It opens each screen, fast-forwards its animations, and reports anything off-screen or overlapping.
   Returns {size, issues:[...]} — an empty issues list means the layout passed at this size. */
window.__qa = async () => {
  const W = innerWidth, H = innerHeight, issues = [], wait = ms => new Promise(r => setTimeout(r, ms));
  const R = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width && r.height ? { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } : null; };
  const done = root => { (root || document).getAnimations({ subtree: true }).forEach(a => { try { a.finish(); } catch (e) {} }); };
  const off = (name, r, tol = 2) => { if (!r) return; if (r.l < -tol || r.t < -tol || r.r > W + tol || r.b > H + tol) issues.push(`${name} off-screen [${r.l | 0},${r.t | 0},${r.r | 0},${r.b | 0}]`); };
  const ov = (a, b, an, bn, tol = 4) => { if (!a || !b) return; const x = Math.min(a.r, b.r) - Math.max(a.l, b.l), y = Math.min(a.b, b.b) - Math.max(a.t, b.t); if (x > tol && y > tol) issues.push(`${an} overlaps ${bn} (${x | 0}x${y | 0})`); };

  const scr = n => { const s = Array.from(document.querySelectorAll('body *')).filter(e => { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; return /auto|scroll/.test(cs.overflowY + cs.overflowX) && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1); }).map(e => '#' + e.id + '.' + e.className);
    if (document.documentElement.scrollHeight > H + 1 || document.documentElement.scrollWidth > W + 1) issues.push(`${n}: page scrolls`); if (s.length) issues.push(`${n}: scrollbar on ${s.join(', ')}`); };
  const gap = (a, b, an, bn, min = 6) => { if (!a || !b) return; const xo = Math.min(a.r, b.r) - Math.max(a.l, b.l); if (xo <= 0) return; const g = b.t - a.b; if (g < min) issues.push(`${an} to ${bn} gap ${Math.round(g)}px`); };
  // 1. title screen
  const tc = R($('#title .tcard')); off('title card', tc);
  const ti = $('#title'); if (ti.scrollHeight > ti.clientHeight + 1) issues.push('title scrolls');
  { const h1 = R($('#title h1')), rb = R($('#forline')), ck = R($('#title .tmsg-clock')), pn = R($('#title .tmsg')), bt = R($('#startBtn'));
    const fs = parseFloat(getComputedStyle($('#title h1')).fontSize) * (h1.h / $('#title h1').offsetHeight || 1);
    if (rb.t - h1.b < 4) issues.push(`title: banner touches the title (gap ${Math.round(rb.t - h1.b)}px)`);
    if (ck.t - rb.b < 8) issues.push(`title: clock tab touches the banner (gap ${Math.round(ck.t - rb.b)}px)`);
    if (bt.t - pn.b < 10) issues.push(`title: Start touches the panel (gap ${Math.round(bt.t - pn.b)}px)`);
    if (Math.round(h1.h / (fs * .92)) > 2) issues.push('title: wraps past two lines');
    const rf = parseFloat(getComputedStyle($('#forline')).fontSize) * (rb.h / $('#forline').offsetHeight || 1); if (rb.h > rf * 2.2) issues.push('title: tagline banner wraps'); }

  scr('title');
  // 2. ITEM GET card, for the longest names
  $('#title').classList.add('hidden'); mode = 'cut';
  for (const i of [0, 1, 2, 3]) {
    itemGet(i); await wait(80); done($('#itemget'));
    const q = s => R($('#itemget ' + s));
    const plate = q('.ig-plate'), kick = q('.ig-kick'), grade = R($('#igGrade')), granted = i === 3 ? q('.ig-granted') : null, hero = R($('#igHero')), pu = q('.ig-pu'), fx = q('.ig-fx'), L = R($('#igL')), Rt = R($('#igR'));
    const tag = `card ${PU[i].name}:`;
    [['plate', plate], ['kick', kick], ['grade', grade], ['granted', granted], ['hero', hero], ['POWER UP', pu], ['effect panel', fx]].forEach(([n, r]) => off(`${tag} ${n}`, r));
    ov(plate, hero, `${tag} plate`, 'hero'); ov(kick, hero, `${tag} kick`, 'hero'); ov(grade, hero, `${tag} grade`, 'hero'); ov(pu, fx, `${tag} POWER UP`, 'effect panel'); ov(hero, fx, `${tag} hero`, 'effect panel');
    if (document.querySelectorAll('#itemget .gm-flip').length !== (i === 1 ? 1 : 0)) issues.push(`${tag} year board shows on the wrong card`);
    const strip = q('.gm-strip') || q('.gm-flip'); off(`${tag} strip`, strip); ov(strip, hero, `${tag} strip`, 'hero'); ov(strip, grade, `${tag} strip`, 'grade');
    ov(hero, L, `${tag} hero`, 'Crystal', 12); ov(hero, Rt, `${tag} hero`, 'Chris', 12); ov(grade, kick, `${tag} grade`, 'kick');
    gap(hero, pu, `${tag} hero`, 'POWER UP', 2); gap(pu, fx, `${tag} POWER UP`, 'effect panel', 6); scr(tag);
    if (L && L.w < W * .12) issues.push(`${tag} Crystal tiny (${L.w | 0}px)`);
    $('#itemget').dispatchEvent(new Event('pointerdown')); await wait(1100); $('#itemget').dispatchEvent(new Event('pointerdown')); await wait(450);
  }

  // 3. banners
  for (const t of ['GAME START', 'SEE YOU IN 2027']) {
    const p = banner({ kick: '11:55 PM', title: t, sub: 'Catch 4 power-ups before midnight' }); await wait(80); done($('#banner'));
    off(`banner ${t}`, R($('#banner .bn-in'))); off(`banner ${t} title`, R($('#banner .bn-title')));
    await wait(750); $('#banner').dispatchEvent(new Event('pointerdown')); await p;
  }

  // 4. super moment (the four power-ups, then FULL POWER!)
  { const p = superMoment(); await wait(350 + 4 * 420 + 80); done($('#supers'));
    const row = R($('#supers .sp-row')); off('super row', row);
    Array.from(document.querySelectorAll('#supers .sp-item')).forEach((el, k) => off(`super item ${k}`, R(el)));
    await wait(1100); done($('#supers')); off('FULL POWER title', R($('#supers .sp-title'))); off('FULL POWER sub', R($('#supers .sp-sub')));
    await wait(2600); $('#supers').dispatchEvent(new Event('pointerdown')); await p; }

  // 5. countdown
  countNum('3'); await wait(240); off('countdown number', R($('#cdown .cd-num'))); $('#cdown').classList.add('hidden');

  // 6. ending card
  { const p = card({ kicker: 'From all of us at Tuncarp', cls: 'finale', title: `<span class="fx" data-t="Thank you for 2026,"><b>Thank you for 2026,</b></span><br><span class="fx name" data-t="Valtech UAE!"><b>Valtech UAE!</b></span>`, body: 'For your trust, collaboration and support this year. We loved building with you, and we wish you a joyful holiday season and a bright 2027.', media: videoMedia(), extra: powerList(), go: 'Play again ↻', alt: 'Keep exploring', wide: true });
    await wait(500); done($('#opener'));
    ['#opener .thx', '#thxGo', '#thxAlt', '#thxMedia', '#thxExtra'].forEach(s => off(`end card ${s}`, R($(s))));
    Array.from(document.querySelectorAll('#thxExtra .pu-chip')).forEach((el, k) => off(`end card power-up ${k}`, R(el)));
    gap(R($('#thxBody')), R($('#opener .thx-btns')), 'end card text', 'buttons', 6); scr('end card');
    $('#thxAlt').click(); await p; }

  // 7. dialogue with both portraits
  { const p = say([L('rio', 'Off you go. I\'ll be here, supervising. This line is a little longer to test wrapping on small screens.')], { duo: true });
    await wait(200); done(); const box = R($('#dbox')); off('dialogue box', box);
    const dl = R($('#duoL')), dr = R($('#duoR')); off('Crystal portrait', dl, 40); off('Chris portrait', dr, 40);
    scr('dialogue');
    advance(); advance(); await wait(150); advance(); await p; }

  // 8. HUD
  off('clock', R($('#clock'))); off('mute', R($('#mute')));
  return { size: `${W}x${H}`, issues };
};
