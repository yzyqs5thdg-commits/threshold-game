"""Wollman Rink at the south end of Central Park, on a winter evening: the ice in its white boards, the rink house with its windows lit,
strings of lights overhead, a cart selling hot chocolate, snow on the bare trees, and over them the towers of Midtown with their windows
on. Other skaters go round. They, and the snowflakes to catch, are objects of their own (rink.js moves them)."""
from roomkit import *
from cpark import *

PX, PY, RX, RY, PP = 0., -6., 44., 23., 3.                                  # the ice: its middle, how far it reaches, how square its ends are
SNOWC, ICE = '#eef3f8', '#d4e6f4'
def edge(a, grow=0.): c, s = math.cos(a), math.sin(a); k = (abs(c) ** PP + abs(s) ** PP) ** (-1 / PP); return PX + c * (RX * k + grow), PY + s * (RY * k + grow)

def skater(k):
    """Somebody else on the ice: a coat, a scarf, a hat with a bobble. Faces +x, skates on the origin, seven and a half tall."""
    coat, scarf, hat, skin = (('#d2463a', '#fbf6ec', '#2f6a4a', '#e8c4a0'), ('#3a6f9a', '#f2c21c', '#d2463a', '#b98a64'), ('#8a5aa8', '#f6b0c8', '#fbf6ec', '#e8c4a0'), ('#2f6a4a', '#d2463a', '#f2c21c', '#8a5c3c'), ('#f2c21c', '#3a6f9a', '#3a3d46', '#e8c4a0'), ('#e8709c', '#fbf6ec', '#8a5aa8', '#b98a64'))[k % 6]
    s = Build(); c = pl(coat)
    for sy in (-1, 1): s.tube(pl('#3a3d46'), [(0, sy * .5, 2.6), (sy * .5, sy * .56, .7)], .36, 6, joint=False); s.box(pl(WHITE), sy * .5 + .2, sy * .56, .22, 1.3, .5, .56, bev=.15, seg=1); s.box(mt('#d9dce2'), sy * .5 + .2, sy * .56, 0, 1.6, .08, .24)
    s.lathe(c, 0, 0, 2.3, [(1.3, 0), (1.15, 1.6), (.86, 2.9), (.5, 3.2)], 10); s.torus(pl(scarf), 0, 0, 5.3, .62, .26, 10, 5); s.tube(pl(scarf), [(-.5, .3, 5.2), (-1.1, .5, 4.2)], .22, 5, joint=False)
    s.ball(pl(skin), .05, 0, 6.3, .95); s.ball(pl(hat), 0, 0, 6.75, .98, .62); s.torus(pl(shade(hat, .85)), 0, 0, 6.66, .96, .16, 12, 4); s.ball(pl(WHITE), -.1, 0, 7.5, .3, sub=1)
    for sy in (-1, 1): s.tube(c, [(0, sy * .9, 4.9), (.5, sy * 1.6, 3.9)], .3, 6, joint=False); s.ball(pl(scarf), .56, sy * 1.66, 3.76, .3, sub=1); s.ball(pl(INK), .86, sy * .34, 6.36, .1, sub=1); s.ball(pl(PINK), .78, sy * .58, 6.06, .15, sub=1)
    return s

def build():
    rnd = random.Random(1950); random.seed(1950); kit.COPIES.clear(); begin(132, 92, 80); b = Build()
    S = st(STONED)
    b.box(pl(SNOWC), 0, 2, -3, 136, 96, 3.06); b.box(pv('#b9b4ac'), 0, -6, 0, 104, 62, .1)
    # ---- the ice, scored by blades; the boards round it, with a gate at the back
    n = 60; I = [edge(i * TAU / n) for i in range(n)]
    b.raw(M('glassd', ICE), [(PX, PY, .16)] + [(x, y, .16) for x, y in I], [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)])
    for i in range(26): a = rnd.uniform(0, TAU); r_ = rnd.uniform(.2, .8); x, y = PX + math.cos(a) * RX * r_ * .9, PY + math.sin(a) * RY * r_ * .9; b.torus(pl('#f4fafe'), x, y, .17, rnd.uniform(2, 6), .03, 14, 3, sweep=rnd.uniform(1, 3), a0=rnd.uniform(0, 6))
    for i in range(n):
        a0, a1 = i * TAU / n, (i + 1) * TAU / n; am = (a0 + a1) / 2
        if abs(am - PI / 2) < .09: continue
        (x0, y0), (x1, y1) = edge(a0, .3), edge(a1, .3); xm, ym = (x0 + x1) / 2, (y0 + y1) / 2; L = math.hypot(x1 - x0, y1 - y0); rz = math.atan2(y1 - y0, x1 - x0)
        b.box(pl(WHITE), xm, ym, .1, L + .1, .4, 2.3, rot=rz); b.box(pl('#d2463a'), xm, ym, 2.4, L + .1, .5, .26, rot=rz); b.box(pl('#3a6f9a'), xm, ym, .1, L + .1, .46, .5, rot=rz)
    # ---- the rink house: brick, a long window of yellow light, skates hung in it; a cart with hot chocolate; a machine to smooth the ice
    with b.at(-24, 30, 0):
        b.box(br('#a8644a'), 0, 0, 0, 44, 10, 9); b.box(S, 0, 0, 9, 45, 11, .6); b.box(pl(SNOWC), 0, 0, 9.6, 44, 10, .5, bev=.2, seg=1); b.box(M('glass', '#f6d890'), -6, -5.05, 2.6, 26, .2, 4.4); [b.box(br('#a8644a'), -17 + k * 5.4, -5.1, 2.6, .5, .3, 4.4) for k in range(5)]
        for k in range(8): x = -17.4 + k * 3; b.box(pl(('#fbf6ec', '#3a3d46')[k % 2]), x, -5.2, 4.6, .9, .1, 1.1); b.box(mt('#d9dce2'), x, -5.2, 4.4, 1.2, .06, .14)
        b.prism(pl('#2a2420'), [(11, 0), (15, 0), (15, 6.4), (11, 6.4)], -5.1, .2); kit.awning(b, 13, 7, 6, 2.4, y=-5.1) if False else b.box(pl('#d2463a'), 13, -6.2, 6.6, 6, 2.6, .3)
        b.box(br('#a8644a'), 18, 1, 9.6, 2.6, 2.6, 5); b.fx('smoke', 18, 1, 15) ; [b.fx('glow', -16 + k * 10, -6, 4, s=9, c='#ffd98a') for k in range(3)]
    with b.at(34, 25, .1, rz=-.3):
        b.box(pk('#7a2e2a'), 0, 0, 1.2, 6, 3.4, 2.6, bev=.1, seg=1); [b.cyl(pl('#2a2a30'), sx * 2.2, sy * 1.8, .9, .9, .3, seg=10) for sx in (-1, 1) for sy in (-1, 1)] if False else None; b.frustum(pl('#fbf6ec'), 0, 0, 7, 7.4, 4.6, .8, 6, 3.4); [b.cyl(pk('#5a3a26'), sx * 2.8, sy * 1.5, 3.8, .1, 3.2, seg=5) for sx in (-1, 1) for sy in (-1, 1)]
        for k in range(8): b.box(pl(('#d2463a', '#fbf6ec')[k % 2]), -3.3 + k * .94, -2.3, 6.5, .94, .1, .6)
        for k in range(3): b.cyl(pl(WHITE), -1.6 + k * 1.6, -.8, 3.8, .36, .8, seg=8); b.cyl(pl('#6a4028'), -1.6 + k * 1.6, -.8, 4.56, .3, .06, seg=8)
        b.cyl(mt('#b8bcc4'), 2, .6, 3.8, .7, 1.5, seg=10); b.fx('steam', 2, .6, 5.6); b.fx('steam', -1.6, -.8, 4.8); b.fx('glow', 0, -1, 5, s=7, c='#ffd98a')
    with b.at(54, 8, .1, rz=1.9):
        b.box(pl('#3a6f9a'), 0, 0, .8, 8, 4, 2.6, bev=.3, seg=1); b.box(pl(WHITE), 1.6, 0, 3.4, 4.4, 3.8, 1.6, bev=.3, seg=1); b.box(M('glassd', '#8fb0c0'), -2.2, 0, 3.4, 2.6, 3.4, 2.2, bev=.2, seg=1); [b.cyl(pl('#2a2a30'), sx * 2.6, sy * 2, .9, .9, .5, seg=10) for sx in (-1, 1) for sy in (-1, 1)] if False else [b.ball(pl('#2a2a30'), sx * 2.6, sy * 2.1, .9, .9, sub=1, sy=.4) for sx in (-1, 1) for sy in (-1, 1)]
    # ---- benches, lamps, lights strung from pole to pole, heaps of shovelled snow
    poles = [edge(a, 4.6) for a in (.42, 1.25, 1.9, 2.72, 3.56, 4.3, 5.12, 5.86)]
    for x, y in poles: b.cyl(pl('#3a3d46'), x, y, 0, .2, 13, seg=6); b.ball(pl(SNOWC), x, y, 13, .4, .6, sub=1)
    for i in range(8): (x0, y0), (x1, y1) = poles[i], poles[(i + 1) % 8]; kit.lights(b, (x0, y0, 12.6), (x1, y1, 12.6), n=11, drop=2.2, r=.34)
    for (x0, y0), (x1, y1) in ((poles[1], poles[6]), (poles[2], poles[5]), (poles[0], poles[3])): kit.lights(b, (x0, y0, 12.6), (x1, y1, 12.6), n=17, drop=3., r=.34)
    for a in (3.5, 4.1, 5.3, 5.9, .2, 2.95): x, y = edge(a, 8.2); benchc(x, y, .1, math.atan2(PY - y, PX - x) + PI / 2 + PI, 1.05); b.box(pl(SNOWC), x, y, 2.0, 5, 1.4, .26, rot=math.atan2(PY - y, PX - x) + PI / 2, bev=.1, seg=1)
    for a in (.8, 2.3, 3.9, 5.5): x, y = edge(a, 10.5); lampc(b, x, y, .1, 1.15)
    for x, y, r_ in ((-60, -30, 5), (60, -32, 4.4), (-62, 6, 4), (62, 30, 5), (10, 36, 4), (-52, 36, 3.6), (44, -38, 3.4), (-36, -40, 3.6)): b.ball(pl(SNOWC), x, y, -.4, r_, .5, sub=2, sx=1.4)
    for i, (x, y, s) in enumerate(((-58, 24, 1.), (-63, -14, 1.1), (-48, -38, .9), (58, 20, 1.), (64, -10, 1.1), (50, -38, .9), (4, 42, 1.), (22, 40, .9), (-60, 40, 1.1), (62, 42, 1.1), (-10, -40, .8), (20, -41, .85))):
        C('snowtree_%d' % (i % 3), lambda bb, i=i: kit.tree3(bb, random.Random(i % 3 + 4), 24, (), '#4a3e3a', 'bare', snow=pl(SNOWC), spread=1.15, fine=False), x, y, 0, rnd.uniform(0, TAU), s)
    for x, y in ((-40, 10), (0, 0), (40, 10), (-20, -20), (24, -22), (0, 24), (-50, -8), (52, -6)): b.fx('petal', x, y, 26, r=16, n=.9, c=[1, 1, 1], s=.8)
    # ---- Midtown over the trees: towers with their lights on, a hotel with a steep green roof, two very thin tall ones
    Z0 = 0; b.box(pv('#5a5c66'), 0, 50, -.4, 136, 8, .5); b.box(S, 0, 45.4, 0, 136, 1, 2.6)
    for i, (x, w, h, c) in enumerate(((-58, 16, 44, '#8f9aa8'), (-41, 15, 62, '#c9b89c'), (-27, 10, 50, '#7f8a9c'), (-12, 16, 56, '#b8a48c'), (26, 15, 64, '#8f9aa8'), (42, 14, 46, '#c9a882'), (58, 16, 58, '#7f8a9c'))):
        flats(b, x, 60, Z0, w, 10, h, c, rnd, lit=.6); b.box(sc(shade(c, .9)), x, 60, Z0 + h + .7, w * .6, 6, h * .1); b.cyl(mt('#b8bcc4'), x, 60, Z0 + h * 1.1, .14, 5, seg=4) if i % 2 else None
    flats(b, 7, 59, Z0, 18, 10, 34, '#e2d8c2', rnd, lit=.65); b.frustum(ti(COPPER), 7, 59, Z0 + 34.7, 18.6, 10.6, 9, 12, 2); [b.lathe(ti(COPPER), 7 + sx * 8, 55, Z0 + 34.7, [(1.6, 0), (1.1, 3), (0, 7)], 6) for sx in (-1, 1)]
    for x, h in ((-20, 78), (35, 74)): b.box(sc('#9fb0c4'), x, 66, Z0, 5, 5, h); [b.box(M('glass', '#f6d890') if rnd.random() < .5 else M('glassd', '#7f95a8'), x - 1.2 + q * 2.4, 63.45, Z0 + 4 + j * 3.4, 1.3, .2, 2) for q in range(2) for j in range(int(h / 3.4) - 1)]; b.box(M('lit', '#fff0c0'), x, 66, Z0 + h, 5.2, 5.2, .8)
    b.done('room')
    # ---- the other skaters, the snowflake
    for k in range(6): skater(k).done('sk%d' % k, (PX + (k - 2.5) * 9, PY + 8, .16))
    f = Build()
    for q in range(3):
        with f.at(0, 0, 0, ry=q * PI / 3): f.box(M('lit', '#ffffff'), 0, 0, -1.3, .22, .22, 2.6); [f.box(M('lit', '#bfe6ff'), sx * .4, 0, sz * .8 - .1, .7, .2, .2) for sx in (-1, 1) for sz in (-1, 1)]
    f.done('flake', (PX, PY, 3.2))
    mark('j', PX - 10, PY - 10, .16); mark('f', PX - 14, PY - 11, .16)
    DATA['rink'] = {'c': [PX, PY], 'rx': RX, 'ry': RY, 'p': PP, 'z': .16}; DATA['gather'] = 500
    camera((0, 0, 5), ph=1.02, th=0, w=116, h=62, lim={'d': [.3, 1.25], 'th': .5, 'ph': [.6, 1.3]})
    light(bg='#1c2a52', bg2='#6a5a8a', sky='#b8c8f0', ground='#8a90b0', fill=.62, sun='#c8d4ff', key=.55, from_=(-.4, -.6, .8), lamps=1)
