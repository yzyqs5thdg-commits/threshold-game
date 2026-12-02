"""The bar, from behind the counter: the two of them sit across it, and whoever is looking makes the drinks."""
from roomkit import *

def build():
    random.seed(101); W, D, H = 66, 42, 34; begin(W, D, H); b = Build(); DG, BR, cy, ct = '#24493f', '#c9a24a', -14, 10.4
    shell(b, br('#8f5444'), pk('#5a3a26'), trim=DG, cap='#3a2a22', side=sc('#e8dcc0'))
    for sx in (-1, 1): b.box(pk(DG), sx * (W / 2 - .25), 0, 0, .5, D, 11.5); b.box(pk(shade(DG, 1.25)), sx * (W / 2 - .4), 0, 11.5, .8, D, .5)
    # ---- the counter, and what stands on it
    b.box(pk(DG), 0, cy - .4, 0, 56, 5, ct, bev=.2, seg=1); b.box(pk('#9a6a40'), 0, cy, ct, 58, 6.8, .8, bev=.25, seg=2); b.box(mt(BR), 0, cy - 3.25, ct - .55, 57, .2, .4)
    for k in range(7): b.box(pk(shade(DG, .82)), -24 + k * 8, cy - 2.95, 1.6, 6.4, .12, ct - 3.2)
    b.tube(mt(BR), [(-27, cy - 4.3, 1.8), (27, cy - 4.3, 1.8)], .28, 8, joint=False); [b.tube(mt(BR), [(x, cy - 2.9, 1.2), (x, cy - 4.3, 1.8)], .18, 5, joint=False) for x in (-24, -12, 0, 12, 24)]
    top = ct + .8; mark('make', 0, cy - .9, top); mark('serve_j', -7, cy + 1.9, top); mark('serve_f', 7, cy + 1.9, top); mark('duo', 0, cy + 4.3, 8.3); mark('exit', 33, 9, 12)
    for k, x in enumerate((-15.2, -18.6, -22, 15.2, 18.6, 22)): mark(f'slot{k}', x, cy - .6, top)
    b.box(pl('#22222a'), 0, cy - .9, top, 7.4, 4, .12, bev=.05, seg=1)                                                        # the mat she mixes on
    for x in (-7, 7): b.cyl(pl('#efe6d2'), x, cy + 1.9, top, 1.5, .1, seg=18); b.torus(pl(RED), x, cy + 1.9, top + .08, 1.1, .05, 18, 3)
    b.cyl(pl(WHITE), 0, cy + 2.4, top, .34, 1, seg=8); b.ball(bu('#ffc84a'), 0, cy + 2.4, top + 1.3, .2, 1.6, sub=1); b.fx('glow', 0, cy + 2.4, top + 1.3, s=5)
    with b.at(-25, cy + .6, top):                                                                                          # the taps
        b.lathe(mt(BR), 0, 0, 0, [(1.3, 0), (1.3, .3), (.7, .6), (.6, 5.6), (1, 6), (.9, 6.5), (0, 6.6)], 12)
        for k, c in enumerate((RED, GREEND, NAVY)): a = -.9 + k * .9; b.tube(mt(BR), [(0, 0, 4.6), (math.sin(a) * 1.5, -math.cos(a) * 1.5, 4.4), (math.sin(a) * 1.7, -math.cos(a) * 1.7, 3.6)], .16, 5); b.box(pl(c), math.sin(a) * 1.5, -math.cos(a) * 1.5, 4.6, .5, .5, 2.2, rot=-a, bev=.12, seg=1)
        b.box(mt(SILVER), 0, -1.9, 0, 5.4, 2.2, .3, bev=.08, seg=1)
    with b.at(25.4, cy + .4, top):                                                                                         # shaker, jigger, a stack of glasses, a bowl of lemons
        b.lathe(mt(SILVER), -2, 0, 0, [(.75, 0), (1, 2.6), (.78, 3.2), (.82, 3.9), (.5, 4.3), (0, 4.35)], 12); b.lathe(mt(BR), -.2, -1.6, 0, [(.42, 0), (.1, .9), (.55, 2)], 10)
        for k in range(3): b.lathe(cl('#eef6f8'), -3.9, -1.4, k * 1.1, [(.6, 0), (.75, 1.5)], 10)
    b.lathe(pk(WOODL), -24, cy - 2.1, top, [(1.2, 0), (1.9, .9), (1.8, .9), (1.1, .2)], 12); [b.ball(pl(('#f6e04a', '#f6e04a', '#9ac43a')[k % 3]), -24 + math.cos(k * 2.1) * .8, cy - 2.1 + math.sin(k * 2.1) * .8, top + 1 + (k % 2) * .5, .62, 1.15, sub=2) for k in range(5)]
    put = lambda bb, name, x, y, z, **a: bb.done(name, (x, y, z), a)
    bell = Build(); bell.lathe(mt(BR), 0, 0, 0, [(1.25, 0), (1.25, .2), (1.1, .25), (1, .9), (.6, 1.35), (.14, 1.5), (.14, 1.8), (0, 1.85)], 14); bell.cyl(pl('#22222a'), 0, 0, -.02, 1.4, .12, seg=14)
    put(bell, 'bell', 4.6, cy - 2, top, tap='serve', tip='Serve', hop=.5)
    ice = Build(); ice.lathe(mt(SILVER), 0, 0, 0, [(1.3, 0), (1.3, .15), (1.75, 2.9), (1.9, 2.9), (1.9, 3.1), (1.6, 3.1), (1.2, .3), (0, .3)], 14)
    for k in range(7): a = k * 1.9; ice.box(cl('#f4fbfd'), math.cos(a) * .8, math.sin(a) * .8, 2.3 + (k % 3) * .35, .9, .9, .9, rot=a, bev=.14, seg=1)
    for sx in (-1, 1): ice.tube(mt(SILVER), [(sx * .25, -1.6, 3.2), (sx * .5, -1.2, 5.2), (0, -1.1, 5.6)], .08, 4)
    put(ice, 'ice', 11.4, cy - 1.3, top, tap='ice', tip='Ice', hop=.6)
    gar = Build(); gar.box(pk(WOODL), 0, 0, 0, 5.2, 3.2, .3, bev=.1, seg=1)
    for x, y, r, c, c2 in ((-1.7, .5, .75, '#f6e04a', '#fbf0a0'), (-.1, .6, .85, '#f6a03a', '#fbd08a'), (1.5, .6, .62, '#8ac43a', '#d4eea0')):
        with gar.at(x, y, .3 + r, rx=PI / 2 - .5): gar.cyl(pl(c), 0, 0, -.12, r, .24, seg=14); gar.cyl(pl(c2), 0, 0, -.14, r * .8, .28, seg=14)
    gar.lathe(pl(WHITE), -1.6, -.9, .3, [(.4, 0), (.7, .5), (.62, .5), (.36, .1)], 10); [gar.ball(pl('#6a8a3a'), -1.6 + math.cos(k * 2.1) * .28, -.9 + math.sin(k * 2.1) * .28, .75, .22, sub=1) for k in range(3)]
    for k in range(4): gar.cyl(pl('#7ab85a'), .1 + k * .42, -.9, .3 + k * .03, .36, .08, seg=10); gar.cyl(pl('#c8e8a8'), .1 + k * .42, -.9, .32 + k * .03, .27, .08, seg=10)
    for k in range(3): gar.ball(lf('#4f9a50'), 1.9 + (k - 1) * .3, -.9 + (k % 2) * .25, .55, .3, .35, sub=1, sy=1.5)
    put(gar, 'garnish', -11.4, cy - 1.5, top, tap='garnish', tip='Garnish', hop=.5)
    rim = Build(); rim.cyl(pl(WHITE), -.9, 0, 0, 1, .16, seg=14); rim.ball(pl('#fbfaf4'), -.9, 0, .2, .7, .3); rim.cyl(pl(WHITE), 1.1, 0, 0, 1, .16, seg=14); rim.ball(pl('#e8663a'), 1.1, 0, .2, .7, .3)
    put(rim, 'rim', -4.7, cy - 2.3, top, tap='rim', tip='Rim', hop=.5)
    for x in (-6.5, 6.5, -20.5, 20.5): stool(b, x, cy + 7.4, 6.8, col='#8a2d22', leg=BR)
    # ---- the back wall: two night windows, the back bar with its mirror and bottles, a neon glass
    for sx in (-1, 1):
        with on_wall(b, 'back', sx * 22, 12): win(b, 11, 14, sky='#27325e', frame=DG, mull=(1, 2)); [b.box(M('lit', '#fff3c0'), dx, -.12, dz, .22, .1, .22) for dx, dz in ((-3.6, 11), (2.6, 9.4), (4, 12.4), (-2, 6.6), (.6, 12.6), (-4.2, 3.6))]
    with on_wall(b, 'back', -22, 12): b.prism(M('lit', '#fff6d8'), arc(2.6, 3.4, 1.5, 0, TAU, 16)[:-1], -.14, .06)
    cat(b, 20, D / 2 - 1.4, 11.1, '#3a3a44', rz=.4, s=1.5)
    with on_wall(b, 'back', 0, 0):
        b.box(pk(DG), 0, -1.6, 0, 26, 3.2, 10.4, bev=.15, seg=1); b.box(pk('#9a6a40'), 0, -1.7, 10.4, 27, 3.6, .5, bev=.12, seg=1); b.box(mt('#cfd8dc'), 0, -.2, 12, 22, .2, 15.4); b.box(mt(BR), 0, -.12, 11.6, 23, .3, .5); b.box(mt(BR), 0, -.12, 27.3, 23, .3, .5)
        for sx in (-1, 1): b.box(mt(BR), sx * 11.3, -.12, 11.6, .5, .3, 16.2); b.box(pk(DG), sx * 12.6, -1.2, 10.9, 2, 2.4, 17.6, bev=.12, seg=1)
        for z in (15.6, 20.6): shelf(b, 0, -1.5, z, 22.4, 2.4, '#7a4a2c')
        cols = ('#2a3a2a', '#d98a3a', '#8e1a2a', '#3a5a8a', '#e8d6b8', '#2a2a33', '#4f9a50', '#c8463a', '#e8963a', '#f0a8b4', '#cfe0a0', '#f2d24a')
        for j, z in enumerate((10.9, 15.6, 20.6)):
            for k in range(10):
                with b.at(-9.9 + k * 2.2 + random.uniform(-.2, .2), -1.6, z, s=1.55): bottle(b, 0, 0, 0, cols[(k * 5 + j * 3) % 12], random.uniform(1.7, 2.6), .42, (GOLD, RED, WHITE, GOLD)[k % 4], label=(CREAM, None, WHITE)[(k + j) % 3])
        nz = ne('#ff5aa8'); z0 = 28.6
        b.tube(nz, [(-3, -.6, z0 + 5), (3, -.6, z0 + 5), (0, -.6, z0 + 1.6), (-3, -.6, z0 + 5)], .22, 6); b.tube(nz, [(0, -.6, z0 + 1.6), (0, -.6, z0 - .6)], .22, 6, joint=False); b.tube(nz, [(-1.6, -.6, z0 - .7), (1.6, -.6, z0 - .7)], .22, 6, joint=False)
        b.ball(ne('#8af0c0'), 1, -.6, z0 + 4.1, .42); b.tube(ne('#8af0c0'), [(1, -.6, z0 + 4.1), (2.6, -.6, z0 + 6.2)], .1, 5, joint=False); b.fx('glow', 0, -1, z0 + 3, s=12, c=[1, .45, .7])
    lights(b, (-W / 2 + .5, D / 2 - .8, H - 2), (W / 2 - .5, D / 2 - .8, H - 2), 25, 2.6, r=.42)
    # ---- the left wall: darts, coats, the jukebox
    with on_wall(b, 'left', 2, 20):
        for r, c in ((3.6, INK), (3.2, CREAM), (2.5, '#2f7a4a'), (1.8, CREAM), (1.1, RED), (.4, '#2f7a4a')): b.prism(pl(c), arc(0, 0, r, 0, TAU, 20)[:-1], -.3 - (3.6 - r) * .02, .3)
        for dx, dz, c in ((.6, .9, RED), (-1.3, -.4, BLUE), (1.7, -1.6, YEL)): b.tube(mt(SILVER), [(dx, -.4, dz), (dx + .2, -2.2, dz + .3)], .07, 4, joint=False); b.prism(pl(c), [(dx + .2 - .4, dz + .3), (dx + .2 + .4, dz + .3), (dx + .2, dz + 1)], -2.6, .5)
    with b.at(-W / 2 + 2.2, -6.5, 0):
        b.lathe(pk(WOODD), 0, 0, 0, [(1.8, 0), (1.6, .3), (.3, .8), (.26, 19)], 8); b.ball(pk(WOODD), 0, 0, 19.2, .45, sub=1)
        for a in (0, 2.1, 4.2): b.tube(pk(WOODD), [(0, 0, 17.6), (math.cos(a) * 1.5, math.sin(a) * 1.5, 18.6)], .14, 4, joint=False)
        b.lathe(pl('#27305a'), 1.3, -.4, 7, [(1.5, 0), (1.9, .4), (1.5, 8.6), (.9, 10.6), (.3, 11)], 8, sweep=PI * 1.2, a0=-PI * .9); b.lathe(pl('#cdb48e'), -.9, .9, 7.4, [(1.5, 0), (1.9, .4), (1.5, 8.2), (.9, 10.2), (.3, 10.6)], 8, sweep=PI * 1.2, a0=PI * .3)
    # ---- the right wall: the menu board, a plant
    with on_wall(b, 'right', -5, 14):
        b.box(pk(WOODL), 0, -.2, -.6, 12.6, .4, 11.4, bev=.1, seg=1); b.box(pl('#22222a'), 0, -.45, 0, 11.4, .12, 10.2)
        for j, (s, c) in enumerate((('MEZCAL', '#f6e04a'), ('SPRITZ', '#f6a05a'), ('GIN & TONIC', '#9ae0c8'), ('WINE', '#f4a8c0'), ('MAKE YOUR OWN', '#fbf3df'))): b.text(pl(c), s, 0, -.55, 8.1 - j * 1.9, 1.12 if j < 4 else .92, .08, font='Fredoka-Bold')
    plant(b, W / 2 - 4, D / 2 - 4, 0, 1.5, 'spiky', '#3a4a5a', '#4a8a58'); plant(b, -W / 2 + 4, D / 2 - 15, 0, 1, 'ball', '#c8744a', '#5fa052')
    # ---- tables at the back, a beam of lamps over the counter
    for x, y in ((-13, 8.5), (12.5, 9.5)):
        rug(b, x, y, 15, 15, '#7a2a34', '#c9a24a', round_=True); table(b, x, y, 8, 8, 7.4, '#7a4a2c'); b.cyl(pl(WHITE), x, y, 7.4, .3, .9, seg=8); b.ball(bu('#ffc84a'), x, y, 8.6, .18, 1.6, sub=1); b.fx('glow', x, y, 8.6, s=4.5)
        chair(b, x - 5.6, y, rz=-PI / 2, col='#7a4a2c', seat='#8a2d22'); chair(b, x + 5.6, y, rz=PI / 2, col='#7a4a2c', seat='#8a2d22')
    beam(b, cy + 2.4, '#3a2a22'); beam(b, 8, '#3a2a22')
    for x in (-19, 0, 19): pendant(b, x, cy + 2.4, 5.6, BR, r=2.1, glow=11)
    b.done('room')
    j = Build(); out = [(-4.6, 0), (4.6, 0), (4.6, 10.5)] + arc(0, 10.5, 4.6, 0, PI, 12)[1:-1] + [(-4.6, 10.5)]                # the jukebox
    j.prism(pk('#7a3a2c'), out, -3, 6); j.prism(pl('#f6e2a8'), [(x * .8, 1.2 + z * .8) for x, z in out[2:]], -3.12, .12)
    j.prism(bu('#ffb43a'), arc(0, 10.5, 4.25, 0, PI, 12) + arc(0, 10.5, 3.75, PI, 0, 12), -3.2, .2); j.prism(bu('#ff5aa8'), arc(0, 10.5, 3.35, 0, PI, 12) + arc(0, 10.5, 2.9, PI, 0, 12), -3.2, .2)
    j.box(pl('#2a1c1c'), 0, -3.08, 1, 7.2, .12, 4.4); [j.box(mt(BR), -3 + k * .86, -3.16, 1.2, .12, .08, 4) for k in range(8)]; j.box(M('lit', '#bfe8f0'), 0, -3.14, 6.6, 6, .12, 3)
    for k in range(5): j.box(pl((RED, YEL, TEALL, PINKH, WHITE)[k]), -2.2 + k * 1.1, -3.24, 7, .8, .08, 2.2)
    j.fx('note', 0, -3.2, 15); j.fx('glow', 0, -3.6, 11, s=9, c=[1, .7, .4])
    put(j, 'jukebox', -W / 2 + 6.4, D / 2 - 4, 0, tap='jukebox', tip='Jukebox', hop=.5)
    d = Build(); door_in(d, 9, 19.5, DG, frame='#e8dcc0', glass=.38, sky='#27325e'); d.box(M('lit', '#7fe0a0'), 0, -.5, 21.2, 4.4, .3, 1.5, bev=.1, seg=1)
    ob = put(d, 'door', W / 2, 9, 0, tap='leave', tip='Back to the map', hop=0); ob.rotation_euler = (0, 0, -PI / 2)
    camera((0, -6, 17.2), ph=1.27, w=54, h=27, lim={'d': [.6, 1.7], 'th': .5})
    light(bg='#2d2744', bg2='#17142a', sky='#ffe6c4', ground='#6a5244', fill=.58, sun='#ffd9a8', key=.95, lamps=1, tint='#f4e8dc')
