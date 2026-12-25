"""V42 · portraits of the five people who walk beside the hero: python insan42.py <ids> → w/yol/<id>_b.png, _i.png + index pictures; then python yoldas42.py paint <ids>.
Body, clothes and light are the heroes' (../v38/heroes16.py, herofr.py). ASSET SLOT (companions 42, people): HD = where each head is, in units of the 256 x 372 frame"""
import os, sys, shutil; H_ = os.path.dirname(os.path.abspath(__file__)); os.chdir(H_ + '/../v38'); sys.path.insert(0, os.getcwd()); import herofr as F
HD = dict(erten=(117, 112), kamana=(116, 128), toygar=(114, 104), ceri=(116, 104), aybike=(118, 110)); X, Y = F.X0, F.Y0; O = H_ + '/w/yol/'
for i in sys.argv[1:] or HD:
    for v, box, sc, smp in (('b', (X, Y, 256, 372), 3, 26), ('i', (X + HD[i][0] - 32, Y + HD[i][1] - 32, 64, 64), 6, 40)):
        F.X0, F.Y0, F.W0, F.H0 = box; F.shot(i + '_L', 90 if v == 'b' else 91, 100000, sc, smp); n = 90 if v == 'b' else 91; [shutil.move(f'w/h/{i}_L_{n}{q}.png', f'{O}{i}_{v}{q}.png') for q in ('', '_i')]; print(i, v, flush=True)
