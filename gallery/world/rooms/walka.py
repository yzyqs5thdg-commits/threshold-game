"""Amsterdam Avenue, from 116th Street down to 34th (below 59th it is Tenth Avenue): Arts and Crafts by the Columbia gate,
the hospital, the great unfinished cathedral with its rose window and the pastry shop across from it, brownstone rows,
the brick towers of the Douglass Houses, Barney Greengrass and the pickle place in the Eighties, the bakery with the queue,
Verdi Square where the avenue crosses Broadway, the back of Lincoln Center and the music school, Hell's Kitchen's tenements
and bodegas, and at the end the High Line and the copper stairs at Hudson Yards."""
from roomkit import *
from street import *
import street

def build():
    S = Strip('Amsterdam Av', seed=21); A = lambda name, col, **k: dict(name=name, col=col, **k)
    street.far_city(S.b, -40, 40, seed=77)
    # ---- 116th: the Amsterdam gate of the campus, the law school's bridge over the avenue, Arts and Crafts on the next block
    S.stops.append([8, 'W 116 St']); S.see('the Amsterdam gate', 60); b = S.b; x = S.x
    b.box(pv('#a8604a'), x + 30, BL + 30, -.56, 16, 60, .6); b.box(M('grass', '#6f9a4e'), x + 30, BL + 34, -.58, 60, 68, .6)
    for sx in (-1, 1):
        px = x + 30 + sx * 10; b.box(st('#e2d8c2'), px, BL, 0, 4.6, 4.6, 19, bev=.3, seg=1); b.box(st('#efe6d2'), px, BL, 19, 5.6, 5.6, 1.3, bev=.2, seg=1); b.ball(gw('#ffe9a6'), px, BL, 21.6, 1.3, sub=2)
        fence(b, [(px + sx * 2.4, BL), (px + sx * 19, BL)], 11, '#26282c', 1.4, 'iron'); b.box(br('#a8553f'), px + sx * 11, BL, 0, 17, 1.6, 3.4); tree(x + 30 + sx * 22, BL + 18, 1)
    b.box(br('#a8553f'), x + 30, BL + 58, 0, 70, 20, 62); [C('w_ham', win_make(4.8, 8.2, WHITE, '#e6dcc8'), x + 4 + k * 8.6, BL + 48, 22 + f * 13) for k in range(8) for f in range(3)]
    S.x = x + 60
    S.notree.append((S.x, S.x + 30)); S.shops(70, 5, [A('ARTS AND CRAFTS', '#2a3a3a', sign='#f6c860', glow=True, awn=('#1f2a2a', '#2c3a3a'), stuff=('tables', 'neon'), size=2.2), A('BOOK CULTURE', '#2c5248', sign='#fbfaf4', stuff=('planters',)), A('PIZZA', '#b3242e', sign='#f6d21c', glow=True)], '#9a6a52')
    S.sights.append([round(S.x - 58, 1), 'Arts and Crafts'])
    S.cross('W 114 St')
    # ---- the hospital: a long pale front with a porch and a green cross
    S.see("St. Luke's", 96); b = S.b; x = S.x; H = building(b, x, 96, 6, '#d9cdb6', kind='stone', trim='#efe6d2', bay=10.5, arch=True, seed=3, top=None); b.frustum(M('shingle', '#5a6a66'), x + 48, BL + 8, H, 98, 17, 12, 84, 8)
    with b.at(x + 48, BL - 5, 0): b.box(st('#efe6d2'), 0, 0, 13, 30, 10, 2); [b.cyl(st('#efe6d2'), sx * 12, -3.6, 0, 1.1, 13, seg=10) for sx in (-1, -.34, .34, 1)]; b.box(DARK, 0, 4.4, 1, 16, .3, 10); b.box(pl('#fbfaf4'), 0, -5.1, 13.3, 9, .2, 1.4)
    b.box(pl('#2f8a4c'), x + 80, BL - 1.2, 22, 1.6, .5, 5.4); b.box(pl('#2f8a4c'), x + 80, BL - 1.2, 23.9, 5.4, .5, 1.6); ground_windows(b, x + 2, 30, '#d9cdb6', '#efe6d2', grille=False); ground_windows(b, x + 64, 30, '#d9cdb6', '#efe6d2', grille=False); S.x = x + 96
    S.cross('W 113 St')
    # ---- the Cathedral of St. John the Divine: the steps, three deep doorways, the rose window, the unfinished towers
    S.see('the Cathedral of St. John the Divine', 150, 1.9); b = S.b; x = S.x; g = st('#b9b3a6'); g2 = st('#c9c3b6'); cx = x + 75; y0 = BL + 26
    b.box(M('grass', '#6f9a4e'), cx, BL + 12, -.58, 150, 44, .62); steps(b, st('#c4beb2'), cx, BL + 6, 0, 70, 9, rise=.9, run=1.6); b.box(g, cx, y0 + 30, 8, 104, 60, 100)
    for sx, hh in ((-1, 132), (1, 112)):                                                                               # one tower got a little further than the other
        b.box(g, cx + sx * 40, y0, 8, 26, 10, hh); [b.box(g2, cx + sx * 40 + k * 13, y0 - 2, 8, 3, 6, hh + 6, bev=.3, seg=1) for k in (-1, 1)]; [C('lancet', lambda bb: (bb.box(DARK, 0, 0, 0, 3.4, .4, 15), bb.prism(DARK, [(-1.7, 15), (1.7, 15), (0, 19.5)], -.2, .4)), cx + sx * 40 + k * 5, y0 - 5.2, zz) for k in (-.8, .8) for zz in (48, 76, 104) if zz < hh - 14]
    for i, dx in enumerate((-40, 0, 40)):                                                                              # the doorways, one arch inside another
        w = 22 if dx == 0 else 16; h = 30 if dx == 0 else 23
        for k in range(4):
            ww = w - k * 3; hh = h - k * 2.6; pts = [(cx + dx - ww / 2, 8), (cx + dx - ww / 2, 8 + hh * .55)] + [(cx + dx - ww / 2 * math.cos(a), 8 + hh * .55 + hh * .45 * math.sin(a)) for a in (j * PI / 12 for j in range(1, 12))] + [(cx + dx + ww / 2, 8 + hh * .55), (cx + dx + ww / 2, 8)]
            b.prism((g2, g, g2, pl('#5a3a2a'))[k], pts, y0 - 6.5 + k * 1.2, .9)
        b.box(mt('#8a6a3a'), cx + dx, y0 - 3, 8, .5, .3, h * .5); b.prism(g2, [(cx + dx - w / 2 - 2, 8 + h + 1), (cx + dx + w / 2 + 2, 8 + h + 1), (cx + dx, 8 + h + 13)], y0 - 6.6, 1.2)
    with b.at(cx, y0 - 5.6, 66):                                                                                        # the rose window
        with b.at(0, 0, 0, rx=PI / 2): b.torus(g2, 0, 0, 0, 13, 1.5, 28, 6); b.torus(g2, 0, 0, 0, 5, .8, 18, 5)
        b.ball(M('lit', '#6a9ae8'), 0, .5, 0, 12.6, sy=.03, sub=3); b.ball(M('lit', '#e85a8a'), 0, .2, 0, 4.6, sy=.04, sub=2)
        for k in range(12): a = k * TAU / 12; b.tube(g2, [(math.cos(a) * 5, 0, math.sin(a) * 5), (math.cos(a) * 12.6, 0, math.sin(a) * 12.6)], .5, 5); b.ball(M('lit', ('#f6d21c', '#5ac86a', '#e8483a')[k % 3]), math.cos(a + .26) * 9, .1, math.sin(a + .26) * 9, 1.5, sy=.05, sub=1)
    b.prism(g, [(cx - 27, 96), (cx + 27, 96), (cx, 124)], y0 - 2, 6); b.fx('glow', cx, y0 - 8, 66, s=34, c=[.6, .7, 1])
    with b.at(x + 12, BL + 8, 0): b.cyl(st('#8a8f96'), 0, 0, 0, 7, 1.2, seg=18); b.lathe(mt('#5a6a52'), 0, 0, 1.2, [(2.4, 0), (1.2, 3), (.9, 7), (2.6, 9.5), (.8, 12), (0, 16)], 8); b.ball(mt('#5a6a52'), 1.4, 0, 15, 2.2, sz=.5, sub=2)   # the fountain in the close
    for k in (20, 132): tree(x + k, BL + 14, k % 2, ('#5a8a36', '#6a9a3e', '#4a7a30'))
    S.x = x + 150
    S.cross('W 110 St')
    S.see('the Hungarian Pastry Shop', 28); S.shops(84, 5, [A('HUNGARIAN PASTRY SHOP', '#7a2a26', sign='#f6ecd6', awn=('#7a2a26', '#f6ecd6'), stuff=('tables',), size=1.5), A('V & T  PIZZERIA', '#2f6a3a', sign='#fbfaf4', awn=('#2f8a4c', '#fbfaf4', '#d8362c')), A('LAUNDROMAT', '#3f6fd0', stuff=('neon',))], '#8f4a38', fire=True)
    S.cross('W 109 St'); S.row(5); S.shops(40, 5, [A('BODEGA', '#f6d21c', sign='#d8362c', awn=('#f6d21c', '#d8362c'), stuff=('fruit', 'flowers')), A('TACOS', '#e8641c', sign='#fbfaf4', glow=True)])
    S.cross('W 104 St')
    # ---- the Douglass Houses: brick towers set back among lawns and plane trees
    S.see('the Douglass Houses', 150, 1.5); b = S.b; x = S.x; b.box(M('grass', '#6f9a4e'), x + 75, BL + 26, -.58, 150, 56, .62); fence(b, [(x + 1, BL), (x + 149, BL)], 3.6, '#26282c', 1.5, 'iron')
    for k, (bx, by, hh) in enumerate(((22, 30, 150), (74, 44, 190), (126, 28, 165))):
        b.box(br('#a8553f'), x + bx, BL + by, 0, 34, 22, hh); b.box(st('#d9cdb6'), x + bx, BL + by, hh, 35, 23, 2); [C('w_proj', win_make(4.2, 6.2, WHITE, '#c9b8a0'), x + bx - 11 + i * 7.4, BL + by - 11, 8 + f * 11) for i in range(4) for f in range(7)]
    for k in (10, 48, 100, 142): tree(x + k, BL + 10, k % 2); furniture(x + 60, 'bench'); furniture(x + 96, 'bench'); S.x = x + 150
    S.cross('W 100 St'); S.apt(60, 8, '#bfae94', canopy='#7a2a26'); S.shops(46, 5, [A('HARDWARE', '#b3242e'), A('COFFEE', '#3a2a22', awn=('#3a2a22', '#c9a67e'), stuff=('tables',))])
    S.cross('W 96 St'); S.row(4); S.shops(44, 6, [A('THAI', '#6a3a7a', sign='#f6d21c', glow=True), A('BARBER', '#27405a', sign='#fbfaf4')])
    S.cross('W 87 St')
    # ---- the Eighties: the sturgeon king, the pickle place, bars with their doors open
    S.see('Barney Greengrass', 40); S.shops(86, 5, [A('BARNEY GREENGRASS', '#f1e9d8', sign='#27405a', awn=('#27405a', '#f1e9d8'), size=1.7), A("JACOB'S PICKLES", '#3a4a3a', sign='#f6ecd6', glow=True, stuff=('tables', 'planters'), size=1.7)], '#9a6a52', fire=True)
    S.sights.append([round(S.x - 22, 1), "Jacob's Pickles"]); S.apt(54, 7, '#c9b8a0', canopy='#2c5248')
    S.cross('W 84 St'); S.shops(60, 5, [A('TAVERN', '#2c3f36', sign='#e9b44c', glow=True, stuff=('neon',)), A('SUSHI', '#17161a', sign='#fbfaf4', glow=True), A('BOOKS', '#7a4a3a', stuff=('planters',))]); S.row(3)
    S.cross('W 77 St')
    S.see('the bakery with the queue', 30); S.shops(64, 5, [A('LEVAIN BAKERY', '#27405a', sign='#fbfaf4', awn=('#27405a', '#3a5a7a'), size=1.8), A('GELATO', '#f6ecd6', sign='#d2463a', awn=('#6cc4b8', '#fbfaf4'), stuff=('tables',))], '#b86a4a')
    S.apt(60, 9, '#d2c4aa', canopy='#3a2a22')
    S.cross('W 73 St')
    # ---- Verdi Square: the composer on his column, the plane trees, the avenue crossing Broadway
    S.see('Verdi Square', 70, 1.2); b = S.b; x = S.x; b.box(M('grass', '#6f9a4e'), x + 35, BL + 14, -.58, 70, 44, .62); fence(b, [(x + 1, BL - 1), (x + 69, BL - 1)], 4.2, '#26282c', 1.3, 'iron')
    with b.at(x + 35, BL + 10, 0): b.cyl(st('#c9c2b6'), 0, 0, 0, 6, 2, seg=16); b.cyl(st('#d9d2c4'), 0, 0, 2, 3.4, 16, seg=14); [b.lathe(st('#efe9da'), math.cos(k * PI / 2 + .8) * 4.6, math.sin(k * PI / 2 + .8) * 4.6, 2, [(1, 0), (.8, 4), (1, 5.6), (.6, 7.4), (0, 8)], 7) for k in range(4)]; b.lathe(st('#efe9da'), 0, 0, 18, [(1.6, 0), (1.3, 5), (1.5, 6.6), (.8, 8.6), (0, 9.4)], 8); b.ball(st('#efe9da'), 0, 0, 28.2, 1.1, sub=2)
    for k, v in ((8, 1), (60, 0), (22, 0), (48, 1)): tree(x + k, BL + 18 + (k % 3) * 3, v, ('#5a8a36', '#6a9a3e', '#4a7a30'))
    furniture(x + 14, 'bench'); furniture(x + 54, 'bench'); S.x = x + 70
    S.cross('W 72 St'); S.shops(56, 6, [A('BAGELS', '#b9742a', sign='#fbfaf4', awn=('#e9b44c', '#fbfaf4')), A('WINE  SPIRITS', '#5a2638', sign='#e9b44c', glow=True)]); S.apt(56, 10, '#bfae94', canopy='#27405a')
    S.cross('W 66 St')
    # ---- the back of Lincoln Center: the music school's pale slab, the opera house from behind, the bandshell in the park
    S.see('the music school', 80); b = S.b; x = S.x; b.box(st('#e9e4d8'), x + 40, BL + 20, 0, 80, 30, 70); [b.box(DARK, x + 8 + k * 9.2, BL + 4.8, 24 + f * 15, 5, .3, 11) for k in range(8) for f in range(3)]; b.box(st('#e9e4d8'), x + 40, BL + 2, 16, 84, 10, 3); [b.box(st('#efe9da'), x + 4 + k * 12, BL - 1, 0, 2.4, 2.4, 16) for k in range(7)]
    b.box(DARK, x + 40, BL + 5, 1, 60, .3, 13); label(b, 'JUILLIARD', x + 40, BL - 3.1, 16.7, 1.8, '#3a3a40', 'LilitaOne-Regular'); S.x = x + 80
    S.cross('W 65 St', city=False)
    S.see('Lincoln Center', 120, 1.4); b = S.b; x = S.x; b.box(st('#e9e4d8'), x + 60, BL + 30, -.58, 120, 64, .62); b.box(st('#e2dccc'), x + 44, BL + 46, 0, 80, 30, 62); b.box(st('#efe9da'), x + 44, BL + 46, 62, 84, 32, 4)
    for k in range(9): b.box(st('#efe9da'), x + 8 + k * 9, BL + 30.4, 0, 1.6, 1.6, 62)
    with b.at(x + 98, BL + 20, 0):                                                                                      # the bandshell
        b.box(st('#d9d4c8'), 0, 0, 0, 30, 14, 2.4)
        for k in range(5): r = 15 - k * 2.2; b.prism(pl(('#fbfaf4', '#e9e4d8')[k % 2]), [(-r, 2.4)] + [(-r * math.cos(a), 2.4 + r * 1.1 * math.sin(a)) for a in (j * PI / 12 for j in range(1, 12))] + [(r, 2.4), (r - 1.2, 2.4)] + [((r - 1.2) * math.cos(a), 2.4 + (r - 1.2) * 1.1 * math.sin(a)) for a in (j * PI / 12 for j in range(1, 12))] + [(-r + 1.2, 2.4)], -4 + k * 2.6, 2.6)
    for k in (8, 30, 62): tree(x + k, BL + 10, k % 2)
    S.x = x + 120
    S.cross('W 62 St'); S.shops(50, 7, [A('DELI', '#b3242e', sign='#fbfaf4', glow=True, stuff=('fruit',)), A('CLEANERS', '#3f6fd0')], '#b9a48a'); S.apt(54, 12, '#a8b4c0', kind='stucco', canopy='#3a3a44')
    S.cross('W 59 St')
    # ---- Tenth Avenue, Hell's Kitchen: tenements with their fire escapes, a bodega on every corner
    S.see("Hell's Kitchen", 200); S.shops(66, 5, [A('BODEGA', '#f6d21c', sign='#d8362c', awn=('#f6d21c', '#d8362c'), stuff=('fruit', 'flowers')), A('PIZZA  SLICES', '#b3242e', sign='#f6d21c', glow=True), A('BAR', '#17161a', sign='#ff5a8a', glow=True, stuff=('neon',))], '#8f4a38', fire=True)
    S.shops(44, 5, [A('RAMEN', '#17161a', sign='#fbfaf4', glow=True), A('LAUNDROMAT', '#3f6fd0', stuff=('neon',))], '#a8553f', fire=True)
    S.cross('W 50 St'); S.shops(58, 5, [A('DINER', '#2a5a8a', sign='#fbfaf4', glow=True, stuff=('tables',)), A('THAI', '#6a3a7a', sign='#f6d21c', glow=True), A('HARDWARE', '#b3242e')], '#7a4a3a', fire=True)
    b = S.b; x = S.x; scaff(b, x + 2, 40); S.shops(44, 6, [A('FLOWERS', '#3f6048', stuff=('flowers',)), A('BAKERY', '#e9c8a0', sign='#5a3a2a', awn=('#f6a8c4', '#fbfaf4'))], '#b86a4a', fire=True)
    S.cross('W 42 St'); S.shops(54, 6, [A('BAGELS', '#b9742a', sign='#fbfaf4'), A('TAVERN', '#2c3f36', sign='#e9b44c', glow=True, stuff=('neon',))], '#9a6a52', fire=True); S.row(3, cols=('#8f4a38', '#a8553f', '#7a4a3a'))
    S.cross('W 36 St')
    # ---- Hudson Yards: glass towers, the copper stairs, the old railway turned garden passing overhead
    S.see('Hudson Yards', 150, 1.6); b = S.b; x = S.x; b.box(st('#d9d4c8'), x + 75, BL + 26, -.58, 150, 56, .62)
    for bx, bw, hh, c in ((18, 34, 260, '#5a7a9a'), (128, 36, 300, '#4f6f90'), (74, 30, 220, '#6a8aa8')): b.box(M('glassd', c), x + bx, BL + 46, 0, bw, 16, hh); b.prism(M('glassd', shade(c, 1.2)), [(x + bx - bw / 2, hh), (x + bx + bw / 2, hh), (x + bx + bw / 2, hh + 30)], BL + 38, 16)
    with b.at(x + 74, BL + 16, 0):                                                                                      # the stairs that go nowhere, in copper
        cu = mt('#b8703a')
        for k in range(7): r = 5 + k * 1.9; b.lathe(cu, 0, 0, k * 5.4, [(r, 0), (r + 1.9, 5.4), (r + 1.5, 5.4), (r - .4, 0)], 12)
        for k in range(7): b.torus(mt('#d89a5a'), 0, 0, k * 5.4 + 5.4, 6.9 + k * 1.9, .25, 16, 4); b.fx('glow', 0, -8, 18, s=30, c=[1, .7, .4])
    with b.at(x + 75, BL + 5, 0):                                                                                       # the High Line
        b.box(mt('#3a3f44'), 0, 0, 22, 150, 9, 2.4); [b.box(mt('#3a3f44'), -64 + k * 32, 0, 0, 2, 2, 22) for k in range(5)]; [b.box(mt('#3a3f44'), -64 + k * 32, 0, 18, 9, 2, 4) for k in range(5)]; fence(b, [(-75, -4.4), (75, -4.4)], 3.4, '#3a3f44', 1.6, 'iron')
        for k in range(18): b.ball(lf(('#6a9a3e', '#8aa84a', '#c8b060')[k % 3]), -70 + k * 8.2, .5, 25.4, 2.6, sz=.7, sub=1)
    S.notree.append((x, x + 150)); S.x = x + 150
    S.cross('W 34 St'); S.notree.append((S.x, S.x + 132)); S.x = ending(S.b, S.x); far_city(S.b, S.x, 60, seed=5); S.flush(); ground(S.b, -60, S.x + 60); S.b.done('ground')
    S.finish()
    light(bg='#f6b98a', bg2='#f9dcc0', sky='#ffe4c8', ground='#b8a08a', fill=.66, sun='#ffcf9a', key=1.1, from_=(-.42, -.8, .5), lamps=.25)
