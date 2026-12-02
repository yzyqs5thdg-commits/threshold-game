"""The apartment: an empty flat to furnish. Every piece of furniture is its own object (parked out of sight until the
game's script, flat.js, brings it in), so it can be dragged about the floor, turned, and used by the two of them."""
from roomkit import *

WALL, FLOOR = '#f3e9d7', '#c9a06a'          # flat.js repaints these two by name

def piece(name, build, **note):
    b = Build(); build(b); b.done(name, (0, 0, -60), note or None)

def build():
    random.seed(140); W, D, H = 66, 44, 34; begin(W, D, H); b = Build()
    shell(b, sc(WALL), pk(FLOOR), trim=WHITE, cap='#e0d2ba')
    with on_wall(b, 'back', -8, 9):                                                            # the window, with the city in it
        win(b, 22, 17, sky='#bfe2f4', frame=WHITE, mull=(2, 1), curtain='#e8b4a0')
        for x, w, h, c in ((-8.5, 4, 9, '#8a9ab8'), (-4.6, 3.4, 13, '#a8b4cc'), (-1, 3.6, 7, '#7a8aa8'), (2.8, 4.2, 11, '#98a6c0'), (7.4, 3.6, 14.5, '#8494b2')): b.box(M('lit', c), x, -.12, 0, w, .06, h)
        b.cyl(M('lit', '#6a7a98'), -4.6, -.14, 13, .9, 1.4, seg=8); b.box(st(STONED), 0, -1.6, -3.4, 20, 2.4, 2.6, bev=.2, seg=1); [b.box(pl('#d8ccb8'), -9 + k * 1.2, -2.86, -3.2, .5, .1, 2.2) for k in range(16)]
    with on_wall(b, 'right', 6, 0): door_in(b, 9.5, 20, '#7a9a8a', frame=WHITE)
    for x in (-22, 0, 22): b.box(pl(WHITE), x, D / 2 - .3, H - 2.2, 1.2, .6, 2.2)
    beam(b, 4, '#e0d2ba'); pendant(b, 0, 4, 5.2, GOLD, r=2.4, glow=12)
    mark('j', -4, -14, 0); mark('f', 4, -14, 0)
    b.done('room')

    def sofa(b):
        c = '#e8a0a8'; b.box(pl(shade(c, .86)), 0, 0, 0, 17, 7.4, 3.4, bev=.4, seg=2); b.box(pl(c), 0, 2.6, 3, 17, 2.4, 6.2, bev=.8, seg=2)
        for sx in (-1, 1): b.box(pl(c), sx * 7.6, -.2, 2.6, 2.2, 7.2, 4.4, bev=.8, seg=2); b.box(pl(shade(c, 1.18)), sx * 3.5, -.9, 3.4, 6.6, 5, 1.6, bev=.6, seg=2); b.box(pl(('#f6e08a', '#bfe3f2')[sx > 0]), sx * 4.6, .9, 5, 3.4, 1.2, 3.2, rot=sx * .2, bev=.5, seg=2)
        for sx in (-1, 1): [b.cyl(pk(WOODD), sx * 7.4, sy * 2.8, -.9, .4, .9, seg=6) for sy in (-1, 1)]
    def bed(b):
        b.box(pk('#b98a5a'), 0, 0, 0, 13, 20, 3, bev=.25, seg=1); b.box(pk('#b98a5a'), 0, 9.6, 0, 13.6, 1.2, 9.6, bev=.4, seg=2); b.box(pl(WHITE), 0, -.2, 3, 12.2, 18.6, 2, bev=.6, seg=2)
        b.box(pl('#a8c8e0'), 0, -3.4, 4.4, 12.6, 12.4, 1.3, bev=.5, seg=2); b.box(pl(WHITE), 0, 2.4, 5.2, 12.6, 1.6, .5, bev=.2, seg=1); [b.box(pl('#fbf3e4'), sx * 3.2, 6.6, 5, 5, 3.4, 1.4, bev=.6, seg=2) for sx in (-1, 1)]
    def dining(b):
        table(b, 0, 0, 10, 10, 7.4, '#b98a5a'); chair(b, -7.2, 0, rz=-PI / 2, col='#b98a5a', seat='#7a9a8a'); chair(b, 7.2, 0, rz=PI / 2, col='#b98a5a', seat='#7a9a8a')
        for sx in (-1, 1): b.cyl(pl(WHITE), sx * 2.6, 0, 7.4, 1.5, .14, seg=14); b.lathe(pl('#f2c84a'), sx * 2.6, 0, 7.5, [(1.1, 0), (.7, .6), (0, .8)], 10)
        b.lathe(pl('#5a8ad0'), 0, 2.6, 7.4, [(.5, 0), (.7, 1.2), (.4, 1.6)], 8); [b.ball(pl(c), .3 * k - .3, 2.6, 9.6 + (k % 2) * .5, .45, sub=1) for k, c in enumerate((PINKH, YEL, WHITE))]
    def fridge(b):
        c = '#bfe3d8'; b.box(pl(c), 0, 0, 0, 8, 7, 18, bev=.6, seg=2); b.box(pl(shade(c, .9)), 0, -3.56, 11.6, 7.4, .1, .16); [b.box(mt(SILVER), 3, -3.8, z, .4, .5, h, bev=.12, seg=1) for z, h in ((12.6, 3.4), (5.6, 4.6))]
        for k, c2 in enumerate((RED, YEL, PINKH)): b.box(pl(c2), -2 + k * 1.6, -3.58, 14 + (k % 2), 1, .08, 1, rot=0)
    def shelf_(b):
        [b.box(pk('#8a5c38'), sx * 6.7, 0, 0, .6, 4.4, 20, bev=.1, seg=1) for sx in (-1, 1)]; b.box(pk('#8a5c38'), 0, 0, 19.4, 14, 4.4, .6, bev=.1, seg=1); b.box(pk('#8a5c38'), 0, 0, 0, 14, 4.4, 1); b.box(pl('#5a3c2a'), 0, 1.7, 1, 12.8, .3, 18.2)
        for j in range(4):
            b.box(pk('#8a5c38'), 0, -.3, 1 + j * 4.6, 13, 4, .4); x = -6.2
            if j != 1: books(b, x, -.4, 1.4 + j * 4.6, n=10 + j, lean=False)
            else: b.lathe(pl('#c8744a'), -3.6, -.6, 6, [(.8, 0), (1.1, 1.4)], 8); b.ball(lf(LEAF), -3.6, -.6, 8.4, 1.3); b.box(mt(GOLD), 2.6, -.6, 6, 2.4, .3, 3); b.ball(pl(PINKH), 5, -.6, 6.8, .8)
    def tv(b):
        b.box(pk('#8a5c38'), 0, 0, 0, 16, 5, 5, bev=.3, seg=1); [b.box(pl('#6b4428'), sx * 4, -2.56, .8, 6.6, .1, 3.4) for sx in (-1, 1)]; b.box(pl(INK), 0, .4, 5.6, 14, .8, 8.6, bev=.25, seg=1); b.box(M('lit', '#8fd0ee'), 0, -.06, 6.1, 13, .1, 7.6); b.box(pl(INK), 0, .4, 5, 4, 1.6, .6)
    def player(b):
        b.box(pk('#7a9a8a'), 0, 0, 0, 9, 5.6, 7.4, bev=.3, seg=1); [b.cyl(pk(WOODD), sx * 3.6, sy * 2, -1.2, .4, 1.2, seg=6) for sx in (-1, 1) for sy in (-1, 1)]
        b.box(pk('#b98a5a'), 0, 0, 7.4, 7, 5, 1, bev=.2, seg=1); b.cyl(pl(INK), -.8, 0, 8.4, 2.1, .16, seg=20); b.cyl(pl(RED), -.8, 0, 8.56, .7, .06, seg=12); b.tube(mt(SILVER), [(2.6, 1.6, 8.6), (2.4, 1.4, 9.2), (.4, -.6, 8.9)], .12, 5)
        b.lathe(mt(GOLD), 2.4, 1.8, 8.4, [(.3, 0), (.34, 2.6), (1, 4.2), (2.4, 5.6)], 12, a0=0)
    def chair_(b):
        c = '#f2c84a'; b.box(pl(shade(c, .88)), 0, 0, 0, 8, 7.4, 3.2, bev=.4, seg=2); b.box(pl(c), 0, 2.8, 2.8, 8, 2.2, 6.4, bev=.8, seg=2); [b.box(pl(c), sx * 3.4, -.2, 2.6, 1.8, 7, 3.8, bev=.7, seg=2) for sx in (-1, 1)]; b.box(pl(shade(c, 1.2)), 0, -.8, 3.2, 4.8, 5, 1.4, bev=.5, seg=2)
    def rug_(b): rug(b, 0, 0, 22, 22, '#f4d9c8', '#e8a0a8', round_=True); b.cyl(pl('#fbf3e4'), 0, 0, .17, 6.5, .04, seg=24)
    def lamp_(b):
        b.lathe(mt(GOLD), 0, 0, 0, [(2.2, 0), (2.2, .3), (.3, .7), (.24, 17)], 12); b.lathe(gw('#ffe2a0'), 0, 0, 16, [(3.4, 0), (2.2, 4.2), (2, 4.2), (3.2, 0)], 14); b.ball(gw('#fff3c8'), 0, 0, 17.6, .9, sub=1); b.fx('glow', 0, 0, 17.8, s=13)
    def plant_(b): plant(b, 0, 0, 0, 1.9, 'spiky', '#e8dcc6', '#4a8a58'); plant(b, 4.4, 1, 0, 1.1, 'ball', '#c8744a', '#5fa052', PINKH)
    def cat_(b):
        b.torus(pk('#b98a5a'), 0, 0, 1, 3.4, 1, 16, 6); b.cyl(pl('#f6e08a'), 0, 0, .1, 3.2, 1, seg=16)
        with b.at(0, .2, 1, s=2.3): cat(b, 0, 0, 0, '#e8a85a', rz=.4)
    for name, f, note in (('sofa', sofa, {}), ('bed', bed, {}), ('dining', dining, {}), ('fridge', fridge, {}), ('shelf', shelf_, {}), ('tv', tv, {}), ('player', player, {}), ('chair', chair_, {}), ('rug', rug_, {}), ('lamp', lamp_, {}), ('plant', plant_, {}), ('cat', cat_, {})):
        piece(name, f, **note)
    camera((0, -1, 12), ph=1.02, w=64, h=40, lim={'d': [.5, 1.5], 'th': .6, 'ph': [.7, 1.4]})
    light(bg='#f6ead8', bg2='#e6d6be', sky='#ffffff', ground='#c8b494', fill=.72, sun='#fff3e0', key=1.1, lamps=.45)
