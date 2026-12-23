"""Everything on the map that is not one of the seventeen places: houses and their gardens, trees, the lighthouse,
the pier and the ferry, lamps and signposts along the roads, the beach, and the things that move about on their
own (a taxi, an ice-cream van, a windmill, a balloon, a plane, buoys, a whale)."""
from kit import *
import places, town

R = random
NAMES = {'frontdoor': 'THE FRONT DOOR', 'kitchen': 'MAGGI KITCHEN', 'chai': 'CHAI COFFEE', 'booth': 'PHOTO BOOTH', 'tarot': 'COLUMBIA', 'road': 'RIVER ROAD', 'rooftop': 'THE ROOFTOP', 'garden': 'CENTRAL PARK', 'un': 'THE UN',
         'medal': 'THE 5K', 'city': 'SUBWAY', 'table': 'TABLE FOR TWO', 'dumplings': 'SPICY VILLAGE', 'bar': 'THE BAR', 'jail': 'JAIL', 'pier': 'FERRY', 'vinyl': 'MUSIC HOUSE', 'balloon': 'BALLOON', 'winter': 'ICE RINK', 'globes': 'SNOW GLOBES', 'dream': 'DREAM CASTLE'}
GREENS = ('#5fa052', '#4a8a48', '#86bd5c', '#6aae58', '#3f8a52')

def build(w):
    """w carries what the exporter has worked out: pos, height(x, y), at(grid, x, y), shore, toroad, hills, edges, dock, TOP, SEA, lighthouse."""
    pos, height, at, shore, toroad, TOP, SEA = w.pos, w.height, w.at, w.shore, w.toroad, w.TOP, w.SEA
    lot = lambda x, y, gap: any(abs(x - p[0]) < places.LOT[k][0] / 2 + gap and abs(y - p[1]) < places.LOT[k][1] / 2 + gap for k, p in pos.items())
    isle = lambda x: x > 330
    rects = []; taken = []                                                                               # (x, y, radius) of everything already put down
    def free(x, y, r, inland=6, road=5.5, gap=2.5):
        return 5 < x < 435 and 5 < y < 215 and at(shore, x, y) > inland and at(toroad, x, y) > road and not lot(x, y, gap) and all(math.hypot(x - q[0], y - q[1]) > r + q[2] for q in taken) and not any(q[0] - r < x < q[1] + r and q[2] - r < y < q[3] + r for q in rects)

    # ------------------------------------------------------------ the windmill, on the highest hill that is free
    R.seed(21); best = max(((at(w.hills, x, y), x, y) for x in range(20, 330, 4) for y in range(20, 205, 4) if free(x, y, 9, 12, 12)), default=None)
    if best:
        _, x, y = best; z = height(x, y) - .3; taken.append((x, y, 9)); b = Build()
        b.lathe(sc(CREAM), 0, 0, 0, [(4.2, 0), (3.9, 1), (2.9, 11), (3.1, 11.4)], 12); b.lathe(st(STONED), 0, 0, 0, [(4.5, 0), (4.3, 1.4)], 12); b.lathe(M('shingle', '#a8483a'), 0, 0, 11.4, [(3.5, 0), (2.6, 1.6), (0, 3.4)], 12)
        b.torus(pk(WOODD), 0, 0, 5.2, 3.6, .14, 12, 4); [b.tube(pk(WOODD), [(math.cos(a) * 3.5, math.sin(a) * 3.5, 4.2), (math.cos(a) * 4.3, math.sin(a) * 4.3, 5.2), (math.cos(a) * 4.3, math.sin(a) * 4.3, 6.2)], .08, 4) for a in (k * TAU / 12 for k in range(12))]; b.torus(pk(WOODD), 0, 0, 6.2, 4.3, .08, 12, 4)
        door(b, 0, 0, 1.8, 3.2, TEAL, y=-4.1, step=STONE); window(b, 0, 7, 1.3, 1.6, y=-3.25, shut=TEAL); b.tube(pk(WOODD), [(0, -2.6, 12.2), (0, -4.2, 12.2)], .3, 6, joint=False)
        for a in (.9, 2.4, 4): fx, fy = math.cos(a) * 6.5, math.sin(a) * 6.5; b.lathe(pl('#e8c860'), fx, fy, 0, [(1.1, 0), (1.1, 1.3), (0, 1.3)], 10)
        fence(b, [(-7.5, -6.5), (-2.6, -8.2), (3.4, -8), (7.6, -5.8)], 1.6, WHITE); flowers(b, 5, -5.6, 0, 6, 1.4, (YEL, RED, WHITE)); b.done('deco_windmill', (x, y, z))
        s = Build()
        for k in range(4):
            with s.at(0, 0, 0, ry=k * PI / 2):
                s.box(pk(WOODD), 4.2, 0, -.14, 8.4, .2, .28); s.box(pl(CREAM), 5, -.06, .2, 6.4, .06, 1.9); [s.box(pk(WOODL), 2 + j * 1.05, -.12, .2, .1, .06, 1.9) for j in range(7)]; s.box(pk(WOODL), 5, -.12, 2.05, 6.4, .06, .1)
        s.ball(mt(GOLD), 0, -.2, 0, .45, sub=1); s.done('deco_windmill_sails', (x, y - 4.3, z + 12.2), {'spin': [AX['y'], .7, 0], 'tap': 'spin'})

    # ------------------------------------------------------------ a campfire and two tents
    R.seed(22)
    for _ in range(4000):
        x, y = R.uniform(30, 320), R.uniform(20, 200)
        if free(x, y, 8, 10, 10) and at(w.hills, x, y) > 2:
            z = height(x, y) - .2; taken.append((x, y, 8)); b = Build()
            for dx, dy, c, rz in ((-3.4, 1.6, ORANGE, .5), (3.2, 2.2, TEAL, -.6)):
                with b.at(dx, dy, 0, rz=rz): b.prism(pl(c), [(-2, 0), (2, 0), (0, 2.9)], -2.2, 4.4); b.prism(pl(INK), [(-.9, 0), (.9, 0), (0, 1.6)], -2.24, .06); b.tube(pk(WOODL), [(0, -2.4, 0), (0, -2.4, 3.1)], .06, 3, joint=False)
            for k in range(5): a = k * TAU / 5; b.tube(pk(WOODD), [(math.cos(a) * 1, -2 + math.sin(a) * 1, .15), (math.cos(a + 2.5) * .3, -2 + math.sin(a + 2.5) * .3, .8)], .14, 4, joint=False)
            for k in range(8): a = k * TAU / 8; b.ball(pl('#8a8f96'), math.cos(a) * 1.5, -2 + math.sin(a) * 1.5, .2, .34, .8, sub=1)
            b.lathe(bu('#ff9a3a'), 0, -2, .4, [(.5, 0), (.35, .6), (0, 1.5)], 6); b.fx('flame', 0, -2, 1); b.fx('glow', 0, -2, 1.2, s=7, c=[1, .6, .25]); b.fx('smoke', 0, -2, 2, s=.6)
            b.tube(pk(WOOD), [(-2.4, -3.6, .3), (-.2, -4.4, .3)], .3, 6, joint=False); b.done('deco_camp', (x, y, z)); break

    # ------------------------------------------------------------ the city itself, in rows wherever there is room between the places
    rowhouses = town.build(w, [(p, places.LOT[k]) for k, p in pos.items()], free, taken, rects); print(len(rowhouses), 'town houses,', *town.kerb(w, free, taken), 'things and cars at the kerb')

    # ------------------------------------------------------------ and on the warm islands, houses, each with a door, shuttered windows and a bit of garden
    R.seed(12); b = Build(); houses = []; tries = 0
    while len(houses) < 16 and tries < 12000:
        tries += 1; x, y = R.uniform(334, 426), R.uniform(14, 206); hs = [height(x + dx, y + dy) for dx in (-5.5, 0, 5.5) for dy in (-5, 0, 5)]
        if max(hs) - min(hs) > .8 or not free(x, y, 8.5, 9, 9, 6): continue
        houses.append((x, y)); taken.append((x, y, 7.5)); z = min(hs) - .1; rot = R.choice((0, 0, 0, PI / 2, -PI / 2)) + R.uniform(-.14, .14)
        wd, d, h = R.uniform(7, 9.4), R.uniform(6, 7.4), R.uniform(4.8, 6.4); wall = R.choice((CREAM, '#efd9c0', WHITE, '#f6e2c0', '#e4ecee', '#f4d4c8', '#dce8d4')); roofc = R.choice((RED, '#5a6a9c', TEAL, '#e2a53a', RUST, '#7a5a8a', '#4a8a6a')); trim = R.choice((TEAL, GREEND, BLUE, RED, WOOD, PLUM))
        with b.at(x, y, z, rz=rot):
            b.box(sc(wall), 0, 0, 0, wd, d, h, bev=.2, seg=1); b.box(st(STONED), 0, 0, 0, wd + .3, d + .3, .7); b.gable(ti(roofc), sc(wall), 0, 0, h, wd, d, h * .66, over=.8, t=.42, ridge='x', bev=.08)
            sd = R.choice((-1, 1)); door(b, sd * wd * .22, .3, 1.7, 3.1, trim, y=-d / 2, step=STONE); window(b, -sd * wd * .2, 1.9, 1.9, 2, y=-d / 2, shut=trim, box=(PINKH, YEL, WHITE) if R.random() < .45 else None)
            for wall_x, rz in ((wd / 2, PI / 2), (-wd / 2, -PI / 2)):
                with b.at(wall_x, 0, 0, rz=rz): window(b, 0, 1.9, 1.7, 2, shut=trim); b.prism(PANES[0], arc(0, h + h * .22, .62, 0, TAU, 8)[:-1], -.04, .1)
            with b.at(0, d / 2, 0, rz=PI): window(b, -1.6, 1.9, 1.6, 2); window(b, 1.6, 1.9, 1.6, 2)
            if R.random() < .7: chimney(b, -sd * wd * .26, d * .16, h + h * .2, h * .5 + 1, w=1.3, smoke=R.random() < .45)
            g = R.random()
            if g < .4: fence(b, [(-wd / 2 - 1.4, -d / 2 - 3), (wd / 2 + 1.4, -d / 2 - 3)], 1.3, WHITE, .8); flowers(b, -sd * wd * .2, -d / 2 - 1.6, 0, 5, 1.2)
            elif g < .7: bush(b, -sd * wd * .32, -d / 2 - 1.3, 0, .6, R.choice(GREENS), R.choice((PINKH, WHITE, None))); bush(b, sd * wd * .46, -d / 2 - 1, 0, .5, R.choice(GREENS))
            else: pot(b, sd * wd * .22 + 1.5, -d / 2 - .9, 0, .5, flower=R.choice((PINKH, YEL, RED))); cat(b, -sd * 1, -d / 2 - 1.4, 0, R.choice(('#e8a85a', '#5a5a66', WHITE, '#3a3a44')), rz=R.uniform(-1, 1), s=.6) if R.random() < .5 else None
            if R.random() < .3: b.tube(pk(WOODD), [(sd * wd * .5 + 1, -d / 2 - 2.6, 0), (sd * wd * .5 + 1, -d / 2 - 2.6, 1.5)], .09, 4, joint=False); b.box(pl(R.choice((RED, BLUE, GREEND))), sd * wd * .5 + 1, -d / 2 - 2.6, 1.5, .6, .9, .55, bev=.12, seg=1)
    b.done('deco_houses')

    # ------------------------------------------------------------ places kept for what the seasons bring
    R.seed(71); beds = []
    for _ in range(9000):
        if len(beds) >= 26: break
        x, y = R.uniform(12, 325), R.uniform(12, 208)
        if height(x, y) < TOP + 2.4 and free(x, y, 2.4, 4.5, 2.6, 1.2) and all(math.hypot(x - q[0], y - q[1]) > 13 for q in beds): beds.append((x, y)); taken.append((x, y, 3.2))

    # ------------------------------------------------------------ trees in groves (palms on the islands), bushes, flowers, rocks
    R.seed(7); b = Build(); trees = []; n = 0
    for _ in range(2600):
        if len(trees) >= 230: break
        cx, cy = R.uniform(8, 432), R.uniform(8, 212); kind = R.choice(('round', 'round', 'round', 'round', 'pine', 'blossom', 'autumn', 'birch', 'apple', 'cypress'))
        for k in range(R.choice((1, 2, 3, 4, 5))):
            x, y = cx + R.uniform(-9, 9), cy + R.uniform(-9, 9)
            if not free(x, y, 1.7, 5, 1.4, 1.2) or len(trees) >= 230: continue
            trees.append((x, y)); taken.append((x, y, 2.1)); z = height(x, y) - .2; s = R.uniform(.7, 1.1)
            if isle(x) and R.random() < .6: palm_copy(x, y, z, R.uniform(8, 11), R.uniform(.15, .3), rz=R.uniform(0, TAU), s=.85, v=len(trees))
            elif kind == 'pine': tree_copy(x, y, z, s, 'pine', '#2f6a4a', fine=False, v=len(trees) % 2)
            elif kind == 'cypress': tree_copy(x, y, z, s, 'cypress', '#3a7a4c', fine=False, v=len(trees) % 2)
            elif kind == 'blossom': tree_copy(x, y, z, s, leaf=R.choice(('#f4b0c8', '#f7c4d6')), fine=False, v=len(trees) % 2)
            elif kind == 'autumn': tree_copy(x, y, z, s, leaf=R.choice(('#e2a244', '#d8703a', '#e8b84a')), fine=False, v=len(trees) % 2)
            elif kind == 'birch': tree_copy(x, y, z, s, 'birch', '#9ccf66', fine=False, v=len(trees) % 3)
            elif kind == 'apple': tree_copy(x, y, z, s, leaf='#5fa052', fruit=R.choice((RED, '#f6a01a')), fine=False, v=len(trees) % 2)
            else: tree_copy(x, y, z, s, leaf=R.choice(GREENS), fine=False, v=len(trees) % 2)
    for _ in range(420):
        x, y = R.uniform(8, 432), R.uniform(8, 212)
        if not free(x, y, 1.6, 4, 4.2, 1): continue
        z = height(x, y) - .05; k = R.random()
        if k < .35: bush_copy(x, y, z, R.uniform(.6, .95), R.choice(GREENS), R.choice((None, None, PINKH, WHITE, YEL)), rz=x * 7 + y)
        elif k < .8: flowers(b, x, y, z, R.choice((4, 5, 6)), 1.5, R.choice(((PINKH, WHITE), (YEL, ORANGE), (RED, PINK), ('#b98ae0', WHITE), (WHITE, YEL))))
        elif k < .9: b.ball(pl('#8a9096'), x, y, z + .2, R.uniform(.6, 1.1), .6, sub=1, sx=R.uniform(.8, 1.4)); b.ball(pl('#9aa0a6'), x + .9, y + .3, z + .1, .5, .6, sub=1)
        else:                                                                                # a few toadstools
            for dx, dy in ((0, 0), (.7, .4), (-.3, .8)): b.cyl(pl(WHITE), x + dx, y + dy, z, .12, .45, seg=5); b.ball(pl(RED), x + dx, y + dy, z + .55, .34, .7, sub=1)
    while n < 44:                                                                            # rocks where the beach meets the water
        x, y = R.uniform(6, 434), R.uniform(6, 214)
        if -3.5 < at(shore, x, y) < 1.5 and not lot(x, y, 8): n += 1; r = R.uniform(1, 2.4); b.ball(pl('#7d8a90'), x, y, height(x, y) + r * .2, r, .6, sub=1, sx=R.uniform(.8, 1.4))
    b.done('deco_plants')

    # ------------------------------------------------------------ along the roads: lamps, benches and signposts
    R.seed(31); b = Build(); lamps = []; signs = 0
    for e in w.edges:
        pts = e['pts']; L = [0]
        for p, q in zip(pts, pts[1:]): L.append(L[-1] + math.hypot(q[0] - p[0], q[1] - p[1]))
        def along(d):
            for i in range(1, len(pts)):
                if d <= L[i] or i == len(pts) - 1: t = (d - L[i - 1]) / max(1e-6, L[i] - L[i - 1]); p, q = pts[i - 1], pts[i]; n = math.hypot(q[0] - p[0], q[1] - p[1]) or 1; return p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, (q[0] - p[0]) / n, (q[1] - p[1]) / n
        k = 0; d = 14
        while d < L[-1] - 8:
            x, y, tx, ty = along(d); side = 1 if k % 2 else -1; lx, ly = x - ty * side * 4.7, y + tx * side * 4.7
            if not lot(lx, ly, 1.2) and at(shore, lx, ly) > 3 and abs(height(lx, ly) - TOP) < .6 and all(math.hypot(lx - q[0], ly - q[1]) > 13 for q in lamps):
                lamps.append((lx, ly)); taken.append((lx, ly, 1)); style = ('globe', 'hook', 'globe', 'twin')[len(lamps) % 4]; lamp(b, lx, ly, height(lx, ly) - .1, 9.5, style=style, rz=math.atan2(-tx * side, ty * side))
                bx, by = x + ty * side * 4.6, y - tx * side * 4.6
                if k % 3 == 0 and not lot(bx, by, 1.5) and abs(height(bx, by) - TOP) < .5 and at(shore, bx, by) > 3: bench(b, bx, by, height(bx, by) - .05, rz=math.atan2(-ty * side, -tx * side) + PI / 2 + PI, col=R.choice((GREEN, WOOD, TEAL)), w=4); taken.append((bx, by, 2.5))
            k += 1; d += 15.5
        if e['a'] in NAMES and e['b'] in NAMES and L[-1] > 52 and signs < 12 and (signs + len(e['a'])) % 2 == 0:
            x, y, tx, ty = along(L[-1] * .5); sx, sy = x - ty * 4.6, y + tx * 4.6
            if not lot(sx, sy, 2) and abs(height(sx, sy) - TOP) < .5 and all(math.hypot(sx - q[0], sy - q[1]) > 4 for q in lamps): signs += 1; a = math.atan2(ty, tx); post_sign(b, sx, sy, height(sx, sy) - .1, [(NAMES[e['b']], (GREEND, TEAL, '#7a2a34', NAVY)[signs % 4], a), (NAMES[e['a']], (RUST, PLUM, GREEND, '#7a2a34')[signs % 4], a + PI)], 7)
    for x, y in ((w.junction[0] + 4.5, w.junction[1] - 4.5),): post_sign(b, x, y, TOP - .1, [('JAIL', GREYD, math.atan2(pos['jail'][1] - y, pos['jail'][0] - x))], 6)
    fx_, fy_ = next(e['pts'][0] for e in w.edges if e['a'] == 'fork')
    post_sign(b, fx_ + 5, fy_ - 4.6, TOP - .1, [('MUSIC HOUSE', PLUM, PI), ('BALLOON', RED, 0)], 6.6); post_sign(b, w.bridge[0][0] - 5.4, w.bridge[0][1] + 5, TOP - .1, [('DECEMBER', '#2f6fa8', -PI / 2)], 6)
    b.done('deco_street')

    # ------------------------------------------------------------ the beach: parasols, towels, a row of huts, boats pulled up
    R.seed(41); b = Build(); spots = []
    for _ in range(6000):
        if len(spots) >= 9: break
        x, y = R.uniform(10, 325), R.uniform(8, 212); s = at(shore, x, y)
        if 0 < s < 2.4 and not lot(x, y, 9) and all(math.hypot(x - q[0], y - q[1]) > 26 for q in spots) and y < 110:
            spots.append((x, y)); z = height(x, y); k = len(spots) % 3
            if k == 0:
                c = R.choice(((RED, WHITE), (TEALL, WHITE), (YEL, ORANGE), (PINKH, WHITE))); umbrella(b, x, y, z - .2, 3, 5.4, c, tilt=.12)
                for dx, col in ((-1.6, PINKH), (1.7, TEALL)): b.box(pl(col), x + dx, y - 1, z + .02, 1.5, 3, .08, rot=R.uniform(-.3, .3)); b.box(pl(WHITE), x + dx, y - 1, z + .06, 1.5, .4, .06, rot=0)
                b.lathe(pl(WHITE), x + .2, y - 3.2, z, [(0, 0), (.5, .22), (.7, .7), (.5, 1.2), (0, 1.42)], 8, alt=pl(R.choice((RED, BLUE))))
            elif k == 1:
                with b.at(x, y, z + .1, rz=R.uniform(0, TAU), rx=.12):
                    hull = [(-2.8, 0), (-1.7, -1.05), (1.5, -1.05), (2.9, 0), (1.5, 1.05), (-1.7, 1.05)]; c = R.choice((BLUE, RED, TEAL)); b.poly(pl(c), hull, 0, .9); b.poly(pk(WOODL), [(px * .84, py * .8) for px, py in hull], .6, .34); [b.box(pk(WOODL), px, 0, .8, .5, 1.8, .14) for px in (-.9, .9)]
            else:
                for dx, dy in ((0, 0), (1.6, .6), (-.6, 1.5)): b.cyl(M('sand', '#f3deaa'), x + dx, y + dy, z - .1, .7, 1, seg=8); b.lathe(M('sand', '#f3deaa'), x + dx, y + dy, z + .9, [(.8, 0), (0, .8)], 8)
                b.poly(pl(ORANGE), [(x - 2 + math.cos(j * TAU / 10) * (.6 if j % 2 == 0 else .25), y - 1 + math.sin(j * TAU / 10) * (.6 if j % 2 == 0 else .25)) for j in range(10)], z, .14); b.lathe(pl(PINK), x + 2.6, y - 1.4, z, [(.4, 0), (.3, .25), (0, .7)], 7)
    for _ in range(9000):                                                                    # a row of bathing huts on a broad piece of sand
        x, y = R.uniform(30, 300), R.uniform(8, 60)
        if .6 < at(shore, x, y) < 2.2 and not lot(x, y, 12) and all(.3 < at(shore, x + dx, y) < 3.2 for dx in (-7, 7)) and all(math.hypot(x - q[0], y - q[1]) > 12 for q in spots):
            for k, c in enumerate((RED, TEAL, YEL, PINKH, BLUE)):
                hx = x - 7 + k * 3.5; z = height(hx, y + 1) - .1
                with b.at(hx, y + 1, z): b.box(pk(WHITE), 0, 0, 0, 2.8, 2.8, 3.4, bev=.1, seg=1); [b.box(pl(c), -1.05 + j * .7, -1.42, .1, .35, .06, 3.3) for j in range(4)]; b.gable(pl(c), pk(WHITE), 0, 0, 3.4, 2.8, 2.8, 1.4, over=.3, t=.24, ridge='y', bev=0); b.box(pl(shade(c, .75)), 0, -1.45, .1, 1, .08, 2.2); b.ball(mt(GOLD), .3, -1.52, 1.2, .08, sub=1)
            break
    b.done('deco_beach')

    # ------------------------------------------------------------ the lighthouse on its rock
    lx, ly = w.lighthouse; b = Build(); rk = pl('#7d8a90')
    b.ball(rk, 0, 0, .4, 8.5, .42); b.ball(rk, -5.4, 2.6, .2, 4.6, .5); b.ball(rk, 5.6, -2.2, .2, 3.8, .5); b.ball(pl('#8d9aa0'), -2, -6, .2, 2.6, .5, sub=1)
    b.lathe(st('#8a9096'), 0, 0, 2.4, [(4.6, 0), (4.4, 1.6), (4.1, 1.6)], 20); b.lathe(pl(WHITE), 0, 0, 4, [(3.9, 0), (2.75, 19.6)], 20)
    for z0, z1 in ((7, 10.6), (14.4, 18)): r0, r1 = 3.9 - (z0 - 4) * .0587, 3.9 - (z1 - 4) * .0587; b.lathe(pl(RED), 0, 0, z0, [(r0 + .04, 0), (r1 + .04, z1 - z0)], 20)
    door(b, 0, 4, 1.7, 3, RED, y=-3.92, frame=WHITE, panels=1); [b.box(PANES[0], 0, -(3.9 - (z - 4) * .0587) - .02, z, .9, .16, 1.3) for z in (11.6, 19.6)]
    b.cyl(pl(INK), 0, 0, 23.6, 4, .5, seg=20); b.torus(mt(IRON), 0, 0, 25.4, 3.9, .08, 20, 4); [b.tube(mt(IRON), [(math.cos(a) * 3.9, math.sin(a) * 3.9, 24.1), (math.cos(a) * 3.9, math.sin(a) * 3.9, 25.4)], .06, 4, joint=False) for a in (k * TAU / 14 for k in range(14))]
    b.cyl(gw('#ffe9a6'), 0, 0, 24.1, 2.2, 3.8, seg=12); [b.tube(mt(IRON), [(math.cos(a) * 2.25, math.sin(a) * 2.25, 24.1), (math.cos(a) * 2.25, math.sin(a) * 2.25, 27.9)], .07, 4, joint=False) for a in (k * TAU / 6 for k in range(6))]
    b.lathe(pl(RED), 0, 0, 27.9, [(3, 0), (2.6, .8), (.5, 2.6), (.3, 3.2), (0, 3.3)], 20); b.ball(mt(GOLD), 0, 0, 31.4, .4, sub=1); b.fx('glow', 0, 0, 26, s=16)
    with b.at(-5.6, 2.4, 2.2, rz=.6): g = pl('#8a8f9a'); b.ball(g, 0, 0, .5, 1.2, .7, sy=2); b.ball(g, 0, -2, 1.1, .7); b.ball(pl(INK), .3, -2.6, 1.2, .1, sub=1); b.ball(pl(INK), -.3, -2.6, 1.2, .1, sub=1); b.frustum(g, 0, 2.4, .3, 1.4, .3, .2, .3, .3)   # a seal, sunning itself
    pigeon(b, 5.4, -2, 2, rz=.6, col=WHITE, s=1.2)
    b.done('deco_lighthouse', (lx, ly, SEA), {'tap': 'night'})

    # ------------------------------------------------------------ the pier, and the ferry
    dock = w.dock; b = Build(); dz = TOP - 1.4
    with b.at(dock[0] + 4.5, dock[1], 0):
        b.box(pk(WOOD), 0, 0, dz, 23, 7, .8)
        for dx in range(-10, 12, 4):
            for sy in (-1, 1): b.cyl(pk('#7a5a3c'), dx, sy * 3.3, SEA - 4, .55, dz - SEA + 6.6, seg=8); b.lathe(pk(WOODD), dx, sy * 3.3, dz + 2.6, [(.6, 0), (.35, .3), (0, .36)], 8)
        for sy in (-1, 1):
            for dx in range(-10, 8, 4): b.tube(pl('#e8dcc0'), sag((dx, sy * 3.3, dz + 2.3), (dx + 4, sy * 3.3, dz + 2.3), 5, .5), .09, 4)
        barrel(b, -7.4, 2.2, dz + .8, 1, 2.3); crate(b, -5, 2.4, dz + .8, 1.7, .2); crate(b, -5.2, 2.3, dz + 2.3, 1.3, .5, fill=(ORANGE,)); b.torus(pl(ORANGE), 3, 3.3, dz + 2.2, .7, .2, 12, 5); lamp(b, 10.4, -2.9, dz + .8, 7.5, style='hook', rz=PI / 2)
        cat(b, 9.6, 2.7, dz + .8, '#e8a85a', rz=PI, s=.8); b.tube(pk(WOODL), [(9.4, 2.9, dz + 2), (10.6, 5.6, dz + 4.4)], .05, 3, joint=False); b.tube(pl(WHITE), [(10.6, 5.6, dz + 4.4), (10.8, 6.6, SEA + .7)], .02, 3, joint=False); b.ball(pl(RED), 10.8, 6.6, SEA + .7, .22, sub=1)
        with b.at(-14.6, 5.2, TOP - .1):                                                     # the ticket hut
            b.box(pk(WHITE), 0, 0, 0, 4.6, 3.6, 4.8, bev=.12, seg=1); b.box(pk(BLUE), 0, 0, 0, 4.7, 3.7, 1.5, bev=.1, seg=1); b.gable(ti(BLUE), pk(WHITE), 0, 0, 4.8, 4.6, 3.6, 1.9, over=.6, t=.36, ridge='x'); window(b, -.2, 2.3, 2.4, 1.8, y=-1.8, frame=BLUE); b.box(pk(WOODL), -.2, -2.2, 1.9, 3, .8, .16)
            sign(b, 'FERRY', 0, 5.6, y=-2.2, size=1.25, col=WHITE, board=BLUE, w=5, depth=.2)
    b.done('deco_pier')
    b = Build(); hull = [(-15, 0), (-13.6, -5.2), (8.5, -5.2), (15.5, 0), (8.5, 5.2), (-13.6, 5.2)]; inner = [(x * .93, y * .9) for x, y in hull]
    b.poly(pl('#b8322a'), [(x * .95, y * .92) for x, y in hull], -.4, 1.5); b.poly(pl(WHITE), hull, 1.1, 1.3); b.poly(pl(BLUE), [(x * 1.01, y * 1.015) for x, y in hull], 1.75, .35); b.poly(pk(WOODL), inner, 2.3, .12); b.poly(pl(WHITE), [(x * 1.02, y * 1.03) for x, y in hull], 2.4, .5); b.poly(pk(WOODL), inner, 2.42, .52)
    b.box(pl(WHITE), -.5, 0, 2.4, 6.4, 6.2, 4.4, bev=.3, seg=1); b.box(pl(BLUE), -.5, 0, 6.8, 7.2, 7, .5, bev=.2, seg=1); [b.box(PANES[0], -.5 + dx, sy * 3.12, 4.2, 1.4, .1, 1.6) for dx in (-1.9, 0, 1.9) for sy in (-1, 1)]; [b.box(PANES[0], -.5 + sx * 3.22, dy, 4.2, .1, 1.5, 1.6) for sx in (-1, 1) for dy in (-1.5, 1.5)]
    b.lathe(pl(RED), -.9, 0, 7.3, [(1.15, 0), (1, 3.2)], 12); b.lathe(pl(INK), -.9, 0, 10.5, [(1.05, 0), (1, .9)], 12); b.fx('smoke', -.9, 0, 11.6, s=.9)
    for sy in (-1, 1):
        with b.at(-.5, sy * 3.2, 5.9, rx=PI / 2): b.torus(pl(ORANGE), 0, 0, 0, .75, .22, 12, 5)
        for dx in range(-12, 9, 3): b.tube(mt(SILVER), [(dx, sy * (4.9 - max(0, dx - 6) * .2), 2.9), (dx, sy * (4.9 - max(0, dx - 6) * .2), 4.6)], .07, 4, joint=False)
        b.tube(mt(SILVER), [(-12.6, sy * 4.9, 4.6), (6, sy * 4.9, 4.6), (9, sy * 4.3, 4.6), (13.4, sy * 1.2, 4.6)], .08, 4)
    b.tube(mt(SILVER), [(3, 0, 7.3), (3, 0, 12.6)], .1, 4, joint=False); lights(b, (3, 0, 12.6), (14.4, 0, 3.4), 8, .6); lights(b, (3, 0, 12.6), (-13.6, 0, 4.8), 11, .9); b.prism(pl(RED), [(-14.2, 5.2), (-14.2, 6.6), (-16.4, 5.9)], -.04, .08); b.tube(mt(SILVER), [(-14.2, 0, 2.9), (-14.2, 0, 6.8)], .07, 4, joint=False)
    for dx in (5.6, -7.6): b.box(pk(WOOD), dx, 0, 2.94, 1.1, 5, .9, bev=.1, seg=1)
    b.done('boat', (dock[0] + 27, dock[1], SEA - .9))

    # ------------------------------------------------------------ things that go about on their own
    b = Build()
    with b.at(0, 0, 0, s=.72): car(b, YEL, taxi=True)
    b.done('deco_taxi', (pos['frontdoor'][0], pos['frontdoor'][1] - 22, TOP), {'drive': ['frontdoor', 'kitchen', 'chai', 'booth', 'un', 'dumplings', 'table', 'city', 'medal', 'road', 'frontdoor'], 'speed': 21, 'tap': 'honk'})
    b = Build()
    with b.at(0, 0, 0, s=.72):
        car(b, '#f7c4d6', taxi=False, van=True); b.box(pl(WHITE), -.6, 0, 3.4, 6.5, 3.6, .5, bev=.2, seg=1); b.lathe(pl('#e8b878'), -1, 0, 4.6, [(0, 0), (.55, 1.5)], 8); b.ball(pl(PINKH), -1, 0, 6.5, .72); b.ball(pl(WHITE), -1, 0, 7.3, .5); b.ball(pl(RED), -1, 0, 7.9, .2, sub=1); [b.box(pl(c), -.6 + (k - 1.5) * 1.1, -1.84, 2.6, .8, .06, 1.2) for k, c in enumerate((PINKH, YEL, TEALL, WHITE))]
    b.done('deco_van', (pos['table'][0], pos['table'][1] - 22, TOP), {'drive': ['table', 'bar', 'garden', 'kitchen', 'frontdoor', 'rooftop', 'city', 'table'], 'speed': 15, 'tap': 'jingle'})
    b = Build(); b.lathe(pl(PINKH), 0, 0, 0, [(1.2, 0), (3.2, 1.7), (4.8, 4.4), (5.2, 6.8), (4.6, 9.2), (2.9, 11), (0, 11.8)], 12, alt=pl(WHITE)); b.lathe(pl(RED), 0, 0, -.9, [(1, 0), (1.25, .9)], 12)                    # the balloon
    b.box(pk(WOODL), 0, 0, -4.4, 1.9, 1.9, 1.5, bev=.15, seg=1); [b.tube(pl(INK), [(sx * .9, sy * .9, -2.9), (sx * .95, sy * .95, -.6)], .03, 3, joint=False) for sx in (-1, 1) for sy in (-1, 1)]; b.lathe(bu('#ff9a3a'), 0, 0, -2, [(.25, 0), (0, .9)], 6); b.fx('glow', 0, 0, -1.4, s=6, c=[1, .6, .25])
    for k in range(4): a = k * PI / 2 + .4; b.ball(pl(RED), math.cos(a) * 3.7, math.sin(a) * 3.7, 7.6, .55, sub=1)
    b.done('deco_balloon', (220, 110, 60), {'orbit': [215, 112, 190, 82, .045, 52, 1.4], 'bob': [1.2, .5, 0], 'tap': 'boing'})
    b = Build(); b.ball(pl(RED), 0, 0, 0, 1, sx=3, sy=.9); b.box(pl(RED), .6, 0, .3, 1.6, 9, .16, bev=.06, seg=1); b.box(pl(RED), .6, 0, -1, 1.4, 7, .14, bev=.06, seg=1); b.box(pl(RED), -2.8, 0, .1, .9, 3.2, .12); b.frustum(pl(RED), -2.8, 0, .1, .9, .12, 1.4, .5, .12)      # a little aeroplane, towing hearts
    [b.tube(mt(SILVER), [(.6, sy * 3, -1), (.6, sy * 3, .3)], .06, 3, joint=False) for sy in (-1, 1)]; b.lathe(mt(SILVER), 3, 0, 0, [(.3, 0), (0, .5)], 6); b.box(pl(INK), 3.2, 0, -1.4, .1, .3, 2.8); b.ball(PANES[0], .9, 0, .75, .6, sub=1)
    b.tube(M('sway', WHITE), [(-3.2, 0, 0), (-6, 0, 0)], .03, 3, joint=False); b.raw(M('sway', WHITE), [(-6, 0, -1.3), (-20, 0, -1.3), (-20, 0, 1.3), (-6, 0, 1.3)], [(0, 1, 2, 3)])
    for k in range(4):
        hx = -8 - k * 3.4; ht = [(hx + .95 * 16 * math.sin(t) ** 3 / 16, 0, .08 + .95 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in (i * TAU / 18 for i in range(18))]
        for sy in (-.02, .02): b.raw(M('sway', (RED, PINKH)[k % 2]), [(x, sy, z) for x, _, z in ht], [list(range(18))])
    b.done('deco_plane', (220, 110, 80), {'orbit': [220, 110, 230, 112, -.07, 74, 0], 'bob': [1.5, .4, 2], 'tap': 'boing'})
    for k, (x, y) in enumerate(((36, 6), (238, -70), (300, 100), (414, 110), (200, 214), (40, 200))):
        b = Build(); b.lathe(pl(RED), 0, 0, -.6, [(.9, 0), (1.2, .6), (1.2, 1.5), (.5, 2.2), (.3, 4)], 10, alt=pl(WHITE)); b.ball(bu('#ffe36a' if k % 2 else '#ff6a5a'), 0, 0, 4.3, .36, sub=1); b.fx('glow', 0, 0, 4.3, s=4)
        b.done(f'deco_buoy{k}', (x, y, SEA + .6), {'bob': [.3, 1.3, k * 1.1], 'swing': [AX['x'], .14, 1.1, k, 0], 'tap': 'boing'})
    for k, (cx, cy, rx, ry, sp, c) in enumerate(((215, 110, 300, 150, .03, RED), (215, 110, 262, 128, -.024, TEAL))):   # two sailing boats that keep to the open water
        b = Build(); hull = [(-4.6, 0), (-3.8, -1.5), (2.4, -1.5), (5, 0), (2.4, 1.5), (-3.8, 1.5)]; b.poly(pl(c), hull, -.3, 1.3); b.poly(pk(WOODL), [(x * .9, y * .84) for x, y in hull], .9, .16); b.poly(pl(WHITE), [(x * 1.02, y * 1.04) for x, y in hull], .7, .22)
        b.tube(pk(WOODD), [(.3, 0, 1), (.3, 0, 10.4)], .12, 5, joint=False); b.tube(pk(WOODD), [(.3, 0, 2), (-4, 0, 2)], .09, 4, joint=False)
        for sy in (-.03, .03): b.raw(pl(WHITE), [(.1, sy, 2.3), (-3.9, sy, 2.3), (.1, sy, 10)], [(0, 1, 2)]); b.raw(pl((c, WHITE)[k]), [(.6, sy, 1.6), (4.6, sy, 1.4), (.6, sy, 8.4)], [(0, 1, 2)])
        b.prism(pl(c), [(.3, 10.4), (.3, 9.6), (-1.1, 10)], -.03, .06); b.box(pk(WOOD), -2.6, 0, 1, 1.4, 1.6, .7, bev=.1, seg=1)
        b.done(f'deco_sail{k}', (cx, cy, SEA + .6), {'orbit': [cx, cy, rx, ry, sp, SEA + .7, k * 2.4], 'bob': [.2, 1.3, k], 'swing': [AX['x'], .05, 1.1, k, 0], 'tap': 'boing'})
    b = Build(); nv = pl('#3a5a7a')                                                           # a whale, far out, showing its tail
    b.tube(nv, [(0, 0, -4), (0, 0, 1.6), (0, .4, 3)], 1, 8); [b.ball(nv, sx * 2.1, .5, 3.8, 2.3, .28, sy=.5, sx=1) for sx in (-1, 1)]; b.ball(nv, 0, .5, 3.3, 1, .5, sub=1); b.fx('spout', 0, -6, 4)
    b.done('deco_whale', (52, -34, SEA - 3.5), {'bob': [3.6, .22, 0], 'swing': [AX['x'], .2, .22, 1.2, 0], 'tap': 'boing'})
    # ------------------------------------------------------------ the footbridge to December, and the snowy island it goes to
    from places import snowpine, snowman, penguin, SNOW
    b = Build()
    for ((hx, y1), (_, y0)), RAIL, CAP, PLANK in ((w.bridge, RED, SNOW, (WOOD, WOODD)), (w.draw, '#f05c9c', GOLD, ('#ffd3e2', '#f9a8c8'))):
        L = y1 - y0; n = 13; arch = lambda t: 2.6 * math.sin(PI * t)
        for k in range(30): b.box(pk(PLANK[0] if k % 3 else PLANK[1]), hx, y0 + (k + .5) * L / 30, TOP - .5, 5.6, L / 30 * .9, .5)
        for sx in (-1, 1):
            rail = [(hx + sx * 2.9, y0 + L * t, TOP + 1.9 + arch(t)) for t in (k / n for k in range(n + 1))]; b.tube(pk(RAIL), rail, .26, 6); b.tube(pl(CAP), [(x, y, z + .3) for x, y, z in rail], .2, 5)
            for k, (x, y, z) in enumerate(rail): b.tube(pk(RAIL), [(x, y, TOP), (x, y, z)], .17, 5, joint=False)
            for t in (.25, .5, .75): b.cyl(pk(WOODD), hx + sx * 2.6, y0 + L * t, SEA - 5, .5, TOP - SEA + 5, seg=8)
            for y in (y0 - .6, y1 + .6): b.tube(pk(RAIL), [(hx + sx * 3.4, y, TOP - .3), (hx + sx * 3.4, y, TOP + 8.4)], .36, 7, joint=False); b.ball(gw('#ffe9a6'), hx + sx * 3.4, y, TOP + 8.9, .62, sub=1); b.fx('glow', hx + sx * 3.4, y, TOP + 8.9, s=6)
        for y in (y0 - .6, y1 + .6): lights(b, (hx - 3.4, y, TOP + 8.2), (hx + 3.4, y, TOP + 8.2), 6, .8)
        for sx in (-1, 1): lights(b, (hx + sx * 3.4, y0 - .6, TOP + 8.4), (hx + sx * 3.4, y1 + .6, TOP + 8.4), 14, 2)
    b.done('deco_bridge')
    (hx, y1), (_, y0) = w.bridge; R.seed(61); b = Build(); sx0, sy0, srx, sry = w.snow; mine = [(hx, y0, 9), (hx, y0 - 8, 7)]
    def clear4(x, y, r): return at(shore, x, y) > 3.2 and at(toroad, x, y) > r * .45 + .6 and not lot(x, y, r * .5) and all(math.hypot(x - q[0], y - q[1]) > r + q[2] for q in mine)
    homes = 0
    for _ in range(5000):                                                                    # a few cabins, lit, with snow on their roofs
        x, y = sx0 + R.uniform(-srx, srx), sy0 + R.uniform(-sry, sry)
        if homes >= 4 or not clear4(x, y, 5): continue
        homes += 1; mine.append((x, y, 5)); z = height(x, y) - .1; c = (RED, '#3a6a8a', '#b8763a', GREEND)[homes % 4]
        with b.at(x, y, z, rz=R.uniform(-.25, .25)):
            for k in range(5): b.box(pk(c if k % 2 else shade(c, .88)), 0, 0, k * .8, 6.6, 5.2, .82, bev=.14, seg=1)
            b.gable(pl(SNOW), pk(c), 0, 0, 4, 6.6, 5.2, 3.6, over=.9, t=.8, ridge='x'); door(b, 1.5, .1, 1.7, 2.9, WOODD, y=-2.6, step=SNOW); window(b, -1.4, 1.5, 1.8, 1.7, y=-2.6, shut=WHITE); chimney(b, -1.7, .9, 5.4, 2.8, w=1.2)
    for want, r_, make in ((26, 2.6, 'pine'), (4, 1.8, 'man'), (16, 1.4, 'drift')):
        got = 0
        for _ in range(3000):
            if got >= want: break
            x, y = sx0 + R.uniform(-srx, srx), sy0 + R.uniform(-sry, sry)
            if not clear4(x, y, r_): continue
            got += 1; mine.append((x, y, r_)); z = height(x, y) - .15
            if make == 'pine': snowpine(b, x, y, z, R.uniform(.7, 1.25), lit=got % 6 == 0)
            elif make == 'man': snowman(b, x, y, z, R.uniform(.55, .8), R.choice((RED, TEAL, YEL, PINKH)), R.uniform(-.6, .6))
            else: b.ball(pl(SNOW), x, y, z, R.uniform(1, 1.9), .4, sub=2, sx=R.uniform(1, 1.5))
    for _ in range(90):                                                                      # ice at the water's edge
        a = R.uniform(0, TAU); x, y = sx0 + math.cos(a) * srx * R.uniform(.96, 1.16), sy0 + math.sin(a) * sry * R.uniform(.96, 1.2)
        if -7 < at(shore, x, y) < .4 and abs(x - hx) > 7: r_ = R.uniform(1, 2.6); b.poly(pl('#eaf6fc'), [(x + math.cos(i * TAU / 6 + a) * r_ * R.uniform(.75, 1.1), y + math.sin(i * TAU / 6 + a) * r_ * R.uniform(.6, .9)) for i in range(6)], max(SEA + .45, height(x, y)), .35)
    b.done('deco_snow')
    ix, iy = pos['winter'][0], pos['winter'][1] - 5
    for k, (c, rx_, ry_, sp_) in enumerate(((RED, 10.4, 5.6, .55), (TEAL, 8.4, 3.6, .78), (YEL, 11.4, 6.4, .42))):       # penguins, out for a skate
        b = Build()
        with b.at(0, 0, 0, s=.95): penguin(b, c)
        b.done(f'deco_penguin{k}', (ix, iy, TOP + .8), {'orbit': [ix, iy, rx_, ry_, sp_, TOP + .85, k * 2.2], 'tap': 'boing'})
    R.seed(67); dx0, dy0, drx, dry = w.dream; mine = [(w.draw[1][0], w.draw[1][1], 6)]; b = Build()                     # blossom round the castle, and flamingos on the shore
    for k in range(2600):
        x, y = dx0 + R.uniform(-drx, drx), dy0 + R.uniform(-dry, dry); big = len(mine) < 24
        if len(mine) > 60 or at(shore, x, y) < (4 if big else 1.6) or at(toroad, x, y) < 1.6 or lot(x, y, 1.6 if big else .8) or any(math.hypot(x - q[0], y - q[1]) < (4.4 if big else 2.2) for q in mine): continue
        mine.append((x, y, 2)); z = height(x, y) - .2
        if big: tree_copy(x, y, z, R.uniform(.8, 1.15), leaf=R.choice(('#ffb0ce', '#ffc8dc', '#f58fb8')), fine=False, v=len(mine) % 2)
        elif len(mine) % 4 == 0 and at(shore, x, y) < 5:
            with b.at(x, y, z + .2, rz=R.uniform(0, TAU)): b.tube(pl('#f07aa8'), [(0, 0, 0), (0, 0, 1.5)], .07, 4, joint=False); b.ball(pl('#ff8fb8'), 0, 0, 1.9, .62, .8, sub=2, sx=1.4); b.tube(pl('#ff8fb8'), [(.6, 0, 2), (1, 0, 2.9), (.7, 0, 3.6), (1.1, 0, 3.7)], .14, 5); b.ball(pl(INK), 1.3, 0, 3.6, .12, sub=0)
        else: flowers(b, x, y, z + .1, 5, 1.3, (PINKH, WHITE, '#ffb6d2'))
    b.done('deco_dream')
    # ------------------------------------------------------------ Punta Cana's own island: palms right round it, sea grapes, rocks, and a pelican overhead
    R.seed(57); b = Build(); cx3, cy3, rx3, ry3 = w.isle3; mine = []
    for _ in range(900):
        if len(mine) >= 17: break
        x, y = cx3 + R.uniform(-rx3, rx3), cy3 + R.uniform(-ry3, ry3)
        if at(shore, x, y) < 4.5 or lot(x, y, 2) or (y < cy3 - 10 and abs(x - cx3) < 25) or any(math.hypot(x - q[0], y - q[1]) < 5.2 for q in mine): continue
        mine.append((x, y)); z = height(x, y) - .2
        if len(mine) % 5 == 0: bush_copy(x, y, z, R.uniform(1.3, 1.9), R.choice(('#4a8a48', '#5fa052')), rz=x * 7 + y)
        else: palm_copy(x, y, z, R.uniform(8.5, 12.5), R.uniform(.14, .32), rz=R.uniform(0, TAU), s=R.uniform(.8, .95), v=len(mine))
    for _ in range(60):
        a = R.uniform(0, TAU); x, y = cx3 + math.cos(a) * rx3 * R.uniform(.9, 1.12), cy3 + math.sin(a) * ry3 * R.uniform(.9, 1.12)
        if -1.5 < at(shore, x, y) < 2.5: b.ball(st(R.choice((STONE, STONED, '#a8a294'))), x, y, height(x, y) - .2, R.uniform(.7, 1.5), R.uniform(.5, .8), sub=1)
    b.done('deco_isle3')
    b = Build(); wh, gr = pl('#f4f1ea'), pl('#8a8478')                                       # a pelican, gliding round the island
    b.ball(wh, 0, 0, 0, .8, .7, sx=1.9); b.tube(wh, [(1.2, 0, .2), (1.9, 0, .9), (2.3, 0, .8)], .26, 5); b.ball(wh, 2.4, 0, .85, .36, sub=1); b.frustum(pl('#f2b84a'), 3.3, 0, .62, 1.7, .26, .2, .5, .08); b.ball(pl(INK), 2.5, -.3, .95, .07, sub=1); b.ball(pl(INK), 2.5, .3, .95, .07, sub=1)
    for sy in (-1, 1): b.raw(gr, [(1, sy * .5, .3), (-.9, sy * .5, .3), (-1.5, sy * 3.2, .9), (-.5, sy * 5.6, .6), (.6, sy * 3.2, 1)], [(0, 1, 2, 4), (4, 2, 3)]); b.raw(gr, [(1, sy * .5, .28), (-.9, sy * .5, .28), (-1.5, sy * 3.2, .88), (-.5, sy * 5.6, .58), (.6, sy * 3.2, .98)], [(4, 2, 1, 0), (3, 2, 4)])
    b.raw(gr, [(-1.4, -.5, .1), (-1.4, .5, .1), (-2.6, 0, .2)], [(0, 1, 2), (2, 1, 0)])
    b.done('deco_pelican', (cx3, cy3, 30), {'orbit': [cx3 + 2, cy3, rx3 + 14, ry3 + 12, .16, 27, .8], 'bob': [.8, .7, 0], 'tap': 'boing'})
    # ------------------------------------------------------------ the seasons: one spot, four things that take turns on it. Each set is one object, standing on the ground, which map3d.js grows up out of the grass
    def pumpkin(b, x, y, r, c='#f08a24'):
        for k in range(8): a = k * TAU / 8; b.ball(pl(c if k % 2 else shade(c, .9)), x + math.cos(a) * r * .42, y + math.sin(a) * r * .42, r * .72, r * .66, 1.12, sub=1)
        b.tube(pl('#5a7a34'), [(x, y, r * 1.3), (x + r * .1, y, r * 1.7), (x + r * .35, y, r * 1.85)], r * .13, 5, joint=False)
    def bunny(b, x, y, c, rz):
        with b.at(x, y, 0, rz=rz):
            b.ball(pl(c), 0, 0, .7, .8, .85, sy=1.25); b.ball(pl(c), 0, -.95, 1.35, .55); b.ball(pl(WHITE), 0, 1.05, .7, .34, sub=1)
            for sx in (-1, 1): b.ball(pl(c), sx * .22, -.8, 2.25, .19, 3.2, sub=1); b.ball(pl(INK), sx * .3, -1.4, 1.45, .09, sub=1)
            b.ball(pl(PINKH), 0, -1.5, 1.25, .09, sub=1)
    def blossom(b, x, y, s):
        b.tube(M('bark', '#6b4a3a'), [(x, y, -.2), (x + .3 * s, y, 2 * s), (x - .2 * s, y, 3.6 * s)], .5 * s, 7)
        for k, (dx, dy, dz, r) in enumerate(((0, 0, 5.2, 2.2), (1.9, .3, 4.5, 1.6), (-1.9, -.2, 4.6, 1.7), (.3, -1.5, 4.3, 1.5), (-.4, 1.5, 4.7, 1.5), (.2, .1, 6.8, 1.4))): b.ball(pl(('#ffc4d8', '#ffd9e6', '#ffaecb')[k % 3]), x + dx * s, y + dy * s, dz * s, r * s, .84, sub=2)
        for k in range(14): a = R.uniform(0, TAU); d = R.uniform(.8, 3) * s; b.ball(pl('#ffc4d8'), x + math.cos(a) * d, y + math.sin(a) * d, .1, .24, .3, sub=0)
    def summer(b, k):
        if k % 5 == 0:                                                                       # sunflowers
            for i in range(7): x, y, h = R.uniform(-2.2, 2.2), R.uniform(-1.6, 1.6), R.uniform(3, 4.6); b.tube(pl('#5a9a3c'), [(x, y, -.2), (x, y, h)], .13, 5, joint=False); [b.ball(pl('#5a9a3c'), x + sx * .5, y, h * .5, .5, .3, sub=1) for sx in (-1, 1)]; [b.ball(pl('#ffc928'), x + math.cos(a) * .72, y - .1, h + math.sin(a) * .72, .32, sub=1, sy=.4) for a in (q * TAU / 9 for q in range(9))]; b.ball(pl('#6a3f22'), x, y - .2, h, .56, sub=1, sy=.5)
        elif k % 5 == 1:                                                                     # a lemonade stand
            b.box(pk(YEL), 0, 0, 0, 4, 2, 2, bev=.1, seg=1); b.box(pl(WHITE), 0, 0, 2, 4.4, 2.4, .22); [b.tube(pk(WHITE), [(sx * 2, .8, 0), (sx * 2, .8, 5)], .12, 5, joint=False) for sx in (-1, 1)]; awning(b, 0, 5.2, 4.6, y=.9, cols=(YEL, WHITE), out=2.5, drop=.8); b.cyl(cl('#fff2a0'), -1, -.2, 2.2, .5, 1, seg=10); [b.ball(pl('#ffd62e'), .4 + i * .5, -.2, 2.5, .3, sub=1) for i in range(3)]
        elif k % 5 == 2:                                                                     # a rug, a watermelon and a basket
            for i in range(5):
                for j in range(5): b.box(pl(RED if (i + j) % 2 else WHITE), -2 + i, -2 + j, .05, 1, 1, .12)
            b.prism(pl('#e8394a'), [(math.cos(a) * 1.1, math.sin(a) * 1.1 + 1.3) for a in (PI + q * PI / 8 for q in range(9))], -.6, .5); b.prism(pl('#3f9a4a'), [(math.cos(a) * 1.28, math.sin(a) * 1.28 + 1.3) for a in (PI + q * PI / 8 for q in range(9))], -.55, .4); b.box(pk(WOODL), 1.1, 1, .15, 1.5, 1, .9, bev=.1, seg=1); b.torus(pk(WOODL), 1.1, 1, 1, .6, .08, 10, 4)
        elif k % 5 == 3:                                                                     # a paddling pool with a flamingo in it
            b.torus(pl('#58c4d8'), 0, 0, .5, 2.3, .5, 22, 8); b.cyl(M('water', '#8fdcec'), 0, 0, .2, 2.1, .3, seg=20); b.torus(pl(PINKH), .2, .1, .8, .85, .34, 14, 7); b.tube(pl(PINKH), [(.2, -.8, .9), (.2, -1.1, 2), (.2, -.7, 2.5), (.2, -1.2, 2.5)], .2, 6)
        else: flowers(b, 0, 0, 0, 16, 2.6, (YEL, WHITE, ORANGE)); umbrella(b, 0, 0, 0, 2.6, 4.6, (TEALL, WHITE), tilt=.1)
    def autumn(b, k):
        if k % 5 == 0: [pumpkin(b, x, y, r, c) for x, y, r, c in ((0, 0, 1.5, '#f08a24'), (2.2, -.8, 1, '#e8702a'), (-1.9, -.9, .85, '#f4b24a'), (.9, -2, .6, '#f6ead0'))]
        elif k % 5 == 1:                                                                     # a heap of leaves and a rake
            b.ball(lf('#d86a24'), 0, 0, 0, 2.4, .55, sub=1); [b.ball(lf(R.choice(('#e8962a', '#c8442a', '#e8b83a', '#b8562a'))), R.uniform(-2.4, 2.4), R.uniform(-2.4, 2.4), R.uniform(.1, .9), .42, .4, sub=0) for _ in range(26)]; b.tube(pk(WOODL), [(2.4, -.6, 0), (1, .6, 4.4)], .1, 4, joint=False)
        elif k % 5 == 2:                                                                     # hay, and a scarecrow
            with b.at(1.5, .6, 0, rz=.3): b.box(M('thatch', '#e2b84a'), 0, 0, 0, 2.8, 1.8, 1.7, bev=.15, seg=1)
            pumpkin(b, 1.4, -1.2, .8); b.tube(pk(WOODD), [(-1.4, 0, -.2), (-1.4, 0, 4)], .14, 5, joint=False); b.tube(pl('#c8442a'), [(-3, 0, 3), (.2, 0, 3)], .34, 6); b.frustum(pl('#c8442a'), -1.4, 0, 1.6, 1.4, .8, 1.1, .8, 1.7); b.ball(M('thatch', '#ecd08a'), -1.4, 0, 4.3, .66, sub=1); b.lathe(M('thatch', '#a8763a'), -1.4, 0, 4.6, [(1.2, 0), (1.1, .1), (.5, .2), (0, 1.3)], 10); [b.ball(pl(INK), -1.4 + sx * .22, -.6, 4.4, .08, sub=0) for sx in (-1, 1)]
        elif k % 5 == 3: crate(b, 0, 0, 0, 1.9, .2, fill=(RED, '#d8482a', LIME)); crate(b, 2.1, -.6, 0, 1.5, .7, fill=(RED,)); [b.ball(pl(RED), x, y, .3, .3, sub=1) for x, y in ((-1.6, -1.4), (-.7, -2), (.9, -1.9))]
        else: [(b.lathe(pl('#fbeedd'), x, y, -.1, [(.3 * z, 0), (.24 * z, 1.2 * z)], 8), b.lathe(pl('#d8362e'), x, y, 1.1 * z, [(1.05 * z, 0), (.9 * z, .5 * z), (.4 * z, .9 * z), (0, 1 * z)], 12), [b.ball(pl(WHITE), x + math.cos(a) * .66 * z, y + math.sin(a) * .66 * z, 1.75 * z, .14 * z, .6, sub=0) for a in range(5)]) for x, y, z in ((0, 0, 1.3), (1.6, -.8, .8), (-1.3, -1, .6))]
    def december(b, k):
        if k % 5 in (0, 3): snowman(b, 0, 0, 0, R.uniform(.7, .9), R.choice((RED, TEAL, YEL, PINKH)), R.uniform(-.5, .5)); b.ball(pl(SNOW), 1.9, .6, 0, 1.2, .4, sub=1)
        elif k % 5 == 1: snowpine(b, 0, 0, 0, 1.15, lit=True); [b.box(pl(c), x, y, 0, 1, 1, .9, rot=x, bev=.06, seg=1) for x, y, c in ((1.9, -1.6, RED), (-1.6, -1.8, TEAL))]
        elif k % 5 == 2:                                                                     # a sledge full of presents
            [b.tube(pk(RED), [(-2.4, sy * .8, .15), (1.8, sy * .8, .15), (2.5, sy * .8, .8), (2.2, sy * .8, 1.3)], .13, 5) for sy in (-1, 1)]; b.box(pk(WOODL), -.3, 0, .6, 4, 2, .2); [(b.box(pl(c), x, 0, .8, 1.1, 1.3, h, bev=.06, seg=1), b.box(pl(WHITE), x, 0, .8, .22, 1.36, h + .04)) for x, h, c in ((-1.5, 1.4, TEAL), (-.2, 1, RED), (1, 1.5, YEL))]
        else: b.ball(pl('#eef6fc'), 0, 0, 0, 2.3, 1, sub=2); b.cyl(pl('#dcebf6'), 0, -1.9, 0, 1, 1.5, seg=12) ; b.prism(pl(INK), [(math.cos(a) * .7, math.sin(a) * 1.1) for a in (q * PI / 8 for q in range(9))], -2.95, .1); b.ball(pl(SNOW), 0, -2, 1.3, 1.05, .5, sub=2)
    def april(b, k):
        if k % 5 in (0, 3): blossom(b, 0, 0, R.uniform(.95, 1.25))
        elif k % 5 == 1:                                                                     # tulips in rows
            for j, c in enumerate((RED, YEL, PINKH, '#b06ad0')):
                for i in range(6): x, y = -2.2 + i * .88, -1.6 + j; b.tube(pl('#5aa84a'), [(x, y, -.1), (x, y, 1.1)], .09, 4, joint=False); b.lathe(pl(c), x, y, 1, [(.12, 0), (.34, .25), (.3, .75), (.12, .6)], 6); b.ball(pl('#5aa84a'), x + .2, y, .5, .3, 1.2, sub=0, sy=.4)
        elif k % 5 == 2: bunny(b, 0, 0, WHITE, .4); bunny(b, 2, .9, '#c8a07a', -.7); flowers(b, -.6, 1, 0, 9, 2.4, (PINKH, WHITE, YEL)); [b.ball(pl(c), x, -1.9, .36, .34, 1.3, sub=1) for x, c in ((-1.8, TEALL), (-1.1, PINKH), (-.4, YEL))]
        else: flowers(b, 0, 0, 0, 22, 2.8, (PINKH, WHITE, '#b89af0', YEL)); b.tube(pl('#5aa84a'), [(-1.4, .2, 0), (-1.4, .2, 1.4)], .08, 4, joint=False); [b.ball(pl('#ffe03a'), -1.4 + math.cos(a) * .4, .1, 1.5 + math.sin(a) * .4, .24, sub=0, sy=.5) for a in range(6)]
    for q, (name, make) in enumerate((('summer', summer), ('fall', autumn), ('winter', december), ('spring', april))):
        b = Build()
        for k, (x, y) in enumerate(beds):
            with b.at(x, y, height(x, y) - TOP - .1, rz=R.uniform(-.3, .3)): make(b, k * 2 + q)
        with b.at(0, 0, -TOP): town.seasons(b, rowhouses, name)
        b.done('deco_season_' + name, (0, 0, TOP))
    return houses
