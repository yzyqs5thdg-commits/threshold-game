"""The two friends, modelled: one doll made of parts, each built about its own joint, which the page (people3d.js) puts together,
dresses, colours and moves. Every part sits at the origin of the file; the page knows where each joint goes from MEASURES.

The doll faces the front (-y), stands 17 high, and is made slim with a clear neck. Cloth and skin are made in stand-in colours
(the SLOTS) that the page swaps for the real ones, so one model serves both of them and every outfit in the wardrobe.
The hair is modelled lock by lock from a centre parting: one head of hair for her friend, five ways of wearing it for Jana."""
import math, random
from mathutils import Vector
from kit import Build, M, TAU, PI

pl = lambda c: M('plain', c); mt = lambda c: M('metal', c)
SKIN, TOP, DARK, LEG, SHOE, TRIM = (pl(c) for c in ('#ff00f1', '#ff00f2', '#ff00f3', '#ff00f4', '#ff00f5', '#ff00f6'))
GOLD = '#e2b04a'
MEASURES = dict(H=17.2, HIP=5.5, LEGX=.86, KNEE=2.6, SHIN=2.9, WAIST=1.55, NECK=6.2, SHX=1.98, SHZ=4.5, ELBOW=2.4, HAND=2.3, HEAD_C=2.45, HEAD_R=2.6)
HIP, NECK, C, HR, SY = 5.5, 6.2, 2.45, 2.6, .74                                # SY: how deep the body is for its width
TORSO = [(-.8, 0), (-.72, 1.2), (-.2, 1.76), (.4, 1.84), (1.0, 1.62), (1.55, 1.44), (2.2, 1.5), (3.0, 1.7), (3.5, 1.73), (4.1, 1.7), (4.62, 1.46), (4.9, 1.0), (5.02, .66)]   # (height above the hips, half width)

def rad(z, prof=TORSO):
    for (z0, r0), (z1, r1) in zip(prof, prof[1:]):
        if z0 <= z <= z1: return r0 + (r1 - r0) * (z - z0) / (z1 - z0 or 1)
    return prof[-1][1] if z > prof[-1][0] else prof[0][1]
def on(a, z, out=0, prof=TORSO, sy=SY):                                         # a point on the body: a is the angle round from the front
    r = rad(z, prof) + out; return (r * math.sin(a), -r * math.cos(a) * sy, z)
def band(b, m, z0, z1, n=22, prof=TORSO, out=0, sy=SY, zs=None):                # the body's own shape between two heights
    zs = zs or sorted({z0, z1, *[z for z, _ in prof if z0 < z < z1]}); V = [on(i * TAU / n, z, out, prof, sy) for z in zs for i in range(n)]
    b.raw(m, V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(zs) - 1) for i in range(n)])
def patch(b, m, a0, a1, z0, z1, out=.03, na=6, nz=5, prof=TORSO, edge=None):    # a piece of cloth lying on the body; edge(a, z) may shape it
    V = []
    for j in range(nz + 1):
        z = z0 + (z1 - z0) * j / nz
        for i in range(na + 1):
            a = a0 + (a1 - a0) * i / na; V.append(on(*(edge(a, z) if edge else (a, z)), out, prof))
    b.raw(m, V, [(j * (na + 1) + i, j * (na + 1) + i + 1, (j + 1) * (na + 1) + i + 1, (j + 1) * (na + 1) + i) for j in range(nz) for i in range(na)])

def sweep(b, bands, pts, rad_, seg=8, flat=1.0, steps=3):
    """A lock of hair: a smooth tube through pts whose thickness follows rad_, closed to a point at each end.
    bands is [(material, how far along it runs, 0 to 1), ...] so a lock can change colour down its length; flat (a number, or one a point) presses it thin."""
    P = [Vector(q) for q in pts]; n = len(P); S, W, Fl = [], [], []; fl = flat if isinstance(flat, (list, tuple)) else [flat] * n
    for i in range(n - 1):
        p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n - 1)]
        for k in range(steps):
            t = k / steps; S.append(.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t)); W.append(rad_[i] * (1 - t) + rad_[i + 1] * t); Fl.append(fl[i] * (1 - t) + fl[i + 1] * t)
    S.append(P[-1]); W.append(rad_[-1]); Fl.append(fl[-1]); m = len(S); rings = []; ref = Vector((0, 0, 1))
    for j in range(m):
        tan = (S[min(j + 1, m - 1)] - S[max(j - 1, 0)]).normalized(); out = S[j] - Vector((0, .3, C)); out.z *= .5                # press it thin against the head, not edge on
        side = tan.cross(out);
        if side.length < 1e-3: side = tan.cross(ref)
        if side.length < 1e-3: side = tan.cross(Vector((1, 0, 0)))
        side.normalize(); nor = side.cross(tan).normalized()
        rings.append([tuple(S[j] + (side * math.cos(q * TAU / seg) + nor * math.sin(q * TAU / seg) * Fl[j]) * W[j]) for q in range(seg)])
    j0 = 0
    for bi, (mat, u1) in enumerate(bands):
        j1 = m - 1 if bi == len(bands) - 1 else max(j0 + 1, round(u1 * (m - 1))); V = [v for r in rings[j0:j1 + 1] for v in r]; F = []
        for j in range(j1 - j0):
            for q in range(seg): F.append((j * seg + q, j * seg + (q + 1) % seg, (j + 1) * seg + (q + 1) % seg, (j + 1) * seg + q))
        if j0 == 0: V.append(tuple(S[0] - (S[1] - S[0]).normalized() * W[0] * .6)); F += [((q + 1) % seg, q, len(V) - 1) for q in range(seg)]
        if j1 == m - 1: base = (j1 - j0) * seg; V.append(tuple(S[-1] + (S[-1] - S[-2]).normalized() * W[-1] * 1.2)); F += [(base + q, base + (q + 1) % seg, len(V) - 1) for q in range(seg)]
        b.raw(mat, V, F); j0 = j1

# ---------------------------------------------------------------- hair
HAIR = {
    'f': dict(c=('#17141d', '#1b1722', '#241c24'), alt='#0e0c13', hi='#373349', thick=1.14, wave=1.2, long=8.5, seed=5),
    'j': dict(c=('#5c3725', '#8a5632', '#b47a44'), alt='#4a2c1e', hi='#c9935a', thick=1.0, wave=.95, long=7.9, seed=3)}
CAP = (0, .32, C + .22, 2.74)                                                   # the crown: a little larger than the head and set back, so the face stands clear of it
def cap_pt(y, roll, sx, out=1.0):
    cx, cy, cz, R = CAP; ry = math.sqrt(max(.04, R * R - (y - cy) ** 2)) * out; return (sx * ry * math.sin(roll), y, cz + ry * math.cos(roll))

def crown(h, L, back=True):
    c0, c1, c2 = (pl(c) for c in L['c']); h.ball(c0, CAP[0], CAP[1], CAP[2], CAP[3], sub=4)
    return c0, c1, c2

def smooth(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
SECT = [(.22, 2.95, .32, 2.95), (-1.2, 3.0, .45, 2.72), (-2.6, 2.92, .62, 1.95), (-4.0, 2.72, .66, 1.38), (-5.5, 2.45, .7, 1.2), (-7.0, 2.15, .74, 1.05), (-8.8, 1.8, .78, .9)]   # going down: (height from the middle of the head, half width, middle, half depth)
def sect(z):
    for (z0, *p0), (z1, *p1) in zip(SECT, SECT[1:]):
        if z1 <= z <= z0: t = (z0 - z) / (z0 - z1); return [u + (v - u) * t for u, v in zip(p0, p1)]
    return SECT[-1][1:] if z < SECT[-1][0] else SECT[0][1:]

def hair_down(h, L, wave=1.0, long=1.0):
    """Long and loose from a centre parting, made as one flowing sheet: combed from the parting over the crown, out past the ears and
    down the back in waves, its lower edge broken into the points of separate locks; the front of it sweeps across the corner of the
    forehead and comes forward over each shoulder, finished with a rolled lock; strands of light lie along it."""
    c0, c1, c2 = (pl(c) for c in L['c']); hi = pl(L['hi']); alt = pl(L['alt']); T = L['thick']; amp = .36 * L['wave'] * wave; LN = L['long'] * long; cx, cy, cz, _ = CAP; R = 2.87; NL = 17; seed = L['seed']
    h.ball(c0, cx, cy, cz, 2.74, sub=3)
    Fv = Vector((0, -.9, .44)).normalized(); Bv = Vector((0, .6, math.sqrt(R * R - .36))).normalized(); A = 2.02; NA = 68; top = 7; NZ = 17; cols = []
    for i in range(NA + 1):
        a = -A + 2 * A * i / NA; sx = 1 if a >= 0 else -1; fr = smooth(1.45, 2.0, abs(a)); lockp = .5 + .5 * math.cos(a * NL + seed); col = []
        w = smooth(.75, 2.0, abs(a)); S = Bv.lerp(Fv, w).normalized(); E = Vector((math.sin(a), math.cos(a), 0)); th = math.acos(max(-1, min(1, S.dot(E))))
        for k in range(top):                                                                                                # over the crown, from the parting to the level of the ears
            u = k / top; v = (S * math.sin((1 - u) * th) + E * math.sin(u * th)) / math.sin(th); r = R * (1 + .035 * math.sin(u * PI) * T + .03 * u) - .05 * (1 - lockp) * u
            col.append((cx + v.x * r + sx * .015, cy + v.y * r, cz + v.z * r))
        ztip = -(LN - C * 0 ) * (1 - .1 * lockp - .05 * math.sin(a * 5.3 + seed)) * (1 - .16 * fr); ph = 1.7 * math.sin(2.3 * a + seed) + seed
        for k in range(NZ + 1):                                                                                             # and down
            u = (k / NZ) ** .95; z = .22 + (ztip - .22) * u; rx, my, ry = sect(z); ramp = smooth(.2, -2.6, z); f = fr * smooth(-.8, -3.6, z); tipk = smooth(.72, 1, u)
            out = math.sin(1.9 * z + ph) * amp * ramp - (.08 + .2 * tipk) * (1 - lockp) * ramp - .3 * tipk * tipk; lat = math.cos(1.9 * z + ph) * amp * .9 * ramp
            x = math.sin(a) * (rx * T ** .5 + out) + math.cos(a) * lat - sx * .45 * f; y = my + math.cos(a) * (ry * T ** .5 + out) - math.sin(a) * lat - 1.25 * f
            col.append((x, y, C + z))
        cols.append(col)
    rows = top + NZ + 1; cut = [0, round(rows * .36), round(rows * .66), rows - 1] if L is HAIR['j'] else [0, round(rows * .7), rows - 1]; mats = [c0, c1, c2] if L is HAIR['j'] else [c0, c2]
    for m, r0, r1 in zip(mats, cut, cut[1:]):
        V = [cols[i][k] for i in range(NA + 1) for k in range(r0, r1 + 1)]; n = r1 - r0 + 1
        h.raw(m, V, [(i * n + k, (i + 1) * n + k, (i + 1) * n + k + 1, i * n + k + 1) for i in range(NA) for k in range(n - 1)])
    for i in (0, NA):                                                                                                       # the rolled lock that finishes each front edge
        col = cols[i]; pts = [col[k] for k in (0, 2, 4, 6, 9, 12, 15, 18, 21, rows - 1)]; sweep(h, [(c0, .34), (c1, .64), (c2, 1)] if L is HAIR['j'] else [(c0, .7), (c2, 1)], pts, [.03, .07, .13, .22, .34, .4, .38, .34, .26, .08], flat=.75)      # it grows out of the sheet: nothing at the parting, or it reads as a hairband
    for i in range(3, NA - 1, 8):                                                                                           # light lying along it
        col = cols[i]; a = -A + 2 * A * i / NA; pts = [(x + math.sin(a) * .05, y + math.cos(a) * .05, z + .03) for x, y, z in (col[k] for k in (2, 4, 6, 8, 11, 14, 17))]
        sweep(h, [(hi, 1)], pts, [.04, .08, .1, .1, .09, .07, .03], seg=5, flat=.5)
    for i in range(6, NA - 3, 6):                                                                                           # and a darker line between locks, so they read as hair and not as cloth
        col = cols[i]; a = -A + 2 * A * i / NA; pts = [(x + math.sin(a) * .02, y + math.cos(a) * .02, z) for x, y, z in (col[k] for k in (9, 12, 15, 18, 21))]
        sweep(h, [(alt, 1)], pts, [.05, .1, .11, .1, .04], seg=5, flat=.5)

FACE_DIR = Vector((0, -.82, -.57)).normalized(); FACE_UP = Vector((0, -.57, .82))
def face_open(v):                                                              # is this direction from the middle of the head part of the face, or hair? (the hairline sits lower on the forehead than a circle would put it)
    ang = v.angle(FACE_DIR); side = v - FACE_DIR * v.dot(FACE_DIR); up = max(0, side.normalized().dot(FACE_UP)) if side.length > 1e-4 else 0; return ang < 1.27 - .26 * up ** 1.5
def swept_back(h, L, to, grooves=20):
    """Hair drawn back off the face to one point (a ponytail, a bun, a braid): the whole head of it as one surface, combed towards
    where it is gathered, open round the face from the forehead to in front of the ears."""
    c0, c1, c2 = (pl(c) for c in L['c']); alt = pl(L['alt']); hi = pl(L['hi']); cx, cy, cz, _ = CAP; R = 2.85; e = (Vector(to) - Vector((cx, cy, cz))).normalized(); u_ = e.cross(Vector((1, 0, 0))).normalized(); w_ = e.cross(u_).normalized()
    NP, NT = 60, 10; V = []
    def pt(th, ph): return e * math.cos(th) + (u_ * math.cos(ph) + w_ * math.sin(ph)) * math.sin(th)
    for i in range(NP):
        ph = i * TAU / NP; lo, hi_ = .1, PI
        for _ in range(18):
            mid = (lo + hi_) / 2
            if face_open(pt(mid, ph)): hi_ = mid
            else: lo = mid
        for k in range(NT + 1):
            th = .1 + (lo - .1) * k / NT; v = pt(th, ph); r = R * (1 + .02 * math.cos(ph * grooves) * min(1, th * 1.2)) + .06 * math.sin(k / NT * PI); V.append((cx + v.x * r, cy + v.y * r, cz + v.z * r))
    h.raw(c0, V, [(i * (NT + 1) + k, ((i + 1) % NP) * (NT + 1) + k, ((i + 1) % NP) * (NT + 1) + k + 1, i * (NT + 1) + k + 1) for i in range(NP) for k in range(NT)])
    h.ball(c0, cx, cy, cz, 2.7, sub=3)
    for i in range(0, NP, 5):                                                                                               # light, and darker lines, combed the same way
        ph = i * TAU / NP; pts = []
        for th in (.3, .6, .9, 1.2, 1.5):
            v = pt(th, ph)
            if not face_open(v) and v.angle(FACE_DIR) > 1.12: pts.append((cx + v.x * (R + .05), cy + v.y * (R + .05), cz + v.z * (R + .05)))
        if len(pts) >= 3: sweep(h, [((hi, alt)[(i // 5) % 2], 1)], pts, [.05] + [.11] * (len(pts) - 2) + [.05], seg=5, flat=.5)
    for sx in (-1, 1): sweep(h, [(c0, .5), (c1, 1)], [(sx * 1.5, -2.2, C + 1.7), (sx * 2.5, -1.7, C + .5), (sx * 2.78, -1.3, C - .9), (sx * 2.6, -1.25, C - 2.3)], [.1, .2, .19, .06], seg=6)   # a loose strand by each cheek
    return c0, c1, c2, alt, hi

def hair_pony(h, L):
    to = (0, 2.55, C + 1.25); c0, c1, c2, alt, hi = swept_back(h, L, to); rnd = random.Random(8); h.torus(pl('#f4ead6'), to[0], to[1] + .2, to[2] + .1, .5, .2, 10, 5)
    for i, (dx, r) in enumerate(((0, 1), (-.42, .7), (.42, .7), (0, .55))):
        ph = rnd.uniform(0, 6); pts = [(dx * .3, 2.7, C + 1.4), (dx * .6, 3.6 + .1 * i, C + 1.2), (dx, 4.0, C - .2), (dx * 1.1, 3.55, C - 2.0), (dx * 1.2 + math.sin(ph) * .2, 3.1, C - 3.8), (dx * 1.1, 2.9, C - 5.3), (dx * .9, 2.95, C - 6.5)]
        sweep(h, [(c0 if i != 3 else alt, .3), (c1, .62), (c2, 1)], pts, [q * r for q in (.4, .62, .74, .76, .66, .46, .14)])
    sweep(h, [(hi, 1)], [(.3, 3.9, C + .9), (.45, 4.5, C - .4), (.5, 4.05, C - 2.2), (.4, 3.6, C - 4.0)], [.07, .15, .15, .06], seg=5)

def hair_bun(h, L):
    to = (0, 1.9, C + 2.3); c0, c1, c2, alt, hi = swept_back(h, L, to)
    with h.at(0, 2.05, C + 2.75, rx=-.5):
        h.ball(c1, 0, 0, 0, 1.3, sz=.86, sub=3)
        for k in range(3): h.torus((c0, alt, c2)[k], 0, 0, -.42 + k * .42, 1.2 - .22 * abs(k - 1) * 1.6, .3, 14, 5)
        h.torus(pl('#f4ead6'), 0, 0, -.75, .82, .16, 12, 4)
    sweep(h, [(c2, 1)], [(.5, 2.3, C + 3.6), (1.1, 2.7, C + 3.9), (1.5, 3.1, C + 3.3)], [.14, .16, .04], seg=5); sweep(h, [(hi, 1)], [(-.7, 1.6, C + 3.7), (0, 1.5, C + 3.95), (.7, 1.7, C + 3.7)], [.05, .1, .05], seg=5)

def hair_braid(h, L):
    to = (.5, 2.5, C - .6); c0, c1, c2, alt, hi = swept_back(h, L, to)
    path = [Vector(q) for q in ((.7, 2.6, C - .9), (1.9, 2.2, C - 1.9), (2.6, 1.0, C - 2.7), (2.55, -.5, C - 3.6), (2.2, -1.25, C - 4.8), (2.0, -1.4, C - 6.2), (1.9, -1.35, C - 7.3))]
    n = 15
    for i in range(n):                                                                                                    # the plait: beads of hair, turn and turn about
        u = i / (n - 1) * (len(path) - 1); k = min(int(u), len(path) - 2); p = path[k].lerp(path[k + 1], u - k); r = .62 * (1 - .42 * i / n); col = (c0, c1, c2)[min(2, int(i / n * 3))]
        tan = (path[k + 1] - path[k]).normalized(); side = tan.cross(Vector((0, -1, .2))).normalized(); o = side * (.2 if i % 2 else -.2)
        with h.at(p.x + o.x, p.y + o.y, p.z + o.z, rz=(.6 if i % 2 else -.6)): h.ball(col if i % 2 else (alt if col is c0 else col), 0, 0, 0, r, sz=1.1, sub=2, sy=.8)
    h.torus(pl('#f4ead6'), 1.9, -1.35, C - 7.45, .26, .12, 8, 4); sweep(h, [(c2, 1)], [(1.9, -1.35, C - 7.5), (1.85, -1.3, C - 8.1), (1.95, -1.2, C - 8.6)], [.3, .26, .05], seg=6)

# ---------------------------------------------------------------- the doll's parts
def build():
    put = lambda b, name: b.done(name, (0, 0, 0))
    # ---- the body, about the middle of the hips: hips, chest, the yoke over the shoulders, and the neck
    b = Build(); band(b, LEG, -.8, 1.56); put(b, 'pelvis')
    b = Build(); band(b, TOP, 1.5, 3.52); put(b, 'chest')
    b = Build(); band(b, TOP, 3.5, 5.02)
    for sx in (-1, 1): b.ball(TOP, sx * 1.72, 0, 4.36, .7, sub=2, sy=.9)
    put(b, 'yoke')
    b = Build(); b.lathe(SKIN, 0, 0, 4.7, [(.78, 0), (.64, .42), (.58, 1.2), (.6, 2.1)], 14); put(b, 'neck')
    b = Build(); band(b, DARK, 1.36, 1.72, out=.05); put(b, 'hem')
    b = Build()
    with b.at(0, 0, 0, sy=SY): b.torus(DARK, 0, 0, 3.52, 1.76, .11, 22, 5)
    put(b, 'offband')
    b = Build()
    for sx in (-1, 1): b.tube(TOP, [on(sx * .62, 3.5, .04), on(sx * .6, 4.2, .05), (sx * .95, -.3, 5.0), (sx * 1.0, .3, 5.0), on(PI - sx * .6, 4.2, .05), on(PI - sx * .62, 3.5, .04)], .14, 6)
    put(b, 'straps')
    # ---- a coat: its skirts, a collar for each of them, a belt, buttons
    COAT = [(-2.75, 2.42), (-1.3, 2.22), (.3, 1.98), (1.56, 1.52)]
    b = Build(); n = 24; zs = [-2.75, -2.0, -1.3, -.5, .3, 1.0, 1.56]; V = []
    for z in zs:
        for i in range(n + 1): a = .1 + (TAU - .2) * i / n; V.append(on(a, z, 0, COAT, .78))                              # open a hand's breadth down the front
    b.raw(TOP, V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(len(zs) - 1) for i in range(n)])
    patch(b, DARK, -.34, .34, -2.6, 1.5, out=-.12, prof=COAT); put(b, 'coattail')
    b = Build(); band(b, DARK, 4.52, 4.98, out=.1, zs=[4.5, 4.78, 4.98])
    vee = lambda a, z: (a * (.1 + .9 * (z - 3.05) / 1.6), z)
    patch(b, LEG, -.34, .34, 3.05, 4.65, out=.06, na=4, nz=5, edge=vee)                                                    # a dark top showing in the neck of the coat, and a lapel folded back either side of it
    for sx in (-1, 1): patch(b, DARK, sx * .27, sx * .68, 3.05, 4.65, out=.11, na=3, nz=5, edge=vee)
    with b.at(0, 0, 0, sy=SY): b.torus(DARK, 0, 0, 1.62, 1.5, .13, 22, 5)
    b.box(mt(GOLD), .0, -1.2, 1.47, .42, .1, .3, bev=.03, seg=1); put(b, 'collar_f')
    b = Build(); band(b, TRIM, 4.5, 5.0, out=.12, zs=[4.46, 4.74, 5.0])
    for sx in (-1, 1): b.ball(TRIM, sx * .6, -1.1, 4.42, .64, sz=.8, sub=2, sy=.34)
    for z in (2.2, 3.1): b.ball(mt(GOLD), .3, on(.2, z)[1] - .05, z, .14, sub=1)
    put(b, 'collar_j')
    b = Build(); b.tube(pl('#9aa0aa'), [(-1.0, .1, 4.98), on(-.75, 4.3, .08), on(-.2, 3.2, .08), on(.5, 2.1, .1), on(1.25, 1.2, .2), (2.1, .2, 1.0), on(PI - .9, 2.2, .1), on(PI + .3, 3.6, .08), (-1.0, .1, 4.98)], .06, 5)   # her little bag on its strap
    b.box(pl('#d5d9e0'), 2.1, -.5, .1, .62, 1.3, 1.1, bev=.16, seg=1); b.box(pl('#f4f5f8'), 2.42, -.5, .86, .04, 1.0, .14); put(b, 'bag')
    b = Build()
    with b.at(0, 0, 0, sy=.9): b.torus(pl('#fbf8f0'), 0, -.05, 5.08, .9, .42, 16, 7)
    b.box(pl('#fbf8f0'), .5, -1.5, 2.7, .8, .22, 2.3, bev=.08, seg=1)
    for z in (2.95, 3.25): b.box(pl('#c9cbd6'), .5, -1.62, z, .8, .02, .07)
    for i in range(5): b.box(pl('#fbf8f0'), .2 + i * .15, -1.5, 2.48, .06, .16, .24)
    put(b, 'scarf')
    # ---- what goes on a top: ribs for a knit, lace, a row of buttons, the dark top inside an open jacket, a race number, a medal, a chain
    b = Build()
    for i in range(14): a = i * TAU / 14 + .22; b.tube(TRIM, [on(a, z, .012) for z in (1.75, 2.4, 3.1, 3.7, 4.3)], .045, 4, joint=False)
    put(b, 'ribs')
    b = Build()
    for i in range(16): a = i * TAU / 16; b.ball(pl('#ffffff'), *on(a, 1.5, .05), .17, sub=1)
    for i in range(13): a = (i - 6) / 6 * 1.0; b.ball(pl('#ffffff'), *on(a, 4.5 - .5 * math.cos(a * 1.5), .05), .17, sub=1)
    b.tube(pl('#d8d0bc'), [on(0, z, .03) for z in (1.6, 2.4, 3.2, 3.95)], .03, 4, joint=False); put(b, 'lace')
    b = Build()
    for z in (2.0, 2.75, 3.5): b.ball(pl('#3a3c20'), *on(.12, z, .04), .12, sub=1)
    patch(b, SKIN, -.42, .42, 3.9, 4.75, out=.04, na=4, nz=3, edge=lambda a, z: (a * (z - 3.9) / .85, z)); put(b, 'vbuttons')
    b = Build(); patch(b, pl('#17161a'), -.36, .36, 1.4, 4.7, out=.035, edge=lambda a, z: (a * (.55 + .45 * (z - 1.4) / 3.3), z))
    for sx in (-1, 1): patch(b, TOP, sx * .3, sx * .72, 3.1, 4.7, out=.1, na=3, nz=4, edge=lambda a, z: (a * (.5 + .5 * (z - 3.1) / 1.6), z)); b.tube(pl('#b9bcc6'), [on(sx * (.2 + .16 * (z - 1.4) / 3.3) * 1.02, z, .06) for z in (1.45, 2.3, 3.1)], .035, 4, joint=False)
    put(b, 'jacket')
    b = Build(); patch(b, pl('#fdfbf4'), -.52, .52, 2.1, 3.15, out=.05); patch(b, pl('#17161a'), -.36, .36, 2.62, 2.92, out=.07, nz=1); patch(b, pl('#4a3a8c'), -.52, .52, 2.12, 2.36, out=.07, nz=1); put(b, 'bib')
    b = Build()
    for sx in (-1, 1): b.tube(pl('#e8641c'), [(sx * .62, -.2, 5.0), on(sx * .4, 4.3, .09), on(sx * .14, 3.3, .11), on(0, 2.75, .13)], .11, 5)
    x, y, z = on(0, 2.6, .2)
    with b.at(x, y, z, rx=PI / 2): b.cyl(mt(GOLD), 0, 0, -.06, .48, .12, seg=14); b.cyl(mt('#f6d67a'), 0, 0, .06, .34, .03, seg=12)
    put(b, 'medal')
    b = Build(); b.tube(mt(GOLD), [on(i * TAU / 16, 4.86 - .28 * math.cos(i * TAU / 16) - .1, .05) for i in range(17)], .035, 4, joint=False); put(b, 'chain')
    b = Build(); b.tube(mt(GOLD), [on(-.3, 4.5, .05), on(0, 4.05, .06), on(.3, 4.5, .05)], .03, 4, joint=False); b.ball(mt(GOLD), *on(0, 3.98, .1), .13, sub=1); put(b, 'pendant')
    # ---- skirts: one plain, one cream and scattered with flowers
    SK = [(-2.9, 2.95), (-1.4, 2.62), (.4, 2.02), (1.58, 1.48)]; rnd = random.Random(26)
    def skirt(b, m):
        n = 36; zs = [-2.9, -2.3, -1.6, -.8, 0, .8, 1.58]; V = []
        for j, z in enumerate(zs):
            for i in range(n): a = i * TAU / n; fl = (1 - j / 6) ** 1.5; V.append(on(a, z + .12 * fl * math.cos(a * 9 + 1), .16 * fl * math.cos(a * 9), SK, .82))
        b.raw(m, V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(zs) - 1) for i in range(n)])
    b = Build(); skirt(b, TOP); put(b, 'skirt_plain')
    b = Build(); skirt(b, pl('#fbf0c8'))
    for i in range(46):
        a = rnd.uniform(0, TAU); z = rnd.uniform(-2.6, 1.1); p = on(a, z, -.05, SK, .82); b.ball(pl('#ee8fa0' if rnd.random() < .6 else '#f6b8a4'), *p, rnd.uniform(.19, .25), sub=1); q = on(a + .09, z - .18, -.03, SK, .82); b.ball(pl('#7aa85a'), *q, .13, sub=1)
    with b.at(0, 0, 0, sy=SY): b.torus(pl('#f4ead6'), 0, 0, 1.56, 1.48, .1, 22, 5)
    put(b, 'skirt_floral')
    # ---- a leopard coat's spots: for the body, for its skirts, for a sleeve
    def spots(b, pts):
        for p, q in pts: b.ball(pl('#4a2c16'), *p, .21, sub=1); b.ball(pl('#8a5a2c'), *q, .11, sub=1)
    rnd = random.Random(77); b = Build(); spots(b, [(on(a, z, -.1), on(a, z, .02)) for a, z in ((rnd.uniform(0, TAU), rnd.uniform(1.7, 4.4)) for _ in range(36))]); put(b, 'spots')
    b = Build(); spots(b, [(on(a, z, -.1, COAT, .78), on(a, z, .02, COAT, .78)) for a, z in ((rnd.uniform(.3, TAU - .3), rnd.uniform(-2.5, 1.3)) for _ in range(40))]); put(b, 'spots_tail')
    b = Build(); spots(b, [((.4 * math.sin(a), -.4 * math.cos(a), z), (.52 * math.sin(a), -.52 * math.cos(a), z)) for a, z in ((rnd.uniform(0, TAU), rnd.uniform(-2.2, -.2)) for _ in range(10))]); put(b, 'spots_arm')
    # ---- an arm: the upper arm about the shoulder, the forearm about the elbow, a hand, a cuff, a watch
    b = Build(); b.lathe(TOP, 0, 0, -2.4, [(.46, 0), (.52, 1.4), (.56, 2.4)], 12); b.ball(TOP, 0, 0, -2.4, .47, sub=2); b.ball(TOP, 0, 0, 0, .56, sub=2); put(b, 'armU')
    b = Build(); b.lathe(TOP, 0, 0, -2.0, [(.37, 0), (.43, 1.0), (.47, 2.0)], 12); put(b, 'armF')
    b = Build(); b.ball(SKIN, 0, -.04, -2.32, .42, sz=1.22, sub=2, sx=.86); b.ball(SKIN, -.26, -.24, -2.2, .19, sz=1.4, sub=1); b.lathe(SKIN, 0, 0, -2.06, [(.35, 0), (.36, .2)], 10); put(b, 'hand')
    b = Build(); b.lathe(TRIM, 0, 0, -2.04, [(.5, 0), (.54, .1), (.54, .62), (.49, .7)], 12); put(b, 'cuff')
    b = Build(); b.torus(mt(GOLD), 0, 0, -1.86, .41, .07, 12, 5); b.ball(mt('#f6e6b8'), 0, -.44, -1.86, .16, sub=1, sy=.5); put(b, 'watch')
    b = Build()
    for i, c in enumerate(('#8e1a2a', '#f4ead6', '#2b5f4f')): b.torus(pl(c), 0, 0, -1.6 - i * .13, .43, .055, 10, 4)
    put(b, 'bangles')
    # ---- a leg: the thigh about the hip, the shin about the knee, a shoe
    b = Build(); b.lathe(LEG, 0, 0, -2.6, [(.6, 0), (.72, 1.2), (.86, 2.4), (.8, 2.75)], 12); b.ball(LEG, 0, 0, -2.6, .6, sub=2); put(b, 'thigh')
    b = Build(); b.lathe(LEG, 0, 0, -2.5, [(.42, 0), (.52, 1.0), (.6, 2.5)], 12); put(b, 'shin')
    b = Build(); b.ball(SHOE, 0, -.62, -2.56, .6, sz=.6, sub=2, sx=.9, sy=1.3); b.ball(SHOE, 0, .08, -2.5, .56, sz=.74, sub=2, sx=.92); b.lathe(SHOE, 0, 0, -2.5, [(.52, 0), (.5, .42), (.56, .5)], 10)
    with b.at(0, -.36, -2.9, sy=1.75): b.cyl(pl('#3a3440'), 0, 0, 0, .56, .13, seg=14)
    put(b, 'shoe')
    # ---- the head, about the top of the neck: the face is painted on by the page
    b = Build(); b.ball(SKIN, 0, 0, C, HR, sz=.97, sub=4); b.ball(SKIN, 0, -HR + .05, C - .52, .16, sub=2)
    for sx in (-1, 1): b.ball(SKIN, sx * 2.5, .25, C - .3, .42, sub=1, sx=.5)
    put(b, 'head')
    b = Build()
    for sx in (-1, 1):
        with b.at(sx * 2.68, .12, C - 1.42, ry=PI / 2): b.torus(mt(GOLD), 0, 0, 0, .46, .07, 14, 5)
    put(b, 'hoops')
    b = Build()                                                                                                           # sunglasses pushed up into her hair
    with b.at(0, -1.25, C + 2.78, rx=.42):
        for sx in (-1, 1): b.cyl(pl('#17141c'), sx * .82, 0, 0, .68, .1, seg=14); b.cyl(M('glass', '#3a3440'), sx * .82, 0, .1, .58, .02, seg=14)
        b.tube(pl('#17141c'), [(-.2, 0, .05), (0, .1, .05), (.2, 0, .05)], .06, 4)
    for sx in (-1, 1): b.tube(pl('#17141c'), [(sx * 1.5, -1.0, C + 2.62), (sx * 2.45, -.1, C + 1.9), (sx * 2.9, 1.0, C + .7)], .06, 4)
    put(b, 'shades')
    for who in ('f', 'j'):
        L = HAIR[who]
        if who == 'f': h = Build(); hair_down(h, L); put(h, 'hair_f')
        else:
            h = Build(); hair_down(h, L); put(h, 'hair_j_wavy'); h = Build(); hair_down(h, L, wave=.12, long=1.06); put(h, 'hair_j_straight')
            h = Build(); hair_pony(h, L); put(h, 'hair_j_pony'); h = Build(); hair_bun(h, L); put(h, 'hair_j_bun'); h = Build(); hair_braid(h, L); put(h, 'hair_j_braid')
