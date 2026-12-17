"""The Carousel in Central Park, inside its eight-sided brick house: the platform and its ten horses, the drum of mirrors in the middle,
the striped top with its ring of bulbs, the band organ against the back wall. By the platform's edge stands the arm that holds out a ring
to whoever rides past: reach at the right moment and it is yours. The platform, the horses and the ring are objects of their own
(ride.js turns them)."""
from roomkit import *
from cpark import *

CX, CY, RP, RH, N = 0., 4., 17.4, 15.4, 10                                 # the middle of it, the platform's edge, the ring the horses stand on, how many
COATS = (('#fbf6ec', '#e9b44c', '#d2463a'), ('#3a3d46', '#f2ece0', '#3a6f9a'), ('#c98a5a', '#fbf6ec', '#3a9a6a'), ('#f2ece0', '#8a5aa8', '#e8709c'), ('#8a5c3c', '#3a3d46', '#e9b44c'))

def horse(k):
    """A galloping wooden horse on its brass pole, nose towards +x, hooves over the origin."""
    coat, mane, tack = COATS[k % 5]; h = Build(); c, m, t, g = pl(coat), pl(mane), pl(tack), mt(GOLD)
    h.cyl(mt('#d9b45c'), .1, 0, 0, .13, 14.6, seg=6); [h.torus(g, .1, 0, z, .2, .06, 6, 4) for z in (1.2, 6.9, 9.4)]
    h.ball(c, 0, 0, 3.7, 1.2, .92, sx=1.75); h.tube(c, [(1.3, 0, 4.1), (2.0, 0, 5.2), (2.4, 0, 5.9)], .6, 7); h.ball(c, 2.75, 0, 6.2, .66, sx=1.25); h.ball(c, 3.5, 0, 5.9, .44, sx=1.2)
    for sy in (-1, 1):
        h.frustum(c, 2.5, sy * .36, 6.7, .26, .2, .5, .05, .05); h.ball(pl(INK), 3.0, sy * .5, 6.36, .12, sub=1); h.ball(pl(WHITE), 3.06, sy * .52, 6.42, .04, sub=1); h.ball(pl(PINK), 3.3, sy * .42, 5.98, .15, sub=1)
        h.tube(c, [(1.3, sy * .5, 3.2), (2.3, sy * .5, 2.6), (2.5, sy * .5, 1.5)], .3, 6); h.ball(g, 2.55, sy * .5, 1.36, .32, sub=1)                         # a foreleg, bent in the gallop
        h.tube(c, [(-1.3, sy * .5, 3.2), (-2.0, sy * .5, 2.3), (-2.9, sy * .5, 1.7)], .3, 6); h.ball(g, -3.05, sy * .5, 1.62, .32, sub=1)                     # a hind leg, kicked out behind
        h.tube(g, [(3.3, sy * .46, 5.7), (2.0, sy * .7, 4.9)], .05, 4, joint=False)
    for i in range(5): h.ball(m, 2.3 - i * .36, 0, 6.6 - i * .42, .42 - i * .03, sub=1)
    h.tube(m, [(-1.9, 0, 4.1), (-2.7, 0, 4.2), (-3.2, 0, 3.5), (-3.3, 0, 2.7)], .3, 6); h.ball(t, -.1, 0, 4.42, 1.0, .42, sx=1.2, sy=1.02); h.box(t, -.1, 0, 3.5, 1.5, 2.5, .9, bev=.3, seg=1) if False else None
    h.torus(g, -.1, 0, 4.2, 1.1, .07, 12, 4); h.ball(g, 1.0, 0, 4.86, .2, sub=1); [h.ball(t, 1.5, sy * .9, 3.9, .26, sub=1) for sy in (-1, 1)]
    return h

def build():
    rnd = random.Random(7); random.seed(7); kit.COPIES.clear(); begin(84, 66, 42); b = Build()
    BR, S = br('#a8644a'), st(STONE)
    b.box(pv('#b9b0a0'), 0, 0, -1, 90, 70, 1); b.cyl(pv('#8f8a80'), CX, CY, 0, RP + 5, .06, seg=40); b.cyl(pv('#c9c2b4'), CX, CY, .02, RP + 2.4, .06, seg=40)
    # ---- the house: brick, an arch in every side, the park through the arches
    R8 = 36.
    for k in range(8):
        a = k * TAU / 8 + TAU / 16; x, y = CX + math.cos(a) * R8 * .924, CY + math.sin(a) * R8 * .924; W = R8 * .765
        if math.sin(a) < -.2: continue                                                                    # the near sides are left off, to see in
        with b.at(x, y, 0, rz=a + PI / 2):
            b.box(BR, -W / 2 + 2.6, 0, 0, 5.2, 1.6, 26); b.box(BR, W / 2 - 2.6, 0, 0, 5.2, 1.6, 26); b.box(BR, 0, 0, 20, W, 1.6, 6); b.prism(BR, [(-W / 2 + 5.2, 20), (-W / 2 + 5.2, 12)] + arc(0, 12, W / 2 - 5.2, PI, PI / 2, 6), -.8, 1.6); b.prism(BR, arc(0, 12, W / 2 - 5.2, PI / 2, 0, 6) + [(W / 2 - 5.2, 20)], -.8, 1.6)
            b.box(S, 0, 0, 26, W + .6, 2.2, 1.2); b.box(S, -W / 2 + 2.6, .9, 0, 5.6, .5, 2.4); b.box(S, W / 2 - 2.6, .9, 0, 5.6, .5, 2.4); b.box(M('lit', '#bfe0f2'), 0, -1.6, 0, W - 10, .1, 21); b.box(M('grass', '#7fb45c'), 0, -1.5, 0, W - 10, .2, 7)
            for q in range(3): b.ball(lf(('#4c8a36', '#5a9a3e', '#6aa84a')[q]), -5 + q * 5, -1.3, 8 + (q % 2) * 2, 4.2, .9, sub=1)
            kit.lamp(b, -W / 2 + 2.6, 1.6, 0, h=0) if False else b.ball(M('lit', '#ffe9a6'), -W / 2 + 2.6, 1.3, 15, .7, sub=1); b.ball(M('lit', '#ffe9a6'), W / 2 - 2.6, 1.3, 15, .7, sub=1)
    for k in range(16): a0, a1 = k * TAU / 16, (k + 1) * TAU / 16; b.raw(pl(('#d8c8a8', '#c9b690')[k % 2]), [(CX + math.cos(a1) * R8, CY + math.sin(a1) * R8, 27.2), (CX + math.cos(a0) * R8, CY + math.sin(a0) * R8, 27.2), (CX, CY, 37)], [(0, 1, 2)]) if math.sin((a0 + a1) / 2) > -.2 else None
    # ---- the band organ against the back wall: pipes, a drum either side, gilt
    with b.at(CX, CY + 29.6, 0):
        b.box(pk('#7a2e2a'), 0, 0, 0, 13, 3, 7.4, bev=.2, seg=1); b.box(mt(GOLD), 0, -1.56, 6.6, 13.2, .1, .5); b.box(mt(GOLD), 0, -1.56, .6, 13.2, .1, .4)
        for i in range(11): h_ = 3.6 + 2.6 * (1 - abs(i - 5) / 5); b.cyl(mt('#e9c86a'), -3 + i * .6, -1.2, 7.4, .24, h_, seg=6)
        for sx in (-1, 1): b.cyl(pl('#fbf6ec'), sx * 5, -1.7, 3.6, 1.2, .5, seg=14, rot=0) if False else b.lathe(pl('#fbf6ec'), sx * 5, -1.5, 2.6, [(0, 0), (1.2, 0), (1.2, 1.4), (0, 1.4)], 12); b.torus(pl('#d2463a'), sx * 5, -1.5, 3.3, 1.22, .1, 12, 4)
        b.fx('note', 0, -1, 11, n=.5)
    # ---- a ticket booth, benches along the walls, bunting, the arm with the ring
    with b.at(-25, 20, 0, rz=-.6): b.box(pk('#2f6a4a'), 0, 0, 0, 5, 4, 7, bev=.1, seg=1); b.box(M('glass', '#f6d890'), 0, -2.05, 3.4, 3, .1, 2.2); b.frustum(pl('#d2463a'), 0, 0, 7, 6, 5, 1.6, 1, 1); b.box(pk('#fbf6ec'), 0, -2.3, 3.1, 3.6, .7, .2)
    for a in (.5, 2.64): benchc(CX + math.cos(a) * 30.5, CY + math.sin(a) * 30.5, 0, a + PI / 2 + PI, 1.1)
    for k in range(8):
        a0, a1 = k * TAU / 8 + TAU / 16, (k + 1) * TAU / 8 + TAU / 16
        if math.sin((a0 + a1) / 2) > -.1: kit.bunting(b, (CX + math.cos(a0) * 33, CY + math.sin(a0) * 33, 25), (CX + math.cos(a1) * 33, CY + math.sin(a1) * 33, 25), n=9, drop=2.4, size=1.5)
    AR = -1.05; ax, ay = CX + math.cos(AR) * 23.4, CY + math.sin(AR) * 23.4; rx, ry = CX + math.cos(AR) * 18.5, CY + math.sin(AR) * 18.5
    b.cyl(pl('#2f6a4a'), ax, ay, 0, 1.0, .5, seg=10); b.cyl(pl('#2f6a4a'), ax, ay, 0, .3, 10, seg=8); b.ball(mt(GOLD), ax, ay, 10.2, .5, sub=1); b.tube(pl('#2f6a4a'), [(ax, ay, 9.2), (rx + math.cos(AR) * 1.2, ry + math.sin(AR) * 1.2, 9.2)], .22, 6); b.box(pl('#d2463a'), (ax + rx) / 2, (ay + ry) / 2, 8.6, 2.2, .5, 1.2, rot=AR)
    mark('ring', rx, ry, 8.5); mark('arm', ax, ay, 0)
    b.done('room')
    # ---- the platform, the drum of mirrors, the top: one piece, which turns
    p = Build()
    p.cyl(pk('#b98a5a'), 0, 0, .1, RP, .7, seg=40); p.torus(pl('#d2463a'), 0, 0, .5, RP, .34, 40, 6); p.torus(mt(GOLD), 0, 0, .86, RP - .5, .1, 40, 4)
    for k in range(20): a = k * TAU / 20; p.raw(pk('#a87a4c'), [(math.cos(a) * 5.4, math.sin(a) * 5.4, .82), (math.cos(a) * (RP - .9), math.sin(a) * (RP - .9), .82), (math.cos(a + .02) * (RP - .9), math.sin(a + .02) * (RP - .9), .82), (math.cos(a + .05) * 5.4, math.sin(a + .05) * 5.4, .82)], [(0, 1, 2, 3)])
    p.lathe(pl('#fbf6ec'), 0, 0, .8, [(5.2, 0), (5.2, 13.2)], 16); p.torus(mt(GOLD), 0, 0, 1.2, 5.3, .22, 16, 5); p.torus(mt(GOLD), 0, 0, 13.2, 5.3, .22, 16, 5)
    for k in range(8):
        a = k * TAU / 8; x, y = math.cos(a) * 5.26, math.sin(a) * 5.26
        with p.at(x, y, 0, rz=a + PI / 2):
            if k % 2 == 0: p.box(M('glassd', '#cfe6f2'), 0, 0, 2.6, 2.6, .12, 6.4); p.prism(mt(GOLD), arc(0, 9, 1.5, 0, PI, 6) + arc(0, 9, 1.3, PI, 0, 6), -.1, .2)
            else: p.box(pl(('#3a6f9a', '#e8709c', '#3a9a6a', '#8a5aa8')[k // 2]), 0, 0, 2.6, 2.6, .12, 6.4, bev=.05, seg=1); p.ball(pl('#fbe4a0'), 0, -.12, 6.4, .8, .12, sub=1); [p.ball(pl('#fbf6ec'), -.6 + q * .6, -.12, 4 + (q % 2) * .5, .5, .1, sub=1) for q in range(3)]
            p.box(mt(GOLD), 1.5, 0, 2.2, .16, .2, 7.4)
    for k in range(20):                                                                                   # the top: stripes, a scalloped edge, bulbs
        a0, a1 = k * TAU / 20, (k + 1) * TAU / 20; c0, s0, c1, s1 = math.cos(a0), math.sin(a0), math.cos(a1), math.sin(a1); col = pl(('#d2463a', '#fbf6ec')[k % 2])
        p.raw(col, [(c0 * 18.6, s0 * 18.6, 15.2), (c1 * 18.6, s1 * 18.6, 15.2), (0, 0, 20)], [(0, 1, 2)]); p.raw(pl('#f2e4c4'), [(c1 * 18.6, s1 * 18.6, 15.18), (c0 * 18.6, s0 * 18.6, 15.18), (0, 0, 16)], [(0, 1, 2)])
        am = (a0 + a1) / 2; x, y = math.cos(am) * 18.6, math.sin(am) * 18.6
        with p.at(x, y, 0, rz=am + PI / 2): p.box(pl(('#fbf6ec', '#3a6f9a')[k % 2]), 0, 0, 14, 5.7, .2, 1.3); p.prism(pl(('#fbf6ec', '#3a6f9a')[k % 2]), arc(0, 14, 2.8, PI, TAU, 6), -.1, .2); p.ball(mt(GOLD), 0, -.14, 14.5, .6, .2, sub=1)
        for q in range(2): aq = a0 + (q + .5) * TAU / 40; p.ball(M('lit', '#ffe9a6'), math.cos(aq) * 18.8, math.sin(aq) * 18.8, 15.35, .32, sub=1)
        p.tube(mt('#d9b45c'), [(c0 * 5.2, s0 * 5.2, 13.8), (c0 * 18.4, s0 * 18.4, 15.1)], .09, 4, joint=False) if k % 2 == 0 else None
    p.lathe(mt(GOLD), 0, 0, 19.9, [(.9, 0), (.5, .8), (.8, 1.4), (.2, 2.0), (0, 3.2)], 8); p.fx('glow', 0, 0, 9, s=22, c='#ffe6b0')
    # a chariot: a bench for whoever would rather not ride a horse
    with p.at(math.cos(PI + .32) * 11, math.sin(PI + .32) * 11, .8, rz=PI + .32 + PI / 2): p.box(pl('#d2463a'), 0, 0, .9, 4.4, 2.2, .4, bev=.1, seg=1); p.box(pl('#d2463a'), -2.0, 0, .9, .4, 2.4, 3, bev=.15, seg=1); [p.torus(mt(GOLD), 2.3, sy * 1.2, 1.6, 1.0, .12, 10, 4, sweep=PI * 1.3) for sy in (-1, 1)]; p.box(pl('#d2463a'), 0, 0, 0, 4.4, 2.3, .9, bev=.1, seg=1)
    p.done('plat', (CX, CY, 0))
    for k in range(N):
        a = k * TAU / N; r_ = RH if k % 2 == 0 else RH - 5.4; ob = horse(k).done('h%d' % k, (CX + math.cos(a) * r_, CY + math.sin(a) * r_, .8)); ob.rotation_euler = (0, 0, a + PI / 2)
    rg = Build(); rg.torus(mt('#b8bcc4'), 0, 0, 0, .62, .13, 14, 6); ob = rg.done('ring', (rx, ry, 8.5)); ob.rotation_euler = (PI / 2, 0, AR)
    DATA['ride'] = {'c': [CX, CY], 'n': N, 'rh': [RH if k % 2 == 0 else RH - 5.4 for k in range(N)], 'arm': AR, 'seat': 4.7, 'z': .8}
    camera((CX, CY - 2, 8.6), ph=1.43, th=0, w=60, h=27, lim={'d': [.5, 1.25], 'th': .5, 'ph': [1.0, 1.5]})
    light(bg='#f6e6c8', bg2='#e2cfa6', sky='#fff4e0', ground='#c9b08a', fill=.78, sun='#ffe8c0', key=.85, from_=(-.4, -.7, .9), lamps=.9)
