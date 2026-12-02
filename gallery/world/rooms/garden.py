"""Central Park, a year of it, as one long strip to walk: the path along the front with a low fence behind it, the meadow, the trees,
the far treeline and the buildings beyond. Spring blossom at one end; the lake, its white bridge and its rowing boats; autumn tables and
leaves; snow, sleds and lit lamps at the other end. The thirteen things that each hold a picture are objects of their own."""
from roomkit import *

POS = .055                                                     # how far a distance along the painted walk is in the model
TOTAL, ZONE, LX0, LX1 = 6500, 1700, 1860, 2800
def X(px): return (px - TOTAL / 2) * POS
MARKS = (('dusk', 260, 'pink'), ('pink', 560, 'pink2'), ('white', 860, 'white'), ('park', 1160, 'bench'), ('lake', 1960, 'boat'), ('rock', 2520, 'rock'), ('flowers', 2980, 'bed'), ('tarot', 3620, 'cards'),
         ('story', 3960, 'wine'), ('bench', 4300, 'plaque'), ('autumn', 4640, 'leaves'), ('sleds', 5500, 'sleds'), ('snow', 5950, 'snow'))
GRASS, GRASSD, PATH = ('#a6cc72', '#6fa84e', '#b39a52', '#eef2f6'), ('#7fb05a', '#4f8a40', '#8f7a3c', '#dbe3ec'), ('#aaa4a2', '#a49e9c', '#9a8e86', '#c9d0d8')
PY0, PY1, FY = -11.5, -3.5, -2.6                               # the path: its front and back edges; and where the fence runs
put = lambda bb, name, x=0, y=0, z=0, **a: bb.done(name, (x, y, z), a or None)

def mixc(a, c, t):
    a, c = a.lstrip('#'), c.lstrip('#'); return '#' + ''.join('%02x' % round(int(a[i:i + 2], 16) * (1 - t) + int(c[i:i + 2], 16) * t) for i in (0, 2, 4))
def season(px):
    u = max(0, min(3.999, px / ZONE)); i = int(u); f = u - i; t = 0 if f < .78 else (f - .78) / .22; t = t * t * (3 - 2 * t); return min(3, i + t)
def col4(arr, s): i = min(2, int(s)); return mixc(arr[i], arr[i + 1], s - i)
def blossom(b, x, y, s, cols, seed):
    """A tree in flower: a leaning trunk, a few boughs, clouds of blossom."""
    r = random.Random(seed); tr = pk('#4a3a32'); h = 13 * s; lean = r.uniform(-1.6, 1.6) * s
    b.tube(tr, [(x, y, 0), (x + lean * .3, y, h * .5), (x + lean, y, h)], .9 * s, 6)
    for k in range(5):
        a = k * TAU / 5 + r.uniform(0, 1); L = r.uniform(6, 9.5) * s; ex, ey, ez = x + lean + math.cos(a) * L, y + math.sin(a) * L * .7, h + r.uniform(1, 6) * s
        b.tube(tr, [(x + lean * .6, y, h * .72), (x + lean + math.cos(a) * L * .5, y + math.sin(a) * L * .35, h + 1.5 * s), (ex, ey, ez)], .36 * s, 4)
        for q in range(2): b.ball(lf(cols[(k + q) % len(cols)]), ex + r.uniform(-2, 2) * s, ey + r.uniform(-1.6, 1.6) * s, ez + r.uniform(-.6, 2.4) * s, r.uniform(3.6, 4.9) * s, .72, sub=2)
    b.ball(lf(cols[1]), x + lean, y, h + 5.5 * s, 5.6 * s, .7, sub=2); b.ball(lf(cols[0]), x + lean - 2 * s, y - 1.5 * s, h + 2.6 * s, 4.6 * s, .7, sub=2)
def bare(b, x, y, s, seed):
    """A winter tree: bare boughs with snow lying along them."""
    r = random.Random(seed); tr = pk('#4a3a32'); sn = pl('#ffffff'); h = 12 * s; lean = r.uniform(-1.4, 1.4) * s
    b.tube(tr, [(x, y, 0), (x + lean * .3, y, h * .5), (x + lean, y, h)], .85 * s, 6)
    for k in range(7):
        a = k * TAU / 7 + r.uniform(0, .8); L = r.uniform(5, 9) * s; z0 = h * (.55 + k * .06); mid = (x + lean * .7 + math.cos(a) * L * .5, y + math.sin(a) * L * .3, z0 + 3 * s); end = (x + lean + math.cos(a) * L, y + math.sin(a) * L * .6, z0 + r.uniform(5, 9) * s)
        b.tube(tr, [(x + lean * .6, y, z0), mid, end], .3 * s, 4); b.tube(sn, [(mid[0], mid[1], mid[2] + .3 * s), (end[0], end[1], end[2] + .28 * s)], .2 * s, 3, joint=False)
        for q in (-1, 1): tw = (end[0] + q * r.uniform(1, 2.6) * s, end[1] + r.uniform(-1, 1) * s, end[2] + r.uniform(1.5, 3.5) * s); b.tube(tr, [mid if q < 0 else end, tw], .14 * s, 3, joint=False); b.ball(sn, tw[0], tw[1], tw[2], .5 * s, .5, sub=1)
def ptable(b):
    b.box(pk('#7a5c44'), 0, 0, 5.2, 11, 5, .5, bev=.1, seg=1)
    for sy in (-1, 1): b.box(pk('#6e5440'), 0, sy * 4.2, 3, 13, 1.8, .4, bev=.08, seg=1)
    for sx in (-1, 1): b.tube(pk('#5a4434'), [(sx * 4, -4.6, 0), (sx * 3, 0, 5.2), (sx * 4, 4.6, 0)], .3, 4)

def build():
    random.seed(1857); W = TOTAL * POS; begin(W, 60, 44); b = Build(); x0 = -W / 2
    # ---- the ground in strips, so the year can turn along it: the near verge, the path, the meadow
    n = 72; dx = (W + 60) / n
    for k in range(n):
        x = x0 - 30 + (k + .5) * dx; s = season((x - x0) / POS)
        b.box(pl(col4(GRASSD, s)), x, -30.75, -1.2, dx + .02, 38.5, 1.2); b.box(pv(col4(PATH, s)), x, (PY0 + PY1) / 2, -1.15, dx + .02, PY1 - PY0, 1.2); b.box(pl(col4(GRASS, s)), x, 28, -1.2, dx + .02, 63, 1.2)
        b.box(pl(shade(col4(PATH, s), .8)), x, PY1 + .1, 0, dx + .02, .3, .1)
    # ---- the low fence behind the path
    fm = mt('#26302c')
    for z in (.9, 1.9): b.tube(fm, [(x0 - 30, FY, z), (W / 2 + 30, FY, z)], .08, 4, joint=False)
    for k in range(int((W + 60) / 3.5)): b.box(fm, x0 - 30 + k * 3.5, FY, 0, .16, .16, 2.2)
    # ---- the lake: water with a rounded shore, the white bridge, lily pads
    lx0, lx1 = X(LX0), X(LX1); lc = (lx0 + lx1) / 2; lw = lx1 - lx0
    b.box(wa('#6fb0c4'), lc, 19, -.9, lw - 12, 22, 1); b.box(pl('#c9c2a8'), lc, 19, -1, lw - 10.6, 23.4, 1.02)
    for sx in (-1, 1):
        with b.at(lc + sx * (lw / 2 - 6), 19, 0, sy=1.83): b.cyl(pl('#c9c2a8'), 0, 0, -1, 6.7, 1.02, seg=20); b.cyl(wa('#6fb0c4'), 0, 0, -.9, 6, 1, seg=20)
    bx0, bx1 = X(2190), X(2590); bm = (bx0 + bx1) / 2; bw = bx1 - bx0; wh = pl('#f4f1e6')
    b.prism(wh, arc(bm, 1.2, bw / 2, PI, 0, 18, ry=5.2) + arc(bm, .4, bw / 2 - 1.2, 0, PI, 18, ry=3.6), 21, 3.4)
    for y in (21, 24.4):
        b.tube(wh, [(x, y, z) for x, z in arc(bm, 3.2, bw / 2, PI, 0, 16, ry=5.4)], .14, 4, joint=False)
        for i in range(17): px_, pz = arc(bm, 1.2, bw / 2, PI, 0, 16, ry=5.2)[i]; b.box(wh, px_, y, pz, .16, .16, 2.1)
    for k in range(9): b.cyl(pl(('#5f9a50', '#7fb05a')[k % 2]), lc + random.uniform(-lw / 2 + 9, lw / 2 - 9), random.uniform(10, 16), .12, random.uniform(.5, .9), .04, seg=8)
    # ---- the sledding hill
    hx = X(5520); b.ball(pl('#fbfcfe'), hx, 26, -3, 24, .42, sub=3, sy=.6); b.ball(pl('#eef2f8'), hx + 26, 34, -3, 18, .36, sub=3, sy=.6)
    # ---- trees along the meadow: blossom, summer green, autumn gold, bare under snow
    marks = [X(px) for _, px, _ in MARKS]; x = x0 + 6; k = 0
    while x < W / 2 + 12:
        px = (x - x0) / POS; s = season(px); y = random.uniform(4, 13); sc = random.uniform(.9, 1.25); k += 1
        if not (lx0 - 5 < x < lx1 + 5) and all(abs(x - m) > 7.5 for m in marks):
            if s < .6: blossom(b, x, y, sc, (('#f6b0c8', '#e8709c', '#fde4ea'), ('#fbfbf2', '#e6ecd8', '#ffffff'), ('#a6cc72', '#7fb05a', '#d6ec9a'))[k % 3], k)
            elif s < 1.6: blossom(b, x, y, sc * 1.08, (('#3f7a40', '#4f8a48', '#6fa85a'), ('#6fa84e', '#7fb05a', '#a6cc72'))[k % 2], k)
            elif s < 2.6: blossom(b, x, y, sc, (('#d9953a', '#e8c860', '#c66c32'), ('#b9602e', '#c8502c', '#d9953a'))[k % 2], k)
            else: bare(b, x, y, sc, k)
        x += random.uniform(9.5, 15)
    # ---- the far treeline, and the city beyond it
    x = x0 - 40
    while x < W / 2 + 40:
        s = season((x - x0) / POS); cols = (('#9cc47a', '#b6d68a', '#f4c0d0', '#fbe4ea'), ('#3f7a40', '#4f8a48', '#6fa85a', '#2f6a3c'), ('#d9953a', '#b9602e', '#e8c860', '#8a7a3c'), ('#8a8490', '#9a94a0', '#e9eef4', '#77707c'))[min(3, int(s + .5))]
        if not (lx0 + 4 < x < lx1 - 4): b.ball(lf(random.choice(cols)), x, random.uniform(40, 47), random.uniform(3, 9), random.uniform(7, 11), .8, sub=1)
        b.ball(lf(random.choice(cols)), x + 2, random.uniform(50, 56), random.uniform(6, 13), random.uniform(8, 12), .8, sub=1); x += random.uniform(4.5, 8)
    x = x0 - 50
    while x < W / 2 + 50:
        bw_ = random.uniform(8, 17); bh = 22 + random.random() ** 2 * 30; c = ('#bccbe0', '#c8d6e8', '#b2c2da')[int(x) % 3]; b.box(pl(c), x + bw_ / 2, 72, 0, bw_, 8, bh)
        for j in range(int(bh / 5.5) - 2):
            for i in range(int(bw_ / 2.6)):
                if random.random() < (.5 if (x - x0) / POS > 4400 else .1): b.box(gw('#ffe096'), x + 1.5 + i * 2.6, 67.9, 12 + j * 5.5, 1, .1, 1.7)
        x += bw_ + random.uniform(.4, 3)
    tx = X(2330); b.box(pl('#aebfd8'), tx, 70, 0, 22, 9, 36)                                                # the pair of towers over the lake
    for sx in (-1, 1): b.box(pl('#aebfd8'), tx + sx * 7, 70, 36, 6, 6, 15); b.frustum(pl('#9fb2ce'), tx + sx * 7, 70, 51, 6, 6, 6, 1.2, 1.2)
    # ---- lamps and benches along the path
    for px in range(400, TOTAL, 960):
        if all(abs(px - m) > 90 for _, m, _ in MARKS):
            with b.at(X(px), FY + 1.6, 0, s=2.5): lamp(b, 0, 0, 0, 9.5, '#26302c')
    for px in range(720, TOTAL, 860):
        if all(abs(px - m) > 130 for _, m, _ in MARKS):
            with b.at(X(px), FY + 2.4, 0, s=2.3): bench(b, 0, 0, 0, col='#3f6048')
    # ---- what has fallen on the path, and what is falling: petals, leaves, snow
    for k in range(260):
        px = random.uniform(0, TOTAL); s = season(px); x = X(px); y = random.uniform(PY0 + .5, PY1 - .5)
        if s < .7: b.cyl(pl(('#f6b0c8', '#fde4ea')[k % 2]), x, y, .06, .32, .03, seg=6)
        elif 1.6 < s < 2.7: b.box(pl(('#d9a53a', '#c66c32', '#e8c860')[k % 3]), x, y, .06, .7, .36, .03, rot=random.uniform(0, 3))
    for px in range(120, 1500, 230): b.fx('petal', X(px), 4, 24, r=7, n=.55)
    for px in range(3500, 4600, 220): b.fx('leaf', X(px), 4, 24, r=7, n=1.4)
    for px in range(5200, 6500, 150): b.fx('petal', X(px), -2, 26, r=9, n=.9, c=[1, 1, 1], s=.9)
    for k in range(34):
        x = x0 + 4 + k * (W - 8) / 33 + random.uniform(-3, 3); s = season((x - x0) / POS); y = random.uniform(-17, -14.4); sc_ = random.uniform(1.6, 2.4)
        if s < .7: bush(b, x, y, -.2, sc_, '#7fb05a', random.choice(('#f6b0c8', '#fbfbf2', '#e8709c')))
        elif s < 1.6: bush(b, x, y, -.2, sc_, '#4f8a40', '#f2cf62' if k % 2 else None)
        elif s < 2.6: bush(b, x, y, -.2, sc_, random.choice(('#c66c32', '#d9953a', '#8f7a3c')))
        else: b.ball(pl('#ffffff'), x, y, -.6, 2.6 * sc_ / 2, .5, sub=2); b.ball(pl('#f1f5fa'), x + 2, y + .6, -.5, 1.6 * sc_ / 2, .5, sub=1)
    b.done('room')
    # ---- the two rowing boats on the lake
    for i, (px, y) in enumerate(((2060, 13), (2700, 18))):
        o = Build(); o.prism(pk('#7a5c44'), [(-2.6, 1.1), (2.6, 1.1), (2, .1), (-2, .1)], -1.1, 2.2); o.box(pk('#93725a'), 0, 0, 1, 4.8, 2, .12); o.box(pl('#ffffff'), 0, 0, 0, 5.6, 2.6, .04)
        put(o, 'row%d' % i, X(px), y, 0, slide=[AX['x'], 5, .12], bob=[.1, 1.3, i * 2])
    # ---- the thirteen things that hold a picture, each with a spot above it for its token
    for mid, px, prop in MARKS:
        o = Build(); x = X(px); y = 4.5; top = 9
        if prop in ('pink', 'pink2', 'white'): blossom(o, 0, 0, 1.25 if prop == 'pink2' else 1.15, ('#f6b0c8', '#e8709c', '#fde4ea') if prop != 'white' else ('#fbfbf2', '#e6ecd8', '#ffffff'), px); top = 6.5
        elif prop in ('bench', 'plaque'):
            y = FY + 2.6
            with o.at(0, 0, 0, s=2.6): bench(o, 0, 0, 0, col='#3f6048')
            if prop == 'plaque': o.box(mt('#d9dce2'), 0, 1.76, 5.4, 3, .1, .8); o.box(mt('#8f949c'), 0, 1.7, 5.7, 2.2, .04, .1); o.box(mt('#8f949c'), 0, 1.7, 5.5, 1.7, .04, .1)
            top = 10
        elif prop == 'boat':
            y = 2.2; o.prism(pk('#3f6048'), [(-5, 2.2), (5, 2.2), (4.2, .2), (2.6, 0), (-3, 0), (-4.5, .3)], -1.5, 3); o.box(pk('#c9a67a'), 0, 0, 2.2, 10, 3.2, .3); o.box(pk('#c9a67a'), -1.4, 0, 1.2, .5, 2.8, 1); o.box(pk('#c9a67a'), 1.6, 0, 1.2, .5, 2.8, 1)
            o.tube(pk('#c9a67a'), [(-1, -1.7, 2.4), (4.6, -3.6, .3)], .14, 4, joint=False); o.box(pk('#c9a67a'), 5, -3.74, .16, 1.4, .7, .12, rot=-.33); top = 8
        elif prop == 'rock': y = 2.6; o.ball(st('#7a7672'), 0, 0, -.4, 5.2, .8, sub=2, sy=.7); o.ball(st('#8a8680'), -2.8, .6, -.2, 3, .7, sub=1); o.ball(st('#6e6a66'), 3.4, -.4, -.3, 2.6, .6, sub=1); top = 9
        elif prop == 'bed':
            o.box(pl('#3f6a40'), 0, 0, 0, 14, 4, 1.2, bev=.5, seg=2)
            for k in range(46): fx_ = random.uniform(-6.4, 6.4); fy_ = random.uniform(-1.5, 1.5); fh = random.uniform(1.8, 4); o.tube(lf('#4f8a40'), [(fx_, fy_, 1.1), (fx_ + random.uniform(-.3, .3), fy_, fh)], .06, 3, joint=False); o.ball(pl(random.choice(('#e85f9c', '#a886e0', '#f6b0c8', '#8f8fe8', '#c8324a', '#f2cf62'))), fx_, fy_, fh + .1, .42, .8, sub=1)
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
            for k in range(60): a = random.uniform(0, TAU); d = math.sqrt(random.random()) * 3.6; o.box(pl(random.choice(('#d9a53a', '#c66c32', '#e8c860', '#a8582c'))), 3.6 + math.cos(a) * d, math.sin(a) * d * .7, max(.05, 1.5 - d * .4) * random.random(), .8, .42, .06, rot=random.uniform(0, 3))
            o.ball(pl('#c98a3a'), 3.6, 0, -.3, 3.2, .42, sub=1); y = FY + 2; top = 13
        elif prop == 'sleds':
            for sx_, a in ((-1.4, -.24), (2, .2)):
                with o.at(sx_, 0, 2.6, ry=a, rx=-.12): o.ball(pl('#b82a22'), 0, 0, 0, 1.4, 2.1, sub=2, sy=.16); o.ball(pl('#e04a3a'), -.1, -.14, 0, 1.15, 2.2, sub=2, sy=.1); o.torus(pl('#f4ead6'), 0, -.1, 2.4, .5, .06, 10, 3, sweep=PI)
            o.ball(pl('#ffffff'), .3, 0, -.5, 4.6, .3, sub=2, sy=.6); top = 9
        else:
            o.ball(pl('#ffffff'), 0, 0, -.6, 5, .62, sub=2, sy=.7)
            for sx_, sy_, r_ in ((-4.6, -1, .8), (-3.2, -1.6, .6), (4.4, -1, .9), (5.4, -.4, .6), (3.2, -1.7, .5)): o.ball(pl('#ffffff'), sx_, sy_, r_ * .7, r_, sub=1)
            top = 8
        put(o, 'm_' + mid, x, y, 0, tap='m:' + mid, tip='Look closer', hop=.5 if prop not in ('pink', 'pink2', 'white') else 0); mark('t_' + mid, x, min(y, 1) - 1.2, top)
    camera((0, -4, 13), ph=1.33, w=60, h=38, lim={'d': [.5, 1.5], 'th': .3, 'ph': [1.1, 1.5]})
    light(bg='#8fc8ee', bg2='#e9f4f2', sky='#f4faff', ground='#b9c8a0', fill=.74, sun='#fff4dc', key=1.05, lamps=0)
