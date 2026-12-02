"""The front door, from inside the hallway: the entry phone on the wall with its little screen, the door that really opens on to
the landing, the coats, and a wall where each visit's still from the door camera is hung once it has happened."""
from roomkit import *

def build():
    random.seed(108); W, D, H = 62, 32, 36; begin(W, D, H); b = Build(); t = 1.4; TL, CRM, CAP, PAPER, STRIPE = '#7fa094', '#f6eede', '#d8c4a0', '#ecdcbc', '#e0c9a2'
    dx, dw, dh, yw = 19, 10.4, 22.4, D / 2
    # ---- floor and walls; the back wall is built round the doorway, with the landing beyond it
    b.box(pk('#b07a48'), 0, 0, -1.6, W + 2 * t, D + t, 1.6, bev=.2, seg=1); b.box(pl(CAP), 0, -D / 2 - t / 2 + .1, -1.7, W + 2 * t + .3, .5, 1.8)
    for x0, x1, z0, z1 in ((-W / 2 - t, dx - dw / 2, 0, H), (dx + dw / 2, W / 2 + t, 0, H), (dx - dw / 2, dx + dw / 2, dh, H)): b.box(sc(PAPER), (x0 + x1) / 2, yw + t / 2, z0, x1 - x0, t, z1 - z0)
    b.box(pl(CAP), 0, yw + t / 2, H, W + 2 * t + .3, t + .3, .5)
    for sx in (-1, 1): b.box(sc(PAPER), sx * (W / 2 + t / 2), 0, 0, t, D, H); b.box(pl(CAP), sx * (W / 2 + t / 2), 0, H, t + .3, D + .3, .5)
    b.box(pv('#b8ae9c'), dx, yw + t + 5, -1.6, dw + 7, 10.4, 1.6); b.box(M('lit', '#f6d9a0'), dx, yw + t + 10, 0, dw + 7.4, .4, dh + 3); b.box(M('lit', '#e8c88c'), dx, yw + t + 9.7, 0, dw + 7.4, .3, 7.4)
    for sx in (-1, 1): b.box(M('lit', '#ecd09a'), dx + sx * (dw / 2 + 3.4), yw + t + 5, 0, .5, 10, dh + 3)
    b.box(pl('#d8b888'), dx, yw + t + 5, dh + 1.6, dw + 7.4, 10.4, .5); b.ball(gw('#fff0c0'), dx + 4.6, yw + t + 9.2, 15.6, .9); b.box(mt(GOLD), dx + 4.6, yw + t + 9.6, 14, .5, .4, 1.4)
    # ---- wallpaper stripes, wainscot, skirting
    k = 0; x = -W / 2 + 1.1
    while x < W / 2:
        inway = abs(x - dx) < dw / 2 + 1.6
        if not (inway and dh + 1.2 > H - 2): b.box(pl(STRIPE), x, yw - .03, dh + 1.3 if inway else 10.6, 2.2, .06, H - (dh + 1.3 if inway else 10.6))
        x += 4.4
    for sx in (-1, 1):
        for k in range(7): b.box(pl(STRIPE), sx * (W / 2 - .03), -D / 2 + 2.4 + k * 4.4, 10.6, .06, 2.2, H - 10.6)
        b.box(pl(TL), sx * (W / 2 - .2), 0, 0, .4, D, 9.8); b.box(pl(CRM), sx * (W / 2 - .3), 0, 9.8, .6, D, .8, bev=.1, seg=1); b.box(pl(CRM), sx * (W / 2 - .3), 0, 0, .6, D, 1.2)
        for k in range(4): b.box(pl(shade(TL, .84)), sx * (W / 2 - .43), -D / 2 + 4.2 + k * 7.8, 2.4, .08, 6, 5.6)
    for x0, x1 in ((-W / 2, dx - dw / 2 - .9), (dx + dw / 2 + .9, W / 2)):
        b.box(pl(TL), (x0 + x1) / 2, yw - .2, 0, x1 - x0, .4, 9.8); b.box(pl(CRM), (x0 + x1) / 2, yw - .3, 9.8, x1 - x0, .6, .8, bev=.1, seg=1); b.box(pl(CRM), (x0 + x1) / 2, yw - .3, 0, x1 - x0, .6, 1.2)
        n = max(1, round((x1 - x0) / 8.4)); pw = (x1 - x0) / n
        for k in range(n): b.box(pl(shade(TL, .84)), x0 + pw * (k + .5), yw - .43, 2.4, pw - 2.2, .08, 5.6); b.box(pl(shade(TL, 1.16)), x0 + pw * (k + .5), yw - .46, 2.7, pw - 3, .06, 5)
    # ---- the doorway's casing, the mat
    for sx in (-1, 1): b.box(pl('#5a3a26'), dx + sx * (dw / 2 + .45), yw - .25, 0, .9, .7, dh + .9, bev=.12, seg=1)
    b.box(pl('#5a3a26'), dx, yw - .25, dh, dw + 1.8, .7, .9, bev=.12, seg=1); b.box(pk('#8a6a48'), dx, yw + t / 2, -.02, dw, t + .4, .12)
    b.box(pl('#6e4628'), dx, yw - 4.2, 0, dw + 1.4, 4.6, .26, bev=.1, seg=1)
    with b.at(dx, yw - 4.75, .28, rx=-PI / 2): b.text(pl('#f3e6cc'), 'WELCOME', 0, 0, 0, 1.45, .08, font='Fredoka-Bold')
    mark('out', dx, yw + t + 4, 0); mark('in', dx - 9.5, yw - 13.5, 0)
    # ---- the entry phone: a cream box on the wall with the screen in it, a grille and a place for the slider
    ix, top = 2.4, 30.4; b.box(pl('#ece7dc'), ix, yw - .55, top - 19.4, 14.4, 1.1, 19.4, bev=.5, seg=2); b.box(pl('#17161a'), ix, yw - 1.14, top - 10.9, 12.9, .1, 9.95)
    with b.at(ix, yw - 1.0, top - 5.9): picture(b, 'screen', 12.27, 9.33, col='#17161a', edge=.32)
    for i in range(5):
        for j in range(3): b.box(pl('#b9b2a4'), ix - 4 + i * .6, yw - 1.13, top - 12.7 + j * .6, .26, .1, .26)
    mark('led', ix + 4.67, yw - 1.22, top - 12.6); mark('track', ix, yw - 1.16, top - 16.6); mark('moth', ix + 9.6, yw - 3, top - 3.6); mark('phone', ix, yw - 1.3, top - 9.7)
    # ---- where the stills go, one frame to a visit, over a table with a plant and the bowl for the spare key
    for n, (x, z, w, h) in enumerate(((-18.9, 27.4, 6.8, 4.182), (-10.1, 27.4, 6.8, 4.182), (-18.9, 21.3, 6.8, 4.182), (-10.1, 21.3, 6.8, 3.819)), 1):
        with on_wall(b, 'back', x, z): picture(b, f'log{n}', w, h, col='#6e4628', mount=.22, edge=.42)
    table(b, -14.5, yw - 2.6, 14, 4.2, 8, '#8a5c38', round_=False); plant(b, -18.6, yw - 2.6, 8, 1, 'spiky', '#e8dcc0', '#4a8a58')
    b.lathe(pl('#f4ecda'), -11, yw - 2.6, 8, [(.9, 0), (1.5, .7), (1.4, .7), (.8, .16)], 12); b.torus(mt(GOLD), -11.2, yw - 2.6, 8.5, .34, .09, 8, 4); b.box(mt(GOLD), -10.5, yw - 2.6, 8.44, 1, .16, .12); b.box(mt(GOLD), -10.2, yw - 2.48, 8.44, .16, .3, .12)
    # ---- the coats on their hooks, the umbrellas, a runner along the floor
    with on_wall(b, 'back', -27, 23.6):
        b.box(pk('#6e4628'), 0, -.3, 0, 7.6, .6, .8, bev=.12, seg=1)
        for i in range(3): b.tube(mt('#c9a45c'), [(-2.5 + i * 2.5, -.5, .3), (-2.5 + i * 2.5, -1.3, .3), (-2.5 + i * 2.5, -1.4, .8)], .14, 5)
        for dx_, c, L_ in ((-2.5, '#cdb48e', 9.4), (0, '#27305a', 10.2)):
            b.box(pl(c), dx_, -1.3, -L_ + .2, 2.5, 1.5, L_, bev=.7, seg=2); b.box(pl(shade(c, .86)), dx_, -2.02, -L_ + .8, .3, .1, L_ - 1.6)
    with b.at(28, yw - 3, 0):
        b.lathe(mt('#8a6a48'), 0, 0, 0, [(1.5, 0), (1.5, 5.6), (1.7, 5.6), (1.7, 6)], 12)
        for a, c in ((.5, '#c8262c'), (2.6, '#27305a')): b.tube(pl(c), [(math.cos(a) * .5, math.sin(a) * .5, .4), (math.cos(a) * 1.1, math.sin(a) * 1.1, 9.6)], .34, 6, joint=False); b.torus(pk(WOODD), math.cos(a) * 1.2, math.sin(a) * 1.2, 10.3, .55, .13, 8, 4, sweep=PI, a0=a)
    rug(b, -4, -3, 34, 10, '#9a4a3c', '#e8c890')
    b.done('room')
    # ---- the door itself, hung on its right-hand edge so that it swings in towards the viewer
    d = Build(); d.box(pk('#8a4a34'), -dw / 2, -.32, .1, dw - .2, .56, dh - .2, bev=.12, seg=1)
    for z0, hh in ((1.6, dh * .4), (dh * .5, dh * .42)):
        for y in (-.62, -.02): d.box(pk('#6e3826'), -dw / 2, y, z0, dw * .72, .08, hh)
        d.box(pk('#96543c'), -dw / 2, -.66, z0 + .5, dw * .72 - 1, .06, hh - 1)
    for y in (-.95, .3): d.ball(mt('#f2cf62'), -dw + 1.4, y, dh * .47, .5)
    d.done('door', (dx + dw / 2, yw - .05, 0), {'open': [AX['z'], 1.78]})
    camera((1, -2, 17.4), ph=1.3, w=58, h=34, lim={'d': [.55, 1.5], 'th': .5})
    light(sky='#fff6e6', ground='#b8a488', fill=.64, sun='#fff0da', key=1.05, lamps=.6)
