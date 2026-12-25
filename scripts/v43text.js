/* ===== V43 · letters measured by us. Some phones answer 0 when asked how wide a line is (the line then starts at the middle or at the edge
   and two lines fall on each other), so nobody is asked any more: the widths stand in the faces themselves. The title face gives every letter
   one em, the text face the units below (1/56 of 3 em = 75/1400 em). scripts/mk_v42e.py checks them against the embedded face when it builds. ===== */
const UFAD = {"3": "!',.:;I`il|·İı‘’", "4": " jÎî•", "5": "()[]{}", "6": "\"*/L\\ft“”‹›", "7": "+-=?EFJKTkrsy°Éş−", "8": "$0123456789ABCDGHOPQRSUVX^_abcdeghnopquvxz~±ÂÇÖ×ÛÜâçéöûüĞğŞπ–←↑→↓↔∞≈≤≥▲▶▸▼◂◆★♥✦", "9": "<>NYZ…", "10": "M", "11": "&Wmw—", "12": "#%@"};
const UFAM = new Map(); for (const k in UFAD) for (const c of UFAD[k]) UFAM.set(c, k * 75 / 1400);
function uiEm(str, title) { if (title) return [...str].length; let w = 0; for (const c of str) w += UFAM.get(c) || 0.482; return w; }
