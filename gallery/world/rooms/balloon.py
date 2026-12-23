"""The balloon: a soup dumpling the size of a house, pleats and all, with a wicker basket under it, over New York at night.
Up through the clouds there is an island with palms, another with cactus and paper flags, and then the moon, which has a cat on it.
The balloon stays where it is; balloon.js lowers the world past it, and hangs the photographs in copies of the one lantern."""
from roomkit import *

def dumpling(b, m, z, R, H, n=18):
    """Round below, drawn up into pleats that turn as they climb, pinched into a knot."""
    rows, seg = 34, n * 6; V = []
    for r in range(rows + 1):
        u = r / rows; a = u * PI; rad = math.sin(a) ** .72 if u < .5 else math.sin(a) ** .86; zz = -math.cos(a); k = max(0, (u - .4) / .6)
        for i in range(seg):
            t = i * TAU / seg + k * k * .9; p = abs(math.sin(t * n / 2 - k * k * .9 * n / 2)) ** .7; q = R * rad * (1 - .15 * k * (1 - p)); V.append((math.cos(t) * q, math.sin(t) * q, z + H * zz * (.94 if zz < 0 else 1) + k * k * k * 2.6 * p))
    b.raw(m, V, [(r * seg + i, r * seg + (i + 1) % seg, (r + 1) * seg + (i + 1) % seg, (r + 1) * seg + i) for r in range(rows) for i in range(seg)])
    b.lathe(m, 0, 0, z + H - 1.2, [(3.4, 0), (2.2, 1.6), (2.7, 3), (1.6, 4.4), (0, 4.8)], 18)

def tower(b, rnd, x, y, w, d, top, base=-96):
    c = rnd.choice(('#232a4c', '#2a3158', '#1d2342', '#352f58', '#27345a')); b.box(pl(c), x, y, base, w, d, top - base); b.box(pl(shade(c, 1.12)), x, y, top, w * .82, d * .82, 1.2)
    if rnd.random() < .4: b.tube(pl('#161a30'), [(x, y, top), (x, y, top + rnd.uniform(4, 9))], .16, 4)
    elif rnd.random() < .5: b.cyl(pk('#5a4030'), x + w * .2, y, top + 1, 1.1, 2, seg=8); b.lathe(pl('#3a2a26'), x + w * .2, y, top + 3, [(1.3, 0), (0, 1)], 8)
    nx = max(2, int(w / 1.9)); nz = min(17, int((top - base) / 3))
    for k in range(nz):
        for i in range(nx):
            if rnd.random() < .5: b.box(gw(rnd.choice(('#ffd88a', '#ffc46a', '#fff0c0', '#ffe2a0', '#a8d0ff'))), x + (i - (nx - 1) / 2) * w / nx, y - d / 2 - .04, top - 2.6 - k * 3, w / nx * .5, .1, 1.5)

def build():
    rnd = random.Random(12); begin(60, 40, 74); hidden = []
    # ---- the balloon
    b = Build(); skin = pl('#f6dfba'); dumpling(b, skin, 45, 22, 16.5)
    for sx in (-1, 1): b.ball(pl('#2b1a20'), sx * 6.6, -20.2, 42.6, 1.5, 1.25, sub=2, sy=.5); b.ball(M('lit', '#ffffff'), sx * 6.6 - .4, -21, 43.3, .42, sub=1, sy=.4); b.ball(pl('#ff9aa8'), sx * 11.6, -17.9, 39.4, 2.2, .62, sub=2, sy=.34)
    b.tube(pl('#2b1a20'), [(-2.6, -21.2, 40.6), (-1.6, -21.3, 39.6), (0, -21.35, 39.2), (1.6, -21.3, 39.6), (2.6, -21.2, 40.6)], .36, 7)
    b.torus(mt(GOLD), 0, 0, 29.6, 6.6, .5, 30, 8); b.lathe(pl('#d23b34'), 0, 0, 26.8, [(5.2, 0), (5.7, 1.2), (6.5, 2.8)], 26)
    for i in range(12): a = i * TAU / 12; b.box(mt(GOLD), math.cos(a) * 5.6, math.sin(a) * 5.6, 27.3, .5, .5, 1, rot=a)
    for sx in (-1, 1):
        for sy in (-1, 1): b.tube(pk('#7a5634'), [(sx * 6.9, sy * 4.6, 5.4), (sx * 4.4, sy * 4.2, 27.4)], .17, 6)
    for i in range(16):
        a = i * TAU / 16; p = (math.cos(a) * 22.2, math.sin(a) * 22.2, 44); q = (math.cos(a + TAU / 16) * 22.2, math.sin(a + TAU / 16) * 22.2, 44)
        if math.sin(a + TAU / 32) > -.62: lights(b, p, q, 5, 1.4, r=.34)
    # ---- the basket: wicker, woven, with a rail to hold
    wk = ('#c8935a', '#b57f48', '#d8a86c')
    b.box(pk('#8a5c38'), 0, 0, -.5, 14.4, 10, .8, bev=.3, seg=1)
    for k in range(9):
        z = .4 + k * .6
        for i in range(24):
            t = -7 + 14 * (i + .5) / 24
            for sy in (-1, 1): b.box(pk(wk[(i + k) % 3]), t, sy * (4.8 + .12 * ((i + k) % 2)), z, .6, .3, .58)
        for i in range(16):
            t = -4.7 + 9.4 * (i + .5) / 16
            for sx in (-1, 1): b.box(pk(wk[(i + k) % 3]), sx * (7 + .12 * ((i + k) % 2)), t, z, .3, .6, .58)
    for sy in (-1, 1): b.tube(pk('#8a5c38'), [(-7.2, sy * 5, 5.9), (7.2, sy * 5, 5.9)], .5, 8)
    for sx in (-1, 1): b.tube(pk('#8a5c38'), [(sx * 7.2, -5, 5.9), (sx * 7.2, 5, 5.9)], .5, 8); b.ball(pk('#8a5c38'), sx * 7.2, -5, 5.9, .62, sub=2)
    bunting(b, (-7, -5.5, 5.2), (0, -5.5, 5.2), 5, .7, size=1.3); bunting(b, (0, -5.5, 5.2), (7, -5.5, 5.2), 5, .7, size=1.3)
    for x, c in ((-5.4, '#c8903a'), (5.4, '#8a2a22')): b.tube(pk('#7a5634'), [(x, -5.4, 5.6), (x, -5.9, 2.4)], .09, 4); b.lathe(pl(c), x, -6, -.4, [(0, 0), (1, .1), (1.15, 1), (.9, 2.2), (.4, 2.7), (.44, 3.1), (0, 3.1)], 12)
    for x in (-.55, .55): b.tube(pl('#d23b34'), [(x * 1.6 - 11, 1.6 + x, -1.3), (x * .6 + 11, 1.6 + x, -1.3)], .34, 8)
    b.lathe(mt('#8f949c'), 0, 0, 20.6, [(1.4, 0), (1.8, .8), (1.3, 1.8), (.8, 2)], 14)
    for sx in (-1, 1): b.tube(mt('#8f949c'), [(sx * 5.2, 0, 21), (0, 0, 21.4)], .2, 6)
    b.done('balloon')
    f = Build(); f.lathe(M('lit', '#ffb03a'), 0, 0, 0, [(0, 0), (1, .5), (1.15, 1.5), (.6, 3.2), (0, 5)], 12); f.lathe(M('lit', '#fff3b8'), 0, 0, .1, [(0, 0), (.62, .4), (.66, 1.1), (0, 2.8)], 10); f.fx('glow', 0, 0, 1.6, s=12, c=[1, .62, .25]); f.done('flame', (0, 0, 22.4))
    # ---- New York under it
    c = Build(); c.box(pl('#0c1024'), 0, 60, -98, 520, 420, 2)
    for k in range(-6, 7): c.box(gw('#ffb45a'), k * 24 + 4, 60, -95.9, 1.1, 400, .1)
    for k in range(9): c.box(gw('#ffd88a'), 0, -90 + k * 34, -95.9, 330, .8, .1)
    for gx in range(-9, 10):
        for gy in range(-1, 6):
            x, y = gx * 13 + rnd.uniform(-2, 2), 6 + gy * 21 + rnd.uniform(-3, 3)
            if abs(x) < 22 and y < 20: continue
            far = gy / 5; tower(c, rnd, x, y, rnd.uniform(7, 10.6), rnd.uniform(8, 12), -44 + rnd.uniform(-14, 20) + far * 16 + (10 if abs(gx) > 4 else 0))
    e = pl('#46527c'); X, Y = -33, 62                                                                       # the Empire State, lit
    for w, z0, h in ((17, -96, 60), (13, -40, 24), (9.4, -18, 26), (6, 8, 7), (3.4, 15, 4)): c.box(e, X, Y, z0, w, w * .8, h)
    for k in range(20):
        for i in range(-2, 3): c.box(gw('#ffe6a8'), X + i * 1.6, Y - 4, -17 + k * 1.22, .6, .4, .8)
    c.box(M('lit', '#5a8cff'), X, Y, 13.4, 6.2, 5, 1.2); c.box(M('lit', '#ff9a3a'), X, Y, 6.4, 9.6, 7.8, 1.2); c.lathe(mt('#c8d0e0'), X, Y, 19, [(1, 0), (.7, 5), (.18, 6), (.1, 17)], 8); c.ball(M('lit', '#ff6a5a'), X, Y, 36, .5, sub=1)
    X, Y = 41, 74; c.box(pl('#5a5f88'), X, Y, -96, 14, 12, 80); c.box(pl('#6a709a'), X, Y, -18, 9.4, 8.6, 22)            # …and the one with the shining crown
    for k in range(6): c.lathe(mt('#dfe6f4'), X, Y, 4 + k * 3, [(5.2 - k * .82, 0), (4.6 - k * .82, 3.2)], 16); [c.prism(gw('#fff3c8'), [(X + q * (1.6 - k * .2) - .4, 4.6 + k * 3), (X + q * (1.6 - k * .2) + .4, 4.6 + k * 3), (X + q * (1.6 - k * .2), 6.4 + k * 3)], Y - 5.3 + k * .8, .2) for q in (-1, 0, 1)]
    c.lathe(mt('#eef2fa'), X, Y, 22, [(.8, 0), (.1, 15)], 8); c.done('city')
    # ---- clouds
    for n in range(4):
        q = Build(); r2 = random.Random(n + 3)
        for i in range(9): u = i / 8 - .5; q.ball(pl('#e6e2f6' if i % 3 else '#f6f0ff'), u * 34, r2.uniform(-3, 3), r2.uniform(-1, 1) + 4 * math.cos(u * 3), (5.4 - abs(u) * 6) * r2.uniform(.86, 1.2), .74, sub=3)
        q.done(f'cloud{n}')
    # ---- an island with palms
    def rock(q, top, w, h, col='#8a6a5a'):
        r3 = random.Random(5); q.lathe(pl(top), 0, 0, -1.4, [(w * .96, 0), (w, .7), (w * .8, 1.5), (0, 1.9)], 22); rings = []
        for k in range(5): rings.append([(math.cos(i * TAU / 14) * w * (1 - k / 5) ** .8 * r3.uniform(.84, 1.08), math.sin(i * TAU / 14) * w * (1 - k / 5) ** .8 * r3.uniform(.84, 1.08), -1.2 - h * k / 5) for i in range(14)])
        V = [v for r in rings for v in r] + [(0, 0, -h)]; q.raw(st(col), V, [(k * 14 + (i + 1) % 14, k * 14 + i, (k + 1) * 14 + i, (k + 1) * 14 + (i + 1) % 14) for k in range(4) for i in range(14)] + [(56 + (i + 1) % 14, 56 + i, 70) for i in range(14)])
    q = Build(); rock(q, '#f7e4b4', 15, 15); q.lathe(wa('#46d0d8'), 3, -4.6, .36, [(7.4, 0), (7, .16), (0, .16)], 22); palm(q, -6, 3, .2, h=15, lean=.28); palm(q, -2.6, 6, .2, h=12, lean=.2, rz=2.4); palm(q, 9.4, 4.6, .2, h=10, lean=.3, rz=PI); umbrella(q, -4.6, -4, .2, r=3.4, h=6, cols=('#ff6aa0', WHITE), tilt=.16)
    for x, m in ((-7, '#ff8a5a'), (-2.4, '#58c8c0')): q.box(pl(m), x, -7.4, .5, 1.9, 4.6, .3, bev=.1); q.box(pl(m), x, -4.7, .7, 1.9, .3, 1.8)
    with q.at(5.4, -5.4, .7, rz=.5): q.frustum(pl('#fffaf0'), 0, 0, 0, 1.2, 3.6, .8, 1.9, 5); q.tube(pk(WOOD), [(0, 0, .6), (0, 0, 5.6)], .1, 5); q.prism(pl('#ff5a8c'), [(.16, 1.4), (2.4, 1.4), (.16, 5.4)], 0, .06)
    q.lathe(M('lit', '#ffb85a'), 0, -9.8, .4, [(.6, 0), (.4, 1), (0, 1.8)], 8); q.fx('glow', 0, -9.8, 1.6, s=8, c=[1, .6, .25]); q.done('isle1')
    # ---- one with cactus and paper flags
    q = Build(); rock(q, '#e8a86a', 14, 14, '#a85a44'); saguaro(q, -8, 2, .2, h=11, s=1.1); saguaro(q, 9, 4, .2, h=8); saguaro(q, 5, 7, .2, h=6, s=.8); agave(q, -4, -6, .2, s=1.2); agave(q, 8.6, -4, .2)
    for k in range(5): q.box(st('#e6cda0'), 0, 5.4, .2 + k * 1.5, 10 - k * 1.9, 7 - k * 1.2, 1.5)
    q.box(st('#d8b888'), 0, 5.4, 7.6, 2.2, 1.8, 1.8); q.prism(st('#f2dcb0'), [(-1.1, .2), (1.1, .2), (.9, 7.7), (-.9, 7.7)], 1.2, 4)
    for x in (-11, 11): q.tube(pk(WOOD), [(x, -3, 0), (x, -3, 10.4)], .22, 6)
    pts = sag((-11, -3, 10.2), (11, -3, 10.2), 12, 2.2); q.tube(pl(WHITE), pts, .05, 3, joint=False)
    for i, (u, v) in enumerate(zip(pts, pts[1:])): mx, mz = (u[0] + v[0]) / 2, (u[2] + v[2]) / 2; cc = ('#ff5a8c', '#ffd23a', '#38c0b0', '#b06ae0', '#ff8a3a')[i % 5]; q.prism(pl(cc), [(mx - .8, mz), (mx + .8, mz), (mx + .8, mz - 1.8), (mx + .4, mz - 1.4), (mx, mz - 1.9), (mx - .4, mz - 1.4), (mx - .8, mz - 1.8)], -3.05, .1)
    lights(q, (-11, -3, 8), (11, -3, 8), 9, 2.4); lantern(q, -11, -4, 9.4, 1.1, '#ff8a3a'); lantern(q, 11, -4, 9.4, 1.1, '#ff5a8c'); q.done('isle2')
    # ---- the moon, and who lives there
    q = Build(); n = 40; out = arc(0, 0, 17, .7, TAU - .7, n); inn = arc(8.2, 0, 12.1, .98, TAU - .98, n); V = []
    for (ox, oz), (ix, iz) in zip(out, inn): mx, mz = (ox + ix) / 2, (oz + iz) / 2; w = math.hypot(ox - ix, oz - iz) * .28; V += [(ox, 0, oz), (mx, -w, mz), (ix, 0, iz), (mx, w, mz)]
    q.raw(pl('#ffe6a0'), V, [(i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k) for i in range(n) for k in range(4)])
    for x, z, r in ((-11.4, 4, 1.7), (-11.6, -4, 1.1), (-8, -10, 1.2)): q.ball(pl('#f2cf80'), x, -2.9, z, r, sub=2, sy=.3)
    cat(q, 2.6, 0, -13.6, col='#2a2430', s=2.1, rz=-.5); q.tube(pk('#8a5c38'), [(4, -1, -10.6), (13.6, -2.4, -4.4)], .16, 6); q.tube(pl(WHITE), [(13.6, -2.4, -4.4), (13.6, -2.4, -17)], .05, 3); q.prism(M('lit', '#ffe14a'), [(13.6 + math.cos(PI / 2 + i * PI / 5) * (1.7 if i % 2 == 0 else .75), -18.6 + math.sin(PI / 2 + i * PI / 5) * (1.7 if i % 2 == 0 else .75)) for i in range(10)], -2.7, .5)
    q.fx('glow', -4, -2, 0, s=42, c=[1, .9, .6]); q.done('moon')
    # ---- the lantern the photographs hang in: one by one by one, to be made any shape
    q = Build(); q.box(gw('#ffd9a0'), 0, 0, -.5, 1, 1, 1, bev=.07, seg=2); q.box(mt(GOLD), 0, 0, .47, 1.04, 1.04, .05, bev=.02, seg=1); q.box(mt(GOLD), 0, 0, -.52, 1.04, 1.04, .05, bev=.02, seg=1)
    for sx in (-1, 1):
        for sy in (-1, 1): q.box(mt(GOLD), sx * .5, sy * .5, -.5, .05, .05, 1)
    q.done('lantern', (0, 0, -400))
    mark('f', 3.1, .4, 0); mark('j', -3.1, .4, 0)
    camera((0, 0, 29), ph=1.42, w=52, h=76, lim={'d': [.35, 1.5], 'th': .8, 'ph': [1.1, 1.75]})
    light(bg='#1a1c48', bg2='#4a2a5c', sky='#c8ccff', ground='#c08a6a', fill=.62, sun='#ffe6c8', key=.95, lamps=1, from_=(-.4, -.9, .5))
