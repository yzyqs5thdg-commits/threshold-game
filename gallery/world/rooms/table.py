"""Table for two: a small restaurant. Coral wall over white tile, the window with the bridge in it, two gold frames and a rail of
small ones for the courses, a long table in a gingham cloth with the two of them behind it, and the cloche each course arrives under."""
from roomkit import *

def build():
    random.seed(111); W, D, H = 60, 34, 31; begin(W, D, H); b = Build(); DK, TILE, RED = '#3a2c2c', '#f4efe4', '#d86a5c'
    shell(b, sc('#d48e7a'), pk('#8a5c38'), trim=DK, cap='#3a2a22')
    put = lambda bb, name, x, y, z, **a: bb.done(name, (x, y, z), a)
    # ---- white tile below, like the pretzel place, with a dark rail over it
    b.box(br(TILE), 0, D / 2 - .15, 1.7, W, .3, 11.3); b.box(pl(DK), 0, D / 2 - .3, 13, W, .6, .5, bev=.1, seg=1)
    for sx in (-1, 1): b.box(br(TILE), sx * (W / 2 - .15), 0, 1.7, .3, D, 11.3); b.box(pl(DK), sx * (W / 2 - .3), 0, 13, .6, D, .5, bev=.1, seg=1)
    # ---- the back wall: the window (the bridge at sunset), a gold frame either side, and a rail of small frames, one for each course
    with on_wall(b, 'back', 0, 19): picture(b, 'window', 15, 9, col=DK, edge=.8); b.box(pl(DK), 0, -.5, -4.5, .34, .3, 9); b.box(pl(DK), 0, -.7, -5.9, 17.6, 1.2, .4, bev=.1, seg=1)
    for name, sx in (('vest', -1), ('boat', 1)):
        with b.at(sx * 15.6, D / 2, 19.2, ry=sx * .03): picture(b, name, 5.6, 7.5, key='tb_' + name, col=GOLD, mount=.3, edge=.5)
    for i in range(11):
        with on_wall(b, 'back', (i - 5) * 5.3, 27.4): picture(b, f'c{i}', 3.8, 3.8, col=('#6b4428', '#8a5c38')[i % 2], edge=.4)
    b.box(pk('#6b4428'), 0, D / 2 - .5, 24.6, 58, 1, .3, bev=.08, seg=1)
    # ---- lights: two strings of bulbs under the beams, two white globes
    for y in (-7, 7): beam(b, y, '#3a2a22'); [lights(b, (x0, y, H + .2), (x0 + 15.5, y, H + .2), 7, 1.5, ('#ffe0a0', '#fff0c8'), .26) for x0 in (-31, -15.5, 0, 15.5)]
    for x in (-21, 21): b.tube(pl(DK), [(x, -7, H + .4), (x, -7, 22.6)], .09, 4, joint=False); b.ball(gw('#fffaf0'), x, -7, 21, 1.7); b.cyl(mt(GOLD), x, -7, 22.4, .5, .4, seg=10); b.fx('glow', x, -7, 21, s=13, c=[1, .9, .7])
    # ---- the table in its gingham cloth, set for two; their chairs behind it
    ty, tw, td, th = -8, 34, 11, 7.4; ck = M('check', RED)
    b.box(pk('#6b4428'), 0, ty, th - .6, tw - .6, td - .6, .5); [b.box(pk('#6b4428'), sx * (tw / 2 - 1.5), ty + sy * (td / 2 - 1.3), 0, .8, .8, th - .6) for sx in (-1, 1) for sy in (-1, 1)]
    b.box(ck, 0, ty, th - .1, tw, td, .1)
    for sy in (-1, 1): b.box(ck, 0, ty + sy * (td / 2 + .05), th - 2.7, tw + .2, .1, 2.7)
    for sx in (-1, 1): b.box(ck, sx * (tw / 2 + .05), ty, th - 2.7, .1, td, 2.7)
    yp = ty + td / 2 + .8; mark('pj', -10.5, yp, 4.4); mark('pf', 10.5, yp, 4.4); mark('dish', 0, ty - .3, th)
    for sx, wine in ((-1, '#e8a23a'), (1, '#7a1426')):
        chair(b, sx * 10.5, yp + 2.9, col='#6b4428', seat='#8a2d22', h=4.5)
        with b.at(sx * 10.5, ty + 2.3, th):
            b.lathe(pl('#fdfbf4'), 0, 0, 0, [(1.3, 0), (1.9, .06), (2.5, .22), (2.52, .28), (1.9, .12), (0, .1)], 22); b.box(pl('#fbf6ea'), -3.6, 0, 0, 1.5, 2.6, .08)
            b.box(mt(SILVER), -3.75, 0, .08, .16, 2.3, .04); b.box(mt(SILVER), -3.4, 0, .08, .16, 2.3, .04); b.box(mt(SILVER), 3.2, 0, 0, .16, 2.3, .04)
            with b.at(sx * -3.4, 2, 0, s=1.5): wineglass(b, 0, 0, 0, wine)
    with b.at(6.6, ty + 3, th): b.lathe(cl('#cfe6f2'), 0, 0, 0, [(.9, 0), (1.15, 1.6), (.5, 3.2), (.6, 4.2), (.52, 4.2), (.42, 3.2), (1.05, 1.6), (.82, .08), (0, .08)], 12); b.cyl(pl('#a8d0ee'), 0, 0, .1, .8, 1.5, r2=1.02, seg=12)
    with b.at(-6.4, ty + 3.2, th):                                                                                            # the bread basket
        b.lathe(pk('#c99a5a'), 0, 0, 0, [(1.3, 0), (2, 1.1), (1.85, 1.1), (1.2, .2), (0, .2)], 12); b.box(pl('#fbf6ea'), 0, 0, .9, 2.6, 2.6, .12, rot=.6)
        for k in range(3): b.ball(pl(('#d9a05a', '#c98a3a', '#e2b470')[k]), -.6 + k * .6, (k % 2) * .5 - .2, 1.35, .7, .7, sub=1, sy=1.4)
    b.cyl(mt('#c9cdd4'), 0, ty - .3, th, 4.5, .12, seg=28); b.torus(mt('#b4bac4'), 0, ty - .3, th + .12, 4.4, .09, 28, 4)
    with b.at(13.6, ty - 2.2, th): b.cyl(mt(GOLD), 0, 0, 0, 1, .12, seg=14); b.cyl(pl('#f4ecc8'), 0, 0, .12, .6, 2.3, seg=12); b.tube(pl(INK), [(0, 0, 2.4), (0, 0, 2.62)], .03, 3, joint=False); b.fx('flame', 0, 0, 2.7, n=.5, s=.8); b.fx('glow', 0, 0, 2.9, s=8, c=[1, .78, .46])
    with b.at(7.6, ty - 3.8, th, rz=-.2, rx=-.28): b.box(pl('#fbf6ea'), 0, 0, 0, 2.3, .1, 2.9, bev=.04, seg=1); b.text(pl('#a8231c'), 'MENU', 0, -.07, 1.9, .5, .04, font='Fredoka-Bold'); b.box(pl('#a8231c'), 0, -.07, 1.55, 1.5, .03, .06)
    # ---- a sideboard with plates and a plant, a tall plant, a rug under the table
    with b.at(W / 2 - 8.5, D / 2 - 3, 0):
        b.box(pk('#6b4428'), 0, 0, 0, 13, 5, 8.4, bev=.15, seg=1); b.box(pk('#8a5c38'), 0, -.1, 8.4, 13.6, 5.6, .45, bev=.1, seg=1); [b.box(pk('#5a3a26'), -3.2 + k * 6.4, -2.56, 1, 5.6, .1, 6.4) for k in range(2)]; [b.ball(mt(GOLD), -3.2 + k * 6.4, -2.7, 4.4, .22, sub=1) for k in range(2)]
        for k in range(5): b.cyl(pl('#fdfbf4'), -3.6, 0, 8.85 + k * .16, 1.9, .12, seg=18)
        for k, c in enumerate(('#2a3a2a', '#8e1a2a', '#3a5a3a')): bottle(b, 1.2 + k * 1.3, .6, 8.85, c, 3.6, .5, GOLD, label=CREAM)
        pot(b, 4.9, .2, 8.85, 1, col='#f4efe4', plant='ball', leaf='#4f9a50', flower=PINKH)
    plant(b, -W / 2 + 4.4, D / 2 - 4.4, 0, 1.9, 'spiky', '#f4efe4', '#4a8a58'); rug(b, 0, -4, 46, 20, '#7a2a34', '#c9a24a')
    b.done('room')
    # ---- the cloche, the flowers, the door
    c = Build(); S1 = '#b6bcc7'; c.lathe(mt(S1), 0, 0, 0, [(4, 0), (4, .28), (3.84, .3), (3.7, 1.3), (3.2, 2.5), (2.3, 3.4), (1.1, 3.9), (.3, 4)], 26); c.torus(mt('#8f949c'), 0, 0, .14, 4.02, .14, 26, 4); c.cyl(mt(S1), 0, 0, 4, .22, .4, seg=8); c.ball(mt(S1), 0, 0, 4.75, .5)
    put(c, 'cloche', 0, ty - .3, th + .14, tap='cloche', hop=0)
    f = Build(); f.lathe(cl('#f4aabe'), 0, 0, 0, [(.85, 0), (.95, .2), (.8, 2.2), (.76, 2.2), (.9, .25), (0, .22)], 12); f.cyl(pl('#bfe0ea'), 0, 0, .22, .78, 1.2, seg=10)
    rnd = random.Random(12); cols = ('#c8262c', '#f6b0c4', '#fffdf6', '#8e1a5a', '#f4d0e0')
    for i in range(14):
        a = rnd.uniform(-1, 1); e = rnd.uniform(-.6, .6); L_ = rnd.uniform(1.6, 3.2); x, y_, z = math.sin(a) * L_ * .9, math.sin(e) * L_ * .5, 2.2 + math.cos(a) * L_
        f.tube(lf('#3f8a3c'), [(0, 0, 1.9), (x * .6, y_ * .6, 2.2 + (z - 2.2) * .7), (x, y_, z)], .06, 3, joint=False)
        for p in range(5): pa = p * 1.26; f.ball(pl(cols[i % 5]), x + math.cos(pa) * .3, y_ - .05, z + math.sin(pa) * .3, .3, sub=1)
        f.ball(pl(YEL if i % 5 == 2 else cols[i % 5]), x, y_ - .2, z, .2, sub=1)
    put(f, 'flowers', -13.6, ty - 2.2, th, tap='flowers', hop=.5, swing=[AX['y'], .02, 1.1, 0, .09])
    d = Build(); door_in(d, 9, 19.5, '#6b4428', frame='#efe6d2', glass=.4, sky='#f6b070')
    ob = put(d, 'door', -W / 2, 2, 0, tap='leave', tip='Back to the map', hop=0); ob.rotation_euler = (0, 0, PI / 2)
    camera((0, -3, 14.2), ph=1.27, w=56, h=31, lim={'d': [.4, 1.4], 'th': .5})
    light(bg='#5a3030', bg2='#1f1318', sky='#fff0e0', ground='#b89a84', fill=.7, sun='#ffe4c4', key=1, lamps=.85)
