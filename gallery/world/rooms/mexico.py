"""The Mexico wing: a rotunda and six halls in a row, walked through from left to right. Every hall has its own colour and its
own things: dioramas let into the back wall (the real photograph behind a small modelled scene), cases with the objects
themselves and their photograph framed above, and at the far end a dome with a bench in front of it.
The page walks her along the front, and maps its own distances onto the halls with the marks h0 to h7 (the edges of the halls)."""
from roomkit import *

H, D, Z0, DEP = 37, 36, 10, 4.4
BR = '#c9a45c'
#        id     from   to    wide  wall       trim
HALLS = (('rot', 0, 900, 46, '#e8dcc2', '#b08f5c'), ('sea', 900, 2200, 64, '#15405f', '#5fa6c8'), ('cen', 2200, 3500, 66, '#1f403d', '#6fb09c'), ('jun', 3500, 4400, 46, '#3f6a4b', '#e2c06a'),
         ('food', 4400, 5800, 62, '#2c2135', '#c99a5c'), ('eve', 5800, 7100, 64, '#3a2e5e', '#f2b45c'), ('sky', 7100, 8100, 60, '#1d2850', '#a9bcee'))
WT = sum(h[3] for h in HALLS); EDGE = [-WT / 2]
for _h in HALLS: EDGE.append(EDGE[-1] + _h[3])
#       id      where  kind   picture w, h
EXH = (('boat', 1210, 'dio', 8.6, 15.3), ('under', 1610, 'dio', 8.6, 15.3), ('mask', 1970, 'case', 5.8, 10.3), ('cave', 2540, 'dio', 11, 14.67), ('swim', 2930, 'dio', 16.5, 11), ('rain', 3280, 'dio', 8.6, 15.2),
       ('atv', 3950, 'dio', 16.5, 11), ('negroni', 4690, 'case', 7.2, 9.6), ('paleta', 4990, 'case', 7.2, 9.6), ('tacos', 5290, 'case', 7.2, 9.6), ('shots', 5570, 'case', 7.2, 9.6),
       ('swing', 6130, 'dio', 11, 14.67), ('twirl', 6520, 'big', 6.3, 8.4), ('show', 6860, 'dio', 8.6, 15.3))

def X(px):
    """Where a distance along the painted museum falls in the model."""
    for (_, a, c, w, _, _), x0 in zip(HALLS, EDGE):
        if px <= c: return x0 + (px - a) / (c - a) * w
    return EDGE[-1]
def mixc(a, c, t):
    a, c = a.lstrip('#'), c.lstrip('#'); return '#' + ''.join('%02x' % round(int(a[i:i + 2], 16) * (1 - t) + int(c[i:i + 2], 16) * t) for i in (0, 2, 4))
def slot(b, name, w, h, y=0):
    """A place for the page to put a picture or lettering, where the builder stands (facing -y), with nothing built around it."""
    M_ = b.stack[-1]; rot = M_.to_3x3().normalized()
    DATA['frames'].append({'n': name, 'p': [round(v, 2) for v in ax3(M_ @ Vector((0, y, 0)))], 'u': [round(v, 4) for v in ax3(rot @ Vector((1, 0, 0)))], 'v': [round(v, 4) for v in ax3(rot @ Vector((0, 0, 1)))], 'w': w, 'h': h})
def framed(b, name, w, h, col=BR, edge=.5):
    m = mt(col)
    for sx in (-1, 1): b.box(m, sx * (w / 2 + edge / 2), -.3, -h / 2 - edge, edge, .6, h + 2 * edge)
    for sz in (-1, 1): b.box(m, 0, -.3, sz * (h / 2 + edge / 2) - edge / 2, w, .6, edge)
    b.box(pl('#f4ecda'), 0, -.1, -h / 2, w, .2, h); slot(b, name, w, h, -.26)
def niche(b, cx, yb, w, h, col, trim, name):
    """A diorama: a box let into the wall, the photograph at its back, a sill under it and a picture light over it."""
    dk = pl(shade(col, .5)); t = pl(trim)
    b.box(dk, cx, yb + DEP + .1, Z0 - .2, w + .4, .2, h + .4); b.box(pl(shade(col, .7)), cx, yb + DEP / 2, Z0 - .3, w, DEP, .3); b.box(dk, cx, yb + DEP / 2, Z0 + h, w, DEP, .3)
    for sx in (-1, 1): b.box(dk, cx + sx * (w / 2 + .1), yb + DEP / 2, Z0, .2, DEP, h); b.box(t, cx + sx * (w / 2 + .35), yb - .2, Z0 - .7, .7, .4, h + 1.4)
    b.box(t, cx, yb - .2, Z0 + h, w, .4, .7); b.box(t, cx, yb - .5, Z0 - 1, w + 2.4, 1.2, 1, bev=.15, seg=1)
    with b.at(cx, yb + DEP, Z0 + h / 2): slot(b, name, w, h, -.03)
    with b.at(cx, yb, Z0 - 2.5): slot(b, 'p_' + name, 4.8, 1.6, -.09)
    b.tube(mt(BR), [(cx, yb - .1, Z0 + h + 1.4), (cx, yb - 1.3, Z0 + h + 1.7)], .09, 4, joint=False); b.box(mt(BR), cx, yb - 1.4, Z0 + h + 1.55, w * .5, .5, .3); b.box(gw('#ffe9b0'), cx, yb - 1.4, Z0 + h + 1.47, w * .46, .34, .1); b.fx('glow', cx, yb - 1.4, Z0 + h + 1.2, s=6)
def ropes(b, cx, w, y):
    g = mt(BR)
    for sx in (-1, 1):
        px = cx + sx * (w / 2 + 1); b.cyl(g, px, y, 0, .95, .22, seg=8); b.cyl(g, px, y, .2, .2, 5.2, seg=5); b.ball(g, px, y, 5.6, .42, sub=1)
    b.tube(pl('#a8231c'), sag((cx - w / 2 - 1, y, 5.1), (cx + w / 2 + 1, y, 5.1), 6, 1.5), .17, 4, joint=False)
def case(b, cx, y, trim, name, big=False):
    """A plinth with a glass box on it (the page thins the glass); comes back with the height the thing inside stands at."""
    pw, ph, gh = (9.6, 2.4, 17.5) if big else (7, 7.6, 7.2); g = mt('#d9dce2'); r = pw / 2 - .35; z = ph + .4
    b.box(pl('#42354a'), cx, y, 0, pw, pw, ph); b.box(pl(trim), cx, y, ph, pw + .5, pw + .5, .4)
    for sx in (-1, 1):
        for sy in (-1, 1): b.box(g, cx + sx * r, y + sy * r, z, .16, .16, gh)
    for s in (-1, 1): b.box(g, cx, y + s * r, z + gh, pw - .54, .16, .16); b.box(g, cx + s * r, y, z + gh, .16, pw - .54, .16)
    b.box(cl('#f2fbff'), cx, y, z, pw - .74, pw - .74, gh)
    with b.at(cx, y - pw / 2, ph / 2 + (.3 if big else 1.6)): slot(b, 'p_' + name, 4.8 if not big else 4.2, 1.6 if not big else 1.4, -.06)
    return z
def spot(b, x, tx, ty, tz, r=4.2):
    """A lamp on the rail, and its beam down to (tx, ty, tz)."""
    ry_, top = 6, H + .1; b.cyl(pl(INK), x, ry_, top - 1.2, .55, 1.2, r2=.4, seg=8); d = Vector((tx - x, ty - ry_, tz - top + 1.2)); L = d.length
    with b.at(x, ry_, top - 1.2, rz=math.atan2(d.x, -d.y) if abs(d.x) > .01 else 0, rx=-math.atan2(math.hypot(d.x, d.y), -d.z)): b.lathe(M('beam', '#ffe9b0'), 0, 0, 0, [(.4, 0), (r, -L)], 12)
def fronds(b, x, y, z, n=8, L=6, col=('#3f8a3c', '#5fae4a'), droop=1.0):
    for i in range(n):
        a = i * TAU / n + random.uniform(-.2, .2); ca, sa = math.cos(a), math.sin(a)
        pts = [(x + ca * r * L, y + sa * r * L, z + up * L) for r, up in ((0, 0), (.3, .3), (.6, .34), (.86, .16 - .1 * droop), (1, -.24 * droop))]
        for k, (p, q) in enumerate(zip(pts, pts[1:])):
            d = Vector(q) - Vector(p); Ls = d.length; mid = (Vector(p) + Vector(q)) / 2
            with b.at(mid.x, mid.y, mid.z, rz=a, ry=-math.atan2(d.z, math.hypot(d.x, d.y))): b.ball(lf(col[i % 2]), 0, 0, 0, Ls * .62, .12, sub=1, sy=(.95, 1.1, .9, .55)[k] * L * .16 / (Ls * .62))

def build():
    random.seed(207); begin(WT, D, H); b = Build(); yb = D / 2; yc = 12.5
    put = lambda bb, name, x, y, z, **a: bb.done(name, (x, y, z), a)
    LOOK = 'Look closer'
    for k, x in enumerate(EDGE): mark(f'h{k}', x, 0, 0)
    b.box(pl('#3a2e28'), 0, -yb - .25, -1.7, WT + 3, .5, 1.8); b.box(pk('#2a2420'), 0, 6, H + .1, WT + 2, .9, .9)                   # the front edge of the floor, and the rail the lamps hang from
    cream = pl('#e2d6bc'); cream2 = pl('#cdbf9f')
    for k, (hid, a, c, w, wall, trim) in enumerate(HALLS):
        x0, x1 = EDGE[k], EDGE[k + 1]; xc = (x0 + x1) / 2; wm = pl(wall); tr = pl(trim)
        b.box(pv(mixc('#cbbfa6', wall, 0 if hid == 'rot' else .45)), xc, 0, -1.6, w, D, 1.6)
        # ---- the back wall, with a hole for every diorama (and one great arch for the dome)
        cur = x0
        for eid, px, kind, pw, ph in EXH:
            if not (a <= px < c) or kind != 'dio': continue
            cx = X(px); b.box(wm, (cur + cx - pw / 2) / 2, yb + .7, 0, cx - pw / 2 - cur, 1.4, H); b.box(wm, cx, yb + .7, 0, pw, 1.4, Z0); b.box(wm, cx, yb + .7, Z0 + ph, pw, 1.4, H - Z0 - ph); cur = cx + pw / 2
            niche(b, cx, yb, pw, ph, wall, trim, eid); ropes(b, cx, pw, yb - 4.5)
        if hid == 'sky':
            cx = X(7620); rx, rz, zb = 17, 19, 9; b.box(wm, (cur + cx - rx) / 2, yb + .7, 0, cx - rx - cur, 1.4, H); b.box(wm, cx, yb + .7, 0, 2 * rx, 1.4, zb)
            b.prism(wm, arc(cx, zb, rx, PI, 0, 22, ry=rz) + [(cx + rx, H), (cx - rx, H)], yb, 1.4); cur = cx + rx
            b.box(pl('#0e1430'), cx, yb + 1.3, zb - .5, 2 * rx + 1, .2, rz + 1)
            with b.at(cx, yb + .9, zb + rz / 2): slot(b, 'dome', 2 * rx, rz)
            b.tube(tr, [(x, yb - .1, z) for x, z in arc(cx, zb, rx + .25, PI, 0, 22, ry=rz + .25)], .34, 5, joint=False); b.box(tr, cx, yb - .6, zb - 1, 2 * rx + 3, 1.4, 1, bev=.15, seg=1)
            for i in range(1, 6): b.tube(pl('#8fa2d8'), [(x, yb + .7, z) for x, z in arc(cx, zb, rx * i / 6, PI, 0, 12, ry=rz - .1)], .05, 3, joint=False)
            with b.at(cx, yb, zb - 2.6): slot(b, 'p_dawn', 4.8, 1.6, -.09)
            ropes(b, cx, 26, yb - 4.5)
        b.box(wm, (cur + x1) / 2, yb + .7, 0, x1 - cur, 1.4, H)
        b.box(pl(shade(wall, .78)), xc, yb - .08, 0, w, .16, 7.2); b.box(tr, xc, yb - .2, 7.2, w, .4, .32); b.box(tr, xc, yb - .2, 0, w, .4, .7); b.box(tr, xc, yb - .3, H - .9, w, .6, .9)
        # ---- between halls: a wall that comes forward from the back, then a pier at the front and a beam across, to walk under
        if k:
            lw = pl(HALLS[k - 1][4]); b.box(lw, x0 - .5, (yb + 2) / 2, 0, 1, yb - 2, H); b.box(wm, x0 + .5, (yb + 2) / 2, 0, 1, yb - 2, H); b.box(cream, x0, 1.6, 0, 2.8, 1.4, H); b.box(cream2, x0, 1.5, 0, 3.4, 1.8, 1.6); b.box(cream2, x0, 1.5, H - 2.2, 3.4, 1.8, 2.2)
            b.lathe(cream, x0, -15.6, 1.4, [(1.5, 0), (1.3, 2), (1.2, H - 6), (1.4, H - 4.6)], 10, alt=cream2); b.box(cream2, x0, -15.6, 0, 3.6, 3.6, 1.4); b.box(cream2, x0, -15.6, H - 3.2, 3.8, 3.8, 1.1); b.box(cream, x0, -7, H - 2.1, 2.6, 18.6, 2.1)
        else: b.box(wm, x0 - .7, 0, 0, 1.4, D + 1.4, H)
        if k == len(HALLS) - 1: b.box(wm, x1 + .7, 0, 0, 1.4, D + 1.4, H)
        with b.at(x0 + 3.4 + (1 if k else 0), yb, 33.2): slot(b, 'name_' + hid, 30, 4.4, -.06) if k else None
        # ---- cases, with the photograph framed on the wall above
        for eid, px, kind, pw, ph in EXH:
            if not (a <= px < c) or kind == 'dio': continue
            cx = X(px); z = case(b, cx, yc, trim, eid, kind == 'big'); mark('x_' + eid, cx, yc, z)
            if kind == 'big':
                with b.at(cx + 9.3, yb, 18.6): framed(b, eid, pw, ph)
                spot(b, cx, cx, yc, 19, 5.2)
            else:
                with b.at(cx, yb, 20.6): framed(b, eid, pw, ph)
                spot(b, cx, cx, yc, 15)

    # ---- the rotunda: the way in, what is on today, the banner, and the quad bike on its plinth
    x0 = EDGE[0]
    with b.at(X(292), yb, 17.6):
        b.box(pk('#2c3a34'), 0, -.3, -6.3, 9.9, .6, 12.6)
        for sx in (-1, 1): b.box(mt(BR), sx * 4.85, -.68, -6.2, .2, .1, 12.4); b.box(mt(BR), 0, -.68, sx * 6.1 - .1, 9.9, .1, .2)
        slot(b, 'board', 9, 11.4, -.64)
    qx = X(700); b.box(st('#cfc2a8'), qx, 9, 0, 13, 7, 2.6, bev=.2, seg=1); b.box(st('#e6dcc6'), qx, 9, 2.6, 13.8, 7.6, .6, bev=.15, seg=1); b.tube(mt('#8a7a5c'), [(qx + 1.9, 9, 3.2), (qx + 2.6, 9, 7.4)], .26, 6, joint=False)
    with b.at(qx, 9 - 3.5, 1.3): slot(b, 'p_quad', 4.8, 1.6, -.06)
    for x in (X(200), X(520), X(800)): pendant(b, x, -4, 6.5, BR, r=2.3, glow=12)
    for sx in (-1, 1): plant(b, X(520) + sx * 5.6, yb - 2.4, 0, 1.5, 'topiary', '#b5683e', '#4f8a48')
    mark('swimmer', X(900) + 41, 5, 27.4)
    for dx in (-5.5, 4.5): b.tube(pl('#dfe7ee'), [(X(900) + 41 + dx, 6, H + .2), (X(900) + 41 + dx, 5.1, 32.4)], .05, 3, joint=False)

    # ---- inside the dioramas (each at the middle of its sill)
    def at(eid): px = next(e[1] for e in EXH if e[0] == eid); return b.at(X(px), yb, Z0)
    with at('boat'):                                                                        # the bow of a white boat on the water
        b.box(wa('#3f8fb0'), 0, 2.6, -.05, 8.6, 3.6, .3); b.prism(pl('#f4f6f8'), [(-4.3, .2), (1.6, .2), (3.7, 3), (-4.3, 3)], .9, 2.4); b.prism(pl('#2f62c0'), [(-4.3, 2.1), (3.05, 2.1), (3.35, 2.5), (-4.3, 2.5)], .84, .08)
        b.tube(mt(SILVER), [(-4.2, 1.1, 4.3), (2.2, 1.1, 4.3), (3.5, 1.1, 3.1)], .1, 5)
        for x in (-3, -.4, 2.2): b.tube(mt(SILVER), [(x, 1.1, 3), (x, 1.1, 4.3)], .08, 4, joint=False)
        with b.at(.9, .86, 1.3, rx=PI / 2): b.torus(pl(RED), 0, 0, 0, .7, .24, 10, 5)
        mark('c_boat', -1.4, 2.2, 2.2, b)
    with at('under'):                                                                       # sea grass, a rock, coral, bubbles
        b.box(M('sand', '#d9c79a'), 0, 2.2, -.05, 8.6, 4.2, .35)
        for k in range(11): x = random.uniform(-3.9, 3.9); y = random.uniform(1.6, 4); hh = random.uniform(1.8, 4.2); sw = random.uniform(-.8, .8); b.tube(lf(('#2c6a5a', '#3f8a6a')[k % 2]), [(x, y, .2), (x + sw * .4, y, hh * .55), (x + sw, y, hh)], .16, 4)
        b.ball(st('#7a8a86'), -2.6, 1.6, .5, 1.1, .7, sub=1); b.ball(pl('#f08a7a'), 2.7, 1.4, .7, .7, sub=1); b.ball(pl('#f6a890'), 3.2, 1.9, 1.1, .5, sub=1); b.ball(pl('#f08a7a'), 2.3, 2, 1, .45, sub=1)
        b.fx('bubble', -2.4, 1.6, 2, n=.35); b.fx('bubble', 2.6, 2, 2, n=.3); mark('c_under', 0, 2.6, 8.6, b)
    with at('cave'):                                                                        # stalactites over dark water, and the wooden steps
        b.box(wa('#0d3d6a'), 0, 2.2, -.05, 11, 4.4, .3)
        for k in range(12): x = -5 + k * .92 + random.uniform(-.2, .2); L = random.uniform(1.4, 4.4); b.lathe(pl(('#a8987a', '#6b5f4a')[k % 2]), x, random.uniform(.8, 3.8), 14.67 - L, [(0, 0), (random.uniform(.4, .75), L)], 6)
        for k in range(3): b.box(pk('#5a4230'), -4.2 + k * .5, .9 + k * .5, 0, 2.6 - k * .5, 1, .5 + k * .45)
        b.fx('glow', -.6, 1.6, 1.4, s=9, c=[.35, .85, 1]); mark('c_cave', 1.5, 2.3, .1, b)
    with at('swim'):                                                                        # still green water, a few leaves on it
        b.box(wa('#143c33'), 0, 2.2, -.05, 16.5, 4.4, .3)
        for k in range(7): b.ball(pl(('#9ac84a', '#d8a83a')[k % 2]), random.uniform(-7.5, -2.5) if k < 5 else random.uniform(4, 7), random.uniform(1, 3.8), .28, .42, .12, sub=1, sy=.6)
        for r in (2.4, 3.6): b.torus(pl('#aadcc8'), .6, 2.4, .27, r, .05, 18, 3)
        mark('c_swim', .6, 2.4, .1, b)
    with at('rain'):                                                                        # the wet red floor and the coloured letters
        b.box(pl('#b0463a'), 0, 2.2, -.05, 8.6, 4.4, .3); b.box(pk('#3a2a1c'), 0, .8, 13.9, 8.6, 1.6, .5)
        adv = advance('KIN-HA', 1.5, 'Fredoka-Bold'); x = -sum(adv) / 2
        for ch, col, dx in zip('KIN-HA', ('#e8408a', '#f08a2c', '#e8c83a', '#6fb04e', '#3f8fd8', '#e8408a'), adv): b.text(pl(col), ch, x + dx / 2, 3, .3, 1.5, .4, font='Fredoka-Bold'); x += dx
        for x, s in ((-3.4, 1.1), (3.3, 1.3), (2.2, .8)): b.ball(lf(('#3c6a4a', '#4f8058')[x > 0]), x, 3.7, .2 + s, s, 1.1, sub=1)
        mark('rain', 0, 2.2, 7, b)
    with at('atv'):                                                                         # sand track between two palms
        b.box(M('sand', '#dccba6'), 0, 2.2, -.05, 16.5, 4.4, .35)
        for x, hh, ln in ((-6.4, 5.6, .5), (6.6, 6.4, -.6)):
            b.tube(pk('#7a5a3a'), [(x, 3.4, .2), (x + ln * .4, 3.4, hh * .55), (x + ln, 3.4, hh)], .34, 5); fronds(b, x + ln, 3.4, hh, 6, 3.2)
        for x, y, s in ((-4.6, 3.9, 1), (4.4, 3.8, .9), (-7.4, 1.6, .7), (7.5, 1.4, .6)): b.ball(lf(('#2f6a3c', '#4f9a4a')[x > 0]), x, y, .25 + s * .6, s, .75, sub=1)
        mark('c_atv', 0, 2.1, .25, b)
    with at('swing'):                                                                       # the tree the swing hangs from, and its lights
        b.box(pl('#b9a98c'), 0, 2.2, -.05, 11, 4.4, .3); b.tube(pk('#4a3a2c'), [(-3.9, 3.2, .2), (-3.7, 3.2, 6), (-2.6, 3.2, 10.6)], .62, 6); b.tube(pk('#4a3a2c'), [(-2.9, 3.2, 9.6), (.6, 3, 12.4), (5.3, 3, 11.9)], .36, 5)
        for x, y, z, s in ((-3.6, 3.2, 12.4, 1.7), (-.6, 3.4, 13.6, 1.5), (2.6, 3.4, 13.4, 1.6), (4.8, 3.2, 12.8, 1.2), (-4.8, 2.6, 10.6, 1.1)): b.ball(lf(('#3f7a3c', '#5f9a4a')[int(x) % 2]), x, y, z, s, .7, sub=1)
        for k in range(9): b.ball(bu('#ffd98a'), -4.4 + k * 1.15, 2.2 + (k % 3) * .3, 11.2 + math.sin(k * 1.9) * .8, .16, sub=1)
        b.fx('glow', 0, 2, 11.5, s=7); mark('c_swing', 1.6, 2.2, .1, b)
    with at('show'):                                                                        # a dark stage: the crowd's heads, the lamps over them, fire
        b.box(pl('#170c0a'), 0, 2.2, -.05, 8.6, 4.4, .3); dk = pl('#0c0706')
        for k in range(8): x = -3.8 + k * 1.08 + random.uniform(-.15, .15); z = random.uniform(.2, .7); b.ball(dk, x, .9, 1.6 + z, .5, sub=1); b.box(dk, x, .9, .2, 1.1, .5, 1.2 + z)
        b.box(dk, 0, 1.2, 14.6, 8.6, .4, .5)
        for k in range(5): b.ball(bu('#ffe6b4'), -3.4 + k * 1.7, 1.2, 14.4, .2, sub=1)
        for x, z in ((-1.7, 9.8), (0, 8.6), (1.8, 9.4)):
            b.tube(dk, [(x, 3.4, 14.6), (x + .3, 3.4, z + 1.4)], .03, 3, joint=False); b.ball(dk, x + .3, 3.4, z + 1.1, .3, sub=1); b.tube(dk, [(x + .3, 3.4, z + .9), (x + .5, 3.4, z), (x - .2, 3.4, z - .9)], .13, 4); b.tube(dk, [(x + .5, 3.4, z), (x + 1.2, 3.4, z - .5)], .12, 4, joint=False); b.tube(dk, [(x + .3, 3.4, z + .7), (x - .5, 3.4, z + 1.3)], .1, 4, joint=False)
        b.fx('flame', 0, 3, .6, s=.55, n=.5); b.fx('spark', -1, 2.6, 3, n=.6); b.fx('spark', 1.4, 2.8, 5, n=.5); b.fx('glow', 0, 2.6, 2.4, s=16, c=[1, .5, .15])

    # ---- the halls' own furniture
    cx0 = EDGE[2]; b.box(pl('#16302e'), cx0 + 48.5, yb - 1.1, H - 1.6, 33, 2.2, .8)                                                  # cenotes: stalactites under a ledge, and two pools that glow
    for k in range(22): x = cx0 + 33 + k * 1.45 + random.uniform(-.3, .3); L = random.uniform(1.2, 4.6); b.lathe(pl(('#3a5f58', '#1a3836')[k % 2]), x, yb - random.uniform(.6, 1.8), H - 1.6 - L, [(0, 0), (random.uniform(.35, .7), L)], 6)
    for px in (2740, 3110):
        x = X(px); b.cyl(st('#58706a'), x, 4.5, 0, 3.6, .3, seg=14); b.cyl(wa('#2aa6c8'), x, 4.5, .3, 3.1, .08, seg=14); b.fx('glow', x, 4.5, 1, s=11, c=[.3, .85, 1])
    for px in (3630, 4290):                                                                                                          # jungle: two palms in pots, vines down the wall
        x = X(px); b.lathe(pl('#b5683e'), x, 9, 0, [(1.9, 0), (2.8, 4.6), (3, 4.6), (3, 5.2), (2.5, 5.2)], 10); b.cyl(pk('#7a5a3a'), x, 9, 5, .5, 6.5, r2=.36, seg=6); fronds(b, x, 9, 11.5, 9, 8.2, droop=1.2)
    jx = EDGE[3]
    for k in range(9): x = jx + 31 + k * 1.6 + random.uniform(-.4, .4); L = random.uniform(4, 10); b.tube(lf('#2a5a38'), [(x, yb - .3, H - .9), (x + .5, yb - .6, H - .9 - L * .5), (x - .2, yb - .4, H - .9 - L)], .12, 3); b.ball(lf('#4f9a4a'), x - .2, yb - .5, H - .9 - L, .45, .5, sub=1); b.ball(lf('#3f8a3c'), x + .45, yb - .7, H - .9 - L * .5, .4, .5, sub=1)
    ex = EDGE[5]                                                                                                                     # evenings: strings of lights, two neon bars
    for k in range(3): lights(b, (ex + 3 + k * 19.4, yb - .5, 30.6), (ex + 22.4 + k * 19.4, yb - .5, 30.6), 7, 2.2, cols=('#ffd98a', '#ffe9b0'), r=.3)
    for dx, col, z in ((24.2, '#ff50a0', 17.5), (27.2, '#50b4ff', 15.5)): b.cyl(ne(col), ex + dx, yb - .5, z, .32, 7, seg=7); b.fx('glow', ex + dx, yb - .8, z + 3.5, s=9, c=[1, .35, .65] if dx < 26 else [.35, .7, 1])
    sx0 = EDGE[6]                                                                                                                    # the sky: stars on the wall, the photograph, the plaque
    for k in range(46):
        x = sx0 + random.uniform(1.5, 58.5); z = random.uniform(9.5, 36)
        if ((x - X(7620)) / 18.5) ** 2 + ((z - 9) / 20.5) ** 2 < 1 or (z < 25 and x < sx0 + 12.5) or (x > sx0 + 49 and 13 < z < 21) or (z > 30.5 and x < sx0 + 30): continue
        s = random.uniform(.16, .3); b.box(bu('#fff6dc'), x, yb - .06, z, s, .08, s)
    with b.at(sx0 + 7, yb, 18.5): framed(b, 'dawn', 7.5, 10)
    with b.at(X(7990), yb, 17):
        b.box(mt(BR), 0, -.25, -2.9, 8.9, .5, 5.8, bev=.12, seg=1); slot(b, 'ded', 8.4, 5.3, -.54)
    b.done('room')

    # ---- what moves, or answers a tap
    d = Build(); door_in(d, 10, 21, '#74492e', frame='#5a3a26', knob=BR); d.prism(pk('#5a3a26'), arc(0, 21.5, 5.8, 0, PI, 10), -.45, .5); d.prism(pk('#74492e'), arc(0, 21.6, 4.6, 0, PI, 10), -.62, .2); d.box(pl('#3a2418'), 0, -.7, 0, .22, .1, 21)
    put(d, 'door', x0 + 6.6, yb, 0, tap='leave', tip='Leave', hop=0)
    bn = Build(); red, yel = pl('#b8402e'), pl('#f2cf62')                                                                           # the banner: MEXICO, under a sun
    bn.tube(mt(BR), [(-4.1, 0, 0), (4.1, 0, 0)], .16, 6, joint=False)
    for sx in (-1, 1): bn.tube(pl('#6e5a3a'), [(sx * 3.4, 0, 0), (sx * 3.4, 0, H + .2 - 33.2)], .05, 3, joint=False); bn.ball(mt(BR), sx * 4.1, 0, 0, .28, sub=1)
    bn.prism(red, [(-3.6, 0), (3.6, 0), (3.6, -13.2), (0, -11.7), (-3.6, -13.2)], -.06, .12); bn.prism(yel, arc(0, -3.2, 1.2, 0, TAU, 18)[:-1], -.16, .1)
    for k in range(12):
        with bn.at(0, -.13, -3.2, ry=k * TAU / 12): bn.box(yel, 1.9, 0, -.1, .62, .07, .2)
    with bn.at(0, 0, -8): slot(bn, 'banner_t', 7.2, 3.6, -.2)
    put(bn, 'banner', X(520), 6, 33.2, tap='banner', swing=[AX['y'], .012, .8, 0, .05], hop=0)
    q = Build()                                                                                                                      # the quad bike, nose in the air
    for wx in (-3.3, 3.3):
        for wy in (-2.1, 2.1):
            with q.at(wx, wy, 1.7, rx=PI / 2): q.cyl(pl('#22201e'), 0, 0, -.65, 1.7, 1.3, seg=12); q.cyl(pl('#8a8478'), 0, 0, -.7, .7, 1.4, seg=8); q.torus(pl('#3a3632'), 0, 0, 0, 1.62, .22, 12, 4)
        for wy in (-2.1, 2.1): q.box(pl('#3a4a8c'), wx, wy, 3.5, 3.6, 1.5, .4, bev=.15, seg=1)
    q.box(pl('#3a4a8c'), 0, 0, 1.9, 8.6, 2.5, 1.7, bev=.5, seg=2); q.box(pl('#22242c'), -1.3, 0, 3.6, 3.6, 1.9, .8, bev=.3, seg=2); q.box(pl('#3a4a8c'), 2.6, 0, 3.5, 2.6, 2.2, .7, bev=.3, seg=1)
    q.tube(pl('#22242c'), [(2.1, 0, 3.8), (1.7, 0, 5.7)], .16, 5, joint=False); q.tube(pl('#22242c'), [(1.7, -1.7, 5.75), (1.7, 1.7, 5.75)], .15, 5, joint=False)
    for sy in (-1, 1): q.tube(mt('#b9b4a8'), [(3.2, sy * 1.2, 4.2), (4.8, sy * 1.2, 4.2), (5, sy * 1.2, 2.4), (4.7, sy * 1.2, 1.5)], .12, 4)
    q.tube(mt('#b9b4a8'), [(4.8, -1.2, 4.2), (4.8, 1.2, 4.2)], .12, 4, joint=False); q.tube(mt('#b9b4a8'), [(-4.6, -1.3, 3.9), (-3, -1.3, 3.9), (-3, 1.3, 3.9), (-4.6, 1.3, 3.9), (-4.6, -1.3, 3.9)], .1, 4)
    q.ball(gw('#fff3c0'), 4.35, 0, 3.1, .42, sub=1)
    for k in range(14): x = random.uniform(-4, 4); sy = random.choice((-1, 1)); q.ball(pl('#9a8a68'), x, sy * 1.27, random.uniform(2, 3.4), random.uniform(.2, .45), 1, sub=1, sy=.2)
    ob = put(q, 'quad', qx - 1.2, 9, 3.2 + 1.2, tap='quad', hop=.7); ob.rotation_euler = (0, -.42, 0)
    bx = X(7690); bch = Build(); bch.box(pk('#6e4e34'), 0, 0, 3.6, 12.6, 3.6, .9, bev=.2, seg=1)                                     # the bench under the dome
    for sx in (-1, 1): bch.box(pl('#3a2c20'), sx * 5.1, 0, 0, .9, 3, 3.6)
    put(bch, 'bench', bx, -1.5, 0, tap='bench', tip='Sit down', hop=0); mark('sit_f', bx + 2.6, -1.5, 3.6); mark('sit_j', bx - 2.6, -1.5, 3.6)

    # ---- in the cases
    def stand(o, r=1.4, h=1.5): o.cyl(mt(BR), 0, 0, 0, r, .25, seg=10); o.cyl(mt(BR), 0, 0, .25, .18, h, seg=5)
    o = Build(); stand(o, 1.5, 1)                                                                                                    # life vest, mask and snorkel
    with o.at(0, 0, 0, s=.86):
        o.box(pl('#f07a2c'), 0, 0, 1.5, 3.8, 1.5, 3.3, bev=.45, seg=2); o.box(pl('#c95a18'), 0, -.78, 1.7, .26, .1, 2.9)
        for z in (2.3, 3.6): o.box(pl('#d8d4c8'), 0, -.8, z, 3.84, .12, .34); o.box(pl('#23262c'), 0, -.88, z - .1, .8, .12, .54)
        o.box(pl('#23262c'), 0, 0, 5.2, 3.2, 1.2, 1.6, bev=.4, seg=2)
        for sx in (-1, 1): o.box(M('glassd', '#a0d2ec'), sx * .75, -.62, 5.45, 1.2, .1, 1.05, bev=.2, seg=1)
        o.tube(pl('#d8e83a'), [(1.75, 0, 5.7), (2.3, 0, 6.1), (2.45, 0, 7), (2.4, 0, 8.1)], .2, 5); o.box(pl('#23262c'), 1.6, -.2, 5.3, .7, .6, .5, bev=.15, seg=1)
    p = DATA['at']['x_mask']; put(o, 'x_mask', p[0], -p[2], p[1], tap='ex:mask', tip=LOOK, hop=.5)
    o = Build()                                                                                                                      # two cocktails, a baby corn across each
    with o.at(0, 0, 0, s=1.3):
        for sx in (-1, 1):
            x = sx * 1.3; o.cyl(pl('#fdfbf4'), x, 0, 0, 1.2, .1, seg=12); o.lathe(cl('#eef6f8'), x, 0, .1, [(.9, 0), (1, 2.3), (.93, 2.3), (.85, .12), (0, .12)], 12)
            o.lathe(pl('#d63e28'), x, 0, .22, [(0, 0), (.82, 0), (.9, 1.5), (0, 1.5)], 12); o.box(cl('#ffffff'), x - .1, .1, 1.2, .75, .75, .75, rot=.5)
            with o.at(x, 0, 2.5, rz=.5 * sx): o.ball(pl('#f0d268'), 0, 0, 0, 1.2, .2, sub=2, sy=.2)
    p = DATA['at']['x_negroni']; put(o, 'x_negroni', p[0], -p[2], p[1], tap='ex:negroni', tip=LOOK, hop=.5)
    o = Build(); o.cyl(mt(BR), 0, 0, 0, 1.3, .25, seg=10)                                                                            # the paleta
    with o.at(0, 0, .25, ry=.12):
        o.box(pl('#e6cf9c'), 0, 0, 0, .5, .22, 2.2); o.frustum(pl('#fdfbf4'), 0, 0, 1.5, 1.9, .9, .9, 2.5, 1.1); o.box(pl('#e0622c'), 0, 0, 2.2, 2.6, 1, 4.4, bev=.5, seg=2)
        for k in range(12): o.ball(pl(('#f6d05a', '#8e1e12')[k % 2]), random.uniform(-.95, .95), -.5, 2.7 + random.uniform(0, 3.4), .16, sub=1)
    p = DATA['at']['x_paleta']; put(o, 'x_paleta', p[0], -p[2], p[1], tap='ex:paleta', tip=LOOK, hop=.5)
    o = Build(); o.cyl(pl('#e8cdb0'), .6, 0, 0, 2.7, .22, seg=14); o.cyl(pl('#f2dcc2'), .6, 0, .22, 2.3, .08, seg=14); o.cyl(pl('#e8c878'), .7, 0, .3, 1.9, .16, seg=12)   # tacos, lime, guacamole
    for k in range(16): a = random.uniform(0, TAU); r = random.uniform(0, 1.5); o.ball(pl(('#f08a2c', '#5f9a3c', '#5a3a5c', '#fbf3df', '#d8c070')[k % 5]), .7 + math.cos(a) * r, math.sin(a) * r, .55 + random.uniform(0, .25), .3, .7, sub=1)
    o.ball(pl('#9ac84a'), -1.3, -1.5, .5, .55, .8, sub=2); o.cyl(pl('#e8cdb0'), -2.1, 1.4, 0, 1.3, .2, seg=10); o.ball(pl('#8fc04a'), -2.1, 1.4, .25, 1, .45, sub=2); o.ball(pl('#d8402c'), -2, 1.3, .68, .14, sub=1)
    p = DATA['at']['x_tacos']; put(o, 'x_tacos', p[0], -p[2], p[1], tap='ex:tacos', tip=LOOK, hop=.5)
    p = DATA['at']['x_shots']                                                                                                        # two shots, leaning in to clink
    for name, sx, top, bot, rim, ph in (('x_shotl', -1, '#f4b0c0', '#f09ab0', True, 0), ('x_shotr', 1, '#b9c88a', '#f4ecc8', False, PI)):
        o = Build()
        with o.at(0, 0, 0, s=1.25):
            o.lathe(cl('#eef6f8'), 0, 0, 0, [(.62, 0), (.78, 3.6), (.72, 3.6), (.56, .15), (0, .15)], 10); o.cyl(pl(bot), 0, 0, .2, .55, 1.4, r2=.62, seg=10); o.cyl(pl(top), 0, 0, 1.6, .62, 1.5, r2=.69, seg=10)
            if rim: o.torus(pl('#fffdf6'), 0, 0, 3.6, .76, .1, 10, 4)
        put(o, name, p[0] + sx * 1.35, -p[2], p[1], tap='ex:shots', tip=LOOK, swing=[AX['y'], .08, 1.6, ph, .1], hop=.5)
    o = Build(); stand(o, 2.1, 4.6)                                                                                                  # the skirt, turning
    o.lathe(pl('#fbf0c8'), 0, 0, 1.4, [(4.4, 0), (4.2, .5), (3.5, 3), (2.5, 6.4), (1.3, 9.8)], 14); o.lathe(pl('#efe6d2'), 0, 0, 11.2, [(1.3, 0), (1.55, 1.2), (1.65, 2.5), (1.2, 3.5), (.45, 3.8)], 10); o.ball(pl('#d8ccb4'), 0, 0, 15.3, .5, sub=1)
    prof = ((4.4, 0), (4.2, .5), (3.5, 3), (2.5, 6.4), (1.3, 9.8))
    for k in range(30):
        z = random.uniform(.3, 9.2); a = random.uniform(0, TAU); i = max(j for j in range(4) if prof[j][1] <= z); t = (z - prof[i][1]) / (prof[i + 1][1] - prof[i][1]); r = prof[i][0] + (prof[i + 1][0] - prof[i][0]) * t + .04
        o.ball(pl(('#ee8fa0', '#f6b8a4', '#ee8fa0')[k % 3]), math.cos(a) * r, math.sin(a) * r, 1.4 + z, .36, sub=1); o.ball(lf('#7aa85a'), math.cos(a + .14) * r, math.sin(a + .14) * r, 1.25 + z, .2, sub=1)
    for a in (.5, 2.6): o.tube(pl('#f6eede'), [(math.cos(a) * 1.5, math.sin(a) * 1.5, 13.6), (math.cos(a) * 2.5, math.sin(a) * 2.5, 12.4), (math.cos(a) * 2.7, math.sin(a) * 2.7, 10.8)], .3, 5)
    p = DATA['at']['x_twirl']; put(o, 'x_twirl', p[0], -p[2], p[1], tap='ex:twirl', tip=LOOK, spin=[AX['z'], .45, 1.4], hop=.4)

    camera((0, 2, 18.2), ph=1.3, w=60, h=41, lim={'d': [.5, 1.4], 'th': .34})
    light(bg='#1d1a33', bg2='#0d0b18', sky='#fff3e0', ground='#8a7c70', fill=.6, sun='#fff0dc', key=1.0, lamps=.9, tint='#f6efe8')
