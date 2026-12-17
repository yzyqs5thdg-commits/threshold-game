"""Uris Hall, the library on the ground floor, late on an afternoon: white tables and bright chairs by a wall of glass,
with the Curl (the black steel sculpture on the terrace) and the back of Low Library and its dome outside.
The two of them are at the middle table with their laptops open, for five whole minutes."""
from roomkit import *
from study import *

def build():
    rnd = random.Random(1964); random.seed(1964); W, D, H = 104, 60, 44; begin(W, D, H); b = Build(); yb = D / 2
    STEEL, WH, CARPET = '#3a4048', '#f4f2ec', '#56687a'; t = 1.4
    # ---- floor, side walls, and the part of the back wall that is not glass
    b.box(pl(CARPET), 0, 0, -1.6, W + 2 * t, D + t, 1.6, bev=.2, seg=1); b.box(pl('#2c3440'), 0, -D / 2 - t / 2 + .1, -1.7, W + 2 * t + .3, .5, 1.8)
    for i in range(13):
        for j in range(8):
            if (i * 3 + j * 5) % 4 == 0: b.box(pl('#627688' if (i + j) % 2 else '#4c5e70'), -W / 2 + 4 + i * 8, -D / 2 + 3.75 + j * 7.5, 0, 7.6, 7.1, .03)
    for sx in (-1, 1): b.box(sc(WH), sx * (W / 2 + t / 2), 0, 0, t, D, H); b.box(pl('#d8d4ca'), sx * (W / 2 + t / 2), 0, H, t + .3, D + .3, .5); b.box(pl('#c9c4b8'), sx * (W / 2 - .2), 0, 0, .4, D, 1.4)
    gx0, gx1 = -W / 2, 22
    b.box(sc(WH), (gx1 + W / 2) / 2 + .7, yb + t / 2, 0, W / 2 - gx1 + t, t, H); b.box(pl('#d8d4ca'), 0, yb + t / 2, H, W + 2 * t + .3, t + .3, .5); b.box(pl('#c9c4b8'), (gx1 + W / 2) / 2, yb - .2, 0, W / 2 - gx1, .4, 1.4)
    # ---- the wall of glass
    n = 8; pw = (gx1 - gx0) / n
    for i in range(n + 1): b.box(mt(STEEL), gx0 + i * pw, yb + .3, 0, .7 if i % 2 == 0 else .4, 1.1, H)
    for z in (0, 13.5, 28, H - .6): b.box(mt(STEEL), (gx0 + gx1) / 2, yb + .3, z, gx1 - gx0, 1.0, .6 if z else 1.2)
    # ---- outside: the terrace, the Curl, trees, the back of Low Library, the sky going gold
    b.box(pv('#c9c2b4'), -10, yb + 34, -1.6, 150, 66, 1.6); b.box(st('#b8b0a0'), -10, yb + 30, 0, 150, 1.6, 2.2, bev=.2, seg=1)
    for k in range(10): b.box(pl('#b4ad9e'), -70 + k * 14, yb + 15, 0, .2, 30, .03)
    with b.at(-18, yb + 17, 0, rz=.45, s=1.5):                                                                                     # the Curl
        b.box(st('#a8a296'), 0, 0, 0, 16, 9, 1, bev=.2, seg=1); pts = [(-7, 0, 2.7), (-2.2, 0, 2.7)] + [(-2.2 + math.sin(a) * 4.6, a * .55, 2.7 + 4.6 * (1 - math.cos(a))) for a in (i * PI * 1.62 / 16 for i in range(1, 17))]
        e = pts[-1]; pts.append((e[0] + 2.6, e[1] + .4, e[2] + 2.2)); b.tube(pl('#1d1d22'), pts, 1.75, 4, joint=False)
    for x, y, s_, c in ((-58, 22, 1.5, '#d98a3a'), (-46, 27, 1.2, '#c9a23a'), (8, 22, 1.4, '#b8542e'), (19, 27, 1.1, '#d9a23a'), (-36, 27.5, .9, '#7a9a4a')): tree(b, x, yb + y, 0, s_ * 2.6, 'round', c)
    for x in (-38, -4): lamp(b, x, yb + 8, 0, 13, STEEL, 'twin')
    bench(b, 2, yb + 10, 0, rz=PI, col='#6b4428', w=9); bench(b, -40, yb + 11, 0, rz=PI, col='#6b4428', w=9)
    for x in (-62, -30, 2, 30): b.box(lf('#3f7a44'), x, yb + 28, 2.2, 20, 3.4, 3.4, bev=.8, seg=2)
    with b.at(-14, yb + 60, 0, s=.66):                                                                                            # Low Library from behind: granite, and the dome
        LOW = '#d8cdb6'; b.box(st(LOW), 0, 0, 0, 74, 22, 25, bev=.3, seg=1); b.box(st(shade(LOW, .92)), 0, -1, 25, 78, 24, 2.4, bev=.3, seg=1); b.box(st(LOW), 0, 2, 27.4, 46, 20, 7, bev=.3, seg=1)
        b.lathe(st(shade(LOW, .96)), 0, 4, 34.4, [(20, 0), (20, 3), (19, 3.4)] + [(19 * math.cos(a), 3.4 + 12.5 * math.sin(a)) for a in (i * PI / 2 / 9 for i in range(1, 10))], 28)
        for k in range(9): b.box(M('glassd', '#93bcd0'), -32 + k * 8, -11.2, 8, 3, .3, 11); b.box(st(shade(LOW, .86)), -32 + k * 8, -11.3, 19, 4.4, .5, 1)
        for k in range(10): b.box(st(shade(LOW, .9)), -36 + k * 8, -11.4, 0, 2, .7, 25)
    SKYA, SKYB, SKYC = '#e39a66', '#d9a48c', '#8ea6c8'
    b.box(M('lit', SKYA), -10, yb + 100, -2, 260, .5, 24); b.box(M('lit', SKYB), -10, yb + 100, 22, 260, .5, 20); b.box(M('lit', SKYC), -10, yb + 100, 42, 260, .5, 60)
    b.prism(M('lit', '#ffe8b0'), arc(40, 17, 6.5, 0, TAU, 24)[:-1], yb + 99.4, .2)                                              # the sun, going down
    for x, w_, h_ in ((-92, 26, 30), (-64, 18, 22), (44, 22, 28), (70, 30, 20), (98, 20, 34)): b.box(M('lit', '#9a6a5c'), x, yb + 98, 0, w_, .5, h_)
    # ---- inside, by the glass: two armchairs, a round table, a lamp; magazines on a low shelf
    for x, c, rz in ((-43, '#2f8a8c', -.5), (-30, '#e2a02c', .5)):
        with b.at(x, yb - 9, 0, rz=rz):
            b.box(pl(c), 0, 0, 1.6, 7.4, 6.6, 2.6, bev=.9, seg=3); b.box(pl(shade(c, .9)), 0, 2.9, 3.4, 7.4, 1.8, 6.2, bev=.8, seg=3)
            for sx in (-1, 1): b.box(pl(shade(c, .94)), sx * 3.5, -.1, 3.2, 1.5, 6.2, 3, bev=.6, seg=3)
            for sx in (-1, 1):
                for sy in (-1, 1): b.cyl(pk('#8a5c38'), sx * 2.9, sy * 2.5, 0, .3, 1.7, seg=6)
            b.box(pl(shade(c, 1.25)), .3, -.6, 4.2, 3.2, 3, .9, bev=.4, seg=2)
    b.cyl(pl(WH), -36.5, yb - 15, 5.2, 4.2, .4, seg=20); b.lathe(mt(SILVER), -36.5, yb - 15, 0, [(2.4, 0), (2.4, .3), (.3, .7), (.3, 5.2)], 12)
    stack(b, -37.5, yb - 15.4, 5.6, 2, rnd, cols=BRIGHT); cup(b, -34.9, yb - 14, 5.6, s=1.15); b.box(pl(BRIGHT[4]), -36.3, yb - 16.8, 5.6, 2.6, 3.3, .1, rot=.5)
    b.tube(mt(SILVER), [(-47, yb - 4, 0), (-47, yb - 4, 15)] + [(-47 + 7 * math.sin(a), yb - 4 - 2.5 * math.sin(a), 15 + 5 * (1 - math.cos(a)) * .9) for a in (i * PI / 2 / 6 for i in range(1, 7))], .16, 6, joint=False)
    b.lathe(pl(WH), -40, yb - 6.5, 16.6, [(2.6, 0), (2.2, 1.6), (.2, 2.9)], 16); b.ball(gw('#fff0c8'), -40, yb - 6.5, 16.9, 1.1, .5); b.fx('glow', -40, yb - 6.5, 16.4, s=9); b.cyl(mt(SILVER), -47, yb - 4, 0, 2.2, .4, seg=16)
    with b.at(6, yb - 2.2, 0):                                                                                             # the magazines, faces out
        b.box(pl(WH), 0, 0, 0, 28, 3.4, 10.4, bev=.12, seg=1)
        for j in range(2):
            b.box(pl('#dcd8ce'), 0, -1.9, 1.6 + j * 4.6, 27, .9, .3)
            for k in range(10):
                with b.at(-12 + k * 2.65, -1.9, 1.9 + j * 4.6, rx=-.18): c = rnd.choice(BRIGHT); b.box(pl(c), 0, 0, 0, 2.3, .14, 3.4); b.box(pl(shade(c, 1.4)), 0, -.1, 2.3, 1.7, .04, .6); b.box(pl(rnd.choice(BRIGHT)), 0, -.1, .6, 1.5, .04, 1.3)
        plant(b, -11, 0, 10.4, 1.0, 'ball', WH, '#5a9a52'); stack(b, 9, .2, 10.4, 4, rnd, cols=BRIGHT); b.lathe(pl('#2f8a8c'), 2, .1, 10.4, [(.9, 0), (1.3, 1.6), (.7, 3.2), (.8, 3.5)], 12)
    # ---- the solid wall: a whiteboard of supply and demand, the clock, the name of the place
    with b.at(39.5, yb, 0):
        b.box(mt(SILVER), 0, -.2, 11.4, 24, .4, 15.2, bev=.1, seg=1); b.box(pl('#fbfbf7'), 0, -.42, 12, 23, .1, 14); b.box(mt(SILVER), 0, -1, 11.2, 23, 1.6, .3)
        ink, red, blue, grn = pl('#2a2a33'), pl('#d2463a'), pl('#3f6fd0'), pl('#3a9a5a'); y_ = -.5
        b.tube(ink, [(-10, y_, 23.6), (-10, y_, 14), (-.6, y_, 14)], .11, 4)
        b.tube(red, [(-9.2 + i * .9, y_, 22.6 - (i * .9) ** 1.25 * .62) for i in range(10)], .12, 4, joint=False); b.tube(blue, [(-9.2 + i * .9, y_, 14.8 + (i * .9) ** 1.25 * .62) for i in range(10)], .12, 4, joint=False)
        b.ball(ink, -5.25, y_, 18.75, .26, sub=1); b.tube(ink, [(-5.25, y_, 18.6), (-5.25, y_, 14)], .05, 4, joint=False); b.tube(ink, [(-5.25, y_, 18.75), (-10, y_, 18.75)], .05, 4, joint=False)
        b.text(red, 'D', -1.2, y_, 14.9, 1.0, .05, font='Fredoka-Bold'); b.text(blue, 'S', -1.2, y_, 22, 1.0, .05, font='Fredoka-Bold'); b.text(ink, 'P', -10.9, y_, 23.2, .9, .05, font='Fredoka-Bold'); b.text(ink, 'Q', -.2, y_, 12.6, .9, .05, font='Fredoka-Bold')
        for k, h_ in enumerate((2.2, 3.6, 3.0, 5.2, 6.4)): b.box(grn if k < 4 else red, 2.6 + k * 1.9, y_, 14, 1.3, .08, h_)
        b.tube(ink, [(1.6, y_, 21.4), (1.6, y_, 14), (12, y_, 14)], .11, 4); b.text(ink, 'MR = MC', 6.6, y_, 22.6, 1.25, .05, font='Fredoka-Bold'); b.tube(red, [(2.6, y_, 22.2), (10.6, y_, 22.2)], .07, 4, joint=False)
        for k, c in enumerate((YEL, PINK, '#8ae0a0')): b.box(pl(c), 9.6 + (k % 2) * 1.4, y_, 18.6 - k * 1.5, 1.2, .06, 1.2, rot=0)
        for k, c in enumerate((RED, BLUE, '#3a9a5a', INK)): b.box(pl(c), -4 + k * 1.3, -1, 11.5, .9, .34, .34)
        b.box(pl('#e8e4da'), 4, -1, 11.5, 2, .8, .7)
        b.text(mt(STEEL), 'BUSINESS & ECONOMICS LIBRARY', -2, -.3, 36.6, 1.55, .3, font='Fredoka-Bold', space=1.08); b.box(mt(STEEL), -2, -.2, 35.4, 26, .2, .22)
    wallclock(b, 25.2, yb - .1, 21.4, 2.5, rim='#2a2a33', face='#fbfbf7')
    # ---- the three long white tables, their chairs, a rail of sockets and small lights down the middle of each
    TH, TW, y0, y1 = 7.6, 12.4, -23, 9
    def rtable(x):
        b.box(pl(WH), x, (y0 + y1) / 2, TH - .5, TW, y1 - y0, .5, bev=.16, seg=2); b.box(pl('#d8d4ca'), x, (y0 + y1) / 2, TH - .9, TW - .8, y1 - y0 - .8, .4)
        for sy in (y0 + 2, y1 - 2):
            for sx in (-1, 1): b.tube(mt(SILVER), [(x + sx * (TW / 2 - 1), sy, TH - .9), (x + sx * (TW / 2 - .4), sy, 0)], .3, 6, joint=False)
            b.tube(mt(SILVER), [(x - TW / 2 + .8, sy, 1.6), (x + TW / 2 - .8, sy, 1.6)], .2, 6, joint=False)
        b.box(mt('#c9ccd2'), x, (y0 + y1) / 2, TH, 1.0, y1 - y0 - 6, .5, bev=.1, seg=1)
        for k in range(8): b.box(pl('#2a2a33'), x, y0 + 4.6 + k * 3.3, TH + .5, .5, .9, .03)
        for ly in (-11.2, -1.7, 5.4):                                                                                      # a small arc of light
            b.tube(mt('#c9ccd2'), [(x, ly, TH + .5), (x, ly, TH + 2.8)], .12, 5, joint=False); b.box(pl(WH), x, ly, TH + 2.8, .7, 4.4, .3, bev=.1, seg=1); b.box(gw('#fff4d8'), x, ly, TH + 2.74, .5, 4, .08); b.fx('glow', x, ly, TH + 2.4, s=6)
    for x in (-31, 0, 31): rtable(x)
    CH = ('#ee9a3a', '#2f8a8c', '#e2a02c', '#d2463a', '#6cc4b8')
    for ti, tx in enumerate((-31, 0, 31)):
        for si, sy in enumerate((-16, -6.5, 3)):
            for sx in (-1, 1):
                mine = tx == 0 and sy == -16; out = 9.9 if mine else rnd.choice((8.3, 8.3, 8.6, 9.8)); mchair(b, tx + sx * out, sy + (0 if mine else rnd.uniform(-.4, .4)), rz=sx * PI / 2 + (0 if mine else rnd.uniform(-.2, .2)), col=CH[(ti * 2 + si + (sx > 0)) % 5] if not mine else (CH[0] if sx < 0 else CH[1]))
    # ---- their table
    laptop(b, 'lid_j', -1.5, -15.4, TH, -PI / 2 + .3, '#d8c8cc', '#d8ecf6', sticker=PINKH); laptop(b, 'lid_f', 1.5, -15.4, TH, PI / 2 - .3, '#b9bec8', '#e6f0d8', sticker=TEALL)
    mark('seat_j', -9.9, -16, 0); mark('seat_f', 9.9, -16, 0); mark('kb_j', -3.4, -16.1, TH + .3); mark('kb_f', 3.4, -16.1, TH + .3); mark('table', 0, -16, TH); mark('door', -W / 2 + 2.5, 12, 0)
    cup(b, -3.4, -19.8, TH, '#f4ecd8', '#2c5248', '#fbfaf4', steam=True); cup(b, 3.8, -12.2, TH, WHITE, '#b98a5a', steam=True)
    openbook(b, 3.9, -20.2, TH, rz=PI / 2 - .12, cover='#7a1f2a', mark='#f6e04a'); notebook(b, -3.9, -11.8, TH, rz=-PI / 2 + .15, col='#6cc4b8', pen='#d2463a')
    stack(b, 3.3, -8.8, TH, 3, rnd, cols=BRIGHT); stack(b, -3.2, -22.2, TH, 2, rnd, cols=BRIGHT); phone(b, -5.0, -18.3, TH, rz=.5); phone(b, 5.1, -15.0, TH, rz=-.3, case='#6cc4b8'); flask(b, 1.6, -21.4, TH, '#ee9a3a', .8); flask(b, -1.7, -10.6, TH, '#8fd0ee', .8)
    for k, c in enumerate(('#f6e04a', '#ff8ab0', '#8ae0a0')):
        with b.at(-4.4 - k * .3, -8.6 + k * .2, TH + .12, rz=1.2 + k * .12): b.tube(pl(c), [(0, -.9, 0), (0, .9, 0)], .13, 6, joint=False); b.tube(pl(INK), [(0, .9, 0), (0, 1.2, 0)], .1, 6, joint=False)
    for sx in (-1, 1): b.tube(pl('#e8e4dc'), [(sx * 1.9, -13.6, TH + .1), (sx * 1.2, -12.6, TH + .1), (sx * .4, -12.2, TH + .5)], .07, 4, joint=False)
    tote(b, -12.2, -19.6, 0, rz=.3, col='#e8dcc0', mark=PINKH); backpack(b, 12.4, -19.4, 0, rz=-.35, col='#2c4a5a', trim=YEL); coat_on_chair(b, -9.9, -16, -PI / 2, '#c9a27a', 9.8); coat_on_chair(b, 9.9, -16, PI / 2, '#3a4a6a', 9.8)
    for tx, sy, sx, kind in ((-31, 3, -1, 'lap'), (-31, -6.5, 1, 'book'), (-31, -16, -1, 'cup'), (31, -6.5, -1, 'stack'), (31, 3, 1, 'lap'), (31, -16, 1, 'book'), (0, 3, -1, 'cup'), (0, 3, 1, 'stack'), (0, -6.5, -1, 'book')):
        x = tx + sx * 3.4
        if kind == 'book': openbook(b, x, sy, TH, rz=sx * PI / 2 + rnd.uniform(-.2, .2), cover=rnd.choice(BRIGHT)); cup(b, x - sx * 1.2, sy + 3.2, TH, s=1.15)
        elif kind == 'stack': stack(b, x, sy, TH, rnd.randint(2, 4), rnd, cols=BRIGHT); notebook(b, x + sx * .6, sy - 3.4, TH, rz=rnd.uniform(-.4, .4), col=rnd.choice(BRIGHT))
        elif kind == 'cup': cup(b, x, sy, TH, s=1.15); phone(b, x + sx * 1.2, sy + 1.6, TH, rz=.4, case=YEL); notebook(b, x - sx * .4, sy - 3.4, TH, rz=sx * PI / 2, col=rnd.choice(BRIGHT))
        else:
            with b.at(x - sx * 1.7, sy, TH, rz=sx * PI / 2): b.box(mt('#9aa0aa'), 0, -1.75, 0, 5, 3.5, .4, bev=.08, seg=1); b.cyl(pl(rnd.choice(BRIGHT)), 1, -1.6, .4, .6, .03, seg=10)
            flask(b, x + sx * .2, sy + 3.8, TH, rnd.choice(BRIGHT), .8)
    backpack(b, -41.6, 5.2, 0, rz=.2, col='#7a1f2a', trim=WHITE); tote(b, 41.8, -3.4, 0, rz=-.4, col='#22304a'); backpack(b, 21.6, 4.4, 0, rz=.5, col='#e2a02c', trim=INK)
    # ---- two round columns, a tree in a pot
    for x in (-15.5, 15.5): b.cyl(sc(WH), x, 16, 0, 1.9, H, seg=18); b.cyl(pl('#c9c4b8'), x, 16, 0, 2.1, 1.4, seg=18)
    with b.at(-47, -24, 0): b.lathe(pl(WH), 0, 0, 0, [(1.8, 0), (2.4, 4.2), (2.2, 4.2), (1.7, .4)], 14); b.tube(pk('#6b4428'), [(0, 0, 3.8), (.3, .2, 9), (-.2, -.1, 14)], .22, 5, joint=False); [b.ball(lf(rnd.choice(('#3f7a44', '#4f9a50', '#5a9a52'))), math.cos(k * 2.4) * (1.4 + k * .16), math.sin(k * 2.4) * (1.4 + k * .16), 8 + k * .9, 1.7, .5, sub=2, sy=1.4) for k in range(9)]
    # ---- the left wall: the glass doors out, and two carrels
    with on_wall(b, 'left', 12, 0):
        dw, dh = 15, 22; b.box(mt(STEEL), 0, -.4, 0, dw + 2, .8, dh + 1.6)
        for sx in (-1, 1): b.box(M('lit', '#e9c9a0'), sx * dw / 4, -.86, 1.2, dw / 2 - .9, .1, dh - 1.8); b.box(mt(SILVER), sx * .9, -1.1, 8, .3, .3, 6, bev=.1, seg=1)
        b.box(mt(STEEL), 0, -.9, 0, .5, .2, dh); b.box(pl('#b8242a'), 0, -1.0, dh + 2.4, 6.4, .5, 2.2, bev=.1, seg=1); b.text(M('lit', '#fff2e0'), 'EXIT', 0, -1.3, dh + 2.95, 1.25, .06, font='Fredoka-Bold')
    with on_wall(b, 'left', -15, 0):
        for k in (-1, 1):
            with b.at(k * 6.2, 0, 0):
                b.box(pk('#c9a27a'), 0, -3.2, 7.2, 11.4, 6.4, .5, bev=.1, seg=1); b.box(pk('#b98a5a'), 0, -.4, 0, 11.4, .8, 14.6)
                for sx in (-1, 1): b.box(pk('#b98a5a'), sx * 5.9, -3.2, 0, .5, 6.4, 13)
                b.box(pk('#c9a27a'), 0, -1.6, 12, 11.4, 3.2, .4); b.box(gw('#fff4d8'), 0, -1.8, 11.8, 8, .8, .14); b.fx('glow', 0, -2, 11.4, s=6); spines(b, -4.6, 1.4, -1.6, 12.4, 2.4, 2, BRIGHT, rnd)
                if k < 0: openbook(b, -.6, -3.6, 7.7, rz=.1); cup(b, 3.6, -2.4, 7.7, s=1.1)
                else: stack(b, 2.6, -2.8, 7.7, 3, rnd, cols=BRIGHT); notebook(b, -1.6, -3.8, 7.7, rz=-.2)
                mchair(b, k * .8, -8.6 - (k > 0) * 1.2, rz=PI + k * .25, col=CH[2 + k])
    # ---- the right wall: the printer, the bins, the water
    with on_wall(b, 'right', 13, 0):
        mark('printer', 0, -4, 12, b); b.box(pl('#e4e2dc'), 0, -3.4, 0, 9.4, 6.4, 9.4, bev=.3, seg=2); b.box(pl('#3a3d46'), 0, -3.6, 9.4, 9, 6, 1.6, bev=.3, seg=2); b.box(pl('#d2d0c8'), 0, -3.4, 11, 8.4, 5.4, .8, bev=.2, seg=1)
        b.box(M('lit', '#bfe0f0'), 2.6, -6.5, 9.9, 2.4, .3, 1.3, bev=.05, seg=1); b.box(pl('#fbfbf7'), -1.6, -7.2, 6.4, 5, 2.4, .12); b.box(pl('#c9c7c0'), -1.6, -7.4, 6, 5.6, 2.8, .4, bev=.1, seg=1)
        for k in range(3): b.box(pl('#d2d0c8'), 0, -6.62, 1 + k * 1.8, 8.4, .14, 1.5, bev=.05, seg=1); b.box(pl('#3a3d46'), 0, -6.72, 1.7 + k * 1.8, 2.4, .08, .22)
        b.box(M('lit', '#8ae0a0'), 3.9, -6.62, 8.6, .3, .1, .3)
    with on_wall(b, 'right', -6, 0):
        for k, (c, tc) in enumerate((('#3f6fd0', '#2a4a9a'), ('#3a9a5a', '#286a3e'), ('#4a4d56', '#2a2a33'))):
            b.box(pl(c), -4.6 + k * 4.6, -2.6, 0, 4.1, 4.4, 7.6, bev=.3, seg=2); b.box(pl(tc), -4.6 + k * 4.6, -2.6, 7.6, 4.3, 4.6, .7, bev=.2, seg=1); b.cyl(pl('#1a1a20'), -4.6 + k * 4.6, -2.6, 8.26, 1.1, .06, seg=14); b.box(pl(WH), -4.6 + k * 4.6, -4.84, 3.4, 2.2, .06, 2.2, bev=.05, seg=1)
    with on_wall(b, 'right', -20, 0):
        b.box(mt(SILVER), 0, -1.4, 6.6, 6, 2.8, 3.6, bev=.3, seg=2); b.box(mt('#b8bcc4'), 0, -.3, 10.2, 5.4, .6, 7.6, bev=.1, seg=1); b.tube(mt(SILVER), [(0, -.6, 16), (0, -2, 16.6), (0, -2, 15.6)], .2, 6); b.box(M('lit', '#8ae0a0'), 1.6, -.64, 16.4, .9, .06, .5)
    # ---- overhead: three long lights over the tables
    for x in (-31, 0, 31):
        b.box(pl(WH), x, -7, 30, 1.6, 30, .9, bev=.2, seg=1); b.box(gw('#fff8e8'), x, -7, 29.9, 1.2, 29.4, .12)
        for sy in (-19, 5): b.tube(pl('#8a8e98'), [(x, sy, 30.9), (x, sy, H + .6)], .05, 4, joint=False)
        for sy in (-16, -7, 2): b.fx('glow', x, sy, 29.4, s=10)
    for sy in (-19, 5): b.box(pl('#c9c4b8'), 0, sy, H + .3, W + 3, .9, .6)
    b.done('room')
    pr = Build(); pr.box(pl('#fbfbf7'), 0, 0, 0, 4.6, 3.2, .1); [pr.box(pl('#9aa0b0'), 0, 1.0 - k * .5, .1, 3.4 - (k % 2), .12, .02) for k in range(5)]
    p = DATA['at']['printer']; ob = pr.done('printer', (p[0] - 6.6, -p[2] + 1.6, p[1] - 5.6), {'tap': 'printer', 'tip': 'The printer', 'hop': .8}); ob.rotation_euler = (0, 0, -PI / 2)
    camera((0, -6, 18), ph=1.24, w=108, h=44, lim={'d': [.3, 1.5], 'th': .5})
    light(bg='#2b3038', bg2='#14171c', sky='#fff4e4', ground='#8a8478', fill=.66, sun='#ffe6c0', key=1.0, lamps=.75, tint='#fbf2e6')
