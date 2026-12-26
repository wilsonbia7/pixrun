"""V45 · small pictures for the KIYAFET page: the three hats of the outfits and a plain caftan: → w/sapka45.json"""
import os, sys, io, json, base64; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H + '/..']; os.environ['BL'] = '1'
import kit45, giy45 as G; from kit45 import *; from PIL import Image
A = Image.new('RGBA', (72 * 3, 72))
for i, n in enumerate(('kis', 'kul', 'toren')): it = getattr(G, n)()[0]; q = f'{H}/w/sapka_{n}'; shot(it, q, (68, 68), 4, view=(22, 6), smp=24); paint(q + '.npz', 4).save(q + '.png'); A.paste(Image.open(q + '.png'), (72 * i + 2, 2))
A.save(H + '/w/sapka45.png'); b = io.BytesIO(); A.save(b, 'WEBP', lossless=True, method=6); json.dump(base64.b64encode(b.getvalue()).decode(), open(H + '/w/sapka45.json', 'w')); print(len(b.getvalue()) // 1024, 'KB')
