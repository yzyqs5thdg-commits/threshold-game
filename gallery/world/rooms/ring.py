"""The ring: a small boxing ring under a rig of lamps, for a fight nobody gets hurt in. A raised canvas floor with a red apron,
four padded corner posts and three ropes a side, a stool in each corner, the bell on its table, a bucket and a towel,
and a row of pigeons in hats on the bench behind, who have come to watch. The game's script (ring.js) puts the two of them in it."""
from roomkit import *

put = lambda bb, name, x=0, y=0, z=0, **a: bb.done(name, (x, y, z), a or None)

def build():
    random.seed(88); W, D, H = 58, 34, 32; begin(W, D, H); b = Build(); TOP, RX, RY = 2.6, 14.5, 8.5
    shell(b, sc('#3a2f4a'), pk('#6a4a34'), trim='#241c30', cap='#241c30')
    for k in range(12): b.box(pl('#43365a'), -W / 2 + 2.6 + k * 4.8, D / 2 - .08, 1.7, 2.4, .16, H - 1.7)
    bunting(b, (-W / 2 + 1, D / 2 - .6, 27.5), (0, D / 2 - .6, 27.5), 9, 2.2, size=1.5); bunting(b, (0, D / 2 - .6, 27.5), (W / 2 - 1, D / 2 - .6, 27.5), 9, 2.2, size=1.5)
    # ---- the ring: a canvas floor on a red apron, a corner pad on every post, three ropes a side
    b.box(pl('#8e1a2a'), 0, 0, 0, 2 * RX + 3, 2 * RY + 3, TOP - .3, bev=.1, seg=1); b.box(pl('#efe6d2'), 0, 0, TOP - .3, 2 * RX + 3.4, 2 * RY + 3.4, .3, bev=.1, seg=1)
    b.cyl(pl('#e2d6bc'), 0, 0, TOP, 5.2, .02, seg=32); b.cyl(pl('#efe6d2'), 0, 0, TOP + .005, 4.8, .02, seg=32)
    for sx, sy, col in ((-1, 1, '#c8262c'), (1, 1, '#2f62c0'), (-1, -1, '#fbf6ea'), (1, -1, '#fbf6ea')):
        b.cyl(mt('#8f949c'), sx * RX, sy * RY, TOP, .34, 8.4, seg=8); b.box(pl(col), sx * (RX - .5), sy * (RY - .5), TOP + 1.6, 1.5, 1.5, 6.6, rot=PI / 4, bev=.3, seg=2); b.ball(mt('#d9dce2'), sx * RX, sy * RY, TOP + 8.5, .46, sub=1)
    for i, z in enumerate((TOP + 2.6, TOP + 5, TOP + 7.4)):
        col = pl(('#c8262c', '#fbf6ea', '#2f62c0')[i])
        for sy in (-1, 1): b.tube(col, sag((-RX, sy * RY, z), (RX, sy * RY, z), 8, .16), .2, 5, joint=False)
        for sx in (-1, 1): b.tube(col, sag((sx * RX, -RY, z), (sx * RX, RY, z), 6, .12), .2, 5, joint=False)
    for sx in (-1, 1):
        for sy in (-1, 1): b.tube(pl('#17141c'), [(sx * RX * .5, sy * RY, TOP + 2.6), (sx * RX * .5, sy * RY, TOP + 7.4)], .08, 4, joint=False)
    for sx, col in ((-1, '#c8262c'), (1, '#2f62c0')): stool(b, sx * (RX - 2.4), RY - 2.4, TOP + 4.2, col, IRON, 1.3)
    with b.at(-RX + 1, RY, TOP + 7.5): b.box(pl('#fbf6ea'), 0, -.3, -2.6, 2.2, .14, 2.7); b.box(pl('#c8262c'), 0, -.38, -2.3, 2.2, .02, .3)                       # a towel over the rope
    with b.at(RX - 4.6, RY - 2, TOP):                                                                                                                          # a bucket and a sponge
        b.lathe(mt('#9aa0aa'), 0, 0, 0, [(.9, 0), (1.2, 2), (1.26, 2), (1.26, 2.14), (1.1, 2.14), (.84, .12), (0, .12)], 12); b.cyl(wa('#8fc8e8'), 0, 0, .2, 1.04, 1.5, seg=12); b.box(pl('#f2c21c'), 1.9, .2, 0, 1.2, .8, .5, bev=.16, seg=1)
    mark('pf', -5.6, -.6, TOP); mark('pj', 5.6, -.6, TOP)
    for sx in (-1, 1):                                                                                                                                         # steps up to the ring
        for k in range(2): b.box(pk('#5a3a26'), sx * (RX + 3 + k * 1.3), RY - 3, 0, 1.3, 4, TOP - .9 - k * .9)
    # ---- the lamps over the ring
    b.box(mt('#26222c'), 0, 0, H - 3, 18, 10, .5); [b.tube(mt('#26222c'), [(sx * 8, sy * 4, H - 2.6), (sx * 8, sy * 4, H + 3)], .12, 4, joint=False) for sx in (-1, 1) for sy in (-1, 1)]
    for sx in (-1, 0, 1):
        for sy in (-1, 1):
            x, y = sx * 6.4, sy * 3; b.lathe(mt('#26222c'), x, y, H - 4.5, [(1.5, 0), (1.3, .6), (.5, 1.4), (.3, 1.5)], 10); b.cyl(gw('#fff0c8'), x, y, H - 4.6, 1.2, .12, seg=10); b.fx('glow', x, y, H - 5, s=10, c=[1, .93, .74])
            b.lathe(M('beam', '#ffe9b0'), x, y, H - 4.6, [(1.1, 0), (5.4, -(H - 7.6))], 12)
    # ---- the bench behind, and who has come to watch
    b.box(pk('#5a3a26'), 0, D / 2 - 3.4, 0, 44, 3.4, 5.4); b.box(pk('#7a5234'), 0, D / 2 - 3.4, 5.4, 45, 4, .5, bev=.1, seg=1); b.box(pk('#5a3a26'), 0, D / 2 - 1.2, 5.9, 44, 1, 5)
    hats = ('#c8262c', '#2f62c0', '#f2c21c', '#2f8a8c', '#f4a8c0', '#fbf6ea', '#8e1a5a')
    for k in range(9):
        x = -20 + k * 5 + random.uniform(-.5, .5)
        with b.at(x, D / 2 - 3.6, 5.9, s=2.6): pigeon(b, 0, 0, 0, rz=random.uniform(-.25, .25), col=('#8a94a6', '#9aa0b2', '#7d8798')[k % 3], hat=hats[k % 7])
    with b.at(-W / 2 + 6, -D / 2 + 5, 0):                                                                                                                      # the timekeeper's table
        b.box(pk('#7a5234'), 0, 0, 5, 6, 4, .4, bev=.1, seg=1); [b.box(pk('#5a3a26'), sx * 2.5, sy * 1.5, 0, .5, .5, 5) for sx in (-1, 1) for sy in (-1, 1)]
        b.box(pl('#fbf6ea'), 1.6, -.4, 5.4, 1.6, 2.1, .06, rot=.2); b.cyl(pl('#c8262c'), 1.9, 1, 5.4, .16, 1.4, seg=6)
    for x in (-23, 23): pendant(b, x, 6, 9, '#e9b44c', r=1.8, glow=10)
    b.done('room')
    bl = Build(); bl.cyl(pk('#5a3a26'), 0, 0, 0, 1.3, .3, seg=14); bl.lathe(mt('#d9a03c'), 0, 0, .3, [(1.2, 0), (1.2, .2), (1.05, .8), (.7, 1.3), (.24, 1.5), (.2, 1.8), (0, 1.84)], 16); bl.ball(mt('#a8742a'), 0, 0, 2.2, .26, sub=1)
    put(bl, 'bell', -W / 2 + 5, -D / 2 + 5, 5.4, tap='bell', tip='The bell', hop=.5)
    camera((0, -1, 10.6), ph=1.3, w=44, h=27, lim={'d': [.5, 1.4], 'th': .4})
    light(bg='#2a2038', bg2='#0e0a16', sky='#fff0dc', ground='#7a6a70', fill=.62, sun='#ffe8c8', key=1.0, lamps=1)
