"""V48 · the second line painted on its own sheets: paketb48.py → e/esya48.json {n, 72|96|144: [columns, webp], 192: {name: webp}}; paketb48.py bak name… <out> : contact sheet. ASSET SLOT"""
import os, sys; os.environ["BL"] = "1"; H_ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H_, '..', 'v45')); import paket45 as P; from paket45 import *; from yeni48 import NM as N48, E_
P.W_ = E_; CO = 9
if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'bak':
        ns, out = sys.argv[2:-1], sys.argv[-1]; c = min(6, len(ns)); A = Image.new('RGBA', (300 * c, 300 * -(-len(ns) // c)), (24, 26, 34, 255))
        for i, n in enumerate(ns): f = f'{E_}/{n}.npz'; L = np.load(f)['L'].shape[0]; m = paint(f, L // 144, gain=.70, mn=3).resize((288, 288), 0); A.paste(m, (i % c * 300 + 6, i // c * 300 + 6), m)
        A.convert('RGB').save(out, quality=88); sys.exit()
    with ProcessPoolExecutor(4) as ex: R = dict(ex.map(one, N48))
    J = {'n': N48}
    for s in (72, 96, 144):
        A = Image.new('RGBA', (s * CO, s * -(-len(N48) // CO)))
        for i, n in enumerate(N48): A.paste(R[n][s], (i % CO * s, i // CO * s))
        J[str(s)] = [CO, b64(A)]; print(s, A.size, len(J[str(s)][1]) // 1024, 'KB')
    J['192'] = {n: b64(R[n][192]) for n in N48}; print(192, sum(map(len, J['192'].values())) // 1024, 'KB'); json.dump(J, open(E_ + '/esya48.json', 'w'))
