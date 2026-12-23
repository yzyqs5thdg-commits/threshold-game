"""The eighteen places on the map, each modelled from the shapes in kit.py. A place is one object named place_<id>
standing at its spot, plus any parts that move on their own (place_<id>_<part>) with a note of how they move."""
from kit import *
import kit

POS, TOP, RADII = {}, 5.6, {}         # where each place stands (set by the exporter), ground level, and how wide a berth walkers give it

def put(b, pid, part=None, at=(0, 0, 0), anim=None):
    return b.done(f'place_{pid}' + (f'_{part}' if part else ''), (POS[pid][0] + at[0], POS[pid][1] + at[1], TOP + at[2]), anim)

# ------------------------------------------------------------------ the front door: a brownstone with a stoop
def frontdoor():
    random.seed(1); b = Build(); fy = -5.5; RADII['frontdoor'] = 19
    b.poly(pv('#d8d2c4'), rrect(31, 28, 3), 0, .5)
    b.box(br(BRICK), 0, 2, .5, 24, 15, 34, bev=.25, seg=1); b.box(st(STONED), 0, 2, .5, 24.5, 15.5, 4.4, bev=.2, seg=1)
    b.box(pl(CREAM), 0, 2, 34.5, 25.4, 16.4, 1.1, bev=.2, seg=1); b.box(pl(CREAM), 0, 2, 35.6, 26.6, 17.6, .7, bev=.2, seg=1); b.box(br(shade(BRICK, .85)), 0, 2, 36.3, 23.4, 14.4, 1.3)
    for i in range(12): b.box(pl(CREAM), -11.5 + i * 2.09, fy - .75, 33.5, .9, .8, 1)
    # the stoop, its railings, and the doorway
    steps(b, st(STONE), -5.5, fy - 7.2, .5, 7.4, 5, rise=.94, run=1.2); b.box(st(STONE), -5.5, fy - .6, .5, 7.4, 1.2, 4.7)
    for sx in (-1, 1):
        x = -5.5 + sx * 3.95; b.box(st(STONED), x, fy - 6.9, .5, 1, 1, 2.6, bev=.1, seg=1); b.ball(st(STONED), x, fy - 6.9, 3.55, .55, sub=1)
        b.tube(mt(IRON), [(x, fy - 6.9, 3.2), (x, fy - .5, 8), (x, fy - .5, 5.2)], .12, 5)
        for k in range(1, 5): b.tube(mt(IRON), [(x, fy - 6.9 + k * 1.28, .5 + .94 * (k + 1)), (x, fy - 6.9 + k * 1.28, 3.2 + .96 * k)], .06, 4, joint=False)
    b.box(pl('#3a2420'), -5.5, fy + .25, 5.2, 5, .3, 9.2); b.box(gw('#ffcf8a'), -5.5, fy + .15, 5.2, 3.8, .2, 8.4)
    for sx in (-1, 1): b.box(pl(CREAM), -5.5 + sx * 3.15, fy - .3, 5.2, 1, .8, 10.6, bev=.12, seg=1); b.frustum(gw('#ffe9a6'), -5.5 + sx * 4.6, fy - .5, 10.2, .5, .5, 1, .8, .8); b.frustum(mt(IRON), -5.5 + sx * 4.6, fy - .5, 11.2, 1, 1, .4, .1, .1); b.fx('glow', -5.5 + sx * 4.6, fy - .7, 10.7, s=5)
    b.box(PANES[0], -5.5, fy - .1, 14.5, 5, .2, 1.2); b.box(pl(CREAM), -5.5, fy - .45, 15.8, 8.4, 1.1, 1, bev=.15, seg=1); b.prism(pl(CREAM), [(-4.4, 16.8), (4.4, 16.8), (0, 18.9)], fy - .9, .9)
    b.box(pl(RED), -5.5, fy - .75, 5.2, 3, 1.2, .08); b.box(pk('#c9a678'), -3.4, fy - .6, 5.2, 1.2, .9, .8); b.box(pk('#b8935e'), -3.5, fy - .6, 6, .8, .7, .5, rot=.3)    # the doormat, and two parcels left on the step
    b.box(mt(SILVER), -1.5, fy - .12, 8.6, .9, .2, 1.7, bev=.06, seg=1); b.ball(pl(INK), -1.5, fy - .25, 9.8, .22, sub=1); b.ball(bu('#ff4a3a'), -1.5, fy - .25, 9.2, .1, sub=1)
    # the bay window and everything else on the front
    b.frustum(pl(CREAM), 5.8, fy - .6, 4.6, 7, 1.2, 1.2, 9.6, 2.4, oy=-.6); b.box(pl(CREAM), 5.8, fy - 1.2, 5.8, 9.6, 2.4, 9, bev=.18, seg=1); b.frustum(mt('#6a9a8a'), 5.8, fy - 1.2, 14.8, 10, 2.8, 1.4, 8, .8, oy=.9)
    for dx in (-3.1, 0, 3.1): window(b, 5.8 + dx, 7.2, 2.2, 6.2, y=fy - 2.4, frame=CREAM, mull=(0, 1), sill=False)
    window(b, 5.8, 1.6, 4.4, 1.9, y=fy - .25, mull=(3, 0), frame=STONED, sill=False, pane=PANES[-1])
    for z, h in ((19, 6.4), (27, 5.4)):
        for x in (-7.2, 0, 7.2): window(b, x, z, 4, h, y=fy, lintel=STONE, mull=(1, 1), box=(PINKH, WHITE, YEL) if (x, z) in ((-7.2, 19), (7.2, 19)) else None)
    b.box(mt(SILVER), 0, fy - .9, 27, 2.8, 1.5, 1.6, bev=.1, seg=1); [b.box(pl(GREYD), 0, fy - 1.68, 27.3 + k * .35, 2.2, .06, .14) for k in range(3)]
    cat(b, 4.6, fy - 1.3, 16.1, '#e8a85a', rz=.3); pigeon(b, -9, fy - .5, 36.3, rz=.4); pigeon(b, -7.4, fy - .4, 36.3, rz=-.5, col='#b8bcc8')
    for k in range(16): b.ball(lf(random.choice((LEAF, '#4a8a48', '#6aae58'))), 11.2 + random.uniform(-.7, .9), fy - .15, 5 + k * 1.35 + random.uniform(-.4, .4), random.uniform(.7, 1.1), sub=1, sy=.35)
    for wall, rz in ((12, PI / 2), (-12, -PI / 2)):
        with b.at(wall, 2, 0, rz=rz):
            for z in (9, 19, 27): [window(b, x, z, 3.4, 5.6, lintel=STONE) for x in (-3.6, 3.6)]
    with b.at(0, 9.5, 0, rz=PI): [window(b, x, z, 3.6, 5.6, lintel=STONE) for z in (9, 19, 27) for x in (-7, 0, 7)]
    # the roof, and the street outside
    chimney(b, -8, 6, 36.3, 4.2, w=2.4); chimney(b, 8.5, 6.5, 36.3, 3.2, w=2, smoke=False); b.box(mt(GREY), 2, 4, 36.3, 3.4, 2.6, 1.8, bev=.15, seg=1); b.tube(mt(SILVER), [(4.5, 0, 36.3), (4.5, 0, 41)], .08, 4, joint=False); [b.tube(mt(SILVER), [(3.6, 0, 39.4 + k * .7), (5.4, 0, 39.4 + k * .7)], .05, 3, joint=False) for k in range(3)]
    bin(b, 13.3, fy - 2.2, .5); bin(b, 13.6, fy - 4.3, .5, col=GREYD); bike(b, 4.8, fy - 4.4, .5, rz=.12, col=TEAL, basket=True)
    pot(b, -11.2, fy - 6.8, .5, 1, plant='topiary'); pot(b, .2, fy - 6.8, .5, 1, plant='topiary'); pot(b, -11.6, fy - 2.6, .5, .8, col='#5a7a9a', flower=PINKH)
    tree(b, 10.5, fy - 9.2, .5, 1.05, leaf='#f4b0c8'); fence(b, [(8.9, -16.3), (12.1, -16.3), (12.1, -13.1), (8.9, -13.1), (8.9, -16.3)], 1.2, IRON, .8, 'iron')
    lamp(b, -13.2, -17, .5, 10, style='hook', rz=.3); hydrant(b, 14, -15, .5); mailbox(b, -13.4, -10.5, .5, rz=PI / 2)
    put(b, 'frontdoor')
    d = Build(); d.box(pl(RED), 2.5, 0, 0, 5, .42, 9.2, bev=.1, seg=1)
    for z, h in ((.6, 3.6), (4.8, 3.6)): [d.box(pl(shade(RED, .8)), 2.5 + sx * 1.1, -.24, z, 1.6, .08, h) for sx in (-1, 1)]
    d.ball(mt(GOLD), 4.3, -.36, 4.3, .28, sub=1); d.box(mt(GOLD), 2.5, -.26, 4.2, 1.5, .08, .3)
    with d.at(2.5, -.34, 7, rx=PI / 2): d.torus(lf('#3f8a48'), 0, 0, 0, 1, .3, 12, 5)
    d.ball(pl(RED), 2.5, -.6, 6, .28, sub=1); [d.ball(pl(RED), 2.5 + sx * .35, -.56, 5.8, .22, sub=1) for sx in (-1, 1)]
    put(d, 'frontdoor', 'door', (-8, fy - .3, 5.2), {'open': [AX['z'], -1.3]})

# ------------------------------------------------------------------ the rooftop: wine and take-out above the street
def rooftop():
    random.seed(2); b = Build(); fy = -7; RADII['rooftop'] = 17
    b.poly(pv('#d8d2c4'), rrect(28, 25, 3), 0, .5)
    b.box(br('#9a5040'), 0, 1.5, .5, 21, 17, 27, bev=.25, seg=1); b.box(st(STONED), 0, 1.5, .5, 21.5, 17.5, 1.6, bev=.15, seg=1)
    door(b, -6.2, .5, 4, 8, GREEND, y=fy, glass=.45, step=STONE); window(b, 3.6, 2.8, 9, 5.2, y=fy, mull=(2, 0), frame=GREEND); awning(b, 3.6, 9.9, 10.4, y=fy, cols=(GREEND, CREAM), out=3)
    for z in (12.6, 20.2):
        for x in (-6.5, 0, 6.5): window(b, x, z, 3.6, 4.8, y=fy, lintel=STONE, box=(PINKH, WHITE) if (x, z) == (6.5, 12.6) else None)
    for wall, rz in ((10.5, PI / 2), (-10.5, -PI / 2)):
        with b.at(wall, 1.5, 0, rz=rz): [window(b, x, z, 3.2, 4.8, lintel=STONE) for z in (5, 12.6, 20.2) for x in (-4, 4)]
    with b.at(0, 10, 0, rz=PI): [window(b, x, z, 3.4, 4.8, lintel=STONE) for z in (5, 12.6, 20.2) for x in (-6, 0, 6)]
    m = mt(IRON)                                                                             # the fire escape
    for z in (11.2, 18.8):
        b.box(m, 0, fy - 1.5, z, 17.4, 2.5, .16)
        for h, r in ((2.2, .09), (1.1, .06)): b.tube(m, [(-8.6, fy - .2, z + h), (-8.6, fy - 2.7, z + h), (8.6, fy - 2.7, z + h), (8.6, fy - .2, z + h)], r, 4)
        for k in range(11): b.tube(m, [(-8.6 + k * 1.72, fy - 2.7, z + .1), (-8.6 + k * 1.72, fy - 2.7, z + 2.2)], .05, 4, joint=False)
    for y in (fy - .9, fy - 2.1): b.tube(m, [(-4, y, 11.3), (3.2, y, 18.9)], .08, 4, joint=False); b.tube(m, [(-7.6, y, 11.2), (-7.6, y, 4.6)], .07, 4, joint=False)
    for k in range(1, 8): t = k / 8; b.tube(m, [(-4 + 7.2 * t, fy - .9, 11.3 + 7.6 * t), (-4 + 7.2 * t, fy - 2.1, 11.3 + 7.6 * t)], .06, 4, joint=False)
    for k in range(7): b.tube(m, [(-7.6, fy - .9, 5 + k * .95), (-7.6, fy - 2.1, 5 + k * .95)], .05, 4, joint=False)
    b.box(pl(CREAM), 0, 1.5, 27.5, 22.4, 18.4, .9, bev=.2, seg=1); z0 = 28.6
    for x, y, w, d in ((0, fy + .4, 21, .8), (0, 9.6, 21, .8), (-10.1, 1.5, .8, 16.4), (10.1, 1.5, .8, 16.4)): b.box(br('#9a5040'), x, y, 28.4, w, d, 2.1); b.box(st(STONED), x, y, 30.5, w + .3, d + .3, .3)
    b.box(pv('#a8a49c'), 0, 1.5, 28.4, 19.4, 15.6, .2)
    with b.at(-5.4, 5.4, z0):                                                                # the water tower
        for a in (.8, 2.35, 3.9, 5.5): b.tube(m, [(math.cos(a) * 2.9, math.sin(a) * 2.9, 0), (math.cos(a) * 2.3, math.sin(a) * 2.3, 4.6)], .16, 5, joint=False)
        b.tube(m, [(2.05, 2.05, 2), (-2.05, 2.05, 2), (-2.05, -2.05, 2), (2.05, -2.05, 2), (2.05, 2.05, 2)], .08, 4); b.cyl(pk(WOODD), 0, 0, 4.6, 3.5, .35, seg=14); b.cyl(pk('#9a6a44'), 0, 0, 4.95, 3.2, 5.6, seg=16)
        for k in range(3): b.torus(m, 0, 0, 5.8 + k * 1.9, 3.24, .09, 16, 4)
        b.lathe(M('shingle', '#5a4a44'), 0, 0, 10.55, [(3.6, 0), (1.6, 1.7), (0, 2.8)], 16); b.ball(mt(GOLD), 0, 0, 13.5, .3, sub=1)
        for sy in (-.45, .45): b.tube(m, [(3.3, sy, 0), (3.3, sy, 10.4)], .06, 4, joint=False)
        for k in range(10): b.tube(m, [(3.3, -.45, .6 + k), (3.3, .45, .6 + k)], .05, 3, joint=False)
    b.box(br(BRICK), 6.6, 6.6, z0, 5.2, 5, 5, bev=.15, seg=1); b.box(pl(CREAM), 6.6, 6.6, z0 + 5, 5.8, 5.6, .4, bev=.1, seg=1); door(b, 6.6, z0, 2.3, 3.9, '#5a7a9a', y=4.1, panels=1); b.frustum(gw('#ffe9a6'), 6.6, 3.8, z0 + 4.2, .9, .5, .5, .5, .3); b.fx('glow', 6.6, 3.6, z0 + 4.3, s=5)
    for x, y in ((-9.3, -5.6), (9.3, -5.6)): b.tube(m, [(x, y, z0 + 1.9), (x, y, z0 + 7)], .1, 5, joint=False); b.ball(mt(GOLD), x, y, z0 + 7.1, .18, sub=1)
    lights(b, (-9.3, -5.6, z0 + 7), (9.3, -5.6, z0 + 7), 11, 1.1); lights(b, (-9.3, -5.6, z0 + 7), (-5.4, 5.4, z0 + 12), 8, 1); lights(b, (9.3, -5.6, z0 + 7), (6.6, 4.4, z0 + 5.6), 7, .8); lights(b, (-5.4, 5.4, z0 + 12), (6.6, 6.6, z0 + 5.6), 8, 1.4)
    b.box(M('check', '#d8584a'), 1.4, -2, z0, 9, 6, .12, rot=.06); b.ball(pl(PINK), -2.2, -3.6, z0 + .5, 1, .5, sub=2); b.ball(pl(TEALL), 5, -3.9, z0 + .5, 1, .5, sub=2); b.box(pk(WOODL), 1.4, -1.2, z0 + .1, 3.6, 2.4, 1.2, bev=.08, seg=1)
    for x, c in ((.3, RED), (1.5, WHITE)):                                                  # take-out boxes, chopsticks, two bottles and a cork
        b.frustum(pl(WHITE), x, -.6, z0 + 1.3, .8, .7, 1, 1.1, 1); b.box(pl(c), x, -.96, z0 + 1.6, .5, .05, .4); b.tube(pk(WOODL), [(x - .2, -.5, z0 + 2.2), (x + .5, -.2, z0 + 3.2)], .05, 3, joint=False)
    bottle(b, 2.7, -.5, z0 + 1.3, '#2a3a2a', 2.6, .42, REDD, label=CREAM); bottle(b, -.4, -1.9, z0 + 1.3, '#d98a3a', 2.6, .42, GOLD, label=WHITE)
    with b.at(3, -2, z0 + 1.6, ry=PI / 2, rz=.5): b.cyl(pl('#c9a678'), 0, 0, -.4, .3, .8, seg=8)
    for x, y, c in ((-8.6, 0, PINKH), (-8.6, 2.6, None), (8.7, -1.5, YEL)): pot(b, x, y, z0, .8, flower=c)
    b.box(mt(GREY), 7, -3.4, z0, 2.6, 2, 1.6, bev=.12, seg=1); b.cyl(pl(GREYD), 7, -3.4, z0 + 1.6, .8, .1, seg=10); b.tube(mt(SILVER), [(1, 8, z0), (1, 8, z0 + 2.6)], .3, 6, joint=False); b.lathe(mt(SILVER), 1, 8, z0 + 2.6, [(.7, 0), (.2, .5)], 8)
    pigeon(b, -2, fy + .4, 30.8, rz=.3); pigeon(b, 0, fy + .4, 30.8, rz=-.6, col='#b8bcc8'); pigeon(b, 9.9, 4, 30.8, rz=PI / 2)
    pot(b, -9.5, fy - 2.2, .5, 1, plant='cone'); bench(b, 3.6, fy - 3.4, .5, col=WOOD); lamp(b, -12, -9.5, .5, 9.5); bin(b, 11.5, fy - 2.5, .5)
    put(b, 'rooftop')
    for part, x, wine, lean in (('red', 2.2, '#8e1a2a', -1), ('orange', .6, '#e8963a', 1)):
        g = Build(); wineglass(g, 0, 0, 0, wine, 2.4, .66); put(g, 'rooftop', part, (x, -2.2, z0 + 1.3), {'lift': ax3((lean * .42, 0, 1.5)), 'open': [AX['y'], lean * .38]})

# ------------------------------------------------------------------ the Maggi kitchen: a cottage with a bowl of noodles on the roof
def kitchen():
    random.seed(3); b = Build(); fy = -6; RADII['kitchen'] = 19
    b.poly(pv('#dcd4c0'), rrect(34, 29, 3), 0, .5)
    b.box(sc(CREAM), 0, 2.5, .5, 24, 17, 12.5, bev=.3, seg=1); b.box(st(STONED), 0, 2.5, .5, 24.5, 17.5, 1.8, bev=.15, seg=1); b.gable(ti(RED), sc(CREAM), 0, 2.5, 13, 24, 17, 8.5, over=1.5, ridge='x')
    window(b, -4.6, 4.2, 11, 5.6, y=fy, frame=WOODD, mull=(2, 0), sill=False); awning(b, -4.6, 11, 12.6, y=fy, cols=(YEL, RED), out=3.3, drop=1.3)
    b.box(pk(WOOD), -4.6, fy - 1.1, 3.4, 12.4, 2.4, .4, bev=.1, seg=1)
    for sx in (-1, 1): b.tube(pk(WOODD), [(-4.6 + sx * 5.6, fy, 1.8), (-4.6 + sx * 5.6, fy - 2, 3.4)], .14, 4, joint=False)
    cz = 3.8                                                                                 # what is out on the counter
    b.lathe(mt(SILVER), -8, fy - 1.2, cz, [(1.1, 0), (1.25, .2), (1.25, 1.5), (1.35, 1.6)], 12); b.ball(pl('#f2c84a'), -8, fy - 1.2, cz + 1.45, 1.15, .5); [b.tube(mt(SILVER), [(-8 + sx * 1.25, fy - 1.2, cz + 1.2), (-8 + sx * 1.8, fy - 1.2, cz + 1.2)], .1, 4, joint=False) for sx in (-1, 1)]
    for k in range(5): b.ball(lf('#4f9a50'), -8 + random.uniform(-.7, .7), fy - 1.2 + random.uniform(-.6, .6), cz + 1.95, .13, sub=1)
    b.lathe(cl('#f0a090'), -5.4, fy - 1.3, cz, [(.5, 0), (.5, 1.1), (.4, 1.25)], 8); b.cyl(pl('#c8322a'), -5.4, fy - 1.3, cz + .05, .44, .95, seg=8); b.cyl(mt(GOLD), -5.4, fy - 1.3, cz + 1.25, .46, .2, seg=8)
    b.prism(pl('#f6c444'), [(-4.2, cz), (-2.4, cz), (-4.2, cz + 1.1)], fy - 1.9, 1.2); [b.ball(pl('#e0a030'), x, fy - 1.92, z, .14, sub=1) for x, z in ((-3.9, cz + .35), (-3.3, cz + .25), (-3.9, cz + .75))]
    for k in range(5): b.tube(lf('#4f9a50'), [(-1.6 + k * .14, fy - 1.9, cz + .1), (-.2 + k * .1, fy - .9 + k * .08, cz + .12)], .09, 4, joint=False); b.ball(pl(WHITE), -1.6 + k * .14, fy - 1.9, cz + .1, .11, sub=1)
    b.box(pl(WHITE), -6.6, fy - .5, cz, .7, .7, 1.2); b.prism(pl('#5a8ad0'), [(-6.95, cz + 1.2), (-6.25, cz + 1.2), (-6.6, cz + 1.6)], fy - .85, .7)
    for k in range(3): b.ball(pl('#f6ecd6'), .2 + k * .55, fy - 1.3, cz + .32, .26, 1.25, sub=1)
    b.box(pk(WOODL), .75, fy - 1.3, cz, 1.9, .8, .12)
    door(b, 7.6, .5, 4.4, 8.2, RED, y=fy, glass=.4, step=STONE); b.frustum(gw('#ffe9a6'), 7.6, fy - .5, 9.8, .6, .5, .9, .9, .8); b.frustum(mt(IRON), 7.6, fy - .5, 10.7, 1.1, 1, .4, .1, .1); b.fx('glow', 7.6, fy - .8, 10.2, s=5.5)
    for x in (10.6, 11.3): bottle(b, x, fy - .8, .5, WHITE, 1.3, .3, RED)
    sign(b, 'MAGGI KITCHEN', -1.6, 13.9, y=fy - 1.6, size=2.1, col=WHITE, board=RED, frame=GOLD, w=20.5)
    for sx in (-1, 1): b.tube(pk(WOODD), [(-1.6 + sx * 9, fy - 1.3, 13), (-1.6 + sx * 9, fy - 1.3, 14)], .16, 4, joint=False)
    chimney(b, 8, 7, 15.5, 8.6, w=2.6); b.tube(pk(WOODD), [(0, 2.5, 21.5), (0, 2.5, 24.4)], .32, 6, joint=False); b.cyl(pk(WOODD), 0, 2.5, 24.2, 1.8, .3, seg=10)
    for wall, rz in ((12, PI / 2), (-12, -PI / 2)):
        with b.at(wall, 2.5, 0, rz=rz): window(b, -3.5, 4.5, 3.6, 4.6, shut=TEAL, box=(RED, YEL)); window(b, 3.5, 4.5, 3.6, 4.6, shut=TEAL); window(b, 0, 14.2, 3, 3, frame=CREAM, arch=True, sill=False)
    with b.at(0, 11, 0, rz=PI): [window(b, x, 4.5, 3.6, 4.6, shut=TEAL) for x in (-7, 0, 7)]
    # the garden: scallions and chillies down one side, crates and firewood down the other
    b.box(pk(WOOD), -14.6, 1, .5, 3, 10, 1, bev=.1, seg=1); b.box(pl('#5a4030'), -14.6, 1, 1.4, 2.6, 9.6, .15)
    for k in range(12): x, y = -15.2 + (k % 2) * 1.2, -3 + (k // 2) * 1.5; b.tube(lf('#5fae54'), [(x, y, 1.5), (x + random.uniform(-.2, .2), y, 3.4)], .12, 4, joint=False); b.ball(pl(WHITE), x, y, 1.6, .16, sub=1)
    bush(b, -14.4, 8.4, .5, .8, '#4a8a48', RED); bush(b, -14.6, -6.5, .5, .7, '#5fa052', RED)
    crate(b, 14.3, -1.5, .5, 2.2, .1, fill=(RED, '#e8663a')); crate(b, 14.5, 1.4, .5, 2.2, -.15, fill=('#6aae58', '#4f9a50')); crate(b, 14.2, -1.3, 2.3, 1.9, .3, fill=(YEL, '#f2c84a'))
    for k in range(7):
        with b.at(14.4, 5.2 + (k % 4) * .95 + (k // 4) * .45, .95 + (k // 4) * .85, ry=PI / 2): b.cyl(pk('#9a6a44'), 0, 0, -1.2, .45, 2.4, seg=7)
    fence(b, [(-16.4, -13.2), (-10.5, -13.2)], 1.8); fence(b, [(11, -13.2), (16.4, -13.2)], 1.8); flowers(b, -13.5, -11.4, .5, 7, 2.2); flowers(b, 13.6, -11.4, .5, 7, 2.2, (RED, YEL, WHITE))
    lamp(b, 2.4, -13.4, .5, 9); pot(b, 4.2, fy - 1.6, .5, .9, flower=YEL); pot(b, 11.4, fy - 2.4, .5, .9, plant='cone'); cat(b, -11.8, fy - 3.2, .5, '#5a5a66', rz=-.6)
    put(b, 'kitchen')
    w = Build()                                                                              # the bowl on the roof
    w.lathe(pl(RED), 0, 0, 0, [(1.4, 0), (1.7, .4), (3.5, 1.9), (4.4, 3.9), (4.6, 3.9), (4.3, 3.5)], 18); w.torus(pl(WHITE), 0, 0, 3.9, 4.5, .2, 18, 5); w.lathe(pl(WHITE), 0, 0, 1.6, [(3.3, 0), (3.5, .3)], 18)
    w.ball(pl('#f2c84a'), 0, 0, 3.6, 4.1, .42, sub=3)
    for k in range(9):
        a = k * 2.4; r = 1.2 + (k % 3) * .9
        with w.at(math.cos(a) * r, math.sin(a) * r, 5 - r * .18, rx=.5 * math.sin(a * 2), ry=.5 * math.cos(a)): w.torus(pl('#f6d660' if k % 2 else '#eebc3c'), 0, 0, 0, .9, .2, 10, 5)
    for k in range(8): a = k * .9; w.ball(lf('#4f9a50'), math.cos(a) * 2.6, math.sin(a) * 2.6, 5, .28, .6, sub=1)
    for k in range(4): a = k * 1.7 + .4; w.ball(pl(RED), math.cos(a) * 1.5, math.sin(a) * 1.5, 5.3, .25, .5, sub=1)
    w.box(pl('#f6a83a'), -1.6, .8, 5.1, 1.5, 1.5, .25, rot=.4, bev=.08, seg=1)
    for k in range(4): w.tube(pl('#f6d660'), [(-.3 + k * .4, -.4, 5), (0 + k * .3, -.2 + k * .15, 6.6), (.3 + k * .22, 0, 8.2)], .17, 5)
    with w.at(.6, 0, 7.6, ry=.42):                                                           # a fork, with a twirl of noodles on it
        for k in range(4): w.tube(mt(SILVER), [(-.72 + k * .48, 0, 0), (-.72 + k * .48, 0, 1.9)], .13, 5, joint=False)
        w.tube(mt(SILVER), [(-.72, 0, 1.9), (-.5, 0, 2.5), (0, 0, 2.9), (.5, 0, 2.5), (.72, 0, 1.9)], .17, 5); w.tube(mt(SILVER), [(0, 0, 2.7), (0, 0, 7.4)], .2, 6, joint=False)
        for k in range(3): w.torus(pl('#f6d660' if k % 2 else '#eebc3c'), 0, 0, .45 + k * .42, .82, .22, 12, 5)
    w.fx('steam', 0, 0, 7.5); w.fx('steam', -1.5, 1, 6.5)
    put(w, 'kitchen', 'bowl', (0, 2.5, 24.5), {'spin': [AX['z'], .32, 1.6], 'lift': ax3((0, 0, 2.2))})

# ------------------------------------------------------------------ chai coffee: a café with a moka pot and an iced glass on the roof
def chai():
    random.seed(4); b = Build(); fy = -5.5; RADII['chai'] = 19
    b.poly(pv('#dcd4c0'), rrect(33, 27, 3), 0, .5)
    b.box(pk(TEAL), 0, 2, .5, 25, 15, 5.2, bev=.2, seg=1); b.box(sc(CREAM), 0, 2, 5.7, 25, 15, 8.3, bev=.2, seg=1); b.box(pk(WOOD), 0, 2, 14, 26.4, 16.4, .8, bev=.2, seg=1); b.box(sc(CREAM), 0, 2, 14.8, 24.6, 14.6, 1.1); b.box(pv('#a8a49c'), 0, 2, 15.9, 23.4, 13.4, .1)
    window(b, -5.4, 3.2, 11.4, 6.2, y=fy, frame=WOODD, mull=(2, 0)); door(b, 7.6, .5, 4.4, 8.6, TEAL, y=fy, glass=.55, frame=CREAM, step=STONE); awning(b, -5.4, 10.3, 12.8, y=fy, cols=(TEAL, CREAM), out=3.5)
    for k, c in enumerate((ORANGE, PINK, '#9a5a34', '#8fae6a', '#e8d6b8')):                   # saffron, rose, cinnamon, cardamom, milk
        x = -9.4 + k * 2; b.lathe(cl('#eef6f8'), x, fy - .78, 2.75, [(.5, 0), (.5, 1.15), (.38, 1.3)], 8); b.cyl(pl(c), x, fy - .78, 2.8, .44, .85, seg=8); b.cyl(pk(WOODL), x, fy - .78, 4.05, .4, .22, seg=8)
    sign(b, 'CHAI COFFEE', 0, 11.6, y=fy - .5, size=1.9, col=GOLD, board=WOODD, w=25.6)
    lights(b, (-13.2, fy - 1, 14.6), (13.2, fy - 1, 14.6), 15, .9)
    for wall, rz in ((12.5, PI / 2), (-12.5, -PI / 2)):
        with b.at(wall, 2, 0, rz=rz): [window(b, x, 6.6, 3.6, 4.8, frame=WOODD, box=(PINKH, '#b98ae0')) for x in (-3.4, 3.4)]
    with b.at(0, 9.5, 0, rz=PI): [window(b, x, 6.6, 3.6, 4.8, frame=WOODD) for x in (-7, 0, 7)]
    b.tube(mt(IRON), [(12.2, fy, 12), (12.2, fy - 3.4, 12)], .12, 5, joint=False); b.tube(mt(IRON), [(12.2, fy, 10.4), (12.2, fy - 2.4, 12)], .08, 4, joint=False)
    with b.at(-5.6, 2.4, 16):                                                               # the moka pot, eight-sided
        s8 = dict(seg=8, a0=PI / 8); b.lathe(mt(SILVER), 0, 0, 0, [(2.7, 0), (3, .3), (2.3, 3.5), (2, 3.7), (2, 4), (2.5, 4.3), (3.1, 7.3), (3.1, 7.6), (1, 8.4), (0, 8.5)], **s8); b.torus(mt(GREY), 0, 0, 3.85, 2.1, .2, 8, 4, a0=PI / 8)
        b.ball(pl(INK), 0, 0, 8.9, .55); b.tube(pl(INK), [(2.9, 0, 7), (4.6, 0, 7), (5, 0, 5.4), (4.8, 0, 4.4), (3.4, 0, 4.4)], .34, 6); b.prism(mt(SILVER), [(-2.9, 6.3), (-4.2, 7.5), (-2.9, 7.5)], -.5, 1); b.fx('steam', -3.8, 0, 8); b.fx('steam', 0, 0, 9.6)
    for k, (x, y, c) in enumerate(((8, 6.5, '#f4d9a0'), (9.2, 6.2, WHITE), (10.4, 6.6, '#d9e8c8'))):   # oat, whole and pistachio milk
        b.box(pl(c), x, y, 16, .95, .95, 1.6, rot=.2 * k); b.prism(pl(shade(c, .86)), [(x - .48, 17.6), (x + .48, 17.6), (x, 18.1)], y - .48, .96)
    pot(b, 10.6, -2.6, 16, .8, plant='spiky', leaf='#6a9a6a', flower='#b98ae0'); pot(b, -11, 7, 16, .8, flower=PINKH)
    cafe(b, 9.2, fy - 5.6, .5, rz=.35, brolly=(TEAL, CREAM)); b.lathe(mt(SILVER), 9.4, fy - 5.4, 2.56, [(.3, 0), (.42, 1), (.3, 1.2), (.34, 1.5), (.2, 1.7)], 8)
    with b.at(1.6, fy - 6, .5, rz=-.2):                                                     # the chalkboard on the pavement
        for s in (-1, 1):
            with b.at(0, s * .7, 0, rx=s * .22): b.box(pk(WOODL), 0, 0, 0, 2.6, .2, 3.6); b.box(pl(INK), 0, -s * .12, .4, 2.1, .1, 2.8)
        for k, c in enumerate((PINK, YEL, TEALL, WHITE)): b.box(pl(c), -.1 + (k % 2) * .25, -.95 + k * .045, 2.7 - k * .55, 1.4 - (k % 2) * .4, .05, .16)
    pot(b, -12.6, fy - 2, .5, 1, plant='spiky', leaf='#6a9a6a', flower='#b98ae0'); pot(b, -9.6, fy - 6.5, .5, .9, flower=PINKH); crate(b, 12.8, fy - 1.4, .5, 1.9, .1, col='#5a8ad0')
    for k in range(3): b.box(pl((WHITE, '#f4d9a0', '#d9e8c8')[k]), 12.3 + k * .5, fy - 1.4, 1.2, .42, .42, 1.2)
    bike(b, -14.8, 1, .5, rz=PI / 2 + .1, col=PINKH, basket=True); lamp(b, -14, -11.4, .5, 9.5, style='hook'); bench(b, -4.5, fy - 6.8, .5, rz=PI, col=TEAL, w=4.4)
    put(b, 'chai')
    s = Build(); s.tube(mt(IRON), [(0, 0, 0), (0, 0, -.7)], .06, 4, joint=False)                # the sign that swings on its bracket
    with s.at(0, 0, -2.6, rz=PI / 2, rx=PI / 2): s.cyl(pk(WOODD), 0, 0, -.2, 1.9, .4, seg=16); s.cyl(pl(CREAM), 0, 0, -.26, 1.6, .52, seg=16)
    for sx in (-1, 1):
        s.lathe(pl('#9a5a34'), sx * .3, 0, -3.5, [(.5, 0), (.75, 1), (.8, 1.1)], 8, sweep=PI, a0=-PI / 2 if sx > 0 else PI / 2); s.tube(pl('#9a5a34'), [(sx * .3, 0, -3.5), (sx * .3, 0, -2.4)], .04, 3, joint=False)
    put(s, 'chai', 'sign', (12.2, fy - 3, 11.9), {'swing': [AX['y'], .14, 1.6, 0, .5]})
    g = Build(); g.lathe(cl('#e8f4f8'), 0, 0, 0, [(1.9, 0), (2.5, 7), (2.3, 7), (1.75, .3), (0, .3)], 14)   # the iced dirty chai
    for z, h, c, r0, r1 in ((.35, 2.4, '#c9a074', 1.72, 1.9), (2.75, 1.7, '#e6cfa8', 1.9, 2.02), (4.45, 1.1, '#6b4428', 2.02, 2.1)): g.lathe(pl(c), 0, 0, z, [(0, 0), (r0, 0), (r1, h), (0, h)], 14)
    g.ball(pl(WHITE), 0, 0, 5.75, 2.1, .32, sub=2)
    for x, y, r in ((.9, .5, .4), (-.8, -.6, 1.1), (-.3, 1, 2)): g.box(cl('#f4fbfd'), x, y, 5.5, 1.1, 1.1, 1.1, rot=r, bev=.15, seg=1)
    for k in range(7): a = k * 1.9; g.tube(pl('#e8743a'), [(math.cos(a) * .9, math.sin(a) * .9, 6.4), (math.cos(a + .5) * 1.4, math.sin(a + .5) * 1.4, 6.42)], .05, 3, joint=False)
    for k in range(9): g.tube(pl((PINKH, WHITE)[k % 2]), [(-1 + k * .16, .4, 3 + k * .75), (-1 + (k + 1) * .16, .4, 3 + (k + 1) * .75)], .22, 6, joint=False)
    put(g, 'chai', 'glass', (6.4, -1.2, 16), {'bob': [.35, 1.3, 0], 'spin': [AX['z'], 0, 1.4], 'lift': ax3((0, 0, 1.8))})

# ------------------------------------------------------------------ the photo booth
def booth():
    random.seed(5); b = Build(); fy = -5; RADII['booth'] = 17
    b.poly(pv('#dcd4c0'), rrect(28, 26, 3), 0, .5); b.box(M('check', INK), -1, -8.8, .5, 13, 6, .1)
    b.box(pl(RED), -1, 0, .5, 14, 10, 3, bev=.3, seg=1); b.box(pl(CREAM), -1, 0, 3.5, 14, 10, 14.5, bev=.3, seg=1); b.box(pl(RED), -1, 0, 18, 14.5, 10.5, 3.5, bev=.4, seg=2)
    b.box(pl('#3a2a2e'), -4.2, fy + .2, 3.5, 5.8, .5, 11.5); b.tube(mt(GOLD), [(-7.3, fy - .35, 15.3), (-1.1, fy - .35, 15.3)], .14, 5, joint=False)
    for k in range(5): b.cyl(pl(TEAL if k % 2 else shade(TEAL, 1.18)), -6.8 + k * .62, fy - .35, 6.2, .36, 9.1, seg=6)
    b.cyl(mt(SILVER), -2.6, fy - .1, 3.5, .14, 2.2, seg=5); b.cyl(pl(RED), -2.6, fy - .1, 5.7, 1.1, .4, seg=10)
    for k in range(2):
        x = 1.3 + k * 2.6; b.box(pl(WHITE), x, fy - .1, 7.4, 1.8, .15, 7)
        for j in range(4): b.box(pl(('#5a6a8a', '#8a5a6a', '#5a8a7a', '#8a7a5a')[(j + k) % 4]), x, fy - .2, 7.7 + j * 1.65, 1.4, .08, 1.35)
    b.box(mt(SILVER), 2.6, fy - .15, 4.2, 3, .2, 1.7, bev=.1, seg=1); b.box(pl(INK), 2.6, fy - .28, 4.9, 1.6, .06, .22); b.box(mt(SILVER), 4.9, fy - .15, 15, 1.2, .2, 2, bev=.08, seg=1); b.box(pl(INK), 4.9, fy - .28, 16, .12, .06, .7)
    sign(b, 'PHOTOS', -1, 18.8, y=fy - .4, size=2.3, col=RED, board=CREAM, w=12.6, kind='glow')
    for k in range(10): [b.ball(bu(YEL), -7.3 + k * 1.4, fy - .75, z, .3, sub=1) for z in (18.2, 21.2)]
    with b.at(6, 0, 0, rz=PI / 2): sign(b, '4 POSES', 0, 10.4, size=1.5, col=RED, depth=.3); [b.box(pl(WHITE), x, -.1, 4.6, 1.7, .15, 4.8) for x in (-2, 2)]; [b.box(pl(('#5a6a8a', '#8a5a6a', '#5a8a7a')[(j + (x > 0)) % 3]), x, -.2, 4.9 + j * 1.5, 1.3, .08, 1.2) for x in (-2, 2) for j in range(3)]
    b.box(mt(SILVER), -4.5, -2.5, 21.5, 2.4, 2, 1.2, bev=.15, seg=1); b.lathe(mt(SILVER), -4.5, -2.5, 22.7, [(.4, 0), (1.3, .9)], 12); b.ball(bu(WHITE), -4.5, -2.5, 23.4, .6)                       # the flash
    nz = ne('#ff5aa8'); b.tube(mt(IRON), [(5, 0, 21.5), (5, fy - 1.2, 26.4)], .12, 4, joint=False); b.tube(mt(IRON), [(-2, 0, 21.5), (-2, fy - 1.2, 27.7)], .1, 4, joint=False)   # a neon arrow pointing at the way in
    b.tube(nz, [(5, fy - 1.2, 26.4), (2.4, fy - 1.2, 28.1), (-1.4, fy - 1.2, 27.9), (-4.2, fy - 1.2, 25.8), (-4.2, fy - 1.2, 22.9)], .28, 6); b.tube(nz, [(-5.6, fy - 1.2, 24.6), (-4.2, fy - 1.2, 22.7), (-2.8, fy - 1.2, 24.6)], .28, 6)
    b.lathe(pl(RED), 10, -6.4, .5, [(1.1, 0), (1.2, .3), (.5, .6), (.4, 3.6), (1, 4), (1.3, 4.2)], 10); b.ball(cl('#eef6f8'), 10, -6.4, 6.3, 1.75, sub=3); b.lathe(pl(RED), 10, -6.4, 7.9, [(.7, 0), (.3, .4), (0, .5)], 10); b.box(mt(SILVER), 10, -7.5, 3.9, .7, .3, .7)
    for k in range(16): a = k * 2.4; r = .3 + (k % 4) * .34; b.ball(pl((RED, YEL, BLUE, PINKH, GREEN, ORANGE)[k % 6]), 10 + math.cos(a) * r, -6.4 + math.sin(a) * r, 5.2 + (k % 3) * .42, .3, sub=1)
    posts = [(-9.6, -7.6), (-9.6, -12.6), (-3.5, -12.6)]
    for x, y in posts: b.lathe(mt(GOLD), x, y, .5, [(.6, 0), (.6, .15), (.12, .4), (.12, 3), (.3, 3.2), (0, 3.5)], 8)
    for (x0, y0), (x1, y1) in zip(posts, posts[1:]): b.tube(pl(REDD), sag((x0, y0, 3.5), (x1, y1, 3.5), 6, .7), .13, 5)
    crate(b, 9.6, 1.6, .5, 2.6, .2); b.cyl(pl(INK), 9.2, 1.4, 2.4, .9, .1, seg=10); b.cyl(pl(INK), 9.2, 1.4, 2.4, .58, 1, seg=10); b.cyl(pl(RED), 9.2, 1.4, 2.6, .6, .2, seg=10)
    for sx in (-1, 1):
        with b.at(10.4 + sx * .42, .6, 2.9, rx=PI / 2.4): b.torus(pl(PINKH), 0, 0, 0, .36, .09, 8, 4)
    b.tube(pk(WOODL), [(10.6, 2.4, 2), (11, 2.6, 4.6)], .06, 3, joint=False); b.prism(mt(GOLD), [(11 + math.cos(k * TAU / 10 + PI / 2) * (.6 if k % 2 == 0 else .26), 4.9 + math.sin(k * TAU / 10 + PI / 2) * (.6 if k % 2 == 0 else .26)) for k in range(10)], 2.52, .16)
    with b.at(-11.6, -2.6, .5, rz=-.5):                                                      # a camera on a tripod, pointed at the booth
        for a in (.5, 2.6, 4.7): b.tube(pk(WOODL), [(math.cos(a) * 1.6, math.sin(a) * 1.6, 0), (0, 0, 4.4)], .1, 4, joint=False)
        b.box(pl(INK), 0, 0, 4.4, 2.2, 1.6, 1.6, bev=.15, seg=1); b.box(pk(WOODD), 0, 0, 4.4, 2.3, .5, 1.7)
        with b.at(1.1, 0, 5.2, ry=PI / 2): b.cyl(mt(SILVER), 0, 0, 0, .55, .7, seg=10); b.cyl(PANES[-1], 0, 0, .7, .42, .06, seg=10)
        b.lathe(mt(SILVER), -.6, 0, 6, [(.1, 0), (.1, .8), (.7, 1.3)], 8)
    line = sag((6, fy - .5, 15.5), (12.4, -10.6, 9), 7, .9); b.tube(pl(INK), line, .04, 3, joint=False); b.tube(mt(IRON), [(12.4, -10.6, .5), (12.4, -10.6, 9.2)], .12, 5, joint=False)   # strips pegged out to dry
    for k, (x, y, z) in enumerate(line[1:-1]):
        with b.at(x, y, z, rz=-.72): b.box(pl(WHITE), 0, 0, -2.5, .85, .05, 2.5); [b.box(pl(('#5a6a8a', '#8a5a6a', '#5a8a7a', '#8a7a5a')[(j + k) % 4]), 0, -.04, -2.4 + j * .59, .65, .04, .46) for j in range(4)]; b.box(pk(WOODL), 0, 0, -.15, .16, .12, .32)
    pot(b, -10.6, 3.4, .5, 1, plant='cone'); pot(b, 6.6, -10.6, .5, .8, flower=PINKH); lamp(b, -12.4, -11, .5, 9.5)
    put(b, 'booth')
    s = Build(); s.box(pl(WHITE), 0, 0, -4.2, 1.3, .06, 4.2)
    for j in range(4): s.box(pl(('#5a6a8a', '#8a5a6a', '#5a8a7a', '#8a7a5a')[j]), 0, -.05, -4.05 + j * 1, 1.02, .04, .82)
    put(s, 'booth', 'strip', (2.6, fy + .2, 8.2), {'lift': ax3((0, -.62, -3.1)), 'bob': [.12, 2.2, 0]})

# ------------------------------------------------------------------ the Columbia steps, where the cards were read
def tarot():
    random.seed(6); b = Build(); RADII['tarot'] = 23; S, SD, z0 = '#ece4d2', '#cfc5ae', 6.5
    b.poly(pv('#d8d2c4'), rrect(39, 35, 3), 0, .5); steps(b, st(S), 0, -15.5, .5, 29, 6, rise=1, run=1.5); b.box(st(S), 0, 3.5, .5, 30, 20, 6, bev=.15, seg=1)
    for sx in (-1, 1):
        b.box(st(SD), sx * 15.6, -13.2, .5, 2.2, 4.6, 3.2, bev=.15, seg=1); b.box(st(SD), sx * 15.6, -8.7, .5, 2.2, 4.6, 6.3, bev=.15, seg=1); lamp(b, sx * 15.6, -13.2, 3.7, 6, style='twin')
        pot(b, sx * 17.6, -15.4, .5, 1.1, col=STONED, plant='topiary')
    b.box(st(S), 0, 7.5, z0, 24, 11, 11.5, bev=.15, seg=1)
    for x in (-10, -6, -2, 2, 6, 10):                                                        # the colonnade
        b.cyl(st(SD), x, -.6, z0, 1.1, .5, seg=10); b.lathe(st(S), x, -.6, z0 + .5, [(.86, 0), (.9, .5), (.8, 5), (.7, 9.4)], 10); b.torus(st(SD), x, -.6, z0 + 9.95, .76, .16, 10, 4); b.box(st(SD), x, -.6, z0 + 10.1, 2.1, 2.1, .5, bev=.1, seg=1)
    b.box(st(S), 0, .4, z0 + 10.6, 24.6, 4.8, 1.2, bev=.1, seg=1); b.box(st(SD), 0, .4, z0 + 11.8, 24.2, 4.4, 1.4); b.box(st(S), 0, .4, z0 + 13.2, 25.6, 5.6, .6, bev=.15, seg=1)
    for k in range(14): b.box(st(S), -11.4 + k * 1.75, -2, z0 + 12.1, .5, .3, .8)
    b.box(st(S), 0, 7.5, 18, 22, 10, 3.4, bev=.15, seg=1); b.box(st(SD), 0, 7.5, 21.4, 23, 11, .5, bev=.12, seg=1); b.cyl(st(S), 0, 7.5, 21.9, 7.4, 2, seg=24)
    for k in range(12): a = k * TAU / 12; b.box(PANES[0], math.cos(a) * 7.3, 7.5 + math.sin(a) * 7.3, 22.3, 1.2, .3, 1.2, rot=a + PI / 2)
    b.lathe(mt('#8fb09e'), 0, 7.5, 23.9, [(7.1, 0), (6.9, 1.2), (6.1, 2.9), (4.7, 4.3), (2.7, 5.3), (.5, 5.75), (.5, 6.2), (0, 6.3)], 24); b.ball(mt(GOLD), 0, 7.5, 30.5, .45, sub=1)
    door(b, 0, z0, 3.6, 7.8, '#56735f', y=2, frame=SD, panels=3)
    for x in (-8, -4, 4, 8): window(b, x, z0 + 1.6, 2.2, 6, y=2, frame=SD, mull=(1, 2))
    for wall, rz in ((12, PI / 2), (-12, -PI / 2)):
        with b.at(wall, 7.5, 0, rz=rz): [window(b, x, z0 + 2, 2.2, 6, frame=SD, mull=(1, 2)) for x in (-3, 3)]
    with b.at(0, 13, 0, rz=PI): [window(b, x, z0 + 2, 2.2, 6, frame=SD, mull=(1, 2)) for x in (-8, -4, 0, 4, 8)]
    bz = mt('#56735f')                                                                       # the statue half-way up the steps
    b.box(st(SD), 0, -11, .5, 3.6, 3.6, 4.9, bev=.15, seg=1); b.box(st(S), 0, -11, 5.4, 4.2, 4.2, .5, bev=.12, seg=1); b.box(bz, 0, -10.6, 5.9, 2, 1.6, 2.3, bev=.15, seg=1); b.lathe(bz, 0, -11, 6.6, [(1.15, 0), (1.2, .7), (.72, 2.3), (.42, 2.7)], 10); b.ball(bz, 0, -11.05, 9.8, .55)
    for sx in (-1, 1): b.tube(bz, [(sx * .7, -11.1, 8.7), (sx * 1.8, -11.5, 9.5)], .22, 5); b.ball(bz, sx * 1.8, -11.5, 9.5, .26, sub=1)
    b.tube(mt(GOLD), [(1.8, -11.5, 8.2), (1.8, -11.5, 11.4)], .09, 4, joint=False); b.ball(mt(GOLD), 1.8, -11.5, 11.5, .22, sub=1); b.torus(mt(GOLD), 0, -11.05, 10.25, .4, .09, 8, 4); b.box(bz, 0, -11.9, 7.4, 1.2, .9, .2, rot=.2)
    b.box(pl(PLUM), 10.2, -4.2, z0, 7.4, 3.8, .12, rot=.05)                                   # the reading, laid out on a blanket
    for x, y in ((6.9, -5.4), (13.4, -3.2)): b.cyl(pl(WHITE), x, y, z0 + .12, .22, .7, seg=6); b.ball(bu('#ffc84a'), x, y, z0 + 1, .16, 1.4, sub=1); b.fx('glow', x, y, z0 + 1, s=2.6)
    b.lathe(mt(GOLD), 13.2, -5.3, z0 + .12, [(.6, 0), (.4, .3), (.5, .5)], 8); b.ball(cl('#d8c8f4'), 13.2, -5.3, z0 + 1.3, .8); b.ball(gw('#b98ae0'), 13.2, -5.3, z0 + 1.3, .4, sub=1); b.fx('glow', 13.2, -5.3, z0 + 1.3, s=3, c=[.7, .5, 1])
    b.box(pl(NAVY), 7.2, -3.2, z0 + .12, 1.3, 1.9, .5, rot=.3, bev=.06, seg=1); b.box(mt(GOLD), 7.2, -3.2, z0 + .62, .8, 1.3, .03, rot=.3)
    b.box(pl(CREAM), -9.6, -4.4, z0, 2.2, .9, 2.2, bev=.2, seg=1); b.tube(pl(CREAM), [(-10.3, -4.4, z0 + 2.1), (-10.1, -4.4, z0 + 3.2), (-9.1, -4.4, z0 + 3.2), (-8.9, -4.4, z0 + 2.1)], .09, 4)            # a tote, books, two coffees
    for k, c in enumerate((RED, TEAL, YEL)): b.box(pl(c), -12.4, -4.6, z0 + k * .42, 2 - k * .2, 1.5, .4, rot=k * .25, bev=.05, seg=1)
    for x, c in ((-7.4, WHITE), (-6.4, '#c9a074')): b.lathe(pl(WHITE), x, -5.2, z0, [(.3, 0), (.42, 1.1)], 8); b.cyl(pl(c if c != WHITE else INK), x, -5.2, z0 + 1.1, .44, .1, seg=8)
    b.cyl(pl(YEL), -3, -13.4, 2.52, .8, .12, seg=12); pigeon(b, 5.4, -12.6, 2.5, rz=.8); pigeon(b, 6.8, -11, 3.5, rz=-.4, col='#b8bcc8'); pigeon(b, -6.5, -9.4, 4.5, rz=2.4); pigeon(b, -11, -14, 1.5, rz=1.2, col='#9aa0b2')
    b.tube(mt(SILVER), [(-13.6, -4.6, z0), (-13.6, -4.6, z0 + 13)], .13, 5, joint=False); b.ball(mt(GOLD), -13.6, -4.6, z0 + 13.1, .28, sub=1)
    bike(b, -17.6, 3, .5, rz=PI / 2, col=BLUE); bike(b, -17.6, 6.6, .5, rz=PI / 2 + .08, col=RED, basket=True); [b.tube(mt(SILVER), [(-18.4, y, .5), (-18.4, y, 2.2), (-16.8, y, 2.2), (-16.8, y, .5)], .08, 4) for y in (1.4, 4.8, 8.2)]
    for k in range(5): bush(b, 17.3, -1 + k * 3.2, .5, .85, ('#4a8a48', '#5fa052')[k % 2], (None, PINKH, None, WHITE, None)[k])
    bench(b, 17.4, -6.4, .5, rz=-PI / 2, col=WOOD, w=4)
    put(b, 'tarot')
    for part, x in (('bannerl', -4), ('bannerr', 4)):
        h = Build(); h.tube(mt(GOLD), [(-1.4, 0, 0), (1.4, 0, 0)], .1, 4, joint=False)
        with h.at(-1.15, 0, -3.5): h.grid(M('hang', '#9bcbeb'), 2.3, 7, 3, 8)
        with h.at(-.7, -.03, -1.6): h.grid(M('hang', WHITE), 1.4, .9, 2, 1)
        put(h, 'tarot', part, (x, -1.75, z0 + 10.3))
    f = Build(); f.grid(M('flag', '#9bcbeb'), 5.2, 3.2, 8, 3)
    with f.at(1.6, -.03, 0): f.grid(M('flag', WHITE), 2, 1, 3, 1)
    put(f, 'tarot', 'flag', (-13.6, -4.6, z0 + 11.2))
    for part, x, ph in (('card_sun', 7.9, 0), ('card_star', 10.4, 1.4), ('card_mag', 12.9, 2.8)):
        c = Build(); c.box(pl(NAVY), 0, 0, 0, 2.5, .2, 4, bev=.09, seg=1); g = mt(GOLD)
        for sy in (-1, 1):
            with c.at(0, sy * .11, 0, rz=0 if sy < 0 else PI):
                for x0, z0_, w, h in ((0, .25, 2.1, .1), (0, 3.65, 2.1, .1), (-1.05, .25, .1, 3.5), (1.05, .25, .1, 3.5)): c.box(g, x0, 0, z0_, w, .04, h)
                if part == 'card_sun':
                    c.prism(g, arc(0, 2.1, .6, 0, TAU, 14)[:-1], -.05, .08)
                    for k in range(8): a = k * TAU / 8; c.prism(g, [(math.cos(a - .2) * .75, 2.1 + math.sin(a - .2) * .75), (math.cos(a) * 1.05, 2.1 + math.sin(a) * 1.05), (math.cos(a + .2) * .75, 2.1 + math.sin(a + .2) * .75)], -.05, .08)
                elif part == 'card_star':
                    c.prism(g, [(math.cos(k * TAU / 10 + PI / 2) * (.95 if k % 2 == 0 else .4), 2.2 + math.sin(k * TAU / 10 + PI / 2) * (.95 if k % 2 == 0 else .4)) for k in range(10)], -.05, .08)
                    for sx, sz in ((-.7, .9), (.7, 3.3), (.75, 1)): c.prism(g, arc(sx, sz, .13, 0, TAU, 6)[:-1], -.05, .08)
                else:
                    c.box(g, 0, -.03, 1, .14, .06, 1.9); c.prism(g, [(math.cos(k * TAU / 10 + PI / 2) * (.42 if k % 2 == 0 else .18), 3.1 + math.sin(k * TAU / 10 + PI / 2) * (.42 if k % 2 == 0 else .18)) for k in range(10)], -.05, .08)
                    for sx in (-1, 1): c.prism(g, arc(sx * .42, .72, .3, 0, TAU, 10)[:-1] + arc(sx * .42, .72, .18, TAU, 0, 10)[:-1], -.05, .08)
        c.fx('spark', 0, 0, 2, r=.22)
        put(c, 'tarot', part, (x, -4.4, z0 + 1.1), {'bob': [.28, 1.5, ph], 'lift': ax3((0, 0, 2.6)), 'spin': [AX['z'], 0, 2.4], 'swing': [AX['z'], .22, .9, ph, 0]})

# ------------------------------------------------------------------ the river road, the way to the house
def road():
    random.seed(7); b = Build(); RADII['road'] = 18
    mid = lambda x: 2.4 * math.sin(x * .2) - 1 + x * .1; xs = [-16 + i * 1.6 for i in range(21)]
    b.poly(st(STONED), [(x, mid(x) - 4) for x in xs] + [(x, mid(x) + 4) for x in reversed(xs)], 0, .5); b.poly(wa('#58b4d8'), [(x, mid(x) - 3.3) for x in xs] + [(x, mid(x) + 3.3) for x in reversed(xs)], .1, .52)
    with b.at(0, -1, 0, rz=PI / 2):                                                          # the bridge
        out = [(-8, 0), (-8, 1.3), (-4.6, 3.5), (0, 4.3), (4.6, 3.5), (8, 1.3), (8, 0), (4.8, 0)] + [(math.cos(a) * 4.8, .1 + math.sin(a) * 2.9) for a in (i * PI / 10 for i in range(1, 10))] + [(-4.8, 0)]
        b.prism(st(STONE), out, -3.2, 6.4)
        for sy in (-3.2, 3.2):
            top = [(-8, sy, 2.7), (-4.6, sy, 4.9), (0, sy, 5.7), (4.6, sy, 4.9), (8, sy, 2.7)]; b.tube(st(STONED), top, .28, 6)
            for x, _, z in top: b.box(st(STONED), x, sy, z - 1.6, .6, .6, 1.8)
            for x in (-8, 8): b.box(st(STONED), x, sy, 0, 1.1, 1.1, 3.2, bev=.1, seg=1); lamp(b, x, sy, 3.2, 4.6)
    b.box(pv('#dcd4c0'), 0, 10.2, 0, 5.4, 8, .52)                                             # the path on to the gate, and the gate
    for sx in (-1, 1):
        b.box(st(STONE), sx * 3.6, 13.6, 0, 2.2, 2.2, 6.4, bev=.15, seg=1); b.box(st(STONED), sx * 3.6, 13.6, 6.4, 2.8, 2.8, .5, bev=.12, seg=1); b.frustum(gw('#ffe9a6'), sx * 3.6, 13.6, 6.9, .8, .8, 1.3, 1.2, 1.2); b.frustum(mt(IRON), sx * 3.6, 13.6, 8.2, 1.5, 1.5, .6, .1, .1); b.fx('glow', sx * 3.6, 13.6, 7.6, s=7)
        b.box(lf('#3f8a48'), sx * 9.4, 13.8, 0, 9.4, 1.9, 3.4, bev=.5, seg=2); bush(b, sx * 14.2, 12.8, 0, 1, '#4a8a48')
        with b.at(sx * 2.5, 13.6, 0, rz=sx * -.5):                                           # each leaf of the gate, standing ajar
            m = mt(IRON); w = 2.5 * -sx
            for k in range(5): x = w * k / 4; h = 4.4 + 1.2 * math.sin(k / 4 * PI / 2); b.tube(m, [(x, 0, .3), (x, 0, h)], .07, 4, joint=False); b.frustum(mt(GOLD), x, 0, h, .2, .2, .4, .02, .02)
            for z in (.6, 3.6): b.tube(m, [(0, 0, z), (w, 0, z)], .08, 4, joint=False)
    for x, y, c, s in ((-11.5, 9, '#e2a244', 1.15), (11.6, 8.4, '#d8703a', 1.05), (-12.6, -9.5, '#e8b84a', 1), (12.4, -10, '#c9583a', 1.2), (-6, 12.6, '#d89a3a', .9)): tree(b, x, y, 0, s, leaf=c); b.fx('leaf', x, y, 7 * s, r=.35)
    bench(b, 8.4, -8.6, 0, rz=PI + .3, col=WOOD); lamp(b, -8.4, -10.6, 0, 9.5, style='hook', rz=.4); post_sign(b, -5.6, -11.6, 0, [('RIVER ROAD', GREEND, .15)], 6)
    for k in range(16):
        x = random.uniform(-15, 15); y = mid(x) + random.choice((-1, 1)) * random.uniform(3.4, 3.9)
        if abs(x) > 4: h = random.uniform(1.6, 2.6); b.tube(lf('#5a9a50'), [(x, y, .4), (x + random.uniform(-.2, .2), y, .4 + h)], .08, 3, joint=False); b.cyl(pl('#7a5a3c'), x, y, .4 + h - .1, .14, .7, seg=5)
    for x, dy, f in ((-12, 1.2, PINK), (-9.6, -1.4, None), (6.8, 1.6, WHITE), (11.5, -.8, PINKH), (13.4, 1.5, None)):
        b.cyl(lf('#4f9a50'), x, mid(x) + dy, .62, .75, .06, seg=9); f and b.ball(pl(f), x, mid(x) + dy, .78, .28, .7, sub=1)
    duck(b, 9.2, mid(9.2) - 1.2, .58, rz=1.9, col='#f6e27a', s=.85); duck(b, 10.6, mid(10.6) - .3, .58, rz=1.7, col='#f6e27a', s=.7)
    with b.at(-10.8, mid(-10.8) + .3, .5, rz=.35):                                           # a rowing boat, tied up
        hull = [(-2.6, 0), (-1.6, -1), (1.4, -1), (2.7, 0), (1.4, 1), (-1.6, 1)]; b.poly(pk(WOOD), hull, 0, .8); b.poly(pk(WOODD), [(x * .82, y * .78) for x, y in hull], .5, .34)
        for x in (-.8, .8): b.box(pk(WOODL), x, 0, .7, .5, 1.7, .14)
        for sy in (-1, 1): b.tube(pk(WOODL), [(0, sy * .9, .95), (1.4, sy * 2.6, .7)], .07, 4, joint=False); b.box(pk(WOODL), 1.6, sy * 2.8, .64, .7, .3, .08, rot=sy * 1.1)
    for x, y, r in ((5.2, 12, .9), (6.4, 11.2, .65), (-5.4, 11.8, .75)): b.ball(pl('#e8863a'), x, y, r * .7, r, .78); b.cyl(lf('#4a8a48'), x, y, r * 1.4, .1, .3, seg=5)
    for x, y in ((-13.6, -6.6), (-12.9, -7.4), (13.5, 5.6)): b.cyl(pl(WHITE), x, y, 0, .14, .5, seg=6); b.ball(pl(RED), x, y, .6, .36, .7, sub=1); b.ball(pl(WHITE), x + .12, y - .2, .76, .08, sub=1)
    b.tube(pk(WOODL), [(9.4, -7.4, 1.3), (7.4, -4.2, 3.8)], .06, 3, joint=False); b.tube(pl(WHITE), [(7.4, -4.2, 3.8), (7, mid(7) - 1.6, .7)], .02, 3, joint=False); b.ball(pl(RED), 7, mid(7) - 1.6, .7, .2, sub=1)
    mailbox(b, 6.4, 14, 0, rz=0, col=GREEND); flowers(b, -4.4, 8.6, 0, 6, 1.4, (YEL, ORANGE, WHITE)); flowers(b, 4.6, 7, 0, 6, 1.4, (YEL, ORANGE, RED)); b.fx('fly', 0, 2, 3, r=1.5)
    put(b, 'road')
    d = Build(); duck(d, 0, 0, 0, rz=PI / 2); duck(d, -1.7, .5, 0, rz=PI / 2 + .2, s=.7, col='#f6e27a'); duck(d, -2.9, -.2, 0, rz=PI / 2 - .2, s=.7, col='#f6e27a')
    put(d, 'road', 'ducks', (-5.5, mid(-6) - .2, .58), {'slide': [AX['x'], 2.6, .32], 'bob': [.06, 2.4, 0]})

# ------------------------------------------------------------------ Central Park in blossom
def garden():
    random.seed(8); b = Build(); RADII['garden'] = 23
    b.cyl(lf('#7cc462'), 0, 0, 0, 20.4, .5, seg=44); b.lathe(pv('#e4dcc8'), 0, 0, .52, [(11, 0), (13.6, 0)], 44); b.cyl(pv('#e4dcc8'), 0, 0, .5, 6.4, .04, seg=30)
    for a in (0, PI / 2, PI, -PI / 2): b.box(pv('#e4dcc8'), math.cos(a) * 16.9, math.sin(a) * 16.9, .5, 7, 2.8, .03, rot=a); b.box(pv('#e4dcc8'), math.cos(a) * 8.7, math.sin(a) * 8.7, .5, 4.8, 2.4, .03, rot=a)
    for k in range(56):                                                                      # a clipped hedge all the way round, open at the four gates
        a = k * TAU / 56
        if min(abs((a - g + PI) % TAU - PI) for g in (0, PI / 2, PI, 3 * PI / 2)) > .13: b.box(lf(('#3f8a48', '#458f4c')[k % 2]), math.cos(a) * 19.5, math.sin(a) * 19.5, .4, 2.3, 1.4, 1.7, rot=a + PI / 2, bev=.3, seg=1)
    for sx in (-1, 1): b.box(st(STONE), sx * 2.5, -19.6, .4, 1.5, 1.5, 4.8, bev=.12, seg=1); b.ball(st(STONED), sx * 2.5, -19.6, 5.7, .7); b.frustum(gw('#ffe9a6'), sx * 2.5, -20.5, 3.4, .5, .4, .8, .8, .6); b.fx('glow', sx * 2.5, -20.6, 3.8, s=4.5)
    b.prism(pk(GREEND), [(-6.4, 5.2), (6.4, 5.2), (6.4, 6.6)] + [(6.4 - 12.8 * t, 6.6 + 1.5 * math.sin(PI * t)) for t in (i / 10 for i in range(1, 10))] + [(-6.4, 6.6)], -19.9, .5); b.text(pl(WHITE), 'CENTRAL PARK', 0, -20.05, 5.75, 1.3, .3)
    b.lathe(st(STONE), 0, 0, .5, [(4.6, 0), (5, .3), (5, 1.4), (4.5, 1.5), (4.3, .9), (0, .9)], 26); b.cyl(wa('#58b4d8'), 0, 0, 1.4, 4.3, .2, seg=26)                                  # the fountain
    b.lathe(st(STONED), 0, 0, 1.5, [(1.1, 0), (.6, .8), (.46, 2.7), (.9, 3.1)], 12); b.lathe(st(STONE), 0, 0, 4.6, [(.6, 0), (2.3, .7), (2.5, 1.1), (2.1, 1.1), (1.9, .8), (0, .7)], 20); b.cyl(wa('#58b4d8'), 0, 0, 5.4, 2.05, .16, seg=20)
    b.lathe(mt(GOLD), 0, 0, 5.4, [(.5, 0), (.3, 1), (.55, 1.5), (.2, 2), (0, 2.5)], 10); b.fx('jet', 0, 0, 8); b.fx('jet', 0, 0, 2, r=.36, s=.6)
    for k, a in enumerate((35, 58, 122, 148, 212, 238, 302, 328)):
        x, y = math.cos(math.radians(a)) * 16.3, math.sin(math.radians(a)) * 16.3; tree(b, x, y, .5, random.uniform(.95, 1.15), leaf=('#f4b0c8', '#f7c4d6', '#ee9ab8')[k % 3])
    b.fx('petal', 0, 0, 9, r=1.7)
    for a in (45, 135, 225, 315): r = math.radians(a); bench(b, math.cos(r) * 14.4, math.sin(r) * 14.4, .52, rz=r - PI / 2, col=GREEN)
    for a in (20, 110, 200, 290): r = math.radians(a); lamp(b, math.cos(r) * 10.2, math.sin(r) * 10.2, .5, 8)
    for k in range(16):
        a = k * TAU / 16 + .2
        if min(abs((a - g + PI) % TAU - PI) for g in (0, PI / 2, PI, 3 * PI / 2)) > .3: flowers(b, math.cos(a) * 7.6, math.sin(a) * 7.6, .5, 5, .9, ((PINKH, WHITE), (YEL, ORANGE), (RED, PINK), ('#b98ae0', WHITE))[k % 4])
    with b.at(-6.3, -6.3, .52, rz=.5):                                                       # a picnic
        b.box(M('check', '#d8584a'), 0, 0, 0, 4.4, 3.4, .08); b.box(pk(WOODL), -.9, .4, .08, 1.5, 1.1, .9, bev=.1, seg=1); b.tube(pk(WOODL), [(-1.6, .4, .9), (-1.4, .4, 1.7), (-.4, .4, 1.7), (-.2, .4, .9)], .07, 4)
        bottle(b, -.5, .2, .9, '#2a3a2a', 1.5, .24, REDD); b.tube(pl('#d9a860'), [(-1.3, .1, 1), (-.3, .8, 1.5)], .16, 5, joint=False); b.cyl(pl(WHITE), .9, -.5, .08, .5, .06, seg=10); b.ball(pl(RED), .9, -.5, .3, .22, sub=1); b.cyl(pl(YEL), 1.3, .9, .08, .6, .1, seg=12)
    with b.at(6.4, -6.4, .52, rz=-.6):                                                       # the balloon seller's cart
        b.box(pl(RED), 0, 0, .9, 3, 1.7, 1.5, bev=.15, seg=1); b.box(pl(WHITE), 0, -.88, 1.3, 2.2, .06, .7)
        for sx in (-1, 1):
            with b.at(sx * 1.1, -.95, .7, rx=PI / 2): b.torus(pl(INK), 0, 0, 0, .6, .1, 12, 4)
            b.tube(mt(SILVER), [(sx * 1.4, .7, 2.4), (sx * 1.4, .7, 5.2)], .07, 4, joint=False)
        awning(b, 0, 5.6, 3.6, y=.9, out=2.2, drop=.5, cols=(PINKH, WHITE), val=.5)
    with b.at(math.cos(math.radians(122)) * 16.3 + 1.6, math.sin(math.radians(122)) * 16.3 - 1.2, 8.6, rz=.5, rx=.4): b.prism(pl(YEL), [(0, -1.2), (.9, 0), (0, 1.5), (-.9, 0)], 0, .08); b.tube(pl(RED), [(0, 0, -1.2), (.4, .2, -2), (-.1, .3, -2.8), (.3, .4, -3.5)], .05, 3, joint=False)
    pigeon(b, 2.2, -5.4, .54, rz=.7); pigeon(b, 3.3, -4.6, .54, rz=2.2, col='#b8bcc8'); pigeon(b, -2.6, 5.5, .54, rz=-2.6); cat(b, -9.6, 10.6, 1.9, '#9a6a44', rz=2.6, s=.6)
    put(b, 'garden')
    g = Build()
    for k, c in enumerate((RED, YEL, BLUE, PINKH, GREEN, ORANGE, '#b98ae0')):
        a = k * TAU / 7; x, y, z = math.cos(a) * (1.1 + (k % 2) * .5), math.sin(a) * (1.1 + (k % 2) * .5), 4.4 + (k % 3) * .9
        g.ball(pl(c), x, y, z, .85, 1.18); g.lathe(pl(c), x, y, z - 1.08, [(.05, 0), (.18, .12)], 5); g.tube(pl(WHITE), [(0, 0, 0), (x, y, z - 1.05)], .025, 3, joint=False)
    put(g, 'garden', 'balloons', (5.2, -8.2, 3.2), {'swing': [AX['x'], .09, 1.1, 0, .2], 'bob': [.2, 1.3, 0], 'lift': ax3((0, 0, 1.6))})

# ------------------------------------------------------------------ the UN: a week of internship
def un():
    random.seed(9); b = Build(); RADII['un'] = 23; G_, W_ = M('curtain', '#6fb6c0'), st('#f2efe6')
    b.poly(pv('#e4e0d6'), rrect(40, 32, 3), 0, .5)
    b.box(W_, 7, 7, .5, 17, 7.4, 3, bev=.15, seg=1); b.box(G_, 7, 7, 3.5, 15, 5.6, 40)                                                # the Secretariat
    for sx in (-1, 1): b.box(W_, 7 + sx * 7.9, 7, .5, 1, 6.4, 43.6, bev=.1, seg=1)
    for z in (16.4, 29.6): b.box(pl('#3f7a84'), 7, 7, z, 15.1, 5.7, 1.1)
    b.box(W_, 7, 7, 43.5, 16.8, 6.4, 1.1, bev=.1, seg=1); b.box(pl('#9aa8a8'), 7, 7, 44.6, 12, 4.4, 1.6, bev=.1, seg=1); b.tube(mt(SILVER), [(11, 7, 46.2), (11, 7, 50)], .08, 4, joint=False); b.ball(bu('#ff4a3a'), 11, 7, 50.1, .2, sub=1)
    door(b, 7, .5, 3, 2.8, '#3f7a84', y=3.3, glass=.6, frame='#f2efe6'); b.box(W_, 7, 2.4, 3.5, 6, 2.2, .3, bev=.08, seg=1)
    with b.at(-10, 0, .5):                                                                   # the General Assembly, low, with its roof dipping in the middle
        b.prism(W_, [(-8, 0), (8, 0), (8, 8)] + [(8 - 16 * t, 8 - 2.7 * math.sin(PI * t)) for t in (i / 12 for i in range(1, 12))] + [(-8, 8)], 1, 11); b.lathe(mt(SILVER), 0, 6.5, 5.2, [(2.8, 0), (2.5, .9), (1.4, 1.6), (0, 1.85)], 16)
        b.box(G_, 0, .9, 1, 12.4, .3, 4); [b.box(W_, -6.2 + k * 1.24, .7, 0, .3, .5, 5.3) for k in range(11)]; b.box(W_, 0, .2, 5.3, 13.4, 1.6, .35, bev=.1, seg=1)
    cols = (RED, YEL, BLUE, GREEN, WHITE, ORANGE, '#7a4aa0', TEALL, PINKH, '#5b92e5', GREEND); poles = [(-17 + k * 3.4, -12.4 - 1.8 * math.sin(PI * k / 10)) for k in range(11)]
    for x, y in poles: b.lathe(mt(SILVER), x, y, .5, [(.4, 0), (.4, .2), (.11, .5), (.09, 9.6)], 6); b.ball(mt(GOLD), x, y, 10.2, .2, sub=1)
    b.lathe(st(STONE), -2, -5.6, .5, [(3.3, 0), (3.6, .25), (3.6, 1), (3.2, 1.1), (3.1, .7), (0, .7)], 22); b.cyl(wa('#58b4d8'), -2, -5.6, 1.1, 3.1, .16, seg=22); b.fx('jet', -2, -5.6, 1.6, s=.8)
    b.box(st(STONED), 11.6, -5.4, .5, 2.6, 2.6, 1.6, bev=.15, seg=1); b.ball(mt(GOLD), 11.6, -5.4, 4.1, 2); b.torus(mt('#b8862c'), 11.6, -5.4, 4.1, 2.05, .16, 18, 5); b.ball(mt('#8a6420'), 12.2, -6.6, 4.5, .95, sub=2)
    b.box(st(STONE), -12.4, -7.4, .5, 10.6, 1.1, 2.8, bev=.15, seg=1); b.text(mt(GOLD), 'UNITED NATIONS', -12.4, -8.02, 1.55, 1, .2)
    b.box(pl(WHITE), -17.4, .6, .5, 3, 3, 4.6, bev=.15, seg=1); b.box(pl('#5b92e5'), -17.4, .6, 5.1, 3.6, 3.6, .4, bev=.1, seg=1); b.box(PANES[0], -17.4, -.92, 2.4, 2, .1, 1.8); b.box(pl(GREYD), -15.2, -1.6, .5, .5, .5, 2.4)
    for x, y in ((16.6, 2), (16.6, 8), (-3.6, 12.4)): b.box(st(STONED), x, y, .5, 2.6, 2.6, 1, bev=.12, seg=1); tree(b, x, y, 1.4, .8, leaf='#5fa052')
    bench(b, 16.4, -2.6, .5, rz=-PI / 2, col=WOOD, w=4.2); lamp(b, 17.6, -11.2, .5, 9.5, style='twin'); lamp(b, -18.2, -5, .5, 9.5, style='twin')
    b.tube(mt(SILVER), [(15, -9.4, .5), (15, -9.4, 8), (12.2, -9.4, 8)], .13, 5)
    put(b, 'un')
    for k, (x, y) in enumerate(poles):
        f = Build(); f.grid(M('flag', cols[k]), 2.9, 1.9, 6, 3)
        if k % 3 == 1:
            with f.at(0, -.03, 0): f.grid(M('flag', cols[(k + 4) % 11]), 2.9, .64, 6, 1)
        if k == 9:
            with f.at(1, -.03, 0): f.grid(M('flag', WHITE), .9, .9, 2, 2)
        put(f, 'un', f'flag{k}', (x, y, 8.9))
    g = Build(); [g.tube(pl((RED, WHITE)[k % 2]), [(k * .85, 0, 0), ((k + 1) * .85, 0, 0)], .16, 5, joint=False) for k in range(7)]; g.box(pl(GREYD), -.5, 0, -.4, .8, .5, .8)
    put(g, 'un', 'gate', (-15.2, -1.6, 2.9), {'open': [AX['y'], -1.15]})
    for part, x, c, ph in (('badge1', 13.6, '#5b92e5', 0), ('badge2', 11.6, TEAL, 1.2)):               # the two passes, on their lanyards
        g = Build(); m = pl(c)
        for sx in (-1, 1): g.tube(m, [(0, 0, 0), (sx * .55, 0, -1.5), (0, 0, -3)], .07, 4)
        g.box(mt(SILVER), 0, 0, -3.3, .5, .12, .4); g.box(pl(WHITE), 0, 0, -6.5, 2.2, .14, 3.2, bev=.1, seg=1); g.box(m, 0, -.08, -4.25, 2.05, .04, .8); g.box(pl('#b8c0c8'), -.42, -.08, -5.75, 1, .04, 1.2); g.ball(pl('#8a94a0'), -.42, -.11, -5.2, .26, sub=1)
        for j in range(3): g.box(pl('#b8c0c8'), .55, -.08, -4.95 - j * .36, .7 - j * .1, .04, .16)
        g.box(pl(INK), 0, -.08, -6.3, 1.6, .04, .24)
        put(g, 'un', part, (x, -9.4, 8), {'swing': [AX['y'], .12, 1.4, ph, .45]})

# ------------------------------------------------------------------ the 5K: the finish line
def medal():
    random.seed(10); b = Build(); RADII['medal'] = 21
    b.poly(pv('#dcd4c0'), rrect(38, 33, 3), 0, .5); b.box(pl('#6a6e78'), 0, 0, .5, 13, 32, .08); b.box(M('check', INK), 0, -3, .5, 12.4, 2.4, .13)
    for sx in (-1, 1): b.box(pl(WHITE), sx * 6.2, 0, .5, .3, 32, .11)
    for k in range(7): b.box(pl(WHITE), 0, -13.5 + k * 4.5, .5, .3, 2.2, .11) if k != 2 else None
    arch = [(-7.6, .5), (-7.6, 9.8)] + arc(-5, 9.8, 2.6, PI, PI / 2, 5)[1:] + arc(5, 9.8, 2.6, PI / 2, 0, 5) + [(7.6, .5)]
    b.tube(pl(LIME), [(x, -3, z) for x, z in arch], 1.5, 10, joint=True)
    for sx in (-1, 1):
        b.box(pl(ORANGE), sx * 7.6, -3, .5, 4.2, 4.2, 1.1, bev=.3, seg=2); [b.cyl(pl(ORANGE), sx * 7.6, -3, z, 1.58, 1.2, seg=12) for z in (3, 6.6)]
        for k in range(6): a = k * 1.2 + sx; b.ball(pl((LIME, ORANGE, WHITE)[k % 3]), sx * 7.6 + math.cos(a) * 2.4, -4.6 + math.sin(a) * .9, 2.2 + k * .5, .8, 1.15)
        fence(b, [(sx * 7.4, 1.5), (sx * 7.4, 15)], 2.6, SILVER, 1.1, 'iron'); fence(b, [(sx * 7.4, -15), (sx * 7.4, -7.5)], 2.6, SILVER, 1.1, 'iron')
        b.tube(mt(SILVER), [(sx * 8.6, 14.6, .5), (sx * 8.6, 14.6, 7)], .1, 4, joint=False); bunting(b, (sx * 8.4, -2, 8.4), (sx * 8.6, 14.6, 7), 12, 1.1, (LIME, ORANGE, WHITE, PINKH))
        with b.at(sx * 11.2, -12.4, .5, rz=sx * .3):                                         # feather flags
            b.tube(mt(SILVER), [(0, 0, 0), (0, 0, 9)], .08, 4, joint=False); b.prism(pl((PINKH, TEAL)[sx > 0]), [(.1, 1.6), (1.9, 2.4), (2.2, 6), (1.4, 8.4), (.1, 9)], -.04, .08); b.text(pl(WHITE), '5K', 1.15, -.1, 4.6, 1.1, .1)
    sign(b, 'FINISH', 0, 9.1, y=-4.7, size=2.3, col=WHITE, board=ORANGE, w=11.6)
    b.box(pl(INK), 0, -3, 13.9, 6.4, 1.8, 2.6, bev=.2, seg=1); b.text(bu(YEL), '5K', 0, -3.98, 14.5, 1.7, .16)
    for k, (x, h, s) in enumerate(((0, 2.8, '1'), (-3, 1.9, '2'), (3, 1.2, '3'))):             # the podium
        b.box(pl(WHITE), 12.6 + x, -8.6, .5, 3, 2.8, h, bev=.12, seg=1); b.text(mt(GOLD), s, 12.6 + x, -10.05, .5 + h * .28, h * .5 + .5, .12)
    b.lathe(mt(GOLD), 12.6, -8.6, 3.3, [(.5, 0), (.5, .15), (.14, .3), (.14, .8), (.7, 1.3), (.85, 2.2), (.75, 2.2), (.6, 1.4), (0, 1.2)], 10)
    for sx in (-1, 1): b.tube(mt(GOLD), [(12.6 + sx * .8, -8.6, 5.4), (12.6 + sx * 1.3, -8.6, 5.1), (12.6 + sx * 1.1, -8.6, 4.6), (12.6 + sx * .6, -8.6, 4.6)], .07, 4)
    with b.at(-13, 4, .5, rz=PI / 2):                                                        # the water station
        b.box(pl(WHITE), 0, 0, 2.3, 6.4, 2.4, .22, bev=.08, seg=1); [b.tube(mt(SILVER), [(x, y, 0), (x, y, 2.3)], .09, 4, joint=False) for x in (-2.9, 2.9) for y in (-1, 1)]
        for i in range(6): [b.lathe(pl(WHITE), -2.6 + i * .56, -.6 + j * .5, 2.52, [(.14, 0), (.2, .5)], 6) for j in range(3)]
        b.cyl(pl('#3f8ad0'), 2, 0, 2.52, .85, 1.9, seg=12); b.cyl(pl(WHITE), 2, 0, 4.42, .9, .3, seg=12); b.box(pl(WHITE), 2, -.95, 2.9, .3, .3, .3); b.box(pl('#3f8ad0'), 0, -1.24, .9, 5.6, .08, 1.3); b.text(pl(WHITE), 'WATER', 0, -1.34, 1.15, .95, .1)
    crate(b, -13.4, -1.6, .5, 2.2, .2, fill=YEL, n=8)
    for x, y in ((-7.4, -6), (7.4, -6), (-8.6, -15), (8.6, -15), (10.4, 2)): b.lathe(pl(ORANGE), x, y, .5, [(.75, 0), (.75, .12), (.5, .14), (.12, 1.9), (0, 1.95)], 8); b.lathe(pl(WHITE), x, y, 1.1, [(.4, 0), (.3, .4)], 8)
    for k, (c, dx) in enumerate(((PINKH, 0), (TEALL, 1.5))):                                  # two pairs of running shoes, kicked off
        for s in (0, .8):
            with b.at(-11 + dx * 1.8 + s, -9.6 - s * .4 - k * .6, .5, rz=.4 + k * .9 + s): b.box(pl(WHITE), 0, 0, 0, .7, 1.9, .22, bev=.08, seg=1); b.ball(pl(c), 0, .1, .5, .44, .8, sy=1.9, sub=2); b.ball(pl(c), 0, .65, .78, .36, sub=1); b.box(pl(WHITE), 0, -.25, .78, .3, .7, .06)
    post_sign(b, 12, 4.6, .5, [('5 KM', ORANGE, -.3)], 5.4); lamp(b, -15.6, -13.4, .5, 9.5); bench(b, 14.6, 10, .5, rz=-PI / 2, col=WOOD, w=4.4); b.fx('confetti', 0, -3, 13, r=.9)
    put(b, 'medal')
    m = Build(); g = mt(GOLD)
    for sx in (-1, 1): m.prism(pl((RED, BLUE)[sx > 0]), [(sx * 1.5, 0), (sx * .7, 0), (0, -2.5), (sx * .5, -3)], -.06, .12)
    with m.at(0, 0, -4.4, rx=PI / 2): m.cyl(g, 0, 0, -.25, 2.1, .5, seg=24); m.torus(mt('#b8862c'), 0, 0, .25, 1.75, .12, 24, 4); m.torus(mt('#b8862c'), 0, 0, -.25, 1.75, .12, 24, 4)
    for sy in (-1, 1):
        with m.at(0, sy * .3, -4.4, rz=0 if sy < 0 else PI): m.prism(mt('#fff0a8'), [(math.cos(k * TAU / 10 + PI / 2) * (1.25 if k % 2 == 0 else .52), math.sin(k * TAU / 10 + PI / 2) * (1.25 if k % 2 == 0 else .52)) for k in range(10)], -.06, .1)
    m.fx('spark', 0, -.4, -4.4, r=.25)
    put(m, 'medal', 'medal', (0, -4.9, 8.3), {'swing': [AX['y'], .16, 1.9, 0, .6], 'spin': [AX['z'], 0, 2.4]})

# ------------------------------------------------------------------ the subway
def city():
    random.seed(11); b = Build(); RADII['city'] = 22; m = mt('#3f6a54'); ey = 3.4
    b.poly(pv('#d4d0c8'), rrect(41, 28, 3), 0, .5)
    for k, (x, w, h, mat_) in enumerate(((-12.5, 9, 19, br('#9a5a48')), (-1.5, 11, 27, st('#aab0b8')), (10.5, 10, 22, sc('#d8c09a')))):   # the block behind the line
        b.box(mat_, x, 11, .5, w, 4.6, h, bev=.2, seg=1); b.box(st(STONED), x, 11, .5 + h, w + .6, 5.2, .6, bev=.12, seg=1)
        for z in [3 + j * 3.6 for j in range(int((h - 3) / 3.6))]: [b.box(random.choice(PANES), x - w / 2 + 1.5 + i * (w - 3) / 2, 8.65, z, 1.5, .2, 2.2) for i in range(3)]
    b.lathe(pk('#9a6a44'), -12.5, 11, 21.6, [(1.7, 0), (1.7, 2.6)], 10); b.lathe(M('shingle', '#5a4a44'), -12.5, 11, 24.2, [(1.9, 0), (0, 1.4)], 10); [b.tube(mt(IRON), [(-12.5 + sx * 1.2, 11 + sy * 1.2, 20), (-12.5 + sx * 1.2, 11 + sy * 1.2, 21.6)], .09, 4, joint=False) for sx in (-1, 1) for sy in (-1, 1)]
    b.tube(mt(SILVER), [(-1.5, 11, 28), (-1.5, 11, 33)], .09, 4, joint=False); b.ball(bu('#ff4a3a'), -1.5, 11, 33.1, .22, sub=1)
    for x in (-15, -5, 5, 15):                                                               # the elevated line
        for y in (ey - 2.9, ey + 2.9): b.box(m, x, y, .5, .9, .9, 12.6); b.box(m, x, y, .5, 1.7, 1.7, .8, bev=.12, seg=1)
        b.box(m, x, ey, 12.2, 1, 7.6, .9); b.tube(m, [(x, ey - 2.9, 5), (x, ey + 2.9, 11.8)], .12, 4, joint=False); b.tube(m, [(x, ey + 2.9, 5), (x, ey - 2.9, 11.8)], .12, 4, joint=False)
    for y in (ey - 2.9, ey + 2.9):
        b.box(m, 0, y, 13, 39, .7, 1.4)
        for k in range(19): b.tube(mt('#2f5444'), [(-19 + 2 * k, y - .38 * (1 if y < ey else -1), 13.15), (-18 + 2 * k, y - .38 * (1 if y < ey else -1), 14.25), (-17 + 2 * k, y - .38 * (1 if y < ey else -1), 13.15)], .08, 3, joint=False)
    b.box(pk(WOODD), 0, ey, 14.4, 39, 6.6, .35); [b.box(mt(SILVER), 0, y, 14.75, 39, .22, .22) for y in (ey - 1.4, ey + 1.4)]
    with b.at(-11, -7.2, .5):                                                                # the way down
        b.box(pl('#2a2c32'), 0, 0, 0, 5.4, 7.6, .1)
        for k in range(5): b.box(pl(shade('#9a9ea6', 1 - k * .17)), 0, -3.1 + k * 1.25, .08, 5, 1.25, .08)
        fence(b, [(-2.8, -3.8), (-2.8, 3.8), (2.8, 3.8), (2.8, -3.8)], 2.5, '#3f6a54', .7, 'iron')
        for sx, c in ((-1, '#7fe0a0'), (1, WHITE)): b.lathe(m, sx * 2.8, -4.1, 0, [(.45, 0), (.45, .2), (.16, .5), (.14, 5.6)], 6); b.ball(gw(c), sx * 2.8, -4.1, 6.3, .75); b.fx('glow', sx * 2.8, -4.1, 6.3, s=5.5, c=[.6, 1, .75] if sx < 0 else [1, .95, .8])
        b.tube(m, [(-2.8, -4.1, 4.7), (2.8, -4.1, 4.7)], .1, 4, joint=False); sign(b, 'SUBWAY', 0, 3.25, y=-4.2, size=1.05, col=WHITE, board=INK, w=5.4, pad=.8, depth=.2)
        for k, c in enumerate((RED, '#f6a623', GREEN, BLUE)): b.prism(pl(c), arc(-1.5 + k, 2.1, .36, 0, TAU, 10)[:-1], -4.42, .14)
    with b.at(4.2, -6.6, .5):                                                                # the newsstand
        b.box(pk('#3f6a54'), 0, 0, 0, 6.6, 3.4, 5.4, bev=.15, seg=1); b.box(pl('#2a2c32'), 0, -1.6, 2, 5.4, .3, 2.8); b.box(pk(WOODL), 0, -2.1, 1.7, 6, 1, .3); b.box(pk('#3f6a54'), 0, -.4, 5.4, 7.2, 4.6, .4, bev=.12, seg=1); awning(b, 0, 5.4, 6.4, y=-1.7, out=2, drop=.6, cols=('#3f6a54', WHITE), val=.5)
        for k in range(8): b.box(pl((RED, YEL, BLUE, PINKH, WHITE, TEALL, ORANGE, '#b98ae0')[k]), -2.5 + k * .72, -2.2, 2, .6, .5, .78, rot=.1 * (k % 3 - 1))
        for k in range(6): b.box(pl((WHITE, PINK, SKY, YEL, WHITE, TEALL)[k]), -2.3 + k * .9, -1.5, 3.4, .7, .1, 1)
        sign(b, 'NEWS', 0, 5.95, y=-2.3, size=.9, col=WHITE, depth=.2); b.box(pl(WHITE), -3.9, -1.2, 0, 1, 1.4, 1.1); b.box(pl(WHITE), -3.9, -1.2, 1.1, 1.02, 1.42, .1, rot=.1)
    with b.at(13.4, -8.4, .5, rz=-.2):                                                       # hot dogs
        b.box(mt(SILVER), 0, 0, 1, 4, 2, 1.7, bev=.15, seg=1); b.box(pl(RED), 0, -1.02, 1.3, 3.2, .06, .8)
        for sx in (-1, 1):
            with b.at(sx * 1.3, -1.1, .7, rx=PI / 2): b.torus(pl(INK), 0, 0, 0, .58, .12, 12, 4)
        umbrella(b, .4, .2, 2.7, 3, 4, (RED, YEL)); bottle(b, -1.4, -.4, 2.7, YEL, 1, .22, RED); bottle(b, -1, -.5, 2.7, RED, 1, .22, WHITE)
        for k in range(3): b.tube(pl('#c9583a'), [(-.2 + k * .5, -.6, 2.8), (-.2 + k * .5, .4, 2.8)], .13, 5, joint=False); b.tube(pl('#e8c88a'), [(-.2 + k * .5, -.5, 2.74), (-.2 + k * .5, .3, 2.74)], .19, 5, joint=False)
    with b.at(18, -11.6, .5):                                                                # the lights at the corner
        b.lathe(mt(IRON), 0, 0, 0, [(.5, 0), (.5, .2), (.16, .5), (.14, 8.4)], 6); b.box(pl(INK), 0, -.3, 5.6, 1.1, .8, 3, bev=.15, seg=1)
        for k, c in enumerate((GREEN, YEL, RED)): b.ball(bu(c), 0, -.74, 6 + k * .9, .3, sub=1)
        for k, rz in enumerate((0, PI / 2)):
            with b.at(0, 0, 8.6 + k * .7, rz=rz): b.box(pl('#2f7a4a'), 0, 0, 0, 3.4, .12, .6)
    for k in range(5): b.cyl(pl((ORANGE, WHITE)[k % 2]), -17.6, -9.6, .5 + k * 1.1, .7, 1.1, seg=10)
    b.cyl(pl('#3a3c42'), -17.6, -9.6, .5, 1.1, .2, seg=10); b.fx('steam', -17.6, -9.6, 6.4, s=1.4)
    with b.at(-5.4, -11.8, .5, rz=.5):                                                       # a rat making off with a slice
        g = pl('#8a8a92'); b.ball(g, 0, 0, .34, .4, .8, sy=1.5); b.ball(g, 0, -.6, .46, .26); [b.ball(pl(PINK), sx * .18, -.5, .72, .1, sub=1) for sx in (-1, 1)]; b.tube(pl(PINK), [(0, .5, .2), (.3, 1, .15), (.1, 1.5, .2)], .04, 3)
        b.raw(pl('#f2c84a'), [(-.6, -.9, .12), (.6, -.9, .12), (0, -2.3, .12), (-.6, -.9, .22), (.6, -.9, .22), (0, -2.3, .22)], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])
        b.tube(pl('#d9a860'), [(-.6, -.9, .2), (.6, -.9, .2)], .12, 4, joint=False); [b.cyl(pl(RED), x, y, .22, .13, .03, seg=6) for x, y in ((-.2, -1.2), (.2, -1.4), (0, -1.8))]
    hydrant(b, 18.4, -6, .5); mailbox(b, -3.4, -6.4, .5, col=BLUE); bin(b, 9.4, -5.8, .5); pigeon(b, 0, -10.8, .5, rz=2); pigeon(b, 1.4, -11.6, .5, rz=-1, col='#b8bcc8'); pigeon(b, -14.6, -12.2, .5, rz=.6); lamp(b, -6.4, -12.6, .5, 9.5, style='twin'); bench(b, 8, -11.6, .5, rz=PI, col=GREEN, w=4.4)
    put(b, 'city')
    c = Build(); c.box(mt(SILVER), 0, 0, .9, 15.6, 4.8, 4.6, bev=.5, seg=2); c.box(mt(GREY), 0, 0, 5.2, 14.6, 3.8, .5, bev=.2, seg=1); c.box(pl(BLUE), 0, 0, 1.9, 15.66, 4.86, .5)
    g = M('glassd', '#93bcd0')
    for sy in (-1, 1):
        for k in range(6): c.box(M('glass', '#a8d0e0'), -6 + k * 2.4, sy * 2.42, 3, 1.5, .06, 1.6)
        for x in (-4.8, 0, 4.8): c.box(mt(GREY), x + 1.2, sy * 2.43, 1.1, .08, .06, 4.2)
    for sx in (-1, 1):
        c.box(g, sx * 7.82, 0, 3, .06, 2.6, 1.7)
        with c.at(sx * 7.84, -1.5, 2, rz=PI / 2): c.prism(pl(RED), arc(0, 0, .5, 0, TAU, 10)[:-1], -.05, .1)
        for sy in (-1, 1): c.ball(gw('#fff3c0'), sx * 7.8, sy * 1.7, 1.5, .26, sub=1)
        c.box(pl(INK), sx * 5, 0, 0, 3.4, 4, .9)
    put(c, 'city', 'car', (0, ey, 14.86), {'slide': [AX['x'], 9.5, .36]})

# ------------------------------------------------------------------ Table for two
def table():
    random.seed(12); b = Build(); fy = -.5; RADII['table'] = 21; BURG = '#7a2a34'
    b.poly(pv('#dcd4c0'), rrect(35, 31, 3), 0, .5)
    b.box(sc(CREAM), 0, 6, .5, 24, 13, 13, bev=.25, seg=1); b.box(pk(BURG), 0, fy - .12, .5, 24.3, .5, 9.6, bev=.1, seg=1); b.box(pl(CREAM), 0, 6, 13.5, 25.2, 14.2, .55, bev=.15, seg=1); b.frustum(M('shingle', '#4a4048'), 0, 6, 14.05, 25.6, 14.6, 5.4, 14, 3.4); b.box(mt(IRON), 0, 6, 19.4, 14.4, 3.8, .2)
    door(b, 0, .5, 4.6, 8.2, CREAM, y=fy - .35, glass=.72, frame=BURG, step=STONE)
    for sx in (-1, 1):
        window(b, sx * 7.4, 2.7, 6.6, 5.4, y=fy - .35, frame=CREAM, mull=(2, 1), box=(RED, PINKH, WHITE)); b.frustum(gw('#ffe9a6'), sx * 3.5, fy - .7, 6.4, .5, .5, .9, .8, .8); b.frustum(mt(IRON), sx * 3.5, fy - .7, 7.3, 1, 1, .35, .1, .1); b.fx('glow', sx * 3.5, fy - .9, 6.8, s=4.5)
        pot(b, sx * 3.7, fy - 1.9, .5, 1, col=STONED, plant='topiary')
        with b.at(sx * 7, 2, 16.2): b.box(sc(CREAM), 0, 0, -1.4, 3.2, 3, 3.4, bev=.12, seg=1); window(b, 0, -.9, 1.8, 2, y=-1.5, frame=BURG, sill=False); b.gable(M('shingle', '#4a4048'), None, 0, 0, 2, 3.6, 3.4, 1.3, over=.3, t=.3, ridge='y')
    sign(b, 'TABLE FOR TWO', 0, 10.95, y=fy - .5, size=1.7, col=GOLD, board=BURG, w=24.3); awning(b, 0, 10.1, 23.4, y=fy - .4, cols=(RED, WHITE), out=4, drop=1.7)
    chimney(b, -8.5, 9, 14, 7.5, w=2.2)
    for wall, rz in ((12, PI / 2), (-12, -PI / 2)):
        with b.at(wall, 6, 0, rz=rz): [window(b, x, 4.6, 3.4, 5, frame=BURG, shut=BURG) for x in (-3.2, 3.2)]
    with b.at(0, 12.5, 0, rz=PI): [window(b, x, 4.6, 3.4, 5, frame=BURG) for x in (-7, 0, 7)]
    with b.at(0, -8.4, .5, s=1.5):                                                           # the one table
        cafe(b, 0, 0, 0, cloth=WHITE); tz = 2.12
        b.cyl(pl(WHITE), 0, .55, tz, .1, .5, seg=6); b.ball(bu('#ffc84a'), 0, .55, tz + .62, .1, 1.5, sub=1); b.fx('glow', 0, .55, tz + .6, s=3)
        for sx in (-1, 1): b.cyl(pl(WHITE), sx * .85, -.1, tz, .42, .05, seg=12); b.torus(mt(GOLD), sx * .85, -.1, tz + .04, .4, .02, 12, 3); b.box(mt(SILVER), sx * .85 + sx * .5, -.1, tz, .05, .6, .03)
        wineglass(b, .55, .5, tz, '#8e1a2a', 1.15, .3); wineglass(b, -.55, .5, tz, '#e8963a', 1.15, .3)
        b.lathe(pl(SKY), 0, -.85, tz, [(.14, 0), (.2, .3), (.1, .5)], 6); b.tube(lf('#4a8a48'), [(0, -.85, tz + .5), (0, -.9, tz + 1.1)], .025, 3, joint=False); b.ball(pl(RED), 0, -.9, tz + 1.15, .13, sub=1)
        b.ball(pl(RED), -.13, -.05, tz + .22, .17, sub=1); b.ball(pl(RED), .13, -.05, tz + .22, .17, sub=1); b.lathe(pl(RED), 0, -.05, tz + .02, [(0, 0), (.28, .2)], 4, a0=PI / 4)
    for sx in (-1, 1):
        b.box(pk(BURG), sx * 12.6, -12.9, .5, 7, 1.7, 1.5, bev=.12, seg=1); b.box(lf('#3f8a48'), sx * 12.6, -12.9, 1.9, 6.6, 1.5, 1.5, bev=.5, seg=2); [b.ball(pl((PINKH, WHITE, RED)[k % 3]), sx * 12.6 - 2.8 + k * .8, -13.5, 3 + (k % 2) * .3, .22, sub=1) for k in range(8)]
        b.tube(mt(IRON), [(sx * 16, -13.6, .5), (sx * 16, -13.6, 9.2)], .12, 5, joint=False); lights(b, (sx * 16, -13.6, 9.2), (sx * 11.6, fy - .6, 13.2), 9, 1.2)
    lights(b, (-16, -13.6, 9.2), (16, -13.6, 9.2), 19, 1.8)
    with b.at(5.6, fy - 2.4, .5, rz=-.3): b.tube(mt(IRON), [(0, 0, 0), (0, 0, 3.6)], .1, 4, joint=False); b.cyl(mt(IRON), 0, 0, 0, .7, .15, seg=8); [b.box(pl(c), 0, -.35 - k * .02, 3 + k * .02, w, .08, h, bev=0) for k, (c, w, h) in enumerate(((BURG, 2, 2.6), (CREAM, 1.7, 2.3)))]; [b.box(pl(BURG), 0, -.44, 3.5 + j * .42, 1.2 - (j % 2) * .3, .03, .1) for j in range(4)]
    with b.at(-9.6, -6.4, .5, rz=.4):
        for s in (-1, 1):
            with b.at(0, s * .7, 0, rx=s * .22): b.box(pk(WOODL), 0, 0, 0, 2.6, .2, 3.6); b.box(pl(INK), 0, -s * .12, .4, 2.1, .1, 2.8)
        b.ball(pl(PINKH), -.26, -1, 2.3, .34, sub=1); b.ball(pl(PINKH), .26, -1, 2.3, .34, sub=1); b.lathe(pl(PINKH), 0, -1, 1.5, [(0, 0), (.55, .65)], 4, a0=PI / 4)
    barrel(b, 10.4, -5.4, .5, 1.5, 3.2); b.lathe(mt(SILVER), 10.4, -5.4, 3.7, [(.7, 0), (.95, 1.4), (1, 1.4)], 10)
    with b.at(10.6, -5.4, 4.2, ry=.35): bottle(b, 0, 0, 0, '#2a3a2a', 2.2, .34, GOLD)
    cat(b, -4.4, fy - 2, .5, WHITE, rz=.5); bike(b, -14.6, 1, .5, rz=PI / 2, col=BURG, basket=True); lamp(b, 15.4, -6, .5, 9.5, style='hook', rz=PI)
    put(b, 'table')
    c = Build(); c.lathe(mt(SILVER), 0, 0, 0, [(1.05, 0), (1.02, .3), (.72, .8), (.2, 1.05), (0, 1.08)], 14); c.ball(mt(SILVER), 0, 0, 1.2, .15, sub=1); c.fx('heart', 0, 0, .3, r=.05)
    put(c, 'table', 'cloche', (0, -8.5, .5 + 2.14 * 1.5), {'lift': ax3((0, 0, 2.6)), 'open': [AX['x'], .3]})

# ------------------------------------------------------------------ Spicy Village
def dumplings():
    random.seed(13); b = Build(); fy = 1; RADII['dumplings'] = 21; R2, DR, ROOF = '#c8322a', '#8a2d22', ti('#3a3432')
    b.poly(pv('#dcd4c0'), rrect(37, 33, 3), 0, .5)
    b.box(pk(R2), 0, 7.5, .5, 24, 13, 11.5, bev=.2, seg=1); b.box(st(STONED), 0, 7.5, .5, 24.5, 13.5, 1.4, bev=.12, seg=1)
    for x in (-11.6, -4, 4, 11.6): b.cyl(pl(DR), x, fy - .4, .5, .55, 11.5, seg=10); b.cyl(mt(GOLD), x, fy - .4, .5, .72, .45, seg=10); b.cyl(mt(GOLD), x, fy - .4, 11.4, .72, .5, seg=10)
    b.pagoda(ROOF, 0, 7.5, 12, 31, 20, 5.2, curl=1.9, under=pl(DR)); b.box(pk(R2), 0, 7.5, 15.6, 12.5, 7.6, 4.2, bev=.15, seg=1); b.pagoda(ROOF, 0, 7.5, 19.8, 17.5, 12, 3.8, curl=1.4, under=pl(DR)); b.lathe(mt(GOLD), 0, 7.5, 23.5, [(.7, 0), (.4, .5), (.6, .9), (0, 1.8)], 8)
    for sx in (-1, 1):
        for sy in (-1, 1): b.ball(mt(GOLD), sx * 15.5, 7.5 + sy * 10, 13.95, .4, sub=1); b.ball(mt(GOLD), sx * 8.75, 7.5 + sy * 6, 21.25, .32, sub=1)
        b.box(M('glass', '#ffd9a0'), sx * 3.4, 3.62, 16.6, 3.2, .2, 2.2); [b.box(mt(GOLD), sx * 3.4 - 1.6 + k * .8, 3.5, 16.6, .1, .12, 2.2) for k in range(5)]; b.box(mt(GOLD), sx * 3.4, 3.5, 17.6, 3.2, .12, .1)
        b.prism(PANES[0], arc(sx * 7.7, 6, 2.2, 0, TAU, 20)[:-1], fy - .06, .2)                # the round windows
        with b.at(sx * 7.7, fy - .2, 6, rx=PI / 2): b.torus(mt(GOLD), 0, 0, 0, 2.25, .22, 20, 5)
        for k in (-1, 0, 1): b.box(mt(GOLD), sx * 7.7 + k * 1.1, fy - .16, 6 - 2.2 * math.cos(k * .52), .1, .1, 4.4 * math.cos(k * .52)); b.box(mt(GOLD), sx * 7.7, fy - .16, 6 + k * 1.1 - .05, 4.4 * math.cos(k * .52), .1, .1)
        for x in (sx * 5.6, sx * 10.6): lantern(b, x, fy - 2.6, 11.7, .95)
        with b.at(sx * 2.9, fy - 1.3, .5):                                                   # bamboo in a pot by the door
            b.lathe(pl(NAVY), 0, 0, 0, [(.6, 0), (.8, 1.1), (.7, 1.3)], 8)
            for k in range(4): x, y = math.cos(k * 1.7) * .3, math.sin(k * 1.7) * .3; b.tube(lf('#7aae4a'), [(x, y, 1.2), (x * 1.4, y * 1.4, 5 + k * .5)], .09, 4, joint=False); [b.ball(lf('#5fa052'), x * 1.4 + .3 * (j % 2 * 2 - 1), y * 1.4, 3 + j * .7 + k * .3, .34, .35, sub=1, sx=1.6) for j in range(3)]
    door(b, 0, .5, 4.4, 8, DR, y=fy, frame=GOLD, knob=GOLD, panels=2, step=STONE); [b.ball(mt(GOLD), sx * 1 + dx, fy - .5, 2 + j * 1.6, .1, sub=1) for sx in (-1, 1) for dx in (-.6, .6) for j in range(4)]
    sign(b, 'SPICY VILLAGE', 0, 9.85, y=fy - .7, size=1.5, col=GOLD, board=INK, frame=GOLD, w=15.4); b.text(ne('#ff5aa8'), 'OPEN', 7.7, fy - .36, 2.1, 1, .18)
    with b.at(0, -8.6, .5):                                                                  # the steamer, with ten dumplings: five each
        for k in range(2):
            b.lathe(pk(BAMBOO), 0, 0, k * 1.9, [(3.7, 0), (3.7, 1.9), (3.4, 1.9), (3.4, .3), (0, .3)], 22); [b.torus(pk('#b08a5a'), 0, 0, k * 1.9 + z, 3.74, .13, 22, 4) for z in (.2, 1.7)]
        for sx in (-1, 1):
            for dx, dy in ((1.1, 0), (2.35, .95), (2.35, -.95), (1.2, 1.95), (1.2, -1.95)):
                x, y, z = sx * dx, dy, 2.6; b.ball(pl('#f8f0dc'), x, y, z, .64, .72); [b.ball(pl('#efe4c8'), x + (j - 1.5) * .22, y, z + .46 - abs(j - 1.5) * .05, .14, sub=1) for j in range(4)]; b.ball(pl('#4a2a1a'), x + .1, y - .2, z + .42, .26, .3, sub=1); b.ball(pl(RED), x - .12, y + .12, z + .5, .08, sub=1)
        b.fx('steam', 0, 0, 3.4, s=1.3)
    with b.at(-11.2, -8.4, .5, rz=.12):                                                      # a table across which to share them
        b.box(pk(WOOD), 0, 0, 2.1, 3.8, 3.2, .28, bev=.1, seg=1); [b.box(pk(WOODD), x, y, 0, .28, .28, 2.1) for x in (-1.6, 1.6) for y in (-1.3, 1.3)]
        for sx in (-1, 1): b.lathe(pl(RED), sx * 3, 0, 0, [(.75, 0), (.6, .7), (.9, 1.5), (.9, 1.65), (0, 1.65)], 10)
        b.cyl(pl(WHITE), 0, 0, 2.38, 1.05, .1, seg=14); b.ball(pl('#e8d08a'), 0, 0, 2.5, .85, .42); [b.ball(lf('#4f9a50'), math.cos(k * 1.3) * .5, math.sin(k * 1.3) * .5, 2.84, .1, sub=1) for k in range(7)]
        for sx in (-1, 1): [b.tube(pk(WOODL), [(sx * 1.2 + j * .12, -.9, 2.42), (sx * 1.2 + j * .12, .5, 2.42)], .04, 3, joint=False) for j in (0, 1)]; b.cyl(pl(WHITE), sx * 1.3, 1, 2.38, .28, .12, seg=8); b.cyl(pl('#3a2218'), sx * 1.3, 1, 2.44, .22, .08, seg=8)
        bottle(b, .3, 1.2, 2.38, '#3a2218', 1.1, .2, RED); b.lathe(cl('#f0a090'), -.3, 1.2, 2.38, [(.24, 0), (.24, .6)], 6); b.cyl(pl('#c8322a'), -.3, 1.2, 2.4, .2, .5, seg=6); b.cyl(mt(GOLD), -.3, 1.2, 2.98, .25, .1, seg=6)
    with b.at(10.8, -8.6, .5):                                                               # the lucky cat (its paw waves)
        b.box(pl(R2), 0, 0, 0, 3.2, 3, 1.2, bev=.15, seg=1); b.box(mt(GOLD), 0, 0, 1.2, 3.4, 3.2, .15); b.ball(pl(WHITE), 0, 0, 2.6, 1.3, 1.1); b.ball(pl(WHITE), 0, -.2, 4.4, 1.05, .92)
        for sx in (-1, 1): b.lathe(pl(WHITE), sx * .6, -.2, 5, [(.42, 0), (0, .75)], 4); b.lathe(pl(R2), sx * .6, -.3, 5.06, [(.24, 0), (0, .5)], 4); b.ball(pl(INK), sx * .4, -1.12, 4.6, .12, sub=1); b.ball(pl(PINK), sx * .62, -1, 4.2, .16, sub=1)
        b.torus(pl(R2), 0, -.1, 3.55, .95, .16, 14, 5); b.ball(mt(GOLD), 0, -1.05, 3.4, .26, sub=1); b.box(mt(GOLD), 0, -1.25, 1.9, 1.1, .2, 1.5, bev=.1, seg=1); b.ball(pl(WHITE), -1.1, -.6, 2.3, .42, sub=1)
    for k in range(3): b.ball(pl(('#efe6d0', '#e8dcc0', '#efe6d0')[k]), -15.2 + (k % 2) * .5, 1.5 + (k % 2) * .4, 1.1 + k * 1.05, 1.5, .5, sx=1, sy=1.25); b.box(pl(R2), -15.2 + (k % 2) * .5, .1 + (k % 2) * .4, .95 + k * 1.05, 1, .1, .4)
    crate(b, 15.3, 1.6, .5, 2.4, .1); [b.tube(lf('#5fae54'), [(15 + (k % 3) * .4, 1.3 + (k // 3) * .5, 1.4), (15 + (k % 3) * .4 + .1, 1.3 + (k // 3) * .5, 3.4)], .1, 4, joint=False) for k in range(6)]
    for sx in (-1, 1): b.tube(mt(IRON), [(sx * 16.6, -14.2, .5), (sx * 16.6, -14.2, 8)], .12, 5, joint=False)
    lights(b, (-16.6, -14.2, 8), (16.6, -14.2, 8), 17, 1.6, (RED, '#ffb43a')); lights(b, (-16.6, -14.2, 8), (-14, fy - 1.5, 12.6), 8, 1, (RED, '#ffb43a')); lights(b, (16.6, -14.2, 8), (14, fy - 1.5, 12.6), 8, 1, (RED, '#ffb43a'))
    with b.at(5.6, fy - 2.6, .5, rz=-.25):                                                   # the menu, with pictures
        for a in (-.5, .5): b.tube(pk(WOODD), [(a * 2.4, .5, 0), (a * 1.6, 0, 4.6)], .1, 4, joint=False)
        b.box(pl(CREAM), 0, 0, 1.6, 3, .16, 3, rot=0); [b.box(pl((('#e8d08a', '#f8f0dc', '#c8322a', '#4f9a50', '#e8963a', '#f8f0dc'))[j * 2 + i]), -.7 + i * 1.4, -.1, 1.9 + j * .9, 1.1, .05, .7) for i in range(2) for j in range(3)]
    for x, y in ((-6.6, -13.4), (6, -13.8)): b.lathe(pl(RED), x, y, .5, [(.75, 0), (.6, .7), (.9, 1.5), (.9, 1.65), (0, 1.65)], 10)
    lamp(b, 16, -4, .5, 9.5, style='hook', rz=PI)
    put(b, 'dumplings')
    l = Build(); l.lathe(pk(BAMBOO), 0, 0, 0, [(3.85, 0), (3.85, .55), (3.3, 1.15), (1.5, 1.75), (0, 1.9)], 22); l.torus(pk('#b08a5a'), 0, 0, .3, 3.88, .14, 22, 4); l.tube(pk('#b08a5a'), [(-.7, 0, 1.8), (-.5, 0, 2.5), (.5, 0, 2.5), (.7, 0, 1.8)], .14, 5)
    put(l, 'dumplings', 'lid', (0, -8.6, 4.4), {'lift': ax3((0, .8, 4)), 'open': [AX['x'], .5], 'bob': [.08, 2, 0]})
    p = Build(); p.tube(pl(WHITE), [(0, 0, 0), (0, -.3, 1.2)], .36, 6); p.ball(pl(WHITE), 0, -.4, 1.5, .48); p.ball(pl(PINK), 0, -.82, 1.5, .2, sub=1)
    put(p, 'dumplings', 'paw', (11.9, -9.1, 3.8), {'swing': [AX['x'], .32, 3.2, 0, .3]})

# ------------------------------------------------------------------ the bar
def bar():
    random.seed(14); b = Build(); fy = -5; RADII['bar'] = 20; DG, BR = '#24493f', '#c9a24a'
    b.poly(pv('#d4cec0'), rrect(32, 29, 3), 0, .5)
    b.box(pk(DG), 0, 2, .5, 22, 14, 9.6, bev=.2, seg=1); b.box(sc('#efe2c8'), 0, 2, 10.1, 22, 14, 9, bev=.2, seg=1); b.box(pk(DG), 0, 2, 19.1, 23.2, 15.2, .9, bev=.2, seg=1); b.box(sc('#efe2c8'), 0, 2, 20, 21.6, 13.6, 1.2); b.box(pv('#a8a49c'), 0, 2, 21.2, 20.4, 12.4, .1)
    window(b, -4.6, 3, 10.4, 5.2, y=fy, frame=BR, mull=(3, 0)); b.box(pk(WOODD), -4.6, fy - .5, 5.4, 10, .7, .16)
    for k in range(9): bottle(b, -9 + k * 1.1, fy - .75, 2.56 if k % 2 else 5.56, ('#2a3a2a', '#d98a3a', '#8e1a2a', '#3a5a8a', '#e8d6b8', '#2a2a33', '#4f9a50', '#c8463a', '#e8963a')[k], 1.5 + (k % 3) * .25, .3, (GOLD, RED, WHITE)[k % 3])
    door(b, 7, .5, 4, 8.2, DG, y=fy, frame=BR, knob=GOLD, panels=1, step=STONE); b.prism(PANES[0], arc(7, 6.8, .85, 0, TAU, 14)[:-1], fy - .52, .1)
    with b.at(7, fy - .55, 6.8, rx=PI / 2): b.torus(mt(GOLD), 0, 0, 0, .9, .14, 14, 4)
    sign(b, 'THE BAR', -1.5, 11.1, y=fy - .45, size=2.2, col=GOLD, board=INK, frame=GOLD, w=14)
    for x in (-7, 0, 7): window(b, x, 14, 3.4, 3.8, y=fy, frame=DG, box=(RED, PINKH) if x else None, shut=DG if x else None)
    for sx in (-1, 1): b.frustum(gw('#ffcf7a'), -1.5 + sx * 8, fy - .5, 10.6, .5, .5, 1, .8, .8); b.frustum(mt(IRON), -1.5 + sx * 8, fy - .5, 11.6, 1, 1, .4, .1, .1); b.fx('glow', -1.5 + sx * 8, fy - .7, 11.1, s=5, c=[1, .75, .4])
    for k in range(22): b.ball(lf(random.choice((LEAF, '#4a8a48', '#3f8a48'))), -10.6 + random.uniform(-.8, 1.2), fy - .15, 1 + k * .85 + random.uniform(-.3, .3), random.uniform(.7, 1.1), sub=1, sy=.35)
    for wall, rz in ((11, PI / 2), (-11, -PI / 2)):
        with b.at(wall, 2, 0, rz=rz): [window(b, x, z, 3.2, 4, frame=DG) for x in (-3.4, 3.4) for z in (4, 13.6)]
    with b.at(0, 9, 0, rz=PI): [window(b, x, z, 3.2, 4, frame=DG) for x in (-6.5, 0, 6.5) for z in (4, 13.6)]
    b.tube(mt(IRON), [(10.6, fy, 16), (10.6, fy - 3.2, 16)], .12, 5, joint=False); b.tube(mt(IRON), [(10.6, fy, 14.4), (10.6, fy - 2.3, 16)], .08, 4, joint=False)
    nz, fr = ne('#5af0e0'), mt(IRON)                                                         # a neon glass on the roof
    with b.at(-6, fy + 1.2, 21.3):
        for x in (-2.6, 2.6): b.tube(fr, [(x, .3, 0), (x, .3, 7.4)], .1, 4, joint=False)
        b.tube(fr, [(-2.6, .3, 7.4), (2.6, .3, 7.4)], .1, 4, joint=False); b.tube(nz, [(-2.3, 0, 6.8), (2.3, 0, 6.8), (0, 0, 3.9), (-2.3, 0, 6.8)], .2, 6); b.tube(nz, [(0, 0, 3.9), (0, 0, 1.3)], .2, 6, joint=False); b.tube(nz, [(-1.4, 0, 1.2), (1.4, 0, 1.2)], .2, 6, joint=False)
        b.ball(ne('#ff5aa8'), .6, 0, 5.9, .42); b.tube(ne('#ff5aa8'), [(.6, 0, 5.9), (2.2, 0, 8)], .1, 5, joint=False); b.fx('glow', 0, -.3, 4.5, s=9, c=[.4, 1, .95])
    barrel(b, -9.4, fy - 5, .5); b.cyl(pk(WOODL), -9.4, fy - 5, 3.7, 2, .2, seg=14); barrel(b, -3.8, fy - 7, .5); b.cyl(pk(WOODL), -3.8, fy - 7, 3.7, 2, .2, seg=14)
    z = 3.9                                                                                  # what is on the menu: a spritz, a gin and tonic, a mezcal, wine
    b.lathe(cl('#eef6f8'), -9.9, fy - 5.2, z, [(.3, 0), (.3, .05), (.05, .1), (.05, .7), (.5, 1.2), (.55, 1.9)], 8); b.lathe(pl('#f08a3a'), -9.9, fy - 5.2, z, [(0, .9), (.42, 1.25), (.48, 1.7), (0, 1.7)], 8); b.cyl(pl('#f6a83a'), -9.6, fy - 5.2, z + 1.6, .3, .06, seg=8)
    b.lathe(cl('#eef6f8'), -8.7, fy - 4.5, z, [(.36, 0), (.42, 1.5)], 8); b.cyl(pl('#dff0ea'), -8.7, fy - 4.5, z + .05, .34, 1.1, seg=8); b.ball(lf('#7ac043'), -8.6, fy - 4.6, z + 1.25, .2, .5, sub=1); b.tube(pl(INK), [(-8.8, fy - 4.5, z + .3), (-8.5, fy - 4.3, z + 2.1)], .035, 3, joint=False)
    b.lathe(pl('#9a5a34'), -3.4, fy - 6.6, z, [(.2, 0), (.34, .5), (.3, .5), (0, .2)], 8); b.lathe(pl('#9a5a34'), -4.3, fy - 6.8, z, [(.2, 0), (.34, .5), (.3, .5), (0, .2)], 8); bottle(b, -3.8, fy - 7.6, z, '#e8e4d0', 1.9, .3, WOODL, label=CREAM); b.prism(pl('#f6e04a'), arc(-3.2, z + .25, .3, 0, PI, 6), fy - 7.2, .14)
    wineglass(b, -4.5, fy - 7.4, z, '#8e1a2a', 1.4, .36)
    for x, y in ((-12, fy - 3.4), (-6.8, fy - 3.6), (-1.2, fy - 8.6), (-6.2, fy - 8.8)): b.cyl(pk(WOODL), x, y, 2.2, .8, .22, seg=10); [b.tube(pk(WOODD), [(x + math.cos(a) * .7, y + math.sin(a) * .7, .5), (x + math.cos(a) * .4, y + math.sin(a) * .4, 2.2)], .09, 4, joint=False) for a in (.5, 2.6, 4.7)]
    with b.at(2.4, fy - 7, .5, rz=-.15):                                                     # the chalkboard
        for s in (-1, 1):
            with b.at(0, s * .9, 0, rx=s * .2): b.box(pk(WOODL), 0, 0, 0, 5, .2, 5.2); b.box(pl(INK), 0, -s * .12, .5, 4.4, .1, 4.2)
        for j, (s, c) in enumerate((('MEZCAL', '#f6e04a'), ('SPRITZ', '#f6a05a'), ('GIN & TONIC', '#9ae0c8'), ('WINE', '#f4a8c0'))):
            with b.at(0, -1.02 + j * .19, 0, rx=-.2): b.text(pl(c), s, 0, 0, 3.9 - j * .95, .6, .06, font='Fredoka-Bold')
    with b.at(10.6, fy - 5.6, .5, rz=.2):                                                    # wine on ice
        b.box(mt(SILVER), 0, 0, .9, 4, 2, 1.3, bev=.2, seg=1); [b.tube(mt(SILVER), [(x, y, 0), (x, y, .9)], .1, 4, joint=False) for x in (-1.6, 1.6) for y in (-.7, .7)]; [b.ball(pl(WHITE), -1.5 + (k % 6) * .6, -.5 + (k // 6) * .5, 2.2, .3, sub=1) for k in range(18)]
        for k, c in enumerate(('#8e1a2a', '#e8e4b0', '#e8963a', '#f4a8a8')):
            with b.at(-1.3 + k * .85, 0, 1.6, rx=.25 * (k % 2 * 2 - 1)): bottle(b, 0, 0, 0, c if k else '#2a3a2a', 2.3, .3, (REDD, GOLD, GOLD, PINK)[k], label=CREAM)
    crate(b, 12.6, fy - 1.4, .5, 2.2, .1); [bottle(b, 12.2 + (k % 2) * .8, fy - 1.7 + (k // 2) * .6, 1, ('#2a3a2a', '#6b4428')[k % 2], 1.7, .26) for k in range(4)]
    for k in range(2): b.lathe(mt(SILVER), 13.4, 3 + k * 2.6, .5, [(1, 0), (1.1, .2), (1.1, 2.4), (1, 2.6), (0, 2.6)], 12); b.torus(mt(GREY), 13.4, 3 + k * 2.6, 1.8, 1.12, .08, 12, 4)
    for sx in (-1, 1): b.tube(mt(IRON), [(sx * 14.6, -13, .5), (sx * 14.6, -13, 8.6)], .12, 5, joint=False); lights(b, (sx * 14.6, -13, 8.6), (sx * 11, fy - .5, 19), 10, 1.4)
    lights(b, (-14.6, -13, 8.6), (14.6, -13, 8.6), 17, 1.7); pigeon(b, 4, fy + .4, 21.2, rz=.4); bin(b, 14, -9, .5); b.fx('note', 7, fy - 1.4, 7)
    put(b, 'bar')
    s = Build(); s.tube(mt(IRON), [(0, 0, 0), (0, 0, -.6)], .06, 4, joint=False)
    with s.at(0, 0, -2.5, rz=PI / 2, rx=PI / 2): s.cyl(pk(WOODD), 0, 0, -.2, 1.9, .4, seg=16); s.cyl(pl(DG), 0, 0, -.26, 1.6, .52, seg=16)
    for sx in (-1, 1): s.prism(mt(GOLD), [(-.9, -1.8), (.9, -1.8), (0, -2.9)], sx * .28 - .03, .06); s.box(mt(GOLD), 0, sx * .28, -3.6, .1, .06, .8); s.box(mt(GOLD), 0, sx * .28, -3.7, .9, .06, .1)
    put(s, 'bar', 'sign', (10.6, fy - 2.8, 15.9), {'swing': [AX['y'], .13, 1.5, 0, .5]})
    g = Build(); g.lathe(cl('#eef6f8'), 0, 0, 0, [(1.7, 0), (1.7, .16), (.2, .45), (.2, 3.3), (2.7, 5.3), (3.1, 7.6), (2.9, 7.6), (2.55, 5.5), (0, 3.6)], 18); g.lathe(pl('#f08a3a'), 0, 0, 0, [(0, 3.8), (2.4, 5.45), (2.75, 7), (0, 7)], 18)
    for x, y, r in ((1, .5, .4), (-.9, -.7, 1.1), (-.3, 1.1, 2)): g.box(cl('#f4fbfd'), x, y, 6.5, 1.2, 1.2, 1.2, rot=r, bev=.15, seg=1)
    with g.at(2.6, 0, 7.5, rz=.4, ry=-.25): g.prism(pl('#f6a83a'), arc(0, 0, 1.5, 0, TAU, 16)[:-1], -.14, .28); g.prism(pl('#fbd08a'), arc(0, 0, 1.15, 0, TAU, 16)[:-1], -.17, .34)
    g.tube(pl(INK), [(-1, .4, 4.4), (-2.3, .9, 9.6)], .16, 6, joint=False); g.fx('bubble', 0, 0, 7.2, r=.2)
    put(g, 'bar', 'spritz', (4.6, 3.2, 21.3), {'spin': [AX['z'], .3, 1.6], 'lift': ax3((0, 0, 2)), 'bob': [.2, 1.2, 0]})

# ------------------------------------------------------------------ the jail (for the too-tipsy)
def jail():
    random.seed(15); b = Build(); fy = -5; RADII['jail'] = 20; S1, S2, ir = '#9aa49e', '#6a746e', mt(IRON)
    b.poly(pv('#c8c8c0'), rrect(32, 28, 3), 0, .5)
    b.box(st(S1), -2, 2, .5, 22, 14, 14, bev=.2, seg=1); b.box(st(S2), -2, 2, .5, 22.6, 14.6, 2, bev=.15, seg=1); b.box(st(S2), -2, 2, 14.5, 23, 15, 1.2, bev=.15, seg=1)
    for k in range(8): [b.box(st(S1), -12.2 + k * 2.92, 2 + sy * 6.9, 15.7, 1.7, 1.2, 1.6, bev=.1, seg=1) for sy in (-1, 1)]
    for k in range(5): [b.box(st(S1), -2 + sx * 10.9, -3.8 + k * 2.9, 15.7, 1.2, 1.7, 1.6, bev=.1, seg=1) for sx in (-1, 1)]
    door(b, -8.4, .5, 4.4, 8, '#3a4440', y=fy, frame=S2, knob=SILVER, panels=0, step=S2); [b.ball(mt(SILVER), -8.4 + dx, fy - .5, 1.6 + j * 1.5, .12, sub=1) for dx in (-1.5, 0, 1.5) for j in range(5) if not (dx == 0 and j == 3)]
    b.box(pl('#1c2024'), -8.4, fy - .5, 5.6, 1.8, .06, 1.2); [b.tube(ir, [(-9 + k * .6, fy - .56, 5.6), (-9 + k * .6, fy - .56, 6.8)], .06, 3, joint=False) for k in range(3)]
    b.box(mt(GOLD), -6.9, fy - .6, 3.7, .8, .3, .7, bev=.08, seg=1); b.tube(mt(SILVER), [(-7.15, fy - .6, 4.4), (-7.15, fy - .6, 4.8), (-6.65, fy - .6, 4.8), (-6.65, fy - .6, 4.4)], .07, 4)
    for x in (.4, 6):                                                                        # barred windows
        b.box(pl('#1c2024'), x, fy + .05, 4.2, 3.6, .3, 3.6); b.box(st(S2), x, fy - .2, 3.7, 4.4, .6, .5, bev=.08, seg=1); b.box(st(S2), x, fy - .2, 7.8, 4.4, .6, .5, bev=.08, seg=1)
        for k in range(4): b.tube(ir, [(x - 1.2 + k * .8, fy - .2, 4.2), (x - 1.2 + k * .8, fy - .2, 7.8)], .1, 4, joint=False)
        b.tube(ir, [(x - 1.8, fy - .2, 6), (x + 1.8, fy - .2, 6)], .08, 4, joint=False)
    for x, s in ((-4.9, 0), (-3, 1)):                                                        # two posters by the door
        b.box(pl(CREAM), x, fy - .1, 3, 1.7, .1, 2.6, rot=0); b.text(pl(REDD), 'WANTED', x, fy - .2, 5.05, .36, .05, font='Fredoka-Bold'); b.ball(pl(INK), x, fy - .16, 4.3, .34, sy=.3, sub=1); b.prism(pl(INK), [(x - .6, 3.25), (x + .6, 3.25), (x + .4, 3.9), (x - .4, 3.9)], fy - .2, .06)
        if s: [b.ball(pl(INK), x + dx, fy - .16, 4.1 - abs(dx) * .6, .22, sy=.3, sub=1) for dx in (-.4, .4)]
    sign(b, 'JAIL', -2, 11, y=fy - .4, size=2.6, col=INK, board=CREAM, frame=S2, w=11.6); sign(b, 'DEPT. OF TIPSY', -2, 9, y=fy - .35, size=.78, col=WHITE, board=REDD, w=8.6, font='Fredoka-Bold', pad=.7, depth=.14)
    b.box(mt(GREYD), -2, 2, 15.7, 2.4, 1.6, .6, bev=.12, seg=1); b.ball(bu('#3c7af0'), -2.6, 2, 16.6, .6); b.ball(bu('#ff4a3a'), -1.4, 2, 16.6, .6); b.fx('glow', -2, 2, 16.9, s=7, c=[.5, .6, 1])
    b.tube(mt(SILVER), [(-13 + t * .36, fy + .5 + .55 * math.cos(t * 1.15), 17.9 + .55 * math.sin(t * 1.15)) for t in range(62)], .045, 3, joint=False)
    with b.at(10.6, 6.2, .5):                                                                # the watchtower
        b.box(st(S1), 0, 0, 0, 6.4, 6.4, 22, bev=.2, seg=1); b.box(st(S2), 0, 0, 0, 7, 7, 2, bev=.15, seg=1); b.box(st(S2), 0, 0, 22, 8.6, 8.6, .6, bev=.12, seg=1)
        for z in (7, 14): b.box(pl('#1c2024'), 0, -3.22, z, 1.1, .1, 2.6); b.box(pl('#1c2024'), -3.22, 0, z, .1, 1.1, 2.6)
        for sx in (-1, 1):
            for sy in (-1, 1): b.tube(mt(GREYD), [(sx * 3.9, sy * 3.9, 22.6), (sx * 3.9, sy * 3.9, 27)], .14, 5, joint=False)
        for h in (23.6, 24.6): b.tube(mt(GREYD), [(-3.9, -3.9, h), (3.9, -3.9, h), (3.9, 3.9, h), (-3.9, 3.9, h), (-3.9, -3.9, h)], .08, 4)
        b.frustum(M('shingle', '#4a5650'), 0, 0, 27, 9.6, 9.6, 3.4, .3, .3); b.ball(mt(GOLD), 0, 0, 30.5, .3, sub=1)
    with b.at(-13.6, fy - 2.2, .5):                                                          # the sentry box, and the pigeon on duty
        b.box(pl(WHITE), 0, 0, 0, 2.8, 2.6, 5.2, bev=.12, seg=1); b.box(pl('#1c2024'), 0, -1.25, .3, 1.8, .2, 4); b.frustum(pl(S2), 0, 0, 5.2, 3.4, 3.2, 1.4, .3, .3)
        for k in range(4): b.prism(pl(INK), [(-1.4 + k * .7, 4.3), (-1.05 + k * .7, 4.3), (-.7 + k * .7, 5.2), (-1.05 + k * .7, 5.2)], -1.34, .06)
    pigeon(b, -13.6, fy - 4.6, .5, rz=.2, s=1.7, hat=NAVY)
    with b.at(-11.4, -11.4, .5):                                                             # a ball and chain
        b.ball(pl(INK), 0, 0, 1.1, 1.15); b.torus(mt(GREYD), 0, 0, 2.3, .28, .09, 8, 4)
        for k in range(6):
            with b.at(.9 + k * .62, .2 * (k % 2), .25, rx=PI / 2 * (k % 2)): b.torus(mt(GREYD), 0, 0, 0, .34, .09, 8, 4)
        with b.at(5, 0, .6, rx=PI / 2): b.torus(mt(GREYD), 0, 0, 0, .7, .16, 12, 4)
    for x in (4.6, 13.8): b.tube(pk(WOODD), [(x, -11.8, .5), (x, -11.8, 6.6)], .16, 5, joint=False)   # the washing line: stripes
    b.tube(pl(WHITE), sag((4.6, -11.8, 6.4), (13.8, -11.8, 6.4), 8, .5), .04, 3, joint=False)
    with b.at(7.4, -11.8, 5.9):
        b.box(pl(WHITE), 0, 0, -3, 2.4, .1, 3); [b.box(pl(INK), 0, 0, -2.8 + k * .62, 2.44, .14, .3) for k in range(5)]
        for sx in (-1, 1):
            with b.at(sx * 1.2, 0, -.2, ry=sx * .7): b.box(pl(WHITE), sx * .7, 0, -.5, 1.4, .1, .9); [b.box(pl(INK), sx * (.3 + k * .5), 0, -.52, .22, .14, .94) for k in range(3)]
    with b.at(11.4, -11.8, 5.9):
        for sx in (-1, 1): b.box(pl(WHITE), sx * .62, 0, -3.6, 1.1, .1, 3.6); [b.box(pl(INK), sx * .62, 0, -3.4 + k * .62, 1.14, .14, .3) for k in range(6)]
    b.cyl(pl('#1c2024'), 9.6, -7.2, .5, 1.2, .06, seg=14); [b.ball(pl('#7a5a3c'), 9.6 + math.cos(k * .9) * 1.7, -7.2 + math.sin(k * .9) * 1.5, .7, .6 + (k % 3) * .2, .6, sub=1) for k in range(7)]; b.tube(mt(SILVER), [(11.6, -6.4, .9), (12.6, -5.6, .7)], .06, 4, joint=False); b.ball(mt(SILVER), 11.4, -6.6, .95, .28, .4, sub=1)
    b.box(pl(WHITE), 3.2, fy - 1.4, .5, 1.3, 1.3, 2.6, bev=.1, seg=1); b.lathe(cl('#9ad0f0'), 3.2, fy - 1.4, 3.1, [(.3, 0), (.62, .4), (.62, 1.9), (.5, 2.1), (0, 2.1)], 10); b.cyl(pl('#58b4d8'), 3.2, fy - 1.4, 3.5, .52, 1.2, seg=10); b.box(pl('#3f8ad0'), 3.2, fy - 2.08, 2.2, .3, .1, .3); [b.lathe(pl(WHITE), 4.2, fy - 1.2, .5 + k * .12, [(.16, 0), (.24, .5)], 6) for k in range(4)]
    bench(b, 12, -2.6, .5, rz=PI, col=GREYD, w=4.4); lamp(b, -14.4, -12.4, .5, 9, light='#a8c8ff')
    put(b, 'jail')
    s = Build(); s.cyl(mt(SILVER), 0, 0, -.5, .9, 1, seg=12)                                    # the searchlight, sweeping
    with s.at(0, 0, .6, ry=PI / 2 - .3): s.cyl(mt(GREYD), 0, 0, -.7, .95, 1.6, seg=12); s.cyl(gw('#fff3c0'), 0, 0, .9, .85, .1, seg=12); s.lathe(M('beam', '#fff3c0'), 0, 0, 1, [(.8, 0), (5.5, 30)], 14)
    s.fx('glow', .9, 0, .9, s=6)
    put(s, 'jail', 'light', (10.6, 6.2, 28.6 - 5.2), {'spin': [AX['z'], .7, 1.5]})
    h = Build(); h.tube(mt(GREYD), [(0, 0, 0), (0, 0, -.6)], .06, 4, joint=False)
    for sx in (-1, 1):
        with h.at(sx * .8, 0, -1.6, rx=PI / 2): h.torus(mt(SILVER), 0, 0, 0, .7, .13, 14, 5)
    with h.at(0, 0, -1.1, rx=PI / 2): h.torus(mt(SILVER), 0, 0, 0, .3, .08, 8, 4)
    put(h, 'jail', 'cuffs', (5.6, fy - .7, 12.2), {'swing': [AX['y'], .2, 2, 0, .6]})

# ------------------------------------------------------------------ the Bahamas
def bahamas():
    random.seed(16); b = Build(); RADII['bahamas'] = 20; SD = M('sand', '#f3deaa')
    b.poly(SD, rrect(37, 30, 9, 6), 0, .35)
    with b.at(-6.5, 5, .35):                                                                 # the beach bar under its thatch
        b.lathe(pk(BAMBOO), 0, 0, 0, [(3.5, 0), (4.6, 0), (4.6, 3.2), (5.1, 3.2), (5.1, 3.6), (3.5, 3.6)], 18, closed=True); [b.torus(pk('#b08a5a'), 0, 0, z, 4.64, .12, 18, 4) for z in (.5, 1.6, 2.7)]
        for k in range(6): a = k * TAU / 6 + .5; b.tube(pk(WOODD), [(math.cos(a) * 4.2, math.sin(a) * 4.2, 3.6), (math.cos(a) * 4.2, math.sin(a) * 4.2, 7.6)], .2, 5, joint=False)
        b.tube(pk(WOODD), [(0, 0, 0), (0, 0, 11.4)], .26, 6, joint=False); th = M('thatch', '#c9a25a')
        b.lathe(th, 0, 0, 6.6, [(7.2, 0), (6.9, .5), (3.6, 2.9), (.7, 4.9), (0, 5.1)], 18); b.lathe(M('thatch', '#b89048'), 0, 0, 6.2, [(7.5, 0), (7.3, .5), (6.2, 1.1)], 18); b.lathe(M('thatch', '#d4b06a'), 0, 0, 9, [(3.9, 0), (3.6, .4), (.6, 2.7), (0, 2.9)], 14)
        for k in range(12): a = k * TAU / 12; b.ball(bu(LIGHTS[k % 5]), math.cos(a) * 7.3, math.sin(a) * 7.3, 6, .3, 1.2, sub=1)
        for k, c in enumerate(('#2a3a2a', '#d98a3a', '#e8e4d0', '#8e1a2a', '#3a5a8a')): a = -2.4 + k * .32; bottle(b, math.cos(a) * 4.5, math.sin(a) * 4.5, 3.6, c, 1.6, .26)
        for a in (-1.2, -.7):                                                                # two coconuts with straws and paper umbrellas
            x, y = math.cos(a) * 4.5, math.sin(a) * 4.5; b.ball(pl('#6b4428'), x, y, 4.1, .55, .9); b.cyl(pl(WHITE), x, y, 4.4, .42, .08, seg=8); b.tube(pl(PINKH), [(x, y, 4.3), (x + .3, y - .2, 5.5)], .04, 3, joint=False); b.lathe(pl(YEL), x - .2, y, 5, [(.5, 0), (0, .3)], 8, alt=pl(RED)); b.tube(pk(WOODL), [(x - .2, y, 4.4), (x - .2, y, 5.2)], .025, 3, joint=False)
        for a in (-2.2, -1.57, -.9): b.cyl(pk(WOODL), math.cos(a) * 6.5, math.sin(a) * 6.5, 2, .8, .22, seg=10); b.tube(pk(WOODD), [(math.cos(a) * 6.5, math.sin(a) * 6.5, 0), (math.cos(a) * 6.5, math.sin(a) * 6.5, 2)], .16, 5, joint=False)
    palm(b, 10, 8.4, .35, 13, .3, rz=2.7); palm(b, 15, 3, .35, 11.5, .26, rz=.5); palm(b, -15.6, -3.4, .35, 12, .3, rz=3.6); palm(b, -14.4, 10.4, .35, 9.5, .22, rz=2, s=.9)
    with b.at(3.2, -7.4, .35, rz=.2):                                                        # loungers, a parasol and a cool box
        for k, (dx, c) in enumerate(((0, PINKH), (4.4, TEALL))):
            b.box(pk(WOODL), dx, 0, .8, 1.9, 4.2, .22, bev=.06, seg=1); [b.box(pk(WOOD), dx + sx * .8, sy * 1.6, 0, .2, .2, .8) for sx in (-1, 1) for sy in (-1, 1)]
            with b.at(dx, 2.1, .95, rx=.75): b.box(pk(WOODL), 0, 1.1, 0, 1.9, 2.2, .22, bev=.06, seg=1); [b.box(pl((c, WHITE)[j % 2]), 0, .3 + j * .42, .22, 1.7, .42, .06) for j in range(4)]
            for j in range(8): b.box(pl((c, WHITE)[j % 2]), dx, -1.7 + j * .46, 1.02, 1.7, .46, .06)
        umbrella(b, 2.2, .6, 0, 4.4, 7.4, (YEL, WHITE), 10, tilt=.14)
        b.box(pl('#3f8ad0'), 2.2, -2.6, 0, 1.9, 1.3, 1.1, bev=.12, seg=1); b.box(pl(WHITE), 2.2, -2.6, 1.1, 2, 1.4, .3, bev=.1, seg=1); bottle(b, 1.5, -1.6, 0, '#d98a3a', 1.3, .22); b.ball(pl('#6b4428'), 3, -1.5, .5, .5, .9); b.tube(pl(PINKH), [(3, -1.5, .7), (3.3, -1.7, 1.8)], .04, 3, joint=False)
    for k, (x, y, c, c2) in enumerate(((-13.6, 6.4, TEALL, WHITE), (-12, 7.6, PINKH, YEL))):       # surfboards stood in the sand
        with b.at(x, y, .35, rz=.5 + k * .3, rx=-.12): b.ball(pl(c), 0, 0, 3.6, 1, 3.7, sy=.16, sx=.95); b.box(pl(c2), 0, -.17, 1.2, .3, .04, 4.8)
    with b.at(-8.4, -9.4, .35):                                                              # a sandcastle
        b.box(SD, 0, 0, 0, 3.4, 3, 1, bev=.2, seg=1)
        for x, y, h in ((-1.3, -1.1, 2), (1.3, -1.1, 2), (-1.3, 1.1, 2), (1.3, 1.1, 2), (0, 0, 2.9)): b.cyl(SD, x, y, .6, .6, h - .6, seg=8); b.lathe(SD, x, y, h, [(.72, 0), (0, .8)], 8)
        b.tube(pk(WOODL), [(0, 0, 3.6), (0, 0, 4.8)], .04, 3, joint=False); b.prism(pl(RED), [(0, 4.8), (.9, 4.5), (0, 4.2)], -.03, .06); b.lathe(pl(RED), 2.8, -1.4, 0, [(.45, 0), (.6, .9)], 8); b.tube(pl(YEL), [(3.6, -.6, .1), (4.5, .2, .1)], .07, 4, joint=False); b.box(pl(YEL), 4.7, .4, .05, .5, .6, .08, rot=.7)
    b.poly(wa('#5ad0d8'), arc(11.5, -8.6, 5.4, 0, TAU, 22, ry=3.7)[:-1], .1, .3)                # a little lagoon
    for k in range(20): a = k * TAU / 20; b.ball(SD, 11.5 + math.cos(a) * 5.6, -8.6 + math.sin(a) * 3.9, .3, .6, .5, sub=1)
    for x, y, r in ((-3.4, -12.6, .5), (.6, -13.2, .4), (-12.4, -6.6, .45)): b.lathe(pl(PINK), x, y, .35, [(r, 0), (r * .8, r * .5), (0, r * 1.7)], 7); b.ball(pl('#f7c4d6'), x + r * .5, y, .45, r * .4, sub=1)
    for x, y, rz in ((-5.6, -11.6, .3), (6.4, -13, 1.2)): b.poly(pl(ORANGE), [(x + math.cos(k * TAU / 10 + rz) * (.75 if k % 2 == 0 else .3), y + math.sin(k * TAU / 10 + rz) * (.75 if k % 2 == 0 else .3)) for k in range(10)], .35, .16)
    b.lathe(pl(WHITE), -1, -9.6, .35, [(0, 0), (.62, .28), (.88, .9), (.62, 1.5), (0, 1.78)], 8, alt=pl(RED))   # a beach ball
    for x, y in ((-16.6, -9.6), (17, -3.4)):                                                 # torches for the evening
        b.tube(pk(BAMBOO), [(x, y, .35), (x, y, 5.6)], .14, 5, joint=False); b.lathe(pk(WOODD), x, y, 5.4, [(.2, 0), (.45, .7)], 7); b.lathe(bu('#ff9a3a'), x, y, 6, [(.34, 0), (.26, .5), (0, 1.2)], 6); b.fx('flame', x, y, 6.5); b.fx('glow', x, y, 6.6, s=6, c=[1, .6, .25])
    with b.at(-9.6, -13, .35, rz=.08):                                                       # the sign, on driftwood
        for x in (-4, 4): b.tube(pk(WOODD), [(x, 0, 0), (x * 1.02, 0, 4.4)], .22, 5, joint=False)
        b.box(pk('#b8a078'), 0, -.2, 2, 9.6, .4, 2.4, bev=.15, seg=1); b.text(pl(WHITE), 'BAHAMAS', 0, -.5, 2.55, 1.7, .22); pigeon(b, 3.9, 0, 4.4, rz=.4, col=WHITE, s=1.1)
    put(b, 'bahamas')
    h = Build(); p0, p1 = Vector((-2.9, 2.7, 0)), Vector((2.9, -2.7, 0)); d = (p1 - p0); a = math.atan2(d.y, d.x); L = d.length        # the hammock between two palms
    with h.at(0, 0, 0, rz=a):
        pts = sag((-L / 2 + .9, 0, 0), (L / 2 - .9, 0, 0), 9, 1.5)
        for k, (p, q) in enumerate(zip(pts, pts[1:])):
            with h.at((p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2, ry=-math.atan2(q[2] - p[2], q[0] - p[0])): h.box(pl((PINKH, WHITE, TEALL, WHITE)[k % 4]), 0, 0, -.06, math.hypot(q[0] - p[0], q[2] - p[2]) + .04, 2.4, .12)
        for s in (-1, 1): [h.tube(pl(WHITE), [(s * L / 2, 0, .2), (s * (L / 2 - .9), y, 0)], .04, 3, joint=False) for y in (-1.1, 0, 1.1)]
        h.lathe(pl('#f3deaa'), .4, .2, -1.3, [(1.1, 0), (1, .1), (.5, .2), (.45, .6), (0, .7)], 10); h.torus(pl(RED), .4, .2, -1.08, .5, .07, 10, 3)
    put(h, 'bahamas', 'hammock', (12.6, 5.6, 4.9), {'swing': [ax3((math.cos(a), math.sin(a), 0)), .1, 1.2, 0, .32]})
    f = Build(); f.torus(pl(PINKH), 0, 0, .3, 1.5, .55, 16, 7); f.tube(pl(PINKH), [(1.4, 0, .5), (1.9, 0, 1.6), (1.5, 0, 2.6), (1.9, 0, 3.2)], .3, 6); f.ball(pl(PINKH), 2, 0, 3.3, .42); f.frustum(pl(INK), 2.5, 0, 3.1, .4, .3, .16, .1, .1, ox=.2); f.ball(pl(INK), 2.1, -.36, 3.42, .07, sub=1)
    put(f, 'bahamas', 'float', (10, -8, .5), {'bob': [.1, 1.6, 0], 'spin': [AX['z'], .12, .6], 'slide': [AX['x'], 1.2, .3]})
    g = Build(); k = pl('#f4a8b8'); g.ball(k, 0, 0, .2, 1, .8, sy=1.4); g.ball(k, 0, -1.2, .7, .68); g.ball(pl('#ee8fa4'), 0, -1.82, .62, .3, sy=.5, sub=1)
    for sx in (-1, 1): g.lathe(k, sx * .45, -1.05, 1.2, [(.26, 0), (0, .5)], 4); g.ball(pl(INK), sx * .28, -1.72, .92, .07, sub=1)
    g.tube(k, [(0, 1.3, .5), (.2, 1.6, .8), (0, 1.7, 1.1), (-.2, 1.6, .9)], .07, 4)
    put(g, 'bahamas', 'pig', (13.6, -9.4, .42), {'bob': [.08, 2.2, 1], 'slide': [AX['x'], 1.4, .5, 2], 'swing': [AX['z'], .25, .5, 0, 0]})
    c = Build(); r = pl('#e8523a'); c.ball(r, 0, 0, .4, .7, .55, sx=1.3)
    for sx in (-1, 1):
        c.tube(r, [(sx * .7, -.2, .4), (sx * 1.2, -.7, .7)], .1, 4, joint=False); c.ball(r, sx * 1.3, -.85, .75, .3, sub=1); c.tube(pl(INK), [(sx * .25, -.5, .6), (sx * .25, -.55, 1)], .04, 3, joint=False); c.ball(pl(INK), sx * .25, -.55, 1.05, .09, sub=1)
        for j in range(3): c.tube(r, [(sx * .7, j * .25, .35), (sx * 1.3, j * .4, .5), (sx * 1.5, j * .45, 0)], .06, 3)
    put(c, 'bahamas', 'crab', (-1.5, -13.2, .35), {'slide': [AX['x'], 2.6, 1.1], 'bob': [.05, 9, 0]})

# ------------------------------------------------------------------ Mexico
def mexico():
    random.seed(17); b = Build(); RADII['mexico'] = 21; ST, STD = '#dcc69a', '#c8ad7c'; FIESTA = (PINKH, ORANGE, YEL, '#4fae5a', TEAL, '#8a5ac0')
    b.poly(pv('#e4d8b8'), rrect(39, 32, 3), 0, .5)
    with b.at(3, 4.6, .5):                                                                   # the pyramid, its stair, and the temple on top
        for k in range(5): w = 21 - k * 3.5; b.box(st(ST if k % 2 == 0 else STD), 0, 0, k * 2.6, w, w * .86, 2.6, bev=.15, seg=1)
        steps(b, st(STD), 0, -10.8, 0, 4.4, 13, rise=1, run=.7)
        for sx in (-1, 1):
            b.tube(st(ST), [(sx * 2.6, -10.6, .8), (sx * 2.6, -1.9, 13.4)], .42, 6, joint=False); b.box(st(ST), sx * 2.6, -11.2, 0, 1.3, 1.9, 1.3, bev=.2, seg=1); [b.ball(pl(INK), sx * 2.6 + e * .36, -12.16, .9, .12, sub=1) for e in (-1, 1)]; [b.frustum(pl(WHITE), sx * 2.6 + e * .3, -12.1, .12, .2, .1, .34, .02, .02) for e in (-1.4, 0, 1.4)]
            for k in range(13): b.ball(pl(('#f6a01a', '#f6c41a')[k % 2]), sx * 3.2, -10.5 + k * .7, 1.4 + k, .34, sub=1)
        b.box(st(ST), 0, .4, 13, 7.6, 6.4, 3.8, bev=.15, seg=1); b.box(pl('#3a2a22'), 0, -2.8, 13, 2.2, .2, 2.8); b.box(st(STD), 0, .4, 16.8, 8.6, 7.4, .7, bev=.12, seg=1); b.box(st(ST), 0, .4, 17.5, 6, 1.2, 1.7); [b.box(st(STD), -2.4 + k * 1.2, .4, 19.2, .7, 1.2, .6) for k in range(5)]
        with b.at(0, -.3, 18.4, rx=PI / 2): b.cyl(mt(GOLD), 0, 0, 0, 1, .18, seg=14); [b.box(mt(GOLD), math.cos(k * TAU / 8) * 1.3, math.sin(k * TAU / 8) * 1.3, .04, .5, .16, .1, rot=k * TAU / 8) for k in range(8)]
    adv = advance('MEXICO', 4); x = -17.4; b.box(pl(WHITE), -9.6, -12.4, .5, sum(adv) + 2.2, 2.6, .9, bev=.15, seg=1)   # the big painted letters
    for ch, w, c in zip('MEXICO', adv, FIESTA): b.text(pl(c), ch, x + w / 2, -12.4, 1.4, 4, 1.4); x += w + .25
    with b.at(13, -8.4, .5, rz=-.12):                                                        # a market stall under a striped cloth
        for sx in (-1, 1): b.tube(pk(WOODD), [(sx * 3.3, 1.4, 0), (sx * 3.3, 1.4, 6.6)], .16, 5, joint=False); b.tube(pk(WOODD), [(sx * 3.3, -1.4, 0), (sx * 3.3, -1.4, 5.4)], .16, 5, joint=False)
        b.box(pk(WOOD), 0, 0, 0, 6.6, 2.8, 2.3, bev=.1, seg=1); awning(b, 0, 6.8, 7.6, y=1.8, out=4, drop=1.3, cols=FIESTA, n=12, val=.7)
        for k, c in enumerate((ORANGE, '#7ac043', '#f6b03a', RED)): crate(b, -2.4 + k * 1.6, -.2, 2.3, 1.4, .1 * (k % 2), fill=c, n=7)
        for sx in (-1, 1): [b.ball(pl(RED), sx * 3.3, -1.5, 5 - k * .34, .16, 1.6, sub=1) for k in range(7)]
        for k in range(3): b.prism(pl('#3f8a48'), arc(-2 + k * 1.3, 0, .7, PI, TAU, 8), -2.2 - k * .1, .3); b.prism(pl('#ee5a5a'), arc(-2 + k * 1.3, 0, .56, PI, TAU, 8), -2.24 - k * .1, .38)
        with b.at(4.6, -.6, 0, ry=-.2): b.ball(pk('#c98a4a'), 0, 0, 1, .9, sy=.3); b.ball(pk('#c98a4a'), 0, 0, 2.1, .65, sy=.3); b.box(pk(WOODD), 0, 0, 2.5, .26, .16, 2.6); b.cyl(pl(INK), 0, -.3, 1.4, .26, .04, seg=8)
    saguaro(b, -15.4, 5.4, .5, 8); saguaro(b, 17.4, 10, .5, 6.4, rz=1.2); saguaro(b, -12.6, 11.6, .5, 5.4, s=.9, rz=.6)
    with b.at(-15, -4.6, .5):                                                                # a prickly pear
        for x, z, r, t in ((0, 1.2, 1.2, 0), (.9, 2.8, .9, .5), (-.8, 2.9, .8, -.6), (1.5, 4.1, .6, .3), (-1.3, 4.2, .55, -.2)):
            with b.at(x, 0, z, ry=t): b.ball(lf('#5fa052'), 0, 0, 0, r, 1.15, sy=.3); b.ball(pl(PINKH), 0, 0, r * 1.15, .22, sub=1)
    agave(b, 16.4, .6, .5, 1.1); agave(b, -8.8, -5.4, .5, .8); agave(b, 9, 13.4, .5, .9, '#7aa88a')
    with b.at(-4.6, -7.4, .5, rz=.3):                                                        # mezcal for two
        b.cyl(pk(WOOD), 0, 0, 1.5, 1.7, .22, seg=12); b.cyl(pk(WOODD), 0, 0, 0, .3, 1.5, seg=6); bottle(b, 0, .4, 1.72, '#e8e4d0', 2, .32, WOODL, label=YEL)
        for sx in (-1, 1): b.lathe(pl('#9a5a34'), sx * .8, -.3, 1.72, [(.2, 0), (.36, .4), (.32, .4), (0, .16)], 8)
        b.cyl(pl(WHITE), 0, -.9, 1.72, .5, .06, seg=10); [b.prism(pl(ORANGE), arc(-.25 + k * .25, 1.9, .2, 0, PI, 5), -1 + k * .05, .08) for k in range(3)]
        for sx in (-1, 1): b.cyl(pl(TEAL), sx * 2.6, 0, 0, .7, 1.2, seg=10)
    for x, y in ((-6.4, -1.2), (12.6, 1.2), (-17.4, -11), (17.6, -13.4)): pot(b, x, y, .5, .9, col='#3f6fd0', leaf='#4a8a48', flower='#f6a01a')
    b.tube(pk(WOODD), [(-12.8, 1.6, .5), (-12.8, 1.6, 11), (-9, 1.6, 11)], .2, 5); b.tube(pk(WOODD), [(-12.8, 1.6, 9.4), (-11.2, 1.6, 11)], .12, 4, joint=False)
    for x, y in ((-18, -14.4), (18.4, -14.4), (-18, 13.6)): b.tube(pk(WOODD), [(x, y, .5), (x, y, 8.4)], .16, 5, joint=False); b.ball(mt(GOLD), x, y, 8.5, .22, sub=1)
    bench(b, 9.6, -12.8, .5, rz=PI, col=TEAL, w=4.4); lamp(b, -1.6, -13.6, .5, 9, style='hook', rz=PI)
    put(b, 'mexico')
    for k, (x, y) in enumerate(((-18, -14.4), (18.4, -14.4), (-18, 13.6))):                    # papel picado, strung from the temple
        g = Build(); p0, p1 = Vector((3, 4.2, 19.7)), Vector((x, y, 8.4)); d = p1 - p0; L = math.hypot(d.x, d.y); a = math.atan2(d.y, d.x); n = int(L / 1.7)
        pts = sag((0, 0, 0), (L, 0, d.z), n, 1.6); g.tube(M('sway', WHITE), pts, .05, 3, joint=False)
        for j, (p, q) in enumerate(zip(pts[1:-1], pts[2:-1])): g.raw(M('sway', FIESTA[(j + k) % 6]), [(p[0] + .1, 0, p[2]), (q[0] - .1, 0, q[2]), (q[0] - .1, 0, q[2] - 1.5), ((p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2 - 1.15), (p[0] + .1, 0, p[2] - 1.5)], [(0, 1, 2, 3, 4)])
        ob = put(g, 'mexico', f'picado{k}', (p0.x, p0.y, p0.z)); ob.rotation_euler = (0, 0, a)
    p = Build(); p.tube(pl(WHITE), [(0, 0, 0), (0, 0, -1.7)], .04, 3, joint=False); p.ball(pl(PINKH), 0, 0, -3, 1.2)
    for k in range(7):
        a = k * TAU / 5; d = Vector((math.cos(a), 0, math.sin(a))) if k < 5 else Vector((0, 1 if k == 5 else -1, 0)); c = FIESTA[(k + 1) % 6]
        with p.at(d.x * 1, d.y * 1, -3 + d.z * 1): p.raw(pl(c), *_cone(d, .55, 1.7)); p.tube(pl(FIESTA[(k + 3) % 6]), [tuple(d * 1.7), tuple(d * 1.7 + Vector((0, 0, -.7)))], .05, 3, joint=False)
    for k in range(3): p.torus(pl((YEL, TEAL, ORANGE)[k]), 0, 0, -3 + (k - 1) * .6, (1.06, 1.22, 1.06)[k], .07, 12, 3)
    put(p, 'mexico', 'pinata', (-9, 1.6, 11), {'swing': [AX['y'], .2, 1.5, 0, .6], 'spin': [AX['z'], .15, 1.2]})

# ------------------------------------------------------------------ Punta Cana
def _coco(b, x, y, z, s=1.):
    """A green coconut with its top cut off and a straw in it."""
    b.ball(pl('#6aa84a'), x, y, z + .5 * s, .55 * s, .92); b.cyl(pl('#f4f0e2'), x, y, z + .93 * s, .27 * s, .07 * s, seg=8); b.tube(pl(PINKH), [(x, y, z + .9 * s), (x + .25 * s, y - .15 * s, z + 1.9 * s)], .045 * s, 3, joint=False)

def puntacana():
    random.seed(18); b = Build(); RADII['puntacana'] = 19; SD = M('sand', '#f5dfa6'); TH, THD, THL = M('thatch', '#c2a05c'), M('thatch', '#a8854a'), M('thatch', '#d6b874')
    b.poly(SD, rrect(35, 29, 9, 6), 0, .35)
    def palapa(x, y, r=5.2, h=6.2, rz=0., cush=WHITE):                                        # a thatched sunshade with two loungers under it
        with b.at(x, y, .35, rz=rz):
            b.tube(pk(WOODD), [(0, 0, 0), (0, 0, h + 2.9)], .3, 6, joint=False)
            for k in range(8): a = k * TAU / 8; b.tube(pk(WOOD), [(0, 0, h + 2.1), (math.cos(a) * r * .9, math.sin(a) * r * .9, h + .1)], .09, 4, joint=False)
            b.lathe(TH, 0, 0, h, [(r, 0), (r * .96, .35), (r * .5, 1.7), (.5, 2.8), (0, 2.9)], 16); b.lathe(THD, 0, 0, h - .5, [(r * 1.05, 0), (r * 1.02, .4), (r * .85, .8)], 16); b.lathe(THL, 0, 0, h + 1.6, [(r * .56, 0), (r * .5, .3), (.4, 1.5), (0, 1.6)], 12)
            for k in range(18): a = k * TAU / 18 + .2; b.box(THD, math.cos(a) * r * 1.03, math.sin(a) * r * 1.03, h - 1.15, .55, .12, .7, rot=a + PI / 2)
            for sx in (-1, 1):
                with b.at(sx * 2.2, -.3, 0, rz=sx * .1):
                    b.box(pk(WOODL), 0, -.4, .7, 1.8, 3.4, .2, bev=.06, seg=1); [b.box(pk(WOOD), ex * .75, ey * 1.5 - .4, 0, .2, .2, .7) for ex in (-1, 1) for ey in (-1, 1)]; b.box(pl(cush), 0, -.4, .9, 1.6, 3.2, .22, bev=.1, seg=1)
                    with b.at(0, 1.3, .8, rx=.8): b.box(pk(WOODL), 0, 1, 0, 1.8, 2, .2, bev=.06, seg=1); b.box(pl(cush), 0, 1, .2, 1.6, 1.8, .22, bev=.1, seg=1)
            b.cyl(pk(WOODL), 0, -2.2, 0, .6, 1.3, seg=8); _coco(b, -.15, -2.2, 1.3, .8); _coco(b, .3, -2.4, 1.3, .8)
    palapa(-9.2, -4.6, rz=.12); palapa(2.2, -6.4, r=4.8, h=5.8, rz=-.1, cush='#f7f3e6')
    lit = ((-12.4, 8.6, 13.5, .22, 2.9), (-3.6, 10.8, 15, .16, 1.9), (5.6, 10.2, 13.8, .2, .6), (13.6, 7.6, 12, .28, .2))       # the tall palms, lit from below once it is dark
    for x, y, h, lean, rz in lit:
        palm(b, x, y, .35, h, lean, rz=rz); b.cyl(mt(IRON), x, y - 1.3, .35, .34, .3, seg=8); b.ball(gw('#ffd9a0'), x, y - 1.3, .7, .22, sub=1); b.fx('glow', x, y - .6, 3.2, s=7, c=[1, .74, .4])
    palm(b, 15.4, -6.4, .35, 10.5, .3, rz=5.6, s=.9); palm(b, -16, 1.6, .35, 9.5, .26, rz=3.4, s=.85)
    tops = [(x + math.cos(rz) * lean * h * .55, y + math.sin(rz) * lean * h * .55, h * .72) for x, y, h, lean, rz in lit]     # lights strung from palm to palm
    for (p0, p1) in zip(tops, tops[1:]):
        pts = sag(p0, p1, 9, 1.5); b.tube(pl(INK), pts, .035, 3, joint=False)
        for k, q in enumerate(pts[1:-1]): b.ball(bu(LIGHTS[k % 5]), q[0], q[1], q[2] - .25, .24, 1.2, sub=1)
    for q in (tops[0], tops[-1]): b.fx('glow', q[0], q[1], q[2] - 1, s=5, c=[1, .8, .5])
    with b.at(10.6, -1.2, .35, rz=-.25):                                                     # the coconut bar: a counter under a little thatched roof
        for sx in (-1, 1):
            for sy in (-1, 1): b.tube(pk(WOODD), [(sx * 2.7, sy * 1.7, 0), (sx * 2.7, sy * 1.7, 5.2)], .16, 5, joint=False)
        b.box(pk(BAMBOO), 0, -1.2, 0, 5.6, .9, 2.5, bev=.08, seg=1); b.box(pk(WOOD), 0, -1.2, 2.5, 6, 1.3, .22, bev=.06, seg=1); [b.box(pk('#b08a5a'), 0, -1.68, z, 5.62, .06, .12) for z in (.6, 1.3, 2)]
        with b.at(0, 0, 5): b.raw(TH, [(-3.6, -2.8, 0), (3.6, -2.8, 0), (3.6, 2.6, 0), (-3.6, 2.6, 0), (-2.6, -.1, 2.1), (2.6, -.1, 2.1)], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)]); b.box(THD, 0, -.1, -.3, 7.4, 5.6, .3)
        for k in range(4): _coco(b, -2 + k * 1.25, -1.2, 2.72, .85)
        crate(b, -1.3, 1.1, 0, 1.9, .1, fill='#6aa84a', n=7); crate(b, 1.2, 1.2, 0, 1.9, -.08, fill='#6aa84a', n=7)
        for k in range(3): b.ball(pl('#6aa84a'), 3.6 + (k % 2) * .9, -1.9 - k * .5, .5, .55, .92)
    for x, y in ((-17, -11), (16.6, -12.4)):                                                 # torches for the evening
        b.tube(pk(BAMBOO), [(x, y, .35), (x, y, 5.6)], .14, 5, joint=False); b.lathe(pk(WOODD), x, y, 5.4, [(.2, 0), (.45, .7)], 7); b.lathe(bu('#ff9a3a'), x, y, 6, [(.34, 0), (.26, .5), (0, 1.2)], 6); b.fx('flame', x, y, 6.5); b.fx('glow', x, y, 6.6, s=6, c=[1, .6, .25])
    with b.at(-6.6, -12.6, .35, rz=.06):                                                     # the sign, on driftwood
        adv = advance('PUNTA CANA', 1.5); w = sum(adv) + 1.6
        for x in (-w / 2 + .8, w / 2 - .8): b.tube(pk(WOODD), [(x, 0, 0), (x * 1.02, 0, 4.3)], .22, 5, joint=False)
        b.box(pk('#b8a078'), 0, -.2, 2, w, .4, 2.3, bev=.15, seg=1); b.text(pl(WHITE), 'PUNTA CANA', 0, -.5, 2.6, 1.5, .22); pigeon(b, -w / 2 + .9, 0, 4.3, rz=-.5, col=WHITE, s=1.1)
    for x, y, rz in ((6.4, -12.6, .4), (-14.6, -8.8, 1.3), (12.4, -10.6, 2.2)): b.poly(pl(ORANGE), [(x + math.cos(k * TAU / 10 + rz) * (.7 if k % 2 == 0 else .28), y + math.sin(k * TAU / 10 + rz) * (.7 if k % 2 == 0 else .28)) for k in range(10)], .35, .16)
    for x, y, r in ((9.4, -13, .45), (-1.4, -11.4, .4), (16, -9.2, .38)): b.lathe(pl('#f7c4d6'), x, y, .35, [(r, 0), (r * .8, r * .5), (0, r * 1.7)], 7)
    put(b, 'puntacana')
    s = Build(); wv = pk('#c9a26a'); wd = pk('#a8824e')                                       # a woven chair hanging from its stand, to swing in
    s.lathe(wv, 0, 0, -4.6, [(.5, 0), (1.5, .35), (2.05, 1.3), (2.1, 2.3), (1.7, 3.5), (.9, 4.3), (.2, 4.6)], 12, a0=-PI / 2 + .75, sweep=TAU - 1.5)
    s.torus(wd, 0, 0, -4.25, 1.52, .07, 12, 3); s.torus(wd, 0, 0, -1.1, 1.72, .07, 12, 3)
    s.lathe(pl(WHITE), 0, 0, -4.2, [(0, 0), (1.3, .15), (1.5, .6), (0, .8)], 10); s.ball(pl(PINKH), 0, .5, -3, .75, .8, sy=.5); s.tube(mt(IRON), [(0, 0, 0), (0, 0, -.2)], .06, 4, joint=False)
    put(s, 'puntacana', 'swing', (-14.2, -1.2, 7.6), {'swing': [AX['x'], .1, 1.3, 0, .35]})
    f = Build(); f.tube(mt(IRON), [(-14.2, 1.9, 0), (-14.2, 2, 5.4), (-14.2, 1.3, 7.3), (-14.2, -1.2, 7.75)], .16, 6); f.cyl(mt(IRON), -14.2, 1.9, 0, 1.5, .16, seg=12)
    put(f, 'puntacana', 'stand', (0, 0, .35))
    c = Build(); r = pl('#e8523a'); c.ball(r, 0, 0, .4, .7, .55, sx=1.3)                     # a crab going about its business
    for sx in (-1, 1):
        c.tube(r, [(sx * .7, -.2, .4), (sx * 1.2, -.7, .7)], .1, 4, joint=False); c.ball(r, sx * 1.3, -.85, .75, .3, sub=1); c.tube(pl(INK), [(sx * .25, -.5, .6), (sx * .25, -.55, 1)], .04, 3, joint=False); c.ball(pl(INK), sx * .25, -.55, 1.05, .09, sub=1)
        for j in range(3): c.tube(r, [(sx * .7, j * .25, .35), (sx * 1.3, j * .4, .5), (sx * 1.5, j * .45, 0)], .06, 3)
    put(c, 'puntacana', 'crab', (2.5, -12.8, .35), {'slide': [AX['x'], 2.4, 1.2], 'bob': [.05, 9, 0]})

# ------------------------------------------------------------------ the music house: a record player for a roof, and a horn you could sleep in
def vinyl():
    random.seed(41); b = Build(); fy = -5.5; RADII['vinyl'] = 17
    b.poly(pv('#d8cfd8'), rrect(30, 27, 3), 0, .5); PL, DK = '#a8588c', '#5a2a4c'
    b.box(sc(PL), 0, 3, .5, 22, 17, 12.6, bev=.3, seg=1); b.box(st(STONED), 0, 3, .5, 22.5, 17.5, 1.6, bev=.15, seg=1); b.box(pl(CREAM), 0, 3, 12.4, 22.8, 17.8, .8, bev=.15, seg=1)
    # the roof is the player: walnut, a felt mat, the arm resting at the edge of the record, two knobs on the front
    b.box(pk('#8a4f2c'), 0, 3, 13.2, 24.4, 19.4, 3.4, bev=.5, seg=2); b.box(pk('#a8683c'), 0, 3, 16.5, 23.2, 18.2, .3, bev=.2, seg=1); b.cyl(mt(SILVER), -2.6, 3, 16.7, 8.3, .5, seg=36); b.cyl(pl('#d23b34'), -2.6, 3, 17.1, 8, .2, seg=36)
    for x, r in ((6.4, 1.15), (9.6, 1.15)):
        with b.at(x, 3 - 9.7, 14.9, rx=PI / 2): b.cyl(mt(GOLD), 0, 0, 0, r, .7, seg=14); b.box(pl(INK), 0, r * .55, .7, .2, .7, .12)
    b.cyl(mt(SILVER), 8.4, 8.6, 16.7, 1.9, 1.5, seg=16); b.cyl(mt('#8f949c'), 8.4, 8.6, 18.2, 1.1, .9, seg=14); b.tube(mt(SILVER), [(9.6, 10.6, 18.9), (8.4, 8.6, 18.9), (7.4, 3, 18.9), (3.7, -.4, 18.5)], .38, 7); b.box(pl(INK), 3.3, -.8, 17.9, 1.5, 2.1, .9, rot=-.8, bev=.12, seg=1); b.box(mt('#8f949c'), 9.8, 11, 18.4, 1.7, 1.5, 1.1, rot=-.5, bev=.12, seg=1)
    # front: a door between two windows, speakers, the name in lights
    door(b, 0, .5, 4.4, 8, TEAL, y=fy, glass=.5, step=STONE, arch=True)
    for sx in (-1, 1): window(b, sx * 7.2, 3, 5.2, 5.6, y=fy, frame=CREAM, mull=(1, 0), box=(PINKH, YEL)); awning(b, sx * 7.2, 9.4, 6.2, y=fy, cols=(DK, '#f4a8c0'), out=2.2, drop=1)
    sign(b, 'LISTENING ROOM', 0, 10.9, y=fy - 1.1, size=1.75, col='#ffe08a', board=DK, frame=GOLD, w=20, glow='bulb')
    for sx in (-1, 1):
        with b.at(sx * 11.6, fy - 2.6, .5, rz=sx * -.3):
            b.box(pk('#5a3422'), 0, 0, 0, 3.6, 3, 6.4, bev=.2, seg=1); b.box(pl('#2a2a33'), 0, -1.52, .4, 3, .12, 5.6)
            for z, r in ((2, 1.25), (4.7, .85)):
                with b.at(0, -1.6, z, rx=PI / 2): b.torus(mt(GOLD), 0, 0, 0, r, .14, 18, 5); b.lathe(pl('#4a4a56'), 0, 0, -.1, [(r, .1), (r * .4, -.25)], 16); b.ball(pl('#8a8a96'), 0, 0, -.05, r * .34, sub=1)
            b.fx('note', 0, -1.8, 6.6)
    for x, y, rz, cols in ((-5.4, fy - 3.6, .08, (RED, TEAL, YEL)), (5.2, fy - 3.8, -.1, (PINKH, NAVY, LIME))):             # crates of records, to go through
        with b.at(x, y, .5, rz=rz):
            for sy in (-1, 1): b.box(pk(WOODL), 0, sy * 1.25, 0, 3.8, .2, 1.9)
            for sx in (-1, 1): b.box(pk(WOODL), sx * 1.8, 0, 0, .2, 2.6, 1.9)
            for k in range(8):
                with b.at(0, -1 + k * .28, .2, rx=.16): b.box(pl((cols + (WHITE, '#e8963a'))[k % 5]), 0, 0, 0, 3.1, .14, 2.9)
    # a window in each side that is a record, and ordinary ones behind
    for wall, rz in ((11, PI / 2), (-11, -PI / 2)):
        with b.at(wall, 3, 0, rz=rz):
            with b.at(0, -.1, 7, rx=PI / 2): b.cyl(pl('#22222c'), 0, 0, 0, 3.6, .3, seg=26); b.torus(mt(GOLD), 0, 0, .2, 3.6, .22, 26, 5); [b.torus(pl('#4a4a58'), 0, 0, .3, r, .06, 24, 3) for r in (1.9, 2.5, 3.1)]; b.cyl(gw('#ffcf6a'), 0, 0, .3, 1.3, .12, seg=16)
    with b.at(0, 11.5, 0, rz=PI): [window(b, x, 4, 3.6, 5, shut=TEAL) for x in (-6, 0, 6)]
    # the horn, up at the back
    b.tube(mt(GOLD), [(-9, 10.4, 16.6), (-9, 10.6, 20.2), (-8.4, 9.4, 22.6)], .55, 8)
    with b.at(-8.4, 9.6, 22.4, rx=1.02, rz=.42):
        b.lathe(mt(GOLD), 0, 0, 0, [(.55, 0), (.8, 1.6), (1.4, 3.6), (2.7, 5.4), (4.7, 6.5), (5.1, 6.6), (4.5, 6.2), (2.4, 4.9), (1, 3)], 20); b.fx('note', 0, 0, 7); b.fx('glow', 0, 0, 6, s=6)
    lamp(b, 12.4, -11.2, .5, 9); bench(b, -11.4, -10.6, .5, col=PINKH, w=4); pot(b, -3.4, fy - 1.2, .5, .8, flower=PINKH); pot(b, 3.4, fy - 1.2, .5, .8, flower=YEL); cat(b, 9.4, fy - 4.8, .5, '#3a3a44', rz=.4); bush(b, -13.4, 9, .5, .8, '#5fa052', PINKH); bush(b, 13.2, 9.4, .5, .8, '#4a8a48', WHITE)
    put(b, 'vinyl')
    r = Build(); r.cyl(pl('#1d1d26'), 0, 0, 0, 7.5, .34, seg=40)                               # the record
    for k in range(9): r.torus(pl('#454556' if k % 2 else '#33333f'), 0, 0, .34, 3 + k * .5, .07, 40, 3)
    r.cyl(pl(PINKH), 0, 0, .34, 2.4, .1, seg=24); r.cyl(pl(CREAM), 0, 0, .44, 1.2, .06, seg=18); r.cyl(mt(GOLD), 0, 0, .3, .3, .9, seg=8)
    for a in (.4, .4 + PI):                                                                  # two bright lines, so that it is seen to turn
        with r.at(rz=a): r.prism(pl('#8a8aa0'), [(3, .36), (7.2, .36), (7.2, .42), (3, .42)], -.16, .32)
    r.box(pl(RED), 1.6, 0, .45, .7, .9, .06); put(r, 'vinyl', 'disc', (-2.6, 3, 17.3), {'spin': [AX['z'], -1.1, -3.2], 'lift': ax3((0, 0, 1.2))})

# ------------------------------------------------------------------ the ice rink, on the snowy island
SNOW, ICE = '#fdfdff', '#c4e6f6'
def snowpine(b, x, y, z, s=1., lit=False, tiers=4):
    """A fir with snow lying on it."""
    b.cyl(M('bark', '#6b4a34'), x, y, z, .5 * s, 1.6 * s, seg=7)
    for k in range(tiers):
        r, h = (3.3 - k * .72) * s, (2.7 - k * .22) * s; zz = z + (1.2 + k * 1.75) * s
        b.lathe(lf('#2f7a55' if k % 2 else '#286a4b'), x, y, zz, [(r, 0), (r * .92, .3 * s), (.2 * s, h)], 11, a0=k * .4); b.lathe(pl(SNOW), x, y, zz + .42 * s, [(r * .8, .1 * s), (r * .66, .5 * s), (.12 * s, h * .96)], 9, a0=k * .7)
        if lit:
            for i in range(9 - k * 2): a = i * TAU / (9 - k * 2) + k; b.ball(bu(LIGHTS[(i + k) % 5]), x + math.cos(a) * r * .95, y + math.sin(a) * r * .95, zz + .28 * s, .3 * s ** .5, sub=1)
    return z + (1.2 + (tiers - 1) * 1.75 + 2.04) * s

def snowman(b, x, y, z=0, s=1., scarf=RED, rz=0.):
    with b.at(x, y, z, rz=rz, s=s):
        b.ball(pl(SNOW), 0, 0, 1.3, 1.5, .92); b.ball(pl(SNOW), 0, 0, 3.3, 1.08); b.ball(pl(SNOW), 0, 0, 4.9, .82)
        for sx in (-1, 1): b.ball(pl(INK), sx * .28, -.72, 5.1, .11, sub=1); b.tube(pk(WOODD), [(sx * .95, 0, 3.5), (sx * 2.1, -.1, 4.3), (sx * 2.5, -.3, 4.9)], .09, 4, joint=False)
        with b.at(0, -.78, 4.85, rx=PI / 2): b.lathe(pl('#f08a2a'), 0, 0, 0, [(.16, 0), (0, 1.1)], 7)
        b.torus(pl(scarf), 0, 0, 4.15, .72, .24, 14, 6); b.box(pl(scarf), .5, -.8, 2.9, .45, .2, 1.3, rot=.2)
        for zz in (2.8, 3.4): b.ball(pl(INK), 0, -1.05, zz, .11, sub=1)
        b.cyl(pl(INK), 0, 0, 5.5, 1, .14, seg=12); b.cyl(pl(INK), 0, 0, 5.6, .62, 1.1, seg=12); b.cyl(pl(scarf), 0, 0, 5.62, .65, .26, seg=12)

def snowroof(b, x, y, z, w, d, h, over=1.1):
    """Snow on a pitched roof, thick at the eaves, with icicles."""
    b.gable(pl(SNOW), pl(SNOW), x, y, z, w, d, h, over=over, t=1., ridge='x')
    for k in range(int(w / 1.5)): xx = x - w / 2 + k * 1.5 + .5; b.lathe(cl('#cfeaf6'), xx, y - d / 2 - over + .2, z - .9 - (k * 7 % 4) * .22, [(0, 0), (.17, .7 + (k * 7 % 4) * .2)], 5)

def winter():
    random.seed(43); b = Build(); RADII['winter'] = 21; w, d, cy = 29, 17, -5
    b.poly(pl('#f1f6fc'), rrect(41, 34, 6), 0, .5); b.poly(pl('#b8dcee'), [(x, y + cy) for x, y in rrect(w + 1.4, d + 1.4, 8.4, 7)], .4, .3); b.poly(M('ice', ICE), [(x, y + cy) for x, y in rrect(w, d, 8, 7)], .6, .16)
    rim = [(x, y + cy) for x, y in rrect(w + 1, d + 1, 8.2, 7)]; rim.append(rim[0])
    for i, (p, q) in enumerate(zip(rim, rim[1:])):                                          # boards all round, open at the front
        if abs((p[0] + q[0]) / 2) < 3.4 and p[1] < cy and q[1] < cy: continue
        L = math.hypot(q[0] - p[0], q[1] - p[1])
        for k in range(max(1, round(L / 3))):
            n = max(1, round(L / 3)); t = (k + .5) / n; x, y = p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t
            if abs(x) < 3.6 and y < cy: continue
            a = math.atan2(q[1] - p[1], q[0] - p[0]); b.box(pl(WHITE), x, y, .5, L / n + .1, .4, 1.5, rot=a); b.box(pl(RED if (i + k) % 2 else TEAL), x, y, 1.9, L / n + .1, .6, .35, rot=a)
    r = random.Random(4)
    for k in range(9):                                                                       # what the skates have written
        x, y, R0, a = r.uniform(-8, 8), cy + r.uniform(-4, 4), r.uniform(1.6, 4), r.uniform(0, TAU); b.tube(pl(WHITE), [(x + math.cos(a + q * .3) * R0, y + math.sin(a + q * .3) * R0 * .7, .79) for q in range(12)], .07, 3, joint=False)
    # the skate house
    with b.at(-10.6, 10.4):
        for k in range(8): b.box(pk('#9a6238' if k % 2 else '#8a5530'), 0, 0, .5 + k * .95, 14, 8.6, .98, bev=.2, seg=1)
        snowroof(b, 0, 0, 8.1, 14, 8.6, 5.2); door(b, 3.7, .5, 3.4, 6.2, RED, y=-4.3, glass=.4, step=SNOW); window(b, -2.6, 2.7, 5.4, 3.9, y=-4.3, frame=WHITE, mull=(2, 0)); b.box(pl(SNOW), -2.6, -4.9, 2.3, 6, .9, .5, bev=.2, seg=1)
        sign(b, 'ICE RINK', -.6, 8.6, y=-5, size=2.1, col=WHITE, board='#2f6fa8', frame=WHITE, w=12.6); chimney(b, -4.6, 1.8, 9.4, 5, w=1.9)
        for k in range(3):
            with b.at(-5.6 + k * 1.5, -4.75, 1.2): b.tube(pl(WHITE), [(0, 0, 1.7), (0, 0, .5), (.7, 0, .3)], .32, 5); b.box(mt(SILVER), .3, 0, -.15, 1.5, .1, .18)
    # the tree
    top = snowpine(b, 10.8, 9.6, .5, 2.15, lit=True, tiers=5)
    b.prism(gw('#ffd84a'), [(10.8 + math.sin(i * PI / 5) * (1.8 if i % 2 == 0 else .76), top + .8 + math.cos(i * PI / 5) * (1.8 if i % 2 == 0 else .76)) for i in range(10)], 9.3, .6); b.fx('glow', 10.8, 9, top + .8, s=9)
    for x, y, c, s in ((7.2, 6.4, RED, 1.5), (9.6, 5.8, TEAL, 1.9), (13.4, 6.2, YEL, 1.4), (15, 8, PINKH, 1.7)): b.box(pl(c), x, y, .5, s, s, s, rot=x, bev=.08, seg=1); b.box(pl(WHITE), x, y, .5, s + .06, .3, s + .06, rot=x); b.box(pl(WHITE), x, y, .5, .3, s + .06, s + .06, rot=x)
    # lights on posts over the ice
    P4 = [(-16, cy - 8.4), (-16, cy + 8.6), (16, cy + 8.6), (16, cy - 8.4)]
    for x, y in P4: b.tube(pk('#7a4a30'), [(x, y, .5), (x, y, 10)], .22, 6, joint=False); b.ball(gw('#ffe9a6'), x, y, 10.3, .6, sub=1)
    for i, (p, q) in enumerate(((0, 1), (1, 2), (2, 3), (0, 2), (1, 3))): lights(b, (*P4[p], 10), (*P4[q], 10), 13 if i > 1 else 8, 2.2 if i > 2 else 1.4)
    # cocoa, from a barrow
    with b.at(16.6, cy - 9.4, .5, rz=-.35):
        b.box(pk('#c2453c'), 0, 0, 1.4, 5, 2.8, 2.2, bev=.15, seg=1); b.box(pl(CREAM), 0, 0, 3.6, 5.6, 3.3, .3, bev=.1, seg=1); [b.tube(pk(WOODD), [(sx * 2.4, .9, 3.8), (sx * 2.4, .9, 7.2)], .14, 5, joint=False) for sx in (-1, 1)]; awning(b, 0, 7.6, 5.6, y=1.1, cols=(RED, WHITE), out=3.2, drop=.9); b.box(pl(SNOW), 0, .3, 7.5, 5.8, 1.8, .5, bev=.2, seg=1)
        for sx in (-1, 1):
            with b.at(sx * 1.7, -1.6, 1.1, rx=PI / 2): b.torus(pk(WOODD), 0, 0, 0, 1, .16, 14, 5)
        b.lathe(mt('#d08a4a'), -1.2, 0, 3.9, [(.8, 0), (1, .5), (.95, 1.5), (.3, 2.1), (0, 2.3)], 12); b.fx('steam', -1.2, 0, 6.2); [(b.cyl(pl(PINKH if k % 2 else WHITE), .5 + k * .75, -.6, 3.9, .3, .7, seg=8)) for k in range(3)]
    snowman(b, -17.6, cy - 9.8, .5, .95, RED, .3); bench(b, -9, -15.6, .5, rz=PI, col=RED, w=5); bench(b, 9, -15.6, .5, rz=PI, col=RED, w=5)
    for sx in (-1, 1):                                                                       # candy canes where you step on
        pts = [(sx * 3.9, cy - 9.2, .5 + q * .8) for q in range(7)] + [(sx * (3.9 - 1 + math.cos(a)), cy - 9.2, 5.3 + math.sin(a)) for a in (k * PI / 5 for k in range(1, 6))]
        for i, (p, q) in enumerate(zip(pts, pts[1:])): b.tube(pl(RED if i % 2 else WHITE), [p, q], .36, 7)
    snowpine(b, -18.4, 4.6, .4, 1.1); snowpine(b, 18.6, 3.4, .4, 1.25); snowpine(b, -1.6, 14.4, .4, 1.3)
    put(b, 'winter')

def penguin(b, scarf):
    b.ball(pl('#2c3350'), 0, 0, 1.5, 1, 1.35); b.ball(pl(WHITE), .34, 0, 1.35, .78, 1.34); b.ball(pl('#2c3350'), .1, 0, 2.9, .78); b.ball(pl(WHITE), .42, 0, 2.86, .52, 1)
    for sy in (-1, 1): b.ball(pl(INK), .82, sy * .26, 3.05, .1, sub=1); b.ball(pl('#f29a3a'), .35, sy * .45, .22, .42, .45, sub=1, sx=1.4); b.ball(pl('#2c3350'), -.1, sy * 1.12, 1.7, .3, 2.2, sub=1); b.box(mt(SILVER), .35, sy * .45, -.12, 1.5, .1, .2)
    with b.at(.82, 0, 2.82, ry=PI / 2): b.lathe(pl('#f29a3a'), 0, 0, 0, [(.2, 0), (0, .55)], 6)
    b.torus(pl(scarf), .06, 0, 2.3, .72, .2, 14, 6); b.box(pl(scarf), -.9, .3, 1.9, 1, .4, .16)

# ------------------------------------------------------------------ the snow globes: a round shop with the city in the glass on top
def globes():
    random.seed(47); b = Build(); RADII['globes'] = 17
    b.poly(pl('#f1f6fc'), rrect(31, 29, 8, 6), 0, .5); C, y0 = '#c2394c', 2.5
    b.lathe(sc(C), 0, y0, .5, [(10.4, 0), (10.4, 8.4)], 28); b.lathe(st(STONED), 0, y0, .5, [(10.8, 0), (10.8, 1.4), (10.4, 1.5)], 28); b.lathe(mt(GOLD), 0, y0, 8.7, [(10.5, 0), (11.4, .5), (11.4, 1.3), (10.2, 1.7), (9.4, 1.9)], 32); b.lathe(pl(SNOW), 0, y0, 9.9, [(11.2, 0), (10.9, .6), (9.2, .9)], 30)
    for a in (-1.05, -.52, .52, 1.05, 1.9, 2.6, 3.4, 4.2):
        with b.at(math.sin(a) * 10.35, y0 - math.cos(a) * 10.35, 0, rz=a): window(b, 0, 3, 3.4, 4.4, frame=WHITE, arch=True); b.box(pl(SNOW), 0, -.7, 2.4, 4, .8, .5, bev=.2, seg=1)
    door(b, 0, .5, 3.8, 6.4, GREEND, y=y0 - 10.4, glass=.5, step=SNOW, arch=True); b.box(sc(C), 0, y0 - 9.8, .5, 5.4, 1.2, 8.2)
    door(b, 0, .5, 3.8, 6.4, GREEND, y=y0 - 10.5, glass=.5, step=SNOW, arch=True); sign(b, 'SNOW GLOBES', 0, 8.2, y=y0 - 11.5, size=1.9, col=WHITE, board=GREEND, frame=GOLD, w=16.4)
    # New York, in the glass
    zc = 19.6; b.lathe(pl(SNOW), 0, y0, 11, [(8.4, 0), (8.3, 1.4), (5, 2.5), (0, 2.8)], 26)
    for x, y, w, h, c in ((-4.6, 1, 2.2, 6, '#7a8ab8'), (-2.4, 2.6, 2.2, 8.4, '#c88a5a'), (3.2, 2, 2.4, 7.2, '#5f9c9c'), (5.2, 0, 2, 4.6, '#c86a7a'), (-5.6, -1.8, 1.7, 3.6, '#d8a85a'), (2, 3.6, 2, 9, '#8a6aa8')):
        b.box(pl(c), x, y0 + y, 12.6, w, w, h); b.box(pl(SNOW), x, y0 + y, 12.6 + h, w + .1, w + .1, .35)
        for k in range(int(h / 1.1)):
            for i in (-1, 1): b.box(gw('#ffe39a'), x + i * w * .24, y0 + y - w / 2 - .03, 13.2 + k * 1.1, w * .24, .08, .6)
    for w, z, h in ((2.8, 12.6, 6.6), (2, 19.2, 2.4), (1.3, 21.6, 1.3)): b.box(pl('#e6dcc8'), .2, y0 - .2, z, w, w, h)
    for k in range(6): [b.box(gw('#ffe39a'), .2 + i * .8, y0 - 1.65, 13.6 + k * 1, .4, .08, .6) for i in (-1, 0, 1)]
    b.tube(mt(SILVER), [(.2, y0 - .2, 22.9), (.2, y0 - .2, 26)], .14, 5); b.ball(gw('#ff6a5a'), .2, y0 - .2, 26.1, .28, sub=1); snowpine(b, -2.9, y0 - 4, 12.6, .62, lit=True); snowpine(b, 3.6, y0 - 3.4, 12.7, .5)
    b.ball(cl('#e2f4fc'), 0, y0, zc, 9.5, sub=4); b.fx('snow', 0, y0, 26.4, r=.5); b.fx('glow', 0, y0, 17, s=14)
    snowman(b, 9.8, -9.4, .5, .85, TEAL, -.3); lamp(b, -11.6, -10, .5, 9, light='#ffe9a6'); snowpine(b, 13.2, 9.8, .4, 1.1); snowpine(b, -13, 9.4, .4, 1.2)
    for x, c in ((-6.8, RED), (-4.9, TEAL)):                                                 # a few to take home, on a sledge
        b.cyl(pl(c), x, -11, 1.2, .85, .5, seg=12); b.ball(cl('#e2f4fc'), x, -11, 2.4, .95, sub=2); b.ball(pl(SNOW), x, -11, 1.8, .7, .4, sub=1); b.lathe(lf('#2f7a55'), x, -11, 1.8, [(.35, 0), (0, 1.1)], 6)
    b.box(pk(WOODL), -5.8, -11, .9, 4.6, 2, .3); [b.tube(pl(RED), [(-8.4, -11 + s * .8, .7), (-3.6, -11 + s * .8, .7), (-3, -11 + s * .8, 1.4)], .13, 4) for s in (-1, 1)]
    put(b, 'globes')

# ------------------------------------------------------------------ the dream castle: every pink there is, a slide into the pool, and a mirror ball on the tallest tower
def dream():
    random.seed(59); b = Build(); RADII['dream'] = 23; P1, P2, P3, P4, HOT = '#ffd3e2', '#ffb6d2', '#f98fbb', '#f05c9c', '#e0307c'; GD = mt(GOLD)
    b.poly(pv('#ffe3ee'), rrect(48, 36, 7, 5), 0, .5); fy = -2
    heart = lambda r, n=20: [(r * .95 * math.sin(t) ** 3, r * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in (i * TAU / n for i in range(n))]
    def tower(x, y, r, h, col, roof, flag=None, bal=False, n=16):
        b.lathe(sc(col), x, y, .5, [(r * 1.12, 0), (r * 1.08, 1), (r, 1.6), (r, h)], n); b.lathe(pl(WHITE), x, y, .5 + h, [(r, -.9), (r * 1.2, -.2), (r * 1.2, .5), (r * 1.05, .6)], n); b.lathe(ti(roof), x, y, h + 1, [(r * 1.32, 0), (r * .86, r * 1.1), (r * .42, r * 2.4), (0, r * 3.7)], n); top = h + 1 + r * 3.7
        b.ball(GD, x, y, top, .34 + r * .05, sub=1); b.tube(GD, [(x, y, top), (x, y, top + 2.4)], .1, 5, joint=False)
        if flag: b.prism(pl(flag), [(x, top + 2.4), (x, top + 1), (x + 2.2, top + 1.7)], y - .04, .08)
        for k in range(int(h / 4.6)):
            for a in (-.75, .1, .9):
                with b.at(x + math.sin(a) * r, y - math.cos(a) * r, 0, rz=a): z = 2.8 + k * 4.4 + (a > .5) * 1.1; b.box(pl(WHITE), 0, -.06, z, 1.6, .24, 2.2); b.prism(pl(WHITE), arc(0, z + 2.2, .8, 0, PI, 8), -.18, .24); b.box(PANES[0], 0, -.24, z + .25, 1, .1, 1.9); b.prism(PANES[0], arc(0, z + 2.15, .5, 0, PI, 7), -.3, .1)
        if bal: b.lathe(pl(WHITE), x, y, h * .56, [(r, -.6), (r * 1.45, 0), (r * 1.45, .3), (r, .3)], n); [b.tube(pl(WHITE), [(x + math.cos(a) * r * 1.38, y + math.sin(a) * r * 1.38, h * .56 + .3), (x + math.cos(a) * r * 1.38, y + math.sin(a) * r * 1.38, h * .56 + 1.6)], .09, 4, joint=False) for a in (i * TAU / 18 for i in range(18))]; b.torus(pl(WHITE), x, y, h * .56 + 1.65, r * 1.38, .13, 18, 5)
        return top
    b.box(sc(P1), 0, 5, .5, 24, 13, 13, bev=.25, seg=1); b.box(sc(P2), 0, 6, 13.5, 16, 10, 8, bev=.25, seg=1); b.box(pl(WHITE), 0, 5, 13.2, 25, 14, .8, bev=.15, seg=1); b.box(pl(WHITE), 0, 6, 21.2, 17, 11, .8, bev=.15, seg=1); b.gable(ti(HOT), sc(P2), 0, 6, 22, 16, 10, 6, over=.9, t=.5, ridge='x')
    for k in range(9): b.box(pl(WHITE), -11 + k * 2.75, -1.8, 14, 1.3, .7, 1.2)
    tower(-13, 0, 3.6, 17, P2, HOT, '#ffe08a', bal=True); tower(13, 0, 3.6, 15, P3, '#8a5ac8', TEALL, bal=True); tower(-8.6, 9, 3, 25, P1, P4, WHITE); high = tower(7.4, 9, 3.3, 30, P2, HOT, None); tower(-16.4, 9, 2.3, 11, P3, '#8a5ac8', YEL); tower(16.8, 9.6, 2.3, 11, P1, HOT, YEL)
    # front: a door you could ride through, a heart of glass above it, windows with balconies
    b.prism(pl(WHITE), [(-3.3, .5), (3.3, .5)] + arc(0, 6, 3.3, 0, PI, 12), fy + .1, .7); b.prism(pl(HOT), [(-2.6, .5), (2.6, .5)] + arc(0, 6, 2.6, 0, PI, 12), fy - .2, .5); b.box(GD, 0, fy - .3, .5, .16, .2, 8); [b.ball(GD, sx * .5, fy - .4, 4, .26, sub=1) for sx in (-1, 1)]; [b.box(pl(P4), sx * 1.35, fy - .32, z, 1.6, .16, 2.4) for sx in (-1, 1) for z in (1.1, 4.2)]
    b.prism(pl(WHITE), [(x, z + 17.4) for x, z in heart(3.3)], .75, .4); b.prism(gw('#ff7ab4'), [(x, z + 17.4) for x, z in heart(2.6)], .5, .4); b.fx('glow', 0, 0, 17.4, s=12, c=[1, .5, .75])
    for sx in (-1, 1): window(b, sx * 7, 3, 3.2, 4.4, y=fy, frame=WHITE, arch=True, box=(PINKH, WHITE)); window(b, sx * 7, 9, 2.6, 2.8, y=fy, frame=WHITE); window(b, sx * 5.6, 15.6, 2.2, 3.2, y=1, frame=WHITE, arch=True); awning(b, sx * 7, 8.6, 4.2, y=fy, cols=(P4, WHITE), out=1.7, drop=.8)
    sign(b, 'THE DREAM CASTLE', 0, 10.6, y=fy - .9, size=1.7, col=WHITE, board=HOT, frame=GOLD, w=18.4, glow='neon'); lights(b, (-12, fy - 1.4, 14.6), (12, fy - 1.4, 14.6), 22, 1.6, cols=(WHITE, '#ffe08a', '#ff9ac8')); steps(b, pl(WHITE), 0, fy - .6, .5, 7.4, 3, .4, .9)
    # the slide: round the tower and into the pool
    pts = [(13 + math.cos(a) * 5.2, math.sin(a) * 5.2, 11.6 - k * .52) for k, a in ((k, -.9 + k * .36) for k in range(17))] + [(17.4, -6.4, 2), (17.2, -9, 1.3)]
    b.tube(pl('#58c4d8'), pts, 1, 8); b.tube(pl(WHITE), [(x, y, z + .95) for x, y, z in pts], .22, 5)
    b.poly(pl(WHITE), [(x + 15.2, y - 11.4) for x, y in heart(6.6, 28)], .5, .6); b.poly(M('water', '#7fd8ec'), [(x + 15.2, y - 11.4) for x, y in heart(5.8, 28)], .9, .3); b.torus(pl(P4), 13.4, -10.4, 1.4, 1.1, .42, 16, 7); b.tube(pl(P4), [(13.4, -11.5, 1.5), (13.4, -11.9, 3), (13.4, -11.2, 3.6), (13.4, -11.9, 3.7)], .24, 6)
    # a convertible in the drive, hedges cut into hearts, a fountain with something pink in it
    with b.at(-15.6, -11, .5, rz=.5):
        b.box(pl(P4), 0, 0, .7, 7.2, 3.3, 1.4, bev=.5, seg=2); b.box(pl(P4), 2.2, 0, 1.9, 2.8, 3.1, .5, bev=.25, seg=1); b.box(pl(WHITE), -.9, 0, 1.6, 2.9, 2.6, .8, bev=.2, seg=1); [b.box(pl('#fff0f6'), dx, 0, 2, .5, 2.5, 1.2, bev=.15, seg=1) for dx in (-.7, -2.2)]; b.box(cl('#d8f0fa'), .8, 0, 2, .12, 2.7, 1.2); [b.ball(bu('#fff0b8'), 3.6, sy * 1.1, 1.5, .34, sub=1) for sy in (-1, 1)]
        for dx in (-2.2, 2.2):
            for sy in (-1, 1):
                with b.at(dx, sy * 1.6, .8, rx=PI / 2): b.torus(pl(INK), 0, 0, 0, .66, .26, 14, 6); b.cyl(pl(P2), 0, 0, -.14, .42, .28, seg=10)
    for sx in (-1, 1):
        b.cyl(pk(WOODD), sx * 5.4, -9.6, .5, .18, 1.6, seg=6); b.prism(lf('#ff9ac0'), [(x + sx * 5.4, z + 4) for x, z in heart(2.1)], -10, .9); b.cyl(pl(WHITE), sx * 5.4, -9.6, .5, .9, .8, seg=12); lamp(b, sx * 9.4, -13.4, .5, 8, col='#e0307c', light='#ffd8ea')
    b.lathe(pl(WHITE), 0, -11.6, .5, [(2.9, 0), (3.1, .9), (2.7, 1), (2.6, .5)], 20); b.cyl(M('water', '#ffb6d2'), 0, -11.6, .8, 2.6, .5, seg=20); b.lathe(pl(WHITE), 0, -11.6, .9, [(.5, 0), (.3, 2), (1.5, 2.6), (1.4, 2.8), (.2, 2.9), (.2, 3.4)], 14); b.fx('jet', 0, -11.6, 4.4, c=[1, .82, .92]); b.fx('heart', 0, fy - 2, 12)
    flowers(b, -9, -5.4, .5, 9, 2, (PINKH, WHITE)); flowers(b, 9, -5.4, .5, 9, 2, (PINKH, WHITE)); put(b, 'dream'); m = Build()
    m.ball(mt('#e8ecf4'), 0, 0, 0, 2.3, sub=3)
    for i in range(7):
        for j in range(14): a, e = j * TAU / 14 + i * .2, -1.2 + i * .4; m.box((gw('#ffd8ea'), mt('#ffffff'), bu('#9adcf0'), mt('#f4b8d8'))[(i + j) % 4], math.cos(a) * math.cos(e) * 2.24, math.sin(a) * math.cos(e) * 2.24, math.sin(e) * 2.24 - .2, .42, .42, .42)
    m.fx('spark', 0, 0, 0, r=.25); m.fx('glow', 0, 0, 0, s=12, c=[1, .7, .9]); put(m, 'dream', 'ball', (7.4, 9, high + 3.6), {'spin': [AX['z'], .9, 3.4], 'lift': ax3((0, 0, 1.5))})

# ------------------------------------------------------------------ the dumpling balloon, on its rope in a meadow
def dumpling(b, m, z, R, H, n=14):
    """Round below, drawn up into pleats that turn as they climb, pinched into a knot. (The same one, larger, is in rooms/balloon.py.)"""
    rows, seg = 18, n * 4; V = []
    for r in range(rows + 1):
        u = r / rows; a = u * PI; rad = math.sin(a) ** .72 if u < .5 else math.sin(a) ** .86; zz = -math.cos(a); k = max(0, (u - .4) / .6)
        for i in range(seg): t = i * TAU / seg + k * k * .9; p = abs(math.sin(t * n / 2 - k * k * .9 * n / 2)) ** .7; q = R * rad * (1 - .15 * k * (1 - p)); V.append((math.cos(t) * q, math.sin(t) * q, z + H * zz * (.94 if zz < 0 else 1) + k * k * k * R * .12 * p))
    b.raw(m, V, [(r * seg + i, r * seg + (i + 1) % seg, (r + 1) * seg + (i + 1) % seg, (r + 1) * seg + i) for r in range(rows) for i in range(seg)]); s = R / 22; b.lathe(m, 0, 0, z + H - 1.2 * s, [(3.4 * s, 0), (2.2 * s, 1.6 * s), (2.7 * s, 3 * s), (1.6 * s, 4.4 * s), (0, 4.8 * s)], 14)

def balloon():
    random.seed(53); b = Build(); RADII['balloon'] = 17
    b.poly(lf('#8fce6a'), rrect(30, 27, 9, 7), -.1, .5); b.cyl(pk('#c8935a'), 0, 3, .3, 6.6, .9, seg=26); b.torus(pl(WHITE), 0, 3, 1.2, 6.5, .22, 26, 5); steps(b, pk('#b57f48'), 0, -5, .3, 4, 2, .45, 1)
    for i in range(10): a = i * TAU / 10 + .3; x, y = math.cos(a) * 12.2, 1 + math.sin(a) * 11; b.tube(pk(WOODD), [(x, y, .3), (x, y, 2.6)], .16, 5, joint=False)
    ring = [(math.cos(i * TAU / 10 + .3) * 12.2, 1 + math.sin(i * TAU / 10 + .3) * 11, 2.5) for i in range(11)]
    for p, q in zip(ring, ring[1:]):
        if not (abs((p[0] + q[0]) / 2) < 5 and p[1] < 0): bunting(b, p, q, 5, .5, size=1)
    with b.at(-10, -8.6, .3, rz=.22):                                                         # tickets
        b.box(pk(RED), 0, 0, 0, 4.6, 4, 6, bev=.15, seg=1); window(b, 0, 2.6, 2.8, 2.4, y=-2, frame=CREAM, mull=(0, 0)); b.pagoda(ti('#2f6f6a'), 0, 0, 6, 5.6, 5, 3, curl=.8, rows=3); lantern(b, -2.6, -2.6, 4.6, .55); lantern(b, 2.6, -2.6, 4.6, .55)
    with b.at(5.4, -9.8, .3): [b.tube(pk(WOODD), [(sx * 6, 0, 0), (sx * 6, 0, 5)], .2, 5, joint=False) for sx in (-1, 1)]; sign(b, 'DUMPLING BALLOON', 0, 3.4, y=0, size=1.5, col='#ffe08a', board='#b8322c', frame=GOLD, w=15)
    for x, y in ((-5.2, -1.4), (5.4, -.8), (5.8, 5.6), (-5.6, 6)): b.lathe(pl('#d8b98a'), x, y, 1.1, [(.7, 0), (.95, .5), (.6, 1.3), (.3, 1.5)], 8)
    flowers(b, 11, 8, .3, 7, 2, (WHITE, YEL)); flowers(b, -11.4, 7.4, .3, 7, 2, (PINKH, WHITE)); bush(b, 12.6, -4, .3, .7, '#5fa052', WHITE); cat(b, -5.6, -9.6, .4, '#e8a85a', rz=.5)
    put(b, 'balloon'); g = Build(); R0, zc = 9.2, 19.5; skin = pl('#f8e2bd'); dumpling(g, skin, zc, R0, 7.2); f = -R0 * .925
    for sx in (-1, 1): g.ball(pl('#2b1a20'), sx * 2.8, f, zc - 1, .72, 1.25, sub=2, sy=.5); g.ball(pl(WHITE), sx * 2.8 - .2, f - .36, zc - .6, .22, sub=1); g.ball(pl('#ff9aa8'), sx * 4.9, f * .9, zc - 2.4, 1, .6, sub=2, sy=.4)
    g.tube(pl('#2b1a20'), [(-1.1, f - .3, zc - 1.8), (-.6, f - .36, zc - 2.3), (0, f - .1, zc - 1.9), (.6, f - .36, zc - 2.3), (1.1, f - .3, zc - 1.8)], .18, 6)
    g.torus(mt(GOLD), 0, 0, zc - 6.4, 3, .24, 20, 6); g.lathe(pl(RED), 0, 0, zc - 7.5, [(2.3, 0), (2.6, .5), (3, 1.2)], 18)
    for i in range(10): a, c = i * TAU / 10, (i + 1) * TAU / 10; lights(g, (math.cos(a) * 9.4, math.sin(a) * 9.4, zc - .2), (math.cos(c) * 9.4, math.sin(c) * 9.4, zc - .2), 3, .7, r=.26) if abs((a + c) / 2 - PI * 1.5) > .5 else None
    for sx in (-1, 1):
        for sy in (-1, 1): g.tube(pk('#7a5634'), [(sx * 2.7, sy * 2, 4), (sx * 2, sy * 1.8, zc - 7.2)], .1, 5)
    for k in range(5):
        for i in range(8):
            for sy in (-1, 1): g.box(pk(('#c8935a', '#b57f48', '#d8a86c')[(i + k) % 3]), -2.6 + i * .75, sy * 2, 1 + k * .6, .74, .24, .6)
        for i in range(5):
            for sx in (-1, 1): g.box(pk(('#c8935a', '#b57f48', '#d8a86c')[(i + k) % 3]), sx * 2.9, -1.6 + i * .8, 1 + k * .6, .24, .78, .6)
    g.box(pk('#8a5c38'), 0, 0, .8, 5.6, 3.9, .3); [g.tube(pk('#8a5c38'), [(-3, sy * 2, 4.1), (3, sy * 2, 4.1)], .24, 6) for sy in (-1, 1)]; [g.tube(pk('#8a5c38'), [(sx * 3, -2, 4.1), (sx * 3, 2, 4.1)], .24, 6) for sx in (-1, 1)]
    g.lathe(gw('#ffb03a'), 0, 0, 9.2, [(0, 0), (.5, .3), (.55, .8), (0, 2.6)], 10); g.fx('glow', 0, 0, 10, s=9); g.fx('flame', 0, 0, 9.6)
    put(g, 'balloon', 'air', (0, 3, .6), {'bob': [.6, .7, 0], 'swing': [AX['y'], .025, .5, 0, 0], 'lift': ax3((0, 0, 4.5))})

def _cone(d, r, h, seg=7):
    """A cone pointing along d, as raw vertices and faces."""
    q = Vector((0, 0, 1)).rotation_difference(d).to_matrix(); v = [tuple(q @ Vector((math.cos(i * TAU / seg) * r, math.sin(i * TAU / seg) * r, 0))) for i in range(seg)] + [tuple(q @ Vector((0, 0, h)))]
    return v, [(i, (i + 1) % seg, seg) for i in range(seg)] + [list(reversed(range(seg)))]

LOT = {'frontdoor': (31, 28), 'rooftop': (28, 25), 'kitchen': (34, 29), 'chai': (33, 27), 'booth': (28, 26), 'tarot': (39, 35), 'road': (34, 32), 'garden': (41, 41), 'un': (40, 32), 'medal': (38, 33), 'city': (41, 28),
       'table': (35, 31), 'dumplings': (37, 33), 'bar': (32, 29), 'jail': (32, 28), 'bahamas': (37, 30), 'mexico': (39, 32), 'puntacana': (35, 29),
       'vinyl': (30, 27), 'balloon': (30, 27), 'winter': (41, 34), 'globes': (31, 29), 'dream': (48, 36)}    # how much level ground each place needs
