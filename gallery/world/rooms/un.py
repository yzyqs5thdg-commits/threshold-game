"""The General Assembly of two. Slatted wood walls closing in on the gold wall and its emblem, the green rostrum with the chair's gavel,
a screen either side, a row of small frames for what has been adopted, rows of desks, and at the front the delegation's own desk:
two nameplates, two microphones and three voting buttons."""
from roomkit import *

def build():
    random.seed(1945); W, D, H = 64, 40, 36; begin(W, D, H); b = Build()
    WALL, SLAT, GOLDW, CARPET, MARB, MARBL, DESK, LEATH, NAV, DK = '#8a6238', '#6a4826', '#e0b448', '#3f6a60', '#1f3a34', '#2f5a50', '#c9a66a', '#7f9a4c', '#1c2a44', '#2a2018'
    shell(b, pl(WALL), pl(CARPET), trim=DK, cap='#2a221a')
    put = lambda bb, name, x, y, z, **a: bb.done(name, (x, y, z), a)
    # ---- slats on every wall, and a darker band where the walls meet the ceiling
    for i in range(41):
        x = -W / 2 + .8 + i * 1.56
        if abs(x) > 9.4:
            if 9.8 < abs(x) < 30: b.box(pl(SLAT), x, D / 2 - .1, 1.7, .5, .2, 10.3); b.box(pl(SLAT), x, D / 2 - .1, 17.2, .5, .2, H - 17.2)
            else: b.box(pl(SLAT), x, D / 2 - .1, 1.7, .5, .2, H - 1.7)
    for sx in (-1, 1):
        for i in range(25): b.box(pl(SLAT), sx * (W / 2 - .22), -D / 2 + .9 + i * 1.6, 1.7, .44, .5, H - 1.7)
        b.box(pl(DK), sx * (W / 2 - .35), 0, H - 1.6, .7, D, 1.6)
    b.box(pl(DK), 0, D / 2 - .35, H - 1.6, W, .7, 1.6)
    # ---- the gold wall, narrowing as it rises, and the emblem on it: a disc, a grid, a wreath
    b.frustum(mt(GOLDW), 0, D / 2 - .7, 0, 19, 1.4, H, 15.5, 1.4)
    for sx in (-1, 1):
        with b.at(sx * 9.1, D / 2 - 1.1, 0, ry=sx * -.049): b.box(mt('#b98a2c'), 0, 0, 0, .5, .9, H)
    rnd = random.Random(7)
    for i in range(46): b.box(mt(('#f0cc6a', '#c99632', '#e8c058')[i % 3]), rnd.uniform(-7, 7), D / 2 - 1.42, rnd.uniform(1, H - 2), rnd.uniform(.5, 1.5), .06, rnd.uniform(.2, .5))
    with b.at(0, D / 2 - 1.45, 23.4, rx=PI / 2):
        b.cyl(pk('#8a6a44'), 0, 0, 0, 5.3, .3, seg=44); b.cyl(pl('#dcd6c4'), 0, 0, .3, 4.7, .12, seg=44)
        for r in (1.1, 2.1, 3.1): b.torus(pl('#7a6a4c'), 0, 0, .44, r, .06, 36, 4)
        for i in range(4): b.box(pl('#7a6a4c'), 0, 0, .4, 6.2, .11, .06, rot=i * PI / 4)
        for d in (-1, 1):
            for i in range(7):
                a = -PI / 2 + d * (.32 + i * .33)
                with b.at(math.cos(a) * 3.95, math.sin(a) * 3.95, .46, rz=a + PI / 2 + d * .5): b.ball(pl('#7a6a4c'), 0, 0, 0, .62, sz=.25, sub=1, sy=.42)
    b.fx('glow', 0, D / 2 - 4, 22, s=30, c=[1, .82, .45])
    # ---- the rostrum in green marble: the high desk of the chair, the lectern below it, a step under both
    b.box(pl('#2a4a44'), 0, 13.6, 0, 31, 11, .8, bev=.15, seg=1)
    b.box(pl(MARB), 0, 16, .8, 23, 4.6, 9, bev=.2, seg=1); b.box(pl('#31534a'), 0, 15.9, 9.8, 23.8, 5.2, .5, bev=.12, seg=1)
    for k in range(9): b.box(pl('#28463f'), -9.6 + k * 2.4, 13.66, 1.6, .18, .1, 7.4)
    b.box(mt('#b98a2c'), 0, 13.66, 8.9, 22.4, .1, .22)
    b.box(pl(MARBL), 0, 11.4, .8, 11, 2.8, 5.6, bev=.18, seg=1); b.box(pl('#3d6a5e'), 0, 11.3, 6.4, 11.6, 3.3, .4, bev=.1, seg=1); b.box(mt('#b98a2c'), 0, 9.96, 5.7, 10.4, .1, .18)
    for x in (-7.2, 0, 7.2): b.box(pl(NAV), x, 18.3, 10.3, 3.6, .9, 4.2, bev=.4, seg=2)
    for x in (-7.2, 7.2):
        b.box(pl('#fbf6ea'), x, 15.3, 10.3, 2.2, 1.5, .06, rot=.1); b.tube(pl('#17161a'), [(x + 1.9, 15.6, 10.3), (x + 1.9, 15.2, 11.6), (x + 1.6, 14.5, 12.1)], .07, 4); b.ball(pl('#17161a'), x + 1.6, 14.4, 12.1, .22, sub=1)
    b.cyl(pk('#6e4628'), 2.9, 14.6, 10.3, .8, .3, seg=14)                                                                    # the sound block the gavel lands on
    # ---- a screen either side of the gold, and under each a row of small frames: one for every resolution adopted
    for i, sx in enumerate((-1, 1)):
        with on_wall(b, 'back', sx * 20.4, 26): picture(b, f'scr{i}', 14, 8.4, col='#17181c', edge=.6)
        b.box(pl('#17181c'), sx * 20.4, D / 2 - .5, 20.4, 3, .5, .8)
    for i in range(8):
        x = (-27.4 + i * 5) if i < 4 else (12.4 + (i - 4) * 5)
        with on_wall(b, 'back', x, 14.6): picture(b, f'r{i}', 4, 4, col=GOLD, mount=.18, edge=.34)
    # ---- the ring of lights over the hall
    with b.at(0, 2, H - 1.2, sy=.5):
        b.torus(M('lit', '#0c1226'), 0, 0, 0, 21, .6, 48, 6)
        for i in range(34): a = i / 34 * TAU; b.ball(bu('#eef4ff'), math.cos(a) * 21, math.sin(a) * 21, -.75, .34, sub=1)
    for i in range(6): a = i / 6 * TAU + .3; b.fx('glow', math.cos(a) * 21, 2 + math.sin(a) * 10.5, H - 2, s=9, c=[.86, .92, 1])
    for sx in (-1, 1):
        for sy in (-1, 1): b.tube(M('lit', '#0c1226'), [(sx * 15, 2 + sy * 7.3, H - 1.2), (sx * 15, 2 + sy * 7.3, H + 6)], .12, 4, joint=False)
    # ---- the interpreters' booths, high on the side walls
    for sx in (-1, 1):
        with b.at(sx * (W / 2 - 1.2), 4, 19.5):
            b.box(pl(SLAT), 0, 0, 0, 2.4, 20, 7.4, bev=.12, seg=1); b.box(M('glass', '#22384e'), -sx * 1.16, 0, 1.9, .16, 18.4, 4.2); b.box(pl('#3a2a1c'), -sx * 1.2, 0, 1.6, .3, 19, .3); b.box(pl('#3a2a1c'), -sx * 1.2, 0, 6.1, .3, 19, .3)
            for k in (-1, 0, 1): b.box(pl('#3a2a1c'), -sx * 1.2, k * 6.2, 1.9, .3, .3, 4.2)
            b.fx('glow', -sx * 2.2, 0, 4, s=12, c=[.6, .8, 1])
    # ---- rows of desks, bending round toward the rostrum, a chair and a sheet of paper at every place
    for k in range(3):
        y, gap, ln = 6.2 - k * 4.6, 5 + k * .9, 19.5 + k * 2.6
        for sx in (-1, 1):
            with b.at(sx * (gap + ln / 2), y, 0, rz=-sx * (.11 - k * .02)):
                b.box(pk(DESK), 0, 0, 0, ln, 1.7, 4.1, bev=.1, seg=1); b.box(pl(LEATH), 0, 0, 4.1, ln, 1.7, .14); b.box(pl('#a8875a'), 0, -.86, .2, ln - .6, .06, 3.4)
                n = int(ln / 3.1)
                for q in range(n):
                    x = -ln / 2 + (q + .5) * ln / n
                    b.box(pl(NAV), x, -2.15, 0, 2.2, 1.3, 5.3 + (q % 2) * .12, bev=.45, seg=2); b.box(pl('#fbf6ea'), x + rnd.uniform(-.2, .2), .1, 4.25, 1.1, .8, .04, rot=rnd.uniform(-.3, .3))
                    if q % 3 == 1: b.tube(pl('#17161a'), [(x + .8, .4, 4.24), (x + .8, .3, 5), (x + .7, -.1, 5.3)], .05, 3)
    # ---- the delegation's own desk at the front, facing the house: nameplates, microphones, papers, an iced coffee
    dy, dz, dw = -10.4, 7, 42
    b.box(pk(DESK), 0, dy, 0, dw, 4.6, dz, bev=.15, seg=1); b.box(pl(LEATH), 0, dy, dz, dw - .5, 4.2, .16); b.box(pl('#a8875a'), 0, dy - 2.32, .5, dw - 1.4, .08, 5.6); b.box(mt('#b98a2c'), 0, dy - 2.36, 6.3, dw - 1.4, .06, .16)
    mark('pj', -8.6, dy + 3.3, 5.5); mark('pf', 8.6, dy + 3.3, 5.5)
    for sx, name in ((-1, 'JANA'), (1, 'MEHER')):
        b.box(pl(NAV), sx * 8.6, dy + 5, 0, 6.2, 1.3, 14.8, bev=.6, seg=2); b.box(pl('#16223a'), sx * 8.6, dy + 4.3, 0, 5, .3, 5)
        with b.at(sx * 8.6, dy - 1.5, dz + .16, rx=-.3): b.box(pl('#17161a'), 0, 0, 0, 5.4, .5, 1.25, bev=.06, seg=1); b.text(pl('#fbf6ea'), name, 0, -.27, .32, .82, .05, font='Fredoka-Bold', space=1.25)
        b.tube(pl('#17161a'), [(sx * 3.6, dy + .9, dz + .16), (sx * 3.6, dy + .9, dz + 1.7), (sx * 4.4, dy + 1.4, dz + 2.7), (sx * 5.3, dy + 1.9, dz + 3)], .08, 5); b.ball(pl('#17161a'), sx * 5.5, dy + 2, dz + 3, .3, sz=1.2, sub=1); b.cyl(pl('#17161a'), sx * 3.6, dy + .9, dz + .16, .5, .14, seg=10)
        b.box(pl('#fbf6ea'), sx * 13.8, dy + .2, dz + .17, 2.6, 3.4, .05, rot=sx * .14); b.box(pl('#f1e7cf'), sx * 14.3, dy - .1, dz + .22, 2.6, 3.4, .05, rot=sx * -.1)
        for q in range(5): b.box(pl('#b9b3a4'), sx * 14.3 - .9 + .05, dy + .9 - q * .45, dz + .275, 1.7, .08, .01, rot=sx * -.1)
    with b.at(-17.6, dy + .4, dz + .16):                                                                                     # essential equipment for diplomacy
        b.lathe(cl('#eef6f8'), 0, 0, 0, [(.62, 0), (.82, 2.5), (.78, 2.5), (.58, .06), (0, .06)], 12); b.lathe(pl('#a9713c'), 0, 0, 0, [(0, .1), (.56, .1), (.74, 2), (0, 2)], 12)
        for q in range(3): b.box(cl('#ffffff'), -.2 + q * .22, (q % 2) * .2 - .1, 1.5 + q * .2, .34, .34, .34, rot=q * .5)
        b.tube(pl('#2e8b57'), [(.2, 0, .4), (.42, 0, 3.4)], .07, 4, joint=False)
    with b.at(17.4, dy + .6, dz + .16): b.lathe(cl('#eef6f8'), 0, 0, 0, [(.55, 0), (.66, 1.9), (.62, 1.9), (.5, .06), (0, .06)], 12); b.cyl(pl('#bfe0ea'), 0, 0, .08, .48, 1.2, r2=.56, seg=12)
    b.box(pl('#23232b'), 0, dy - .9, dz + .16, 8.4, 2, .34, bev=.1, seg=1)                                                    # the voting console
    rug(b, 0, -13.5, 30, 6, '#345a52', '#c9a24a')
    b.done('room')
    # ---- the three buttons, and the gavel
    for i, (name, col, tip) in enumerate((('favour', '#4fb86a', 'In favour'), ('against', '#d8504a', 'Against'), ('abstain', '#e8b83c', 'Abstain'))):
        v = Build(); v.cyl(pl('#3a3a44'), 0, 0, 0, .98, .2, seg=18); v.lathe(gw(col), 0, 0, .2, [(.8, 0), (.8, .26), (.6, .42), (0, .46)], 18)
        put(v, 'vote_' + name, -2.7 + i * 2.7, dy - .9, dz + .5, tap=name, tip=tip, hop=.25)
    g = Build(); g.cyl(pk('#6e4628'), 0, 0, 0, .13, 2.5, seg=8)
    with g.at(0, 0, 2.5, rx=PI / 2): g.lathe(pk('#8a5e3c'), 0, 0, -.8, [(0, 0), (.44, 0), (.5, .16), (.4, .3), (.5, .5), (.5, 1.1), (.4, 1.3), (.5, 1.44), (.44, 1.6), (0, 1.6)], 12); g.torus(mt(GOLD), 0, 0, 0, .5, .05, 12, 4)
    put(g, 'gavel', 2.9, 16.9, 10.45, tap='gavel', tip='The gavel', hop=0)
    camera((0, -1, 15.2), ph=1.27, w=54, h=34.5, lim={'d': [.4, 1.4], 'th': .5})
    light(bg='#2b231c', bg2='#100c08', sky='#fff2dc', ground='#8a7a5a', fill=.72, sun='#ffe8c0', key=1, lamps=.9)
