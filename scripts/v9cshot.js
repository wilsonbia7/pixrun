// V9-C checks: node v9cshot.js <root> <outDir>
// every track and every layer rendered offline (no clipping, not silent, no NaN, how many audio nodes a second), the makam
// intervals, the stingers, a spectrogram per track (spec_<k>.json for spectro.py), then the live engine in the page: the menu
// track, the run's track, a world change at the bar line, the layers fading in and out, death, the revive and back to the menu
const { open } = require('./lib');
const path = require('path');
const fs = require('fs');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const wait = (ms) => page.waitForTimeout(ms);
  // counts the audio nodes made while rendering
  await page.evaluate(() => {
    const P = OfflineAudioContext.prototype; window.__nodes = 0;
    for (const k of ['createOscillator', 'createBufferSource', 'createGain', 'createBiquadFilter']) { const f = P[k]; P[k] = function () { window.__nodes++; return f.apply(this, arguments); }; }
  });
  const render = (key, bars, lv, sting, spec) => page.evaluate(async ([key, bars, lv, sting, spec]) => {
    window.__nodes = 0;
    const t0 = performance.now(), r = await window.__ev(`mzOffline(${JSON.stringify(key)}, ${bars}, ${JSON.stringify(lv)}, ${JSON.stringify(sting)})`), ms = performance.now() - t0;
    const out = { peak: r.peak, rms: r.rms, hp: r.hp, nan: r.nan, secs: r.secs, nodes: window.__nodes / r.secs, ms };
    if (spec) {   // a log-frequency spectrogram: 50 frames a second, 96 bins from 60 Hz to 4 kHz
      const d = r.data, sr = r.sr, N = 2048, hop = Math.round(sr / 50), F = [], bins = 96, lo = Math.log(60), hi = Math.log(4000);
      const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
      const fr = [...Array(bins).keys()].map((b) => Math.exp(lo + ((hi - lo) * (b + 0.5)) / bins));
      // Goertzel per bin (enough for 96 bins)
      for (let p = 0; p + N < d.length; p += hop) {
        const row = new Array(bins);
        for (let b = 0; b < bins; b++) { const w = (2 * Math.PI * fr[b]) / sr, c = 2 * Math.cos(w); let s1 = 0, s2 = 0; for (let i = 0; i < N; i++) { const s0 = d[p + i] * win[i] + c * s1 - s2; s2 = s1; s1 = s0; } row[b] = Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2)); }
        F.push(row);
      }
      out.spec = F; out.fr = fr;
    }
    return out;
  }, [key, bars, lv, sting, spec]);

  // ---- 1. the makams
  const iv = await ev(`[0, 1, 2, 3, 4, 5, 6, 7].map((d) => Math.round(1200 * Math.log2(mzF(TRACKS.w[4], d, 0) / TRACKS.w[4].root)))`);
  ok(JSON.stringify(iv) === '[0,113,385,498,702,883,996,1200]', 'Kül Dağı walks Hicaz (' + iv + ')');
  ok(await ev('mzCents(MAKAM.saba, 3) === 400 && mzCents(MAKAM.huseyni, 1) === 165 && mzCents(MAKAM.penta, 5) === 1200 && mzCents(MAKAM.hicaz, -1) === -204'), 'Saba\'s low fourth, the koma-flat Segâh, the pentatonic octave, degrees below the tonic');
  ok(await ev('TRACKS.w.length === 8 && TRACKS.w.every((T) => T.M.length === 16 && T.M.every((b) => b.length === T.n) && T.BS.length === 16 && T.BS.every((d) => d != null))'), 'eight world tracks, 16 bars each, every bar the right length');
  ok(await ev('new Set(TRACKS.w.map((T) => T.sc)).size >= 6'), 'at least six different makams across the worlds');
  ok(await ev('TRACKS.w[7].n === 9 && TRACKS.w[7].U.every((r) => r.length === 9)'), 'Taklamakan is in 9/8');
  // ---- 2. every track, offline
  const keys = [0, 1, 2, 3, 4, 5, 6, 7, 'menu'];
  for (const k of keys) {
    const r = await render(k, 32, null, null, true);
    ok(r.nan === 0 && r.peak < 0.98 && (k === 'menu' ? r.hp > 0.005 && r.hp < 0.008 : r.hp > 0.0085 && r.hp < 0.0105), `track ${k}: peak ${r.peak.toFixed(2)}, rms ${r.rms.toFixed(3)}, above 200 Hz ${r.hp.toFixed(4)}, ${Math.round(r.nodes)} nodes/s, ${r.secs.toFixed(0)} s in ${Math.round(r.ms)} ms`);
    ok(r.nodes < 220, `track ${k}: a light enough graph`);
    fs.writeFileSync(path.join(OUT, `spec_${k}.json`), JSON.stringify({ spec: r.spec, fr: r.fr }));
  }
  // ---- 3. the layers (on the forest track and on the heaviest one)
  for (const k of [0, 4]) {
    const base = await render(k, 8, null);
    for (const L of ['boss', 'anka', 'horse', 'gold', 'shadow']) {
      const r = await render(k, 8, { [L]: 1 });
      // a layer adds what a phone can play; the shadow realm is darker (more below 200 Hz), the flight lighter (no big drums)
      const more = L === 'anka' ? r.rms < base.rms * 0.9 : L === 'shadow' ? r.rms / r.hp > (base.rms / base.hp) * 1.04 : r.hp > base.hp * 1.04;
      ok(r.nan === 0 && r.peak < 0.98 && more, `track ${k} + ${L}: peak ${r.peak.toFixed(2)}, rms ${base.rms.toFixed(3)} -> ${r.rms.toFixed(3)}, above 200 Hz ${base.hp.toFixed(4)} -> ${r.hp.toFixed(4)}, ${Math.round(r.nodes)} nodes/s`);
    }
    const all = await render(k, 8, { boss: 1, horse: 1, gold: 1 });
    ok(all.peak < 0.98, `track ${k} with three layers at once: peak ${all.peak.toFixed(2)}`);
  }
  // ---- 4. the stingers
  for (const [k, s] of [[4, 'world'], [6, 'world'], [0, 'over'], [0, 'record']]) {
    const r = await render(k, 1, null, s);
    ok(r.nan === 0 && r.peak < 0.98 && r.rms > 0.01, `${s} stinger: peak ${r.peak.toFixed(2)}, rms ${r.rms.toFixed(3)}`);
  }

  // ---- 5. live, in the page
  await page.keyboard.press('Shift'); await wait(400);   // any key wakes the audio; a tap would start a run
  ok(await ev('AU.ac && AU.ac.state === "running"'), 'the audio starts on the first touch');
  ok(await ev('AU.playing && MZ.key === "menu"'), 'the menu has its own track');
  await ev('PIXRUN.god(true); PIXRUN.start()'); await wait(300);
  ok(await ev('AU.playing && MZ.key === 0 && STATE === "run"'), 'the run plays the forest track');
  const lead = await ev('[MZ.next - AU.ac.currentTime]'); ok(lead[0] > -0.05 && lead[0] < 0.2, 'the scheduler keeps ahead of the clock (' + lead[0].toFixed(3) + ' s)');
  await ev('curTheme = 4; musicSwitch(4)');
  ok(await ev('MZ.pend === 4 && MZ.fill === 1 && MZ.key === 0'), 'a world change waits for the bar line, the old tune stops');
  await wait(2400);
  ok(await ev('MZ.key === 4 && MZ.pend == null'), 'and the Kül Dağı track starts on it');
  await ev("ANKA.ph = 'carry'"); await wait(1500);
  ok(await ev('MZ.lv.anka > 0.9 && MZ.lv.boss < 0.05'), 'flight: the Zümrüdüanka layer comes in');
  await ev("ANKA.ph = 'off'; TG.on = true; TG.obj = TG.obj || { visible: true }; TG.obj.visible = true; TG.st = 1; TG.end = false"); await wait(1500);
  ok(await ev('MZ.lv.boss > 0.9'), 'a chase: the boss layer comes in');
  ok(await ev('MZ.lv.anka < 0.5'), 'and the flight layer fades out');
  await ev('TG.on = false'); await wait(2600);
  ok(await ev('MZ.lv.boss < 0.05'), 'the chase over: the boss layer is gone');
  ok(await ev('AU._dr && AU._dr.out.gain.value > 0'), 'the throat drone sounds under Kül Dağı');
  await ev("GOD = false; die('crash')"); await wait(200);
  ok(await ev('!AU.playing'), 'death stops the music');
  await ev("STATE = 'revive'; doRevive()"); await wait(300);
  ok(await ev('AU.playing && MZ.key === curTheme'), 'the revive brings the world\'s track back');
  await ev("GOD = false; die('crash')"); await wait(100);
  await ev("if (STATE !== 'over') finishRun(); toMenu()"); await wait(400);
  ok(await ev('STATE === "menu" && AU.playing && MZ.key === "menu"'), 'back on the menu its track plays again');
  await ev('SAVE.music = false; applyVolumes(); musicStop()'); await wait(300);
  ok(await ev('!AU.playing'), 'with music off the menu track does not restart');
  await ev('SAVE.music = true; applyVolumes()'); await wait(300);
  ok(await ev('AU.playing && MZ.key === "menu"'), 'and music on brings it back');

  const errs = logs.filter((l) => /error|Uncaught/i.test(l));
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
