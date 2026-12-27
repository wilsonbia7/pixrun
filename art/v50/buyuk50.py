"""One large still of every hero for the start page: python buyuk50.py <id> [scale] [samples] → art/v50/w/h/<id>.png (light) and <id>_i.png (what lies where).
The same scene as ../v38/herofr.py, a soft lamp more on the face; the wind is made in the game (art/v50/mask50.py says what bows)."""
import os, sys, time
H_ = os.path.dirname(os.path.abspath(__file__)); os.chdir(H_ + '/../v38'); sys.path.insert(0, os.getcwd())
import herofr as F, bpy
def face(*a):
    F_area((-.9, -3.4, 1.95), (0, 0, 1.62), 46, 0xffe6d2, .9); return F_sun(*a)
F_area, F_sun = F.area, F.sunlight; F.sunlight = face
n = sys.argv[1]; t = time.time(); F.shot(n + '_L', 0, 12, int(sys.argv[2]) if len(sys.argv) > 2 else 6, int(sys.argv[3]) if len(sys.argv) > 3 else 20)
for e in ('.png', '_i.png'): os.replace(f'w/h/{n}_L_0{e}', f'../v50/w/h/{n}{e}')
print(n, round(time.time() - t), 's')
