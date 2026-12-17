"""The Lake in Central Park on a summer afternoon, seen from above its eastern end. On the left Bethesda Terrace: the arcade and its
two flights of stairs, the brick plaza, the fountain with its angel, the banners at the water's edge; beyond it Cherry Hill. Across the
middle Bow Bridge, cream cast iron, low over the narrows. On the right the Ramble, all rock and trees, and nearest of all the Boathouse
with its copper roof and the boats for hire. At the back Hernshead and the Ladies Pavilion, Balcony Bridge, and over the trees the
apartment houses of Central Park West: the Majestic, the Dakota, the San Remo with its two towers, the Beresford.

The two of them row round it looking for turtles, which are objects of their own (lake.js moves them): sliders sunning themselves on
logs, painted turtles in a row, musk turtles that only show a nose, one snapping turtle under the bridge, and a box turtle in the leaves."""
from roomkit import *
from cpark import *
from mathutils import noise

GRASSC, EARTH, BED, PATHC, BRIDGE = '#6fa052', '#9a8c6c', '#4a5a4a', '#a8a29c', '#efe8d6'
CX, HALF, BY = -2., 30., 24.                                             # Bow Bridge: the middle of it, half its span, where it lies

def ss(a, b, v): t = max(0., min(1., (v - a) / (b - a))); return t * t * (3 - 2 * t)
def sdb(x, y, x0, x1, y0, y1, r):
    qx, qy = abs(x - (x0 + x1) / 2) - (x1 - x0) / 2 + r, abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + r
    return math.hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r
def wet(x, y):
    """How far from the water's edge: below nought is in the lake."""
    d = min(sdb(x, y, -52, 62, -57, 14, 13), sdb(x, y, -32, 28, 4, 46, 4), sdb(x, y, -66, 60, 36, 62, 11), sdb(x, y, 33, 45, 54, 80, 3), sdb(x, y, 56, 82, 39, 51, 5))
    d = max(d, 1 - (math.hypot((x - 5) / 16, (y - 67) / 16) - 1) * 16)                                    # Hernshead comes out into it
    if x < -44 and -50 < y < 4: return d                                                                   # the terrace meets the water in a straight line
    return d + (noise.noise(Vector((x * .06, y * .06, 3.1))) * 2.6 + noise.noise(Vector((x * .2, y * .2, 7.7))) * .9) * ss(60, 50, abs(y - 5) - 20 * 0)
def gz(x, y):
    d = wet(x, y)
    if d <= 0: return max(-2.6, d * .55)
    z = .45 + 1.7 * ss(0, 9, d) + 2.4 * math.exp(-((x + 66) ** 2 + (y - 28) ** 2) / 320) + 3.2 * math.exp(-((x - 78) ** 2 + (y - 8) ** 2) / 500) + 2. * math.exp(-((x - 60) ** 2 + (y - 30) ** 2) / 200) + 1.6 * math.exp(-((x - 5) ** 2 + (y - 60) ** 2) / 120)
    return z + noise.noise(Vector((x * .09, y * .09, 1.3))) * .5 * ss(2, 9, d)
def zd(x): u = (x - CX) / HALF; return 3. + 7.4 * (1 - u * u)                                              # the walk over the bridge
def zu(x): u = (x - CX) / HALF; return -.8 + 10.1 * (1 - u * u)                                            # the underside of its arch

def bowbridge(b):
    cr = pl(BRIDGE); n = 30; xs = [CX - HALF + 2 * HALF * i / n for i in range(n + 1)]
    for y0, y1 in ((BY - 2.7, BY - 2.3), (BY + 2.3, BY + 2.7)):                                           # the two sides: a web of iron between the walk and the arch
        V = [(x, y, z) for x in xs for y in (y0, y1) for z in (zu(x), zd(x) + .25)]; F = []
        for i in range(n): a = i * 4; F += [(a, a + 4, a + 5, a + 1), (a + 2, a + 3, a + 7, a + 6), (a, a + 2, a + 6, a + 4), (a + 1, a + 5, a + 7, a + 3)]
        b.raw(cr, V, F)
    V = [(x, y, zu(x) + .02) for x in xs for y in (BY - 2.5, BY + 2.5)] + [(x, y, zd(x)) for x in xs for y in (BY - 2.5, BY + 2.5)]; m = 2 * (n + 1)
    b.raw(pl(shade(BRIDGE, .8)), V, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(n)]); b.raw(pk('#a8845c'), V, [(m + i * 2, m + i * 2 + 2, m + i * 2 + 3, m + i * 2 + 1) for i in range(n)])
    for i in range(0, n, 1):                                                                              # the planks
        x = (xs[i] + xs[i + 1]) / 2; b.raw(pk('#8a6a48'), [(x - .08, BY - 2.3, zd(x) + .03), (x + .08, BY - 2.3, zd(x) + .03), (x + .08, BY + 2.3, zd(x) + .03), (x - .08, BY + 2.3, zd(x) + .03)], [(0, 1, 2, 3)])
    for y in (BY - 2.5, BY + 2.5):
        b.tube(cr, [(x, y, zd(x) + 2.5) for x in xs], .16, 5); b.tube(cr, [(x, y, zd(x) + .5) for x in xs], .1, 4)
        for i in range(n + 1):
            x = xs[i]; b.box(cr, x, y, zd(x) + .2, .26 if i % 3 == 0 else .12, .26 if i % 3 == 0 else .12, 2.3)
            if i < n:
                xm = (xs[i] + xs[i + 1]) / 2
                with b.at(xm, y, zd(xm) + 1.5, rx=PI / 2): b.torus(cr, 0, 0, 0, .78, .07, 12, 4)                    # the railing is rings, one beside the next
        for sx in (-1, 1):                                                                                # rings in the web, large by the banks and smaller towards the middle
            for k, u in enumerate((.94, .82, .71, .61, .52)):
                x = CX + sx * u * HALF; r = (zd(x) - zu(x)) * .36
                with b.at(x, y + (.22 if y > BY else -.22), (zd(x) + zu(x)) / 2 + .1, rx=PI / 2): b.torus(pl(shade(BRIDGE, .9)), 0, 0, 0, r, .11, 14, 4)
    for sx in (-1, 1):                                                                                    # where it lands: stone, and the urns of flowers
        x = CX + sx * (HALF + 2.2); b.box(st(STONED), x, BY, -2.5, 6.4, 7.6, 5.7, bev=.2, seg=1)
        for sy in (-1, 1):
            for dx in (-.4, 2.6):
                ux = x + sx * dx; b.box(cr, ux, BY + sy * 3.1, 3.2, 1.3, 1.3, 2.2, bev=.1, seg=1); b.lathe(cr, ux, BY + sy * 3.1, 5.4, [(.3, 0), (.7, .3), (.9, .9), (.74, 1.1)], 10)
                for q in range(6): b.ball(pl(('#e8709c', '#f2c21c', '#d2463a', '#f6b0c8')[q % 4]), ux + math.cos(q * 1.1) * .45, BY + sy * 3.1 + math.sin(q * 1.1) * .45, 6.7 + (q % 2) * .25, .34, sub=1)
                b.ball(lf('#5a9a52'), ux, BY + sy * 3.1, 6.45, .8, .5, sub=1)

def angel(b):
    """The Angel of the Waters: a basin, a second bowl with children under it, and the angel on top with her wings out."""
    br = mt('#6f8f80'); b.lathe(st(STONE), 0, 0, 0, [(9.4, 0), (9.6, 1.3), (8.8, 1.5), (8.6, .5), (0, .5)], 28); b.cyl(wa('#5aa6b8'), 0, 0, 1.05, 8.62, .08, seg=28)
    b.lathe(st(STONED), 0, 0, .5, [(2.6, 0), (2.2, .9), (1.3, 1.6), (1.1, 4.4), (1.9, 5.0)], 12); b.lathe(st(STONE), 0, 0, 5.4, [(1.2, 0), (4.0, .9), (4.3, 1.3), (3.9, 1.36), (1.3, .6), (0, .6)], 20); b.cyl(wa('#5aa6b8'), 0, 0, 6.5, 3.9, .06, seg=20)
    for k in range(4):                                                                                    # the four children
        a = k * TAU / 4 + .78; x, y = math.cos(a) * 1.35, math.sin(a) * 1.35; b.lathe(br, x, y, 6.0, [(.4, 0), (.34, .8), (.2, 1.3)], 7); b.ball(br, x, y, 7.6, .34, sub=1)
    b.lathe(br, 0, 0, 6.0, [(.9, 0), (.7, 2.4), (1.5, 2.9), (1.6, 3.2), (.5, 3.2)], 12); b.lathe(br, 0, 0, 9.2, [(1.1, 0), (.9, 1.4), (.62, 2.4), (.5, 3.3), (.32, 3.6)], 10); b.ball(br, 0, -.1, 13.3, .52)
    for sx in (-1, 1):
        b.raw(br, [(sx * .3, .5, 12.4), (sx * 1.6, 1.0, 14.6), (sx * 3.3, .9, 14.2), (sx * 3.0, .8, 12.6), (sx * 1.7, .6, 11.0), (sx * .5, .5, 10.6)], [(0, 1, 2, 3), (0, 3, 4, 5)])
    b.tube(br, [(.5, -.2, 12.4), (1.4, -1.0, 12.9), (1.9, -1.7, 12.5)], .16, 5); b.tube(br, [(-.5, -.2, 12.4), (-1.0, -.7, 11.4)], .16, 5); b.tube(br, [(-1.0, -.7, 11.4), (-1.1, -.8, 12.6)], .05, 4); b.ball(br, -1.1, -.8, 12.8, .2, sub=1)
    b.fx('spout', 0, 0, 9.3, n=.5); [b.fx('spout', math.cos(k * TAU / 4) * 3.9, math.sin(k * TAU / 4) * 3.9, 6.6, n=.2) for k in range(4)]

def terrace(b):
    """Bethesda Terrace, facing the water: three arches into the arcade, a flight of stairs either side, the balustrade above."""
    S, SD = st(STONE), st(STONED)
    b.box(S, 0, 3, 0, 31, 6, 12.4); b.box(S, 0, 2.4, 12.4, 32, 7.2, .8, bev=.15, seg=1)
    for k in range(-2, 3):
        x = k * 5.6; open_ = abs(k) < 2
        b.prism(pl('#2a2420' if open_ else shade(STONE, .8)), [(x - 2, 0), (x + 2, 0)] + arc(x, 6.4, 2, 0, PI, 8), -.08, .2)
        if open_: b.prism(M('lit', '#c99a52'), [(x - 1.5, 3.6), (x + 1.5, 3.6)] + arc(x, 6.5, 1.5, 0, PI, 6), -.1, .1); b.box(M('lit', '#8a5a3a'), x, -.09, .2, 3, .1, 3.2); [b.box(M('lit', '#e8c070'), x - 1 + j, -.12, 4 + (j % 2) * .9, .5, .05, .5) for j in range(3)]     # the tiled ceiling, glimpsed
        b.prism(S, arc(x, 6.4, 2.5, 0, PI, 8) + arc(x, 6.4, 2.05, PI, 0, 8), -.3, .4); b.box(SD, x, -.3, 8.9, .9, .4, 1.1)
    for k in range(-3, 3): x = k * 5.6 + 2.8; b.box(SD, x, -.45, 0, 1.1, .9, 9.6, bev=.1, seg=1); b.box(S, x, -.5, 9.6, 1.5, 1.1, .7); b.box(S, x, -.5, 0, 1.5, 1.1, .9)
    b.box(S, 0, -.5, 10.6, 31.6, 1.2, .9, bev=.1, seg=1)
    for k in range(27): b.lathe(S, -15.6 + k * 1.2, -.4, 13.2, [(.2, 0), (.34, .5), (.16, 1.1), (.24, 1.5)], 6)
    b.box(S, 0, -.4, 14.7, 32.4, .9, .4, bev=.1, seg=1)
    for sx in (-1, 1):                                                                                    # the stairs: two flights and a landing, between carved walls
        x = sx * 20.4; kit.steps(b, S, x, -16.6, 0, 7.6, 6, 1.02, 1.3); b.box(S, x, -6.6, 0, 7.6, 4.4, 6.12); kit.steps(b, S, x, -4.4, 6.12, 7.6, 6, 1.05, 1.3); b.box(S, x, 6, 0, 9.6, 5.6, 12.4)
        for e in (-1, 1):
            xx = x + e * 4.2; b.raw(SD, [(xx - .5, -16.6, 0), (xx + .5, -16.6, 0), (xx + .5, 3.4, 0), (xx - .5, 3.4, 0), (xx - .5, -16.6, 2.2), (xx + .5, -16.6, 2.2), (xx + .5, -8.8, 8.3), (xx - .5, -8.8, 8.3), (xx + .5, -4.4, 8.3), (xx - .5, -4.4, 8.3), (xx + .5, 3.4, 14.6), (xx - .5, 3.4, 14.6)],
                           [(0, 1, 5, 4), (4, 5, 6, 7), (7, 6, 8, 9), (9, 8, 10, 11), (0, 4, 7, 9, 11, 3), (1, 2, 10, 8, 6, 5), (2, 3, 11, 10)])
            b.box(S, xx, -17.2, 0, 1.6, 1.6, 3.2, bev=.15, seg=1); b.ball(S, xx, -17.2, 3.9, .8, sub=2)
    for sx in (-1, 1): b.box(S, sx * 30, 3, 0, 10, 6, 12.4); b.box(S, sx * 30, 2.4, 12.4, 11, 7.2, .8); [b.lathe(S, sx * 25.6 + sx * k * 1.2, -.4, 13.2, [(.2, 0), (.34, .5), (.16, 1.1), (.24, 1.5)], 6) for k in range(8)]; b.box(S, sx * 30, -.4, 14.7, 10.6, .9, .4)

def boathouse(b):
    """The Boathouse: brick, a long copper roof with a cupola, a terrace of columns on the water side, the dock and its boats."""
    BRK = br(BRICKP); b.box(BRK, 0, 0, 0, 34, 12, 7.4); b.frustum(ti(COPPER), 0, 0, 7.4, 36.4, 14.4, 4.6, 22, 1.2); b.box(st(STONE), 0, 0, 7.2, 35, 13, .4)
    b.box(BRK, 0, 0, 12, 4.4, 4.4, 1.6); b.lathe(ti(COPPER), 0, 0, 13.6, [(3.2, 0), (2.2, 1.2), (.6, 2.3), (.2, 3.4), (0, 4.4)], 8); b.ball(mt(GOLD), 0, 0, 18, .36, sub=1)
    for k in range(-5, 6):                                                                                # the terrace, towards the lake
        b.cyl(pl(CREAMI), k * 3.2, 9.4, .9, .34, 5.4, seg=8); b.box(pl(CREAMI), k * 3.2, 9.4, 6.3, .9, .9, .3)
        if k < 5: b.box(M('glass', '#f6d890'), k * 3.2 + 1.6, 6.05, 1.6, 2.2, .2, 4.2)
    b.box(ti(COPPER), 0, 8, 6.6, 35, 4.6, .4); b.box(pv('#b8a48c'), 0, 8.4, 0, 36, 5.6, .9)
    for k in range(-2, 3): kit.cafe(b, k * 6.4, 8.2, .9, rz=k * .7, col=WHITE, chair=IRON)
    for sx in (-1, 1): b.box(BRK, sx * 12, -6.2, 0, 2.4, 1.2, 9.6); b.box(st(STONE), sx * 12, -6.2, 9.6, 2.8, 1.6, .4)
    for k in range(-4, 5):
        if abs(k) != 3: kit.window(b, k * 3.6, 2.2, 2.2, 3.4, y=-6.05, frame=CREAMI, mull=(1, 2), arch=True)

def pavilion(b):
    """The Ladies Pavilion: an open shelter of thin iron posts under a slate roof with a crest along its ridge."""
    ir = mt('#7f95a4'); b.box(st(STONED), 0, 0, 0, 9.4, 6.4, .5)
    for sx in (-1, 0, 1):
        for sy in (-1, 1):
            x, y = sx * 4.1, sy * 2.6; b.cyl(ir, x, y, .5, .14, 5.2, seg=6); b.cyl(ir, x, y, .5, .26, .5, seg=6)
            for e in (-1, 1):
                if abs(x + e * 1) < 4.4: b.torus(ir, x + e * .9, y, 4.9, .82, .05, 8, 4, sweep=PI / 2, a0=PI / 2 if e > 0 else 0) if False else b.tube(ir, [(x, y, 4.6), (x + e * .5, y, 5.3), (x + e * 1.3, y, 5.66)], .05, 4)
    b.box(ir, 0, 0, 5.7, 9.4, 6.4, .2); b.frustum(ti(SLATE), 0, 0, 5.9, 10.4, 7.4, 2.4, 6, .3); b.box(ir, 0, 0, 8.3, 6.2, .1, .5)
    for k in range(-4, 5): b.cyl(ir, k * .7, 0, 8.8, .04, .5, seg=4); b.ball(ir, k * .7, 0, 9.4, .1, sub=1)
    for sx in (-1, 1): b.cyl(ir, sx * 3.2, 0, 8.3, .07, 1.6, seg=5); b.ball(mt(GOLD), sx * 3.2, 0, 10, .16, sub=1)
    for sy in (-1, 1): b.box(pk('#2f6a4a'), 0, sy * 2.0, 1.5, 6, .5, .12); b.box(pk('#2f6a4a'), 0, sy * 2.3, 2.3, 6, .12, .6)

def stonebridge(b, w=13, d=5.4, rise=3.6):
    """Balcony Bridge: one stone arch over the inlet, a balustrade, and a bay to stand in on each side."""
    S = st(STONED); n = 12
    for y0, y1 in ((-d / 2, -d / 2 + .5), (d / 2 - .5, d / 2)):
        pts = arc(0, -.4, w / 2 - 1.6, 0, PI, n, ry=rise); V = [(x, y, z) for x, z in pts for y in (y0, y1)] + [(x, y, rise + 1.6) for x, _ in pts for y in (y0, y1)]; m = 2 * (n + 1)
        b.raw(S, V, [f for i in range(n) for f in ((i * 2, i * 2 + 2, m + i * 2 + 2, m + i * 2), (i * 2 + 1, m + i * 2 + 1, m + i * 2 + 3, i * 2 + 3), (i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2))])
    b.box(pv(PATHC), 0, 0, rise + 1.5, w + 4, d - .6, .2); b.box(S, 0, 0, rise + .9, w - 3, d - .8, .6)
    for sx in (-1, 1): b.box(S, sx * (w / 2 + .4), 0, -1, 4.2, d + .8, rise + 2.7)
    for sy in (-1, 1):
        b.box(st(STONE), 0, sy * (d / 2 - .1), rise + 1.6, w + 4, .5, 1.3); b.box(st(STONE), 0, sy * (d / 2 + .5), rise + 1.0, 4.4, 1.3, 1.9)
        for k in range(-5, 6): b.box(st(shade(STONE, .86)), k * 1.5, sy * (d / 2 - .1), rise + 2.9, .5, .56, .26)

def heron(b):
    g, w = pl('#8fa0b4'), pl('#e9eef2')
    for sy in (-.22, .22): b.tube(pl('#c9b070'), [(0, sy, 0), (.1, sy, 1.6), (-.1, sy, 2.6)], .06, 4)
    b.ball(g, -.2, 0, 3.1, .8, .62, sx=1.5); b.tube(w, [(.6, 0, 3.4), (1.0, 0, 4.3), (.7, 0, 5.0), (1.0, 0, 5.6)], .16, 6); b.ball(w, 1.1, 0, 5.75, .3, sx=1.3); b.frustum(pl('#e8a23a'), 1.9, 0, 5.62, .9, .16, .14, .1, .04, ox=.4)
    b.tube(pl('#2a2a33'), [(.9, 0, 5.95), (.2, 0, 6.05)], .05, 4); [b.ball(pl(INK), 1.3, sy, 5.82, .05, sub=1) for sy in (-.2, .2)]; b.frustum(g, -1.5, 0, 2.9, .7, .5, .4, .1, .1, ox=-.4)
def frog(b):
    g = pl('#6fae4a'); b.ball(g, 0, 0, .3, .5, .7, sx=1.2); [b.ball(g, .3, sy * .26, .62, .17, sub=1) for sy in (-1, 1)]; [b.ball(pl(INK), .4, sy * .28, .66, .08, sub=1) for sy in (-1, 1)]; [b.ball(g, -.3, sy * .5, .12, .3, .5, sub=1, sx=1.4) for sy in (-1, 1)]

def build():
    rnd = random.Random(72); random.seed(72); kit.COPIES.clear(); begin(204, 140, 60); b = Build()
    # ---- the ground, cut out for the water: earth at the edge, grass above it
    X0, X1, Y0, Y1, ST = -104, 104, -68, 76, 2.3; nx, ny = int((X1 - X0) / ST), int((Y1 - Y0) / ST)
    V = [(X0 + i * ST, Y0 + j * ST, gz(X0 + i * ST, Y0 + j * ST)) for j in range(ny + 1) for i in range(nx + 1)]; F = {GRASSC: [], EARTH: [], BED: []}
    for j in range(ny):
        for i in range(nx):
            d = wet(X0 + (i + .5) * ST, Y0 + (j + .5) * ST); a = j * (nx + 1) + i; F[BED if d < -1.2 else EARTH if d < 1.5 else GRASSC].append((a, a + 1, a + nx + 2, a + nx + 1))
    b.raw(M('grass', GRASSC), V, F[GRASSC]); b.raw(pl(EARTH), V, F[EARTH]); b.raw(pl(BED), V, F[BED])
    XE, YE = X0 + nx * ST, Y0 + ny * ST; lk = Build(); lk.raw(wa('#4f96a8'), [(X0 + (XE - X0) * i / 18, Y0 + (YE - Y0) * j / 12, 0) for j in range(13) for i in range(19)], [(j * 19 + i, j * 19 + i + 1, j * 19 + i + 20, j * 19 + i + 19) for j in range(12) for i in range(18)]); lk.done('lake')
    for (xa, ya), (xb, yb) in (((X0, Y0), (XE, Y0)), ((XE, Y0), (XE, YE)), ((XE, YE), (X0, YE)), ((X0, YE), (X0, Y0))):                 # the slab it all stands on
        k = int(max(abs(xb - xa), abs(yb - ya)) / ST); P = [(xa + (xb - xa) * i / k, ya + (yb - ya) * i / k) for i in range(k + 1)]
        b.raw(pl('#7a6a52'), [(x, y, z) for x, y in P for z in (-5., max(.02, gz(x, y)))], [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(k)])
    def walk(pts, w=3.4, col=PATHC):                                                                       # a path laid over the ground
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            L = math.hypot(x1 - x0, y1 - y0); k = max(1, int(L / 3))
            for q in range(k):
                xa, ya, xb, yb = x0 + (x1 - x0) * q / k, y0 + (y1 - y0) * q / k, x0 + (x1 - x0) * (q + 1) / k, y0 + (y1 - y0) * (q + 1) / k; nxn, nyn = -(y1 - y0) / L * w / 2, (x1 - x0) / L * w / 2
                b.raw(pv(col), [(xa - nxn, ya - nyn, gz(xa, ya) + .08), (xb - nxn, yb - nyn, gz(xb, yb) + .08), (xb + nxn, yb + nyn, gz(xb, yb) + .08), (xa + nxn, ya + nyn, gz(xa, ya) + .08)], [(0, 1, 2, 3)])
    paths = [[(-98, 8), (-70, 12), (-50, 20), (-40, 24), (-34.4, 24)], [(30.4, 24), (40, 24), (52, 22), (66, 14), (82, 10), (100, 12)], [(52, 22), (58, 30), (70, 34), (88, 30)], [(-100, 44), (-82, 40), (-74, 50), (-70, 66), (-40, 69), (-12, 70), (5, 66)],
             [(5, 66), (22, 70), (32, 68)], [(47, 68), (64, 62), (84, 58), (100, 60)], [(-66, 30), (-60, 22), (-50, 20)], [(-100, -62), (-60, -64), (0, -64.5), (40, -64)], [(66, 14), (70, -6), (78, -20), (72, -30)]]
    for p in paths: walk(p)
    b.box(pv('#5a5c62'), -.5, 72.4, 2.2, 207, 4, .2)                                                         # the drive behind, and the park wall
    def clear(x, y, r=3.2): return all(math.hypot(x - (xa + (xb - xa) * t / 4), y - (ya + (yb - ya) * t / 4)) > r for p in paths for (xa, ya), (xb, yb) in zip(p, p[1:]) for t in range(5))
    # ---- Bethesda Terrace: the plaza of brick and stone, the fountain, the arcade and its stairs, two banners by the water
    b.box(pv('#c0ac90'), -77, -23, 0, 50, 48, 1.0); b.box(st(STONED), -52.2, -23, -1.5, 1.4, 48, 3.0); b.box(st(STONE), -51.0, -23, -1.2, 1.6, 22, 1.7); b.box(st(STONE), -50.0, -23, -1.2, 1.4, 22, 1.25)
    FX, FY = -70, -23
    for r_, c in ((15.4, '#b0705c'), (13.2, '#c0ac90'), (12.4, '#b0705c'), (10.6, '#c9b89c')): b.cyl(pv(c), FX, FY, 1.0, r_, .03 + (16 - r_) * .004, seg=36)
    for k in range(-5, 6): b.box(pv('#b0705c'), -77, -23 + k * 4.2, 1.0, 49, .5, .035) if abs(k) > 3 else None
    with b.at(FX, FY, 1.0): angel(b)
    with b.at(-91.4, -23, 1.0, rz=PI / 2): terrace(b)
    b.box(M('grass', GRASSC), -100.9, -23, 0, 6.2, 90, 13.4); b.box(pv('#c0ac90'), -100.9, -23, 13.4, 6.2, 34, .06)
    for y in (-43, -3):
        b.cyl(st(STONE), -55, y, 1.0, .9, 1.2, seg=8); b.cyl(mt('#c9a24a'), -55, y, 2.2, .2, 17, seg=6); b.ball(mt(GOLD), -55, y, 19.4, .42, sub=1); b.box(mt('#c9a24a'), -55, y, 17.4, .16, 3.4, .16)
        b.raw(M('flag', '#c8402e'), [(-55, y - 1.5, 17.3), (-55, y + 1.5, 17.3), (-55, y + 1.5, 9.6), (-55, y, 8.4), (-55, y - 1.5, 9.6)], [(0, 1, 2, 3, 4)]); b.raw(M('flag', '#f2c24a'), [(-54.94, y - .8, 15.6), (-54.94, y + .8, 15.6), (-54.94, y + .8, 11.6), (-54.94, y - .8, 11.6)], [(0, 1, 2, 3)])
    for y in (-40, -32, -14, -6): benchc(-88, y, 1.0, -PI / 2, .9)
    for x, y in ((-60, -45.5), (-66, -45.5), (-60, -.5), (-66, -.5)): benchc(x, y, 1.0, 0 if y < -20 else PI, .9)
    for x, y in ((-58, -30), (-58, -16), (-84, -44), (-84, -2)): lampc(b, x, y, 1.0, .95)
    b.fx('bubble', -62, -36, 2.4, n=.5); b.box(pk('#7a5234'), -62, -36, 1.0, 1.1, .8, .9); b.cyl(pl('#8fd0ee'), -62, -36, 1.9, .34, .5, seg=8)       # somebody has been blowing bubbles here
    # ---- Cherry Hill: a round of paving, the little fountain with its lamps, cherry trees
    hx, hy = -66, 30; hz = gz(hx, hy); b.cyl(pv('#c0ac90'), hx, hy, hz - .3, 8.6, .5, seg=28)
    b.lathe(st(STONE), hx, hy, hz + .2, [(3.4, 0), (3.5, .9), (3.0, 1.0), (2.9, .4), (0, .4)], 16); b.cyl(wa('#5aa6b8'), hx, hy, hz + .86, 2.9, .05, seg=16); b.lathe(st(STONED), hx, hy, hz + .5, [(.7, 0), (.4, 1.6), (.3, 4.2), (.9, 4.6), (.3, 4.9), (.24, 6.4)], 8)
    for k in range(8): a = k * TAU / 8; b.tube(mt(IRONP), [(hx, hy, hz + 5.2), (hx + math.cos(a) * 1.3, hy + math.sin(a) * 1.3, hz + 5.9)], .05, 4); b.ball(M('lit', '#fff4d8'), hx + math.cos(a) * 1.3, hy + math.sin(a) * 1.3, hz + 6.2, .3, sub=1)
    b.lathe(mt(GOLD), hx, hy, hz + 6.9, [(.3, 0), (.1, .5), (0, 1.2)], 6)
    # ---- Bow Bridge over the narrows
    bowbridge(b); mark('bridge', CX, BY, zd(CX))
    # ---- the Boathouse and its dock, at the near end
    with b.at(84, -47, gz(84, -47) - .4, rz=PI / 2 + .12): boathouse(b)
    b.box(pk('#9a7a58'), 60, -42, -.2, 5, 30, 1.0); [b.cyl(pk('#6a4c38'), 60 + sx * 2.3, -56 + k * 5.6, -2, .3, 3.6, seg=6) for k in range(6) for sx in (-1, 1)]
    for k, c in enumerate(('#2f6a4a', '#3a6f9a', '#2f6a4a', '#b8402e')): C('rowboat_' + c, lambda bb, c=c: rowboat(c, o=bb), 51.4 - (k % 2) * .5, -53 + k * 7.2, -.3, PI + .08 * (k % 2), 1.22)
    # ---- the Ladies Pavilion on Hernshead, Balcony Bridge behind it, an oak bridge over Bank Rock Bay
    for x, y, r_ in ((5, 53.6, 4.4), (-4, 56, 3.6), (13, 56, 3.4), (4, 51, 2.6), (-10, 61, 3)): rock(b, rnd, x, y, gz(x, y) + .2, r_, .55)
    with b.at(3, 62, gz(3, 62) + .1, s=1.45): pavilion(b)
    with b.at(39, 68.5, 0, rz=0): stonebridge(b)
    with b.at(69, 45, 0):
        b.box(pk('#8a6a48'), 0, 0, 2.2, 3.6, 14, .3); [b.cyl(pk('#6a4c38'), sx * 1.6, k * 3.2, -1.5, .22, 5.8, seg=6) for sx in (-1, 1) for k in range(-2, 3)]; [b.tube(pk('#6a4c38'), [(sx * 1.6, -7, 3.9), (sx * 1.6, 7, 3.9)], .14, 5) for sx in (-1, 1)]
        for sx in (-1, 1): [b.tube(pk('#6a4c38'), [(sx * 1.6, k * 3.2, 2.5), (sx * 1.6, k * 3.2 + 3.2, 3.9)], .08, 4) for k in range(-2, 2)]
    # ---- a rustic shelter in the Ramble, of unpeeled logs
    sx_, sy_ = 80, -22; sz_ = gz(sx_, sy_)
    for k in range(6): a = k * TAU / 6; b.cyl(M('bark', '#6a4e38'), sx_ + math.cos(a) * 3.2, sy_ + math.sin(a) * 3.2, sz_ - .3, .26, 5.2, seg=6)
    b.lathe(pk('#7a5c44'), sx_, sy_, sz_ + 4.7, [(4.6, 0), (2.4, 1.5), (0, 2.5)], 6); b.cyl(pk('#8a6a48'), sx_, sy_, sz_ - .1, 3.6, .3, seg=6); benchc(sx_, sy_ + 1.2, sz_ + .2, PI, .8)
    # ---- rock along the shores, reeds, and things in the water: logs to sun on, stones, lily pads
    k = 0
    for i in range(700):
        x, y = rnd.uniform(-102, 102), rnd.uniform(-66, 72); d = wet(x, y)
        if x < -44 and -50 < y < 4: continue
        if abs(d) < .9 and not (abs(y - BY) < 5 and abs(abs(x - CX) - HALF - 2) < 5):
            k += 1
            if x > 24 and y < 40 and k % 2 == 0 or k % 5 == 0: rock(b, rnd, x, y, gz(x, y) + .1, rnd.uniform(1.2, 2.8), rnd.uniform(.45, .7), 3)
            elif d < .3: reeds(b, rnd, x, y, max(0, gz(x, y)), rnd.randint(6, 10), rnd.uniform(2.8, 4.2), 1.2)
    for x, y, r_ in ((64, -8, 4.6), (66, 2, 3.8), (62, -22, 3.4), (30, 16, 3.2), (32, 34, 3.6), (-36, 13, 2.6), (60, 36, 3)): rock(b, rnd, x, y, gz(x, y) + .3, r_, .62, 6)
    LOGS = {'a': (53.5, -5, 10.5, .5), 'b': (-56, 49, 8, -.3), 'c': (24, 53.6, 8, .15), 'd': (-40, -50, 7, .1)}
    for x, y, L, rz in LOGS.values(): log(b, rnd, x, y, .1, L * 1.25, 1.0, rz)
    for x, y, r_ in ((-46.6, -8.6, 3.0), (-29, 15.5, 2.9), (22, -50, 1.7), (44, 6, 2.6), (-58, 42, 1.6)): b.ball(st(ROCKS[rnd.randrange(5)]), x, y, -.9, r_, .62, sub=2, sx=1.25)
    for cx, cy, n_ in ((36, 55, 11), (40, -53, 9), (-50, 9, 8), (56, 8, 7), (-58, 52, 9), (-20, 52, 6), (24, -56, 6)):
        for q in range(n_): lily(b, rnd, cx + rnd.uniform(-5, 5), cy + rnd.uniform(-3, 3), rnd.uniform(.6, 1.05), ('#fbe4ea', '#fff6c0')[q % 2] if q % 4 == 0 else None)
    for x, y in ((40, -57), (-52, 12), (58, 4), (-60, 55), (36, 57)): b.fx('fly', x, y, 2.2)
    # ---- trees: the Ramble thick with them, cherries on Cherry Hill, elms above the terrace, willows leaning over the water
    def free(x, y, r=4): return wet(x, y) > r and clear(x, y) and not (x < -50 and -52 < y < 8) and x > -97 and not (58 < x and y < -24) and math.hypot(x - hx, y - hy) > 10 and math.hypot(x - 3, y - 62) > 13 and math.hypot(x - sx_, y - sy_) > 6 and math.hypot(x - 39, y - 68.5) > 9
    spots = []
    def stand(kind, x, y, s=1., h=18., lod=0):
        if not free(x, y) or any(math.hypot(x - a, y - c) < 6.2 for a, c in spots): return False
        spots.append((x, y)); tree(kind, x, y, gz(x, y) - .2, s, h, lod, rnd=rnd); return True
    for i in range(60): stand(('cherry', 'cherry', 'white')[i % 3], rnd.uniform(-100, -36), rnd.uniform(10, 44), rnd.uniform(.8, 1.05), 15.)
    for i in range(500):
        x, y = rnd.uniform(26, 102), rnd.uniform(-44, 56)
        stand(('oak', 'maple', 'elm', 'dark', 'oak', 'maple', 'gold')[i % 7], x, y, rnd.uniform(.85, 1.25))
    for i in range(300):
        x, y = rnd.uniform(-102, 102), rnd.uniform(52, 73)
        stand(('elm', 'maple', 'oak', 'fresh', 'dark')[i % 5], x, y, rnd.uniform(.9, 1.2))
    for i in range(40): stand(('elm', 'oak')[i % 2], rnd.uniform(-102, -50), rnd.uniform(44, 62), rnd.uniform(.9, 1.2))
    for y in (-62, -50, -40, 0, 10, 20): tree('elm', -101, y - 1, 13.2, 1.1, 19., 0, rnd=rnd) if abs(y + 23) > 16 else None
    for x, y in ((-40, 38), (36, 40), (62, -34), (-58, 60), (22, 60)):
        if wet(x, y) > 1: tree('willow', x, y, gz(x, y) - .2, 1.05, 15., 0, rnd=rnd)
    for i in range(160):
        x, y = rnd.uniform(-102, 102), rnd.uniform(-66, 72)
        if free(x, y, 2) and all(math.hypot(x - a, y - c) > 3.4 for a, c in spots): bushc(('oak', 'maple', 'fresh')[i % 3], x, y, gz(x, y), rnd.uniform(.8, 1.3), ('#f6b0c8', '#fbfbf2', '#e8709c') if i % 4 == 0 else None, i % 2, rnd)
    # ---- the near shore: a path, benches and lamps, nothing tall
    for x in (-36, -12, 12, 36): benchc(x, -62.2, gz(x, -62.2) + .1, PI, .9)
    for x in (-48, -24, 0, 24, 46): lampc(b, x, -61, gz(x, -61), .95)
    for x, y in ((-44, 22), (42, 26), (60, 20), (-72, 44), (-20, 71), (26, 71), (72, 60), (72, 8), (76, -30)): lampc(b, x, y, gz(x, y), .95)
    # ---- Central Park West over the trees: the Majestic, the Dakota, the Langham, the San Remo, the Kenilworth, the Beresford
    Z0 = 2; b.box(pv('#8a8c92'), -.5, 83.6, -5, 207, 18, 7.2); b.box(pv('#c9c2b4'), -.5, 76.4, 2.2, 207, 3.4, .3); b.box(st(STONED), -.5, 74.9, 2.2, 207, .8, 2.2)       # Central Park West, its pavement, the park wall
    def tower2(x, w, h, top, col, cap):
        flats(b, x, 86, Z0, w, 10, h, col, rnd, lit=.3)
        for sx in (-1, 1):
            tx = x + sx * (w / 2 - 5); b.box(sc(col), tx, 86, Z0 + h, 9, 9, top - h); [b.box(M('glass', '#f6d890') if rnd.random() < .3 else M('glassd', '#7f95a8'), tx - 2.6 + i * 2.6, 81.45, Z0 + h + 2 + j * 3.4, 1.2, .2, 1.9) for i in range(3) for j in range(int((top - h) / 3.4) - 1)]
            cap(tx, Z0 + top)
    def temple(tx, z):                                                                                   # the San Remo's towers end in a round temple and a lantern
        b.box(sc('#e2cfa6'), tx, 86, z, 10, 10, 1); b.cyl(sc('#e2cfa6'), tx, 86, z + 1, 2.6, 5, seg=12)
        for k in range(10): a = k * TAU / 10; b.cyl(sc('#efe2c0'), tx + math.cos(a) * 3.6, 86 + math.sin(a) * 3.6, z + 1, .36, 5, seg=6)
        b.cyl(sc('#e2cfa6'), tx, 86, z + 6, 4.2, .7, seg=14); b.lathe(ti(COPPER), tx, 86, z + 6.7, [(3.2, 0), (2.4, 1.6), (1.0, 2.6), (.5, 4.4), (0, 5.6)], 12); b.ball(M('lit', '#ffe6a0'), tx, 86, z + 9.6, .5, sub=1)
    def deco(tx, z): b.box(sc('#c9a882'), tx, 86, z, 7, 7, 4); b.box(sc('#b8946c'), tx, 86, z + 4, 4.6, 4.6, 3); [b.box(sc('#8a6a4a'), tx - 2.4 + i * 1.6, 81.4, z - 14, .5, .2, 18) for i in range(4)]
    tower2(-84, 30, 40, 54, '#c9a882', deco)                                                               # the Majestic
    flats(b, -50, 86, Z0, 26, 10, 26, '#c9a56e', rnd, lit=.4, trim='#8a6a4a')                              # the Dakota: gables, dormers and chimneys
    for k in range(-2, 3): x = -50 + k * 5.6; b.prism(ti('#4a4038'), [(x - 3, Z0 + 26.7), (x + 3, Z0 + 26.7), (x, Z0 + 33 + (k % 2 == 0) * 2.4)], 81, 10); b.box(M('glass', '#f6d890'), x, 80.9, Z0 + 28, 1.2, .2, 1.7); b.box(br('#a8704a'), x + 2.6, 86, Z0 + 27, 1.3, 2, 8 if k % 2 else 6)
    for sx in (-1, 1): b.lathe(ti('#4a4038'), -50 + sx * 12.4, 81.6, Z0 + 26.7, [(2.2, 0), (1.6, 3), (0, 8)], 8); b.ball(mt(GOLD), -50 + sx * 12.4, 81.6, Z0 + 35, .3, sub=1)
    flats(b, -26, 86, Z0, 16, 10, 33, '#d8c2a0', rnd, lit=.35); [b.lathe(ti('#5a6a64'), -26 + sx * 5, 86, Z0 + 33.7, [(3, 0), (2.6, 2.4), (.4, 5.4), (0, 7)], 8) for sx in (-1, 1)]                 # the Langham
    tower2(4, 34, 42, 62, '#dcc79e', temple)                                                               # the San Remo
    flats(b, 34, 86, Z0, 16, 10, 30, '#b0644a', rnd, lit=.4, trim='#e2d8c2'); b.frustum(ti('#5a6a64'), 34, 86, Z0 + 30.7, 16.6, 10.6, 4.4, 13, 7)                                                 # the Kenilworth
    flats(b, 54, 86, Z0, 18, 10, 36, '#c9b89c', rnd, lit=.35, crown='tank'); flats(b, 74, 86, Z0, 16, 10, 28, '#a8705a', rnd, lit=.4, crown='tank')
    flats(b, 92, 86, Z0, 20, 10, 42, '#d2bc94', rnd, lit=.35)                                              # the Beresford
    for sx in (-1, 1): tx = 92 + sx * 6.6; b.box(sc('#d2bc94'), tx, 86, Z0 + 42.7, 6.4, 6.4, 5); b.lathe(ti(COPPER), tx, 86, Z0 + 47.7, [(3.6, 0), (2.6, 2), (.6, 3.4), (.3, 5), (0, 6)], 8); b.ball(M('lit', '#ffe6a0'), tx, 86, Z0 + 51, .4, sub=1)
    b.done('room')
    # ---- the turtles, each its own: where it is found, and what kind
    T = []
    def turt(kind, x, y, z, rz, s, mode, k=0, **kw):
        n = 't%d' % len(T); ob = turtle(kind, k).done(n, (x, y, z)); ob.rotation_euler = (0, 0, rz); ob.scale = (s, s, s); T.append(dict(n=n, kind=kind, mode=mode, s=s, rz=round(rz, 2), **kw))
    ax, ay, _, arz = LOGS['a']; ca, sa = math.cos(arz), math.sin(arz); LZ = 1.0
    turt('slider', ax - ca * 4.2, ay - sa * 4.2, LZ, arz + 1.4, .86, 'bask'); turt('slider', ax + ca * .8, ay + sa * .8, LZ, arz + 1.75, .92, 'bask'); turt('slider', ax + ca * 1.3, ay + sa * 1.3, LZ + 1.32, arz + 1.2, .68, 'bask', 2)   # three on a log, one of them on another's back
    turt('slider', -46.6, -8.6, .86, .4, .86, 'bask'); bx, by_, _, brz = LOGS['b']; turt('slider', bx + .6, by_ - .2, LZ, brz + 1.5, .84, 'bask')
    cx_, cy_, _, crz = LOGS['c']; turt('painted', cx_ - 2.9, cy_ - .5, LZ, crz + 1.6, .8, 'bask'); turt('painted', cx_ + 1.6, cy_ + .2, LZ, crz + 1.5, .84, 'bask'); turt('painted', -29, 15.5, .8, 2.6, .82, 'bask')
    turt('musk', 36, 55, -.25, 2.2, .64, 'peek'); turt('musk', 41.4, -52.4, -.25, .8, .62, 'peek')
    turt('snapper', -5.5, 24, -.6, PI / 2, 1.1, 'cruise', a=[-5.5, 18], b=[-5.5, 30])
    turt('box', 63, -14, gz(63, -14) + .02, 2.4, .8, 'walk', a=[63, -14, round(gz(63, -14), 2)], b=[65, -17.5, round(gz(65, -17.5), 2)])
    DATA['turtles'] = T
    # ---- ducks, a heron, a frog on a lily pad, and a stone that looks like a turtle and is not
    for i, (x, y, c, h) in enumerate(((-20, -20, '#8a7256', '#2f6a4a'), (-23, -22, '#9a8468', None), (10, 50, '#8a7256', '#2f6a4a'), (48, -34, WHITE, None))): ob = duckling(c, h).done('duck%d' % i, (x, y, -.12)); ob.scale = (1.5, 1.5, 1.5)
    hb = Build(); heron(hb); ob = hb.done('heron', (44, 6, .62)); ob.rotation_euler = (0, 0, PI + .9); ob.scale = (1.25, 1.25, 1.25)
    fb = Build(); lily(fb, rnd, 0, 0, 1.3, z=0); frog(fb); ob = fb.done('frog', (-50, 6, .08)); ob.rotation_euler = (0, 0, .8); ob.scale = (1.3, 1.3, 1.3)
    sb = Build(); sb.ball(st('#7a8a6a'), 0, 0, 0, 1.5, .6, sub=2, sx=1.2); sb.ball(st('#7a8a6a'), 1.9, 0, .1, .5, .7, sub=1); sb.done('shellrock', (22, -50, .0))
    # ---- their boat, and its oars
    rowboat('#2f6a4a').done('boat', (44, -38, -.3)); oar().done('oar_l', (44, -35, 2.2)); oar().done('oar_r', (44, -41, 2.2))
    DATA['boat'] = {'j': [-4.6, 0, 1.44], 'f': [1.2, 0, 1.44], 'lock': [-1.0, 2.72, 2.6], 'bow': [5.6, 0, 2.4]}
    DATA['route'] = [[38, -34], [20, -38], [-8, -37], [-32, -28], [-39, -8], [-26, 6], [-14, 17], [-13, 30], [-28, 41], [-46, 46.5], [-46, 54], [-26, 55], [-12, 47], [4, 43.5], [22, 47], [40, 49], [48, 45.5], [40, 40], [20, 38], [3, 31], [1, 18], [10, 4], [32, -2], [49, -15], [47, -27]]
    DATA['gather'] = 500
    camera((0, 2, 3), ph=.98, th=0, w=196, h=120, lim={'d': [.14, 1.3], 'th': .6, 'ph': [.6, 1.25]})
    light(bg='#7fbcee', bg2='#e4f2f4', sky='#f4faff', ground='#b9c8a0', fill=.72, sun='#fff2d6', key=1.08, from_=(-.5, -.5, .7), lamps=0)
