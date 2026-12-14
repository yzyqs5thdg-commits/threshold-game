"""The reef: the sea bed under the yacht in the Bahamas, to swim about in. A bowl of sand dunes with a mound of rock and coral
in the middle, an arch to swim through, a stand of kelp, the ribs of an old boat, a treasure chest, a giant clam with a pearl
in it, an octopus on a rock, and the things that live there (turtles, a manta ray, fish, jellyfish), which the page (reef.js)
sets swimming. The two friends are modelled here as well, in parts, as they are for the ring."""
from roomkit import *
import roomkit
from rooms import ring

SURF = 130                                                                    # the height of the water's surface
CORAL = ['#f0708a', '#f6a23c', '#9c7ae0', '#f25c4c', '#f4dc6a', '#4cc6c0', '#ff9ac0', '#7ad08a']
ROCKS = []                                                                    # [x, up, front, radius] of whatever is solid, for the page

def floor(x, y):
    """How high the sand is. (reef.js has the same sum, so that nobody swims through it.)"""
    r = math.hypot(x, y)
    return 12 + 6 * math.sin(x * .021 + 1.3) * math.cos(y * .017 + .4) + 3.2 * math.sin(x * .047 + y * .039) + 2 * math.cos(x * .09 - y * .07 + 2) + 414 * max(0, r / 210 - .62) ** 2
def ground(x, y):
    """…and how high whatever is there is, rocks included."""
    z = floor(x, y)
    for rx, ru, rf, rr in ROCKS:
        d = math.hypot(x - rx, y + rf)
        if d < rr * .92: z = max(z, ru + math.sqrt(rr * rr - d * d) * .86)
    return z

def rock(b, rnd, x, y, r, lift=0, cols=('#7d8794', '#6c7788', '#8a9198')):
    z = floor(x, y) + lift
    for k in range(rnd.randint(3, 5)):
        a = rnd.uniform(0, TAU); d = rnd.uniform(0, r * .55) if k else 0; rr = r * (rnd.uniform(.5, .78) if k else .9)
        b.ball(pl(cols[k % len(cols)]), x + math.cos(a) * d, y + math.sin(a) * d, z + rr * .3, rr, sz=rnd.uniform(.72, 1.1), sub=2, sx=rnd.uniform(.85, 1.2), sy=rnd.uniform(.85, 1.2))
    ROCKS.append([round(x, 1), round(z + r * .3, 1), round(-y, 1), round(r * .84, 1)])

# ------------------------------------------------------------------ what grows
def brain(b, rnd, x, y, z, c):
    r = rnd.uniform(2.6, 5.6); b.ball(pl(c), x, y, z + r * .3, r, sz=.74, sub=2)
    for k in range(3): a = rnd.uniform(0, TAU); b.ball(pl(shade(c, 1.25)), x + math.cos(a) * r * .5, y + math.sin(a) * r * .5, z + r * .62, r * .36, sz=.6, sub=1)
def stag(b, rnd, x, y, z, c):
    m, tip = pl(c), pl(shade(c, 1.45))
    def branch(p, d, ln, r, depth):
        e = p + d * ln; b.tube(m if depth else tip, [p[:], e[:]], r, 5, joint=False)
        if depth:
            for k in range(rnd.randint(2, 3)):
                q = (d + Vector((rnd.uniform(-.8, .8), rnd.uniform(-.8, .8), rnd.uniform(.1, .5)))).normalized(); branch(e, q, ln * .74, r * .7, depth - 1)
    for k in range(rnd.randint(2, 3)): branch(Vector((x, y, z - .5)), Vector((rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), 1)).normalized(), rnd.uniform(2.6, 4.2), rnd.uniform(.5, .7), 2)
def fan(b, rnd, x, y, z, c):
    R = rnd.uniform(4.5, 8.5); pts = [(-.5, 0), (.5, 0)] + [(R * (1 + .07 * math.sin(a * 11)) * math.cos(a), R * (1 + .07 * math.sin(a * 11)) * math.sin(a)) for a in (.3 + (PI - .6) * k / 14 for k in range(15))]
    with b.at(x, y, z - .4, rz=rnd.uniform(0, PI)):
        b.cyl(pl(shade(c, .7)), 0, 0, 0, .4, 2.2, seg=6)
        with b.at(0, 0, 2): b.prism(pl(c), pts, -.14, .28)
        for k in range(5): a = .5 + (PI - 1) * k / 4; b.tube(pl(shade(c, .72)), [(0, 0, 2.1), (R * .9 * math.cos(a), 0, 2 + R * .9 * math.sin(a))], .17, 4, joint=False)
def table(b, rnd, x, y, z, c):
    R = rnd.uniform(4.5, 8); h = rnd.uniform(2.4, 4.6); b.cyl(pl(shade(c, .7)), x, y, z - .5, 1.1, h + .5, r2=1.6, seg=8); b.ball(pl(c), x, y, z + h, R, sz=.13, sub=2); b.ball(pl(shade(c, 1.3)), x, y, z + h + .3, R * .7, sz=.1, sub=2)
def tubes(b, rnd, x, y, z, c):
    for k in range(rnd.randint(3, 6)):
        r = rnd.uniform(.8, 1.5); h = rnd.uniform(3, 7.5)
        with b.at(x + rnd.uniform(-2, 2), y + rnd.uniform(-2, 2), z - .5, rx=rnd.uniform(-.28, .28), ry=rnd.uniform(-.28, .28)): b.lathe(pl(c), 0, 0, 0, [(r * .55, 0), (r, h), (r * .7, h), (r * .45, h * .3)], 8); b.cyl(pl(shade(c, .5)), 0, 0, h * .3, r * .45, .05, seg=8)
def anemone(b, rnd, x, y, z, c):
    b.ball(pl(shade(c, .8)), x, y, z + .4, 1.7, sz=.62, sub=1)
    for k in range(13):
        a = k * TAU / 13 + rnd.uniform(-.2, .2); o = rnd.uniform(.3, 1.1); h = rnd.uniform(1.8, 2.8); b.tube(pl(c), [(x + math.cos(a) * o, y + math.sin(a) * o, z + 1.1), (x + math.cos(a) * o * 2.1, y + math.sin(a) * o * 2.1, z + 1.1 + h)], .24, 4, joint=False); b.ball(pl('#fff3e4'), x + math.cos(a) * o * 2.1, y + math.sin(a) * o * 2.1, z + 1.1 + h, .32, sub=1)
def grass(b, rnd, x, y, z):
    for k in range(rnd.randint(4, 6)):
        h = rnd.uniform(3.5, 7.5)
        with b.at(x + rnd.uniform(-1.4, 1.4), y + rnd.uniform(-1.4, 1.4), z - .3, rz=rnd.uniform(0, TAU), rx=rnd.uniform(-.3, .3)): b.frustum(pl(('#3f9a6a', '#58b06e', '#2f8a66')[k % 3]), 0, 0, 0, .6, .14, h, .1, .06, ox=rnd.uniform(-1, 1))
def starfish(b, x, y, z, s=1, c='#f0803c', rz=0):
    with b.at(x, y, z, rz=rz, s=s):
        b.ball(pl(c), 0, 0, .1, .8, sz=.45, sub=1)
        for k in range(5):
            with b.at(rz=k * TAU / 5): b.ball(pl(c), 1.25, 0, .08, 1, sz=.3, sub=1, sx=1.5, sy=.46); b.ball(pl(shade(c, 1.4)), 1.1, 0, .3, .2, sub=1); b.ball(pl(shade(c, 1.4)), 1.9, 0, .22, .15, sub=1)

# ------------------------------------------------------------------ what swims (each made facing the front, about its own middle, in parts the page moves)
def turtle():
    sh, sc2, sk, park = pl('#4f7a52'), pl('#74a25e'), pl('#a8c477'), (0, 0, -60)
    b = Build(); b.ball(sh, 0, 0, 0, 5, sz=.46, sub=3, sx=.86, sy=1.08); b.ball(pl('#efe3a8'), 0, 0, -.55, 4.7, sz=.3, sub=2, sx=.84, sy=1.04)
    for x, y, r in ((0, -2.7, 1.5), (0, 0, 1.75), (0, 2.7, 1.4), (-2.3, -1.4, 1.2), (2.3, -1.4, 1.2), (-2.3, 1.5, 1.15), (2.3, 1.5, 1.15)):
        b.ball(sc2, x, y, 2.3 * math.sqrt(max(.05, 1 - (x / 4.3) ** 2 - (y / 5.4) ** 2)) - .22, r, sz=.32, sub=1)
    b.ball(sk, 0, -6.2, .35, 1.8, sub=2, sy=1.12); b.ball(sk, 0, 5.7, -.2, .7, sub=1, sy=1.9, sz=.6)
    for sx in (-1, 1): b.ball(pl('#fbfaf4'), sx * 1.12, -7.05, .85, .46, sub=1); b.ball(pl('#1c1c22'), sx * 1.26, -7.3, .9, .28, sub=1); b.ball(pl('#f4a8a0'), sx * 1.5, -6.5, .1, .36, sub=1, sx=.5)
    b.done('turtle_body', park)
    for side, sx in (('L', 1), ('R', -1)):
        f = Build()
        with f.at(rz=-sx * .5): f.ball(sk, sx * 3.3, 0, 0, 1, sz=.2, sub=2, sx=3.5, sy=1.25); f.ball(sh, sx * 4.4, .1, .1, 1, sz=.16, sub=1, sx=1.7, sy=.8)
        f.done('turtle_f' + side, park)
        h = Build()
        with h.at(rz=sx * .7): h.ball(sk, sx * 1.7, 0, 0, 1, sz=.18, sub=1, sx=1.9, sy=1)
        h.done('turtle_h' + side, park)
def manta():
    top, pale, park = pl('#27364f'), pl('#eef3f5'), (0, 0, -60)
    b = Build(); b.ball(top, 0, 0, 0, 6, sz=.3, sub=3, sx=.8, sy=1.25); b.ball(pale, 0, 0, -.5, 5.8, sz=.24, sub=2, sx=.78, sy=1.22)
    for sx in (-1, 1): b.ball(top, sx * 2.3, -7.5, -.2, .85, sub=1, sy=2.1, sz=.7); b.ball(pl('#fbfaf4'), sx * 3.5, -5.4, .5, .44, sub=1); b.ball(pl('#1c1c22'), sx * 3.72, -5.6, .52, .26, sub=1)
    b.tube(top, [(0, 6.5, 0), (0, 13, .2), (0, 22, 0)], .24, 4, joint=False); b.done('manta_body', park)
    wing = [(0, -5.6), (9, -2.6), (17, 1), (17.7, 2.4), (10, 4.3), (0, 5.7)]
    for side, sx in (('L', 1), ('R', -1)):
        w = Build()
        with w.at(sx=sx): w.poly(top, wing, -.3, .62); w.poly(pale, [(x * .95, y * .9) for x, y in wing], -.44, .16)
        w.done('manta_w' + side, park)
def fish(name, body, fin, band=None):
    b = Build(); b.ball(pl(body), 0, 0, 0, 1.5, sz=.8, sub=2, sx=.42, sy=1.25)
    with b.at(rz=PI / 2): b.prism(pl(fin), [(1.5, 0), (3.2, 1.3), (2.75, 0), (3.2, -1.3)], -.07, .14); b.prism(pl(fin), [(-.7, 1.02), (.9, 1.9), (1.15, .95)], -.06, .12)
    if band:
        for y in (-.55, .75): b.ball(pl(band), 0, y, 0, 1.53, sz=.8 * (1 - (y / 2.2) ** 2), sub=1, sx=.43, sy=.17)
    for sx in (-1, 1): b.ball(pl('#fbfaf4'), sx * .5, -1.1, .28, .3, sub=1); b.ball(pl('#1c1c22'), sx * .62, -1.16, .28, .17, sub=1)
    b.done(name, (0, 0, -60))
def jelly():
    rnd = random.Random(5); b = Build(); b.lathe(gw('#ff9fd8'), 0, 0, 0, [(0, 3.2), (1.5, 2.9), (2.7, 1.9), (3.1, .6), (2.8, 0), (2, .5), (0, .9)], 14)
    for k in range(8):
        a = k * TAU / 8; ph = rnd.uniform(0, 6); ln = rnd.uniform(6, 9.5)
        ring.sweep(b, [(pl('#ffe9f6'), 1)], [(math.cos(a) * 1.7 + math.sin(u * 5 + ph) * .5 * u, math.sin(a) * 1.7 + math.cos(u * 4 + ph) * .5 * u, .5 - u * ln) for u in (i / 5 for i in range(6))], [.2, .18, .15, .12, .09, .04], seg=4, steps=2)
    b.done('jelly', (0, 0, -60))
def octopus(x, y, z):
    c, rnd = '#e8647e', random.Random(11); b = Build(); b.ball(pl(c), 0, .4, 3.5, 3, sz=1.18, sub=3); b.ball(pl(shade(c, .85)), 0, 0, 1.3, 2.6, sz=.5, sub=2)
    for sx in (-1, 1): b.ball(pl('#fbfaf4'), sx * 1.15, -2.2, 3.5, .8, sub=2); b.ball(pl('#1c1c22'), sx * 1.2, -2.85, 3.5, .42, sub=1); b.ball(pl('#f6a0b4'), sx * 2.1, -1.9, 2.5, .5, sub=1, sy=.4)
    for k in range(8):
        a = (k + .5) * TAU / 8; ca, sa = math.cos(a), math.sin(a); cu = rnd.uniform(-1.2, 1.2)
        ring.sweep(b, [(pl(c), .7), (pl(shade(c, 1.3)), 1)], [(ca * 1.6, sa * 1.6, 1.6), (ca * 3.8, sa * 3.8, .9), (ca * 5.8 - sa * cu, sa * 5.8 + ca * cu, .5), (ca * 7 - sa * cu * 2.2, sa * 7 + ca * cu * 2.2, .9), (ca * 6.6 - sa * cu * 3, sa * 6.6 + ca * cu * 3, 1.8)], [.95, .78, .56, .36, .14], seg=6, steps=3)
    b.done('octo', (x, y, z), dict(bob=[.05, 1.3, 0]))

# ------------------------------------------------------------------ the two of them, for swimming: the ring's build, without the gloves and with fins
def swimmer(who):
    L = ring.LOOKS[who]; sk = pl(L['skin']); P = who + '_'; park = (0, 0, -60); fin = pl('#f4a8c0' if who == 'j' else '#d8262c'); C, R = ring.HEAD_C, ring.HEAD_R
    b = Build()
    with b.at(0, 0, 0, sy=.76):
        b.lathe(pl(L['shorts']), 0, 0, -.6, [(0, 0), (1.45, .12), (1.84, .9), (1.76, 2)], 22); b.lathe(pl(L['top']), 0, 0, 1.3, [(1.72, 0), (1.86, .9), (1.8, 1.8), (1.42, 2.36), (.86, 2.56), (0, 2.6)], 22); b.torus(pl(L['trim']), 0, 0, 1.38, 1.76, .17, 22, 6)
    for sx in (-1, 1): b.ball(sk, sx * 1.7, 0, 3.4, .68, sub=2)
    b.lathe(sk, 0, 0, 3.55, [(.7, 0), (.6, .5), (.58, 1.4)], 14); b.torus(mt(GOLD), 0, -.04, 3.98, .7, .045, 18, 4); b.done(P + 'body', park)
    hd = Build(); hd.ball(sk, 0, 0, C, R, sz=.97, sub=4); hd.ball(sk, 0, -R + .06, C - .5, .17, sub=2)
    for sx in (-1, 1): hd.ball(sk, sx * 2.5, .25, C - .3, .42, sub=1, sx=.5)
    ring.hair(hd, L); hd.done(P + 'head', park)
    for side, sx in (('L', 1), ('R', -1)):
        g = Build(); g.lathe(sk, 0, 0, -3.7, [(.44, 0), (.52, 1.5), (.72, 3.7)], 12); g.ball(sk, 0, 0, -3.7, .46, sub=1)                                # a leg about the hip, and its fin
        g.lathe(fin, 0, 0, -4.3, [(.5, 0), (.56, .8)], 10); g.frustum(fin, 0, -.1, -8.2, 2.3, .14, 4, .9, .6); g.done(P + 'leg' + side, park)
        u = Build(); u.lathe(sk, 0, 0, -2.2, [(.46, 0), (.54, 2.2)], 12); u.ball(sk, 0, 0, -2.2, .47, sub=1); u.done(P + 'arm' + side, park)
        f = Build(); f.lathe(sk, 0, 0, -1.9, [(.38, 0), (.46, 1.9)], 12); f.ball(sk, 0, 0, -2.25, .56, sub=2, sz=1.15); f.done(P + 'fore' + side, park)

def build():
    rnd = random.Random(7); begin(600, 600, SURF); b = Build(); ROCKS.clear()
    # ---- the sand, in dunes, rising all round to the shore
    N, S = 66, 310; V = [((i / N * 2 - 1) * S, (j / N * 2 - 1) * S, floor((i / N * 2 - 1) * S, (j / N * 2 - 1) * S)) for j in range(N + 1) for i in range(N + 1)]
    b.raw(M('sand', '#e9dab0'), V, [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(N) for i in range(N)])
    # ---- rock: the mound in the middle, an arch, a pinnacle, and odd boulders
    for x, y, r in ((0, 30, 27), (-28, 46, 18), (31, 20, 20), (14, 64, 17), (-20, 6, 14), (40, 52, 12)): rock(b, rnd, x, y, r)
    for k in range(9):
        a = k * PI / 8; x, zz = -88 + 23 * math.cos(a), 30 * math.sin(a); r = 9.5 - 2.4 * math.sin(a); z = floor(x, 2) + zz
        b.ball(pl(('#7d8794', '#6c7788')[k % 2]), x, 2 + rnd.uniform(-2, 2), z, r, sz=rnd.uniform(.85, 1.05), sub=2, sy=1.25); ROCKS.append([round(x, 1), round(z, 1), -2, round(r * .82, 1)])
    rock(b, rnd, 122, -62, 19); rock(b, rnd, 122, -62, 12, lift=17); rock(b, rnd, 124, -60, 8, lift=29); rock(b, rnd, 62, -48, 11)
    for k in range(16):
        a = rnd.uniform(0, TAU); d = rnd.uniform(60, 190); rock(b, rnd, math.cos(a) * d, math.sin(a) * d, rnd.uniform(4, 10))
    # ---- coral and weed, thick round the rocks and thinner over the sand
    near = [(0, 30, 44), (-88, 2, 30), (98, 72, 30), (122, -62, 26), (-112, 92, 26), (62, -48, 20), (-40, -72, 22), (0, -110, 26)]
    kinds = (brain, stag, fan, table, tubes, anemone, stag, brain, fan)
    for n in range(190):
        if n % 4: cx, cy, cr = near[n % len(near)]; x, y = cx + rnd.gauss(0, cr * .55), cy + rnd.gauss(0, cr * .55)
        else: a = rnd.uniform(0, TAU); d = rnd.uniform(20, 185); x, y = math.cos(a) * d, math.sin(a) * d
        if math.hypot(x, y) > 195 or math.hypot(x - 112, y - 48) < 9 or math.hypot(x + 112, y - 92) < 10 or math.hypot(x - 62, y + 48) < 8: continue
        kinds[rnd.randrange(len(kinds))](b, rnd, x, y, ground(x, y), CORAL[rnd.randrange(len(CORAL))])
    for n in range(70): a = rnd.uniform(0, TAU); d = rnd.uniform(10, 200); x, y = math.cos(a) * d, math.sin(a) * d; grass(b, rnd, x, y, floor(x, y))
    for n in range(26):
        a = rnd.uniform(0, TAU); d = rnd.uniform(15, 180); x, y = math.cos(a) * d, math.sin(a) * d; z = floor(x, y)
        if n % 3 == 0: starfish(b, x, y, z + .1, rnd.uniform(.8, 1.3), ('#f0803c', '#e8546a', '#f4c24a')[n % 9 // 3], rnd.uniform(0, 6))
        elif n % 3 == 1: b.ball(pl('#2a2438'), x, y, z + .7, 1.1, sz=.8, sub=1)                                       # an urchin
        else: b.ball(pl('#fbeee0'), x, y, z + .3, 1.2, sz=.4, sub=1, sx=1.2); b.ball(pl('#f4c8b0'), x + .3, y, z + .5, .7, sz=.5, sub=1)    # a shell
    # ---- the old boat: a keel and its ribs, a few planks still on, the stump of a mast
    wx, wy = 98, 74
    with b.at(wx, wy, floor(wx, wy) + .5, rz=.6, ry=.16):
        b.tube(pk(WOODD), [(0, -19, .4), (0, 19, 1.6)], .8, 6)
        for k in range(10):
            y = -17 + k * 3.8; R = 7.2 * (1 - ((k - 4.2) / 6.2) ** 2 * .7)
            if k not in (6,): b.tube(pk(('#6b4428', '#7a5232')[k % 2]), [(R * math.cos(a), y, R * .9 + R * .9 * math.sin(a)) for a in (PI + PI * i / 8 for i in range(9) if not (k % 3 == 0 and i > 6))], .5, 5, joint=False)
        for sx, y0, y1, a in ((-1, -15, 10, 3.6), (-1, -8, 16, 3.3), (1, -16, 2, 5.85), (1, -4, 14, 5.5)):
            b.tube(pk('#8a6a48'), [(6.6 * math.cos(a) * (1 - (y / 22) ** 2), y, 6 + 6 * math.sin(a)) for y in (y0, (y0 + y1) / 2, y1)], .42, 4, joint=False)
        b.cyl(pk(WOODD), .5, 2, 1, .8, 12, r2=.6, seg=8)
    ROCKS.append([wx, round(floor(wx, wy) + 3, 1), -wy, 7])
    for x, y, rz in ((86, 54, .4), (112, 88, 2.2)):
        with b.at(x, y, floor(x, y) + 1.4, rz=rz, ry=1.25): b.lathe(pl('#c8744a'), 0, 0, 0, [(.6, 0), (1.6, 1.2), (2.2, 3), (1.8, 4.6), (.8, 5.6), (.7, 6.6), (1.1, 7), (.8, 7)], 12)
    # ---- the chest, half in the sand (its lid is the page's to lift)
    cx, cy = 112, 48; cz = floor(cx, cy)
    with b.at(cx, cy, cz - .6, rz=-.5):
        b.box(pk(WOOD), 0, 0, 0, 9, 6, 4.2, bev=.2, seg=1); b.box(pl('#3a2418'), 0, 0, 4.05, 8.2, 5.2, .2)
        for x in (-3.4, 0, 3.4): b.box(mt(GOLD), x, 0, -.05, .7, 6.2, 4.3)
        b.box(mt(GOLD), 0, -3.1, 2.9, 1.3, .3, 1.3, bev=.1, seg=1)
        for k in range(22): b.ball(mt(GOLD), rnd.uniform(-3.4, 3.4), rnd.uniform(-2, 2), 4.3 + rnd.uniform(0, .7), .62, sz=.3, sub=1)
        for x, y, c in ((-2, .6, '#ff5a7a'), (1.6, -.8, '#5ad8d0'), (.2, 1.2, '#b98ae0')): b.ball(gw(c), x, y, 5, .6, sub=1)
        for k in range(7): a = rnd.uniform(0, TAU); d = rnd.uniform(5.5, 9); b.ball(mt(GOLD), math.cos(a) * d, math.sin(a) * d, .9, .62, sz=.3, sub=1)
        b.fx('spark', 0, 0, 6.5); mark('chest', 0, 0, 5, b)
    lid = Build(); lid.box(pk(WOOD), 0, -3, 0, 9.2, 6.2, 1.9, bev=.7, seg=2)
    for x in (-3.4, 0, 3.4): lid.box(mt(GOLD), x, -3, -.02, .7, 6.4, 2)
    lid.done('chest_lid', (cx - 3 * math.sin(-.5), cy + 3 * math.cos(-.5), cz + 3.6)).rotation_euler = (0, 0, -.5)
    # ---- the clam (its top shell is the page's to open), and the pearl in it
    mx, my = -112, 92; mz = floor(mx, my)
    b.ball(pl('#bfaee0'), mx, my, mz + .4, 6, sz=.3, sub=2, sx=1.2, sy=.82); b.ball(pl('#f6a6c8'), mx, my, mz + .9, 5.2, sz=.26, sub=2, sx=1.15, sy=.78); mark('clam', mx, my, mz + 3)
    top = Build(); top.ball(pl('#cdbdec'), 0, -4.2, .3, 6, sz=.42, sub=2, sx=1.2, sy=.82)
    for k in range(9): a = PI + (k + .5) * PI / 9; top.ball(pl('#e6dcf6'), math.cos(a) * 6.6, -4.2 + math.sin(a) * 4.4, .1, 1, sz=.9, sub=1)
    top.done('clam_top', (mx, my + 4.2, mz + 1.6))
    p = Build(); p.ball(gw('#fff6e8'), 0, 0, 0, 1.15, sub=2); p.done('pearl', (mx, my - .6, mz + 2.75))
    # ---- the octopus's rock, the big starfish, the yacht overhead and its anchor
    oz = ground(62, -48); octopus(62, -48, oz - .4); mark('octo', 62, -48, oz + 3)
    sx_, sy_ = -40, -72; rock(b, rnd, sx_, sy_, 8); sz_ = ground(sx_, sy_); starfish(b, sx_, sy_, sz_ + .15, 2.6, '#ff8a3c', .4); mark('star', sx_, sy_, sz_ + 1)
    b.ball(pl(WHITE), 0, -150, SURF + 2, 26, sz=.34, sub=3, sx=.36); b.box(pl('#c8262c'), 0, -150, SURF - 9, 1, 16, 4)
    ax, ay = 44, -120; az = floor(ax, ay)
    b.tube(mt('#4a5058'), sag((4, -146, SURF - 4), (ax, ay, az + 5), 10, -6), .34, 4, joint=False)
    with b.at(ax, ay, az + .6, rx=1.2, rz=.5): b.tube(mt('#4a5058'), [(0, 0, 0), (0, 0, 7)], .5, 6); b.tube(mt('#4a5058'), [(3.4 * math.cos(a), 0, 3 + 3.4 * math.sin(a)) for a in (PI + PI * i / 8 for i in range(9))], .5, 6); b.tube(mt('#4a5058'), [(-2.2, 0, 6), (2.2, 0, 6)], .4, 5)
    for x, y in ((-30, 40), (20, 10), (118, -66), (-88, 2), (60, -52), (-6, 62)): b.fx('bubble', x, y, ground(x, y) + 1)
    mark('start', 0, -150, 62); roomkit.DATA['rocks'] = ROCKS[:]; roomkit.DATA['surf'] = SURF
    b.done('room')
    # ---- kelp, each stand swaying from its foot
    for k in range(16):
        if k < 11: x, y = -140 + rnd.gauss(0, 20), 10 + rnd.gauss(0, 44)
        else: x, y = 150 + rnd.gauss(0, 12), -10 + rnd.gauss(0, 30)
        z = floor(x, y); kb = Build()
        for q in range(3):
            h = rnd.uniform(46, 84); ph = rnd.uniform(0, 6); ox, oy = rnd.uniform(-3, 3), rnd.uniform(-3, 3); c = ('#5a8f3a', '#7aa644', '#4a7f44')[(k + q) % 3]
            with kb.at(ox, oy, 0, rz=rnd.uniform(0, PI)):
                pts = [(math.sin(u * 5 + ph) * 2.2 * u, math.cos(u * 4 + ph) * 1.2 * u, u * h) for u in (i / 7 for i in range(8))]
                ring.sweep(kb, [(pl(c), 1)], pts, [.5, 1.5, 1.7, 1.7, 1.6, 1.4, 1.1, .4], seg=6, flat=.2, steps=3)
                for i in (2, 4, 6): kb.ball(pl('#b8c85a'), pts[i][0] + .9, pts[i][1], pts[i][2], .7, sub=1)
        kb.done('kelp%d' % k, (x, y, z - .5), dict(swing=[AX['y'] if k % 2 else AX['x'], .06, .55 + .05 * (k % 4), k * 1.7, 0]))
    turtle(); manta(); jelly(); fish('fish_a', '#f6c62c', '#f6c62c'); fish('fish_b', '#2f86e0', '#f4d23a'); fish('fish_c', '#f2792a', '#f2792a', '#fbfaf4'); swimmer('f'); swimmer('j')
    camera((0, 0, 50), ph=1.35, fov=52)
    light(bg='#1d7fa0', bg2='#0b4468', sky='#e6fbf6', ground='#6fb8b4', fill=1.0, sun='#fffbe6', key=1.0, from_=(-.22, -.3, 1), lamps=1)
