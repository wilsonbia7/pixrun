import json, sys, collections
BLOCK_H = 3.3
for name in sys.argv[1:]:
    A = json.load(open(name))
    obs, coins, props, ys = A['obs'], A['coins'], A['props'], A['ys']
    print('=====', name, 'hits', len(A['hits']))
    cnt = collections.Counter((o['th'], o['k']) for o in obs)
    print('kinds:', ', '.join('%s:%d' % (k[1], v) for k, v in sorted(cnt.items(), key=lambda x: -x[1])))
    # overlapping obstacles in the same lane (ramp→block hand-offs excluded)
    ov = []
    so = sorted(obs, key=lambda o: o['z1'])
    for i, a in enumerate(so):
        for b in so[i+1:]:
            if b['z1'] > a['z2'] + 0.5: break
            if a['l'] != b['l']: continue
            pair = {a['t'], b['t']}
            if pair <= {'ramp', 'block'}: continue
            if b['z1'] < a['z2'] - 0.05: ov.append((a['k'], b['k'], a['l'], round(a['z1']), round(min(a['z2'], b['z2']) - b['z1'], 2)))
    print('overlaps (same lane):', len(ov), ov[:12])
    # coins inside obstacle volumes
    bad = []
    for c in coins:
        l, z, y, mg = c
        if mg: continue
        for o in obs:
            if o['l'] != l or not (o['z1'] - 0.3 < z < o['z2'] + 0.3): continue
            t = o['t']
            if (t in ('block', 'moving') and y < BLOCK_H - 0.1) or (t == 'low' and y < (o['h1'] or 1) + 0.15) or (t == 'high' and (o['h0'] or 1) - 0.3 < y < (o['h1'] or 2) + 0.2) or (t == 'small' and y < (o['h1'] or 0.5) + 0.1):
                bad.append((o['k'], round(z, 1), y)); break
    print('coins inside obstacles:', len(bad), bad[:10])
    # coins on roofs vs ground, height mix
    hy = collections.Counter('roof' if c[2] > 3 else 'air' if c[2] > 1.2 else 'ground' for c in coins)
    print('coin heights:', dict(hy))
    # time on roofs (hero y > 2.5) by distance share
    tot = len(ys); roof = sum(1 for d, y, th in ys if y > 2.5); air = sum(1 for d, y, th in ys if 0.3 < y <= 2.5)
    print('hero on roof %.1f%%  in air (low) %.1f%%' % (100 * roof / max(1, tot), 100 * air / max(1, tot)))
    # roof availability: share of distance where at least one lane has a block
    span = collections.defaultdict(int)
    for o in obs:
        if o['t'] in ('block',):
            for z in range(int(o['z1']), int(o['z2'])): span[z] = 1
    zs = [d for d, y, th in ys]
    if zs: print('distance with a roof in some lane: %.1f%%' % (100 * len(span) / max(1, (max(zs) - min(zs)))))
    lens = [o['z2'] - o['z1'] for o in obs if o['t'] == 'block']
    if lens: print('block lengths m: n=%d mean %.1f max %.1f' % (len(lens), sum(lens) / len(lens), max(lens)))
    # props too close to the road or stacked on each other
    near = [p for p in props if abs(p[1]) < 4.9 and p[1] != 0]
    print('props within 4.9 m of centre:', len(near), near[:6])
    st = 0; sp = sorted(props, key=lambda p: (p[2]))
    for i, a in enumerate(sp):
        for b in sp[i+1:i+12]:
            if abs(b[2] - a[2]) < 1.2 and abs(b[1] - a[1]) < 1.2 and a[1] * b[1] > 0: st += 1
    print('prop pairs closer than 1.2 m:', st, 'of', len(props))
    pc = collections.Counter(p[0] for p in props)
    print('props:', ', '.join('%s:%d' % kv for kv in pc.most_common(30)))
