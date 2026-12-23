// syntax.js <page>: every script in the page must parse, or the build stops here
const vm = require('vm'), s = require('fs').readFileSync(process.argv[2], 'utf8'); let n = 0;
for (const m of s.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) { if (/json|module/.test(m[1])) continue; try { new vm.Script(m[2]); n++; } catch (e) { console.error('SYNTAX: ' + String(e.stack).slice(0, 400)); process.exit(1); } }
if (!n) { console.error('SYNTAX: no script found'); process.exit(1); } console.log('syntax ok');
