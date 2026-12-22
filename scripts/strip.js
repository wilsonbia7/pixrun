/* strip.js <index.html>: takes the functions nobody calls out of the page (every version renamed the ones it replaced, so they pile up).
   Only top-level `function` declarations whose name stands nowhere else, neither in the page nor in a test; the end of each is found by
   the parser itself: the first closing brace at which the text is a whole function. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const F = process.argv[2]; let s = fs.readFileSync(F, 'utf8'); const n0 = s.length;
const W = (t) => t.replace(/'[A-Za-z0-9+\/=]{300,}'/g, "''").match(/[A-Za-z_$][\w$]*/g) || [];
const keep = new Set(); for (const f of fs.readdirSync(__dirname)) if (/\.js$/.test(f) && f !== 'strip.js') { const t = fs.readFileSync(path.join(__dirname, f), 'utf8'); if (/require\(/.test(t)) for (const w of W(t)) keep.add(w); }
const C = new Map(); for (const w of W(s)) C.set(w, (C.get(w) || 0) + 1);
const D = []; { const re = /^(?:async )?function\*? (\w+)\s*\(/gm; let m; while ((m = re.exec(s))) D.push({ n: m[1], a: m.index }); }
const seen = new Map(); for (const d of D) seen.set(d.n, (seen.get(d.n) || 0) + 1);
const end = (a) => { let p = a; for (let i = 0; i < 4000; i++) { p = s.indexOf('}', p + 1); if (p < 0) return -1; try { new vm.Script(s.slice(a, p + 1)); return p + 1; } catch (e) { /* not whole yet */ } } return -1; };
const cut = []; let more = true; while (more) { more = false; for (const d of D) { if (d.x || d.no || keep.has(d.n) || seen.get(d.n) > 1) continue; const c = C.get(d.n); if (c > 1 && !d.b) { if (c > 6) continue; }
  if (!d.b) { d.b = end(d.a); if (d.b < 0) { d.no = 1; continue; } d.w = W(s.slice(d.a, d.b)); d.me = d.w.filter((w) => w === d.n).length; } if (c - d.me > 0) continue; d.x = 1; more = true; cut.push(d); for (const w of d.w) C.set(w, C.get(w) - 1); } }
cut.sort((p, q) => q.a - p.a); for (const d of cut) { let b = d.b; const r = /^[ \t]*(?:\/\/[^\n]*)?\n/.exec(s.slice(b, b + 600)); if (r) b += r[0].length; s = s.slice(0, d.a) + s.slice(b); }
fs.writeFileSync(F, s); console.log('strip: ' + cut.length + ' unused functions, ' + Math.round((n0 - s.length) / 1024) + ' KB');
