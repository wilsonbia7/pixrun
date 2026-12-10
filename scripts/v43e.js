// ---- trap and giant sounds (all synthesised, like the rest) ----
Object.assign(SFX, {
  chain() { const t = AU.ac.currentTime; for (let i = 0; i < 5; i++) { noise(0.05, { type: 'bandpass', freq: 3200 + i * 260, q: 6, vol: 0.12, when: t + i * 0.045 }); tone(1900 + i * 140, 0.04, { type: 'triangle', vol: 0.025, when: t + i * 0.045 }); } tone(110, 0.25, { type: 'triangle', vol: 0.08, slide: 70, when: t + 0.2 }); },
  swing() { noise(0.32, { type: 'bandpass', freq: 260, freq2: 900, q: 2.2, vol: 0.13 }); noise(0.2, { type: 'bandpass', freq: 900, freq2: 300, q: 2, vol: 0.06, when: AU.ac.currentTime + 0.16 }); },
  thud() { noise(0.7, { type: 'lowpass', freq: 700, freq2: 60, vol: 0.5 }); tone(62, 0.6, { type: 'sine', vol: 0.32, slide: 30 }); tone(120, 0.18, { type: 'triangle', vol: 0.1, slide: 50 }); },
  rumble() { noise(1.1, { type: 'lowpass', freq: 260, freq2: 140, vol: 0.2 }); tone(48, 1.0, { type: 'sine', vol: 0.12, slide: 40, attack: 0.15 }); },
  thunk() { const t = AU.ac.currentTime; for (let i = 0; i < 6; i++) { noise(0.06, { type: 'bandpass', freq: 1400 + Math.random() * 600, q: 3, vol: 0.14, when: t + i * 0.07 + Math.random() * 0.03 }); tone(240, 0.05, { type: 'triangle', vol: 0.05, slide: 140, when: t + i * 0.07 }); } },
  warhorn() { tone(146, 0.9, { type: 'sawtooth', vol: 0.05, slide: 138, attack: 0.12 }); tone(220, 0.9, { type: 'sawtooth', vol: 0.025, slide: 208, attack: 0.18 }); noise(0.9, { type: 'bandpass', freq: 500, q: 3, vol: 0.04 }); },
  grunt() { const t = AU.ac.currentTime; for (let i = 0; i < 2; i++) { tone(95 - i * 10, 0.16, { type: 'sawtooth', vol: 0.07, slide: 70, when: t + i * 0.2 }); noise(0.14, { type: 'lowpass', freq: 700, freq2: 300, vol: 0.12, when: t + i * 0.2 }); } },
  grind() { noise(0.55, { type: 'bandpass', freq: 380, freq2: 220, q: 5, vol: 0.18 }); tone(70, 0.5, { type: 'sawtooth', vol: 0.03, slide: 55 }); },
  clang() { tone(1320, 0.3, { type: 'triangle', vol: 0.12, slide: 1250 }); tone(1980, 0.2, { type: 'sine', vol: 0.06 }); noise(0.08, { type: 'highpass', freq: 3500, vol: 0.2 }); },
  boulder() { noise(0.8, { type: 'lowpass', freq: 900, freq2: 70, vol: 0.5 }); tone(55, 0.7, { type: 'sine', vol: 0.3, slide: 28 }); noise(0.2, { type: 'bandpass', freq: 1500, q: 1.5, vol: 0.18 }); },
  stomp() { noise(0.45, { type: 'lowpass', freq: 380, freq2: 60, vol: 0.42 }); tone(44, 0.4, { type: 'sine', vol: 0.32, slide: 26 }); },
  roar() { const t = AU.ac.currentTime; tone(80, 1.4, { type: 'sawtooth', vol: 0.1, slide: 55, attack: 0.2 }); tone(121, 1.3, { type: 'sawtooth', vol: 0.05, slide: 82, attack: 0.25 }); noise(1.4, { type: 'bandpass', freq: 420, freq2: 220, q: 1.2, vol: 0.22 }); noise(0.6, { type: 'lowpass', freq: 300, vol: 0.2, when: t + 0.9 }); }
});
