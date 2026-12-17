"""Pilgrim Hill in the snow: the hill by Conservatory Water where the East Side goes sledding. The run goes down from the path at
the top, away from where it is looked at: a launch, a steep middle with humps in it, a long flat at the bottom that ends in a wall
of hay bales. Bare trees stand on it with snow along their boughs, and hay bales round the ones in the way, as the Parks Department
really ties them; pines under snow at the sides; snowmen; people in coats watching at the bottom; lamps, benches under snow, the
park wall and the lit windows of Fifth Avenue beyond. The two red sleds and three other sledders are objects of their own, moved by
the page (sled.js), which is also sent how high the snow lies everywhere and what there is to run into."""
from roomkit import *
from cpark import *
from mathutils import noise

SNOWC, SHADE, RED = '#f2f6fa', '#dfe8f2', '#d2302a'
Y0, Y1, XW = -128., 136., 42.                                                # the top, the far end, half the width
JUMPS = [(-12, -30, 1.7), (14, 6, 1.9), (-4, 38, 1.5)]
def ss(a, b, v): t = max(0., min(1., (v - a) / (b - a))); return t * t * (3 - 2 * t)
def hz(x, y):
    t = max(0., min(1., (y + 104) / 182)); z = 38 * (.5 + .5 * math.cos(PI * t)); mid = math.sin(PI * t)
    z += (1.0 * math.sin(x * .2 + 1) * math.sin(y * .085) + .7 * noise.noise(Vector((x * .07, y * .07, 2.2)))) * mid
    z += max(0, abs(x) - 30) ** 2 * .07 + .35 * noise.noise(Vector((x * .16, y * .16, 5.)))
    for jx, jy, jh in JUMPS: d = (y - jy) / 5.; z += jh * math.exp(-((x - jx) / 5.) ** 2) * (math.exp(-d * d) if d < 0 else math.exp(-d * d * 9))
    return z
def sled(b, col=RED):
    """A plastic sled, nose towards +y: a tray with its front turned up, and a rope."""
    m = pl(col); b.box(m, 0, 0, .08, 2.9, 5.6, .26, bev=.12, seg=1); b.box(pl(shade(col, .8)), 0, -.1, .3, 2.2, 4.6, .08)
    with b.at(0, 2.9, .2, rx=.7): b.box(m, 0, .6, 0, 2.7, 1.5, .24, bev=.1, seg=1)
    for sx in (-1, 1): b.box(pl(shade(col, 1.1)), sx * 1.38, 0, .3, .16, 5.2, .3)
    b.tube(pl('#f4ecd8'), [(-1., 3.6, .9), (-.5, 2.2, 1.3), (.5, 2.2, 1.3), (1., 3.6, .9)], .06, 4)
def kid(b, coat, hat):
    """Somebody else on a sled, plainly made."""
    sled(b, ('#3a6fb8', '#f2c21c', '#5aa868')[sum(map(ord, coat)) % 3]); b.frustum(pl(coat), 0, -.6, .34, 1.7, 1.9, 2.3, 1.3, 1.4); b.ball(pl('#e6b890'), 0, -.5, 3.3, .78); b.ball(pl(hat), 0, -.56, 3.62, .8, .7); b.ball(pl('#ffffff'), 0, -.56, 4.3, .26, sub=1)
    for sx in (-1, 1): b.tube(pl(coat), [(sx * .8, -.4, 2.2), (sx * 1.1, 1.2, 1.3)], .28, 5, joint=False); b.tube(pl('#3a4660'), [(sx * .5, 0, .6), (sx * .6, 2., .6)], .34, 5, joint=False)
def pine(bb):
    bb.cyl(M('bark', '#4a3a30'), 0, 0, 0, .6, 4, seg=6)
    for k in range(5): r = 6.4 - k * 1.15; z = 3 + k * 3.3; bb.lathe(lf(('#2f5a3c', '#356442', '#2a5238')[k % 3]), 0, 0, z, [(r, 0), (r * .5, 2.6), (0, 4.6)], 9); bb.lathe(pl(SNOWC), 0, 0, z + .5, [(r * .93, 0), (r * .52, 2.1), (r * .2, 3.6)], 9, sweep=TAU * .62, a0=k * 1.9)
def snowman(bb):
    for z, r in ((1.3, 1.6), (3.4, 1.15), (5., .8)): bb.ball(pl(SNOWC), 0, 0, z, r)
    bb.frustum(pl('#f08a2a'), 0, -1.0, 4.9, .2, .2, .9, .02, .02, ox=0); [bb.ball(pl(INK), sx * .3, -.72, 5.25, .09, sub=1) for sx in (-1, 1)]; [bb.ball(pl(INK), 0, -1.12 + k * .02, 3.9 - k * .5, .1, sub=1) for k in range(3)]
    bb.torus(pl(RED), 0, 0, 4.25, .9, .2, 10, 5); bb.box(pl(RED), .8, -.5, 3.3, .36, .2, 1.1); bb.cyl(pl('#2a2a30'), 0, 0, 5.6, 1., .1, seg=10); bb.cyl(pl('#2a2a30'), 0, 0, 5.7, .62, .9, seg=10)
    for sx in (-1, 1): bb.tube(M('bark', '#5a4636'), [(sx * 1., 0, 3.6), (sx * 2.3, -.2, 4.5), (sx * 2.7, -.1, 5.1)], .07, 4)
def bale(bb): bb.box(pl('#d8b866'), 0, 0, 0, 3.4, 1.7, 1.5, bev=.15, seg=1); [bb.box(pl('#b89648'), sx * .9, 0, 0, .12, 1.74, 1.54) for sx in (-1, 1)]; bb.box(pl(SNOWC), 0, 0, 1.45, 3.3, 1.6, .22, bev=.1, seg=1)
def watcher(k):
    def make(bb):
        coat = ('#3a4660', '#8a3a3a', '#4a6a4a', '#c8a23a', '#6a4a8a', '#2f2f36')[k % 6]; bb.frustum(pl(coat), 0, 0, 1.6, 1.5, 1.2, 3.6, 1.2, 1.); [bb.cyl(pl('#2a2a30'), sx * .34, 0, 0, .3, 1.7, seg=6) for sx in (-1, 1)]
        bb.ball(pl(('#e6b890', '#c98e68', '#8a5a3c')[k % 3]), 0, 0, 6., .78); bb.ball(pl(('#d2302a', '#f4ecd8', '#3a6fb8', '#f2c21c')[k % 4]), 0, .06, 6.36, .8, .7); bb.torus(pl(('#f4ecd8', '#d2302a', '#5aa868')[k % 3]), 0, 0, 5.2, .7, .26, 10, 5)
    return make
def build():
    rnd = random.Random(31); random.seed(31); kit.COPIES.clear(); begin(96, 270, 80); b = Build()
    # ---- the snow, lying as the hill lies; the tracks of everyone who has been down it already
    ST = 2.; nx, ny = int(XW * 2 / ST), int((Y1 - Y0) / ST)
    b.raw(pl(SNOWC), [(-XW + i * ST, Y0 + j * ST, hz(-XW + i * ST, Y0 + j * ST)) for j in range(ny + 1) for i in range(nx + 1)], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)])
    for x0, x1, y0, y1 in ((-260, -XW + .1, Y0, 200), (XW - .1, 260, Y0, 200), (-260, 260, 136 - .1, 200), (-260, 260, Y0 - 90, Y0 + .1)):
        z = 38 if y1 <= Y0 + 1 else 0; b.raw(pl(SHADE), [(x0, y0, z + 3.2 if abs(x0) > 100 or abs(x1) > 100 else z), (x1, y0, z + 3.2 if abs(x1) > 100 else z), (x1, y1, 3.2 if abs(x1) > 100 else 0), (x0, y1, 3.2 if abs(x0) > 100 else 0)], [(0, 1, 2, 3)]) if y1 <= Y0 + 1 or y0 >= 135 else None
    for sx in (-1, 1):                                                                                     # the ground to either side: the banks carried on outward
        V = [(sx * (XW + i * 24), Y0 + j * 8., hz(sx * XW, Y0 + j * 8.) + i * .6) for j in range(34) for i in range(10)]; b.raw(pl(SHADE), V, [((j * 10 + i, j * 10 + i + 1, (j + 1) * 10 + i + 1, (j + 1) * 10 + i) if sx > 0 else ((j + 1) * 10 + i, (j + 1) * 10 + i + 1, j * 10 + i + 1, j * 10 + i)) for j in range(33) for i in range(9)])
    for k in range(16):
        x = rnd.uniform(-24, 24); P = []
        for q in range(60): y = -100 + q * 3.1; x += rnd.uniform(-.5, .5) + math.sin(q * .3 + k) * .3; x = max(-28, min(28, x)); P.append((x, y))
        for (xa, ya), (xb, yb) in zip(P, P[1:]):
            for o in (-.9, .9): b.raw(pl('#dbe5f0'), [(xa + o - .16, ya, hz(xa + o, ya) + .04), (xa + o + .16, ya, hz(xa + o, ya) + .04), (xb + o + .16, yb, hz(xb + o, yb) + .04), (xb + o - .16, yb, hz(xb + o, yb) + .04)], [(0, 1, 2, 3)])
    # ---- what stands on the hill: bare trees with hay bales tied round them, snowmen
    OBS = []
    def snowtree(x, y, s=1., v=0): C('snowtree_%d' % v, lambda bb, v=v: kit.tree3(bb, random.Random(v + 4), 26, (), '#4a3e3a', 'bare', snow=pl(SNOWC), spread=1.15, lod=1), x, y, hz(x, y) - .3, rnd.uniform(0, TAU), s)
    for i, (x, y) in enumerate(((-17, -64), (10, -48), (-2, -14), (22, -22), (-22, 4), (4, 22), (20, 44), (-14, 58), (-26, -40), (27, 14))):
        snowtree(x, y, 1.05, i % 2); OBS.append([x, y, 3.3])
        for k in range(3): a = k * TAU / 3 + i; C('bale', bale, x + math.cos(a) * 2., y + math.sin(a) * 2., hz(x + math.cos(a) * 2., y + math.sin(a) * 2.) - .1, a + PI / 2, 1.)
    for x, y in ((12, -76), (-8, 84), (28, 70)): C('snowman', snowman, x, y, hz(x, y) - .2, rnd.uniform(-.5, .5), 1.1); OBS.append([x, y, 2.2])
    for x in range(-30, 31, 4): C('bale', bale, x + rnd.uniform(-.3, .3), 122 + rnd.uniform(-.4, .4), hz(x, 122) - .1, rnd.uniform(-.1, .1), 1.15)        # the wall of bales at the end of the run
    # ---- to either side and beyond: trees, pines under snow, heaps, lamps, benches, people watching
    for i in range(96):
        sx = rnd.choice((-1, 1)); x = sx * rnd.uniform(36, 130); y = rnd.uniform(Y0 - 60, 190)
        if abs(x) < 44 and -110 < y < 120 and i % 3: continue
        zz = hz(sx * min(abs(x), XW), max(Y0, min(Y1, y))) + max(0, abs(x) - XW) / 24 * .6 if Y0 < y < Y1 else (38 if y <= Y0 else 0)
        if i % 2 == 0: C('pine', pine, x, y, zz - .3, rnd.uniform(0, TAU), rnd.uniform(.9, 1.4))
        else: C('snowtree_%d' % (2 + i % 2), lambda bb, v=2 + i % 2: kit.tree3(bb, random.Random(v + 4), 26, (), '#4a3e3a', 'bare', snow=pl(SNOWC), spread=1.15, lod=0), x, y, zz - .3, rnd.uniform(0, TAU), rnd.uniform(.9, 1.3))
    for i in range(14): y = rnd.choice((rnd.uniform(Y0 - 40, Y0 - 8), rnd.uniform(140, 180))); x = rnd.uniform(-70, 70) if y > 0 else rnd.choice((-1, 1)) * rnd.uniform(30, 80); C('snowtree_%d' % (2 + i % 2), lambda bb, v=2 + i % 2: kit.tree3(bb, random.Random(v + 4), 26, (), '#4a3e3a', 'bare', snow=pl(SNOWC), spread=1.15, lod=0), x, y, (38 if y < Y0 else 0) - .3, rnd.uniform(0, TAU), rnd.uniform(.9, 1.3))
    for i in range(30): x, y = rnd.choice((-1, 1)) * rnd.uniform(30, 40), rnd.uniform(-100, 120); b.ball(pl(SNOWC), x, y, hz(x, y) - .5, rnd.uniform(1.6, 3.4), .5, sub=2, sx=1.4)
    for i in range(22):
        x, y = (rnd.choice((-1, 1)) * rnd.uniform(31, 37), rnd.uniform(60, 118)) if i % 2 else (rnd.uniform(-34, 34), rnd.uniform(126, 132)); C('watch_%d' % (i % 6), watcher(i), x, y, hz(x, min(Y1, y)) - .1, rnd.uniform(0, TAU), rnd.uniform(.6, 1.05))
    for x in (-36, 36):
        for y in (-90, -30, 30, 90): lampc(b, x, y, hz(x, y), 1.1); b.ball(pl(SNOWC), x, y, hz(x, y) + 8.4, .5, .5, sub=1)
    for x in (-18, 0, 18): benchc(x, 130, hz(x, 130), 0, 1.1); b.box(pl(SNOWC), x, 130, hz(x, 130) + 2.3, 5.4, 1.5, .3, bev=.12, seg=1)
    b.box(pv('#c9ccd4'), 0, -120, hz(0, -118) - .2, 80, 9, .3)                                              # the path along the top, trodden
    for i in (0, 1, 2, 5, 6, 7): C('watch_%d' % (i % 6), watcher(i + 2), -34 + i * 9.6 + rnd.uniform(-2, 2), -121 + rnd.uniform(-2, 2), hz(0, -120), rnd.uniform(0, TAU), rnd.uniform(.7, 1.))
    # ---- the park wall at the bottom, Fifth Avenue beyond it: its lit windows, snow on every ledge
    b.box(st(STONED), 0, 150, 0, 520, 1.4, 3.2); b.box(pl(SNOWC), 0, 150, 3.2, 520, 1.6, .4, bev=.15, seg=1); b.box(pv('#b8bcc6'), 0, 162, 0, 520, 22, .3)
    x = -250.
    while x < 250:
        w = rnd.uniform(26, 44); h = rnd.uniform(46, 120); c = ('#c9b89c', '#b8a48c', '#d2bc94', '#a8705a', '#c9a882', '#d8c2a0', '#b0644a')[int(x * 7) % 7]
        flats(b, x + w / 2, 186, 0, w, 20, h, c, rnd, lit=.55, crown='tank' if h < 80 else None); b.box(pl(SNOWC), x + w / 2, 186, h + .6, w + .6, 20.6, .6, bev=.2, seg=1); x += w + 1.2
    for x, y in ((-24, -70), (0, -40), (24, -10), (-20, 20), (10, 50), (-10, 90), (20, 110), (0, -100), (-30, 60), (30, -60)): b.fx('petal', x, y, hz(x, y) + 30, r=22, n=1.1, c=[1, 1, 1], s=.8)
    b.done('room')
    # ---- the two red sleds, and three other people coming down
    for n in ('j', 'f'): sb = Build(); sled(sb); sb.done('sled_' + n, (0, -112, hz(0, -112)))
    for i, (coat, hat) in enumerate((('#f2c21c', '#3a6fb8'), ('#8a4ab8', '#f4ecd8'), ('#3aa8a0', '#d2302a'))): kb = Build(); kid(kb, coat, hat); o = kb.done('kid%d' % i, ((-22, 16, 26)[i], -90, hz(0, -90))); o.scale = (.8, .8, .8)
    GS = 2.; gnx, gny = int(XW * 2 / GS) + 1, int((Y1 - Y0) / GS) + 1
    DATA['hill'] = {'x0': -XW, 'y0': Y0, 's': GS, 'nx': gnx, 'ny': gny, 'h': [int(round(hz(-XW + i * GS, Y0 + j * GS) * 8)) for j in range(gny) for i in range(gnx)]}
    DATA['obs'] = OBS; DATA['top'] = [0, -112]; DATA['end'] = 119; DATA['gather'] = 500
    camera((0, -40, 16), ph=1.2, th=0, w=96, h=70, lim={'d': [.04, 1.3], 'th': .5, 'ph': [.7, 1.5]})
    light(bg='#b9cee4', bg2='#eef2f6', sky='#f4f8ff', ground='#c4d2e6', fill=.84, sun='#fff0dc', key=.95, from_=(-.6, -.45, .5), lamps=.3)
