"""The ring: a small boxing ring under a rig of lamps, for a fight nobody gets hurt in. A raised canvas floor with a red apron,
four padded corner posts and three ropes a side, a stool in each corner, the bell on its table, a bucket and a towel,
and a row of pigeons in hats on the bench behind, who have come to watch. The game's script (ring.js) puts the two of them in it."""
from roomkit import *

put = lambda bb, name, x=0, y=0, z=0, **a: bb.done(name, (x, y, z), a or None)

# ---- the two of them, modelled: each is a handful of parts (body, head, two legs, two upper arms, two forearms with their gloves)
#      made about its own joint, which the page puts together and moves. They face the front (-y) as built.
LOOKS = {
    'f': dict(skin='#dcab82', top='#1c1c22', trim='#c8262c', shorts='#26222c', glove='#d8262c', hair=('#17141d', '#17141d', '#241c24'), hi='#4e4a66', hoop=.5, thick=1.12, wave=1.15, pendant=True),
    'j': dict(skin='#f7d7bf', top='#7a2a5b', trim='#f4a8c0', shorts='#5a1e44', glove='#2f62c0', hair=('#5c3725', '#8a5632', '#b47a44'), hi='#deaa70', hoop=.4, thick=1.0, wave=.95, pendant=False)}
HEAD_C, HEAD_R = 2.45, 2.6                                                   # the middle of the head above the top of the neck, and its radius (ring.js paints the face to the same measure)

def sweep(b, bands, pts, rad, seg=10, flat=1.0, steps=4):
    """A lock of hair: a smooth tube through pts whose thickness follows rad, closed to a point at each end.
    bands is [(material, how far along it runs, 0 to 1), ...] so a lock can change colour down its length."""
    P = [Vector(q) for q in pts]; n = len(P); S, W = [], []
    for i in range(n - 1):
        p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n - 1)]
        for k in range(steps):
            t = k / steps; S.append(.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t)); W.append(rad[i] * (1 - t) + rad[i + 1] * t)
    S.append(P[-1]); W.append(rad[-1]); m = len(S); rings = []
    for j in range(m):
        tan = (S[min(j + 1, m - 1)] - S[max(j - 1, 0)]).normalized(); side = tan.cross(Vector((0, 1, 0)))
        if side.length < 1e-3: side = tan.cross(Vector((1, 0, 0)))
        side.normalize(); nor = side.cross(tan).normalized()
        rings.append([tuple(S[j] + (side * math.cos(q * TAU / seg) * flat + nor * math.sin(q * TAU / seg)) * W[j]) for q in range(seg)])
    j0 = 0
    for bi, (mat, u1) in enumerate(bands):
        j1 = m - 1 if bi == len(bands) - 1 else max(j0 + 1, round(u1 * (m - 1))); V = [v for r in rings[j0:j1 + 1] for v in r]; F = []
        for j in range(j1 - j0):
            for q in range(seg): F.append((j * seg + q, j * seg + (q + 1) % seg, (j + 1) * seg + (q + 1) % seg, (j + 1) * seg + q))
        if j0 == 0: V.append(tuple(S[0] - (S[1] - S[0]).normalized() * W[0] * .6)); F += [((q + 1) % seg, q, len(V) - 1) for q in range(seg)]
        if j1 == m - 1: base = (j1 - j0) * seg; V.append(tuple(S[-1] + (S[-1] - S[-2]).normalized() * W[-1] * 1.2)); F += [(base + q, base + (q + 1) % seg, len(V) - 1) for q in range(seg)]
        b.raw(mat, V, F); j0 = j1

def hair(h, L):
    """Long, thick and wavy: a crown, the weight of it down the back, a ring of locks in waves coming out from under the crown,
    a curtain either side of the face from a centre parting (well clear of the face itself), a lock forward over each shoulder,
    and lighter strands lying on top, as light catches it."""
    c0, c1, c2 = (pl(c) for c in L['hair']); hi = pl(L['hi']); T = L['thick']; C = HEAD_C; rnd = random.Random(int(L['hoop'] * 100)); fade = [(c0, .34), (c1, .64), (c2, 1)]
    h.ball(c0, 0, .5, C + .28, 2.8, sub=4)
    h.ball(c1, 0, 1.75, C - 3.3, 2.35 * T, sz=1.85, sub=4, sy=.56)
    for i in range(11):
        a = (i - 5) / 5 * 1.32; ca, sa = math.cos(a), math.sin(a); x0, y0 = sa * 2.3, .55 + ca * 2.05; ln = rnd.uniform(6.6, 7.8) * (1 - .12 * abs(i - 5) / 5); ph = rnd.uniform(0, 6); amp = .34 * L['wave']; pts = []
        for k in range(9):
            u = k / 8; out = 1 + .12 * math.sin(u * 2.9) * T; w = math.sin(u * 9.6 + ph) * amp * min(1, u * 2.4)
            pts.append((x0 * out + ca * w, y0 * out + .2 * u - sa * w, C + .2 - u * ln))
        rad = [r * T for r in (.42, .6, .66, .66, .62, .56, .48, .36, .18)]
        sweep(h, fade, pts, rad)
        if i % 2 == 1: sweep(h, [(hi, 1)], [(x * 1.09, y * 1.09 + .05, z) for x, y, z in pts[1:8]], [.1, .17, .2, .2, .18, .14, .08], seg=6)
    for sx in (-1, 1):
        cur = [(sx * .1, -1.95, C + 2.3), (sx * 1.6, -2.15, C + 1.86), (sx * 2.58, -1.3, C + .9), (sx * 2.88, -.62, C - .7), (sx * 2.72, -.36, C - 2.3)]
        sweep(h, [(c0, .62), (c1, 1)], cur, [.36, .5, .54, .48, .22])
        for k, (dy, dz) in enumerate(((0, 0), (.5, .28), (1.05, .42))):                                                          # light lying across the crown, either side of the parting
            sweep(h, [(hi, 1)], [(sx * .34, -1.5 + dy, C + 2.86 + dz * .2), (sx * 1.7, -1.3 + dy, C + 2.32 + dz * .3), (sx * 2.62, -.55 + dy, C + 1.25), (sx * 2.96, .1 + dy * .6, C - .1)], [.05, .1, .11, .05], seg=6)
        fl = [(sx * 2.6, -.1, C - .9), (sx * 2.9, -.55, C - 2.4), (sx * 2.68, -.9, C - 3.9), (sx * 2.8, -.8, C - 4.9 - .4 * T)]
        sweep(h, fade, fl, [r * T for r in (.44, .56, .48, .2)]); sweep(h, [(hi, 1)], [(x * 1.07, y - .26, z) for x, y, z in fl], [.07, .13, .11, .05], seg=6)

def fighter(who, x, y, z):
    L = LOOKS[who]; sk = pl(L['skin']); P = who + '_'; park = (x, y, z)
    b = Build()                                                                                                                # the body, about the middle of the hips
    with b.at(0, 0, 0, sy=.76):
        b.lathe(pl(L['shorts']), 0, 0, -.6, [(0, 0), (1.45, .12), (1.84, .9), (1.76, 2)], 22); b.lathe(pl(L['top']), 0, 0, 1.3, [(1.72, 0), (1.86, .9), (1.8, 1.8), (1.42, 2.36), (.86, 2.56), (0, 2.6)], 22); b.torus(pl(L['trim']), 0, 0, 1.38, 1.76, .17, 22, 6)
    for sx in (-1, 1): b.ball(sk, sx * 1.7, 0, 3.4, .68, sub=2)
    b.lathe(sk, 0, 0, 3.55, [(.7, 0), (.6, .5), (.58, 1.4)], 14); b.torus(mt(GOLD), 0, -.04, 3.98, .7, .045, 18, 4)
    if L['pendant']: b.ball(mt(GOLD), 0, -1.02, 3.56, .13, sub=1)
    b.done(P + 'body', park)
    hd = Build(); hd.ball(sk, 0, 0, HEAD_C, HEAD_R, sz=.97, sub=4); hd.ball(sk, 0, -HEAD_R + .06, HEAD_C - .5, .17, sub=2)                # the head, about the top of the neck
    for sx in (-1, 1):
        hd.ball(sk, sx * 2.5, .25, HEAD_C - .3, .42, sub=1, sx=.5)
        with hd.at(sx * 2.7, .1, HEAD_C - 1.5, ry=PI / 2): hd.torus(mt(GOLD), 0, 0, 0, L['hoop'], .07, 14, 5)
    hair(hd, L); hd.done(P + 'head', park)
    for side, sx in (('L', 1), ('R', -1)):
        g = Build(); g.lathe(sk, 0, 0, -3.5, [(.48, 0), (.54, 1.5), (.72, 3.5)], 12); g.lathe(pl('#fbf6ea'), 0, 0, -4, [(.66, 0), (.62, 1.1), (.68, 1.24)], 12)      # a leg, about the hip
        g.ball(pl('#fbf6ea'), 0, -.5, -3.86, .8, sz=.62, sub=2, sy=1.5); g.box(pl('#3a3440'), 0, -.5, -4.42, 1.34, 2.16, .16, bev=.06, seg=1); g.box(pl(L['trim']), 0, -1.1, -3.5, .7, .5, .1)
        g.done(P + 'leg' + side, park)
        u = Build(); u.lathe(sk, 0, 0, -2.2, [(.46, 0), (.54, 2.2)], 12); u.ball(sk, 0, 0, -2.2, .47, sub=1); u.done(P + 'arm' + side, park)                            # an upper arm, about the shoulder
        f = Build(); f.lathe(sk, 0, 0, -1.5, [(.42, 0), (.46, 1.5)], 12); f.lathe(pl('#fbf6ea'), 0, 0, -2.15, [(.78, 0), (.72, .75)], 14); f.torus(pl(L['trim']), 0, 0, -1.72, .76, .08, 14, 4)    # a forearm and its glove, about the elbow
        f.ball(pl(L['glove']), 0, -.08, -3.05, 1.24, sz=1.1, sub=3); f.ball(pl(L['glove']), -sx * .98, -.4, -2.62, .54, sub=2); f.ball(M('lit', '#ffffff'), sx * .5, -.86, -2.5, .2, sub=1, sy=.3)
        f.done(P + 'fore' + side, park)

def build():
    random.seed(88); W, D, H = 58, 34, 32; begin(W, D, H); b = Build(); TOP, RX, RY = 2.6, 14.5, 8.5
    shell(b, sc('#3a2f4a'), pk('#6a4a34'), trim='#241c30', cap='#241c30')
    for k in range(12): b.box(pl('#43365a'), -W / 2 + 2.6 + k * 4.8, D / 2 - .08, 1.7, 2.4, .16, H - 1.7)
    bunting(b, (-W / 2 + 1, D / 2 - .6, 27.5), (0, D / 2 - .6, 27.5), 9, 2.2, size=1.5); bunting(b, (0, D / 2 - .6, 27.5), (W / 2 - 1, D / 2 - .6, 27.5), 9, 2.2, size=1.5)
    # ---- the ring: a canvas floor on a red apron, a corner pad on every post, three ropes a side
    b.box(pl('#8e1a2a'), 0, 0, 0, 2 * RX + 3, 2 * RY + 3, TOP - .3, bev=.1, seg=1); b.box(pl('#efe6d2'), 0, 0, TOP - .3, 2 * RX + 3.4, 2 * RY + 3.4, .3, bev=.1, seg=1)
    b.cyl(pl('#e2d6bc'), 0, 0, TOP, 5.2, .02, seg=32); b.cyl(pl('#efe6d2'), 0, 0, TOP + .005, 4.8, .02, seg=32)
    for sx, sy, col in ((-1, 1, '#c8262c'), (1, 1, '#2f62c0'), (-1, -1, '#fbf6ea'), (1, -1, '#fbf6ea')):
        b.cyl(mt('#8f949c'), sx * RX, sy * RY, TOP, .34, 8.4, seg=8); b.box(pl(col), sx * (RX - .5), sy * (RY - .5), TOP + 1.6, 1.5, 1.5, 6.6, rot=PI / 4, bev=.3, seg=2); b.ball(mt('#d9dce2'), sx * RX, sy * RY, TOP + 8.5, .46, sub=1)
    for i, z in enumerate((TOP + 2.6, TOP + 5, TOP + 7.4)):
        col = pl(('#c8262c', '#fbf6ea', '#2f62c0')[i])
        for sy in (-1, 1): b.tube(col, sag((-RX, sy * RY, z), (RX, sy * RY, z), 8, .16), .2, 5, joint=False)
        for sx in (-1, 1): b.tube(col, sag((sx * RX, -RY, z), (sx * RX, RY, z), 6, .12), .2, 5, joint=False)
    for sx in (-1, 1):
        for sy in (-1, 1): b.tube(pl('#17141c'), [(sx * RX * .5, sy * RY, TOP + 2.6), (sx * RX * .5, sy * RY, TOP + 7.4)], .08, 4, joint=False)
    for sx, col in ((-1, '#c8262c'), (1, '#2f62c0')): stool(b, sx * (RX - 2.4), RY - 2.4, TOP + 4.2, col, IRON, 1.3)
    with b.at(-RX + 1, RY, TOP + 7.5): b.box(pl('#fbf6ea'), 0, -.3, -2.6, 2.2, .14, 2.7); b.box(pl('#c8262c'), 0, -.38, -2.3, 2.2, .02, .3)                       # a towel over the rope
    with b.at(RX - 4.6, RY - 2, TOP):                                                                                                                          # a bucket and a sponge
        b.lathe(mt('#9aa0aa'), 0, 0, 0, [(.9, 0), (1.2, 2), (1.26, 2), (1.26, 2.14), (1.1, 2.14), (.84, .12), (0, .12)], 12); b.cyl(wa('#8fc8e8'), 0, 0, .2, 1.04, 1.5, seg=12); b.box(pl('#f2c21c'), 1.9, .2, 0, 1.2, .8, .5, bev=.16, seg=1)
    mark('pf', -6.2, -.6, TOP); mark('pj', 6.2, -.6, TOP)
    for sx in (-1, 1):                                                                                                                                         # steps up to the ring
        for k in range(2): b.box(pk('#5a3a26'), sx * (RX + 3 + k * 1.3), RY - 3, 0, 1.3, 4, TOP - .9 - k * .9)
    # ---- the lamps over the ring
    b.box(mt('#26222c'), 0, 0, H - 3, 18, 10, .5); [b.tube(mt('#26222c'), [(sx * 8, sy * 4, H - 2.6), (sx * 8, sy * 4, H + 3)], .12, 4, joint=False) for sx in (-1, 1) for sy in (-1, 1)]
    for sx in (-1, 0, 1):
        for sy in (-1, 1):
            x, y = sx * 6.4, sy * 3; b.lathe(mt('#26222c'), x, y, H - 4.5, [(1.5, 0), (1.3, .6), (.5, 1.4), (.3, 1.5)], 10); b.cyl(gw('#fff0c8'), x, y, H - 4.6, 1.2, .12, seg=10); b.fx('glow', x, y, H - 5, s=10, c=[1, .93, .74])
            b.lathe(M('beam', '#ffe9b0'), x, y, H - 4.6, [(1.1, 0), (5.4, -(H - 7.6))], 12)
    # ---- the bench behind, and who has come to watch
    b.box(pk('#5a3a26'), 0, D / 2 - 3.4, 0, 44, 3.4, 5.4); b.box(pk('#7a5234'), 0, D / 2 - 3.4, 5.4, 45, 4, .5, bev=.1, seg=1); b.box(pk('#5a3a26'), 0, D / 2 - 1.2, 5.9, 44, 1, 5)
    hats = ('#c8262c', '#2f62c0', '#f2c21c', '#2f8a8c', '#f4a8c0', '#fbf6ea', '#8e1a5a')
    for k in range(9):
        x = -20 + k * 5 + random.uniform(-.5, .5)
        with b.at(x, D / 2 - 3.6, 5.9, s=2.6): pigeon(b, 0, 0, 0, rz=random.uniform(-.25, .25), col=('#8a94a6', '#9aa0b2', '#7d8798')[k % 3], hat=hats[k % 7])
    with b.at(-W / 2 + 6, -D / 2 + 5, 0):                                                                                                                      # the timekeeper's table
        b.box(pk('#7a5234'), 0, 0, 5, 6, 4, .4, bev=.1, seg=1); [b.box(pk('#5a3a26'), sx * 2.5, sy * 1.5, 0, .5, .5, 5) for sx in (-1, 1) for sy in (-1, 1)]
        b.box(pl('#fbf6ea'), 1.6, -.4, 5.4, 1.6, 2.1, .06, rot=.2); b.cyl(pl('#c8262c'), 1.9, 1, 5.4, .16, 1.4, seg=6)
    for x in (-23, 23): pendant(b, x, 6, 9, '#e9b44c', r=1.8, glow=10)
    b.done('room')
    bl = Build(); bl.cyl(pk('#5a3a26'), 0, 0, 0, 1.3, .3, seg=14); bl.lathe(mt('#d9a03c'), 0, 0, .3, [(1.2, 0), (1.2, .2), (1.05, .8), (.7, 1.3), (.24, 1.5), (.2, 1.8), (0, 1.84)], 16); bl.ball(mt('#a8742a'), 0, 0, 2.2, .26, sub=1)
    put(bl, 'bell', -W / 2 + 5, -D / 2 + 5, 5.4, tap='bell', tip='The bell', hop=.5)
    fighter('f', -6.2, -.6, TOP + 4.4); fighter('j', 6.2, -.6, TOP + 4.4)
    camera((0, -1, 10.6), ph=1.3, w=44, h=27, lim={'d': [.5, 1.4], 'th': .4})
    light(bg='#2a2038', bg2='#0e0a16', sky='#fff0dc', ground='#7a6a70', fill=.62, sun='#ffe8c8', key=1.0, lamps=1)
