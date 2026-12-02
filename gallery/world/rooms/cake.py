"""The cake counter: a pastel bakery with a turntable in the middle of the worktop. The cake itself is built by cake.js;
the bowls of frosting, the jars of sprinkles and the tray of toppers on the counter can be tapped to choose them."""
from roomkit import *

FROST = ('#fbf3e4', '#f7b6cb', '#bfe3f2', '#cfeccd', '#f6e08a', '#c9b3ea', '#7a4a32', '#f08a8a')
MIX = (('#f06a9a', '#f6d21c', '#4fb8c8', '#8ad468', '#b98ae0'), ('#f7b6cb', '#fbf3e4', '#f06a9a', '#ffd9e6', '#e85a8a'), ('#e9b44c', '#fbf3e4', '#f6e08a', '#c9962c', '#fff3c0'), ('#5a3422', '#7a4a32', '#c9a074', '#3a2218', '#e8d6b8'))

def build():
    random.seed(130); W, D, H = 60, 38, 32; begin(W, D, H); b = Build(); PK, MINT, top = '#f7b6cb', '#bfe6d8', 10
    shell(b, sc('#fde6ec'), M('check', '#f4b8c8'), trim=WHITE, cap='#f0d6dc')
    b.box(pk(WHITE), 0, D / 2 - .25, 0, W, .5, 10.5); b.box(pl(WHITE), 0, D / 2 - .45, 10.5, W, .9, .5)
    for sx in (-1, 1): b.box(pk(WHITE), sx * (W / 2 - .25), 0, 0, .5, D, 10.5); b.box(pl(WHITE), sx * (W / 2 - .45), 0, 10.5, .9, D, .5)
    # ---- the worktop, with the turntable in the middle
    b.box(pk(MINT), 0, -7, 0, 52, 9, top - .9, bev=.25, seg=1); b.box(pl('#f6f1ea'), 0, -7, top - .9, 54, 10.4, .9, bev=.3, seg=2)
    for k in range(6): b.box(pk(shade(MINT, .9)), -21.5 + k * 8.6, -11.52, 1.4, 7.2, .12, top - 3.4); b.ball(mt(GOLD), -21.5 + k * 8.6, -11.7, top - 2.6, .32, sub=1)
    b.lathe(pl(WHITE), 0, -7, top, [(3.4, 0), (3.6, .3), (1, .7), (.8, 2), (2.2, 2.5), (7.4, 2.8), (7.5, 3.1), (0, 3.1)], 28); b.torus(mt(GOLD), 0, -7, top + 3, 7.45, .12, 28, 4)
    mark('cake', 0, -7, top + 3.1); mark('plate', 13.5, -9.4, top + .4); mark('j', -15.5, 1, 4.6); mark('f', 15.5, 1, 4.6); b.box(pk(WOODL), 0, 2.4, 0, 44, 8, 4.6, bev=.2, seg=1)      # they stand on a step behind the worktop, so they can see over it
    b.cyl(pl(WHITE), 13.5, -9.4, top, 3.1, .22, seg=20); b.torus(mt(GOLD), 13.5, -9.4, top + .2, 3, .07, 20, 3); b.box(mt(SILVER), 17.6, -9.6, top, .5, 3.8, .12, rot=.3); b.box(pk(WOODL), 17.3, -11.5, top, .7, 1.8, .3, rot=.3)
    # ---- the back wall: a window, shelves of jars and boxes, a mixer
    with on_wall(b, 'back', 0, 13): win(b, 16, 13, sky='#c4e8f6', frame=WHITE, mull=(2, 1), curtain=PK)
    for sx in (-1, 1):
        for z in (14.5, 20.5): shelf(b, sx * 20, D / 2 - 1.6, z, 14, 3, WOODL)
        for k in range(4): x = sx * 20 - 5 + k * 3.3; b.lathe(cl('#eef6f8'), x, D / 2 - 1.8, 14.5, [(1.1, 0), (1.1, 2.8), (.8, 3.2)], 10); b.cyl(pl(MIX[k % 4][k % 5]), x, D / 2 - 1.8, 14.6, .98, 2.2, seg=10); b.cyl(pl(PK if sx < 0 else MINT), x, D / 2 - 1.8, 17.7, 1, .4, seg=10)
        for k in range(3): b.box(pl((PK, WHITE, MINT)[k]), sx * 20 - 4 + k * 4, D / 2 - 1.8, 20.5, 3.4, 2.4, 1.6 + k * .4, bev=.1, seg=1); b.box(pl(GOLD), sx * 20 - 4 + k * 4, D / 2 - 3.02, 21, .3, .05, 1.6 + k * .4 - .9)
    with b.at(-23, 12.5, 0): b.box(pk(MINT), 0, 0, 0, 9, 6, 9, bev=.2, seg=1); b.box(pl('#f6f1ea'), 0, 0, 9, 9.6, 6.6, .6, bev=.2, seg=1); b.box(pl(PK), 0, 0, 9.6, 3.4, 4.4, 1, bev=.3, seg=2); b.box(pl(PK), 0, 1.4, 10.6, 2.6, 1.6, 4.6, bev=.5, seg=2); b.box(pl(PK), 0, -.4, 14.4, 2.8, 5, 2.2, bev=.7, seg=2); b.lathe(mt(SILVER), 0, -1.4, 10.6, [(1, 0), (1.7, 1.8), (1.75, 2.2)], 12); b.tube(mt(SILVER), [(0, -1.4, 14.4), (0, -1.4, 11.4)], .12, 4, joint=False)
    with b.at(23, 12.5, 0):                                                                   # a little case of things already baked
        b.box(pk(MINT), 0, 0, 0, 10, 6, 6, bev=.2, seg=1); b.box(cl('#ffffff'), 0, 0, 6, 9.6, 5.6, 6.4); b.box(pl(WHITE), 0, 0, 12.4, 10.2, 6.2, .5, bev=.15, seg=1); b.box(pl(WHITE), 0, 0, 9.1, 9.4, 5.4, .2)
        for k in range(4): b.lathe(pl(FROST[(k * 3 + 1) % 8]), -3.3 + k * 2.2, -.6, 6, [(.9, 0), (.9, 1), (1.05, 1.1), (.5, 1.9), (0, 2.2)], 10); b.ball(pl(RED), -3.3 + k * 2.2, -.6, 8.4, .26, sub=1)
        for k in range(3): b.cyl(pl(FROST[(k * 2 + 5) % 8]), -2.6 + k * 2.6, -.4, 9.3, 1.1, .9, seg=14); b.cyl(pl(WHITE), -2.6 + k * 2.6, -.4, 10.2, 1.12, .16, seg=14)
    plant(b, W / 2 - 4, D / 2 - 12, 0, 1.2, 'ball', PK, '#5fa052', WHITE); rug(b, 0, 6, 26, 10, '#fbf3e4', PK)
    beam(b, -7, WHITE); [pendant(b, x, -7, 6.4, PK, r=2.2, glow=10) for x in (-18, 18)]
    bunting(b, (-W / 2 + .6, D / 2 - .8, H - 3), (W / 2 - .6, D / 2 - .8, H - 3), 22, 2.2, (PK, WHITE, MINT, '#f6e08a'), size=2.2)
    b.done('room')
    put = lambda bb, name, x, y, z, **a: bb.done(name, (x, y, z), a)
    for k, c in enumerate(FROST[:6]):                                                          # six bowls of frosting, a spatula in each
        f = Build(); f.lathe(pl(WHITE), 0, 0, 0, [(.9, 0), (1.9, 1.4), (2, 1.4), (1.9, 1.2), (.8, .2), (0, .2)], 14); f.ball(pl(c), 0, 0, 1.2, 1.75, .42); f.ball(pl(shade(c, 1.2)), .3, -.2, 1.7, .8, .5, sub=2); f.tube(pk(WOODL), [(.6, .3, 1.6), (1.9, 1, 3.6)], .14, 4, joint=False)
        put(f, f'frost{k}', -24.5 + (k % 3) * 4.4, -9.6 + (k // 3) * 4.6, top, tap=f'frost{k}', tip='Frosting', hop=.5)
    for k, mix in enumerate(MIX):                                                              # four jars of sprinkles
        j = Build(); j.lathe(cl('#eef6f8'), 0, 0, 0, [(1.25, 0), (1.25, 2.9), (.95, 3.3), (.95, 3.6)], 12); j.cyl(pl(mix[0]), 0, 0, .1, 1.12, 2.4, seg=12); j.cyl(mt(GOLD), 0, 0, 3.6, 1.05, .5, seg=12)
        for i in range(10): a = i * 2.4; j.ball(pl(mix[i % 5]), math.cos(a) * 1.02, math.sin(a) * 1.02, .4 + (i % 5) * .45, .2, sub=1)
        put(j, f'mix{k}', 9.4 + k * 3.3, -4.4, top, tap=f'mix{k}', tip='Sprinkles', hop=.5)
    camera((0, -6, 15.4), ph=1.2, w=44, h=25, lim={'d': [.5, 1.6], 'th': .55, 'ph': [.8, 1.45]})
    light(bg='#ffe9ef', bg2='#f6d6de', sky='#ffffff', ground='#f0c8d0', fill=.74, sun='#fff3e2', key=1.1, lamps=.5)
