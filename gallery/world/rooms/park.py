"""Central Park, all of it, as a model on a table, seen from over Fifth Avenue. South is on the left, where the towers of Midtown stand
over 59th Street; north on the right, Harlem. Along the back runs Central Park West. In between, in their places: the Pond and Gapstow
Bridge, the zoo, Wollman Rink, the Carousel, Sheep Meadow, the Mall under its elms, Bethesda Terrace, the Lake and Bow Bridge, the
Boathouse, Conservatory Water, the Ramble, Belvedere Castle over Turtle Pond, the Great Lawn, the Obelisk, the Met, the Reservoir and its
cherry trees, the tennis courts, the North Meadow, the Conservatory Garden, Harlem Meer.

The two of them walk about it (park.js); the places that are games are marked there with a pin."""
from roomkit import *
from cpark import *
from mathutils import noise

XS, XN, YE, YW = -140., 140., -36., 36.                                   # 59th Street, 110th Street, Fifth Avenue, Central Park West
LAWN, MEADOW, PATHC, ROAD, TAN = '#7fb45c', '#96c868', '#d8ccb4', '#6a6c74', '#d2b48a'
WATERS = []

def fan(b, m, cx, cy, rx, ry, z, wob=0., n=28, seed=0., rz=0., p=2.):
    """A patch on the ground with a soft edge: a lawn, a pond."""
    V = [(cx, cy, z)]
    for i in range(n):
        a = i * TAU / n; c, s_ = math.cos(a), math.sin(a); k = (abs(c) ** p + abs(s_) ** p) ** (-1 / p) * (1 + wob * noise.noise(Vector((c * 1.3 + seed, s_ * 1.3, seed * .7))))
        x, y = c * rx * k, s_ * ry * k; V.append((cx + x * math.cos(rz) - y * math.sin(rz), cy + x * math.sin(rz) + y * math.cos(rz), z))
    b.raw(m, V, [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]); return V[1:]
def water(b, cx, cy, rx, ry, wob=.2, seed=0., rz=0., p=2., rim=None):
    e = fan(b, pl('#b9ad8c') if rim is None else st(rim), cx, cy, rx + .7, ry + .7, .04, wob, 28, seed, rz, p); WATERS.append((cx, cy, rx, ry, wob, seed, rz, p)); return e
def strip(b, pts, w, col, z=.06):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0); nx, ny = -(y1 - y0) / L * w / 2, (x1 - x0) / L * w / 2
        b.raw(pv(col), [(x0 - nx, y0 - ny, z), (x1 - nx, y1 - ny, z), (x1 + nx, y1 + ny, z), (x0 + nx, y0 + ny, z)], [(0, 1, 2, 3)])
    for x, y in pts[1:-1]: b.cyl(pv(col), x, y, z - .02, w / 2, .02, seg=8)
def tri2(b, m, V): b.raw(m, list(V) + list(V), [(0, 1, 2), (5, 4, 3)])
def mini(kind, x, y, s=1., rnd=random, z=0.):
    """A tree the size of a thumbnail, but a tree: a trunk that forks, a dark heart, and leaves all over it."""
    v = rnd.randrange(3); cols = GREENS[kind]
    def make(bb):
        r = random.Random(v * 7 + len(kind) * 3); bk = M('bark', '#5a4636'); bb.frustum(bk, 0, 0, 0, .34, .34, 1.9, .2, .2)
        for k in range(2): a = r.uniform(0, TAU); bb.tube(bk, [(0, 0, 1.5), (math.cos(a) * .7, math.sin(a) * .7, 2.5)], .08, 4, joint=False)
        sx, sy, hz_ = r.uniform(1.1, 1.4), r.uniform(1.0, 1.3), r.uniform(.95, 1.2); bb.ball(lf(shade(cols[-1], .72)), 0, 0, 2.9, 1.05, hz_ * .9, sub=1, sx=sx, sy=sy)
        for q in range(46):
            u = r.uniform(-.35, 1.); a = r.uniform(0, TAU); rr = math.sqrt(max(0, 1 - u * u)); d = Vector((math.cos(a) * rr, math.sin(a) * rr, u)); p = Vector((d.x * 1.32 * sx + r.uniform(-.12, .12), d.y * 1.32 * sy + r.uniform(-.12, .12), 2.9 + d.z * 1.3 * hz_))
            t1 = d.cross(Vector((0, 0, 1))); t1 = t1.normalized() if t1.length > .01 else Vector((1, 0, 0)); t2 = d.cross(t1); ro = r.uniform(0, TAU); e1 = (t1 * math.cos(ro) + t2 * math.sin(ro)) * r.uniform(.34, .5); e2 = (t2 * math.cos(ro) - t1 * math.sin(ro)) * r.uniform(.2, .3) + d * r.uniform(-.1, .12)
            bb.raw(lf(cols[r.randrange(len(cols))]), [tuple(p - e1), tuple(p - e2), tuple(p + e1), tuple(p + e2)], [(0, 1, 2, 3)])
    return C('mini_%s_%d' % (kind, v), make, x, y, z, rnd.uniform(0, TAU), s)
def octa(bb, m, x, y, z, r, h=None): h = h or r; bb.raw(m, [(x + r, y, z), (x, y + r, z), (x - r, y, z), (x, y - r, z), (x, y, z + h), (x, y, z - h)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)])
SHIRT = ('#e8584a', '#4a86c8', '#f2c21c', '#ffffff', '#5aa868', '#e89ac0', '#8a6ac8', '#f09a3a', '#2f3d4a', '#c8d8e8')
def peg(k, sit=False):
    """Somebody in the park, as small as the trees are: legs (unless sitting), a shirt, a head of hair."""
    def make(bb):
        sk = ('#e6b890', '#c98e68', '#8a5a3c', '#f0cfa8')[k % 4]; hair = ('#2e2a2a', '#5a4636', '#c9a05a', '#8a3a2a', '#d8d8d8')[k % 5]; h0 = 0 if sit else .42
        if not sit: [bb.cyl(pl(('#3a4660', '#2a2a30', '#6a5a4a')[k % 3]), 0, sy * .09, 0, .075, .44, seg=5) for sy in (-1, 1)]
        bb.frustum(pl(SHIRT[k % 10]), 0, 0, h0, .36, .3, .5, .28, .24); bb.ball(pl(sk), 0, 0, h0 + .68, .2, sub=1); bb.ball(pl(hair), -.03, 0, h0 + .74, .205, .85, sub=1)
    return make
def carriage(b, col):
    """A horse and a carriage, going towards +x."""
    hb = pl('#7a5a3c'); b.box(hb, 1.6, 0, .55, 1.3, .42, .5, bev=.1, seg=1); b.box(hb, 2.2, 0, .9, .3, .26, .6); b.ball(hb, 2.38, 0, 1.52, .2, sub=1, sx=1.6); [b.cyl(pl('#5a4030'), 1.6 + sx * .45, sy * .14, 0, .06, .6, seg=4) for sx in (-1, 1) for sy in (-1, 1)]
    b.box(pl(col), -.3, 0, .46, 1.6, .9, .5, bev=.1, seg=1); b.box(pl('#2a2a30'), -.75, 0, .96, .7, .92, .7, bev=.1, seg=1); [b.ball(pl('#2a2a30'), -.3 + sx * .55, sy * .5, .4, .38, sub=1, sy=.16) for sx in (-1, 1) for sy in (-1, 1)]
    b.box(pl('#3a3d46'), .25, 0, .96, .3, .5, .5); b.ball(pl('#e6b890'), .25, 0, 1.6, .17, sub=1); b.cyl(pl('#2a2a30'), .25, 0, 1.72, .2, .16, seg=8); [b.tube(pl('#2a2a30'), [(.5, sy * .2, .9), (1.2, sy * .2, .8)], .025, 3, joint=False) for sy in (-1, 1)]
def kite(b, col, col2):
    tri2(b, pl(col), [(0, 0, .9), (-.5, 0, 0), (.5, 0, 0)]); tri2(b, pl(col2), [(0, 0, -1.1), (.5, 0, 0), (-.5, 0, 0)]); b.tube(pl('#ffffff'), [(0, 0, -1.1), (.15, 0, -1.7), (-.1, 0, -2.3), (.1, 0, -2.9)], .03, 3)
def cabmake(col):
    def make(bb): bb.box(pl(col), 0, 0, .2, 2.2, 1.0, .5, bev=.1, seg=1); bb.box(M('glassd', '#5a6a7a'), -.1, 0, .7, 1.2, .9, .4, bev=.08, seg=1); [bb.cyl(pl('#2a2a30'), sx * .7, sy * .5, .2, .2, .12, seg=6) for sx in (-1, 1) for sy in (-1, 1)]
    return make
def cab(x, y, rz=0., col='#f2c21c'):
    def make(bb): bb.box(pl(col), 0, 0, .2, 2.2, 1.0, .5, bev=.1, seg=1); bb.box(M('glassd', '#5a6a7a'), -.1, 0, .7, 1.2, .9, .4, bev=.08, seg=1); [bb.cyl(pl('#2a2a30'), sx * .7, sy * .5, .2, .2, .12, seg=6) for sx in (-1, 1) for sy in (-1, 1)]
    C('cab_' + col, make, x, y, 0, rz, 1.)
def arch(b, m, x, y, L, w, h, rz=0.):
    """A little bridge: an arc of stone or iron and a walk over it."""
    with b.at(x, y, 0, rz=rz):
        n = 8; P = [(-L / 2 + L * i / n, h * (1 - (2 * i / n - 1) ** 2)) for i in range(n + 1)]
        b.raw(m, [(px, sy * w / 2, pz + .25) for px, pz in P for sy in (-1, 1)], [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(n)])
        for sy in (-1, -.8, .8, 1): b.raw(m, [(px, sy * w / 2, z) for px, pz in P for z in ((max(0, pz - .5), pz + .7) if sy in (-1, .8) else (pz + .7, max(0, pz - .5)))], [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(n)])

def build():
    rnd = random.Random(59); random.seed(59); kit.COPIES.clear(); WATERS.clear(); begin(300, 96, 70); b = Build()
    S, SD = st(STONE), st(STONED)
    # ---- the table it stands on: the streets round it, the park wall, the grass
    b.box(pv('#8a8c92'), 0, 4, -4, 312, 92, 3.9); b.box(pv('#b8b2a4'), 0, 0, -.1, 286, 78, .12); b.box(M('grass', LAWN), 0, 0, -.1, 280, 72, .16)
    for x0, y0, w, d in ((0, YE - .3, 280, .5), (0, YW + .3, 280, .5), (XS - .3, 0, .5, 72), (XN + .3, 0, .5, 72)): b.box(SD, x0, y0, 0, w, d, .7)
    spots, RECTS = [], []                                                                                 # where trees may not stand
    def keep(x, y, r): spots.append((x, y, r))
    # ---- water
    pond = water(b, -122, -19, 9, 6.5, .3, 1.); keep(-122, -19, 10)                                        # the Pond
    water(b, -20, 14, 13, 7, .3, 2.); water(b, -9, 9, 8, 5, .3, 3.); water(b, -31, 18, 7, 5, .3, 4.); water(b, -6, 19, 9, 4, .25, 5.); keep(-20, 14, 16); keep(-6, 14, 11); keep(-31, 18, 8)      # the Lake
    water(b, -24, -23, 6.2, 4.4, 0, 0, 0, 2.6, rim=STONE); keep(-24, -23, 8.5)                             # Conservatory Water
    water(b, 31, 9, 6.5, 3.4, .25, 6.); keep(31, 9, 7)                                                     # Turtle Pond
    water(b, 80, 1, 27, 19, .08, 7., 0, 2.8, rim=STONED); RECTS.append((52, 108, -19.5, 21.5))                                  # the Reservoir
    water(b, 127, -17, 10, 9, .3, 8.); keep(127, -17, 11.5)                                                # Harlem Meer
    water(b, 124, 22, 6, 3.6, .3, 9.); keep(124, 22, 6.5)                                                  # the Pool
    lk = Build()
    for cx, cy, rx, ry, wob, seed, rz, p in WATERS: fan(lk, wa('#4f96a8'), cx, cy, rx, ry, .09, wob, 28, seed, rz, p)
    lk.done('lake')
    # ---- lawns
    for cx, cy, rx, ry, wob, seed in ((-76, 18, 13, 9.5, .1, 11.), (40, 10, 13, 9, .05, 12.), (112, 8, 12, 10, .12, 13.), (-52, 22, 6, 5, .2, 14.), (-100, 16, 7, 5, .2, 15.), (8, -22, 9, 6, .25, 16.), (56, -24, 6, 5, .2, 17.)):
        fan(b, M('grass', MEADOW), cx, cy, rx, ry, .07, wob, 26, seed, 0, 2.4); keep(cx, cy, max(rx, ry) * .96)
    # ---- the drives and the paths
    drive = [(-132, -22), (-112, -27), (-70, -28), (-40, -27), (-8, -28), (20, -27), (48, -18), (54, -26), (100, -27), (118, -26), (133, -8), (132, 14), (118, 29), (80, 30), (48, 26), (20, 29), (-20, 30), (-60, 30), (-100, 28), (-126, 26), (-134, 8), (-132, -22)]
    strip(b, drive, 2.2, ROAD)
    for x in (-98, -34, 26, 104): strip(b, [(x, YE), (x + 3, -12), (x - 2, 12), (x, YW)], 1.6, '#7a7c84', .05)        # the roads across: 65th, 79th, 86th, 97th
    spine = [(-133, -30), (-124, -27), (-113, -20), (-104, -12), (-93, -6), (-80, -3), (-64, -2), (-46, -2), (-38, -6), (-30, -11), (-18, -12), (-6, -8), (8, -4), (20, -2), (30, -1), (40, -4), (50, -12), (60, -22), (80, -23), (100, -22), (112, -16), (120, -8)]
    strip(b, spine, 1.5, PATHC, .08)
    walks = [[(-104, -12), (-104, -8)], [(-93, -6), (-91, 2)], [(-80, -3), (-78, 7)], [(-38, -6), (-37, 2)], [(-30, -11), (-24, -17)], [(-18, -12), (-22, -3), (-21, 5)], [(20, -2), (22, 4)], [(40, -4), (40, 0)], [(40, -4), (40, -20)], [(60, -22), (62, -15), (72, -19)],
             [(112, -16), (112, -22)], [(120, -8), (126, -7)], [(-124, -27), (-121, -25)], [(-113, -20), (-108, -24)], [(-46, -2), (-50, 14), (-52, 20)], [(8, -4), (4, 6), (10, 14), (2, 20)], [(30, -1), (36, 22), (20, 29)], [(100, -22), (106, 16)], [(-21, 5), (-14, 12)]]
    for w in walks: strip(b, w, .9, PATHC, .075)
    def clear(x, y, r=1.5): return not any(x0 < x < x1 and y0 < y < y1 for x0, x1, y0, y1 in RECTS) and all(math.hypot(x - a, y - c) > r_ for a, c, r_ in spots) and all(math.hypot(x - (xa + (xb - xa) * t / 4), y - (ya + (yb - ya) * t / 4)) > r for P in [drive, spine] + walks for (xa, ya), (xb, yb) in zip(P, P[1:]) for t in range(5))
    # ---- the Pond's bridge, the zoo, Wollman Rink
    arch(b, SD, -118.5, -17.2, 6.4, 1.6, 1.5, rz=1.2)
    b.box(br('#b0644a'), -108, -27.5, 0, 9, 3.6, 1.5); b.box(S, -108, -25.6, 0, 3, .5, 2.4); b.prism(pl('#2a2420'), [(-108.8, 0), (-107.2, 0)] + arc(-108, 1.4, .8, 0, PI, 6), -25.9, .1); b.cyl(S, -108, -22.4, 0, 2.4, .5, seg=14); b.cyl(wa('#5aa6b8'), -108, -22.4, .5, 2.1, .06, seg=14); b.ball(st(ROCKS[1]), -108, -22.4, .4, .8, .8, sub=1)
    [b.ball(pl('#4a4038'), -108 + math.cos(k * 2.1) * 1.3, -22.4 + math.sin(k * 2.1) * 1.3, .56, .26, .6, sub=1, sx=1.8) for k in range(3)]; keep(-108, -24, 6)                                    # the sea lions
    RX, RY = -104, -5
    fan(b, pl('#eef6fb'), RX, RY, 7.5, 4.6, .12, 0, 28, 0, 0, 2.6); fan(b, pl('#d8ecf6'), RX, RY, 6, 3.4, .13, 0, 24, 0, 0, 2.6)
    for i in range(28): a = i * TAU / 28; k = (abs(math.cos(a)) ** 2.6 + abs(math.sin(a)) ** 2.6) ** (-1 / 2.6); b.box(pl(WHITE), RX + math.cos(a) * 7.6 * k, RY + math.sin(a) * 4.7 * k, 0, .9, .16, .6, rot=a + PI / 2)
    b.box(br('#a8705a'), RX, RY + 6.6, 0, 9, 2.4, 1.8); b.box(ti('#5a6a64'), RX, RY + 6.6, 1.8, 9.6, 3, .3); [b.cyl(pl(c), RX - 3 + k * 1.1, RY + (k % 3 - 1) * 1.6, .14, .22, .9, seg=5) for k, c in enumerate(('#d2463a', '#3a6f9a', '#f2c21c', '#e8709c', '#3a9a6a', '#8a5aa8'))]; keep(RX, RY + 1, 9.5); mark('rink', RX, RY - 5.6, 0)
    # ---- the Carousel: eight sides of brick, a striped roof
    CXX, CYY = -90, 7
    b.lathe(br('#a8644a'), CXX, CYY, 0, [(4.2, 0), (4.2, 2.6)], 8); [b.box(pl('#2a2420'), CXX + math.cos(k * TAU / 8 + TAU / 16) * 3.9, CYY + math.sin(k * TAU / 8 + TAU / 16) * 3.9, .3, 2.2, .3, 1.9, rot=k * TAU / 8 + TAU / 16 + PI / 2) for k in range(8)]
    for k in range(16): a0, a1 = k * TAU / 16, (k + 1) * TAU / 16; b.raw(pl(('#d2463a', '#fbf3e4')[k % 2]), [(CXX + math.cos(a0) * 4.9, CYY + math.sin(a0) * 4.9, 2.6), (CXX + math.cos(a1) * 4.9, CYY + math.sin(a1) * 4.9, 2.6), (CXX, CYY, 4.6)], [(0, 1, 2)])
    b.cyl(mt(GOLD), CXX, CYY, 4.5, .1, 1.1, seg=5); b.ball(mt(GOLD), CXX, CYY, 5.7, .26, sub=1); keep(CXX, CYY, 6); mark('ride', CXX, CYY - 5.4, 0)
    # ---- Sheep Meadow: a fence round it, people on blankets;  Tavern on the Green;  Strawberry Fields
    for k in range(14): c = ('#d2463a', '#3a6f9a', '#f2c21c', '#fbf3e4', '#e8709c')[k % 5]; x, y = -76 + rnd.uniform(-9, 9), 18 + rnd.uniform(-6, 6); b.box(pl(c), x, y, .08, 1.3, .9, .05, rot=rnd.uniform(0, 3)); b.ball(pl(('#e8c4a0', '#b98a64', '#8a5c3c')[k % 3]), x, y, .3, .22, sub=1)
    b.box(br('#a8644a'), -82, 31.5, 0, 9, 3, 1.8); b.frustum(ti('#5a6a64'), -82, 31.5, 1.8, 9.6, 3.6, 1.2, 8, .4); b.box(M('glass', '#f6d890'), -82, 29.9, .3, 7, .2, 1.2); keep(-82, 31, 6)
    b.cyl(pv('#c9c2b4'), -52, 22, .08, 1.9, .06, seg=18); b.cyl(pv('#8a8c92'), -52, 22, .1, 1.2, .06, seg=14); b.cyl(pv('#f2ece0'), -52, 22, .12, .5, .06, seg=10)
    # ---- the Mall: a straight walk under a double row of elms, a bandshell at the end of it;  Bethesda Terrace and its fountain
    b.box(pv(PATHC), -55, -2, .05, 24, 3.2, .05); mark('walk', -58, -2, 0)
    for k in range(13):
        for y in (-5.6, -4.2, .2, 1.6): mini('elm', -67 + k * 2, y, 1.25 + (k % 2) * .1, rnd)
    for k in range(6): b.box(SD, -66 + k * 4.4, -3.9 + (k % 2) * 3.8, 0, .5, .5, .9); b.ball(mt('#6f8f80'), -66 + k * 4.4, -3.9 + (k % 2) * 3.8, 1.2, .3, 1.5, sub=1)
    b.lathe(S, -44, 2.6, 0, [(2.6, 0), (2.6, 1.4), (2.0, 2.4), (0, 3)], 12, a0=-PI * .5, sweep=PI); keep(-55, -2, 13); keep(-67, -2, 5); keep(-44, 0, 5)
    TX, TY = -37, 4
    b.box(pv('#c0ac90'), TX, TY, 0, 7, 8, .14); b.box(S, TX - 3.9, TY, 0, 1.2, 8, 1.5); [b.box(pl('#2a2420'), TX - 3.28, TY + k * 1.3, .2, .1, .8, 1.0) for k in (-1, 0, 1)]; b.box(S, TX - 4.6, TY, 0, .9, 2.2, .8)
    for sy in (-1, 1): b.raw(S, [(TX - 3.3, TY + sy * 3.9, .14), (TX - 3.3, TY + sy * 2.5, .14), (TX - 5.4, TY + sy * 2.5, 1.5), (TX - 5.4, TY + sy * 3.9, 1.5)], [(0, 1, 2, 3)] if sy < 0 else [(3, 2, 1, 0)])
    b.lathe(S, TX + .6, TY, .14, [(1.5, 0), (1.5, .4), (1.3, .4), (1.3, .2), (0, .2)], 14); b.cyl(wa('#5aa6b8'), TX + .6, TY, .44, 1.3, .04, seg=14); b.lathe(SD, TX + .6, TY, .3, [(.3, 0), (.2, 1.1), (.7, 1.3), (.2, 1.4)], 8); b.lathe(mt('#6f8f80'), TX + .6, TY, 1.7, [(.2, 0), (.16, .7), (.1, 1.0)], 6)
    [tri2(b, mt('#6f8f80'), [(TX + .6, TY, 2.4), (TX + .6, TY + sy * .8, 2.9), (TX + .6, TY + sy * .7, 2.2)]) for sy in (-1, 1)]; b.fx('spout', TX + .6, TY, 1.6, n=.3); keep(TX, TY, 7); mark('fountain', TX + .4, TY - 5.2, 0)
    # ---- the Lake's things: Bow Bridge, the Boathouse and its boats;  Conservatory Water: the boathouse, toy yachts
    arch(b, pl('#efe8d6'), -14.6, 12.4, 6.4, 1.1, 1.3, rz=.5)
    b.box(br(BRICKP), -21, 4.8, 0, 6.4, 2.6, 1.5); b.frustum(ti(COPPER), -21, 4.8, 1.5, 7, 3.2, 1.1, 5, .3); b.lathe(ti(COPPER), -21, 4.8, 2.6, [(.6, 0), (.3, .5), (0, 1)], 6); b.box(pk('#9a7a58'), -21, 6.6, .1, 5, 1.2, .14); mark('lake', -21, 2.4, 0)
    for k, c in enumerate(('#2f6a4a', '#3a6f9a', '#b8402e', '#2f6a4a', '#e8dcc0')): x, y = (-23 + k * 1.2, 7.6) if k < 3 else ((-16, 15), (-27, 16))[k - 3]; b.frustum(pk(c), x, y, .1, 1.6, .7, .3, 1.9, .9, rot=k * .8); b.box(pk('#b98a5a'), x, y, .34, 1.3, .5, .06, rot=k * .8)
    b.box(br(BRICKP), -24, -29.4, 0, 5.4, 2.2, 1.5); b.frustum(ti(COPPER), -24, -29.4, 1.5, 6, 2.8, 1.0, 4.4, .3); b.cyl(pl(WHITE), -24, -29.4, 2.5, .05, 1.6, seg=4); tri2(b, M('flag', '#d2463a'), [(-24, -29.4, 4.1), (-23, -29.4, 3.9), (-24, -29.4, 3.6)])
    for k in range(6): x, y = -24 + math.cos(k * 1.9) * (2 + k * .5), -23 + math.sin(k * 1.9) * (1.4 + k * .3); b.box(pl(('#d2463a', '#3a6f9a', '#fbf3e4')[k % 3]), x, y, .1, .7, .22, .14, rot=k); tri2(b, pl(WHITE), [(x, y, .2), (x + .1, y, 1.1), (x + .42 * math.cos(k), y + .42 * math.sin(k), .26)])
    b.ball(mt('#7a6248'), -17.2, -19, .2, .7, .7, sub=1); b.lathe(mt('#7a6248'), -17.2, -19, .6, [(.9, 0), (.2, .3), (.16, .7)], 8); mark('sail', -24, -17.6, 0)          # a bronze to climb on
    # ---- the Ramble, Vista Rock and Belvedere Castle, the Delacorte, the Great Lawn, the Obelisk, the Met
    for i in range(26): x, y = rnd.uniform(-2, 17), rnd.uniform(-1, 26); rock(b, rnd, x, y, 0, rnd.uniform(.5, 1.1), .5, 2) if clear(x, y, 1.2) and i % 3 == 0 else None
    VX, VY = 23, 8
    for dx, dy, r_ in ((0, 0, 3.4), (-2.4, 1.2, 2.2), (2.2, -1, 2.4), (.6, 2.4, 2)): rock(b, rnd, VX + dx, VY + dy, -.2, r_, .62, 4)
    b.box(SD, VX, VY, 1.6, 3.6, 2.6, 1.5); b.box(SD, VX - 1.2, VY + .2, 3.1, 1.3, 1.3, 2.6); b.lathe(ti(SLATE), VX - 1.2, VY + .2, 5.7, [(1.0, 0), (0, 1.5)], 8); b.box(SD, VX + 1.1, VY - .3, 3.1, 1.2, 1.5, .9); [b.box(SD, VX + .6 + k * .5, VY - 1.05, 4.0, .28, .2, .3) for k in range(3)]
    b.cyl(pl(WHITE), VX - 1.2, VY + .2, 7.2, .04, 1.3, seg=4); tri2(b, M('flag', '#3a6f9a'), [(VX - 1.2, VY + .2, 8.5), (VX - .3, VY + .2, 8.3), (VX - 1.2, VY + .2, 8.0)]); keep(VX, VY, 5.5); mark('castle', VX - .6, VY - 5.2, 0)
    b.torus(pk('#8a6a48'), 25, 15.6, .5, 2.6, .5, 14, 5, sweep=PI * 1.4, a0=PI * .8); b.cyl(pv('#c9c2b4'), 25, 15.6, .06, 2.2, .06, seg=14); keep(25, 15.6, 4)
    for dx, dy, a in ((-8, -4, .78), (8, -4, 2.36), (-8, 4, -.78), (8, 4, -2.36), (0, -6.4, 1.57), (0, 6.4, -1.57)):
        x, y = 40 + dx, 10 + dy; b.raw(pv(TAN), [(x, y, .1)] + [(x + math.cos(a + (k - 3) * .26) * 3.1, y + math.sin(a + (k - 3) * .26) * 3.1, .1) for k in range(7)], [(0, 1 + k, 2 + k) for k in range(6)])
    mark('lawn', 40, -1.5, 0)
    b.box(S, 37, -12, 0, 1.4, 1.4, .5); b.frustum(st('#c9a8a0'), 37, -12, .5, .7, .7, 5.4, .36, .36); b.lathe(st('#c9a8a0'), 37, -12, 5.9, [(.26, 0), (0, .5)], 4); keep(37, -12, 2.4)
    MX, MY = 42, -30.5
    b.box(S, MX, MY, 0, 26, 8, 3.4); b.box(S, MX, MY - 4.6, 0, 8, 1.6, 4.2); b.box(st(STONED), MX, MY, 3.4, 26.6, 8.6, .4); b.box(M('glassd', '#8fb0c0'), MX + 9, MY + 4.6, 0, 7, 2.4, 2.6); b.box(M('glassd', '#8fb0c0'), MX - 9, MY + 4.6, 0, 7, 2.4, 2.6)
    for k in range(-3, 4): b.cyl(st('#f2ece0'), MX + k * 1.05, MY - 5.6, .5, .2, 3.2, seg=6)
    b.box(S, MX, MY - 6.4, 0, 9, 1.6, .5); [b.box(M('flag', c), MX + k * 3.4, MY - 5.8, 2.2, .1, 1.3, 1.9) for k, c in ((-1, '#d2463a'), (0, '#3a6f9a'), (1, '#e9b44c'))]; keep(MX, MY, 15); mark('met', 41, -22.4, 0)
    # ---- the Reservoir: a track round it, a fountain in it, the gatehouses;  tennis;  the North Meadow;  the Conservatory Garden;  the Meer's house
    b.fx('spout', 80, 1, .2, n=.5); b.box(SD, 80, -19.4, 0, 2.4, 1.6, 1.6); b.frustum(ti(SLATE), 80, -19.4, 1.6, 2.8, 2, .8, .6, .4); b.box(SD, 80, 21, 0, 2.4, 1.6, 1.6); b.frustum(ti(SLATE), 80, 21, 1.6, 2.8, 2, .8, .6, .4); mark('res', 66, -19.6, 0)
    for i in range(46):
        a = i * TAU / 46; k = (abs(math.cos(a)) ** 2.8 + abs(math.sin(a)) ** 2.8) ** (-1 / 2.8); x, y = 80 + math.cos(a) * 30.6 * k, 1 + math.sin(a) * 22.4 * k
        if abs(y) < 33 and clear(x, y, 1.2) and i % 23 > 1: mini(('cherry', 'white', 'cherry')[i % 3], x, y, .95, rnd); keep(x, y, 1.6)
    for k in range(6): x, y = 108 + (k % 3) * 3.3, 19 + (k // 3) * 5.2; b.box(pl('#3a8a6a'), x, y, .08, 2.9, 4.6, .05); b.box(pl('#3a6f9a'), x, y, .1, 1.9, 3.6, .05); b.box(pl(WHITE), x, y, .2, 2.2, .06, .3)
    keep(111.4, 21.6, 7)
    for dx, dy, a in ((-7, -5, .78), (7, -5, 2.36), (-7, 5, -.78), (7, 5, -2.36)): x, y = 112 + dx, 8 + dy; b.raw(pv(TAN), [(x, y, .1)] + [(x + math.cos(a + (k - 3) * .26) * 3., y + math.sin(a + (k - 3) * .26) * 3., .1) for k in range(7)], [(0, 1 + k, 2 + k) for k in range(6)])
    GX, GY = 112, -27
    b.box(M('grass', MEADOW), GX, GY, .05, 12, 9, .06); [b.box(lf('#4a8a4a'), GX + sx * 5.6, GY, .1, .7, 9, .9) for sx in (-1, 1)]; b.box(lf('#4a8a4a'), GX, GY - 4.4, .1, 12, .7, .9)
    b.cyl(S, GX, GY + 2.4, .08, 1.5, .4, seg=12); b.cyl(wa('#5aa6b8'), GX, GY + 2.4, .46, 1.3, .04, seg=12); b.fx('spout', GX, GY + 2.4, .5, n=.25); b.torus(pk('#5a4636'), GX, GY - 2.6, 0, 3.4, .12, 14, 4, sweep=PI, a0=PI)
    for k in range(14): a = k * TAU / 14; b.ball(pl(('#e8709c', '#f2c21c', '#d2463a', '#f6b0c8', '#8a5aa8')[k % 5]), GX + math.cos(a) * 3.3, GY + 2.4 + math.sin(a) * 2.6, .3, .42, .7, sub=1)
    keep(GX, GY, 8); mark('garden', GX, GY + 6.4, 0)
    b.box(br(BRICKP), 133, -27, 0, 5, 3, 1.6); b.frustum(ti('#5a6a64'), 133, -27, 1.6, 5.6, 3.6, 1.1, 2, .4); b.lathe(ti(COPPER), 133, -27, 2.7, [(.5, 0), (.3, .5), (0, 1.1)], 6); keep(133, -27, 4.5); mark('meer', 126, -6.4, 0)
    # ---- the corners: Grand Army Plaza with its gold rider and its fountain, Columbus Circle and its column
    b.cyl(pv('#c9c2b4'), -136.5, -32.5, .02, 3, .06, seg=16); b.box(S, -137.4, -32.5, 0, 1.3, .8, 1.3); b.ball(mt(GOLD), -137.4, -32.5, 1.8, .44, 1.3, sub=1, sx=1.5); b.ball(mt(GOLD), -137.1, -32.5, 2.5, .22, sub=1); b.cyl(S, -135.4, -33.4, 0, .9, .3, seg=10); b.fx('spout', -135.4, -33.4, .3, n=.15); keep(-136.5, -32.5, 4)
    b.cyl(pv('#c9c2b4'), -139.5, 37.5, -.05, 4, .1, seg=18); b.cyl(S, -139.5, 37.5, 0, .7, .6, seg=8); b.cyl(S, -139.5, 37.5, .6, .26, 4.6, seg=8); b.ball(st('#f2ece0'), -139.5, 37.5, 5.5, .34, 1.4, sub=1)
    for k in range(3): x = -129 - k * 2.2; b.box(pl(('#fbf3e4', '#3a3d46', '#d2463a')[k]), x, -30.6, .5, 1.5, .8, .6); [b.cyl(pl('#2a2a30'), x + sx * .5, -30.6 + sy * .45, .32, .32, .08, seg=8) for sx in (-1, 1) for sy in (-1, 1)]; b.ball(pl('#8a6a4a'), x + 1.5, -30.6, .5, .4, .9, sub=1, sx=1.6)   # carriages waiting
    # ---- the rock the island is made of, where it breaks through; flowers in drifts by the paths; shrubs
    nr = 0
    for i in range(900):
        x, y = rnd.uniform(XS + 3, XN - 3), rnd.uniform(YE + 3, YW - 3); ramble = (-2 < x < 17 and -1 < y < 27) or (x > 116 and y > 12) or (-120 < x < -104 and 2 < y < 14)
        if nr < 46 and (ramble or rnd.random() < .05) and clear(x, y, 2.4): nr += 1; r_ = rnd.uniform(.9, 2.2); rock(b, rnd, x, y, .05, r_, .6, 4); keep(x, y, r_ + .7)
    def drift(cols, seed):
        def make(bb):
            r = random.Random(seed)
            for q in range(14): x_, y_ = r.uniform(-1.1, 1.1), r.uniform(-.8, .8); octa(bb, pl(cols[q % len(cols)]), x_, y_, .3, .17, .1); bb.raw(lf('#5c9246'), [(x_ - .05, y_, 0), (x_ + .05, y_, 0), (x_, y_, .28)], [(0, 1, 2)])
        return make
    DR = [(('#e8584a', '#f2c21c'), 1), (('#e89ac0', '#ffffff'), 2), (('#8a6ac8', '#f6d83a'), 3), (('#ffffff', '#f6d83a'), 4), (('#f09a3a', '#e8584a'), 5)]
    def along(pts, n, lo=0., hi=.5):
        seg = list(zip(pts, pts[1:])); out = []
        for _ in range(n):
            (x0, y0), (x1, y1) = rnd.choice(seg); t = rnd.random(); L = math.hypot(x1 - x0, y1 - y0) or 1; o = rnd.uniform(lo, hi) * rnd.choice((-1, 1)); out.append((x0 + (x1 - x0) * t - (y1 - y0) / L * o, y0 + (y1 - y0) * t + (x1 - x0) / L * o, math.atan2(y1 - y0, x1 - x0) + (PI if rnd.random() < .5 else 0)))
        return out
    # ---- Pilgrim Hill, east of the Mall: the sledding hill, with the snow still on it and two red sleds at the top
    HX, HY = -37, -25
    b.ball(M('grass', '#7fae5c'), HX, HY, -.3, 5.2, .36, sub=3); b.ball(pl('#f4f7fb'), HX, HY - .2, .62, 4.3, .34, sub=3); keep(HX, HY, 5.6); keep(HX, HY - 6, 5.2); keep(HX - 5, HY - 4, 3.5); keep(HX + 5, HY - 4, 3.5)
    for k, (dx, rz) in enumerate(((-.8, .25), (.7, -.2))):
        with b.at(HX + dx, HY + .5, 2.05, rz=rz, s=.9): b.box(pl('#d8362c'), 0, 0, 0, .9, 2., .14, bev=.05, seg=1); b.box(pl('#d8362c'), 0, .95, .1, .9, .2, .3, bev=.05, seg=1)
    b.ball(pl('#ffffff'), HX + 2.2, HY - 1.4, 1.95, .55, sub=2); b.ball(pl('#ffffff'), HX + 2.2, HY - 1.4, 2.7, .38, sub=2); b.cyl(pl('#2a2420'), HX + 2.2, HY - 1.4, 3., .26, .34, seg=8)
    for k in range(5): a = k * 1.26 + .4; C('peg_%d_%d' % (k * 3 + 2, False), peg(k * 3 + 2, False), HX + math.cos(a) * 3.3, HY + math.sin(a) * 2.9, .8, a + 1.57, 1.35)
    for x, y, _ in along(spine, 70, 1.5, 2.6) + [q for w in walks for q in along(w, 4, 1.1, 2.)] + along(drive, 40, 1.8, 3.):
        if clear(x, y, 1.0): k = rnd.randrange(5); C('drift_%d' % k, drift(*DR[k]), x, y, 0, rnd.uniform(0, TAU), rnd.uniform(.8, 1.2)); keep(x, y, 1.3)
    for i in range(400):
        x, y = rnd.uniform(XS + 2, XN - 2), rnd.uniform(YE + 2, YW - 2)
        if i < 260 and clear(x, y, 1.5) and rnd.random() < .34: bushc(('oak', 'maple', 'fresh')[i % 3], x, y, 0, rnd.uniform(.34, .5), ('#f6b0c8', '#fbfbf2', '#e8709c') if i % 3 == 0 else None, i % 2, rnd); keep(x, y, 1.5)
    # ---- trees, everywhere else: thick in the Ramble and the North Woods, scattered on the lawns' edges
    n = 0
    for i in range(5200):
        x, y = rnd.uniform(XS + 2, XN - 2), rnd.uniform(YE + 1.6, YW - 1.6); dense = (-2 < x < 17 and -1 < y < 27) or (x > 116 and y > 12) or abs(y) > 31 or abs(x) > 134
        if not dense and rnd.random() < .5: continue
        if not clear(x, y, 1.3): continue
        keep(x, y, 1.9 if dense else 3.0); n += 1; mini(('oak', 'maple', 'elm', 'fresh', 'dark', 'oak', 'elm', 'maple', 'fresh', 'oak', 'white', 'fresh')[i % 12] if i % 16 else 'cherry', x, y, rnd.uniform(.85, 1.3), rnd)
    DATA['trees'] = n
    for x, y in ((-116, -24), (-98, -10), (-84, -1), (-70, 6), (-30, -7), (-28, -17), (-12, -10), (14, -4), (34, -3), (46, -8), (62, -20), (90, -24), (108, -18), (122, -10)): lampc(b, x, y, 0, .34)
    # ---- the people of the park: walking the paths, sitting on the lawns, standing about the fountain
    def person(x, y, rz=None, sit=False): k = rnd.randrange(20); C('peg_%d_%d' % (k, sit), peg(k, sit), x, y, .06, rnd.uniform(0, TAU) if rz is None else rz, 1.35)
    for x, y, a in along(spine, 110, 0, .55) + [q for w in walks for q in along(w, 3, 0, .3)] + along(drive, 30, 0, .8): person(x, y, a)
    for cx, cy, r_, n_ in ((-76, 18, 9, 34), (40, 10, 9, 26), (TX, TY, 3.6, 9), (-58, -2, 3, 8), (RX, RY, 5, 0), (80, 1, 20, 0)):
        for q in range(n_): a = rnd.uniform(0, TAU); d = r_ * math.sqrt(rnd.random()) if r_ > 4 else r_ * rnd.uniform(.75, 1.1); person(cx + math.cos(a) * d, cy + math.sin(a) * d * .8, None, r_ > 4 and q % 3 > 0)
    # ---- the avenues: cabs on them, and what stands along them
    for k in range(26): cab(-130 + k * 10.6 + rnd.uniform(-2, 2), -37.6 - (k % 2) * 1.4, 0 if k % 2 else PI, '#f2c21c' if k % 3 else ('#fbf3e4', '#3a3d46', '#d2463a')[k % 9 // 3])
    for k in range(18): cab(-128 + k * 15.4 + rnd.uniform(-3, 3), 37.6 + (k % 2) * 1.4, 0 if k % 2 else PI, '#f2c21c' if k % 2 else '#3a6f9a')
    Z0 = -.1; cols = ('#c9b89c', '#b8a48c', '#d2bc94', '#a8705a', '#c9a882', '#b0644a', '#d8c2a0', '#8f9aa8', '#c9a56e', '#b8946c')
    x = -138.
    while x < 138:                                                                                        # Central Park West: apartment houses, the twin-towered ones among them, the museum
        w = rnd.uniform(9, 15); h = rnd.uniform(12, 24); cx = x + w / 2
        if abs(cx - 6) < 14: flats(b, cx, 45.5, Z0, w, 8, 9, '#b0644a', rnd, lit=.3, trim='#e2d8c2'); b.lathe(ti(COPPER), cx, 45.5, Z0 + 9.7, [(2.4, 0), (1.6, 1.6), (0, 2.6)], 8)                     # the Natural History museum
        elif int(cx / 28) % 2 == 0 and h > 16:
            flats(b, cx, 45.5, Z0, w, 8, h, cols[int(cx) % 10], rnd, lit=.35)
            for sx in (-1, 1): b.box(sc(cols[int(cx) % 10]), cx + sx * (w / 2 - 2), 45.5, Z0 + h, 3.4, 4.4, 8); b.lathe(ti(COPPER), cx + sx * (w / 2 - 2), 45.5, Z0 + h + 8, [(1.9, 0), (1.2, 1.4), (.2, 2.4), (0, 3.6)], 8)
        else: flats(b, cx, 45.5, Z0, w, 8, h, cols[int(cx * 3) % 10], rnd, lit=.35, crown='tank' if h < 18 else None)
        x += w + .6
    for i, (cx, w, h, c) in enumerate(((-36, 5, 54, '#9fb4c4'), (-28, 9, 34, '#c9b89c'), (-17, 6, 66, '#b8c8d4'), (-8, 10, 28, '#d2bc94'), (2, 5, 60, '#8fa4b8'), (10, 9, 38, '#c9a882'), (20, 7, 46, '#a8b8c4'), (30, 9, 26, '#b8a48c'))):                  # 59th Street: the towers of Midtown
        b.box(sc(c), XS - 9.5, cx, Z0, 8, w, h); [b.box(M('glass', '#f6d890') if rnd.random() < .35 else M('glassd', '#7f95a8'), XS - 9.5 - 2.6 + q * 2.6, cx - w / 2 - .05, Z0 + 3 + j * 3.2, 1.3, .2, 1.8) for q in range(3) for j in range(int(h / 3.2) - 1)]
        b.box(sc(shade(c, .9)), XS - 9.5, cx, Z0 + h, 4.4, w * .5, h * .12); [b.box(M('glass', '#f6d890') if rnd.random() < .35 else M('glassd', '#7f95a8'), XS - 5.45, cx - w / 2 + (q + .5) * w / 3, Z0 + 3 + j * 3.2, .2, w / 3 * .5, 1.8) for q in range(3) for j in range(int(h / 3.2) - 1)]
    b.box(sc('#e2d8c2'), XS - 9.5, -31, Z0, 8, 8, 20); b.frustum(ti(COPPER), XS - 9.5, -31, Z0 + 20, 8.4, 8.4, 5, 3, 3); [b.lathe(ti(COPPER), XS - 9.5 + sx * 3.4, -31 + sy * 3.4, Z0 + 20, [(1, 0), (.7, 2), (0, 4)], 6) for sx in (-1, 1) for sy in (-1, 1)]       # the Plaza
    for i, (cx, w, h, c) in enumerate(((-30, 12, 10, '#b0644a'), (-17, 11, 14, '#c9b89c'), (-5, 10, 9, '#a8705a'), (7, 12, 12, '#d2bc94'), (20, 11, 8, '#b8946c'), (31, 9, 13, '#c9a882'))):                                                              # 110th Street
        b.box(sc(c), XN + 9.5, cx, Z0, 8, w, h); b.box(sc(shade(c, 1.1)), XN + 9.5, cx, Z0 + h, 8.6, w + .5, .5); [b.box(M('glass', '#f6d890') if rnd.random() < .35 else M('glassd', '#7f95a8'), XN + 5.45, cx - w / 2 + (q + .5) * w / 4, Z0 + 2.4 + j * 3., .2, w / 4 * .5, 1.6) for q in range(4) for j in range(int(h / 3.) - 1)]
    b.done('room')
    # ---- what moves (the page moves it): runners and carriages round the drive, cabs down Fifth Avenue, kites over Sheep Meadow
    for i in range(14): pb = Build(); peg(i * 3 + 1)(pb); o = pb.done('jog%d' % i, (drive[0][0], drive[0][1], .08)); o.scale = (1.35, 1.35, 1.35)
    for i in range(3): cb = Build(); carriage(cb, ('#fbf3e4', '#d2463a', '#3a6f9a')[i]); cb.done('cart%d' % i, (drive[3][0], drive[3][1], .08))
    for i in range(7): cb = Build(); cabmake(('#f2c21c', '#f2c21c', '#3a3d46', '#f2c21c', '#fbf3e4', '#f2c21c', '#d2463a')[i])(cb); cb.done('cab%d' % i, (-130 + i * 38, -40.7, 0))
    for i in range(4): kb = Build(); kite(kb, *(('#e8584a', '#f2c21c'), ('#4a86c8', '#ffffff'), ('#8a6ac8', '#e89ac0'), ('#5aa868', '#f2c21c'))[i]); kb.done('kite%d' % i, (-82 + i * 4.2, 13 + (i * 5) % 9, 7.5 + i * .9))
    DATA['drive'] = drive
    # ---- where the two can go, south to north. `game` is the scene a place opens.
    DATA['spine'] = spine
    DATA['spots'] = [dict(id='pond', name='The Pond', at=[-121, -25.6], see=[-122, -19, 8]), dict(id='rink', name='Wollman Rink', at=[RX, RY - 5.6], see=[RX, RY, 8], ), dict(id='ride', name='The Carousel', at=[CXX, CYY - 5.4], see=[CXX, CYY, 5]),
                     dict(id='sheep', name='Sheep Meadow', at=[-78, 7.4], see=[-76, 18, 11]), dict(id='walk', name='The Mall', at=[-69.5, -3.2], see=[-58, -2, 10], game='garden'), dict(id='fountain', name='Bethesda Terrace', at=[TX + .4, TY - 5.2], see=[TX, TY, 5]),
                     dict(id='hill', name='Pilgrim Hill', at=[-37, -31.4], see=[-37, -15, 5], game='sled'), dict(id='lake', name='The Lake', at=[-21, 2.4], see=[-18, 13, 12], game='lake'), dict(id='sail', name='Conservatory Water', at=[-24, -17.6], see=[-24, -23, 6.5]), dict(id='castle', name='Belvedere Castle', at=[VX - .6, VY - 5.2], see=[VX, VY, 5]),
                     dict(id='lawn', name='The Great Lawn', at=[40, -1.5], see=[40, 10, 11]), dict(id='met', name='The Met', at=[41, -22.4], see=[MX, MY, 11]), dict(id='res', name='The Reservoir', at=[72, -19.4], see=[80, 1, 22]),
                     dict(id='garden', name='Conservatory Garden', at=[GX, GY + 6.4], see=[GX, GY, 6]), dict(id='meer', name='Harlem Meer', at=[126, -6.6], see=[127, -17, 10])]
    DATA['gather'] = 500
    camera((0, 0, 3), ph=.92, th=0, w=292, h=96, lim={'d': [.06, 1.25], 'th': .5, 'ph': [.5, 1.3]})
    light(bg='#8fc2ee', bg2='#f2ead8', sky='#eef6ff', ground='#b4c498', fill=.66, sun='#ffe6ba', key=1.2, from_=(-.55, -.5, .6), lamps=0)
