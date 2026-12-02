"""The photo booth's room: teal walls over cream panelling and a chequered floor; a line along the wall for the real strips to hang from
(the page hangs them), the painting on its easel with a stool of paints beside it, a poster, a clock, a gumball machine, a plant,
and the booth itself: red, with a lit sign and a row of bulbs, a curtain across the doorway, and a panel with a lens,
a window for the newest strip and the slot the strips drop into."""
from roomkit import *

put = lambda bb, name, x=0, y=0, z=0, **a: bb.done(name, (x, y, z), a or None)
STRIPS = (('wburg', .355, -.02), ('jargee1', .334, .015), ('amnh', .39, -.01), ('shades', .411, .02), ('guin', .364, -.012), ('colour', .347, -.015), ('jargee2', .343, .01), ('nyc', .361, -.02), ('hot', .328, .014), ('iny', .323, .018))

def slot(b, name, w, h, y=0):
    """A place for the page to put a picture, where the builder stands (facing -y)."""
    M_ = b.stack[-1]; rot = M_.to_3x3().normalized()
    DATA['frames'].append({'n': name, 'p': [round(v, 2) for v in ax3(M_ @ Vector((0, y, 0)))], 'u': [round(v, 4) for v in ax3(rot @ Vector((1, 0, 0)))], 'v': [round(v, 4) for v in ax3(rot @ Vector((0, 0, 1)))], 'w': w, 'h': h})

def build():
    random.seed(404); W, D, H = 62, 28, 34; begin(W, D, H); b = Build(); yb = D / 2
    shell(b, sc('#2c5560'), M('check', '#26222c'), trim='#efe2c6', cap='#3a2a22')
    b.box(pk('#efe2c6'), 0, yb - .14, 1.7, W, .28, 8.6); b.box(pk('#e0d2b4'), 0, yb - .3, 10.3, W, .6, .5, bev=.1, seg=1)
    for k in range(13): b.box(pk('#e6d8ba'), -W / 2 + 2.6 + k * 4.75, yb - .3, 2.6, 3.6, .08, 6.6, bev=.06, seg=1)
    for sx in (-1, 1): b.box(pk('#efe2c6'), sx * (W / 2 - .14), 0, 1.7, .28, D, 8.6); b.box(pk('#e0d2b4'), sx * (W / 2 - .3), 0, 10.3, .6, D, .5, bev=.1, seg=1)
    # ---- the line, and a white card with a peg for every strip (the photographs themselves come from the page)
    x0, x1, lz = -28, 13.5, 28.6; n = len(STRIPS); gap = (x1 - x0) / n; th = 11.2
    pts = [(x0 + (x1 - x0) * i / 24, yb - .5, lz + math.sin(i / 24 * PI) * -1.1) for i in range(25)]
    b.tube(pl('#f4ead6'), pts, .07, 4, joint=False)
    for x in (x0, x1): b.box(mt('#b89a5c'), x, yb - .3, lz - .3, .5, .6, .6)
    for i, (sid, a, rot) in enumerate(STRIPS):
        x = x0 + gap * (i + .5); z = lz + math.sin((x - x0) / (x1 - x0) * PI) * -1.1; w = th * a
        with b.at(x, yb - .55, z, ry=rot):
            b.box(pl('#f4f1e8'), 0, 0, -th - .5, w + .3, .06, th + .3); b.box(pl('#e2b074'), 0, -.12, -.9, .5, .22, 1.3, bev=.05, seg=1); b.box(pl('#8a5c38'), 0, -.24, -.36, .5, .02, .06)
            with b.at(0, 0, -.35 - th / 2): slot(b, 's_' + sid, w, th, -.05)
    # ---- the easel and the painting; a stool of paints
    ex, ey = -15.5, 2.5
    for sx in (-1, 1): b.tube(pk('#8a5c38'), [(ex + sx * 5, ey - .6, 0), (ex + sx * 1.2, ey + .5, 22)], .28, 5, joint=False)
    b.tube(pk('#8a5c38'), [(ex, ey + 4.4, 0), (ex, ey + .7, 21)], .26, 5, joint=False); b.box(pk('#8a5c38'), ex, ey - .5, 8.2, 13.6, 1.1, .5, bev=.1, seg=1)
    with b.at(ex, ey - .7, 13.1, rx=.12):
        b.box(pl('#fbf6ea'), 0, .1, -4.25, 13.6, .3, 8.5, bev=.06, seg=1); slot(b, 'met', 12.9, 8.24, -.1)
    with b.at(ex + 9.4, ey - .4, 0):
        b.cyl(pk('#8a5c38'), 0, 0, 4.6, 2, .5, seg=14)
        for k in range(3): a = k * TAU / 3 + .4; b.tube(pk('#7a4f33'), [(math.cos(a) * 1.4, math.sin(a) * 1.4, 4.6), (math.cos(a) * 1.9, math.sin(a) * 1.9, 0)], .18, 5, joint=False)
        for k, c in enumerate(('#c8463a', '#2f62c0', '#f2c21c', '#2f8a8c', '#f4a8c0')): b.cyl(pl(c), -1 + k * .5, (k % 2) * .7 - .3, 5.1, .28, .5, seg=8); b.cyl(mt('#d9dce2'), -1 + k * .5, (k % 2) * .7 - .3, 5.6, .16, .2, seg=6)
        b.lathe(cl('#eef6f8'), 1, .6, 5.1, [(.5, 0), (.6, 1.2), (.56, 1.2), (.46, .08), (0, .08)], 10)
        for k in range(3): b.tube(pk('#c9a67a'), [(1, .6, 5.3), (1 + (k - 1) * .3, .6 + .1 * k, 7.4)], .05, 3, joint=False)
    # ---- a poster, a clock, a gumball machine and a plant
    with on_wall(b, 'left', 1.5, 24):
        b.box(pk('#26222c'), 0, 0, -4.4, 6.6, .3, 8.8, bev=.08, seg=1); b.box(pl('#fbf3df'), 0, -.16, -4.1, 6, .04, 8.2)
        for k, c in enumerate(('#f4a8c0', '#f6e7a8', '#2f8a8c', '#e9b44c')): b.box(pl(c), -1.35 + (k % 2) * 2.7, -.2, 1.9 - (k // 2) * 2.5, 2.3, .03, 2)
        b.text(pl('#2c2a3d'), '4 PHOTOS', 0, -.2, -2.6, .78, .04, font='Fredoka-Bold'); b.ball(pl('#c8463a'), -.22, -.22, -3.4, .3, sub=1, sy=.2); b.ball(pl('#c8463a'), .22, -.22, -3.4, .3, sub=1, sy=.2); b.prism(pl('#c8463a'), [(-.5, -3.5), (.5, -3.5), (0, -4.05)], -.25, .06)
    with b.at(6.6, yb - .3, 31.4, rx=PI / 2):
        b.cyl(pk('#26222c'), 0, 0, 0, 2.1, .3, seg=24); b.cyl(pl('#fbf6ea'), 0, 0, .3, 1.84, .06, seg=24)
        for k in range(12): a = k * TAU / 12; b.box(pl('#2c2a3d'), math.cos(a) * 1.55, math.sin(a) * 1.55, .36, .26, .08, .03, rot=a)
        b.box(pl('#2c2a3d'), .42, .36, .4, 1.1, .12, .03, rot=.7); b.box(pl('#2c2a3d'), -.2, .62, .42, 1.4, .08, .03, rot=1.9); b.cyl(pl('#c8463a'), 0, 0, .44, .12, .04, seg=8)
    with b.at(-W / 2 + 4.6, yb - 3.6, 0):
        b.lathe(mt('#c8463a'), 0, 0, 0, [(1.8, 0), (1.9, .5), (1.1, 1.4), (.8, 7), (1.6, 8), (1.7, 9)], 14); b.ball(cl('#eef6f8'), 0, 0, 11.2, 2.5, sub=2); b.lathe(mt('#c8463a'), 0, 0, 13.4, [(1.5, 0), (1.2, .5), (.3, .8), (0, .82)], 14)
        for k in range(26): a = random.uniform(0, TAU); e = random.uniform(-1.2, .5); r = random.uniform(.6, 1.9); b.ball(pl(random.choice(('#f2c21c', '#2f62c0', '#c8463a', '#2f8a8c', '#f4a8c0', '#fbf6ea'))), math.cos(a) * r * math.cos(e), math.sin(a) * r * math.cos(e), 10.6 + math.sin(e) * 1.6, .42, sub=1)
        b.box(mt('#d9dce2'), 0, -1.7, 7.4, 1, .3, 1); b.cyl(mt('#8f949c'), 0, -1.9, 7.9, .3, .16, seg=8)
    plant(b, -5, yb - 3.4, 0, 1.9, 'spiky', '#f4efe4', '#4a8a58')
    # ---- the booth
    bx, bw, bd, bh = 21.6, 17.5, 11, 27; by = yb - bd / 2 - .4; fy = by - bd / 2; red, dk = pk('#b8262c'), pl('#17141c'); dw = bw * .56; dx = bx - bw / 2 + .8 + dw / 2; px = bx + bw / 2 - .8 - (bw - dw - 2.4) / 2; pw = bw - dw - 2.4
    b.box(red, bx, by + .4, 0, bw, bd - .8, bh); b.box(red, bx - bw / 2 + .4, by, 0, .8, bd, bh); b.box(red, bx + bw / 2 - .4, by, 0, .8, bd, bh); b.box(red, dx + dw / 2 + .4, by - .2, 0, .8, bd - .4, bh)
    b.box(dk, dx, fy + 1.2, .3, dw, .2, 20.5); b.box(pk('#7a1c2c'), bx, by, bh, bw + .8, bd + .8, .8, bev=.2, seg=1)
    b.box(pl('#26222c'), bx, fy - .1, 21.4, bw, .5, 5.2, bev=.1, seg=1); b.text(gw('#ffe9a8'), 'PHOTOS', bx, fy - .4, 22.9, 2.2, .12, font='Fredoka-Bold'); b.fx('glow', bx, fy - 1.6, 23.6, s=15, c=[1, .84, .5])
    for i in range(12): b.ball(bu('#ffe9aa'), bx - bw / 2 + .9 + i * (bw - 1.8) / 11, fy - .42, 21.9, .3, sub=1)
    b.box(mt('#b89a5c'), bx, fy - .08, 0, bw, .16, 2.4)
    for i in range(8): b.ball(mt('#e9b44c'), bx - bw / 2 + 1 + i * (bw - 2) / 7, fy - .2, 1.9, .14, sub=1)
    b.box(pl('#7a1c2c'), dx, fy - 2.6, 0, dw + 1.4, 4.2, .14)
    stool(b, dx - 1.6, by + .8, 5.6, '#26222c', IRON, 1.7)
    b.box(pl('#efe2c6'), px, fy - .06, 4, pw, .12, 17)                                                                                # the panel: a lens, the window, the slot
    with b.at(px, fy - .2, 18.4, rx=PI / 2): b.cyl(mt('#8f949c'), 0, 0, 0, 1.3, .3, seg=18); b.cyl(pl('#17141c'), 0, 0, .3, 1, .12, seg=18); b.ball(cl('#9fc8f0'), -.3, .3, .46, .3, sub=1)
    b.text(pl('#2c2a3d'), '4 POSES', px, fy - .16, 15.6, .62, .04, font='Fredoka-Bold')
    dsw, dsh = pw - 1.6, (pw - 1.6) * 3.04; dsh = min(dsh, 9.4); dsw = dsh / 3.04
    b.box(pl('#26222c'), px, fy - .14, 5.6, dsw + .6, .1, dsh + .6)
    with b.at(px, fy - .2, 5.9 + dsh / 2): slot(b, 'mine', dsw, dsh, 0)
    b.box(dk, px, fy - .14, 4.6, pw - .8, .12, .7); b.text(pl('#5c5870'), 'PHOTOS', px, fy - .2, 4.05, .34, .03, font='Fredoka-Bold')
    mark('door', dx, fy - 1.6, 0); mark('pf', bx - bw / 2 - 11.6, fy - 4.4, 0); mark('pj', bx - bw / 2 - 5, fy - 5.4, 0)
    # ---- a neon arrow towards the booth, on the wall
    ax, az = bx - bw / 2 - 5.2, 13.6
    b.tube(ne('#ffb86a'), [(ax - 2.6, yb - .5, az), (ax + 2, yb - .5, az)], .16, 5, joint=False); b.tube(ne('#ffb86a'), [(ax + .9, yb - .5, az + 1), (ax + 2.1, yb - .5, az), (ax + .9, yb - .5, az - 1)], .16, 5)
    for i in range(3): b.ball(bu('#ffdc96'), ax - 2 + i * 1.2, yb - .5, az - 1.7, .2, sub=1)
    b.fx('glow', ax, yb - 1.4, az, s=9, c=[1, .66, .36])
    for x in (-20, 0): pendant(b, x, -7, 3.2, '#e9b44c', r=2, glow=12)
    b.done('room')
    # ---- the curtain across the doorway: tap it to step in
    c = Build()
    for k in range(7): c.lathe(M('curtain', '#7a1c2c'), -dw * .28 + k * dw * .095, 0, 0, [(.42, 0), (.42, 15.4)], 8)
    c.tube(mt('#b89a5c'), [(-dw / 2, 0, 15.5), (dw / 2, 0, 15.5)], .14, 5, joint=False)
    put(c, 'curtain', dx - dw * .16, fy + .5, 5, tap='booth', tip='Step into the booth', hop=0, swing=[AX['y'], .012, 1.1, 0, .2])
    camera((1, -2, 15.2), ph=1.3, w=58, h=34, lim={'d': [.45, 1.4], 'th': .45})
    light(bg='#22323a', bg2='#0e161a', sky='#fff3dc', ground='#8a8a80', fill=.7, sun='#ffe8c4', key=1.02, lamps=.85)
