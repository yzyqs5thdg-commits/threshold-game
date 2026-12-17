"""Riverside Drive, from 116th Street down to 34th, looking west over the park wall at the Hudson with the sun going down
behind New Jersey. This one is laid out from the 34th Street end (x = 0) up to 116th, because looking west puts uptown on
the right: the two of them start at the far end and walk leftwards. On the way down: the wall and its benches, cherry trees,
Sigel on his horse at 106th, the Firemen's Memorial at 100th, Joan of Arc at 93rd, the Soldiers' and Sailors' Monument at
89th, the Boat Basin at 79th, Eleanor Roosevelt at 72nd, the old railway transfer bridge and Pier I, then along the water
past the ship terminal, the aircraft carrier, the ferry pier and the glass hall, to three doors at 34th Street."""
from roomkit import *
from street import *
import street

WATER = -6.0
def build():
    S = Strip('Riverside Dr', seed=31); r = random.Random(5); MARBLE = st('#efe9da'); GRAN = st('#8f867c'); BRONZE = mt('#5a6a52')
    def post(name, ave='Riverside Dr'):                                                                                 # no side street comes in from the river: just the sign on its pole
        S.stops.append([round(S.x, 1), name]); bb = Build(); bb.cyl(mt('#5a6068'), 0, 0, 0, .28, 21, seg=6)
        for s, dz, rz in ((name, 19.2, 0), (ave, 17.2, PI / 2)):
            with bb.at(0, 0, dz, rz=rz): w2 = len(s) * 1.02 + 1.6; bb.box(pl('#1f7a4c'), w2 / 2 + .3, 0, 0, w2, .16, 1.9); label(bb, s, w2 / 2 + .3, -.1, .45, 1.25)
        bb.done('sign_r' + name.replace(' ', ''), (S.x, CURB + 2.2, 0)); S.keep.append((S.x - 6, S.x + 6))
    def wall(w, gap=None):                                                                                              # the park's stone wall, a pier every so often; gap = (from, to) left open for a terrace
        b = S.b; x = S.x
        for a, c in ([(0, w)] if not gap else [(0, gap[0]), (gap[1], w)]):
            if c - a < 1: continue
            b.box(GRAN, x + (a + c) / 2, BL + .9, 0, c - a, 1.8, 3.0); b.box(st('#a8a296'), x + (a + c) / 2, BL + .9, 3.0, c - a + .3, 2.4, .5, bev=.12, seg=1)
            for k in range(int((c - a) / 32) + 1): b.box(GRAN, x + a + 1.4 + k * 32, BL + .9, 0, 2.8, 2.8, 4.3); b.box(st('#a8a296'), x + a + 1.4 + k * 32, BL + .9, 4.3, 3.3, 3.3, .5)
    def bank(w, trees=True, cherry=False, deep=46):                                                                     # the park behind the wall: grass and big trees, then the river
        b = S.b; x = S.x; b.box(M('grass', '#6f9a4e'), x + w / 2, BL + 1.8 + deep / 2, -3, w, deep, 2.4)
        if trees:
            for k in range(int(w / 34)): tree(x + 12 + k * 34 + r.uniform(-5, 5), BL + 12 + r.uniform(0, 24), k % 2, ('#f6b8cc', '#f29ab8', '#ffd0dc') if cherry and k % 2 == 0 else ('#5a8a36', '#6a9a3e', '#4a7a30'), 1.0 if cherry and k % 2 == 0 else 1.35)
    def park(w, cherry=False, benches=True):
        wall(w); bank(w, cherry=cherry)
        if benches:
            for k in range(int(w / 50)): C('pbench', lambda bb: bench(bb, 0, 0, 0, 0, '#3f6048', 7), S.x + 22 + k * 50, BL - 2.2)
        S.x += w
    def rail(w, lawn=False):                                                                                            # down by the water: a railing and the river right behind it
        b = S.b; x = S.x; fence(b, [(x, BL), (x + w, BL)], 4, '#3a4a44', 1.6, 'iron'); b.box(GRAN, x + w / 2, BL + .6, -6.4, w, 1.2, 6.4)
        if lawn: b.box(M('grass', '#6f9a4e'), x + w / 2, BL + 16, -3, w, 28, 2.4); [tree(x + 12 + k * 26, BL + 12 + (k % 2) * 8, k % 2, ('#5a8a36', '#6a9a3e', '#4a7a30')) for k in range(int(w / 26))]
        S.x += w
    def terrace(w, deep=34):                                                                                            # a paved place let into the park for a monument
        b = S.b; x = S.x; wall(w, gap=(6, w - 6)); b.box(pv('#b0a8a0'), x + w / 2, BL + deep / 2, -.6, w - 12, deep, .6); bank(w, trees=False); b.box(GRAN, x + w / 2, BL + deep, 0, w - 12, 1.6, 2.6)
        for sx in (4, w - 4): tree(x + sx, BL + 22, 0, ('#5a8a36', '#6a9a3e', '#4a7a30'), 1.3)
        return x + w / 2
    def rider(b, m, sword=False):                                                                                       # a horse and whoever is on it, in bronze
        b.ball(m, 0, 0, 7.2, 2.5, sz=.82, sx=1.75, sub=2)
        for sx, sy, bend in ((-2.8, -.9, .5), (-2.8, .9, 0), (2.6, -.9, -1.2), (2.6, .9, 0)): b.tube(m, [(sx, sy, 6.2), (sx + bend * .5, sy, 3.2), (sx + bend, sy, .2)], .5, 6)
        b.tube(m, [(3.4, 0, 8), (5, 0, 10.6), (6.2, 0, 10.2)], 1.0, 6); b.ball(m, 6.6, 0, 9.9, 1.0, sx=1.5, sub=1); b.tube(m, [(-4, 0, 8), (-5.6, 0, 6.6), (-5.8, 0, 3.6)], .45, 5)
        b.lathe(m, .2, 0, 8.6, [(1.3, 0), (1.5, 1.6), (1.2, 3.6), (.5, 4.2)], 8); b.ball(m, .2, 0, 13.6, .95, sub=2); [b.tube(m, [(.2, sy * 1.2, 9.4), (1.0, sy * 1.5, 6.4)], .5, 5) for sy in (-1, 1)]
        if sword: b.tube(m, [(.4, -1.3, 12), (1.6, -1.6, 14.6)], .4, 5); b.tube(m, [(1.6, -1.6, 14.6), (2.6, -1.8, 20)], .14, 4)
        else: b.tube(m, [(.4, -1.3, 12), (2.2, -1.4, 10.4)], .4, 5); b.lathe(m, .2, 0, 14.3, [(1.5, 0), (1.5, .2), (.8, .5), (.7, 1.2), (0, 1.3)], 8)
    def boat(bb, sail=True):
        bb.poly(pl('#fbfaf4'), [(-5, -1.4), (3, -1.6), (6, 0), (3, 1.6), (-5, 1.4)], 0, 1.6); bb.box(pl('#27405a'), -.6, 0, 1.6, 4, 2, 1.2)
        if sail: bb.cyl(mt('#d9dce2'), .6, 0, 1.6, .14, 14, seg=5); bb.prism(pl('#fbfaf4'), [(.9, 3.6), (5.4, 3.6), (.9, 15)], -.05, .1)
    # ---- 34th Street: the three doors, then the glass hall
    S.notree.append((0, 132)); S.x = ending(S.b, 0); S.flush(); post('W 34 St', '12 Av')
    S.see('the glass hall', 170, 1.2); b = S.b; x = S.x; rail(170); S.x = x
    b.box(M('glassd', '#3f5a70'), x + 85, BL + 34, WATER, 160, 44, 50 - WATER); b.box(M('glassd', '#4f6f88'), x + 60, BL + 26, WATER, 46, 40, 72 - WATER)
    for k in range(17): b.box(mt('#d9dce2'), x + 5 + k * 10, BL + 11.8, 0, .5, .5, 50)
    for k in range(6): b.box(mt('#d9dce2'), x + 85, BL + 11.8, k * 10, 160, .5, .5)
    S.x = x + 170; S.flush(); rail(60, lawn=True); post('W 42 St', '12 Av')
    # ---- the ferry pier
    S.see('the ferry pier', 120); b = S.b; x = S.x; rail(120); S.x = x; b.box(pk('#8a7a68'), x + 40, BL + 60, WATER, 50, 120, 5.4 - WATER)
    b.box(pl('#e9e2d0'), x + 40, BL + 40, 0, 44, 50, 13); b.frustum(M('shingle', '#3f6a5a'), x + 40, BL + 40, 13, 46, 52, 7, 46, 6); b.box(pl('#27405a'), x + 40, BL + 14.6, 8, 30, .4, 4); label(b, 'PIER 83', x + 40, BL + 14.3, 9, 2.4)
    with b.at(x + 92, BL + 44, WATER): b.poly(pl('#fbfaf4'), [(-16, -6), (10, -6.5), (18, 0), (10, 6.5), (-16, 6)], 0, 5); b.box(pl('#fbfaf4'), -2, 0, 5, 24, 10, 4.6); b.box(DARK, -2, -5.1, 6.2, 22, .2, 2); b.box(pl('#fbfaf4'), -4, 0, 9.6, 14, 8, 3.6); b.box(DARK, -4, -4.1, 10.4, 12, .2, 1.6); b.cyl(pl('#d8362c'), -8, 0, 13.2, 1.6, 4, seg=10)
    S.x = x + 120; S.flush(); post('W 46 St', '12 Av')
    # ---- the aircraft carrier at her pier, jets parked on the deck
    S.see('the Intrepid', 240, 1.35); b = S.b; x = S.x; rail(240); S.x = x; grey = pl('#8a9098')
    with b.at(x + 120, BL + 58, WATER):
        b.poly(grey, [(-108, -13), (88, -13), (112, 0), (88, 13), (-108, 13)], 0, 17); b.poly(pl('#7a8088'), [(-112, -19), (96, -19), (114, -6), (114, 8), (96, 17), (-112, 17)], 17, 1.6); b.box(pl('#3a3f44'), 0, -13.2, 1, 190, .3, 2)
        b.box(grey, 10, -14, 18.6, 30, 8, 12); b.box(grey, 8, -14, 30.6, 16, 6, 7); b.cyl(mt('#5a6068'), 8, -14, 37.6, .5, 16, seg=6); b.box(mt('#5a6068'), 8, -14, 46, 9, .6, 3); b.ball(pl('#d9dce2'), 16, -14, 39, 2.4, sub=2)
        label(b, '11', -96, -13.4, 6, 7, '#d9dce2', 'LilitaOne-Regular')
        def jet(bb): bb.tube(pl('#5a6a7a'), [(-5, 0, 1.4), (4, 0, 1.4), (6.4, 0, 1.2)], .8, 6); bb.poly(pl('#5a6a7a'), [(-4, -4.6), (1.5, 0), (-4, 4.6), (-5, 0)], 1.2, .3); [bb.prism(pl('#5a6a7a'), [(-5.2, 1.6), (-3, 1.6), (-5.4, 4)], sy * 1.2, .2) for sy in (-1, 1)]; bb.ball(DARK, 2.6, 0, 2, .8, sx=1.8, sub=1)
        for k in range(6): C('jet', jet, x + 120 - 90 + k * 26, BL + 58 + (-4 if k % 2 else 5), WATER + 18.6, rz=.5 if k % 2 else -.4)
    S.x = x + 240; S.flush(); rail(50, lawn=True); post('W 50 St', '12 Av')
    # ---- the ship terminal: one white liner in
    S.see('the ship terminal', 200, 1.25); b = S.b; x = S.x; rail(200); S.x = x
    with b.at(x + 100, BL + 54, WATER):
        b.poly(pl('#fbfaf4'), [(-92, -12), (70, -12), (98, 0), (70, 12), (-92, 12)], 0, 15); b.box(pl('#27405a'), -10, -12.1, 1, 160, .3, 3)
        for k in range(5): w2 = 150 - k * 14; b.box(pl('#fbfaf4'), -14 + k * 2, 0, 15 + k * 5, w2, 22 - k * 1.6, 5); b.box(DARK, -14 + k * 2, -11.1 + k * .8, 16.6 + k * 5, w2 - 6, .2, 2)
        for k in range(8): b.ball(pl('#e8641c'), -64 + k * 15, -12.4, 16, 2.6, sz=.5, sy=.5, sub=1)
        b.lathe(pl('#d8362c'), -30, 0, 40, [(5, 0), (4.2, 9), (4.4, 10), (0, 10)], 12); b.lathe(pl('#27405a'), -30, 0, 46, [(4.5, 0), (4.3, 2.6)], 12)
    S.x = x + 200; S.flush(); rail(60); post('W 59 St', '12 Av'); rail(100, lawn=True); post('W 66 St', 'Riverside Blvd')
    # ---- Pier I running out into the river, and the old transfer bridge rusting in the water
    S.see('Pier I', 110); b = S.b; x = S.x; rail(110); S.x = x; b.box(pk('#9a8a74'), x + 55, BL + 150, WATER, 18, 300, 5.6 - WATER); fence(b, [(x + 46.4, BL + 2), (x + 46.4, BL + 298)], 3.6, '#3a4a44', 2.4, 'iron')
    for k in range(6): C('plamp', lambda bb: kit.lamp(bb, 0, 0, 0, h=11, col='#2c3a36'), x + 55, BL + 30 + k * 50)
    S.x = x + 110; S.see('the old transfer bridge', 100, 1.3); x = S.x; rail(100); S.x = x; rust = mt('#6a3f30')
    with b.at(x + 50, BL + 70, WATER):
        for sx in (-17, 17):
            for sy in (-8, 8): b.box(rust, sx, sy, 0, 1.6, 1.6, 54)
            for k in range(5): b.tube(rust, [(sx, -8, 4 + k * 10), (sx, 8, 14 + k * 10)], .5, 4); b.tube(rust, [(sx, 8, 4 + k * 10), (sx, -8, 14 + k * 10)], .5, 4)
        b.box(rust, 0, 0, 50, 38, 18, 6); [b.tube(rust, [(-17 + k * 6.8, -8.6, 50), (-13.6 + k * 6.8, -8.6, 56), (-10.2 + k * 6.8, -8.6, 50)], .45, 4) for k in range(5)]; b.box(pk('#5a4a3e'), 0, 0, 8, 30, 22, 1.6); [b.tube(rust, [(sx * 13, sy * 8, 9.6), (sx * 15, sy * 8, 50)], .3, 4) for sx in (-1, 1) for sy in (-1, 1)]
    S.x = x + 100; S.flush(); post('W 72 St')
    # ---- 72nd Street: Eleanor Roosevelt by her boulder at the foot of the park
    S.see('Eleanor Roosevelt', 70); cx = terrace(70); b = S.b
    with b.at(cx, BL + 16, 0): b.cyl(GRAN, 0, 0, 0, 9, .8, seg=20); b.ball(GRAN, 1.6, .8, .8, 3.4, sz=.8, sx=1.2, sub=2); b.lathe(BRONZE, -1.4, 0, .8, [(1.5, 0), (1.3, 5), (1.1, 7.6), (1.5, 9.4), (.5, 10.4)], 9); b.ball(BRONZE, -1.2, -.2, 11.9, 1.0, sub=2); b.tube(BRONZE, [(-.4, -.4, 9.6), (.4, -.9, 8), (-.8, -1.1, 10.6)], .4, 5)
    for k in range(10): a = k * TAU / 10; b.ball(lf(('#ee6f9c', '#f6d21c', '#fbfaf4')[k % 3]), cx + math.cos(a) * 12, BL + 16 + math.sin(a) * 8, .3, 1.5, sz=.7, sub=1)
    S.x += 70; S.flush(); park(120); post('W 79 St')
    # ---- the Boat Basin: the round arcade, and the boats at their moorings
    S.see('the Boat Basin', 150, 1.25); b = S.b; x = S.x; wall(150); b.box(M('grass', '#6f9a4e'), x + 75, BL + 14, -3, 150, 24, 2.4); S.x = x
    with b.at(x + 75, BL + 30, WATER):
        b.cyl(GRAN, 0, 0, 0, 20, 10 - WATER - 6, seg=24); [b.box(DARK, math.cos(a) * 19.6, math.sin(a) * 19.6, 3, 5, 1.2, 7, rot=a + PI / 2) for a in (PI + k * PI / 8 for k in range(1, 8))]; b.cyl(wa('#8fc8e0'), 0, 0, 10 - WATER - 6, 6, .3, seg=16); b.lathe(M('clear', '#eef8ff'), 0, 0, 10 - WATER - 6, [(.6, 0), (.2, 7)], 6)
    for k in range(3): b.box(pk('#9a8a74'), x + 20 + k * 52, BL + 100, WATER, 5, 110, 1.6)
    for k in range(14): C('boat%d' % (k % 2), lambda bb, s=k % 2 == 0: boat(bb, s), x + 12 + (k // 5) * 52 + (10 if k % 2 else -8) + 8, BL + 62 + (k % 5) * 20, WATER, rz=PI if k % 2 else 0)
    tree(x + 10, BL + 12, 0, s=1.3); tree(x + 138, BL + 14, 1, s=1.3); S.x = x + 150; S.flush(); park(130); post('W 86 St'); park(60); post('W 89 St')
    # ---- the Soldiers' and Sailors' Monument: a ring of columns on its hill
    S.see("the Soldiers' and Sailors' Monument", 110, 1.35); cx = terrace(110, deep=44); b = S.b
    with b.at(cx, BL + 22, 0):
        for k, (rr, hh) in enumerate(((17, 1.6), (15, 1.6), (13, 1.6))): b.cyl(MARBLE, 0, 0, k * 1.6, rr, hh, seg=28)
        b.cyl(MARBLE, 0, 0, 4.8, 9.6, 9, seg=24); b.cyl(st('#e2dccc'), 0, 0, 13.8, 7.4, 22, seg=20); [b.cyl(MARBLE, math.cos(a) * 9, math.sin(a) * 9, 13.8, .95, 21, seg=10) for a in (k * TAU / 12 for k in range(12))]
        b.cyl(MARBLE, 0, 0, 34.8, 10.6, 4.4, seg=24); b.lathe(MARBLE, 0, 0, 39.2, [(10, 0), (8.6, 2.4), (4.4, 5), (1.6, 6), (1.2, 8.4), (2.2, 9.2), (0, 11)], 20); b.box(DARK, 0, -9.7, 5.4, 3.4, .3, 7)
    for sx in (-1, 1): b.cyl(mt('#d9dce2'), cx + sx * 30, BL + 12, 0, .3, 40, seg=6); b.box(pl('#c8262c'), cx + sx * 30 + 3.4, BL + 12, 33, 6.4, .1, 4.4)
    S.x += 110; S.flush(); park(80); post('W 93 St')
    # ---- Joan of Arc, sword up
    S.see('Joan of Arc', 70, 1.2); cx = terrace(70); b = S.b
    with b.at(cx, BL + 14, 0): b.box(GRAN, 0, 0, 0, 22, 12, 1.4, bev=.3, seg=1); b.box(st('#b9a48a'), 0, 0, 1.4, 15, 7, 8.6, bev=.5, seg=1); b.box(st('#c9b89e'), 0, 0, 10, 16, 8, .8); [b.box(DARK, k * 4.6, -3.6, 3, 3, .2, 5) for k in (-1, 0, 1)]
    with b.at(cx, BL + 14, 10.8, s=1.25): rider(b, BRONZE, sword=True)
    S.x += 70; S.flush(); park(140, cherry=True); post('W 100 St')
    # ---- the Firemen's Memorial: the long stone, the bronze panel, the basin
    S.see("the Firemen's Memorial", 100, 1.2); cx = terrace(100, deep=40); b = S.b; pinkm = st('#d9c4b4')
    with b.at(cx, BL + 24, 0):
        b.box(pinkm, 0, 0, 0, 44, 12, 2.6, bev=.3, seg=1); b.box(pinkm, 0, 2, 2.6, 26, 6, 17, bev=.3, seg=1); b.box(pinkm, 0, 2, 19.6, 28, 7, 1.2); b.box(mt('#4a5a48'), 0, -1.2, 6, 19, .5, 9)
        for k in range(4): b.ball(mt('#5a6a52'), -6 + k * 4, -1.5, 9 + (k % 2), 1.6, sub=1)
        b.box(GRAN, 0, -9, 0, 20, 7, 1.6, bev=.3, seg=1); b.box(wa('#8fc8e0'), 0, -9, 1.6, 17.6, 5, .2)
        for sx in (-1, 1): b.ball(MARBLE, sx * 17, 1, 4.6, 2.6, sz=1.2, sub=2); b.ball(MARBLE, sx * 17, .4, 8.6, 1.2, sub=2); b.ball(MARBLE, sx * 14.6, .6, 4, 1.6, sub=1)
    steps(b, GRAN, cx, BL + 6, 0, 30, 2, rise=.5, run=1.6); S.x += 100; S.flush(); park(150); post('W 106 St')
    # ---- General Sigel on his horse at the top of the steps
    S.see('Franz Sigel', 70, 1.2); cx = terrace(70); b = S.b
    with b.at(cx, BL + 14, 0): b.box(GRAN, 0, 0, 0, 20, 11, 1.4, bev=.3, seg=1); b.box(st('#a8a296'), 0, 0, 1.4, 14, 6.4, 9.6, bev=.5, seg=1); b.box(st('#b9b3a6'), 0, 0, 11, 15, 7.4, .8)
    with b.at(cx, BL + 14, 11.8, rz=PI, s=1.25): rider(b, BRONZE)
    S.x += 70; S.flush(); park(160, cherry=True); post('W 110 St'); park(150, cherry=True); post('W 113 St'); park(120); post('W 116 St'); park(60)
    # ---- back up the Drive, beyond where they set out: the tomb's dome, the church tower, and the bridge far upriver
    b = S.b; x = S.x; wall(120); bank(120)
    with b.at(x + 150, BL + 40, 0): b.box(MARBLE, 0, 0, 0, 44, 44, 26); [b.cyl(MARBLE, -18 + k * 7.2, -23, 0, 1.6, 24, seg=8) for k in range(6)]; b.cyl(MARBLE, 0, 0, 26, 16, 16, seg=20); [b.cyl(MARBLE, math.cos(a) * 17, math.sin(a) * 17, 26, 1.2, 15, seg=6) for a in (k * TAU / 16 for k in range(16))]; b.lathe(MARBLE, 0, 0, 42, [(18, 0), (17, 3), (9, 12), (0, 16)], 20)
    S.b.done('far_tomb'); S.b = Build(); b = S.b; L = S.x
    with b.at(L + 330, 0, WATER):                                                                                       # the George Washington Bridge
        gb = pl('#8f8aa6')
        for y in (520, 1150): [b.box(gb, sx * 9, y, 0, 5, 9, 190) for sx in (-1, 1)]; [b.box(gb, 0, y, zz, 23, 9, 5) for zz in (60, 120, 185)]
        b.box(gb, 0, 840, 64, 16, 1300, 4)
        for sx in (-1, 1): b.tube(gb, [(sx * 9, 200, 70)] + [(sx * 9, 520 + (1150 - 520) * k / 12, 190 - 118 * (1 - (2 * k / 12 - 1) ** 2)) for k in range(13)] + [(sx * 9, 1480, 70)], 1.3, 5)
    # the river, and New Jersey on the far side
    b.box(wa('#7a8fb4'), L / 2, BL + 760, WATER - 2, L + 1400, 1520, 2); nj = random.Random(9)
    px = -700
    while px < L + 700: w = nj.uniform(120, 260); b.box(pl('#6a5f86'), px + w / 2, 1560, WATER, w + 4, 60, nj.uniform(48, 86)); px += w
    px = -500
    while px < 1100: w = nj.uniform(14, 30); b.box(pl(nj.choice(('#7a6f9a', '#8a7fa6', '#6a6490'))), px + w / 2, 1530, WATER, w, 20, nj.uniform(70, 230) * (1 - abs(px - 200) / 1700)); px += w + nj.uniform(2, 30)
    b.done('far_river'); S.b = Build()
    for k in range(9): C('boat0', lambda bb: boat(bb, True), 240 + k * 330 + r.uniform(-60, 60), BL + r.uniform(240, 700), WATER, rz=r.uniform(-.4, .4), s=1.6)
    ground(S.b, -60, L + 180, pave='#b3ada6'); S.b.done('ground'); S.x = L
    S.finish(dir=-1, x0=round(L - 16, 1), cam=(L - 40, -2, 21))
    DATA['end'] = [0.0, 132.0]; DATA['sunset'] = dict(x=0, hi=40, lo=5, water=WATER); DATA['dusk0'] = .2; DATA['dusk'] = .8
    light(bg='#f6b98a', bg2='#f9dcc0', sky='#ffe4c8', ground='#b8a08a', fill=.7, sun='#ffcf9a', key=1.0, from_=(0, .9, .34), lamps=.25)
