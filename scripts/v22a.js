/* v22a · SES TAKILMASI: the coin sound stuttered in the boss fights. Every coin built two fresh oscillators with a periodic wave;
   in a fight (boss roars, stomps and the faster music on top) a coin line taken at 20+ m/s made ~30 of them a second and a phone's
   audio thread fell behind, so the sound broke up. The coin is now one sample rendered once into a buffer (a cheap buffer source per
   coin), coins closer than 45 ms merge into one, and a run of coins climbs a little in pitch (up to 7 steps, back down after 0.4 s
   without a coin). Every other effect is merged when the same one was started less than 35 ms before, so a burst of identical
   sounds in one frame cannot pile up either. */
const SFXQ = { last: {}, coinBuf: null, coinAc: null, coinT: -1, step: 0 };
function coinBuf(ac) {
  if (SFXQ.coinBuf && SFXQ.coinAc === ac) return SFXQ.coinBuf;
  const sr = ac.sampleRate, len = Math.ceil(sr * 0.16), b = ac.createBuffer(1, len, sr), d = b.getChannelData(0);
  const note = (f, t0, dur) => {   // a 25% pulse with a fast attack and an exponential fall, like tone() made it
    const i0 = Math.floor(t0 * sr), n = Math.floor(dur * sr), per = sr / f;
    for (let i = 0; i < n && i0 + i < len; i++) {
      const ph = (i % per) / per, v = (ph < 0.25 ? 1 : -1 / 3) * 0.75, a = Math.min(1, i / (0.004 * sr)), e = Math.exp(-i / (dur * sr) * 5.5);
      d[i0 + i] += v * a * e * 0.1;
    }
  };
  note(1318, 0, 0.05); note(1975, 0.05, 0.09);
  SFXQ.coinBuf = b; SFXQ.coinAc = ac; return b;
}
SFX.coin = function () {
  const ac = AU.ac, t = ac.currentTime;
  if (t - SFXQ.coinT < 0.045) return;
  SFXQ.step = t - SFXQ.coinT < 0.4 ? Math.min(7, SFXQ.step + 1) : 0; SFXQ.coinT = t;
  const s = ac.createBufferSource(); s.buffer = coinBuf(ac); s.playbackRate.value = Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12][SFXQ.step] / 24);
  s.connect(AU.sfx); s.start(t);
};
function sfx(name) {
  if (name !== 'coin' && AU.ac) { const t = AU.ac.currentTime, l = SFXQ.last[name]; if (l != null && t - l >= 0 && t - l < 0.035) return; SFXQ.last[name] = t; }
  sfx__v28(name);
}
