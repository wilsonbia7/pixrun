# V39: the road's surface changes from stretch to stretch
import sys; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p145')
p.add(open('scripts/v39way.js', encoding='utf-8').read())
p.rep("diffuseColor.a = 1.0;'); }; return GTX[id] = m;\n}", "diffuseColor.a = 1.0;'); }; if (k === 'r') way39(m, th); return GTX[id] = m;\n}")
p.done()
