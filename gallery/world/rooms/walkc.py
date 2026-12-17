"""The library first. The Columbia campus laid out as one walk: Butler Library with its long row of columns and the names cut
above them, the lawns, Alma Mater on the steps of Low Library under the dome, Uris Hall with the black steel Curl in front,
and then out by the gate across Amsterdam Avenue to Arts and Crafts. A table stands in front of each library with the
laptops open and the books stacked; that is where the five minutes are spent."""
from roomkit import *
from street import *
import street

def build():
    S = Strip('Amsterdam Av', seed=41); LIME = st('#e2d8c2'); LIME2 = st('#efe6d2'); BRICK = br('#a8553f'); BRONZE = mt('#5a6a52')
    def campus(w, lawn=True):                                                                                           # the brick walk, grass before and behind
        b = S.b; x = S.x; b.box(pv('#a8604a'), x + w / 2, (CURB + BL) / 2, -.6, w, BL - CURB, .6); b.box(M('grass', '#6f9a4e'), x + w / 2, CURB - 200, -.62, w, 400, .6)
        if lawn: b.box(M('grass', '#6f9a4e'), x + w / 2, BL + 40, -.6, w, 80, .6)
        b.box(st('#b9b3a6'), x + w / 2, CURB + .3, -.6, w, .8, .9)
    def desk(key, x, y=1.5):                                                                                            # where they study: two chairs, a table, the laptops open, books, two coffees
        b = S.b; seat(b, x - 6, y, col='#3f6048'); seat(b, x + 6, y, col='#3f6048'); table2(b, x, y - .4, top='#e9e2d0', r=3.6); mark('study_%s_j' % key, x - 6, y, 0); mark('study_%s_f' % key, x + 6, y, 0)
        for sx in (-1, 1):
            with b.at(x + sx * 1.7, y - .6, 5.6, rz=sx * .5): b.box(mt('#b9bec6'), 0, 0, 0, 2.2, 1.5, .12); b.box(mt('#b9bec6'), 0, .8, .1, 2.2, .12, 1.5, rot=0); b.box(M('lit', '#bfe0ff'), 0, .72, .22, 1.9, .04, 1.25)
        for k, c in enumerate(('#27405a', '#a8322a', '#e9b44c')): b.box(pl(c), x + .2, y + 1.6, 5.6 + k * .42, 2.0 - k * .2, 1.4, .4, rot=k * .3)
        for sx in (-1, 1): b.cyl(pl('#fbfaf4'), x + sx * .6, y - 2.4, 5.6, .34, .9, r2=.42, seg=10)
    street.far_city(S.b, -60, 60, seed=71)
    # ---- Butler Library
    S.stops.append([40, 'South Lawn']); S.see('Butler Library', 180, 1.85); campus(180); b = S.b; x = S.x; cx = x + 90; y0 = BL + 26
    b.box(BRICK, cx, y0 + 16, 0, 176, 32, 12); b.box(LIME, cx, y0 + 16, 12, 176, 32, 74); b.box(LIME2, cx, y0 + 15, 86, 180, 35, 4, bev=.4, seg=1); b.box(LIME2, cx, y0 - .4, 12, 177, 1.2, 2)
    b.box(DARK, cx, y0 + 4, 16, 120, 1, 44)                                                                             # the shadow behind the colonnade
    for k in range(14): px = cx - 58.5 + k * 9; b.cyl(LIME2, px, y0 - .2, 16, 2.0, 42, r2=1.7, seg=14); b.box(LIME2, px, y0 - .2, 14, 5, 5, 2); b.box(LIME2, px, y0 - .2, 58, 5.4, 4.4, 1.8); [b.cyl(LIME2, px + sx * 2.3, y0 - 2.2, 58.9, .9, 4.4, seg=8) for sx in (-1, 1)]
    for k in range(13): C('w_butler', lambda bb: (bb.box(M('lit', '#ffe2a8'), 0, 0, 0, 4.6, .3, 30), [bb.box(mt('#3a3a40'), 0, -.2, zz, 4.6, .2, .3) for zz in (7.5, 15, 22.5)], bb.box(mt('#3a3a40'), 0, -.2, 0, .3, .2, 30)), cx - 54 + k * 9, y0 + 3.4, 22)
    b.box(LIME2, cx, y0 - .6, 60, 124, 2, 9); label(b, 'HOMER  HERODOTUS  SOPHOCLES  PLATO  ARISTOTLE  DEMOSTHENES  CICERO  VERGIL', cx, y0 - 1.66, 63.2, 2.5, '#8a8272', 'LilitaOne-Regular')
    for sx in (-1, 1): b.box(LIME, cx + sx * 76, y0 - 2, 12, 24, 4, 74); [C('w_butler2', win_make(5, 11, '#3a3a40', '#efe6d2'), cx + sx * 76 + dx, y0 - 4, 24 + f * 20) for dx in (-5.5, 5.5) for f in range(3)]
    steps(b, LIME2, cx, y0 - 9, 0, 54, 8, rise=1.5, run=1.2); [b.box(DARK, cx + k * 12, y0 - .4, 13, 6, .6, 13) for k in (-1, 0, 1)]; [b.box(LIME2, cx + sx * 30, y0 - 5, 0, 5, 9, 9, bev=.3, seg=1) for sx in (-1, 1)]; [kit.lamp(b, cx + sx * 30, y0 - 5, 9, h=8, col='#26282c') for sx in (-1, 1)]
    for k in range(8): b.box(lf('#4a7a30'), cx - 80 + k * 8 + (0 if k < 4 else 100), BL + 8, 0, 7.6, 4, 3.4, bev=.8, seg=1)                                       # the hedges
    desk('butler', cx - 4); tree(x + 14, BL + 12, 1); tree(x + 166, BL + 12, 0); S.notree.append((x + 30, x + 150)); S.x = x + 180; S.flush()
    # ---- the lawns, the sundial's stone, the path across
    campus(70); b = S.b; x = S.x; b.cyl(st('#c4beb2'), x + 35, BL + 14, 0, 6, 2.4, seg=18); b.cyl(st('#d9d2c4'), x + 35, BL + 14, 2.4, 4.6, 1.2, seg=18); [tree(x + k, BL + 26, k % 2) for k in (10, 60)]; furniture(x + 20, 'bench'); furniture(x + 50, 'bench'); S.x = x + 70
    S.stops.append([round(S.x + 70, 1), 'College Walk'])
    # ---- Low Library: the steps, Alma Mater, the columns, the dome
    S.see('Low Library', 150, 1.8); campus(150, lawn=False); b = S.b; x = S.x; cx = x + 75; b.box(pv('#a8604a'), cx, BL + 14, -.58, 150, 30, .6)
    with b.at(cx, BL + 62, 0):
        for k in range(12): b.box(st('#d9cfb8'), 0, -28 + k * 2, k * 1.1, 110 - k * 3, 2.1, 1.1)
        b.box(LIME, 0, 14, 13, 88, 40, 30)
        for k in range(10): b.cyl(LIME2, -31.5 + k * 7, -5.4, 13, 1.7, 25, r2=1.45, seg=12); b.box(LIME2, -31.5 + k * 7, -5.4, 38, 4.4, 4.4, 1.4)
        b.box(LIME2, 0, -5, 39.4, 76, 7, 5.6); label(b, 'THE LIBRARY OF COLUMBIA UNIVERSITY', 0, -8.56, 41, 2.2, '#8a8272', 'LilitaOne-Regular'); b.box(DARK, 0, -1, 13, 12, .6, 18)
        b.box(LIME, 0, 14, 43, 64, 36, 9); b.cyl(LIME, 0, 14, 52, 25, 8, seg=24); b.lathe(st('#d9d2c4'), 0, 14, 60, [(26, 0), (25, 5), (20, 14), (12, 20.5), (4, 23.4), (0, 24)], 24)
    with b.at(cx, BL + 30, 4.4):                                                                                        # Alma Mater in her chair, arms out, the sceptre in her right hand
        b.box(st('#b9b3a6'), 0, 1, -4.4, 12, 11, 8.4, bev=.4, seg=1); b.box(BRONZE, 0, 2, 4, 6, 5, 6.4, bev=.4, seg=1); b.lathe(BRONZE, 0, 0, 4, [(2.9, 0), (2.5, 3), (1.7, 6.4), (1.5, 8.6), (.5, 9.2)], 10); b.ball(BRONZE, 0, -.2, 14.3, 1.25, sub=2)
        for sx in (-1, 1): b.tube(BRONZE, [(sx * 1.5, 0, 12.4), (sx * 4, -.6, 12.8), (sx * 6.2, -.9, 14.6)], .55, 6)
        b.tube(BRONZE, [(6.3, -.9, 9.6), (6.3, -.9, 18.6)], .2, 5); b.ball(mt(GOLD), 6.3, -.9, 19, .5, sub=1); b.box(BRONZE, 0, -2.6, 7.6, 3.4, 1, 2.6, rot=0)
    for sx in (-1, 1): b.cyl(st('#c4beb2'), cx + sx * 52, BL + 12, 0, 5, 3, seg=16); b.cyl(wa('#8fc8e0'), cx + sx * 52, BL + 12, 3, 4.4, .2, seg=16); b.lathe(M('clear', '#eef8ff'), cx + sx * 52, BL + 12, 3, [(.5, 0), (.2, 6)], 6)
    S.notree.append((x, x + 150)); S.x = x + 150; S.flush()
    # ---- Uris Hall and the Curl
    S.see('Uris Hall', 120, 1.55); campus(120); b = S.b; x = S.x; cx = x + 60; y0 = BL + 34
    b.box(LIME, cx, y0 + 14, 0, 104, 28, 70); [b.box(DARK, cx - 44 + k * 8, y0 - .2, 26 + f * 14, 5.4, .4, 10) for k in range(12) for f in range(3)]; b.box(LIME2, cx, y0 + 14, 70, 108, 30, 3); [b.box(LIME2, cx - 48 + k * 8, y0 - .6, 22, 1.2, 1, 48) for k in range(13)]
    b.box(M('glassd', '#7aa0b8'), cx, y0 - 8, 0, 70, 16, 22); [b.box(mt('#d9dce2'), cx - 35 + k * 7, y0 - 16.1, 0, .4, .4, 22) for k in range(11)]; b.box(mt('#d9dce2'), cx, y0 - 8, 22, 72, 17, .8); b.box(M('lit', '#ffe2a8'), cx, y0 - 15.9, 2, 10, .1, 12); label(b, 'URIS HALL', cx, y0 - 16.4, 18, 2.2, '#fbfaf4', 'LilitaOne-Regular')
    with b.at(cx + 30, BL + 6, 0):                                                                                       # the Curl: one black bar that turns over on itself
        blk = mt('#1c1c20'); pts = [(-9, 0, 1.6), (-3, 0, 1.6), (3, 0, 2.4), (7, 0, 5.4), (8, 0, 9.6), (5.4, 0, 13), (1, 0, 14), (-2.6, 0, 11.6), (-3, 0, 7.6), (0, 0, 5.2), (4, 0, 5.2)]
        b.tube(blk, pts, 1.7, 4, joint=True) if 'joint' in Build.tube.__code__.co_varnames else b.tube(blk, pts, 1.7, 4)
    desk('uris', cx - 26); tree(x + 8, BL + 14, 0); tree(x + 112, BL + 14, 1); S.notree.append((x + 14, x + 106)); S.x = x + 120; S.flush()
    # ---- out by the gate
    S.see('the Amsterdam gate', 60); campus(60); b = S.b; x = S.x
    for sx in (-1, 1):
        px = x + 30 + sx * 10; b.box(LIME, px, BL, 0, 4.6, 4.6, 19, bev=.3, seg=1); b.box(LIME2, px, BL, 19, 5.6, 5.6, 1.3, bev=.2, seg=1); b.ball(gw('#ffe9a6'), px, BL, 21.6, 1.3, sub=2); fence(b, [(px + sx * 2.4, BL), (px + sx * 19, BL)], 11, '#26282c', 1.4, 'iron'); b.box(BRICK, px + sx * 11, BL, 0, 17, 1.6, 3.4)
        for k in range(8): b.tube(mt('#26282c'), [(px - sx * 2.4 - sx * k * .1, BL - .1 - k * 1.05, 0), (px - sx * 2.4 - sx * k * .1, BL - .1 - k * 1.05, 14 - k * .3)], .1, 4)
        tree(x + 30 + sx * 22, BL + 18, 1)
    S.x = x + 60; S.flush(); ground(S.b, S.x, S.x + 260); S.cross('W 116 St')
    # ---- Arts and Crafts: dark front, gold letters, the lights strung along it, a table outside
    S.see('Arts and Crafts', 60); b = S.b; x = S.x; building(b, x, 132, 5, '#9a6a52', fire=True, seed=6)
    shop(b, x, 62, 'ARTS AND CRAFTS', '#2a3a3a', awn=('#2a3a3a', '#34484a'), sign='#f6c860', glow=True, stuff=('neon',), size=2.6, out=5.4); label(b, 'BEER  PARLOR', x + 31, BL - 1.0, 9.6, 1.3, '#f6c860', glow=True)
    lights(b, (x + 3, BL - 1, 16.5), (x + 59, BL - 1, 16.5), 16, 1.6, ('#ffd76a',), .42)
    shop(b, x + 62, 36, 'BOOK CULTURE', '#2c5248', sign='#fbfaf4', stuff=('planters',)); shop(b, x + 98, 34, 'PIZZA', '#b3242e', sign='#f6d21c', glow=True)
    cx = x + 30; y = BL - 7; seat(b, cx - 6, y); seat(b, cx + 6, y); table2(b, cx, y - .4, top='#3a2a22'); mark('end_beer_j', cx - 6, y, 0); mark('end_beer_f', cx + 6, y, 0); mark('end_beer_t', cx, y - .4, 5.6); b.fx('glow', cx, y, 8, s=12, c=[1, .8, .5])
    for k in range(3): b.cyl(pk('#8a5a3a'), x + 50 + k * .1, BL - 3 - k * 3.4, 0, 1.5, 3.6, seg=12); b.torus(mt('#3a3a40'), x + 50, BL - 3 - k * 3.4, 1.2, 1.52, .12, 12, 4); b.torus(mt('#3a3a40'), x + 50, BL - 3 - k * 3.4, 2.6, 1.52, .12, 12, 4)     # kegs by the door
    S.notree.append((x, x + 64)); S.x = x + 132; building(b, S.x, 60, 6, '#8f4a38', fire=True, seed=9); S.x += 60; furniture(x + 110, 'mail'); furniture(x + 150, 'bin'); S.flush(); car_at(x + 84, YEL, taxi=True); lamp(x + 70)
    L = S.x; S.x = L; S.finish(cars=False, furn=False, x0=86, seat=3.0, cam=(86, -2, 21)); DATA['end'] = [round(x, 1), round(L, 1)]; DATA['kinds'] = ['beer']; DATA['dusk0'] = .12; DATA['dusk'] = .6
    light(bg='#f6b98a', bg2='#f9dcc0', sky='#ffe4c8', ground='#b8a08a', fill=.66, sun='#ffcf9a', key=1.1, from_=(-.42, -.8, .5), lamps=.25)
