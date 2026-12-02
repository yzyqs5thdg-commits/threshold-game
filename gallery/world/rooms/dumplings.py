"""Spicy Village: wood-panelled walls, the drinks fridge with the lucky cat and the little tree on it, red lanterns,
the long table with its oilcloth, and a chair at each end so the two of them sit across from each other."""
from roomkit import *

def build():
    random.seed(104); W, D, H = 62, 38, 31; begin(W, D, H); b = Build(); WALL, RAIL, CHAIR, CLOTH = '#c98a45', '#a8692a', '#8a2d22', '#f1ead4'
    shell(b, pk(WALL), pv('#d3ccb6'), trim='#8f5a2a', cap='#ece6d6')
    put = lambda bb, name, x, y, z, **a: bb.done(name, (x, y, z), a)
    # ---- the walls: panel seams, a dado rail with a brass line
    for x in range(-26, 27, 9): b.box(pl('#9a6026'), x + .5, D / 2 - .06, 1.7, .22, .12, H - 1.7)
    for y in (-10, -1, 8): [b.box(pl('#9a6026'), sx * (W / 2 - .06), y, 1.7, .12, .22, H - 1.7) for sx in (-1, 1)]
    b.box(pk(RAIL), 0, D / 2 - .3, 11.2, W, .6, 1, bev=.12, seg=1); b.box(mt('#d9b25c'), 0, D / 2 - .64, 11.55, W, .08, .18)
    for sx in (-1, 1): b.box(pk(RAIL), sx * (W / 2 - .3), 0, 11.2, .6, D, 1, bev=.12, seg=1)
    # ---- the drop ceiling's beams, and the strip light
    for y in (-3, 10): beam(b, y, '#ece6d6', 1.3)
    b.box(pl('#dcd6c6'), -1, -3, H - 1.1, 11, 2.2, .7, bev=.12, seg=1); b.box(gw('#fffdf0'), -1, -3, H - 1.5, 9.6, 1.5, .45, bev=.1, seg=1); b.fx('glow', -1, -3, H - 2, s=15, c=[1, .96, .82])
    # ---- the back wall: the name of the place, the drinks fridge
    with on_wall(b, 'back', -13.5, 24.4): sign(b, 'SPICY VILLAGE', 0, 0, y=-.32, size=1.5, col='#fbf3df', board='#a8231c', frame='#e9c15a', font='Fredoka-Bold', pad=1.1, depth=.2, w=16)
    fy = D / 2 - 2.7
    b.box(pl('#1c1b20'), 0, fy, 0, 7.4, 5, 13.4, bev=.2, seg=1); b.box(pl('#34353c'), 0, fy, 13.4, 7.6, 5.2, .3, bev=.1, seg=1); b.box(M('lit', '#f4f1e6'), 0, fy - 2.56, 3.6, 6.2, .1, 8.6)
    for sx in (-1, 1): b.box(pl('#1c1b20'), sx * 3.4, fy - 3, 3.2, .6, 1, 9.4)
    for z in (3.2, 12.2): b.box(pl('#1c1b20'), 0, fy - 3, z, 7.4, 1, .4)
    for z in (3.6, 7.9): b.box(mt('#c4c8d0'), 0, fy - 3, z, 6.2, .9, .14)
    for row, z in enumerate((3.74, 8.04)):
        for k in range(4): bottle(b, -2.1 + k * 1.4, fy - 3.02, z, ('#e2572c', '#3f8f4a', '#d9a03c', '#3f6fa8', '#c7301c', '#6fa83f', '#e9c15a', '#8a5a34')[row * 4 + k], 2.9, .44, WHITE, label='#fbfaf4')
    b.box(cl('#dff0f4'), 0, fy - 3.5, 3.6, 6.2, .08, 8.6); b.box(mt('#8f949c'), 2.75, fy - 3.66, 5, .2, .2, 5.6); mark('fridge', 0, fy, 13.7)
    # ---- the long table: wood under an oilcloth (the page lays the pattern on top), jugs and chopsticks to hand
    tx, ty, tw, td, th = 0, -4.5, 28.5, 13.4, 6.8; yp = -1.5
    b.box(pk('#8a5c38'), tx, ty, th - .5, tw - .4, td - .4, .44, bev=.1, seg=1)
    for sx in (-1, 1):
        for sy in (-1, 1): b.box(pk('#6b4428'), tx + sx * (tw / 2 - 1.6), ty + sy * (td / 2 - 1.4), 0, .9, .9, th - .5)
    b.box(pl(CLOTH), tx, ty, th - .1, tw, td, .1)
    for sy in (-1, 1): b.box(pl(shade(CLOTH, .95 if sy < 0 else .86)), tx, ty + sy * (td / 2 + .04), th - 2.3, tw + .16, .08, 2.3)
    for sx in (-1, 1): b.box(pl(shade(CLOTH, .9)), tx + sx * (tw / 2 + .04), ty, th - 2.3, .08, td, 2.3)
    mark('table', tx, ty, th); mark('pj', -9.65, yp, th); mark('pf', 9.65, yp, th); mark('seat_j', -17.15, yp, 0); mark('seat_f', 17.15, yp, 0)
    b.lathe(pl('#fdfbf4'), 9.65, yp, th, [(1.5, 0), (2.2, .08), (3, .3), (3.02, .36), (2.2, .16), (0, .14)], 26)                 # her friend's plate (Jana's is its own object)
    with b.at(-10.4, -9.4, th):                                                                                               # the water pitcher and a stack of cups
        b.lathe(cl('#9cc8ee'), 0, 0, 0, [(1.55, 0), (1.75, 5), (1.75, 5.05), (1.5, .12), (0, .12)], 14); b.cyl(pl('#a8d0ee'), 0, 0, .12, 1.45, 3.2, r2=1.6, seg=14); b.cyl(pl('#5f9fd8'), 0, 0, 5, 1.9, .5, seg=14); b.box(pl('#5f9fd8'), 0, -1.9, 5.05, .9, .8, .4, bev=.1, seg=1)
        for k in range(3): b.lathe(cl('#f4fbfd'), -3.1, .5, k * .34, [(.72, 0), (.95, 2.1), (.9, 2.1), (.68, .08), (0, .08)], 10)
    for dx, dy, a in ((0, 0, -.1), (.5, -.7, -.04)):                                                                          # chopsticks in their green sleeves
        with b.at(-6.4 + dx, -10.1 + dy, th, rz=a): b.box(pl('#f7f4ea'), 0, 0, 0, 5.4, .62, .09); b.box(pl('#4f9a54'), -1.75, 0, .02, 1.9, .64, .09); [b.box(pl('#e6cf9c'), 3.2, sy * .13, .02, 1.3, .14, .08) for sy in (-1, 1)]
    for sx, rz in ((-1, PI / 2), (1, -PI / 2)): chair(b, sx * 17.7, yp + 2.35, rz=rz, col='#74281e', seat=CHAIR, h=4.15)
    # ---- a counter with the till and the steamers, a table for two at the back, the menu on the wall, a plant
    with b.at(25, D / 2 - 3.4, 0):
        b.box(pk('#8a5c38'), 0, 0, 0, 11, 5.2, 8, bev=.15, seg=1); b.box(pk('#b98a5a'), 0, -.2, 8, 11.6, 6, .5, bev=.12, seg=1); [b.box(pk('#6b4428'), -3.6 + k * 3.6, -2.66, 1.2, 3, .1, 5.8) for k in range(3)]
        b.box(pl('#2c2a3d'), -2.4, .4, 8.5, 3.4, 2.8, 1.5, bev=.15, seg=1); b.box(pl('#3a3846'), -2.4, 1.2, 10, 3, 1, 1.6, bev=.12, seg=1); b.box(M('lit', '#bfe8c8'), -2.4, .66, 10.5, 2.2, .1, .8); [b.box(pl('#f4f1e6'), -3.4 + (k % 4) * .66, -.2 - (k // 4) * .6, 10, .44, .4, .14) for k in range(12)]
        for k in range(3): b.cyl(pk(BAMBOO), 2.6, .2, 8.5 + k * 1.25, 2.1, 1.1, seg=16); b.torus(pk('#b8935e'), 2.6, .2, 8.5 + k * 1.25 + .9, 2.12, .13, 16, 4)
        b.lathe(pk(BAMBOO), 2.6, .2, 12.25, [(2.15, 0), (2.15, .3), (1.6, .7), (.3, .9), (.3, 1.15), (0, 1.15)], 16); b.fx('steam', 2.6, .2, 13.6, n=.5)
    with b.at(-24.5, 10.5, 0):
        table(b, 0, 0, 7.6, 7.6, 6.8, '#8a5c38'); b.cyl(pl(CLOTH), 0, 0, 6.8, 3.9, .08, seg=20); b.cyl(pl('#fdfbf4'), 0, 0, 6.88, .9, 1.5, seg=10); b.cyl(pl('#c7301c'), 0, 0, 8.38, .5, .5, seg=8)
        chair(b, 0, -5.3, rz=PI, col='#74281e', seat=CHAIR, h=4.15); chair(b, 0, 5.3, col='#74281e', seat=CHAIR, h=4.15)
    with on_wall(b, 'right', 2, 15.5):
        b.box(pk('#6b4428'), 0, -.2, -.6, 17, .4, 8.4, bev=.1, seg=1); b.box(pl('#a8231c'), 0, -.45, 0, 15.8, .12, 7.2)
        for j, s in enumerate(('SCALLION DUMPLINGS', 'SCALLION NOODLES')): b.text(pl('#fbf3df'), s, 0, -.55, 4.3 - j * 2.7, 1.08, .08, font='Fredoka-Bold')
        b.box(pl('#e9c15a'), 0, -.52, 3.4, 12, .06, .1)
    plant(b, W / 2 - 4.2, -13, 0, 1.5, 'spiky', '#3f6fa8', '#4a8a58'); rug(b, -W / 2 + 6, -9, 8, 11, '#a8231c', '#e9c15a')
    b.done('room')
    # ---- Jana's plate, and the two bowls the order arrives in
    p = Build(); p.lathe(pl('#fdfbf4'), 0, 0, 0, [(1.5, 0), (2.2, .08), (3, .3), (3.02, .36), (2.2, .16), (0, .14)], 26)
    put(p, 'platej', -9.65, yp, th, tap='platej', hop=0)
    bowl = lambda bb, r, h: (bb.lathe(pl('#1d1c21'), 0, 0, 0, [(r * .42, 0), (r * .5, .1), (r * .8, h * .5), (r, h), (r * .97, h + .08), (r * .93, h), (r * .74, h * .52), (r * .4, .3), (0, .3)], 28), bb.torus(pl('#34333a'), 0, 0, h + .02, r * .97, .07, 28, 4))
    d = Build(); bowl(d, 3.5, 2.1); d.cyl(pl('#2a211c'), 0, 0, 1, 2.55, .12, seg=22)
    put(d, 'bowl', 0, -7.3, th, hop=0)
    n = Build(); bowl(n, 2.5, 1.75); n.cyl(pl('#3a2416'), 0, 0, .9, 1.85, .12, seg=20)
    put(n, 'nbowl', 0, -1, th, tap='nbowl', hop=0)
    # ---- the black vinegar in its yellow bottle, and the jar of chili oil with its spoon
    v = Build(); Y = '#f2cc34'
    v.lathe(pl(Y), 0, 0, 0, [(.95, 0), (1.1, .15), (1.1, 2.9), (.8, 3.3), (.42, 3.9), (.2, 4.1), (.13, 4.85), (0, 4.9)], 14); v.cyl(pl('#fbf6ea'), 0, 0, 1.3, 1.13, 1.05, seg=14); v.cyl(pl('#2c2a3d'), 0, 0, 1.28, 1.135, .07, seg=14); v.cyl(pl('#2c2a3d'), 0, 0, 2.3, 1.135, .07, seg=14)
    v.text(pl('#2c2a3d'), 'Black', 0, -1.14, 1.88, .34, .04, font='Fredoka-Bold'); v.text(pl('#2c2a3d'), 'Vinegar', 0, -1.14, 1.5, .34, .04, font='Fredoka-Bold')
    put(v, 'vinegar', 9.2, -8.3, th, tap='vinegar', hop=.9); mark('vin', 9.2, -8.3, th + 4.9)
    c = Build(); c.lathe(cl('#f2f6f6'), 0, 0, 0, [(1.15, 0), (1.3, .2), (1.3, 2.2), (1.22, 2.5), (1.14, 2.5), (1.2, 2.2), (1.2, .2), (0, .16)], 14); c.cyl(pl('#7a1a10'), 0, 0, .16, 1.16, 1.75, seg=14); c.cyl(pl('#a82414'), 0, 0, 1.9, 1.16, .05, seg=14)
    for k in range(18): a = k * 2.4; r = .25 + (k * 37 % 80) / 100; c.box(pl(('#2e0a06', '#e0802c', '#c8341a')[k % 3]), math.cos(a) * r, math.sin(a) * r, 1.93, .16, .12, .05, rot=a)
    put(c, 'chili', 6, -9.6, th, tap='chili', hop=.6); mark('chi', 6, -9.6, th + 2.6)
    s = Build(); s.tube(mt(SILVER), [(0, 0, -1.3), (0, 0, 2.2)], .1, 6, joint=False); s.ball(mt(SILVER), 0, 0, -1.4, .34, .5, sub=1)
    put(s, 'spoon', 6.25, -9.6, th + 2, swing=[AX['y'], 0, 14, 0, .22], hop=0).rotation_euler = (0, .42, 0)
    # ---- the lucky cat (its paw never stops), and the tree that never comes down
    G1, G2, CR = '#e9bd48', '#c99a2c', '#fbf3df'; cx_, ty_ = -1.75, fy - .3
    k = Build(); k.ball(pl(G1), 0, 0, 1.3, 1.3, 1.05); k.ball(pl(CR), 0, -.5, 1.25, .92, 1); k.ball(pl(G1), 0, -.1, 3.05, 1.2, .88); k.ball(pl(CR), 0, -.62, 2.9, .76, .7)
    for sx in (-1, 1):
        k.lathe(pl(G1), sx * .78, -.1, 3.72, [(.42, 0), (.3, .3), (0, .78)], 6); k.lathe(pl('#c7301c'), sx * .78, -.3, 3.76, [(.24, 0), (.16, .22), (0, .5)], 5); k.ball(pl(G1), sx * .62, -.9, .22, .46, .5, sub=1)
        k.tube(pl('#3a2a1a'), [(sx * .46 + math.cos(a) * .2, -1.2, 3.22 + math.sin(a) * .16) for a in (.4, 1.0, 1.57, 2.14, 2.74)], .045, 3, joint=False)
        for dz in (-.08, .1): k.tube(pl('#3a2a1a'), [(sx * .6, -1.2, 2.9 + dz * .4), (sx * 1.25, -1.05, 2.9 + dz)], .03, 3, joint=False)
    k.ball(pl('#d9534a'), 0, -1.34, 2.98, .1, sub=1); k.torus(pl('#c7301c'), 0, -.12, 2.28, .86, .17, 14, 5); k.ball(mt('#f2cf62'), 0, -1.02, 2.1, .24, sub=1)
    k.ball(mt('#e2b53c'), .62, -1.05, 1.02, .44, 1.5, sub=1, sy=.28); k.box(pl(G2), .62, -1.2, .7, .2, .05, .64)
    k.ball(pl(G1), .95, -.6, 1.5, .34, 1.2, sub=1)
    put(k, 'cat', cx_, ty_, 13.7, tap='cat', hop=.7)
    a = Build(); a.tube(pl(G1), [(0, 0, 0), (-.1, -.1, 1.25)], .34, 7, joint=False); a.ball(pl(G1), -.1, -.12, 1.5, .44, sub=1); a.ball(pl(CR), -.1, -.42, 1.5, .26, .9, sub=1)
    put(a, 'catarm', cx_ - 1, ty_ - .15, 13.7 + 2, tap='cat', swing=[AX['y'], .3, 2.4, 0, .24], hop=.7).rotation_euler = (0, -.3, 0)
    t = Build(); t.box(pk('#7a4a2a'), 0, 0, 0, .9, .9, .7)
    for i in range(4): t.lathe(lf(('#255a34', '#2f6a3c')[i % 2]), 0, 0, .6 + i * .95, [(1.55 - i * .3, 0), (1.3 - i * .28, .35), (.12, 1.5), (0, 1.55)], 10)
    rnd = random.Random(14)
    for i in range(16): row = rnd.randrange(4); aa = rnd.uniform(-2.7, -.45); rb = 1.3 - row * .28; rr_ = rb * rnd.uniform(.5, .95); t.ball(bu(LIGHTS[i % 5]), math.cos(aa) * rr_, math.sin(aa) * rr_, .6 + row * .95 + .35 + (rb - rr_) / (rb - .12) * 1.15, .15, sub=1)
    t.fx('glow', 0, -.8, 2.6, s=6, c=[1, .85, .6])
    put(t, 'tree', 1.95, ty_, 13.7, tap='tree', hop=.6, swing=[AX['y'], 0, 16, 0, .07])
    # ---- the sign that sends us to the ATM, taped up a little crooked
    g = Build(); g.box(pl('#c5e6da'), 0, 0, -3.3, 5.2, .08, 3.3); g.box(pl('#f4f1e6'), -.1, -.06, -.25, 1.9, .05, .55)
    for j, s_ in enumerate(('CASH', 'ONLY')): g.text(pl('#243a44'), s_, 0, -.08, -1.55 - j * 1.2, 1, .06, font='Fredoka-Bold')
    put(g, 'sign', 19.5, D / 2 - .1, 23.6, tap='sign', hop=0, swing=[AX['y'], 0, 30, 0, .06]).rotation_euler = (0, -.05, 0)
    # ---- three red lanterns from the ceiling
    for i, (x, y, drop) in enumerate(((-23.5, 10, 4.6), (10, 10, 3.4), (27, -3, 5.6))):
        l = Build(); l.tube(pl('#7a1c14'), [(0, 0, 0), (0, 0, -drop)], .06, 4, joint=False); lantern(l, 0, 0, -drop, 1.45, '#d93a2a', '#e2b53c')
        put(l, f'lantern{i}', x, y, H + .4, tap='lantern', hop=0, swing=[AX['y'], .03, 1.1, i * 2.1, .16])
    dr = Build(); door_in(dr, 9, 19.5, '#74281e', frame='#ece6d6', glass=.4, sky='#f0b47a')
    ob = put(dr, 'door', -W / 2, -9, 0, tap='leave', tip='Back to the map', hop=0); ob.rotation_euler = (0, 0, PI / 2)
    camera((0, -1.5, 11.6), ph=1.24, w=53, h=27, lim={'d': [.3, 1.5], 'th': .5, 'ph': [.62, 1.5]})
    light(bg='#6a3a2a', bg2='#2a1712', sky='#fff4dc', ground='#b89a78', fill=.72, sun='#fff0d2', key=1.02, lamps=.75)
