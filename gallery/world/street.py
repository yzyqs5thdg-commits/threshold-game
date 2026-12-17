"""New York streets for the sunset walks: the pieces a block is made of. The walk runs along x (uptown at the low end), the viewer
stands in the road looking across the pavement at the building line. A person here is 13.5 high; a shop front 19, a floor above 13.5.

Whatever stands in many places (windows, trees, lamps, cars, fire escapes) is made once and stood again by name ('copy_…'): the
file carries it once and the page gathers the copies back into one piece."""
import math, random
import kit
from kit import *
from roomkit import mark, DATA, begin, camera

BL, CURB, F0, FL = 10.0, -9.0, 19.0, 13.5                                       # the building line, the kerb, a shop front's height, a floor's
PANE, DARK = M('glass', '#a8d0e0'), M('glassd', '#93bcd0')
def C(key, make, x, y=BL, z=0, rz=0, s=1): return kit.copy(key, make, x, y, z, rz, s)
def label(b, s, x, y, z, size, col=WHITE, font='Fredoka-Bold', glow=False): b.text(ne(col) if glow else pl(col), s, x, y, z, size, 0, font=font)

# ---------------------------------------------------------------- the ground: road, kerb, pavement
def ground(b, x0, x1, pave='#b9b3ad', road='#4b4b55', back=None, deep=220):
    b.box(pl(road), (x0 + x1) / 2, CURB - 20, -1.2, x1 - x0, 40, .6); b.box(pl(road), (x0 + x1) / 2, CURB - 240, -1.25, x1 - x0 + 400, 400, .6); b.box(st('#9a958f'), (x0 + x1) / 2, CURB + .5, -.6, x1 - x0, 1, .6); b.box(pv(pave), (x0 + x1) / 2, (CURB + 1 + BL) / 2, -.6, x1 - x0, BL - CURB - 1, .6)
    for k in range(int((x1 - x0) / 14)): b.box(pl('#e9e2c8'), x0 + 7 + k * 14, CURB - 16, -.6, 6, .5, .02)                   # the line down the middle
    if back: b.box(pl(back), (x0 + x1) / 2, BL + deep / 2, -.6, x1 - x0, deep, .58)
def crossing(b, x, w=30, name=None, ave=None, light=True):
    """A side street coming in: zebra stripes, a signal, the two green signs on their pole. Returns where the next block starts."""
    for k in range(7): b.box(pl('#e9e6da'), x + 3 + k * 3.6, CURB - 9, -.6, 2, 15, .02)
    b.box(pl('#4b4b55'), x + w / 2, BL + 30, -.62, w, 62, .6)
    if light: C('signal', signal, x - 2.5, CURB + 2.2)
    if name:
        bb = Build(); bb.cyl(mt('#5a6068'), 0, 0, 0, .28, 21, seg=6)
        for s, dz, rz in ((name, 19.2, 0), (ave or '', 17.2, PI / 2)):
            if not s: continue
            with bb.at(0, 0, dz, rz=rz): w2 = len(s) * 1.02 + 1.6; bb.box(pl('#1f7a4c'), w2 / 2 + .3, 0, 0, w2, .16, 1.9); label(bb, s, w2 / 2 + .3, -.1, .45, 1.25); bb.box(pl('#fbfaf4'), w2 / 2 + .3, -.09, 1.72, w2 - .3, .02, .1)
        bb.done('sign_' + name.replace(' ', ''), (x + w + 2.5, CURB + 2.2, 0))
    return x + w
def signal(b):
    b.cyl(mt('#3a4046'), 0, 0, 0, .36, 24, seg=6); b.tube(mt('#3a4046'), [(0, 0, 23.5), (0, -9, 24.5)], .22, 5)
    for y, z in ((0, 15), (-8.6, 21.2)):
        b.box(pl('#d8a82a'), 0, y, z, 1.6, 1.5, 4.2, bev=.2, seg=1)
        for i, c in enumerate(('#ff5a4a', '#ffc24a', '#5ae07a')): b.ball(bu(c) if i == 0 else pl(shade(c, .45)), 0, y - .78, z + 3.4 - i * 1.3, .42, sub=1)
    b.box(pl('#17161a'), .0, -.5, 11, 1.7, .4, 1.9, bev=.1, seg=1); b.box(bu('#ff8a3a'), 0, -.72, 11.5, 1.1, .04, .9)        # the walk / don't walk box
def far_city(b, x, w, seed=1, cols=('#b7a9b8', '#a898ae', '#c4b4bc'), y=70, hmax=150):
    """Buildings seen down a side street, pale with distance."""
    r = random.Random(seed); px = x
    while px < x + w: bw = r.uniform(8, 16); b.box(pl(r.choice(cols)), px + bw / 2, y + r.uniform(0, 30), 0, bw, 10, r.uniform(40, hmax)); px += bw + r.uniform(0, 3)

# ---------------------------------------------------------------- what stands on the pavement
def tree(x, y=CURB + 4.2, v=0, leaf=('#6a9a3e', '#7daa48', '#5a8a36'), s=1):
    def make(bb): tree3(bb, random.Random(40 + v), h=34 + v * 3, leaf=leaf, bark='#4f4238', dens=.8, size=1.25, lod=1)
    C('tree%d%s' % (v, leaf[0][1:]), make, x, y, 0, rz=x * .7, s=s)
    return C('pit', lambda bb: (bb.box(pl('#3d3128'), 0, 0, -.02, 6.4, 5, .06), [bb.box(mt('#2c3a36'), sx * 3.2, 0, 0, .14, 5, 1.1) for sx in (-1, 1)], [bb.box(mt('#2c3a36'), 0, sy * 2.5, 0, 6.4, .14, 1.1) for sy in (-1, 1)]), x, y)
def lamp_ny(b):
    """A bishop's crook lamp post."""
    m = mt('#2f3a36'); b.lathe(m, 0, 0, 0, [(1, 0), (1, .5), (.6, 1.4), (.42, 3), (.36, 3.4), (.3, 24)], 8); b.torus(m, 0, 0, 3.2, .5, .16, 8, 4)
    b.tube(m, [(0, 0, 24)] + [(0, -(2.2 - math.cos(a) * 2.2), 24 + math.sin(a) * 2) for a in (i * PI / 7 for i in range(1, 7))] + [(0, -4.2, 23.4)], .2, 5)
    b.lathe(gw('#ffe9a6'), 0, -4.2, 20.6, [(.2, 0), (.9, .8), (1.0, 1.8), (.6, 2.6)], 8); b.lathe(m, 0, -4.2, 23.2, [(.7, 0), (.2, .5), (0, .7)], 8); b.fx('glow', 0, -4.2, 21.6, s=15)
def lamp(x, y=CURB + 2): return C('lamp', lamp_ny, x, y)
def car_at(x, col=YEL, taxi=False, van=False, y=CURB - 5.5, rz=0): return C('car%s%d%d' % (col[1:], taxi, van), lambda bb: kit.car(bb, col, taxi, van), x, y, -.6, rz, 1.85)
def furniture(x, kind):
    y = CURB + 2.6
    if kind == 'hydrant': C('hydrant', lambda bb: hydrant(bb, 0, 0, 0, '#c8362c'), x, y, 0, 0, 1.7)
    elif kind == 'mail': C('mail', lambda bb: mailbox(bb, 0, 0, 0, 0, '#2a4a9a'), x, y, 0, 0, 2.2)
    elif kind == 'bin': C('bin', lambda bb: kit.bin(bb, 0, 0, 0, '#3a5a4a'), x, y, 0, 0, 2.3)
    elif kind == 'bikes':
        for k in range(3): C('bike%d' % (k % 2), lambda bb, k=k: bike(bb, 0, 0, 0, 0, ('#2a5ac8', '#c8362c')[k % 2], basket=k % 2 == 0), x + k * 3.4, y, 0, PI / 2 + .1, 1.7)
    elif kind == 'bench': C('bench', lambda bb: bench(bb, 0, 0, 0, 0, '#3f6048', 5), x, BL - 2.2, 0, 0, 2.1)
    elif kind == 'cart':                                                                                                # a food cart under its umbrella
        def make(bb):
            bb.box(mt('#c9ced6'), 0, 0, 1.4, 8, 4.4, 5.4, bev=.2, seg=1); bb.box(pl('#f2c21c'), 0, -2.24, 4.4, 8, .06, 1.6); [bb.cyl(pl('#17161a'), sx * 2.6, -1.6, 0, .9, .5, seg=10) for sx in (-1, 1)]
            umbrella(bb, .5, 0, 6.8, r=6, h=6.4, cols=('#d2463a', '#f2c21c'), n=8); bb.box(pl('#fbfaf4'), -2.4, -2.3, 2.4, 2.6, .04, 1.6); bb.fx('steam', 2.2, 0, 7.2)
        C('cart', make, x, y + 1.5)
def planter(b, x, y, w=5, flower='#ee6f9c'):
    b.box(pk('#5a4634'), x, y, 0, w, 2.2, 2.2, bev=.12, seg=1); r = random.Random(x)
    for k in range(int(w)): b.ball(lf(r.choice(('#5fa052', '#4a8a48', '#86bd5c'))), x - w / 2 + .5 + k, y, 2.5, .8, sub=1); b.ball(pl(flower), x - w / 2 + .5 + k + r.uniform(-.2, .2), y - .4, 3.1, .34, sub=1)
def subway(b, x, name, y=CURB + 5.5):
    """A subway stair: green rails, the two globes, the station's name over the steps."""
    with b.at(x, y, 0):
        fence(b, [(-6, -2.2), (6, -2.2), (6, 2.2), (-6, 2.2)], 5.4, '#1f5a3c', 1.3, 'iron'); b.box(pl('#17161a'), -1, 0, -.5, 9.6, 3.8, .52)
        for k in range(5): b.box(st('#8a857e'), 3.4 - k * 1.5, 0, -.5 - k * .5, 1.5, 3.8, .5)
        for sx in (-1, 1): b.cyl(mt('#1f5a3c'), -6.3, sx * 2.5, 0, .22, 11, seg=6); b.ball(gw('#7ae08a'), -6.3, sx * 2.5, 11.9, 1.0, sub=2); b.fx('glow', -6.3, sx * 2.5, 11.9, s=8, c=[.5, 1, .6])
        b.box(pl('#17161a'), -6.3, 0, 8.2, .3, 5.6, 2.4); label_side(b, name, -6.48, 0, 9.0, 1.05)
def label_side(b, s, x, y, z, size):                                                                                     # lettering that faces up the street
    with b.at(x, y, z, rz=-PI / 2): label(b, s, 0, 0, 0, size)

# ---------------------------------------------------------------- buildings
def win_make(w, h, frame, lintel, arch=False): return lambda bb: window(bb, 0, 0, w, h, frame=frame, mull=(0, 1), lintel=lintel, pane=PANE, deep=.8, arch=arch)
def fire_escape(bb, w=13):
    m = mt('#26282c'); bb.box(m, 0, -2.2, -.3, w, 4.2, .25)
    for sx in (-1, 1): bb.tube(m, [(sx * w / 2, 0, 4.4), (sx * w / 2, -4.2, 4.4), (sx * w / 2, -4.2, 0)], .14, 4)
    bb.tube(m, [(-w / 2, -4.3, 4.4), (w / 2, -4.3, 4.4)], .14, 4); bb.tube(m, [(-w / 2, -4.3, 2.2), (w / 2, -4.3, 2.2)], .1, 4)
    for k in range(int(w / 1.3) + 1): bb.tube(m, [(-w / 2 + k * 1.3, -4.3, 0), (-w / 2 + k * 1.3, -4.3, 4.4)], .07, 4)
    for sx in (-.5, .5): bb.tube(m, [(w * .28 + sx, -1.2, 0), (w * .28 + sx - 4.6, -3.2, -FL)], .12, 4)                     # the stair down to the next one
    for k in range(7): bb.tube(m, [(w * .28 - .5 - k * .66, -1.2 - k * .29, -k * FL / 7), (w * .28 + .5 - k * .66, -1.2 - k * .29, -k * FL / 7)], .07, 4)
def building(b, x, w, floors, wall='#a8553f', kind='brick', trim='#e6dcc8', frame=WHITE, fire=False, bay=9.5, win=(4.8, 8.2), arch=False, top='cornice', base=None, seed=0, deep=16):
    """A front from x to x + w: wall, a band over the shop floor, rows of windows, a cornice with its brackets. The ground floor is left for whoever calls."""
    H = F0 + floors * FL + 2.5; mat = M(kind, wall); r = random.Random(seed + int(x)); b.box(mat, x + w / 2, BL + deep / 2, 0, w, deep, H); t = st(trim) if kind != 'stone' else st(shade(trim, .92))
    b.box(t, x + w / 2, BL - .5, F0 - 1.2, w + .3, 1.6, 1.6, bev=.15, seg=1)
    if base: b.box(M('stone', base), x + w / 2, BL - .15, 0, w, .5, F0 - 1.2)
    n = max(1, int((w - 2) / bay)); x0 = x + w / 2 - (n - 1) * bay / 2; key = 'win%s%s%d%d%d' % (frame[1:], trim[1:], win[0] * 10, win[1] * 10, arch)
    for f in range(floors):
        z = F0 + 2.8 + f * FL
        for i in range(n): C(key, win_make(win[0], win[1], frame, trim, arch), x0 + i * bay, BL, z)
        if fire and n >= 2: C('fire', fire_escape, x0 + (n - 1) * bay / 2 + bay / 2 * ((n + 1) % 2), BL, z - .9)
    if top == 'cornice':
        b.box(t, x + w / 2, BL - 1.1, H - 2.6, w + .8, 2.8, 2.2, bev=.2, seg=1); b.box(t, x + w / 2, BL - .5, H - 4.2, w + .3, 1.4, 1.6)
        for k in range(int(w / 3)): b.box(t, x + 1.5 + k * 3, BL - 1.0, H - 3.6, .8, 1.6, 1.0)
    elif top == 'parapet': b.box(t, x + w / 2, BL - .3, H - 1.2, w + .4, 1, 1.4, bev=.1, seg=1)
    return H
def shop(b, x, w, name='', col='#2c5248', awn=None, door_col=None, sign='#fbfaf4', glow=False, style='glass', font='Fredoka-Bold', size=None, out=None, stuff=None):
    """A shop front under the band: a big window, a door to one side, a name over them, perhaps an awning, perhaps things on the pavement."""
    r = random.Random(int(x * 7)); dw = 5.2; side = 1 if r.random() < .5 else -1; dx = x + w / 2 + side * (w / 2 - dw / 2 - 1.4); wx = x + w / 2 - side * (dw / 2 + .6); ww = w - dw - 4.2
    b.box(pl(col), x + w / 2, BL - .2, 0, w - .4, .5, F0 - 1.2); b.box(DARK, wx, BL - .5, 3.2, ww, .2, 9.6); b.box(pl(shade(col, .8)), wx, BL - .55, 2.2, ww + .8, .5, 1.0)
    for k in range(1, max(1, int(ww / 7))): b.box(pl(shade(col, .8)), wx - ww / 2 + k * ww / max(1, int(ww / 7)), BL - .62, 3.2, .3, .2, 9.6)
    b.box(pl(door_col or shade(col, .7)), dx, BL - .55, 0, dw - .6, .4, 12.6, bev=.1, seg=1); b.box(DARK, dx, BL - .78, 4.4, dw - 2, .1, 7.2); b.ball(mt(GOLD), dx - side * 1.6, BL - 1, 6.4, .3, sub=1); b.box(st('#9a958f'), dx, BL - 1.4, 0, dw + .6, 2, .35)
    if name:
        sz = size or min(2.6, (w - 3) / max(4, len(name)) * 1.55); b.box(pl(shade(col, .86)), x + w / 2, BL - .5, 13.6, w - 1.2, .4, 3.6, bev=.1, seg=1)
        if glow: b.text(ne(sign), name, x + w / 2, BL - .85, 14.5, sz, .3, font=font)
        else: label(b, name, x + w / 2, BL - .74, 14.5, sz, sign, font)
    if awn: awning(b, wx, 13.2, ww + 1.4, y=BL - .6, out=out or 4.6, drop=2.2, cols=awn, val=1.1)
    for kind in (stuff or ()):
        if kind == 'fruit':
            for k in range(int(ww / 3.4)): crate(b, wx - ww / 2 + 1.7 + k * 3.4, BL - 3.2, 0, s=3, rz=0, fill=r.choice(('#ee9a3a', '#d2463a', '#86bd5c', '#f6d21c', '#b6d430')), n=7)
        elif kind == 'tables':
            for k in range(max(1, int(ww / 9))): cafe_set(b, wx - ww / 2 + 4.5 + k * 9, BL - 4.4)
        elif kind == 'flowers':
            for k in range(int(ww / 2.6)): b.cyl(mt('#3a4046'), wx - ww / 2 + 1.3 + k * 2.6, BL - 2.6, 0, .9, 2.2, r2=1.1, seg=8); [b.ball(pl(r.choice(('#ee6f9c', '#f6d21c', '#fbfaf4', '#d2463a', '#b98ae0'))), wx - ww / 2 + 1.3 + k * 2.6 + r.uniform(-.6, .6), BL - 2.6 + r.uniform(-.5, .5), 2.6 + r.uniform(0, .7), .5, sub=1) for _ in range(5)]
        elif kind == 'planters': planter(b, wx - ww / 2 + 2.5, BL - 2.4, 5); planter(b, wx + ww / 2 - 2.5, BL - 2.4, 5, '#f6d21c')
        elif kind == 'neon': b.torus(ne('#ff5a8a'), wx, BL - .7, 9, 1.6, .16, 14, 4, sweep=PI * 1.6); b.box(ne('#7ae0ff'), wx, BL - .7, 6.4, 3.4, .1, .3)
def cafe_set(b, x, y, cloth=None, s=1.9):
    with b.at(x, y, 0, s=s): cafe(b, 0, 0, 0, 0, col='#fbfaf4', chair='#2c3a36', cloth=cloth)
def entrance(b, x, w, canopy='#2c5248', name=None, door_col='#3a2a22', trim='#e6dcc8'):
    """An apartment house door: steps, glass doors in a stone surround, a canopy out to the kerb on two brass poles, a lantern each side, planters."""
    cx = x + w / 2; b.box(st(trim), cx, BL - .6, 0, 11, 1.2, 17, bev=.2, seg=1); b.box(pl(door_col), cx, BL - 1.1, .5, 7.4, .5, 13); b.box(DARK, cx, BL - 1.4, 2, 5.6, .1, 10); b.box(mt(GOLD), cx, BL - 1.46, 2, .25, .1, 10); b.box(st('#9a958f'), cx, BL - 2.2, 0, 10, 3.4, .5)
    if canopy:
        b.box(pl(canopy), cx, (BL + CURB) / 2 + 1.2, 13.4, 7.6, BL - CURB - 3.4, 1.5, bev=.5, seg=2); [b.cyl(mt(GOLD), cx + sx * 3.4, CURB + 2.4, 0, .16, 13.5, seg=6) for sx in (-1, 1)]
        if name: label(b, name, cx, CURB + 2.36, 13.75, 1.0, '#fbfaf4')
    for sx in (-1, 1): b.box(mt('#26282c'), cx + sx * 6.6, BL - .9, 9.4, .9, .9, 1.8); b.ball(gw('#ffe9a6'), cx + sx * 6.6, BL - .9, 10.3, .5, sub=1); planter(b, cx + sx * 8.4, BL - 1.8, 3.4, '#fbfaf4')
def ground_windows(b, x, w, wall, trim, n=None, grille=True):
    n = n or max(1, int(w / 10))
    for i in range(n):
        wx = x + (i + .5) * w / n; C('gwin' + trim[1:], lambda bb: window(bb, 0, 0, 5, 9, frame='#2a2a33', mull=(0, 1), lintel=trim, pane=DARK, deep=.8), wx, BL, 5)
        if grille: C('grille', lambda bb: [bb.tube(mt('#26282c'), [(-2.5 + k, -.9, 0), (-2.5 + k, -.9, 4.4)], .07, 4) for k in range(6)] + [bb.tube(mt('#26282c'), [(-2.6, -.9, z), (2.6, -.9, z)], .08, 4) for z in (.3, 4.2)], wx, BL, 4.8)
def stoop(b, x, w, wall='#7a4a3a', door_col='#26282c', rail='#26282c'):
    """A brownstone's steps up to its door, the area railings, a window by the door, bins below."""
    cx = x + w * .68; steps(b, st(shade(wall, .92)), cx, BL - 7.4, 0, 6.4, 6, rise=1.1, run=1.2); b.box(pl(door_col), cx, BL - .3, 6.6, 5, .4, 11, bev=.1, seg=1); b.box(DARK, cx, BL - .55, 11, 3.2, .1, 5.4); b.box(st(shade(wall, 1.12)), cx, BL - .5, 17.6, 7.4, 1, 1.2)
    for sx in (-1, 1): b.tube(mt(rail), [(cx + sx * 3.3, BL - 7.4, 3.6), (cx + sx * 3.3, BL - .4, 10.2)], .16, 5); b.tube(mt(rail), [(cx + sx * 3.3, BL - 7.4, 0), (cx + sx * 3.3, BL - 7.4, 3.8)], .22, 5); b.ball(mt(rail), cx + sx * 3.3, BL - 7.4, 4, .4, sub=1)
    fence(b, [(x + .6, BL - 5), (cx - 3.6, BL - 5)], 4.4, rail, 1.1, 'iron'); C('gwin' + 'brown', lambda bb: window(bb, 0, 0, 5, 9.6, frame='#2a2a33', mull=(0, 1), lintel='#8a5a48', pane=DARK, deep=.8), x + w * .26, BL, 7.6)
    for k in range(2): b.cyl(mt('#5a6068'), x + 2.2 + k * 2.4, BL - 2.2, 0, 1, 3, seg=8)
def scaff(b, x, w):                                                                                                      # a sidewalk shed, because there always is one
    m = mt('#3a5a4a'); b.box(pk('#3f6048'), x + w / 2, (BL + CURB) / 2 + 2.5, 15.5, w, BL - CURB - 6, 2.4)
    for k in range(int(w / 9) + 1): b.cyl(m, x + .5 + k * (w - 1) / int(w / 9), CURB + 4.6, 0, .22, 15.5, seg=5)

# ---------------------------------------------------------------- where every walk ends: frozen yogurt, a wine bar, somewhere to eat
def seat(b, x, y, w=4.4, col='#2c3a36', back=True):
    b.box(pk(col), x, y, 2.7, w, 3.6, .3, bev=.08, seg=1); [b.cyl(mt('#26282c'), x + sx * (w / 2 - .4), y + sy * 1.4, 0, .14, 2.7, seg=5) for sx in (-1, 1) for sy in (-1, 1)]
    if back: b.box(pk(col), x, y + 1.7, 3, w, .3, 3.6, bev=.08, seg=1)
def table2(b, x, y, top='#fbfaf4', r=3.4, h=5.6):
    b.cyl(mt('#26282c'), x, y, 0, 1.4, .3, seg=10); b.cyl(mt('#26282c'), x, y, .3, .24, h - .5, seg=6); b.cyl(pl(top), x, y, h - .25, r, .25, seg=18)
def ending(b, x):
    """Three doors side by side. Each has two seats out front (marked for the page) and a table between them."""
    building(b, x, 132, 4, '#8a4a3a', fire=True, seed=3); far = x
    for i, (key, name, col, awn, sign) in enumerate((('froyo', 'FROYO', '#f6a8c4', ('#f6a8c4', '#fbfaf4'), '#fbfaf4'), ('wine', 'WINE BAR', '#2c3f36', ('#2c3f36', '#3a5246'), '#e9b44c'), ('food', 'DUMPLINGS  NOODLES', '#a8322a', ('#a8322a', '#f6ecd6'), '#f6ecd6'))):
        sx = x + i * 44; shop(b, sx, 44, name, col, awn=awn, sign=sign, glow=key != 'froyo', out=5.4); cx = sx + 20; y = BL - 7
        seat(b, cx - 6, y, col='#fbfaf4' if key == 'froyo' else '#2c3a36'); seat(b, cx + 6, y, col='#fbfaf4' if key == 'froyo' else '#2c3a36'); table2(b, cx, y - .4, top='#fbfaf4' if key != 'wine' else '#3a2a22')
        mark('end_%s_j' % key, cx - 6, y, 0); mark('end_%s_f' % key, cx + 6, y, 0); mark('end_%s_t' % key, cx, y - .4, 5.6)
        if key == 'froyo':                                                                                              # a swirl on a cone over the door
            with b.at(sx + 37, BL - 2.6, 17): b.lathe(pl('#e9b98a'), 0, 0, 0, [(0, 0), (1.9, 4.2)], 10); [b.torus(pl(c), 0, 0, 4.4 + k * 1.05, 1.75 - k * .42, .62, 12, 6) for k, c in enumerate(('#fbfaf4', '#f6a8c4', '#fbfaf4', '#f6a8c4'))]; b.ball(pl('#fbfaf4'), 0, 0, 8.7, .5, sub=1)
        elif key == 'wine':
            lights(b, (sx + 3, BL - 1, 16.5), (sx + 41, BL - 1, 16.5), 12, 1.6, ('#ffd76a',), .42); [b.cyl(gw('#ffd9a0'), cx + dx, y - .4, 5.6, .3, .9, seg=6) for dx in (0,)]; b.fx('glow', cx, y - .4, 6.6, s=9, c=[1, .8, .5])
        else:
            for k in range(3): lantern(b, sx + 10 + k * 12, BL - 3.4, 18.4, r=1.5)
    DATA['end'] = [round(x, 1), round(x + 132, 1)]
    return x + 132


# ---------------------------------------------------------------- a whole avenue, laid block after block from uptown down
class Strip:
    BRICKS = ('#a8553f', '#8f4a38', '#b86a4a', '#9a6a52', '#c9a67e', '#7a4a3a', '#b9a48a')
    def __init__(self, ave, seed=1):
        kit.COPIES.clear(); begin(3000, 60, 60); random.seed(seed); self.rnd = random.Random(seed); self.ave = ave; self.b = Build(); self.x = 0.0; self.n = 0; self.stops = []; self.sights = []; self.keep = []; self.notree = []
    def flush(self): self.b.done('blk%d' % self.n); self.n += 1; self.b = Build()
    def cross(self, name, w=30, city=True):
        self.stops.append([round(self.x + w / 2, 1), name])
        if city: far_city(self.b, self.x, w, seed=len(self.stops))
        self.x = crossing(self.b, self.x, w, name, self.ave); self.keep.append((self.x - w - 4, self.x + 4)); self.flush()
    def see(self, name, w, zoom=1, dx=0): self.sights.append([round(self.x + dx + w / 2, 1), name, zoom, round(w / 2 + 12)]); self.notree.append((self.x + dx - 3, self.x + dx + w + 3))   # zoom: the view draws back for something tall
    def shops(self, w, floors, names, wall=None, **k):
        x = self.x; building(self.b, x, w, floors, wall or self.rnd.choice(self.BRICKS), fire=k.pop('fire', self.rnd.random() < .45), seed=int(x), **k); n = len(names)
        for i, a in enumerate(names): shop(self.b, x + i * w / n, w / n, **a)
        self.x += w
    def apt(self, w, floors=6, wall='#c9b8a0', kind='stone', canopy='#2c5248', name=None):
        x = self.x; b = self.b; building(b, x, w, floors, wall, kind=kind, trim='#efe6d2', bay=10.5, base=shade(wall, .9), seed=int(x)); entrance(b, x + w / 2 - 8, 16, canopy, name); ground_windows(b, x + 1, w / 2 - 10, wall, '#efe6d2'); ground_windows(b, x + w / 2 + 9, w / 2 - 10, wall, '#efe6d2'); self.x += w
    def row(self, n, w=24, floors=4, cols=('#7a4a3a', '#8a5a48', '#6a4438', '#9a6a52', '#5a4a44')):
        """Brownstones: a stoop each, the area railings, a cornice."""
        for i in range(n): c = cols[(i + int(self.x)) % len(cols)]; building(self.b, self.x, w, floors, c, kind='stone', trim=shade(c, 1.2), frame='#2a2a33', bay=8, base=c, seed=int(self.x), fire=False); stoop(self.b, self.x, w, c); self.x += w
    def finish(self, cars=True, trees=True, leaf=None, cam=None, furn=True, **walk):
        b = self.b; L = self.x; clear = lambda px: not any(a < px < c for a, c in self.keep); r3 = random.Random(3)
        if trees:
            for px in range(20, int(L) - 10, 46):
                if clear(px) and not any(a < px < c for a, c in self.notree): tree(px + r3.uniform(-4, 4), v=(px // 46) % 2, **({'leaf': leaf} if leaf else {}))
        for px in range(44, int(L) - 10, 92):
            if clear(px): lamp(px)
        for i, px in enumerate(range(70, int(L) - 150, 61)):
            if clear(px) and clear(px + 16) and clear(px - 16):
                if cars and i % 3 != 2: car_at(px + r3.uniform(-6, 6), YEL if i % 4 == 0 else r3.choice(('#d8d4cc', '#3a3a44', '#8a2a26', '#2a4a7a', '#5a7a5a')), taxi=i % 4 == 0, van=i % 5 == 3 and i % 4 != 0)
                if furn: furniture(px + 24, ('hydrant', 'mail', 'bin', 'bikes', 'bin', 'cart')[i % 6])
        DATA['size'] = [round(L, 1), 60, 60]; DATA['stops'] = self.stops; DATA['sights'] = self.sights; DATA['len'] = round(L, 1); DATA['gather'] = 150; DATA['walk'] = dict(dict(y=-2.0, h=13.5, dir=1, x0=14), **walk)
        camera(cam or (40, -2, 21), ph=1.43, w=100, h=56, lim={'d': [.5, 1.6], 'th': .22, 'ph': [1.2, 1.5]})
