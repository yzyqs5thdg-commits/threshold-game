"""Central Park, a year of it, as one long strip to walk: the path along the front with a low fence behind it, the meadow, the trees,
the far treeline and the buildings beyond. Spring blossom at one end; the lake, its white bridge and its rowing boats; autumn tables and
leaves; snow, sleds and lit lamps at the other end. The thirteen things that each hold a picture are objects of their own.

The ground is sculpted (it rolls, dips to the lake and climbs the sledding hill) and the page colours it by the time of year. Every tree
has its boughs, twigs and leaves; there are a dozen of them, and the rest of the park is those same trees stood elsewhere, turned and
scaled. The static part is cut into lengths ('park0', 'park1', …) so that only the stretch in view is drawn."""
from roomkit import *
from mathutils import noise

POS = .055                                                     # how far a distance along the painted walk is in the model
TOTAL, ZONE, LX0, LX1 = 6500, 1700, 1860, 2800
def X(px): return (px - TOTAL / 2) * POS
MARKS = (('dusk', 260, 'pink'), ('pink', 560, 'pink2'), ('white', 860, 'white'), ('park', 1160, 'bench'), ('lake', 1960, 'boat'), ('rock', 2520, 'rock'), ('flowers', 2980, 'bed'), ('tarot', 3620, 'cards'),
         ('story', 3960, 'wine'), ('bench', 4300, 'plaque'), ('autumn', 4640, 'leaves'), ('sleds', 5500, 'sleds'), ('snow', 5950, 'snow'))
PY0, PY1, FY = -11.5, -3.5, -2.6                               # the path: its front and back edges; and where the fence runs
W = TOTAL * POS; XA, XB = -W / 2 - 30, W / 2 + 30; CH = 46.    # the strip, with something beyond each end; and how long a length of it is
LC, LW, LY, WATER = (X(LX0) + X(LX1)) / 2, X(LX1) - X(LX0), 19., -.6
HX = X(5520); BM = (X(2190) + X(2590)) / 2                      # the sledding hill; the middle of the bridge, where the lake narrows
GRASS = [M('grass', c) for c in ('#7fb05a', '#9ad070', '#86bc5e', '#a8dc7c')]   # the page turns these with the year: the first is the ground itself
put = lambda bb, name, x=0, y=0, z=0, **a: bb.done(name, (x, y, z), a or None)
fbm = lambda x, y, z=0., o=4: noise.fractal(Vector((x, y, z)), 1.0, 2.0, o)
def ss(a, b, v): t = max(0., min(1., (v - a) / (b - a))); return t * t * (3 - 2 * t)

def season(px):
    u = max(0, min(3.999, px / ZONE)); i = int(u); f = u - i; t = 0 if f < .78 else (f - .78) / .22; t = t * t * (3 - 2 * t); return min(3, i + t)
def when(x): return season((x - X(0)) / POS)
def lake_r(x, y):
    """Under 1 inside the lake, 1 at its shore."""
    k = ss(15.5, 20.5, y); u = (x - LC - (BM - LC) * k) / (LW / 2 - 2 - 14.5 * k); v = (y - LY) / 11.8; return (abs(u) ** 2.6 + abs(v) ** 2.6) ** (1 / 2.6) + .05 * math.sin(x * .31) + .04 * math.sin(y * .5 + x * .13)
def ground(x, y):
    """How high the ground is: level on the path, falling away in front of it, rolling behind it; the lake's basin; the sledding hill."""
    if PY0 <= y <= PY1: return 0.
    if y < PY0: d = PY0 - y; return -ss(0, 34, d) * 2.4 + ss(1, 8, d) * .3 * fbm(x * .05, y * .05, 4.)
    d = y - PY1; g = ss(6, 26, d) * (1.2 + 1.5 * fbm(x * .018, y * .03, 2.)) + ss(1.5, 8, d) * .2 * fbm(x * .11, y * .11, 7.) + ss(24, 60, d) * 2.5
    g += 7.5 * math.exp(-((x - HX) / 21) ** 2 - ((y - 27) / 13) ** 2) + 5 * math.exp(-((x - HX - 27) / 16) ** 2 - ((y - 35) / 11) ** 2)
    r = lake_r(x, y)
    if r < 1.4: k = ss(1.4, 1.02, r); g = g * (1 - k) + k * (WATER + .28)
    if r < 1.02: g = WATER + .28 - 2.3 * ss(1.02, .6, r)
    return g

def ptable(b):
    b.box(pk('#7a5c44'), 0, 0, 5.2, 11, 5, .5, bev=.1, seg=1)
    for sy in (-1, 1): b.box(pk('#6e5440'), 0, sy * 4.2, 3, 13, 1.8, .4, bev=.08, seg=1)
    for sx in (-1, 1): b.tube(pk('#5a4434'), [(sx * 4, -4.6, 0), (sx * 3, 0, 5.2), (sx * 4, 4.6, 0)], .3, 4)
def fallen(b, rnd, m, x, y, z, L, w=.5):
    """A leaf (or a petal) lying where it fell, a little curled."""
    a = rnd.uniform(0, TAU); c, s = math.cos(a), math.sin(a); k = rnd.uniform(.05, .22) * L
    b.raw(m, [(x - c * L / 2, y - s * L / 2, z), (x - s * L * w / 2, y + c * L * w / 2, z + k), (x + c * L / 2, y + s * L / 2, z + k * .4), (x + s * L * w / 2, y - c * L * w / 2, z + k)], [(0, 1, 2), (0, 2, 3)])
def daisy(b, rnd, x, y, z, col, h=1.3):
    """A flower in the grass: a stalk, a ring of petals turned up to the light, an eye."""
    b.raw(GRASS[1], [(x - .05, y, z), (x + .05, y, z), (x, y, z + h)], [(0, 1, 2)]); t = rnd.uniform(-.3, .3); r = rnd.uniform(.26, .36)
    b.raw(pl(col), [(x, y - .04, z + h)] + [(x + math.cos(i * TAU / 6) * r, y + math.sin(i * TAU / 6) * r * .8 - .04, z + h + .1 + math.cos(i * TAU / 6) * t * r) for i in range(6)], [(0, i + 1, (i + 1) % 6 + 1) for i in range(6)])
    b.raw(pl('#f2c21c'), [(x - .09, y - .1, z + h + .08), (x + .09, y - .1, z + h + .08), (x, y - .1, z + h + .22)], [(0, 1, 2)])

# the trees that are modelled (the rest are these again): name -> how to make it
SNOW = pl('#fdfeff')
TREES = {
    'cherry':  lambda b, r: tree3(b, r, 27, ('#f6b0c8', '#f2a0bc', '#fbd0dc', '#fde4ea', '#ee8aae'), '#4a3a34', 'blossom', extra=('#9a7a4a', '#b8a060'), spread=1.15),
    'cherry2': lambda b, r: tree3(b, r, 25, ('#f8bccf', '#fbd6e0', '#f4a6c0', '#fdeaf0'), '#4a3a34', 'blossom', extra=('#9a7a4a',), spread=1.25),
    'white':   lambda b, r: tree3(b, r, 27, ('#fbfbf2', '#f4f4e6', '#ffffff', '#f6eef0', '#eef0dc'), '#4a3a34', 'blossom', extra=('#a8c070', '#8fb060'), spread=1.15),
    'young':   lambda b, r: tree3(b, r, 28, ('#a6cc72', '#8fc060', '#c2dc8a', '#9cc668'), '#5b4a3c', size=.9),
    'oak':     lambda b, r: tree3(b, r, 30, ('#3f7a40', '#4f8a48', '#5a9650', '#356c3a'), '#54443a', spread=1.1),
    'maple':   lambda b, r: tree3(b, r, 28, ('#6fa84e', '#7fb05a', '#5f9a4a', '#8fbc62'), '#5b4a3c'),
    'gold':    lambda b, r: tree3(b, r, 28, ('#e8b840', '#d9953a', '#e8c860', '#c98a32'), '#4e4038', dens=.85),
    'russet':  lambda b, r: tree3(b, r, 29, ('#c8502c', '#b9602e', '#d9703a', '#a8482a', '#d9953a'), '#4e4038', dens=.85, spread=1.1),
    'bare':    lambda b, r: tree3(b, r, 27, (), '#4a3e3a', 'bare', snow=SNOW),
    'bare2':   lambda b, r: tree3(b, r, 29, (), '#4a3e3a', 'bare', snow=SNOW, spread=1.2),
    # the far treeline: fewer, larger leaves, no finer than can be seen from the path
    'f_pink':  lambda b, r: tree3(b, r, 27, ('#f4c0d0', '#fbe4ea', '#f6b0c8'), '#5a4a44', 'blossom', dens=.75, size=1.5, fine=False),
    'f_fresh': lambda b, r: tree3(b, r, 27, ('#9cc47a', '#b6d68a', '#8ab868'), '#5a4a44', dens=1.25, size=1.45, fine=False),
    'f_green': lambda b, r: tree3(b, r, 27, ('#3f7a40', '#4f8a48', '#6fa85a', '#2f6a3c'), '#5a4a44', dens=1.25, size=1.45, fine=False),
    'f_gold':  lambda b, r: tree3(b, r, 27, ('#d9953a', '#b9602e', '#e8c860', '#8a7a3c'), '#5a4a44', dens=1.1, size=1.45, fine=False),
    'f_bare':  lambda b, r: tree3(b, r, 27, (), '#6a6068', 'bare', snow=pl('#e9eef4'), fine=False),
    's_spring': lambda b, r: shrub(b, r, 3.1, ('#7fb05a', '#8cc064', '#6fa050'), ('#f6b0c8', '#fbfbf2', '#e8709c')),
    's_summer': lambda b, r: shrub(b, r, 3.3, ('#4f8a40', '#5f9a4a', '#437a3a'), ('#f2cf62', '#f6dc8a')),
    's_autumn': lambda b, r: shrub(b, r, 3.1, ('#c66c32', '#d9953a', '#8f7a3c', '#a8582c'), dens=.8),
}
LIB = {}
def stand(key, name, x, y, z, rz=0., s=1., sz=1., anim=None):
    """Stand one of the trees somewhere. The first of each kind is modelled; after that it is the same model again."""
    if key in LIB: return inst(LIB[key], name, (x, y, z), rz, s, sz, anim)
    b = Build(); TREES[key](b, random.Random(sum(map(ord, key)) * 7 + 3)); ob = LIB[key] = b.done(name, (x, y, z), anim); ob.rotation_euler = (0, 0, rz); ob.scale = (s, s, s * sz); return ob

def build():
    random.seed(1857); rnd = random.Random(42); begin(W, 60, 44); LIB.clear(); x0 = -W / 2
    NCH = int(math.ceil((XB - XA) / CH)); chunk = [Build() for _ in range(NCH)]; C = lambda x: chunk[max(0, min(NCH - 1, int((x - XA) / CH)))]
    lx0, lx1 = X(LX0), X(LX1); marks = [X(px) for _, px, _ in MARKS]
    # ---- the ground: the verge in front, the path, the meadow behind (each length of the strip has its own piece)
    ys_back = [PY1, FY, -1., 1., 3., 5.] + [5 + 1.5 * i for i in range(1, 19)] + [35., 38., 42., 47., 53., 62.]; ys_front = [PY0 - d for d in (0., 1.2, 3., 6., 10., 16., 24., 34., 40.)][::-1]
    PATH = pv('#a8a2a0'); KERB = st('#8f8a86')
    for k, b in enumerate(chunk):
        xa = XA + k * CH; nx = 20; xs = [xa + CH * i / nx for i in range(nx + 1)]
        for ys in (ys_front, ys_back):
            V = [(x, y, ground(x, y)) for y in ys for x in xs]; n = nx + 1; b.raw(GRASS[0], V, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(nx)])
        b.raw(PATH, [(xa, PY0, 0), (xa + CH, PY0, 0), (xa + CH, PY1, 0), (xa, PY1, 0)], [(0, 1, 2, 3)])
        for y in (PY0 - .12, PY1 + .12): b.box(KERB, xa + CH / 2, y, -.3, CH, .5, .46)
    # ---- grass: thick along the edges of the path and round the foot of things, thinner over the meadow; flowers in it while it is warm
    def tuft(x, y, h=1.2, n=6, r=.5):
        s = when(x)
        if s > 2.55 or (PY0 - .4 < y < PY1 + .4) or lake_r(x, y) < 1.03: return
        blades(C(x), rnd, GRASS[1:], x, y, ground(x, y), n if s < 1.8 else max(3, n - 2), h * (1 if s < 1.8 else .8), r)
    x = XA
    while x < XB:
        tuft(x + rnd.uniform(-.3, .3), PY1 + rnd.uniform(.4, .8), 1.2, 8); tuft(x + rnd.uniform(-.3, .3), PY0 - rnd.uniform(.5, 1.1), 1.3, 9); tuft(x + rnd.uniform(-.3, .3), PY0 - rnd.uniform(1.1, 3.2), 1.15, 7, .7); tuft(x + rnd.uniform(-.4, .4), FY + rnd.uniform(.3, 2.4), 1.1, 6); x += rnd.uniform(.4, .7)
    for _ in range(5200):
        x = rnd.uniform(XA, XB); y = rnd.choice((rnd.uniform(-1, 9), rnd.uniform(-1, 32), rnd.uniform(PY0 - 14, PY0 - 2), rnd.uniform(PY0 - 26, PY0 - 2))); tuft(x, y, rnd.uniform(.8, 1.3), 6, .8)
    for _ in range(520):
        x = rnd.uniform(XA, XB); y = rnd.choice((rnd.uniform(-.5, 14), rnd.uniform(PY0 - 9, PY0 - 1.5))); s = when(x)
        if s < 1.75 and lake_r(x, y) > 1.06: daisy(C(x), rnd, x, y, ground(x, y), rnd.choice(('#ffffff', '#ffffff', '#f6d24a', '#f6b0c8') if s < .8 else ('#ffffff', '#f6d24a', '#f6d24a', '#c8a0e8')), rnd.uniform(1., 1.5))
    # ---- the low fence behind the path
    fm = mt('#26302c')
    for k, b in enumerate(chunk):
        for z in (.9, 1.9): b.tube(fm, [(XA + k * CH, FY, z), (XA + (k + 1) * CH, FY, z)], .08, 4, joint=False)
    for i in range(int((XB - XA) / 3.5) + 1): px = XA + i * 3.5; b = C(px); b.box(fm, px, FY, -.3, .16, .16, 2.5); b.frustum(fm, px, FY, 2.2, .26, .26, .4, 0, 0)
    # ---- the lake: its water (the page makes it shine), stones and reeds along the shore, the white bridge, lily pads
    lk = Build(); n = 24; lk.raw(wa('#4f96a8'), [(lx0 - 2 + (LW + 4) * i / n, LY - 14 + 28 * j / 8, WATER) for j in range(9) for i in range(n + 1)], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(8) for i in range(n)]); lk.done('lake')
    for k in range(150):
        a = rnd.uniform(0, TAU); x, y = LC + math.cos(a) * LW * .5, LY + math.sin(a) * 12.5
        for _ in range(24):                                       # walk in (or out) to the water's edge
            g = ground(x, y) - WATER; x += (LC - x) * .012 * (1 if g > .16 else -1); y += (LY - y) * .012 * (1 if g > .16 else -1)
        b = C(x); z = ground(x, y)
        if k % 3: r = rnd.uniform(.35, 1.); b.ball(st(rnd.choice(('#8a8680', '#7a7672', '#9a958c', '#6e6a66'))), x, y, z - r * .2, r, rnd.uniform(.45, .7), sub=1, sx=rnd.uniform(.8, 1.3))
        elif y < LY + 9 or k % 2:
            for q in range(rnd.randint(5, 9)):
                rx, ry = x + rnd.uniform(-.9, .9), y + rnd.uniform(-.6, .6); hgt = rnd.uniform(2.4, 4.6); lean = rnd.uniform(-.5, .5); b.raw(GRASS[1 + q % 3], [(rx - .09, ry, z - .3), (rx + .09, ry, z - .3), (rx + lean, ry + rnd.uniform(-.2, .2), z + hgt)], [(0, 1, 2)])
                if q % 3 == 0: b.cyl(pk('#6a4a32'), rx + lean * .8, ry, z + hgt * .78, .13, .9, seg=5)
    bx0, bx1 = X(2190), X(2590); bm = (bx0 + bx1) / 2; bw = bx1 - bx0; wh = pl('#f4f1e6'); b = C(bm)
    b.prism(wh, arc(bm, 1.2, bw / 2, PI, 0, 18, ry=5.2) + arc(bm, .4, bw / 2 - 1.2, 0, PI, 18, ry=3.6), 21, 3.4)
    for y in (21, 24.4):
        b.tube(wh, [(x, y, z) for x, z in arc(bm, 3.2, bw / 2, PI, 0, 16, ry=5.4)], .16, 5, joint=False); b.tube(wh, [(x, y, z) for x, z in arc(bm, 1.5, bw / 2, PI, 0, 16, ry=5.25)], .1, 4, joint=False)
        for i in range(33): px_, pz = arc(bm, 1.2, bw / 2, PI, 0, 32, ry=5.2)[i]; b.box(wh, px_, y, pz, .22 if i % 4 == 0 else .1, .22 if i % 4 == 0 else .1, 2.1)
        for sx in (-1, 1): b.box(wh, bm + sx * bw / 2, y, ground(bm + sx * bw / 2, y) - .3, .7, .7, 3.6, bev=.1, seg=1); b.ball(wh, bm + sx * bw / 2, y, ground(bm + sx * bw / 2, y) + 3.5, .46, sub=1)
    for k in range(16):
        x, y = LC + rnd.uniform(-LW / 2 + 9, LW / 2 - 9), rnd.uniform(9.5, 17); r = rnd.uniform(.5, .95); a = rnd.uniform(0, TAU); b = C(x)
        b.raw(lf(('#5f9a50', '#6fa858')[k % 2]), [(x, y, WATER + .06)] + [(x + math.cos(a + i * TAU * .93 / 9) * r, y + math.sin(a + i * TAU * .93 / 9) * r, WATER + .07) for i in range(10)], [(0, i + 1, i + 2) for i in range(9)])
        if k % 4 == 0:
            for i in range(7): pa = i * TAU / 7; b.raw(pl(('#fbe4ea', '#ffffff')[i % 2]), [(x, y, WATER + .12), (x + math.cos(pa - .35) * .3, y + math.sin(pa - .35) * .3, WATER + .34), (x + math.cos(pa) * .52, y + math.sin(pa) * .52, WATER + .5), (x + math.cos(pa + .35) * .3, y + math.sin(pa + .35) * .3, WATER + .34)], [(0, 1, 2, 3)])
            b.ball(pl('#f2c21c'), x, y, WATER + .26, .14, sub=1)
    # ---- trees along the meadow: blossom, summer green, autumn gold, bare under snow
    x = x0 + 6; k = 0
    while x < W / 2 + 12:
        s = when(x); y = random.uniform(4, 13); sc = random.uniform(.9, 1.2); k += 1
        if not (lx0 - 7 < x < lx1 + 7) and all(abs(x - m) > 7.5 for m in marks):
            key = ('cherry', 'white', 'young', 'cherry2')[k % 4] if s < .6 else ('oak', 'maple')[k % 2] if s < 1.6 else ('gold', 'russet')[k % 2] if s < 2.6 else ('bare', 'bare2')[k % 2]
            stand(key, 'tree%d' % k, x, y, ground(x, y), random.uniform(0, TAU), sc, random.uniform(.92, 1.08))
            for q in range(9): a = q * TAU / 9; tuft(x + math.cos(a) * 1.9 * sc, y + math.sin(a) * 1.9 * sc, 1.5, 6)
        x += random.uniform(10, 15)
    # ---- the far treeline, and the city beyond it
    for row, (ya, yb, sa, sb, step) in enumerate(((41, 49, 1.25, 1.6, 12.5), (55, 62, 1.7, 2.15, 15.))):
        x = XA - 4 + row * 6; k = row
        while x < XB + 4:
            s = when(x); y = random.uniform(ya, yb); k += 1; key = ('f_pink', 'f_fresh', 'f_fresh')[k % 3] if s < .6 else 'f_green' if s < 1.6 else 'f_gold' if s < 2.6 else 'f_bare'
            stand(key, 'far%d_%d' % (row, k), x, y, ground(x, y) - .5, random.uniform(0, TAU), random.uniform(sa, sb), random.uniform(.9, 1.1)); x += step * random.uniform(.85, 1.15)
    x = x0 - 50
    while x < W / 2 + 50:
        bw_ = random.uniform(8, 17); bh = 24 + random.random() ** 2 * 30; c = ('#bccbe0', '#c8d6e8', '#b2c2da')[int(x) % 3]; b = C(x); b.box(pl(c), x + bw_ / 2, 74, 0, bw_, 8, bh)
        if random.random() < .6: t2 = random.uniform(4, 9); b.box(pl(shade(c, .96)), x + bw_ / 2, 74, bh, bw_ * .62, 6, t2); b.box(pl(shade(c, .9)), x + bw_ / 2, 74, bh + t2, bw_ * .16, 2, random.uniform(2, 6))
        else: b.cyl(pk('#9a8a7a'), x + bw_ * .3, 73, bh + .8, 1.3, 2.2, seg=8); b.lathe(pk('#8a7a6a'), x + bw_ * .3, 73, bh + 3, [(1.45, 0), (0, 1.1)], 8)
        for j in range(int(bh / 5.5) - 2):
            for i in range(int(bw_ / 2.6)):
                lit = random.random() < (.5 if (x - x0) / POS > 4400 else .1); b.box(gw('#ffe096') if lit else pl(shade(c, .86)), x + 1.5 + i * 2.6, 69.9, 12 + j * 5.5, 1, .1, 1.7)
        x += bw_ + random.uniform(.4, 3)
    tx = X(2330); b = C(tx); b.box(pl('#aebfd8'), tx, 72, 0, 22, 9, 36)                                    # the pair of towers over the lake
    for sx in (-1, 1): b.box(pl('#aebfd8'), tx + sx * 7, 72, 36, 6, 6, 15); b.frustum(pl('#9fb2ce'), tx + sx * 7, 72, 51, 6, 6, 6, 1.2, 1.2)
    # ---- lamps and benches along the path
    for px in range(400, TOTAL, 960):
        if all(abs(px - m) > 90 for _, m, _ in MARKS):
            with C(X(px)).at(X(px), FY + 1.6, 0, s=2.5) as b: lamp(b, 0, 0, 0, 9.5, '#26302c')
    for px in range(720, TOTAL, 860):
        if all(abs(px - m) > 130 for _, m, _ in MARKS):
            with C(X(px)).at(X(px), FY + 2.4, 0, s=2.3) as b: bench(b, 0, 0, 0, col='#3f6048')
    # ---- what has fallen, on the path and on the grass by it, and what is falling: petals, leaves, snow
    for k in range(1500):
        px = random.uniform(0, TOTAL); s = season(px); x = X(px); y = random.uniform(PY0 - 5, PY1 + 9) if k % 3 else random.uniform(PY0 + .4, PY1 - .4); z = ground(x, y) + .05
        if s < .7: fallen(C(x), rnd, pl(('#f6b0c8', '#fde4ea', '#fbfbf2')[k % 3]), x, y, z, rnd.uniform(.35, .55), .8)
        elif 1.6 < s < 2.7: fallen(C(x), rnd, pl(('#d9a53a', '#c66c32', '#e8c860', '#a8482a')[k % 4]), x, y, z, rnd.uniform(.7, 1.15), .55)
    for px in range(120, 1500, 230): C(X(px)).fx('petal', X(px), 4, 24, r=7, n=.55)
    for px in range(3500, 4600, 220): C(X(px)).fx('leaf', X(px), 4, 24, r=7, n=1.4)
    for px in range(5200, 6500, 150): C(X(px)).fx('petal', X(px), -2, 26, r=9, n=.9, c=[1, 1, 1], s=.9)
    # ---- bushes along the front of the path; under snow they are only mounds
    for k in range(34):
        x = x0 + 4 + k * (W - 8) / 33 + random.uniform(-3, 3); s = when(x); y = random.uniform(-17.5, -14.6); sc_ = random.uniform(.85, 1.25); z = ground(x, y)
        if s < 2.6: stand('s_spring' if s < .7 else 's_summer' if s < 1.6 else 's_autumn', 'bush%d' % k, x, y, z, random.uniform(0, TAU), sc_)
        else: C(x).ball(pl('#ffffff'), x, y, z - .6, 2.9 * sc_, .5, sub=2); C(x).ball(pl('#f1f5fa'), x + 2.2, y + .6, z - .5, 1.8 * sc_, .5, sub=2)
        if s < 2.6:
            for q in range(7): a = q * TAU / 7; tuft(x + math.cos(a) * 1.4, y + math.sin(a) * 1.4, 1.4, 5)
    for k, b in enumerate(chunk): b.done('park%d' % k)
    # ---- the two rowing boats on the lake
    for i, (px, y) in enumerate(((2100, 13.5), (2500, 11.5))):
        o = Build(); o.prism(pk('#7a5c44'), [(-2.6, 1.1), (2.6, 1.1), (2, .1), (-2, .1)], -1.1, 2.2); o.box(pk('#93725a'), 0, 0, 1, 4.8, 2, .12)
        for sx in (-1.2, 1.2): o.box(pk('#6a4c38'), sx, 0, .6, .5, 2.1, .12)
        for sy in (-1, 1): o.tube(pk('#c9a67a'), [(.2, sy * 1.05, 1.15), (-1.6, sy * 2.9, .15)], .07, 4, joint=False); o.box(pk('#c9a67a'), -1.8, sy * 3.1, .08, .7, .34, .06, rot=sy * -.9)
        put(o, 'row%d' % i, X(px), y, WATER - .12, slide=[AX['x'], 5, .12], bob=[.1, 1.3, i * 2])
    # ---- the thirteen things that hold a picture, each with a spot above it for its token
    for mid, px, prop in MARKS:
        o = Build(); x = X(px); y = 4.5; top = 9; act = dict(tap='m:' + mid, tip='Look closer')
        if prop in ('pink', 'pink2', 'white'):
            stand({'pink': 'cherry', 'pink2': 'cherry2', 'white': 'white'}[prop], 'm_' + mid, x, y, ground(x, y), px * .7, 1.2 if prop == 'pink2' else 1.1, anim=dict(act, hop=0)); mark('t_' + mid, x, min(y, 1) - 1.2, 6.5); continue
        elif prop in ('bench', 'plaque'):
            y = FY + 2.6
            with o.at(0, 0, 0, s=2.6): bench(o, 0, 0, 0, col='#3f6048')
            if prop == 'plaque': o.box(mt('#d9dce2'), 0, 1.76, 5.4, 3, .1, .8); o.box(mt('#8f949c'), 0, 1.7, 5.7, 2.2, .04, .1); o.box(mt('#8f949c'), 0, 1.7, 5.5, 1.7, .04, .1)
            top = 10
        elif prop == 'boat':
            y = 2.2; o.prism(pk('#3f6048'), [(-5, 2.2), (5, 2.2), (4.2, .2), (2.6, 0), (-3, 0), (-4.5, .3)], -1.5, 3); o.box(pk('#c9a67a'), 0, 0, 2.2, 10, 3.2, .3); o.box(pk('#c9a67a'), -1.4, 0, 1.2, .5, 2.8, 1); o.box(pk('#c9a67a'), 1.6, 0, 1.2, .5, 2.8, 1)
            o.tube(pk('#c9a67a'), [(-1, -1.7, 2.4), (4.6, -3.6, .3)], .14, 4, joint=False); o.box(pk('#c9a67a'), 5, -3.74, .16, 1.4, .7, .12, rot=-.33); top = 8
        elif prop == 'rock':
            y = 2.6; top = 9
            for bx_, by_, r_, sz_, c_ in ((0, 0, 5.2, .8, '#7a7672'), (-2.8, .6, 3, .7, '#8a8680'), (3.4, -.4, 2.6, .6, '#6e6a66'), (1.2, -2.2, 1.5, .6, '#8a8680'), (-4.6, -1.2, 1.1, .6, '#7a7672')):
                bm_ = bmesh.new(); bmesh.ops.create_icosphere(bm_, subdivisions=3, radius=1)
                for v in bm_.verts: f = 1 + .22 * fbm(v.co.x * 1.4 + bx_, v.co.y * 1.4, v.co.z * 1.4 + r_, 3) + .08 * fbm(v.co.x * 5, v.co.y * 5, v.co.z * 5 + bx_); v.co = Vector((v.co.x * f * r_, v.co.y * f * r_ * .72, v.co.z * f * r_ * sz_))
                o._bm(bm_, st(c_), Matrix.Translation((bx_, by_, -.4)))
        elif prop == 'bed':
            o.box(pl('#4a3a2c'), 0, 0, -.2, 14, 4, .9, bev=.4, seg=2); r2 = random.Random(7)
            for k in range(70):
                fx_ = r2.uniform(-6.4, 6.4); fy_ = r2.uniform(-1.6, 1.6); fh = r2.uniform(1.8, 4.2); c_ = r2.choice(('#e85f9c', '#a886e0', '#f6b0c8', '#8f8fe8', '#c8324a', '#f2cf62'))
                o.tube(lf('#4f8a40'), [(fx_, fy_, .6), (fx_ + r2.uniform(-.3, .3), fy_, fh)], .06, 3, joint=False)
                for q in range(2): o.raw(lf('#5f9a4a'), [(fx_, fy_, .7 + q), (fx_ + (q * 2 - 1) * .7, fy_ + .12, 1.5 + q), (fx_ + (q * 2 - 1) * .9, fy_ - .12, 1.1 + q)], [(0, 1, 2)])
                for i in range(6): pa = i * TAU / 6 + fx_; o.raw(pl(c_), [(fx_, fy_, fh), (fx_ + math.cos(pa - .4) * .34, fy_ + math.sin(pa - .4) * .34, fh + .42), (fx_ + math.cos(pa) * .5, fy_ + math.sin(pa) * .5, fh + .62), (fx_ + math.cos(pa + .4) * .34, fy_ + math.sin(pa + .4) * .34, fh + .42)], [(0, 1, 2, 3)])
                o.ball(pl('#f2c21c' if c_ != '#f2cf62' else '#a8582c'), fx_, fy_, fh + .3, .16, sub=1)
            top = 9
        elif prop in ('cards', 'wine'):
            ptable(o)
            if prop == 'cards':
                for k in range(12): o.box(pl(('#2fa3a8', '#3fb8b8')[k % 2]), -3.6 + k * .62, -.6, 5.74 + k * .004, .6, .95, .03, rot=random.uniform(-.12, .12))
                o.frustum(pl('#f3ecd8'), 3.6, .6, 5.7, .8, .8, 1.5, 1.1, 1.1)
            else:
                for bx_, c1, c2 in ((-2, '#c9c23a', '#b9b02c'), (-.6, '#f0a03c', '#f08a2c')): o.cyl(cl('#f4f8f0'), bx_, .2, 5.7, .52, 2.8, seg=10); o.cyl(pl(c1), bx_, .2, 5.74, .46, 1.9, seg=10); o.cyl(pl(c2), bx_, .2, 8.5, .22, .9, seg=8); o.box(pl('#fbf6ea'), bx_, -.34, 6.2, .7, .06, .8)
                for bx_ in (1.8, 3.1): o.frustum(pl('#f3ecd8'), bx_, -.4, 5.7, .7, .7, 1.3, .95, .95)
            top = 11
        elif prop == 'leaves':
            with o.at(0, 0, 0, s=2.5): lamp(o, 0, 0, 0, 9.5, '#26302c')
            r2 = random.Random(11); o.ball(pl('#b9782e'), 3.6, 0, -.5, 3.1, .42, sub=2)
            for k in range(240): a = r2.uniform(0, TAU); d = math.sqrt(r2.random()) * 3.9; fallen(o, r2, pl(r2.choice(('#d9a53a', '#c66c32', '#e8c860', '#a8582c'))), 3.6 + math.cos(a) * d, math.sin(a) * d * .75, max(.05, 1.3 * (1 - (d / 3.3) ** 2)) + r2.uniform(0, .2), r2.uniform(.7, 1.1), .55)
            y = FY + 2; top = 13
        elif prop == 'sleds':
            for sx_, a in ((-1.4, -.24), (2, .2)):
                with o.at(sx_, 0, 2.6, ry=a, rx=-.12): o.ball(pl('#b82a22'), 0, 0, 0, 1.4, 2.1, sub=2, sy=.16); o.ball(pl('#e04a3a'), -.1, -.14, 0, 1.15, 2.2, sub=2, sy=.1); o.torus(pl('#f4ead6'), 0, -.1, 2.4, .5, .06, 10, 3, sweep=PI)
            o.ball(pl('#ffffff'), .3, 0, -.5, 4.6, .3, sub=2, sy=.6); top = 9
        else:
            o.ball(pl('#ffffff'), 0, 0, -.6, 5, .62, sub=3, sy=.7)
            for sx_, sy_, r_ in ((-4.6, -1, .8), (-3.2, -1.6, .6), (4.4, -1, .9), (5.4, -.4, .6), (3.2, -1.7, .5)): o.ball(pl('#ffffff'), sx_, sy_, r_ * .7, r_, sub=2)
            top = 8
        put(o, 'm_' + mid, x, y, ground(x, y) if y > PY1 else 0, hop=.5, **act); mark('t_' + mid, x, min(y, 1) - 1.2, top)
    DATA['year'] = dict(pos=POS, total=TOTAL, zone=ZONE, water=WATER, lake=[round(lx0 - 2, 2), round(lx1 + 2, 2), LY - 14, LY + 14])
    camera((0, -4, 13), ph=1.33, w=60, h=38, lim={'d': [.5, 1.5], 'th': .3, 'ph': [1.1, 1.5]})
    light(bg='#8fc8ee', bg2='#e9f4f2', sky='#f4faff', ground='#b9c8a0', fill=.74, sun='#fff4dc', key=1.05, lamps=0)
