"""The getaway: the long yard outside the cells at night. Three pigeons are on watch, each dozing on a stool under a lamp;
crates between them are somewhere to duck behind. The game's script (sneak.js) walks the two of them along it on tiptoe."""
from roomkit import *

GUARDS = (-26, 2, 30)                      # where the watch sits along the yard; sneak.js reads the same marks

def build():
    random.seed(150); W, D, H = 116, 30, 30; begin(W, D, H); b = Build(); S1, S2, ir = '#7c8792', '#5a646e', mt(IRON)
    shell(b, st(S1), pv('#6c7680'), trim=S2, cap='#3e464e', sides=(True, True))
    for k in range(9):                                                                        # barred windows along the wall, some with a light on
        x = -48 + k * 12
        with on_wall(b, 'back', x, 15): b.box(st(S2), 0, -.25, -1, 7.4, .5, 8.4, bev=.12, seg=1); b.box(M('lit', '#ffd98a') if k % 4 == 1 else pl('#1c2024'), 0, -.56, 0, 5.6, .1, 6.4); [b.tube(ir, [(-1.9 + j * 1.27, -.9, 0), (-1.9 + j * 1.27, -.9, 6.4)], .18, 6, joint=False) for j in range(4)]
    with on_wall(b, 'left', 0, 0): b.box(st(S2), 0, -.3, 0, 13, .6, 21, bev=.15, seg=1); [b.tube(ir, [(-4.8 + k * 1.6, -.9, .4), (-4.8 + k * 1.6, -.9, 19.6)], .28, 6, joint=False) for k in range(7)]; [b.box(mt('#353b38'), 0, -.9, z, 11.4, .8, .8) for z in (2, 17.6)]   # the cell they have just left, its door ajar
    with on_wall(b, 'right', 0, 0):                                                           # the way out, and the moon over it
        b.box(st(S2), 0, -.3, 0, 14, .6, 23, bev=.15, seg=1); b.box(M('lit', '#27325e'), 0, -.7, 0, 10, .1, 20); b.prism(M('lit', '#fff6d8'), arc(1.4, 14.5, 2.2, 0, TAU, 18)[:-1], -.8, .06); b.prism(M('lit', '#27325e'), arc(2.4, 15.1, 1.9, 0, TAU, 18)[:-1], -.84, .05)
        for dx, dz in ((-3.4, 16), (-1.6, 8.4), (3.6, 9.6), (-3.8, 5), (2.2, 18)): b.box(M('lit', '#fff3c0'), dx, -.8, dz, .26, .06, .26)
        b.box(M('lit', '#7fe0a0'), 0, -.8, 23.6, 5.4, .3, 1.7, bev=.1, seg=1)
    for k, gx in enumerate(GUARDS):
        with b.at(gx, 6, 0): stool(b, 0, 0, 7.4, col='#7a5c44', leg=WOODD, r=2.3); b.tube(ir, [(4.2, 3, 0), (4.2, 3, 17)], .22, 6, joint=False); b.tube(ir, [(4.2, 3, 17), (2.4, 2, 18.4), (1, 1.2, 17.6)], .18, 5); b.box(pk(WOODD), 6.4, -1, 0, .5, 3.4, 5.2, rot=.2); b.box(M('check', YEL), 6.2, -1.1, 5.2, 2.2, 4, .4, rot=.2)
        mark(f'g{k}', gx, 6, 7.4); mark(f'lamp{k}', gx + 1, 7.2, 16.4)
    for x, kind in ((-41, 0), (-12, 1), (16, 0), (43, 1)):                                    # somewhere to duck behind
        with b.at(x, -1.5, 0, s=3.1):
            if kind == 0: crate(b, 0, 0, 0, 2.2, .1); crate(b, .3, .2, 2.2, 1.7, .5, col=WOOD); crate(b, 2.2, .4, 0, 1.8, -.2, col=WOOD)
            else: barrel(b, 0, 0, 0, 1.2, 2.9); barrel(b, 2.2, .8, 0, 1.1, 2.7, col=WOODD); crate(b, -2, .6, 0, 1.8, .3)
    b.cyl(pl('#3a3c42'), 22.5, -7, 0, 1.2, .08, seg=12); b.lathe(mt(SILVER), -19, -8.4, 0, [(.7, 0), (.8, 1.8), (.84, 1.8)], 10)                 # a drain cover, a tin mug somebody left
    for x in (-34, 9, 38): b.box(pl('#4a525a'), x, D / 2 - .3, 4, 5, .16, 6.4); b.text(pl(REDD), 'WANTED', x, D / 2 - .42, 9, .86, .08, font='Fredoka-Bold'); b.ball(pl(INK), x, D / 2 - .4, 7.4, .9, sy=.2, sub=1); b.prism(pl(INK), [(x - 1.5, 4.6), (x + 1.5, 4.6), (x + 1, 6.2), (x - 1, 6.2)], D / 2 - .46, .06)
    mark('start', -50, -4, 0); mark('end', 50, -4, 0)
    for k, x in enumerate((-41, -12, 16, 43)): mark(f'hide{k}', x, -4, 0)
    b.done('room')
    for k, gx in enumerate(GUARDS):
        g = Build(); pigeon(g, 0, 0, 0, rz=0, s=4, hat=NAVY, col=('#8a94a6', '#9aa0b2', '#7d8798')[k]); g.done(f'guard{k}', (gx, 6, 7.4), {'bob': [.2, 1.5, k * 1.3]})
        l = Build(); l.frustum(gw('#ffe2a0'), 0, 0, -2.2, 1.4, 1.4, 2, 2, 2); l.frustum(ir, 0, 0, -.2, 2.4, 2.4, .9, .2, .2); l.fx('glow', 0, 0, -1.2, s=14); l.done(f'lantern{k}', (gx + 1, 7.2, 17.4))
    camera((-40, -3, 11), ph=1.22, w=50, h=27, lim={'d': [.6, 1.4], 'th': .3, 'ph': [.95, 1.45]})
    light(bg='#1c2440', bg2='#0e1226', sky='#aab8e6', ground='#3a4252', fill=.55, sun='#b8c8ff', key=.75, lamps=1, tint='#d4dcf0')
