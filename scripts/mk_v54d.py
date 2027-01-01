"""V54-4 · progress: fast at first, then slower; a run is paid for its own metres"""
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v54d'); H = os.path.dirname(os.path.abspath(__file__))
lay(p, io.open(os.path.join(H, 'v54gelisim.js'), encoding='utf-8').read())
p.done()
