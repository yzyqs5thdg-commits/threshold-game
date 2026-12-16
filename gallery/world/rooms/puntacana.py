"""Punta Cana: the beach in front of the hotel, looking out to sea. The sand is sculpted rather than laid flat (a berm, a
shelving shore, and a bottom that carries on under the water); coconut palms stand in it with every leaflet of every frond
modelled, a thatched sunshade with two loungers under it, and between the two nearest palms hang two lines of photographs,
pegged up like washing. The sea and the sky are not in the model: the page (puntacana.js) makes them, and is sent a table of
how high the sand is near the water so that the sea knows where its edge is.

Things are grouped by how the page treats them: 'sand' (its own surface, wet where the sea has been), 'crown0' to 'crown7'
(each palm's fronds, about the top of its trunk, so that they can move in the wind), a few things to tap, and 'room' for
everything else."""
from roomkit import *
import roomkit
from mathutils import noise

X0, X1, Y0, Y1 = -260., 260., -200., 230.
fbm = lambda x, y, z=0., o=4: noise.fractal(Vector((x, y, z)), 1.0, 2.0, o)                 # about -1 to 1
def ss(a, b, v): t = max(0., min(1., (v - a) / (b - a))); return t * t * (3 - 2 * t)
def edge(x): return 48 + 7 * math.sin(x * .016 + .8) + 3 * math.sin(x * .041 + 2.)          # where still water meets the sand
def ground(x, y):
    """How high the sand is: up the beach to a berm and soft dunes, and down under the sea."""
    d = edge(x) - y
    if d >= 0:
        k = ss(6, 42, d); return 6.6 * (1 - math.exp(-d / 46)) + k * (.75 * fbm(x * .022, y * .022, 3.) + .2 * fbm(x * .09, y * .09, 9.)) + .8 * ss(70, 160, d) * (1 + fbm(x * .03, y * .03, 5.))
    return -15 * (1 - math.exp(d / 95)) + ss(-10, -60, d) * (.5 * math.sin(d * .21 + x * .05) + .6 * fbm(x * .03, y * .03, 2.))

LEAVES = ('#4c8a36', '#5a9a3e', '#437a33')
TH = [M('thatch', c) for c in ('#bfa05e', '#a98a4c', '#cdb06e')]

def sweep(b, mats, pts, radii, seg=10):
    """A trunk: rings of the given radii along a line, each stretch between two rings in the next of the colours."""
    P = [Vector(p) for p in pts]; rings = []
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = t.cross(Vector((0, 1, 0))).normalized(); v = t.cross(u)
        rings.append([(p + (u * math.cos(a) + v * math.sin(a)) * radii[i])[:] for a in (k * TAU / seg for k in range(seg))])
    for i in range(len(P) - 1): b.raw(mats[i % len(mats)], rings[i] + rings[i + 1], [(k, (k + 1) % seg, seg + (k + 1) % seg, seg + k) for k in range(seg)])

def frond(c, rnd, a, e0, L, droop, col):
    """One frond: a stalk that leaves the crown at angle e0 above level and bends over under its own weight, and its leaflets in two rows."""
    H = Vector((math.cos(a), math.sin(a), 0)); S = Vector((-math.sin(a), math.cos(a), 0)); Z = Vector((0, 0, 1)); n = 12; pts = [Vector((0, 0, .4)) + H * .8]; T = []
    for k in range(n):
        s = (k + .5) / n; e = e0 - droop * s ** 1.4; t = H * math.cos(e) + Z * math.sin(e); T.append(t); pts.append(pts[-1] + t * (L / n))
    c.tube(pl('#8fa24c'), [p[:] for p in pts[:-1]], .2, 4, joint=False); m = 30
    for j in range(m):
        s = .1 + .9 * (j + .5) / m; f = s * n; k = min(n - 1, int(f)); p = pts[k].lerp(pts[k + 1], f - k); t = T[k]; up = t.cross(S)
        ln = 7.8 * math.sin(math.pi * (s * .82 + .1)) ** .7 * (L / 30) * rnd.uniform(.9, 1.05); w = .34 + .3 * math.sin(math.pi * s)
        for sd in (-1, 1):
            out = (S * sd * .8 + t * .45 + up * .28).normalized(); mid = p + out * ln * .5; tip = mid + (S * sd * .62 + t * .4 - Z * (.5 + .3 * rnd.random())).normalized() * ln * .5
            c.raw(col, [(p - t * w)[:], (p + t * w)[:], (mid + t * w * .8)[:], (mid - t * w * .8)[:], tip[:]], [(0, 1, 2, 3), (3, 2, 4)])

def palm(b, rnd, name, x, y, h, lean, rz, n=17, L=30., nuts=True):
    """A coconut palm: a ringed trunk that leans and straightens (in the builder's object), and its crown of fronds as an object of
    its own about the top of the trunk. Gives back a way to ask where the trunk is at a height."""
    z0 = ground(x, y) - 1; dx, dy = math.cos(rz), math.sin(rz); N = int(h / 1.3); spine, rad = [], []
    for i in range(N + 1):
        t = i / N; o = lean * h * (1 - (1 - t) ** 2.2); wob = .012 * h * math.sin(t * 5 + rz * 3)
        spine.append((x + dx * o - dy * wob, y + dy * o + dx * wob, z0 + (h + 1) * t)); rad.append(1.5 * (1 + .75 * math.exp(-t * 16)) * (1 - .34 * t) * (1.08 if i % 2 else 1.))
    sweep(b, (pl('#8d7b63'), pl('#827058')), spine, rad, 10); top = Vector(spine[-1])
    b.ball(pl('#7d8a4a'), top.x, top.y, top.z + .4, 2., 1.3, sub=2)
    if nuts:
        for k in range(rnd.randint(4, 7)): a = rnd.uniform(0, TAU); b.ball(pl(rnd.choice(('#6f9a3e', '#8aa040', '#a68a3c'))), top.x + math.cos(a) * 1.9, top.y + math.sin(a) * 1.9, top.z - 1.3 - rnd.uniform(0, 1.3), 1.25, 1.15, sub=2)
    c = Build()
    for i in range(n):
        u = i / (n - 1); a = i * 2.39996 + rnd.uniform(-.2, .2); e0 = 1.3 - 1.55 * u ** .85 + rnd.uniform(-.08, .08); Lf = L * (rnd.uniform(.82, 1.) if u > .12 else rnd.uniform(.5, .65))
        frond(c, rnd, a, e0, Lf, .75 + .75 * u + rnd.uniform(-.1, .1), lf(LEAVES[i % 3]) if u < .9 or rnd.random() < .5 else lf('#8f9443'))
    c.done(name, top[:])
    def where(z):
        i = max(0, min(N - 1, int((z - z0) / (h + 1) * N))); p, q = spine[i], spine[i + 1]; f = (z - p[2]) / (q[2] - p[2]); return (p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, rad[i])
    return where

def card(b, name, w, h, edge=.55):
    """A photograph on stiff white card, where the builder stands (facing the front): the page puts the picture on it."""
    b.box(pl('#f8f4ea'), 0, 0, -h / 2 - edge, w + 2 * edge, .16, h + 2 * edge); M_ = b.stack[-1]; rot = M_.to_3x3().normalized()
    for sx in (-1, 1): b.box(pk('#c9a26a'), sx * w * .27, -.02, h / 2 + edge - .55, .42, .5, 1.5); b.box(pl('#9aa0a8'), sx * w * .27, -.05, h / 2 + edge + .1, .5, .56, .16)
    DATA['frames'].append({'n': name, 'p': [round(v, 2) for v in ax3(M_ @ Vector((0, -.1, 0)))], 'u': [round(v, 4) for v in ax3(rot @ Vector((1, 0, 0)))], 'v': [round(v, 4) for v in ax3(rot @ Vector((0, 0, 1)))], 'w': w, 'h': h})

def line(b, rnd, pa, pb, z, items, drop=1.3):
    """A rope from one palm to the other at about height z, and the photographs pegged along it. items: (name, width, height)."""
    xa, ya, ra = pa(z); xb, yb, rb = pb(z); p0 = (xa + ra * .9, ya - .2, z); p1 = (xb - rb * .9, yb - .2, z); pts = sag(p0, p1, 16, drop)
    b.tube(pl('#d9c9a2'), pts, .13, 4, joint=False)
    for (px, py, pr) in ((xa, ya, ra), (xb, yb, rb)): b.torus(pl('#d9c9a2'), px, py, z, pr + .08, .14, 10, 4); b.torus(pl('#d9c9a2'), px, py, z - .3, pr + .1, .14, 10, 4)
    span = p1[0] - p0[0]; gap = (span - sum(w + 1.1 for _, w, _ in items)) / (len(items) + 1); x = p0[0] + gap
    for name, w, h in items:
        xc = x + (w + 1.1) / 2; u = (xc - p0[0]) / span * 16; i = min(15, int(u)); f = u - i; yc = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f; zc = pts[i][2] + (pts[i + 1][2] - pts[i][2]) * f
        with b.at(xc, yc - .25, zc - .85 - h / 2 - .55, ry=rnd.uniform(-.035, .035)): card(b, name, w, h)
        x += w + 1.1 + gap

def lounger(b, x, y, rz, towel):
    """A sun lounger of slatted wood with a cushion on it, its head raised, facing the sea."""
    wd, wdd = pk('#b98a5a'), pk('#8a6238')
    with b.at(x, y, ground(x, y) - .2, rz=rz):
        for sx in (-1, 1):
            b.box(wd, sx * 3.5, 2, 3.3, .55, 15, .8); [b.box(wdd, sx * 3.3, yy, 0, .7, .7, 3.4) for yy in (-4.6, 8.6)]
        for k in range(9): b.box(wd, 0, -4.6 + k * 1.7, 3.75, 7.4, 1.35, .3)
        b.box(pl('#fbf8ee'), 0, 2.6, 4.05, 6.6, 13.4, .95, bev=.3, seg=2)
        with b.at(0, -5.4, 3.6, rx=-.72):
            for sx in (-1, 1): b.box(wd, sx * 3.5, -4.6, 0, .55, 9.4, .8)
            for k in range(5): b.box(wd, 0, -1 - k * 1.7, .5, 7.4, 1.35, .3)
            b.box(pl('#fbf8ee'), 0, -4.4, .8, 6.6, 8.6, .95, bev=.3, seg=2)
            if towel: b.box(pl(towel), 0, -8.2, 1.7, 6.9, 2.6, .25, bev=.1, seg=1); b.box(pl(towel), 0, -9.5, -1.4, 6.9, .25, 3.4)
        for sx in (-1, 1): b.tube(wdd, [(sx * 3.5, -5.6, 3.3), (sx * 3.5, -9.4, .2)], .3, 5, joint=False)

def palapa(b, rnd, x, y, R=17., eave=19.5, top=30.):
    """A thatched sunshade: a post, ribs, and three skirts of palm thatch with their ragged ends hanging."""
    z0 = ground(x, y) - .8; wd = pk('#7a5a3c')
    with b.at(x, y, z0):
        sweep(b, (wd, pk('#6e5034')), [(.25 * math.sin(k * .8), .2 * math.cos(k * 1.1), k * (top + 2) / 12) for k in range(13)], [1.05 - k * .02 for k in range(13)], 9)
        for k in range(12):
            a = k * TAU / 12 + .13; ca, sa = math.cos(a), math.sin(a); b.tube(wd, [(ca * .6, sa * .6, top - .8), (ca * R * .98, sa * R * .98, eave + .5)], .27, 5, joint=False)
            if k % 3 == 0: b.tube(wd, [(ca * .8, sa * .8, eave - 5.5), (ca * R * .45, sa * R * .45, eave + (top - eave) * .52)], .24, 5, joint=False)
        b.torus(wd, 0, 0, eave + .6, R * .95, .24, 24, 4); b.torus(wd, 0, 0, eave + (top - eave) * .5, R * .5, .2, 16, 4)
        rise = top - eave
        for j, (r0, r1, za, zb) in enumerate(((R * 1.04, R * .6, eave - .9, eave + rise * .45), (R * .7, R * .3, eave + rise * .36, eave + rise * .78), (R * .38, .9, eave + rise * .7, top + .9))):
            m = TH[j % 3]; b.lathe(m, 0, 0, 0, [(r0, za), (r0 * .97, za + .7), (r1, zb)] + ([(0, zb + .5)] if j == 2 else []), 30)
            n = int(r0 * 13)
            for k in range(n):                                                               # the ends of the thatch, hanging ragged from each skirt
                a = k * TAU / n + rnd.uniform(-.02, .02); ca, sa = math.cos(a), math.sin(a); ln = rnd.uniform(1.2, 3.4); w = rnd.uniform(.16, .3); r = r0 * rnd.uniform(.985, 1.02)
                b.raw(TH[rnd.randrange(3)], [(ca * r + sa * w, sa * r - ca * w, za + .45), (ca * r - sa * w, sa * r + ca * w, za + .45), (ca * r * 1.02 - sa * w * .5, sa * r * 1.02 + ca * w * .5, za - ln), (ca * r * 1.02 + sa * w * .5, sa * r * 1.02 - ca * w * .5, za - ln)], [(0, 1, 2, 3)])
        b.cyl(TH[1], 0, 0, top + .8, 1.1, 2.2, r2=.7, seg=9); b.torus(pl('#d9c9a2'), 0, 0, top + 1.5, 1.05, .16, 9, 4)

def coconut(b, x, y, z, s=1.):
    """A green coconut, opened, with a straw."""
    b.ball(pl("#6aa446"), x, y, z + 1.4 * s, 1.5 * s, .97, sub=3); b.cyl(pl('#f4efe0'), x, y, z + 2.95 * s, .85 * s, .22 * s, seg=12); b.cyl(pl('#e9e2cc'), x, y, z + 3.05 * s, .6 * s, .14 * s, seg=12)
    b.tube(pl('#f2f0ea'), [(x + .1 * s, y, z + 2.6 * s), (x + .9 * s, y - .5 * s, z + 5.6 * s)], .13 * s, 5, joint=False)

def build():
    rnd = random.Random(73); begin(150, 130, 70); DATA['frames'] = []
    # ------------------------------------------------------------ the sand, and what the page needs to know of it
    s = Build(); nx, ny = 150, 112
    xs = [X1 * (1 if u >= 0 else -1) * abs(u) ** 1.3 for u in (2 * i / nx - 1 for i in range(nx + 1))]
    ys = [20 + (1 if u >= 0 else -1) * abs(u) ** 1.3 * (Y1 - 20 if u >= 0 else 20 - Y0) for u in (2 * j / ny - 1 for j in range(ny + 1))]
    s.raw(M('sand', '#efddb2'), [(x, y, ground(x, y)) for y in ys for x in xs], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)])
    s.done('sand')
    sx_, sy_, lo, hi = 261, 61, -6., 3.
    DATA['shore'] = dict(nx=sx_, ny=sy_, x0=X0, x1=X1, y0=-10., y1=110., lo=lo, hi=hi, h=[round(255 * max(0., min(1., (ground(X0 + (X1 - X0) * i / (sx_ - 1), -10 + 120 * j / (sy_ - 1)) - lo) / (hi - lo)))) for j in range(sy_) for i in range(sx_)])

    b = Build()
    # ------------------------------------------------------------ the palms: the two that carry the photographs, and the rest of the grove
    pa = palm(b, rnd, 'crown0', -25.5, 0, 62, .05, 2.6); pb = palm(b, rnd, 'crown1', 25.5, 1.5, 66, .045, .5)
    for k, (x, y, h, lean, rz) in enumerate(((-60, 26, 57, .3, 1.35), (-92, 2, 70, .1, 2.2), (63, 27, 54, .3, 1.8), (95, 6, 63, .12, .9), (-132, 16, 60, .22, 1.2), (136, 18, 58, .2, 2.1))):
        palm(b, rnd, f'crown{k + 2}', x, y, h, lean, rz, n=16)
    line(b, rnd, pa, pb, 46.5, (('friends', 8.7, 11.6), ('moon', 8.7, 11.6), ('toast', 8.7, 11.6), ('beach', 7.2, 12.8)))
    line(b, rnd, pa, pb, 30.5, (('coconut', 8.7, 11.6), ('swim', 13.4, 7.54), ('room', 8.7, 11.6), ('dusk', 7.2, 12.8)), drop=1.1)
    xa, ya, ra = pa(53); xb, yb, rb = pb(53); pts = sag((xa, ya, 53), (xb, yb, 53), 22, 2.2); b.tube(pl(INK), pts, .07, 3, joint=False)   # a string of lamps above them, for the evening
    for k, q in enumerate(pts[1:-1]): b.tube(pl(INK), [q, (q[0], q[1], q[2] - .5)], .05, 3, joint=False); b.ball(bu('#ffe2a8'), q[0], q[1], q[2] - .95, .46, 1.15, sub=2)
    for q in pts[3:-1:5]: b.fx('glow', q[0], q[1], q[2] - 1, s=9, c=[1, .8, .5])
    for k, (x, y) in enumerate(((-25.5, 0), (25.5, 1.5), (-60, 26), (63, 27))):                # a lamp in the sand at the foot of each near palm, shining up it
        lx, ly = x + (3.6 if x < 0 else -3.6), y - 3.4; lz = ground(lx, ly); b.cyl(mt(IRON), lx, ly, lz - .2, .75, .9, r2=.95, seg=10); b.cyl(gw('#ffd9a0'), lx, ly, lz + .7, .7, .12, seg=10)
        b.fx('glow', lx, ly, lz + 2.4, s=13, c=[1, .76, .42]); mark(f'lamp{k}', lx, ly, lz + 1.2)

    # ------------------------------------------------------------ the sunshade, its loungers and what has been left on them
    PX, PY = -67, 10; palapa(b, rnd, PX, PY)
    lounger(b, PX - 6.6, PY - 2, .08, '#f2a23a'); lounger(b, PX + 6.8, PY - 1.4, -.06, None)
    tz = ground(PX, PY - 9) - .3; b.cyl(pk('#8a6238'), PX + .2, PY - 9, tz, .55, 4.6, seg=7); b.cyl(pk('#b98a5a'), PX + .2, PY - 9, tz + 4.6, 2.9, .45, seg=16)
    with b.at(PX + .9, PY - 9.6, tz + 5.05, rz=.5):                                           # sunglasses on the table
        for sx in (-1, 1): b.cyl(M('glassd', '#2a2a33'), sx * .62, 0, 0, .5, .1, seg=10); b.torus(pl(INK), sx * .62, 0, .05, .5, .06, 10, 3); b.tube(pl(INK), [(sx * 1.1, 0, .06), (sx * 1.1, 1.9, .06)], .05, 3, joint=False)
        b.tube(pl(INK), [(-.14, 0, .06), (.14, 0, .06)], .05, 3, joint=False)
    with b.at(PX + 17, PY - 6.5, ground(PX + 17, PY - 6.5) - .15, rz=-.4):                    # a straw bag and two pairs of sandals
        b.lathe(pk('#d2b070'), 0, 0, 0, [(0, 0), (2.4, .1), (3.3, 2.6), (3.5, 5)], 14); b.torus(pk('#b8935a'), 0, 0, 5, 3.5, .16, 14, 4)
        for sy in (-1, 1): b.tube(pk('#8a6238'), [(-1.8, sy * 2.4, 5), (-1.4, sy * 2.6, 8), (1.4, sy * 2.6, 8), (1.8, sy * 2.4, 5)], .16, 5)
        b.box(pl('#ee6f9c'), .4, 0, 4.2, 4.6, 4, 1.1, bev=.4, seg=2)
    for (fx_, fy, rz, c) in ((PX - 14.5, PY - 12.5, .3, '#ee6f9c'), (PX - 12.6, PY - 12.9, .12, '#ee6f9c'), (PX + 14.2, PY - 15.5, -.5, '#f6d21c'), (PX + 16, PY - 14.6, -.2, '#f6d21c')):
        with b.at(fx_, fy, ground(fx_, fy) + .02, rz=rz): b.ball(pl(c), 0, 0, .14, 1., .16, sub=2, sy=2.2); b.tube(pl(WHITE), [(-.75, .5, .25), (0, 1.1, .75), (.75, .5, .25)], .09, 4)

    # ------------------------------------------------------------ what the tide has left: a line of weed, driftwood, shells
    for k in range(22):
        x = rnd.uniform(-150, 150); y = edge(x) - rnd.uniform(6.5, 10.5) + 2.2 * fbm(x * .05, 0, 4.); r = rnd.uniform(.5, 1.3); wc = rnd.choice(('#6a5a34', '#74603a', '#5c4c2c'))
        for q in range(rnd.randint(2, 4)): ox, oy = rnd.uniform(-1.6, 1.6), rnd.uniform(-.8, .8); b.ball(pl(wc), x + ox, y + oy, ground(x + ox, y + oy) + r * .08, r * rnd.uniform(.6, 1), rnd.uniform(.18, .3), sub=2, sx=rnd.uniform(1, 1.8))
        for q in range(5): a = rnd.uniform(0, TAU); b.tube(pl(wc), [(x, y, ground(x, y) + .18), (x + math.cos(a) * r * 2.4, y + math.sin(a) * r * 1.5, ground(x, y) + .06)], .07, 3, joint=False)
    lx, ly = 52, 24; lg = [(lx + t * 26, ly + 3 * math.sin(t * 2.2), ground(lx + t * 26, ly) + 1. + .5 * math.sin(t * 5)) for t in (i / 10 for i in range(11))]
    sweep(b, (pl('#b9ab95'), pl('#aea089')), lg, [1.5 - .08 * i + .15 * math.sin(i * 1.7) for i in range(11)], 9); b.tube(pl('#b9ab95'), [lg[4], (lg[4][0] + 2, lg[4][1] - 3.5, lg[4][2] + 3.4), (lg[4][0] + 2.6, lg[4][1] - 5.4, lg[4][2] + 6)], .5, 6)
    b.tube(pl('#aea089'), [lg[7], (lg[7][0] + 1, lg[7][1] + 3, lg[7][2] + 2.6)], .38, 6, joint=False)
    for k in range(26):
        x = rnd.uniform(-120, 120); y = edge(x) - rnd.uniform(2, 30); z = ground(x, y)
        if k % 5 == 0: b.poly(pl(rnd.choice(('#e8823a', '#d8623a'))), [(x + math.cos(q * TAU / 10 + k) * (1.5 if q % 2 == 0 else .6), y + math.sin(q * TAU / 10 + k) * (1.5 if q % 2 == 0 else .6)) for q in range(10)], z - .05, .32)
        elif k % 2: b.lathe(pl(rnd.choice(('#f7c4d6', '#f4e8d8', '#e8c8a8'))), x, y, z - .05, [(.75, 0), (.6, .4), (0, 1.3)], 8)
        else: b.ball(pl(rnd.choice(('#f4ecdc', '#e8d8c0', '#f2c8b0'))), x, y, z + .05, .8, .34, sub=2, sx=1.25)

    # ------------------------------------------------------------ far away along the bay: a low headland of palms
    hz = M('lit', '#8fb0b2'); hd = M('lit', '#7ba2a2')
    for (xa_, xb_, yy, hh) in ((-2300, -520, 1450, 46), (-1250, -330, 1320, 30)):
        n = 60; top = [(xa_ + (xb_ - xa_) * i / n, hh * ss(0, .1, i / n) * ss(1, .72, i / n) * (.55 + .45 * (.5 + .5 * fbm(i * .21, yy, 2.)))) for i in range(n + 1)]
        b.prism(hz if hh > 40 else hd, [(top[0][0], -2)] + [(x, z + 1) for x, z in top] + [(top[-1][0], -2)], yy, 30)
        for i in range(3, n - 2):
            if rnd.random() < .7: x, z = top[i]; r = rnd.uniform(9, 16); b.ball(hd, x + rnd.uniform(-8, 8), yy + 10, z + r * .5, r, rnd.uniform(.5, .75), sub=1, sx=1.5)
    b.done('room')

    # ------------------------------------------------------------ what can be tapped, and what moves by itself
    c = Build(); coconut(c, 0, 0, 0); c.done('coconut', (PX - .9, PY - 8.6, tz + 5.05), {'tap': 'coconut', 'tip': 'The coconut', 'hop': 1.4})
    c = Build(); coconut(c, 0, 0, 0, .9); c.done('coconut2', (PX + 1.5, PY - 7.6, tz + 5.05), {'tap': 'coconut', 'tip': 'The other coconut', 'hop': 1.4})
    g = Build(); g.lathe(pl(WHITE), 0, 0, 0, [(0, 0), (1.6, .5), (2.9, 2.1), (3.3, 3.6), (2.9, 5.1), (1.6, 6.7), (0, 7.2)], 12, alt=pl('#ee6f9c'))
    bx, by = 44, -22; g.done('ball', (bx, by, ground(bx, by) - .1), {'tap': 'ball', 'tip': 'The beach ball', 'hop': 9, 'spin': [AX['z'], 0, 3]})
    k = Build(); r = pl('#e8523a'); k.ball(r, 0, 0, .7, 1.5, .5, sub=2, sx=1.35)
    for sx in (-1, 1):
        k.tube(r, [(sx * 1.5, -.4, .8), (sx * 2.6, -1.5, 1.5)], .22, 5, joint=False); k.ball(r, sx * 2.8, -1.8, 1.6, .62, sub=2); k.tube(pl(INK), [(sx * .5, -1, 1.1), (sx * .5, -1.1, 2)], .08, 4, joint=False); k.ball(pl(INK), sx * .5, -1.1, 2.1, .19, sub=1)
        for j in range(3): k.tube(r, [(sx * 1.5, j * .5 - .1, .7), (sx * 2.8, j * .8, 1.1), (sx * 3.2, j * .9, 0)], .13, 4)
    cx_, cy_ = -8, 33; k.done('crab', (cx_, cy_, ground(cx_, cy_) - .05), {'slide': [AX['x'], 9, .45], 'bob': [.08, 9, 0], 'tap': 'crab', 'tip': 'A crab', 'hop': 2.2})
    v = Build(); hull = [(-17, 0), (-14, -4.2), (9, -4.4), (19, 0), (9, 4.4), (-14, 4.2)]; v.poly(pl('#f4f1ea'), hull, -1, 4.6); v.poly(pl('#2f6f9a'), [(x * 1.01, y * 1.02) for x, y in hull], 2.2, .9)
    v.tube(pl('#e8e4da'), [(1, 0, 3), (1, 0, 44)], .5, 6, joint=False)
    for sy in (-.08, .08): v.raw(pl('#fbfaf4'), [(.2, sy, 6), (-15, sy, 6), (.2, sy, 42)], [(0, 1, 2)]); v.raw(pl('#f4efe2'), [(2, sy, 5), (17.5, sy, 4.4), (2, sy, 36)], [(0, 1, 2)])
    v.done('sail', (240, 900, -.6), {'slide': [AX['x'], 150, .02], 'bob': [.7, .7, 0], 'swing': [AX['x'], .03, .8, 0, 0]})

    # ------------------------------------------------------------ where the two of them stand, and how it is seen and lit
    mark('j', 7.5, -40, ground(7.5, -40)); mark('f', -6, -43, ground(-6, -43)); mark('table', PX + .2, PY - 9, tz + 5.05)
    camera((0, 2, 32), ph=1.45, fov=32, w=57, h=66, lim={'d': [.35, 1.3], 'th': .34, 'ph': [1.28, 1.53]})
    light(bg='#4f9fe0', bg2='#dcecf2', sky='#e6f2ff', ground='#d9c6a0', fill=.7, sun='#fff2d6', key=1.3, from_=(-.42, .5, .76), lamps=0)
