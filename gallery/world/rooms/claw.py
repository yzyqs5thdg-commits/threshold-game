"""The claw machine by Turtle Pond in Central Park. The turtles are in its little pond, and the claw lifts them out,
one at a time, to sun themselves on the rock. The claw itself is built by the game's script (claw.js), which moves it."""
from roomkit import *

SHELL = ('#4f9a50', '#2f8a8c', '#86bd5c', '#5a8a9c', '#3f8a52', '#f08aa8', '#c9a24a', '#6a9a3c')
SKIN = ('#a8d478', '#b4dc8c', '#9ccc74', '#a8d478', '#bfe094', '#b4dc8c', '#a8d478', '#9ccc74')

def turtle(k):
    """One turtle, nose towards +x, sitting on the origin. Each has something of its own."""
    t = Build(); sh, sk = SHELL[k], pl(SKIN[k])
    with t.at(0, 0, 0, sx=1.14):
        t.lathe(pl(sh), 0, 0, .28, [(1.75, 0), (1.72, .32), (1.34, .92), (.7, 1.28), (0, 1.4)], 16); t.torus(pl(shade(sh, 1.3)), 0, 0, .34, 1.74, .17, 16, 5); t.cyl(pl('#f2e2a8'), 0, 0, .08, 1.5, .24, seg=14)
        for i in range(6): a = i * TAU / 6 + .3; t.ball(pl(shade(sh, .8)), math.cos(a) * .98, math.sin(a) * .98, 1.02, .44, .3, sub=1)
        t.ball(pl(shade(sh, .8)), 0, 0, 1.5, .52, .3, sub=1)
    t.ball(sk, 2.2, 0, .82, .74); t.tube(sk, [(1.3, 0, .5), (2.1, 0, .7)], .42, 6, joint=False); t.frustum(sk, -2.2, 0, .22, .7, .5, .28, .1, .1, ox=-.3)
    for sy in (-1, 1):
        t.ball(pl(INK), 2.72, sy * .36, 1.04, .15, sub=1); t.ball(pl(WHITE), 2.8, sy * .31, 1.1, .055, sub=1); t.ball(pl(PINK), 2.6, sy * .56, .72, .14, sub=1)
        for sx in (-1, 1): t.ball(sk, sx * 1.3 + .15, sy * 1.78, .22, .7, .32, sx=1.25, sy=.72, sub=2)
    if k == 1: [t.ball(pl(RED), 2.1, s * .42, 1.62, .32, .8, sub=1) for s in (-1, 1)]; t.ball(pl(REDD), 2.1, 0, 1.6, .18, sub=1)                        # a bow
    elif k == 2: [t.ball(pl(WHITE), .2 + math.cos(i * TAU / 5) * .36, math.sin(i * TAU / 5) * .36, 1.74, .2, .5, sub=1) for i in range(5)]; t.ball(pl(YEL), .2, 0, 1.8, .16, sub=1)   # a daisy on its back
    elif k == 3: t.cyl(pl(INK), 2.2, 0, 1.5, .78, .1, seg=12); t.cyl(pl(INK), 2.2, 0, 1.5, .48, .82, seg=12); t.cyl(pl(RED), 2.2, 0, 1.62, .5, .16, seg=12)                              # a top hat
    elif k == 4: [t.box(pl(INK), 2.74, s * .36, .92, .16, .5, .34, bev=.06, seg=1) for s in (-1, 1)]; t.box(pl(INK), 2.76, 0, 1.06, .1, .5, .08)                                       # sunglasses
    elif k == 5: t.lathe(pl(PINKH), 2.2, 0, 1.45, [(.5, 0), (0, 1.1)], 10, alt=pl(WHITE)); t.ball(pl(WHITE), 2.2, 0, 2.6, .16, sub=1)                                                  # a party hat
    elif k == 6: t.cyl(mt(GOLD), 2.2, 0, 1.48, .5, .34, seg=10); [t.frustum(mt(GOLD), 2.2 + math.cos(i * TAU / 5) * .44, math.sin(i * TAU / 5) * .44, 1.8, .2, .2, .34, .02, .02) for i in range(5)]   # a crown
    elif k == 7: t.torus(pl(RED), 1.62, 0, .66, .5, .16, 10, 5); t.box(pl(RED), 1.5, -.5, .1, .3, .2, .7)                                                                              # a scarf
    return t

def build():
    random.seed(120); W, D, H = 64, 44, 36; begin(W, D, H); b = Build(); my = 3
    b.poly(lf('#7cc462'), rrect(W + 8, D + 8, 7, 6), -1.6, 1.6); b.box(pv('#e4dcc8'), 0, -15.5, 0, W + 8, 9.6, .1); b.box(pl('#d2c8b0'), 0, -10.7, 0, W + 8, .5, .34)
    # ---- the real pond behind, with two who never left
    b.poly(wa('#58b4d8'), [(-36, 16.5), (-20, 15), (-6, 16.6), (8, 15.2), (22, 16.4), (36, 15.4), (36, 26), (-36, 26)], -.3, .42)
    for k in range(18): x = -34 + k * 4 + random.uniform(-.8, .8); b.ball(pl(('#8a9096', '#9aa0a6', '#7d8a90')[k % 3]), x, 15.6 + math.sin(k * 1.9) * .7, .5, random.uniform(1.1, 2), .6, sub=1, sx=1.3)
    for k in range(22):
        x = random.uniform(-34, 34)
        if abs(x) > 17: h = random.uniform(5, 9); b.tube(lf('#5a9a50'), [(x, 17.6, 0), (x + random.uniform(-.5, .5), 17.6, h)], .22, 4, joint=False); b.cyl(pl('#7a5a3c'), x, 17.6, h - .4, .4, 1.9, seg=6)
    with b.at(-25, 19, 0): b.ball(pl('#9aa0a6'), 0, 0, .3, 3.4, .5, sx=1.4)
    # ---- what stands around: a bench, a lamp, two cherry trees in blossom
    with b.at(-25.5, 2.5, 0, rz=PI / 2, s=3.3): bench(b, 0, 0, 0, col=GREEN)
    with b.at(-25.5, 4.5, 4.6, rz=2.2, s=2.6): pigeon(b, 0, 0, 0)
    with b.at(28, 5, 0, s=2.9): lamp(b, 0, 0, 0, 9.6)
    for x, y, s, c in ((-28, 13.5, 3.3, '#f4b0c8'), (28.5, 13, 3.6, '#f7c4d6')):
        with b.at(x, y, 0, s=s): tree(b, 0, 0, 0, 1, leaf=c)
    b.fx('petal', 0, 2, 33, r=3.4)
    for x, y in ((-18, -8.6), (17.5, 9), (-31, -6), (31, 2), (-14, 11)):
        with b.at(x, y, 0, s=2.4): flowers(b, 0, 0, 0, 6, 1.4, ((PINKH, WHITE), (YEL, WHITE), ('#b98ae0', WHITE))[int(abs(x)) % 3])
    with b.at(22, 6, 0, s=2.6): bush(b, 0, 0, 0, 1, '#4a8a48', PINKH)
    mark('j', -20.5, -11.5, 0); mark('f', 20.5, -11.5, 0)
    # ---- the machine
    with b.at(0, my, 0):
        b.box(pl(shade(TEAL, .8)), 0, 0, 0, 29.8, 21.8, 1.2, bev=.2, seg=1); b.box(pl(TEAL), 0, 0, 0, 29, 21, 9, bev=.5, seg=2); b.box(pl(CREAM), 0, -10.56, 1.9, 24, .2, 5.2, bev=.1, seg=1)
        for k in range(3): b.prism(pl(SHELL[k * 2]), arc(-6.5 + k * 6.5, 3, 1.9, 0, PI, 12), -10.72, .12); b.prism(pl(SKIN[0]), arc(-4.3 + k * 6.5, 3.5, .6, 0, TAU, 10)[:-1], -10.7, .1)
        b.box(pl(CREAM), 0, -11.9, 8, 24, 3.6, 1.1, bev=.35, seg=2); b.cyl(mt(GREYD), -6.5, -11.9, 9.1, 1.2, .4, seg=14); b.cyl(mt(SILVER), 6.5, -11.9, 9.1, 1.9, .4, seg=18)
        b.box(mt(SILVER), 12, -10.62, 3.2, 2, .2, 3.2, bev=.08, seg=1); b.box(pl(INK), 12, -10.74, 5, .2, .06, .9)
        for sx in (-1, 1):
            for sy in (-1, 1): b.box(pl(CREAM), sx * 14, sy * 10, 9, 1, 1, 18, bev=.2, seg=1)
        b.box(pl(CREAM), 0, 0, 9, 28.2, 20.2, .4)
        g = cl('#ffffff'); b.box(g, 0, -10.2, 9.4, 27, .14, 17.6); [b.box(g, sx * 14.2, 0, 9.4, .14, 19.2, 17.6) for sx in (-1, 1)]
        b.box(M('lit', '#cdeefa'), 0, 10.2, 9.4, 27.2, .2, 17.6); b.prism(M('lit', '#e4f6e0'), [(-13.6, 9.4), (13.6, 9.4), (13.6, 13), (9, 14.6), (3, 13.4), (-4, 15), (-10, 13.6), (-13.6, 14.4)], 10.02, .1)
        for k in range(11): x = -12.6 + k * 2.5 + random.uniform(-.5, .5); h = random.uniform(4, 8.4); b.tube(lf('#5a9a50'), [(x, 9.5, 13.4), (x + random.uniform(-.4, .4), 9.5, 13.4 + h)], .16, 4, joint=False); b.cyl(pl('#7a5a3c'), x, 9.5, 13.2 + h, .3, 1.5, seg=6) if k % 2 else None
        b.box(wa('#4fb0c8'), 1.6, 0, 9.4, 24, 19.4, 4.2)                                         # the water, and the rock they sun themselves on
        b.box(M('sand', '#ead8aa'), -10.2, 0, 9.4, 7, 19.4, 5.1, bev=.9, seg=2); b.ball(M('sand', '#e0cc98'), -7.2, 6.5, 13.6, 1.5, .5, sub=1); b.ball(M('sand', '#e0cc98'), -7, -3, 13.5, 1.2, .5, sub=1)
        for i in range(8): mark(f'log{i}', -11.6 + (i % 2) * 3.1, 6.9 - (i // 2) * 4.6, 14.5, b)
        mark('p0', -4.4, -8.3, 13.6, b); mark('p1', 12.6, 8.3, 13.6, b); mark('rail', 0, 0, 26.3, b)
        for x, y, f in ((11.4, 7.4, PINK), (6.4, 8.4, None), (12, -7.8, WHITE), (-3.2, 8.6, PINKH)): b.cyl(lf('#4f9a50'), x, y, 13.62, 1.25, .08, seg=12); f and b.ball(pl(f), x, y, 13.9, .5, .7, sub=1)
        b.ball(pl('#8a9096'), 12.4, 1, 13.4, 1.3, .6, sub=1); b.ball(pl('#9aa0a6'), 4.4, -8.6, 13.3, 1, .6, sub=1)
        for sy in (-1, 1): b.tube(mt(SILVER), [(-13.4, sy * 9, 26.3), (13.4, sy * 9, 26.3)], .32, 8, joint=False); [b.box(mt(GREYD), sx * 13.4, sy * 9, 25.6, 1.2, 1.4, 1.5, bev=.15, seg=1) for sx in (-1, 1)]
        b.box(pl(PINKH), 0, 0, 27, 30, 22, 4.8, bev=.6, seg=2); sign(b, 'TURTLE POND', 0, 28.45, y=-10.9, size=2.2, col=TEAL, board=CREAM, frame=GOLD, w=23.4)
        for k in range(15): [b.ball(bu((YEL, '#ffb0d0', '#8fe0c0')[k % 3]), -14 + k * 2, -11.15, z, .42, sub=1) for z in (27.25, 31.55)]
        with b.at(0, 0, 31.8, s=1.9, rz=-PI / 2):                                                # a golden one on top
            gd = mt(GOLD); b.lathe(gd, 0, 0, .2, [(1.75, 0), (1.72, .32), (1.34, .92), (.7, 1.28), (0, 1.4)], 14); b.ball(gd, 2.2, 0, .8, .74); [b.ball(gd, sx * 1.3, sy * 1.7, .2, .7, .32, sx=1.25, sy=.72, sub=1) for sx in (-1, 1) for sy in (-1, 1)]
    b.done('room')
    s = Build(); s.tube(mt(SILVER), [(0, 0, 0), (0, 0, 2.4)], .22, 6, joint=False); s.ball(pl(RED), 0, 0, 2.9, .95)
    s.done('stick', (-6.5, my - 11.9, 9.5))
    r = Build(); r.lathe(bu('#ff4a3a'), 0, 0, 0, [(1.5, 0), (1.5, .5), (1.1, 1), (0, 1.2)], 18)
    r.done('button', (6.5, my - 11.9, 9.5), {'tap': 'drop', 'tip': 'Drop the claw', 'hop': 0})
    for k in range(8): turtle(k).done(f'turtle{k}', (4 + (k % 4) * 2.4 - 3.6, my + (k // 4) * 5 - 2.5, 13.1))
    camera((0, my - 2, 15.6), ph=1.17, w=46, h=36, lim={'d': [.5, 1.5], 'th': .5, 'ph': [.85, 1.45]})
    light(bg='#bfe6f6', bg2='#e8f5dc', sky='#ffffff', ground='#b8d4a0', fill=.72, sun='#fff3da', key=1.2, lamps=.3)
