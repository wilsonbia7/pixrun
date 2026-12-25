# the playable sample page (DEMO=1): starts by itself, ends by itself. Runs after mk_v42a.py.
import os, sys; sys.path.insert(0, 'scripts')
if os.environ.get('DEMO'):
    from v38lib import Page
    p = Page('mk_v42b', dead=True); js = open('scripts/v42demo.js', encoding='utf-8').read().replace('@@KAPAK@@', open('art/v42/w/kapak.txt').read())
    p.rep("const SAVE_KEY = 'pixrun.save.v1';", "const SAVE_KEY = 'pixrun.ornek.save';")   # the sample never touches the save of the game
    p.t = __import__('re').sub(r'<title>.*?</title>', '<title>Pixrun yeni görüntü</title>\n<meta name="claude:search" content="Playable build of the pixel-art endless runner Pixrun with its new, finer picture: the whole game, nine lands, sixteen heroes and the boss fights, plus a half-minute run in any land that ends with a card showing the measured frame rate.">', p.t, count=1)
    p.rep("\ninit();\n\n}catch(e)", "\ninit();\n" + js + "\n}catch(e)"); p.done()
