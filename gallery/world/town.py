"""The city between the places: brownstones in rows, brick walk-ups with fire escapes over a shop, limestone houses with mansard
roofs, and what stands on the pavement in front of them. Each is modelled once and stood wherever there is room."""
from kit import *

FH, W, D = 3.7, 7.2, 7.8              # a storey, a house's width, and how far back it goes
BROWN = ('#8a4a38', '#a05a42', '#74402f', '#9a6a50', '#b27a5c'); BRICKS = ('#a83a2c', '#b8523a', '#8c3a30', '#c27050', '#d8c0a0'); LIME = ('#ead9bc', '#e2ccae', '#d8c4b4', '#cfd2c8')
SHOPS = (('BAGELS', '#d8902e', '#fff4d8'), ('FLOWERS', '#2f6a4a', '#ffd9e6'), ('BOOKS', '#23395c', '#ffe9a6'), ('PIZZA', '#b8302a', '#fff4d8'), ('DELI', '#d8a21e', '#3a2418'), ('NAILS', '#d8588c', '#ffffff'), ('JAZZ', '#2a2438', '#ff9ab8'), ('VINTAGE', '#6a4a8a', '#ffe9a6'), ('BODEGA', '#c8442a', '#fff4d8'), ('CANDY', '#3a9a94', '#ffffff'))
DARK = '#2a2526'

def pane(b, x, z, w, h, y, frame=DARK, stone=None, sill=True, arch=False):
    """A sash window: dark frame, two lights over two, a stone head and a deep sill (where the snow lies)."""
    b.box(pl(frame), x, y - .06, z, w + .5, .3, h + .4); b.box(PANES[0], x, y - .24, z + .2, w, .1, h)
    b.box(pl(frame), x, y - .32, z + .2 + h * .5, w, .14, .2); b.box(pl(frame), x, y - .32, z + .2, .16, .14, h)
    k = (x * 7.3 + z * 3.1 + w * 11) % 1                                                      # and somebody at home: curtains, a plant, a cat, a face
    if k < .45: c = ('#f4d9a8', '#e8a0a8', '#a8c8b8', '#fbf2e2')[int(k * 40) % 4]; [b.box(pl(c), x + q * w * .36, y - .3, z + .25, w * .26, .06, h - .1) for q in (-1, 1)]
    elif k < .62: b.box(pl('#4a3440'), x, y - .3, z + .2, w * .5, .06, h * .3); b.ball(pl('#c88a68'), x, y - .3, z + h * .3 + .42, .24, sub=1, sy=.4); b.ball(pl('#3a2420'), x, y - .27, z + h * .3 + .5, .27, sub=1, sy=.4)
    elif k < .74: b.ball(lf('#4a8a48'), x + w * .2, y - .36, z + .5, .3, sub=0); b.cyl(pl('#c8744a'), x + w * .2, y - .36, z + .16, .16, .24, seg=5)
    if stone: b.box(st(stone), x, y - .22, z + h + .4, w + 1, .7, .5); sill and b.box(st(stone), x, y - .3, z - .34, w + 1, .9, .36)

def cornice(b, z, w, d, col, n=7):
    b.box(pl(shade(col, .8)), 0, -.3, z, w, d + .9, .5); b.box(pl(col), 0, -.45, z + .5, w, d + 1.5, .55); b.box(pl(shade(col, 1.12)), 0, -.55, z + 1.05, w, d + 1.9, .3)
    for k in range(n): b.box(pl(shade(col, .7)), -w / 2 + (k + .5) * w / n, -d / 2 - .55, z - .55, .34, .8, 1)

def roofing(b, z, w, d, rnd, col):
    b.box(M('pave', '#9a948c'), 0, .2, z, w - .7, d - .7, .15); k = rnd.random()
    if k < .22:                                                                              # a water tank on legs
        for sx in (-1, 1):
            for sy in (-1, 1): b.tube(pl(DARK), [(1 + sx * 1, 1 + sy * 1, z), (1 + sx * .9, 1 + sy * .9, z + 2)], .13, 4, joint=False)
        b.lathe(pk('#8a5c38'), 1, 1, z + 2, [(1.45, 0), (1.35, 2.6)], 12); b.lathe(ti('#5a4438'), 1, 1, z + 4.6, [(1.65, 0), (0, 1.5)], 12); [b.torus(pl(DARK), 1, 1, z + 2.5 + q * .9, 1.44, .06, 12, 3) for q in range(3)]
    elif k < .36: chimney(b, -w * .3, 1.6, z, 2.6, col=col, w=1.3, smoke=rnd.random() < .4); [b.tube(pl(DARK), [(1.8, 1.6, z), (1.8, 1.6, z + 2.6)], .07, 4, joint=False)] + [b.tube(pl(DARK), [(1 + i * .2, 1.6, z + 2.6 - i * .4), (2.6 - i * .2, 1.6, z + 2.6 - i * .4)], .06, 3, joint=False) for i in range(3)]
    elif k < .52:                                                                            # the washing, out to dry
        for x in (-2.8, 2.8): b.tube(pk(WOODD), [(x, 0, z), (x, 0, z + 2.5)], .1, 4, joint=False)
        b.tube(pl(WHITE), sag((-2.8, 0, z + 2.4), (2.8, 0, z + 2.4), 6, .3), .04, 3)
        for q in range(6): c = rnd.choice((WHITE, PINKH, BLUE, YEL, RED, TEAL)); x = -2.2 + q * .88; b.prism(pl(c), [(x - .32, z + 2.2), (x + .32, z + 2.2), (x + .36, z + 1.2 - (q % 2) * .5), (x - .3, z + 1.2 - (q % 2) * .5)], -.03, .06)
        chimney(b, w * .3, 2.4, z, 1.8, col=col, w=1.1, smoke=False)
    elif k < .7:                                                                             # a table up here, and lights
        for x in (-2.8, 2.8): b.tube(pk(WOODD), [(x, -1.6, z), (x, -1.6, z + 2.8)], .09, 4, joint=False); b.tube(pk(WOODD), [(x, 2, z), (x, 2, z + 2.8)], .09, 4, joint=False)
        lights(b, (-2.8, -1.6, z + 2.8), (2.8, 2, z + 2.8), 7, .5); lights(b, (2.8, -1.6, z + 2.8), (-2.8, 2, z + 2.8), 7, .5); b.cyl(pk(WOODL), 0, .2, z + .9, .9, .14, seg=10); b.cyl(pk(WOODD), 0, .2, z, .1, .9, seg=5); [b.box(pl(c), x, .2, z, .7, .7, .7) for x, c in ((-1.5, RED), (1.5, TEAL))]; bottle(b, .2, .2, z + 1, h=.8, r=.14); pot(b, -2.4, 2.2, z, .4, flower=PINKH)
    elif k < .86:                                                                            # somebody grows things
        for x, c in ((-1.9, PINKH), (0, YEL), (1.9, RED)):
            for y in (-.6, 1.8): b.box(pk(WOODL), x, y, z, 1.4, .8, .5); [b.ball(lf(('#4a8a48', '#5fa052')[q % 2]), x - .4 + q * .4, y, z + .7, .36, .9, sub=0) for q in range(3)]; [b.ball(pl(c), x - .3 + q * .5, y - .2, z + 1.04, .16, sub=0) for q in range(2)]
    else:                                                                                    # a board on stilts, facing the street
        t, c, tc = rnd.choice((('CHAI', '#e8902e', '#fff4d8'), ('NEW YORK', '#23395c', '#ffe9a6'), ('TURTLES', '#2f7a5a', '#fff4d8'), ('SOUP', '#c8322a', '#fff4d8'), ('24 HRS', '#e0307c', '#ffffff')))
        [b.tube(pl(DARK), [(x, 1, z), (x, .2, z + 1.6)], .1, 4, joint=False) for x in (-2, 0, 2)]; b.box(pl(DARK), 0, .1, z + 1.3, 6.3, .3, 3); b.box(pl(c), 0, -.08, z + 1.5, 5.9, .16, 2.6); b.text(gw(tc), t, 0, -.2, z + 2.2, 8.4 / max(5, len(t)), .08); [b.tube(pl(DARK), [(x, .1, z + 4.3), (x, -.9, z + 4.6)], .05, 3, joint=False) for x in (-2, 0, 2)]

def brownstone(b, floors, wall, seed, right=1):
    """Steps up to a tall front door, a bay beside it all the way up, and a heavy cornice."""
    rnd = random.Random(seed); H = 1.6 + floors * FH; y = -D / 2; s = right; tr = shade(wall, 1.16); dk = shade(wall, .72); b.box(sc(wall), 0, 0, -3, W, D, H + 3); b.box(st(shade(wall, .8)), 0, -.1, -3, W + .02, D + .2, 4.3)
    dx, bx = s * W * .29, -s * W * .19; bay = [(bx - 2, y), (bx - 1.25, y - 1.25), (bx + 1.25, y - 1.25), (bx + 2, y)]
    b.poly(sc(shade(wall, 1.04)), bay, -.2, H - FH * .15 + .2); b.poly(st(tr), [(bx - 2.2, y), (bx - 1.4, y - 1.5), (bx + 1.4, y - 1.5), (bx + 2.2, y)], H - FH * .15, .4)
    for f in range(floors):
        z = 1.6 + f * FH + .7; pane(b, bx, z, 1.5, FH - 1.5, y - 1.25, stone=tr); b.poly(st(tr), [(px * 1 + (px - bx) * .06, py - .14) for px, py in bay], z - .75, .26)
        for q in (-1, 1):
            with b.at(bx + q * 1.62, y - .62, 0, rz=q * PI / 4): b.box(pl(DARK), 0, -.1, z, .8, .2, FH - 1.2); b.box(PANES[0], 0, -.22, z + .2, .5, .1, FH - 1.6); b.box(pl(DARK), 0, -.28, z + .2 + (FH - 1.6) / 2, .5, .1, .16)
        if f: pane(b, dx, z, 1.3, FH - 1.5, y, stone=tr)
        if f < 2 and rnd.random() < .7: b.box(pl(DARK), bx, y - 1.75, z - .5, 1.9, .6, .4); [b.ball(lf(('#4a8a48', '#5fa052')[i % 2]), bx - .75 + i * .5, y - 1.8, z, .34, .8, sub=0) for i in range(4)]; [b.ball(pl((PINKH, WHITE, RED)[(i + seed) % 3]), bx - .6 + i * .6, y - 2, z + .24, .16, sub=0) for i in range(3)]
    # the door, up its steps, under a carved hood
    dc = ('#2a2526', '#7a1f24', '#1f4a3c', '#23395c', '#c8902e')[seed % 5]; b.box(st(tr), dx, y - .25, 1.5, 2.5, .6, 3.6); b.box(pl(dc), dx, y - .5, 1.6, 1.6, .2, 2.7); b.prism(PANES[0], [(dx + math.cos(a) * .72, 4.42 + math.sin(a) * .5) for a in (k * PI / 6 for k in range(7))], y - .62, .1)
    for q in (-1, 1): b.box(PANES[0], dx + q * .38, y - .62, 2.7, .42, .08, 1.3)
    b.box(st(tr), dx, y - .7, 5, 3.1, 1.5, .4); b.box(st(shade(wall, 1.06)), dx, y - .5, 5.4, 2.5, 1, .5)
    for k in range(5): b.box(st(shade(wall, 1 + (k % 2) * .06)), dx, y - .5 - .32 * (5 - k) - .16, 0, 2.1, .36, 1.6 * (k + 1) / 5)
    b.box(st(shade(wall, 1.02)), dx, y - .25, 0, 2.1, .7, 1.6)
    for q in (-1, 1): b.tube(pl(DARK), [(dx + q * 1.15, y - 2.4, 1.3), (dx + q * 1.15, y - .3, 2.8)], .1, 4); b.box(st(tr), dx + q * 1.15, y - 2.4, 0, .5, .5, 1.3); b.ball(pl(DARK), dx + q * 1.15, y - 2.4, 1.5, .24, sub=1)
    b.tube(gw('#ffe08a'), [(dx + 1.35 * -s, y - .7, 3.9), (dx + 1.35 * -s, y - .7, 4.3)], .2, 5, joint=False)
    # railings and a hedge in front of the bay
    for k in range(9): xx = bx - 2.3 + k * .54; b.tube(pl(DARK), [(xx, y - 2.6, 0), (xx, y - 2.6, 1.3)], .05, 3, joint=False)
    b.tube(pl(DARK), [(bx - 2.4, y - 2.6, 1.1), (bx + 2.2, y - 2.6, 1.1)], .07, 4, joint=False); [b.ball(lf(('#3f7a42', '#4a8a48')[k % 2]), bx - 1.7 + k * .85, y - 2, .45, .55, .9, sub=1) for k in range(5)]
    cornice(b, H, W, D, tr); roofing(b, H + 1.3, W, D, rnd, wall)

def walkup(b, floors, wall, seed, shop=0):
    """Brick, with an iron fire escape down the front, over a shop with its name in lights and its wares outside."""
    rnd = random.Random(seed); H = .6 + floors * FH; y = -D / 2; name, sc_, tc = SHOPS[shop % len(SHOPS)]; b.box(br(wall), 0, 0, -3, W, D, H + 3); b.box(pl(sc_), 0, -.2, -.1, W - .1, D, FH + .1)
    for q in (-1, 1): b.box(PANES[0], q * 2.05, y - .3, .9, 2, .14, 2); b.box(pl(shade(sc_, .7)), q * 2.05, y - .34, .2, 2.2, .2, .6); b.box(pl(shade(sc_, .7)), q * 2.05, y - .4, .8, .12, .1, 2.2)
    b.box(pl(shade(sc_, .6)), 0, y - .3, .1, 1.5, .16, 2.9); b.box(PANES[0], 0, y - .4, 1.2, 1, .1, 1.5); awning(b, 0, FH - .55, W - .6, y=y - .2, cols=(sc_, tc if shop % 2 else WHITE), out=1.9, drop=1)
    sign(b, name, 0, FH - .3, y=y - .5, size=1.25, col=tc, board=shade(sc_, .8), w=W - .8, glow='bulb')
    for f in range(1, floors):
        z = .6 + f * FH + .75
        for x in (-2.2, 0, 2.2): pane(b, x, z, 1.1, FH - 1.7, y, stone='#e2d2b8')
        if rnd.random() < .5: b.box(pl('#cfd4d8'), 2.2, y - .75, z + .1, 1, 1, .8)
    if floors > 2 and shop % 3 == 0:
        t = ('HOTEL', 'RAMEN', 'DISCO', 'BOOKS')[shop % 4]; sx = W / 2 - .55; L = (floors - 1) * FH - 2; b.box(pl(shade(sc_, .7)), sx, y - 1.5, FH + 2, .5, 2, L); [b.text(gw(tc if tc != '#ffffff' else '#ff9ab8'), ch, sx, y - 2.6, FH + 2 + L - (q + 1) * L / len(t) + .1, L / len(t) * .9, .1) for q, ch in enumerate(t)]; b.box(pl(tc), sx, y - 2.52, FH + 1.9, .62, .1, .16); b.box(pl(tc), sx, y - 2.52, FH + 2 + L, .62, .1, .16)
    irn = pl(DARK)
    for f in range(1, floors):                                                               # the fire escape
        z = .6 + f * FH + .3; b.box(irn, -.6, y - 1, z, 4.4, 1.5, .14); [b.tube(irn, [(x, y - 1.75, z), (x, y - 1.75, z + 1.2)], .055, 3, joint=False) for x in (-2.8, -1.9, -1, -.1, .8, 1.6)]; b.tube(irn, [(-2.8, y - .2, z + 1.2), (-2.8, y - 1.75, z + 1.2), (1.6, y - 1.75, z + 1.2), (1.6, y - .2, z + 1.2)], .07, 4)
        if f < floors - 1: sg = 1 if f % 2 else -1; [b.tube(irn, [(-.6 - sg * 1.5, y - 1.2 - q, z + .1), (-.6 + sg * 1.5, y - 1.2 - q, z + FH)], .07, 4, joint=False) for q in (0, .4)]; [b.box(irn, -.6 + sg * (-1.5 + 3 * k / 7), y - 1.4, z + FH * k / 7, .3, .5, .07) for k in range(1, 7)]
    if shop % 10 == 1: [(b.cyl(mt(SILVER), x, y - 1.6, 0, .36, .9, seg=8), [b.ball(pl(c), x + math.cos(a) * .25, y - 1.6 + math.sin(a) * .25, 1.2, .24, sub=0) for a, c in ((0, PINKH), (2, YEL), (4, WHITE))]) for x in (-2.6, -1.7, 1.8, 2.7)]
    elif shop % 10 in (4, 8): crate(b, -2.2, y - 1.5, 0, 1.2, fill=('#f08a24',)); crate(b, 2.2, y - 1.5, 0, 1.2, fill=(LIME[0], RED))
    elif shop % 10 == 2: b.box(pk(WOODL), 2.1, y - 1.5, 0, 1.8, .9, .9); [b.box(pl(c), 1.45 + i * .3, y - 1.5, .9, .24, .7, .8) for i, c in enumerate((RED, TEAL, YEL, NAVY, PINKH))]
    else: pot(b, -1.4, y - 1.3, 0, .5, flower=RED); pot(b, 1.4, y - 1.3, 0, .5, flower=RED)
    cornice(b, H, W, D, ('#3a5a4a', '#e2d2b8', '#5a3428')[seed % 3]); roofing(b, H + 1.3, W, D, rnd, wall)

def limestone(b, floors, wall, seed):
    """Pale stone, arched door, balconies, and a slate mansard with round-headed dormers."""
    rnd = random.Random(seed); H = 1 + floors * FH; y = -D / 2; tr = '#fbf2e2'; b.box(st(wall), 0, 0, -3, W, D, H + 3); b.box(st(shade(wall, .86)), 0, -.12, -3, W + .02, D + .24, 4.1)
    for x in (-W / 2 + .3, -1.15, 1.15, W / 2 - .3): b.box(st(tr), x, y - .16, 1.1, .5, .5, H - 1.3)
    for f in range(floors):
        z = 1 + f * FH + .8
        for x in (-2.35, 0, 2.35):
            if f == 0 and x == 0: continue
            pane(b, x, z, 1.2, FH - 1.6, y, stone=tr)
            if f == 1 or (f and x == 0): b.box(st(tr), x, y - .8, z - .5, 2, 1.2, .24); [b.tube(pl(DARK), [(x - .9 + k * .36, y - 1.3, z - .3), (x - .9 + k * .36, y - 1.3, z + .6)], .05, 3, joint=False) for k in range(6)]; b.tube(pl(DARK), [(x - .95, y - 1.3, z + .6), (x + .95, y - 1.3, z + .6)], .07, 4, joint=False)
    b.box(pl(('#1f4a3c', '#23395c', '#7a1f24')[seed % 3]), 0, y - .3, .6, 1.5, .2, 2.4); b.prism(PANES[0], [(math.cos(a) * .75, 3.05 + math.sin(a) * .7) for a in (k * PI / 7 for k in range(8))], y - .4, .12); b.box(PANES[0], 0, y - .44, 1.6, .9, .08, 1.1); steps(b, st(tr), 0, y - .3, 0, 2.4, 2, .3, .5)
    for q in (-1, 1): b.tube(gw('#ffe08a'), [(q * 1.15, y - .6, 2.6), (q * 1.15, y - .6, 3)], .2, 5, joint=False); b.lathe(pl('#d8d2c4'), q * 1.6, y - 1, 0, [(.4, 0), (.3, .2), (.5, .9)], 8); b.ball(lf('#3f7a42'), q * 1.6, y - 1, 1.4, .62, 1.1, sub=1)
    b.box(st(tr), 0, -.3, H, W, D + 1.2, .5); b.frustum(ti('#4a5468'), 0, 0, H + .5, W - .1, D, 3.2, W - 1.6, D - 2.4); b.box(pl('#3a4250'), 0, 0, H + 3.7, W - 1.4, D - 2.2, .3)
    for x in (-2.1, 0, 2.1): b.box(pl(tr), x, y + .5, H + .7, 1.3, 1.6, 1.8); b.box(PANES[0], x, y - .34, H + 1, .8, .1, 1.2); b.lathe(ti('#4a5468'), x, y + .4, H + 2.5, [(.85, 0), (.6, .4), (0, .6)], 8)
    chimney(b, W * .33, 1.6, H + 3, 2.4, col='#a85a44', w=1.2, smoke=rnd.random() < .4)

def tower(b, floors, wall, seed):
    """An old skyscraper: stone, stepping in as it goes up, with a crown that is lit at night."""
    rnd = random.Random(seed); z = 0; w, d = W * 1.02, D; tr = shade(wall, 1.12); steps_ = ((floors - 3, 1.), (2, .78), (2, .56)); b.box(st(shade(wall, .78)), 0, -.15, -3, w + .4, d + .4, 6.4); b.box(pl('#c8a03a'), 0, -d / 2 - .3, .3, 1.8, .2, 3); b.box(PANES[0], 0, -d / 2 - .42, .5, 1.3, .1, 2.4); awning(b, 0, 3.2, 3, y=-d / 2 - .2, cols=(RED, '#c8a03a'), out=1.8, drop=.6); [pane(b, q * 2.5, 1, 1.3, 1.9, -d / 2 - .2, stone=tr) for q in (-1, 1)]
    for fl, k in steps_:
        ww, dd, h = w * k, d * k, fl * FH; b.box(st(wall), 0, 0, z, ww, dd, h + .2); n = max(2, round(ww / 1.75)); m = max(2, round(dd / 1.9))
        for i in range(n + 1): b.box(st(tr), -ww / 2 + i * ww / n, -dd / 2 - .08, z + (3.4 if z == 0 else .2), .34, .3, h - (3.4 if z == 0 else .2) + .5)
        for f in range(fl):
            if z == 0 and f == 0: continue
            for i in range(n): b.box(PANES[(i + f) % len(PANES)], -ww / 2 + (i + .5) * ww / n, -dd / 2 - .02, z + f * FH + .5, ww / n - .62, .12, FH - 1.2); b.box(pl(shade(wall, .7)), -ww / 2 + (i + .5) * ww / n, -dd / 2 - .06, z + f * FH + .5 + (FH - 1.2) / 2, ww / n - .62, .14, .14)
            for i in range(m):
                for q in (-1, 1): b.box(PANES[(i + f) % len(PANES)], q * (ww / 2 + .02), -dd / 2 + (i + .5) * dd / m, z + f * FH + .5, .12, dd / m - .7, FH - 1.2)
        z += h; b.box(st(tr), 0, 0, z, ww + .5, dd + .5, .5); [b.box(st(tr), qx * ww * .46, qy * dd * .46, z, .6, .6, 1.5) for qx in (-1, 1) for qy in (-1, 1)]
    if seed % 2:
        for q in range(4): b.lathe(mt(SILVER), 0, 0, z + .4 + q * 1.2, [(1.9 - q * .45, 0), (1.6 - q * .45, .9), (1.1 - q * .3, 1.2)], 8); [b.prism(gw('#ffe08a'), [(math.cos(a) * .3, z + 1 + q * 1.2 + math.sin(a) * .5) for a in (0, PI / 2, PI)], -(1.75 - q * .44) - .05, .1)]
        b.lathe(mt(SILVER), 0, 0, z + 5, [(.4, 0), (.1, 3), (0, 6)], 6)
    else: b.lathe(ti('#3f8a7a'), 0, 0, z + .4, [(2.2, 0), (1.7, 1.2), (.6, 3.4), (.3, 3.8), (0, 6.4)], 8); b.ball(gw('#ffe08a'), 0, 0, z + 6.6, .35, sub=1)
    b.fx('glow', 0, -1, z + 3, s=9)

def signal(b, x, y, z, rz=0, one=None):
    """Traffic lights hung from an arm, a walk signal, and a one-way sign."""
    with b.at(x, y, z, rz=rz):
        b.lathe(pl('#4a5048'), 0, 0, 0, [(.45, 0), (.3, .7), (.2, .9)], 8); b.tube(pl('#4a5048'), [(0, 0, .5), (0, 0, 9.4), (.4, 0, 9.9), (4.6, 0, 10.2)], .18, 6)
        for dx in (2.6, 4.5):
            b.box(pl('#e8a81e'), dx, 0, 7.4, .95, .7, 2.6, bev=.08, seg=1)
            for k, c in enumerate(('#3ac86a', '#ffc83a', '#f0402e')): b.ball(bu(c) if k == 2 else pl(shade(c, .6)), dx, -.36, 7.85 + k * .82, .3, sub=1, sy=.5)
        b.box(pl(DARK), 1.1, -.24, 6.2, 2.9, .12, 1); b.prism(pl(WHITE), [(-.05, 6.7), (.6, 6.35), (.6, 6.55), (2.2, 6.55), (2.2, 6.85), (.6, 6.85), (.6, 7.05)], -.34, .06); b.box(pl('#e8a81e'), -.5, -.1, 3.8, .7, .5, .9); b.box(bu('#ff7a3a'), -.5, -.38, 4, .42, .06, .5)

def cart(b, x, y, z, rz=0, food='HOT DOGS'):
    with b.at(x, y, z, rz=rz):
        b.box(pl('#d8dde2'), 0, 0, .8, 3.6, 1.8, 1.7, bev=.12, seg=1); b.box(pl(RED if food[0] == 'H' else '#e8902e'), 0, -.92, 1, 3.3, .08, 1.1); b.text(pl(WHITE), food, 0, -1, 1.3, .62, .08)
        for q in (-1, 1):
            with b.at(q * 1.1, -.9, .6, rx=PI / 2): b.torus(pl(DARK), 0, 0, 0, .5, .12, 12, 5)
        umbrella(b, .2, .2, 2.3, 2.5, 3.6, (YEL, NAVY) if food[0] == 'H' else (RED, WHITE)); b.lathe(mt(SILVER), -1.1, 0, 2.5, [(.5, 0), (.5, .5), (0, .8)], 10); b.fx('steam', -1.1, 0, 3.4, s=.6)

def rows(w, lots, free, taken, rects, R):
    """Find the room: the longest rows first, facing south, near a road, and never so tall or so close that they hide a place behind them."""
    at, height, shore, toroad = w.at, w.height, w.shore, w.toroad; depth = D + 3.4; got = []
    def fits(x, y, n):
        hw, hd = n * W / 2, depth / 2; x0, x1, y0, y1 = x - hw - .5, x + hw + .5, y - hd, y + hd; hi = 10 if y > 187 else 4
        for X in [x0 + (x1 - x0) * i / max(2, 2 * n) for i in range(max(2, 2 * n) + 1)]:
            for Y in (y0, y, y1):
                if at(shore, X, Y) < 4.6 or at(toroad, X, Y) < 1.3: return 0
        for (px, py), (lw, ld) in lots:
            if x0 < px + lw / 2 + .8 and x1 > px - lw / 2 - .8 and y0 < py + ld / 2 + .8 and y1 > py - ld / 2 - .8: return 0
            if x0 < px + lw / 2 - 1 and x1 > px - lw / 2 + 1 and y1 <= py - ld / 2: hi = min(hi, int(((py - ld / 2 - y1) / .62 - 2) / FH + .4))
        for q in rects:
            if x0 < q[1] and x1 > q[0] and y0 < q[3] + 2.6 and y1 > q[2] - 2.6: return 0
        if any(x0 - q[2] < q[0] < x1 + q[2] and y0 - q[2] < q[1] < y1 + q[2] for q in taken): return 0
        hs = [height(X, Y) for X in (x0, x, x1) for Y in (y0, y, y1)]
        return hi if hi >= 2 and max(hs) - min(hs) < 2.6 else 0
    for n in (5, 4, 3, 2, 1):
        spots = [(at(toroad, x, y - depth / 2) + R.random() * 1.5, x, y) for x in range(14, 326, 3) for y in range(12, 208, 3)]
        for _, x, y in sorted(spots):
            hi = fits(x, y, n)
            if not hi: continue
            hi = hi if n < 3 else min(hi, 4)
            rects.append((x - n * W / 2, x + n * W / 2, y - depth / 2, y + depth / 2)); hs = [height(x + dx, y - depth / 2 + 1) for dx in (-n * W / 2, 0, n * W / 2)]; got.append((x, y + 1.7, max(hs) - .1, n, hi))
    return got

def build(w, lots, free, taken, rects):
    """Returns every house stood here: its middle, its pavement's height, its kind, its storeys and which side its door is."""
    R = random.Random(90); homes = []; shop = tall = 0
    for x, y, z, n, hi in rows(w, lots, free, taken, rects, R):
        style = R.random(); base = R.randrange(5); fl = R.randint(max(2, min(hi, 4) - 1), min(hi, 4))
        for i in range(n):
            X = x + (i - (n - 1) / 2) * W; f = max(2, min(hi, fl + R.choice((0, 0, -1)))); side = 0; kind = 'walk'
            if hi > 6 and (tall + i) % 2 == 0: tall += 1; f = min(hi, 7 + tall % 3); v = tall % 4; kind = 'tower'; copy(f'tower{v}{f}', lambda b: tower(b, f, ('#e2ccae', '#cbbfae', '#d8b496', '#b8c0c4')[v], v + f), X, y, z)
            elif style < .5: v = (base + i) % 5; side = 1 if v % 2 else -1; kind = 'brown'; copy(f'brown{v}{f}', lambda b: brownstone(b, f, BROWN[v], v * 3 + f, side), X, y, z)
            elif style < .82 or n == 1: v = shop % 10; shop += 1; copy(f'walk{v}{f}', lambda b: walkup(b, f, BRICKS[v % 5], v * 7 + f, v), X, y, z)
            else: v = (base + i) % 4; kind = 'lime'; copy(f'lime{v}{f}', lambda b: limestone(b, f, LIME[v], v * 5 + f), X, y, z)
            homes.append((X, y, z, kind, f, side))
    b = Build(); near = []
    for k, (nx, ny) in enumerate([e['pts'][len(e['pts']) // 2] for e in w.edges if e['a'] != 'quay']):   # lights at the crossings, and a cart now and then
        if nx > 325 or any(math.hypot(nx - q[0], ny - q[1]) < 26 for q in near): continue
        near.append((nx, ny)); z = w.height(nx, ny)
        if w.at(w.toroad, nx, ny) > 1 or z > w.TOP + .8: continue
        for sx, sy in ((5, -4.6), (-5, 4.6)):
            if free(nx + sx, ny + sy, .8, 3, .4, .6): signal(b, nx + sx, ny + sy, w.height(nx + sx, ny + sy) - .1, PI if sx > 0 else 0); taken.append((nx + sx, ny + sy, 1.2)); break
        if k % 2 == 0:
            for sx, sy in ((-6.5, 5), (7, 5.2), (-7, -5.4), (7, -5.4)):
                if free(nx + sx, ny + sy, 2, 3, .8, 1): cart(b, nx + sx, ny + sy, w.height(nx + sx, ny + sy) - .05, R.uniform(-.3, .3), 'HOT DOGS' if k % 4 else 'PRETZELS'); taken.append((nx + sx, ny + sy, 3)); break
    b.done('deco_corners'); return homes

# ------------------------------------------------------------------ what stands along the kerb
def newsstand(b):
    b.box(pl('#2f5a4a'), 0, .4, 0, 4.2, 2, 3); b.box(pl('#3f7a62'), 0, .1, 3, 4.8, 3.2, .3); b.text(pl('#fff4d8'), 'NEWS', 0, -1.5, 3.02, .8, .06); b.box(pk(WOODL), 0, -.8, 0, 4, .8, 1.2); b.box(pl('#f4d9a8'), 0, -.62, 1.4, 2.6, .1, 1.3)
    for r in range(2):
        for k in range(8): b.box(pl((RED, YEL, TEAL, PINKH, WHITE, NAVY, ORANGE)[(k * 3 + r) % 7]), -1.75 + k * .5, -.95 - r * .2, 1.25 - r * .35, .42, .1, .6)
    b.ball(pl('#c88a68'), .3, -.5, 2.3, .3, sub=1); b.lathe(pl('#4a5468'), .3, -.4, 1.4, [(.45, 0), (.3, .7)], 7); b.ball(pl('#7a2a34'), .3, -.45, 2.46, .33, .6, sub=1)
def flowerstall(b):
    b.box(pk(WOODL), 0, .5, 0, 4, 1, 1.4); b.box(pk(WOODL), 0, -.5, 0, 4, 1, .7); [b.tube(pk(WOODD), [(x, .9, 0), (x, .9, 3.4)], .09, 4, joint=False) for x in (-2, 2)]; awning(b, 0, 2.7, 4.6, y=.9, cols=(PINKH, WHITE), out=2.4, drop=.8)
    for r, zz in ((0, .7), (1, 1.4)):
        for k in range(6): x = -1.7 + k * .68; b.lathe(mt(SILVER), x, -.5 + r, zz, [(.22, 0), (.28, .5)], 6); c = (PINKH, YEL, RED, WHITE, '#b98ae0', ORANGE)[(k + r * 2) % 6]; b.ball(lf('#4a8a48'), x, -.5 + r, zz + .65, .3, .7, sub=0); [b.ball(pl(c), x + math.cos(a) * .2, -.5 + r + math.sin(a) * .2, zz + .9, .16, sub=0) for a in (0, 2.1, 4.2)]
def fruitstall(b):
    [b.tube(pk(WOODD), [(x, y, 0), (x, y, 3.2)], .09, 4, joint=False) for x in (-2, 2) for y in (-.9, .9)]; b.frustum(pl(GREEND), 0, 0, 3.1, 5, 2.8, .9, 4, .3)
    for k, c in enumerate((RED, ORANGE, YEL, '#6aa84a')): crate(b, -1.6 + k * 1.07, -.2, 1, .95, 0, fill=(c,), n=6)
    b.box(pk(WOODL), 0, 0, 0, 4.2, 1.8, 1); b.box(pl(WHITE), 0, -1, .3, 1.6, .06, .5); [b.ball(pl('#6aa84a'), -1.5 + q * .55, -1.4, .28, .28, sub=1) for q in range(3)]
def phonebooth(b):
    b.box(pl('#2f62a0'), 0, 0, 0, 1.6, 1.6, .3); b.box(pl('#2f62a0'), 0, 0, 3.8, 1.8, 1.8, .5); b.text(pl(WHITE), 'PHONE', 0, -.95, 3.92, .4, .05); [b.box(pl('#c8d0d4'), qx * .75, qy * .75, .3, .12, .12, 3.5) for qx in (-1, 1) for qy in (-1, 1)]; b.box(cl('#cfe6ee'), .75, 0, .4, .06, 1.4, 3.3); b.box(cl('#cfe6ee'), -.75, 0, .4, .06, 1.4, 3.3); b.box(pl(DARK), 0, .5, 1.6, .8, .4, 1.2)
def subwaystair(b):
    b.box(pl('#1a1a22'), 0, 0, -.1, 2.6, 5, .16); [b.box(pl(shade('#8a8a92', 1 - k * .13)), 0, 2.2 - k * .8, 0, 2.4, .7, .14 - k * .01) for k in range(6)]; g = pl('#2f6a4a')
    for sx in (-1, 1): b.tube(g, [(sx * 1.4, 2.5, 1.3), (sx * 1.4, -2.5, 1.3)], .1, 4); [b.tube(g, [(sx * 1.4, -2.5 + k * .62, 0), (sx * 1.4, -2.5 + k * .62, 1.3)], .06, 3, joint=False) for k in range(9)]; b.tube(g, [(sx * 1.4, 2.6, 0), (sx * 1.4, 2.6, 3)], .12, 5, joint=False); b.ball(gw('#7fd8a0'), sx * 1.4, 2.6, 3.3, .42, sub=1)
    b.tube(g, [(-1.4, -2.5, 1.3), (1.4, -2.5, 1.3)], .1, 4); b.tube(g, [(-1.4, 2.6, 2.6), (1.4, 2.6, 2.6)], .08, 4); b.box(pl(DARK), 0, 2.5, 2.1, 2.4, .12, .7); b.text(pl(WHITE), 'SUBWAY', 0, 2.42, 2.22, .5, .05); [b.ball(pl(c), -.8 + k * .8, 2.42, 1.86, .24, sub=1, sy=.3) for k, c in enumerate((RED, YEL, '#3a7ac8'))]
def bags(b): [b.ball(pl(c), x, y, .42, .55, .85, sub=1) for x, y, c in ((0, 0, '#3a3a44'), (.8, .2, '#4a4a56'), (.35, .6, '#33333c'))]; b.box(pk('#c8a070'), -.9, .3, 0, .9, .7, .7, rot=.3)
def bikes(b):
    [b.tube(mt(SILVER), [(x, 0, 0), (x, 0, 1), (x + .7, 0, 1), (x + .7, 0, 0)], .06, 4) for x in (-1.4, .4)]
    for k, c in enumerate((RED, TEAL, YEL)): bike(b, -1.4 + k * 1.3, .1, 0, PI / 2 + .1 * (k - 1), c, basket=k == 1)
def chess(b): b.cyl(st('#b8b4ac'), 0, 0, 0, .3, 1, seg=7); b.box(st('#c8c4bc'), 0, 0, 1, 1.5, 1.5, .16); [b.box(pl(DARK), -.52 + i * .35, -.52 + j * .35, 1.16, .33, .33, .02) for i in range(4) for j in range(4) if (i + j) % 2]; [b.cyl(st('#b8b4ac'), q * 1.4, 0, 0, .42, .7, seg=8) for q in (-1, 1)]; [b.cyl(pl(c), -.4 + k * .3, -.3 + (k % 2) * .5, 1.18, .07, .3, seg=5) for k, c in enumerate((WHITE, DARK, WHITE, DARK))]
def truck(b, name='TACOS', col=TEAL, col2=YEL):
    with b.at(0, 0, 0, s=.62):
        b.box(pl(col), -.6, 0, .9, 8.4, 4, 4.4, bev=.4, seg=1); b.box(pl(col), 4.3, 0, .9, 2, 3.8, 2.6, bev=.4, seg=1); b.box(M('glassd', '#93bcd0'), 4.2, 0, 2.6, 2.1, 3.4, 1.1); b.box(pl(col2), -.6, -2.03, 1.1, 8.2, .08, .7)
        b.box(PANES[0], -1, -2.05, 2.5, 4.4, .1, 1.7); awning(b, -1, 4.2, 4.8, y=-2, cols=(col2, WHITE), out=1.6, drop=.6); b.box(pk(WOODL), -1, -2.4, 2.3, 4.6, .8, .16); sign(b, name, -.8, 5.6, y=0, size=1.5, col=WHITE, board=RED, w=6.4, glow='bulb')
        for wx in (-3, 3.6):
            for wy in (-1.9, 1.9):
                with b.at(wx, wy, .8, rx=PI / 2): b.cyl(pl(INK), 0, 0, -.3, .85, .6, seg=12); b.cyl(mt(SILVER), 0, 0, -.33, .4, .66, seg=8)
def planter(b): b.box(st('#c8c0b0'), 0, 0, 0, 2.6, 1.2, .8); [b.ball(lf(('#4a8a48', '#5fa052')[k % 2]), -.9 + k * .6, 0, 1.05, .5, .8, sub=1) for k in range(4)]; [b.ball(pl((PINKH, WHITE, YEL)[k % 3]), -1 + k * .4, -.35 + (k % 2) * .5, 1.42, .17, sub=0) for k in range(6)]
def postercolumn(b): b.cyl(pl('#2f5a4a'), 0, 0, 0, .9, .5, seg=12); b.cyl(pl('#f4e8d0'), 0, 0, .5, .8, 2.8, seg=12); b.lathe(pl('#2f5a4a'), 0, 0, 3.3, [(1, 0), (1, .3), (.7, .7), (.2, 1), (0, 1.5)], 12); [b.box(pl(c), math.sin(a) * .8, -math.cos(a) * .8, 1.1, .8, .1, 1.5, rot=a) for a, c in ((-.7, RED), (.35, TEAL), (1.4, YEL), (-1.8, PINKH))]
def flock(b): [pigeon(b, x, y, 0, a, c, .55) for x, y, a, c in ((0, 0, .3, '#8a94a6'), (1, .5, 2.4, '#a8a4a0'), (-.7, .8, -1, '#7a8496'), (.4, -.9, 1.4, WHITE), (-1.1, -.4, .8, '#8a94a6'))]
def parked(c, taxi=False, van=False):
    def go(b):
        with b.at(0, 0, 0, s=.6): car(b, c, taxi=taxi, van=van)
    return go
KERB = (('newsstand', newsstand, 2.7), ('flowerstall', flowerstall, 2.6), ('fruitstall', fruitstall, 2.6), ('phonebooth', phonebooth, 1.2), ('subwaystair', subwaystair, 2.9), ('bags', bags, 1.1), ('bikes', bikes, 2.2), ('chess', chess, 1.7), ('tacotruck', truck, 3.2), ('planter', planter, 1.5), ('postercolumn', postercolumn, 1.2), ('flock', flock, 1.4), ('icetruck', lambda b: truck(b, 'ICE CREAM', PINKH, TEALL), 3.2), ('planter', planter, 1.5))
def kerb(w, free, taken):
    """Cars at the kerb, and between them everything a New York pavement has on it."""
    R = random.Random(17); n = k = 0; cars = 0
    for turn in range(2):
        for e in w.edges:
            pts = e['pts']; L = [0]
            for p, q in zip(pts, pts[1:]): L.append(L[-1] + math.hypot(q[0] - p[0], q[1] - p[1]))
            d = 8 + 4 * turn
            while d < L[-1] - 6:
                i = next(i for i in range(1, len(pts)) if d <= L[i] or i == len(pts) - 1); p, q = pts[i - 1], pts[i]; t = (d - L[i - 1]) / max(1e-6, L[i] - L[i - 1]); x, y = p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t; a = math.atan2(q[1] - p[1], q[0] - p[0]); d += 5
                if x > 325 or y < 12: continue
                for sd in (-1, 1):
                    nx, ny = -math.sin(a) * sd, math.cos(a) * sd
                    if turn == 0 and R.random() < .55:
                        X, Y = x + nx * 4.6, y + ny * 4.6; dx, dy = math.cos(a) * 1.7, math.sin(a) * 1.7
                        if all(free(X + dx * u, Y + dy * u, 1.3, 3, .35, .5) for u in (-1, 0, 1)) and abs(w.height(X, Y) - w.TOP) < .5:
                            v = cars % 7; cars += 1; c, tx, vn = ((YEL, 1, 0), ('#c8322a', 0, 0), ('#3a9a94', 0, 0), ('#f4e2c0', 0, 0), (YEL, 1, 0), ('#2f4a7a', 0, 0), ('#7a4a30', 0, 1))[v]; copy(f'car{v}', parked(c, bool(tx), bool(vn)), X, Y, w.height(X, Y) - .05, a if sd < 0 else a + PI); taken.extend(((X - dx, Y - dy, 1.7), (X + dx, Y + dy, 1.7)))
                    else:
                        name, make, r = KERB[k % len(KERB)]; X, Y = x + nx * (3.9 + r), y + ny * (3.9 + r)
                        if free(X, Y, r * .82, 3, .3, .5) and abs(w.height(X, Y) - w.TOP) < .6: k += 1; n += 1; copy(name, make, X, Y, w.height(X, Y) - .05, (0 if ny > -.3 else .0) + R.uniform(-.15, .15)); taken.append((X, Y, r))
    return n, cars

def seasons(b, homes, when):
    """What the houses put out for each season: on the door, along the cornice, up the steps."""
    for k, (x, y, z, kind, f, side) in enumerate(homes):
        if kind == 'tower': continue
        front = y - D / 2; brown = kind == 'brown'; H = (1.6 if brown else .6 if kind == 'walk' else 1) + f * FH; dx = x + (side * W * .29 if brown else 0); dz = z + (3.4 if brown else 2.4); dy = front - (.72 if brown else .5)
        if when == 'winter':
            if kind != 'walk':
                with b.at(dx, dy, dz, rx=PI / 2): b.torus(lf('#2f6a3a'), 0, 0, 0, .46, .17, 9, 4)
                b.ball(pl(RED), dx, dy - .15, dz - .45, .17, sub=0)
            g = [(x - W / 2 + .2 + q * (W - .4) / 9, front - (1.55 if brown else .75), z + H - .2 - .55 * abs(math.sin(q * PI / 3))) for q in range(10)]; b.tube(lf('#2f6a3a'), g, .17, 4); [b.ball(bu(('#ffd36a', '#ff6a5a', '#ffe9a6')[q % 3]), p[0], p[1] - .17, p[2], .13, sub=0) for q, p in enumerate(g)]; [b.box(pl(RED), g[q][0], g[q][1] - .15, g[q][2] - .2, .5, .12, .3) for q in (0, 3, 6, 9)]
            if brown:
                for q in (-1, 1): b.tube(lf('#2f6a3a'), sag((dx + q * 1.15, front - 2.45, z + 1.45), (dx + q * 1.15, front - .4, z + 2.95), 4, .2), .15, 4); b.lathe(lf('#2f6a4a'), dx + q * 1.15, front - 2.75, z, [(.5, .3), (.05, 1.9)], 6); b.ball(gw('#ffe08a'), dx + q * 1.15, front - 2.75, z + 2, .12, sub=0)
            else: [b.lathe(lf('#2f6a4a'), x + q * 1.6, front - (1.4 if kind == 'lime' else 2.2), z + (.9 if kind == 'lime' else 0), [(.55, 0), (.4, .6), (.45, .6), (.04, 1.7)], 6) for q in (-1, 1)]
        elif when == 'fall':
            for q in range(3 if brown else 2): b.ball(pl(('#e8822a', '#f0a03a', '#d86a22')[(q + k) % 3]), dx + (-1.7 if q % 2 else 1.75), front - 2.1 - .5 * q, z + .3, .42 - .06 * q, .8, sub=1)
            if kind != 'walk':
                with b.at(dx, dy, dz, rx=PI / 2): b.torus(lf('#c8702a'), 0, 0, 0, .44, .16, 9, 4)
        elif when == 'spring':
            c = ('#e89ac8', '#b98ae0', '#ffb6d2')[k % 3]
            if kind != 'walk':                                                               # wisteria over the door
                for q in range(9): u = q / 8; b.ball(lf(c), dx - 1.9 + 3.8 * u, dy - .3, dz + 2.2 + math.sin(u * PI) * .5 - .5 * (q % 2), .42, 1.3, sub=0)
            [b.ball(pl(c), x + q * 1.9, front - 2.6, z + .5, .3, sub=0) for q in (-1, 1)]
        else:
            if kind != 'walk': b.tube(lf('#4a8a48'), [(x + side * -W * .46, front - .3, z), (x + side * -W * .47, front - .4, z + H * .5), (x + side * -W * .4, front - .4, z + H * .8)], .42, 4)
            if k % 3 == 0: b.tube(pk(WOODD), [(dx + 1.2, front - .4, z + 4), (dx + 1.5, front - 2.4, z + 5.4)], .06, 3, joint=False); b.prism(M('flag', (RED, TEAL, YEL)[k % 9 // 3]), [(dx + 1.4, z + 5.2), (dx + 1.4, z + 3.6), (dx + 3, z + 4.4)], front - 2.2, .05)
