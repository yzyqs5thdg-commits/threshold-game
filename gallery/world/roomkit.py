"""What the rooms are furnished from: walls and a floor, and the furniture that turns up in more than one room.

A room is modelled about its own middle, on the floor: x across (left is negative), y from the open front (negative)
to the back wall, z up, in units where a person stands about 17 tall. The static part of a room is one object called
'room'; anything that moves or can be tapped is an object of its own, with a note of how (see kit.Build.done).
Alongside the model go a few notes for the page, kept in DATA: marked spots, picture frames, camera and light."""
from kit import *
import kit

DATA = {}
def begin(W, D, H):
    DATA.clear(); DATA.update({'size': [W, D, H], 'at': {}, 'frames': [], 'cam': {}, 'light': {}})
def mark(name, x, y, z, b=None):
    """Name a spot for the page to put something at (a person, a glass)."""
    p = (b.stack[-1] @ Vector((x, y, z))) if b else Vector((x, y, z)); DATA['at'][name] = [round(v, 2) for v in ax3(p)]
def camera(t, ph=1.3, th=0, fov=30, w=None, h=None, pad=None, lim=None):
    """Where the viewer looks (t), from how high (ph: 1.57 is level, less is from above), and how much must fit in view."""
    c = {'t': [round(v, 2) for v in ax3(t)], 'ph': ph, 'th': th, 'fov': fov}
    for k, v in (('w', w), ('h', h), ('pad', pad), ('lim', lim)):
        if v is not None: c[k] = v
    DATA['cam'] = c
def light(**kw):
    """bg, bg2 (backdrop, top and bottom), sky, ground, fill (soft light), sun, key (the lamp that casts shadows), from (its direction), lamps (0 to 1: how lit the lamps are), tint (on the people)."""
    if 'from_' in kw: kw['from'] = ax3(kw.pop('from_'))
    DATA['light'].update(kw)

def shell(b, wall, floor, trim=WHITE, cap='#e8dcc6', sides=(True, True), t=1.4, skirt=1.7, side=None):
    """The floor, the back wall and the side walls, with a skirting board. `wall` and `floor` are material names."""
    W, D, H = DATA['size']; side = side or wall
    b.box(floor, 0, 0, -1.6, W + 2 * t, D + t, 1.6, bev=.2, seg=1); b.box(pl(cap), 0, -D / 2 - t / 2 + .1, -1.7, W + 2 * t + .3, .5, 1.8)
    b.box(wall, 0, D / 2 + t / 2, 0, W + 2 * t, t, H); b.box(pl(cap), 0, D / 2 + t / 2, H, W + 2 * t + .3, t + .3, .5)
    if skirt: b.box(pl(trim), 0, D / 2 - .2, 0, W, .4, skirt)
    for on, sx in zip(sides, (-1, 1)):
        if not on: continue
        b.box(side, sx * (W / 2 + t / 2), 0, 0, t, D, H); b.box(pl(cap), sx * (W / 2 + t / 2), 0, H, t + .3, D + .3, .5)
        if skirt: b.box(pl(trim), sx * (W / 2 - .2), 0, 0, .4, D, skirt)

def on_wall(b, wall, s, z):
    """Stand at a wall, facing into the room: s is how far along it (x on the back wall, y on a side wall), z the height."""
    W, D, H = DATA['size']
    return b.at(s, D / 2, z) if wall == 'back' else b.at(-W / 2, s, z, rz=PI / 2) if wall == 'left' else b.at(W / 2, s, z, rz=-PI / 2)

def picture(b, name, w, h, key=None, col=WOODD, mount=0, edge=.7):
    """A frame, hung where the builder now stands (facing -y), whose picture the page fills in: w by h is the picture itself."""
    m = pk(col) if col not in (GOLD, SILVER) else mt(col); W2, H2 = w + 2 * mount, h + 2 * mount
    for sx in (-1, 1): b.box(m, sx * (W2 / 2 + edge / 2), -.3, -H2 / 2 - edge, edge, .6, H2 + 2 * edge, bev=.1, seg=1)
    for sz in (-1, 1): b.box(m, 0, -.3, sz * (H2 / 2 + edge / 2) - edge / 2, W2, .6, edge, bev=.1, seg=1)
    b.box(pl('#f4ecda'), 0, -.1, -H2 / 2, W2, .2, H2)
    M_ = b.stack[-1]; rot = M_.to_3x3().normalized()
    DATA['frames'].append({'n': name, 'p': [round(v, 2) for v in ax3(M_ @ Vector((0, -.26, 0)))], 'u': [round(v, 4) for v in ax3(rot @ Vector((1, 0, 0)))], 'v': [round(v, 4) for v in ax3(rot @ Vector((0, 0, 1)))], 'w': w, 'h': h, **({'key': key} if key else {})})

def win(b, w, h, sky='#9fd4f0', frame=WHITE, mull=(1, 1), sill=True, curtain=None, deep=.5):
    """A window (its sill at the builder's feet, facing -y) with the sky in it, and curtains if a colour is given."""
    f = pl(frame); t = .6; b.box(M('lit', sky), 0, -.05, 0, w, .2, h)
    for sx in (-1, 1): b.box(f, sx * (w / 2 + t / 2), -deep / 2, -t, t, deep, h + 2 * t, bev=.08, seg=1)
    b.box(f, 0, -deep / 2, h, w, deep, t, bev=.08, seg=1); b.box(f, 0, -deep / 2, -t, w, deep, t)
    for i in range(1, mull[0] + 1): b.box(f, -w / 2 + w * i / (mull[0] + 1), -.22, 0, .3, .24, h)
    for j in range(1, mull[1] + 1): b.box(f, 0, -.22, h * j / (mull[1] + 1) - .15, w, .24, .3)
    if sill: b.box(f, 0, -deep / 2 - .4, -t - .4, w + 2 * t + 1, deep + .9, .45, bev=.1, seg=1)
    if curtain:
        b.tube(mt(GOLD), [(-w / 2 - 2.4, -1, h + 1.6), (w / 2 + 2.4, -1, h + 1.6)], .16, 6, joint=False); [b.ball(mt(GOLD), sx * (w / 2 + 2.4), -1, h + 1.6, .3, sub=1) for sx in (-1, 1)]
        for sx in (-1, 1):
            for k in range(4): b.cyl(pl(curtain if k % 2 else shade(curtain, 1.14)), sx * (w / 2 + 1.7 - k * .62), -1, -1.2, .4, h + 2.8, seg=6)

def shelf(b, x, y, z, w, d=2.6, col=WOOD, t=.4):
    b.box(pk(col), x, y, z - t, w, d, t, bev=.08, seg=1)
    for sx in (-1, 1): b.prism(pk(shade(col, .8)), [(x + sx * (w / 2 - 1.2) - .15, z - t), (x + sx * (w / 2 - 1.2) + .15, z - t), (x + sx * (w / 2 - 1.2), z - t - 1.6)], y - d / 2 + .2, d - .3)

def stool(b, x, y, h=6.6, col=RED, leg=IRON, r=1.9):
    b.cyl(pl(col), x, y, h - .9, r, .9, seg=14); b.cyl(mt(leg), x, y, h - 1.1, r * .9, .2, seg=14)
    for a in (.6, 2.17, 3.74, 5.31): b.tube(mt(leg), [(x + math.cos(a) * r * .55, y + math.sin(a) * r * .55, h - 1), (x + math.cos(a) * r * 1.05, y + math.sin(a) * r * 1.05, 0)], .16, 5, joint=False)
    b.torus(mt(leg), x, y, h * .36, r * .86, .13, 14, 4)

def table(b, x, y, w=9, d=9, h=7.4, col=WOOD, round_=True, leg=None, cloth=None):
    if round_: b.cyl(pk(col), x, y, h - .5, w / 2, .5, seg=20); b.lathe(mt(leg or IRON), x, y, 0, [(w * .26, 0), (w * .26, .3), (.4, .7), (.36, h - .5)], 10)
    else:
        b.box(pk(col), x, y, h - .55, w, d, .55, bev=.12, seg=1)
        for sx in (-1, 1):
            for sy in (-1, 1): b.box(pk(leg or shade(col, .8)), x + sx * (w / 2 - .7), y + sy * (d / 2 - .7), 0, .6, .6, h - .5)
    if cloth: b.lathe(pl(cloth), x, y, h - 2.6, [(w / 2 + .8, 0), (w / 2 + .2, 2.2), (w / 2 + .15, 2.68), (0, 2.68)], 20)

def chair(b, x, y, rz=0, col=WOOD, seat=None, h=4.5):
    """A chair facing -y (turn it with rz)."""
    with b.at(x, y, 0, rz=rz):
        m = pk(col); b.box(pl(seat) if seat else m, 0, 0, h - .5, 4, 4, .55, bev=.12, seg=1)
        for sx in (-1, 1):
            b.box(m, sx * 1.7, -1.7, 0, .45, .45, h - .5); b.box(m, sx * 1.7, 1.75, 0, .45, .45, h + 5)
        for z in (h + 2, h + 3.9): b.box(m, 0, 1.75, z, 3.4, .35, 1.1, bev=.08, seg=1)

def pendant(b, x, y, drop, col=GOLD, lit='#ffe2a0', r=1.9, glow=9):
    """A lamp hanging on its flex from the top of the walls."""
    H = DATA['size'][2]; z = H - drop
    b.tube(pl(INK), [(x, y, H + 1.2), (x, y, z + 1.6)], .07, 4, joint=False); b.lathe(mt(col), x, y, z, [(r, 0), (r * .9, .5), (r * .32, 1.5), (.2, 1.8)], 14); b.ball(gw(lit), x, y, z + .1, r * .42); b.fx('glow', x, y, z - .2, s=glow)

def beam(b, y, col=WOODD, t=1.2):
    """A beam across the top of the room, for lamps and lights to hang from."""
    W, D, H = DATA['size']; b.box(pk(col), 0, y, H + .4, W + 3, t, t, bev=.12, seg=1)

def rug(b, x, y, w, d, col, edge=None, rz=0, round_=False):
    if round_: b.cyl(pl(edge or shade(col, .8)), x, y, 0, w / 2, .12, seg=28); b.cyl(pl(col), x, y, .12, w / 2 - .7, .05, seg=28); return
    b.box(pl(edge or shade(col, .8)), x, y, 0, w, d, .12, rot=rz); b.box(pl(col), x, y, .12, w - 1.4, d - 1.4, .05, rot=rz)

def plant(b, x, y, z=0, s=1, kind='ball', col='#c8744a', leaf=LEAF, flower=None):
    pot(b, x, y, z, 1.5 * s, col=col, plant=kind, leaf=leaf, flower=flower)

def books(b, x, y, z, n=7, lean=True):
    """A row of books standing on a shelf, spines to the front, starting at x."""
    cx = x
    for k in range(n):
        w = random.uniform(.5, .9); h = random.uniform(2.4, 3.4); c = random.choice((RED, TEAL, YEL, NAVY, PINKH, GREEND, ORANGE, PLUM, CREAM, BLUE))
        if lean and k == n - 1:
            with b.at(cx + w / 2 + .5, y, z, ry=.3): b.box(pl(c), 0, 0, 0, w, 2, h, bev=.06, seg=1)
        else: b.box(pl(c), cx + w / 2, y, z, w, 2, h, bev=.06, seg=1); b.box(pl(shade(c, 1.3)), cx + w / 2, y - 1.01, z + h * .7, w * .7, .04, h * .12)
        cx += w + .06
    return cx

def door_in(b, w=9, h=19, col=WOOD, frame=WHITE, knob=GOLD, glass=0, sky='#9fd4f0'):
    """A door in the wall where the builder stands (facing -y), its foot at the builder's feet."""
    b.box(pl(frame), 0, -.2, 0, w + 1.6, .5, h + .8, bev=.1, seg=1); b.box(pk(col), 0, -.45, 0, w, .4, h, bev=.1, seg=1); dk = pk(shade(col, .8))
    if glass: b.box(M('lit', sky), 0, -.7, h * (1 - glass) - .8, w * .62, .1, h * glass, bev=.05, seg=1)
    lo = h * (1 - glass) - 1.4 if glass else h
    for k in range(2): b.box(dk, 0, -.68, 1 + k * (lo - 1) / 2, w * .68, .08, (lo - 1) / 2 - .8)
    b.ball(mt(knob), w * .34, -.95, h * .46, .42, sub=2)
