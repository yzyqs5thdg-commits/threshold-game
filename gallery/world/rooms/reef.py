"""The reef: the sea bed off the coast of Mexico, to swim about in. The bottom is sculpted rather than assembled: sand in dunes
rising to rocky mounds and a pinnacle, loose boulders, an arch to swim through, and the steps of something very old. On it grow
hard corals, sea fans and rods that sway, sponges, turtle grass and kelp; among it lie the ribs of a boat, a treasure chest and a
giant clam with a pearl in it. What lives there (turtles, a manta ray, fish, jellyfish, an octopus) the page (reef.js) sets
swimming, along with the two friends, who are modelled here in parts as they are for the ring.

Things are grouped into objects by what they are made of, because the page gives each kind its own surface: 'seabed', 'rocks',
'ruin', 'coral', 'soft' (whatever sways), 'kelp', and 'room' for the rest. The page is also sent a table of how high the bottom
is everywhere (and how rocky), so that nobody swims through it and the plants know where their feet are."""
from roomkit import *
import roomkit, bmesh
from mathutils import noise
from rooms import ring

SURF = 130                                                                    # the height of the water's surface
ROCKS = []                                                                    # [x, up, front, radius] of whatever is solid besides the bed itself, for the page
HARD = ['#b08a3a', '#a67c52', '#8f8a4e', '#c79a58', '#b0685a']
SOFT = ['#7a4a9a', '#b0602a', '#a04a6a']
SPONGE = ['#d8b030', '#c8622a', '#8a5ab0', '#b0302a']
RK = ['#6f6a62', '#7a746a', '#646058']
RUIN = (-74, -98, .5)                                                         # where the old steps are, and how they are turned
fbm = lambda x, y, z=0., o=4: noise.fractal(Vector((x, y, z)), 1.0, 2.0, o)                                                  # about -1 to 1
rdg = lambda x, y, z=0.: min(1., noise.ridged_multi_fractal(Vector((x, y, z)), 1.0, 2.0, 4, 1.0, 2.0) / 1.7)                 # 0 to 1, in ridges
def ss(a, b, v): t = max(0., min(1., (v - a) / (b - a))); return t * t * (3 - 2 * t)
_r = random.Random(41)
MOUNDS = [(0, 30, 54, 30), (-30, 52, 30, 20), (36, 14, 30, 24), (122, -62, 27, 52), (62, -48, 18, 12), (-40, -72, 14, 8), (100, 110, 30, 16), (-120, 130, 34, 22), (-150, -60, 30, 18), (150, 30, 26, 20)]
MOUNDS += [(math.cos(a) * d, math.sin(a) * d, _r.uniform(9, 20), _r.uniform(4, 11)) for a, d in ((_r.uniform(0, TAU), _r.uniform(50, 185)) for k in range(16))]
MOUNDS = [m for m in MOUNDS if math.hypot(m[0] - RUIN[0], m[1] - RUIN[1]) > 42 + m[2] * .6 and (m[2] > 22 or min(math.hypot(m[0] - x, m[1] - y) for x, y in ((112, 48), (-112, 92), (98, 74), (0, -150), (44, -120))) > 16 + m[2])]

def bed(x, y):
    """How high the bottom is, and how much of it is rock (0 on open sand): dunes, the rocky mounds, and the rim all round."""
    r = math.hypot(x, y); rim = max(0, r / 210 - .62)
    h = 12 + 5 * math.sin(x * .021 + 1.3) * math.cos(y * .017 + .4) + 2.6 * math.sin(x * .047 + y * .039) + 1.4 * fbm(x * .03, y * .03, 7.) + 414 * rim * rim * (1 + .3 * fbm(x * .02, y * .02, 3.)); k = ss(.2, .36, rim)
    for cx, cy, R, H in MOUNDS:
        d = math.hypot(x - cx, y - cy) / R
        if d < 1.5:
            m = ss(1.0, .2, d + .3 * fbm(x * .05, y * .05, cx * .37))
            if m > 0: h += H * m ** .7 * (.55 + .45 * rdg(x * .028, y * .028, cy * .11)) + m * 2 * fbm(x * .15, y * .15, 1.); k = max(k, min(1., m * 2.2))
    return h, k
floor = lambda x, y: bed(x, y)[0]
def steps(x, y):
    """The top of the old stonework over (x, y), or nothing where it is not."""
    c, s = math.cos(-RUIN[2]), math.sin(-RUIN[2]); u, v = (x - RUIN[0]) * c - (y - RUIN[1]) * s, (x - RUIN[0]) * s + (y - RUIN[1]) * c; m = max(abs(u), abs(v))
    return -99 if m > 23 else RUINZ + (15 if m < 11 else 10 if m < 17 else 5)
def ground(x, y):
    z = max(floor(x, y), steps(x, y))
    for rx, ru, rf, rr in ROCKS:
        d = math.hypot(x - rx, y + rf)
        if d < rr * .92: z = max(z, ru + math.sqrt(rr * rr - d * d) * .86)
    return z

_ico = {}
def blob(b, m, x, y, z, r, sx=1., sy=1., sz=1., sub=3, amp=.3, f=.11, seed=0.):
    """A lump of rock (or a boulder of coral): a ball pushed in and out by noise taken from where it stands, so lumps that overlap agree."""
    if sub not in _ico:
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); bm.verts.index_update(); _ico[sub] = ([v.co[:] for v in bm.verts], [[v.index for v in fc.verts] for fc in bm.faces]); bm.free()
    V0, F0 = _ico[sub]; V = []
    for v in V0:
        p = Vector((x + v[0] * r * sx, y + v[1] * r * sy, z + v[2] * r * sz)) * f + Vector((seed, 0, 0)); d = 1 + amp * noise.fractal(p, 1.0, 2.0, 3) + amp * .5 * (noise.ridged_multi_fractal(p * 1.7, 1.0, 2.0, 3, 1.0, 2.0) / 1.7 - .6)
        V.append((x + v[0] * r * sx * d, y + v[1] * r * sy * d, z + v[2] * r * sz * d))
    b.raw(m, V, F0)

# ------------------------------------------------------------------ what grows: hard corals and sponges, which stand still…
def stag(b, rnd, x, y, z, c, s=1.):
    m = tip = pl(c)
    def br(p, d, ln, r, depth):
        e = p + d * ln; mid = p + d * ln * .5 + Vector((rnd.uniform(-.12, .12), rnd.uniform(-.12, .12), 0)) * ln
        b.tube(m if depth else tip, [p[:], mid[:], e[:]], r, 4, joint=False)
        if depth:
            for k in range(rnd.randint(2, 3)): br(e, (d * .9 + Vector((rnd.uniform(-.7, .7), rnd.uniform(-.7, .7), rnd.uniform(0, .5)))).normalized(), ln * rnd.uniform(.62, .8), r * .72, depth - 1)
    for k in range(rnd.randint(3, 4)): br(Vector((x, y, z - .6)), Vector((rnd.uniform(-.6, .6), rnd.uniform(-.6, .6), 1)).normalized(), rnd.uniform(2.4, 3.8) * s, rnd.uniform(.42, .58) * s, 2)
def boulder(b, rnd, x, y, z, c, s=1.):
    r = rnd.uniform(2.6, 6.5) * s; blob(b, pl(c), x, y, z + r * .2, r, sz=rnd.uniform(.6, .8), sub=3, amp=.13, f=.22, seed=rnd.uniform(0, 50))
def plate(b, rnd, x, y, z, c, s=1.):
    h = rnd.uniform(1.6, 3.4); b.cyl(pl(c), x, y, z - .6, 1.2 * s, h + .6, r2=1.7 * s, seg=8)
    for k in range(rnd.randint(1, 3)):
        R = rnd.uniform(4, 8) * s * (1 - k * .22); ph = rnd.uniform(0, 6); zz = z + h + k * 1.3; ox, oy = rnd.uniform(-1, 1) * k, rnd.uniform(-1, 1) * k; n = 22
        rim = [(R * (1 + .13 * math.sin(3 * a + ph) + .06 * math.sin(7 * a + ph * 2)), a) for a in (TAU * q / n for q in range(n))]
        V = [(x + ox, y + oy, zz + .45), (x + ox, y + oy, zz - .5)] + [(x + ox + math.cos(a) * rr, y + oy + math.sin(a) * rr, zz + .32 + .2 * math.sin(4 * a + ph)) for rr, a in rim] + [(x + ox + math.cos(a) * rr * .93, y + oy + math.sin(a) * rr * .93, zz - .05 + .2 * math.sin(4 * a + ph)) for rr, a in rim]
        F = [(0, 2 + q, 2 + (q + 1) % n) for q in range(n)] + [(1, 2 + n + (q + 1) % n, 2 + n + q) for q in range(n)] + [(2 + q, 2 + n + q, 2 + n + (q + 1) % n, 2 + (q + 1) % n) for q in range(n)]
        b.raw(pl(c), V, F)
def tubes(b, rnd, x, y, z, c, s=1.):
    for k in range(rnd.randint(3, 6)):
        r = rnd.uniform(.8, 1.5) * s; h = rnd.uniform(3, 8) * s
        with b.at(x + rnd.uniform(-2, 2), y + rnd.uniform(-2, 2), z - .6, rx=rnd.uniform(-.28, .28), ry=rnd.uniform(-.28, .28)): b.lathe(pl(c), 0, 0, 0, [(r * .6, 0), (r * .8, h * .5), (r, h), (r * .72, h), (r * .5, h * .3)], 10); b.cyl(pl('#2a1e1a'), 0, 0, h * .3, r * .5, .05, seg=10)
def barrel(b, rnd, x, y, z, c, s=1.):
    r = rnd.uniform(2.4, 3.6) * s; h = r * rnd.uniform(1.3, 1.8); b.lathe(pl(c), x, y, z - .5, [(r * .6, 0), (r * .95, h * .3), (r, h * .7), (r * .86, h), (r * .62, h), (r * .5, h * .4)], 14); b.cyl(pl('#2a1e1a'), x, y, z - .5 + h * .4, r * .5, .05, seg=14)
def anemone(b, rnd, x, y, z, c, s=1.):
    b.ball(pl(c), x, y, z + .3, 1.7, sz=.6, sub=2)
    for k in range(12):
        a = k * TAU / 12 + rnd.uniform(-.2, .2); o = rnd.uniform(.3, 1.2); h = rnd.uniform(1.8, 3); b.tube(pl(c), [(x + math.cos(a) * o, y + math.sin(a) * o, z + 1), (x + math.cos(a) * o * 1.7, y + math.sin(a) * o * 1.7, z + 1 + h * .6), (x + math.cos(a) * o * 2.2, y + math.sin(a) * o * 2.2, z + 1 + h)], .2, 4, joint=False)
def starfish(b, x, y, z, s=1, c='#c8642c', rz=0):
    with b.at(x, y, z, rz=rz, s=s):
        b.ball(pl(c), 0, 0, .1, .8, sz=.45, sub=2)
        for k in range(5):
            with b.at(rz=k * TAU / 5): b.ball(pl(c), 1.25, 0, .08, 1, sz=.3, sub=2, sx=1.5, sy=.46); b.ball(pl('#e8dccb'), 1.1, 0, .3, .2, sub=1); b.ball(pl('#e8dccb'), 1.9, 0, .22, .15, sub=1)
# ---- …and what sways (the page bends these in the current, by how far each point is above the bottom)
def seafan(b, rnd, x, y, z, c, s=1.):
    m = pl(c); H = rnd.uniform(9, 16) * s
    def br(p, a, ln, r, depth):
        e = (p[0] + math.sin(a) * ln, p[1] + rnd.uniform(-.15, .15), p[2] + math.cos(a) * ln); b.tube(m, [p, e], r, 3, joint=False)
        if depth:
            for da in ((-.5, .5, 0) if depth > 2 else (-.5, .5)): br(e, a + da * rnd.uniform(.6, 1.2), ln * .78, r * .76, depth - 1)
    with b.at(x, y, z, rz=rnd.uniform(0, PI)): b.cyl(m, 0, 0, -.6, .5, .9, seg=6); br((0, 0, 0), 0, H * .26, H * .03, 4)
def rods(b, rnd, x, y, z, c, s=1.):
    for k in range(rnd.randint(4, 7)):
        h = rnd.uniform(7, 15) * s; a = rnd.uniform(0, TAU); o = rnd.uniform(.3, 1.6); ph = rnd.uniform(0, 6); lean = rnd.uniform(.05, .3)
        pts = [(x + math.cos(a) * (o + u * h * lean) + math.sin(u * 4 + ph) * .5 * u, y + math.sin(a) * (o + u * h * lean) + math.cos(u * 3 + ph) * .5 * u, z + u * h - .5) for u in (i / 4 for i in range(5))]
        ring.sweep(b, [(pl(c), 1)], pts, [.36, .34, .3, .26, .16], seg=5, steps=1)
def grasses(b, rnd, x, y, n=22, R=7.):
    for k in range(n):
        h = rnd.uniform(3, 8); a = rnd.uniform(0, TAU); d = R * math.sqrt(rnd.uniform(0, 1)); px, py = x + math.cos(a) * d, y + math.sin(a) * d
        with b.at(px, py, floor(px, py) - .3, rz=rnd.uniform(0, TAU), rx=rnd.uniform(-.25, .25)): b.frustum(pl(('#4e8a4a', '#5f9a52')[k % 2]), 0, 0, 0, .55, .1, h, .12, .05, ox=rnd.uniform(-.8, .8))
def kelp(b, rnd, x, y, z, k):
    for q in range(2):
        h = rnd.uniform(46, 86); ph = rnd.uniform(0, 6); c = ('#5d7a2e', '#6f8a34')[(k + q) % 2]
        with b.at(x + rnd.uniform(-3, 3), y + rnd.uniform(-3, 3), z - .5, rz=rnd.uniform(0, PI)):
            pts = [(math.sin(u * 5 + ph) * 2.2 * u, math.cos(u * 4 + ph) * 1.2 * u, u * h) for u in (i / 9 for i in range(10))]
            ring.sweep(b, [(pl(c), 1)], pts, [.4, .5, .55, .55, .55, .5, .5, .45, .4, .2], seg=4, steps=1)
            for i in range(1, 10):                                                                                      # blades off the stalk, each with its float
                for sd in ((-1, 1) if i % 2 else (1,)):
                    p = pts[i]; ln = rnd.uniform(5, 9); a = sd * rnd.uniform(.7, 1.2); e = (p[0] + math.sin(a) * ln, p[1] + rnd.uniform(-1, 1), p[2] + math.cos(a) * ln * .7)
                    ring.sweep(b, [(pl(c), 1)], [p, ((p[0] + e[0]) / 2, (p[1] + e[1]) / 2, (p[2] + e[2]) / 2 + .6), e], [.3, 1.1, .25], seg=4, flat=.16, steps=2); b.ball(pl('#a8a84a'), p[0] + sd * .5, p[1], p[2] + .2, .55, sub=1)

# ------------------------------------------------------------------ what swims (each made facing the front, about its own middle, in parts the page moves)
def turtle():
    sh, sc2, sk, park = pl('#4a5a3a'), pl('#6e7a48'), pl('#8f9a62'), (0, 0, -60)
    b = Build(); b.ball(sh, 0, 0, 0, 5, sz=.46, sub=3, sx=.86, sy=1.08); b.ball(pl('#d8cc98'), 0, 0, -.55, 4.7, sz=.3, sub=2, sx=.84, sy=1.04)
    for x, y, r in ((0, -2.7, 1.5), (0, 0, 1.75), (0, 2.7, 1.4), (-2.3, -1.4, 1.2), (2.3, -1.4, 1.2), (-2.3, 1.5, 1.15), (2.3, 1.5, 1.15)):
        b.ball(sc2, x, y, 2.3 * math.sqrt(max(.05, 1 - (x / 4.3) ** 2 - (y / 5.4) ** 2)) - .22, r, sz=.32, sub=2)
    b.ball(sk, 0, -6.2, .35, 1.8, sub=2, sy=1.12); b.ball(sk, 0, 5.7, -.2, .7, sub=1, sy=1.9, sz=.6)
    for sx in (-1, 1): b.ball(pl('#fbfaf4'), sx * 1.12, -7.05, .85, .46, sub=2); b.ball(pl('#1c1c22'), sx * 1.26, -7.3, .9, .28, sub=1)
    b.done('turtle_body', park)
    for side, sx in (('L', 1), ('R', -1)):
        f = Build()
        with f.at(rz=-sx * .5): f.ball(sk, sx * 3.3, 0, 0, 1, sz=.2, sub=2, sx=3.5, sy=1.25); f.ball(sh, sx * 4.4, .1, .1, 1, sz=.16, sub=2, sx=1.7, sy=.8)
        f.done('turtle_f' + side, park)
        h = Build()
        with h.at(rz=sx * .7): h.ball(sk, sx * 1.7, 0, 0, 1, sz=.18, sub=2, sx=1.9, sy=1)
        h.done('turtle_h' + side, park)
def manta():
    top, pale, park = pl('#232c3a'), pl('#e4e9ea'), (0, 0, -60)
    b = Build(); b.ball(top, 0, 0, 0, 6, sz=.3, sub=3, sx=.8, sy=1.25); b.ball(pale, 0, 0, -.5, 5.8, sz=.24, sub=2, sx=.78, sy=1.22)
    for sx in (-1, 1): b.ball(top, sx * 2.3, -7.5, -.2, .85, sub=2, sy=2.1, sz=.7); b.ball(pl('#1c1c22'), sx * 3.6, -5.5, .5, .34, sub=1)
    b.tube(top, [(0, 6.5, 0), (0, 13, .2), (0, 22, 0)], .24, 4, joint=False); b.done('manta_body', park)
    wing = [(0, -5.6), (9, -2.6), (17, 1), (17.7, 2.4), (10, 4.3), (0, 5.7)]
    for side, sx in (('L', 1), ('R', -1)):
        w = Build()
        with w.at(sx=sx): w.poly(top, wing, -.3, .62); w.poly(pale, [(x * .95, y * .9) for x, y in wing], -.44, .16)
        w.done('manta_w' + side, park)
def fish(name, L, H, w, body, fin, tail=None, bars=None, stripe=None, seg=8):
    """A fish, nose to the front: a body drawn through its cross-sections, fins and a forked tail."""
    b = Build(); prof = [(0, .2), (.1, .58), (.26, .92), (.45, 1), (.65, .8), (.84, .42), (1, .2)]; y = lambda u: -L + u * 1.75 * L
    ring.sweep(b, [(pl(body), 1)], [(0, y(u), 0) for u, f in prof], [w * f for u, f in prof], seg=seg, flat=H / w, steps=2)
    with b.at(rz=PI / 2):
        b.prism(pl(tail or fin), [(.72 * L, 0), (1.5 * L, H * 1.05), (1.22 * L, 0), (1.5 * L, -H * 1.05)], -w * .12, w * .24)
        if seg > 5: b.prism(pl(fin), [(-.5 * L, H * .9), (.05 * L, H * 1.5), (.5 * L, H * .62)], -w * .1, w * .2); b.prism(pl(fin), [(.05 * L, -H * .85), (.3 * L, -H * 1.3), (.52 * L, -H * .6)], -w * .1, w * .2)
    if bars:
        for u in bars: f = math.sin(u * PI) ** .7; b.ball(pl('#26282c'), 0, y(u), 0, 1, sz=H * f * 1.0, sub=2, sx=w * f * 1.12, sy=L * .07)
    if stripe: b.ball(pl(stripe), 0, -L * .1, H * .12, 1, sz=H * .16, sub=2, sx=w * 1.04, sy=L * .82)
    for sx in (-1, 1): b.ball(pl('#16161a'), sx * w * .66, y(.13), H * .2, max(.04, H * .12), sub=1)
    b.done(name, (0, 0, -60))
def jelly():
    rnd = random.Random(5); b = Build(); b.lathe(gw('#ff9fd8'), 0, 0, 0, [(0, 3.2), (1.5, 2.9), (2.7, 1.9), (3.1, .6), (2.8, 0), (2, .5), (0, .9)], 14)
    for k in range(8):
        a = k * TAU / 8; ph = rnd.uniform(0, 6); ln = rnd.uniform(6, 9.5)
        ring.sweep(b, [(pl('#ffe9f6'), 1)], [(math.cos(a) * 1.7 + math.sin(u * 5 + ph) * .5 * u, math.sin(a) * 1.7 + math.cos(u * 4 + ph) * .5 * u, .5 - u * ln) for u in (i / 5 for i in range(6))], [.2, .18, .15, .12, .09, .04], seg=4, steps=2)
    b.done('jelly', (0, 0, -60))
def octopus(x, y, z):
    c, rnd = '#b8523e', random.Random(11); b = Build(); b.ball(pl(c), 0, .4, 3.5, 3, sz=1.18, sub=3); b.ball(pl(shade(c, .85)), 0, 0, 1.3, 2.6, sz=.5, sub=2)
    for sx in (-1, 1): b.ball(pl('#f2ead8'), sx * 1.15, -2.2, 3.5, .8, sub=2); b.ball(pl('#1c1c22'), sx * 1.2, -2.85, 3.5, .42, sub=1)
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
    global RUINZ
    rnd = random.Random(7); begin(600, 600, SURF); ROCKS.clear(); rx0, ry0, rrz = RUIN; RUINZ = min(floor(rx0 + dx, ry0 + dy) for dx in (-22, 0, 22) for dy in (-22, 0, 22)) - 1.5
    # ---- the bottom, and the table of it for the page
    b = Build(); N, S = 140, 262; V = [((i / N * 2 - 1) * S, (j / N * 2 - 1) * S, floor((i / N * 2 - 1) * S, (j / N * 2 - 1) * S)) for j in range(N + 1) for i in range(N + 1)]
    b.raw(pl('#d6c7a0'), V, [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(N) for i in range(N)]); b.done('seabed')
    GN = 128; hm, km = [], []
    for j in range(GN + 1):
        for i in range(GN + 1): x, y = (i / GN * 2 - 1) * S, (j / GN * 2 - 1) * S; h, k = bed(x, y); hm.append(round(max(h, steps(x, y)), 1)); km.append(round(k * 9))
    roomkit.DATA['hmap'] = dict(n=GN + 1, s=S, h=hm, k=''.join(str(v) for v in km))
    # ---- rock: an arch to swim through, the pinnacle's crown, and loose boulders, most of them at the feet of the mounds
    b = Build()
    def rock(x, y, r, lift=0, sz=None, amp=.28, sx=1., sy=1.):
        z = floor(x, y) + r * .3 + lift; sz = sz or rnd.uniform(.72, .95); blob(b, pl(RK[rnd.randrange(3)]), x, y, z, r, sx=sx, sy=sy, sz=sz, sub=4 if r > 8 else 3, amp=amp); ROCKS.append([round(x, 1), round(z, 1), round(-y, 1), round(r * .84, 1)]); return z + r * sz
    for k in range(11):
        a = k * PI / 10; x, zz = -88 + 23 * math.cos(a), 30 * math.sin(a); r = 9.5 - 2.6 * math.sin(a); z = floor(x, 2) + zz
        blob(b, pl(RK[k % 3]), x, 2 + rnd.uniform(-1.5, 1.5), z, r, sy=1.3, sz=rnd.uniform(.9, 1.05), sub=4 if k in (0, 10) else 3, amp=.26); ROCKS.append([round(x, 1), round(z, 1), -2, round(r * .82, 1)])
    rock(-116, 6, 8); rock(-60, -3, 7); rock(124, -60, 9, lift=4)
    for k in range(34):
        if k < 22: cx, cy, R, H = MOUNDS[rnd.randrange(len(MOUNDS))]; a = rnd.uniform(0, TAU); d = R * rnd.uniform(.75, 1.15); x, y = cx + math.cos(a) * d, cy + math.sin(a) * d
        else: a = rnd.uniform(0, TAU); d = rnd.uniform(40, 190); x, y = math.cos(a) * d, math.sin(a) * d
        if math.hypot(x, y) > 192 or steps(x, y) > 0 or min(math.hypot(x - px, y - py) for px, py in ((112, 48), (-112, 92), (98, 74), (0, -150), (44, -120), (62, -48), (-40, -72))) < 15: continue
        r = rnd.uniform(3.5, 9); rock(x, y, r)
        if rnd.random() < .5: a = rnd.uniform(0, TAU); rock(x + math.cos(a) * r * 1.1, y + math.sin(a) * r * 1.1, r * rnd.uniform(.4, .65))
    oz = rock(62, -48, 7, sz=.55, amp=.08) - .9; sx_, sy_ = -40, -72; sz_ = rock(sx_, sy_, 8.5, sz=.5, amp=.06) - .55
    b.done('rocks')
    # ---- the old steps: three terraces of cut stone, a stair up the front, what is left of the house on top, and a standing stone
    b = Build(); st1, st2, st3 = pl('#a9a48f'), pl('#9a957f'), pl('#b6b09a')
    with b.at(rx0, ry0, RUINZ, rz=rrz):
        for k, (wd, m) in enumerate(((46, st1), (34, st2), (22, st1))):
            b.box(m, 0, 0, k * 5 - (6 if k == 0 else 0), wd, wd, 5 + (6 if k == 0 else 0), bev=.35, seg=1)
            for q in range(4):                                                                                           # the courses show as a line of blocks along each face
                with b.at(rz=q * PI / 2):
                    n = int(wd / 5.6)
                    for i in range(n):
                        if rnd.random() < .82: b.box((st2, st3, st1)[(i + k + q) % 3], (i - (n - 1) / 2) * wd / n * .96, -wd / 2 - .12, k * 5 + .5 + rnd.uniform(0, .3), wd / n * .9, .5, 3.6 + rnd.uniform(-.3, .3), bev=.12, seg=1)
        for i in range(11): b.box(st3 if i % 2 else st2, 0, -24.6 + i * 1.32, 0, 9, 1.5, 1.36 * (i + 1) - .3, bev=.1, seg=1)                # the stair
        for sx in (-1, 1): b.box(st2, sx * 5.6, -17, 0, 1.6, 15, 8.5, bev=.2, seg=1)
        for sx, hh in ((-1, 9), (1, 5.5)): b.box(st3, sx * 5.2, -5, 15, 3, 3.4, hh, bev=.25, seg=1)                                   # two door posts, one broken short
        b.box(st2, 0, 6.5, 15, 16, 2.6, 4.6, bev=.25, seg=1); b.box(st1, -7, 1, 15, 2.4, 9, 3.2, bev=.25, seg=1)
        with b.at(3, -9.5, 15.6, rz=.5, ry=.12): b.box(st3, 0, 0, 0, 11, 3, 2.6, bev=.25, seg=1)                                       # the lintel, fallen
        with b.at(19, -27, 2, ry=.16, rz=-.3):                                                                                         # the standing stone, worn smooth, with a ring cut in it
            b.box(st1, 0, 0, -2, 6, 2.2, 15, bev=.5, seg=2); b.torus(st2, 0, -1.15, 8.6, 1.7, .32, 14, 5)
        for x, y, w, rz in ((-27, -20, 4.5, .4), (-30, -8, 3.6, 1.1), (26, 8, 5, .2), (29, -14, 3.4, .8), (-12, -30, 4, 1.3), (10, 28, 4.6, .5)):
            with b.at(x, y, rnd.uniform(-.5, .6), rz=rz, rx=rnd.uniform(-.25, .25)): b.box((st1, st2, st3)[int(w * 10) % 3], 0, 0, 0, w, w * .7, w * .6, bev=.2, seg=1)
    b.done('ruin')
    # ---- coral: thick on the rock, thin over the sand
    b = Build(); sb = Build(); KEEP = ((112, 48, 11), (-112, 92, 12), (62, -48, 9), (-40, -72, 10), (98, 74, 13), (0, -150, 10), (44, -120, 7), (-88, 2, 10))
    clear = lambda x, y: math.hypot(x, y) < 190 and steps(x, y) < 0 and all(math.hypot(x - px, y - py) > pr for px, py, pr in KEEP)
    steep = lambda x, y: math.hypot(floor(x + 2, y) - floor(x - 2, y), floor(x, y + 2) - floor(x, y - 2)) / 4
    kinds = (boulder, boulder, stag, stag, plate, tubes, boulder, barrel, plate, anemone, stag, boulder)
    for n in range(640):
        a = rnd.uniform(0, TAU); d = 190 * math.sqrt(rnd.random()); x, y = math.cos(a) * d, math.sin(a) * d; h, k = bed(x, y)
        if rnd.random() > .05 + .9 * k or not clear(x, y) or steep(x, y) > 1.5: continue
        f = kinds[rnd.randrange(len(kinds))]; f(b, rnd, x, y, h, rnd.choice(SPONGE if f in (tubes, barrel) else SOFT if f is anemone else HARD), rnd.uniform(.8, 1.25))
    for n in range(330):
        a = rnd.uniform(0, TAU); d = 188 * math.sqrt(rnd.random()); x, y = math.cos(a) * d, math.sin(a) * d; h, k = bed(x, y)
        if rnd.random() > .03 + .9 * k or not clear(x, y) or steep(x, y) > 1.8: continue
        (seafan if n % 5 < 2 else rods)(sb, rnd, x, y, h, rnd.choice(SOFT) if n % 5 < 2 else ('#8a6a3a', '#7a5a8a', '#6a6a3a')[n % 3], rnd.uniform(.8, 1.2))
    for n in range(120):
        a = rnd.uniform(0, TAU); d = 185 * math.sqrt(rnd.random()); x, y = math.cos(a) * d, math.sin(a) * d
        if bed(x, y)[1] < .05 and clear(x, y) and n % 2: grasses(sb, rnd, x, y, rnd.randint(14, 26), rnd.uniform(4, 9))
    for n in range(30):
        a = rnd.uniform(0, TAU); d = rnd.uniform(15, 180); x, y = math.cos(a) * d, math.sin(a) * d; z, k = bed(x, y)
        if not clear(x, y) or k > .3: continue
        if n % 3 == 0: starfish(b, x, y, z + .1, rnd.uniform(.8, 1.3), ('#c8642c', '#b84a4a')[n % 6 // 3], rnd.uniform(0, 6))
        elif n % 3 == 1:                                                                                                 # an urchin
            b.ball(pl('#1e1a26'), x, y, z + .6, .9, sz=.8, sub=2)
            for q in range(14): u = rnd.uniform(.1, 1.3); a = rnd.uniform(0, TAU); dv = (math.cos(a) * math.cos(u), math.sin(a) * math.cos(u), math.sin(u)); b.tube(pl('#1e1a26'), [(x + dv[0] * .6, y + dv[1] * .6, z + .6 + dv[2] * .5), (x + dv[0] * 2.4, y + dv[1] * 2.4, z + .6 + dv[2] * 2.2)], .07, 3, joint=False)
        else: b.ball(pl('#e8dccb'), x, y, z + .3, 1.2, sz=.4, sub=2, sx=1.2); b.ball(pl('#d8b8a0'), x + .3, y, z + .5, .7, sz=.5, sub=2)    # a shell
    starfish(b, sx_, sy_, sz_, 2.6, '#d8702c', .4); mark('star', sx_, sy_, sz_ + 1)
    b.done('coral')
    # ---- kelp, in two stands
    kb = Build()
    for k in range(15):
        if k < 10: x, y = -146 + rnd.gauss(0, 18), 20 + rnd.gauss(0, 40)
        else: x, y = 152 + rnd.gauss(0, 12), -14 + rnd.gauss(0, 28)
        if math.hypot(x, y) < 194: kelp(kb, rnd, x, y, floor(x, y), k)
    kb.done('kelp'); sb.done('soft')
    b = Build()
    # ---- the old boat: a keel and its ribs, a few planks still on, the stump of a mast
    wx, wy = 98, 74
    with b.at(wx, wy, floor(wx, wy) + .5, rz=.6, ry=.16):
        b.tube(pk('#4a3626'), [(0, -19, .4), (0, 19, 1.6)], .8, 6)
        for k in range(10):
            y = -17 + k * 3.8; R = 7.2 * (1 - ((k - 4.2) / 6.2) ** 2 * .7)
            if k not in (6,): b.tube(pk(('#4e3826', '#5a422c')[k % 2]), [(R * math.cos(a), y, R * .9 + R * .9 * math.sin(a)) for a in (PI + PI * i / 8 for i in range(9) if not (k % 3 == 0 and i > 6))], .5, 5, joint=False)
        for sx, y0, y1, a in ((-1, -15, 10, 3.6), (-1, -8, 16, 3.3), (1, -16, 2, 5.85), (1, -4, 14, 5.5)):
            b.tube(pk('#6a5238'), [(6.6 * math.cos(a) * (1 - (y / 22) ** 2), y, 6 + 6 * math.sin(a)) for y in (y0, (y0 + y1) / 2, y1)], .42, 4, joint=False)
        b.cyl(pk('#4a3626'), .5, 2, 1, .8, 12, r2=.6, seg=8)
    ROCKS.append([wx, round(floor(wx, wy) + 3, 1), -wy, 7])
    for x, y, rz in ((86, 54, .4), (112, 88, 2.2)):
        with b.at(x, y, floor(x, y) + 1.4, rz=rz, ry=1.25): b.lathe(pl('#a8643e'), 0, 0, 0, [(.6, 0), (1.6, 1.2), (2.2, 3), (1.8, 4.6), (.8, 5.6), (.7, 6.6), (1.1, 7), (.8, 7)], 12)
    # ---- the chest, half in the sand (its lid is the page's to lift)
    cx, cy = 112, 48; cz = floor(cx, cy)
    with b.at(cx, cy, cz - .6, rz=-.5):
        b.box(pk('#6a4a2c'), 0, 0, 0, 9, 6, 4.2, bev=.2, seg=1); b.box(pl('#3a2418'), 0, 0, 4.05, 8.2, 5.2, .2)
        for x in (-3.4, 0, 3.4): b.box(mt(GOLD), x, 0, -.05, .7, 6.2, 4.3)
        b.box(mt(GOLD), 0, -3.1, 2.9, 1.3, .3, 1.3, bev=.1, seg=1)
        for k in range(22): b.ball(mt(GOLD), rnd.uniform(-3.4, 3.4), rnd.uniform(-2, 2), 4.3 + rnd.uniform(0, .7), .62, sz=.3, sub=1)
        for x, y, c in ((-2, .6, '#ff5a7a'), (1.6, -.8, '#5ad8d0'), (.2, 1.2, '#b98ae0')): b.ball(gw(c), x, y, 5, .6, sub=1)
        for k in range(7): a = rnd.uniform(0, TAU); d = rnd.uniform(5.5, 9); b.ball(mt(GOLD), math.cos(a) * d, math.sin(a) * d, .9, .62, sz=.3, sub=1)
        b.fx('spark', 0, 0, 6.5); mark('chest', 0, 0, 5, b)
    lid = Build(); lid.box(pk('#6a4a2c'), 0, -3, 0, 9.2, 6.2, 1.9, bev=.7, seg=2)
    for x in (-3.4, 0, 3.4): lid.box(mt(GOLD), x, -3, -.02, .7, 6.4, 2)
    lid.done('chest_lid', (cx - 3 * math.sin(-.5), cy + 3 * math.cos(-.5), cz + 3.6)).rotation_euler = (0, 0, -.5)
    # ---- the clam (its top shell is the page's to open), and the pearl in it
    mx, my = -112, 92; mz = floor(mx, my)
    b.ball(pl('#9a8fb0'), mx, my, mz + .4, 6, sz=.3, sub=3, sx=1.2, sy=.82); b.ball(pl('#c88aa8'), mx, my, mz + .9, 5.2, sz=.26, sub=3, sx=1.15, sy=.78); mark('clam', mx, my, mz + 3)
    top = Build(); top.ball(pl('#a79bc0'), 0, -4.2, .3, 6, sz=.42, sub=3, sx=1.2, sy=.82)
    for k in range(9): a = PI + (k + .5) * PI / 9; top.ball(pl('#c8bedc'), math.cos(a) * 6.6, -4.2 + math.sin(a) * 4.4, .1, 1, sz=.9, sub=2)
    top.done('clam_top', (mx, my + 4.2, mz + 1.6))
    p = Build(); p.ball(gw('#fff6e8'), 0, 0, 0, 1.15, sub=3); p.done('pearl', (mx, my - .6, mz + 2.75))
    # ---- the octopus on its rock, the little boat overhead and its anchor
    octopus(62, -48, oz); mark('octo', 62, -48, oz + 3.4)
    b.ball(pl('#e8e4da'), 0, -150, SURF + 1.6, 19, sz=.3, sub=3, sx=.34); b.box(pl('#2e5a8a'), 0, -150, SURF - 4.4, .7, 22, 1.6); b.box(pl('#3a3e44'), 0, -131.5, SURF - 6, 1.6, 1.8, 5); b.cyl(pl('#3a3e44'), 0, -131.5, SURF - 7, 1.3, .5, seg=8)
    ax, ay = 44, -120; az = floor(ax, ay)
    b.tube(pl('#5a4a34'), sag((1, -160, SURF - 3), (ax, ay, az + 5), 12, -6), .3, 4, joint=False)
    with b.at(ax, ay, az + .6, rx=1.2, rz=.5): b.tube(mt('#4a5058'), [(0, 0, 0), (0, 0, 7)], .5, 6); b.tube(mt('#4a5058'), [(3.4 * math.cos(a), 0, 3 + 3.4 * math.sin(a)) for a in (PI + PI * i / 8 for i in range(9))], .5, 6); b.tube(mt('#4a5058'), [(-2.2, 0, 6), (2.2, 0, 6)], .4, 5)
    for x, y in ((-30, 40), (20, 10), (118, -66), (-88, 2), (60, -52), (-6, 62), (rx0, ry0)): b.fx('bubble', x, y, ground(x, y) + 1)
    mark('start', 0, -150, 62); roomkit.DATA['rocks'] = ROCKS[:]; roomkit.DATA['surf'] = SURF
    b.done('room')
    turtle(); manta(); jelly(); swimmer('f'); swimmer('j')
    fish('fish_a', 2.0, .78, .36, '#9fb0bc', '#c8a82c', tail='#d0ac28', stripe='#d4b030')             # silver, with a yellow line and tail
    fish('fish_b', 1.6, 1.08, .3, '#2a4f9a', '#27488c', tail='#d8b838')                              # deep blue and oval
    fish('fish_c', 1.4, .9, .3, '#c8c070', '#b0a860', bars=(.3, .44, .58, .72))                      # yellow-silver, barred dark
    fish('fish_d', .8, .2, .12, '#8a98a2', '#7a8892', seg=5)                                       # the little silver ones that go about in hundreds
    fish('fish_e', 3.4, 1.4, .72, '#3a8a8a', '#c86a7a', tail='#2f7a86')                              # a big blue-green one that bites the coral
    camera((0, 0, 50), ph=1.35, fov=52)
    light(bg='#0f5a94', bg2='#08386a', sky='#cfeaf2', ground='#4f8a98', fill=1.0, sun='#fff6dc', key=1.0, from_=(-.22, -.3, 1), lamps=1)
