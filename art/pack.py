"""models → one deflated blob. Streams are split and delta-coded so deflate does well; scripts/v33bl.js reads it back."""
import numpy as np, zlib, json, base64


def zz(d): return np.where(d >= 0, d * 2, -d * 2 - 1).astype(np.uint16)


def split(u): return u.astype(np.uint16) & 255, u.astype(np.uint16) >> 8


def write(models):
    head, streams = [], {k: [] for k in ('p0', 'p1', 'c', 's', 'i0', 'i1')}
    for key, parts in models.items():
        for part, m in parts.items():
            P = m['P']; lo, hi = P.min(0), P.max(0); sz = np.maximum(1e-6, hi - lo); q = np.round((P - lo) / sz * 2047).astype(np.int64); d = np.diff(np.vstack([[0, 0, 0], q]), axis=0)
            a, b = split(zz(d.T.ravel())); streams['p0'].append(a); streams['p1'].append(b)
            if part == 'lit': streams['s'].append(np.round(m['S'] * 255).astype(np.uint8))      # normals are rebuilt in the game: corners are already split by smoothing group
            r, g, bl = m['C'].T; Y, Co, Cg = (r + 2 * g + bl) / 4, r - bl, g - (r + bl) / 2
            c = np.stack([np.round(Y * 110), np.round(Co * 48), np.round(Cg * 48)], 1).astype(np.int64); dc = np.diff(np.vstack([[0, 0, 0], c]), axis=0); streams['c'].append(np.clip(zz(dc.T.ravel()), 0, 255).astype(np.uint8))
            I = m['I']; hw = 0; e = np.zeros(len(I), np.int64)
            for k, i in enumerate(I):
                e[k] = hw - i
                if i == hw: hw += 1
            a, b = split(e); streams['i0'].append(a); streams['i1'].append(b)
            head.append([key, 0 if part == 'lit' else 1, len(P), len(I)] + [round(float(v), 4) for v in np.r_[lo, sz]])
    h = json.dumps(head, separators=(',', ':')).encode(); body = [np.concatenate(v).astype(np.uint8).tobytes() if v else b'' for v in streams.values()]
    raw = np.array([len(h)] + [len(b) for b in body], '<u4').tobytes() + h + b''.join(body)
    co = zlib.compressobj(9, zlib.DEFLATED, -15, 9); z = co.compress(raw) + co.flush()
    return np.array([len(raw)], '<u4').tobytes() + z, head
