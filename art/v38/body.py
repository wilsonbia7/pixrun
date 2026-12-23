"""The hero's body: MakeHuman's base mesh (CC0, LICENSE.ASSETS.md) shaped, posed and handed over in metres, z up, facing -y."""
import json, math, os, numpy as np
D = os.environ.get('MH', '/home/user/makehumancommunity/makehuman/makehuman/data')
def load():
    V, G, g = [], {}, None
    for l in open(D + '/3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(q) for q in l.split()[1:4]])
        elif l.startswith('g '): g = l[2:].strip(); G.setdefault(g, [])
        elif l.startswith('f '): G[g].append([int(q.split('/')[0]) - 1 for q in l.split()[1:]])
    return np.array(V), G
def morph(V, T):
    V = V.copy()
    for f, w in T:
        if f == 'scale': V *= w; continue
        for l in open(f'{D}/targets/{f}.target'):
            if l[0] == '#' or not l.strip(): continue
            i, x, y, z = l.split(); V[int(i)] += np.array([float(x), float(y), float(z)]) * w
    return V
def rot(ax, deg):
    a = math.radians(deg); x, y, z = np.array(ax, float) / np.linalg.norm(ax); c, s = math.cos(a), math.sin(a); C = 1 - c
    return np.array([[c + x*x*C, x*y*C - z*s, x*z*C + y*s], [y*x*C + z*s, c + y*y*C, y*z*C - x*s], [z*x*C - y*s, z*y*C + x*s, c + z*z*C]])
def minrot(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def frame(d, u): d = d / np.linalg.norm(d); u = u - (u @ d) * d; u = u / np.linalg.norm(u); return np.stack([d, u, np.cross(d, u)], 1)
def half(R):   # half of a turn
    c = max(-1, min(1, (np.trace(R) - 1) / 2)); a = math.acos(c)
    if a < 1e-4: return R
    ax = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]]); return rot(ax, math.degrees(a) / 2)
def body(shape, st):
    """st: poses.py. turn = {bone: [(axis, degrees)…]} in the world's axes, applied from the root outwards; arm = where the hands are"""
    pose = st.get('turn', {}); own = {}
    V, G = load(); V = morph(V, shape); V = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1) / 10; V[:, 2] -= V[[i for f in G['body'] for i in f], 2].min(); rig = json.load(open(D + '/rigs/default.mhskel')); W = json.load(open(D + '/rigs/default_weights.mhw'))['weights']
    J = {k: V[v].mean(0) for k, v in rig['joints'].items()}; B = rig['bones']; M = {}
    def mt(b):
        if b in M: return M[b]
        p = B[b]['parent']; P = mt(p) if p else np.eye(4); h = J[b + '____head'] if b + '____head' in J else J[B[b]['head']]; R = own.get(b, np.eye(3))
        for ax, d in pose.get(b, []): R = rot(ax, d) @ R
        # the turn is given in the world's axes at rest, carried along by the parent
        L = np.eye(4); L[:3, :3] = R; L[:3, 3] = h - R @ h; M[b] = P @ L; return M[b]
    hd = lambda b: J[B[b]['head']]
    for s, a in st.get('arm', {}).items():
        sh, el, wr = hd('upperarm01.' + s), hd('lowerarm01.' + s), hd('wrist.' + s); P = mt('shoulder01.' + s); S = (P @ np.r_[sh, 1])[:3]; T = np.array(a['w'], float); l1, l2 = np.linalg.norm(el - sh), np.linalg.norm(wr - el); D_ = T - S; d = np.linalg.norm(D_); D_ /= d; d = min(d, (l1 + l2) * .999); q = (l1 * l1 - l2 * l2 + d * d) / 2 / d; h = math.sqrt(max(0, l1 * l1 - q * q)); e = np.array(a['el'], float); e -= (e @ D_) * D_; e /= np.linalg.norm(e); E = S + D_ * q + e * h
        R1 = minrot(P[:3, :3] @ (el - sh), E - S) @ P[:3, :3]; own['upperarm01.' + s] = P[:3, :3].T @ R1; T = S + D_ * d; R2 = minrot(R1 @ (wr - el), T - E) @ R1; own['lowerarm01.' + s] = R1.T @ R2
        k1, k2, k5 = hd('finger3-1.' + s), hd('finger2-1.' + s), hd('finger5-1.' + s); RH = frame(np.array(a['hand'], float), np.array(a['up'], float)) @ frame(k1 - wr, k2 - k5).T; tw = half(RH @ R2.T); own['lowerarm02.' + s] = R2.T @ tw @ R2; own['wrist.' + s] = (tw @ R2).T @ RH
        ax = (k2 - k5) * (1 if s == 'L' else -1)
        for f in range(2, 6):
            for j in range(1, 4): own[f'finger{f}-{j}.{s}'] = rot(ax, a['curl'] * (1.1 if j == 2 else .9 if j == 1 else .7))
        for j in (1, 2, 3): own[f'finger1-{j}.{s}'] = rot(ax, a['curl'] * (.25, .45, .5)[j - 1])
    A = np.zeros((len(V), 4, 4)); s = np.zeros(len(V))
    for b, L in W.items():
        m = mt(b)
        for i, w in L: A[i] += w * m; s[i] += w
    A[s == 0] = np.eye(4); s[s == 0] = 1; A /= s[:, None, None]; P = np.einsum('nij,nj->ni', A[:, :3, :3], V) + A[:, :3, 3]
    JP = {}
    for b in B:
        for e in ('head', 'tail'): p = J[B[b][e]]; JP[b + '.' + e] = (mt(b) @ np.r_[p, 1])[:3]
    return P, G, JP, {b: mt(b)[:3, :3] for b in B}
SHAPE = [('macrodetails/asian-male-young', .55), ('macrodetails/caucasian-male-young', .45), ('macrodetails/universal-male-young-maxmuscle-averageweight', 1.0), ('head/head-rectangular', .35), ('chin/chin-width-incr', .35), ('chin/chin-prominent-incr', .3), ('cheek/l-cheek-bones-incr', .5), ('cheek/r-cheek-bones-incr', .5), ('eyebrows/eyebrows-trans-down', .55), ('eyebrows/eyebrows-angle-down', .5), ('nose/nose-hump-incr', .35), ('armslegs/upperlegs-height-incr', .45), ('armslegs/lowerlegs-height-incr', .4), ('torso/torso-vshape-incr', .25)]
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
