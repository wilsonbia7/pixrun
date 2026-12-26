// the fight with one thumb: node swipe.js <build> <boss,boss…> [seconds] : real touches (down, move, up) on the canvas; a swipe out of every warning, taps between.
// STAT=1: blows taken / times used for every attack, swiping only.
// Prints for each boss: blows taken by the thumb that swipes, by one that only taps, and the damage dealt. The swiper must take far fewer.
const { open, errors } = require('./lib'); const LI = { tg: 0, evren: 1, albasti: 1, karakus: 2, yelbegen: 3, atesdevi: 4, elci: 5, buzcan: 6, kumcin: 7, golge: 3, kokboz: 8 };
(async () => {
  const [, , B, L, T] = process.argv, { page, logs, close } = await open(B, { dpr: 1, w: 360, h: 675 }); let bad = 0; await page.evaluate(() => { window.requestAnimationFrame = () => 0; PIXRUN.start(); });
  for (const k of L.split(',')) {
    const r = await page.evaluate(({ k, li, sec, stat }) => {
      const X = window.__px(), E = window.__ev, c = document.querySelector('#c'), R = c.getBoundingClientRect(), out = []; let id = 10;
      const pe = (t, x, y) => c.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: R.left + x, clientY: R.top + y, bubbles: true, pointerType: 'touch' }));
      window.__swB = window.__swB || E(`(() => { let hold = 0; return () => { const h = FH; hold--; if (FG.ph !== 'fight' || h.dead) return 0; let ax = 0, az = 0, go = 0;
        for (const v of FG.tl) { const s = v.s, left = v.T - v.t; if (left > 0.26 || s.c) continue; const dx = h.x - s.x, dz = h.z - s.z, d = Math.hypot(dx, dz) || 0.01; let ins, ex, ez;
          if (v.k === 2) { ins = inL(s.x, s.z, s.a, s.len, s.w + 0.7); const q = dx * Math.cos(s.a) - dz * Math.sin(s.a), g = q >= 0 ? 1 : -1; ex = Math.cos(s.a) * g; ez = -Math.sin(s.a) * g; }
          else if (v.k === 1) { const b = angD(Math.atan2(dx, dz), s.a), g = b >= 0 ? 1 : -1, w = Math.atan2(dx, dz); ins = d < s.r + 0.4 && d > (s.ri || 0) - 0.3 && Math.abs(b) < s.h + 0.3; ex = Math.cos(w) * g; ez = -Math.sin(w) * g; if (d > s.r * 0.7) { ex = dx / d; ez = dz / d; } }
          else { ins = d < s.r + 0.5 && d > (s.ri || 0) - 0.4; const g = s.ri && d < (s.r + s.ri) / 2 ? -1 : 1; ex = dx / d * g; ez = dz / d * g; } if (ins) { ax += ex; az += ez; go = 1; } }
        if (!go) for (const q of FG.haz) if ((q.shot && D2(q.x, q.z, h.x, h.z) < 2.4) || (q.ring && !q.sn && Math.abs(D2(q.x, q.z, h.x, h.z) - q.r - 0.9) < 0.9)) { ax = -(h.z - q.z); az = h.x - q.x; go = 1; }
        if (!go) for (const q of FG.haz) if (q.b && q.b.on !== false && D2(q.b.x, q.b.z, h.x, h.z) < q.b.len + 0.5) { const w = Math.atan2(h.x - q.b.x, h.z - q.b.z), e = angD(w, q.b.a), D = Math.max(1, D2(q.b.x, q.b.z, h.x, h.z)); if (Math.abs(e) < (q.b.h || 0.08) + 0.9 / D + 0.12) { const g = e >= 0 ? -1 : 1; ax = Math.cos(w) * g; az = -Math.sin(w) * g; go = 1; } }
        if (!go) for (const m of FG.mins) if (!m.dead && D2(m.x, m.z, h.x, h.z) < 1.9) { ax = -(h.z - m.z); az = h.x - m.x; go = 1; }
        if (!go || hold > 0) return 0; hold = 14; if (Math.hypot(ax, az) < 0.01) ax = 1; const a = FG.cam.a; return [ax * Math.cos(a) - az * Math.sin(a), ax * Math.sin(a) + az * Math.cos(a)]; }; })()`);
      for (const mode of stat ? [1] : [1, 0]) { const U = {}; let cur = null;
        if (E('FG.on')) E('arnEnd(true)'); PIXRUN.god(true); PIXRUN.jump(li * E('WORLD_LEN') + 500); for (let i = 0; i < 5; i++) X.update(1 / 60); PIXRUN.fight(k, 0); for (let i = 0; i < 400 && E('FG.ph') !== 'fight'; i++) X.update(1 / 60);
        PIXRUN.god(false); E("ARN.auto = false; delete window.__fgBot; FH.max = FH.hp = 1e7; FB.hp = FB.max = 1e7; ARN.taken = 0; window.__n = 0;"); let hp = E('FH.hp'), hits = 0, big = 0, sw = 0, last = -99;
        for (let i = 0; i < sec * 60; i++) { X.update(1 / 60); E('fgCamera(1/60)'); const n = E('FH.hp'); const id_ = E('FB.cur && FB.cur.id') || '-'; if (id_ !== cur) { cur = id_; (U[cur] = U[cur] || [0, 0])[0]++; } if (n < hp - 1 && i - last > 12) { hits++; last = i; U[cur][1]++; } hp = n; if (E('STATE') !== 'run') { out.push('STATE ' + E('STATE')); break; }
          const d = mode ? window.__swB() : 0; if (d) { sw++; id++; const l = Math.hypot(d[0], d[1]); pe('pointerdown', 180, 420); for (let j = 1; j <= 4; j++) pe('pointermove', 180 + d[0] / l * 13 * j, 420 + d[1] / l * 13 * j); pe('pointerup', 180 + d[0] / l * 52, 420 + d[1] / l * 52); }
          else if (i % 50 === 20) { id++; pe('pointerdown', 180, 420); pe('pointerup', 180, 420); } }
        if (stat) return U; out.push([hits, sw, Math.round(1e7 - E('FB.hp'))]);
      } return out; }, { k, li: LI[k], sec: +(T || 30), stat: !!process.env.STAT });
    if (process.env.STAT) { console.log(k, Object.entries(r).map(([a, q]) => a + ' ' + q[1] + '/' + q[0]).join('  ')); continue; }
    const ok = Array.isArray(r[0]) && Array.isArray(r[1]) && r[0][0] <= Math.max(2, r[1][0] * 0.6) && r[0][2] > 0; if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', k, 'swipe: hits', r[0][0], 'swipes', r[0][1], 'dealt', r[0][2], '| tap only: hits', r[1] && r[1][0], 'dealt', r[1] && r[1][2], typeof r[0] === 'string' ? r : '');
  }
  const e = errors(logs); if (e.length) { bad++; console.log(e.slice(0, 5)); } console.log(bad ? 'BAD ' + bad : 'ok'); await close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('FAIL', e.message.slice(0, 700)); process.exit(1); });
