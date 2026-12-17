"""Butler Library, the big reading room, late on an afternoon: oak tables under green lamps, three arched windows with
the sun coming through them, books to the ceiling. The two of them are at the middle table with their laptops open,
for five whole minutes."""
from roomkit import *
from study import *

def build():
    rnd = random.Random(301); random.seed(301); W, D, H = 104, 60, 50; begin(W, D, H); b = Build()
    OAK, OAKD, PLASTER, LIME_ = '#8a5c38', '#5e3c22', '#eadfc6', '#d9cdb4'; yb = D / 2
    shell(b, sc(PLASTER), pk('#74502f'), trim=OAKD, cap='#3a2a1e', skirt=0, side=sc('#e4d8be'))
    for k in range(13): b.box(pk('#6a472a'), -W / 2 + 4 + k * 8, 0, 0, .14, D, .03)                                              # the floor's boards
    # ---- the back wall: bookcases below, three arched windows above, stone piers between them
    for x in (-36, 0, 36): bookcase(b, x, yb, 0, 29.4, 18, 4, 3.2, '#6b4428', rnd)
    b.box(pk(OAK), 0, yb - 1.9, 18, W, 3.8, .7, bev=.15, seg=1)
    for x in (-18, 18, -51, 51):
        w = 6.6 if abs(x) < 50 else 2; b.box(st(LIME_), x, yb - .6, 0, w, 1.2, H); b.box(st(shade(LIME_, .92)), x, yb - .9, 0, w + .8, 1.8, 2.2); b.box(st(LIME_), x, yb - .9, H - 3.4, w + 1, 1.8, 1.2, bev=.15, seg=1); b.box(st(LIME_), x, yb - 1.0, H - 2.2, w + 1.8, 2, 2.2, bev=.2, seg=1)
    b.box(st(LIME_), 0, yb - .7, H - 1.4, W, 1.4, 1.4)
    SKY, SKY2 = '#e6a468', '#a9c2d6'
    for x in (-36, 0, 36):
        w, z0, hh = 16, 21.5, 14.5; f = st(LIME_); y = yb - .05
        b.box(M('lit', SKY), x, y - .1, z0, w, .2, hh * .55); b.box(M('lit', SKY2), x, y - .1, z0 + hh * .55, w, .2, hh * .45); b.prism(M('lit', SKY2), arc(x, z0 + hh, w / 2, 0, PI, 14), y - .2, .2)
        for sx in (-1, 1): b.box(f, x + sx * (w / 2 + .6), y - .6, z0 - 1, 1.2, 1.2, hh + 1)
        b.prism(f, arc(x, z0 + hh, w / 2 + 1.3, 0, PI, 14) + arc(x, z0 + hh, w / 2, PI, 0, 14), y - 1.2, 1.2); b.box(f, x, y - .9, z0 - 1.6, w + 4, 1.8, .7, bev=.15, seg=1); b.box(f, x, y - .8, z0 + hh + w / 2 + 1.1, 2.2, 1.6, 1.6, bev=.2, seg=1)
        fr = pl('#4a3626')
        for i in (-1, 0, 1): b.box(fr, x + i * w / 4, y - .32, z0, .28, .16, hh + (w / 2 if i == 0 else w / 2 * .86))
        for j in (1, 2, 3): b.box(fr, x, y - .32, z0 + hh * j / 3 - .14, w, .16, .28)
        b.prism(fr, arc(x, z0 + hh, w / 4 + .14, 0, PI, 10) + arc(x, z0 + hh, w / 4 - .14, PI, 0, 10), y - .4, .16)
        for a in (PI / 4, 3 * PI / 4): b.tube(fr, [(x + math.cos(a) * w / 4, y - .32, z0 + hh + math.sin(a) * w / 4), (x + math.cos(a) * w / 2, y - .32, z0 + hh + math.sin(a) * w / 2)], .12, 4, joint=False)
        # what is outside: haze, and something of the campus
        hz = M('lit', '#b98466'); hz2 = M('lit', '#a06e58'); yy = y - .24
        if x == 0:                                                                                                         # Low Library and its dome, across the lawns
            b.box(hz, x, yy, z0, 12.4, .06, 2.6); b.box(hz2, x, yy - .01, z0 + 2.6, 13, .06, .5); b.prism(hz, [(x - 5, z0 + 3.1), (x + 5, z0 + 3.1), (x + 4, z0 + 4.3), (x - 4, z0 + 4.3)], yy, .06); b.prism(hz, arc(x, z0 + 4.3, 3.6, 0, PI, 12), yy, .06)
            for k in range(8): b.box(hz2, x - 4.2 + k * 1.2, yy - .02, z0 + .5, .3, .06, 2.1)
        else:
            for dx, ww, hh2 in ((-5.5, 4, 3.4), (-1, 5, 2.4), (4.5, 5, 4.2)): b.box(hz, x + dx, yy, z0, ww, .06, hh2); b.prism(hz2, [(x + dx - ww / 2 - .3, z0 + hh2), (x + dx + ww / 2 + .3, z0 + hh2), (x + dx + ww / 2 - .8, z0 + hh2 + 1), (x + dx - ww / 2 + .8, z0 + hh2 + 1)], yy, .06)
            for dx, r in ((-2.6, 1.7), (2, 2.1), (6.6, 1.4)): b.prism(M('lit', '#8a7a52'), arc(x + dx * (1 if x < 0 else -1), z0 + 1.2, r, 0, PI, 8), yy - .03, .06)
        for dx in (-4.6, 3.4): shaft(b, x + dx - 2.6, x + dx + 2.6, z0 + 4, z0 + hh + 2, yb - 1.4, x + dx - 16.6, x + dx - 11.4, yb - 24, yb - 40, '#6a4a22')
    wallclock(b, 18, yb - 1.2, 26.6, 2.9)
    with b.at(-18, yb - 1.2, 0):                                                                                           # the other pier: two brass sconces and a notice
        for sx in (-1, 1): b.tube(mt(GOLD), [(sx * 1.6, 0, 29), (sx * 1.6, -1.2, 29.4), (sx * 1.6, -1.2, 30.4)], .12, 5); b.lathe(M('glow', '#fff0c8'), sx * 1.6, -1.2, 30.4, [(.3, 0), (.7, 1.6), (.5, 1.7)], 8); b.fx('glow', sx * 1.6, -1.2, 31.2, s=6)
        b.box(pk(OAKD), 0, -.1, 23, 4.6, .3, 4.2, bev=.08, seg=1); b.box(pl('#fbf6e8'), 0, -.3, 23.5, 3.8, .06, 3.2); b.text(pl('#7a1f2a'), 'QUIET', 0, -.36, 25.3, .82, .04, font='Fredoka-Bold'); b.text(pl(INK), 'PLEASE', 0, -.36, 24.2, .6, .04, font='Fredoka-Bold')
    # on the ledge above the books: two plaster heads, a fern, a globe of the heavens
    for x, c in ((-47, '#f1ead8'), (47, '#f1ead8')): b.lathe(st('#cfc4ae'), x, yb - 2, 18.7, [(.9, 0), (.9, .6), (.6, .8), (.6, 1.4)], 8); b.ball(pl(c), x, yb - 2, 21.4, .95, 1.15); b.ball(pl(c), x, yb - 2, 20.2, 1.2, .7, sx=1.1); b.ball(pl(c), x, yb - 2.2, 22.2, .98, .6)
    # ---- the three long tables, their chairs and lamps
    TH, TW, y0, y1 = 7.6, 12.4, -23, 9
    def rtable(x):
        b.box(pk(OAK), x, (y0 + y1) / 2, TH - .8, TW, y1 - y0, .8, bev=.2, seg=2); b.box(pk(OAKD), x, (y0 + y1) / 2, TH - 2.2, TW - 2, y1 - y0 - 2.4, 1.4)
        for sy in (y0 + 1.6, (y0 + y1) / 2, y1 - 1.6):
            for sx in (-1, 1): b.lathe(pk(OAKD), x + sx * (TW / 2 - 1.3), sy, 0, [(.75, 0), (.75, .5), (.45, .9), (.62, 2.4), (.4, 3.2), (.55, TH - 2.2)], 8)
            b.box(pk(OAKD), x, sy, 1.3, TW - 2.6, .5, .6)
        b.box(pk(OAKD), x, (y0 + y1) / 2, 1.5, .6, y1 - y0 - 3.2, .5); b.box(pk(shade(OAK, .9)), x, (y0 + y1) / 2, TH, .5, y1 - y0 - 4, .12)
        for ly in (-11.2, -1.7, 5.4): banker(b, x, ly, TH)
    for x in (-31, 0, 31): rtable(x)
    seats = (-16, -6.5, 3)
    for tx in (-31, 0, 31):
        for sy in seats:
            for sx in (-1, 1):
                mine = tx == 0 and sy == -16; out = 9.9 if mine else rnd.choice((8.3, 8.3, 8.6, 9.6)); lchair(b, tx + sx * out, sy + (0 if mine else rnd.uniform(-.4, .4)), rz=sx * PI / 2 + (0 if mine else rnd.uniform(-.12, .12)))
    for x in (-15.5, 15.5): rug(b, x, -7, 8.2, 44, '#7a2a2e', '#c9a24a'); b.box(pl('#8f3a3c'), x, -7, .18, 5.2, 40, .02)
    # ---- their table: two laptops back to back, and everything else five minutes needs
    laptop(b, 'lid_j', -1.5, -15.4, TH, -PI / 2 + .3, '#d8c8cc', '#d8ecf6', sticker=PINKH); laptop(b, 'lid_f', 1.5, -15.4, TH, PI / 2 - .3, '#b9bec8', '#e6f0d8', sticker=TEALL)
    mark('seat_j', -9.9, -16, 0); mark('seat_f', 9.9, -16, 0); mark('kb_j', -3.4, -16.1, TH + .3); mark('kb_f', 3.4, -16.1, TH + .3); mark('table', 0, -16, TH); mark('door', -W / 2 + 2.5, 14, 0)
    cup(b, -3.4, -19.6, TH, WHITE, '#b98a5a', steam=True); cup(b, 3.6, -12.6, TH, '#f4ecd8', '#2c5248', '#fbfaf4', steam=True)
    openbook(b, -3.6, -12.3, TH, rz=-PI / 2 + .12, mark='#f6e04a'); notebook(b, 3.9, -19.8, TH, rz=PI / 2 - .15, col='#ee6f9c', pen='#2a2a33')
    stack(b, -3.2, -21.8, TH, 3, rnd); z = stack(b, 3.4, -9.4, TH, 4, rnd); phone(b, -4.9, -18.2, TH, rz=.5); phone(b, 5.0, -15.2, TH, rz=-.3, case='#6cc4b8'); flask(b, 1.2, -20.8, TH, '#ee9a3a', .8); flask(b, -1.3, -11.0, TH, '#8fd0ee', .8)
    for k, c in enumerate(('#f6e04a', '#ff8ab0', '#8ae0a0')):
        with b.at(-1.2 - k * .34, -19.6 + k * .1, TH + .12, rz=.2 + k * .12): b.tube(pl(c), [(0, -.9, 0), (0, .9, 0)], .13, 6, joint=False); b.tube(pl(INK), [(0, .9, 0), (0, 1.2, 0)], .1, 6, joint=False)
    b.tube(pl('#e8e4dc'), [(-1.8, -14.4, TH + .1), (-.6, -13.2, TH + .06), (-.2, -9.6, TH + .06), (-.4, -6.2, TH + .06)], .07, 4, joint=False)                 # a charger, off along the table
    tote(b, -12.2, -19.6, 0, rz=.3, col='#e8dcc0', mark=PINKH); backpack(b, 12.4, -19.4, 0, rz=-.35, col='#2c4a5a', trim=YEL); coat_on_chair(b, -9.9, -16, -PI / 2, '#c9a27a'); coat_on_chair(b, 9.9, -16, PI / 2, '#3a4a6a')
    # ---- what other people left on the other tables
    for tx, sy, sx, kind in ((-31, 3, -1, 'book'), (-31, -6.5, 1, 'lap'), (-31, -16, -1, 'stack'), (31, -6.5, -1, 'book'), (31, 3, 1, 'stack'), (31, -16, 1, 'cup'), (0, 3, -1, 'stack'), (0, 3, 1, 'book'), (0, -6.5, 1, 'cup')):
        x = tx + sx * 3.4
        if kind == 'book': openbook(b, x, sy, TH, rz=sx * PI / 2 + rnd.uniform(-.2, .2), cover=rnd.choice(LEATHER)); cup(b, x - sx * 1.2, sy + 3.2, TH, s=1.15)
        elif kind == 'stack': stack(b, x, sy, TH, rnd.randint(3, 6), rnd); notebook(b, x + sx * .6, sy - 3.4, TH, rz=rnd.uniform(-.4, .4), col=rnd.choice(BRIGHT))
        elif kind == 'cup': cup(b, x, sy, TH, s=1.15); phone(b, x + sx * 1.2, sy + 1.6, TH, rz=.4, case=YEL); openbook(b, x - sx * .4, sy - 3.4, TH, rz=sx * PI / 2, w=3.6, d=2.6, cover='#7a1f2a')
        else:
            with b.at(x - sx * 1.7, sy, TH, rz=sx * PI / 2): b.box(mt('#9aa0aa'), 0, -1.75, 0, 5, 3.5, .4, bev=.08, seg=1)
            stack(b, x + sx * .2, sy + 3.8, TH, 2, rnd)
    backpack(b, -41.4, 5.6, 0, rz=.2, col='#7a1f2a', trim=WHITE); tote(b, 41.8, -3.4, 0, rz=-.4, col='#22304a'); coat_on_chair(b, -22.4, -6.5, PI / 2 + .05, '#7a2a3a')
    # ---- the left wall: the way out, and shelves with a ladder
    with on_wall(b, 'left', 14, 0):
        dw, dh = 15, 23; b.box(st(LIME_), 0, -.5, 0, dw + 4, 1, dh + 3.4); b.box(st(LIME_), 0, -.8, dh + 3.4, dw + 6, 1.6, 1.2, bev=.2, seg=1)
        for sx in (-1, 1):
            b.box(pk(OAK), sx * dw / 4, -1.1, 0, dw / 2 - .2, .5, dh, bev=.1, seg=1); b.box(M('lit', '#f2d9a8'), sx * dw / 4, -1.4, 11, dw / 2 - 2.4, .1, 9.4); b.box(pk(OAKD), sx * dw / 4, -1.4, 2, dw / 2 - 2.4, .1, 6.4); b.box(mt(GOLD), sx * 1.3, -1.45, 9, 1.1, .12, 3.4, bev=.05, seg=1)
            for k in (1, 2): b.box(pk(OAK), sx * dw / 4, -1.46, 11 + k * 3.1, dw / 2 - 2.4, .1, .3)
            b.box(pk(OAK), sx * dw / 4, -1.46, 11, .3, .1, 9.4)
        b.box(pl('#b8242a'), 0, -1.2, dh + .8, 6.4, .5, 2.2, bev=.1, seg=1); b.text(M('lit', '#fff2e0'), 'EXIT', 0, -1.5, dh + 1.35, 1.25, .06, font='Fredoka-Bold')
    with on_wall(b, 'left', -13, 0):
        bookcase(b, 0, 0, 0, 26, 31, 7, 3.2, '#6b4428', rnd); b.box(pk(OAK), 0, -1.7, 31, 27, 3.6, .7, bev=.15, seg=1); b.tube(mt(GOLD), [(-13, -3.7, 27), (13, -3.7, 27)], .16, 6, joint=False)
        with b.at(5, -3.6, 0, rx=-.2):                                                                                     # the ladder on its rail
            for sx in (-1, 1): b.box(pk(OAK), sx * 1.7, 0, 0, .5, .5, 28.4)
            for k in range(9): b.box(pk(OAK), 0, 0, 2.4 + k * 2.9, 3.4, .7, .32)
    # ---- the right wall: the desk, the card catalogue, a book truck, a globe
    with on_wall(b, 'right', 9, 0):
        b.box(pk(OAK), 0, -5, 0, 27, 4.4, 9.6, bev=.15, seg=1); b.box(pk(shade(OAK, 1.12)), 0, -5, 9.6, 28.2, 5.4, .7, bev=.2, seg=2)
        for k in range(6): b.box(pk(OAKD), -11 + k * 4.4, -7.25, 1.4, 3.6, .1, 6.8)
        mark('bell', -6, -5.6, 10.3, b); banker(b, 7.5, -5.2, 10.3, rz=PI / 2); stack(b, 1.6, -5, 10.3, 5, rnd); stack(b, -1.4, -4.6, 10.3, 2, rnd)
        b.box(pl(INK), -11, -4.2, 10.3, 2.4, .9, .3); b.box(pl(INK), -11, -4.2, 10.6, .4, .3, 2); b.box(pl('#2a2a33'), -11, -4.5, 12.4, 6.2, .3, 3.8, bev=.08, seg=1); b.box(M('lit', '#cfe0ee'), -11, -4.68, 12.7, 5.6, .06, 3.2)
        # the card catalogue: sixty little drawers
        b.box(pk(OAKD), 0, -1.5, 13, 25, 3, 13.4, bev=.12, seg=1)
        for i in range(10):
            for j in range(5): cx, cz = -10.8 + i * 2.4, 14 + j * 2.4; b.box(pk(OAK), cx, -3.08, cz, 2.1, .2, 2.0, bev=.06, seg=1); b.box(mt(GOLD), cx, -3.22, cz + .95, .9, .08, .5); b.box(pl('#f4ecd8'), cx, -3.27, cz + 1.02, .62, .04, .32); b.ball(mt(GOLD), cx, -3.3, cz + .5, .14, sub=1)
        b.box(pk(OAK), 0, -1.6, 26.4, 26, 3.4, .6, bev=.12, seg=1); plant(b, -9, -1.8, 27, 1.1, 'spiky', '#c9a24a', '#4a8a58'); stack(b, 8, -1.6, 27, 3, rnd)
    bl = Build(); bl.cyl(pk(OAKD), 0, 0, 0, 1.3, .2, seg=14); bl.lathe(mt(GOLD), 0, 0, .2, [(1.1, 0), (1.05, .5), (.7, 1.0), (.2, 1.25), (.16, 1.5), (0, 1.55)], 14)
    p = DATA['at']['bell']; bl.done('bell', (p[0], -p[2], p[1]), {'tap': 'bell', 'tip': 'The desk bell', 'hop': .4})
    with b.at(W / 2 - 9, -17, 0, rz=-.5):                                                                                 # the book truck
        for z in (2.2, 6.2): b.box(pk(OAK), 0, 0, z, 9, 3.6, .4, bev=.08, seg=1)
        for sx in (-1, 1): b.box(pk(OAKD), sx * 4.5, 0, 1, .4, 3.8, 9.2, bev=.08, seg=1)
        for sx in (-1, 1):
            for sy in (-1, 1): b.cyl(pl(INK), sx * 3.8, sy * 1.3, 0, .55, .5, seg=8)
        spines(b, -4, 2.6, 0, 6.6, 3, 2.4, LEATHER + BRIGHT, rnd); spines(b, -4, .2, 0, 2.6, 2.8, 2.4, LEATHER, rnd); stack(b, 2.6, 0, 2.6, 3, rnd)
    gl = Build(); gl.ball(pl('#7fb4c8'), 0, 0, 0, 2.6, sub=3)
    for k in range(16): a, e = rnd.uniform(0, TAU), rnd.uniform(-.9, 1.0); gl.ball(pl(rnd.choice(('#8ab870', '#c9b070', '#a8c080'))), math.cos(a) * math.cos(e) * 2.5, math.sin(a) * math.cos(e) * 2.5, math.sin(e) * 2.5, rnd.uniform(.5, 1.0), .3, sub=1)
    ob = gl.done('globe', (W / 2 - 8, -25, 9.6), {'tap': 'globe', 'tip': 'The globe', 'spin': [AX['z'], .15, 1.6], 'hop': .3}); ob.rotation_euler = (.4, 0, 0)
    with b.at(W / 2 - 8, -25, 0):
        b.lathe(pk(OAKD), 0, 0, 0, [(2.2, 0), (2.2, .4), (.5, 1.0), (.4, 5.4), (.9, 6.0)], 10); b.torus(mt(GOLD), 0, 0, 9.6, 3.0, .16, 20, 5, sweep=PI, a0=-PI / 2)
        with b.at(0, 0, 9.6, rx=PI / 2): b.torus(mt(GOLD), 0, 0, 0, 3.0, .14, 20, 5, sweep=PI * 1.2, a0=PI * .9)
    plant(b, -W / 2 + 5, -26, 0, 1.7, 'spiky', '#3a4a5a', '#4a8a58'); plant(b, W / 2 - 5, yb - 5, 0, 1.6, 'spiky', '#c9a24a', '#5a9a52')
    # ---- overhead: beams, and three rings of candle lamps
    beam(b, -8, OAKD, 1.8); beam(b, 14, OAKD, 1.8)
    for x in (-31, 0, 31): chandelier(b, x, -8, 34, H + .4, 5.2)
    b.done('room')
    camera((0, -6, 19), ph=1.24, w=108, h=46, lim={'d': [.3, 1.5], 'th': .5})
    light(bg='#3a2c22', bg2='#1c1510', sky='#fff0d8', ground='#8a6a50', fill=.6, sun='#ffe0b0', key=1.05, lamps=.8, tint='#fbefe0')
