"""Central Park, in pieces: what its rooms have in common. The trees (a few are modelled, the rest are those again), the grey rock
that comes up through the grass everywhere, reeds and lily pads, the lamp posts and benches, a rowing boat and its oars, the turtles
of the park's waters (sliders, painted, musk, snapping and box), ducks, and the apartment houses that look over the trees."""
from roomkit import *
import kit

STONE, STONED, IRONP, CREAMI, BRICKP, COPPER, SLATE = '#d8cdb4', '#b9ad92', '#2f3a34', '#efe8d6', '#a85c46', '#6fae98', '#4a5560'
ROCKS = ('#8a8680', '#7a7672', '#9a958c', '#6e6a66', '#86807a')
GREENS = {'oak': ('#3f7a40', '#4f8a48', '#5a9650', '#356c3a'), 'maple': ('#6fa84e', '#7fb05a', '#5f9a4a', '#8fbc62'), 'elm': ('#4c8a3a', '#5c9a44', '#6aa64e', '#43803a'), 'willow': ('#8fb85a', '#a2c868', '#7fac52'),
          'gold': ('#e8b840', '#d9953a', '#e8c860', '#c98a32'), 'russet': ('#c8502c', '#b9602e', '#d9703a', '#a8482a'), 'cherry': ('#f6b0c8', '#f2a0bc', '#fbd0dc', '#fde4ea'), 'white': ('#fbfbf2', '#f4f4e6', '#ffffff', '#f6eef0'),
          'dark': ('#2f6a3c', '#3a7644', '#285c36'), 'fresh': ('#9cc47a', '#b6d68a', '#8ab868')}

def C(key, make, x, y, z=0, rz=0., s=1.): return kit.copy(key, make, x, y, z, rz, s)
def tree(kind, x, y, z=0, s=1., h=18., lod=0, v=None, rnd=random):
    """One of the park's trees stood here. `lod` 0 is for looking at from across the water, 1 from near."""
    v = rnd.randrange(2) if v is None else v; blossom = kind in ('cherry', 'white')
    def make(bb): kit.tree3(bb, random.Random(sum(map(ord, kind)) * 5 + v * 13 + 1), h, GREENS[kind], '#4a3a34' if blossom else '#54443a', 'blossom' if blossom else 'leafy', dens=(1.2, 1., 1.)[lod], size=(1.6, 1.25, 1.)[lod], spread=1.15 if kind in ('oak', 'willow', 'cherry') else 1., lod=lod, extra=('#9a7a4a',) if blossom else None)
    return C('tree_%s_%d_%d_%d' % (kind, v, lod, int(h)), make, x, y, z, rnd.uniform(0, TAU), s)
def bushc(kind, x, y, z=0, s=1., flower=None, v=0, rnd=random):
    def make(bb): kit.shrub(bb, random.Random(sum(map(ord, kind)) + v * 7 + (11 if flower else 0)), 2.4, GREENS[kind][:3], flower, lite=True)
    return C('bush_%s_%d_%d' % (kind, v, bool(flower)), make, x, y, z, rnd.uniform(0, TAU), s)

def rock(b, rnd, x, y, z, r, flat=.5, n=5):
    """The park's rock (Manhattan schist) where it breaks the ground: a few worn humps, the largest in the middle."""
    b.ball(st(ROCKS[rnd.randrange(5)]), x, y, z - r * flat * .35, r, flat, sub=2, sx=rnd.uniform(1., 1.35), sy=rnd.uniform(.8, 1.1))
    for k in range(n - 1):
        a = rnd.uniform(0, TAU); d = r * rnd.uniform(.5, 1.); q = r * rnd.uniform(.35, .62); b.ball(st(ROCKS[rnd.randrange(5)]), x + math.cos(a) * d, y + math.sin(a) * d, z - q * flat * .4, q, flat * rnd.uniform(.7, 1.2), sub=1, sx=rnd.uniform(.9, 1.4))
def reeds(b, rnd, x, y, z, n=7, h=3.4, r=1.):
    for q in range(n):
        rx, ry = x + rnd.uniform(-r, r), y + rnd.uniform(-r * .7, r * .7); hh = h * rnd.uniform(.7, 1.25); lean = rnd.uniform(-.5, .5)
        b.raw(lf(('#6f9a4a', '#84ac58', '#5f8a44')[q % 3]), [(rx - .1, ry, z - .4), (rx + .1, ry, z - .4), (rx + lean, ry + rnd.uniform(-.2, .2), z + hh)], [(0, 1, 2)])
        if q % 3 == 0: b.cyl(pk('#6a4a32'), rx + lean * .8, ry, z + hh * .76, .13, .9, seg=5)
def lily(b, rnd, x, y, r=.8, flower=None, z=.07):
    a = rnd.uniform(0, TAU); b.raw(lf(('#5f9a50', '#6fa858', '#4f8a48')[rnd.randrange(3)]), [(x, y, z)] + [(x + math.cos(a + i * TAU * .93 / 9) * r, y + math.sin(a + i * TAU * .93 / 9) * r, z + .01) for i in range(10)], [(0, i + 1, i + 2) for i in range(9)])
    if flower:
        for i in range(7): pa = i * TAU / 7; b.raw(pl((flower, '#ffffff')[i % 2]), [(x, y, z + .05), (x + math.cos(pa - .35) * .3, y + math.sin(pa - .35) * .3, z + .27), (x + math.cos(pa) * .52, y + math.sin(pa) * .52, z + .43), (x + math.cos(pa + .35) * .3, y + math.sin(pa + .35) * .3, z + .27)], [(0, 1, 2, 3)])
        b.ball(pl('#f2c21c'), x, y, z + .2, .14, sub=1)
def log(b, rnd, x, y, z, L, r=.7, rz=0., tilt=.06):
    """A fallen trunk lying half in the water: bark, a pale broken end, a stub of a bough."""
    with b.at(x, y, z, rz=rz, ry=-tilt):
        with b.at(0, 0, 0, ry=PI / 2): b.lathe(M('bark', '#5b4a3c'), 0, 0, -L / 2, [(r * 1.08, 0), (r, L * .3), (r * .92, L * .7), (r * .8, L)], 9); b.cyl(pk('#c9a67a'), 0, 0, L / 2 - .02, r * .74, .06, seg=9); b.cyl(pk('#c9a67a'), 0, 0, -L / 2 - .04, r * 1.0, .06, seg=9)
        b.tube(M('bark', '#5b4a3c'), [(L * .18, 0, r * .6), (L * .24, r * .9, r * 1.9)], r * .24, 5, joint=False); b.tube(M('bark', '#5b4a3c'), [(-L * .25, 0, r * .5), (-L * .3, -r * 1.1, r * 1.5)], r * .2, 5, joint=False)

def post(bb, h=7.4):
    """The park's lamp post: a fluted iron shaft and the lantern on top of it."""
    bb.lathe(mt(IRONP), 0, 0, 0, [(.55, 0), (.5, .5), (.3, .8), (.2, 1.6), (.16, h - 1.2), (.3, h - 1), (.2, h - .8)], 8); bb.lathe(M('lit', '#fff0c0'), 0, 0, h - .8, [(.22, 0), (.5, .5), (.46, 1.2), (.2, 1.5)], 8); bb.lathe(mt(IRONP), 0, 0, h + .7, [(.52, 0), (.3, .22), (.08, .5), (0, .8)], 8)
def lampc(b, x, y, z=0, s=1.): C('cplamp', post, x, y, z, 0, s); b.fx('glow', x, y, z + 7.2 * s, s=6 * s)
def seat(bb):
    """The park bench: green slats on iron ends with a curl to the arm."""
    for sx in (-2.3, 2.3):
        bb.tube(mt(IRONP), [(sx, .9, 0), (sx, .8, 1.3), (sx, -.9, 1.3), (sx, -1.0, 0)], .1, 5); bb.tube(mt(IRONP), [(sx, .8, 1.3), (sx, 1.05, 2.9)], .1, 5); bb.torus(mt(IRONP), sx, -.75, 1.9, .34, .08, 8, 4)
    for k in range(4): bb.box(pk('#2f6a4a'), 0, -.7 + k * .44, 1.36, 5, .36, .1)
    for k in range(3): bb.box(pk('#2f6a4a'), 0, .9 + k * .07, 1.8 + k * .42, 5, .1, .34)
def benchc(x, y, z=0, rz=0., s=1.): C('cpbench', seat, x, y, z, rz, s)

def rowboat(col='#2f6a4a', inside='#b98a5a', o=None):
    """A rowing boat for hire, bow towards +x: painted outside, bare wood inside, three thwarts and a pair of rowlocks."""
    o = o or Build(); n = 14; prof = ((0, 2.2), (.12, 2.55), (.4, 2.7), (.66, 2.4), (.85, 1.5), (1, .08))
    def beam(u):
        for (u0, b0), (u1, b1) in zip(prof, prof[1:]):
            if u <= u1: t = (u - u0) / (u1 - u0); t = t * t * (3 - 2 * t); return b0 + (b1 - b0) * t
        return .08
    def ring(u, inset):
        x = -7 + 14.5 * u; bm = max(.05, beam(u) - inset); zg = 2.05 + .65 * u ** 2.4; z0 = inset * .8 + .12 * u ** 3 * 4
        return [(x, -bm, zg), (x, -bm * .74, z0 + .42), (x, 0, z0), (x, bm * .74, z0 + .42), (x, bm, zg)]
    for inset, m in ((0, pk(col)), (.16, pk(inside))):
        V = [p for i in range(n + 1) for p in ring(i / n, inset)]; F = [(i * 5 + j, i * 5 + j + 1, (i + 1) * 5 + j + 1, (i + 1) * 5 + j) for i in range(n) for j in range(4)]; o.raw(m, V, F + [(0, 1, 2), (0, 2, 3), (0, 3, 4)])
    for sy in (-1, 1): o.tube(pk(shade(inside, .8)), [(-7 + 14.5 * i / n, sy * beam(i / n), 2.07 + .65 * (i / n) ** 2.4) for i in range(n + 1)], .15, 5)
    o.tube(pk(shade(inside, .8)), [(-7, -2.2, 2.07), (-7, 2.2, 2.07)], .15, 5)
    for x, w in ((-4.6, 4.9), (1.2, 5.1), (5.0, 2.6)): o.box(pk(shade(inside, 1.12)), x, 0, 1.36, 1.5, w, .16, bev=.05, seg=1)
    for k in range(5): o.box(pk(shade(inside, .9)), -.6, -1.2 + k * .6, .34, 11, .5, .08)
    for sy in (-1, 1): o.cyl(mt('#b8bcc4'), -1.0, sy * 2.72, 2.1, .1, .5, seg=6); o.torus(mt('#b8bcc4'), -1.0, sy * 2.72, 2.72, .2, .06, 8, 4)
    o.box(pl(WHITE), -7.06, 0, 1.3, .06, 1.9, .8)
    return o
def oar():
    """One oar, lying along +x from its handle: the pivot (the rowlock) is the origin."""
    o = Build(); wood = pk('#c9a67a')
    with o.at(0, 0, 0, ry=PI / 2): o.cyl(wood, 0, 0, -2.2, .13, 7.4, seg=6); o.cyl(pk('#8a5c38'), 0, 0, -2.3, .17, .9, seg=6); o.cyl(pl('#3a3d46'), 0, 0, -.25, .19, .5, seg=6)
    o.box(wood, 6.3, 0, -.05, 2.6, .78, .1, bev=.04, seg=1); o.box(pl('#c8402e'), 7.3, 0, -.06, .6, .8, .12, bev=.04, seg=1)
    return o

SPECIES = {'slider': ('#5f8f3e', '#8fc468', 1.3, '#c8c060'), 'painted': ('#2f3d38', '#4a5c4c', 1.0, '#c8402e'), 'musk': ('#6e5c46', '#8f866c', 1.5, '#8a7a5e'), 'snapper': ('#5c5644', '#8a8262', 1.12, '#6e684e'), 'box': ('#4a3828', '#c98a4a', 1.9, '#d9a23a')}
def turtle(kind, k=0):
    """One turtle, nose towards +x, belly on the origin, about five and a half long before it is scaled. A red-eared slider has its red ear,
    a painted turtle its red rim and yellow stripes, a musk turtle a pointed nose, a snapping turtle keels and a long tail, a box turtle a high dome."""
    t = Build(); sh, skc, dome, rim = SPECIES[kind]; sk = pl(skc); q = dome / 1.4; snap = kind == 'snapper'
    with t.at(0, 0, 0, sx=1.14, sy=.84 if kind == 'musk' else 1):
        t.lathe(pl(sh), 0, 0, .28, [(1.75, 0), (1.72, .32 * q), (1.34, .92 * q), (.7, 1.28 * q), (0, 1.4 * q)], 16); t.torus(pl(shade(sh, .82) if kind == 'painted' else rim), 0, 0, .34, 1.74, .17, 16, 5); t.cyl(pl('#f2e2a8' if kind != 'box' else '#e8b860'), 0, 0, .08, 1.5, .24, seg=14)
        for i in range(6):
            a = i * TAU / 6 + .3; cx, cy, cz = math.cos(a) * .98, math.sin(a) * .98, .28 + .74 * q
            if kind == 'box': [t.ball(pl(('#e8a23a', '#f2c24a')[j % 2]), cx + math.cos(a + j * 2.1) * .2, cy + math.sin(a + j * 2.1) * .2, cz, .2, .34, sub=1, sx=1.5) for j in range(3)]
            elif snap: t.frustum(pl(shade(sh, .78)), cx * .9, cy * .9, cz - .1, .7, .7, .5, .12, .12)
            else: t.ball(pl(shade(sh, .8)), cx, cy, cz, .44, .3, sub=1)
            if kind == 'painted':
                for j in range(2): a2 = a + j * TAU / 12; t.ball(pl('#d8442e'), math.cos(a2) * 1.78, math.sin(a2) * 1.78, .42, .2, .5, sub=1)
        if snap: [t.frustum(pl(shade(sh, .78)), x_, 0, .28 + (1.4 - abs(x_) * .5) * q * .8, .6, .5, .5, .1, .1) for x_ in (-.9, 0, .9)]; [t.frustum(pl(sh), math.cos(a) * 1.7, math.sin(a) * 1.7, .2, .5, .5, .34, .08, .08) for a in (PI - .5, PI - .17, PI + .17, PI + .5)]
        elif kind == 'box': [t.ball(pl('#f2c24a'), math.cos(j * 2.1) * .22, math.sin(j * 2.1) * .22, .28 + 1.42 * q, .2, .3, sub=1) for j in range(3)]
        else: t.ball(pl(shade(sh, .8)), 0, 0, .28 + 1.5 * q - .07, .52, .3, sub=1)
    hr = .95 if snap else .74; t.ball(sk, 2.2, 0, .82, hr, sx=1.2 if kind == 'musk' else 1); t.tube(sk, [(1.3, 0, .5), (2.1, 0, .7)], .42 if not snap else .56, 6, joint=False)
    if snap: t.tube(sk, [(-1.9, 0, .34), (-2.9, 0, .28), (-3.8, .2, .2), (-4.5, .1, .14)], .3, 6); [t.frustum(sk, -2.2 - j * .6, .05 * j, .5 - j * .06, .24, .24, .3, .04, .04) for j in range(4)]; t.frustum(sk, 3.05, 0, .62, .5, .6, .3, .12, .2, ox=.2)
    else: t.frustum(sk, -2.2, 0, .22, .7, .5, .28, .1, .1, ox=-.3)
    if kind == 'musk': t.frustum(sk, 2.9, 0, .7, .5, .5, .26, .1, .1, ox=.3); [t.tube(pl('#e8dca8'), [(1.9, sy * .44, 1.05), (2.9, sy * .3, .98)], .05, 4, joint=False) for sy in (-1, 1)]
    for sy in (-1, 1):
        ex = 2.2 + hr * .7; t.ball(pl('#b8302a' if kind == 'box' else INK), ex, sy * .36 * hr / .74, 1.04 + (hr - .74) * .3, .15, sub=1); t.ball(pl(WHITE), ex + .08, sy * .31 * hr / .74, 1.1 + (hr - .74) * .3, .055, sub=1)
        if kind not in ('snapper', 'musk'): t.ball(pl(PINK), 2.6, sy * .56, .72, .14, sub=1)
        if kind == 'slider': t.ball(pl('#e2392e'), 2.16, sy * .66, .98, .24, .62, sub=1, sx=1.7); t.tube(pl('#e8dc7a'), [(1.4, sy * .3, .86), (1.9, sy * .36, .94)], .05, 4, joint=False)
        if kind == 'painted': t.tube(pl('#f2d24a'), [(1.4, sy * .3, .86), (2.3, sy * .5, 1.02)], .055, 4, joint=False); t.ball(pl('#f2d24a'), 2.5, sy * .62, 1.1, .1, sub=1); t.tube(pl('#d8442e'), [(1.36, sy * .16, .92), (1.9, sy * .14, 1.08)], .05, 4, joint=False)
        for sx in (-1, 1):
            t.ball(sk, sx * 1.3 + .15, sy * 1.78, .22, .7 if not snap else .84, .32, sx=1.25, sy=.72, sub=2)
            if kind == 'box': t.ball(pl('#e8a23a'), sx * 1.3 + .3, sy * 2.05, .3, .14, sub=1)
            if snap: [t.frustum(pl('#e8e2d0'), sx * 1.3 + .15 + j * .22 - .22, sy * 2.42, .1, .1, .1, .0, .02, .02, oy=sy * .22) for j in range(3)]
    if k == 2: [t.ball(pl(WHITE), .2 + math.cos(i * TAU / 5) * .36, math.sin(i * TAU / 5) * .36, .28 + 1.4 * q + .32, .2, .5, sub=1) for i in range(5)]; t.ball(pl(YEL), .2, 0, .28 + 1.4 * q + .4, .16, sub=1)        # the one with a daisy on its back
    return t

def duckling(col=WHITE, head=None, bill=ORANGE):
    """A duck on the water, nose towards +x, afloat at the origin: a mallard has a green head and a white ring to its neck."""
    d = Build(); d.ball(pl(col), 0, 0, .3, .62, .66, sx=1.5); d.ball(pl(head or col), .72, 0, .92, .4); d.frustum(pl(bill), 1.1, 0, .82, .44, .34, .12, .24, .2, ox=.14); d.frustum(pl(shade(col, .86)), -.86, 0, .36, .5, .5, .34, .1, .1, ox=-.3)
    if head: d.torus(pl(WHITE), .6, 0, .62, .3, .06, 8, 4)
    for sy in (-1, 1): d.ball(pl(INK), .92, sy * .22, 1.04, .065, sub=1); d.ball(pl(shade(col, .9)), -.1, sy * .5, .42, .46, .5, sub=1, sx=1.5)
    return d

def flats(b, x, y, z, w, d, h, col, rnd, rz=0., floors=None, bays=None, lit=.45, crown=None, win='#f6d890', dark='#7f95a8', trim=None):
    """An apartment house on the avenue beside the park, seen from across it: a face of windows, a cornice, a water tank."""
    floors = floors or max(3, int(h / 3.4)); bays = bays or max(3, int(w / 2.8))
    with b.at(x, y, z, rz=rz):
        b.box(sc(col), 0, 0, 0, w, d, h); b.box(sc(trim or shade(col, 1.12)), 0, 0, h, w + .8, d + .8, .7); b.box(sc(shade(col, .86)), 0, 0, 0, w + .3, d + .3, 3.2)
        for i in range(bays):
            for j in range(floors - 1):
                b.box(M('glass', win) if rnd.random() < lit else M('glassd', dark), -w / 2 + (i + .5) * w / bays, -d / 2 - .05, 4 + j * (h - 5) / (floors - 1), w / bays * .46, .2, (h - 5) / (floors - 1) * .56)
        if crown == 'tank': b.cyl(pk('#7a5234'), w * .22, 0, h + .7, 1.5, 2.6, seg=10); b.lathe(pk('#5a3a26'), w * .22, 0, h + 3.3, [(1.7, 0), (0, 1.2)], 10)
