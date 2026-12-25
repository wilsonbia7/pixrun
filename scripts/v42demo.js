/* ---------- the sample page: straight into the first stop of Harabe Ormanı, half a minute, then a card with the measured speed; nobody dies here ---------- */
(() => {
  const KAPAK = '@@KAPAK@@';   // ASSET SLOT (sample cover): one frame of the scene itself
  const D = { on: 0, t: [], n: 0, q: 0, last: 0, end: 560 };
  const st = document.createElement('style'); st.textContent = "#d42{position:fixed;inset:0;z-index:99;display:flex;align-items:flex-end;justify-content:center;padding:0 16px calc(28px + env(safe-area-inset-bottom,0px));background:#17355c center/cover no-repeat;image-rendering:pixelated;color:#fff2d6;font:22px/1.25 'PxB',monospace;text-align:center}#d42>div{width:100%;max-width:400px;display:flex;flex-direction:column;align-items:center;gap:14px;padding:20px 16px 22px;background:#1a1230;box-shadow:0 0 0 3px #0c0818,0 0 0 6px #d89a3c,0 0 0 9px #0c0818}#d42 b{font:20px/1.3 'PxT',monospace;color:#ffc860;font-weight:400}#d42 p{margin:0}#d42 button{font:28px/1 'PxB',monospace;color:#2a1420;background:#ffc048;border:0;box-shadow:inset 0 -6px 0 #c8742c;padding:16px 44px 20px;cursor:pointer}#d42 button:active{transform:translateY(3px)}#d42 table{border-spacing:14px 2px}#d42 td:first-child{text-align:right;color:#c8b8d8}#d42 td:last-child{text-align:left;white-space:nowrap}"; document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'd42'; document.body.appendChild(box);
  const card = (h, cls) => { box.className = cls; box.innerHTML = '<div>' + h + '</div>'; box.style.backgroundImage = 'url(data:image/webp;base64,' + KAPAK + ')'; box.style.display = 'flex'; const b = box.querySelector('button'); b.onclick = go; };
  function go() { box.style.display = 'none'; D.t = []; D.on = 1; D.last = 0; GOD = false; SAVE.runs = Math.max(9, SAVE.runs || 0); HOME.out = 0; if (AU.ac && AU.ac.state === 'suspended') AU.ac.resume().catch(() => {}); stPartBegin(0, 0, false); let k = 0; const w = () => { if (STATE === 'run') return; if (++k > 8) { try { storyGo(); } catch (e) { } } if (k < 60) setTimeout(w, 120); }; setTimeout(w, 200); }
  function end() {
    D.on = 0; pauseGame(); const a = D.t.slice().sort((x, y) => x - y), n = a.length || 1, avg = a.reduce((x, y) => x + y, 0) / n, p99 = a[Math.min(n - 1, Math.floor(n * 0.99))] || 0, m = Math.round(1000 / avg);
    card('<b>ÖRNEK SAHNE BİTTİ</b><table><tr><td>Ortalama hız</td><td>' + m + ' kare/sn</td></tr><tr><td>En yavaş anlar</td><td>' + Math.round(1000 / p99) + ' kare/sn</td></tr><tr><td>Çizim ızgarası</td><td>' + AW + ' × ' + AH + '</td></tr><tr><td>Kalite kademesi</td><td>' + (QUAL.idx + 1) + ' / ' + QLAD.length + '</td></tr></table><p>Bu kartın ekran görüntüsünü bana atabilirsin.</p><button>TEKRAR KOŞ</button>', 'e');
  }
  const tick = (t) => { requestAnimationFrame(tick); if (!D.on) return; if (STATE === 'run') { HP.v = HP.max; if (D.last && t - D.last < 1000 && dist > 40) D.t.push(t - D.last); D.last = t; if (dist > D.end) end(); } else { D.last = 0; if (STATE === 'dying' || STATE === 'revive' || STATE === 'over') go(); } }; requestAnimationFrame(tick);
  pgToast = () => {};   // no notes over the picture here
  window.__d42 = D;
  card('<b>HARABE ORMANI</b><p>Yeni görüntünün örnek sahnesi. Yaklaşık yarım dakika sürer, burada ölmek yok.</p><button>KOŞ</button>', '');
})();
