"""What is sculpted on each creature: clay (add), strokes (st: cut < 0, raised > 0), skin kind and triangle budget. Local frames of the rig parts."""
import rig as R
from rig import ell, musc, st, st2, pair, S2, hide, rockskin, coat, smooth, scales, weave, wet, crag, plume, mane, piece, tufts, voro
from kit import rgb, mix, prism, tube, spline, join, Geo
import math, numpy as np


# ---------- limbs shared by the big men: L length down −y, r thickness ----------
def upper(L, r, side=0.0):
    return lambda: dict(add=[ell(0, -0.08 * L, 0, r * 1.12, L * 0.24, r * 1.1), ell(0.02, -0.46 * L, r * 0.36, r * 0.72, L * 0.27, r * 0.66, 0.06), ell(0, -0.5 * L, -r * 0.36, r * 0.74, L * 0.3, r * 0.62, -0.05), ell(-r * 0.3, -0.62 * L, -r * 0.28, r * 0.42, L * 0.2, r * 0.42)],
        st=[st2([(r * 0.95, -0.2 * L, r * 0.1), (r * 0.9, -0.45 * L, r * 0.08), (r * 0.72, -0.72 * L, r * 0.12)], r * 0.17, -r * 0.12, -0.25), st([(-r * 0.7, -0.26 * L, r * 0.65), (0, -0.3 * L, r * 0.98), (r * 0.7, -0.26 * L, r * 0.65)], r * 0.16, -r * 0.1, -0.22), st([(r * 0.3, -0.3 * L, r * 0.95), (r * 0.12, -0.45 * L, r * 1.05), (r * 0.26, -0.62 * L, r * 0.92), (r * 0.1, -0.8 * L, r * 0.7)], r * 0.07, r * 0.06, 0.05)])


def fore(L, r):
    return lambda: dict(add=[musc([(r * 0.3, 0, 0.05), (r * 0.42, -0.25 * L, r * 0.2), (r * 0.1, -0.7 * L, r * 0.1)], [r * 0.4, r * 0.62, r * 0.26]), musc([(-r * 0.3, 0, 0), (-r * 0.36, -0.28 * L, -r * 0.05), (-r * 0.1, -0.72 * L, 0)], [r * 0.4, r * 0.58, r * 0.26]), ell(0, 0, -r * 0.42, r * 0.46, r * 0.5, r * 0.4)],
        st=[st([(r * 0.05, -0.02 * L, r * 0.8), (0, -0.3 * L, r * 0.95), (0, -0.7 * L, r * 0.66)], r * 0.15, -r * 0.12, -0.22), st([(r * 0.5, -0.12 * L, r * 0.7), (r * 0.3, -0.35 * L, r * 0.85), (r * 0.36, -0.6 * L, r * 0.6)], r * 0.07, r * 0.06, 0.05)])


def thigh(L, r):
    return lambda: dict(add=[musc([(r * 0.42, -0.05 * L, r * 0.2), (r * 0.5, -0.42 * L, r * 0.34), (r * 0.26, -0.84 * L, r * 0.3)], [r * 0.45, r * 0.6, r * 0.3]), musc([(-r * 0.4, -0.05 * L, r * 0.2), (-r * 0.42, -0.5 * L, r * 0.34), (-r * 0.28, -0.88 * L, r * 0.32)], [r * 0.45, r * 0.56, r * 0.34]), ell(0, -0.4 * L, r * 0.46, r * 0.46, L * 0.38, r * 0.5), ell(0, -0.45 * L, -r * 0.4, r * 0.7, L * 0.36, r * 0.55), ell(0, -0.97 * L, r * 0.42, r * 0.36, r * 0.36, r * 0.3)],
        st=[st2([(r * 0.3, -0.15 * L, r * 0.94), (r * 0.34, -0.5 * L, r * 0.98), (r * 0.16, -0.82 * L, r * 0.8)], r * 0.13, -r * 0.1, -0.2), st2([(r * 0.98, -0.1 * L, -r * 0.05), (r * 0.98, -0.5 * L, -r * 0.05), (r * 0.7, -0.86 * L, 0)], r * 0.15, -r * 0.1, -0.2)])


def shin(L, r):
    return lambda: dict(add=[musc([(r * 0.3, -0.02 * L, -r * 0.35), (r * 0.42, -0.28 * L, -r * 0.5), (r * 0.1, -0.7 * L, -r * 0.2)], [r * 0.4, r * 0.62, r * 0.24]), musc([(-r * 0.3, -0.02 * L, -r * 0.35), (-r * 0.42, -0.32 * L, -r * 0.5), (-r * 0.1, -0.74 * L, -r * 0.2)], [r * 0.4, r * 0.6, r * 0.24]), musc([(0, -0.04 * L, r * 0.5), (0, -0.4 * L, r * 0.58), (0, -0.85 * L, r * 0.36)], [r * 0.3, r * 0.26, r * 0.2])],
        st=[st([(0, -0.08 * L, -r * 0.9), (0, -0.4 * L, -r * 1.05), (0, -0.7 * L, -r * 0.6)], r * 0.16, -r * 0.14, -0.22), st2([(r * 0.4, -0.1 * L, r * 0.75), (r * 0.36, -0.5 * L, r * 0.7), (r * 0.25, -0.85 * L, r * 0.5)], r * 0.13, -r * 0.08, -0.18)])


# ---------- Tepegöz ----------
def tg_torso(): return dict(
    add=[ell(0, 0.52, 0.34, 0.96, 0.7, 0.7), pair(lambda s: ell(s * 0.56, 1.74, 0.62, 0.68, 0.44, 0.44, 0.12, 0, -s * 0.2)), pair(lambda s: ell(s * 1.4, 2.06, 0.05, 0.6, 0.62, 0.64)), pair(lambda s: musc([(s * 0.2, 2.62, -0.1), (s * 0.75, 2.5, -0.1), (s * 1.35, 2.3, -0.05)], [0.34, 0.33, 0.26])),
         pair(lambda s: ell(s * 1.12, 1.3, -0.1, 0.42, 0.85, 0.6, 0, 0, s * 0.12)), pair(lambda s: ell(s * 0.86, 0.36, 0.3, 0.3, 0.42, 0.5)), pair(lambda s: musc([(s * 0.12, 2.25, 0.62), (s * 0.7, 2.36, 0.55), (s * 1.3, 2.36, 0.3)], [0.1, 0.11, 0.1]))],
    st=[st([(0, 2.05, 0.95), (0, 1.7, 1.02), (0, 1.32, 1.08)], 0.09, -0.09, -0.35), st2([(0.06, 1.36, 1.1), (0.5, 1.24, 1.08), (1.0, 1.36, 0.86), (1.22, 1.62, 0.6)], 0.085, -0.10, -0.38), st([(0, 1.25, 1.06), (0, 0.9, 1.1), (0, 0.56, 1.08)], 0.07, -0.045, -0.2),
        st([(-0.72, 1.02, 0.82), (-0.3, 0.95, 1.05), (0.3, 0.95, 1.05), (0.72, 1.02, 0.82)], 0.065, -0.05, -0.24), st([(-0.86, 0.28, 0.75), (-0.4, 0.12, 0.98), (0.4, 0.12, 0.98), (0.86, 0.28, 0.75)], 0.075, -0.075, -0.3), st([(0, 0.5, 1.06)], 0.1, -0.12, -0.55, fade=False),
        [q for k in range(3) for q in st2([(0.8, 1.16 - k * 0.2, 0.82 - k * 0.02), (1.02, 1.08 - k * 0.2, 0.55), (1.12, 1.1 - k * 0.2, 0.2)], 0.06, -0.045, -0.2)], st2([(0.62, 2.12, 0.74), (0.95, 1.92, 0.78), (1.1, 1.7, 0.72)], 0.08, -0.06, -0.25), st2([(0.75, 1.95, 1.0), (0.5, 1.8, 1.08), (0.62, 1.58, 1.1), (0.4, 1.42, 1.08)], 0.028, 0.028, 0.06), st([(0, 2.3, -0.7), (0, 1.4, -0.95), (0, 0.3, -0.7)], 0.13, -0.12, -0.3)])


def tg_brow(b):
    """bristling brows along the ridge above the one eye"""
    def w(c, n): x = np.abs(c[:, 0]); y = np.interp(x, [0, 0.12, 0.38, 0.66], [1.60, 1.68, 1.73, 1.52]); return (np.abs(c[:, 1] - y) < 0.075) * (x > 0.09) * (x < 0.68) * (c[:, 2] > 0.45) + 1e-9
    L = []
    for s in (1, -1): L.append(tufts(b, 150, 0.2, 0.026, [0x2e1f17, 0x3e2c20, 0x17100c], (s * 0.9, 0.15, 0.35), lambda c, n, s=s: w(c, n) * (c[:, 0] * s > 0) + 1e-12, 11 + s, 0.55))
    return L


def tg_head(): return dict(
    add=[pair(lambda s: ell(s * 0.5, 0.74, 0.5, 0.36, 0.24, 0.3, 0, 0, s * 0.3)), musc([(-0.74, 1.4, 0.5), (-0.4, 1.62, 0.8), (0, 1.58, 0.92), (0.4, 1.62, 0.8), (0.74, 1.4, 0.5)], [0.12, 0.2, 0.17, 0.2, 0.12]), pair(lambda s: ell(s * 0.5, 0.34, 0.26, 0.34, 0.4, 0.46)), ell(0, 0.14, 0.66, 0.34, 0.2, 0.26), pair(lambda s: ell(s * 0.62, 1.16, 0.2, 0.3, 0.42, 0.42)), ell(0, 0.86, 0.94, 0.13, 0.2, 0.13)],
    st=[st([(-0.5, 1.86, 0.56), (-0.2, 1.8, 0.78), (0.2, 1.8, 0.78), (0.5, 1.86, 0.56)], 0.045, -0.045, -0.3), st([(-0.42, 1.98, 0.46), (0, 1.93, 0.66), (0.42, 1.98, 0.46)], 0.04, -0.035, -0.25), st([(0, 1.7, 0.98), (0.02, 1.56, 1.1)], 0.045, -0.05, -0.3), st2([(0.2, 0.8, 0.98), (0.4, 0.62, 0.9), (0.56, 0.4, 0.78)], 0.05, -0.06, -0.35),
        st2([(0.5, 1.02, 0.72), (0.68, 0.98, 0.56), (0.8, 1.04, 0.38)], 0.035, -0.035, -0.25), st2([(0.5, 0.95, 0.74), (0.66, 0.86, 0.62), (0.8, 0.86, 0.42)], 0.035, -0.035, -0.25), st2([(0.3, 0.16, 0.86), (0.5, 0.1, 0.72), (0.66, 0.02, 0.5)], 0.045, -0.04, -0.25), st2([(0.16, 0.95, 0.98), (0.14, 0.82, 1.06)], 0.035, -0.03, -0.2), st2([(0.62, 1.7, 0.42), (0.78, 1.5, 0.36), (0.8, 1.3, 0.34)], 0.03, 0.025, 0.05)])


# ---------- Evren ----------
def sail(b):
    """a sail of spines and torn membrane standing on a serpent's back; the segment runs along z"""
    V = b['V']; r = float(np.percentile(V[:, 1], 99)); L = float(V[:, 2].max()); Z = [L * 0.55, L * 0.02, -L * 0.52]; H = [r * 0.62, r * 0.86, r * 0.66]; tip = [(z - 0.42 * h - 0.1, r * 0.92 + h) for z, h in zip(Z, H)]; out = []
    pts = [(L * 0.95, r * 0.80)]
    for k, (z, y) in enumerate(tip):
        a = pts[-1]; pts += [((a[0] + z) / 2 + 0.03, (a[1] + y) / 2 - 0.13 * r - (0.02 if k else 0)), (z, y)]
    pts += [(-L * 0.98, r * 1.12), (-L * 1.02, r * 0.78)]; n = 7; q = spline([(0.0, p[0], p[1]) for p in pts], 3); base = np.linspace(L * 0.95, -L * 1.02, len(q)); VV = []; m = len(q)
    for side in (1, -1):
        for j in range(n):
            t = j / (n - 1); y = r * 0.74 * (1 - t) + q[:, 2] * t; z = base * (1 - t) + q[:, 1] * t; x = 0.035 * r * np.sin(z * 9 / max(r, 0.2)) * t + side * 0.022 * r * (1.15 - t); VV.append(np.stack([x, y, z], 1))
    VV = np.vstack(VV); F = []
    for s in range(2):
        for j in range(n - 1):
            for i in range(m - 1): a, c = s * n * m + j * m + i, s * n * m + (j + 1) * m + i; f = [a, a + 1, c + 1, c]; F.append(f if s else f[::-1])
    e = lambda P: np.clip((P[:, 1] - r * 0.8) / (r * 0.95), 0, 1)[:, None]; w = lambda P: (0.86 + 0.14 * np.sin(P[:, 2] * 34 / max(r, 0.3)))[:, None]
    out.append(piece(Geo(VV, F), lambda P: (rgb(0x7a1e58) * (1 - e(P)) + rgb(0xff5a9c) * e(P)) * w(P), 0.25, 60))
    for z, h, (tz, ty) in zip(Z, H, tip): out.append(piece(tube(spline([(0, r * 0.75, z + 0.06), (0, r * 0.9 + h * 0.5, z - h * 0.12), (0.035 * r * math.sin(tz * 9 / max(r, 0.2)), ty + 0.05, tz - 0.03)], 4), [0.07 * r, 0.05 * r, 0.008], 6), lambda P: mix(0xb8862e, 0xffe08a, np.clip((P[:, 1] - r) / (h + 0.05), 0, 1)[:, None]), 0.6))
    return out
def ev_head(): return dict(
    add=[pair(lambda s: musc([(s * 0.3, 0.34, 0.86), (s * 0.4, 0.44, 0.5), (s * 0.44, 0.5, 0.1), (s * 0.4, 0.5, -0.4)], [0.06, 0.12, 0.13, 0.05])), pair(lambda s: ell(s * 0.4, 0.06, 0.02, 0.2, 0.3, 0.42)), pair(lambda s: musc([(s * 0.36, -0.05, 0.1), (s * 0.31, -0.02, 0.62), (s * 0.2, -0.02, 1.16), (0, -0.03, 1.36)], [0.07, 0.065, 0.06, 0.06])), musc([(0, 0.44, 0.5), (0, 0.33, 0.9), (0, 0.26, 1.24)], [0.12, 0.09, 0.08]), pair(lambda s: ell(s * 0.13, 0.22, 1.18, 0.11, 0.09, 0.15))],
    st=[st2([(0.28, 0.1, 1.0), (0.36, 0.12, 0.6), (0.42, 0.06, 0.32)], 0.05, -0.05, -0.3), st2([(0.44, 0.2, 0.5), (0.5, 0.12, 0.2), (0.48, 0.0, -0.1)], 0.045, -0.045, -0.3), [q for k in range(3) for q in st2([(0.16, 0.38 - k * 0.03, 0.66 + k * 0.16), (0.27, 0.26 - k * 0.03, 0.68 + k * 0.16)], 0.032, -0.03, -0.25)], st2([(0.5, -0.02, -0.1), (0.5, 0.2, -0.3), (0.42, 0.42, -0.42)], 0.05, -0.05, -0.3)])


# ---------- Albastı ----------
def ab_head(): return dict(
    add=[pair(lambda s: ell(s * 0.17, 0.27, 0.2, 0.075, 0.05, 0.08, 0, 0, s * 0.4)), musc([(-0.24, 0.47, 0.18), (-0.12, 0.5, 0.28), (0, 0.47, 0.31), (0.12, 0.5, 0.28), (0.24, 0.47, 0.18)], [0.03, 0.045, 0.035, 0.045, 0.03]), ell(0, -0.12, 0.2, 0.07, 0.06, 0.07), pair(lambda s: ell(s * 0.03, 0.17, 0.38, 0.03, 0.028, 0.04)), pair(lambda s: musc([(s * 0.22, 0.2, 0.05), (s * 0.18, 0.02, 0.14), (s * 0.06, -0.12, 0.2)], [0.05, 0.035, 0.03]))],
    st=[st2([(0.2, 0.2, 0.26), (0.17, 0.08, 0.26), (0.12, -0.03, 0.24)], 0.045, -0.045, -0.35), st2([(0.05, 0.38, 0.3), (0.14, 0.31, 0.3), (0.23, 0.35, 0.22)], 0.022, -0.018, -0.3), st2([(0.05, 0.2, 0.32), (0.1, 0.12, 0.3), (0.12, 0.03, 0.27)], 0.016, -0.014, -0.3), [st([(-0.14, 0.58 + k * 0.045, 0.28 - k * 0.015), (0, 0.565 + k * 0.045, 0.32 - k * 0.015), (0.14, 0.58 + k * 0.045, 0.28 - k * 0.015)], 0.014, -0.01, -0.2) for k in range(3)]])
def ab_robe(): return dict(add=[pair(lambda s: ell(s * 0.2, 2.95, 0.2, 0.2, 0.2, 0.16)), pair(lambda s: ell(s * 0.42, 3.22, 0, 0.24, 0.18, 0.24))],
    st=[st([(math.sin(a) * r0, y0, math.cos(a) * r0 * 0.84), (math.sin(a + 0.12) * r1, y1, math.cos(a + 0.12) * r1 * 0.86), (math.sin(a + 0.05) * r2, 0.3, math.cos(a + 0.05) * r2 * 0.88)], 0.05, -0.05, -0.22) for a, r0, y0, r1, y1, r2 in [(k * 0.449 + 0.2, 0.44, 2.2 - (k % 3) * 0.2, 0.62, 1.2, 1.02) for k in range(14)]] + [st([(-0.42, 3.05, 0.3), (0, 2.72, 0.4), (0.3, 2.5, 0.3)], 0.04, -0.025, -0.15)])


# ---------- Yelbegen ----------
def yb_torso(): return dict(
    add=[ell(0, 0.72, 0.42, 1.08, 0.86, 0.8), pair(lambda s: ell(s * 0.74, 2.02, 0.68, 0.84, 0.54, 0.56, 0.12, 0, -s * 0.16)), pair(lambda s: ell(s * 1.76, 2.55, 0.02, 0.72, 0.7, 0.74)), pair(lambda s: musc([(s * 0.4, 3.1, -0.15), (s * 1.0, 3.02, -0.15), (s * 1.7, 2.8, -0.08)], [0.34, 0.36, 0.3])), pair(lambda s: ell(s * 1.42, 1.6, -0.1, 0.5, 0.95, 0.7, 0, 0, s * 0.14)), pair(lambda s: ell(s * 0.98, 0.5, 0.35, 0.34, 0.5, 0.56))],
    st=[st([(0, 2.35, 1.1), (0, 1.95, 1.2), (0, 1.5, 1.2)], 0.1, -0.1, -0.35), st2([(0.08, 1.56, 1.22), (0.7, 1.44, 1.2), (1.3, 1.6, 0.9), (1.55, 1.95, 0.6)], 0.095, -0.12, -0.38), [q for k in range(3) for q in st2([(0.95, 1.32 - k * 0.22, 0.98 - k * 0.02), (1.22, 1.24 - k * 0.22, 0.7), (1.38, 1.26 - k * 0.22, 0.3)], 0.065, -0.05, -0.2)],
        st2([(0.85, 2.5, 0.86), (1.22, 2.3, 0.9), (1.42, 2.0, 0.82)], 0.085, -0.07, -0.25), st([(-0.9, 0.36, 0.95), (0, 0.16, 1.2), (0.9, 0.36, 0.95)], 0.08, -0.07, -0.28), st([(0, 2.8, -0.85), (0, 1.8, -1.1), (0, 0.3, -0.8)], 0.15, -0.13, -0.3)])
def yb_head(S): return lambda: dict(
    add=[pair(lambda s: musc([(s * 0.05 * S, 0.38 * S, 0.66 * S), (s * 0.19 * S, 0.42 * S, 0.4 * S), (s * 0.36 * S, 0.42 * S, 0.06 * S)], [0.05 * S, 0.09 * S, 0.06 * S])), pair(lambda s: ell(s * 0.28 * S, 0.14 * S, 0.14 * S, 0.14 * S, 0.15 * S, 0.24 * S)), pair(lambda s: ell(s * 0.08 * S, 0.2 * S, 0.74 * S, 0.075 * S, 0.06 * S, 0.09 * S)), musc([(0, 0.36 * S, 0.4 * S), (0, 0.28 * S, 0.72 * S)], [0.08 * S, 0.06 * S]), pair(lambda s: musc([(s * 0.22 * S, 0.09 * S, 0.2 * S), (s * 0.18 * S, 0.1 * S, 0.5 * S), (s * 0.08 * S, 0.1 * S, 0.76 * S)], [0.05 * S, 0.045 * S, 0.045 * S]))],
    st=[st2([(0.12 * S, 0.3 * S, 0.62 * S), (0.19 * S, 0.22 * S, 0.48 * S), (0.28 * S, 0.2 * S, 0.34 * S)], 0.032 * S, -0.032 * S, -0.3), [q for k in range(3) for q in st2([(0.07 * S, (0.33 - k * 0.02) * S, (0.5 + k * 0.08) * S), (0.15 * S, (0.25 - k * 0.02) * S, (0.52 + k * 0.08) * S)], 0.02 * S, -0.016 * S, -0.25)]])


# ---------- Ateş Devi ----------
def adv_torso(): return dict(add=[pair(lambda s: ell(s * 0.7, 2.75, 0.45, 0.85, 0.6, 0.6, 0, 0, -s * 0.15)), pair(lambda s: ell(s * 1.5, 3.2, 0, 0.75, 0.6, 0.7)), ell(0, 2.05, 0.3, 0.95, 0.5, 0.68), pair(lambda s: ell(s * 0.7, 3.6, -0.2, 0.7, 0.35, 0.5, 0, 0, -s * 0.3))],
    st=[st([(0, 3.3, 0.9), (0, 2.8, 1.05), (0, 2.3, 1.0)], 0.1, -0.1, -0.3), st2([(0.1, 2.28, 1.02), (0.8, 2.15, 0.98), (1.4, 2.4, 0.6)], 0.1, -0.12, -0.3)])


# ---------- Kum Cini ----------
def kc_chest(): return dict(
    add=[pair(lambda s: ell(s * 0.46, 3.92, 0.42, 0.52, 0.34, 0.34, 0.1, 0, -s * 0.18)), pair(lambda s: ell(s * 1.06, 4.04, 0.02, 0.46, 0.44, 0.46)), pair(lambda s: musc([(s * 0.18, 4.5, -0.06), (s * 0.55, 4.42, -0.06), (s * 1.0, 4.26, -0.03)], [0.24, 0.22, 0.18])), pair(lambda s: ell(s * 0.7, 3.68, -0.06, 0.32, 0.46, 0.44, 0, 0, s * 0.3)), ell(0, 4.45, -0.02, 0.33, 0.3, 0.3), pair(lambda s: ell(s * 0.2, 3.5, 0.5, 0.19, 0.13, 0.13)), pair(lambda s: ell(s * 0.19, 3.27, 0.48, 0.18, 0.12, 0.12)), pair(lambda s: ell(s * 0.21, 3.7, 0.52, 0.2, 0.12, 0.13))],
    st=[st([(0, 4.1, 0.66), (0, 3.7, 0.74), (0, 3.1, 0.62)], 0.05, -0.055, -0.3), st2([(0.03, 3.64, 0.74), (0.42, 3.6, 0.7), (0.8, 3.74, 0.5), (0.95, 3.94, 0.36)], 0.055, -0.065, -0.35), [q for y in (3.6, 3.38, 3.15) for q in st2([(0.02, y, 0.68), (0.36, y - 0.02, 0.6)], 0.035, -0.035, -0.25)], [q for k in range(3) for q in st2([(0.55, 3.5 - k * 0.12, 0.5), (0.74, 3.46 - k * 0.12, 0.3)], 0.035, -0.03, -0.2)], st2([(0.6, 4.2, 0.5), (0.78, 4.02, 0.5), (0.84, 3.84, 0.42)], 0.05, -0.05, -0.25), st([(0, 4.3, -0.4), (0, 3.3, -0.62)], 0.08, -0.08, -0.3)])
def kc_head(): return dict(
    add=[musc([(-0.4, 0.5, 0.26), (-0.2, 0.57, 0.44), (0, 0.52, 0.48), (0.2, 0.57, 0.44), (0.4, 0.5, 0.26)], [0.05, 0.08, 0.07, 0.08, 0.05]), pair(lambda s: ell(s * 0.32, 0.26, 0.3, 0.14, 0.1, 0.14, 0, 0, s * 0.3)), ell(0, -0.08, 0.4, 0.15, 0.11, 0.13), pair(lambda s: ell(s * 0.36, 0.08, 0.16, 0.15, 0.2, 0.24)), pair(lambda s: ell(s * 0.06, 0.24, 0.6, 0.06, 0.05, 0.07))],
    st=[st([(0, 0.66, 0.48), (0.01, 0.54, 0.56)], 0.03, -0.03, -0.3), st2([(0.1, 0.24, 0.54), (0.2, 0.14, 0.48), (0.24, 0.04, 0.42)], 0.03, -0.032, -0.32), st2([(0.3, 0.36, 0.44), (0.42, 0.34, 0.32)], 0.022, -0.02, -0.25)])


# ---------- Kök Boz At ----------
def kb_torso(): return dict(
    add=[pair(lambda s: ell(s * 0.36, 2.28, 0.82, 0.3, 0.52, 0.42, 0.25)), pair(lambda s: ell(s * 0.36, 2.3, -0.92, 0.34, 0.52, 0.52, -0.2)), ell(0, 2.02, 1.2, 0.36, 0.36, 0.32), ell(0, 1.95, -0.1, 0.5, 0.36, 1.0), pair(lambda s: ell(s * 0.18, 2.62, -0.9, 0.26, 0.24, 0.5)), ell(0, 2.7, 0.62, 0.18, 0.18, 0.42)],
    st=[st2([(0.58, 2.65, 0.55), (0.66, 2.3, 0.45), (0.56, 1.9, 0.5)], 0.075, -0.05, -0.2), st2([(0.5, 2.7, -0.5), (0.62, 2.35, -0.46), (0.52, 1.95, -0.5)], 0.075, -0.05, -0.2), st([(0, 2.3, 1.5), (0, 2.0, 1.52), (0, 1.75, 1.35)], 0.07, -0.05, -0.25), st([(0, 2.82, -0.3), (0, 2.84, -0.9), (0, 2.72, -1.4)], 0.07, -0.05, -0.2), [q for k in range(5) for q in st2([(0.5, 2.3, 0.2 - k * 0.13), (0.54, 2.0, 0.16 - k * 0.13)], 0.03, -0.014, -0.08)]])
def kb_head(): return dict(
    add=[pair(lambda s: ell(s * 0.16, 0.0, 0.2, 0.13, 0.22, 0.22)), pair(lambda s: musc([(s * 0.16, 0.2, 0.36), (s * 0.12, 0.03, 0.62), (s * 0.08, -0.1, 0.86)], [0.05, 0.045, 0.04])), pair(lambda s: ell(s * 0.09, -0.2, 0.98, 0.075, 0.07, 0.08)), pair(lambda s: musc([(s * 0.12, 0.28, 0.24), (s * 0.23, 0.26, 0.3), (s * 0.26, 0.16, 0.18)], [0.04, 0.045, 0.03]))],
    st=[st2([(0.2, 0.08, 0.42), (0.17, -0.06, 0.62), (0.15, -0.16, 0.8)], 0.04, -0.03, -0.22), st2([(0.13, -0.33, 0.96), (0.15, -0.28, 0.82)], 0.022, -0.02, -0.35), st2([(0.26, 0.2, 0.0), (0.27, -0.02, 0.06), (0.2, -0.18, 0.2)], 0.035, -0.03, -0.2)])
def kb_neck(): return dict(add=[pair(lambda s: musc([(s * 0.26, -0.2, -0.1), (s * 0.22, 0.35, 0.22), (s * 0.14, 0.95, 0.5)], [0.24, 0.18, 0.12])), musc([(0, 0.0, 0.3), (0, 0.5, 0.58), (0, 0.95, 0.72)], [0.2, 0.13, 0.1])], st=[st2([(0.34, -0.05, 0.3), (0.26, 0.45, 0.5), (0.18, 0.9, 0.66)], 0.055, -0.045, -0.22), st2([(0.44, -0.2, -0.2), (0.32, 0.3, 0.02), (0.2, 0.8, 0.3)], 0.055, -0.035, -0.18)])
def kb_up(h): return lambda: dict(add=[pair(lambda s: musc([(s * 0.1, 0.2, 0.06), (s * 0.12, -0.2, 0.08), (s * 0.05, -0.62, 0.04)], [0.17, 0.13, 0.055])), ell(0, 0.0, -0.1, 0.2, 0.34, 0.2)], st=[st2([(0.2, 0.15, 0.1), (0.18, -0.2, 0.1), (0.1, -0.6, 0.06)], 0.035, -0.03, -0.2)])
def kb_low(): return dict(add=[musc([(0, -0.05, -0.05), (0, -0.4, -0.07), (0, -0.68, -0.05)], [0.05, 0.035, 0.05]), ell(0, 0, 0.05, 0.1, 0.12, 0.09)], st=[st2([(0.09, -0.1, -0.02), (0.075, -0.4, -0.02), (0.08, -0.65, -0.02)], 0.02, -0.016, -0.2)])


# ---------- Buz Canavarı ----------
def bz_torso(): return dict(
    add=[pair(lambda s: ell(s * 0.98, 2.9, 0.5, 0.66, 0.7, 0.72)), pair(lambda s: ell(s * 0.62, 2.35, 1.05, 0.52, 0.6, 0.46)), pair(lambda s: ell(s * 0.95, 1.2, -1.3, 0.56, 0.86, 0.78)), musc([(0, 3.45, 0.85), (0, 3.2, 0.1), (0, 2.6, -0.7), (0, 1.9, -1.5)], [0.5, 0.62, 0.55, 0.4]), pair(lambda s: musc([(s * 0.75, 2.2, 0.4), (s * 0.95, 1.8, -0.4), (s * 0.85, 1.5, -1.0)], [0.4, 0.4, 0.36]))],
    st=[st([(0, 3.0, 1.45), (0, 2.6, 1.6), (0, 1.7, 1.45)], 0.12, -0.12, -0.2), st2([(1.0, 2.3, 0.95), (1.25, 2.2, 0.4), (1.15, 2.0, -0.2)], 0.12, -0.12, -0.2)])
def bz_head(): return dict(
    add=[pair(lambda s: ell(s * 0.3, 0.2, 0.55, 0.2, 0.16, 0.26)), pair(lambda s: ell(s * 0.09, 0.34, 1.2, 0.09, 0.08, 0.1)), musc([(0, 0.6, 0.55), (0, 0.46, 0.85), (0, 0.4, 1.15)], [0.14, 0.11, 0.09])],
    st=[[q for k in range(3) for q in st2([(0.05, 0.52 - k * 0.035, 0.84 + k * 0.1), (0.2, 0.4 - k * 0.03, 0.82 + k * 0.1)], 0.028, -0.024, -0.25)], st2([(0.16, 0.24, 1.18), (0.27, 0.24, 0.9), (0.34, 0.16, 0.62)], 0.035, -0.035, -0.3)])


def bz_fur(n, L, head=False):
    def w(c, N):
        k = 0.35 + np.clip(N[:, 2] * 0 + 1.0, 0, 1)
        if head: k = np.where((c[:, 2] > 0.42) | ((c[:, 2] > 0.2) & (np.abs(c[:, 0]) < 0.42) & (c[:, 1] > 0.1)), 0.0, 1.0)
        return k
    return lambda b: [tufts(b, n, L, L * 0.16, [0xdce6f4, 0xb8c8e2, 0x90a6ca, 0xeaf1fa], (0, -1.0, -0.45), w, 5, 0.42)]
def kb_tone(k):   # one coat over the joints: dapple grey back, blue-grey below, dark legs
    def f(V, C):
        g = np.clip(C.mean(1, keepdims=True) / max(1e-3, float(C.mean())), 0.8, 1.16); y = V[:, 1:2]; dap = np.clip((0.34 - voro(V, 5.5, 3)[0]) / 0.16, 0, 1)[:, None]
        if k == 't': w = np.clip((y - 1.5) / 1.2, 0, 1); return C * 0.12 + 0.88 * mix(0x5a6e98, 0x8c9ec6, w) * g * (1 + 0.24 * dap * w)
        if k == 'n': w = np.clip((y + 0.2) / 1.2, 0, 1); return C * 0.12 + 0.88 * mix(0x9aacd4, 0x7486b0, w) * g
        w = np.clip((y + 0.7) / 0.85, 0, 1); return C * 0.12 + 0.88 * mix(0x46587e, 0x8c9ec6, w) * g
    return f
def ab_tone(V, C):   # grey strands over the skull, a dry pale face
    w = np.clip((V[:, 1:2] - 0.5) / 0.14, 0, 1); a = np.arctan2(V[:, 0:1], V[:, 2:3]); s = 0.5 + 0.5 * np.sin(a * 23 + 3 * np.sin(V[:, 1:2] * 9)); return C * (1 - w * (0.2 + 0.26 * s)) * np.array([1.0, 1.0, 1.03])
TGS = [0x97a07c, 0x626c52, 0xb8bc92, 0x7e876a, 0xa7ae87]; EVS = [0x1f5e58, 0x58b07a, 0x3c8468, 0x7a9a70, 0x2f8a6e, 0x6a8a68]; ABR = [0x4a5a68, 0x6a7e88, 0x2c3644, 0x40505e]; ABS_ = [0xd8e0d8, 0x9aa8a6, 0xbac6c0]; KKS = [0x2a2038, 0x3a2c50, 0x66527a, 0x4a3868, 0x3c2e56]; YBS = [0x76648e, 0x4c3e64, 0x9886ac, 0xb09aa8, 0x8a789c, 0x60507a]
ADS = [0x4a3c38, 0x6a564c, 0x2c2422, 0x554640]; ELS = [0x4a3470, 0x6a4c98, 0x2a1c46, 0x3c2a60, 0x160e26]; BZS = [0xeef4fc, 0xccdaee, 0x9cb0d0, 0xdde6f4]; TKS = [0xd08a48, 0x8c5428, 0xeeb470, 0xb87840]; KBS = [0x8a9cc0, 0x56688e, 0xc4d0e8, 0xdce4f4, 0x7c8eb4]
legs_ = lambda a, b, L1, r1, L2, r2: {a: dict(tris=2600, clay=thigh(L1, r1)), b: dict(tris=2000, clay=shin(L2, r2))}
BOSS = dict(
    tg=dict(over=[0x6e4428], wet=[0xf0e6cc], shift={'gl:tgeye': (0, 0, 0.035)}, u=2.6, relief=hide, vox=0.015, tris=2200, keep=0.6, flesh=TGS, tol=0.13, min=0.07, skip=['tg:held'], parts={'tg:torso': dict(tris=9000, clay=tg_torso), 'tg:head': dict(make=[tg_brow], tris=8000, vox=0.0105, clay=tg_head, smooth=3), 'tg:head2': dict(tris=600), 'tg:uarm': dict(tris=2600, clay=upper(1.8, 0.57)), 'tg:farm': dict(tris=2000, clay=fore(1.7, 0.46)), 'tg:foot': dict(tris=1500), 'tg:fist': dict(vox=0.01, tris=2200), **legs_('tg:thigh', 'tg:shin', 1.65, 0.6, 1.7, 0.44)}),
    evren=dict(u=1.5, relief=scales, vox=0.014, tris=2700, keep=0.6, flesh=EVS, sp=0.7, tol=0.2, min=0.3, thick=8, smooth=2, soft=1, drop=[0xc8327a, 0xe8b83a], make=[sail], even=1.35, esm=0, parts={'ev:head': dict(even=1.7, esm=1, drop=None, make=[], tris=7000, u=1.1, relief=crag, vox=0.013, thick=5, clay=ev_head, soft=3), 'ev:jaw': dict(even=1.7, esm=1, drop=None, make=[], flesh=EVS + [0xf0dc9a, 0xb87a64], tris=1800, u=1.1, relief=crag, thick=4), 'ev:tail': dict(drop=None, make=[], tris=1300)}),
    albasti=dict(u=1.4, relief=weave, vox=0.013, tris=3000, keep=0.6, flesh=ABR, tol=0.15, thick=5, parts={'ab:robe': dict(tris=9000, clay=ab_robe, thick=20, min=0.3), 'ab:head': dict(flesh=ABS_, u=0.42, relief=hide, vox=0.017, tris=5000, clay=ab_head, tone=ab_tone, tol=0.085, sp=0.1, thick=2, min=0.1), 'ab:uarm': dict(flesh=ABS_, u=0.6, relief=hide, tris=500, thick=3), 'ab:farm': dict(flesh=ABS_, u=0.6, relief=hide, tris=900, thick=3), 'ab:hand': dict(flesh=ABS_, u=0.4, relief=hide, tris=2000, thick=2, min=0.1)}),
    karakus=dict(over=[0x4e3a6c, 0x3a2c50, 0x7458a8, 0xf0bc50, 0x66527a], even=1.4, esm=0, u=1.7, relief=plume, vox=0.016, tris=2000, keep=0.72, flesh=KKS, sp=0.5, tol=0.12, thick=8, soft=2, parts={'kk:body': dict(tris=5000), 'kk:head': dict(tris=2600, u=1.0, vox=0.018, thick=8), 'kk:leg': dict(tris=700), 'kk:tail': dict(tris=700, thick=16, over=None)}),
    yelbegen=dict(over=[0xa0a0b4, 0xb0a088, 0xc89040], u=2.6, relief=hide, vox=0.016, tris=2000, keep=0.6, flesh=YBS, tol=0.12, min=0.07, parts={'yb:torso': dict(tris=8000, clay=yb_torso, thick=4), 'yb:headI': dict(tris=2600, u=0.9, vox=0.014, relief=crag, clay=yb_head(1)), 'yb:headF': dict(tris=2600, u=0.9, vox=0.014, relief=crag, clay=yb_head(1)), 'yb:headB': dict(tris=3400, u=1.2, vox=0.014, relief=crag, clay=yb_head(1.35)), 'yb:arm': dict(tris=2600, clay=upper(1.85, 0.56)), 'yb:fore': dict(tris=1600, clay=fore(1.7, 0.42)), 'yb:hand': dict(vox=0.01, tris=1900), 'yb:foot': dict(tris=1000), 'yb:jawS': dict(tris=500, u=0.9), 'yb:jawB': dict(tris=600, u=1.2), **{f'yb:neck{q}': dict(tris=700, u=1.0, relief=crag, vox=0.014, soft=2, tol=0.2) for q in ('1', '1.9', '2', '2.2')}, **legs_('yb:thigh', 'yb:shin', 1.8, 0.56, 1.7, 0.42)}),
    atesdevi=dict(even=0, over=[0x54301c, 0x8a4c28, 0x383c48, 0x5c6070, 0xd8a040], u=2.6, relief=rockskin, vox=0.014, tris=6500, keep=0.7, flesh=ADS, tol=0.12, min=0.05, smooth=1, ang=52, soft=3, parts={'adv:torso': dict(tris=11000, clay=adv_torso), 'adv:head': dict(tris=4500, u=1.7)}),
    elci=dict(u=2.0, relief=weave, vox=0.013, tris=2600, keep=0.62, flesh=ELS, tol=0.14, thick=8, parts={'elc:robe': dict(tris=9000, min=0.75), 'elc:head': dict(tris=2200, thick=4), 'elc:armR': dict(tris=1800), 'elc:armL': dict(tris=1800)}),
    buzcan=dict(low=0.42, u=2.4, relief=smooth, vox=0.015, tris=3000, keep=0.85, flesh=BZS, tol=0.16, thick=9, make=[bz_fur(420, 0.46)], parts={'akb:torso': dict(tris=7000, clay=bz_torso, drop=BZS, make=[bz_fur(3400, 0.52)]), 'akb:head': dict(tris=3600, u=1.6, clay=bz_head, drop=BZS, make=[bz_fur(900, 0.36, True)], flesh=BZS + [0x5a7298]), 'akb:jaw': dict(make=[], flesh=[0x5a7298], relief=hide, u=1.2, tris=700, thick=3)}),
    kumcin=dict(over=[0xf4c250, 0x2ec0c8], u=1.7, relief=hide, vox=0.014, tris=3000, keep=0.62, flesh=TKS, tol=0.13, min=0.06, parts={'kcn:funnel': dict(relief=wet, flesh=[0xf0d498, 0xd8b470, 0xb48c54], tol=0.2, thick=6, tris=4200, soft=1), 'kcn:chest': dict(tris=5500, clay=kc_chest), 'kcn:head': dict(tris=4200, u=1.0, vox=0.014, clay=kc_head), 'kcn:armR': dict(tris=2800, clay=upper(1.75, 0.33)), 'kcn:armL': dict(tris=2800, clay=upper(1.75, 0.33))}),
    kokboz=dict(low=0.5, u=1.5, relief=coat, vox=0.012, tris=900, keep=0.7, flesh=KBS, sp=0.5, over=[0xb83a30, 0xe8b84a, 0x4a4656, 0x3a62a8, 0x954229, 0xab362c], tol=0.14, min=0.08, parts={'kb:torso': dict(tris=6500, clay=kb_torso, tone=kb_tone('t')), 'kb:neck': dict(tris=2000, clay=kb_neck, tone=kb_tone('n')), 'kb:head': dict(tris=3800, u=0.8, vox=0.013, clay=kb_head), **{f'kb:{q}U': dict(tris=1100, u=0.9, tone=kb_tone('u'), clay=kb_up(q[0] == 'b')) for q in ('fl', 'fr', 'bl', 'br')}, **{f'kb:{q}L': dict(tris=600, u=0.6, clay=kb_low) for q in ('fl', 'fr', 'bl', 'br')}}),
)
