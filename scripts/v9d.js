/* ===== V9-D · SES: dünya ortamları, adım sesleri, eksik efektler, arayüz sesleri, karışım =====
   Ambience: every world has a bed (looped noise through its own filter, breathing with a slow LFO; the crystal core adds a low hum)
   and its own random events (forest birds and leaves, swamp frogs and bubbles, distant tower bells and ratchets, crystal chimes,
   embers and lava, cave drips and chains, glacier gusts and ice, desert sand gusts and a camel bell). Two beds crossfade when the
   world changes; the menu hears the forest softly; a realm halves it; death fades it out.
   Footsteps follow the hero's stride (PL.anim: a foot lands every half turn) and the ground under it: the forest's stone road,
   boardwalk and ford, the swamp's mud, the tower's brass-studded stone, crystal, ash, the underworld's rock, snow, sand, and the
   hollow sound of a roof or a platform. A landing is a louder step.
   Mixing: the music goes through a ducking gain (the big sounds push it down for a moment) and the whole mix through a soft
   compressor, so piled-up sounds do not clip. New sounds: crystalspikes (was called, never made), buy, deny, equip, tab,
   mission, ach.
   ASSET SLOT (sound): AMB_W (beds), AMB_EV (events), STEPS (footsteps), DUCK (what ducks the music) ===== */

/* ---- the mix: a ducking gain on the music, a compressor on everything ---- */
function audioInit() {
  const had = !!AU.ac;
  audioInit__v9d();
  if (had || !AU.ac || AU._duck) return;
  try {
    const ac = AU.ac, d = ac.createGain();
    AU.music.disconnect(); AU.music.connect(d); d.connect(AU.filt); AU._duck = d;
    const c = ac.createDynamicsCompressor();
    c.threshold.value = -12; c.knee.value = 8; c.ratio.value = 4; c.attack.value = 0.004; c.release.value = 0.22;
    AU.master.disconnect(); AU.master.connect(c); c.connect(ac.destination); AU._comp = c;
  } catch (e) { /* the plain mix still plays */ }
}
const DUCK = { crash: [0.6, 0.7], km: [0.35, 0.6], revive: [0.4, 0.8], roar: [0.35, 0.6], boom: [0.35, 0.5], rumble: [0.25, 0.6], howl: [0.3, 0.9],
  kut: [0.3, 0.5], power: [0.2, 0.3], record: [0.45, 1.0], mission: [0.35, 0.7], ach: [0.35, 0.7], portal: [0.3, 0.6], buy: [0.25, 0.4] };
function sfxDuck(depth, hold) {
  const g = AU._duck && AU._duck.gain; if (!g) return;
  const t = AU.ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
  g.setTargetAtTime(1 - depth, t, 0.02); g.setTargetAtTime(1, t + hold, 0.25);
}
function sfx(name) { sfx__v9d(name); const d = DUCK[name]; if (d && AU.ac && SAVE.sfx) sfxDuck(d[0], d[1]); }

/* ---- a swelling noise (wind, gusts): noise() only decays ---- */
function swell(dur, o) {
  const ac = AU.ac; if (!ac) return;
  const t0 = o.when || ac.currentTime, s = ac.createBufferSource(); s.buffer = AU.noise; s.loop = true;
  const f = ac.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.value = o.freq || 800; f.frequency.setValueAtTime(o.freq || 800, t0); if (o.freq2) f.frequency.linearRampToValueAtTime(o.freq2, t0 + dur); f.Q.value = o.q || 1;
  const g = ac.createGain(), v = o.vol || 0.05;
  g.gain.value = 0; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + dur * (o.peak || 0.4)); g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(o.dest || AU.sfx); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.05);
}

/* ---- ambience ---- */
// bed: filter type/frequency/Q, level, LFO rate (Hz) and depth (share of the level), hum (Hz, the crystal core); ge: the events' level.
// Measured with ambOffline: every bed about 0.0017 above 200 Hz, the events about 0.001 on average (the music: 0.0095)
const AMB_W = [
  { type: 'bandpass', f: 650, q: 0.6, v: 0.0157, ge: 0.62, lfo: 0.13, dep: 0.45, ev: [['bird', 1.8], ['leaves', 6]] },
  { type: 'lowpass', f: 420, q: 0.7, v: 0.0296, ge: 1.25, lfo: 0.09, dep: 0.3, ev: [['frog', 1.3], ['bubble', 2.2], ['buzz', 7]] },
  { type: 'bandpass', f: 900, q: 0.8, v: 0.0151, ge: 1.0, lfo: 0.1, dep: 0.6, ev: [['toll', 11], ['ratchet', 3.5]] },
  { type: 'bandpass', f: 2600, q: 3, v: 0.0123, ge: 0.15, lfo: 0.2, dep: 0.4, hum: 55, ev: [['chime', 1.5]] },
  { type: 'lowpass', f: 200, q: 0.9, v: 0.0486, ge: 1.25, lfo: 0.07, dep: 0.4, ev: [['crackle', 0.8], ['lavab', 2.6]] },
  { type: 'lowpass', f: 280, q: 1.2, v: 0.0292, ge: 1.25, lfo: 0.05, dep: 0.5, ev: [['drip', 1.6], ['chain', 8], ['moan', 12]] },
  { type: 'bandpass', f: 700, q: 2.2, v: 0.0258, ge: 0.9, lfo: 0.11, dep: 0.75, sweep: true, ev: [['gust', 4.5], ['icecreak', 7]] },
  { type: 'highpass', f: 2400, q: 0.6, v: 0.005, ge: 0.45, lfo: 0.15, dep: 0.7, ev: [['sandgust', 3.8], ['camelbell', 13]] }
];
// events: (t, v, dest)
const AMB_EV = {
  bird(t, v, D) { const f = rnd(2400, 3400), n = 2 + rndi(0, 3); for (let i = 0; i < n; i++) tone(f * rnd(0.95, 1.08), 0.06, { type: 'sine', vol: 0.03 * v, slide: f * 1.3, when: t + i * rnd(0.09, 0.14), dest: D }); },
  leaves(t, v, D) { swell(0.6, { type: 'bandpass', freq: 3200, freq2: 2400, q: 1, vol: 0.03 * v, when: t, dest: D }); },
  frog(t, v, D) { const f = rnd(95, 140); for (let i = 0; i < 2 + rndi(0, 2); i++) tone(f, 0.07, { type: 'square', vol: 0.025 * v, slide: f * 0.8, when: t + i * 0.13, dest: D }); },
  bubble(t, v, D) { tone(rnd(260, 380), 0.08, { type: 'sine', vol: 0.03 * v, slide: rnd(800, 1100), when: t, dest: D }); },
  buzz(t, v, D) { const f = rnd(380, 460); tone(f, 0.9, { type: 'sawtooth', vol: 0.006 * v, slide: f * 1.06, attack: 0.3, when: t, dest: D }); },
  toll(t, v, D) { const f = pick([147, 165, 196]); mzBell(f, 3, t, 0.06 * v, D); mzBell(f * 2, 2, t, 0.02 * v, D); },
  ratchet(t, v, D) { for (let i = 0; i < 6; i++) noise(0.012, { type: 'highpass', freq: 3200, vol: 0.04 * v, when: t + i * 0.045, dest: D }); },
  chime(t, v, D) { const f = 523.25 * Math.pow(2, pick([0, 316, 498, 702, 1018, 1200]) / 1200) * pick([1, 2]); mzBell(f, 1.3, t, 0.025 * v, D); },
  crackle(t, v, D) { for (let i = 0; i < 3 + rndi(0, 4); i++) noise(0.008, { type: 'highpass', freq: 2200, vol: 0.05 * v, when: t + rnd(0, 0.25), dest: D }); },
  lavab(t, v, D) { tone(rnd(70, 90), 0.14, { type: 'sine', vol: 0.06 * v, slide: rnd(150, 190), when: t, dest: D }); noise(0.12, { type: 'lowpass', freq: 400, vol: 0.03 * v, when: t + 0.04, dest: D }); },
  drip(t, v, D) { const f = rnd(1100, 1500); tone(f, 0.05, { type: 'sine', vol: 0.04 * v, slide: f * 0.6, when: t, dest: D }); tone(f, 0.05, { type: 'sine', vol: 0.012 * v, slide: f * 0.6, when: t + 0.27, dest: D }); },
  chain(t, v, D) { for (let i = 0; i < 3; i++) { tone(rnd(2200, 2800), 0.035, { type: 'triangle', vol: 0.015 * v, when: t + i * 0.09, dest: D }); noise(0.02, { type: 'highpass', freq: 4000, vol: 0.02 * v, when: t + i * 0.09, dest: D }); } },
  moan(t, v, D) { swell(2.2, { type: 'bandpass', freq: 220, freq2: 330, q: 6, vol: 0.05 * v, when: t, dest: D }); },
  gust(t, v, D) { swell(1.6, { type: 'bandpass', freq: 450, freq2: 1300, q: 3, vol: 0.06 * v, peak: 0.5, when: t, dest: D }); },
  icecreak(t, v, D) { swell(0.5, { type: 'bandpass', freq: 380, freq2: 240, q: 9, vol: 0.05 * v, peak: 0.2, when: t, dest: D }); tone(62, 0.4, { type: 'triangle', vol: 0.03 * v, slide: 50, when: t, dest: D }); },
  sandgust(t, v, D) { swell(1.4, { type: 'highpass', freq: 3000, freq2: 4500, q: 0.7, vol: 0.04 * v, peak: 0.45, when: t, dest: D }); },
  camelbell(t, v, D) { for (let i = 0; i < 2; i++) mzBell(pick([880, 988, 1175]), 0.7, t + i * 0.32, 0.018 * v, D); }
};
const AMS = { A: null, B: null, out: null, cur: -1, lvl: -1, sw: 0 };
function ambChain() {
  const ac = AU.ac, src = ac.createBufferSource(); src.buffer = AU.noise; src.loop = true;
  const f = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), hum = ac.createOscillator(), hg = ac.createGain(), hum2 = ac.createOscillator();
  g.gain.value = 0; lg.gain.value = 0; lfo.frequency.value = 0.1; hum.type = 'sine'; hum2.type = 'sine'; hum.frequency.value = 55; hum2.frequency.value = 110.6; hg.gain.value = 0;
  src.connect(f); f.connect(g); lfo.connect(lg); lg.connect(g.gain); hum.connect(hg); hum2.connect(hg); hg.connect(AMS.out); g.connect(AMS.out);
  src.start(); lfo.start(); hum.start(); hum2.start();
  return { f, g, lg, lfo, hum, hum2, hg, W: null };
}
function ambSet(C, W, lvl, t, retype) {
  if (retype) { C.f.type = W.type; C.f.frequency.setValueAtTime(W.f, t); C.f.Q.setValueAtTime(W.q, t); C.lfo.frequency.setValueAtTime(W.lfo, t); C.W = W; }
  C.g.gain.setTargetAtTime(W.v * lvl, t, 0.7); C.lg.gain.setTargetAtTime(W.v * lvl * W.dep, t, 0.7);
  if (W.hum) { C.hum.frequency.setValueAtTime(W.hum, t); C.hum2.frequency.setValueAtTime(W.hum * 2.01, t); }
  C.hg.gain.setTargetAtTime(W.hum ? 0.008 * lvl : 0, t, 0.7);
}
function ambOff(C, t) { if (!C) return; C.g.gain.setTargetAtTime(0, t, 0.6); C.lg.gain.setTargetAtTime(0, t, 0.6); C.hg.gain.setTargetAtTime(0, t, 0.6); }
function ambWant() {
  if (!SAVE.sfx) return 0;
  const run = STATE === 'run' || STATE === 'count';
  return (run ? 1 : STATE === 'menu' ? 0.55 : 0) * (run && REALM.on ? 0.45 : 1);
}
function ambTick(dt) {
  const ac = AU.ac; if (!ac || ac.state !== 'running' || !AU.noise) return;
  const want = ambWant(), th = STATE === 'menu' ? 0 : clamp(curTheme | 0, 0, AMB_W.length - 1), t = ac.currentTime;
  if (!AMS.A) { if (!want) return; AMS.out = ac.createGain(); AMS.out.gain.value = 1; AMS.out.connect(AU.sfx); AMS.A = ambChain(); AMS.B = ambChain(); }
  if (th !== AMS.cur) { const o = AMS.A; AMS.A = AMS.B; AMS.B = o; ambOff(AMS.B, t); ambSet(AMS.A, AMB_W[th], want, t, true); AMS.cur = th; AMS.lvl = want; }
  else if (want !== AMS.lvl) { ambSet(AMS.A, AMB_W[th], want, t, false); AMS.lvl = want; }
  const W = AMB_W[th];
  if (W.sweep && want > 0) { AMS.sw += dt; AMS.A.f.frequency.setTargetAtTime(W.f * (1 + 0.6 * Math.sin(AMS.sw * 0.31) + 0.25 * Math.sin(AMS.sw * 0.83)), t, 0.4); }
  if (want > 0.05) for (const [k, mean] of W.ev) if (Math.random() < dt / mean) AMB_EV[k](t + 0.03, want * W.ge, AMS.out);
}
function musicTick() { musicTick__v9d(); ambTick(0.025); }

/* ---- footsteps ---- */
const STEPS = {
  stone(t, v) { noise(0.035, { type: 'bandpass', freq: 1500, q: 1.5, vol: 0.07 * v, when: t }); mzThump(t, 150, 70, 0.05, 0.06 * v, AU.sfx); },
  wood(t, v) { tone(220, 0.07, { type: 'triangle', vol: 0.07 * v, slide: 150, when: t }); noise(0.04, { type: 'bandpass', freq: 900, q: 2, vol: 0.05 * v, when: t }); },
  water(t, v) { noise(0.13, { type: 'bandpass', freq: 2300, freq2: 900, q: 1.2, vol: 0.07 * v, when: t }); },
  mud(t, v) { noise(0.11, { type: 'lowpass', freq: 650, freq2: 150, q: 1.5, vol: 0.09 * v, when: t }); tone(95, 0.08, { type: 'sine', vol: 0.04 * v, slide: 60, when: t }); },
  brass(t, v) { STEPS.stone(t, v); if (Math.random() < 0.3) tone(3200, 0.025, { type: 'triangle', vol: 0.012 * v, when: t }); },
  crystal(t, v) { noise(0.03, { type: 'bandpass', freq: 2400, q: 2, vol: 0.08 * v, when: t }); tone(rnd(2500, 2900), 0.06, { type: 'sine', vol: 0.022 * v, when: t }); },
  ash(t, v) { noise(0.05, { type: 'highpass', freq: 1900, vol: 0.05 * v, when: t }); noise(0.045, { type: 'bandpass', freq: 600, q: 1, vol: 0.05 * v, when: t + 0.01 }); },
  rock(t, v) { noise(0.05, { type: 'lowpass', freq: 900, vol: 0.08 * v, when: t }); mzThump(t, 120, 60, 0.06, 0.06 * v, AU.sfx); },
  snow(t, v) { for (let i = 0; i < 3; i++) noise(0.03, { type: 'bandpass', freq: 1800 + i * 300, q: 0.7, vol: 0.06 * v, when: t + i * 0.022 }); },
  sand(t, v) { noise(0.08, { type: 'bandpass', freq: 3600, q: 0.8, vol: 0.04 * v, when: t }); noise(0.05, { type: 'lowpass', freq: 500, vol: 0.03 * v, when: t }); },
  roof(t, v) { tone(170, 0.08, { type: 'triangle', vol: 0.07 * v, slide: 120, when: t }); noise(0.05, { type: 'lowpass', freq: 1200, vol: 0.05 * v, when: t }); }
};
const WORLD_STEP = ['stone', 'mud', 'brass', 'crystal', 'ash', 'rock', 'snow', 'sand'];
function surfaceAt() {
  if (PL.ground > 0.3) return 'roof';
  if (REALM.on) return REALM.kind === 'gold' ? 'stone' : 'rock';
  const th = curTheme | 0;
  if (th === 0) { const z = zoneAt(dist); return z === Z_BRIDGE ? 'wood' : z === Z_FORD ? 'water' : 'stone'; }
  return WORLD_STEP[th] || 'stone';
}
function footstep(kind, v) { if (!AU.ac || !SAVE.sfx) return; try { (STEPS[kind] || STEPS.stone)(AU.ac.currentTime, v); } catch (e) { /* ignore */ } }
const STEP = { i: null, t: 0, n: 0, last: '' };
function stepTick() {
  if (STATE !== 'run') { STEP.i = null; return; }
  const i = Math.floor((PL.anim - PI / 2 + 0.35) / PI);
  if (STEP.i == null || Math.abs(i - STEP.i) > 4) { STEP.i = i; return; }
  if (i === STEP.i) return;
  STEP.i = i;
  if (PL.air || RIDE.on || PL.roll > 0 || PL.dead || PL.y > PL.ground + 0.08 || time - STEP.t < 0.12) return;
  STEP.t = time; STEP.n++; STEP.last = surfaceAt(); footstep(STEP.last, 1);
}
function milestones() { milestones__v9d(); stepTick(); }
const land__v9d = SFX.land;
SFX.land = () => { land__v9d(); if (STATE === 'run' && !RIDE.on) footstep(surfaceAt(), 1.5); };

/* ---- the missing one and the interface ---- */
Object.assign(SFX, {
  // crystal spikes bursting out of the ground: a crack, a rising shard of glassy pings, a hiss
  crystalspikes() { const t = AU.ac.currentTime; noise(0.12, { type: 'highpass', freq: 2800, vol: 0.22 }); swell(0.5, { type: 'bandpass', freq: 900, freq2: 3200, q: 2, vol: 0.12, peak: 0.25 });
    [1800, 2400, 3100, 3900].forEach((f, i) => tone(f, 0.25, { type: 'sine', vol: 0.06, when: t + 0.03 + i * 0.035 })); tone(110, 0.3, { type: 'triangle', vol: 0.12, slide: 60 }); },
  buy() { const t = AU.ac.currentTime; [1975, 1568, 1318, 1975].forEach((f, i) => tone(f, 0.07, { wave: AU.p25, vol: 0.08, when: t + i * 0.055 })); mzThump(t + 0.22, 160, 80, 0.12, 0.12, AU.sfx); tone(2637, 0.18, { type: 'sine', vol: 0.05, when: t + 0.24 }); },
  deny() { const t = AU.ac.currentTime; tone(185, 0.07, { type: 'square', vol: 0.05, when: t }); tone(165, 0.1, { type: 'square', vol: 0.05, when: t + 0.09 }); },
  equip() { const t = AU.ac.currentTime; swell(0.18, { type: 'bandpass', freq: 600, freq2: 2600, q: 1.5, vol: 0.1, peak: 0.6 }); mzBell(1318.5, 0.5, t + 0.12, 0.05, AU.sfx); },
  tab() { tone(940, 0.02, { type: 'triangle', vol: 0.06 }); },
  // a daily mission done: a dombra flourish in Uşşak and a bell
  mission() { const t = AU.ac.currentTime, S = { sc: MAKAM.ussak, root: 440 };
    [0, 2, 4, 7].forEach((d, i) => mzPluck(mzF(S, d, -1), t + i * 0.08, 0.2, AU.sfx, i === 3 ? 0.75 : 0.3)); mzBell(mzF(S, 7, 0), 1, t + 0.24, 0.06, AU.sfx); },
  // an achievement: a short Hicaz call on the zurna over a kös
  ach() { const t = AU.ac.currentTime, S = { sc: MAKAM.hicaz, root: 587.33 };
    mzDrum('B', t, 0.6, AU.sfx); [0, 1, 2, 3, 4].forEach((d, i) => mzZurna(mzF(S, d, 0), i === 4 ? 0.45 : 0.07, t + i * 0.065, 0.07, AU.sfx, i ? mzF(S, d - 1, 0) : 0)); mzBell(mzF(S, 4, 0), 0.9, t + 0.27, 0.05, AU.sfx); }
});

/* ---- offline rendering for the tests: a world's ambience (bed and events) or footsteps, then the samples' measures ---- */
async function auOffline(secs, fn) {
  const sr = 22050, oc = new OfflineAudioContext(1, Math.ceil(sr * secs), sr);
  const keep = { ac: AU.ac, sfx: AU.sfx, music: AU.music, noise: AU.noise, p25: AU.p25, p12: AU.p12, mzb: AU._mzb, A: AMS.A, B: AMS.B, out: AMS.out, cur: AMS.cur, lvl: AMS.lvl };
  try {
    AU.ac = oc; AU.sfx = oc.createGain(); AU.sfx.gain.value = 0.55; AU.sfx.connect(oc.destination); AU.music = AU.sfx; AU._mzb = null;
    if (!AU.noise) { const b = oc.createBuffer(1, sr, sr), d = b.getChannelData(0); for (let i = 0; i < sr; i++) d[i] = Math.random() * 2 - 1; AU.noise = b; }
    AU.p25 = pulseWave(oc, 0.25); AU.p12 = pulseWave(oc, 0.125);
    fn(oc);
  } finally { Object.assign(AU, { ac: keep.ac, sfx: keep.sfx, music: keep.music, noise: keep.noise, p25: keep.p25, p12: keep.p12, _mzb: keep.mzb }); Object.assign(AMS, { A: keep.A, B: keep.B, out: keep.out, cur: keep.cur, lvl: keep.lvl }); }
  const d = (await oc.startRendering()).getChannelData(0);
  let pk = 0, ss = 0, sh = 0, lp = 0, nan = 0; const a = Math.exp((-2 * Math.PI * 200) / sr);
  for (let i = 0; i < d.length; i++) { const x = d[i]; if (x !== x) { nan++; continue; } pk = Math.max(pk, Math.abs(x)); ss += x * x; lp = a * lp + (1 - a) * x; sh += (x - lp) * (x - lp); }
  return { peak: pk, rms: Math.sqrt(ss / d.length), hp: Math.sqrt(sh / d.length), nan };
}
function ambOffline(th, secs, noEvents) {
  return auOffline(secs, () => {
    AMS.out = AU.ac.createGain(); AMS.out.connect(AU.sfx); AMS.A = ambChain(); AMS.B = null; ambSet(AMS.A, AMB_W[th], 1, 0, true);
    if (!noEvents) for (let t = 0.2; t < secs - 1; t += 0.025) for (const [k, mean] of AMB_W[th].ev) if (Math.random() < 0.025 / mean) AMB_EV[k](t, AMB_W[th].ge, AMS.out);
  });
}
function stepOffline(kind, n) { return auOffline(n * 0.3 + 0.5, () => { for (let i = 0; i < n; i++) STEPS[kind](0.1 + i * 0.3, 1); }); }
