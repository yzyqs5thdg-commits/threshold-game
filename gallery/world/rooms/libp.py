"""Arts and Crafts, the beer parlor on Amsterdam Avenue, in the evening: a long wooden bar, four taps on a tiled wall
under a chalkboard, glasses and bottles on the shelves, papered walls hung with pictures, a leather bench, a fire,
and a table for two by the rug. They choose a beer each, pour it, and carry it over."""
from roomkit import *
from study import *

DG, OAK, OAKD, BRASS, PAPER, LEAFC = '#24392f', '#8a5c38', '#5a3a26', '#c9a24a', '#3b6a58', '#5c9478'
BEERS = (('PALE ALE', '7', '#e8a838'), ('CHERRY SOUR', '8', '#e8746a'), ('STOUT', '7', '#d8c8a8'), ('PILSNER', '6', '#f2d660'))

def paper(b, x0, x1, z0, z1, rnd, y=-.06):
    """Wallpaper in the manner of the Arts and Crafts movement: leaves in pairs, a bud between them, row after row."""
    j = 0; z = z0 + 1.6
    while z < z1 - 1:
        x = x0 + 1.6 + (j % 2) * 2.1
        while x < x1 - 1:
            for sx in (-1, 1): b.prism(pl(LEAFC), [(x + sx * .2, z - .9), (x + sx * 1.25, z - .1), (x + sx * 1.0, z + .9), (x + sx * .15, z + .2)], y, .05)
            b.prism(pl('#e2c98a' if (j + int(x)) % 3 else '#d98a6a'), arc(x, z + 1.2, .36, 0, TAU, 6)[:-1], y, .05); b.box(pl('#2f5646'), x, y, z - 1.5, .1, .04, 1.6)
            x += 4.2
        z += 3.5; j += 1

def art(b, kind, w, h):
    """A picture painted for this wall: (0, 0) is the middle of its lower edge, the wall is at y = 0."""
    y = -.5; put = lambda col, pts, d=.05, yy=y: b.prism(pl(col), pts, yy, d); rect = lambda col, x, z, ww, hh, yy=y: b.box(pl(col), x, yy, z, ww, .05, hh)
    if kind == 'river':                                                                       # the sun going down over a river, a city on the far bank
        rect('#f6c078', 0, 0, w, h); rect('#f08a6a', 0, h * .34, w, h * .2, y - .01); rect('#6a6fb4', 0, 0, w, h * .34, y - .01); put('#fff0c0', arc(w * .16, h * .56, h * .13, 0, TAU, 14)[:-1], .05, y - .02)
        for k in range(7): rect('#3a3560', -w / 2 + w * (k + .5) / 7, h * .34, w / 7 - .1, h * (.1 + ((k * 5) % 4) * .06), y - .03)
        for k in range(4): rect('#f6c078', w * .16, h * (.06 + k * .07), w * (.3 - k * .06), .12, y - .03)
    elif kind == 'shapes':                                                                    # circles and squares
        rect('#f1e6cc', 0, 0, w, h); put('#d2463a', arc(-w * .16, h * .6, h * .24, 0, TAU, 16)[:-1], .05, y - .01); rect('#2f8a8c', w * .16, h * .16, w * .4, h * .4, y - .02); put('#e9b44c', arc(w * .14, h * .66, h * .16, 0, PI, 10), .05, y - .03); rect('#1c2748', -w * .26, h * .12, w * .12, h * .3, y - .03)
        b.tube(pl('#1c2748'), [(-w * .4, y - .04, h * .9), (w * .38, y - .04, h * .08)], .07, 4, joint=False)
    elif kind == 'leaf':                                                                      # a print of leaves, black on cream
        rect('#efe6d0', 0, 0, w, h); b.tube(pl(INK), [(0, y - .02, h * .08), (w * .04, y - .02, h * .5), (-w * .02, y - .02, h * .92)], .09, 4, joint=False)
        for k in range(5): zz = h * (.2 + k * .15); s_ = 1 - k * .12; [put(INK, [(sx * .15, zz), (sx * w * .36 * s_, zz + h * .1), (sx * w * .3 * s_, zz + h * .2), (sx * .1, zz + h * .08)], .05, y - .01) for sx in (-1, 1)]
    elif kind == 'glass':                                                                     # a glass of beer and a lemon
        rect('#2f6a6c', 0, 0, w, h); rect('#8a5c38', 0, 0, w, h * .22, y - .01); put('#f2c048', [(-w * .2, h * .2), (w * .06, h * .2), (w * .1, h * .7), (-w * .24, h * .7)], .05, y - .02); put('#fbf6e8', [(-w * .25, h * .7), (w * .11, h * .7), (w * .11, h * .8), (-w * .25, h * .8)], .05, y - .03)
        put('#f6e04a', arc(w * .26, h * .3, h * .1, 0, TAU, 12)[:-1], .05, y - .03)
    elif kind == 'bridge':                                                                    # a bridge, drawn in two lines
        rect('#cfe0ea', 0, 0, w, h); rect('#8fa8c8', 0, 0, w, h * .24, y - .01)
        for sx in (-1, 1): rect('#1c2748', sx * w * .22, h * .2, w * .05, h * .58, y - .02)
        b.tube(pl('#1c2748'), [(-w * .46 + w * .92 * i / 12, y - .03, h * (.34 + .42 * abs(math.sin(i * PI / 6 + PI / 2)) ** 1.6)) for i in range(13)], .08, 4, joint=False); rect('#1c2748', 0, h * .3, w * .94, .2, y - .03)
    else:                                                                                     # a ginger cat, face on
        rect('#f4a8c0', 0, 0, w, h); put('#e8964a', arc(0, h * .42, h * .3, 0, TAU, 16)[:-1], .05, y - .01)
        for sx in (-1, 1): put('#e8964a', [(sx * h * .08, h * .62), (sx * h * .3, h * .56), (sx * h * .26, h * .84)], .05, y - .02); put('#2a2a33', arc(sx * h * .12, h * .46, h * .035, 0, TAU, 8)[:-1], .05, y - .03)
        put('#f4a8c0', [(-h * .03, h * .36), (h * .03, h * .36), (0, h * .32)], .05, y - .03)
def framed(b, kind, w, h, col=OAKD):
    m = pk(col) if col not in (GOLD,) else mt(col); e = .6
    for sx in (-1, 1): b.box(m, sx * (w / 2 + e / 2), -.4, -e, e, .7, h + 2 * e, bev=.1, seg=1)
    for z in (-e, h): b.box(m, 0, -.4, z, w, .7, e, bev=.1, seg=1)
    art(b, kind, w, h); b.tube(mt(BRASS), [(0, -.2, h + e + .8), (0, -1.5, h + e + 1.4)], .08, 4, joint=False); b.box(mt(BRASS), 0, -1.6, h + e + 1.3, w * .5, .5, .3, bev=.1, seg=1); b.box(gw('#fff0c8'), 0, -1.6, h + e + 1.26, w * .44, .36, .06); b.fx('glow', 0, -1.4, h + e + .6, s=5)

def bstool(b, x, y, h=7.2, rz=0.):
    with b.at(x, y, 0, rz=rz):
        b.cyl(pl('#6a2a2a'), 0, 0, h - .7, 1.9, .8, seg=14); b.cyl(pk(OAKD), 0, 0, h - 1, 1.95, .34, seg=14)
        for a in (.78, 2.36, 3.93, 5.5): b.tube(pk(OAKD), [(math.cos(a) * 1.2, math.sin(a) * 1.2, h - 1), (math.cos(a) * 1.9, math.sin(a) * 1.9, 0)], .2, 5, joint=False)
        b.torus(mt(BRASS), 0, 0, 2.6, 1.72, .12, 14, 4)

def bulb(b, x, y, drop, top, c='#ffcf7a'):
    z = top - drop; b.tube(pl(INK), [(x, y, top), (x, y, z + 1.2)], .06, 4, joint=False); b.cyl(mt(BRASS), x, y, z + .7, .26, .6, seg=8); b.ball(bu(c), x, y, z, .62, 1.25); b.fx('glow', x, y, z, s=6.5)

def build():
    rnd = random.Random(1135); random.seed(1135); W, D, H = 96, 54, 40; begin(W, D, H); b = Build(); yb = D / 2
    shell(b, sc(PAPER), pk('#5a3e2a'), trim=DG, cap='#1c2620', skirt=0, side=sc('#356050'))
    for k in range(12): b.box(pk('#4a3222'), -W / 2 + 4 + k * 8, 0, 0, .14, D, .03)
    # ---- wainscot all round, a rail above it; the paper above that
    b.box(pk(DG), 0, yb - .25, 0, W, .5, 11.4); b.box(pk(shade(DG, 1.3)), 0, yb - .45, 11.4, W, .9, .5, bev=.1, seg=1)
    for k in range(16): b.box(pk(shade(DG, .8)), -45 + k * 6, yb - .55, 1.4, 4.8, .12, 8.4)
    for sx in (-1, 1):
        b.box(pk(DG), sx * (W / 2 - .25), 0, 0, .5, D, 11.4); b.box(pk(shade(DG, 1.3)), sx * (W / 2 - .45), 0, 11.4, .9, D, .5)
        for k in range(9): b.box(pk(shade(DG, .8)), sx * (W / 2 - .55), -24 + k * 6, 1.4, .12, 4.8, 8.4)
    with b.at(0, yb, 0): paper(b, 3, W / 2, 12, H, rnd); paper(b, -W / 2, -25.5, 12, H, rnd)
    for sx in (-1, 1):
        with on_wall(b, 'left' if sx < 0 else 'right', 0, 0): paper(b, -D / 2, D / 2, 12, H, rnd)
    # ---- the back bar: a cabinet, the tiled wall of taps, the chalkboard, shelves of glasses and bottles
    cy, ct, by = yb - 2.7, 10.4, yb - 12
    b.box(pk(DG), -21.5, cy, 0, 49, 5.4, ct, bev=.15, seg=1); b.box(mt('#b8bcc4'), -21.5, cy, ct, 49.6, 5.8, .3, bev=.08, seg=1)
    for k in range(8): b.box(pk(shade(DG, .8)), -42.6 + k * 6, cy - 2.76, 1.2, 5, .1, 7.6); b.ball(mt(BRASS), -40.6 + k * 6, cy - 2.9, 6.6, .2, sub=1)
    tx0, tx1 = -25, 2
    b.box(pl('#f1ece0'), (tx0 + tx1) / 2, yb - .3, 11.9, tx1 - tx0, .4, 11.2); b.box(mt(BRASS), (tx0 + tx1) / 2, yb - .5, 22.9, tx1 - tx0 + .6, .5, .4); [b.box(pl('#d8d2c4'), tx0 + k * 1.8, yb - .52, 11.9, .08, .04, 11) for k in range(1, 15)]; [b.box(pl('#d8d2c4'), (tx0 + tx1) / 2, yb - .52, 11.9 + k * 1.24, tx1 - tx0, .04, .08) for k in range(1, 9)]
    tray = ct + .3; b.box(mt('#8a8e98'), -11.5, yb - 4.2, tray, 24, 2.6, .35, bev=.08, seg=1); [b.box(pl('#2a2a33'), -22.6 + k * 1.2, yb - 4.2, tray + .35, .12, 2.2, .03) for k in range(19)]
    TAPX = (-19, -14, -9, -4)
    for i, x in enumerate(TAPX):
        name, price, col = BEERS[i]
        b.cyl(mt(SILVER), x, yb - .6, 17.4, .5, .01, seg=4); b.tube(mt(SILVER), [(x, yb - .5, 17.4), (x, yb - 4.0, 17.4), (x, yb - 4.3, 16.9), (x, yb - 4.3, 16.0)], .3, 8); b.lathe(mt(SILVER), x, yb - .6, 17.4, [(0, -.7), (.75, -.7)], 12) if False else None
        b.box(mt(BRASS), x, yb - .56, 17.4, 1.9, .3, 1.9, bev=.3, seg=2); b.box(pl('#22222a'), x, yb - .56, 13.1, 3.6, .2, 1.3, bev=.1, seg=1); b.text(pl(col), name if len(name) < 9 else name.split()[-1], x, yb - .7, 13.42, .62, .06, font='Fredoka-Bold')
        mark(f'tap_{i}', x, yb - 4.3, tray + .35 + 4.6)
        h = Build(); h.cyl(mt(SILVER), 0, 0, 0, .22, 1.0, seg=8)
        if i == 0: h.lathe(pk('#c98a3a'), 0, 0, 1, [(.3, 0), (.42, 1.6), (.3, 3.0)], 10); h.lathe(pl('#8fbf5a'), 0, 0, 3.0, [(.3, 0), (.75, .5), (.6, 1.3), (0, 1.9)], 8)                      # a hop on a wooden stem
        elif i == 1: h.lathe(pl('#fbf6e8'), 0, 0, 1, [(.3, 0), (.36, 2.9)], 10); h.ball(pl('#c8242e'), -.36, 0, 4.3, .62); h.ball(pl('#d8363a'), .42, 0, 4.1, .58); h.tube(pl('#3a7a3a'), [(-.36, 0, 4.9), (0, 0, 5.6), (.42, 0, 4.7)], .06, 4)   # two cherries
        elif i == 2: h.lathe(pl('#1d1a1c'), 0, 0, 1, [(.34, 0), (.5, 1.2), (.5, 3.2)], 10); h.lathe(pl('#e8d8b4'), 0, 0, 4.2, [(.52, 0), (.56, .7), (0, 1.0)], 10)                                # black, with a head on it
        else: h.lathe(pl('#2c5248'), 0, 0, 1, [(.3, 0), (.4, 2.6)], 10); h.lathe(mt(GOLD), 0, 0, 3.6, [(.34, 0), (.8, .3), (.8, .5), (.5, .6), (.75, 1.5), (.3, 1.0), (0, 1.1)], 5)                    # a small gold crown
        h.done(f'tap_{i}', (x, yb - 3.2, 17.6), {'tap': f'tap_{i}', 'tip': name.title(), 'open': [[1, 0, 0], .6], 'hop': 0})
    with b.at((tx0 + tx1) / 2, yb, 24.6):                                                                                   # the chalkboard
        bw, bh = tx1 - tx0 - 1, 12.6; b.box(pk(OAK), 0, -.3, -.7, bw + 1.4, .6, bh + 1.4, bev=.12, seg=1); b.box(pl('#20242a'), 0, -.62, 0, bw, .1, bh)
        b.text(pl('#f4ecd8'), 'ON TAP', -5.2, -.7, 10.2, 1.7, .05, font='Fredoka-Bold', space=1.08); b.box(pl('#f4ecd8'), -5.2, -.7, 9.7, 9.4, .04, .12)
        for k, (name, price, col) in enumerate(BEERS): b.text(pl(col), name, -11.6, -.7, 7.7 - k * 1.95, 1.08, .05, font='Fredoka-Bold', align='LEFT'); b.text(pl(col), price, 1.2, -.7, 7.7 - k * 1.95, 1.08, .05, font='Fredoka-Bold', align='RIGHT'); [b.box(pl(shade(col, .6)), -1.6 + j * .5, -.7, 7.95 - k * 1.95, .14, .04, .14) for j in range(4)]
        b.box(pl('#f4ecd8'), 3.4, -.7, .8, .1, .04, 10.8); b.text(pl('#f4ecd8'), 'FRIES', 8.2, -.7, 9.9, .95, .05, font='Fredoka-Bold'); b.text(pl('#e9b44c'), '6', 8.2, -.7, 8.4, 1.05, .05, font='Fredoka-Bold')
        b.lathe(pl('#8fbf5a'), 8.2, -.72, 4.4, [(0, 0), (.9, .6), (1.1, 1.5), (.7, 2.4), (0, 2.9)], 8); b.tube(pl('#8fbf5a'), [(8.2, -.72, 7.3), (8.6, -.72, 7.9), (9.4, -.72, 7.7)], .08, 4); b.text(pl('#f4ecd8'), 'CHEERS', 8.2, -.7, 1.6, .7, .05, font='Fredoka-Bold')
        b.box(pk(OAK), 0, -.9, -1.1, bw + 1.4, 1, .3); [b.box(pl(c), -4 + k * 1.2, -1.0, -.8, .8, .3, .3) for k, c in enumerate(('#fbf6e8', '#f4a8c0', '#f6e04a'))]
    with b.at(-36, yb, 0):                                                                                                  # glasses and bottles, and a small cold cupboard
        for z in (15, 20.5, 26): shelf(b, 0, -1.6, z, 19, 2.8, OAKD)
        for k in range(7): b.lathe(cl('#eef6f8'), -7.8 + k * 1.5, -1.7, 15, [(.5, 0), (.62, 2.4)], 8)
        for k in range(5): b.lathe(cl('#eef6f8'), 3.2 + k * 1.3, -1.7, 15, [(.42, 0), (.42, .08), (.08, .16), (.08, 1.0), (.62, 1.8), (.5, 2.9)], 8)
        cols = ('#2a3a2a', '#7a4a1e', '#8e1a2a', '#3a5a8a', '#7a4a1e', '#2a2a33', '#4f9a50', '#7a4a1e', '#e8963a', '#2a3a2a')
        for k in range(11):
            with b.at(-8.2 + k * 1.64 + rnd.uniform(-.15, .15), -1.7, 20.5, s=1.5): kit.bottle(b, 0, 0, 0, cols[(k * 3) % 10], rnd.uniform(1.8, 2.5), .4, (GOLD, RED, WHITE)[k % 3], label=(CREAM, '#e9b44c', WHITE)[k % 3])
        for k in range(4): b.lathe(pl('#6a3e1e'), -6.6 + k * 3.1, -1.7, 26, [(1.1, 0), (1.25, 2.2), (.4, 3.4), (.4, 4), (.5, 4.1)], 10); b.torus(pl('#6a3e1e'), -6.6 + k * 3.1 + .9, -1.7, 29.1, .5, .12, 8, 4)        # growlers
        plant(b, 7.4, -1.7, 26, .9, 'ball', '#c9a24a', '#5a9a52'); b.text(ne('#ffb45a'), 'craft beer', 0, -.6, 32.4, 2.3, .16, font='LilitaOne-Regular'); b.fx('glow', 0, -1.2, 33.4, s=14, c=[1, .7, .35])
        b.box(mt('#3a3d46'), -5.4, -2.9 + .2, ct + .3, 7.6, 4.6, 3.4, bev=.15, seg=1) if False else None
    # ---- the counter: wood on top, panelled in front, a brass rail for feet
    cx0, cx1 = -46, 3
    b.box(pk(DG), (cx0 + cx1) / 2, by, 0, cx1 - cx0, 4.4, ct, bev=.15, seg=1); b.box(pk('#9a6a40'), (cx0 + cx1) / 2 + .3, by, ct, cx1 - cx0 + 1.2, 5.6, .8, bev=.25, seg=2)
    for k in range(8): b.box(pk(shade(DG, .8)), cx0 + 3.4 + k * 6, by - 2.26, 1.6, 5, .12, 7.4)
    b.tube(mt(BRASS), [(cx0 + .6, by - 3.5, 1.9), (cx1 - .4, by - 3.5, 1.9)], .26, 8, joint=False); [b.tube(mt(BRASS), [(x, by - 2.2, 1.3), (x, by - 3.5, 1.9)], .16, 5, joint=False) for x in (-43, -31, -19, -7, 1)]
    top = ct + .8; mark('serve_j', -31.4, by - .6, top); mark('serve_f', -23.6, by - .6, top); mark('bar_j', -32.6, by - 7.4, 0); mark('bar_f', -24.6, by - 7.0, 0); mark('door', -W / 2 + 3, -12, 0)
    for x in (-42.4, -14.6, -8.4, -1.6): bstool(b, x, by - 5.4 + rnd.uniform(-.4, .4), rz=rnd.uniform(0, 2))
    for x, c in ((-28, '#e9b44c'), (-36.6, '#2f8a8c'), (-18, '#d2463a'), (-11, '#e9b44c'), (-4.4, '#2f8a8c')): b.cyl(pl(c), x, by - .9, top, .9, .06, seg=14); b.cyl(pl(WHITE), x, by - .9, top + .06, .6, .02, seg=12)        # beer mats
    with b.at(-12.4, by + .4, top):                                                                                         # a flight on its paddle
        b.box(pk(OAK), 0, 0, 0, 6.4, 1.8, .3, bev=.1, seg=1); b.box(pk(OAK), 3.9, 0, 0, 1.6, .7, .3)
        for k, c in enumerate(('#f2d660', '#e8a838', '#d8584e', '#33201a')): b.lathe(pl(c), -2.3 + k * 1.5, 0, .3, [(.4, 0), (.48, 1.2)], 8); b.lathe(pl('#fbf6e8'), -2.3 + k * 1.5, 0, 1.5, [(.48, 0), (.5, .22), (0, .3)], 8); b.lathe(cl('#eef6f8'), -2.3 + k * 1.5, 0, .3, [(.44, 0), (.56, 1.7)], 8)
    with b.at(-5.2, by + .7, top): b.lathe(pk(WOODL), 0, 0, 0, [(1.1, 0), (1.8, .9), (1.7, .9), (1.0, .2)], 12); [b.torus(pl('#b87a3a'), math.cos(k * 2.3) * .6, math.sin(k * 2.3) * .6, .9 + (k % 2) * .25, .42, .13, 8, 4) for k in range(5)]                  # pretzels
    with b.at(1.0, by + .2, top): b.box(pl('#2a2a33'), 0, 0, 0, 1.6, 1.6, .2); b.box(pl('#2a2a33'), 0, .4, .2, .3, .3, 1.6); b.box(pl('#2a2a33'), 0, -.2, 1.4, 3.6, .3, 2.6, bev=.08, seg=1); b.box(M('lit', '#cfe0ee'), 0, -.38, 1.6, 3.2, .06, 2.2); b.lathe(cl('#eef6f8'), -3.2, .2, 0, [(.7, 0), (.8, 1.9)], 10); b.cyl(pl('#8fbf7a'), -3.2, .2, 0, .66, .5, seg=10)    # the till, the tips
    for x in (-39.6, -21, -8.6): b.cyl(cl('#f6e8c8'), x, by + 1.2, top, .5, .8, seg=8); b.ball(bu('#ffc84a'), x, by + 1.2, top + .7, .2, 1.4, sub=1); b.fx('glow', x, by + 1.2, top + .8, s=4.5)
    with b.at(-44.2, by + .6, top): b.lathe(pl('#c8744a'), 0, 0, 0, [(.7, 0), (1.0, 1.4), (.7, 2.4), (.8, 2.6)], 10); [b.tube(pl('#c9b070'), [(0, 0, 2.4), (math.cos(k * 1.3) * (1.2 + k % 2), math.sin(k * 1.3) * 1.0, 5 + (k % 3))], .05, 4, joint=False) for k in range(7)]; [b.ball(pl(('#e8d8a8', '#d98a6a', '#c9b070')[k % 3]), math.cos(k * 1.3) * (1.2 + k % 2), math.sin(k * 1.3) * 1.0, 5.2 + (k % 3), .34, 1.3, sub=1) for k in range(7)]   # dried flowers
    # ---- the right of the back wall: pictures over a leather bench, two small tables
    for k, (kind, x, z, w, h, col) in enumerate((('river', 12, 21, 9, 6.6, OAKD), ('shapes', 23.4, 22.4, 6.4, 8, GOLD), ('leaf', 32.4, 20.6, 5.6, 7.6, '#1c1c22'), ('bridge', 41.6, 22, 8, 6, OAKD), ('glass', 23.6, 13.6, 5, 6.2, '#1c1c22'), ('cat', 33, 13.2, 4.6, 4.6, GOLD))):
        if z < 15: z += 15.6
        with b.at(x, yb, z): framed(b, kind, w, h, col)
    with b.at(27, yb, 0):
        b.box(pl('#6a2a2a'), 0, -3.2, 3.4, 37, 5.6, 1.4, bev=.4, seg=2); b.box(pk(DG), 0, -3.2, 0, 37, 5.4, 3.4); b.box(pl('#742e2e'), 0, -1.0, 4.6, 37, 1.5, 6.4, bev=.5, seg=2)
        for k in range(8):
            for j in range(2): b.ball(mt(BRASS), -15.8 + k * 4.5 + j * 2.25, -1.8, 6.2 + j * 2.6, .2, sub=1)
        for k in range(3): b.box(pl(('#e9b44c', '#2f8a8c', '#d98a6a')[k]), -13 + k * 13, -2.3, 5.4, 4.2, 1.4, 3.6, bev=.6, seg=2, rot=.0)
        mark('cat', -4.6, -3.4, 4.8, b)
        for x in (-9, 9):
            table(b, x, -10, 6.4, 6.4, 7.4, '#7a4a2c'); b.cyl(cl('#f6e8c8'), x, -10, 7.4, .5, .8, seg=8); b.ball(bu('#ffc84a'), x, -10, 8.1, .2, 1.4, sub=1); b.fx('glow', x, -10, 8.2, s=4.5); chair(b, x, -15.2, rz=0 + rnd.uniform(-.2, .2), col='#7a4a2c', seat='#6a2a2a')
    ct_ = Build(); kit.cat(ct_, 0, 0, 0, '#e8964a', rz=-.5, s=1.5); p = DATA['at']['cat']; ct_.done('cat', (p[0], -p[2], p[1]), {'tap': 'cat', 'tip': 'The cat', 'hop': .5})
    # ---- their table, by the rug
    tx, ty, th = 26, -9, 7.6
    rug(b, tx, ty, 30, 19, '#8a2f34', '#c9a24a'); b.box(pl('#2f5a6a'), tx, ty, .18, 24, 13, .02); b.box(pl('#c9a24a'), tx, ty, .2, 20, 9, .02); b.box(pl('#8a2f34'), tx, ty, .22, 17, 6.6, .02)
    for sx in (-1, 1):
        for k in range(5): b.prism(pl('#e2c98a'), arc(tx + sx * 11, ty - 5 + k * 2.5, .5, 0, TAU, 6)[:-1], 0, 0) if False else b.cyl(pl('#e2c98a'), tx + sx * 11, ty - 5 + k * 2.5, .2, .45, .03, seg=6)
    b.box(pk('#7a4a2c'), tx, ty, th - .6, 7.8, 7.4, .6, bev=.15, seg=2); b.lathe(pk(OAKD), tx, ty, 0, [(2.6, 0), (2.6, .4), (.6, 1), (.5, th - .6)], 10)
    lchair(b, tx - 6.7, ty, rz=PI / 2, col='#7a4a2c', seat='#6a2a2a'); lchair(b, tx + 6.7, ty, rz=-PI / 2, col='#7a4a2c', seat='#6a2a2a')
    mark('seat_j', tx - 6.7, ty, 0); mark('seat_f', tx + 6.7, ty, 0); mark('table', tx, ty, th); mark('tj', tx - 2.1, ty - .9, th); mark('tf', tx + 2.1, ty + .2, th); mark('fries', tx - .2, ty + 2.1, th)
    b.cyl(cl('#f6e8c8'), tx + .4, ty - 2.6, th, .5, .8, seg=8); b.ball(bu('#ffc84a'), tx + .4, ty - 2.6, th + .7, .2, 1.4, sub=1); b.fx('glow', tx + .4, ty - 2.6, th + .8, s=5)
    with b.at(tx + 2.5, ty + 2.5, th, rz=.4): b.box(pl('#fbf6e8'), 0, 0, 0, .14, 2.2, 2.9); b.box(pl('#2a2a33'), -.1, 0, 1.9, .04, 1.6, .5); [b.box(pl('#8a8478'), -.1, 0, .5 + k * .4, .04, 1.5, .12) for k in range(3)]                       # the menu, standing up
    # ---- the right wall: a fire, a mirror, games on a shelf
    with on_wall(b, 'right', 6, 0):
        BRK = '#8f4a3a'; b.box(br(BRK), 0, -1.6, 0, 17, 3.2, 14.4); b.box(pl('#1a1614'), 0, -3.24, 1.2, 9.4, .1, 8.4); b.prism(pl('#1a1614'), arc(0, 9.6, 4.7, 0, PI, 10), -3.3, .1); b.box(pk(OAK), 0, -2.2, 14.4, 19.4, 4.8, .9, bev=.2, seg=2); b.box(st('#b8b0a0'), 0, -5.4, 0, 15, 4.6, .5, bev=.1, seg=1)
        for k, (dx, rz_) in enumerate(((-1.6, .3), (1.2, -.4), (0, 1.4))):
            with b.at(dx, -3.9, 1.4 + (k == 2) * 1.2, rz=rz_, ry=PI / 2): b.cyl(pk('#5a3a22'), 0, 0, -2.4, .7, 4.8, seg=7)
        b.fx('flame', 0, -4, 2.8, n=1.4); b.fx('flame', -1.2, -4, 2.4, n=.8); b.fx('glow', 0, -4.6, 4, s=16, c=[1, .55, .2]); b.fx('spark', 0, -4, 4, n=.6)
        b.box(mt(BRASS), 0, -.3, 17.6, 12.6, .5, 13, bev=.3, seg=2); b.box(mt('#cfd8dc'), 0, -.6, 18.4, 11, .1, 11.4)                 # the mirror
        for x, c in ((-6.4, '#c8744a'), (6.6, '#2f8a8c')): b.lathe(pl(c), x, -2.4, 15.3, [(.8, 0), (1.2, 1.5), (.6, 2.8)], 10)
        b.lathe(mt(BRASS), 0, -2.4, 15.3, [(1.1, 0), (.3, .5), (.3, 2.4)], 10); b.cyl(pl(CREAM), 0, -2.4, 17.7, .26, 1.6, seg=6); b.ball(bu('#ffc84a'), 0, -2.4, 19.6, .22, 1.5, sub=1); b.fx('glow', 0, -2.4, 19.6, s=5)
    with on_wall(b, 'right', -15, 0):
        for z in (9, 14.4, 19.8): shelf(b, 0, -1.6, z, 15, 3, OAKD)
        for k, (z, n) in enumerate(((9, 4), (14.4, 3), (19.8, 2))):
            zz = z
            for j in range(n): c = BRIGHT[(k * 3 + j * 2) % 8]; ww = 5.6 - (j % 2) * .8; b.box(pl(c), -3.4 + (j % 2) * .4, -1.7, zz, ww, 2.6, .95, bev=.08, seg=1); b.box(pl('#fbf6e8'), -3.4 + (j % 2) * .4, -3.02, zz + .3, ww * .6, .04, .36); zz += .95
            spines(b, 1.6, 6.6, -1.7, z, 3.2, 2.2, BRIGHT, rnd)
        b.box(pk(OAKD), 0, -2.6, 0, 9, 4.6, 7, bev=.15, seg=1)                                                                    # a chest, and a board laid out for whoever comes next
        b.box(pk('#c9a27a'), 0, -2.6, 7, 6, 4, .2)
        for i in range(6):
            for j in range(4):
                if (i + j) % 2: b.box(pl('#3a2a22'), -2.5 + i, -4.1 + j, 7.2, .96, .96, .02)
        for k in range(6): b.cyl(pl(('#fbf6e8', '#1d1a1c')[k % 2]), -2.5 + (k * 2) % 6, -4.1 + k % 4, 7.22, .32, .5, seg=8)
    # ---- the left wall: the door to the avenue, coats, notices
    with on_wall(b, 'left', -12, 0):
        d = Build(); door_in(b, 10, 21, DG, frame='#e2d8c2', glass=.5, sky='#27325e'); b.box(M('lit', '#ffd98a'), -2.2, -.78, 13, 2.4, .06, 1.4); b.text(pl('#27325e'), 'OPEN', -2.2, -.84, 13.36, .7, .04, font='Fredoka-Bold')
        b.box(pl('#6a2a2a'), 0, -4, 0, 9, 6, .2, bev=.08, seg=1)                                                                    # the mat
    with on_wall(b, 'left', 4, 0):
        b.box(pk(OAK), 0, -.4, 13.4, 12, .6, 1.2, bev=.1, seg=1)
        for k, c in enumerate(('#c9a27a', '#3a4a6a', '#7a2a3a', '#2c5248')): b.tube(mt(BRASS), [(-4.2 + k * 2.8, -.6, 13.8), (-4.2 + k * 2.8, -1.5, 14.2)], .12, 5); b.lathe(pl(c), -4.2 + k * 2.8, -1.5, 4.4 + (k % 2), [(1.3, 0), (1.6, .5), (1.2, 7.6), (.5, 9.4 - (k % 2)), (.2, 9.8 - (k % 2))], 8, sweep=PI * 1.1, a0=PI * 1.45)
        b.lathe(mt('#3a4046'), 6.6, -2, 0, [(1.4, 0), (1.5, 4.6), (1.4, 4.6), (1.3, .2)], 10); [b.tube(pl(c), [(6.6 + dx, -2 + dy, .4), (6.6 + dx * 2.4, -2 + dy * 2.2, 8.4)], .14, 5, joint=False) for dx, dy, c in ((.3, .2, '#d2463a'), (-.3, .1, '#1c2748'), (0, -.4, '#e9b44c'))]      # umbrellas
    with on_wall(b, 'left', 18, 0):
        b.box(pk(OAK), 0, -.3, 14, 11, .5, 9, bev=.1, seg=1); b.box(pl('#b98a5a'), 0, -.56, 14.6, 9.8, .1, 7.8)                        # the cork board
        for k, (dx, dz, w_, h_, c) in enumerate(((-3.2, 4.4, 2.6, 3.2, '#fbf6e8'), (.2, 4.9, 3, 2.4, '#f4a8c0'), (3.3, 4.2, 2.4, 3.2, '#8fd0ee'), (-2.8, .6, 3, 2.6, '#f6e04a'), (.8, .5, 2.6, 3.4, '#fbf6e8'), (3.6, .8, 2, 2.4, '#b6d430'))):
            with b.at(dx, -.62, 14.6 + dz, ry=rnd.uniform(-.12, .12)): b.box(pl(c), 0, 0, 0, w_, .05, h_); b.ball(pl(RED), 0, -.1, h_ - .3, .16, sub=1); [b.box(pl('#6a6258'), 0, -.04, h_ * (.2 + j * .2), w_ * .7, .03, .12) for j in range(3)]
    # ---- the front of the room: two barrels to stand at, a plant
    for x, y in ((-36, -20), (-19, -22)):
        barrel(b, x, y, 0, 3.3, 8.6, '#7a5234'); b.cyl(pk('#9a6a40'), x, y, 8.6, 4.4, .5, seg=18); b.cyl(cl('#f6e8c8'), x, y, 9.1, .5, .8, seg=8); b.ball(bu('#ffc84a'), x, y, 9.8, .2, 1.4, sub=1); b.fx('glow', x, y, 9.9, s=4.5)
        for a in (.6, 3.4): bstool(b, x + math.cos(a) * 6.2, y + math.sin(a) * 5, 7.4, rz=a)
    b.cyl(pl('#d2463a'), -37.4, -19, 9.1, .9, .06, seg=12); b.lathe(cl('#eef6f8'), -37.4, -19, 9.16, [(.5, 0), (.62, 2.4)], 8); b.lathe(pl('#e8a838'), -37.4, -19, 9.2, [(.46, 0), (.5, .7)], 8)                                                        # somebody's last inch
    plant(b, W / 2 - 5, -23, 0, 1.9, 'spiky', '#3a4a5a', '#4a8a58'); plant(b, 6.4, yb - 4.4, 0, 1.4, 'spiky', '#c8744a', '#5a9a52')
    # ---- overhead: beams, bulbs on their flexes at all heights, a string of lights along the back
    for y in (-14, 2, 17): beam(b, y, '#2a1e16', 1.5)
    for k, (x, y, dr) in enumerate(((-40, 17, 7), (-30.5, 17, 9.4), (-21, 17, 7.6), (-11.5, 17, 9.8), (-2, 17, 7.2), (12, 2, 9), (26, 2, 11.5), (40, 2, 8.4), (-34, -14, 10), (-17, -14, 8), (4, -14, 9.6), (18, -14, 12.4), (34, -14, 12.4), (44, -14, 8.6), (-44, 2, 9), (-8, 2, 10.6))): bulb(b, x, y, dr, H + .4)
    lights(b, (-W / 2 + .5, yb - .8, H - 2.4), (W / 2 - .5, yb - .8, H - 2.4), 27, 2.4, cols=('#ffd98a', '#ffc86a', '#ffe6b0'), r=.36)
    for x, y in ((-26, 2), (32, 17)):                                                                                       # two trailing plants
        b.tube(pl(INK), [(x, y, H + .4), (x, y, H - 5)], .06, 4, joint=False); b.lathe(pl('#c8744a'), x, y, H - 7.4, [(.9, 0), (1.5, 1.6), (1.4, 2.4)], 10)
        for k in range(9): a = k * 2.4; pts = [(x + math.cos(a) * .9, y + math.sin(a) * .9, H - 5.2), (x + math.cos(a) * 2.2, y + math.sin(a) * 2.2, H - 6.6 - k % 3), (x + math.cos(a) * 2.5, y + math.sin(a) * 2.5, H - 10.5 - (k % 4) * 1.4)]; b.tube(lf('#4a8a48'), pts, .07, 4, joint=False); [b.ball(lf(('#5a9a52', '#4a8a48', '#6aaa5a')[(k + j) % 3]), pts[1][0] + (pts[2][0] - pts[1][0]) * j / 3, pts[1][1] + (pts[2][1] - pts[1][1]) * j / 3, pts[1][2] + (pts[2][2] - pts[1][2]) * j / 3, .5, .3, sub=1, sy=1.3) for j in range(4)]
    b.done('room')
    camera((0, -3, 15.5), ph=1.25, w=100, h=42, lim={'d': [.3, 1.5], 'th': .5})
    light(bg='#2a2230', bg2='#141018', sky='#ffe2bc', ground='#6a4e40', fill=.56, sun='#ffd6a0', key=.95, lamps=1, tint='#f6e6d6')
