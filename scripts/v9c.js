/* ===== V9-C · MAKAM MÜZİĞİ: dünya başına makamlı chiptune, patron/olay katmanları, kısa nağmeler =====
   The 8-bit voice stays (pulse leads, triangle bass, chip arpeggios) but the melodies walk the makams: pitches are cents from
   the tonic (the koma-flat Segâh, Hicaz's augmented second, Saba's lowered fourth), so they cannot come from the twelve notes.
   Instruments: a zurna-like pulse lead (vibrato, legato slides, grace notes), a ney (breathy triangle), a dombra/kopuz pluck
   (Karplus-Strong, rendered once per pitch into a small buffer), bells, a throat-singing drone (a buzzing saw through a vowel
   formant and a narrow whistle formant that walks the harmonics), davul, darbuka, kös.
   One track per world (8) and one for the menu, 32 bars each: A, B, A again with the second voice, B again with harmony.
   Layers follow the run (each fades in and out): BOSS (a chase or a land's big event: kös, double davul, a low Hicaz ostinato),
   ANKA (flight: lighter drums, a high ney, bells), HORSE (a dombra gallop), GOLD realm (bell arpeggios), SHADOW realm (the drone
   rises, the lead sinks). Nağmeler: a new world (kös and a run up the new makam, the track changes at the bar line), game over
   (a Saba fall), a record (a Hicaz fanfare), the revive (a kös roll).
   ASSET SLOT (music): MAKAM, TRACKS (melodies, usul, bass, ostinato), the mz* instruments, mzSting() ===== */
const MAKAM = {
  huseyni: [0, 165, 294, 498, 702, 906, 1065],
  ussak: [0, 165, 294, 498, 702, 906, 996],
  saba: [0, 165, 294, 400, 702, 792, 996],      // the fourth sits low: Saba's sorrow
  kurdi: [0, 90, 294, 498, 702, 792, 996],
  nihavend: [0, 204, 294, 498, 702, 792, 1088],
  hicaz: [0, 113, 385, 498, 702, 883, 996],      // the augmented second between the 2nd and the 3rd
  penta: [0, 316, 498, 702, 1018]                // anhemitonic, as in the Altai and the steppe
};
const HOLD = -999;
function mzCents(sc, d) { const n = sc.length, o = Math.floor(d / n); return sc[d - o * n] + 1200 * o; }
function mzF(T, d, oct) { return T.root * Math.pow(2, (mzCents(T.sc, d) + 1200 * (oct || 0)) / 1200); }
// '5' degree 5 (0-based 4), "5'" an octave up, '5,' an octave down, '-' hold, '.' rest; degrees past the scale climb octaves
function mzTok(t, n) {
  if (t === '-') return HOLD; if (t === '.') return null;
  const m = /^(\d+)([',]*)$/.exec(t); if (!m) return null;
  let d = +m[1] - 1; for (const c of m[2]) d += c === "'" ? n : -n;
  return d;
}
function mzBar(s, n, len) { const a = s.trim().split(/\s+/).map((t) => mzTok(t, n)); while (a.length < len) a.push(null); return a.slice(0, len); }
function mzRow(s, len) { const a = s.trim().split(/\s+/); while (a.length < len) a.push('.'); return a.slice(0, len); }

/* ---- the tracks ---- */
// root: the lead's tonic (Hz); n: steps in a bar; sub: steps in a beat; bass: one degree per bar (A then B);
// bassR: the bass rhythm ('x' root, 'o' octave up, '5' the fifth); pl: the dombra ostinato (degree offsets from the bar's bass);
// usul: percussion rows (D davul düm, d darbuka düm, T tek, K ka, B kös, t/k clock tick/tock, h hat, x chip kick, s chip snare)
const TRACKS = { w: [], menu: null };
function mzMake(T) {
  const n = T.sc.length;
  T.sd = 60 / T.bpm / T.sub; T.fifth = T.sc.indexOf(702); T.dro = T.root >= 400 ? -3 : -2;
  T.M = [...T.A, ...T.B].map((s) => mzBar(s, n, T.n));
  T.BS = T.bass.map((s) => mzTok(s, n));
  T.BR = mzRow(T.bassR, T.n); T.PL = mzRow(T.pl, T.n);
  T.U = T.usul.map((s) => mzRow(s, T.n));
  return T;
}
const SC = MAKAM;
TRACKS.w[0] = mzMake({ k: 'orman', name: 'HÜSEYNİ', sc: SC.huseyni, root: 440, bpm: 128, n: 16, sub: 4, lead: 'zurna', lead2: 'pluck', harm: -2, drone: 0.25, arp: 0.02,
  A: ['5 - - 6 5 - 4 - 5 - - . 6 7 8 -', '7 - 6 - 5 - - . 4 5 6 - 5 - - .', '5 - 6 7 8 - 7 6 5 - 4 - 3 - 4 -', '5 - - - . . 4 3 2 - 3 - 1 - - .',
    '1 - 2 3 4 - 5 - 4 3 2 - 3 - 4 -', '5 - 4 - 3 4 5 6 5 - - . 4 - 3 -', '4 - 3 - 2 - 3 4 3 - 2 - 1 - 2 -', '1 - - - - - - . 5, - 7, - 1 - - .'],
  B: ['8 - 8 7 8 - 9 - 8 - 7 - 6 - 5 -', '6 - 7 - 8 - 7 6 5 - - . 5 6 5 4', '5 - 5 4 5 - 6 - 7 - 6 5 4 - 5 -', '3 - 4 5 4 - 3 2 3 - - . . . . .',
    "8 - - 7 6 - 7 - 8 - 9 - 10 - 9 8", '7 - 6 - 5 - 6 7 6 - 5 - 4 - 5 -', '4 - 5 - 4 3 2 - 3 - 4 - 3 2 1 -', '2 - 1 - - - 7, - 1 - - - . . . .'],
  bass: ['1', '5,', '1', '1', '1', '4,', '7,', '1', '1', '4,', '1', '3,', '1', '5,', '4,', '1'],
  bassR: 'x . . . . . o . x . . . . . o .', pl: '0 . 4 . 7 . 4 . 0 . 4 . 7 4 4 .',
  usul: ['D . T . . K T . D . K . T . K .', 'D . T . . K T . D . D . T . K h'] });
TRACKS.w[1] = mzMake({ k: 'bataklik', name: 'SABA', sc: SC.saba, root: 293.66, bpm: 112, n: 16, sub: 4, lead: 'ney', lead2: 'zurna', harm: -3, drone: 0.45, arp: 0,
  A: ['3 - - - 4 - 3 - 2 - - - 3 - - .', '4 - - 3 2 - - - 1 - - - - - . .', '3 - 4 - 5 - - - 6 - 5 - 4 - 3 -', '4 - - - 3 - 2 - 3 - - - . . . .',
    '5 - - - 6 - 5 4 3 - - - 4 - - -', '3 - 2 - 3 - 4 - 3 - - - 2 - - -', '1 - 2 - 3 - - - 4 - 3 - 2 - - -', '1 - - - - - - - - - - - . . . .'],
  B: ['5 - - - 6 - 7 - 8 - - - 7 - 6 -', '5 - - - 6 - 5 - 4 - - - 3 - - -', '8 - - - 7 - 6 - 5 - 6 - 7 - - -', '6 - 5 - 4 - - - 3 - - - . . . .',
    '3 - 4 - 3 - 2 - 3 - 4 - 5 - - -', '4 - - - 3 - 2 - 1 - - - 2 - - -', '3 - - - 4 - - - 3 - 2 - 2 - 1 -', '1 - - - - - - - . . . . . . . .'],
  bass: ['1', '1', '3', '1', '5,', '3', '1', '1', '5,', '5,', '6,', '3', '3', '1', '4,', '1'],
  bassR: 'x . . . . . . . x . . . . . . .', pl: '0 . . . 4 . . . 2 . . . 4 . . .',
  usul: ['d . . . . . . . T . . . K . . .', 'd . . . . . K . T . . . K . K .'] });
TRACKS.w[2] = mzMake({ k: 'saat', name: 'KÜRDİ', sc: SC.kurdi, root: 329.63, bpm: 132, n: 16, sub: 4, lead: 'pulse', lead2: 'pluck', harm: 2, drone: 0, arp: 0.03, clock: true,
  A: ['1 . 2 . 3 . 2 . 1 . 2 . 3 . 4 .', '5 . 4 . 3 . 2 . 3 - - . . . . .', '1 . 2 . 3 . 4 . 5 . 4 . 5 . 6 .', '5 . 4 . 3 . 4 . 2 - - . . . . .',
    '8 . 7 . 6 . 5 . 6 . 5 . 4 . 3 .', '4 . 3 . 2 . 3 . 4 - - . 5 - - .', '3 . 2 . 1 . 2 . 3 . 2 . 1 . 7, .', '1 - - . 5, - - . 1 - - . . . . .'],
  B: ['5 - . 5 - . 6 - 5 - . 4 - . 3 -', '4 - . 3 - . 2 - 3 - - - . . . .', '8 - . 8 - . 9 - 8 - . 7 - . 6 -', '7 - . 6 - . 5 - 6 - - - . . . .',
    '5 . 6 . 5 . 4 . 5 . 6 . 7 . 8 .', '9 . 8 . 7 . 6 . 5 - - - 4 - - -', '3 . 4 . 3 . 2 . 1 . 2 . 3 . 2 .', '1 - - - - - . . 1, . . . . . . .'],
  bass: ['1', '5,', '1', '2', '6,', '4,', '3', '1', '5,', '2', '6,', '5,', '5,', '6,', '3', '1'],
  bassR: 'x . x . . . x . x . x . . . x .', pl: '0 . . 4 . . 7 . 0 . . 4 . . 7 .',
  usul: ['x . t . k . t . s . t . k . t .', 'x . t . k . t x s . t . k . t t'] });
TRACKS.w[3] = mzMake({ k: 'kristal', name: 'NİHAVEND', sc: SC.nihavend, root: 523.25, bpm: 120, n: 16, sub: 4, lead: 'bell', lead2: 'ney', harm: 2, drone: 0, arp: 0.035,
  A: ['1 - - 3 5 - - - 4 - 3 - 2 - - -', '3 - - 2 1 - - - 7, - 1 - 2 - - -', '3 - - 4 5 - - - 6 - 5 - 4 - 3 -', '2 - - - 5, - - - 7, - - - . . . .',
    '1 - - 3 5 - - - 8 - 7 - 6 - - -', '5 - - 6 7 - - - 8 - - - 7 - 6 -', '5 - 4 - 3 - 2 - 3 - 4 - 7, - - -', '1 - - - - - - - . . . . . . . .'],
  B: ['8 - - 7 8 - 9 - 10 - - - 9 - 8 -', '7 - - 6 5 - - - 6 - 7 - 8 - - -', '6 - - 5 4 - - - 5 - 6 - 7 - - -', '5 - - - 4 - 3 - 2 - - - . . . .',
    '3 - - 4 5 - 8 - 7 - 6 - 5 - - -', '4 - - 5 6 - 9 - 8 - 7 - 6 - - -', '5 - 4 - 3 - 2 - 7, - 1 - 2 - - -', '1 - - - - - - - . . . . . . . .'],
  bass: ['1', '6,', '4,', '5,', '1', '3', '5,', '1', '1', '5,', '4,', '5,', '1', '4,', '5,', '1'],
  bassR: 'x . . . . . . . x . . . o . . .', pl: '0 . 2 . 4 . 2 . 0 . 2 . 4 . 7 .',
  usul: ['d . h . h . h . K . h . h . h .', 'd . h . h . h d K . h . h . K .'] });
TRACKS.w[4] = mzMake({ k: 'kul', name: 'HİCAZ', sc: SC.hicaz, root: 293.66, bpm: 140, n: 16, sub: 4, lead: 'zurna', lead2: 'zurna', harm: -3, drone: 0.2, arp: 0.02, drive: true,
  A: ['5 - 4 - 3 - 2 - 3 - - - 2 - 1 -', '2 - 3 - 4 - 5 - 4 - 3 - 2 - - -', '5 - 6 - 7 - 8 - 7 - 6 - 5 - 4 -', '3 - 4 - 3 - 2 - 1 - - - . . . .',
    '1 2 3 - 1 2 3 - 4 - 5 - 4 3 2 -', '3 - 2 - 3 4 5 - 4 - 3 - 2 - 3 -', '4 - 3 - 2 - 1 - 2 - 3 - 2 1 7, -', '1 - - - - - . . 5, - 7, - 1 - - .'],
  B: ['8 - - - 7 - 8 - 9 - 8 - 7 - 6 -', '5 - 6 - 7 - 6 5 4 - 5 - 3 - - -', '8 - 9 - 10 - 9 8 7 - 8 - 6 - - -', '5 - 6 5 4 3 2 - 3 - - - . . . .',
    '5 . 5 . 6 5 4 - 5 . 5 . 6 5 4 -', '3 - 4 - 5 - 6 - 7 - 6 - 5 - 4 -', '3 - 2 - 3 - 4 3 2 - 1 - 2 - 7, -', '1 - - - - - - - 1 - 1 - 1 - - .'],
  bass: ['1', '1', '5,', '1', '1', '4,', '7,', '1', '1', '5,', '1', '5,', '5,', '4,', '1', '1'],
  bassR: 'x . x . o . x . x . x . o . x .', pl: '0 0 4 0 0 4 0 4 0 0 4 0 7 4 1 0',
  usul: ['B . T . D K T . D . D . T . K .', 'D . T . D K T . D . D . T K T K'] });
TRACKS.w[5] = mzMake({ k: 'erlik', name: 'SABA', sc: SC.saba, root: 220, bpm: 104, n: 16, sub: 4, lead: 'ney', lead2: 'pluck', harm: -4, drone: 0.85, arp: 0,
  A: ['1 - - - - - - - 2 - - - 3 - - -', '4 - - - - - 3 - 2 - - - - - - -', '3 - - - 4 - - - 5 - - - 4 - - -', '3 - - - 2 - - - 1 - - - - - - -',
    '5 - - - 6 - - - 5 - 4 - 3 - - -', '4 - - - - - - - 3 - 2 - - - - -', '2 - 3 - 4 - - - 3 - 2 - 1 - - -', '. . . . . . . . . . . . . . . .'],
  B: ['8 - - - 7 - - - 6 - - - 5 - - -', '6 - - - 5 - - - 4 - - - - - - -', '3 - 4 - 5 - - - 6 - 5 - 4 - - -', '3 - - - 2 - - - 1 - - - - - - -',
    '5, - - - 7, - - - 1 - - - 2 - - -', '3 - - - 4 - - - 3 - - - 2 - - -', '1 - - - 2 - 1 - 7, - - - 1 - - -', '. . . . . . . . . . . . . . . .'],
  bass: ['1', '1', '1', '1', '1', '4,', '1', '1', '1', '1', '1', '1', '5,', '4,', '1', '1'],
  bassR: 'x . . . . . . . . . . . . . . .', pl: '0 . . . . . . . 1 . . . . . . .',
  usul: ['B . . . . . . . D . . . . . K .', 'B . . . . . . . D . . . D . . .'] });
TRACKS.w[6] = mzMake({ k: 'buzul', name: 'BEŞ SES', sc: SC.penta, root: 329.63, bpm: 124, n: 16, sub: 4, lead: 'ney', lead2: 'pluck', harm: 2, drone: 0.6, arp: 0, whistle: [8, 8, 12, 12, 8, 6, 8, 8],
  A: ['1 - - 2 3 - - - 4 - 3 - 2 - - -', '3 - - 2 1 - - - 5, - - - 1 - - -', '3 - - 4 5 - - - 6 - 5 - 4 - - -', '5 - 4 - 3 - 2 - 3 - - - . . . .',
    '6 - - 7 6 - 5 - 4 - 5 - 6 - - -', '5 - - 4 3 - - - 4 - 3 - 2 - - -', '1 - 2 - 3 - 2 - 1 - 5, - 4, - - -', '5, - - - - - - - 1 - - - - - - -'],
  B: ['6 . 6 7 6 . 5 . 6 . 6 7 6 . 5 .', '4 . 5 . 6 . 5 . 4 . 3 . 2 - - -', '3 . 3 4 3 . 2 . 3 . 3 4 5 . 4 .', '3 . 2 . 1 . 2 . 1 - - - . . . .',
    '6 . 7 . 8 . 7 . 6 . 5 . 6 - - -', '5 . 4 . 5 . 6 . 5 . 4 . 3 - - -', '2 . 3 . 4 . 3 . 2 . 1 . 5, - - -', '1 - - - - - - - . . . . . . . .'],
  bass: ['1', '1', '1', '4,', '1', '4,', '1', '1', '1', '4,', '1', '1', '1', '4,', '1', '1'],
  bassR: 'x . . . . . . . x . . . . . . .', pl: '0 . 0 3 0 . 0 3 0 . 0 3 0 . 3 5',
  usul: ['d . . . h . . . d . . . h . K .', 'd . . . h . . . d . d . h . K .'] });
TRACKS.w[7] = mzMake({ k: 'taklamakan', name: 'HİCAZ AKSAK', sc: SC.hicaz, root: 440, bpm: 150, n: 9, sub: 2, lead: 'zurna', lead2: 'pluck', harm: -3, drone: 0.3, arp: 0,
  A: ['5 - 4 - 3 - 2 3 4', '5 - - - 4 3 2 - -', '3 - 4 - 5 - 6 5 4', '3 - 2 - 1 - - - .', '1 2 3 - 4 - 5 - -', '6 5 4 - 5 - 3 - -', '4 3 2 - 3 - 2 1 7,', '1 - - - - - . . .'],
  B: ['8 - 7 - 6 - 7 8 9', '8 - - - 7 6 5 - -', '6 - 7 - 8 - 7 6 5', '4 - 3 - 2 - 3 - -', '5 . 5 . 6 5 4 3 2', '3 - 4 - 5 - - - .', '4 3 2 - 3 - 2 - 7,', '1 - - - - - 1 . 1'],
  bass: ['1', '1', '1', '1', '1', '4,', '5,', '1', '1', '5,', '4,', '5,', '1', '1', '5,', '1'],
  bassR: 'x . . . x . x . .', pl: '0 . 4 . 0 . 4 . 7',
  usul: ['d . T . d . T . K', 'd . T . d . T K K'] });
TRACKS.menu = mzMake({ k: 'menu', name: 'UŞŞAK', sc: SC.ussak, root: 220, bpm: 92, n: 16, sub: 4, lead: 'pluck', lead2: 'ney', harm: 0, drone: 0.3, arp: 0, quiet: true,
  A: ['1 - - - 2 - 3 - 4 - - - 3 - 2 -', '3 - - - 2 - - - 1 - - - - - - -', '4 - - - 5 - - - 6 - 5 - 4 - - -', '5 - - - 4 - 3 - 2 - - - - - - -',
    '5 - - - 6 - 7 - 8 - - - 7 - 6 -', '5 - - - 4 - - - 3 - - - - - - -', '4 - 3 - 2 - - - 3 - 2 - 1 - - -', '1 - - - - - - - . . . . . . . .'],
  B: ['5 - - - 6 - 5 - 4 - - - 3 - - -', '4 - - - 3 - 2 - 3 - - - - - - -', '5 - - - 6 - 7 - 8 - - - - - - -', '7 - 6 - 5 - - - 4 - - - - - - -',
    '3 - 4 - 5 - - - 4 - 3 - 2 - - -', '3 - - - 2 - - - 1 - - - - - - -', '7, - 1 - 2 - - - 3 - 2 - 1 - - -', '1 - - - - - - - . . . . . . . .'],
  bass: ['1', '1', '4,', '5,', '5,', '4,', '1', '1', '5,', '4,', '5,', '5,', '1', '1', '7,', '1'],
  bassR: 'x . . . . . . . . . . . . . . .', pl: '. . . . . . . . . . . . . . . .',
  usul: ['. . . . . . . . . . . . . . . .'] });

// loudness above 200 Hz matched to about 0.0095 (the old songs: 0.006-0.0096), the menu softer (0.0065); measured with mzOffline
[0.8, 0.78, 1.16, 0.7, 0.625, 0.66, 0.65, 1.07].forEach((g, i) => { TRACKS.w[i].g = g; }); TRACKS.menu.g = 0.89;

/* ---- instruments ---- */
const MZ = { T: null, key: null, bar: 0, s: 0, next: 0, prevF: 0, prevEnd: 0, pend: null, fill: 0, lv: { boss: 0, anka: 0, horse: 0, gold: 0, shadow: 0 }, ks: new Map(), rnd: mulberry32(9) };
// every track plays through its own gain (TRACKS' g: the tracks are matched by loudness above 200 Hz, what a phone plays)
const mzOut = () => AU._mzb || (AU._mzb = (() => { const g = AU.ac.createGain(); g.gain.value = 1; g.connect(AU.music); return g; })());
function mzEnv(g, t, v, a, dur) {
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a);
  g.gain.setValueAtTime(v, t + Math.max(a + 0.01, dur - 0.05)); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a + 0.02, dur) + 0.04);
}
// the zurna: a narrow pulse with a wide vibrato that comes in late, sliding from the last note when it is legato
function mzZurna(f, dur, t, v, dest, from) {
  const ac = AU.ac, o = ac.createOscillator(); o.setPeriodicWave(AU.p12);
  if (from) { o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.04); } else o.frequency.setValueAtTime(f, t);
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 6.2;
  lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + 0.1); lg.gain.linearRampToValueAtTime(f * 0.011, t + 0.1 + Math.min(0.3, dur * 0.5));
  lfo.connect(lg); lg.connect(o.frequency);
  const g = ac.createGain(); mzEnv(g, t, v, 0.012, dur);
  o.connect(g); g.connect(dest || mzOut()); const e = t + dur + 0.1; o.start(t); lfo.start(t); o.stop(e); lfo.stop(e);
}
function mzPulse(f, dur, t, v, dest) { tone(f, dur * 0.9, { wave: AU.p25, vol: v, dest: dest || mzOut(), when: t }); }
// the ney: a triangle with a slow vibrato and a breath at the start
function mzNey(f, dur, t, v, dest) {
  const ac = AU.ac, o = ac.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 4.6;
  lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.009, t + Math.min(0.5, dur));
  lfo.connect(lg); lg.connect(o.frequency);
  const g = ac.createGain(); mzEnv(g, t, v, 0.07, dur);
  o.connect(g); g.connect(dest || mzOut()); const e = t + dur + 0.1; o.start(t); lfo.start(t); o.stop(e); lfo.stop(e);
  noise(Math.min(0.22, dur), { type: 'bandpass', freq: Math.min(6000, f * 2.3), q: 2.5, vol: v * 0.45, when: t, dest: dest || mzOut() });
}
function mzBell(f, dur, t, v, dest) {
  for (const [m, a, k] of [[1, 1, 1], [2.76, 0.32, 0.45], [5.4, 0.14, 0.22]]) tone(f * m, Math.max(0.08, dur * k), { type: 'sine', vol: v * a, when: t, dest: dest || mzOut(), attack: 0.002 });
}
// the dombra/kopuz: Karplus-Strong, one buffer per pitch (22 kHz, 0.7 s), kept
function mzKS(f) {
  const key = Math.round(f * 8); let b = MZ.ks.get(key); if (b) return b;
  const sr = 22050, len = Math.floor(sr * 0.75), d = new Float32Array(len), P = sr / f - 0.5, Pi = Math.max(2, Math.floor(P)), fr = P - Pi;
  const g = Math.pow(0.005, 1 / (f * 0.8)), r = MZ.rnd;
  let prev = 0; for (let i = 0; i < Pi + 2 && i < len; i++) { const x = r() * 2 - 1; d[i] = (x + prev) * 0.5; prev = x; }   // a soft pick
  for (let n = Pi + 2; n < len; n++) { const y1 = d[n - Pi] * (1 - fr) + d[n - Pi - 1] * fr, y2 = d[n - Pi - 1] * (1 - fr) + d[n - Pi - 2] * fr; d[n] = g * 0.5 * (y1 + y2); }
  let pk = 0; for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(d[i]));
  const k = pk > 0 ? 0.9 / pk : 1; for (let i = 0; i < len; i++) d[i] *= k;
  b = AU.ac.createBuffer(1, len, sr); b.getChannelData(0).set(d);
  if (MZ.ks.size > 160) MZ.ks.clear();
  MZ.ks.set(key, b); return b;
}
function mzPluck(f, t, v, dest, dur) {
  const ac = AU.ac, s = ac.createBufferSource(); s.buffer = mzKS(f);
  const g = ac.createGain(), D = Math.min(0.75, dur || 0.75);
  g.gain.setValueAtTime(v, t); if (D < 0.72) { g.gain.setValueAtTime(v, t + D - 0.03); g.gain.linearRampToValueAtTime(0.0001, t + D); }
  s.connect(g); g.connect(dest || mzOut()); s.start(t); s.stop(t + D + 0.02);
}
function mzThump(t, f0, f1, dur, v, dest) {
  const ac = AU.ac, o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
  const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(dest || mzOut()); o.start(t); o.stop(t + dur + 0.02);
}
function mzDrum(c, t, v, dest) {
  const D = dest || mzOut();
  if (c === 'D') { mzThump(t, 118, 52, 0.24, 0.42 * v, D); noise(0.09, { type: 'lowpass', freq: 500, vol: 0.12 * v, when: t, dest: D }); }
  else if (c === 'd') { mzThump(t, 170, 92, 0.16, 0.3 * v, D); }
  else if (c === 'T') { noise(0.05, { type: 'bandpass', freq: 3200, q: 1.4, vol: 0.2 * v, when: t, dest: D }); tone(560, 0.03, { type: 'triangle', vol: 0.05 * v, when: t, dest: D }); }
  else if (c === 'K') noise(0.035, { type: 'bandpass', freq: 4400, q: 2, vol: 0.11 * v, when: t, dest: D });
  else if (c === 'B') { mzThump(t, 82, 34, 0.95, 0.62 * v, D); noise(0.6, { type: 'lowpass', freq: 280, freq2: 70, vol: 0.22 * v, when: t, dest: D }); }
  else if (c === 't') { tone(2600, 0.02, { type: 'sine', vol: 0.11 * v, when: t, dest: D }); noise(0.015, { type: 'highpass', freq: 6000, vol: 0.06 * v, when: t, dest: D }); }
  else if (c === 'k') tone(1550, 0.03, { type: 'sine', vol: 0.1 * v, when: t, dest: D });
  else if (c === 'h') noise(0.03, { type: 'highpass', freq: 7000, vol: 0.045 * v, when: t, dest: D });
  else if (c === 'x') { mzThump(t, 150, 40, 0.14, 0.4 * v, D); }
  else if (c === 's') { noise(0.12, { freq: 1800, q: 0.8, vol: 0.18 * v, when: t, dest: D }); tone(190, 0.06, { type: 'triangle', vol: 0.09 * v, when: t, dest: D }); }
}
// the throat-singing drone: a buzzing saw (and a sub-octave for the low growl) through a vowel and a whistle that walks the harmonics
function mzDrone() {
  if (AU._dr) return AU._dr;
  const ac = AU.ac, o = ac.createOscillator(), o2 = ac.createOscillator(); o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = 55; o2.frequency.value = 27.5;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500;
  const f1 = ac.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 520; f1.Q.value = 3;
  const f2 = ac.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 440; f2.Q.value = 28;
  const g1 = ac.createGain(), g2 = ac.createGain(), sub = ac.createGain(), out = ac.createGain();
  g1.gain.value = 0.9; g2.gain.value = 0; sub.gain.value = 0.22; out.gain.value = 0;
  o.connect(lp); o2.connect(sub); sub.connect(lp); lp.connect(f1); lp.connect(f2); f1.connect(g1); f2.connect(g2); g1.connect(out); g2.connect(out); out.connect(mzOut());
  o.start(); o2.start();
  return (AU._dr = { o, o2, f1, f2, g2, out });
}
function mzDroneSet(t, f, lvl, wh) {
  if (!(lvl > 0) && !AU._dr) return;
  const D = mzDrone();
  D.o.frequency.setTargetAtTime(f, t, 0.08); D.o2.frequency.setTargetAtTime(f / 2, t, 0.08);
  D.f1.frequency.setTargetAtTime(f * 8 > 900 ? f * 6 : f * 8, t, 0.3);
  D.out.gain.setTargetAtTime(Math.max(0, lvl) * 0.16, t, 0.35);
  D.g2.gain.setTargetAtTime(wh ? 5 : 0, t, 0.2); if (wh) D.f2.frequency.setTargetAtTime(f * wh, t, 0.06);
}

/* ---- the scheduler ---- */
function mzLead(kind, f, dur, t, v, from, dest) {
  if (kind === 'zurna') mzZurna(f, dur, t, v, dest, from);
  else if (kind === 'ney') mzNey(f, dur, t, v * 1.5, dest);
  else if (kind === 'bell') mzBell(f, Math.max(0.5, dur * 1.4), t, v * 1.1, dest);
  else if (kind === 'pluck') mzPluck(f / (f > 700 ? 2 : 1), t, v * 2.1, dest);
  else mzPulse(f, dur, t, v, dest);
}
function mzStep(T, bar, s, t) {
  const sd = T.sd, half = bar & 15, pass = (bar >> 4) & 1, L = MZ.lv, m = T.M[half], x = m[s], bd = T.BS[half] || 0;
  const quiet = T.quiet ? 0.7 : 1, fill = MZ.fill > 0;
  // the melody (not while a stinger is playing over the end of the old track)
  if (!fill && x != null && x !== HOLD) {
    let len = 1; while (s + len < T.n && m[s + len] === HOLD) len++;
    const f = mzF(T, x, 0), dur = len * sd, kind = pass ? T.lead2 : T.lead, v = 0.08 * quiet * (1 - 0.45 * L.shadow);
    const legato = MZ.prevEnd > t - sd * 0.6 && MZ.prevF > 0, grace = kind === 'zurna' && len >= 3 && MZ.rnd() < 0.35;
    // a grace note from the step above on the long zurna notes; the note itself slides in from it
    if (grace) mzZurna(mzF(T, x + 1, 0), 0.06, t, v * 0.8, null, 0);
    mzLead(kind, f, dur - (grace ? 0.055 : 0), grace ? t + 0.055 : t, v, kind === 'zurna' ? (grace ? mzF(T, x + 1, 0) : legato ? MZ.prevF : 0) : 0);
    if (pass && T.harm) mzLead(T.lead === 'bell' ? 'bell' : 'pulse', mzF(T, x + T.harm, 0), dur, t, v * 0.45);
    if (L.boss > 0.05) mzPulse(mzF(T, x, 1), dur, t, 0.028 * L.boss);        // the chase doubles the tune an octave up
    if (L.anka > 0.05 && len >= 2) mzNey(mzF(T, x, 1), dur, t, 0.05 * L.anka);
    MZ.prevF = f; MZ.prevEnd = t + dur;
  }
  // bass, dombra ostinato, chip arpeggio
  const br = T.BR[s];
  if (!fill && br !== '.') tone(mzF(T, bd + (br === '5' ? T.fifth : 0), br === 'o' ? -1 : -2), sd * (T.drive ? 1.6 : 3.2), { type: 'triangle', vol: 0.2 * quiet, dest: mzOut(), when: t });
  const pl = T.PL[s];
  if (!fill && pl !== '.' && !(L.horse > 0.5)) mzPluck(mzF(T, bd + (+pl || 0), -1), t, 0.13 * quiet, null, sd * 3);
  if (!fill && T.arp && (s & 1) === 0) { const c = [0, 2, 4][(s >> 1) % 3]; tone(mzF(T, bd + c, 1), sd * 0.8, { wave: AU.p12, vol: T.arp, dest: mzOut(), when: t }); }
  // percussion: the usul, lighter in flight
  const pc = T.U[bar % T.U.length][s];
  if (pc !== '.') mzDrum(pc, t, (pc === 'D' || pc === 'd' || pc === 'B' || pc === 'x' ? 1 - 0.7 * L.anka : 1) * (T.quiet ? 0.6 : 1));
  if (T.clock && (s & 1) === 1 && pc === '.') mzDrum((s & 2) ? 'k' : 't', t, 0.6);
  // the layers
  if (L.boss > 0.05) {
    if (s === 0 || (T.n === 16 && s === 8)) mzDrum('B', t, 0.9 * L.boss);
    else if ((s & 1) === 0) mzDrum('D', t, 0.45 * L.boss);
    mzPluck(mzF(T, s & 1 ? 1 : 0, -1), t, 0.07 * L.boss, null, sd * 1.2);   // a low ostinato on the makam's first two degrees under the chase
  }
  if (L.horse > 0.05 && (T.n === 9 ? s % 3 !== 1 : (s & 3) !== 1)) { mzPluck(mzF(T, bd + ((s & 3) === 0 ? 0 : T.fifth), -1), t, 0.2 * L.horse, null, sd * 1.5); mzDrum((s & 3) === 0 ? 'd' : 'K', t, 0.7 * L.horse); }
  if (L.anka > 0.05 && (s & 3) === 2) mzBell(mzF(T, [4, 7, 9, 11][(bar + s) & 3], 0), 0.6, t, 0.05 * L.anka);
  if (L.gold > 0.05 && (s & 1) === 0) mzBell(mzF(T, [0, 2, 4, 7][(s >> 1) & 3], 1), 0.45, t, 0.075 * L.gold);
  if (L.shadow > 0.05 && s === 0 && (bar & 1) === 0) mzDrum('B', t, 0.5 * L.shadow);
  // the drone, set on the bar line
  if (s === 0) {
    const wh = T.whistle ? T.whistle[half & 7] : 0;
    mzDroneSet(t, mzF(T, 0, T.dro), T.drone * quiet + 0.55 * L.shadow + 0.2 * L.boss * (T.drone > 0 ? 1 : 0), wh);
  }
}
function mzTargets() {
  const run = STATE === 'run' || STATE === 'count';
  const big = run && BIO.on && dist > BIO.zA - 12 && dist < BIO.zB;
  return {
    boss: run && (bossHunting() || big) ? 1 : 0,
    anka: run && ANKA.ph === 'carry' ? 1 : 0,
    horse: run && HORSE.ph === 'ride' ? 1 : 0,
    gold: run && REALM.on && REALM.kind === 'gold' ? 1 : 0,
    shadow: run && REALM.on && REALM.kind !== 'gold' ? 1 : 0
  };
}
function mzLayers(dt) {
  const tg = mzTargets();
  for (const k in MZ.lv) { const a = MZ.lv[k], b = tg[k]; MZ.lv[k] = b > a ? Math.min(b, a + dt / 1.2) : Math.max(b, a - dt / 2.2); }
}
function mzStartTrack(key, t) {
  MZ.key = key; MZ.T = key === 'menu' ? TRACKS.menu : TRACKS.w[key] || TRACKS.w[0];
  mzOut().gain.setValueAtTime(MZ.T.g || 1, Math.max(t, AU.ac.currentTime));
  MZ.bar = 0; MZ.s = 0; MZ.next = t; MZ.prevF = 0; MZ.prevEnd = 0; MZ.fill = 0;
}
function musicTick() {
  const ac = AU.ac;
  if (!ac || ac.state !== 'running') return;
  if (!AU.playing && STATE === 'menu' && SAVE.music) musicStart('menu');
  if (!AU.playing || !MZ.T) return;
  mzLayers(0.025);
  if (MZ.next < ac.currentTime - 0.2) MZ.next = ac.currentTime + 0.05;
  let guard = 0;
  while (MZ.next < ac.currentTime + 0.12 && guard++ < 64) {
    if (MZ.s === 0 && MZ.pend != null) { const k = MZ.pend; MZ.pend = null; mzStartTrack(k, MZ.next); mzDrum('B', MZ.next, 0.8); }
    mzStep(MZ.T, MZ.bar, MZ.s, MZ.next);
    MZ.next += MZ.T.sd;
    if (++MZ.s >= MZ.T.n) { MZ.s = 0; MZ.bar = (MZ.bar + 1) & 31; if (MZ.fill > 0) MZ.fill--; }
  }
}
function musicStart(i) {
  if (!AU.ac) return;
  const t = AU.ac.currentTime + 0.06, rev = STATE === 'revive', key = i === 'menu' ? 'menu' : (STATE === 'run' || STATE === 'count' || rev) ? curTheme : i;
  AU.song = key === 'menu' ? 0 : key; AU.playing = true; MZ.pend = null;
  mzStartTrack(key, t + (key === 'menu' ? 0 : 0.12));
  if (key !== 'menu') { mzDrum('B', t, 0.7); if (rev) { mzDrum('B', t + 0.14, 0.5); mzDrum('D', t + 0.21, 0.5); mzDrum('D', t + 0.28, 0.6); } }
}
function musicSwitch(i) {
  if (!AU.ac) return;
  AU.song = i;
  if (!AU.playing || MZ.key === i) return;
  MZ.pend = i; MZ.fill = 1;
  mzSting('world', TRACKS.w[i] || TRACKS.w[0]);
}
function musicStop() { AU.playing = false; MZ.pend = null; if (AU.ac && AU._dr) AU._dr.out.gain.setTargetAtTime(0, AU.ac.currentTime, 0.15); }

/* ---- nağmeler: short phrases for the big moments ---- */
function mzSting(kind, T, dest) {
  if (!AU.ac) return;
  const t = AU.ac.currentTime + 0.02, D = dest || mzOut();
  if (kind === 'world') {
    mzDrum('B', t, 0.9, D);
    [0, 1, 2, 3, 4].forEach((d, i) => mzZurna(mzF(T, d, 0), i === 4 ? 0.55 : 0.08, t + 0.06 + i * 0.075, 0.075, D, i ? mzF(T, d - 1, 0) : 0));
    mzPluck(mzF(T, 0, -1), t + 0.36, 0.2, D); mzPluck(mzF(T, 4, -1), t + 0.36, 0.14, D);
  } else if (kind === 'over') {
    const S = { sc: SC.saba, root: 293.66 };
    [4, 3, 2, 1, 0].forEach((d, i) => mzPluck(mzF(S, d, 0), t + i * 0.17, 0.22, D, i === 4 ? 0.75 : 0.3));
    mzNey(mzF(S, 0, -1), 0.9, t + 0.68, 0.09, D); mzDrum('B', t + 0.68, 0.7, D);
  } else if (kind === 'record') {
    const S = { sc: SC.hicaz, root: 440 };
    mzDrum('B', t, 0.7, D); mzDrum('D', t + 0.24, 0.6, D);
    [0, 2, 3, 4, 7].forEach((d, i) => mzZurna(mzF(S, d, 0), i === 4 ? 0.6 : 0.1, t + i * 0.09, 0.09, D, i ? mzF(S, [0, 2, 3, 4, 7][i - 1], 0) : 0));
    mzBell(mzF(S, 7, 0), 0.9, t + 0.36, 0.07, D); mzDrum('B', t + 0.36, 0.8, D);
  }
}
SFX.over = () => mzSting('over', null, AU.sfx);
SFX.record = () => mzSting('record', null, AU.sfx);

/* ---- offline rendering, for the tests (a track or a stinger into an OfflineAudioContext, then the samples' measures) ---- */
async function mzOffline(key, bars, lv, sting) {
  const sr = 22050, T = key === 'menu' ? TRACKS.menu : TRACKS.w[key];
  const secs = sting ? 2.5 : bars * T.n * T.sd + 1.2;
  const oc = new OfflineAudioContext(1, Math.ceil(sr * secs), sr);
  const keep = { ac: AU.ac, music: AU.music, sfx: AU.sfx, p25: AU.p25, p12: AU.p12, dr: AU._dr, mzb: AU._mzb, noise: AU.noise, lv: { ...MZ.lv }, prevF: MZ.prevF, prevEnd: MZ.prevEnd, fill: MZ.fill };
  try {
    AU.ac = oc; AU.music = oc.createGain(); AU.music.gain.value = 0.3; AU.music.connect(oc.destination); AU.sfx = AU.music; AU._dr = null; AU._mzb = null; mzOut().gain.value = sting ? 1 : T.g || 1;
    if (!AU.noise) { const b = oc.createBuffer(1, sr, sr), d = b.getChannelData(0); for (let i = 0; i < sr; i++) d[i] = Math.random() * 2 - 1; AU.noise = b; }
    AU.p25 = pulseWave(oc, 0.25); AU.p12 = pulseWave(oc, 0.125);
    Object.assign(MZ.lv, { boss: 0, anka: 0, horse: 0, gold: 0, shadow: 0 }, lv || {}); MZ.prevF = 0; MZ.prevEnd = 0; MZ.fill = 0;
    if (sting) mzSting(sting, T, AU.music);
    else { let t = 0.05; for (let b = 0; b < bars; b++) for (let s = 0; s < T.n; s++) { mzStep(T, b, s, t); t += T.sd; } }
  } finally { Object.assign(AU, { ac: keep.ac, music: keep.music, sfx: keep.sfx, p25: keep.p25, p12: keep.p12, _dr: keep.dr, _mzb: keep.mzb, noise: keep.noise }); Object.assign(MZ.lv, keep.lv); MZ.prevF = keep.prevF; MZ.prevEnd = keep.prevEnd; MZ.fill = keep.fill; }
  const buf = await oc.startRendering(), d = buf.getChannelData(0);
  let pk = 0, ss = 0, sh = 0, nan = 0, lp = 0; const a = Math.exp((-2 * Math.PI * 200) / sr);
  for (let i = 0; i < d.length; i++) { const x = d[i]; if (x !== x) { nan++; continue; } pk = Math.max(pk, Math.abs(x)); ss += x * x; lp = a * lp + (1 - a) * x; sh += (x - lp) * (x - lp); }
  return { peak: pk, rms: Math.sqrt(ss / d.length), hp: Math.sqrt(sh / d.length), nan, secs, data: d, sr };
}
