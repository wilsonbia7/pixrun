# helpers of the V38 patches: replace a whole top-level function or constant of the page by name
import io, re
import os
P = os.environ.get('PAGE', 'work/index.html')   # PAGE: another page to work on, e.g. the V42 sample
class Page:
    # dead=True: the whole page still holds the old versions of a function (strip.js takes them out later), so a line may stand there more often: all of them change alike
    def __init__(s, tag, dead=False): s.tag = tag; s.dead = dead; s.t = io.open(P, encoding='utf-8').read()
    def rep(s, a, b, n=1):
        c = s.t.count(a)
        if c != n and not (s.dead and c > n): raise SystemExit('%s: %d× %r' % (s.tag, c, a[:110]))
        s.t = s.t.replace(a, b)
    def span(s, name):   # (from, to) of a top-level "function name(" or "const name ="
        m = [x for x in re.finditer(r'\n(?:async )?(?:function %s\(|(?:const|let|var) %s = )' % (re.escape(name), re.escape(name)), s.t)]
        if len(m) != 1: raise SystemExit('%s: %s found %d×' % (s.tag, name, len(m)))
        a = m[0].start() + 1; e = s.t.index('\n', a); L = s.t[a:e]
        if L.count('{') + L.count('(') + L.count('[') == L.count('}') + L.count(')') + L.count(']') or re.search(r'[};]\s*(//.*)?$', L) and not re.search(r'[{\[(]\s*(//.*)?$', L): return a, e
        q = re.compile(r'\n[}\])]+.*').search(s.t, e - 0); d = re.compile(r'\n(?:async )?(?:function [\w$]+\(|(?:const|let|var) [\w$]+ = )').search(s.t, e, q.end()); return a, d.start() if d else q.end()   # a piece that closes on an indented line ends where the next one begins
    def swap(s, name, new): a, e = s.span(name); s.t = s.t[:a] + new.strip('\n') + s.t[e:]
    def old(s, name, tag):   # keeps the old one under another name, so the new one may call it
        a, e = s.span(name); L = s.t[a:e]; q = L.replace('function ' + name + '(', 'function ' + name + '__' + tag + '(', 1)
        if q == L: raise SystemExit('%s: %s is no function' % (s.tag, name))
        s.t = s.t[:a] + q + s.t[e:]
    def add(s, js): s.rep('function init() {\n  loadSave();', js.rstrip('\n') + '\nfunction init() {\n  loadSave();')
    def done(s): io.open(P, 'w', encoding='utf-8').write(s.t); print(s.tag, 'ok')
