"""Conservatory Water, the model boat pond on the east side of Central Park: an oval of water in a stone kerb, the brick boathouse with
its copper roof and its flag, cafe tables on the terrace, benches all round under the trees, and Fifth Avenue's apartment houses looking
over the wall. Model yachts are out on the water. Theirs, the buoys it must round, the other boats and the flag are objects of their own
(sail.js sails them)."""
from roomkit import *
from cpark import *

PX, PY, RX, RY, PP, WZ = 0., -4., 40., 21., 2.6, .5                        # the pond: its middle, how far it reaches, how square its ends are, the water's height
def edge(a, grow=0.): c, s = math.cos(a), math.sin(a); k = (abs(c) ** PP + abs(s) ** PP) ** (-1 / PP); return PX + c * (RX * k + grow), PY + s * (RY * k + grow)

def yacht(hull='#fbf6ec', stripe='#d2463a', sail=True):
    """A model yacht, bow towards +x, the waterline at the origin; about six long and nine tall. The sails are left off when they are to swing."""
    y = Build(); n = 10; prof = ((0, .1), (.2, .7), (.5, .86), (.8, .6), (1, .05))
    def beam(u):
        for (u0, b0), (u1, b1) in zip(prof, prof[1:]):
            if u <= u1: return b0 + (b1 - b0) * (u - u0) / (u1 - u0)
        return .05
    V = [p for i in range(n + 1) for p in ((-3 + 6 * i / n, -beam(i / n), .5), (-3 + 6 * i / n, 0, -.35 * math.sin(i / n * PI) ** .6), (-3 + 6 * i / n, beam(i / n), .5))]
    y.raw(pl(hull), V, [(i * 3 + j, i * 3 + j + 1, (i + 1) * 3 + j + 1, (i + 1) * 3 + j) for i in range(n) for j in range(2)]); y.raw(pk('#c9a67a'), V, [((i + 1) * 3, (i + 1) * 3 + 2, i * 3 + 2, i * 3) for i in range(n)])
    for sy in (-1, 1): y.tube(pl(stripe), [(-3 + 6 * i / n, sy * beam(i / n), .5) for i in range(n + 1)], .08, 4)
    y.box(pl('#3a3d46'), -.2, 0, -1.3, 1.5, .1, 1.1); y.ball(pl('#3a3d46'), -.2, 0, -1.4, .3, .5, sub=1, sx=2.6); y.cyl(pk('#c9a67a'), .4, 0, .4, .07, 8.4, seg=5)
    if sail: sails(y)
    return y
def sails(y, col=WHITE, flag='#d2463a'):
    """A mainsail on its boom and a jib, about the mast at x = .4: when they are an object of their own, they turn about the mast."""
    for sy in (-.02, .02):
        y.raw(pl(col), [(.3, sy, 1.2), (.3, sy, 8.2), (-2.9, sy, 1.3)], [(0, 1, 2)] if sy > 0 else [(2, 1, 0)]); y.raw(pl(shade(col, .94)), [(.6, sy, 1.0), (.6, sy, 7.4), (2.9, sy, .9)], [(2, 1, 0)] if sy > 0 else [(0, 1, 2)])
    y.tube(pk('#c9a67a'), [(.4, 0, 1.2), (-3.0, 0, 1.3)], .06, 4, joint=False); y.raw(M('flag', flag), [(.4, 0, 8.8), (-.6, 0, 8.6), (.4, 0, 8.3)], [(0, 1, 2)]); y.raw(M('flag', flag), [(.4, .01, 8.8), (.4, .01, 8.3), (-.6, .01, 8.6)], [(0, 1, 2)])

def build():
    rnd = random.Random(72); random.seed(72); kit.COPIES.clear(); begin(124, 88, 60); b = Build()
    S, SD = st(STONE), st(STONED)
    b.box(M('grass', '#7fb45c'), 0, 2, -3, 128, 92, 3); b.box(pv('#b9ad9c'), 0, -2, 0, 112, 66, .12)
    for i in range(-9, 10):                                                                                # the paving: bands of a darker stone
        b.box(pv('#a89c8a'), i * 6, -2, .12, .3, 66, .02)
    # ---- the pond: a kerb to sit on, the water inside it
    n = 56; O = [edge(i * TAU / n, 2.2) for i in range(n)]; I = [edge(i * TAU / n) for i in range(n)]
    b.raw(S, [(x, y, 1.5) for x, y in O] + [(x, y, 1.5) for x, y in I] + [(x, y, 0) for x, y in O] + [(x, y, -.6) for x, y in I], [f for i in range(n) for j in [(i + 1) % n] for f in ((i, j, n + j, n + i), (2 * n + i, 2 * n + j, j, i), (n + i, n + j, 3 * n + j, 3 * n + i))])
    b.raw(pl('#5a6a66'), [(PX, PY, -.6)] + [(x, y, -.6) for x, y in I], [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)])
    lk = Build(); lk.raw(wa('#4f96a8'), [(PX, PY, WZ)] + [(x, y, WZ) for x, y in I], [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]); lk.done('lake')
    # ---- the boathouse at the back: brick, copper, a cupola, a terrace with tables, the racks of boats
    with b.at(0, 31, 0):
        b.box(br(BRICKP), 0, 0, 0, 34, 10, 8.4); b.box(S, 0, 0, 8.4, 35, 11, .5); b.frustum(ti(COPPER), 0, 0, 8.9, 36, 12, 5.4, 20, 1); b.box(br(BRICKP), 0, 0, 14.3, 4, 4, 1.4); b.lathe(ti(COPPER), 0, 0, 15.7, [(3, 0), (2, 1.2), (.5, 2.2), (.16, 3.4), (0, 4.6)], 8)
        for k in range(-4, 5):
            if k == 0: b.prism(pl('#2a2420'), [(-1.8, 0), (1.8, 0)] + arc(0, 4.4, 1.8, 0, PI, 8), -5.1, .2); b.box(pk('#2f6a4a'), -.9, -5.14, 0, 1.7, .1, 5.6); b.box(pk('#2f6a4a'), .9, -5.14, 0, 1.7, .1, 5.6)
            else: kit.window(b, k * 3.7, 2.4, 2.3, 3.6, y=-5.05, frame=CREAMI, mull=(1, 2), arch=True)
        b.cyl(pl(WHITE), 13, -4, 0, .12, 21, seg=6); b.ball(mt(GOLD), 13, -4, 21, .3, sub=1); mark('flag', 13, -4, 19.2, b)
        b.box(ti(COPPER), 0, -8.6, 7.2, 30, 7, .3); [b.cyl(pl(CREAMI), k * 4.8, -11.6, 0, .26, 7.2, seg=8) for k in range(-3, 4)]
        for k in (-2, -1, 1, 2): kit.cafe(b, k * 6, -9, .12, rz=k * .8, col=WHITE, chair=IRON, brolly=(('#d2463a', WHITE), ('#2f6a4a', WHITE))[k > 0] if abs(k) == 2 else None)
        b.box(pk('#7a5234'), -19, -5.4, 0, 9.4, 1.4, .3); b.box(pk('#7a5234'), -19, -5.4, 2.2, 9.4, 1.4, .2); [b.box(pk('#7a5234'), -19 + sx * 4.6, -5.4, 0, .3, 1.4, 5) for sx in (-1, 1)]
    for k in range(5):                                                                                    # yachts in the rack by the door, waiting to be let out
        with b.at(-23 + k * 2, 25.4, 2.5): c = ('#fbf6ec', '#3a6f9a', '#d2463a', '#f2c21c', '#2f6a4a')[k]; b.box(pl(c), 0, 0, 0, .9, 3.6, .7, bev=.3, seg=1); b.cyl(pk('#c9a67a'), 0, 0, .6, .06, 4.2, seg=4); b.raw(pl(WHITE), [(0, .1, 1), (0, .1, 4.6), (0, -1.6, 1.1)], [(0, 1, 2)]); b.raw(pl(WHITE), [(.02, .1, 1), (.02, -1.6, 1.1), (.02, .1, 4.6)], [(0, 1, 2)])
    # ---- a bronze to climb on: a great mushroom, smaller ones round it, a hare on top
    BZ = mt('#7a6248')
    with b.at(-47, 12, .12):
        b.lathe(SD, 0, 0, 0, [(6, 0), (6, .5), (5.6, .5)], 20); b.lathe(BZ, 0, 0, .5, [(1.3, 0), (1.0, 2.2), (1.2, 3.0)], 10); b.lathe(BZ, 0, 0, 3.4, [(0, 0), (4.4, .1), (4.0, 1.0), (2.4, 1.8), (0, 2.1)], 14)
        for a, r_, h_ in ((.6, 3.6, 1.4), (2.4, 3.9, 1.0), (4.2, 3.4, 1.7)): x, y = math.cos(a) * r_, math.sin(a) * r_; b.lathe(BZ, x, y, .5, [(.4, 0), (.3, h_)], 7); b.lathe(BZ, x, y, .5 + h_, [(0, -.1), (1.3, 0), (1.0, .5), (0, .8)], 10)
        b.ball(BZ, 0, 0, 6.3, .9, 1.1, sub=2); b.ball(BZ, .5, 0, 7.5, .6, sub=2); [b.ball(BZ, .3, sy * .26, 8.5, .2, 2.6, sub=1) for sy in (-1, 1)]
    # ---- benches and lamps round the water, trees over them, hedges, a path away to either side
    for i in range(14):
        a = i * TAU / 14 + .22; x, y = edge(a, 9.5)
        if y < 22 and abs(a % TAU - 4.71) > .5: benchc(x, y, .12, math.atan2(PY - y, PX - x) + PI / 2 + PI, 1.05)
    for a in (.75, 2.4, 3.6, 5.8): x, y = edge(a, 6.4); lampc(b, x, y, .12, 1.1)
    for x, y, kind, s in ((-56, 30, 'elm', 1.25), (-40, 36, 'cherry', 1.), (-58, -8, 'oak', 1.2), (-52, -30, 'cherry', 1.05), (56, 28, 'elm', 1.25), (42, 37, 'cherry', 1.), (58, -6, 'maple', 1.2), (53, -29, 'cherry', 1.05), (-28, 39, 'white', .95), (27, 40, 'white', .95), (-60, 12, 'cherry', 1.), (61, 12, 'white', 1.)):
        tree(kind, x, y, 0, s, 20. if kind in ('elm', 'oak', 'maple') else 15., 1, rnd=rnd)
    for i in range(30):
        x, y = rnd.choice((-1, 1)) * rnd.uniform(46, 62), rnd.uniform(-36, 40)
        bushc(('oak', 'maple', 'fresh')[i % 3], x, y, 0, rnd.uniform(.9, 1.4), ('#f6b0c8', '#fbfbf2', '#e8709c') if i % 3 == 0 else None, i % 2, rnd)
    b.fx('petal', -44, 20, 16, r=9, n=.5); b.fx('petal', 46, 22, 16, r=9, n=.5)
    # ---- the park wall and Fifth Avenue over it
    b.box(SD, 0, 44.6, 0, 128, 1.2, 3.4); b.box(pv('#8a8c92'), 0, 51, -.5, 128, 12, .5)
    for i, (x, w, h, c) in enumerate(((-52, 22, 40, '#d8c2a0'), (-28, 20, 52, '#c9b89c'), (-6, 18, 36, '#b0644a'), (15, 20, 48, '#d2bc94'), (38, 21, 42, '#c9a882'), (58, 16, 54, '#b8a48c'))): flats(b, x, 58, 0, w, 10, h, c, rnd, lit=.3, crown='tank' if i % 2 else None)
    b.done('room')
    # ---- on the water: their yacht (its sails separate, to swing), six buoys, three other boats, ducks, the flag
    yacht('#fbf6ec', '#d2463a', False).done('yacht', (-24, -16, WZ)); sb = Build(); sails(sb); sb.done('rig', (-23.6, -16, WZ))
    BU = [(-27, 4), (-8, -14), (10, 8), (27, -12), (31, 5), (-2, 6)]
    for k, (x, y) in enumerate(BU):
        u = Build(); u.ball(pl('#f28c28'), 0, 0, .1, .9, .9, sub=2); u.torus(pl(WHITE), 0, 0, .3, .86, .1, 12, 4); u.cyl(pl(WHITE), 0, 0, .6, .06, 3.2, seg=4); u.done('buoy%d' % k, (x, y, WZ))
        f = Build(); f.raw(M('flag', '#f2c21c'), [(0, 0, 3.8), (1.5, 0, 3.4), (0, 0, 3.0)], [(0, 1, 2)]); f.raw(M('flag', '#f2c21c'), [(0, .01, 3.8), (0, .01, 3.0), (1.5, .01, 3.4)], [(0, 1, 2)]); f.done('pen%d' % k, (x, y, WZ))
    for k, (x, y, c, s_) in enumerate(((16, -2, '#3a6f9a', '#fbf6ec'), (-16, 2, '#f2c21c', '#3a3d46'), (22, 10, '#2f6a4a', '#e9b44c'))): ob = yacht(c, s_).done('toy%d' % k, (x, y, WZ)); ob.scale = (.8, .8, .8)
    for i, (x, y, c, h_) in enumerate(((-30, -8, '#8a7256', '#2f6a4a'), (-33, -6, '#9a8468', None), (33, -4, WHITE, None))): ob = duckling(c, h_).done('duck%d' % i, (x, y, WZ - .1)); ob.scale = (1.4, 1.4, 1.4)
    fl = Build(); fl.raw(M('flag', '#d2463a'), [(0, 0, 0), (5, 0, -.8), (0, 0, -2.4)], [(0, 1, 2)]); fl.raw(M('flag', '#d2463a'), [(0, .02, 0), (0, .02, -2.4), (5, .02, -.8)], [(0, 1, 2)]); fl.raw(M('flag', '#fbf6ec'), [(0, -.03, -.5), (2.2, -.03, -.9), (0, -.03, -1.7)], [(0, 1, 2)]); fl.done('flag', (13, 27, 20.4))
    mark('j', -27, -29.5, .12); mark('f', -32.6, -30.5, .12)
    DATA['pond'] = {'c': [PX, PY], 'rx': RX, 'ry': RY, 'p': PP, 'z': WZ, 'buoys': BU, 'start': [-24, -16]}; DATA['gather'] = 500
    camera((0, 0, 4), ph=1.0, th=0, w=112, h=58, lim={'d': [.3, 1.25], 'th': .5, 'ph': [.6, 1.3]})
    light(bg='#8fc8ee', bg2='#e9f4f2', sky='#f4faff', ground='#b9c8a0', fill=.74, sun='#fff4dc', key=1.05, from_=(-.5, -.5, .7), lamps=0)
