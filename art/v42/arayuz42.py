"""python3 art/v42/arayuz42.py → w/ui42.json: the modelled pieces of the interface (art/v38/raw) on the grid of the world, twice as fine as packui.py"""
import sys, os, json; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../v38'); import packui as U
A = {'kos': U.cut('raw/kos_raw.png', 344, 88, own=True), 'bar': U.cut('raw/bar_raw.png', 540, 72, False, True)}
for n in ('pazar', 'kahraman', 'oba', 'patron', 'yurt'): A['n_' + n] = U.cut(f'raw/n_{n}_raw.png', 54 if n != 'kahraman' else 44, 48)
json.dump({n: [*i.size, U.b64(i)] for n, i in A.items()}, open(H + '/w/ui42.json', 'w')); print({n: i.size for n, i in A.items()}, os.path.getsize(H + '/w/ui42.json'))
