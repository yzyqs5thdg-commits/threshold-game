"""The way from the library to the bar: the Columbia campus as a small model, seen from the south at dusk.
Low Library and its dome above its steps, Alma Mater half way up them; the lawns and Butler Library below College Walk;
the brick halls with their copper roofs down both sides; Uris and the Curl at the top; and out through the gate on
Amsterdam Avenue, across it, to Arts and Crafts. x runs east, y north; the two of them are about 8 tall here."""
from roomkit import *
import kit

BR_, ST_, CU_, IR_, PAVE, WALK_, GRASS = '#a85a44', '#e2d8c2', '#7fb5a0', '#2c3a36', '#cfc6b4', '#b0705c', '#6fa052'
UP = 5.0                                                                                    # how much higher the upper campus stands

def C(key, make, x, y, z=0, rz=0., s=1.): return kit.copy(key, make, x, y, z, rz, s)
def toy(leaf, v, lit=False):
    def make(bb):
        r = random.Random(v * 7 + 1); bb.lathe(pk('#6b4a36'), 0, 0, 0, [(.6, 0), (.42, 1.2), (.32, 5.4)], 6)
        for k in range(4):
            a = k * 1.7 + v; rr = 1.5 if k else 0; c = shade(leaf, (.9, 1, 1.12, 1.06)[k]); bb.ball(lf(c), math.cos(a) * rr, math.sin(a) * rr, 6.2 + (k % 2) * 1.2 + (1.8 if k == 0 else 0), 2.8 - k * .3, .86, sub=2)
        if lit:
            for k in range(14): a, e = r.uniform(0, TAU), r.uniform(-.3, 1.1); bb.box(bu(('#ffe6a0', '#fff4d0')[k % 2]), math.cos(a) * math.cos(e) * 2.9, math.sin(a) * math.cos(e) * 2.9, 7.4 + math.sin(e) * 2.6, .28, .28, .28)
            for k in range(5): bb.box(bu('#ffe6a0'), math.cos(k * 1.3) * .5, math.sin(k * 1.3) * .5, 1.2 + k * .85, .22, .22, .22)
    return make
def T(x, y, z=0, s=1., leaf='#5a9a4a', lit=False): v = random.randrange(3); C('tree%s%d%d' % (leaf[1:], v, lit), toy(leaf, v, lit), x, y, z, random.uniform(0, TAU), s)
def post(bb): kit.lamp(bb, 0, 0, 0, 6.2, IR_, 'twin')
def L(b, x, y, z=0): C('post', post, x, y, z); b.fx('glow', x, y, z + 7, s=7)

def hall(b, x, y, z, w, d, h, floors=4, col=BR_, roof=CU_, rz=0, rnd=random, door=None, lit=.55):
    """A brick hall on a limestone ground floor, a cornice, a copper roof. Windows on the south, east and west."""
    with b.at(x, y, z, rz=rz):
        b.box(st(ST_), 0, 0, 0, w + .7, d + .7, 3.3); b.box(br(col), 0, 0, 3.3, w, d, h - 3.3); b.box(st(ST_), 0, 0, h, w + 1.4, d + 1.4, .9, bev=.15, seg=1)
        for sx in (-1, 1):
            for sy in (-1, 1): b.box(st(ST_), sx * (w / 2 - .5), sy * (d / 2 - .5), 3.3, 1.2, 1.2, h - 3.3)
        if roof: b.frustum(ti(roof), 0, 0, h + .9, w + .8, d + .8, 3.8, max(.6, w - d) if w >= d else .6, .6 if w >= d else max(.6, d - w))
        fh = (h - 3.3) / floors
        def row(n, place):
            for i in range(n):
                for j in range(floors + 1):
                    m = M('glass', '#a8d0e0') if rnd.random() < lit else M('glassd', '#93bcd0'); hh = 2.0 if j else 1.9; zz = (.9 if j == 0 else 3.3 + (j - 1) * fh + (fh - 2.2) / 2 + .1); place(i, zz, m, hh)
        nw, nd = max(2, int(w / 3.5)), max(2, int(d / 3.5))
        row(nw, lambda i, zz, m, hh: b.box(m, -w / 2 + (i + .5) * w / nw, -d / 2 - .06, zz, 1.5, .2, hh))
        for sx in (-1, 1): row(nd, lambda i, zz, m, hh: b.box(m, sx * (w / 2 + .06), -d / 2 + (i + .5) * d / nd, zz, .2, 1.5, hh))
        if door:                                                                              # a porch on the side asked for: 's', 'w' or 'e'
            ang = {'s': 0, 'e': PI / 2, 'w': -PI / 2}[door]; off = d / 2 if door == 's' else w / 2
            with b.at(0, 0, 0, rz=ang):
                b.box(st(ST_), 0, -off - 1.2, 0, 7, 2.4, .7); b.box(st(ST_), 0, -off - 1.4, 5.4, 7.6, 3, .8, bev=.15, seg=1); b.box(pk('#5e3c22'), 0, -off - .12, .7, 2.6, .3, 4.2)
                for sx in (-1, 1): b.cyl(st(ST_), sx * 2.8, -off - 2.2, .7, .42, 4.7, seg=8)

def tank(bb):
    for sx in (-1, 1):
        for sy in (-1, 1): bb.tube(mt(IR_), [(sx * 1.5, sy * 1.5, 0), (sx * 1.3, sy * 1.3, 3.4)], .14, 4, joint=False)
    bb.cyl(mt(IR_), 0, 0, 3.3, 2.2, .2, seg=10); bb.lathe(pk('#7a5a40'), 0, 0, 3.5, [(2.1, 0), (2.2, 4.2)], 12); bb.lathe(pk('#5e4430'), 0, 0, 7.7, [(2.5, 0), (0, 1.9)], 12)
    for z in (4.2, 5.6, 7): bb.torus(mt(IR_), 0, 0, z, 2.2, .07, 12, 4)
def rooftop(b, x, y, z, w, d, rnd, n=3):
    """What a flat roof in the city collects: a parapet, a water tank, a stair house, a few boxes that hum."""
    for sx in (-1, 1): b.box(st('#c9c0b0'), x + sx * (w / 2 - .4), y, z, .8, d, 1.2); b.box(st('#c9c0b0'), x, y + sx * (d / 2 - .4), z, w, .8, 1.2)
    b.box(pl('#6a6660'), x, y, z, w - 1.6, d - 1.6, .12); p = b.stack[-1] @ Vector((x + rnd.uniform(.05, .3) * w, y + rnd.uniform(-.25, .25) * d, z)); C('tank', tank, p.x, p.y, p.z, rnd.uniform(0, 3), rnd.uniform(.95, 1.25))
    b.box(br('#8f6a54'), x - w * .3, y + d * .28, z, 4.4, 5, 3.6); b.box(pl('#55524e'), x - w * .3, y + d * .28, z + 3.6, 5, 5.6, .3)
    for k in range(n): b.box(mt('#9aa0a8'), x + rnd.uniform(-.35, .35) * w, y + rnd.uniform(-.35, .1) * d, z, rnd.uniform(1.6, 2.6), rnd.uniform(1.6, 2.6), rnd.uniform(1, 1.6), bev=.15, seg=1)

def build():
    kit.COPIES.clear(); random.seed(1754); rnd = random.Random(1754); begin(330, 280, 60); b = Build()
    # ---- the ground: the streets round the campus, the campus itself on two levels, the lawns
    b.box(pl('#55555e'), 30, 10, -1.6, 420, 330, 1.0)                                                                       # asphalt under everything
    for x0, x1, y0, y1 in ((-180, -134, -130, 175), (126, 240, 8, 175), (126, 240, -130, -8), (-112, 104, -130, -110), (-112, 104, 152, 175)): b.box(pv('#c4bcae'), (x0 + x1) / 2, (y0 + y1) / 2, -.6, x1 - x0, y1 - y0, .6)   # the pavements across the streets
    b.box(pv(PAVE), -4, -37, -.6, 218, 136, .6)                                                                             # the lower campus
    b.box(pv(PAVE), -4, 91, -.6, 218, 122, .6 + UP); b.box(st('#d8cebb'), -4, 29.6, 0, 218, .8, UP + 1.1)                     # the upper campus and the wall that holds it up
    b.box(pv(WALK_), -4, 0, 0, 218, 14, .06); [b.box(st(ST_), -4, sy * 7.2, 0, 218, .7, .12) for sy in (-1, 1)]               # College Walk, in brick
    for k in range(27): b.box(pl(shade(WALK_, .9)), -108 + k * 8, 0, .06, .25, 13.4, .02)
    for sx in (-1, 1):                                                                                                      # the lawns, hedged
        b.box(M('grass', GRASS), sx * 33, -29, 0, 50, 34, .5, bev=.2, seg=1); b.box(lf('#3f7a44'), sx * 33, -11.4, .4, 51, 1.2, 1.5, bev=.4, seg=2); b.box(lf('#3f7a44'), sx * 33, -46.6, .4, 51, 1.2, 1.5, bev=.4, seg=2)
        b.box(M('grass', GRASS), sx * 76, -64, 0, 20, 30, .5, bev=.2, seg=1); b.box(M('grass', GRASS), sx * 72, 70, UP, 6, 20, .5, bev=.2, seg=1)
        for k in range(3): b.box(pl('#e9e4d6'), sx * 33, -40 + k * 11, .52, 50, .5, .02)
    # ---- Low Library: the steps, Alma Mater, the fountains, the columns, the dome
    LOW = '#e0d6c0'
    b.box(pv('#d9d2c2'), 0, 17, 0, 92, 19, .1)
    for i in range(10): b.box(st(LOW), 0, 26.6 + i * 1.4 + (10 - i) * .7, 0, 80, (10 - i) * 1.4, (i + 1) * UP / 10, bev=.06, seg=1)
    for sx in (-1, 1):
        b.box(st(shade(LOW, .94)), sx * 41.5, 33, 0, 3, 14.6, UP + 1.6, bev=.2, seg=1); b.lathe(mt('#6a7a5a'), sx * 41.5, 27.4, UP + 1.6, [(1.2, 0), (1.5, 1.2), (.5, 2), (1.6, 2.6), (1.2, 3.1)], 10)        # the urns at the ends of the steps
        with b.at(sx * 30, 17, .1):                                                                                         # a fountain
            b.lathe(st(LOW), 0, 0, 0, [(5.6, 0), (5.8, 1.1), (5.2, 1.1), (5, .5), (0, .5)], 20); b.cyl(wa('#7a8fb4'), 0, 0, .8, 5.1, .1, seg=20); b.lathe(st(LOW), 0, 0, .5, [(.9, 0), (.5, 2.2), (2.2, 2.9), (2.3, 3.2), (0, 3.2)], 14); b.fx('spout', 0, 0, 3.6, n=.5)
        b.tube(mt(SILVER), [(sx * 44, 9.5, 0), (sx * 44, 9.5, 22)], .16, 5, joint=False); b.ball(mt(GOLD), sx * 44, 9.5, 22.2, .35, sub=1)       # the flagpoles
        with b.at(sx * 44, 9.5, 18.6): b.grid(M('flag', '#9bcbeb' if sx > 0 else '#d2463a'), 5, 3.2, 6, 3)
    with b.at(0, 32.4, UP * .42):                                                                                           # Alma Mater: bronze, seated, arms out, on her block of granite
        BZ = mt('#7a8a62'); b.box(st('#c9bfa8'), 0, 0, 0, 5.6, 5, 3.4, bev=.2, seg=1); b.box(BZ, 0, .6, 3.4, 3.6, 2.6, 2.2, bev=.4, seg=2); b.box(BZ, 0, 1.6, 3.4, 4.2, .8, 5.6, bev=.3, seg=2)
        b.ball(BZ, 0, .5, 6.4, 1.3, 1.25); b.ball(BZ, 0, .3, 8.2, .8); b.ball(BZ, 0, -.9, 4.4, 1.5, .6, sy=1.3)
        for sx in (-1, 1): b.tube(BZ, [(sx * 1, .4, 7), (sx * 2.6, -.2, 7.4), (sx * 3.6, -.6, 8.6)], .34, 6)
        b.tube(mt(GOLD), [(3.6, -.6, 5.2), (3.6, -.6, 10)], .12, 5, joint=False); b.ball(mt(GOLD), 3.6, -.6, 10.2, .34, sub=1); b.box(BZ, 0, -1.3, 4.9, 2.2, 1.6, .3, rot=0)
    with b.at(0, 66, UP):
        b.box(st(LOW), 0, 0, 0, 44, 44, 20, bev=.2, seg=1)
        for ang in (0, PI / 2, PI, -PI / 2):
            with b.at(0, 0, 0, rz=ang): b.box(st(LOW), 0, -24, 0, 30, 8, 20, bev=.2, seg=1); b.box(st(shade(LOW, .95)), 0, -24, 20, 31, 9, 1.2, bev=.15, seg=1)
        b.box(st(shade(LOW, .95)), 0, 0, 20, 45.4, 45.4, 1.2, bev=.15, seg=1); b.box(st(LOW), 0, 0, 21.2, 40, 40, 3.2, bev=.2, seg=1)
        for k in range(10): b.lathe(st(shade(LOW, 1.3)), -15.3 + k * 3.4, -30.6, .8, [(1.1, 0), (.95, .5), (.86, 14), (1.15, 14.6), (1.15, 15.2)], 10)      # the ten columns of the front
        b.box(st(LOW), 0, -30.4, 0, 36, 4.4, .8); b.box(st(LOW), 0, -30.2, 16, 36.6, 4.6, 2.6, bev=.15, seg=1); b.box(st(shade(LOW, .95)), 0, -30.2, 18.6, 37.6, 5.2, 3, bev=.15, seg=1)
        for k in range(5): b.box(M('glass', '#a8d0e0'), -6.8 + k * 3.4, -28.06, 2, 1.7, .2, 6.5)
        for sx in (-1, 1):
            for k in range(3): b.box(M('glass', '#a8d0e0'), sx * (17 + k * 3), -22.06, 6, 1.6, .2, 8); b.box(M('glass', '#a8d0e0'), sx * 22.06 + sx * 6, -6 + k * 6, 6, .2, 1.6, 8)
        b.lathe(st(LOW), 0, 0, 24.4, [(17.5, 0), (17.5, 4.4), (16.6, 4.9)], 8, a0=PI / 8); b.lathe(st(shade(LOW, .97)), 0, 0, 29.3, [(16, 0)] + [(16 * math.cos(a), 12.4 * math.sin(a)) for a in (i * PI / 2 / 10 for i in range(1, 11))], 28)
        for k in range(8): a = k * TAU / 8 + PI / 8; b.box(M('glass', '#a8d0e0'), math.cos(a) * 16.25, math.sin(a) * 16.25, 25.4, 5, .3, 2.6, rot=a + PI / 2)
    # ---- the halls: brick, limestone, copper
    hall(b, 84, 19, 0, 36, 16, 22, rnd=rnd, door='s'); hall(b, -84, 19, 0, 36, 16, 22, rnd=rnd, door='s')                         # Kent, Dodge
    hall(b, 94, 48, UP, 16, 30, 20, rnd=rnd, door='w'); hall(b, -94, 48, UP, 16, 30, 20, rnd=rnd, door='e')                       # Philosophy, Lewisohn
    hall(b, 62, 88, UP, 16, 30, 20, rnd=rnd); hall(b, 94, 94, UP, 16, 32, 22, rnd=rnd); hall(b, -62, 88, UP, 16, 30, 20, rnd=rnd); hall(b, -94, 94, UP, 16, 32, 22, rnd=rnd)     # Avery, Fayerweather, Mathematics, Havemeyer
    hall(b, 78, 134, UP, 44, 16, 24, floors=5, rnd=rnd); hall(b, -78, 134, UP, 44, 16, 24, floors=5, rnd=rnd)                    # Schermerhorn, Chandler
    hall(b, 90, -24, 0, 16, 28, 22, rnd=rnd, door='w'); hall(b, 90, -60, 0, 16, 32, 22, rnd=rnd); hall(b, 62, -92, 0, 38, 18, 34, floors=7, rnd=rnd, door='s')     # Hamilton, Hartley and Wallach, John Jay
    hall(b, -90, -24, 0, 16, 28, 22, rnd=rnd, door='e'); hall(b, -62, -92, 0, 38, 18, 26, floors=5, rnd=rnd)                      # Journalism, Carman
    with b.at(-90, -62, 0):                                                                                                 # Lerner: glass, and ramps behind it
        b.box(br(BR_), -3, 0, 0, 10, 34, 22); b.box(M('glass', '#a8d0e0'), 4.5, 0, 1, 7, 33, 20); b.box(mt('#c9ccd2'), 0, 0, 22, 17.4, 35, .8)
        for k in range(5): b.box(mt('#c9ccd2'), 8.1, 0, 3 + k * 3.8, .2, 33, .3); b.box(pl('#e8e4da'), 6, -14 + k * 2, 2.6 + k * 3.8, 3, 30 - k * 4, .3, rot=0)
    for sx, name in ((1, 'chapel'), (-1, 'earl')):                                                                          # St. Paul's Chapel and Earl Hall: a dome each, a porch facing Low
        with b.at(sx * 72, 56, UP):
            b.box(br(BR_), 0, 0, 0, 18, 20, 14); b.box(st(ST_), 0, 0, 14, 19, 21, .9, bev=.15, seg=1); b.box(br(BR_), sx * 11, 0, 0, 6, 10, 12); b.frustum(ti('#b8705a' if sx > 0 else CU_), 0, 0, 14.9, 19, 21, 2.4, 11, 11)
            b.lathe(br(BR_), 0, 0, 17, [(6.6, 0), (6.6, 3)], 16); b.lathe(ti('#b8705a' if sx > 0 else CU_), 0, 0, 20, [(7, 0)] + [(7 * math.cos(a), 5.6 * math.sin(a)) for a in (i * PI / 2 / 8 for i in range(1, 9))], 18); b.lathe(st(ST_), 0, 0, 25.4, [(1, 0), (.8, 1.6), (0, 2.6)], 8)
            b.box(st(ST_), -sx * 11, 0, 0, 5, 12, .8); b.box(st(ST_), -sx * 11.4, 0, 9.4, 5.6, 13, 1.2, bev=.15, seg=1)
            for k in range(4): b.cyl(st(ST_), -sx * 12.6, -4.5 + k * 3, .8, .55, 8.6, seg=8)
            for k in range(3): b.box(M('glass', '#e8b86a'), -4.5 + k * 4.5, -10.06, 4, 1.8, .2, 6.5); b.prism(M('glass', '#e8b86a'), arc(-4.5 + k * 4.5, 10.5, .9, 0, PI, 6), -10.16, .2)
    # ---- Butler Library: limestone, fourteen columns facing the lawns
    with b.at(0, -70, 0):
        BU_ = '#e4dac4'; b.box(st(BU_), 0, 0, 0, 78, 26, 24, bev=.2, seg=1); b.box(st(shade(BU_, .95)), 0, 0, 24, 79.4, 27.4, 1.2, bev=.15, seg=1); b.box(st(BU_), 0, 1, 25.2, 70, 20, 4.2, bev=.2, seg=1); b.box(br(BR_), 0, -8, 3, 78.2, 10.2, 21)
        b.box(st(BU_), 0, 14.6, 0, 62, 3.4, 1.2); b.box(st(BU_), 0, 14.4, 17.6, 63, 3.8, 3.4, bev=.15, seg=1)
        for k in range(14): b.lathe(st(shade(BU_, 1.3)), -29.3 + k * 4.5, 14.9, 1.2, [(1.05, 0), (.9, .5), (.82, 15.4), (1.1, 16), (1.1, 16.4)], 10)
        for k in range(13): b.box(M('glass', '#e8c88a'), -27 + k * 4.5, 13.1, 3, 2.4, .2, 12)
        b.box(pk('#5e3c22'), 0, 13.2, 1.2, 4, .3, 6.5); b.box(st(BU_), 0, 16.6, 0, 16, 5, .6); b.box(st(BU_), 0, 17.6, 0, 16, 2.6, .3)
        for sx in (-1, 1):
            for k in range(4):
                for j in range(5): b.box(M('glass', '#a8d0e0') if rnd.random() < .5 else M('glassd', '#93bcd0'), sx * (39.1), -9 + k * 5.6, 4 + j * 4, .2, 2, 2.4)
            for k in range(16):
                for j in range(5): b.box(M('glass', '#a8d0e0') if rnd.random() < .55 else M('glassd', '#93bcd0'), -36 + k * 4.8, -13.16, 4 + j * 4, 2, .2, 2.4)
    with b.at(0, -9.6, 0): b.cyl(st('#c9c0aa'), 0, 0, 0, 4.2, .5, seg=20); b.cyl(st('#d8d0bc'), 0, 0, .5, 2.6, 1.6, seg=16); b.cyl(st('#c9c0aa'), 0, 0, 2.1, 2.9, .4, seg=16)                 # the Sundial's block
    # ---- Uris Hall at the top, and the Curl
    with b.at(0, 128, UP):
        b.box(sc('#e9e6de'), 0, 0, 0, 58, 24, 26); b.box(pl('#c9c4b8'), 0, 0, 26, 59, 25, 1)
        for k in range(20): b.box(pl('#f7f5ee'), -27.6 + k * 2.9, -12.3, 6, .7, .9, 20)
        for k in range(19):
            for j in range(4): b.box(M('glass', '#a8d0e0') if rnd.random() < .6 else M('glassd', '#93bcd0'), -26.1 + k * 2.9, -12.06, 7 + j * 4.8, 1.8, .2, 3.4)
        b.lathe(M('glass', '#bfe0ee'), 0, -12, 0, [(15, 0), (15, 10.6)], 20, sweep=PI, a0=PI); b.lathe(mt('#c9ccd2'), 0, -12, 10.6, [(15.4, 0), (15.4, .8), (0, 1.2)], 20, sweep=PI, a0=PI)
        for k in range(9): a = PI + k * PI / 8; b.box(mt('#8a8e98'), math.cos(a) * 15.1, -12 + math.sin(a) * 15.1, 0, .4, .4, 10.6)
    with b.at(37, 114, UP, rz=.5, s=.95):
        b.box(st('#a8a296'), 0, 0, 0, 13, 8, .8, bev=.2, seg=1); pts = [(-6, 0, 2.4), (-2.2, 0, 2.4)] + [(-2.2 + math.sin(a) * 4.4, a * .55, 2.4 + 4.4 * (1 - math.cos(a))) for a in (i * PI * 1.62 / 16 for i in range(1, 17))]
        e = pts[-1]; pts.append((e[0] + 2.4, e[1] + .4, e[2] + 2)); b.tube(pl('#1d1d22'), pts, 1.6, 4, joint=False)
    # ---- the stairs down beside Low, the gates, the fences
    for sx in (-1, 1):
        for i in range(10): b.box(st(LOW), sx * 52, 29.2 - (i + 1) * .45, 0, 12, (i + 1) * .9, (10 - i) * UP / 10, bev=.05, seg=1)
        for dx in (-6.6, 6.6): b.box(st(shade(LOW, .94)), sx * 52 + dx, 24.6, 0, 1.2, 9.6, UP + 1, bev=.15, seg=1)
    def gate(x, face):
        with b.at(x, 0, 0):
            for sy in (-1, 1):
                b.box(st(ST_), 0, sy * 8.4, 0, 3, 3, 9, bev=.2, seg=1); b.box(st(ST_), 0, sy * 8.4, 9, 3.8, 3.8, .8, bev=.15, seg=1); b.lathe(M('glow', '#ffe9a6'), 0, sy * 8.4, 9.8, [(.5, 0), (1, .5), (1, 1.9), (.3, 2.5)], 8); b.fx('glow', 0, sy * 8.4, 10.8, s=8)
                b.box(st(ST_), 0, sy * 14.4, 0, 2.2, 2.2, 6.4, bev=.2, seg=1)
                for k in range(7): b.tube(mt(IR_), [(0, sy * (9.9 + k * .6), 0), (0, sy * (9.9 + k * .6), 5.6)], .09, 4, joint=False)
                b.box(mt(IR_), 0, sy * 11.8, 5.2, .2, 4.6, .2)
                with b.at(0, sy * 6.9, 0, rz=face * sy * 1.25):                                                             # a leaf of the gate, standing open
                    for k in range(7): b.tube(mt(IR_), [(0, -sy * k * .78, .3), (0, -sy * k * .78, 6.6 + (k % 2) * .5)], .09, 4, joint=False)
                    for z in (.6, 5.8): b.box(mt(IR_), 0, -sy * 2.4, z, .2, 5, .2)
    gate(104.6, 1); gate(-112.6, -1)
    for sy in (-1, 1):
        for x in (104.6, -112.6): [b.tube(mt(IR_), [(x, sy * (16 + k * 1.6), 0), (x, sy * (16 + k * 1.6), 3.4)], .08, 4, joint=False) for k in range(52 if sy < 0 else 84)]
        for x in (104.6, -112.6): b.box(mt(IR_), x, sy * (57 if sy < 0 else 83), 3.2, .16, 84 if sy < 0 else 136, .16); b.box(st(ST_), x, sy * (57 if sy < 0 else 83), 0, .9, 84 if sy < 0 else 136, .7)
    # ---- lamps and the lit trees of College Walk; other trees; benches
    for k in range(13):
        x = -100 + k * 16.2
        for sy in (-1, 1):
            if abs(x) < 46 and sy > 0: continue
            L(b, x, sy * 8.6)
        for sy in (-1, 1):
            if (abs(x + 8.1) < 46 and sy > 0) or (abs(x + 8.1) < 8 and sy < 0): continue
            T(x + 8.1, sy * 9.4, 0, rnd.uniform(.86, 1.06), rnd.choice(('#7a9a4a', '#c9a23a', '#d98a3a')), lit=True)
    for x, y, z in ((0, -20, 0), (0, -38, 0), (-6, 22, 0), (6, 22, 0), (50, 48, UP), (50, 78, UP), (30, 99, UP), (14, 112, UP), (-40, 104, UP), (-50, 60, UP), (60, 6, 0), (-60, 6, 0), (7, -50, 0), (-7, -50, 0), (78, -44, 0), (-78, -44, 0)): L(b, x, y, z)
    for x, y, z, s_, c in ((-70, -14, 0, 1.1, '#5a9a4a'), (70, -14, 0, 1.1, '#c9a23a'), (-68, -40, 0, 1.2, '#d98a3a'), (68, -40, 0, 1.2, '#5a9a4a'), (-76, -76, 0, 1.3, '#5a9a4a'), (78, -78, 0, 1.2, '#c9a23a'), (-44, -84, 0, .9, '#5a9a4a'),
                           (58, 40, UP, 1, '#d98a3a'), (-58, 40, UP, 1, '#5a9a4a'), (46, 110, UP, 1.2, '#c9a23a'), (-46, 112, UP, 1.2, '#d98a3a'), (72, 72, UP, 1, '#5a9a4a'), (-72, 74, UP, 1, '#c9a23a'), (84, 70, UP, .9, '#b8542e'), (-84, 70, UP, .9, '#5a9a4a'),
                           (34, 92, UP, 1, '#5a9a4a'), (-34, 98, UP, 1.1, '#b8542e'), (104, 110, UP, 1, '#5a9a4a'), (-104, 114, UP, 1, '#c9a23a'), (100, 70, UP, .8, '#d98a3a'), (64, 36, UP, .8, '#5a9a4a'), (-64, 36, UP, .8, '#d98a3a')): T(x, y, z, s_ * 1.25, c)
    for x, y, rz in ((20, -8.6, 0), (-20, -8.6, 0), (40, -8.6, 0), (-40, -8.6, 0), (70, 8.4, PI), (-70, 8.4, PI), (6.4, -30, PI / 2), (-6.4, -30, -PI / 2)): C('bench', lambda bb: kit.bench(bb, 0, 0, 0, 0, '#2c5248', 5), x, y, 0, rz, 1.1)
    for x, y, rz in ((14, 4, .5), (17, 3, 2.2), (15.5, 5.4, 4), (-30, -3, 1), (76, -4, 2.6), (78, -3, .4), (-4, 12, 1.2)): kit.pigeon(b, x, y, .06, rz, s=.8)
    with b.at(76, -22, 0): b.box(st('#c9bfa8'), 0, 0, 0, 2.6, 2.6, 3.4, bev=.2, seg=1); b.box(mt('#7a8a62'), 0, 0, 3.4, 1.2, .9, 3.2, bev=.3, seg=2); b.ball(mt('#7a8a62'), 0, 0, 7.2, .6); b.tube(mt('#7a8a62'), [(.5, 0, 6), (1.3, -.3, 5.2)], .2, 5)           # Hamilton, in bronze, outside his hall
    with b.at(80, 45, UP): b.box(st('#c9bfa8'), 0, 0, 0, 3, 3, 2.6, bev=.2, seg=1); b.ball(mt('#5a6a52'), 0, 0, 3.6, 1.3, .9); b.ball(mt('#5a6a52'), .3, -.5, 5, .6); b.tube(mt('#5a6a52'), [(.4, -.6, 4.6), (.9, -1, 3.6)], .22, 5)                                # the Thinker, outside Philosophy
    # ---- Amsterdam Avenue: the road, the crossing, traffic, the bridge to the Law School
    b.box(pl('#4b4b55'), 115, 10, -.59, 20, 330, .6); b.box(pl('#4b4b55'), 180, 0, -.59, 112, 15, .6)
    for sx in (-1, 1): b.box(pl('#e9c84a'), 115 + sx * .35, 10, .02, .22, 330, .02)
    for k in range(40):
        y = -150 + k * 8.4
        if abs(y) > 12:
            for sx in (-1, 1): b.box(pl('#e9e6da'), 115 + sx * 5, y, .02, .22, 4, .02)
    for k in range(7): b.box(pl('#e9e6da'), 107.4 + k * 2.6, 0, .02, 1.5, 12, .02)
    for sy in (-1, 1): b.box(pl('#e9e6da'), 115, sy * 9.4, .02, 18, .7, .02)
    def sig(bb):
        bb.cyl(mt('#3a4046'), 0, 0, 0, .3, 11, seg=6); bb.tube(mt('#3a4046'), [(0, 0, 10.6), (0, -6, 11.4)], .18, 5); bb.box(pl('#d8a82a'), 0, -5.6, 8.8, 1.3, 1.2, 3.2, bev=.2, seg=1)
        for i, c in enumerate(('#ff5a4a', '#ffc24a', '#5ae07a')): bb.ball(bu(c) if i == 2 else pl(shade(c, .45)), 0, -6.3, 11.3 - i * 1, .34, sub=1)
    C('sig', sig, 105.4, -9.4, 0, PI / 2); C('sig', sig, 124.8, 9.4, 0, -PI / 2)
    for x, y, rz, col, taxi, van in ((119.5, -52, PI / 2, YEL, True, False), (119.5, 64, PI / 2, '#3f6fd0', False, False), (110.5, 96, -PI / 2, '#d2463a', False, False), (110.5, -88, -PI / 2, YEL, True, False), (164, 3.4, 0, '#e8e4da', False, True)): C('car%s%d' % (col[1:], van), lambda bb, c=col, t=taxi, v=van: kit.car(bb, c, t, v), x, y, 0, rz, 1.15)
    with b.at(110.5, 40, 0, rz=-PI / 2):                                                                                    # the bus down Amsterdam
        b.box(pl('#f4f2ec'), 0, 0, .9, 21, 5.2, 5.6, bev=.5, seg=2); b.box(pl('#2a5a9a'), 0, 0, .9, 21.1, 5.3, 1.5); b.box(M('glass', '#a8d0e0'), 0, 0, 3.4, 19.6, 5.3, 2.2); b.box(M('lit', '#ffb84a'), 10.5, 0, 5.4, .2, 3.6, .8)
        for wx in (-7, 6.6):
            for wy in (-2.6, 2.6):
                with b.at(wx, wy, .9, rx=PI / 2): b.cyl(pl(INK), 0, 0, -.4, .95, .8, seg=12)
        for wy in (-1.8, 1.8): b.ball(gw('#fff3c0'), 10.55, wy, 1.8, .4, sub=1)
    with b.at(118, 34, 0):                                                                                                  # the bridge over the avenue
        b.box(st('#d8d2c6'), 0, 0, 10.4, 34, 26, 1.6, bev=.2, seg=1)
        for sx in (-1, 1): b.box(st('#c9c3b6'), sx * 12.6, 0, 0, 3, 24, 10.4)
        for sy in (-1, 1): b.box(mt('#8a8e98'), 0, sy * 12.6, 12, 34, .3, 2.2)
        T(-8, 4, 12, .9, '#5a9a4a'); T(8, -5, 12, .8, '#c9a23a'); b.tube(mt('#3a4046'), [(-2, 2, 12), (0, 0, 16), (3, 1, 13.4), (4, -2, 17)], .3, 6)                                 # and the sculpture on it
    with b.at(166, 36, 0):                                                                                                  # the Law School: pale, tall, ribbed
        b.box(sc('#ebe7dc'), 0, 0, 0, 56, 44, 36); b.box(pl('#c9c4b8'), 0, 0, 36, 57, 45, 1)
        for k in range(18): b.box(pl('#f7f5ee'), -28.3, -20.4 + k * 2.4, 12, .9, .7, 24)
        for k in range(18): b.box(pl('#f7f5ee'), -26.6 + k * 3.1, -22.3, 12, .7, .9, 24)
        for k in range(17):
            for j in range(5): b.box(M('glass', '#a8d0e0') if rnd.random() < .6 else M('glassd', '#93bcd0'), -25 + k * 3.1, -22.06, 13 + j * 4.6, 1.9, .2, 3.2); b.box(M('glass', '#a8d0e0') if rnd.random() < .6 else M('glassd', '#93bcd0'), -28.06, -19.2 + k * 2.4, 13 + j * 4.6, .2, 1.5, 3.2)
        b.box(M('glass', '#bfe0ee'), -28.1, 0, 1, .3, 40, 9.6); b.box(M('glass', '#bfe0ee'), 0, -22.1, 1, 52, .3, 9.6)
        b.tube(pl('#22242a'), [(-29.6, -8, 14), (-30.4, -2, 22), (-29.8, 4, 16), (-30.6, 9, 26), (-29.8, 3, 30), (-30.4, -6, 24), (-29.6, -8, 14)], .9, 5)                                       # Bellerophon and Pegasus, more or less
    # ---- the east side of Amsterdam, below 116th: Arts and Crafts on the ground floor of the first building, then the rest of the block
    AX_, AY = 130, -22
    with b.at(AX_ + 16, AY, 0):
        TAN = '#b89a78'; b.box(br(TAN), 0, 0, 0, 32, 28, 34); b.box(st(ST_), 0, 0, 34, 33.4, 29.4, 1.2, bev=.15, seg=1); rooftop(b, 0, 0, 35.2, 32, 28, rnd); b.box(pl('#2a3a34'), -16.1, 0, 0, .5, 28.2, 9.4); b.box(st(ST_), -16.2, 0, 9.4, .8, 28.6, .9)
        for k in range(7):
            for j in range(5): b.box(M('glass', '#a8d0e0') if rnd.random() < .6 else M('glassd', '#93bcd0'), -16.06, -11.4 + k * 3.8, 12.4 + j * 4.2, .2, 2, 2.8); b.box(st(ST_), -16.2, -11.4 + k * 3.8, 12, .5, 2.6, .4)
        for k in range(8):
            for j in range(6): b.box(M('glass', '#a8d0e0') if rnd.random() < .55 else M('glassd', '#93bcd0'), -13.3 + k * 3.8, -14.06, 8.2 + j * 4.2, 2, .2, 2.8)
        b.tube(mt(IR_), [(-16.3, 6, 12), (-17.6, 6, 12), (-17.6, 6, 30)], .12, 4); b.tube(mt(IR_), [(-16.3, 9, 12), (-17.6, 9, 12), (-17.6, 9, 30)], .12, 4); [b.box(mt(IR_), -17.2, 7.5, 12 + k * 4.2, 1.6, 3.6, .14) for k in range(5)]         # a fire escape
    with b.at(AX_, AY, 0, rz=-PI / 2):                                                                                      # the front of the parlor, facing the avenue
        for x_, w_ in ((-8.4, 9), (8.4, 9)): b.box(M('glass', '#f2c070'), x_, -.3, 1.6, w_, .3, 6); b.box(pk('#3a2a22'), x_, -.4, .0, w_ + .6, .5, 1.6); [b.box(pk('#3a2a22'), x_ - w_ / 2 + i * w_ / 3, -.5, 1.6, .25, .3, 6) for i in range(4)]
        b.box(pk('#5e3c22'), 0, -.4, 0, 4.4, .4, 7.4, bev=.1, seg=1); b.box(M('glass', '#f2c070'), 0, -.62, 3, 3, .1, 3.8); b.box(pk('#3a2a22'), 0, -.4, 7.6, 27.4, .7, 2.2, bev=.1, seg=1)
        b.text(mt(GOLD), 'ARTS AND CRAFTS', 0, -.9, 8.1, 1.5, .2, font='Fredoka-Bold', space=1.06)
        kit.awning(b, 0, 7.5, 6.4, y=-.5, out=2.8, drop=1.1, cols=('#2c5248', '#2c5248'), n=4, val=.7)
        kit.lights(b, (-13.6, -3, 10.6), (13.6, -3, 10.6), 15, 1.2, r=.26)
        for x_ in (-12.6, 12.6): b.lathe(pk('#6b4428'), x_, -2.2, 0, [(1.1, 0), (1.3, 1), (1.1, 2)], 10); b.ball(lf('#3f7a44'), x_, -2.2, 2.9, 1.2, sub=2)
        with b.at(5.6, -4.4, 0):                                                                                            # the chalkboard on the pavement
            for sy in (-1, 1):
                with b.at(0, sy * .7, 0, rx=sy * .22): b.box(pk('#6b4428'), 0, 0, 0, 2.6, .2, 3.8); b.box(pl('#22222a'), 0, -sy * .12, .4, 2.2, .06, 3)
        mark('bardoor', 0, -1.4, 0, b)
    with b.at(AX_ - 1.2, AY + 16.4, 0):                                                                                     # the sign that hangs over the pavement, to be read from down the street
        b.tube(mt(IR_), [(1.2, 0, 15.4), (-5.4, 0, 15.4)], .16, 5, joint=False); b.box(pk('#2a3a34'), -2.6, 0, 9.4, 5.6, .5, 5.6, bev=.15, seg=1); b.box(mt(GOLD), -2.6, 0, 9.3, 5.9, .3, .25); b.box(mt(GOLD), -2.6, 0, 14.9, 5.9, .3, .25)
        for s_, z_, sz in (('ARTS', 13.2, 1.25), ('AND', 12.0, .8), ('CRAFTS', 10.6, 1.05)): b.text(mt(GOLD), s_, -2.6, -.3, z_, sz, .12, font='Fredoka-Bold')
        b.text(M('lit', '#ffe2a0'), 'BEER PARLOR', -2.6, -.3, 9.7, .52, .08, font='Fredoka-Bold'); b.fx('glow', -2.6, -1, 12, s=9)
    SHOPS = (('#a85a44', 26, 30, 'DELI', '#d2463a'), ('#8f6a54', 30, 26, 'BOOKS', '#2f8a8c'), ('#b89a78', 24, 38, 'PIZZA', '#e9b44c'), ('#a8563f', 28, 30, None, None))
    y = AY - 14
    for col, d_, h_, name, ac in SHOPS:
        with b.at(AX_ + 14, y - d_ / 2, 0):
            b.box(br(col), 0, 0, 0, 28, d_ - .6, h_); b.box(st(ST_), 0, 0, h_, 29, d_ + .2, 1, bev=.15, seg=1); rooftop(b, 0, 0, h_ + 1, 28, d_ - .6, rnd, 2); n = int(d_ / 3.8)
            for k in range(n):
                for j in range(int((h_ - 11) / 4.2)): b.box(M('glass', '#a8d0e0') if rnd.random() < .6 else M('glassd', '#93bcd0'), -14.06, -d_ / 2 + (k + .5) * d_ / n, 12 + j * 4.2, .2, 2, 2.8)
            if name:
                with b.at(-14, 0, 0, rz=-PI / 2): b.box(M('glass', '#f2c070'), 0, -.2, 1.4, d_ - 6, .3, 5.6); kit.awning(b, 0, 9.2, d_ - 4, y=-.3, out=2.6, drop=1.2, cols=(ac, WHITE), val=.7); b.text(pl(WHITE), name, 0, -.5, 9.6, 1.3, .16, font='Fredoka-Bold'); b.box(pl(shade(ac, .7)), 0, -.3, 9.2, d_ - 3, .3, 2.2)
        y -= d_
    for x, y_, w_, d_, h_, c in ((176, -30, 24, 44, 46, '#9a8a80'), (178, -84, 28, 50, 40, '#a89a8c'), (206, -50, 26, 90, 54, '#8f8590'), (212, 44, 30, 70, 48, '#a39aa8'), (166, 100, 60, 60, 40, '#b0a59c'), (150, 150, 40, 30, 44, '#9a9098')):                    # the city going on behind
        b.box(br(c), x, y_, 0, w_, d_, h_); rooftop(b, x, y_, h_, w_, d_, rnd, 4); [b.box(M('glass', '#a8d0e0') if rnd.random() < .5 else M('glassd', '#93bcd0'), x - w_ / 2 - .06, y_ - d_ / 2 + 3 + k * 4.4, 6 + j * 4.6, .2, 2, 2.8) for k in range(int(d_ / 4.4) - 1) for j in range(int(h_ / 4.6) - 2)]
        [b.box(M('glass', '#a8d0e0') if rnd.random() < .5 else M('glassd', '#93bcd0'), x - w_ / 2 + 3 + k * 4.4, y_ - d_ / 2 - .06, 6 + j * 4.6, 2, .2, 2.8) for k in range(int(w_ / 4.4) - 1) for j in range(int(h_ / 4.6) - 2)]
    for k in range(9):
        y_ = -120 + k * 30
        if abs(y_) > 14 and not (20 < y_ < 48): T(127.4, y_ + (6 if y_ != -30 else -9), 0, 1.1, rnd.choice(('#5a9a4a', '#c9a23a', '#d98a3a'))); L(b, 126.8, y_ - (7 if y_ != -30 else -18))
    C('hyd', lambda bb: kit.hydrant(bb, 0, 0, 0, '#c8362c'), 126.6, -34, 0, 0, 1.1); C('mail', lambda bb: kit.mailbox(bb, 0, 0, 0, 0, '#2a4a9a'), 126.4, 11.6, 0, PI / 2, 1.3); C('bike', lambda bb: kit.bike(bb, 0, 0, 0, 0, RED), 127, -30, 0, PI / 2, 1.1)
    # ---- Broadway and the rest of the edges: enough city that the model does not stop at the fence
    b.box(pl('#4b4b55'), -123, 10, -.59, 20, 330, .6)
    for x, y_, w_, d_, h_, c in ((-160, 60, 40, 80, 40, '#a85a44'), (-158, -30, 36, 70, 46, '#b89a78'), (-162, -100, 44, 50, 38, '#9a8a80'), (-164, 140, 44, 50, 44, '#a89a8c'), (-60, -132, 60, 30, 40, '#9a8a80'), (20, -134, 70, 30, 46, '#a85a44'), (90, -132, 40, 30, 36, '#b89a78')):
        b.box(br(c), x, y_, 0, w_, d_, h_); b.box(st(ST_), x, y_, h_, w_ + 1, d_ + 1, 1)
        [b.box(M('glass', '#a8d0e0') if rnd.random() < .5 else M('glassd', '#93bcd0'), x + w_ / 2 + .06, y_ - d_ / 2 + 3 + k * 4.4, 6 + j * 4.6, .2, 2, 2.8) for k in range(int(d_ / 4.4) - 1) for j in range(int(h_ / 4.6) - 2)]
    with b.at(-117, -11, 0): b.box(mt('#2c5248'), 0, 0, 0, 5, 3, 3.2); b.tube(mt('#2c5248'), [(-2.2, -1.2, 0), (-2.2, -1.2, 6.4)], .14, 5, joint=False); b.ball(M('glow', '#5ae07a'), -2.2, -1.2, 6.9, .7); b.fx('glow', -2.2, -1.2, 6.9, s=5, c=[.4, 1, .5])      # the subway at 116th
    b.done('room')
    Z = UP
    DATA['paths'] = {'butler': [[0, -52, 0], [0, -14, 0], [6, -9.5, 0], [8, -1, 0], [16, 1, 0], [101, 1, 0], [128, 1, 0], [128, -17, 0], [131.4, -22, 0]],
                     'uris': [[23, 104, Z], [42, 104, Z], [50, 96, Z], [50, 29.6, Z], [52, 20, 0], [52, 6, 0], [58, 1, 0], [101, 1, 0], [128, 1, 0], [128, -17, 0], [131.4, -22, 0]]}
    DATA['sights'] = [[0, -50, 'Butler Library', 22], [0, -28, 'The lawns', 14], [0, -6, 'The Sundial', 10], [30, 4, 'Low Library and Alma Mater', 26], [72, 2, 'College Walk', 22], [102, 1, 'The gates on Amsterdam', 9], [116, 1, 'Amsterdam Avenue', 9], [128, -12, 'Arts and Crafts', 13],
                      [32, 106, 'Uris and the Curl', 22], [50, 62, "St. Paul's Chapel", 34], [51, 24, 'The steps down to College Walk', 9]]
    DATA['cams'] = {'butler': [[0, 2.5, 1, .9], [.2, 2.1, 1, .9], [.3, 1.9, 1, .9], [.4, 1.55, 1, .9], [.6, 1.5, 1, .84], [.7, 1.45, .86, .68], [.8, .6, .8, .64], [.88, -.3, .8, .7], [1, -.75, .7, .8]], 'uris': [[0, .16, 1, .9], [.14, 0, 1, .9], [.48, -.1, 1, .9], [.62, 1.5, 1, .85], [.72, 1.45, .86, .68], [.82, .6, .8, .64], [.9, -.3, .8, .7], [1, -.75, .7, .8]]}   # [how far along, the camera's bearing, zoom, its height]
    DATA['walk'] = {'h': 11}; DATA['gather'] = 500
    camera((0, 0, 4), ph=.9, th=-.24, w=104, h=60, lim={'d': [.4, 1.6], 'th': .9, 'ph': [.5, 1.2]})
    light(bg='#7f9fd8', bg2='#ffbe84', sky='#ffe6cc', ground='#b89a84', fill=.62, sun='#ffc48a', key=1.1, from_=(-.5, -.55, .62), lamps=.2)
