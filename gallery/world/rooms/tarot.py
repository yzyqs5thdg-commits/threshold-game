"""The steps at Columbia: the ledge at the front where the two of them sit with the cards, and behind it (built smaller, as a
stage set does for distance) the long flight up to the library with its colonnade and dome, the statue half-way, the halls
and trees to either side, people with their own afternoons, pigeons, and leaves coming down."""
from roomkit import *

S, SD, SL, BZ, BZD, BZL = '#e6dcc8', '#cfc3aa', '#efe7d4', '#56735f', '#3f5648', '#7fa088'
Y0, YL, YE, YF, RISE, RUN, NST, ZL = -30, -18.6, -15.4, -8, .6, 1.15, 16, 7            # front of the walk, the low step, the ledge's edge, the foot of the flight
ZP, YP = ZL + NST * RISE, YF + (NST - 1) * RUN                                          # the plaza: how high, and where it begins
def lvl(y):
    """How high the stone is at depth y, in the middle of the set."""
    return 0 if y < YL else 1.2 if y < YE else ZL if y < YF else min(ZP, ZL + (int((y - YF) / RUN) + 1) * RISE)
def star(r, r2=None, n=8, cx=0, cy=0):
    return [(cx + math.sin(i * PI / n) * (r if i % 2 == 0 else (r2 or r * .42)), cy + math.cos(i * PI / n) * (r if i % 2 == 0 else (r2 or r * .42))) for i in range(2 * n)]

def sitting(b, x, k, rz=0, coat=RED, hair='#3a2c20', skin='#e8c4a0', leg='#3a4258', long=False, bag=None, book=False, laptop=False, cup=False):
    """Somebody small sitting on step k of the flight, feet on the step below, turned by rz from facing down the steps."""
    y = YF + k * RUN + .62; z = ZL + (k + 1) * RISE
    with b.at(x, y, z, rz=rz):
        b.box(pl(leg), 0, .05, 0, 1.15, .8, .5, bev=.16, seg=1)
        for sx in (-1, 1):
            b.tube(pl(leg), [(sx * .32, -.1, .32), (sx * .36, -.98, .74), (sx * .36, -1.3, -RISE + .16)], .25, 5); b.box(pl('#f4f0e6'), sx * .36, -1.52, -RISE, .42, .8, .26, bev=.1, seg=1)
            b.tube(pl(coat), [(sx * .6, .16, 1.62), (sx * .72, -.2, 1.02), (sx * .34, -.72, .98)], .18, 5); b.ball(pl(skin), sx * .32, -.78, .98, .2, sub=1)
        b.lathe(pl(coat), 0, .16, .3, [(.5, 0), (.63, .45), (.58, 1.1), (.36, 1.55), (0, 1.6)], 9)
        b.ball(pl(skin), 0, .08, 2.42, .58); b.ball(pl(hair), 0, .24, 2.56, .62, .92)
        if long: b.ball(pl(hair), 0, .5, 1.92, .5, 1.5, sub=1, sy=.7)
        if book: b.box(pl('#fbf6ea'), 0, -.78, 1.02, .92, .12, .62, bev=.03, seg=1); b.box(pl(shade(coat, .7)), 0, -.72, 1, .96, .05, .66)
        if laptop:
            b.box(mt('#b4bac4'), 0, -.82, .98, 1.1, .74, .07)
            with b.at(0, -1.2, 1.02, rx=-.25): b.box(mt('#b4bac4'), 0, 0, 0, 1.1, .07, .76); b.box(M('lit', '#dff0ff'), 0, .05, .07, .96, .02, .62)
        if cup: b.lathe(pl('#fbfaf4'), .8, -.5, 0, [(.16, 0), (.2, .44)], 7); b.cyl(pl('#6e4628'), .8, -.5, .44, .21, .06, seg=7)
        if bag: b.box(pl(bag), -1.05, .15, 0, .62, .8, .86, bev=.14, seg=1); b.box(pl(shade(bag, .75)), -1.05, -.26, .4, .5, .04, .1)

def hall(b, sx, x, y, w, d, h, col, lit=.3):
    """One of the brick halls beside the library: rows of windows, a stone band, a green copper roof."""
    b.box(br(col), sx * x, y, ZP, w, d, h); b.box(pl('#e6dcc8'), sx * x, y, ZP + h - .5, w + .2, d + .2, .3); b.box(mt('#6f8a78'), sx * x, y, ZP + h, w + .7, d + .7, .8, bev=.15, seg=1)
    fy = y - d / 2 - .05; n = int((w - 1.6) / 1.5)
    for r in range(int((h - 2.2) / 1.9)):
        for c in range(n):
            wx = sx * x - (n - 1) * .75 + c * 1.5; wz = ZP + 1.2 + r * 1.9; m = M('lit', '#f4dfa8') if random.random() < lit * .4 else random.choice(PANES)
            b.raw(m, [(wx - .36, fy, wz), (wx + .36, fy, wz), (wx + .36, fy, wz + 1.1), (wx - .36, fy, wz + 1.1)], [(0, 1, 2, 3)]); b.raw(pl('#e6dcc8'), [(wx - .46, fy, wz - .16), (wx + .46, fy, wz - .16), (wx + .46, fy, wz), (wx - .46, fy, wz)], [(0, 1, 2, 3)])

def build():
    random.seed(117); W, D, H = 100, 66, 44; begin(W, D, H); b = Build()
    # ---- the ground: the brick walk, the low step their feet rest on, the ledge they sit on, the flight and the plaza
    b.box(pv('#c2a088'), 0, (Y0 + YL) / 2, -1.6, W, YL - Y0, 1.6); b.box(pl('#b08a72'), 0, Y0 + .25, -1.7, W + .3, .5, 1.8)
    b.box(st(S), 0, (YL + YE) / 2, -1.6, W, YE - YL, 2.8, bev=.1, seg=1); b.box(st(SL), 0, (YE + YF) / 2 + .2, -1.6, W, YF - YE + .4, 1.6 + ZL, bev=.14, seg=1)
    for k in range(NST - 1): b.box(st(S if k % 5 != 3 else SL), 0, (YF + k * RUN + YP + 1) / 2, -1.6, 64, YP + 1 - YF - k * RUN, 1.6 + ZL + (k + 1) * RISE, bev=.07, seg=1)
    b.box(st(S), 0, (YP + 36) / 2, -1.6, 116, 36 - YP, 1.6 + ZP, bev=.1, seg=1)
    for sx in (-1, 1):                                                                       # terraces to either side of the flight, with lawn and hedges
        b.box(st(SD), sx * 45, (.6 + YP) / 2 + .3, -1.6, 26, YP - .6 + .6, 1.6 + ZP, bev=.12, seg=1); b.box(st(SD), sx * 43, (YF + .6) / 2 + .1, -1.6, 22, .6 - YF + .2, 1.6 + 11.8, bev=.12, seg=1)
        b.box(lf('#5c8a52'), sx * 43.6, -3.7, 11.8, 19.4, 6.4, .22); [bush(b, sx * (36.5 + i * 3.6), -3.4 + (i % 2) * .8, 12, 1.9, ('#4a8a48', '#5a9a52')[i % 2], (None, None, WHITE, None)[i % 4]) for i in range(4)]
        b.box(lf('#5c8a52'), sx * 46, 5.2, ZP, 20, 5.6, .2)
        b.box(st(SD), sx * 34.4, 2.6, ZP, 4.2, 4.2, 1.5, bev=.12, seg=1); b.box(st(SL), sx * 34.4, 2.6, ZP + 1.5, 4.8, 4.8, .5, bev=.12, seg=1)      # the cheek walls with their lamps
        with b.at(sx * 34.4, 2.6, ZP + 2):
            b.lathe(mt('#2c3038'), 0, 0, 0, [(.9, 0), (.9, .3), (.4, .7), (.24, 1.1), (.2, 6.2), (.5, 6.4), (.5, 6.6)], 8); b.ball(gw('#f4ecd2'), 0, 0, 7.5, 1); b.lathe(mt('#2c3038'), 0, 0, 8.4, [(.4, 0), (.12, .3), (0, .55)], 8); b.fx('glow', 0, 0, 7.5, s=13)
        for tx, ty, ts, tc in ((33.5, 12.5, 2.5, '#55825a'), (41, 6, 2.9, '#3f6a48'), (48.5, 10, 3.2, '#4c7850'), (40.5, 15.5, 2.6, '#3f6a48')): tree(b, sx * tx, ty, ZP, ts, leaf=tc)
        hall(b, sx, 38.5, 26.5, 17, 9, 11, '#a4634c'); hall(b, sx, 52, 31, 12, 8, 8.8, '#9a5c48')
    # ---- the library: wings, the colonnade before a deep porch, the attic, the dome with its ribs and lantern
    z0 = ZP; yf = 15; wh = 12.6; col = st('#e2d8c2'); dk = pl('#4a4458')
    for sx in (-1, 1):
        b.box(col, sx * 21, 22, z0, 12, 14, wh); b.box(pl('#d6cab2'), sx * 21, yf - .12, z0, 12.3, .3, .9)
        for wx in (18.3, 23.6): b.box(pl('#efe6d2'), sx * wx, yf - .1, z0 + 2.7, 2.1, .25, 6.3, bev=.06, seg=1); b.box(M('glass', '#5a5f74'), sx * wx, yf - .2, z0 + 3, 1.5, .2, 5.7)
        b.box(pl('#efe6d2'), sx * 21.4, yf + .3, z0 + wh + .7 + .78, 11.4, .26, .2)                                              # a balustrade on each wing
        for i in range(13): b.box(pl('#e6dcc8'), sx * (16.1 + i * .88), yf + .3, z0 + wh + .7, .3, .3, .78)
        b.tube(mt('#6e6f78'), [(sx * 25, yf + 1.4, z0 + wh + .7), (sx * 25, yf + 1.4, z0 + wh + 7)], .1, 5, joint=False); b.ball(mt(GOLD), sx * 25, yf + 1.4, z0 + wh + 7.1, .26, sub=1)
    b.box(col, 0, 23, z0, 30.4, 12, wh); b.box(dk, 0, 16.95, z0, 30, .1, wh - 2.3)                                               # the wall at the back of the porch, in shadow
    for i in range(3):
        x = (i - 1) * 3.8; b.box(pk('#6a5a48'), x, 16.8, z0 + .4, 2.6, .2, 6.6, bev=.06, seg=1); b.box(pk('#57493a'), x, 16.68, z0 + .9, .12, .06, 5.8); b.box(gw('#ffe2a0'), x, 16.8, z0 + 7.3, 2.6, .2, .95); b.ball(mt(GOLD), x + .45, 16.6, z0 + 3.4, .16, sub=1)
    b.fx('glow', 0, 15.6, z0 + 4.2, s=22, c=[1, .78, .47])
    b.box(st(SL), 0, 14.2, z0, 30.6, 4.4, .4, bev=.08, seg=1)
    for i in range(10):
        x = -13.3 + i * 2.955; b.box(pl('#efe6d2'), x, 12.9, z0 + .4, 1.9, 1.9, .42, bev=.08, seg=1); b.lathe(pl('#efe7d6'), x, 12.9, z0 + .82, [(.8, 0), (.84, .5), (.76, 5), (.66, 9.1)], 10); b.torus(pl('#e6dcc8'), x, 12.9, z0 + 9.98, .7, .15, 10, 4); b.box(pl('#efe6d2'), x, 12.9, z0 + 10.06, 1.9, 1.9, .44, bev=.08, seg=1)
    b.box(pl('#c9bda6'), 0, 14.3, z0 + 10.5, 30.6, 5, 2.1, bev=.08, seg=1)                                                       # the frieze, with its lettering too far off to read
    cx = -12.6
    while cx < 12.4: w = random.uniform(.35, .75); b.box(pl('#8a7c62'), cx + w / 2, 11.76, z0 + 11.35, w, .06, .34); cx += w + random.choice((.16, .16, .16, .62))
    b.box(pl('#efe6d2'), 0, 14.1, z0 + wh, 32, 5.8, .7, bev=.12, seg=1)
    for sx in (-1, 1): b.box(pl('#efe6d2'), sx * 21.4, 22, z0 + wh, 11.8, 14.6, .7, bev=.12, seg=1)
    b.box(st('#d9cfba'), 0, 22.5, z0 + wh + .7, 32.4, 12.6, 5, bev=.1, seg=1); b.box(pl('#c4b8a0'), 0, 22.5, z0 + wh + 5.7, 34.4, 13.6, .6, bev=.12, seg=1)
    zd = z0 + wh + 6.3; dome = [(13.6, 0), (13.3, 1.6), (12.3, 3.3), (10.5, 4.9), (7.9, 6.3), (4.6, 7.25), (1.4, 7.65)]
    b.cyl(pl('#c4b8a0'), 0, 22.5, zd - .1, 14.1, .5, seg=28); b.lathe(mt('#9fa8a0'), 0, 22.5, zd + .4, dome + [(0, 7.7)], 28)
    for i in range(14): a = i * TAU / 14 + .22; b.tube(mt('#84908a'), [(math.cos(a) * (r + .05), 22.5 + math.sin(a) * (r + .05), zd + .42 + h) for r, h in dome], .16, 4, joint=False)
    b.box(pl('#c4b8a0'), 0, 22.5, zd + 7.9, 1.6, 1.6, 1.3, bev=.1, seg=1); b.ball(mt('#9fa8a0'), 0, 22.5, zd + 9.2, .8, .8)
    mark('dome', 0, 22.5, zd + 3); mark('cloth', 0, -12.2, ZL + .14); mark('edge', 0, YE, ZL); mark('statue', 0, -1.2, 19.5)
    # ---- on the ledge: the cloth with its crystals
    b.box(pl('#5a2a6a'), 0, -12.2, ZL, 14.6, 4.8, .12, bev=.05, seg=1); b.box(pl('#6c3a7c'), 0, -12.2, ZL + .12, 13.8, 4, .02)
    for i in range(5): b.poly(mt(GOLD), star(.42, cx=(i - 2) * 2.7, cy=-12.2 - (1.5 if i % 2 else -1.5) * .0 - 1.55), ZL + .14, .03)
    for x, c in ((-6, '#b89ad8'), (6, '#f2b8c8')): b.lathe(cl(c), x, -11.4, ZL + .14, [(.34, 0), (.5, .55), (.42, .95), (0, 1.5)], 6); b.lathe(pl(shade(c, 1.3)), x, -11.4, ZL + .14, [(.2, 0), (.3, .5), (0, 1.2)], 6)
    # ---- people on the steps, each with their own afternoon
    for x, k, rz, kw in ((-10.4, 11, -.5, dict(coat='#c8463a', hair='#3a2c20', bag='#2f8a8c', book=True)), (-8.2, 11, .6, dict(coat='#e9b44c', hair='#201c26', skin='#c99670', long=True, cup=True)),
                         (10.2, 9, .2, dict(coat='#4f6a9c', hair='#6d422a', laptop=True, bag='#5a2a6a')), (-7, 5, .15, dict(coat='#f3e6cc', hair='#8a5c38', long=True, book=True)),
                         (5.6, 3, -.45, dict(coat='#2f8a8c', hair='#201c26', skin='#b9845e', cup=True)), (7.8, 3, .55, dict(coat='#f4a8c0', hair='#e2b46a', long=True)),
                         (-27.5, 6, .3, dict(coat='#56735f', hair='#3a2c20', bag='#c8463a', laptop=True)), (27, 8, -.3, dict(coat='#8a2d22', hair='#201c26', skin='#d9a57c', book=True))): sitting(b, x, k, rz, **kw)
    # ---- leaves that have come down on the stone
    for i in range(54):
        x = random.uniform(-40, 40); y = random.uniform(Y0 + 1, YP + 3); x = x if (abs(x) < 31 or y < YF - .5) else x * .7
        if YF - .4 < y < YP: y = YF + (int((y - YF) / RUN) + .5) * RUN
        if YE - .5 < y < YE + .4 or YL - .4 < y < YL + .4 or (abs(x) < 8 and YE < y < YF): continue
        with b.at(x, y, lvl(y) + (.14 if abs(x) < 7.4 and -14.7 < y < -9.7 else .03), rz=random.uniform(0, TAU)): b.raw(pl(('#e2a53a', '#c66c32', '#d8b23a', '#a8742a')[i % 4]), [(-.42, 0, 0), (-.12, -.18, 0), (.42, 0, 0), (-.12, .18, 0)], [(0, 1, 2, 3)])
    for x, y, z, n in ((-19, -10, 27, .8), (17, -7, 28, .8), (0, -14, 31, .6)): b.fx('leaf', x, y, z, r=1.7, n=n)
    b.done('room')
    put = lambda bb, name, x, y, z, **a: bb.done(name, (x, y, z), a)
    # ---- the statue on its pedestal, arms open, half-way up (and the owl hiding in the folds of her robe)
    s = Build(); bz, bd, bl = mt(BZ), mt(BZD), mt(BZL)
    s.box(st('#b8ac94'), 0, 0, 0, 9, 5.2, .9, bev=.1, seg=1); s.box(st('#d9cfba'), 0, 0, .9, 7.1, 4, 4.1, bev=.12, seg=1); s.box(pl('#efe6d2'), 0, 0, 5, 8.2, 4.7, .7, bev=.1, seg=1)
    for i in range(3): s.box(pl('#8a7c62'), 0, -2.02, 3.9 - i * .74, 4.4 - i * .6, .05, .2)
    s.box(bd, 0, 1.2, 5.7, 4.8, .7, 5.8, bev=.12, seg=1); s.box(bd, 0, .3, 5.7, 4.2, 2.2, 1.9, bev=.1, seg=1)
    for sx in (-1, 1): s.box(bd, sx * 2.4, .5, 5.7, .8, 2.2, 3.5, bev=.1, seg=1); s.ball(bd, sx * 2.4, 1.2, 11.85, .36, sub=1)
    s.lathe(bz, 0, -.3, 5.7, [(2.35, 0), (2.3, 1.1), (1.95, 2.1), (1.25, 2.6), (0, 2.7)], 12); s.ball(mt('#6a8a72'), 0, -.55, 8, 1.95, .45, sy=.8); s.lathe(bz, 0, .3, 7.7, [(1.35, 0), (1.28, 1.5), (.98, 2.4), (.46, 2.85), (0, 2.9)], 10)
    for k, a in enumerate((-1.5, -.75, 0, .75, 1.5)): s.tube(bl, [(math.sin(a) * 1.3, -.3 - math.cos(a) * 1.3, 8.15), (math.sin(a) * 2.1, -.3 - math.cos(a) * 2.1, 7.2), (math.sin(a) * 2.36, -.3 - math.cos(a) * 2.36, 5.9)], .07, 3, joint=False)
    s.ball(bz, 0, .2, 11.4, .9); s.torus(mt('#8fae98'), 0, .2, 11.8, .8, .13, 10, 4); s.box(mt('#8fae98'), 0, -1.35, 8.3, 1.8, 1.2, .3, bev=.06, seg=1)
    for sx in (-1, 1): s.tube(bz, [(sx * 1.05, .25, 10.2), (sx * 2.4, -.3, 10.9), (sx * 3.5, -.55, 11.9)], .33, 6); s.ball(bl, sx * 3.62, -.6, 12.05, .34, sub=1)
    s.tube(bl, [(3.7, -.6, 9.5), (3.7, -.6, 15.2)], .12, 5, joint=False); s.prism(bl, star(.55, cx=3.7, cy=15.6), -.7, .2)
    s.ball(bl, -1.75, -2.2, 6.75, .27, 1.2, sub=1); [s.ball(pl('#2f4034'), -1.75 + sx * .11, -2.44, 6.9, .05, sub=1) for sx in (-1, 1)]
    put(s, 'statue', 0, -1.2, lvl(-3.7), tap='statue', tip='The statue', hop=0)
    # ---- what they brought: her tote and iced coffee; on the reader's side a candle and the box the cards live in
    j = Build(); zt = ZL
    j.frustum(pl('#efe2c6'), -5.4, -13.4, zt, 2.5, 1, 2.7, 2.9, 1.3); j.prism(pl('#c8463a'), star(.5, .22, cx=-5.4, cy=zt + 1.4), -13.98, .06)
    j.tube(pl('#b89a62'), [(-5.4 + math.cos(a) * .8, -13.4, zt + 2.7 + math.sin(a) * .95) for a in (i * PI / 6 for i in range(7))], .09, 4)
    j.lathe(cl('#ecf4f8'), -8.3, -13.2, zt, [(.5, 0), (.62, 1.9)], 10); j.lathe(pl('#9a6a44'), -8.3, -13.2, zt + .03, [(.47, 0), (.55, 1.3)], 10); j.cyl(pl('#fbfaf4'), -8.3, -13.2, zt + 1.9, .68, .24, seg=10); j.tube(pl('#2f8a8c'), [(-8.25, -13.2, zt + .5), (-8, -13.2, zt + 3)], .07, 4, joint=False)
    put(j, 'jprops', -22, 0, 0)
    f = Build()
    f.box(pl('#1c2748'), 6.8, -13.2, zt, 2.2, 1.5, 1.4, bev=.1, seg=1); [f.box(mt(GOLD), 6.8 + dx, -13.97, zt + dz, w, .04, h) for dx, dz, w, h in ((0, .22, 1.7, .1), (0, 1.1, 1.7, .1), (-.85, .22, .1, .98), (.85, .22, .1, .98))]; f.prism(mt(GOLD), star(.34, cx=6.8, cy=zt + .71), -13.99, .05)
    f.cyl(pl('#f4ead6'), 4.2, -13.3, zt, .47, 1.5, seg=10); f.tube(pl(INK), [(4.2, -13.3, zt + 1.5), (4.2, -13.3, zt + 1.72)], .03, 3, joint=False); f.ball(bu('#ffd874'), 4.2, -13.3, zt + 2.02, .2, 1.9, sub=1); f.fx('glow', 4.2, -13.3, zt + 2.1, s=5, c=[1, .77, .43])
    put(f, 'fprops', 22, 0, 0)
    # ---- the flags (they fly), and the pigeons: three pecking, one walking the length of a step
    for name, sx in (('flagl', -1), ('flagr', 1)):
        g = Build(); g.grid(M('flag', '#7fb8e0'), 3.4, 2, 8, 3)
        with g.at(0, -.03, 0): g.grid(M('flag', WHITE), 3.4, .46, 8, 1)
        put(g, name, sx * 25 + .1, yf + 1.4, z0 + wh + 5.8)
    for name, x, y, rz, c, ph in (('pig1', -21, YF + 12 * RUN + .5, .9, '#8a94a6', 0), ('pig2', 22.5, YF + 10 * RUN + .5, -2.2, '#9aa0b2', 2), ('pig3', 9.4, YF + 2 * RUN + .5, .5, '#7d8590', 4.2)):
        p = Build(); pigeon(p, 0, 0, 0, col=c, s=1.25); put(p, name, x, y, lvl(y), tap='pigeon', tip='A pigeon', swing=[AX['x'], .2, 3, ph, .25], hop=1.4).rotation_euler = (0, 0, rz)
    p = Build(); pigeon(p, 0, 0, 0, col='#8a94a6', s=1.25); put(p, 'walker', 0, YF + .55, lvl(YF + .55), tap='pigeon', tip='A pigeon', slide=[AX['x'], 9, .25], hop=1.4)
    camera((0, -12, 16.5), ph=1.38, w=62, h=38.5, lim={'d': [.5, 1.7], 'th': .5})
    light(bg='#7c8eb0', bg2='#c4bec6', sky='#eef1f8', ground='#b9aa92', fill=.66, sun='#fff1dc', key=1.02, lamps=.12, from_=(-.62, -.62, .8))
