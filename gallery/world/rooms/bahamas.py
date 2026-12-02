"""The Bahamas, as a model sea to sail along: seven places in a row with open water between them. The villa in the morning, the yellow
café, the sandbar in the clearest water, Nap Cay, Frog's Landing, the villa again at sunset, and the marina with dinner on the dock.
It is a small world (a person here is about four tall): the boat is an object of its own that the page sails along the front,
and the page puts the people in at the marks."""
from roomkit import *

POS = .062                                                     # how far a distance along the painted trip is in the model
STOPS = (('home', 420), ('cafe', 1450), ('water', 2500), ('nap', 3520), ('frog', 4560), ('sunset', 5700), ('marina', 6850))
NAMES = {'home': 'The villa', 'cafe': 'The yellow café', 'water': 'The clearest water', 'nap': 'Nap Cay', 'frog': "Frog's Landing", 'sunset': 'The villa at sunset', 'marina': 'The marina'}
def X(px): return (px - 3650) * POS
SAND, WHT, WOODP, POST, TOP, LANE = '#f3e6c2', '#fbfaf4', '#b08a5c', '#6e5034', 1.3, -9
put = lambda bb, name, x=0, y=0, z=0, **a: bb.done(name, (x, y, z), a or None)

def island(b, x, w, d=17, y=11):
    """A flat-topped island of sand in a ring of shallow water."""
    r = w / 2
    with b.at(x, y, 0, sy=d / w):
        b.lathe(M('sand', SAND), 0, 0, 0, [(r + 2.6, -.7), (r + 1, .15), (r, .85), (r - 1, TOP - .08), (0, TOP)], 30); b.cyl(pl('#a6e8dc'), 0, 0, .03, r + 4.6, .05, seg=30)
def pier(b, x, y0=-5, y1=4.4):
    L = y1 - y0; b.box(pk(WOODP), x, (y0 + y1) / 2, 1.0, 3, L, .3)
    for k in range(int(L / 3) + 1):
        for sx in (-1, 1): b.cyl(pk(POST), x + sx * 1.35, y0 + .4 + k * 3, -.7, .22, 2.2, seg=6)
    for k in range(int(L / .8)): b.box(pl('#8a6844'), x, y0 + .4 + k * .8, 1.3, 2.9, .06, .02)
def sign(b, x, y, z, name, h=3.3):
    w = len(name) * .43 + 1.3; b.box(pk(POST), x, y, z, .3, .3, h)
    with b.at(x, y - .2, z + h): b.box(pl('#fbf3df'), 0, 0, -.2, w, .22, 1.35, bev=.08, seg=1); b.box(pk(POST), 0, .06, -.26, w + .2, .16, 1.47); b.text(pl('#3a2a1a'), name, 0, -.14, .2, .62, .05, font='Fredoka-Bold')
def lounger(b, x, y, z):
    b.box(pl(WHT), x, y, z + .55, 1.1, 3, .22, bev=.06, seg=1)
    for k in range(4): b.box(pl('#f2c21c'), x, y - 1.2 + k * .75, z + .78, 1.12, .36, .03)
    with b.at(x, y + 1.9, z + .62, rx=.7): b.box(pl(WHT), 0, 0, 0, 1.1, 1.3, .2, bev=.06, seg=1)
    for sy in (-1.2, 1.2): b.box(pl('#d8d4c8'), x, y + sy, z, .9, .14, .55)
def framed_pane(b, x, y, z, w, h, col, nx=1, nz=1):
    b.box(M('glass', col), x, y, z, w, .14, h)
    for sx in (-1, 1): b.box(pl(WHT), x + sx * (w / 2), y - .06, z - .12, .2, .16, h + .24)
    for sz in (0, 1): b.box(pl(WHT), x, y - .06, z - .12 + sz * (h + .04), w + .2, .16, .2)
    for i in range(1, nx): b.box(pl(WHT), x - w / 2 + w * i / nx, y - .06, z, .1, .14, h)
    for i in range(1, nz): b.box(pl(WHT), x, y - .06, z + h * i / nz, w, .14, .1)

def villa(b, cx, eve):
    island(b, cx, 46, 19); Z = TOP; hx = cx - 12; fy = 15 - 3.75
    b.box(pl(WHT), hx, 15, Z, 11, 7.5, 10.6); b.box(pl('#e6e2d6'), hx + 2.4, 14.6, Z + 10.6, 17.4, 9, .6, bev=.1, seg=1)                 # the house under its long flat roof
    for wx, wz, ww, wh in ((-3.3, 6.2, 2.5, 3.3), (1.3, 6.2, 4.3, 3.3), (-3.3, .5, 2.5, 4.3), (1.3, .5, 4.3, 4.3)): framed_pane(b, hx + wx, fy - .05, Z + wz, ww, wh, '#9fc4cc', 2)
    b.fx('glow', hx, fy - 1.5, Z + 5, s=14, c=[1, .78, .5])
    b.box(pl('#efece2'), hx + 2.4, 13.2, Z + 5.2, 17.4, 4.6, .45); b.box(pl(WHT), hx + 10.6, 11.4, Z, .4, .4, 5.2); b.box(pl(WHT), hx + 10.6, 15, Z, .4, .4, 10.6)   # the deck, out past the house, on its post
    for k in range(3): b.box(pl(WHT), hx + 8.1, 11.05, Z + 6.1 + k * .6, 5.2, .1, .1)
    b.box(pl(WHT), hx + 8.1, 11.05, Z + 7.9, 5.4, .16, .16); b.box(pl(WHT), hx + 10.8, 13.2, Z + 7.9, .16, 4.4, .16)
    for x in (hx + 5.6, hx + 10.8): b.box(pl(WHT), x, 11.05, Z + 5.6, .14, .14, 2.3)
    b.box(pl(WHT), cx + 4.6, 8.6, Z - .1, 9.4, 4, .55, bev=.15, seg=1); b.box(wa('#4fd0d8'), cx + 4.6, 8.6, Z + .42, 8.6, 3.2, .06); b.fx('glow', cx + 4.6, 8.6, Z + 1.6, s=10, c=[.45, .9, .95])          # the pool
    lounger(b, cx + 11.6, 8.4, Z); lounger(b, cx + 13.6, 8.4, Z)
    palm(b, cx + 20, 12.5, Z - .3, 10.5, .2, s=1); palm(b, cx + 18.6, 15.5, Z - .3, 8.4, -.3, rz=.4)
    b.box(pl(WHT), cx + 15.2, 12.5, Z, .34, .34, 3.6)                                                                             # the hammock, from a white post to the palm
    for k in range(5): b.tube(pl('#fdfdf8' if k % 2 else '#eceade'), sag((cx + 15.3, 12 + k * .26, Z + 3.4), (cx + 20.3, 12 + k * .26, Z + 3.5), 8, 1.5 + .25 * math.sin(k * .8)), .14, 4, joint=False)
    for u in (.2, .4, .6, .8): p = sag((cx + 15.3, 12.5, Z + 3.4), (cx + 20.3, 12.5, Z + 3.5), 10, 1.7)[int(u * 10)]; b.tube(pl('#cfcbbb'), [(p[0], 11.9, p[2] + .14), (p[0], 13.2, p[2] + .14)], .05, 3, joint=False)
    bush(b, hx - 7.4, 11, Z - .2, .9, '#4f9a50', PINKH); flowers(b, cx - 2, 8.2, Z, 5, 1.3)
    pier(b, cx - 3); sign(b, cx - 6.2, 3.4, TOP - .5, NAMES['sunset' if eve else 'home'])
    if eve: mark('deck', hx + 8.1, 12.4, Z + 5.65); mark('ham', cx + 17.8, 12.5, Z + 2.2)

def cafe(b, cx):
    island(b, cx, 30, 17); Z = TOP; fy = 14 - 3.75
    b.box(pl('#f2c21c'), cx, 14, Z, 12.6, 7.5, 7); b.box(pl(WHT), cx, 14, Z + 7, 13.4, 8.3, .45, bev=.08, seg=1); b.frustum(M('shingle', '#6a5446'), cx, 14, Z + 7.45, 14.8, 9.7, 3.9, 7.4, 2.2)
    framed_pane(b, cx - 3.6, fy - .05, Z + 1.7, 3.6, 3.1, '#4a6474', 3, 3); framed_pane(b, cx + 4, fy - .05, Z + .3, 2.3, 5.3, '#4a6474', 2, 4)
    b.box(pl('#5a3a2c'), cx - .1, fy - .1, Z, 1.9, .2, 4.3, bev=.06, seg=1); b.box(gw('#ffe9b0'), cx - .1, fy - .22, Z + 2.2, 1.1, .1, 1.5); b.ball(mt(GOLD), cx + .55, fy - .3, Z + 2, .13, sub=1); b.fx('glow', cx - .1, fy - 1, Z + 4.6, s=9, c=[1, .82, .5])
    b.box(pl('#8a6844'), cx - .1, fy - 1, Z, 3, 1.8, .2)
    pot(b, cx + 7.3, 9.8, Z, .85, col=WHT, plant='spiky', leaf='#8e2a3a'); pot(b, cx - 7.6, 10, Z, .7, col='#c0683e', plant='ball', leaf='#4f9a50', flower=PINKH)
    palm(b, cx - 11, 14, Z - .3, 8.6, -.22, rz=.3); pier(b, cx - 2.2); sign(b, cx + 1.4, 3.4, TOP - .5, NAMES['cafe'])
    mark('cafe', cx + 2.2, 9.4, Z)

def sandbar(b, cx):
    with b.at(cx - 2, 9.5, 0, sy=.4): b.lathe(M('sand', '#f6ecce'), 0, 0, 0, [(14.5, -.6), (12.4, .06), (10.6, .26), (0, .36)], 28); b.cyl(pl('#b4ecdf'), 0, 0, .03, 19, .05, seg=28)
    for k in range(5): b.ball(pl(('#f6d6c8', '#fbfaf4', '#f0b8a0')[k % 3]), cx - 9 + k * 3.6 + random.uniform(-.8, .8), 8.4 + random.uniform(-.6, 1.4), .34, .22, .4, sub=1)
    sign(b, cx - 10.4, 10, .1, NAMES['water'], 3.8); mark('swim', cx + 1.4, 1.2, 0)

def nap(b, cx):
    island(b, cx, 28, 15); Z = TOP
    palm(b, cx + 9.4, 13, Z - .3, 9.4, -.26, rz=.2); umbrella(b, cx - 5, 11.4, Z, 5.2, 8.2, (WHT, '#2fa8a0'), 12, tilt=.08)
    b.box(pl(WHT), cx + .8, 9.8, Z + 1, 6.4, 2, .3, bev=.08, seg=1)                                                               # the lounger she is asleep on
    with b.at(cx - 3.2, 9.8, Z + 1.1, ry=-.62): b.box(pl(WHT), 0, 0, 0, 2.6, 2, .3, bev=.08, seg=1)
    for x in (cx - 1.4, cx + 3.4): b.box(mt('#8f949c'), x, 9.8, Z, .2, 1.8, 1)
    b.box(pl('#c9a67a'), cx + 6.4, 9.2, Z, 1.6, 1.1, 1.3, bev=.2, seg=1); b.torus(pl('#a8845a'), cx + 6.4, 9.2, Z + 1.3, .55, .07, 10, 4)
    with b.at(cx + 6.4, 9.2, Z + 1.3, rx=PI / 2): b.torus(pl('#a8845a'), 0, 0, 0, .6, .07, 10, 4, sweep=PI)
    b.ball(pl('#f2cf62'), cx + 4.8, 8.6, Z + .16, .32, .5, sub=1); b.box(pl('#e86a8a'), cx - 8.6, 8.6, Z + .04, 1.4, .9, .06, rot=.4)
    pier(b, cx + 3); sign(b, cx + 6.2, 3.4, TOP - .5, NAMES['nap']); mark('nap', cx + .4, 9.75, Z + 1.3)

def frog(b, cx):
    island(b, cx, 38, 18); Z = TOP; fy = 14.5 - 3.5
    b.box(pk('#d8262c'), cx, 14.5, Z, 17, 7, 9.6); b.box(pl(WHT), cx, 14.5, Z + 9.6, 18, 7.9, .7, bev=.1, seg=1)
    b.box(pl('#17161a'), cx + 3.5, fy - .08, Z + .4, 2.1, .16, 8.8); b.box(pl('#3f9a4a'), cx + 4.9, fy - .08, Z + 4.8, .7, .16, 4.4); b.box(pl('#e2a02c'), cx + 4.9, fy - .08, Z + .4, .7, .16, 4.4)          # the height check
    for i in range(20): b.box(pl(WHT), cx + 2.75 + (.5 if i % 4 else .85) / 2, fy - .18, Z + .7 + i * .42, .5 if i % 4 else .85, .04, .07)
    with b.at(cx - 3.3, fy - .1, Z + 5.7):
        b.box(pl('#8e1a20'), 0, 0, 0, 9.3, .2, 2.9, bev=.08, seg=1); b.text(pl(WHT), 'YOU MUST BE THIS', 0, -.14, 1.6, .6, .05, font='Fredoka-Bold'); b.text(pl(WHT), 'TALL TO DRINK!', 0, -.14, .6, .6, .05, font='Fredoka-Bold')
    b.prism(pl('#f2cf62'), [(cx + 1.5, Z + 6.6), (cx + 2.4, Z + 7.15), (cx + 1.5, Z + 7.7)], fy - .22, .1)
    with b.at(cx - 4.4, fy - .12, Z + .9):                                                                                        # the frog in a hat
        b.box(pl(WHT), 0, 0, 0, 2.6, .16, 2.4, bev=.3, seg=2); b.ball(pl('#3f8f4a'), 0, -.3, 1.4, 1.35, .9, sub=2, sy=.5); b.ball(pl('#9fd08a'), .4, -.62, 1, .8, .7, sub=1, sy=.3)
        b.ball(pl(WHT), -.45, -.6, 2.1, .52, sub=1); b.ball(pl(INK), -.36, -.98, 2.14, .2, sub=1); b.ball(pl('#d9b46a'), -.5, -.3, 2.9, 1.5, .28, sub=1); b.ball(pl('#d9b46a'), -.6, -.3, 3.2, .8, .7, sub=1)
        b.tube(pl('#3f8f4a'), [(1.2, -.3, 1.3), (5.6, -.2, 3.4)], .26, 5, joint=False)
    for dx, col, c in ((-5.6, '#ff3cc8', [1, .25, .8]), (0, '#50ff8c', [.3, 1, .55]), (5.6, '#5a78ff', [.35, .47, 1])): b.box(ne(col), cx + dx, fy - .2, Z + 9.1, 4, .16, .22); b.fx('glow', cx + dx, fy - 1.4, Z + 6, s=13, c=c)
    with b.at(cx - 12.4, 9.6, Z):                                                                                                 # the sign she posed with
        b.box(pl('#f2cf2c'), 0, 0, 0, .55, .3, 3.4); b.prism(pl('#f6b27a'), [(-2.4, 4.3), (-1.3, 5.6), (1.3, 5.6), (2.4, 4.3), (0, 2.2)], -.2, .2)
        b.box(pl('#fbf3df'), 0, -.3, 3.9, 5.4, .1, 1); b.text(pl(INK), 'TROPHY WIFE', 0, -.38, 4.15, .52, .04, font='Fredoka-Bold')
    palm(b, cx + 14.6, 14, Z - .3, 9.6, .22, rz=-.3); barrel(b, cx + 10.4, 12.2, Z, .8, 1.9); pier(b, cx - 1); sign(b, cx + 2.4, 3.4, TOP - .5, NAMES['frog']); mark('frog', cx + 7.4, 9.8, Z)

def marina(b, cx):
    hy = 15; hull = pl('#f4f6fa')                                                                                                # the big white boat behind the dock
    b.prism(hull, [(cx - 5, .1), (cx + 19.4, .1), (cx + 22.6, 3.6), (cx - 5.6, 3.6)], hy - 2.6, 5.2); b.box(pl('#27375c'), cx + 8.4, hy - 2.66, 2.9, 27.6, .08, .22)
    for k in range(11): b.box(M('glass', '#27375c'), cx - 3 + k * 2.2, hy - 2.66, 1.7, .5, .08, .5)
    b.box(hull, cx + 7.4, hy, 3.6, 13.6, 4.4, 2.2, bev=.3, seg=2); b.box(M('glass', '#27375c'), cx + 7.4, hy - 2.24, 4.4, 11.2, .1, .8)
    b.box(hull, cx + 7.8, hy, 5.8, 8, 3.6, 1.8, bev=.3, seg=2); b.box(M('glass', '#27375c'), cx + 7.8, hy - 1.84, 6.4, 6, .1, .65)
    b.box(hull, cx + 7.4, hy, 7.6, .36, .36, 3.8); b.box(hull, cx + 7.4, hy, 9.8, 3.2, .3, .28); b.ball(hull, cx + 6.5, hy, 9.2, .7, sub=1); b.ball(hull, cx + 8.7, hy, 9.4, .55, sub=1); b.fx('glow', cx + 7.4, hy, 11.6, s=3.4, c=[1, .35, .3])
    b.fx('glow', cx + 7.6, hy - 3, 5.2, s=17, c=[1, .86, .6])
    b.box(pk('#c9a98a'), cx, 4.4, .9, 29, 5.6, .5); b.box(pk('#b89878'), cx, 1.66, .2, 29, .16, 1.2)                               # the dock, its rail and balusters
    for k in range(8):
        for y in (2, 6.8): b.cyl(pk(POST), cx - 13.5 + k * 3.86, y, -.7, .26, 2.1, seg=6)
    for z in (2.3, 4.2): b.box(pk('#c9a98a'), cx, 7, z, 29, .34, .36)
    for k in range(21): x = cx - 14 + k * 1.4; b.lathe(pk('#c9a98a'), x, 7, 2.6, [(.12, 0), (.34, .5), (.34, 1.1), (.12, 1.6)], 6)
    for x in (cx - 14.3, cx + 14.3): b.box(pk(POST), x, 7, 1.4, .34, .34, 6)
    lights(b, (cx - 14.3, 7, 7.3), (cx, 7, 7.1), 8, 1.1, ('#ffd98a', '#ffe9b0'), .22); lights(b, (cx, 7, 7.1), (cx + 14.3, 7, 7.3), 8, 1.1, ('#ffd98a', '#ffe9b0'), .22); b.box(pk(POST), cx, 7, 4.5, .2, .2, 2.7)
    b.box(pl('#b9b2a4'), cx, 4.2, 3.05, 6.6, 1.9, .26, bev=.08, seg=1); b.box(pl('#8f8676'), cx, 4.2, 1.4, .5, .5, 1.7)             # the table, and the pasta
    b.lathe(pl(WHT), cx + .1, 4, 3.31, [(.7, 0), (1.3, .1), (1.45, .22), (1.2, .12), (0, .1)], 14)
    for k in range(12): a = k * 1.9; b.tube(pl(('#f0a03c', '#e2742c')[k % 3 == 0]), [(cx + .1 + math.cos(a) * .7, 4 + math.sin(a) * .5, 3.46), (cx + .1 + math.cos(a + 1) * .3, 4 + math.sin(a + 1) * .3, 3.7), (cx + .1 + math.cos(a + 2.2) * .7, 4 + math.sin(a + 2.2) * .5, 3.48)], .06, 3)
    b.cyl(cl('#f4ecaa'), cx - 2.3, 4.1, 3.31, .26, .95, seg=8); b.cyl(cl('#fbfaf4'), cx + 2.2, 4.3, 3.31, .24, .6, seg=8); b.fx('glow', cx, 4, 4.6, s=8, c=[1, .78, .5])
    sign(b, cx - 12.6, 2.4, 1.4, NAMES['marina']); mark('dinner', cx, 4.9, 1.4)

def build():
    random.seed(242); W, D, H = 470, 60, 30; begin(W, D, H); b = Build()
    b.box(wa('#27a4c4'), 0, -14, -3, W + 200, 150, 3)                                                                                 # the sea
    for k in range(80): x = random.uniform(-W / 2 - 60, W / 2 + 60); y = random.uniform(-60, 44); b.box(pl('#c9f2ee'), x, y, .02, random.uniform(1.4, 4), .12, .02)
    stops = {sid: X(px) for sid, px in STOPS}
    villa(b, stops['home'], False); cafe(b, stops['cafe']); sandbar(b, stops['water']); nap(b, stops['nap']); frog(b, stops['frog']); villa(b, stops['sunset'], True); marina(b, stops['marina'])
    for sid, x in stops.items(): mark('s_' + sid, x, LANE, 0)
    for x, y, s in ((-150, 30, 1.2), (-92, 34, .8), (-34, 30, 1), (22, 36, .7), (82, 31, 1.1), (145, 35, .9), (243, 33, 1), (-246, 32, .9)):          # far-off cays, to give the water some distance
        with b.at(x, y, 0, sy=.5, s=s): b.lathe(M('sand', '#eadfb8'), 0, 0, 0, [(7, -.4), (5.6, .3), (0, .9)], 16)
        palm(b, x + 1, y, .5, 5.5 * s, .2, rz=random.uniform(0, 6), nuts=False); bush(b, x - 2.4 * s, y, .4, .7 * s, '#4f9a50')
    b.done('room')
    # ---- the boat: white, with a blue stripe and a blue top, a wheel, a flag at the stern. Its bow is at +x.
    bt = Build(); hw = pl(WHT)
    bt.prism(hw, [(-6.1, 1.7), (6.6, 1.7), (6, .3), (4.6, -.5), (-5.4, -.5), (-6.2, .5)], -1.75, 3.5); bt.prism(pl('#2f62c0'), [(-6.14, 1.1), (6.44, 1.1), (6.3, .78), (-6.2, .78)], -1.8, 3.6)
    bt.box(pl('#e6eaf0'), 0, 0, 1.5, 11.6, 3.1, .2); bt.box(pl('#dfe6ee'), -2.1, 0, 1.7, 1.5, 2.4, .6, bev=.12, seg=1); bt.box(pl('#dfe6ee'), 1.2, 0, 1.7, 1.5, 2.4, .6, bev=.12, seg=1)
    bt.box(pl('#e6eaf0'), 3.5, 0, 1.7, 1.2, 1.9, 1.8, bev=.2, seg=1); bt.tube(cl('#bfe0f0'), [(4.2, -.8, 3.4), (4.9, -.8, 4.7), (4.9, .8, 4.7), (4.2, .8, 3.4)], .06, 4)
    with bt.at(3.2, 0, 3.3, ry=-.9): bt.torus(pl(INK), 0, 0, 0, .55, .08, 12, 4)
    for x in (-4.2, 3):
        for sy in (-1.5, 1.5): bt.tube(mt('#d9dce2'), [(x, sy, 1.6), (x + .35, sy, 6.4)], .09, 4, joint=False)
    bt.prism(pl('#2f62c0'), [(-5, 6.3), (-1, 6.75), (3.8, 6.4), (3.8, 6.7), (-1, 7.05), (-5, 6.6)], -1.75, 3.5)
    bt.tube(mt('#8f949c'), [(-5.9, 0, 1.7), (-6.2, 0, 3.9)], .06, 4, joint=False); bt.ball(gw('#f2b45c'), 5.6, 0, 2, .26, sub=1)
    with bt.at(-6.2, 0, 3.5, rz=PI): bt.grid(M('flag', '#39c5d6'), 1.5, .8, 6, 2)
    put(bt, 'boat', X(300), LANE, 0)
    mark('seat_j', -2.1, 0, 2.2); mark('seat_f', 1.2, 0, 2.2)
    by = Build(); by.lathe(pl('#e23b2e'), 0, 0, -.5, [(0, 0), (.6, .2), (.62, 2.2), (.3, 2.5)], 10); by.cyl(pl(WHT), 0, 0, .55, .64, .5, seg=10); by.ball(gw('#f2cf62'), 0, 0, 2.2, .26, sub=1)
    put(by, 'buoy', stops['water'] + 11, 4, 0, bob=[.16, 1.6, 0], swing=[AX['y'], .08, 1.2, 0, 0])
    camera((0, -3, 6), ph=1.3, w=56, h=31, lim={'d': [.5, 1.5], 'th': .3, 'ph': [1.05, 1.5]})
    light(bg='#2f7fd6', bg2='#dff3f6', sky='#f4fbff', ground='#bfe6e0', fill=.76, sun='#fff6e0', key=1.05, lamps=0)
