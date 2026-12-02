"""The rooftop: pavers, a brick parapet with a mesh railing and fairy lights, a small black table with two seats,
the takeout, and across the street the brick tower whose windows wink. The sky and the far skyline are painted by the page."""
from roomkit import *

def build():
    random.seed(105); W, D, H = 60, 34, 30; begin(W, D, H); b = Build(); BR, CAP, DK, U = '#9a5646', '#ded6c8', '#1d1e22', .052
    put = lambda bb, name, x, y, z, **a: bb.done(name, (x, y, z), a)
    # ---- the roof itself: the top of a brick building, with a cornice and the top floor's windows under it
    b.box(br(BR), 0, 0, -46, W + 2.8, D + 2.8, 44.6); b.box(pv('#cfc7b8'), 0, 0, -1.6, W + 2.8, D + 2.8, 1.6, bev=.2, seg=1); b.box(st(CAP), 0, -D / 2 - 1.5, -3.2, W + 4.4, 1.2, 1.7, bev=.2, seg=1)
    for k in range(5): window(b, -24 + k * 12, -16.5, 5.4, 8.6, y=-D / 2 - 1.4, frame='#efe7d6', mull=(1, 1), lintel=CAP)
    # ---- the parapet (low at the sides), the mesh railing on its far side, fairy lights, the lamp on the middle post
    py, pz, rz = D / 2 + .5, 6.5, 14
    b.box(br(BR), 0, py, 0, W + 2.8, 1.8, pz); b.box(st(CAP), 0, py, pz, W + 3.2, 2.4, .5, bev=.12, seg=1)
    for sx in (-1, 1): b.box(br(BR), sx * (W / 2 + .5), -.9, 0, 1.8, D + 1, 3.6); b.box(st(CAP), sx * (W / 2 + .5), -.9, 3.6, 2.4, D + 1.4, .5, bev=.12, seg=1)
    b.box(mt(DK), 0, py, rz, W + 2.8, .5, .5)
    posts = [-31, -22.26, -11.13, 0, 11.13, 22.26, 31]
    for x in posts: [b.box(mt(DK), x + dx, py, pz + .5, .34, .34, rz - pz - .5) for dx in (-.34, .34)]
    wire = mt('#b9bcc8'); mh = rz - pz - .5; x = -W / 2 - 1.2
    while x < W / 2 + 1.2 - mh:
        b.tube(wire, [(x, py, pz + .5), (x + mh, py, rz)], .035, 3, joint=False); b.tube(wire, [(x + mh, py, pz + .5), (x, py, rz)], .035, 3, joint=False); x += 1.55
    for p, q in zip(posts, posts[1:]): lights(b, (p, py - .5, rz + .2), (q, py - .5, rz + .2), 8, 1.5, ('#ffe6a8', '#fff3cf'), .2)
    b.box(mt('#2a2b30'), 0, py - .5, 10.6, .9, .5, 1.4, bev=.1, seg=1); b.box(mt('#3a3b42'), 0, py - .6, 12, 1.1, .7, .3); b.box(gw('#fff6dc'), 0, py - .62, 10.3, .66, .4, .28); b.fx('glow', 0, py - 1.2, 10.2, s=16, c=[1, .82, .55])
    # ---- the table and the two seats; everything the two of them handle stands in one line across it, so their painted arms reach it
    yt, ht, ya = 6.6, 7.07, 4.9
    b.box(mt('#2b2c31'), 0, yt, ht - .36, 10.6, 5.8, .36, bev=.1, seg=1); [b.box(mt('#26272c'), 0, yt - 2.4 + k * .96, ht, 10.4, .06, .02) for k in range(6)]
    for sx in (-1, 1):
        for sy in (-1, 1): b.box(mt(DK), sx * 4.8, yt + sy * 2.4, 0, .3, .3, ht - .3)
        b.box(pl('#24252a'), sx * 9.36, ya + .2, 0, 5.6, 4.4, 3.72, bev=.45, seg=2); b.box(pl('#34353c'), sx * 9.36, ya + .2, 3.72, 5, 3.8, .06)
    mark('gj', -2.81, ya, ht); mark('gf', 2.81, ya, ht); mark('bo', -1, yt + 1.7, ht); mark('br', 1, yt + 1.7, ht); mark('seat', 0, ya, 0)
    # ---- the door to the stairs, planters, a lounge chair, the vent
    with b.at(-W / 2 + 6.6, D / 2 - 6.2, 0):
        b.box(br('#8a4c3e'), 0, 0, 0, 11, 9.4, 13.2); b.box(st(CAP), 0, 0, 13.2, 11.8, 10.2, .6, bev=.15, seg=1); b.box(mt('#3a3b42'), 3.4, 1, 13.8, 1.6, 1.6, 2.4); b.box(gw('#fff6dc'), 0, -4.86, 10.6, 1.2, .3, .5); b.fx('glow', 0, -5.4, 10.4, s=9, c=[1, .82, .55])
    for x, y, s_, kind, fl in ((W / 2 - 4, -5, 1.5, 'ball', PINKH), (W / 2 - 4.2, 1.5, 1.25, 'cone', None), (-W / 2 + 4, -7, 1.4, 'spiky', None), (W / 2 - 9.5, D / 2 - 2.6, 1.2, 'ball', YEL)): pot(b, x, y, 0, 1.4, col='#b7653e', plant=kind, leaf=('#4a8a48', '#5fa052')[int(x) % 2], flower=fl, s=s_)
    with b.at(-17, -5.5, 0, rz=.5):                                                                                         # a lounge chair with a blanket left on it
        b.box(pk('#b98a5a'), 0, 0, 2, 4.6, 10, .4, bev=.1, seg=1); [b.box(pk('#8a5c38'), sx * 1.9, sy * 4.2, 0, .4, .4, 2) for sx in (-1, 1) for sy in (-1, 1)]
        with b.at(0, 5, 2.2, rx=-.9): b.box(pk('#b98a5a'), 0, 2.2, 0, 4.6, 4.8, .4, bev=.1, seg=1)
        b.box(pl('#c7463a'), .2, -1.6, 2.4, 4.9, 4.2, .3, bev=.12, seg=1); b.box(pl('#f4ead6'), .2, -1.6, 2.7, 4.9, .7, .05)
    with b.at(17.5, -6.5, 0): b.box(mt('#8f949c'), 0, 0, 0, 4.4, 4.4, 3.4, bev=.2, seg=1); b.cyl(mt('#6e727a'), 0, 0, 3.4, 1.6, .5, seg=14); [b.box(mt('#5a5f68'), 0, -2.22, .7 + k * .6, 3.4, .06, .3) for k in range(4)]
    # ---- across the street: the brick tower, and lower roofs with their water tanks between here and the skyline
    tx, ty, tw_, td, top = 22, D / 2 + 11, 11.5, 10, 29
    b.box(br('#9a5646'), tx, ty, -46, tw_, td, top + 46); b.box(st(CAP), tx, ty, top, tw_ + .8, td + .8, .7, bev=.15, seg=1); b.box(pl('#5a4a48'), tx - .6, ty + 1, top + .7, 4, 4, 1.8)
    for i in range(6): z = 10.2 + i * 2.95; b.box(pl('#e9dfc8'), tx - 1.6, ty - td / 2 - .08, z - .3, 2.9, .3, 2.9); b.box(pl('#e9dfc8'), tx - 1.6, ty - td / 2 - .3, z - .5, 3.3, .6, .26); mark(f'win{i}', tx - 1.6, ty - td / 2 - .26, z + 1.15)
    for i in range(8): window(b, tx + 3.5, -8 + i * 4.6, 1.5, 2.1, y=ty - td / 2, frame='#e9dfc8', mull=(0, 0), sill=False)
    cols = ('#b98a6a', '#cdb090', '#a8705a', '#dcc6a4', '#8f7868', '#93a0b8', '#c9a58c')
    for k in range(13):
        x = -66 + k * 11 + random.uniform(-2, 2); y = D / 2 + random.uniform(13, 40); w_ = random.uniform(9, 15); d_ = random.uniform(9, 14); t_ = random.uniform(-10, 5.5) - (3 if abs(x - tx) < 12 else 0); c = cols[k % 7]
        if abs(x - tx) < 9 and y < ty + td: y = ty + td + 6
        b.box(M('curtain', c), x, y, -46, w_, d_, t_ + 46); b.box(pl(shade(c, .7)), x, y, t_, w_ + .4, d_ + .4, .4)
        if k % 3 == 0: b.cyl(pk('#7a5a44'), x + 1, y, t_ + 2.2, 1.7, 3, seg=10); b.lathe(pk('#5f4636'), x + 1, y, t_ + 5.2, [(1.9, 0), (0, 1.5)], 10); [b.box(mt(DK), x + 1 + dx, y + dy, t_ + .4, .16, .16, 1.9) for dx in (-1.1, 1.1) for dy in (-1.1, 1.1)]
        elif k % 3 == 1: b.box(br(shade(c, .8)), x - w_ * .2, y, t_ + .4, 3, 3, 2.6)
    for k in range(16): a = random.uniform(-70, 70); b.ball(lf(random.choice(('#3f7a44', '#4f8a4a', '#35683c'))), a, D / 2 + random.uniform(10, 16), random.uniform(-13, -9), random.uniform(3, 4.6), .8, sub=1)
    b.done('room')
    # ---- the takeout: the bag, and what comes out of it
    g = Build(); g.frustum(pl('#c89a62'), 0, 0, 0, 2.8, 1.7, 2.85, 3.1, 1.5); g.frustum(pl('#a87c4c'), -1.3, 0, .02, .3, 1.72, 2.84, .5, 1.52); g.box(pl('#fbf6ea'), .3, -.84, 1.35, .95, .04, 1.25); [g.box(pl('#8a8a96'), .3, -.87, 2.3 - i * .2, .6 - (i % 2) * .2, .02, .05) for i in range(5)]
    g.tube(pl('#a57c50'), [(-.62, 0, 2.8), (-.5, 0, 3.4), (0, 0, 3.72), (.5, 0, 3.4), (.62, 0, 2.8)], .06, 4)
    put(g, 'bag', 0, yt, ht, tap='bag', hop=.5)
    t = Build(); t.box(mt('#b9bcc4'), 0, 0, 0, 2.1, 1.5, .6, bev=.1, seg=1); t.box(mt('#e6e8ee'), 0, 0, .58, 2.3, 1.7, .1); t.box(pl('#c98a3a'), 0, 0, .64, 1.9, 1.3, .1); [t.ball(pl(c_), dx, dy, .74, .2, .6, sub=1) for dx, dy, c_ in ((-.5, .2, '#6fa83f'), (.3, -.2, '#d8562c'), (.6, .3, '#6fa83f'), (-.2, -.3, '#f2d27a'))]
    put(t, 'tray', 2.2, yt + .1, ht)
    for i, (x, s_) in enumerate(((-2.7, 1), (-1.3, .9))):
        c = Build()
        with c.at(0, 0, 0, s=s_):
            c.frustum(pl('#f7f3ea'), 0, 0, 0, 1.1, 1, 1.25, 1.5, 1.3); c.prism(pl('#e2dccf'), [(-.75, 1.25), (-.3, 1.75), (0, 1.25)], -.6, 1.2); c.prism(pl('#fffdf6'), [(.75, 1.25), (.25, 1.85), (-.05, 1.25)], -.55, 1.1)
            c.tube(mt('#8f949c'), [(-.72, 0, 1.05), (-.45, 0, 1.9), (0, 0, 2.3), (.45, 0, 1.9), (.72, 0, 1.05)], .035, 3); [c.box(pl('#c9463b'), 0, -.6 - .02 * k, .5 + k * .26, .5 - k * .1, .03, .07) for k in range(2)]
        put(c, f'box{i}', x, yt + (.2 if i else -.1), ht)
    s = Build(); s.lathe(cl('#f4fbfd'), 0, 0, 0, [(.68, 0), (.84, 1.36), (.8, 1.36), (.64, .06), (0, .06)], 12); s.cyl(pl('#c9772e'), 0, 0, .06, .63, 1.05, r2=.76, seg=12); s.cyl(pl('#e0934a'), 0, 0, 1.11, .76, .04, seg=12); s.fx('steam', 0, 0, 1.6, n=.7)
    put(s, 'soup', 0, yt - .2, ht)
    k = Build(); [k.tube(pl('#d9b98a'), [(-.95, dy, .06), (.95, dy + .16, .06)], .05, 4, joint=False) for dy in (-.1, .1)]
    put(k, 'sticks', -4.1, yt - .7, ht).rotation_euler = (0, 0, -.2)
    d = Build(); door_in(d, 6.4, 11.6, '#3f5a52', frame=CAP, glass=.3, sky='#ffd9a0')
    put(d, 'door', -W / 2 + 6.6, D / 2 - 10.9, 0, tap='leave', tip='Back to the map', hop=0)
    camera((0, 4, 11.5), ph=1.32, w=58, h=33, lim={'d': [.3, 1.4], 'th': .3, 'ph': [1.05, 1.5]})
    light(bg='#5b86c9', bg2='#1c2238', sky='#fff0dc', ground='#b8a488', fill=.7, sun='#ffd9a0', key=1.05, lamps=0, from_=(-.6, -.5, .7))
