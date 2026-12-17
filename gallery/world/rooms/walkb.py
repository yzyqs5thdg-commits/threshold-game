"""Broadway, from 116th Street down to 34th, as the two of them walk it at sunset: the Columbia gates and the subway stair,
Tom's on the corner of 112th, Straus Park, the glass station at 96th and Symphony Space, Zabar's, Fairway's fruit and the Beacon
and the Ansonia, the old station house at 72nd and Gray's Papaya, Lincoln Center's arches and fountain, Columbus Circle,
Times Square, Macy's with the Empire State behind it. Then three doors: frozen yogurt, a wine bar, dumplings."""
from roomkit import *
from street import *
import street

def build():
    kit.COPIES.clear(); begin(1500, 60, 60); random.seed(116); rnd = random.Random(7); stops = []; S = dict(x=0.0, n=0); b = Build(); keep = []
    BRICKS = ('#a8553f', '#8f4a38', '#b86a4a', '#9a6a52', '#c9a67e', '#7a4a3a', '#b9a48a')
    def flush():
        nonlocal b
        b.done('blk%d' % S['n']); S['n'] += 1; b = Build()
    def cross(name):
        stops.append([round(S['x'] + 15, 1), name]); far_city(b, S['x'], 30, seed=len(stops)); S['x'] = crossing(b, S['x'], 30, name, 'Broadway'); keep.append((S['x'] - 34, S['x'] + 4)); flush()
    def shops(w, floors, names, wall=None, **k):
        x = S['x']; building(b, x, w, floors, wall or rnd.choice(BRICKS), fire=k.pop('fire', rnd.random() < .45), seed=int(x), **k); n = len(names)
        for i, a in enumerate(names): shop(b, x + i * w / n, w / n, **a)
        S['x'] += w
    def apt(w, floors=6, wall='#c9b8a0', kind='stone', canopy='#2c5248', name=None):
        x = S['x']; building(b, x, w, floors, wall, kind=kind, trim='#efe6d2', bay=10.5, base=shade(wall, .9), seed=int(x)); entrance(b, x + w / 2 - 8, 16, canopy, name); ground_windows(b, x + 1, w / 2 - 10, wall, '#efe6d2'); ground_windows(b, x + w / 2 + 9, w / 2 - 10, wall, '#efe6d2'); S['x'] += w
    A = lambda name, col, **k: dict(name=name, col=col, **k); sights = []; notree = []
    def see(name, w, zoom=1, dx=0): sights.append([round(S['x'] + dx + w / 2, 1), name, zoom, round(w / 2 + 12)]); notree.append((S['x'] + dx - 3, S['x'] + dx + w + 3))
    street.far_city(b, -40, 40, seed=99)
    # ---- 116th: the gates of Columbia, College Walk going in, Low Library's dome beyond; the subway stair
    stops.append([8, 'W 116 St']); x = S['x']; see('the Columbia gates', 74, 1.5)
    b.box(M('grass', '#6f9a4e'), x + 36, BL + 34, -.58, 72, 68, .6); b.box(pv('#a8604a'), x + 36, BL + 30, -.56, 16, 60, .6)
    for sx in (-1, 1):
        px = x + 36 + sx * 11; b.box(st('#e2d8c2'), px, BL, 0, 5, 5, 21, bev=.3, seg=1); b.box(st('#efe6d2'), px, BL, 21, 6, 6, 1.4, bev=.2, seg=1); b.lathe(mt('#3a5a4a'), px, BL, 22.4, [(1.2, 0), (1.6, 1.6), (1.0, 3.4), (.3, 4.4), (0, 5)], 8); b.ball(gw('#ffe9a6'), px, BL, 24.6, .9, sub=1)
        fence(b, [(px + sx * 2.5, BL), (px + sx * 22, BL)], 11, '#26282c', 1.4, 'iron'); b.box(st('#e2d8c2'), px + sx * 12, BL, 0, 21, 1.6, 3)
        for k in range(8): b.tube(mt('#26282c'), [(px - sx * 2.5 - sx * k * .1, BL - .1 - k * 1.05, 0), (px - sx * 2.5 - sx * k * .1, BL - .1 - k * 1.05, 14 - k * .3)], .1, 4)       # the gate, standing open
        tree(x + 36 + sx * 24, BL + 16, 1); tree(x + 36 + sx * 22, BL + 40, 0)
    with b.at(x + 36, BL + 62, 0):                                                                                      # Low Library
        for k in range(8): b.box(st('#d9cfb8'), 0, -14 + k * 1.6, k * .9, 60 - k * 2, 1.7, .9)
        b.box(st('#e2d8c2'), 0, 8, 7, 46, 20, 22)
        for k in range(10): b.cyl(st('#efe6d2'), -18 + k * 4, -3.4, 7, .95, 17, seg=10)
        b.box(st('#efe6d2'), 0, -3, 24, 44, 5, 3.4); b.lathe(st('#d9d2c4'), 0, 8, 29, [(15, 0), (15, 2), (13.4, 6), (9.5, 10.5), (4.4, 13), (0, 13.6)], 20); b.box(st('#e2d8c2'), 0, 8, 26, 34, 18, 3)
    label(b, 'COLUMBIA UNIVERSITY', x + 36 - 23.5, BL - .86, 4.2, 1.0, '#3a3a40') if False else None
    S['x'] = x + 74; subway(b, x + 82, '116 St  Columbia University'); S['x'] += 22
    shops(54, 5, [A('BOOKS', '#27405a', awn=('#27405a', '#f6ecd6'), stuff=('planters',)), A('BAGELS', '#b9742a', sign='#fbfaf4', awn=('#e9b44c', '#fbfaf4'))])
    cross('W 114 St')
    apt(60, 7, '#b9a48a', name='THE  ALLERTON'); shops(40, 5, [A('DELI  GROCERY', '#2c5248', awn=('#2f8a4c', '#fbfaf4'), stuff=('fruit',)), A('LAUNDROMAT', '#3f6fd0', stuff=('neon',))])
    cross('W 112 St')
    # ---- Tom's Restaurant, on its corner
    see("Tom's Restaurant", 56); x = S['x']; building(b, x, 56, 5, '#c9b08a', trim='#efe6d2', seed=5); b.box(pl('#8a2a26'), x + 28, BL - .2, 0, 55.6, .5, F0 - 1.2); b.box(DARK, x + 22, BL - .5, 3.4, 36, .2, 9); b.box(pl('#e9e2d0'), x + 28, BL - .7, 13.2, 56.4, .8, 4.6, bev=.15, seg=1)
    b.text(pl('#e0282c'), "TOM'S RESTAURANT", x + 28, BL - 1.2, 14.0, 3.4, .3, font='LilitaOne-Regular'); b.box(pl('#3a2a22'), x + 48, BL - .5, 0, 5, .4, 12.4); b.box(DARK, x + 48, BL - .75, 4.4, 3.2, .1, 7); cafe_set(b, x + 10, BL - 4.4); cafe_set(b, x + 30, BL - 4.4)
    for k in range(5): b.box(bu('#ffd76a'), x + 6 + k * 8, BL - .9, 12.2, 3, .1, .5)
    S['x'] = x + 56; shops(38, 5, [A('PIZZA', '#b3242e', sign='#f6d21c', glow=True, awn=('#b3242e', '#fbfaf4')), A('FLOWERS', '#3f6048', stuff=('flowers',))])
    cross('W 110 St')
    apt(64, 8, '#d2c4aa', canopy='#7a2a26'); shops(46, 6, [A('WINE  SPIRITS', '#5a2638', sign='#e9b44c', glow=True), A('COFFEE', '#3a2a22', awn=('#3a2a22', '#c9a67e'), stuff=('tables',))])
    cross('W 107 St')
    # ---- Straus Park: a triangle of trees with a bronze figure lying beside her pool
    see('Straus Park', 60); x = S['x']; b.box(M('grass', '#6f9a4e'), x + 30, BL + 12, -.58, 60, 44, .62); fence(b, [(x + 1, BL - 1), (x + 59, BL - 1)], 4.6, '#26282c', 1.3, 'iron')
    b.box(st('#b9b2a6'), x + 30, BL + 9, 0, 22, 8, 2.4, bev=.3, seg=1); b.box(wa('#7ab8c8'), x + 30, BL + 4, 0, 18, 5, .5); b.box(st('#c9c2b6'), x + 30, BL + 12, 2.4, 16, 3, 7, bev=.3, seg=1)
    bz = mt('#5a6a52'); b.ball(bz, x + 27, BL + 8.4, 3.6, 2.6, sz=.5, sx=2.2); b.ball(bz, x + 33.6, BL + 8.6, 5, 1.3, sub=2); b.tube(bz, [(x + 31.6, BL + 8.4, 4), (x + 33, BL + 7.6, 2.8)], .5, 6)
    for k, v in ((8, 1), (50, 0), (30, 1)): tree(x + k, BL + 20 + (k % 3) * 3, v, ('#5a8a36', '#6a9a3e', '#4a7a30'))
    furniture(x + 12, 'bench'); furniture(x + 46, 'bench'); S['x'] = x + 60
    cross('W 106 St'); shops(52, 6, [A('DINER', '#2a5a8a', sign='#fbfaf4', glow=True, stuff=('tables',)), A('PHARMACY', '#2c8a5a')]); apt(58, 9, '#bfae94', canopy='#27405a')
    cross('W 96 St')
    # ---- the glass station house at 96th, and Symphony Space's marquee
    see('96th Street station', 42); x = S['x']
    with b.at(x + 20, BL - 2, 0):
        b.box(st('#8a8f96'), 0, 0, 0, 34, 12, 1.2); [b.cyl(mt('#d9dce2'), sx * 16, sy * 5, 1.2, .4, 15, seg=6) for sx in (-1, 0, 1) for sy in (-1, 1)]
        b.box(cl('#bfe0ee'), 0, -5, 1.2, 32, .2, 14); b.box(cl('#bfe0ee'), 0, 5, 1.2, 32, .2, 14)
        b.raw(mt('#d9dce2'), [(sx * 18, sy * 6.6, 16.2 + (2.6 if sy == 0 else 0)) for sx in (-1, 1) for sy in (-1, 0, 1)], [(0, 1, 4, 3), (1, 2, 5, 4)])
        b.box(pl('#17161a'), 0, -5.2, 11.5, 20, .2, 3); label(b, '96 Street', -3.4, -5.34, 12.3, 1.7)
        for k, (c, t) in enumerate((('#d8362c', '1'), ('#d8362c', '2'), ('#d8362c', '3'))): b.cyl(pl(c), 5.2 + k * 2.4, -5.3, 12.2, 1.0, .12, seg=14) if False else b.ball(pl(c), 5.2 + k * 2.4, -5.3, 13, 1.0, sz=1, sy=.12, sub=2); label(b, t, 5.2 + k * 2.4, -5.46, 12.4, 1.3)
    S['x'] = x + 42; see('Symphony Space', 50); x = S['x']; building(b, x, 50, 3, '#e9e2d0', kind='stucco', top='parapet', seed=9); b.box(pl('#17161a'), x + 25, BL - 4, 14, 44, 8, 4.4, bev=.2, seg=1); b.box(pl('#fbfaf4'), x + 25, BL - 8.05, 14.7, 42, .1, 3)
    label(b, 'SYMPHONY SPACE', x + 25, BL - 8.12, 15.5, 2.0, '#17161a', 'LilitaOne-Regular')
    for k in range(20): b.ball(bu('#ffe9a6'), x + 4.5 + k * 2.16, BL - 8.1, 14.25, .32, sub=1); b.ball(bu('#ffe9a6'), x + 4.5 + k * 2.16, BL - 8.1, 18.1, .32, sub=1)
    b.box(DARK, x + 25, BL - .4, 1, 30, .2, 11); [b.box(mt(GOLD), x + 12 + k * 6.5, BL - .5, 1, .3, .2, 11) for k in range(5)]; S['x'] += 50
    cross('W 95 St'); shops(60, 6, [A('BAKERY', '#e9c8a0', sign='#5a3a2a', awn=('#f6a8c4', '#fbfaf4')), A('HARDWARE', '#b3242e'), A('NAILS', '#b98ae0', stuff=('neon',))]); apt(54, 8, '#c4b49a', canopy='#2c5248')
    cross('W 86 St'); shops(48, 5, [A('BOOKSTORE', '#2c5248', sign='#e9b44c', stuff=('planters',)), A('BANK', '#27405a')])
    cross('W 81 St')
    # ---- Zabar's: the orange name, the half-timbered gables over it
    see("Zabar's", 70, 1.35); x = S['x']; building(b, x, 70, 3, '#f1e9d8', kind='stucco', trim='#4a3a2e', frame='#4a3a2e', top=None, seed=4, bay=8.6); H = F0 + 3 * FL + 2.5
    for k in range(5):
        gx = x + 7 + k * 14; b.prism(sc('#f1e9d8'), [(gx - 7, H), (gx + 7, H), (gx, H + 11)], BL, 6); b.tube(pk('#4a3a2e'), [(gx - 7, BL - .2, H), (gx, BL - .2, H + 11), (gx + 7, BL - .2, H)], .5, 4); b.tube(pk('#4a3a2e'), [(gx, BL - .2, H), (gx, BL - .2, H + 11)], .4, 4)
    for k in range(9): b.box(pk('#4a3a2e'), x + 3.5 + k * 7.9, BL - .2, F0, .8, .4, 3 * FL + 2.5)
    b.box(pl('#fbfaf4'), x + 35, BL - .3, 0, 69.6, .6, F0 - 1.2); b.box(DARK, x + 30, BL - .65, 3, 46, .2, 9.6); b.box(pl('#fbfaf4'), x + 35, BL - .8, 13, 69, .7, 6); b.text(pl('#e8641c'), "ZABAR'S", x + 35, BL - 1.3, 14.2, 4.6, .3)
    awning(b, x + 30, 12.8, 48, y=BL - .7, out=4.6, drop=2.2, cols=('#e8641c', '#fbfaf4'), val=1.1); b.box(pl('#e8641c'), x + 62, BL - .6, 0, 5.4, .4, 12.4); b.box(DARK, x + 62, BL - .85, 4.4, 3.4, .1, 7); S['x'] = x + 70
    cross('W 80 St'); apt(66, 10, '#cdbfa6', canopy='#3a2a22', name='THE  APTHORP'); shops(40, 5, [A('SHOES', '#3a3a44'), A('JUICE', '#86bd5c', sign='#fbfaf4', stuff=('fruit',))])
    cross('W 75 St')
    # ---- Fairway's fruit out on the pavement; the Beacon's marquee; the Ansonia with its turret
    see('Fairway', 62); shops(62, 5, [A('FAIRWAY', '#2f8a4c', sign='#fbfaf4', awn=('#2f8a4c', '#f6d21c'), stuff=('fruit',), size=2.8)], '#9a6a52')
    see('the Beacon Theatre', 44); x = S['x']; building(b, x, 44, 4, '#d9c8a8', kind='stone', seed=8); b.box(pl('#17161a'), x + 22, BL - 4.5, 13.6, 38, 9, 4.8, bev=.2, seg=1); b.box(pl('#fbfaf4'), x + 22, BL - 9.05, 14.4, 36, .1, 3.2); label(b, 'BEACON THEATRE', x + 22, BL - 9.12, 15.2, 2.1, '#17161a', 'LilitaOne-Regular')
    for k in range(18): b.ball(bu('#ffd76a'), x + 4.2 + k * 2.1, BL - 9.1, 13.9, .34, sub=1); b.ball(bu('#ffd76a'), x + 4.2 + k * 2.1, BL - 9.1, 18.1, .34, sub=1)
    b.box(pl('#8a1a2a'), x + 4, BL - 2.2, 22, 3.4, 4.2, 38, bev=.3, seg=1)
    for k, ch in enumerate('BEACON'): b.text(bu('#ffd76a'), ch, x + 4, BL - 4.4, 54 - k * 5.6, 4.0, .2, font='LilitaOne-Regular')
    b.box(DARK, x + 22, BL - .4, 1, 30, .2, 11); [b.box(mt(GOLD), x + 9 + k * 6.5, BL - .5, 1, .3, .2, 11) for k in range(5)]; S['x'] += 44
    see('the Ansonia', 80, 1.6); x = S['x']; H = building(b, x, 74, 9, '#e6dcc4', kind='stone', trim='#f4eddc', bay=9.4, arch=True, seed=2, top=None); b.frustum(M('shingle', '#4a5058'), x + 37, BL + 8, H, 76, 17, 15, 66, 9); entrance(b, x + 29, 16, None)
    ground_windows(b, x + 1, 26, '#e6dcc4', '#f4eddc', grille=False); ground_windows(b, x + 46, 26, '#e6dcc4', '#f4eddc', grille=False)
    with b.at(x + 72, BL - 1, 0): b.cyl(st('#e6dcc4'), 0, 0, 0, 7.4, H + 6, seg=14); b.lathe(M('shingle', '#4a5058'), 0, 0, H + 6, [(8, 0), (7.6, 4), (5.4, 11), (2, 16), (.5, 18), (0, 22)], 14); b.ball(mt(GOLD), 0, 0, H + 28.4, .8, sub=1)
    for f in range(9): b.box(st('#f4eddc'), x + 37, BL - 1.2, F0 + f * FL + 1.2, 60, 1.8, .7) if f % 3 == 2 else None
    S['x'] = x + 80
    cross('W 73 St')
    # ---- 72nd: the old station house in its square, and Gray's Papaya on the corner
    see('72nd Street station', 46); x = S['x']; b.box(pv('#b0a8a0'), x + 22, BL + 14, -.58, 44, 40, .62)
    with b.at(x + 22, BL + 4, 0):
        b.box(br('#c9a67e'), 0, 0, 0, 30, 14, 16); b.box(st('#efe6d2'), 0, -7.2, 0, 31, .8, 3); [b.box(st('#efe6d2'), sx * 15, -7.2, 0, 1.6, 1, 17) for sx in (-1, 0, 1)]
        for sx in (-1, 1): b.prism(br('#c9a67e'), [(sx * 14 - 6, 16), (sx * 14 + 6, 16), (sx * 14 + 4, 20), (sx * 14 + 2, 21), (sx * 14, 25), (sx * 14 - 2, 21), (sx * 14 - 4, 20)] if sx < 0 else [(8, 16), (20, 16), (18, 20), (16, 21), (14, 25), (12, 21), (10, 20)], -7, 14)
        b.frustum(M('shingle', '#6a5a4a'), 0, 0, 16, 31, 15, 7, 31, 1); b.box(DARK, -7.5, -7.3, 3.4, 9, .2, 8); b.box(DARK, 7.5, -7.3, 3.4, 9, .2, 8); b.box(pl('#17161a'), 0, -7.5, 12.4, 16, .2, 2.4); label(b, '72 Street', 0, -7.64, 13.0, 1.5)
    tree(x + 4, BL + 6, 0); tree(x + 41, BL + 9, 1); furniture(x + 8, 'bench'); S['x'] = x + 46
    see("Gray's Papaya", 46); x = S['x']; building(b, x, 46, 4, '#e9e2d0', kind='stucco', seed=6); b.box(pl('#fbfaf4'), x + 23, BL - .3, 0, 45.6, .6, F0 - 1.2); b.box(DARK, x + 20, BL - .65, 4.4, 34, .2, 8.2); b.box(pl('#f6d21c'), x + 23, BL - .8, 12.8, 45, .7, 5.2)
    b.text(pl('#d2261c'), "GRAY'S PAPAYA", x + 23, BL - 1.3, 14.0, 3.0, .3); [b.box(pl(c), x + 4 + k * 5.6, BL - .9, 3.2, 5, .1, 1.0) for k, c in enumerate(('#d2261c', '#f6d21c', '#2f8a4c', '#d2261c', '#f6d21c', '#2f8a4c', '#d2261c'))]; S['x'] += 46
    cross('W 72 St'); apt(56, 9, '#c9b8a0', canopy='#27405a'); shops(44, 5, [A('GELATO', '#f6ecd6', sign='#d2463a', awn=('#6cc4b8', '#fbfaf4'), stuff=('tables',)), A('CLEANERS', '#3f6fd0')])
    cross('W 66 St')
    # ---- Lincoln Center: the fountain in the plaza, the opera house's five arches behind it
    see('Lincoln Center', 120, 1.5); x = S['x']; b.box(st('#e9e4d8'), x + 60, BL + 30, -.58, 120, 64, .62)
    with b.at(x + 60, BL + 14, 0):
        b.cyl(st('#3a3a40'), 0, 0, 0, 12, 1.6, seg=28); b.cyl(wa('#8fc8e0'), 0, 0, 1.6, 11, .2, seg=28)
        for k in range(14): a = k * TAU / 14; b.lathe(M('clear', '#eef8ff'), math.cos(a) * 6, math.sin(a) * 6, 1.6, [(.5, 0), (.34, 6), (.1, 11 + 3 * (k % 2))], 6)
        b.lathe(M('clear', '#eef8ff'), 0, 0, 1.6, [(1.2, 0), (.8, 10), (.2, 19)], 8); b.fx('glow', 0, 0, 8, s=22, c=[.9, .95, 1])
    with b.at(x + 60, BL + 46, 0):
        b.box(M('lit', '#ffd9a0'), 0, 3, 0, 84, 1, 52); b.box(st('#efe9da'), 0, 0, 52, 92, 8, 5)
        for k in range(6): b.box(st('#efe9da'), -42 + k * 16.8, 0, 0, 3, 5, 52)
        for k in range(5):
            cx = -33.6 + k * 16.8; b.prism(st('#efe9da'), [(cx - 7, 52), (cx - 7, 44)] + [(cx - 7 * math.cos(a), 44 + 7 * math.sin(a)) for a in (i * PI / 10 for i in range(1, 10))] + [(cx + 7, 44), (cx + 7, 52)], -2.4, 5); b.ball(bu('#fff0c8'), cx, 1.6, 30, 2.2, sub=2); b.fx('glow', cx, 0, 30, s=16)
            for z in (14, 28): b.box(mt('#b9a47a'), cx, 2.2, z, 13.6, .4, .6)
    for sx in (-1, 1): b.box(st('#e2dccc'), x + 60 + sx * 52, BL + 30, 0, 14, 40, 44); [b.box(st('#efe9da'), x + 60 + sx * 44.6, BL + 13 + k * 6, 0, 1.6, 1.6, 44) for k in range(6)]
    S['x'] = x + 120
    cross('W 62 St'); shops(50, 6, [A('MUSIC', '#27405a', sign='#e9b44c'), A('CAFE', '#7a4a3a', awn=('#7a2a26', '#f6ecd6'), stuff=('tables',))], '#b9a48a')
    cross('W 60 St')
    # ---- Columbus Circle: the column in its fountain, the glass towers, the steel globe
    see('Columbus Circle', 100, 1.6); x = S['x']; b.box(st('#d9d4c8'), x + 50, BL + 26, -.58, 100, 56, .62)
    with b.at(x + 50, BL + 16, 0):
        b.cyl(st('#c9c2b4'), 0, 0, 0, 16, 1.4, seg=30); b.cyl(wa('#8fc8e0'), 0, 0, 1.4, 14.6, .2, seg=30); b.cyl(st('#d9d2c4'), 0, 0, 1.4, 6, 4, seg=16); b.box(st('#e2dccc'), 0, 0, 5.4, 6.4, 6.4, 9, bev=.3, seg=1)
        b.cyl(st('#e9e4d8'), 0, 0, 14.4, 1.7, 44, seg=12); [b.box(mt('#7a8a72'), sx * 2.6, 0, 26 + k * 9, 2.4, .8, 1) for k in range(3) for sx in (-1, 1)]; b.cyl(st('#e2dccc'), 0, 0, 58.4, 2.6, 2, seg=12); b.lathe(st('#f4f0e6'), 0, 0, 60.4, [(1.5, 0), (1.3, 5), (.9, 8.4), (0, 8.6)], 8); b.ball(st('#f4f0e6'), 0, 0, 70.2, 1.3, sub=2)
        for k in range(16): a = k * TAU / 16; b.lathe(M('clear', '#eef8ff'), math.cos(a) * 11, math.sin(a) * 11, 1.4, [(.4, 0), (.1, 6)], 5)
    for sx, c in ((-1, '#5a7a9a'), (1, '#4f6f90')): b.box(M('glassd', c), x + 50 + sx * 26, BL + 50, 0, 34, 14, 210); b.box(M('glassd', shade(c, 1.15)), x + 50 + sx * 26, BL + 44, 0, 44, 6, 46)
    with b.at(x + 90, BL + 8, 0): b.cyl(mt('#b9bec6'), 0, 0, 0, 1.4, 5, seg=10); [b.torus(mt('#d9dce2'), 0, 0, 13, 8 * math.cos(la), .22, 20, 4) if False else None for la in (0,)]
    with b.at(x + 90, BL + 8, 13):                                                                                      # the globe
        for la in (-1.0, -.5, 0, .5, 1.0): b.torus(mt('#d9dce2'), 0, 0, 8 * math.sin(la), 8 * math.cos(la), .2, 22, 4)
        for k in range(6):
            with b.at(0, 0, 0, rz=k * PI / 6, rx=PI / 2): b.torus(mt('#d9dce2'), 0, 0, 0, 8, .2, 22, 4)
    S['x'] = x + 100
    cross('W 57 St'); shops(56, 7, [A('DELI', '#b3242e', sign='#fbfaf4', glow=True, stuff=('fruit',)), A('TICKETS', '#27405a', sign='#f6d21c', glow=True)], '#8f4a38'); apt(50, 10, '#bfae94', canopy='#7a2a26')
    cross('W 47 St')
    # ---- Times Square: the red steps, the signs one above another, the tower with the ball on top
    see('Times Square', 120, 1.7); x = S['x']; b.box(pv('#a8a29c'), x + 60, BL + 20, -.58, 120, 44, .62)
    for k in range(9): b.box(M('lit', '#e8362c'), x + 24, BL + 6 + k * 2.2, k * 1.5, 34, 2.2, 1.5)
    b.box(M('glassd', '#7a2a2a'), x + 24, BL + 27, 0, 34, 2, 14.5); b.fx('glow', x + 24, BL + 10, 8, s=30, c=[1, .3, .25])
    r2 = random.Random(42)
    for i, (bx, bw, bh) in enumerate(((52, 26, 150), (82, 30, 190), (2, 20, 120), (108, 22, 170))):
        b.box(M('glassd', '#3a4a6a'), x + bx + bw / 2, BL + 36, 0, bw, 14, bh); z = 18
        while z < bh - 20:
            h = r2.uniform(14, 26); c = r2.choice(('#ff5a8a', '#4ac8ff', '#ffd24a', '#7ae08a', '#b98aff', '#ff8a3a', '#fbfaf4')); b.box(M('lit', c), x + bx + bw / 2, BL + 28.6, z, bw - 2, .6, h)
            if r2.random() < .6: b.ball(M('lit', r2.choice(('#fbfaf4', '#17161a', '#ffd24a'))), x + bx + bw / 2, BL + 28.2, z + h / 2, min(bw, h) * .28, sy=.05, sub=2)
            else: [b.box(M('lit', '#fbfaf4'), x + bx + bw / 2, BL + 28.2, z + h * (.3 + .2 * q), bw * (.7 - .2 * q), .1, h * .08) for q in range(3)]
            z += h + 2
    with b.at(x + 67, BL + 30, 150): b.cyl(mt('#b9bec6'), 0, 0, 0, .5, 24, seg=6); b.ball(M('lit', '#fff0c8'), 0, 0, 12, 3.4, sub=3); b.fx('glow', 0, 0, 12, s=20)
    b.fx('glow', x + 60, BL + 20, 60, s=90, c=[1, .7, .9]); S['x'] = x + 120
    cross('W 42 St'); shops(54, 8, [A('PIZZA  SLICES', '#b3242e', sign='#f6d21c', glow=True), A('SOUVENIRS', '#3f6fd0', sign='#fbfaf4', glow=True)], '#7a4a3a'); shops(44, 6, [A('FABRICS', '#6a3a7a'), A('BUTTONS  TRIM', '#2c5248')], '#b86a4a', fire=True)
    cross('W 35 St')
    # ---- Herald Square: Macy's and its red star, the Empire State Building beyond
    see("Herald Square", 104, 1.5); x = S['x']; H = building(b, x, 104, 7, '#b0705a', trim='#e6dcc8', bay=9, seed=11); b.box(st('#e6dcc8'), x + 52, BL - .3, 0, 103.6, .6, F0 - 1.2)
    for k in range(6): b.box(DARK, x + 9 + k * 17.2, BL - .65, 2.6, 13, .2, 10.6); awning(b, x + 9 + k * 17.2, 14.6, 14, y=BL - .7, out=3.6, drop=1.6, cols=('#c8262c', '#c8262c'), val=.9)
    b.box(pl('#c8262c'), x + 52, BL - 1.4, 21, 52, 1.4, 19, bev=.3, seg=1); b.text(pl('#fbfaf4'), "macy's", x + 58, BL - 2.3, 26, 9, .3)
    star = [(math.sin(i * PI / 5) * (5.6 if i % 2 == 0 else 2.3), math.cos(i * PI / 5) * (5.6 if i % 2 == 0 else 2.3)) for i in range(10)]; b.prism(pl('#fbfaf4'), [(x + 33 + px, 30.5 + pz) for px, pz in star], BL - 2.3, .3)
    with b.at(x + 150, BL + 120, 0):                                                                                    # the Empire State Building, pale with distance
        for w2, h2, z2 in ((44, 170, 0), (34, 60, 170), (24, 40, 230), (14, 24, 270), (6, 18, 294)): b.box(pl('#c9b8c4'), 0, 0, z2, w2, w2 * .7, h2)
        b.cyl(pl('#d9c8d0'), 0, 0, 312, 1.2, 40, r2=.2, seg=6); b.ball(M('lit', '#fff0c8'), 0, 0, 300, 3, sub=1)
    S['x'] = x + 104
    cross('W 34 St'); notree.append((S['x'], S['x'] + 132)); S['x'] = ending(b, S['x']); far_city(b, S['x'], 60, seed=5); flush(); ground(b, -60, S['x'] + 60); b.done('ground')
    # ---- the pavement's furniture, all the way down
    L = S['x']; clear = lambda px: not any(a < px < c for a, c in keep); r3 = random.Random(3)
    for px in range(20, int(L) - 10, 46):
        if clear(px) and not any(a < px < c for a, c in notree): tree(px + r3.uniform(-4, 4), v=(px // 46) % 2)
    for px in range(44, int(L) - 10, 92):
        if clear(px): lamp(px)
    for i, px in enumerate(range(70, int(L) - 150, 61)):
        if clear(px) and clear(px + 16) and clear(px - 16):
            if i % 3 != 2: car_at(px + r3.uniform(-6, 6), YEL if i % 4 == 0 else r3.choice(('#d8d4cc', '#3a3a44', '#8a2a26', '#2a4a7a', '#5a7a5a')), taxi=i % 4 == 0, van=i % 5 == 3 and i % 4 != 0)
            furniture(px + 24, ('hydrant', 'mail', 'bin', 'bikes', 'bin', 'cart')[i % 6])
    DATA['size'] = [round(L, 1), 60, 60]; DATA['stops'] = stops; DATA['sights'] = sights; DATA['len'] = round(L, 1); DATA['walk'] = dict(y=-2.0, h=13.5, dir=1, x0=14); DATA['gather'] = 150
    camera((40, -2, 21), ph=1.43, w=100, h=56, lim={'d': [.5, 1.6], 'th': .22, 'ph': [1.2, 1.5]})
    light(bg='#f6b98a', bg2='#f9dcc0', sky='#ffe4c8', ground='#b8a08a', fill=.66, sun='#ffcf9a', key=1.1, from_=(-.42, -.8, .5), lamps=.25)
