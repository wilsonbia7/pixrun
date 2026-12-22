/* ===== V33 · the fight's screen and hands. Left thumb: a stick that is born where the finger lands and never has to be lifted.
   Right thumb: strike (hold to chain), roll, three skills, the wrath. SAVE.fg.auto: one finger, the hero strikes by himself when near.
   ASSET SLOT (fight HUD): FGB button places, skIcon the skills' drawings ===== */
const FGI = { p: {}, joy: null, press: {} };
const FGB = () => { const b = H - 74, r = W - 56, L = [{ id: 'atk', x: r, y: b, r: 35 }, { id: 'roll', x: r - 68, y: b + 22, r: 25 }, { id: 'sk0', x: r - 74, y: b - 38, r: 22 }, { id: 'sk1', x: r - 38, y: b - 74, r: 22 }, { id: 'sk2', x: r + 14, y: b - 82, r: 22 }]; if (FH.rage >= 100) L.push({ id: 'ult', x: r - 74, y: b - 104, r: 27 }); return L; };
const fgCtl = () => FG.on && STATE === 'run' && FG.ph === 'fight';
function fgDownEv(e) {
  if (!FG.on || STATE !== 'run') return false; const p = toCanvas(e); audioInit();
  for (let i = BTNS.length - 1; i >= 0; i--) { const b = BTNS[i]; if (b.fg && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { onButton(b.id); return true; } }   // the last drawn lies on top: a backdrop never swallows what stands on it
  if (FG.ph === 'in') { FG.skip = true; return true; } if (FG.ph !== 'fight') return true;
  let q = null, d = 1e9; for (const b of FGB()) { const l = Math.hypot(p.x - b.x, p.y - b.y) - b.r; if (l < 9 && l < d) { d = l; q = b.id; } }
  const f = { role: q || (p.x < W * 0.56 || SAVE.fg && SAVE.fg.auto ? 'joy' : 'free'), x0: p.x, y0: p.y, x: p.x, y: p.y, t: performance.now() }; if (f.role === 'joy' && FGI.joy) f.role = 'free'; FGI.p[e.pointerId] = f; const I = FG.inp;
  if (f.role === 'joy') FGI.joy = f; else if (f.role === 'atk') { I.atk = true; I.buf = 'atk'; I.bufT = 0.3; } else if (f.role !== 'free') { I.buf = f.role; I.bufT = 0.32; } if (q) { FGI.press[q] = 1; buzz(8); } return true;
}
function fgMoveEv(e) { const f = FGI.p[e.pointerId]; if (!f) return false; const p = toCanvas(e); f.x = p.x; f.y = p.y; if (f.role === 'joy') { const dx = f.x - f.x0, dy = f.y - f.y0, d = Math.hypot(dx, dy), m = 38; if (d > m) { f.x0 += dx * (1 - m / d); f.y0 += dy * (1 - m / d); } } return true; }
function fgUpEv(e) {
  const f = FGI.p[e.pointerId]; if (!f) return false; delete FGI.p[e.pointerId]; const I = FG.inp; if (f.role === 'joy') { FGI.joy = null; if (SAVE.fg && SAVE.fg.auto && performance.now() - f.t < 180 && Math.hypot(f.x - f.x0, f.y - f.y0) < 8) { I.buf = 'roll'; I.bufT = 0.3; } } if (f.role === 'atk') I.atk = Object.values(FGI.p).some((q) => q.role === 'atk');
  if (f.role === 'free') { const dx = f.x - f.x0, dy = f.y - f.y0; if (Math.hypot(dx, dy) > 22) { I.buf = 'roll'; I.bufT = 0.3; I.fl = [dx, dy, 0.3]; } else { I.buf = 'atk'; I.bufT = 0.3; } } return true;
}
for (const [n, f] of [['pointerdown', fgDownEv], ['pointermove', fgMoveEv], ['pointerup', fgUpEv], ['pointercancel', fgUpEv]]) window.addEventListener(n, (e) => { if (e.target !== cvs) return; if (f(e)) { e.preventDefault(); e.stopImmediatePropagation(); if (n === 'pointerdown') try { cvs.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } } }, true);
const FGK = {};
window.addEventListener('keydown', (e) => { if (!fgCtl()) return; const k = e.key.toLowerCase(); if (k === 'p' || k === 'escape') return; FGK[k] = true; const I = FG.inp; if (!e.repeat) { if (k === 'j' || k === ' ' || k === 'enter') { I.atk = true; I.buf = 'atk'; I.bufT = 0.3; } if (k === 'k' || k === 'shift') { I.buf = 'roll'; I.bufT = 0.3; } if (k === '1' || k === '2' || k === '3') { I.buf = 'sk' + (+k - 1); I.bufT = 0.3; } if (k === 'r' || k === '4') { I.buf = 'ult'; I.bufT = 0.3; } } e.preventDefault(); e.stopImmediatePropagation(); }, true);
window.addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); FGK[k] = false; if (k === 'j' || k === ' ' || k === 'enter') FG.inp.atk = false; }, true);
function fgInput(dt) {
  const I = FG.inp; I.mx = I.my = 0; for (const k in FGI.press) if ((FGI.press[k] -= dt * 5) <= 0) delete FGI.press[k];
  const J = FGI.joy; if (J) { const dx = J.x - J.x0, dy = J.y - J.y0, d = Math.hypot(dx, dy); if (d > 5) { const m = Math.min(1, (d - 5) / 22) / d; I.mx = dx * m; I.my = dy * m; } }
  const kx = (FGK.d || FGK.arrowright ? 1 : 0) - (FGK.a || FGK.arrowleft ? 1 : 0), ky = (FGK.s || FGK.arrowdown ? 1 : 0) - (FGK.w || FGK.arrowup ? 1 : 0); if (kx || ky) { const l = Math.hypot(kx, ky); I.mx = kx / l; I.my = ky / l; }
  if (I.fl) { I.fl[2] -= dt; if (I.fl[2] <= 0) I.fl = null; else if (I.buf === 'roll') { const l = Math.hypot(I.fl[0], I.fl[1]); I.mx = I.fl[0] / l; I.my = I.fl[1] / l; } }
  I.auto = !!(SAVE.fg && SAVE.fg.auto); if (ARN.auto || window.__fgBot !== undefined) fgBot(dt);
}
function fgAutoSwing() { const t = fgTarget(FH.wp.r); if (!t) return false; const d = D2(FH.x, FH.z, t.x, t.z) - (t.r || 0.5); return d < FH.wp.r * 0.85 && (FG.inp.mg < 0.5 || FH.mg < 0.5 || ARN.auto); }
// the player the tests use: walks to its target, leaves marked ground, rolls through what it cannot leave. __fgBot 0..1 = how good it is
function fgSteer(x, z, m) { const I = FG.inp, c = FG.cam.a, d = Math.hypot(x, z) || 1; I.mx = (x * Math.cos(c) - z * Math.sin(c)) / d * m; I.my = (x * Math.sin(c) + z * Math.cos(c)) / d * m; }
function fgBot(dt) {
  const h = FH, I = FG.inp, sk = window.__fgBot === undefined ? 0.8 : +window.__fgBot; let ax = 0, az = 0, roll = false; FG.bt = (FG.bt || 0) - dt;
  if (FG.bt <= 0) { FG.bt = 0.35; FG.bOk = Math.random() < 0.35 + 0.65 * sk; }
  if (FG.bOk) for (const v of FG.tl) { const s = v.s, left = v.T - v.t; if (left > 1.6 || s.c) continue; const dx = h.x - s.x, dz = h.z - s.z, d = Math.hypot(dx, dz) || 0.01; let ins = false, ex = 0, ez = 0; if (v.k === 2) { ins = inL(s.x, s.z, s.a, s.len, s.w + 0.7); const q = dx * Math.cos(s.a) - dz * Math.sin(s.a), g = q >= 0 ? 1 : -1; ex = Math.cos(s.a) * g; ez = -Math.sin(s.a) * g; } else if (v.k === 1) { const b = angD(Math.atan2(dx, dz), s.a); ins = d < s.r + 0.4 && d > (s.ri || 0) - 0.3 && Math.abs(b) < s.h + 0.3; const g = b >= 0 ? 1 : -1, w = Math.atan2(dx, dz); ex = Math.cos(w) * g; ez = -Math.sin(w) * g; if (d > s.r * 0.7) { ex = dx / d; ez = dz / d; } } else { ins = d < s.r + 0.5 && d > (s.ri || 0) - 0.4; const g = s.ri && d < (s.r + s.ri) / 2 ? -1 : 1; ex = dx / d * g; ez = dz / d * g; } if (ins) { ax += ex; az += ez; if (left < 0.16) roll = true; } }
  if (FG.bOk) for (const q of FG.haz) { if (q.ring && !q.sn) { /* rings: roll when they arrive */ } if (q.shot && D2(q.x, q.z, h.x, h.z) < 2.2 && Math.abs(angD(dirH(q.x, q.z), q.a)) < 0.6) roll = true; }
  const t = fgTarget(6) || FB, d = D2(h.x, h.z, t.x, t.z) - (t.r || 0.5), rg = h.wp.far ? 7 : h.wp.r * 0.6; if (Math.hypot(ax, az) > 0.05) fgSteer(ax, az, 1); else if (d > rg) fgSteer(t.x - h.x, t.z - h.z, 1); else if (d < rg * 0.3) fgSteer(h.x - t.x, h.z - t.z, 0.6); else I.mx = I.my = 0;
  if (roll && h.rollN > 0 && !(I.bufT > 0)) { I.buf = 'roll'; I.bufT = 0.2; } else if (!(I.bufT > 0) && Math.hypot(ax, az) < 0.05) { if (h.rage >= 100) { I.buf = 'ult'; I.bufT = 0.2; } else for (let i = 0; i < 3; i++) if (h.cd[i] <= 0 && skSlots()[i] && d < 6 && (skSlots()[i] !== 'sifa' || h.hp < h.max * 0.55)) { I.buf = 'sk' + i; I.bufT = 0.2; break; } }
  I.atk = d < h.wp.r * 0.9 && Math.hypot(ax, az) < 0.05;
}
// ---------- drawing ----------
function rr(x, y, w, h, r, g) { g = g || ctx; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function barU(x, y, w, h, k, lag, c0, c1, o) {   // a bar with a slanted end, its lost part draining white
  const s = h * 0.5, P = (a, b) => { ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.lineTo(b - s, y + h); ctx.lineTo(a - s, y + h); ctx.closePath(); };
  ctx.fillStyle = 'rgba(10,6,14,0.78)'; ctx.beginPath(); ctx.moveTo(x - 1.5, y - 1.5); ctx.lineTo(x + w + 2, y - 1.5); ctx.lineTo(x + w + 1 - s, y + h + 1.5); ctx.lineTo(x - s - 2.5, y + h + 1.5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = o || 'rgba(214,176,106,0.65)'; ctx.lineWidth = 0.8; ctx.stroke();
  if (lag > k) { P(x + w * k, x + w * lag); ctx.fillStyle = '#fff0d0'; ctx.fill(); } if (k > 0.002) { P(x, x + w * k); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * k, y); ctx.lineTo(x + w * k - s * 0.35, y + h * 0.35); ctx.lineTo(x - s * 0.35, y + h * 0.35); ctx.closePath(); ctx.fill(); }
}
function udisc(x, y, r, c0, c1, rim) { const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.beginPath(); ctx.arc(x, y, r, 0, PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(1, r * 0.075); ctx.strokeStyle = rim || '#d6b06a'; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * 0.9, 0, PI * 2); ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.stroke(); }
// the skills' drawings, in a −1..1 box
const SKI = {
  gok(g) { g.moveTo(0, 0.75); g.lineTo(-0.28, 0.2); g.lineTo(-0.1, 0.2); g.lineTo(-0.1, -0.75); g.lineTo(0.1, -0.75); g.lineTo(0.1, 0.2); g.lineTo(0.28, 0.2); g.closePath(); for (const s of [-1, 1]) { g.moveTo(s * 0.35, 0.72); g.lineTo(s * 0.8, 0.35); g.lineTo(s * 0.62, 0.78); g.closePath(); } },
  kasirga(g) { for (let i = 0; i < 3; i++) { const a = i * 2.094; g.moveTo(Math.cos(a) * 0.15, Math.sin(a) * 0.15); g.quadraticCurveTo(Math.cos(a + 0.5) * 0.9, Math.sin(a + 0.5) * 0.9, Math.cos(a + 1.5) * 0.85, Math.sin(a + 1.5) * 0.85); g.quadraticCurveTo(Math.cos(a + 0.8) * 0.55, Math.sin(a + 0.8) * 0.55, Math.cos(a) * 0.15, Math.sin(a) * 0.15); } },
  ok(g) { for (const [x, y] of [[-0.45, -0.1], [0, 0.25], [0.45, -0.1]]) { g.rect(x - 0.05, y - 0.7, 0.1, 0.8); g.moveTo(x - 0.17, y + 0.08); g.lineTo(x + 0.17, y + 0.08); g.lineTo(x, y + 0.45); g.closePath(); } },
  kurt(g) { g.moveTo(-0.75, -0.7); g.lineTo(-0.3, -0.38); g.lineTo(0.3, -0.38); g.lineTo(0.75, -0.7); g.lineTo(0.66, 0.05); g.lineTo(0.28, 0.32); g.lineTo(0.14, 0.75); g.lineTo(-0.14, 0.75); g.lineTo(-0.28, 0.32); g.lineTo(-0.66, 0.05); g.closePath(); g.moveTo(-0.42, -0.08); g.lineTo(-0.16, 0.1); g.lineTo(-0.42, 0.12); g.closePath(); g.moveTo(0.42, -0.08); g.lineTo(0.42, 0.12); g.lineTo(0.16, 0.1); g.closePath(); },
  ates(g) { g.moveTo(0, -0.85); g.quadraticCurveTo(0.75, -0.1, 0.55, 0.4); g.quadraticCurveTo(0.35, 0.8, 0, 0.8); g.quadraticCurveTo(-0.55, 0.75, -0.58, 0.25); g.quadraticCurveTo(-0.55, -0.1, -0.25, -0.3); g.quadraticCurveTo(-0.2, 0, -0.02, 0.05); g.quadraticCurveTo(0.12, -0.4, 0, -0.85); g.closePath(); },
  buz(g) { for (let i = 0; i < 6; i++) { const a = i * PI / 3, c = Math.cos(a), s = Math.sin(a), P = (r, w) => g.lineTo(c * r - s * w, s * r + c * w); g.moveTo(0, 0); P(0.4, 0.07); P(0.55, 0.3); P(0.62, 0.22); P(0.55, 0.06); P(0.85, 0); P(0.55, -0.06); P(0.62, -0.22); P(0.55, -0.3); P(0.4, -0.07); g.closePath(); } },
  simsek(g) { g.moveTo(0.22, -0.85); g.lineTo(-0.5, 0.1); g.lineTo(-0.06, 0.1); g.lineTo(-0.25, 0.85); g.lineTo(0.52, -0.18); g.lineTo(0.08, -0.18); g.closePath(); },
  kalkan(g) { g.moveTo(0, -0.8); g.lineTo(0.66, -0.55); g.quadraticCurveTo(0.7, 0.35, 0, 0.85); g.quadraticCurveTo(-0.7, 0.35, -0.66, -0.55); g.closePath(); g.moveTo(0, -0.5); g.lineTo(-0.12, -0.08); g.lineTo(-0.4, 0); g.lineTo(-0.12, 0.1); g.lineTo(0, 0.5); g.lineTo(0.12, 0.1); g.lineTo(0.4, 0); g.lineTo(0.12, -0.08); g.closePath(); },
  sifa(g) { g.moveTo(0, 0.8); g.bezierCurveTo(-1.2, -0.05, -0.55, -0.85, 0, -0.32); g.bezierCurveTo(0.55, -0.85, 1.2, -0.05, 0, 0.8); g.closePath(); },
  atk(g) { g.moveTo(0.8, -0.82); g.lineTo(0.72, -0.42); g.lineTo(-0.2, 0.42); g.lineTo(-0.42, 0.2); g.lineTo(0.42, -0.74); g.closePath(); g.moveTo(-0.6, 0.1); g.lineTo(-0.1, 0.6); g.lineTo(-0.22, 0.72); g.lineTo(-0.42, 0.56); g.lineTo(-0.7, 0.84); g.lineTo(-0.84, 0.7); g.lineTo(-0.56, 0.42); g.lineTo(-0.72, 0.22); g.closePath(); },
  roll(g) { g.arc(0, 0, 0.72, 0.5, 4.9); g.arc(0, 0, 0.46, 4.9, 0.5, true); g.closePath(); g.moveTo(0.02, -0.98); g.lineTo(0.62, -0.6); g.lineTo(0.06, -0.2); g.closePath(); },
  ult(g) { for (let i = 0; i < 16; i++) { const a = i * PI / 8 - PI / 2, r = i % 2 ? 0.42 : 0.92; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.moveTo(0.24, 0); g.arc(0, 0, 0.24, 0, PI * 2, true); }
};
function skIcon(id, x, y, r, col, sh) { const g = ctx; g.save(); g.translate(x, y); g.scale(r, r); if (sh !== false) { g.save(); g.translate(0.05, 0.09); g.beginPath(); SKI[id](g); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fill('evenodd'); g.restore(); } g.beginPath(); SKI[id](g); g.fillStyle = col; g.fill('evenodd'); g.restore(); }
function fgHud(dt) {
  if (STATE !== 'run' && STATE !== 'count' && STATE !== 'pause') return; const h = FH, B = FB, D = B.D;
  const low = h.hp < h.max * 0.3 && FG.ph === 'fight' ? 0.25 + 0.12 * Math.sin(time * 5) : 0, vg = Math.max(low, FG.flashT > 0 ? FG.flashT : 0); if (vg > 0) { const k = fxc.width, m = fxc.height, g = fxg.createRadialGradient(k / 2, m / 2, m * 0.26, k / 2, m / 2, m * 0.62); g.addColorStop(0, 'rgba(180,10,20,0)'); g.addColorStop(1, 'rgba(180,10,20,' + Math.min(0.75, vg * 1.5) + ')'); fxg.fillStyle = g; fxg.fillRect(0, 0, k, m); }
  if (FG.ph === 'in') { fgIntroHud(); return; }
  fgNums(); if (FG.ph === 'loot') { if (typeof gsLootDraw === 'function') gsLootDraw(dt); return; } if (FG.ph !== 'fight') return;
  // the boss
  const bw = W - 92, bx = 46, by = 34; ut(D.n, W / 2, by - 19, 14, '#f8e6bc', 'c', true, true); { const w = uiW(D.n, 14, true) / 2 + 8; ut('SV ' + B.L, W / 2 + w, by - 16, 11, B.L > fgMyLv() + 3 ? '#ff7a5a' : '#d8c8a0', 'l', true); if (ARN.diff) ut(ARN_DIFF[ARN.diff].n, W / 2 - w, by - 15, 9.5, ARN.diff > 1 ? '#ffd84a' : '#ff9a6a', 'r', true); }
  barU(bx, by, bw, 9, B.hp / B.max, B.lag / B.max, B.guard > 0 ? '#c8c8d8' : B.ph === 3 ? '#ff5a30' : '#e84a44', B.guard > 0 ? '#6a6a80' : B.ph === 3 ? '#a81a0c' : '#8a1420'); ctx.fillStyle = 'rgba(12,8,16,0.85)'; for (const k of [0.33, 0.66]) ctx.fillRect(bx + bw * k - 1.6, by, 1.4, 9);
  const sk = clamp(B.stg / B.stgM, 0, 1); barU(bx + 14, by + 13.5, bw - 28, 4, sk, 0, B.brk > 0 ? '#fff6c0' : '#ffe08a', B.brk > 0 ? '#ffc030' : '#c8862a', 'rgba(214,176,106,0.4)'); if (B.brk > 0 && Math.floor(time * 6) % 2) ut('SAVUNMASIZ!', W / 2, by + 22, 11, '#ffe08a', 'c', true, true);
  if (B.bar !== null && B.bar !== undefined) { barU(W / 2 - 60, by + 38, 120, 7, B.bar, 0, '#ffe08a', '#ff8a1a'); }
  if (FG.say && (FG.say.t += dt) < 1.5 && B.brk <= 0) { const u = FG.say.t, a = Math.min(1, u / 0.12, (1.5 - u) / 0.3), px = 15 + 6 * Math.max(0, 1 - u / 0.14); ctx.globalAlpha = a; ut(FG.say.n, W / 2, by + 25, px, '#ffb08a', 'c', true, true); ctx.globalAlpha = 1; }
  // the hero
  const hx_ = 16, hy = 86, hw = 112; barU(hx_ + 4, hy, hw, 9, h.hp / h.max, h.lag / h.max, h.hp < h.max * 0.3 ? '#ff6a4a' : '#8ae05a', h.hp < h.max * 0.3 ? '#a81a1a' : '#2f8a2a'); ut(fmtInt(h.hp) + ' / ' + fmtInt(h.max), hx_ + 5, hy - 10, 9, '#f4ead0', 'l', true); if (h.shield > 0) { barU(hx_ + 4, hy + 0.5, hw * clamp(h.shield / h.max, 0, 1), 3, 1, 0, '#fff4c0', '#ffc23a', 'rgba(0,0,0,0)'); }
  barU(hx_, hy + 13.5, hw - 14, 5, h.rage / 100, 0, h.rage >= 100 ? '#fff0b0' : '#ffb04a', h.rage >= 100 ? '#ffb020' : '#c0501a', 'rgba(214,176,106,0.45)'); if (h.ctr > 0) ut('KARŞI VURUŞ HAZIR', hx_, hy + 23, 9, '#8ae8ff', 'l', true);
  if (h.combo > 2) { const k = clamp(h.comboT / 0.6, 0, 1); ctx.globalAlpha = k; ut(String(h.combo), W - 18, 80, 24, '#ffe08a', 'r', true, true); ut('VURUŞ', W - 18, 100, 9, '#f4ead0', 'r', true); ctx.globalAlpha = 1; }
  if (FG.t < 9 && D.hint && ((SAVE.fg || {}).h || 0) < 40) { ctx.globalAlpha = Math.min(1, (9 - FG.t)); ut(D.hint, W / 2, 118, 11, '#ffe8b0', 'c', true); ctx.globalAlpha = 1; }
  // pause
  { const x = W - 30, y = 10; ctx.globalAlpha = 0.8; udisc(x + 10, y + 10, 11, '#3a3244', '#1a1422'); ctx.fillStyle = '#f4ead0'; ctx.fillRect(x + 6.3, y + 5.5, 2.4, 9); ctx.fillRect(x + 11.2, y + 5.5, 2.4, 9); ctx.globalAlpha = 1; BTNS.push({ x: x - 8, y: y - 8, w: 38, h: 38, id: 'pause', fg: true }); }
  if (ARN.auto) return;
  // the stick
  const J = FGI.joy; { const x = J ? J.x0 : 72, y = J ? J.y0 : H - 88; ctx.globalAlpha = J ? 0.6 : 0.28; ctx.beginPath(); ctx.arc(x, y, 38, 0, PI * 2); ctx.fillStyle = 'rgba(20,14,28,0.5)'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#d6b06a'; ctx.stroke(); const dx = J ? J.x - x : 0, dy = J ? J.y - y : 0; udisc(x + dx, y + dy, 17, '#8a7a5a', '#3a3028'); ctx.globalAlpha = 1; }
  for (const b of FGB()) {
    const p = FGI.press[b.id] || 0, r = b.r * (1 - 0.1 * p); ctx.globalAlpha = 0.92;
    if (b.id === 'atk') { udisc(b.x, b.y, r, '#c8463a', '#5a1418', '#f0c878'); skIcon('atk', b.x, b.y, r * 0.58, '#fff0d0'); const n = h.wp.st.length; for (let i = 0; i < n; i++) { const a = PI * 0.75 + (i / Math.max(1, n - 1)) * PI * 0.5 - PI / 4 + PI * 0.5; ctx.beginPath(); ctx.arc(b.x + Math.cos(a - PI / 2) * (r + 6), b.y + Math.sin(a - PI / 2) * (r + 6), 2, 0, PI * 2); ctx.fillStyle = h.cmbT > -0.05 && i <= h.step || h.st === 'atk' && i <= h.step ? '#ffe08a' : 'rgba(20,12,20,0.7)'; ctx.fill(); } }
    else if (b.id === 'roll') { udisc(b.x, b.y, r, h.rollN ? '#4a6a8a' : '#34343e', h.rollN ? '#16283c' : '#18161e'); skIcon('roll', b.x, b.y, r * 0.55, h.rollN ? '#e8f4ff' : '#8a8a94'); for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(b.x - 5 + i * 10, b.y + r + 4.5, 2.3, 0, PI * 2); ctx.fillStyle = i < h.rollN ? '#9ae0ff' : 'rgba(20,14,28,0.8)'; ctx.fill(); } }
    else if (b.id === 'ult') { const q = 1 + 0.06 * Math.sin(time * 9); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(b.x, b.y, r * 1.35 * q, 0, PI * 2); ctx.fillStyle = '#ffc23a'; ctx.fill(); ctx.globalAlpha = 1; udisc(b.x, b.y, r * q, '#ffe08a', '#b8641a', '#fff4d0'); skIcon('ult', b.x, b.y, r * 0.7, '#fffbe8'); }
    else { const i = +b.id[2], id = skSlots()[i]; if (!id) { ctx.globalAlpha = 0.4; udisc(b.x, b.y, r, '#2a2630', '#16121c', '#6a6050'); ctx.globalAlpha = 1; continue; } const S = SKD[id], cd = h.cd[i], k = cd > 0 ? clamp(cd / h.cdM[i], 0, 1) : 0; udisc(b.x, b.y, r, k ? '#4a4450' : S.c[1], k ? '#221c28' : '#1c1424'); skIcon(id, b.x, b.y, r * 0.58, k ? '#9a94a0' : S.c[0]); if (k) { ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.arc(b.x, b.y, r * 0.95, -PI / 2, -PI / 2 + PI * 2 * k); ctx.closePath(); ctx.fillStyle = 'rgba(8,4,12,0.6)'; ctx.fill(); ut(String(Math.ceil(cd)), b.x, b.y - 6, 15, '#fff4d8', 'c', true, true); } }
    ctx.globalAlpha = 1;
  }
}
function fgMyLv() { return typeof gsLv === 'function' ? gsLv() : 1; }
function fgNums() {   // the numbers rise from where the blow landed (device pixels)
  if (STATE === 'pause' || STATE === 'revive' || STATE === 'over') return;
  const k = fxc.width / W; for (const n of FG.num) { const s = toScreen(n.x + n.vx * n.t, n.y + 1.7 * (1 - Math.pow(1 - Math.min(1, n.t / 0.6), 2)), n.z); if (!s || s[2] < 0.5) continue; const u = n.t / n.T, pop = n.t < 0.09 ? 1.6 - 0.6 * n.t / 0.09 : 1, px = 15 * n.k * pop * k; fxg.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; fxg.font = uiFont(px, true); fxg.textAlign = 'center'; fxg.textBaseline = 'middle'; fxg.lineJoin = 'round'; const w = fxg.measureText(n.s).width / 2 + 4 * k, x = clamp(s[0] * k, w, fxc.width - w), y = s[1] * k; fxg.lineWidth = px * 0.22; fxg.strokeStyle = 'rgba(18,8,16,0.9)'; fxg.strokeText(n.s, x, y); fxg.fillStyle = n.c; fxg.fillText(n.s, x, y); } fxg.globalAlpha = 1;
}
function fgIntroHud() {
  const c = FG.cin, b = Math.min(1, c / 0.3, Math.max(0, (FG_IN - c) / 0.35)), h = Math.round(H * 0.1 * b); ctx.fillStyle = '#07050b'; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h);
  if (c > 1.3) { const a = Math.min(1, (c - 1.3) / 0.2, Math.max(0, (FG_IN - c) / 0.3)), D = FB.D, px = Math.min(34, 34 * (W - 50) / uiW(D.n, 34, true)); ctx.globalAlpha = a; const y = H * 0.71; const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(8,5,12,0)'); g.addColorStop(0.5, 'rgba(8,5,12,0.75)'); g.addColorStop(1, 'rgba(8,5,12,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 20, W, 82); ut(D.n, W / 2, y, px * (1 + 0.5 * Math.max(0, 1 - (c - 1.3) / 0.15)), '#ffe2b0', 'c', true, true); ut('SEVİYE ' + FB.L + (ARN.diff ? '  ·  ' + ARN_DIFF[ARN.diff].n : ''), W / 2, y + 34, 11, '#e8c890', 'c', true); ut(D.hint || '', W / 2, y + 49, 10, '#c8bcd0', 'c', true); ctx.globalAlpha = 1; } else ut('GEÇMEK İÇİN DOKUN', W / 2, H - h * 0.5 - 3, 9, 'rgba(255,240,210,0.6)', 'c');
}
