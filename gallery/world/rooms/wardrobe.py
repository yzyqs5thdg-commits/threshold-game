"""The wardrobe: a dressing room. Striped rose wallpaper, an evening window with curtains, a long rail for her clothes with hat boxes
over it and shoes under it (the page hangs the clothes themselves, since they are hers), a round rug and a low stand to turn on,
and a dressing table under a mirror ringed with bulbs, with the lipsticks, the blue mascara, brushes and a bottle of scent."""
from roomkit import *

put = lambda bb, name, x=0, y=0, z=0, **a: bb.done(name, (x, y, z), a or None)

def build():
    random.seed(909); W, D, H = 54, 30, 34; begin(W, D, H); b = Build(); yb = D / 2
    shell(b, sc('#efd2c8'), pk('#b98a58'), trim='#fbf6ea', cap='#8a5c38')
    for k in range(18): b.box(pl('#f6e2da'), -W / 2 + 1.5 + k * 3, yb - .06, 1.7, 1.5, .12, H - 1.7)
    for sx in (-1, 1):
        for k in range(10): b.box(pl('#f6e2da'), sx * (W / 2 - .06), -D / 2 + 1.5 + k * 3, 1.7, .12, 1.5, H - 1.7)
    # ---- the evening window, with rose curtains
    with on_wall(b, 'left', -1, 14):
        win(b, 13, 11, sky='#5f6aa8', frame='#fbf6ea', mull=(1, 1), curtain='#e8a0a8')
        b.box(M('lit', '#f2a880'), 0, -.12, 0, 13, .1, 4.6); b.box(M('lit', '#f6cf9a'), 0, -.13, 0, 13, .1, 1.6); x = -6.4
        while x < 5.6: bw = random.uniform(.9, 1.7); bh = random.uniform(2.8, 7.4); b.box(pl('#2c3358'), x + bw / 2, -.18, 0, bw, .1, bh); [b.box(gw('#ffe9a6'), x + .3 + i * .5, -.24, .5 + j * .8, .2, .04, .34) for j in range(int(bh / .8) - 1) for i in range(int(bw / .5)) if random.random() < .5]; x += bw + .1
        b.ball(M('lit', '#fff6d6'), 3.4, -.2, 8.4, .6, sub=2, sy=.1)
    # ---- the rail: two posts and a bar, a shelf of hat boxes over it, her shoes in a row beneath
    rx0, rx1, ry, rz = 2, 24, yb - 3.2, 19
    for x in (rx0, rx1): b.cyl(mt('#d9a03c'), x, ry, 0, .28, rz + .4, seg=8); b.cyl(mt('#d9a03c'), x, ry, 0, 1, .3, seg=10)
    b.tube(mt('#d9a03c'), [(rx0, ry, rz), (rx1, ry, rz)], .22, 6, joint=False); mark('rail0', rx0 + 1.4, ry, rz); mark('rail1', rx1 - 1.4, ry, rz)
    b.box(pk('#a87c4c'), (rx0 + rx1) / 2, yb - 2.2, rz + 3.4, rx1 - rx0 + 2, 4.2, .45, bev=.1, seg=1)
    for sx in (-1, 1): b.box(pk('#8a5c38'), (rx0 + rx1) / 2 + sx * 9.5, yb - 1.2, rz + 1.6, .3, 2.2, 1.8)
    bx = rx0 + .5
    for bw, bh, c, c2 in ((4.4, 2.6, '#f4a8c0', '#fbf6ea'), (3.6, 2, '#2f8a8c', '#fbf6ea'), (4.8, 3, '#f6e7a8', '#c8463a')):
        b.box(pl(c), bx + bw / 2, yb - 2.3, rz + 3.85, bw, 3.4, bh, bev=.1, seg=1); b.box(pl(c2), bx + bw / 2, yb - 2.3, rz + 3.85 + bh * .62, bw + .06, 3.46, .34); b.box(pl(c2), bx + bw / 2, yb - 2.3, rz + 3.85, .34, 3.46, bh + .02); bx += bw + .9
    with b.at(rx1 - 5.4, yb - 2.3, rz + 3.85):                                                                                       # a straw hat with a ribbon, and a beret
        b.cyl(pl('#e6c88a'), 0, 0, 0, 2.6, .12, seg=18); b.lathe(pl('#e6c88a'), 0, 0, .1, [(1.4, 0), (1.3, 1.2), (.9, 1.5), (0, 1.55)], 14); b.cyl(pl('#c8463a'), 0, 0, .14, 1.44, .4, seg=14)
    b.ball(pl('#2c3358'), rx1 - 1.4, yb - 2.3, rz + 4.2, 1.5, .34, sub=2); b.cyl(pl('#2c3358'), rx1 - 1.4, yb - 2.3, rz + 4.6, .12, .3, seg=5)
    for k, (c, hi) in enumerate((('#fbf6ea', 0), ('#c8463a', 1), ('#2c2a3d', 0), ('#e6c88a', 1), ('#f4a8c0', 0), ('#5f9fd8', 0))):
        for q in (0, 1):
            with b.at(rx0 + 2.2 + k * 3.5 + q * 1.3, yb - 3, 0): b.box(pl(c), 0, -.3, 0, .9, 2.2, .5, bev=.18, seg=1); b.box(pl(c), 0, .5, .4, .9, .7, .9 + hi * .7, bev=.16, seg=1)
    # ---- the rug, and the low stand she turns on
    rug(b, -3, -5.5, 22, 13, '#b85a6a', '#f6d8c8', round_=True)
    b.cyl(pk('#fbf6ea'), -3, -5.5, 0, 6, .7, seg=28); b.torus(mt('#d9a03c'), -3, -5.5, .7, 6, .14, 28, 4); mark('stand', -3, -5.5, .7)
    # ---- the dressing table under its mirror
    tx, ty = -15.5, yb - 3.6
    b.box(pk('#fbf6ea'), tx, ty, 6.6, 14, 5.4, .6, bev=.12, seg=1); b.box(pk('#f1e7d6'), tx, ty + .2, 4.4, 13, 4.6, 2.2)
    for sx in (-1, 1): b.lathe(pk('#fbf6ea'), tx + sx * 6, ty - 1.8, 0, [(.45, 0), (.3, 2), (.5, 4.4)], 8); b.ball(mt('#d9a03c'), tx + sx * 3.2, ty - 2.36, 5.5, .22, sub=1)
    with b.at(tx + 8.6, ty - 1, 0): b.cyl(pl('#e8a0a8'), 0, 0, 3.2, 2, .9, seg=16); b.cyl(mt('#d9a03c'), 0, 0, 0, .9, .3, seg=10); b.cyl(mt('#d9a03c'), 0, 0, 0, .22, 3.2, seg=6)   # her stool
    for i, c in enumerate(('#c8324a', '#e85f7a', '#b05a6a', '#8e1a2a', '#f08a8a')): b.cyl(mt('#d9a03c'), tx - 5.6 + i * .8, ty - 1.6, 7.2, .22, .8, seg=8); b.lathe(pl(c), tx - 5.6 + i * .8, ty - 1.6, 8, [(.18, 0), (.18, .36), (.06, .62)], 8)
    b.cyl(pl('#2f62c0'), tx - .8, ty - 1.5, 7.2, .2, 1.9, seg=8); b.cyl(mt('#d9dce2'), tx - .8, ty - 1.5, 9.1, .22, .5, seg=8)                                                    # the blue mascara
    b.lathe(cl('#f6d8e0'), tx + 4.6, ty - 1.2, 7.2, [(.8, 0), (.95, .9), (.5, 1.7), (.3, 1.8), (.3, 2.3)], 12, closed=False); b.ball(mt('#d9a03c'), tx + 4.6, ty - 1.2, 9.7, .32, sub=1)   # scent
    b.lathe(pl('#fbf6ea'), tx + 1.8, ty - .6, 7.2, [(.6, 0), (.7, 1.3), (.62, 1.3), (.5, .1), (0, .1)], 10)
    for k in range(4): a = k * 1.3; b.tube(pk('#8a5c38'), [(tx + 1.8, ty - .6, 7.4), (tx + 1.8 + math.cos(a) * .5, ty - .6 + math.sin(a) * .4, 9.6)], .06, 4, joint=False); b.ball(pl(('#f4a8c0', '#e6c88a', '#b98a58', '#fbf6ea')[k]), tx + 1.8 + math.cos(a) * .55, ty - .6 + math.sin(a) * .44, 9.9, .26, 1.5, sub=1)
    with b.at(tx, yb, 21.4, rx=PI / 2):                                                                                              # the mirror: a gold rim and a ring of bulbs (the page shows her face in it)
        b.torus(mt('#d9a03c'), 0, 0, .25, 7, .5, 36, 6); b.cyl(pl('#dcecf2'), 0, 0, .1, 6.7, .1, seg=36)
        for i in range(12): a = i * TAU / 12; b.ball(gw('#fff6d8'), math.cos(a) * 7, math.sin(a) * 7, .8, .42, sub=1)
    DATA['frames'].append({'n': 'mirror', 'p': [round(v, 2) for v in ax3((tx, yb - .32, 21.4))], 'u': [1, 0, 0], 'v': [0, 1, 0], 'w': 13.2, 'h': 13.2})
    b.fx('glow', tx, yb - 2, 21.4, s=16, c=[1, .9, .68])
    plant(b, W / 2 - 4, yb - 4, 0, 2.2, 'spiky', '#f4efe4', '#4a8a58'); pendant(b, -3, -5.5, 7, '#d9a03c', r=2.2, glow=14)
    b.fx('spark', -3, -5.5, 10, n=.5, r=5)
    b.done('room')
    camera((0, -3, 15), ph=1.3, w=50, h=33, lim={'d': [.45, 1.4], 'th': .45})
    light(bg='#5a3a44', bg2='#22161c', sky='#fff0e6', ground='#b89a8a', fill=.72, sun='#ffe6cc', key=1.02, lamps=.85)
