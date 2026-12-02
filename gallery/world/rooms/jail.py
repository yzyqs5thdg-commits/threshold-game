"""The jail: a booking wall and a cell with a sliding door, a camera for the mugshots, the charge sheet, and the guard."""
from roomkit import *

def build():
    random.seed(102); W, D, H = 58, 36, 32; begin(W, D, H); b = Build(); S1, S2, ir = '#9aa49e', '#6a746e', mt(IRON); cd = 10; cy = D / 2 - cd
    shell(b, st(S1), pv('#7c8480'), trim=S2, cap='#4a524e')
    # ---- the cell: a booking wall marked in feet and inches, a ledge, and the opening the bars slide across
    with on_wall(b, 'back', 0, 3.4):
        b.box(pl('#cfd3d2'), 0, -.15, 0, 27.6, .3, 23)
        for i, s in enumerate(("6'0\"", "5'8\"", "5'4\"", "5'0\"", "4'8\"")): z = 23 * (1 - (.1 + i * .17)); b.box(pl('#6a706e'), 0, -.32, z, 27.6, .06, .14); b.text(pl('#5a605e'), s, -11.6, -.36, z + .28, 1.15, .06, font='Fredoka-Bold')
    for sx in (-1, 1): b.box(st(S2), sx * 15.2, D / 2 - cd / 2, 0, 2.6, cd, 29, bev=.15, seg=1)
    b.box(st(S2), 0, cy + 1.3, 26.4, 33, 2.6, 2.6, bev=.15, seg=1); b.box(st(S2), 0, cy + 1.3, 0, 28, 2.2, 8.2); b.box(pk('#7a5c44'), 0, cy + 1.1, 8.2, 28.4, 3.2, .8, bev=.15, seg=1)
    b.box(mt(GREYD), 9, cy - .2, 25.8, 48, .5, .6); b.box(mt(GREYD), 9, cy - .2, 9, 48, .5, .3)
    sign(b, 'DEPT. OF TIPSY', 0, 27.25, y=cy - .1, size=1.25, col=WHITE, board=REDD, w=15, font='Fredoka-Bold', pad=.8, depth=.16)
    b.lathe(mt(SILVER), -11, cy + .6, 9, [(.55, 0), (.62, 1.4), (.66, 1.4)], 10); b.tube(mt(SILVER), [(-11.62, cy + .6, 9.4), (-12.2, cy + .6, 9.7), (-12.2, cy + .6, 10.2), (-11.64, cy + .6, 10.2)], .08, 4)
    mark('duo', 0, cy + 3.6, 8.7)
    # ---- the rest of the back wall: a barred window with the moon in it, days scratched into the stone
    with on_wall(b, 'back', 22.6, 15):
        b.box(st(S2), 0, -.25, -1, 10.6, .5, 10, bev=.12, seg=1); b.box(M('lit', '#2a3868'), 0, -.56, 0, 8.6, .1, 8); b.prism(M('lit', '#fff6d8'), arc(1.6, 5.2, 1.5, 0, TAU, 16)[:-1], -.66, .06); b.prism(M('lit', '#2a3868'), arc(2.3, 5.6, 1.3, 0, TAU, 16)[:-1], -.7, .05)
        for dx, dz in ((-3, 6.4), (-1.8, 2.4), (3.2, 2), (-3.4, 3.8), (.4, 6.9)): b.box(M('lit', '#fff3c0'), dx, -.66, dz, .2, .06, .2)
        for k in range(4): b.tube(ir, [(-3.2 + k * 2.13, -.9, 0), (-3.2 + k * 2.13, -.9, 8)], .2, 6, joint=False)
    with on_wall(b, 'back', -22.4, 14):
        for k in range(14): x = -3.6 + k * .5 + (k // 5) * .6; b.box(pl('#4a524e'), x, -.08, random.uniform(-.1, .1), .12, .06, 1.7) if k % 5 != 4 else b.prism(pl('#4a524e'), [(x - 2.2, 0), (x - 2.1, -.12), (x - .1, 1.6), (x - .2, 1.72)], -.14, .06)
    # ---- the charge sheet on its stand, the camera, the water cooler
    with b.at(-20.6, -7.4, 0, rz=.4):
        for sx in (-1, 1): b.tube(pk(WOODD), [(sx * 6.6, .5, 0), (sx * 5.6, 0, 21.6)], .3, 6, joint=False)
        b.tube(pk(WOODD), [(0, 3.4, 0), (0, .2, 19)], .26, 6, joint=False); b.box(pk(WOODD), 0, -.2, 5.4, 13.6, 1, .6, bev=.1, seg=1)
        with b.at(0, -.3, 13.7): picture(b, 'sheet', 15, 14.4, col='#8a5c38'); b.box(mt(GREY), 0, -.7, 7.2, 3.2, .3, 1, bev=.1, seg=1)
    mark('sheet', -20.6, -7.4, 13.7)
    with b.at(-25.4, 9.5, 0):                                                                 # a ball and chain, for show
        b.ball(pl(INK), 0, 0, 2.2, 2.3)
        for k in range(6):
            with b.at(2 + k * 1.15, .4 * (k % 2), .5, rx=PI / 2 * (k % 2)): b.torus(mt(GREYD), 0, 0, 0, .66, .17, 8, 4)
    with b.at(25, 11.5, 0):                                                                   # a bucket and mop
        b.lathe(mt(SILVER), 0, 0, 0, [(1.5, 0), (2, 3.6), (2.1, 3.6)], 12); b.tube(pk(WOODL), [(.6, 0, .4), (2.4, 1.4, 16)], .2, 5, joint=False); [b.tube(pl('#e8e4d8'), [(.6, 0, .6), (.6 + math.cos(k) * 1.2, math.sin(k) * 1.2, 0)], .14, 4, joint=False) for k in range(7)]
    with on_wall(b, 'left', -3, 0):                                                           # somebody lives in the skirting
        b.prism(pl('#1e2220'), arc(0, 0, 1.5, 0, PI, 10), -.5, .12); b.ball(pl('#b8ac9c'), -.2, -1.1, .5, .62, .8); b.ball(pl('#b8ac9c'), .3, -1.6, .8, .4); [b.ball(pl(PINK), .3 + sx * .3, -1.5, 1.2, .2, sub=1) for sx in (-1, 1)]; b.ball(pl(INK), .5, -1.96, .86, .07, sub=1)
        b.prism(pl('#f2c21c'), [(1.9, 0), (3.5, 0), (3.2, 1.1)], -2.6, 1.2)
    beam(b, -4, '#4a524e')
    pendant(b, 0, -4, 5.4, GREYD, lit='#e8f0ff', r=2.2, glow=12); pendant(b, -22, -4, 7.4, GREYD, lit='#e8f0ff', r=1.7, glow=8); pendant(b, 22, -4, 7.4, GREYD, lit='#e8f0ff', r=1.7, glow=8)
    stool(b, 20.5, -9.5, 7, col='#7a5c44', leg=WOODD, r=2.1); b.torus(mt(GOLD), 18.2, -10.6, 4.6, .62, .1, 12, 4); [b.box(mt(GOLD), 18.2 + k * .3, -10.6, 2.6, .16, .1, 1.6, rot=0) for k in (-1, 1)]
    b.done('room')
    put = lambda bb, name, x, y, z, **a: bb.done(name, (x, y, z), a)
    for part, sx in (('barsl', -1), ('barsr', 1)):                                            # the bars: two halves that part in the middle
        g = Build()
        for k in range(6): g.tube(ir, [(sx * (.9 + k * 2.6), 0, 0), (sx * (.9 + k * 2.6), 0, 16.6)], .34, 8, joint=False)
        for z in (1.4, 15.2): g.box(mt('#353b38'), sx * 7.3, 0, z, 14.6, .9, .9)
        if sx > 0: g.box(mt('#4c5450'), .9, -.5, 6.4, 2.8, .6, 3.6, bev=.12, seg=1); g.ball(pl(INK), .9, -.86, 8.6, .36, sub=1); g.box(pl(INK), .9, -.86, 7.3, .3, .1, 1.2)
        put(g, part, 0, cy - .2, 9.2)
    c = Build()                                                                               # the mugshot camera
    for a in (.5, 2.6, 4.7): c.tube(pk(WOODL), [(math.cos(a) * 3.4, math.sin(a) * 3.4, 0), (0, 0, 12)], .22, 5, joint=False)
    c.box(pl(INK), 0, 0, 12, 5, 3.6, 3.6, bev=.3, seg=1); c.box(pk(WOODD), 0, 0, 12, 5.2, 1, 3.8)
    with c.at(0, 1.8, 13.8, rx=-PI / 2): c.cyl(mt(SILVER), 0, 0, 0, 1.2, 1.5, seg=12); c.cyl(M('glassd', '#93bcd0'), 0, 0, 1.5, .95, .1, seg=12)
    c.lathe(mt(SILVER), -1.6, 0, 15.6, [(.2, 0), (.2, 1.4), (1.5, 2.6)], 10); c.ball(bu(WHITE), -1.6, .3, 18, .7); c.box(pl(RED), 1.6, -1.85, 14.4, .7, .12, .7)
    put(c, 'camera', 12.5, -9.5, 0, tap='mug', tip='Take the mugshot', hop=.6).rotation_euler = (0, 0, .28)
    w = Build(); w.box(pl(WHITE), 0, 0, 0, 4, 4, 8.6, bev=.25, seg=1); w.lathe(cl('#9ad0f0'), 0, 0, 8.6, [(.8, 0), (1.9, 1.1), (1.9, 6), (1.5, 6.6), (0, 6.6)], 12); w.cyl(pl('#58b4d8'), 0, 0, 9.6, 1.7, 3.6, seg=12); w.box(pl('#3f8ad0'), 0, -2.06, 6.6, .9, .2, .9); w.box(pl(GREYD), 0, -2.3, 4.6, 2.6, .8, .2)
    for k in range(4): w.lathe(pl(WHITE), 3.4, -.6, k * .34, [(.5, 0), (.75, 1.6)], 8)
    put(w, 'cooler', -24.5, 2, 0, tap='water', tip='Drink water', hop=.5)
    p = Build(); pigeon(p, 0, 0, 0, rz=.45, s=4.2, hat=NAVY)
    put(p, 'guard', 20.5, -9.5, 7, tap='guard', tip='The guard', bob=[.22, 1.6, 0], hop=1.6)
    camera((-1, 0, 14.6), ph=1.3, w=64, h=31, lim={'d': [.55, 1.5], 'th': .5})
    light(bg='#2c343c', bg2='#161b21', sky='#e6eef6', ground='#6a726e', fill=.6, sun='#eef4ff', key=.95, lamps=.8, tint='#f0f2f4')
