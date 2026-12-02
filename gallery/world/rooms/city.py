"""The subway: one car, opened along its near side like a doll's house, standing on its wheels. The two of them sit on the long
orange bench under the windows; the route map and the sign are over their heads. Everything outside the windows is moved past by
the page: each station is this file's 'station' (a tiled platform wall) or, for the last stop, 'deck' (a platform in the open air)."""
from roomkit import *

def build():
    random.seed(110); W, D, H = 72, 22, 31; begin(W, D, H); b = Build(); F = 3.4; ST, STD, STL, OR = '#bfc3ca', '#8f949c', '#d9dce2', '#e8791c'
    yw, w0, w1 = D / 2, 9.6, 22.6                                                  # the far wall; the windows run from w0 to w1 above the floor
    # ---- under the car: the frame, two bogies, the rails it stands on
    b.box(mt('#5a5f68'), 0, 0, 1.5, W - 3, D - 3, .8); b.box(pl('#2a2c33'), 0, 0, F - 1.1, W + 1, D + 1, 1.1, bev=.2, seg=1)
    for sx in (-1, 1):
        b.box(mt('#44484f'), sx * 23, 0, .9, 13, D - 5, 1.2, bev=.2, seg=1)
        for dx in (-3.6, 3.6):
            for sy in (-1, 1):
                with b.at(sx * 23 + dx, sy * (D / 2 - 2.2), 1.5, rx=PI / 2): b.cyl(mt('#3a3d44'), 0, 0, -.5, 1.5, 1, seg=16); b.cyl(mt(STL), 0, 0, -.62, .55, 1.24, seg=10)
    for sy in (-1, 1): b.box(mt('#6a6f78'), 0, sy * (D / 2 - 2.2), 0, 132, .5, .32)
    for k in range(19): b.box(pk('#5a4a3c'), -63 + k * 7, 0, -.14, 1.6, D - 1, .18)
    with b.at(0, 0, F):
        # ---- floor, the far wall round its three windows, the two end walls with their doors
        b.box(pl('#33353d'), 0, 0, -.1, W, D, .14); b.box(pl('#f2cf2c'), 0, -D / 2 + .5, .04, W, .7, .04)
        b.box(pl(ST), 0, yw - .5, 0, W, 1, w0); b.box(pl(ST), 0, yw - .5, w1, W, 1, H - F - w1 - 2.4)
        for x0, x1 in ((-W / 2, -30), (-12.2, -9.6), (9.6, 12.2), (30, W / 2)): b.box(pl(ST), (x0 + x1) / 2, yw - .5, w0, x1 - x0, 1, w1 - w0)
        for x0, x1 in ((-30, -12.2), (-9.6, 9.6), (12.2, 30)):
            for z in (w0 - .3, w1): b.box(mt(STD), (x0 + x1) / 2, yw - .62, z, x1 - x0 + .6, 1.3, .3)
            for x in (x0, x1): b.box(mt(STD), x, yw - .62, w0, .3, 1.3, w1 - w0)
        b.box(mt(STD), 0, yw - .5, H - F - 2.4, W + .4, 1.3, .4)
        for sx in (-1, 1):
            b.box(pl(ST), sx * (W / 2 + .5), 0, 0, 1, D, H - F - 2.4); b.box(mt(STD), sx * (W / 2 + .5), 0, H - F - 2.4, 1.3, D + .3, .4)
            b.box(pl('#a9aeb6'), sx * (W / 2 - .08), 1, .2, .16, 8, 21); b.box(M('lit', '#1a1c24'), sx * (W / 2 - .2), 1, 11, .1, 5, 7.4); b.box(mt(STL), sx * (W / 2 - .3), -2.2, 9.6, .3, .4, 2.2)
        # ---- the bench, with a steel foot and yellow seams
        b.box(pl(OR), 0, yw - 3, 4.2, 60, 4.4, 1, bev=.34, seg=2); b.box(pl(OR), 0, yw - 1.3, 5, 60, .9, 4.5, bev=.34, seg=2); b.box(mt(STD), 0, yw - 2.6, 0, 59, 3.2, 4.2)
        for k in range(9): b.box(pl('#f2b02c'), -30 + k * 7.5, yw - 3, 4.22, .14, 4.44, 1.02); b.box(pl('#f2b02c'), -30 + k * 7.5, yw - 1.32, 5.2, .14, .94, 4.32)
        mark('pair', -14, yw - 5.4, 0, b); mark('seat', 0, yw - 3, 5.2, b)
        # ---- the route map and the sign over the windows
        with b.at(0, yw - 1.0, w1 + 2.3): picture(b, 'map', 62, 3.1, col=STD, edge=.26)
        b.box(pl('#17161a'), 0, yw - .8, H - F - 1.9, 25, 1.7, 3.4, bev=.3, seg=1)
        with b.at(0, yw - 1.66, H - F - .2): picture(b, 'led', 23, 2.3, col='#17161a', edge=.2)
        mark('map', 0, yw - 1.3, w1 + 2.3, b)
        # ---- poles, and the rail the straps hang from
        for x, y in ((-34, -8.6), (-7, -6.4), (34, -8.6)): b.tube(mt(STL), [(x, y, 0), (x, y, H - F - 2.2)], .34, 10, joint=False); b.cyl(mt(STD), x, y, 0, .7, .2, seg=10)
        b.tube(mt(STL), [(-34, -6.4, 24.4), (34, -6.4, 24.4)], .24, 8, joint=False)
        for x in (-34, 34): b.tube(mt(STL), [(x, -8.6, 24.4), (x, -6.4, 24.4)], .2, 6, joint=False)
        b.tube(mt(STL), [(-7, -6.4, 24.4), (-7, -6.4, 24.6)], .3, 6, joint=False)
        mark('moth', 0, 3, 8.6, b); mark('floor', 0, 0, 0, b)
    b.done('room')
    s = Build()
    for k in range(7):
        x = -27 + k * 9 + (2.5 if k > 2 else 0); s.tube(pl('#2a2c33'), [(x, 0, 0), (x, 0, -1.3)], .12, 4, joint=False)
        with s.at(x, 0, -2.1, rx=PI / 2): s.torus(pl('#2a2c33'), 0, 0, 0, .8, .15, 12, 4)
    s.done('straps', (0, -6.4, F + 24.2), {'swing': [AX['x'], .12, 3.1, 0, 0]})
    # ---- a station: the platform, its yellow edge, the tiled wall and two green columns (the page adds the name and the posters)
    py, pd, ph = yw + 1.2, 8, 25                                                   # the platform runs from py back to the wall at py + pd
    t = Build(); t.box(pl('#9a9ea8'), 0, py + pd / 2, F - 4, 104, pd, 4); t.box(pl('#f2cf2c'), 0, py + .6, F, 104, 1.1, .06); t.box(pl('#efe9da'), 0, py + pd + .5, F, 104, 1, ph)
    for k in range(1, 18): t.box(pl('#cfc6b2'), 0, py + pd - .02, F + k * 1.4, 104, .04, .07)
    for k in range(47): t.box(pl('#cfc6b2'), -50.6 + k * 2.2, py + pd - .02, F, .07, .04, ph)
    for sx in (-1, 1): t.box(pl('#3d5a4c'), sx * 33.6, py + pd - .6, F, 1.1, 1.1, ph); t.box(pl('#4f7462'), sx * 33.6 - .4, py + pd - 1.18, F, .3, .06, ph)
    t.done('station')
    # ---- the last stop, above ground: a deck with a railing and nothing behind it but the night
    e = Build(); e.box(pl('#7d828c'), 0, py + pd / 2, F - 4, 104, pd, 4); e.box(pl('#f2cf2c'), 0, py + .6, F, 104, 1.1, .06)
    for k in range(27): e.tube(mt('#2c3a36'), [(-52 + k * 4, py + pd - .4, F), (-52 + k * 4, py + pd - .4, F + 5.4)], .14, 5, joint=False)
    for z in (2.6, 5.4): e.tube(mt('#2c3a36'), [(-52, py + pd - .4, F + z), (52, py + pd - .4, F + z)], .16, 5, joint=False)
    for sx in (-1, 1): lamp(e, sx * 40, py + pd - 1.4, F, h=15, col='#2c3a36', style='globe', light='#ffe2a0')
    e.done('deck')
    mark('wall', 0, py + pd, F); mark('tunnel', 0, py + pd + 2.4, F)
    camera((0, 0, F + 11.6), ph=1.38, w=76, h=31, lim={'d': [.55, 1.5], 'th': .34, 'ph': [1.12, 1.5]})
    light(bg='#14151c', bg2='#0c0d12', sky='#f2f4f8', ground='#8a8e98', fill=.74, sun='#fff6e6', key=.8, lamps=.9, tint='#f4f2f0')
