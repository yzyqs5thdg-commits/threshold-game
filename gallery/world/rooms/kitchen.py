"""The kitchen on Maggi night, from the cook's side of the counter: the stove, the two pots and the toppings are on the
worktop in front; behind it bowls ride the runner along the pass, out of one hatch and toward the bell at the other.
Whatever the cook picks up or the page moves about (pots, ladles, bowls of toppings, the window, the hatches) is an
object of its own, so the page can lay the worktop out one way on a wide screen and another on a tall one."""
from roomkit import *

BROTH = {'regular': ('#f2c552', '#dfa02c', '#fbe9a0', '#c9942e'), 'spicy': ('#ee8236', '#cc4f1e', '#fcd482', '#b55a1c')}
STEEL, STEELD, CAB, TOPW, PASSW, BLUE_, CREAMW = '#d9dce2', '#8f949c', '#5f8f80', '#a17148', '#d8aa6e', '#3f6fa8', '#fbf6ea'
put = lambda bb, name, x=0, y=0, z=0, **a: bb.done(name, (x, y, z), a or None)

def squiggle(b, m, x, y, z, l=1.7, r=.13, n=5, seg=5, lim=None, dz=.07):
    """A noodle: a short wandering rod lying about level, kept inside a circle of radius lim about the origin if one is given."""
    for _ in range(30):
        a = random.uniform(0, TAU); px, py = x, y; pts = [(px, py, z)]
        for k in range(n): a += random.uniform(-1.25, 1.25); px += math.cos(a) * l / n; py += math.sin(a) * l / n; pts.append((px, py, z + random.uniform(-dz, dz)))
        if lim is None or all(math.hypot(p[0], p[1]) < lim for p in pts): break
    b.tube(m, pts, r, seg, joint=False)

def noodles(b, kind, z, R, n, r=.13):
    lt, dk = pl(BROTH[kind][2]), pl(BROTH[kind][3])
    for k in range(n):
        a = random.uniform(0, TAU); d = math.sqrt(random.random()) * R * .7
        squiggle(b, dk if k % 3 == 0 else lt, math.cos(a) * d, math.sin(a) * d, z + (k % 3) * .05, l=R * .7, r=r, lim=R)
    if kind == 'spicy':
        for k in range(max(3, n // 3)): a = random.uniform(0, TAU); d = math.sqrt(random.random()) * R * .75; b.ball(pl('#fbe3a0'), math.cos(a) * d, math.sin(a) * d, z + .1, R * .16, .32, sub=1)
        for k in range(n): a = random.uniform(0, TAU); d = math.sqrt(random.random()) * R * .9; b.box(pl('#8e1e12'), math.cos(a) * d, math.sin(a) * d, z + .12, .14, .1, .08, rot=a)

def dish(b, m, x, y, z, r, h, foot=.42, inner=None):
    """An open bowl standing on z (outside and inside in one skin), and its floor."""
    b.lathe(m, x, y, z, [(r * foot, 0), (r * (foot + .05), h * .1), (r * .78, h * .5), (r * .96, h * .9), (r, h), (r * .95, h * 1.01), (r * .86, h * .84), (r * .66, h * .44), (r * .34, h * .2)], 20, closed=True)
    b.cyl(inner or m, x, y, z + h * .17, r * .4, h * .06, seg=14)

def jar(b, x, y, z, r, h, fill, lid=WOOD, lv=.7):
    b.cyl(pl(fill), x, y, z + .06, r * .88, h * lv, seg=10); b.lathe(cl('#eef6f8'), x, y, z, [(r, 0), (r, h)], 10, closed=True); b.cyl(pk(lid), x, y, z + h, r * 1.06, h * .14, seg=10)

def build():
    random.seed(103); W, D, H = 72, 36, 38; begin(W, D, H); b = Build(); PY, PZ, NY, NZ = 13.2, 11.2, -.25, 8.4
    shell(b, sc('#ecc98c'), M('check', '#c98a62'), trim='#7d5435', cap='#5a3a26')
    rug(b, 0, -13.6, 44, 6.4, '#b5533c', '#e2c05a')
    # ---- the pass along the back wall, with the runner the bowls ride on; the worktop in front of it
    b.box(pk(CAB), 0, PY + .05, 0, W, 9.5, PZ - .6); b.box(pk(PASSW), 0, PY - .1, PZ - .6, W, 9.9, .6, bev=.16, seg=1)
    b.box(pl('#f5ecd8'), 0, PY, PZ, W - .3, 7.2, .1); mark('runner', 0, PY, PZ + .1)
    for sy in (-1, 1): b.box(pl('#c9463b'), 0, PY + sy * 3.05, PZ + .1, W - .3, .36, .03); b.box(pl('#dc8a80'), 0, PY + sy * 2.5, PZ + .1, W - .3, .13, .03)
    b.box(pk(CAB), 0, NY, .9, W, 17.5, NZ - 1.4); b.box(pl('#3a2a22'), 0, NY + .5, 0, W, 16.5, .9); b.box(pk(TOPW), 0, NY - .15, NZ - .5, W, 18, .5, bev=.16, seg=1); mark('work', 0, NY, NZ)
    for k in range(9):
        x = -32 + k * 8; b.box(pk(shade(CAB, 1.16)), x, NY - 8.8, 1.7, 7, .16, NZ - 2.9, bev=.08, seg=1); b.box(pk(shade(CAB, .86)), x, NY - 8.9, 2.3, 5.6, .1, NZ - 4.1); b.ball(mt(GOLD), x + (2.6 if k % 2 else -2.6), NY - 9.05, NZ - 1.9, .28, sub=1)
    # ---- the back wall: tiles behind the pass, a rail of pots and strings, two shelves
    b.box(pl('#efe6d2'), 0, D / 2 - .12, PZ, W, .24, 6.6); tones = ('#86b3a4', '#a6cdbb', '#6f9f90', '#94bfae'); ts = 2.18
    for i in range(33):
        for j in range(3):
            x, z = -W / 2 + .03 + (i + .5) * ts, PZ + .08 + j * ts; b.box(pl(random.choice(tones)), x, D / 2 - .3, z, ts - .14, .16, ts - .14)
            if random.random() < .16: b.prism(pl('#f4ead2'), [(x, z + .32), (x + .72, z + 1.02), (x, z + 1.72), (x - .72, z + 1.02)], D / 2 - .44, .07); b.prism(pl('#d9a03c'), arc(x, z + 1.02, .2, 0, TAU, 8)[:-1], D / 2 - .48, .05)
    b.box(pk('#7d5435'), 0, D / 2 - .3, PZ + 6.6, W, .6, .56, bev=.1, seg=1)
    def onshelf(x0, x1, z, y=D / 2 - 1.5):
        x = x0 + .4
        while x < x1 - 2.6:
            k = random.randrange(5)
            if k in (0, 4): r = random.uniform(.85, 1.1); jar(b, x + r, y, z, r, random.uniform(2.4, 3.6), random.choice(('#c7301c', '#e2c05a', '#7a5230', '#f4ead2', '#5f8f4a'))); x += 2 * r + .7
            elif k == 1:
                for i in range(3): dish(b, pl(CREAMW if i % 2 else '#e9eef4'), x + 1.7, y, z + i * .5, 1.7, 1.15)
                b.torus(pl(BLUE_), x + 1.7, y, z + 2.12, 1.66, .05, 16, 3); x += 4.2
            elif k == 2:
                for i in range(3): b.box(pl('#f2c230'), x + 1.8 + (i % 2) * .15, y, z + i * .82, 3.4, 2, .76, bev=.14, seg=1); b.box(pl('#d6402b'), x + 1.8 + (i % 2) * .15, y - .02, z + i * .82 + .02, 1.1, 2.04, .74)
                x += 4.4
            else: c = random.choice(('#3f6f78', '#b5533c', '#d9a03c')); b.box(pl(c), x + 1.1, y, z, 2.2, 1.9, 2.8, bev=.14, seg=1); b.box(pl('#f4ead6'), x + 1.1, y - .96, z + .9, 1.5, .05, .9); b.box(pl('#e8e3d8'), x + 1.1, y, z + 2.8, 2.36, 2.06, .4, bev=.1, seg=1); x += 3.1
    for x, w in ((-14.6, 8.6), (24, 16)): shelf(b, x, D / 2 - 1.4, 21.4, w, 2.8, '#8a5e3c'); onshelf(x - w / 2, x + w / 2, 21.4)
    y = D / 2 - 1.6; b.tube(mt('#3a3436'), [(16, y, 29.6), (32.4, y, 29.6)], .18, 6, joint=False)
    for x in (16.4, 32): b.tube(mt('#3a3436'), [(x, D / 2, 29.6), (x, y, 29.6)], .14, 5, joint=False)
    for i, x in enumerate((18, 20.9, 23.8, 26.7, 29.6)):
        b.tube(mt('#3a3436'), [(x, y, 29.6), (x, y, 28.9)], .07, 4, joint=False)
        if i == 0:
            b.box(pk('#6e4628'), x, y, 26.6, .36, .3, 2.3)
            with b.at(x, y, 24.9, rx=PI / 2): b.cyl(mt('#d98a4c'), 0, 0, -.2, 1.75, .4, seg=18); b.cyl(mt('#b0642f'), 0, 0, -.26, 1.4, .1, seg=18)
        elif i == 1:
            for j in range(9): b.lathe(pl('#c7301c' if j % 3 else '#e0492c'), x + (.26 if j % 2 else -.26), y, 28.3 - j * .52, [(.02, 0), (.22, .25), (.2, .62), (0, .8)], 5)
        elif i == 2: b.tube(mt(STEEL), [(x, y, 28.9), (x, y, 25.4)], .1, 5, joint=False); b.ball(mt(STEEL), x, y, 24.9, .78, .7, sub=2)
        elif i == 3:
            for j in range(5): b.ball(pl('#f4ecdc'), x + (.42 if j % 2 else -.42), y, 28.3 - j * .76, .5, .9, sub=2)
        else: b.tube(mt('#3a3436'), [(x, y, 28.9), (x, y, 27.5)], .12, 4, joint=False); b.lathe(mt('#4a4648'), x, y, 25, [(1.15, 0), (1.5, 2.4), (1.4, 2.5)], 12)
    # ---- by the stove: an open packet with the next cakes in it, a chopping board at the other end
    with b.at(-33, 3.4, NZ, rz=.2): b.box(pl('#f2c230'), 0, 0, 0, 3.6, 3.4, 1.5, bev=.2, seg=1); b.box(pl('#d6402b'), 0, -.02, .06, 1.2, 3.44, 1.46); b.box(pl('#f2d88a'), 0, 0, 1.36, 3.1, 2.9, .3)
    with b.at(31.6, -3.6, NZ, rz=-.18):
        b.box(pk(WOODL), 0, 0, 0, 6.4, 4.6, .34, bev=.12, seg=1)
        for k in range(4): b.tube(lf('#4f8f38'), [(-2.4, -1 + k * .5, .5), (.2, -1.1 + k * .55, .5)], .13, 5, joint=False); b.tube(pl('#eef2dc'), [(.2, -1.1 + k * .55, .5), (2.2, -1.2 + k * .6, .5)], .15, 5, joint=False)
        with b.at(.6, 1.5, .34, rz=.12): b.box(mt(STEEL), .6, 0, 0, 3.4, .7, .06); b.box(pk(WOODD), -2, 0, 0, 1.9, .5, .3, bev=.1, seg=1)
    with b.at(32, 4, NZ):
        for sx, sy in ((-1, -1), (1, -1), (-1, 1), (1, 1)): b.box(mt(STEELD), sx * 1.2, sy * 1, 0, .16, .16, 3.6)
        b.frustum(mt(STEEL), 0, 0, .4, 2.9, 2.5, 3.4, 2.2, 1.8); b.tube(mt(STEELD), [(-1, 0, 3.8), (-.7, 0, 4.6), (.7, 0, 4.6), (1, 0, 3.8)], .12, 5)
    beam(b, PY - 1, '#5a3a26'); fb = Build(); beam(fb, -8, '#5a3a26'); put(fb, 'beam_front')                    # the near beam is its own object: on a tall screen it would cross the view
    for x in (-19.5, 19.5): pendant(b, x, PY - 1, 7.4, '#d98a4c', r=2, glow=11)
    b.done('room')
    # ---- the window onto the evening, with its gingham and three pots of herbs (the page slides it along the wall)
    w = Build(); ww, wh = 14.5, 10.6; fr = pk('#7a4f33')
    for z0, z1, c in ((0, .24, '#f7cfa8'), (.24, .44, '#e9a9a4'), (.44, .7, '#7684c0'), (.7, 1, '#3d549a')): w.box(M('lit', c), 0, -.05, wh * z0, ww, .2, wh * (z1 - z0))
    for k in range(7): x = -ww * .36 + k * ww * .1 + random.uniform(-.3, .3); w.ball(M('lit', '#dcb8c6'), x, -.18, wh * .62 - abs(k - 3) * .22, random.uniform(.7, 1.2), .7, sub=2, sy=.12)
    x = -ww / 2 + .1
    while x < ww / 2 - .6:
        bw = random.uniform(.6, 1.25); bh = random.uniform(1.1, 4.2); w.box(pl('#3b4576'), x + bw / 2, -.2, 0, bw, .12, bh)
        for j in range(int(bh / .46)):
            for i in range(int(bw / .32)):
                if random.random() < .36: w.box(M('lit', '#ffd98a'), x + .2 + i * .3, -.28, .2 + j * .46, .13, .04, .2)
        x += bw + random.uniform(.02, .3)
    for k in range(14): w.ball(pl('#27403c' if k % 2 else '#22343c'), -ww / 2 + .5 + k * ww / 14, -.26, .1, random.uniform(.6, .9), .6, sub=1, sy=.14)
    for sx in (-1, 1): w.box(fr, sx * (ww / 2 + .4), -.3, -.8, .8, .6, wh + 1.6, bev=.1, seg=1)
    w.box(fr, 0, -.3, wh, ww + 1.6, .6, .8, bev=.1, seg=1); w.box(fr, 0, -.3, -.8, ww + 1.6, .6, .8); w.box(fr, 0, -.34, 0, .34, .3, wh - 1.8); w.box(fr, 0, -.34, wh * .5, ww, .3, .34)
    val = [(-ww / 2, wh), (ww / 2, wh)]
    for k in range(8): val += arc(ww / 2 - (k + .5) * ww / 8, wh - 1.75, ww / 16, 0, -PI, 5)[1 if k else 0:]
    w.prism(M('check', '#c9463b'), val, -.62, .12)
    w.box(pk('#a8774c'), 0, -.95, -1.3, ww + 3, 1.9, .5, bev=.12, seg=1)
    for k, lfc in ((-1, '#3f7a44'), (0, '#8ab04a'), (1, '#3f7a44')): pot(w, k * ww * .32, -1, -.8, .78, col='#c0683e', plant='ball', leaf=lfc)
    put(w, 'window', 0, D / 2, 19.4)
    # ---- the hatches the bowls come out of and go into, clean bowls stacked on one and the bell on the other
    for name, sx in (('hatch_l', -1), ('hatch_r', 1)):
        t = Build(); L, Dp, Ht = 9, 8.8, 7.6; wood, dk = pk('#b98a5a'), pl('#2c2228')
        t.box(wood, sx * L / 2, -Dp / 2 + .3, 0, L, .6, Ht, bev=.1, seg=1); t.box(wood, sx * L / 2, Dp / 2 - .3, 0, L, .6, Ht); t.box(wood, sx * (L - .3), 0, 0, .6, Dp - 1, Ht)
        t.box(pk('#8a5e3c'), sx * (L / 2 - .15), 0, Ht, L + .5, Dp + .6, .6, bev=.16, seg=1)
        t.box(dk, sx * L / 2, -Dp / 2 + .64, 0, L - .5, .08, Ht); t.box(dk, sx * L / 2, Dp / 2 - .64, 0, L - .5, .08, Ht); t.box(dk, sx * (L - .64), 0, 0, .08, Dp - 1.2, Ht); t.box(dk, sx * L / 2, 0, Ht - .06, L - .5, Dp - 1.2, .06)
        for k in range(6): fw = (Dp - 1.3) / 6; t.box(pl(('#c9463b', '#f5ecd8')[k % 2]), sx * .12, -Dp / 2 + .65 + (k + .5) * fw, 4.5, .1, fw - .06, Ht - 4.5)
        t.box(pk('#8a5e3c'), sx * .1, 0, Ht - .9, .5, Dp, .9, bev=.1, seg=1)
        if sx < 0:
            for i in range(4): dish(t, pl(CREAMW if i % 2 else '#efe6d4'), -4.6, .4, Ht + .6 + i * .62, 3, 1.9)
            t.torus(pl(BLUE_), -4.6, .4, Ht + .6 + 3 * .62 + 1.86, 2.92, .06, 18, 3)
        put(t, name, sx * 27, PY, PZ + .1)
    bl = Build(); bl.cyl(pk('#6e4628'), 0, 0, 0, 2, .36, seg=16); bl.lathe(mt('#d9a03c'), 0, 0, .36, [(1.78, 0), (1.78, .25), (1.6, 1.05), (1.05, 1.75), (.34, 2.02), (.3, 2.45), (0, 2.5)], 16); bl.ball(mt('#a8742a'), 0, 0, 3, .34, sub=2)
    put(bl, 'bell', 30.4, PY - 1.4, PZ + .1 + 8.2)
    # ---- the stove: two rings, blue flames that lick up round whatever stands on them
    h = Build(); h.box(pl('#3b3739'), 0, 0, 0, 20.4, 9.8, .5, bev=.22, seg=1)
    for sx in (-1, 1):
        cx = sx * 5; h.torus(pl('#1c191b'), cx, .5, .5, 2.6, .2, 18, 5); h.cyl(pl('#2a2628'), cx, .5, .5, 1.5, .22, seg=12)
        for k in range(4): a = k * TAU / 4 + .78; h.box(pl('#1c191b'), cx + math.cos(a) * 2.5, .5 + math.sin(a) * 2.5, .5, 2.2, .3, .42, rot=a)
        for k in range(12): a = k * TAU / 12; h.lathe(bu('#68aaff'), cx + math.cos(a) * 3.34, .5 + math.sin(a) * 3.34, .6, [(.02, 0), (.3, .12), (.22, .45), (0, 1.15)], 5); h.lathe(bu('#def2ff'), cx + math.cos(a) * 3.34, .5 + math.sin(a) * 3.34, .6, [(.02, 0), (.14, .1), (0, .62)], 4)
        for kx in (-1, 1): h.cyl(pl('#d8d2c8'), cx + kx * 1.9, -4.1, .5, .44, .3, seg=10); h.box(pl('#8f949c'), cx + kx * 1.9, -4.1, .8, .12, .6, .06)
    put(h, 'hob', -20, -1.5, NZ)
    for kind, cols in (('regular', ('#55799a', '#7ba2c2')), ('spicy', ('#b84236', '#dc6052'))):
        p = Build(); body = pl(cols[0])
        p.lathe(body, 0, 0, 0, [(3, 0), (3.28, .4), (3.5, 3.5), (3.3, 3.5), (3.12, .5), (2.8, .3)], 22, closed=True); p.torus(pl('#f4efe4'), 0, 0, 3.5, 3.4, .15, 22, 5); p.torus(pl(cols[1]), 0, 0, 2.5, 3.46, .1, 22, 4)
        p.lathe(pl('#3a3034'), 0, 0, 0, [(3.3, 2.9), (3.3, 3.46)], 22, closed=True); p.cyl(pl(BROTH[kind][0]), 0, 0, .3, 3.3, 2.65, seg=22); p.cyl(pl(BROTH[kind][1]), 0, 0, 2.9, 3.3, .04, seg=22); p.cyl(pl(BROTH[kind][0]), 0, 0, 2.92, 2.5, .04, seg=22)
        for sx in (-1, 1): p.box(pl('#2e2a2c'), sx * 3.95, 0, 2.7, 1.2, 1.5, .44, bev=.16, seg=1)
        noodles(p, kind, 3.02, 2.75, 18); p.fx('steam', 0, 0, 4.2, s=1.25)
        put(p, 'pot_' + kind, -25 if kind == 'regular' else -15, -1, NZ + .92)
        l = Build(); st = mt(STEEL)
        l.lathe(st, 0, 0, 0, [(0, 0), (.75, .12), (1.12, .6), (1.2, 1.1), (1.1, 1.1), (1.02, .65), (.66, .26), (0, .2)], 12); l.tube(st, [(1.1, 0, 1), (1.5, 0, 2.3), (3.5, 0, 7.6)], .17, 6, joint=True); l.tube(mt(STEELD), [(3.5, 0, 7.6), (3.86, 0, 8.1), (3.6, 0, 8.6), (3.2, 0, 8.3)], .11, 5)
        put(l, 'ladle_' + kind, -25 if kind == 'regular' else -15, -1, NZ + 5)
        s = Build(); s.cyl(pl(BROTH[kind][0]), 0, 0, .7, 1.04, .22, seg=12); noodles(s, kind, .98, .86, 6, r=.11)
        put(s, 'scoop_' + kind, -25 if kind == 'regular' else -15, 5, NZ)
    # ---- the toppings: scallions in a wooden bowl, cheese in a white one, the cream jug, the jar of chilli oil and its spoon
    s = Build(); dish(s, pk('#c99a62'), 0, 0, 0, 3.4, 2.5, inner=pl('#6e4628')); s.ball(pl('#8fbf6a'), 0, 0, 1.5, 2.7, .3)
    for k in range(30):
        a = random.uniform(0, TAU); d = math.sqrt(random.random()) * 2.3
        with s.at(math.cos(a) * d, math.sin(a) * d, 2.15 + (1 - d / 2.3) * .5, rx=random.uniform(-.5, .5), ry=random.uniform(-.5, .5)): s.torus(pl('#4f8f38' if k % 3 else '#6aa84a'), 0, 0, 0, .34, .1, 8, 4); s.cyl(pl('#dcf0b4'), 0, 0, -.04, .26, .08, seg=8)
    put(s, 'st_scallion', -5, -1.5, NZ)
    c = Build(); dish(c, pl(CREAMW), 0, 0, 0, 3.4, 2.5); c.torus(pl(BLUE_), 0, 0, 1.9, 3.2, .07, 20, 3); c.ball(pl('#f0d27c'), 0, 0, 1.5, 2.7, .32)
    for k in range(40):
        a = random.uniform(0, TAU); d = math.sqrt(random.random()) * 2.3
        with c.at(math.cos(a) * d, math.sin(a) * d, 2.2 + (1 - d / 2.3) * .55, rz=random.uniform(0, PI), ry=random.uniform(-.35, .35)): c.box(pl('#ffeaa4' if k % 3 else '#e2b54c'), 0, 0, 0, 1.25, .16, .13)
    put(c, 'st_cheese', 5, -1.5, NZ)
    j = Build(); wh_ = pl('#fffdf6')
    j.lathe(wh_, 0, 0, 0, [(1.5, 0), (1.9, .5), (2, 2.2), (1.55, 3.9), (1.7, 4.6), (1.56, 4.6), (1.42, 3.9), (1.86, 2.2), (1.76, .6)], 18, closed=True); j.cyl(wh_, 0, 0, .3, 1.8, .3, seg=18); j.cyl(pl('#fffaf0'), 0, 0, .6, 1.84, 3.1, r2=1.46, seg=18)
    j.frustum(wh_, -1.5, 0, 3.9, .7, 1.1, .75, .5, .5, ox=-.5); j.tube(wh_, [(1.5, 0, 4), (2.7, 0, 3.7), (2.8, 0, 2.3), (1.95, 0, 1.6)], .22, 6, joint=True)
    j.torus(pl(BLUE_), 0, 0, 1.5, 2.0, .09, 18, 3); j.torus(pl(BLUE_), 0, 0, 1.15, 1.98, .045, 18, 3)
    put(j, 'st_cream', 15, -1.5, NZ)
    o = Build(); o.cyl(pl('#b02a16'), 0, 0, .14, 1.86, 2.9, seg=14); o.cyl(pl('#d8431f'), 0, 0, 3.04, 1.86, .04, seg=14)
    for k in range(22): a = random.uniform(0, TAU); d = random.uniform(.3, 1.9); o.box(pl('#5c120a' if k % 2 else '#f0a04a'), math.cos(a) * d * .98, math.sin(a) * d * .98, random.uniform(.2, 1.7), .2, .2, .14, rot=a)
    o.lathe(cl('#eef6f8'), 0, 0, 0, [(1.9, 0), (2.1, .2), (2.1, 4.1), (1.9, 4.3), (1.9, 4.5)], 14, closed=True); o.cyl(cl('#eef6f8'), 0, 0, 0, 2.05, .12, seg=14)
    o.lathe(mt(STEELD), -3.2, -.6, 0, [(0, 0), (.9, 0), (1.2, .3), (1.1, .3), (.8, .12), (0, .12)], 12)
    put(o, 'st_chilli', 25, -1.5, NZ)
    sp = Build(); sp.ball(mt(STEEL), 0, 0, .3, .82, .34, sub=2, sy=.72); sp.ball(pl('#c7301c'), 0, 0, .42, .62, .26, sub=2, sy=.72); sp.tube(mt(STEEL), [(.6, 0, .4), (1.2, 0, 1.3), (2.9, 0, 6.2)], .13, 6, joint=True)
    put(sp, 'spoon', 25, -1.5, NZ + 4)
    # ---- a bowl (the page copies nothing: there is only ever one on the runner), and what sits by the stove
    bw = Build(); dish(bw, pl('#fdf8ec'), 0, 0, 0, 4.2, 3.4, foot=.4); bw.torus(pl(BLUE_), 0, 0, 3.36, 4.14, .07, 24, 3); bw.torus(pl(BLUE_), 0, 0, 2.3, 3.72, .1, 24, 3); bw.torus(pl(BLUE_), 0, 0, 1.95, 3.5, .04, 24, 3)
    for k in range(12): a = k * TAU / 12; bw.ball(pl(BLUE_), math.cos(a) * 3.08, math.sin(a) * 3.08, 1.45, .12, sub=1)
    put(bw, 'bowl', 0, PY, PZ + .1)
    ck = Build(); ck.box(pl('#f2d88a'), 0, 0, 0, 2.9, 2.7, .7, bev=.2, seg=1)
    for k in range(7): yy = -1.1 + k * .37; ck.tube(pl('#fbe9a0' if k % 2 else '#e8c56a'), [(-1.3 + i * .37, yy + (.12 if i % 2 else -.12), .74) for i in range(8)], .11, 4, joint=False)
    put(ck, 'cake', -33, 3.4, NZ + 1.66, tap='cake', tip='Noodle cake', hop=.7).rotation_euler = (0, 0, .2)
    sa = Build(); sa.box(pl('#f2c230'), 0, 0, 0, 1.9, .2, 2.4, bev=.06, seg=1); sa.box(pl('#d6402b'), 0, -.02, .8, 1.94, .24, .8); sa.box(pl('#f2c230'), .5, .5, 0, 1.9, .2, 2.4, rot=.5, bev=.06, seg=1); sa.box(pl('#d6402b'), .5, .48, .8, 1.94, .24, .8, rot=.5)
    put(sa, 'sachet', -33.3, -1.4, NZ, tap='sachet', tip='Tastemaker', hop=.7).rotation_euler = (0, 0, .5)
    wj = Build(); wj.cyl(wa('#8fc8e8'), 0, 0, .2, 1.36, 3, seg=14); wj.lathe(cl('#e6f4f8'), 0, 0, 0, [(1.3, 0), (1.5, .2), (1.5, 4), (1.62, 4.5)], 14, closed=True); wj.cyl(cl('#e6f4f8'), 0, 0, 0, 1.46, .14, seg=14); wj.tube(cl('#e6f4f8'), [(1.45, 0, 3.9), (2.5, 0, 3.6), (2.5, 0, 1.6), (1.5, 0, 1.2)], .17, 5, joint=True); wj.frustum(cl('#e6f4f8'), -1.5, 0, 4, .5, .8, .5, .3, .3, ox=-.34)
    put(wj, 'water', -33, -5.6, NZ, tap='water', tip='Water', hop=.7)
    m = Build(); m.ball(gw('#ffd874'), 0, 0, 0, .22, 1.9, sub=1); m.fx('glow', 0, 0, 0, s=5)
    put(m, 'moth', -12, 10, 26)
    mark('ticket_l', -29.4, D / 2 - .5, 30.2); mark('ticket_p', -9.2, D / 2 - .5, 36.6)
    camera((0, 8.5, 16.6), ph=.873, w=64, h=35, lim={'ph': [.72, 1.25], 'd': [.55, 1.6], 'th': .34})
    light(bg='#3a2c3c', bg2='#1c1626', sky='#fff0d6', ground='#8a6a50', fill=.66, sun='#ffe2b4', key=1.02, lamps=.85)
