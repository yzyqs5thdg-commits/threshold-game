"""The Bahamas, as a model sea to sail along: seven places in a row with open water between them. The villa in the morning, the yellow
café, the sandbar in the clearest water, Nap Cay, Frog's Landing, the villa again at sunset, and the marina with dinner on the dock.
It is a small world (a person here is about four tall): the boat is an object of its own that the page sails along the front,
and the page puts the people in at the marks.

The sand is one sculpted surface ('sand'): every island with its beach, and the bottom of the sea between them, with weed, coral and
rocks on it. The water and the sky are not in the model: the page (bahamas.js) makes them, and is sent a table of how high the sand
is so that the sea knows how deep it is anywhere, and so where it is clear, where it is blue, and where its edge is."""
from roomkit import *
import kit
from mathutils import noise
import base64

POS = .062                                                     # how far a distance along the painted trip is in the model
STOPS = (('home', 420), ('cafe', 1450), ('water', 2500), ('nap', 3520), ('frog', 4560), ('sunset', 5700), ('marina', 6850))
NAMES = {'home': 'The villa', 'cafe': 'The yellow café', 'water': 'The clearest water', 'nap': 'Nap Cay', 'frog': "Frog's Landing", 'sunset': 'The villa at sunset', 'marina': 'The marina'}
def X(px): return (px - 3650) * POS
SAND, WHT, WOODP, POST, TOP, LANE = '#f3e6c2', '#fbfaf4', '#b08a5c', '#6e5034', 1.3, -9
WARM = ('#ffd98a', '#ffe9b0'); ROPE = '#d9c9a2'
put = lambda bb, name, x=0, y=0, z=0, **a: bb.done(name, (x, y, z), a or None)
rnd = random.Random(242)
fbm = lambda x, y, z=0., o=4: noise.fractal(Vector((x, y, z)), 1.0, 2.0, o)                 # about -1 to 1
def ss(a, b, v): t = max(0., min(1., (v - a) / (b - a))); return t * t * (3 - 2 * t)
SX = {sid: X(px) for sid, px in STOPS}
CAYS = ((-150, 30, 1.2), (-92, 34, .8), (-34, 30, 1), (22, 36, .7), (82, 31, 1.1), (145, 35, .9), (243, 33, 1), (-246, 32, .9))

# ------------------------------------------------------------------ the sand: islands, beaches, and the bottom of the sea
ISLES = []                                                     # (middle x, y, half-width, half-depth of the flat top, its height, how wide the beach is, whether it is a rounded cay)
def isle(cx, w, d=17, cy=11, top=TOP, bw=2.6, cay=False): r = w / 2 - 1; ISLES.append((cx, cy, r, r * d / w, top, bw, cay)); return ISLES[-1]
I_HOME = isle(SX['home'], 46, 19); I_CAFE = isle(SX['cafe'], 30, 17); I_BAR = isle(SX['water'] - 2, 23, 9, 9.5, .36, 3.2); I_NAP = isle(SX['nap'], 28, 15)
I_FROG = isle(SX['frog'], 38, 18); I_EVE = isle(SX['sunset'], 46, 19)
for cx_, cy_, s_ in CAYS: isle(cx_, 15 * s_, 8 * s_, cy_, 1.1 * s_, 1.7, True)
def wob(a, cx): return 1 + .05 * math.sin(a * 3 + cx) + .035 * math.sin(a * 5 + cx * 1.7) + .03 * math.sin(a * 9 + cx * .3)
def rim(I, a, k=1.):
    """A point on the edge of an island's top (k = 1), or that many times as far out from its middle."""
    return I[0] + I[2] * wob(a, I[0]) * k * math.cos(a), I[1] + I[3] * wob(a, I[0]) * k * math.sin(a)
def seabed(x, y):
    return -2.5 - .6 * ss(2, -14, y) - .5 * ss(24, 44, y) + .32 * fbm(x * .045, y * .045, 1.) + .05 * math.sin(x * 1.1 + y * 1.9 + 2.5 * fbm(x * .08, y * .08, 4.))
def ground(x, y):
    """How high the sand is: flat on an island, down its beach, out over a shallow shelf and away to the bottom."""
    sb = seabed(x, y); h = sb
    for cx, cy, rx, ry, top, bw, cay in ISLES:
        dx, dy = x - cx, y - cy
        if abs(dx) > rx + 18 or abs(dy) > ry + 18: continue
        w = wob(math.atan2(dy * rx, dx * ry), cx); q = math.hypot(dx / rx, dy / ry) / w; g = math.hypot(dx / rx ** 2, dy / ry ** 2) / w; m = min(rx, ry)
        d = min(m, (1 - q) * q / g) if g > 1e-9 else m                                        # about how far inside the edge of the top
        eh = top * .3 if cay else top
        if d >= 0: v = eh + (top - eh) * ss(0, m * .9, d) if cay else top + .03 * fbm(x * .4, y * .4, 7.) * ss(0, 1.5, d)
        elif -d < bw: t = -d / bw; v = eh * (.6 * (.5 + .5 * math.cos(PI * t)) + .4 * (1 - t))
        else: u = -d - bw; v = sb + (-.42 * (1 - math.exp(-u / 1.6)) - sb) * (1 - ss(5, 14, u))
        h = max(h, v)
    return h

DUNE = [M('grass', c) for c in ('#a9b86c', '#8fa85a', '#c4c47c')]
PLANK = [pk(WOODP), pk(shade(WOODP, .9)), pk(shade(WOODP, 1.08))]
LIB = {}; NTH = [0]
PALMS = ((10.5, .2, True), (8.6, .26, True), (7.4, .3, True), (12., .12, True), (5.5, .22, False))
def grow(key, make, x, y, z, rz, s):
    """Stand a plant somewhere. The first of each kind is modelled; after that it is the same model again, turned and scaled."""
    name = '%s%d' % (key[0], NTH[0]); NTH[0] += 1
    if key in LIB: return inst(LIB[key], name, (x, y, z), rz, s)
    b = Build(); make(b); ob = LIB[key] = b.done(name, (x, y, z)); ob.rotation_euler = (0, 0, rz); ob.scale = (s, s, s); return ob
def P(x, y, z, h=10, lean=.25, rz=0., s=1., nuts=True, far=False):
    v = min(range(len(PALMS)), key=lambda i: abs(PALMS[i][0] - h) + (0 if PALMS[i][2] == nuts else 2.5)); hv, lv, nv = PALMS[v]
    def make(b): kit.DETAIL = 1 if far else 2; palm(b, 0, 0, 0, hv, lv, nuts=nv); kit.DETAIL = 2
    grow(('palm', v, far), make, x, y, z, rz + (PI if lean < 0 else 0), s * h / hv)
def Bq(x, y, z, s=1., leaf='#4a8a48', flower=None, far=False):
    def make(b): kit.DETAIL = 1 if far else 2; bush(b, 0, 0, 0, 1, leaf, flower); kit.DETAIL = 2
    grow(('bush', leaf, flower, far), make, x, y, z, rnd.uniform(0, TAU), s)
def rock(b, x, y, z, r, col='#a39c8e', sz=.7):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1); k = rnd.uniform(0, 50)
    for v in bm.verts: f = 1 + .26 * fbm(v.co.x * 1.3 + k, v.co.y * 1.3, v.co.z * 1.3, 3); v.co = Vector((v.co.x * f * r, v.co.y * f * r * .8, v.co.z * f * r * sz))
    b._bm(bm, pl(col), Matrix.Translation((x, y, z)))
def star(b, x, y, z, r, col, rz=0.):
    pts = [(x + math.cos(rz + i * PI / 5) * (r if i % 2 == 0 else r * .42), y + math.sin(rz + i * PI / 5) * (r if i % 2 == 0 else r * .42)) for i in range(10)]; b.poly(pl(col), pts, z, .07)
def fringe(b, I, n, a0=0., a1=TAU, skip=()):
    """What grows and lies at the edge of an island: tufts of dune grass where the top gives way to the beach, and shells and a starfish or two below them."""
    for _ in range(n):
        a = rnd.uniform(a0, a1); x, y = rim(I, a, rnd.uniform(.9, 1.04))
        if any(abs(x - sx) < sw for sx, sw in skip) and y < I[1]: continue
        blades(b, rnd, DUNE, x, y, ground(x, y), rnd.randint(5, 9), rnd.uniform(.6, 1.1), .35)
    for _ in range(n // 3):
        a = rnd.uniform(0, TAU); x, y = rim(I, a, rnd.uniform(1.06, 1.2)); z = ground(x, y)
        if z < .12: continue
        if rnd.random() < .22: star(b, x, y, z, rnd.uniform(.22, .32), rnd.choice(('#f08a4c', '#e8604a', '#f2b45c')), rnd.uniform(0, 6))
        else: b.ball(pl(rnd.choice(('#f6d6c8', '#fbfaf4', '#f0b8a0', '#e9d6b0'))), x, y, z, rnd.uniform(.1, .18), .5, sub=1, sx=1.3)
def stones(b, pts, Z):
    for x, y in pts: b.cyl(pl('#d9d2c2'), x, y, Z - .05, rnd.uniform(.5, .62), .1, seg=8)

# ------------------------------------------------------------------ boats
def hull(b, m, L, W, D, n=12, bow=.4, stern=.8, rise=0., stripe=None, inner=None):
    """A boat's hull where the builder stands, its bow at +x and its gunwale at z = 0 (rising towards the bow): a V at each station from
    stern to stem, with a chine. Gives back the gunwale as (x, half-width, z). stripe: (material, from, to) down the topsides; inner: the colour inside."""
    St = []
    for i in range(n + 1):
        s = i / n; w = W * (stern + (1 - stern) * math.sin(min(1., s / .45) * PI / 2)) if s < .45 else W * max(0., math.cos((s - .45) / .55 * PI / 2)) ** .7
        St.append((-L / 2 + L * s, w, rise * s * s, -D * (1 - .98 * ss(1 - bow, 1., s) ** 1.6)))
    def shell(mat, kw, lift, flip):
        V = []
        for x, w, zs, zk in St: k = zk + (zs - zk) * lift; V += [(x, -w * kw, zs), (x, -w * kw * .86, k + (zs - k) * .42), (x, 0, k), (x, w * kw * .86, k + (zs - k) * .42), (x, w * kw, zs)]
        F = [(a, a + 5, a + 6, a + 1) if flip else (a, a + 1, a + 6, a + 5) for i in range(n) for a in (i * 5 + k for k in range(4))]; b.raw(mat, V, F + ([] if flip else [(4, 3, 2, 1, 0)]))
    shell(m, 1., 0., False)
    if inner:
        shell(pl(inner), .9, .3, True); V = []
        for x, w, zs, zk in St: V += [(x, -w, zs), (x, -w * .9, zs), (x, w * .9, zs), (x, w, zs)]
        b.raw(m, V, [f for i in range(n) for a in (i * 4,) for f in ((a, a + 4, a + 5, a + 1), (a + 2, a + 6, a + 7, a + 3))])
    if stripe:
        sm_, f0, f1 = stripe; V = []
        for x, w, zs, zk in St:
            c = zk + (zs - zk) * .42
            for sd in (-1, 1): V += [(x, sd * w * (1 - .14 * f) * 1.015 + sd * .012, zs + (c - zs) * f) for f in (f0, f1)]
        b.raw(sm_, V, [f for i in range(n) for a in (i * 4,) for f in ((a, a + 1, a + 5, a + 4), (a + 2, a + 6, a + 7, a + 3))])
    return [(x, w, zs) for x, w, zs, zk in St]
def deck(b, m, G, z, t=.06, inset=.1):
    P = [(x, w - inset) for x, w, zs in G if w > inset + .05]; b.poly(m, [(x, -w) for x, w in P] + [(x, w) for x, w in reversed(P)], z, t)
def sloop(b, col=WHT, band='#c8443a', sails=True, s=1.):
    """A small sailing boat at anchor, her waterline at z = 0."""
    with b.at(0, 0, 0, s=s):
        with b.at(0, 0, .75): G = hull(b, pl(col), 9.4, 1.35, 1.5, rise=.4, stripe=(pl(band), .12, .4)); deck(b, pl('#e9dfc8'), G, -.08)
        b.box(pl(col), -.4, 0, .7, 3.4, 1.7, .75, bev=.2, seg=1); b.box(M('glass', '#27375c'), -.4, 0, 1.02, 2.6, 1.74, .26)
        b.tube(mt('#d9dce2'), [(.9, 0, .7), (.9, 0, 11.4)], .09, 5, joint=False); b.tube(mt('#d9dce2'), [(.9, 0, 2.1), (-4.1, 0, 2.3)], .08, 5, joint=False)
        for q in ((4.6, 0, 1.1), (-4.6, 0, .85)): b.tube(pl('#8f949c'), [(.9, 0, 11.3), q], .018, 3, joint=False)
        if sails:
            for P in ([(.75, 0, 2.5), (-3.9, 0, 2.55), (.75, 0, 10.9)], [(1.15, 0, 2.), (4.4, 0, 1.3), (1.05, 0, 9.6)]): b.raw(pl('#fdfbf2'), P, [(0, 1, 2)])
        else: b.tube(pl('#f2efe4'), [(.6, 0, 2.38), (-3.9, 0, 2.52)], .2, 6, joint=False)
def dinghy(b, col, inner='#e8e2d2', oars=True):
    """A rowing boat, her waterline at z = 0."""
    with b.at(0, 0, .55): hull(b, pl(col), 4.6, .95, .8, n=9, rise=.22, inner=inner)
    for x in (-1., .7): b.box(pk(WOODP), x, 0, .3, .45, 1.7, .08)
    if oars:
        for sd in (-1, 1): b.tube(pk('#c9a26a'), [(-1.6, sd * .5, .5), (1.2, sd * .8, .62)], .05, 4, joint=False); b.box(pk('#c9a26a'), 1.5, sd * .84, .6, .7, .06, .26)

# ------------------------------------------------------------------ things on the islands
def pier(b, x, y0=-5, y1=4.4, lamp=True):
    """A jetty of planks on posts that stand on the bottom, with a rope along one side, a ladder and a lamp at its head."""
    n = int((y1 - y0) / .62)
    for k in range(n): b.box(rnd.choice(PLANK), x + rnd.uniform(-.05, .05), y0 + .31 + k * .62, 1.1, 3.1, .54, .2)
    for sx in (-1.1, 1.1): b.box(pk(POST), x + sx, (y0 + y1) / 2, .84, .22, y1 - y0 - .2, .28)
    posts = []
    for k in range(int((y1 - y0) / 2.4) + 1):
        yy = y0 + .35 + k * 2.4
        for sx in (-1, 1):
            px = x + sx * 1.5; z0 = ground(px, yy) - .3
            if z0 > .9: continue
            b.cyl(pk(POST), px, yy, z0, .2, 1.95 - z0, seg=7); b.cyl(pl('#e8e2d4'), px, yy, 1.95, .23, .08, seg=7); b.torus(pl(ROPE), px, yy, 1.62, .22, .06, 8, 4)
            if sx < 0: posts.append((px, yy, 1.62))
    for p, q in zip(posts, posts[1:]): b.tube(pl(ROPE), sag(p, q, 5, .22), .045, 3, joint=False)
    for sx in (.75, 1.25): b.tube(mt('#aab0b8'), [(x + sx, y0 - .12, -.9), (x + sx, y0 - .12, 1.9), (x + sx, y0 + .3, 1.9)], .05, 4, joint=False)
    for k in range(5): b.tube(mt('#aab0b8'), [(x + .75, y0 - .12, -.6 + k * .5), (x + 1.25, y0 - .12, -.6 + k * .5)], .04, 4, joint=False)
    b.torus(pl(INK), x - 1.72, y0 + .35, .9, .3, .12, 10, 5)                                # an old tyre for a fender
    if lamp:
        b.cyl(pk(POST), x - 1.5, y0 + .35, 1.9, .1, 2.3, seg=6); b.box(mt(IRON), x - 1.5, y0 + .35, 4.2, .42, .42, .06); b.box(gw('#ffe2a0'), x - 1.5, y0 + .35, 4.26, .3, .3, .4); b.frustum(mt(IRON), x - 1.5, y0 + .35, 4.66, .5, .5, .22, .1, .1)
        b.fx('glow', x - 1.5, y0 + .35, 4.5, s=4.5, c=[1, .8, .5])
def sign(b, x, y, z, name, h=3.3):
    w = len(name) * .43 + 1.3; b.box(pk(POST), x, y, z, .3, .3, h); b.frustum(pk(POST), x, y, z + h, .3, .3, .2, .06, .06)
    with b.at(x, y - .2, z + h): b.box(pl('#fbf3df'), 0, 0, -.2, w, .22, 1.35, bev=.08, seg=1); b.box(pk(POST), 0, .06, -.26, w + .2, .16, 1.47); b.text(pl('#3a2a1a'), name, 0, -.14, .2, .62, .05, font='Fredoka-Bold')
def lounger(b, x, y, z):
    b.box(pl(WHT), x, y, z + .55, 1.1, 3, .22, bev=.06, seg=1)
    for k in range(4): b.box(pl('#f2c21c'), x, y - 1.2 + k * .75, z + .78, 1.12, .36, .03)
    with b.at(x, y + 1.9, z + .62, rx=.7): b.box(pl(WHT), 0, 0, 0, 1.1, 1.3, .2, bev=.06, seg=1)
    for sy in (-1.2, 1.2): b.box(pl('#d8d4c8'), x, y + sy, z, .9, .14, .55)
def framed_pane(b, x, y, z, w, h, col, nx=1, nz=1):
    b.box(M('glass', col), x, y, z, w, .14, h)
    for sx in (-1, 1): b.box(pl(WHT), x + sx * (w / 2), y - .06, z - .12, .2, .16, h + .24)
    for sz in (0, 1): b.box(pl(WHT), x, y - .06, z - .12 + sz * (h + .04), w + .2, .16, .2)
    for i in range(1, nx): b.box(pl(WHT), x - w / 2 + w * i / nx, y - .06, z, .1, .14, h)
    for i in range(1, nz): b.box(pl(WHT), x, y - .06, z + h * i / nz, w, .14, .1)
def torch(b, x, y, z, h=3.6):
    """A bamboo torch stuck in the sand, alight."""
    b.cyl(pk('#c9a26a'), x, y, z - .3, .08, h + .3, seg=6); b.frustum(pk('#8a6844'), x, y, z + h, .2, .2, .45, .42, .42); b.ball(gw('#ffb45c'), x, y, z + h + .62, .2, 1.5, sub=1); b.fx('glow', x, y, z + h + .7, s=5, c=[1, .62, .3])
def small_table(b, x, y, z, r=.9, h=1.7, col=WHT, chairs=2, seat='#2fa8a0'):
    b.cyl(pl(col), x, y, z + h, r, .1, seg=14); b.cyl(mt(IRON), x, y, z, .08, h, seg=6); b.cyl(mt(IRON), x, y, z, .5, .06, seg=10)
    for k in range(chairs):
        a = PI * k + .25
        with b.at(x + math.cos(a) * (r + .75), y + math.sin(a) * (r + .3) * .8, z, rz=a + PI):
            b.box(pl(seat), 0, 0, 1.0, .85, .85, .1, bev=.04, seg=1); b.box(pl(seat), -.38, 0, 1.1, .1, .85, 1.1, bev=.04, seg=1)
            for sx in (-1, 1):
                for sy in (-1, 1): b.tube(mt(IRON), [(sx * .36, sy * .36, 0), (sx * .36, sy * .36, 1.)], .04, 4, joint=False)
def flamingo(b, x, y, z, rz=0., s=1.):
    pink = pl('#f58aa6')
    with b.at(x, y, z, rz=rz, s=s):
        b.tube(pl('#e8708e'), [(.05, -.1, 0), (.05, -.1, 1.7)], .045, 4, joint=False); b.tube(pl('#e8708e'), [(.0, .12, 1.7), (.3, .12, 1.25), (-.05, .12, 1.0)], .045, 4, joint=False)
        b.ball(pink, 0, 0, 2., .5, .8, sub=2, sx=1.35); b.ball(pl('#f9a8bc'), -.6, 0, 2.05, .3, .6, sub=1, sx=1.4)
        b.tube(pink, [(.5, 0, 2.15), (.92, 0, 2.6), (.72, 0, 3.1), (.9, 0, 3.5)], .1, 6, joint=True); b.ball(pink, .98, 0, 3.56, .17, sub=1)
        b.tube(pl('#f6e2d2'), [(1.08, 0, 3.55), (1.28, 0, 3.42)], .07, 5, joint=False); b.tube(pl(INK), [(1.26, 0, 3.44), (1.36, 0, 3.26)], .06, 5, joint=False)
def gull(b, x, y, z, rz=0., s=.3): pigeon(b, x, y, z, rz, col='#f4f4f0', s=s)
def kayak(b, x, y, z, rz, col):
    with b.at(x, y, z, rz=rz):
        b.ball(pl(col), 0, 0, .22, .3, .9, sub=2, sx=8.5, sy=1.5); b.ball(pl(INK), -.2, 0, .42, .2, .45, sub=1, sx=2.6, sy=1.5)
        b.tube(mt('#d9dce2'), [(-1.5, .5, .5), (1.6, -.5, .62)], .04, 4, joint=False)
        for q in ((-1.7, .56, .5), (1.8, -.56, .63)): b.ball(pl('#f2c21c'), *q, .2, .3, sub=1, sx=1.7)

def villa(b, cx, eve, I):
    Z = TOP; hx = cx - 12; fy = 15 - 3.75
    b.box(st('#d9d2c2'), hx, 15, Z - .1, 12, 8.4, .22); b.box(pk('#c9ad84'), cx + 5.6, 8.9, Z - .06, 21, 6.6, .14)                       # a plinth under the house; decking round the pool
    b.box(sc(WHT), hx, 15, Z, 11, 7.5, 10.6); b.box(pl('#e6e2d6'), hx + 2.4, 14.6, Z + 10.6, 17.4, 9, .6, bev=.1, seg=1)                 # the house under its long flat roof
    for wx, wz, ww, wh in ((-3.3, 6.2, 2.5, 3.3), (1.3, 6.2, 4.3, 3.3), (-3.3, .5, 2.5, 4.3), (1.3, .5, 4.3, 4.3)): framed_pane(b, hx + wx, fy - .05, Z + wz, ww, wh, '#9fc4cc', 2)
    b.fx('glow', hx, fy - 1.5, Z + 5, s=14, c=[1, .78, .5])
    b.box(pl('#efece2'), hx + 2.4, 13.2, Z + 5.2, 17.4, 4.6, .45); b.box(pl(WHT), hx + 10.6, 11.4, Z, .4, .4, 5.2); b.box(pl(WHT), hx + 10.6, 15, Z, .4, .4, 10.6)   # the deck, out past the house, on its post
    for k in range(3): b.box(pl(WHT), hx + 8.1, 11.05, Z + 6.1 + k * .6, 5.2, .1, .1)
    b.box(pl(WHT), hx + 8.1, 11.05, Z + 7.9, 5.4, .16, .16); b.box(pl(WHT), hx + 10.8, 13.2, Z + 7.9, .16, 4.4, .16)
    for x in (hx + 5.6, hx + 10.8): b.box(pl(WHT), x, 11.05, Z + 5.6, .14, .14, 2.3)
    for k in range(8): b.box(pk('#c9ad84'), hx + 5.75 + k * .68, 13.2, Z + 5.65, .6, 4.4, .05)                                       # boards on the deck
    for k in range(6): b.box(pk('#b98a5a'), hx + 4.7, fy - .12, Z + .7 + k * .68, 1.5, .1, .4)                                        # a screen of cedar slats between the windows
    b.box(gw('#ffe2a0'), hx + 4.2, fy - .25, Z + 4.4, .3, .22, .5); b.box(pl('#b9b2a4'), hx + 1.3, fy - 1., Z + .12, 3., 1.3, .06)                  # a lamp by the door, and the mat
    for k in range(3): b.box(M('glass', '#27375c'), hx - 2.4 + k * 2.7, 15.4, Z + 11.24, 2.3, 3.4, .08); b.box(mt('#aab0b8'), hx - 2.4 + k * 2.7, 15.4, Z + 11.2, 2.4, 3.5, .05)       # the sun's work on the roof
    b.box(pl('#d8d4c8'), hx + 8.6, 16.6, Z + 11.2, 1.5, 1.2, .9, bev=.1, seg=1)
    lights(b, (hx - 6.2, 10.2, Z + 10.7), (hx + 11., 10.2, Z + 10.7), 13, .45, WARM, .13)
    for k in range(9): b.box(pk('#c9ad84'), hx + 17.0 - k * .68, 14.4, Z + .46 + k * .58, .74, 1.5, .1)                               # the stair up to the deck
    for sy in (-.8, .8): b.tube(pl(WHT), [(hx + 17.4, 14.4 + sy, Z + .1), (hx + 11.3, 14.4 + sy, Z + 5.3)], .09, 4, joint=False)
    b.tube(pl(WHT), [(hx + 17.4, 13.6, Z + 2.), (hx + 11.4, 13.6, Z + 7.2)], .06, 4, joint=False)
    for k in (0, 4, 8): b.tube(pl(WHT), [(hx + 17. - k * .68, 13.6, Z + .5 + k * .58), (hx + 17. - k * .68, 13.6, Z + 2.3 + k * .58)], .05, 4, joint=False)
    b.box(pl('#b9b2a4'), hx + 8., 13.6, Z + 1.5, 2.6, 1.3, .1, bev=.04, seg=1)                                                       # a table in the shade under the deck
    for sx in (-1, 1): b.box(pl('#8f8676'), hx + 8. + sx * 1., 13.6, Z, .12, 1.1, 1.5); b.box(pl('#2fa8a0'), hx + 8. + sx * .7, 12.5, Z + .9, .8, .8, .1); b.box(pl('#8f8676'), hx + 8. + sx * .7, 12.5, Z, .1, .1, .9)
    b.box(pl(WHT), cx + 4.6, 8.6, Z - .1, 9.4, 4, .55, bev=.15, seg=1); b.box(pl('#3fb8c8'), cx + 4.6, 8.6, Z + .3, 8.7, 3.3, .1); b.box(wa('#4fd0d8'), cx + 4.6, 8.6, Z + .42, 8.6, 3.2, .06); b.fx('glow', cx + 4.6, 8.6, Z + 1.6, s=10, c=[.45, .9, .95])          # the pool
    for sy in (-.35, .35): b.tube(mt('#d9dce2'), [(cx + 8.5, 8.6 + sy, Z + .2), (cx + 8.5, 8.6 + sy, Z + 1.3), (cx + 9.2, 8.6 + sy, Z + 1.3), (cx + 9.2, 8.6 + sy, Z + .4)], .05, 5, joint=True)
    fl = Build(); fl.torus(pl('#ff8ab0'), 0, 0, 0, .62, .24, 14, 6)
    for k in range(4): a = k * PI / 2; fl.ball(pl(WHT), math.cos(a) * .62, math.sin(a) * .62, 0, .26, sub=1)
    put(fl, 'float_' + ('eve' if eve else 'day'), cx + 3.2, 8.3, Z + .56, bob=[.03, 1.4, cx], swing=[AX['z'], .5, .23, cx, 0])
    lounger(b, cx + 11.6, 8.4, Z); lounger(b, cx + 13.6, 8.4, Z); umbrella(b, cx + 12.6, 10.7, Z, 2.5, 4.9, (WHT, '#f2c21c'), 10, tilt=.06)
    b.cyl(pl(WHT), cx + 12.6, 7.4, Z, .32, .8, seg=8); b.cyl(cl('#f4a04c'), cx + 12.6, 7.4, Z + .8, .11, .34, seg=6); b.tube(pl('#e23b2e'), [(cx + 12.6, 7.4, Z + .9), (cx + 12.72, 7.4, Z + 1.3)], .015, 3, joint=False)
    P(cx + 20, 12.5, Z - .3, 10.5, .2, s=1); P(cx + 18.6, 15.5, Z - .3, 8.4, -.3, rz=.4); P(cx - 20.4, 12.2, Z - .3, 7.6, .26, rz=PI + .3); P(cx + 2.2, 18., Z - .3, 12.2, .12, rz=1.9); P(cx + 14.6, 17., Z - .3, 5.4, .2, rz=.9, nuts=False)
    b.box(pl(WHT), cx + 15.2, 12.5, Z, .34, .34, 3.6)                                                                             # the hammock, from a white post to the palm
    for k in range(5): b.tube(pl('#fdfdf8' if k % 2 else '#eceade'), sag((cx + 15.3, 12 + k * .26, Z + 3.4), (cx + 20.3, 12 + k * .26, Z + 3.5), 8, 1.5 + .25 * math.sin(k * .8)), .14, 4, joint=False)
    for u in (.2, .4, .6, .8): p = sag((cx + 15.3, 12.5, Z + 3.4), (cx + 20.3, 12.5, Z + 3.5), 10, 1.7)[int(u * 10)]; b.tube(pl('#cfcbbb'), [(p[0], 11.9, p[2] + .14), (p[0], 13.2, p[2] + .14)], .05, 3, joint=False)
    Bq(hx - 7.4, 11, Z - .2, .9, '#4f9a50', PINKH); Bq(cx + 9.6, 17.6, Z - .2, 1.1, '#3f8a4a'); Bq(cx + 16.4, 9.2, Z - .2, .6, '#4a9448', '#e0364e'); Bq(cx - 9.2, 7.6, Z - .2, .55, '#4f9a50', YEL)
    flowers(b, cx - 2, 8.2, Z, 5, 1.3)
    for sx in (-1.4, 3.9): pot(b, hx + sx + .1, fy - .9, Z, .5, col=WHT, plant='spiky', leaf='#4f9a50')
    with b.at(hx + 4.9, fy - .45, Z + 2.5, rx=.12): b.ball(pl('#f6ecd6'), -.35, 0, 0, .5, 4.6, sub=2, sy=.14); b.ball(pl('#39c5d6'), .45, .1, -.2, .46, 4.6, sub=2, sy=.14); b.box(pl('#e23b2e'), -.35, -.09, -.6, .12, .03, 2.4)     # two boards against the wall
    kayak(b, cx + 5.4, 3.3, ground(cx + 5.4, 3.3) + .05, .22, '#f08a3c')
    b.cyl(pk('#c9ad84'), cx - 9.6, 6.4, Z - .04, .9, .1, seg=10); b.tube(mt('#aab0b8'), [(cx - 10.1, 6.4, Z), (cx - 10.1, 6.4, Z + 4.6), (cx - 9.6, 6.4, Z + 4.8)], .06, 5); b.cyl(mt('#aab0b8'), cx - 9.6, 6.4, Z + 4.66, .22, .1, seg=8)   # a shower for the sand
    stones(b, [(cx - 3.1, 5.4), (cx - 3.5, 6.8), (cx - 4.3, 8.0), (cx - 5.2, 9.2), (cx - 4.4, 10.3)], Z)
    fx, fy_ = cx + 10.4, 5.3                                                                                                      # a ring of stones for a fire
    for k in range(8): a = k * TAU / 8; rock(b, fx + math.cos(a) * .7, fy_ + math.sin(a) * .7, Z + .08, .22, '#8f8a80')
    for a in (0., 1.1, 2.2): b.tube(M('bark', '#5b4a3c'), [(fx - math.cos(a) * .5, fy_ - math.sin(a) * .5, Z + .14), (fx + math.cos(a) * .5, fy_ + math.sin(a) * .5, Z + .3)], .1, 5, joint=False)
    for sx in (-1.7, 1.7): b.tube(M('bark', '#6b5a48'), [(fx + sx, fy_ - .6, Z + .26), (fx + sx, fy_ + .7, Z + .26)], .3, 7, joint=False)
    if eve:
        for k, q in enumerate(((0, 0, .5, .3), (.15, .1, .35, .22), (-.15, -.05, .32, .2))): b.ball(gw(('#ffb45c', '#ff8a3c', '#ffd98a')[k]), fx + q[0], fy_ + q[1], Z + q[2], q[3], 1.7, sub=1)
        b.fx('glow', fx, fy_, Z + 1., s=9, c=[1, .6, .3]); torch(b, cx - 6.6, 5.2, Z); torch(b, cx + .4, 5., Z)
    pier(b, cx - 3); sign(b, cx - 6.2, 3.4, TOP - .5, NAMES['sunset' if eve else 'home'])
    fringe(b, I, 90, skip=((cx - 3, 3.),)); rock(b, cx + 24.6, 9.4, .1, .9); rock(b, cx + 25.6, 10.6, 0, .55); rock(b, cx - 25.2, 12.4, 0, .7)
    if eve: mark('deck', hx + 8.1, 12.4, Z + 5.65); mark('ham', cx + 17.8, 12.5, Z + 2.2)

def cafe(b, cx, I):
    Z = TOP; fy = 14 - 3.75
    b.box(pk('#f2c21c'), cx, 14, Z, 12.6, 7.5, 7); b.box(pl(WHT), cx, 14, Z + 7, 13.4, 8.3, .45, bev=.08, seg=1); b.frustum(M('shingle', '#6a5446'), cx, 14, Z + 7.45, 14.8, 9.7, 3.9, 7.4, 2.2)
    for sx in (-1, 1): b.box(pl(WHT), cx + sx * 6.3, fy - .04, Z, .34, .34, 7)
    b.box(pl(WHT), cx, fy - .06, Z, 12.9, .2, .5); b.box(pk('#c9ad84'), cx, fy - 1.6, Z - .04, 13.6, 3.2, .12)                           # a skirting board, and boards to stand on out front
    framed_pane(b, cx - 3.6, fy - .05, Z + 1.7, 3.6, 3.1, '#4a6474', 3, 3); framed_pane(b, cx + 4, fy - .05, Z + .3, 2.3, 5.3, '#4a6474', 2, 4)
    for sx in (-1, 1):
        b.box(pk('#2fa8a0'), cx - 3.6 + sx * 2.5, fy - .12, Z + 1.6, 1.1, .12, 3.3)
        for k in range(5): b.box(pl('#278f88'), cx - 3.6 + sx * 2.5, fy - .2, Z + 1.9 + k * .62, .9, .05, .22)
    b.box(pk(WOODP), cx - 3.6, fy - .5, Z + 1., 3.9, .6, .5, bev=.05, seg=1)                                                         # a box of flowers under the window
    for k in range(7): bloom(b, rnd, cx - 5.2 + k * .53, fy - .5 + rnd.uniform(-.1, .1), Z + 1.45, rnd.choice((PINKH, '#e0364e', WHT)), rnd.uniform(.3, .55), .2)
    awning(b, cx - 3.6, Z + 6.2, 4.6, y=fy - .1, out=1.5, drop=.55, cols=(WHT, '#2fa8a0'), n=6, val=.34); awning(b, cx - .1, Z + 5.6, 2.6, y=fy - .1, out=1.2, drop=.45, cols=(WHT, '#2fa8a0'), n=4, val=.3)
    b.box(pl('#5a3a2c'), cx - .1, fy - .1, Z, 1.9, .2, 4.3, bev=.06, seg=1); b.box(gw('#ffe9b0'), cx - .1, fy - .22, Z + 2.2, 1.1, .1, 1.5); b.ball(mt(GOLD), cx + .55, fy - .3, Z + 2, .13, sub=1); b.fx('glow', cx - .1, fy - 1, Z + 4.6, s=9, c=[1, .82, .5])
    b.box(pl('#8a6844'), cx - .1, fy - 1, Z, 3, 1.8, .2); b.box(gw('#ffe2a0'), cx + 1.5, fy - .22, Z + 3.5, .26, .2, .44)
    with b.at(cx + 1., 14, Z + 11.3):                                                                                             # a cup on the roof, so that it can be found from the sea
        b.lathe(pl(WHT), 0, 0, 0, [(.0, 0), (.9, 0), (1.3, .12), (.5, .2), (.55, .3), (.95, 1.5), (.85, 1.5), (.5, .42), (0, .42)], 14); b.cyl(pl('#5a3a2c'), 0, 0, 1.3, .84, .06, seg=14)
        with b.at(1.05, 0, .9, rx=PI / 2): b.torus(pl(WHT), 0, 0, 0, .36, .09, 10, 5)
    gull(b, cx - 4.6, 12.6, Z + 9.1, 2.2)
    pot(b, cx + 7.3, 9.8, Z, .85, col=WHT, plant='spiky', leaf='#8e2a3a'); pot(b, cx - 7.6, 10, Z, .7, col='#c0683e', plant='ball', leaf='#4f9a50', flower=PINKH)
    small_table(b, cx - 5.2, 7., Z); umbrella(b, cx - 5.2, 7., Z, 2.3, 4.7, ('#2fa8a0', WHT), 8); small_table(b, cx + 6.2, 6.9, Z, seat='#f08a3c')
    for q in ((cx - 5.4, 7.1), (cx + 6., 6.8), (cx + 6.5, 7.2)): b.lathe(pl(WHT), q[0], q[1], Z + 1.8, [(0, 0), (.13, 0), (.17, .22), (.14, .22), (.1, .04), (0, .04)], 8)
    with b.at(cx + 3.4, 6.4, Z, rz=-.3):                                                                                         # the board with today's coffee chalked on it
        for sy, rx in ((-.3, .22), (.3, -.22)):
            with b.at(0, sy, 0, rx=rx): b.box(pk(POST), 0, 0, 0, 1.3, .08, 2.); b.box(pl('#2a2a33'), 0, -.05 * (1 if sy < 0 else -1), .25, 1.1, .03, 1.5)
        for k in range(4): b.box(pl('#f4f1e6'), rnd.uniform(-.1, .1), -.42 + k * .028, 1.45 - k * .3, rnd.uniform(.5, .8), .02, .06)
    for sx in (-1, 1):
        b.cyl(pk(POST), cx + sx * 12.2, 6.8, Z - .3, .12, 5.4, seg=6); lights(b, (cx + sx * 12.2, 6.8, Z + 5.), (cx + sx * 6.6, fy - .3, Z + 7.3), 7, .7, WARM, .14)
    with b.at(cx + 9.3, 12.2, Z, rz=PI / 2 + .12, s=.3): bike(b, 0, 0, 0, col=TEALL, basket=True)
    P(cx - 11, 14, Z - .3, 8.6, -.22, rz=.3); P(cx + 11.6, 15.6, Z - .3, 10.2, .2, rz=.5); P(cx + 12.4, 11.4, Z - .3, 5.6, .24, rz=-.4, nuts=False)
    Bq(cx - 10.4, 9.2, Z - .2, .6, '#4a9448', '#e0364e'); Bq(cx + 8.4, 17., Z - .2, .9, '#3f8a4a')
    pier(b, cx - 2.2); sign(b, cx + 1.4, 3.4, TOP - .5, NAMES['cafe']); fringe(b, I, 60, skip=((cx - 2.2, 3.),)); rock(b, cx - 17.2, 9., 0, .8)
    mark('cafe', cx + 2.2, 9.4, Z)

def sandbar(b, cx, I):
    for k in range(5): b.ball(pl(('#f6d6c8', '#fbfaf4', '#f0b8a0')[k % 3]), cx - 9 + k * 3.6 + random.uniform(-.8, .8), 8.4 + random.uniform(-.6, 1.4), .34, .22, .4, sub=1)
    star(b, cx - 5.2, 10.2, .36, .34, '#f08a4c', .4); star(b, cx + 3.4, 8.3, .36, .28, '#e8604a', 1.3); star(b, cx + 9.6, 5.2, ground(cx + 9.6, 5.2) + .02, .3, '#f2b45c', 2.)
    b.tube(M('bark', '#b9ac98'), [(cx - 1.6, 10.6, .5), (cx + .6, 10.9, .56), (cx + 2.3, 10.5, .62)], .2, 6, joint=True); b.tube(M('bark', '#b9ac98'), [(cx + .6, 10.9, .56), (cx + 1.1, 11.3, 1.1)], .1, 5, joint=False)      # driftwood
    flamingo(b, cx + 6.4, 9.6, .3, 2.6, .8); flamingo(b, cx + 8.2, 10.4, .3, -.4, .72); gull(b, cx - 6.4, 8.6, .36, .6, .26); gull(b, cx - 7.3, 9.3, .36, 1.5, .26)
    with b.at(cx + 12.6, 2.6, ground(cx + 12.6, 2.6) + .1, rz=.7):                                                                # a ray on the bottom
        b.poly(pl('#5a5f6a'), [(1.3, 0), (.2, 1.3), (-.9, 0), (.2, -1.3)], 0, .1); b.tube(pl('#5a5f6a'), [(-.8, 0, .05), (-2.6, .2, .03)], .05, 4, joint=False); b.ball(pl('#4a4f5a'), .3, 0, .1, .5, .3, sub=1)
    tt = Build(); sh = pl('#5f7a4a')                                                                                              # and a turtle, coming up for a look
    tt.ball(sh, 0, 0, 0, .8, .45, sub=2, sx=1.2); tt.ball(pl('#48603a'), 0, 0, .12, .56, .45, sub=1, sx=1.2); tt.ball(pl('#8fa86a'), 1.05, 0, .02, .26, .8, sub=1, sx=1.3)
    for sx, sy, a in ((.6, .75, .9), (.6, -.75, -.9), (-.7, .55, 2.3), (-.7, -.55, -2.3)):
        with tt.at(sx, sy, -.05, rz=a): tt.ball(pl('#8fa86a'), .3, 0, 0, .42, .16, sub=1, sy=.42)
    put(tt, 'turtle', cx - 13, 1.2, -.5, bob=[.12, .7, 0], swing=[AX['z'], .15, .5, 0, 0])
    sign(b, cx - 10.4, 10, .1, NAMES['water'], 3.8); fringe(b, I, 16, a0=.3, a1=2.8); mark('swim', cx + 1.4, 1.2, 0)

def nap(b, cx, I):
    Z = TOP
    P(cx + 9.4, 13, Z - .3, 9.4, -.26, rz=.2); P(cx - 10.6, 12.4, Z - .3, 9., .28, rz=PI - .2); P(cx + 7.4, 15.8, Z - .3, 7.2, .14, rz=1.2); umbrella(b, cx - 5, 11.4, Z, 5.2, 8.2, (WHT, '#2fa8a0'), 12, tilt=.08)
    b.box(pl(WHT), cx + .8, 9.8, Z + 1, 6.4, 2, .3, bev=.08, seg=1)                                                               # the lounger she is asleep on
    with b.at(cx - 3.2, 9.8, Z + 1.1, ry=-.62): b.box(pl(WHT), 0, 0, 0, 2.6, 2, .3, bev=.08, seg=1)
    for x in (cx - 1.4, cx + 3.4): b.box(mt('#8f949c'), x, 9.8, Z, .2, 1.8, 1)
    b.box(pl('#c9a67a'), cx + 6.4, 9.2, Z, 1.6, 1.1, 1.3, bev=.2, seg=1); b.torus(pl('#a8845a'), cx + 6.4, 9.2, Z + 1.3, .55, .07, 10, 4)
    with b.at(cx + 6.4, 9.2, Z + 1.3, rx=PI / 2): b.torus(pl('#a8845a'), 0, 0, 0, .6, .07, 10, 4, sweep=PI)
    b.ball(pl('#f2cf62'), cx + 4.8, 8.6, Z + .16, .32, .5, sub=1); b.box(pl('#e86a8a'), cx - 8.6, 8.6, Z + .04, 1.4, .9, .06, rot=.4)
    for k in range(5): b.box(pl(('#e86a8a', WHT)[k % 2]), cx - 8.6 + math.cos(.4) * (k - 2) * .26, 8.6 + math.sin(.4) * (k - 2) * .26, Z + .1, .13, .9, .012, rot=.4)
    for sx in (0, .5): b.box(pl('#39c5d6'), cx + 3.6 + sx, 7.6 + sx * .3, Z + .03, .34, .8, .07, rot=.3, bev=.03, seg=1)                # her sandals, a book, a cold box
    b.box(pl('#e9dfc8'), cx + 5.4, 7.2, Z + .03, .8, 1.1, .16, rot=-.5); b.box(pl('#3f6fd0'), cx + 5.4, 7.2, Z + .19, .82, 1.12, .03, rot=-.5)
    b.box(pl(WHT), cx - 1.4, 12.6, Z, 1.5, 1., .9, bev=.08, seg=1); b.box(pl('#39c5d6'), cx - 1.4, 12.6, Z + .9, 1.56, 1.06, .2, bev=.06, seg=1)
    b.ball(pl(WHT), cx + 9.4, 8., Z + .6, .6, sub=2)                                                                              # a beach ball
    for k in range(3): a = k * TAU / 3; b.ball(pl(('#e23b2e', '#f2c21c', '#3f6fd0')[k]), cx + 9.4 + math.cos(a) * .2, 8. + math.sin(a) * .2, Z + .68, .5, sub=1)
    cas = M('sand', '#e6d3a4')                                                                                                   # somebody's castle
    with b.at(cx - 8.4, 6.5, Z):
        b.frustum(cas, 0, 0, -.05, 2.6, 2.2, .5, 2., 1.7)
        for sx, sy, h in ((-.8, -.6, 1.), (.8, -.6, 1.), (0, .5, 1.5), (-.8, .5, .9), (.8, .5, .9)): b.cyl(cas, sx, sy, .4, .32, h, r2=.27, seg=8); b.lathe(cas, sx, sy, .4 + h, [(.34, 0), (.34, .12), (0, .42)], 8)
        b.tube(pl('#8a6844'), [(0, .5, 2.2), (0, .5, 3.)], .025, 3, joint=False); b.prism(pl('#e23b2e'), [(0, 3.), (.5, 2.86), (0, 2.7)], .49, .02)
        b.lathe(pl('#e23b2e'), 1.9, -.5, 0, [(0, 0), (.3, 0), (.4, .6), (.36, .6), (.27, .05), (0, .05)], 10); b.tube(pl('#f2c21c'), [(2.3, .2, .05), (2.9, .6, .08)], .04, 4, joint=False); b.box(pl('#f2c21c'), 3.05, .7, .03, .3, .36, .05, rot=.6)
    with b.at(cx - 9.2, 4.6, ground(cx - 9.2, 4.6) + .2, rz=.5): dinghy(b, '#39c5d6')
    Bq(cx + 11., 10.4, Z - .2, .6, '#4a9448', PINKH); Bq(cx - 3.2, 15.6, Z - .2, .9, '#3f8a4a')
    pier(b, cx + 3); sign(b, cx + 6.2, 3.4, TOP - .5, NAMES['nap']); fringe(b, I, 60, skip=((cx + 3, 3.),)); rock(b, cx + 16.4, 12., 0, .7); mark('nap', cx + .4, 9.75, Z + 1.3)

def frog(b, cx, I):
    Z = TOP; fy = 14.5 - 3.5
    b.box(pk('#d8262c'), cx, 14.5, Z, 17, 7, 9.6); b.box(pl(WHT), cx, 14.5, Z + 9.6, 18, 7.9, .7, bev=.1, seg=1)
    with b.at(cx, 14.5, Z + 10.55, rx=.09):                                                                                      # a tin roof, with its ribs
        b.box(mt('#b8c0c4'), 0, 0, 0, 18.8, 8.8, .1)
        for k in range(32): b.tube(mt('#c8d0d4'), [(-9.2 + k * .594, -4.4, .1), (-9.2 + k * .594, 4.4, .1)], .07, 4, joint=False)
    b.box(pl('#17161a'), cx + 3.5, fy - .08, Z + .4, 2.1, .16, 8.8); b.box(pl('#3f9a4a'), cx + 4.9, fy - .08, Z + 4.8, .7, .16, 4.4); b.box(pl('#e2a02c'), cx + 4.9, fy - .08, Z + .4, .7, .16, 4.4)          # the height check
    for i in range(20): b.box(pl(WHT), cx + 2.75 + (.5 if i % 4 else .85) / 2, fy - .18, Z + .7 + i * .42, .5 if i % 4 else .85, .04, .07)
    with b.at(cx - 3.3, fy - .1, Z + 5.7):
        b.box(pl('#8e1a20'), 0, 0, 0, 9.3, .2, 2.9, bev=.08, seg=1); b.text(pl(WHT), 'YOU MUST BE THIS', 0, -.14, 1.6, .6, .05, font='Fredoka-Bold'); b.text(pl(WHT), 'TALL TO DRINK!', 0, -.14, .6, .6, .05, font='Fredoka-Bold')
    b.prism(pl('#f2cf62'), [(cx + 1.5, Z + 6.6), (cx + 2.4, Z + 7.15), (cx + 1.5, Z + 7.7)], fy - .22, .1)
    with b.at(cx - 4.4, fy - .12, Z + .9):                                                                                        # the frog in a hat
        b.box(pl(WHT), 0, 0, 0, 2.6, .16, 2.4, bev=.3, seg=2); b.ball(pl('#3f8f4a'), 0, -.3, 1.4, 1.35, .9, sub=2, sy=.5); b.ball(pl('#9fd08a'), .4, -.62, 1, .8, .7, sub=1, sy=.3)
        b.ball(pl(WHT), -.45, -.6, 2.1, .52, sub=1); b.ball(pl(INK), -.36, -.98, 2.14, .2, sub=1); b.ball(pl('#d9b46a'), -.5, -.3, 2.9, 1.5, .28, sub=1); b.ball(pl('#d9b46a'), -.6, -.3, 3.2, .8, .7, sub=1)
        b.tube(pl('#3f8f4a'), [(1.2, -.3, 1.3), (5.6, -.2, 3.4)], .26, 5, joint=False)
    for dx, col, c in ((-5.6, '#ff3cc8', [1, .25, .8]), (0, '#50ff8c', [.3, 1, .55]), (5.6, '#5a78ff', [.35, .47, 1])): b.box(ne(col), cx + dx, fy - .2, Z + 9.1, 4, .16, .22); b.fx('glow', cx + dx, fy - 1.4, Z + 6, s=13, c=c)
    b.box(pl(WHT), cx - 7.3, fy - .06, Z, 2.1, .2, 4.7); b.box(pl('#5a3a2c'), cx - 7.3, fy - .14, Z, 1.7, .2, 4.4, bev=.05, seg=1)       # the door, with a round window
    with b.at(cx - 7.3, fy - .26, Z + 3.1, rx=PI / 2): b.torus(mt(GOLD), 0, 0, 0, .46, .07, 12, 4); b.cyl(M('glass', '#27375c'), 0, 0, -.02, .42, .04, seg=12)
    b.ball(mt(GOLD), cx - 6.7, fy - .32, Z + 2.1, .11, sub=1)
    b.box(pl('#17161a'), cx + 7., fy - .08, Z + 2.7, 2.6, .16, 2.3); b.box(pk(WOODP), cx + 7., fy - .5, Z + 2.5, 3., 1., .16); b.box(pl(WHT), cx + 7., fy - .1, Z + 5., 3., .2, .22)                                 # the hatch they serve from
    for k, c in enumerate(('#3a5a3a', '#8e5a2a', '#3a5a3a')):
        with b.at(cx + 6.2 + k * .6, fy - .6, Z + 2.66, s=.26): bottle(b, 0, 0, 0, col=c)
    b.box(gw('#ffe2a0'), cx + 8.7, fy - .25, Z + 5.6, .3, .22, .44)
    with b.at(cx - 12.4, 9.6, Z):                                                                                                 # the sign she posed with
        b.box(pl('#f2cf2c'), 0, 0, 0, .55, .3, 3.4); b.prism(pl('#f6b27a'), [(-2.4, 4.3), (-1.3, 5.6), (1.3, 5.6), (2.4, 4.3), (0, 2.2)], -.2, .2)
        b.box(pl('#fbf3df'), 0, -.3, 3.9, 5.4, .1, 1); b.text(pl(INK), 'TROPHY WIFE', 0, -.38, 4.15, .52, .04, font='Fredoka-Bold')
    P(cx + 14.6, 14, Z - .3, 9.6, .22, rz=-.3); P(cx - 15.8, 13.4, Z - .3, 8.8, .24, rz=PI + .3); P(cx + 11.6, 17.4, Z - .3, 11.2, .1, rz=1.3)
    barrel(b, cx + 10.4, 12.2, Z, .8, 1.9); barrel(b, cx + 11.9, 11.6, Z, .7, 1.7, col='#6b4428'); b.cyl(mt('#c8d0d4'), cx + 10.9, 10.6, Z, .5, 1.2, seg=10); b.torus(mt('#aab0b8'), cx + 10.9, 10.6, Z + 1.2, .42, .06, 10, 4)
    with b.at(cx - 9.6, 12., Z): crate(b, 0, 0, 0, s=1.2, rz=.2, fill=('#3a5a3a', '#8e5a2a'))
    with b.at(cx - 6.2, 7., Z):                                                                                                  # a table to sit out at
        b.box(pk(WOODP), 0, 0, 1.5, 3.6, 1.5, .12)
        for sy in (-1.3, 1.3): b.box(pk(WOODP), 0, sy, .85, 3.6, .55, .1)
        for sx in (-1.3, 1.3): b.box(pk(POST), sx, 0, 0, .14, 3., .1); b.box(pk(POST), sx, 0, .8, .14, 3., .08); b.box(pk(POST), sx, 0, 0, .14, .14, 1.5)
        for q in ((-.8, .2), (.6, -.3)): b.cyl(cl('#f4c84a'), q[0], q[1], 1.62, .13, .36, seg=6)
    with b.at(cx + 13., 6.6, Z, rz=-.5):                                                                                         # a board to throw beanbags at
        with b.at(0, 0, 0, rx=.3): b.box(pk('#3f9a4a'), 0, 0, 0, 1.6, .12, 2.6); b.cyl(pl(INK), 0, -.07, 1.9, .32, .02, seg=10)
        b.ball(pl('#e23b2e'), .5, -1.3, .1, .24, .5, sub=1); b.ball(pl('#f2c21c'), -.4, -1.7, .1, .24, .5, sub=1)
    torch(b, cx - 15.2, 8.2, Z); torch(b, cx + 16., 9., Z); torch(b, cx + 3.2, 5.6, Z)
    b.cyl(pk(POST), cx - 12.6, 6.2, Z - .3, .12, 5.6, seg=6); lights(b, (cx - 12.6, 6.2, Z + 5.2), (cx - 8.5, fy - .3, Z + 9.4), 7, .8, r=.15); lights(b, (cx + 8.5, fy - .3, Z + 9.4), (cx + 14.4, 13.4, Z + 8.2), 7, .8, r=.15)
    Bq(cx - 17., 10., Z - .2, .6, '#4a9448', YEL); Bq(cx + 6.2, 17.6, Z - .2, .9, '#3f8a4a')
    pier(b, cx - 1); sign(b, cx + 2.4, 3.4, TOP - .5, NAMES['frog']); fringe(b, I, 75, skip=((cx - 1, 3.),)); rock(b, cx - 21.2, 11., 0, .8); rock(b, cx - 22., 12.2, 0, .5); mark('frog', cx + 7.4, 9.8, Z)

def marina(b, cx):
    hy = 15; hull_ = pl('#f4f6fa')                                                                                               # the big white boat behind the dock
    b.prism(hull_, [(cx - 5, .1), (cx + 19.4, .1), (cx + 22.6, 3.6), (cx - 5.6, 3.6)], hy - 2.6, 5.2); b.box(pl('#27375c'), cx + 8.4, hy - 2.66, 2.9, 27.6, .08, .22)
    for k in range(11): b.box(M('glass', '#27375c'), cx - 3 + k * 2.2, hy - 2.66, 1.7, .5, .08, .5)
    b.box(hull_, cx + 7.4, hy, 3.6, 13.6, 4.4, 2.2, bev=.3, seg=2); b.box(M('glass', '#27375c'), cx + 7.4, hy - 2.24, 4.4, 11.2, .1, .8)
    b.box(hull_, cx + 7.8, hy, 5.8, 8, 3.6, 1.8, bev=.3, seg=2); b.box(M('glass', '#27375c'), cx + 7.8, hy - 1.84, 6.4, 6, .1, .65)
    b.box(hull_, cx + 7.4, hy, 7.6, .36, .36, 3.8); b.box(hull_, cx + 7.4, hy, 9.8, 3.2, .3, .28); b.ball(hull_, cx + 6.5, hy, 9.2, .7, sub=1); b.ball(hull_, cx + 8.7, hy, 9.4, .55, sub=1); b.fx('glow', cx + 7.4, hy, 11.6, s=3.4, c=[1, .35, .3])
    b.fx('glow', cx + 7.6, hy - 3, 5.2, s=17, c=[1, .86, .6])
    b.box(pk('#d9c7a6'), cx + 8.4, hy, 3.6, 27.4, 5., .06)                                                                        # her deck, its rail, and what hangs over her side
    rail = [(cx - 5.4 + k * 2.33, hy - 2.52, 3.6) for k in range(13)]
    for x, y, z in rail: b.tube(mt('#d9dce2'), [(x, y, z), (x, y, z + 1.)], .045, 4, joint=False)
    for dz in (.5, 1.): b.tube(mt('#d9dce2'), [(rail[0][0], hy - 2.52, 3.6 + dz), (rail[-1][0], hy - 2.52, 3.6 + dz)], .035, 4, joint=False)
    b.tube(mt('#d9dce2'), [(rail[-1][0], hy - 2.52, 4.6), (cx + 22.2, hy, 4.7), (rail[-1][0], hy + 2.52, 4.6)], .04, 4, joint=False)
    for k in range(5): x = cx - 2 + k * 4.6; b.ball(pl('#fbfaf4'), x, hy - 2.84, 1.5, .3, 2., sub=1); b.tube(pl(ROPE), [(x, hy - 2.8, 2.), (x, hy - 2.56, 3.7)], .025, 3, joint=False)
    for sx in (0, 1.9): b.box(pl('#fbfaf4'), cx + 17.2 - sx, hy, 3.66, 1.5, 3., .16, bev=.06, seg=1)
    b.tube(mt('#d9dce2'), [(cx - 5.3, hy, 3.6), (cx - 5.9, hy, 5.6)], .04, 4, joint=False)
    with b.at(cx - 5.9, hy, 5.2, rz=PI): b.grid(M('flag', '#39c5d6'), 1.5, .8, 6, 2)
    for x, px in ((cx + 20.8, cx + 14.3), (cx - 5.2, cx - 14.3)): b.tube(pl(ROPE), sag((x, hy - 2.6, 3.3), (px, 7., 1.7), 7, .7), .05, 3, joint=False)
    b.box(pk('#b89878'), cx, 4.4, .86, 29, 5.6, .3); b.box(pk('#b89878'), cx, 1.66, .2, 29, .16, 1.2)                               # the dock: its boards, its rail and balusters
    for k in range(46): b.box(rnd.choice(PLANK), cx - 14.2 + k * .63, 4.4 + rnd.uniform(-.04, .04), 1.16, .56, 5.6, .24)
    for k in range(8):
        for y in (2, 6.8): px = cx - 13.5 + k * 3.86; z0 = ground(px, y) - .3; b.cyl(pk(POST), px, y, z0, .26, 1.4 - z0, seg=6)
    for z in (2.3, 4.2): b.box(pk('#c9a98a'), cx, 7, z, 29, .34, .36)
    for k in range(21): x = cx - 14 + k * 1.4; b.lathe(pk('#c9a98a'), x, 7, 2.6, [(.12, 0), (.34, .5), (.34, 1.1), (.12, 1.6)], 6)
    for x in (cx - 14.3, cx + 14.3): b.box(pk(POST), x, 7, 1.4, .34, .34, 6)
    lights(b, (cx - 14.3, 7, 7.3), (cx, 7, 7.1), 8, 1.1, WARM, .22); lights(b, (cx, 7, 7.1), (cx + 14.3, 7, 7.3), 8, 1.1, WARM, .22); b.box(pk(POST), cx, 7, 4.5, .2, .2, 2.7)
    for k in range(6): x = cx - 12.5 + k * 5.; b.box(mt(IRON), x, 1.9, 1.4, .5, .12, .1); b.box(mt(IRON), x, 1.9, 1.5, .8, .1, .07)       # cleats
    b.box(pl('#b9b2a4'), cx, 4.2, 3.05, 6.6, 1.9, .26, bev=.08, seg=1); b.box(pl('#8f8676'), cx, 4.2, 1.4, .5, .5, 1.7)             # the table, and the pasta
    b.lathe(pl(WHT), cx + .1, 4, 3.31, [(.7, 0), (1.3, .1), (1.45, .22), (1.2, .12), (0, .1)], 14)
    for k in range(12): a = k * 1.9; b.tube(pl(('#f0a03c', '#e2742c')[k % 3 == 0]), [(cx + .1 + math.cos(a) * .7, 4 + math.sin(a) * .5, 3.46), (cx + .1 + math.cos(a + 1) * .3, 4 + math.sin(a + 1) * .3, 3.7), (cx + .1 + math.cos(a + 2.2) * .7, 4 + math.sin(a + 2.2) * .5, 3.48)], .06, 3)
    b.cyl(cl('#f4ecaa'), cx - 2.3, 4.1, 3.31, .26, .95, seg=8); b.cyl(cl('#fbfaf4'), cx + 2.2, 4.3, 3.31, .24, .6, seg=8); b.fx('glow', cx, 4, 4.6, s=8, c=[1, .78, .5])
    b.cyl(mt(IRON), cx - 1.3, 4.7, 3.31, .14, .06, seg=6); b.cyl(gw('#ffd98a'), cx - 1.3, 4.7, 3.37, .1, .3, seg=6)                    # a candle
    b.box(pl(WHT), cx - 11.6, 5.9, 1.4, 2.4, 1.2, 1.1, bev=.1, seg=1); b.box(pl('#e6e2d6'), cx - 11.6, 5.9, 2.5, 2.5, 1.3, .14, bev=.05, seg=1)   # a locker, lobster pots, a coil of rope, a lifebelt
    for q in ((cx + 11.6, 5.8, 1.4, .1), (cx + 12.9, 5.6, 1.4, -.2), (cx + 12.2, 5.7, 2.36, .3)): crate(b, q[0], q[1], q[2], s=1.2, rz=q[3])
    for k in range(3): b.torus(pl(ROPE), cx + 10.4, 2.9, 1.46 + k * .1, .5 - k * .06, .06, 12, 4)
    with b.at(cx + 14.3, 6.78, 4.6, rx=PI / 2): b.torus(pl('#f2603c'), 0, 0, 0, .52, .15, 14, 6); [b.box(pl(WHT), math.cos(a) * .52, math.sin(a) * .52, -.17, .3, .3, .34, rot=a) for a in (0, PI / 2, PI, PI * 1.5)]
    px, py = cx - 19.5, 3.4; z0 = ground(px, py) - .3; b.cyl(pk(POST), px, py, z0, .3, 2.6 - z0, seg=8); b.torus(pl(ROPE), px, py, 1.9, .32, .07, 8, 4); gull(b, px, py, 2.6, 1.9, .34)      # a post with a gull on it
    for name, x, y, col, ph in (('tender', cx + 18.6, 4.2, '#fbfaf4', 0.), ('skiff', cx - 17.6, 8.6, '#f2c21c', 2.)):
        d = Build(); dinghy(d, col, oars=name == 'skiff'); put(d, name, x, y, 0, bob=[.07, 1.5, ph], swing=[AX['x'], .05, 1.1, ph, 0])
    b.tube(pl(ROPE), sag((cx + 16.4, 4.2, .6), (cx + 14.3, 2.6, 1.5), 5, .3), .035, 3, joint=False)
    sl = Build(); sloop(sl, sails=False); put(sl, 'sloop', cx - 27, 13.5, 0, bob=[.06, 1.2, 1.], swing=[AX['x'], .03, .9, 1., 0])
    sign(b, cx - 12.6, 2.4, 1.4, NAMES['marina']); mark('dinner', cx, 4.9, 1.4)

def under(b):
    """The bottom of the sea, where it can be seen: beds of turtle grass, heads of coral, sea fans, rocks, and fish over them."""
    weed = [pl(c) for c in ('#3c7a6c', '#2f6a62', '#4a8a72')]; n = 0
    while n < 230:
        x = rnd.uniform(-285, 285); y = rnd.uniform(-5, 34); g = ground(x, y)
        if g > -1.1 or (abs(y - LANE) < 3): continue
        n += 1; k = rnd.random()
        if k < .55:
            for _ in range(rnd.randint(3, 7)): r = rnd.uniform(.8, 2.2); px, py = x + rnd.uniform(-2.6, 2.6), y + rnd.uniform(-1.5, 1.5); b.ball(rnd.choice(weed), px, py, ground(px, py) - .05, r, .16 / r + .05, sub=1, sy=rnd.uniform(.55, .9))
        elif k < .8:
            c = rnd.choice(('#d98a7a', '#b07ac0', '#e8b25a', '#e87a6a', '#7aa8b8')); b.ball(pl(c), x, y, g, rnd.uniform(.4, .8), .75, sub=2)
            for _ in range(rnd.randint(2, 5)): a = rnd.uniform(0, TAU); d = rnd.uniform(.5, 1.2); b.ball(pl(rnd.choice(('#d98a7a', '#b07ac0', '#e8b25a', '#f2a0b0'))), x + math.cos(a) * d, y + math.sin(a) * d, ground(x, y) - .02, rnd.uniform(.2, .42), .9, sub=1)
            if rnd.random() < .6:
                fan = pl(rnd.choice(('#c05a8a', '#e87a3c', '#8a5ac0')))
                for i in range(5): a = -.8 + i * .4; b.tube(fan, [(x + .9, y, g), (x + .9 + math.sin(a) * .5, y + .1, g + .6), (x + .9 + math.sin(a) * 1.1, y, g + 1.1 + .2 * math.cos(a))], .04, 3, joint=False)
        else:
            rock(b, x, y, g + .1, rnd.uniform(.5, 1.1), '#8a8478'); rock(b, x + rnd.uniform(-1, 1), y + .8, g, rnd.uniform(.3, .6), '#7f7a6e')
    for cx, py, col in ((SX['home'] - 3, -3.6, '#f2c21c'), (SX['cafe'] - 2.2, -3.8, '#3f6fd0'), (SX['nap'] + 3, -3.6, '#f08a3c'), (SX['frog'] - 1, -3.4, '#f2c21c'), (SX['sunset'] - 3, -3.6, '#e86a8a'), (SX['water'] + 6, 3.6, '#3f6fd0'), (SX['marina'] + 3, 0., '#f08a3c')):
        for _ in range(9):                                                                                                       # a shoal under each jetty
            x = cx + rnd.uniform(-3.4, 3.4); y = py + rnd.uniform(-1.4, 1.6); z = rnd.uniform(-.9, -.4) if ground(x, y) < -1.1 else ground(x, y) + .25
            with b.at(x, y, z, rz=rnd.uniform(-.5, .5) + (PI if rnd.random() < .5 else 0)): b.ball(pl(col), 0, 0, 0, .1, 1.3, sub=1, sx=3.2); b.raw(pl(col), [(-.28, 0, 0), (-.5, 0, .14), (-.5, 0, -.14)], [(0, 1, 2)])

def build():
    random.seed(242); W, D, H = 470, 60, 30; begin(W, D, H); b = Build(); LIB.clear(); NTH[0] = 0
    villa(b, SX['home'], False, I_HOME); cafe(b, SX['cafe'], I_CAFE); sandbar(b, SX['water'], I_BAR); nap(b, SX['nap'], I_NAP); frog(b, SX['frog'], I_FROG); villa(b, SX['sunset'], True, I_EVE); marina(b, SX['marina'])
    for sid, x in SX.items(): mark('s_' + sid, x, LANE, 0)
    for i, (x, y, s) in enumerate(CAYS):                                                                                         # far-off cays, to give the water some distance
        P(x + 1, y, .9 * s, 5.5 * s, .2, rz=random.uniform(0, 6), nuts=False, far=True); Bq(x - 2.4 * s, y, .6 * s, .7 * s, '#4f9a50', far=True)
        if i % 2: P(x - 1.6 * s, y + .8, .8 * s, 4. * s, .3, rz=random.uniform(0, 6), nuts=False, far=True)
        rock(b, x + 5.6 * s, y - 1.4, .1, .7 * s, '#9a9486')
    for x, y, s, band in ((-118, 40, .8, '#c8443a'), (58, 43, .7, '#2f62c0'), (176, 41, .85, '#2fa8a0')):                             # boats out under sail
        with b.at(x, y, 0, rz=rnd.uniform(-.4, .4)): sloop(b, band=band, s=s)
    with b.at(112, 45, 0):                                                                                                       # a light on a rock
        for q in ((0, 0, 3.), (2.6, -.6, 1.7), (-2.4, .4, 1.9), (1., 1.6, 1.5)): rock(b, q[0], q[1], .2, q[2], '#8a8478', .5)
        b.lathe(pl(WHT), 0, 0, 1.3, [(1.1, 0), (.8, 6.4)], 12, alt=None); b.cyl(pl('#e23b2e'), 0, 0, 3.2, 1.02, 1.5, r2=.95, seg=12); b.cyl(pl('#e23b2e'), 0, 0, 6.1, .9, 1., r2=.84, seg=12)
        b.cyl(mt(IRON), 0, 0, 7.7, 1.1, .12, seg=12); b.cyl(gw('#ffe9a6'), 0, 0, 7.82, .6, .9, seg=10); b.lathe(pl('#e23b2e'), 0, 0, 8.72, [(.9, 0), (.0, .8)], 12); b.fx('glow', 0, 0, 8.2, s=8, c=[1, .9, .6])
    under(b); b.done('room')
    # ---- the sand, as one surface
    xs = [-290 + i * .75 for i in range(775)]; ys = [-34 + j * 2.5 for j in range(12)] + [-4 + j * .6 for j in range(44)] + [22.5 + j * 1.15 for j in range(24)]; cuts = (0, 334, 510, len(xs) - 1)
    for k in range(3):                                                                                                           # in three lengths, joined out in deep water
        cx_ = xs[cuts[k]:cuts[k + 1] + 1]; nx = len(cx_); sd = Build()
        sd.raw(M('sand', SAND), [(x, y, ground(x, y)) for y in ys for x in cx_], [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(len(ys) - 1) for i in range(nx - 1)]); sd.done('sand%d' % k)
    sx_, sy_, x0, x1, y0, y1, lo, hi = 776, 112, -290., 290., -34., 49., -3.6, 1.4
    hs = bytes(round(255 * max(0., min(1., (ground(x0 + (x1 - x0) * i / (sx_ - 1), y0 + (y1 - y0) * j / (sy_ - 1)) - lo) / (hi - lo)))) for j in range(sy_) for i in range(sx_))
    DATA['shore'] = dict(nx=sx_, ny=sy_, x0=x0, x1=x1, y0=y0, y1=y1, lo=lo, hi=hi, h=base64.b64encode(hs).decode())
    # ---- the boat: white, with a blue stripe and a blue top, a wheel, a flag at the stern. Its bow is at +x.
    bt = Build(); hw = pl(WHT); blue = pl('#2f62c0')
    with bt.at(.25, 0, 1.7): G = hull(bt, hw, 12.7, 1.78, 2.2, n=14, bow=.42, rise=.4, stripe=(blue, .16, .42)); deck(bt, pl('#e6eaf0'), G, -.22)
    for x in (-2.1, 1.2): bt.box(pl('#dfe6ee'), x, 0, 1.54, 1.5, 2.4, .5, bev=.1, seg=1); bt.box(blue, x, 0, 2.04, 1.44, 2.3, .26, bev=.1, seg=1)
    bt.box(pl('#e6eaf0'), 3.5, 0, 1.54, 1.2, 1.9, 1.96, bev=.2, seg=1); bt.tube(cl('#bfe0f0'), [(4.2, -.8, 3.4), (4.9, -.8, 4.7), (4.9, .8, 4.7), (4.2, .8, 3.4)], .06, 4)
    bt.raw(cl('#bfe0f0'), [(4.2, -.8, 3.4), (4.9, -.8, 4.7), (4.9, .8, 4.7), (4.2, .8, 3.4)], [(0, 1, 2, 3)])
    with bt.at(3.2, 0, 3.3, ry=-.9): bt.torus(pl(INK), 0, 0, 0, .55, .08, 12, 4); [bt.tube(pl(INK), [(0, 0, 0), (math.cos(a) * .55, math.sin(a) * .55, 0)], .04, 3, joint=False) for a in (0, TAU / 3, 2 * TAU / 3)]
    for x in (-4.2, 3):
        for sy in (-1.5, 1.5): bt.tube(mt('#d9dce2'), [(x, sy, 1.5), (x + .35, sy, 6.4)], .09, 4, joint=False)
    bt.prism(blue, [(-5, 6.3), (-1, 6.75), (3.8, 6.4), (3.8, 6.7), (-1, 7.05), (-5, 6.6)], -1.75, 3.5)
    bt.tube(mt('#8f949c'), [(-5.9, 0, 1.7), (-6.2, 0, 3.9)], .06, 4, joint=False); bt.ball(gw('#f2b45c'), 5.4, 0, 2.3, .22, sub=1)
    with bt.at(-6.2, 0, 3.5, rz=PI): bt.grid(M('flag', '#39c5d6'), 1.5, .8, 6, 2)
    bt.box(pl('#2a2a33'), -6.65, 0, 1.3, .8, .9, 1.3, bev=.2, seg=1); bt.box(pl('#8f949c'), -6.55, 0, -.9, .3, .26, 2.3); bt.box(pl('#e23b2e'), -6.66, -.46, 1.9, .5, .02, .16)       # the motor
    with bt.at(-6.8, 0, -.7, ry=PI / 2): bt.torus(mt('#8f949c'), 0, 0, 0, .3, .05, 8, 4)
    bt.box(pl(WHT), -4.5, .5, 1.54, 1.2, .8, .7, bev=.06, seg=1); bt.box(blue, -4.5, .5, 2.24, 1.26, .86, .14, bev=.05, seg=1)                                       # a cold box, fenders, a rail at the bow, the anchor
    for x in (-3.2, 2.6): bt.ball(pl('#fbfaf4'), x, -1.86, 1., .22, 2., sub=1); bt.tube(pl(ROPE), [(x, -1.84, 1.4), (x, -1.7, 1.9)], .025, 3, joint=False)
    bt.tube(mt('#d9dce2'), [(4.6, -1.2, 1.9), (4.9, -1.15, 2.6), (6.4, -.3, 2.8), (6.4, .3, 2.8), (4.9, 1.15, 2.6), (4.6, 1.2, 1.9)], .05, 4, joint=True)
    bt.tube(mt('#5a5f68'), [(6.3, 0, 2.05), (6.9, 0, 1.9)], .06, 4, joint=False); bt.box(mt('#5a5f68'), 6.9, 0, 1.7, .1, .7, .1)
    bt.tube(pl(INK), [(-5.6, -1.2, 1.7), (-6.6, -1.5, 5.6)], .03, 3, joint=False)                                                  # a rod, in case
    put(bt, 'boat', X(300), LANE, 0)
    mark('seat_j', -2.1, 0, 2.2); mark('seat_f', 1.2, 0, 2.2)
    by = Build(); by.lathe(pl('#e23b2e'), 0, 0, -.5, [(0, 0), (.6, .2), (.62, 2.2), (.3, 2.5)], 10); by.cyl(pl(WHT), 0, 0, .55, .64, .5, seg=10); by.ball(gw('#f2cf62'), 0, 0, 2.2, .26, sub=1)
    put(by, 'buoy', SX['water'] + 11, 4, 0, bob=[.16, 1.6, 0], swing=[AX['y'], .08, 1.2, 0, 0])
    for k, x in enumerate((-168, -104, -40, 24, 92, 163)):                                                                        # markers for the channel, green and red by turns
        m = Build(); c = ('#2f9a5a', '#e23b2e')[k % 2]; m.lathe(pl(c), 0, 0, -.4, [(0, 0), (.5, .15), (.5, 1.), (.2, 1.3)], 10); m.tube(mt('#8f949c'), [(0, 0, .9), (0, 0, 2.4)], .05, 4, joint=False)
        (m.cyl(pl(c), 0, 0, 2.2, .3, .5, seg=4) if k % 2 else m.lathe(pl(c), 0, 0, 2.2, [(.34, 0), (0, .6)], 8)); m.ball(gw('#f2cf62'), 0, 0, 2.9, .13, sub=1)
        put(m, 'mark%d' % k, x, 1.5 + (k % 3) * .8, 0, bob=[.12, 1.4 + k * .1, k], swing=[AX['y'], .09, 1.1, k, 0])
    camera((0, -3, 6), ph=1.3, w=56, h=31, lim={'d': [.5, 1.5], 'th': .3, 'ph': [1.05, 1.5]})
    light(bg='#2f7fd6', bg2='#dff3f6', sky='#f4fbff', ground='#bfe6e0', fill=.76, sun='#fff6e0', key=1.05, lamps=0)
