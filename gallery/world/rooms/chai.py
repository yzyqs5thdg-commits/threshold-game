"""Chai coffee: a morning counter. Cream tiles and a window with a branch outside it, a shelf of tins and glasses, and on the counter
everything an iced dirty chai needs: the stove and its pan, the moka pot, four jars of spice, six milks, a shaker, a jug for the foam.
What the page moves or changes (pan, pot, flame, shaker, jug, every jar and carton) is an object of its own."""
from roomkit import *

put = lambda bb, name, x=0, y=0, z=0, **a: bb.done(name, (x, y, z), a or None)
SPICE = (('rose', '#e98fa6', 'Rose'), ('saffron', '#d9541a', 'Saffron'), ('cinnamon', '#8f5226', 'Cinnamon'), ('cardamom', '#9db86a', 'Cardamom'))
MILK = (('whole', '#4a7fc0'), ('oat', '#b98a4c'), ('almond', '#8a5a34'), ('coconut', '#6e4628'), ('soy', '#5f8f4a'), ('pistachio', '#7a9a4a'))
STEEL, STEELD = '#d9dce2', '#8f949c'

def build():
    random.seed(77); W, D, H = 56, 30, 32; begin(W, D, H); b = Build(); CT, CY = 9, -3                                              # the counter: how high, and where its middle is
    shell(b, sc('#f0d9a8'), pk('#a8774c'), trim='#7d5435', cap='#5a3a26')
    rug(b, 0, -12.4, 40, 4.6, '#b5533c', '#e2c05a')
    # ---- the back wall: a band of cream tiles, the window with its branch, a shelf of tins, a plant, a stack of glasses
    b.box(ti('#f4ead2'), 0, D / 2 - .12, CT + 1, W, .24, 7.2); b.box(pl('#7d5435'), 0, D / 2 - .25, CT + 8.2, W, .5, .4)
    w = Build(); ww, wh = 15, 11
    for z0, z1, c in ((0, .34, '#fdebc2'), (.34, .68, '#f6d8ae'), (.68, 1, '#cfe4ee')): w.box(M('lit', c), 0, -.05, wh * z0, ww, .2, wh * (z1 - z0))
    w.tube(pk('#5a4030'), [(-ww / 2, -.3, 2.2), (-3, -.3, 4.4), (1.5, -.3, 5), (5.8, -.3, 7.4)], .22, 5); w.tube(pk('#5a4030'), [(-3, -.3, 4.4), (-1.6, -.3, 7), (-.2, -.3, 8.6)], .14, 4)
    for x, z, s in ((-5.4, 3.2, .9), (-2.6, 5.2, 1), (-1.2, 7.6, .9), (.4, 9, .7), (2.4, 5.6, 1), (4.8, 7.2, .9), (6.2, 8, .7)): w.ball(lf(('#5fa052', '#7fb85e')[int(x) % 2]), x, -.36, z, .9 * s, .9, sub=1, sy=.3)
    fr = pk('#7a4f33')
    for sx in (-1, 1): w.box(fr, sx * (ww / 2 + .4), -.3, -.8, .8, .6, wh + 1.6, bev=.1, seg=1)
    w.box(fr, 0, -.3, wh, ww + 1.6, .6, .8, bev=.1, seg=1); w.box(fr, 0, -.3, -.8, ww + 1.6, .6, .8); w.box(fr, 0, -.34, 0, .34, .3, wh); w.box(fr, 0, -.34, wh * .5, ww, .3, .34); w.box(pk('#a8774c'), 0, -.95, -1.3, ww + 3, 1.9, .5, bev=.12, seg=1)
    put(w, 'window', -10, D / 2, CT + 10.2)
    with b.at(15, D / 2, CT + 12.4):
        shelf(b, 0, 0, 0, 17, 2.8, '#8a5c38')
        for k, (c, h) in enumerate((('#c8463a', 3), ('#3f6fa8', 2.4), ('#e2b54c', 3.3), ('#4f8a5a', 2.6))): b.cyl(mt(c), -6.6 + k * 2.3, -1.4, .4, .9, h, seg=14); b.cyl(mt(GOLD), -6.6 + k * 2.3, -1.4, .4 + h, .93, .22, seg=14); b.box(pl('#fbf6ea'), -6.6 + k * 2.3, -2.32, .4 + h * .3, 1.1, .05, h * .34)
        for k in range(4): b.lathe(cl('#eef6f8'), 4.6, -1.4, .4 + k * .9, [(.72, 0), (.92, 2.1), (.86, 2.1), (.68, .08), (0, .08)], 12)
        pot(b, 7.4, -1.3, .4, .7, col='#f4efe4', plant='spiky', leaf='#4f9a50')
    for x in (-21, 21): pendant(b, x, CY + 1, 8, '#d98a4c', r=2, glow=11)
    # ---- the counter, and what never moves on it: the board the spices stand on, a tray of milks, a bucket of ice
    b.box(pk('#5f8f80'), 0, CY, .9, W - 6, 11, CT - 1.4); b.box(pl('#3a2a22'), 0, CY + .4, 0, W - 7, 10, .9); b.box(pk('#c9a474'), 0, CY - .2, CT - .5, W - 5, 12, .5, bev=.16, seg=1)
    for k in range(6): x = -22.5 + k * 9; b.box(pk(shade('#5f8f80', 1.16)), x, CY - 5.56, 1.7, 7.4, .16, CT - 2.9, bev=.08, seg=1); b.ball(mt(GOLD), x + (2.8 if k % 2 else -2.8), CY - 5.7, CT - 1.9, .28, sub=1)
    mark('stove', 0, CY - .4, CT); mark('glass', 0, CY - 1.2, CT); mark('shaker', 5.6, CY - .6, CT); mark('jug', 6.8, CY - .6, CT)
    b.box(pk('#8a5c38'), -17, CY - .2, CT, 12.4, 4.4, .4, bev=.1, seg=1)
    b.box(pk('#e6d2aa'), 17, CY + 1.6, CT, 15.4, 5.6, .5, bev=.12, seg=1)
    with b.at(5.2, CY + 3.7, CT):                                                                                                   # the ice bucket
        b.lathe(mt(STEEL), 0, 0, 0, [(1.6, 0), (2.1, 3), (2.2, 3), (2.2, 3.2), (1.9, 3.2), (1.5, .2), (0, .2)], 16)
        for k in range(9): a = k * 2.4; b.box(cl('#f4fbfd'), math.cos(a) * 1.05, math.sin(a) * 1.05, 2.5 + (k % 3) * .3, .8, .8, .8, rot=a)
    b.done('room')
    # ---- the stove and its flame
    h = Build(); h.box(pl('#3b3739'), 0, 0, 0, 10.4, 9, .6, bev=.22, seg=1); h.torus(pl('#1c191b'), 0, 0, .6, 2.9, .22, 20, 5); h.cyl(pl('#2a2628'), 0, 0, .6, 1.7, .24, seg=12)
    for k in range(4): a = k * TAU / 4 + .78; h.box(pl('#1c191b'), math.cos(a) * 2.8, math.sin(a) * 2.8, .6, 2.4, .32, .46, rot=a)
    for kx in (-1, 1): h.cyl(pl('#d8d2c8'), kx * 2.2, -3.7, .6, .5, .32, seg=10); h.box(pl('#8f949c'), kx * 2.2, -3.7, .92, .14, .66, .06)
    put(h, 'hob', 0, CY - .4, CT)
    f = Build()
    for k in range(14): a = k * TAU / 14; f.lathe(bu('#68aaff'), math.cos(a) * 3.5, math.sin(a) * 3.5, 0, [(.02, 0), (.32, .14), (.24, .5), (0, 1.25)], 5); f.lathe(bu('#def2ff'), math.cos(a) * 3.5, math.sin(a) * 3.5, 0, [(.02, 0), (.15, .1), (0, .66)], 4)
    f.fx('glow', 0, 0, .8, s=9, c=[.45, .65, 1])
    put(f, 'flame', 0, CY - .4, CT + .7)
    # ---- the pan (the page fills it), the moka pot
    p = Build(); body = pl('#b84236')
    p.lathe(body, 0, 0, 0, [(3.1, 0), (3.4, .4), (3.6, 3.9), (3.4, 3.9), (3.22, .5), (2.9, .3)], 24, closed=True); p.torus(pl('#f4efe4'), 0, 0, 3.9, 3.5, .15, 24, 5); p.lathe(pl('#3a3034'), 0, 0, 0, [(3.38, 3.0), (3.38, 3.86)], 24)
    p.cyl(pl('#3a3034'), 0, 0, .3, 3.2, .1, seg=24); p.tube(pl('#2e2a2c'), [(3.5, 0, 3.2), (5.2, 0, 3.5), (8.4, 0, 3.6)], .36, 6); p.fx('steam', 0, 0, 4.6, s=1.3)
    put(p, 'pan', 0, CY - .4, CT + 1.1, tap='stove', tip='The pan', hop=0)
    m = Build(); al = mt('#c9ccd2'); ald = mt('#9a9da6')
    m.lathe(al, 0, 0, 0, [(0, 0), (2.1, 0), (2.2, .3), (1.5, 3), (1.6, 3.2)], 8); m.lathe(ald, 0, 0, 3.2, [(1.62, 0), (1.62, .5)], 16); m.lathe(al, 0, 0, 3.7, [(1.6, 0), (2.2, 3), (2.25, 3.2)], 8)
    m.lathe(ald, 0, 0, 6.9, [(2.25, 0), (1.4, .7), (.3, .95), (0, .97)], 8); m.ball(pl('#2a2628'), 0, 0, 8.1, .42, sub=1); m.prism(pl('#2a2628'), [(-2.2, 6.6), (-3.9, 6.5), (-4.1, 3.6), (-3.5, 3.5), (-3.4, 5.9), (-2.1, 6)], -.4, .8)
    m.prism(al, [(2.1, 6.2), (3, 6.9), (2.2, 6.9)], -.5, 1); m.fx('steam', .4, 0, 8.4, s=.9)
    put(m, 'moka', 0, CY - .4, CT + 1.1, tap='stove', tip='The moka pot', hop=0)
    # ---- the shaker, the jug for the foam
    s = Build(); s.lathe(mt(STEEL), 0, 0, 0, [(0, 0), (1.25, 0), (1.3, .2), (1.75, 4.4), (1.78, 4.6)], 18); s.lathe(mt('#c4c8d0'), 0, 0, 4.6, [(1.78, 0), (1.5, 1.2), (.85, 1.9), (.85, 2.3)], 18); s.lathe(mt(STEELD), 0, 0, 6.9, [(.9, 0), (.9, .9), (.6, 1.1), (0, 1.12)], 14); s.torus(mt(STEELD), 0, 0, 4.6, 1.8, .07, 18, 4)
    put(s, 'shaker', 5.6, CY - .6, CT, tap='shaker', tip='The shaker', hop=0)
    j = Build(); st = mt(STEEL)
    j.lathe(st, 0, 0, 0, [(1.8, 0), (2, .3), (2.05, 3.6), (1.75, 5.2), (1.9, 5.9), (1.78, 5.9), (1.62, 5.2), (1.9, 3.6), (1.86, .4)], 18, closed=True); j.cyl(st, 0, 0, .1, 1.9, .3, seg=18)
    j.frustum(st, -1.9, 0, 5.1, .8, 1.2, .8, .55, .55, ox=-.5); j.tube(st, [(1.9, 0, 5), (3.2, 0, 4.7), (3.3, 0, 2.6), (2.05, 0, 1.9)], .24, 6, joint=True)
    put(j, 'jug', 6.8, CY - .6, CT, tap='jug', tip='The jug', hop=0)
    # ---- four jars of spice, six cartons of milk
    for k, (sid, col, tip) in enumerate(SPICE):
        o = Build(); o.lathe(cl('#eef6f8'), 0, 0, 0, [(1.05, 0), (1.15, .2), (1.15, 2.6), (.9, 3), (.9, 3.3)], 14, closed=True); o.cyl(cl('#eef6f8'), 0, 0, 0, 1.1, .1, seg=14); o.cyl(pl(col), 0, 0, .12, 1.04, 2.1, seg=14); o.cyl(pk('#c9a474'), 0, 0, 3.3, 1, .5, seg=14)
        if sid == 'cinnamon':
            for q in range(3): o.tube(pl('#8f5226'), [(-.3 + q * .3, 0, 1.4), (-.5 + q * .5, .2, 3.9)], .16, 5, joint=False)
        put(o, 'sp_' + sid, -21.4 + k * 2.95, CY - .2, CT + .4, tap='spice:' + sid, tip=tip, hop=.6)
    for k, (mid, col) in enumerate(MILK):
        o = Build(); o.box(pl('#fbf6ea'), 0, 0, 0, 1.9, 1.9, 4.4, bev=.08, seg=1); o.prism(pl('#fbf6ea'), [(-.95, 4.4), (.95, 4.4), (0, 5.4)], -.95, 1.9); o.box(pl('#efe6d2'), 0, 0, 5.3, .3, 1.9, .4)
        o.box(pl(col), 0, -.97, 1.1, 1.94, .06, 2.2); o.box(pl(col), 0, 0, 0, 1.96, 1.96, .5); o.cyl(pl(shade(col, .8)), .45, -.3, 4.86, .3, .34, seg=8)
        put(o, 'mk_' + mid, 10.6 + k * 2.56, CY + 1.6, CT + .5, tap='milk:' + mid, tip=mid.capitalize(), hop=.5)
    mo = Build(); mo.ball(gw('#ffd874'), 0, 0, 0, .22, 1.9, sub=1); mo.fx('glow', 0, 0, 0, s=5)
    put(mo, 'moth', -9, 4, CT + 9)
    camera((0, CY + 1, CT + 5.4), ph=1.16, w=50, h=26, lim={'d': [.45, 1.4], 'th': .4, 'ph': [.8, 1.45]})
    light(bg='#5a4030', bg2='#241a14', sky='#fff4dc', ground='#a8906a', fill=.7, sun='#ffe6b8', key=1.06, lamps=.5)
