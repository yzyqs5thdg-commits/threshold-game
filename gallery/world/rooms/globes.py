"""The snow-globe shop: five places she knows, each under glass, on the sill of a shop window with snow coming down in the street.
globes.js does the shaking and the snow."""
from roomkit import *

def base(b, col, col2):
    b.lathe(pk(col), 0, 0, 0, [(5.4, 0), (5.6, .4), (5.2, 1), (4.7, 1.3), (4.8, 2.6), (5.1, 3), (4.9, 3.4), (0, 3.4)], 32); b.torus(mt(GOLD), 0, 0, 2, 4.86, .2, 32, 6); b.torus(mt(GOLD), 0, 0, 3.4, 4.8, .16, 32, 6)
    with b.at(5.7, 0, 1.6, ry=PI / 2): b.torus(mt(GOLD), 0, 0, .3, .8, .16, 14, 5); b.cyl(mt(GOLD), 0, 0, -.6, .2, 1, seg=8)
def ground(b, col): b.lathe(pl(col), 0, 0, 3.4, [(4.4, 0), (4.6, .5), (3.6, .86), (0, 1)], 28)

def build():
    rnd = random.Random(4); W, D, H = 72, 26, 34; begin(W, D, H); b = Build()
    b.box(pk('#6a3f2a'), 0, 0, -2, W + 12, D, 2, bev=.3, seg=1); b.box(pk('#8a5638'), 0, -D / 2, -2.6, W + 12, 1.4, 2.8, bev=.3, seg=1)
    with b.at(0, D / 2 - 2, 0): 
        b.box(M('lit', '#27346a'), 0, 3.4, 0, W + 10, .3, H); b.box(M('lit', '#4a3f7a'), 0, 3.2, 0, W + 10, .2, 7)
        for i in range(9):
            x = -36 + i * 9; h = rnd.uniform(14, 25); b.box(pl(('#2c2f56', '#3a2f56', '#252a4c')[i % 3]), x, 2.6, 0, 8.6, .6, h)
            for k in range(int(h / 3.4)):
                for q in (-1, 0, 1):
                    if rnd.random() < .62: b.box(gw(rnd.choice(('#ffd88a', '#ffe8b0', '#ffc070'))), x + q * 2.5, 2.2, 2 + k * 3.3, 1.2, .1, 1.8)
            b.box(pl('#f4f6ff'), x, 2.4, h, 8.9, 1.1, .7, bev=.3, seg=1)
        for x in (-18, 18): b.tube(pl(IRON), [(x, 1.4, 0), (x, 1.4, 17)], .3, 6); b.ball(gw('#ffe9a6'), x, 1.4, 18, 1.5); b.fx('glow', x, 1.2, 18, s=13, c=[1, .82, .5])
        for x in (-39, -13, 13, 39): b.box(pl('#b03a4a'), x, 0, 0, 1.3, 1.3, H, bev=.2, seg=1)
        for z in (0, 21, H - 1.4): b.box(pl('#b03a4a'), 0, 0, z, W + 8, 1.2, 1.4, bev=.2, seg=1)
    for p, q in (((-39, D / 2 - 3.4, 31), (-13, D / 2 - 3.4, 31)), ((-13, D / 2 - 3.4, 31), (13, D / 2 - 3.4, 31)), ((13, D / 2 - 3.4, 31), (39, D / 2 - 3.4, 31))):
        pts = sag(p, q, 26, 3.4)
        for x, y, z in pts: b.ball(lf('#2f6a48'), x, y, z, .95, sub=1); b.ball(lf('#3f7f55'), x + .5, y - .5, z + .3, .7, sub=1)
        for i, (x, y, z) in enumerate(pts[1::3]): b.ball(bu(LIGHTS[i % 5]), x, y - 1, z - .4, .5, sub=2)
        x, y, z = p; b.ball(pl('#d8283c'), x, y - 1.2, z, 1, sub=2); [b.lathe(pl('#d8283c'), x + s * 1.6, y - 1.2, z - .8, [(0, 0), (1.1, .5), (1.2, 1.4), (0, 2)], 10) for s in (-1, 1)]
    for x, w, h, c, r in ((-35.5, 6, 5, '#4f9a8a', '#ffe9b0'), (-36, 4, 3, '#f0a0bc', '#ffffff'), (36, 6.4, 4.6, '#d2463a', '#ffe9b0'), (35.4, 4, 3.4, '#5a78c8', '#ffffff')):
        z = 0 if h > 4 else (5 if x < 0 else 4.6); b.box(pl(c), x, 5, z, w, w * .8, h, bev=.16, seg=1); b.box(pl(r), x, 5, z - .02, .9, w * .8 + .1, h + .08); b.box(pl(r), x, 5, z - .02, w + .1, .8, h + .08)
        if h < 4: [b.torus(pl(r), x + s * .8, 5, z + h + .4, .62, .22, 12, 5) for s in (-1, 1)]
    cat(b, 30.4, -5.6, 0, col='#e8a85a', rz=.5, s=2.3); b.done('room')

    # ---- New York
    g = Build(); base(g, '#7a2f3f', GOLD); ground(g, '#eef2fb'); z = 4.2
    for x, y, w, h, c in ((-2.5, 1.6, 1.3, 3.2, '#7a86b0'), (-1.2, 2.4, 1.2, 4.4, '#a06a5a'), (1.7, 2.2, 1.3, 3.8, '#8a78a8'), (2.8, 1.1, 1.1, 2.6, '#b98a5a'), (-3.2, .4, .9, 1.9, '#c0785a')):
        g.box(pl(c), x, y, z, w, w, h); g.box(pl('#fbfcff'), x, y, z + h, w + .12, w + .12, .16)
        for k in range(int(h / .62)): [g.box(gw('#ffe0a0'), x + q * w * .27, y - w / 2 - .02, z + .25 + k * .6, w * .2, .04, .32) for q in (-1, 0, 1)]
    for w, z0, h in ((1.7, 0, 3), (1.2, 3, 1.8), (.8, 4.8, .8), (.4, 5.6, .5)): g.box(st('#e2d8c4'), .2, 2.6, z + z0, w, w, h)
    g.lathe(mt(SILVER), .2, 2.6, z + 6.1, [(.14, 0), (.03, 1.5)], 6); g.box(M('lit', '#7ab0ff'), .2, 2.6, z + 4.6, 1.26, 1.26, .2)
    with g.at(2.5, -1.7, z + .02, rz=-.35, s=.36): car(g, YEL, True)
    mark('nf', 1.3, -1.9, z + .1); mark('nj', 0, -1.9, z + .1); g.ball(cl('#dff0ff'), 0, 0, 8.6, 5.7, sub=4); g.done('globe2', (0, -2, 0))
    # ---- the Lake in the Park, with a turtle who is in no hurry
    g = Build(); base(g, '#4a5a3a', GOLD); ground(g, '#dfeee0'); g.lathe(wa('#5ab0b8'), -.3, -1, z + .16, [(3.1, 0), (3, .08), (0, .08)], 24)
    for x, y, s in ((-2.8, 2, .2), (2.6, 2.1, .22), (.2, 3, .24)): tree(g, x, y, z, s, 'round', leaf='#d88a3a' if x > 1 else '#5f9a4a')
    g.torus(st('#d9cdb8'), 1.2, 1.2, z, 1.5, .24, 20, 6); 
    with g.at(-1, -1.5, z + .24): g.ball(pl('#5f9c4c'), 0, 0, .3, .95, .66, sub=3); g.torus(pl('#a8d07a'), 0, 0, .16, .92, .13, 20, 5); g.ball(pl('#a8d07a'), .1, -1.2, .5, .42, sub=2); [g.ball(pl('#2a2a33'), .1 + s * .17, -1.54, .62, .07, sub=1) for s in (-1, 1)]; [g.ball(pl('#a8d07a'), sx * .8, sy * .6, .1, .3, .6, sub=2) for sx in (-1, 1) for sy in (-1, 1)]; g.lathe(pl('#d8283c'), .1, -1.2, .86, [(.34, 0), (.3, .12), (0, .6)], 10); g.ball(pl(WHITE), .1, -1.2, 1.5, .13, sub=1)
    duck(g, 1.7, -1.7, z + .24, s=.42, rz=.8); g.ball(cl('#e2f4ff'), 0, 0, 8.6, 5.7, sub=4); g.done('globe1', (-14, -3.4, 0))
    # ---- the island
    g = Build(); base(g, '#2f6a7a', GOLD); ground(g, '#f7e4b4'); g.lathe(wa('#4ad0dc'), 1.4, -1.7, z + .02, [(2.9, 0), (2.8, .1), (0, .1)], 22); palm(g, -1.8, 1.4, z, h=5.6, lean=.25); palm(g, -.2, 2.4, z, h=4.4, lean=.2, rz=2); umbrella(g, -2.2, -1.3, z, r=1.3, h=2.4, cols=('#ff6aa0', WHITE), tilt=.2)
    with g.at(1.6, -1.8, z + .12, rz=.5, s=.62): g.frustum(pl('#fffaf0'), 0, 0, 0, 1, 3, .7, 1.6, 4.2); g.tube(pk(WOOD), [(0, 0, .5), (0, 0, 5.4)], .09, 5); g.prism(pl('#ff8a3a'), [(.14, 1.2), (2.2, 1.2), (.14, 5.2)], 0, .06)
    g.ball(cl('#e2f4ff'), 0, 0, 8.6, 5.7, sub=4); g.done('globe3', (14, -3.4, 0))
    # ---- the desert
    g = Build(); base(g, '#a8482f', GOLD); ground(g, '#e8b878'); saguaro(g, -2, 1, z, h=4.6, s=.8); saguaro(g, 2.5, 1.8, z, h=3.4, s=.7); agave(g, 2.4, -1.4, z, s=.6)
    for k in range(4): g.box(st('#efd8ac'), .4, 1.9, z + k * .7, 3.6 - k * .8, 2.8 - k * .5, .7)
    pts = sag((-3.4, -.6, z + 4), (3.4, -.6, z + 4), 7, .8); g.tube(pl(WHITE), pts, .03, 3, joint=False)
    for i, (u, v) in enumerate(zip(pts, pts[1:])): mx, mz = (u[0] + v[0]) / 2, (u[2] + v[2]) / 2; g.prism(pl(('#ff5a8c', '#ffd23a', '#38c0b0', '#b06ae0')[i % 4]), [(mx - .4, mz), (mx + .4, mz), (mx + .4, mz - .8), (mx, mz - .64), (mx - .4, mz - .8)], -.65, .05)
    g.ball(cl('#fff0e2'), 0, 0, 8.6, 5.7, sub=4); g.done('globe4', (27, -1.6, 0))
    # ---- and lunch
    g = Build(); base(g, '#8a2a2a', GOLD); ground(g, '#fbeee0')
    g.lathe(pk('#d9b06a'), 0, 0, z, [(3.3, 0), (3.4, .3), (3.4, 1.5), (3.1, 1.5), (3.1, .7), (0, .7)], 30); g.torus(pk('#b98a4a'), 0, 0, z + .5, 3.42, .14, 30, 5); g.torus(pk('#b98a4a'), 0, 0, z + 1.4, 3.42, .14, 30, 5)
    for i in range(6):
        a = i * TAU / 5; x, y = (math.cos(a) * 1.9, math.sin(a) * 1.9) if i < 5 else (0, 0)
        with g.at(x, y, z + .7 + (.35 if i == 5 else 0)): g.lathe(pl('#fff2dc'), 0, 0, 0, [(0, 0), (.8, .1), (.94, .5), (.66, 1), (.2, 1.3), (.24, 1.5), (0, 1.54)], 14); [g.ball(pl('#2b1a20'), s * .26, -.86, .56, .08, sub=1) for s in (-1, 1)]; [g.ball(pl('#ff9aa8'), s * .5, -.74, .42, .13, .6, sub=1) for s in (-1, 1)]
    for s in (-.2, .2): g.tube(pl('#c8283a'), [(-2.6, -2.9 + s, z + 1.7), (3.2, -2.3 + s, z + 2)], .09, 5)
    g.ball(cl('#fff0e2'), 0, 0, 8.6, 5.7, sub=4); g.done('globe0', (-27, -1.6, 0))
    camera((0, 0, 13.4), ph=1.42, w=70, h=34, lim={'d': [.2, 1.3], 'th': .5, 'ph': [1.1, 1.55]})
    light(bg='#27346a', bg2='#4a3f7a', sky='#dfe4ff', ground='#c08a6a', fill=.6, sun='#ffe2b8', key=1.05, lamps=1, from_=(-.4, -.8, .7))
