"""The medal room: the wall of framed clips and photos from the first 5K, the hook the medal hangs on, the bench with the
running shoes; and, out of the door to the right, the stretch of park the race is run on, with its finish arch."""
from roomkit import *

def build():
    random.seed(105); W, D, H = 66, 36, 36; begin(W, D, H); b = Build(); TL, CRM, OR = '#5f8a80', '#f3ead4', '#e8641c'
    shell(b, sc('#efdcb8'), pk('#a8743f'), trim=CRM, cap='#d8c4a0')
    # ---- panelled wainscot round the walls
    b.box(pl(TL), 0, D / 2 - .2, 1.7, W, .4, 8.3); b.box(pl(CRM), 0, D / 2 - .32, 10, W, .64, .7, bev=.1, seg=1)
    for k in range(8): b.box(pl(shade(TL, .84)), -W / 2 + 4.4 + k * 8.2, D / 2 - .44, 3, 6.2, .08, 5.6); b.box(pl(shade(TL, 1.18)), -W / 2 + 4.4 + k * 8.2, D / 2 - .47, 3.3, 5.4, .06, 5)
    for sx in (-1, 1):
        b.box(pl(TL), sx * (W / 2 - .2), 0, 1.7, .4, D, 8.3); b.box(pl(CRM), sx * (W / 2 - .32), 0, 10, .64, D, .7, bev=.1, seg=1)
        for k in range(4): b.box(pl(shade(TL, .84)), sx * (W / 2 - .44), -D / 2 + 4.8 + k * 8.8, 3, .08, 6.6, 5.6)
    # ---- the wall of frames: three clips and two photos, each frame the shape of its picture
    for name, x, z, w, h in (('finish', -18.5, 21.6, 8.1, 14.4), ('medal', -8.3, 21.6, 8.1, 14.4), ('us', 6, 27.3, 14, 7.855), ('train2', 6, 16.6, 10.8, 8.1), ('train1', 20.2, 21.6, 9.4, 13.333)):
        with on_wall(b, 'back', x, z): picture(b, name, w, h, col='#8a5c38', mount=.35, edge=.6)
    # ---- the hook, and the outline of what belongs on it
    hx, hz, s, drop = -28, 29.6, 3.6, 9.4; b.cyl(mt('#8a6a48'), hx, D / 2 - .2, hz - .2, .5, .4, seg=10); b.tube(mt('#8a6a48'), [(hx, D / 2, hz), (hx, D / 2 - .9, hz), (hx, D / 2 - 1, hz + .45)], .14, 6)
    mark('hook', hx, D / 2 - .7, hz); mark('medal', hx, D / 2 - 1.2, hz - drop - s); mark('bib', 29.5, D / 2 - .3, 23.6)
    g = Build(); cz = hz - drop - s
    def dash(p, q, n):
        dx, dz = q[0] - p[0], q[1] - p[1]; L = math.hypot(dx, dz); nx, nz = -dz / L * .09, dx / L * .09
        for k in range(n):
            a = (p[0] + dx * (k + .2) / n, p[1] + dz * (k + .2) / n); c = (p[0] + dx * (k + .8) / n, p[1] + dz * (k + .8) / n)
            g.prism(pl('#b08c62'), [(a[0] + nx, a[1] + nz), (c[0] + nx, c[1] + nz), (c[0] - nx, c[1] - nz), (a[0] - nx, a[1] - nz)], D / 2 - .07, .06)
    for p, q in (((0, s), (s, 0)), ((s, 0), (0, -s)), ((0, -s), (-s, 0)), ((-s, 0), (0, s))): dash((hx + p[0], cz + p[1]), (hx + q[0], cz + q[1]), 5)
    dash((hx, hz - .8), (hx, cz + s), 7); g.done('ghost')
    m = Build(); m.prism(pl(OR), [(-.42, 0), (.42, 0), (1, -drop - .2), (-1, -drop - .2)], -.1, .14); m.prism(pl('#f08a3c'), [(-.12, 0), (.12, 0), (.16, -drop), (-.16, -drop)], -.16, .08)
    m.prism(mt('#d9a93c'), [(0, -drop - 2 * s), (s, -drop - s), (0, -drop), (-s, -drop - s)], -.5, .5); m.torus(mt('#b98a2c'), 0, -.3, -drop + .1, .5, .12, 10, 4)
    m.done('medal', (hx, D / 2 - .7, hz), {'tap': 'medal', 'tip': 'The medal', 'swing': [AX['y'], .035, 1.4, 0, .28], 'hop': .3})
    # ---- the bench, the two pairs of running shoes, the rug
    with b.at(0, -7.5, 0, sy=.5): rug(b, 0, 0, 34, 34, '#b5533c', '#f4d9a0', round_=True)
    bx, by, bz = 0, -6, 5.3; b.box(pk('#a8774c'), bx, by, bz - .7, 24, 5, .7, bev=.18, seg=1)
    for sx in (-1, 1):
        for sy in (-1, 1): b.box(pk('#6e4628'), bx + sx * 10.4, by + sy * 1.8, 0, .9, .9, bz - .7)
        b.box(pk('#6e4628'), bx + sx * 10.4, by, 1.6, .5, 3.4, .5)
    mark('bench', bx, by, bz)
    sh = Build()
    def shoe(x, y, col):
        sh.box(pl('#f4f1e8'), x, y, 0, 3.7, 1.35, .36, bev=.14, seg=1); sh.ball(pl(col), x - .75, y, .86, .78, 1.02, sx=1.05, sy=.8); sh.ball(pl(col), x + .72, y, .56, .72, .62, sx=1.62, sy=.84)
        sh.ball(pl(shade(col, .6)), x - .78, y, 1.46, .44, .5, sub=1, sy=.75)
        for k in range(3): sh.box(pl('#f4f1e8'), x - .05 + k * .42, y, .98 - k * .13, .13, .9, .08, rot=.2)
    for x, col in ((-4.6, '#5c2a4a'), (4.2, '#22222a')): shoe(x, -.85, col); shoe(x + .7, .85, col)
    sh.done('shoes', (bx, by, bz), {'tap': 'run', 'tip': 'The running shoes', 'bob': [.1, 2.6, 0], 'hop': .9})
    bottle(b, bx - 10.2, by + .6, bz, '#8fc4d8', 2.6, .5, WHITE); bottle(b, bx + 10.6, by - .5, bz, '#f08a3c', 2.6, .5, WHITE)
    # ---- a plant that has gone autumn, the kit bag, spare cones, a window on to the park and the door out to it
    with b.at(27, 11, 0):
        b.lathe(pl('#c0683e'), 0, 0, 0, [(1.7, 0), (2.4, 4), (2.6, 4), (2.6, 4.6), (2.2, 4.6)], 12)
        b.cyl(pl('#4a3a2c'), 0, 0, 4.2, 2.2, .3, seg=12)
        with b.at(0, 0, 4.3): tree3(b, random.Random(11), h=11.5, leaf=('#d9a53a', '#c66c32', '#e8c860', '#a8582c'), bark='#6a4a32', dens=.75, size=.85, lod=2)
    with b.at(-26.5, -9, 0, rz=.5):
        b.ball(pl('#5c2a4a'), 0, 0, 2.1, 2.2, .95, sx=1.8); b.box(pl('#44203a'), 0, 0, 3.6, 5.4, .5, .5, bev=.2, seg=1); b.tube(pl('#22222a'), [(-2.2, -.6, 3.6), (-1.2, -.8, 5.4), (1.2, -.8, 5.4), (2.2, -.6, 3.6)], .16, 5)
    for k in range(3): b.lathe(pl(OR), -27.4, 12.6, k * .85, [(1.7, 0), (1.7, .22), (1.2, .22), (.34, 4.6), (0, 4.7)], 10); b.lathe(pl(WHITE), -27.4, 12.6, k * .85 + 1.9, [(.94, 0), (.7, 1)], 10)
    with on_wall(b, 'left', 1, 13.4): win(b, 10, 12.4, sky='#cfe6f2', frame=CRM, mull=(1, 1)); b.ball(lf('#d9a53a'), -2.4, -.16, 3.4, 3, .9, sy=.04); b.ball(lf('#c66c32'), 2.8, -.16, 2.2, 2.6, .9, sy=.04)
    with on_wall(b, 'right', 1, 0): door_in(b, 9.4, 20.5, '#4f7a70', frame=CRM, glass=.42, sky='#cfe6f2')
    bunting(b, (-W / 2 + .6, D / 2 - .7, H - .5), (W / 2 - .6, D / 2 - .7, H - .5), 26, 1.2, cols=('#d9a53a', '#c66c32', '#e8c860', OR, CRM), size=1.5)
    b.done('room')
    # ---- the park: only its bed is fixed; the path, the trees and whatever is in the way are moved past by the page
    CX = 150; mark('park', CX, 0, 0)
    p = Build(); p.box(pl('#7a5a3c'), 0, 5, -1.6, 160, 80, 1.56, bev=.2, seg=1); p.fx('leaf', -30, 8, 26); p.fx('leaf', 2, 11, 27); p.fx('leaf', 32, 7, 25); p.done('park', (CX, 0, 0))
    for i, leaf in enumerate(('#d9a53a', '#c66c32', '#4f9a50', '#c8a83a')):
        t = Build(); tree(t, 0, 0, 0, s=3.1 + (i % 2) * .3, leaf=leaf, fine=False); t.done(f'tree{i}', (CX, 15, 0))
    c = Build(); c.box(pl('#c9501a'), 0, 0, 0, 2.7, 2.7, .28, bev=.08, seg=1); c.lathe(pl(OR), 0, 0, .28, [(1.05, 0), (.3, 3.7), (0, 3.8)], 12); c.lathe(pl(WHITE), 0, 0, 1.75, [(.76, 0), (.57, .95)], 12); c.done('cone', (CX, -2, 0))
    q = Build()
    PL = [lf(c) for c in ('#d9a53a', '#c66c32', '#e8c860', '#a8582c')]; pr = random.Random(5); q.ball(PL[3], 0, 0, -.5, 2.4, .7, sub=1, sx=1.5)
    with q.at(0, 0, 0, sx=1.5, sz=.62): lobe(q, pr, PL, (0, 0, -.6), 2.7, 150, 1.25)
    for k in range(26): a = pr.uniform(0, TAU); r = pr.uniform(3.6, 6.4); x_, y_ = math.cos(a) * r * 1.3, math.sin(a) * r * .8; t = pr.uniform(0, TAU); q.raw(pr.choice(PL), [(x_ + math.cos(t) * .6, y_ + math.sin(t) * .6, .04), (x_ - math.sin(t) * .3, y_ + math.cos(t) * .3, .1), (x_ - math.cos(t) * .6, y_ - math.sin(t) * .6, .04), (x_ + math.sin(t) * .3, y_ - math.cos(t) * .3, .08)], [(0, 1, 2, 3)])
    q.done('pile', (CX + 8, -2, 0))
    for km in range(1, 5):
        s_ = Build(); s_.box(pk(WOODD), 0, 0, 0, .6, .6, 8.6); s_.box(pl(OR), 0, -.32, 8.2, 6, .4, 4.2, bev=.16, seg=1); s_.box(pl('#fdfbf4'), 0, -.46, 8.5, 5.3, .3, 3.6, bev=.1, seg=1); s_.text(pl(OR), f'{km}K', 0, -.66, 9.4, 2.3, .12, font='Fredoka-Bold'); s_.done(f'km{km}', (CX - 20 + km * 8, 7, 0))
    a = Build(); LM, LD = '#c8e23e', '#9cba1e'
    for sx in (-1, 1):
        a.tube(pl(LM), [(sx * 9, 0, 0), (sx * 9, 0, 23)], 1.75, 12, joint=False); a.ball(pl(LM), sx * 9, 0, 23, 1.75)
        for k in range(4): a.torus(pl(LD), sx * 9, 0, 4.4 + k * 4.6, 1.74, .12, 12, 4)
        a.tube(pl(INK), [(sx * 5, 0, 21.4), (sx * 5, 0, 20.2)], .08, 4, joint=False)
    a.tube(pl(LM), [(-9, 0, 23), (9, 0, 23)], 1.75, 12, joint=False)
    for k in range(3): a.box(pl(LD), -4.5 + k * 4.5, 0, 21.2, .24, 3.56, 3.6)
    a.box(pl('#7a3418'), 0, -.2, 11.8, 13.4, .4, 8.6, bev=.12, seg=1); a.box(pl('#c9501a'), 0, -.32, 11.8, 13.4, .2, 2.5)
    a.text(pl('#fbf3df'), 'THE RIVERSIDE CHURCH', 0, -.5, 19.1, .74, .1, font='Fredoka-Bold'); a.text(pl('#fbf3df'), 'TURKEY', 0, -.5, 16.5, 2.25, .14, font='Fredoka-Bold'); a.text(pl('#fbf3df'), 'TROT', 0, -.5, 14.1, 2.25, .14, font='Fredoka-Bold')
    a.text(pl('#f2cf62'), '5K', -2.7, -.5, 12.5, .92, .1, font='Fredoka-Bold'); a.ball(pl('#f2cf62'), -1.5, -.5, 12.84, .14, sub=1); a.text(pl('#f2cf62'), 'FINISH', 1.1, -.5, 12.5, .92, .1, font='Fredoka-Bold')
    a.done('arch', (CX + 30, -1.5, 0)).rotation_euler = (0, 0, -PI / 4)
    camera((0, -3, 17.6), ph=1.3, w=62, h=35, lim={'d': [.55, 1.5], 'th': .5})
    light(bg='#c4dcec', bg2='#f6eed8', sky='#fff6e6', ground='#b8a488', fill=.66, sun='#fff0da', key=1.05, lamps=.3)
