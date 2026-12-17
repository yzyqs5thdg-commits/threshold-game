"""What the two libraries and the beer parlor are furnished with (rooms/libb.py, libu.py, libp.py): shelves of books,
reading lamps, laptops whose lids open, paper cups, bags, and the other small things a table collects in five minutes."""
from roomkit import *

LEATHER = ('#6a2a2a', '#22304a', '#2c4a3a', '#8a6a3c', '#2a2a30', '#7a4a2a', '#4a2a4a', '#9a8a6a', '#7a1f2a', '#3a5a6a')
BRIGHT = ('#d2463a', '#2f8a8c', '#e9b44c', '#3f6fd0', '#ee6f9c', '#4f9a50', '#ee9a3a', '#6a3a7a', '#f6ecd6', '#1c2748')

def spines(b, x0, x1, y, z, h=3.6, d=2.2, cols=LEATHER, rnd=random, bands=.5):
    """A shelf's worth of books from x0 to x1, spines to the front."""
    x = x0
    while x < x1 - .5:
        w = rnd.uniform(.45, 1.0); hh = h * rnd.uniform(.7, 1); c = rnd.choice(cols)
        if rnd.random() < .07 and x + 3 < x1:                                                # a gap, and the book that fell into it
            with b.at(x + .7, y, z, ry=.3): b.box(pl(c), w / 2, 0, 0, w, d, hh)
            x += 2.4; continue
        b.box(pl(c), x + w / 2, y, z, w, d, hh)
        if rnd.random() < bands: b.box(pl(GOLD if rnd.random() < .6 else CREAM), x + w / 2, y - d / 2 - .02, z + hh * .72, w * .8, .04, hh * .1)
        x += w + .05

def bookcase(b, x, y, z, w, h, rows, d=3, col='#6b4428', rnd=random, cols=LEATHER, fill=1):
    """Open shelves of books facing the front; y is the wall behind them."""
    m = pk(col); b.box(pk(shade(col, .8)), x, y - .2, z, w, .4, h); rh = (h - .5) / rows
    for sx in (-1, 1): b.box(m, x + sx * (w / 2 - .3), y - d / 2, z, .6, d, h)
    for k in range(rows + 1): b.box(m, x, y - d / 2, z + k * rh, w, d, .5)
    for k in range(rows):
        if rnd.random() < fill: spines(b, x - w / 2 + .7, x + w / 2 - .7, y - d / 2 - .1, z + k * rh + .5, rh * .8, d - .9, cols, rnd)

def banker(b, x, y, z, rz=0, col='#2f7a4a'):
    """A brass reading lamp with a green glass shade, the shade lying along y."""
    with b.at(x, y, z, rz=rz):
        b.lathe(mt(GOLD), 0, 0, 0, [(1.1, 0), (1.1, .2), (.5, .42), (.18, .62), (.16, 2.9)], 10)
        b.prism(pl(col), arc(0, 3.0, 1.15, 0, PI, 8) + arc(0, 3.0, .98, PI, 0, 8), -1.9, 3.8)
        for sy in (-1, 1): b.prism(pl(col), arc(0, 3.0, 1.15, 0, PI, 8), sy * 1.9 - .05, .1)
        b.box(gw('#fff0c0'), 0, 0, 3.02, .6, 3.2, .22); b.tube(mt(GOLD), [(.9, 0, 2.2), (.9, 0, 1.4)], .05, 4, joint=False); b.ball(mt(GOLD), .9, 0, 1.3, .13, sub=1); b.fx('glow', 0, 0, 2.6, s=7)

def laptop(b, name, x, y, z, rz, col='#c8ccd4', screen='#cfe6f4', sticker=None):
    """A laptop on a table: its base is part of the room, its lid an object of its own that the page opens and shuts.
    The sitter is on its -y side (turn it with rz)."""
    w, d = 5.0, 3.5
    with b.at(x, y, z, rz=rz):
        b.box(mt(col), 0, -d / 2, 0, w, d, .22, bev=.06, seg=1); b.box(pl('#3a3d46'), 0, -d / 2 + .4, .22, w - .7, d - 1.6, .03); b.box(pl('#a8acb6'), 0, -d + .62, .22, 1.7, .95, .03)
        p = b.stack[-1] @ Vector((0, 0, 0))
    lid = Build(); lid.box(mt(col), 0, -d / 2, .24, w, d, .16, bev=.05, seg=1); lid.box(M('lit', screen), 0, -d / 2, .2, w - .5, d - .5, .05)
    for k in range(5): lid.box(M('lit', shade(screen, .62)), -.6 + (k % 2) * .3, -d + .8 + k * .42, .19, w - 2.4 - (k % 3) * .5, .16, .02)
    if sticker: lid.cyl(pl(sticker), 1.3, -d / 2 - .3, .4, .55, .03, seg=10)
    ob = lid.done(name, p[:], {'open': [[-1, 0, 0], 1.92]}); ob.rotation_euler = (0, 0, rz); return ob

def cup(b, x, y, z, col=WHITE, sleeve='#b98a5a', top='#2a2a33', s=1.3, steam=False):
    b.lathe(pl(col), x, y, z, [(.42 * s, 0), (.58 * s, 1.7 * s)], 10); b.lathe(pl(sleeve), x, y, z + .5 * s, [(.5 * s, 0), (.565 * s, .75 * s)], 10); b.lathe(pl(top), x, y, z + 1.7 * s, [(.62 * s, 0), (.62 * s, .12 * s), (.5 * s, .3 * s), (0, .3 * s)], 10)
    if steam: b.fx('steam', x, y, z + 2.2 * s, n=.35)

def stack(b, x, y, z, n=3, rnd=random, w=2.7, d=3.5, cols=LEATHER + BRIGHT[:4]):
    for k in range(n):
        t = rnd.uniform(.42, .72); c = rnd.choice(cols)
        with b.at(x + rnd.uniform(-.2, .2), y + rnd.uniform(-.2, .2), z, rz=rnd.uniform(-.3, .3)): b.box(pl(c), 0, 0, 0, w, d, t, bev=.05, seg=1); b.box(pl('#f4ecd8'), .08, 0, .08, w - .06, d - .22, t - .16)
        z += t
    return z

def openbook(b, x, y, z, rz=0, w=4.6, d=3.3, cover='#3a4a6a', mark=None):
    with b.at(x, y, z, rz=rz):
        b.box(pl(cover), 0, 0, 0, w + .25, d + .25, .08)
        for sx in (-1, 1):
            with b.at(sx * w / 4, 0, .08, ry=sx * .07): b.box(pl('#fbf6e8'), 0, 0, 0, w / 2 - .04, d, .2, bev=.05, seg=1)
            for k in range(6): b.box(pl('#b8b0a0'), sx * w / 4, d * .34 - k * d * .125, .3, w / 2 - .75 - (k % 3) * .2, .07, .02)
        if mark: b.box(pl(mark), -w / 4, d * .09, .31, w / 2 - 1, .16, .02)

def notebook(b, x, y, z, rz=0, col='#e9b44c', pen='#3f6fd0'):
    with b.at(x, y, z, rz=rz):
        b.box(pl(col), 0, 0, 0, 2.5, 3.3, .2, bev=.05, seg=1); b.box(pl('#fbf6e8'), .1, 0, .2, 2.2, 3.1, .04)
        for k in range(7): b.torus(mt(SILVER), -1.2, -1.3 + k * .43, .18, .14, .035, 6, 4)
        for k in range(5): b.box(pl('#8a94b0'), .15, 1.0 - k * .42, .24, 1.7 - (k % 2) * .4, .05, .01)
        with b.at(1.9, -.3, .12, rz=.3): b.tube(pl(pen), [(0, -1.3, 0), (0, 1.2, 0)], .1, 6, joint=False); b.tube(mt(SILVER), [(0, 1.2, 0), (0, 1.5, 0)], .06, 5, joint=False)

def phone(b, x, y, z, rz=0, col='#22222a', case='#f4a8c0'):
    with b.at(x, y, z, rz=rz): b.box(pl(case), 0, 0, 0, 1.15, 2.2, .14, bev=.05, seg=1); b.box(pl(col), 0, 0, .14, 1.0, 2.05, .02)

def flask(b, x, y, z, col='#6cc4b8', s=1):
    b.lathe(mt(col), x, y, z, [(.5 * s, 0), (.52 * s, 2.3 * s), (.34 * s, 2.7 * s), (.34 * s, 3.1 * s), (0, 3.15 * s)], 10); b.torus(mt(SILVER), x, y, z + 2.75 * s, .36 * s, .05 * s, 10, 4)

def tote(b, x, y, z, rz=0, col='#e8dcc0', mark=None, s=1):
    """A canvas bag standing on the floor, a little slumped."""
    with b.at(x, y, z, rz=rz, s=s):
        b.frustum(pl(col), 0, 0, 0, 4.4, 1.6, 4.8, 4.8, 2.2)
        for sy in (-1, 1): b.tube(pl(shade(col, .86)), [(-1.2, sy * 1.0, 4.6), (-1.0, sy * 1.1, 6.4), (0, sy * 1.15, 6.9), (1.0, sy * 1.1, 6.4), (1.2, sy * 1.0, 4.6)], .12, 5)
        if mark: b.cyl(pl(mark), 0, -1.02, 2.0, .9, .9, seg=3)
        b.box(pl(BRIGHT[1]), -.8, 0, 4.6, 1.4, .9, .9); b.box(pl('#fbf6e8'), .9, .2, 4.6, 1.6, .3, 1.3)

def backpack(b, x, y, z, rz=0, col='#22304a', trim='#e9b44c', s=1):
    with b.at(x, y, z, rz=rz, s=s):
        b.box(pl(col), 0, 0, 0, 3.8, 2.2, 5.2, bev=.7, seg=3); b.box(pl(shade(col, 1.2)), 0, -1.15, .8, 2.8, .5, 2.2, bev=.2, seg=2); b.box(pl(trim), 0, -1.42, 2.3, 2.0, .06, .14)
        b.tube(pl(shade(col, .8)), [(-.6, 0, 5.2), (0, 0, 5.9), (.6, 0, 5.2)], .14, 5)

def coat_on_chair(b, x, y, rz, col='#c8a070', h=9.4):
    """A coat hung over the back of a chair (the chair faces -y before it is turned)."""
    with b.at(x, y, 0, rz=rz):
        b.box(pl(col), 0, 1.95, h - 4.6, 3.9, .7, 5.0, bev=.3, seg=2); b.box(pl(shade(col, .86)), 0, 2.36, h - 5.6, 3.5, .2, 4.4)
        for sx in (-1, 1): b.box(pl(col), sx * 2.1, 1.95, h - 5.2, .9, .8, 4.2, bev=.3, seg=2)

def lchair(b, x, y, rz=0, col='#7a5234', seat='#2c5248', h=4.5):
    """A library armchair: turned legs, a leather seat, a curved rail at the back. Faces -y before it is turned."""
    with b.at(x, y, 0, rz=rz):
        m = pk(col); b.box(pl(seat), 0, 0, h - .55, 4.2, 4.1, .6, bev=.18, seg=2); b.box(m, 0, 0, h - .95, 4.3, 4.2, .42, bev=.08, seg=1)
        for sx in (-1, 1):
            b.lathe(m, sx * 1.75, -1.7, 0, [(.2, 0), (.3, 1.6), (.22, h - 1)], 6); b.lathe(m, sx * 1.75, 1.8, 0, [(.2, 0), (.3, 1.6), (.24, h + 5.2)], 6)
            b.box(m, sx * 2.0, -.1, h + 2.2, .5, 3.9, .4, bev=.1, seg=1); b.lathe(m, sx * 2.0, -1.8, h - .5, [(.18, 0), (.2, 2.7)], 6)
        b.box(m, 0, 1.85, h + 4.0, 3.9, .45, 1.5, bev=.12, seg=1); b.box(m, 0, 1.85, h + 1.4, 3.6, .35, .7, bev=.1, seg=1)
        for k in (-1, 0, 1): b.box(m, k * 1.05, 1.85, h + 2.1, .34, .3, 1.9)

def mchair(b, x, y, rz=0, col='#ee9a3a', leg=SILVER, h=4.5):
    """A moulded plastic chair on thin steel legs. Faces -y before it is turned."""
    with b.at(x, y, 0, rz=rz):
        b.box(pl(col), 0, 0, h - .4, 4.1, 4.0, .45, bev=.2, seg=2)
        with b.at(0, 1.9, h + .4, rx=-.14): b.box(pl(col), 0, 0, 0, 3.9, .45, 4.6, bev=.2, seg=2)
        for sx in (-1, 1):
            for sy in (-1, 1): b.tube(mt(leg), [(sx * 1.5, sy * 1.5, h - .4), (sx * 1.9, sy * 1.9, 0)], .12, 5, joint=False)
            b.tube(mt(leg), [(sx * 1.5, 1.5, h - .3), (sx * 1.5, 1.9, h + .6)], .12, 5, joint=False)

def chandelier(b, x, y, z, top, R=5, n=8, col=GOLD):
    """A brass ring of candle lamps on a chain from `top`."""
    m = mt(col); b.tube(m, [(x, y, top), (x, y, z + 5.5)], .14, 5, joint=False); b.lathe(m, x, y, z + 3.4, [(.2, 0), (.9, .6), (.3, 1.4), (.6, 2.1), (.14, 2.4)], 10)
    b.torus(m, x, y, z, R, .3, 24, 6); b.torus(m, x, y, z + .9, R * .52, .2, 18, 5); b.lathe(m, x, y, z - 1.6, [(0, 0), (.5, .5), (.2, 1.2), (.7, 1.9), (.2, 2.5)], 10)
    for k in range(n):
        a = k * TAU / n; cx, cy = x + math.cos(a) * R, y + math.sin(a) * R
        b.tube(m, [(x + math.cos(a) * .4, y + math.sin(a) * .4, z + 3.8), (x + math.cos(a) * R * .52, y + math.sin(a) * R * .52, z + 1.0), (cx, cy, z)], .1, 4)
        b.lathe(m, cx, cy, z + .2, [(.55, 0), (.2, .3)], 8); b.cyl(pl(CREAM), cx, cy, z + .5, .2, 1.3, seg=6); b.ball(bu('#ffe2a0'), cx, cy, z + 2.1, .34, 1.5, sub=1)
    b.fx('glow', x, y, z + 1.2, s=R * 3.2)

def shaft(b, x0, x1, z0, z1, y, fx0, fx1, fy0, fy1, col='#ffe2a8'):
    """Sunlight from a window (x0..x1, z0..z1 on the wall at y) to a patch of floor (fx0..fx1, fy0 nearest the wall to fy1)."""
    v = [(x0, y, z0), (x1, y, z0), (x0, y, z1), (x1, y, z1), (fx0, fy0, .3), (fx1, fy0, .3), (fx0, fy1, .3), (fx1, fy1, .3)]
    b.raw(M('beam', col), v, ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)))

def wallclock(b, x, y, z, r=3.2, rim=GOLD, face='#fbf6e8', name='hand_m'):
    """A round clock on a wall facing the front. Its minute hand is an object of its own, turned by the page."""
    b.prism(mt(rim), arc(x, z, r, 0, TAU, 28)[:-1], y - .5, .5); b.prism(pl(face), arc(x, z, r * .88, 0, TAU, 28)[:-1], y - .58, .1)
    for k in range(12): a = k * TAU / 12; b.box(pl(INK), x + math.sin(a) * r * .74, y - .62, z + math.cos(a) * r * .74 - (.22 if k % 3 == 0 else .1), .14 if k % 3 else .22, .06, .44 if k % 3 == 0 else .2)
    with b.at(x, y - .66, z, ry=TAU * 4.92 / 12): b.box(pl(INK), 0, 0, -.2, .26, .06, r * .5)             # the hour hand: nearly five o'clock
    b.cyl(mt(rim), x, y - .7, z - .0, .01, .01, seg=4)
    hnd = Build(); hnd.box(pl(INK), 0, 0, -.3, .18, .06, r * .78); hnd.prism(mt(rim), arc(0, 0, .26, 0, TAU, 10)[:-1], -.08, .1)
    hnd.done(name, (x, y - .74, z))
