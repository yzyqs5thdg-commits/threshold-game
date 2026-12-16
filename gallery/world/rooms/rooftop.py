"""The rooftop: pavers, a brick parapet with a mesh railing and fairy lights, a small black table with two seats,
the takeout, and across the street the brick tower whose windows wink. The sky and the far skyline are painted by the page."""
from roomkit import *

def build():
    random.seed(105); W, D, H = 60, 34, 30; begin(W, D, H); b = Build(); BR, CAP, DK, U = '#9a5646', '#ded6c8', '#1d1e22', .052
    put = lambda bb, name, x, y, z, **a: bb.done(name, (x, y, z), a); rnd = random.Random(77)
    # ---- the roof itself: the top of a brick building, with a cornice and the top floor's windows under it
    b.box(br(BR), 0, 0, -46, W + 2.8, D + 2.8, 44.6); b.box(pv('#cfc7b8'), 0, 0, -1.6, W + 2.8, D + 2.8, 1.6, bev=.2, seg=1); b.box(st(CAP), 0, -D / 2 - 1.5, -3.2, W + 4.4, 1.2, 1.7, bev=.2, seg=1)
    for k in range(5): window(b, -24 + k * 12, -16.5, 5.4, 8.6, y=-D / 2 - 1.4, frame='#efe7d6', mull=(1, 1), lintel=CAP)
    # ---- the parapet (low at the sides), the mesh railing on its far side, fairy lights, the lamp on the middle post
    py, pz, rz = D / 2 + .5, 6.5, 14
    b.box(br(BR), 0, py, 0, W + 2.8, 1.8, pz); b.box(st(CAP), 0, py, pz, W + 3.2, 2.4, .5, bev=.12, seg=1)
    for sx in (-1, 1): b.box(br(BR), sx * (W / 2 + .5), -.9, 0, 1.8, D + 1, 3.6); b.box(st(CAP), sx * (W / 2 + .5), -.9, 3.6, 2.4, D + 1.4, .5, bev=.12, seg=1)
    b.box(mt(DK), 0, py, rz, W + 2.8, .5, .5)
    posts = [-31, -22.26, -11.13, 0, 11.13, 22.26, 31]
    for x in posts: [b.box(mt(DK), x + dx, py, pz + .5, .34, .34, rz - pz - .5) for dx in (-.34, .34)]
    wire = mt('#b9bcc8'); mh = rz - pz - .5; x = -W / 2 - 1.2
    while x < W / 2 + 1.2 - mh:
        b.tube(wire, [(x, py, pz + .5), (x + mh, py, rz)], .035, 3, joint=False); b.tube(wire, [(x + mh, py, pz + .5), (x, py, rz)], .035, 3, joint=False); x += 1.55
    for p, q in zip(posts, posts[1:]): lights(b, (p, py - .5, rz + .2), (q, py - .5, rz + .2), 8, 1.5, ('#ffe6a8', '#fff3cf'), .2)
    b.box(mt('#2a2b30'), 0, py - .5, 10.6, .9, .5, 1.4, bev=.1, seg=1); b.box(mt('#3a3b42'), 0, py - .6, 12, 1.1, .7, .3); b.box(gw('#fff6dc'), 0, py - .62, 10.3, .66, .4, .28); b.fx('glow', 0, py - 1.2, 10.2, s=16, c=[1, .82, .55])
    # ---- the table and the two seats; everything the two of them handle stands in one line across it, so their painted arms reach it
    yt, ht, ya = 6.6, 7.07, 4.9
    b.box(mt('#2b2c31'), 0, yt, ht - .36, 10.6, 5.8, .36, bev=.1, seg=1); [b.box(mt('#26272c'), 0, yt - 2.4 + k * .96, ht, 10.4, .06, .02) for k in range(6)]
    for sx in (-1, 1):
        for sy in (-1, 1): b.box(mt(DK), sx * 4.8, yt + sy * 2.4, 0, .3, .3, ht - .3)
        b.box(pl('#24252a'), sx * 9.36, ya + .2, 0, 5.6, 4.4, 3.72, bev=.45, seg=2); b.box(pl('#34353c'), sx * 9.36, ya + .2, 3.72, 5, 3.8, .06)
    mark('gj', -2.81, ya, ht); mark('gf', 2.81, ya, ht); mark('bo', -1, yt + 1.7, ht); mark('br', 1, yt + 1.7, ht); mark('seat', 0, ya, 0)
    # ---- the door to the stairs, planters, a lounge chair, the vent
    with b.at(-W / 2 + 6.6, D / 2 - 6.2, 0):
        b.box(br('#8a4c3e'), 0, 0, 0, 11, 9.4, 13.2); b.box(st(CAP), 0, 0, 13.2, 11.8, 10.2, .6, bev=.15, seg=1); b.box(mt('#3a3b42'), 3.4, 1, 13.8, 1.6, 1.6, 2.4); b.box(gw('#fff6dc'), 0, -4.86, 10.6, 1.2, .3, .5); b.fx('glow', 0, -5.4, 10.4, s=9, c=[1, .82, .55])
    for x, y, s_, kind, fl in ((W / 2 - 4, -5, 1.5, 'ball', PINKH), (W / 2 - 4.2, 1.5, 1.25, 'cone', None), (-W / 2 + 8.5, -14.4, 1.4, 'spiky', None), (8.4, D / 2 - 2.6, 1.2, 'ball', YEL)): pot(b, x, y, 0, 1.4, col='#b7653e', plant=kind, leaf=('#4a8a48', '#5fa052')[int(x) % 2], flower=fl, s=s_)
    with b.at(-17, -5.5, 0, rz=.5):                                                                                         # a lounge chair with a blanket left on it
        b.box(pk('#b98a5a'), 0, 0, 2, 4.6, 10, .4, bev=.1, seg=1); [b.box(pk('#8a5c38'), sx * 1.9, sy * 4.2, 0, .4, .4, 2) for sx in (-1, 1) for sy in (-1, 1)]
        with b.at(0, 5, 2.2, rx=-.9): b.box(pk('#b98a5a'), 0, 2.2, 0, 4.6, 4.8, .4, bev=.1, seg=1)
        b.box(pl('#c7463a'), .2, -1.6, 2.4, 4.9, 4.2, .3, bev=.12, seg=1); b.box(pl('#f4ead6'), .2, -1.6, 2.7, 4.9, .7, .05)
    with b.at(17.5, -6.5, 0): b.box(mt('#8f949c'), 0, 0, 0, 4.4, 4.4, 3.4, bev=.2, seg=1); b.cyl(mt('#6e727a'), 0, 0, 3.4, 1.6, .5, seg=14); [b.box(mt('#5a5f68'), 0, -2.22, .7 + k * .6, 3.4, .06, .3) for k in range(4)]
    # ---- across the street: the brick tower, and lower roofs with their water tanks between here and the skyline
    tx, ty, tw_, td, top = 22, D / 2 + 11, 11.5, 10, 29
    b.box(br('#9a5646'), tx, ty, -46, tw_, td, top + 46); b.box(st(CAP), tx, ty, top, tw_ + .8, td + .8, .7, bev=.15, seg=1); b.box(pl('#5a4a48'), tx - .6, ty + 1, top + .7, 4, 4, 1.8)
    for i in range(6): z = 10.2 + i * 2.95; b.box(pl('#e9dfc8'), tx - 1.6, ty - td / 2 - .08, z - .3, 2.9, .3, 2.9); b.box(pl('#e9dfc8'), tx - 1.6, ty - td / 2 - .3, z - .5, 3.3, .6, .26); mark(f'win{i}', tx - 1.6, ty - td / 2 - .26, z + 1.15)
    for i in range(8): window(b, tx + 3.5, -8 + i * 4.6, 1.5, 2.1, y=ty - td / 2, frame='#e9dfc8', mull=(0, 0), sill=False)
    cols = ('#b98a6a', '#cdb090', '#a8705a', '#dcc6a4', '#8f7868', '#93a0b8', '#c9a58c')
    for k in range(13):
        x = -66 + k * 11 + random.uniform(-2, 2); y = D / 2 + random.uniform(13, 40); w_ = random.uniform(9, 15); d_ = random.uniform(9, 14); t_ = random.uniform(-10, 5.5) - (3 if abs(x - tx) < 12 else 0); c = cols[k % 7]
        if abs(x - tx) < 9 and y < ty + td: y = ty + td + 6
        b.box(M('curtain', c), x, y, -46, w_, d_, t_ + 46); b.box(pl(shade(c, .7)), x, y, t_, w_ + .4, d_ + .4, .4)
        if k % 3 == 0: b.cyl(pk('#7a5a44'), x + 1, y, t_ + 2.2, 1.7, 3, seg=10); b.lathe(pk('#5f4636'), x + 1, y, t_ + 5.2, [(1.9, 0), (0, 1.5)], 10); [b.box(mt(DK), x + 1 + dx, y + dy, t_ + .4, .16, .16, 1.9) for dx in (-1.1, 1.1) for dy in (-1.1, 1.1)]
        elif k % 3 == 1: b.box(br(shade(c, .8)), x - w_ * .2, y, t_ + .4, 3, 3, 2.6); b.tube(mt(DK), [(x + 2, y, t_ + .4), (x + 2, y, t_ + 5.4)], .07, 4, joint=False); [b.tube(mt(DK), [(x + 1.2, y, t_ + 4.2 + i * .5), (x + 2.8, y, t_ + 4.2 + i * .5)], .05, 3, joint=False) for i in range(3)]
        else: b.box(mt('#b9bcc4'), x + 1.5, y - 1, t_ + .4, 2.6, 2, 1.6, bev=.1, seg=1); b.box(mt('#a8acb4'), x - 1.8, y, t_ + .4, 2.2, 2.2, 1.3, bev=.1, seg=1); b.box(br(shade(c, .7)), x - w_ * .3, y + 1, t_ + .4, 1.4, 1.4, 3.4)
        for sx in (-1, 1): b.box(pl(shade(c, .82)), x + sx * (w_ / 2 - .2), y, t_ + .4, .4, d_, .7)
        b.box(pl(shade(c, .82)), x, y - d_ / 2 + .2, t_ + .4, w_, .4, .7)
    LV = [lf(c) for c in ('#3f7a44', '#4f8a4a', '#35683c')]
    for k in range(16): a = random.uniform(-70, 70); y_ = D / 2 + random.uniform(10, 16); z_ = random.uniform(-13, -9); r_ = random.uniform(3, 4.6); b.ball(LV[2], a, y_, z_, r_ * .7, .8, sub=1); lobe(b, rnd, LV, (a, y_, z_), r_, 60, r_ * .55)
    # ---- more of a roof: a rug, a corner to sit in, planters, a cart of drinks, a skylight, lanterns, lights overhead, pigeons
    GR = [M('grass', c) for c in ('#7fa85a', '#93b866', '#a8c476')]; IR = mt(DK)
    def floor_lantern(x, y, s=1.):
        with b.at(x, y, 0, s=s):
            b.box(IR, 0, 0, 0, 1.3, 1.3, .12); b.box(IR, 0, 0, 2.3, 1.3, 1.3, .12); b.frustum(IR, 0, 0, 2.42, 1.3, 1.3, .5, .3, .3); b.torus(IR, 0, 0, 3.05, .3, .05, 8, 4)
            for sx in (-1, 1):
                for sy in (-1, 1): b.box(IR, sx * .58, sy * .58, .1, .1, .1, 2.2)
            b.cyl(pl('#f4ead6'), 0, 0, .12, .34, .9, seg=8); b.ball(gw('#ffd98a'), 0, 0, 1.25, .2, 1.5, sub=1); b.fx('glow', 0, 0, 1.3, s=7, c=[1, .75, .45])
    def planter(x, y, w, kind, rz=0., d=2.6, h=2.6):
        with b.at(x, y, 0, rz=rz):
            for k in range(4): b.box(pk(('#a8794e', '#9a6c44')[k % 2]), 0, 0, k * h / 4, w, d, h / 4 - .06)
            for sx in (-1, 1):
                for sy in (-1, 1): b.box(pk('#7a5236'), sx * (w / 2 - .1), sy * (d / 2 - .1), 0, .4, .4, h + .1)
            b.box(pl('#4a3a2c'), 0, 0, h - .5, w - .4, d - .4, .3); n = int(w / 1.3)
            for i in range(n):
                px = -w / 2 + (i + .5) * w / n; py_ = rnd.uniform(-.4, .4)
                if kind == 'grass': blades(b, rnd, GR, px, py_, h - .2, 16, rnd.uniform(3., 4.8), .6)
                elif kind == 'lavender':
                    blades(b, rnd, [lf('#7f9a78'), lf('#8faa86')], px, py_, h - .2, 12, 2.4, .55)
                    for _ in range(7): a = rnd.uniform(0, TAU); r_ = rnd.uniform(0, .7); b.ball(pl(rnd.choice(('#9a7ad0', '#b08ae0'))), px + math.cos(a) * r_, py_ + math.sin(a) * r_ * .6, h + rnd.uniform(1.8, 2.8), .16, 2.4, sub=1)
                elif kind == 'herbs':
                    with b.at(px, py_, h - .2): shrub(b, rnd, 1.1, ('#4f8a40', '#5f9a4a', '#6aa850'), dens=.7, stems=5, size=.5, twigs=2)
                else:
                    for _ in range(2): bloom(b, rnd, px + rnd.uniform(-.4, .4), py_ + rnd.uniform(-.4, .4), h - .2, rnd.choice((PINKH, YEL, WHITE, '#e0364e')), rnd.uniform(1.4, 2.3), .45)
    rug(b, 0, yt - .7, 31, 13, '#d9cdb4', edge='#8a5c38')
    for k in range(10): b.box(pl(('#b0563e', '#3f5a52')[k % 2]), -13.05 + k * 2.9, yt - .7, .17, .8, 11.6, .015)
    with b.at(19.6, 14.1, 0):                                                                                               # the corner: pallets, cushions, a crate for a table
        for k in range(3):
            for z in (0, 1.05): b.box(pk('#b98a5a'), -6 + k * 6, 0, z + .5, 5.8, 4.6, .32); [b.box(pk('#9a6c44'), -6 + k * 6 + sx * 2.5, 0, z, .7, 4.6, .5) for sx in (-1, 0, 1)]
            b.box(pl('#efe6d2'), -6 + k * 6, -.2, 2.1, 5.6, 4.2, 1.2, bev=.4, seg=2)
            with b.at(-6 + k * 6, 1.55, 3.2, rx=-.16): b.box(pl('#efe6d2'), 0, 0, 0, 5.4, 1.1, 2.8, bev=.4, seg=2)
        for x, c, a in ((-7.2, '#c7663a', .3), (-3.6, '#e2b24a', -.2), (1.4, '#3f6a62', .25), (5.6, '#c7663a', -.3)):
            with b.at(x, .6, 3.4, rz=a, rx=-.3): b.box(pl(c), 0, 0, 0, 2.3, .8, 2.1, bev=.35, seg=2)
        b.box(pl('#e9dfc8'), 7., -1.4, 3.3, 3.4, 2.4, .2, rot=.3); [b.box(pl('#3f5a52'), 7. + (i - 2) * .6, -1.4, 3.5, .2, 2.4, .02, rot=.3) for i in range(5)]       # a blanket, folded
    rug(b, 19.4, 8., 15, 7., '#b0563e', edge='#efe6d2')
    with b.at(19.4, 7.8, .17):
        crate(b, 0, 0, 0, s=3.6, rz=.1, col='#b98a5a'); b.box(pk('#b98a5a'), 0, 0, 2.35, 4., 3.2, .2, rot=.1)
        with b.at(-.9, .2, 2.55, s=.62): floor_lantern(0, 0)
        b.cyl(pl('#f4ead6'), .9, -.5, 2.55, .34, .6, seg=8); b.cyl(pl('#c7663a'), 1.4, .6, 2.55, .34, .6, seg=8)
    floor_lantern(11.4, 11.6); floor_lantern(27.6, 3.6, .85); floor_lantern(-16.6, 4.4, .9)
    planter(-28.1, -10.6, 10, 'grass', PI / 2); planter(-28.1, .4, 9, 'lavender', PI / 2); planter(28.1, -11.2, 8, 'flowers', PI / 2); planter(-8.6, 15.3, 7, 'herbs')
    with b.at(-14.6, 11.4, 0):                                                                                              # the cart: bottles, glasses, ice
        for z in (1.6, 5.6): b.box(pk('#8a5c38'), 0, 0, z, 4.4, 2.4, .2, bev=.06, seg=1); [b.tube(mt(GOLD), [(-2.2, sy * 1.2, z + .7), (2.2, sy * 1.2, z + .7)], .06, 4, joint=False) for sy in (-1, 1)]
        for sx in (-1, 1):
            for sy in (-1, 1): b.tube(mt(GOLD), [(sx * 2.1, sy * 1.1, .5), (sx * 2.1, sy * 1.1, 6.6)], .09, 5, joint=False); b.torus(mt(DK), sx * 2.1, sy * 1.1, .5, .3, .16, 8, 4)
        b.tube(mt(GOLD), [(2.2, -1.1, 6.6), (2.9, -1.1, 6.9), (2.9, 1.1, 6.9), (2.2, 1.1, 6.6)], .08, 5)
        for x, c, lb_ in ((-1.5, '#3a5a3a', '#f4ead6'), (-.6, '#6e2a3a', '#e9b44c'), (.4, '#d9a05a', WHITE)): bottle(b, x, .3, 5.8, col=c, label=lb_)
        for x in (-1., .1): wineglass(b, x, -.6, 5.8)
        b.lathe(mt('#c9ccd2'), 1.4, 0, 5.8, [(0, 0), (.6, 0), (.8, 1.2), (.74, 1.2), (.56, .1), (0, .1)], 10); [b.box(cl('#eef6f8'), 1.4 + dx, dy, 6.8, .3, .3, .3, rot=dx * 3) for dx, dy in ((-.2, .1), (.2, -.1), (0, .25))]
        for x, c in ((-1.2, '#f4ead6'), (-.2, '#c7663a'), (.8, '#f4ead6')): b.cyl(pl(c), x, 0, 1.8, .5, .9, seg=10)
        b.box(pl('#efe6d2'), 1.6, .2, 1.8, 1.4, 1.6, .5, bev=.1, seg=1)
    with b.at(-14.4, 15.2, 0):                                                                                              # a small tree in a tub
        b.lathe(pl('#b7653e'), 0, 0, 0, [(0, 0), (1.5, 0), (1.9, 2.6), (2.1, 2.6), (2.1, 3.), (1.7, 3.), (0, 2.8)], 14)
        with b.at(0, 0, 2.6): tree3(b, rnd, h=12.5, leaf=('#7f9a78', '#8faa86', '#6f8a68'), bark='#6b5a48', dens=.8, size=.8, lod=2)
    with b.at(-6.5, -11.4, 0):                                                                                              # a skylight, lit from the room below
        b.box(pl('#3a3b42'), 0, 0, 0, 7.4, 5.2, .9, bev=.1, seg=1); b.box(gw('#ffe2a0'), 0, 0, .7, 6.4, 4.2, .12); b.frustum(cl('#cfe6f0'), 0, 0, .9, 6.8, 4.6, 1.5, 1.2, .5); b.fx('glow', 0, 0, 2.6, s=10, c=[1, .8, .5])
        for sx in (-1, 1):
            for sy in (-1, 1): b.tube(mt('#5a5f68'), [(sx * 3.4, sy * 2.3, .9), (sx * .6, sy * .25, 2.4)], .08, 4, joint=False)
        b.tube(mt('#5a5f68'), [(-.6, 0, 2.42), (.6, 0, 2.42)], .1, 4, joint=False)
    with b.at(9.6, -11.6, 0):                                                                                               # the air conditioning, and its pipe to the vent
        b.box(mt('#c9ccd2'), 0, 0, .4, 5.2, 3.6, 3.8, bev=.15, seg=1); [b.box(mt('#5a5f68'), sx * 2.2, sy * 1.4, 0, .5, .5, .4) for sx in (-1, 1) for sy in (-1, 1)]
        b.torus(mt('#5a5f68'), 0, 0, 4.22, 1.45, .1, 14, 4); [b.tube(mt('#5a5f68'), [(-math.cos(a) * 1.45, -math.sin(a) * 1.45, 4.24), (math.cos(a) * 1.45, math.sin(a) * 1.45, 4.24)], .04, 3, joint=False) for a in (i * PI / 5 for i in range(5))]
        for k in range(6): b.box(mt('#a8acb4'), 0, -1.82, .9 + k * .5, 4.4, .05, .26)
        b.tube(mt('#8f949c'), [(2.6, .6, 1.2), (4.2, .6, 1.2), (4.2, 4.2, 1.2), (5.8, 4.6, 1.2)], .22, 6, joint=True)
    for x, y in ((2.2, -13.6), (3.8, -14.4)): b.tube(mt('#8f949c'), [(x, y, 0), (x, y, 2.6), (x + .7, y, 3.1)], .3, 7, joint=True); b.cyl(mt('#6e727a'), x + .7, y, 3., .5, .16, seg=8)
    b.box(pl('#5a4a3c'), -W / 2 + 6.6, D / 2 - 12.6, 0, 6.4, 2.6, .1)                                                           # the mat, and a broom by the door
    b.tube(pk('#b98a5a'), [(-19.2, 5.6, .5), (-18.7, 6., 9.)], .12, 5, joint=False); b.frustum(pl('#c9a26a'), -19.24, 5.56, 0, 2.2, .6, 1.3, 1., .4)
    with b.at(-W / 2 + 6.6, D / 2 - 6.2, 13.8):                                                                               # on the stair house: a dish, an aerial
        b.tube(mt('#8f949c'), [(-3, 2, 0), (-3, 2, 2.4)], .12, 5, joint=False)
        with b.at(-3, 2, 2.6, rx=.9, rz=.6): b.lathe(mt('#d9dce2'), 0, 0, 0, [(0, 0), (1.2, .3), (1.6, .7)], 14); b.tube(mt('#8f949c'), [(0, 0, 0), (0, 0, 1.3)], .05, 4, joint=False)
    for name, x, y in (('A', -18.6, 6.6), ('B', 29.4, -15.6), ('C', 29.4, 16.2)):                                              # poles, and lights strung between them over everybody's heads
        z0 = 13.8 if name == 'A' else 0; b.tube(IR, [(x, y, z0), (x, y, 19.4)], .14, 6, joint=False); b.ball(IR, x, y, 19.5, .22, sub=1)
        if z0 == 0: b.cyl(pl('#8f949c'), x, y, 0, .9, .5, seg=10)
    lights(b, (-18.6, 6.6, 19.2), (29.4, -15.6, 19.2), 22, 2.6, ('#ffe6a8', '#fff3cf'), .24); lights(b, (29.4, -15.6, 19.2), (29.4, 16.2, 19.2), 14, 1.8, ('#ffe6a8', '#fff3cf'), .24)
    pigeon(b, -8.4, py, pz + .5, 2.8); pigeon(b, -6.3, py + .2, pz + .5, .4, col='#a8a096'); pigeon(b, W / 2 + .5, -5, 4.1, 1.8, col='#7a8296'); pigeon(b, -W / 2 + 4.4, D / 2 - 9.6, 13.8, -2.2)
    # ---- the tower across the street: its fire escape, dentils under its cornice, and the tank on top
    fy_ = ty - td / 2
    for i, z in enumerate((5.3, 14.5, 23.7)):
        b.box(IR, tx + 3.5, fy_ - .8, z, 4.4, 1.6, .12)
        for k in range(8): b.box(IR, tx + 1.5 + k * .57, fy_ - .8, z + .12, .08, 1.6, .04)
        for k in range(9): b.tube(IR, [(tx + 1.3 + k * .55, fy_ - 1.6, z), (tx + 1.3 + k * .55, fy_ - 1.6, z + 2.4)], .045, 3, joint=False)
        for sx in (1.3, 5.7): b.tube(IR, [(tx + sx, fy_ - 1.6, z + 2.4), (tx + sx, fy_, z + 2.4)], .06, 4, joint=False); b.tube(IR, [(tx + sx, fy_ - 1.6, z), (tx + sx, fy_ - 1.6, z + 2.4)], .06, 4, joint=False)
        b.tube(IR, [(tx + 1.3, fy_ - 1.6, z + 2.4), (tx + 5.7, fy_ - 1.6, z + 2.4)], .07, 4, joint=False)
        for sx in (1.4, 5.6): b.tube(IR, [(tx + sx, fy_ - .1, z), (tx + sx, fy_ - 1.5, z - 1.5)], .05, 3, joint=False)
        if i < 2:                                                                                                           # the stairs up to the next landing
            for sy in (-1.3, -.5): b.tube(IR, [(tx + 1.7, fy_ + sy, z + .1), (tx + 5.3, fy_ + sy, z + 9.2)], .06, 4, joint=False)
            for k in range(11): b.box(IR, tx + 1.9 + k * .33, fy_ - .9, z + .5 + k * .83, .3, .8, .05)
        else:
            for sx in (2.2, 2.9): b.tube(IR, [(tx + sx, fy_ - 1.2, z + .1), (tx + sx, fy_ - 1.2, top + 1.5)], .05, 4, joint=False)
            for k in range(7): b.tube(IR, [(tx + 2.2, fy_ - 1.2, z + .7 + k * .7), (tx + 2.9, fy_ - 1.2, z + .7 + k * .7)], .04, 3, joint=False)
    for sx in (2.2, 2.9): b.tube(IR, [(tx + sx, fy_ - 1.2, 5.3), (tx + sx, fy_ - 1.2, .2)], .05, 4, joint=False)
    for k in range(7): b.tube(IR, [(tx + 2.2, fy_ - 1.2, .6 + k * .7), (tx + 2.9, fy_ - 1.2, .6 + k * .7)], .04, 3, joint=False)
    for k in range(15): b.box(st(CAP), tx - tw_ / 2 + .5 + k * .75, fy_ - .25, top - .7, .4, .4, .7)
    with b.at(tx + 2.8, ty - .6, top + .7):
        for sx in (-1, 1):
            for sy in (-1, 1): b.tube(IR, [(sx * 1.7, sy * 1.7, 0), (sx * 1.5, sy * 1.5, 2.6)], .12, 5, joint=False)
        for a in (0, PI / 2): b.tube(IR, [(-1.6 * math.cos(a) - 1.6 * math.sin(a), -1.6 * math.sin(a) + 1.6 * math.cos(a), .2), (1.6 * math.cos(a) + 1.6 * math.sin(a), 1.6 * math.sin(a) - 1.6 * math.cos(a), 2.4)], .06, 4, joint=False)
        b.cyl(pk('#5f4636'), 0, 0, 2.6, 2.5, .22, seg=14); b.cyl(pk('#7a5a44'), 0, 0, 2.82, 2.3, 3.8, seg=14); b.lathe(pk('#5f4636'), 0, 0, 6.62, [(2.5, 0), (0, 1.8)], 14)
        for z in (3.3, 4.7, 6.1): b.torus(IR, 0, 0, z, 2.32, .06, 14, 4)
    b.done('room')
    # ---- the takeout: the bag, and what comes out of it
    g = Build(); g.frustum(pl('#c89a62'), 0, 0, 0, 2.8, 1.7, 2.85, 3.1, 1.5); g.frustum(pl('#a87c4c'), -1.3, 0, .02, .3, 1.72, 2.84, .5, 1.52); g.box(pl('#fbf6ea'), .3, -.84, 1.35, .95, .04, 1.25); [g.box(pl('#8a8a96'), .3, -.87, 2.3 - i * .2, .6 - (i % 2) * .2, .02, .05) for i in range(5)]
    g.tube(pl('#a57c50'), [(-.62, 0, 2.8), (-.5, 0, 3.4), (0, 0, 3.72), (.5, 0, 3.4), (.62, 0, 2.8)], .06, 4)
    put(g, 'bag', 0, yt, ht, tap='bag', hop=.5)
    t = Build(); t.box(mt('#b9bcc4'), 0, 0, 0, 2.1, 1.5, .6, bev=.1, seg=1); t.box(mt('#e6e8ee'), 0, 0, .58, 2.3, 1.7, .1); t.box(pl('#c98a3a'), 0, 0, .64, 1.9, 1.3, .1); [t.ball(pl(c_), dx, dy, .74, .2, .6, sub=1) for dx, dy, c_ in ((-.5, .2, '#6fa83f'), (.3, -.2, '#d8562c'), (.6, .3, '#6fa83f'), (-.2, -.3, '#f2d27a'))]
    put(t, 'tray', 2.2, yt + .1, ht)
    for i, (x, s_) in enumerate(((-2.7, 1), (-1.3, .9))):
        c = Build()
        with c.at(0, 0, 0, s=s_):
            c.frustum(pl('#f7f3ea'), 0, 0, 0, 1.1, 1, 1.25, 1.5, 1.3); c.prism(pl('#e2dccf'), [(-.75, 1.25), (-.3, 1.75), (0, 1.25)], -.6, 1.2); c.prism(pl('#fffdf6'), [(.75, 1.25), (.25, 1.85), (-.05, 1.25)], -.55, 1.1)
            c.tube(mt('#8f949c'), [(-.72, 0, 1.05), (-.45, 0, 1.9), (0, 0, 2.3), (.45, 0, 1.9), (.72, 0, 1.05)], .035, 3); [c.box(pl('#c9463b'), 0, -.6 - .02 * k, .5 + k * .26, .5 - k * .1, .03, .07) for k in range(2)]
        put(c, f'box{i}', x, yt + (.2 if i else -.1), ht)
    s = Build(); s.lathe(cl('#f4fbfd'), 0, 0, 0, [(.68, 0), (.84, 1.36), (.8, 1.36), (.64, .06), (0, .06)], 12); s.cyl(pl('#c9772e'), 0, 0, .06, .63, 1.05, r2=.76, seg=12); s.cyl(pl('#e0934a'), 0, 0, 1.11, .76, .04, seg=12); s.fx('steam', 0, 0, 1.6, n=.7)
    put(s, 'soup', 0, yt - .2, ht)
    k = Build(); [k.tube(pl('#d9b98a'), [(-.95, dy, .06), (.95, dy + .16, .06)], .05, 4, joint=False) for dy in (-.1, .1)]
    put(k, 'sticks', -4.1, yt - .7, ht).rotation_euler = (0, 0, -.2)
    d = Build(); door_in(d, 6.4, 11.6, '#3f5a52', frame=CAP, glass=.3, sky='#ffd9a0')
    put(d, 'door', -W / 2 + 6.6, D / 2 - 10.9, 0, tap='leave', tip='Back to the map', hop=0)
    camera((0, 4, 11.5), ph=1.32, w=58, h=33, lim={'d': [.3, 1.4], 'th': .3, 'ph': [1.05, 1.5]})
    light(bg='#5b86c9', bg2='#1c2238', sky='#fff0dc', ground='#b8a488', fill=.7, sun='#ffd9a0', key=1.05, lamps=0, from_=(-.6, -.5, .7))
