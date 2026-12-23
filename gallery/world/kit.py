"""The handful of shapes everything in the modelled rooms is made from, and the small props made out of them.

A material's name says how the page should paint it: 'brick_a85a44' is brick in that colour, 'glass_…' is a window that
lights up at night, 'bulb_…' twinkles, and so on (k3.js reads the part before the underscore). Everything is in the
model's millimetres; the front of a place faces -y and z is up."""
import math, os, random
from contextlib import contextmanager
import bpy, bmesh
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
TAU, PI = math.tau, math.pi
DETAIL = 1                            # how closely what is being built will be looked at: the map from the air (1, and 0 for what is only scenery); a room from inside it (2)
ANIMS, FX = {}, []                    # how named objects move; where smoke, steam, lamplight and petals come from
scene = None                          # the Blender scene new objects go into (set by the exporter)
_fonts, _ico = {}, {}

def M(kind, col): return kind + '_' + col.lstrip('#').lower()
def _mat(name):
    """The Blender material for a name like 'brick_a85a44', made the first time it is asked for."""
    m = bpy.data.materials.get(name)
    if not m:
        m = bpy.data.materials.new(name); h = name.split('_')[1]; rgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
        lin = [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in rgb]; m.diffuse_color = (*lin, 1); m.use_nodes = True
        m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value = (*lin, 1)
    return m
def shade(col, f):
    """A colour made darker (f < 1) or paler (f > 1)."""
    h = col.lstrip('#'); c = [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    return '#' + ''.join('%02x' % max(0, min(255, round(v * f if f <= 1 else v + (255 - v) * (f - 1)))) for v in c)
_k = lambda kind: (lambda c: M(kind, c))   # plain, brick, roof tile, plank, stone, leaf, metal; glow (lit at night), neon, bulb (twinkles), water, paving, stucco, clear glass
pl, br, ti, pk, st, lf, mt, gw, ne, bu, wa, pv, sc, cl = (_k(k) for k in 'plain brick tile plank stone leaf metal glow neon bulb water pave stucco clear'.split())
CREAM, WHITE, INK, WOOD, WOODD, WOODL, BRICK, RED, REDD, GOLD, YEL = '#f6ecd6', '#fbfaf4', '#2a2a33', '#8a5c38', '#6b4428', '#b98a5a', '#a85a44', '#d2463a', '#9a2d26', '#e9b44c', '#f6d21c'
TEAL, TEALL, NAVY, BLUE, SKY, PINK, PINKH, GREEN, GREEND, LEAF, LIME = '#2f8a8c', '#6cc4b8', '#1c2748', '#3f6fd0', '#8fd0ee', '#f4a8c0', '#ee6f9c', '#4f9a50', '#2c5248', '#5fa052', '#b6d430'
ORANGE, RUST, PLUM, GREY, GREYD, STONE, STONED, SILVER, BAMBOO, SAND, IRON = '#ee9a3a', '#c66c32', '#6a3a7a', '#8f949c', '#5a5f68', '#e6dcc8', '#bfb49c', '#d9dce2', '#d9b98a', '#f3e4b8', '#2c3a36'
PANES = [M('glass', '#a8d0e0')] * 5 + [M('glassd', '#93bcd0')] * 3
LIGHTS = ('#ffd76a', '#ff8a6a', '#8fe0c0', '#ffb0d0', '#9ac8ff')
ax3 = lambda v: [v[0], v[2], -v[1]]   # a direction in the model, as the page's y-up world sees it
AX = {'x': ax3((1, 0, 0)), 'y': ax3((0, 1, 0)), 'z': ax3((0, 0, 1))}

def rrect(w, d, r, n=4):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)):
        for i in range(n + 1): a = math.radians(a0 + 90 * i / n); pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    return pts
def arc(cx, cy, r, a0, a1, n=10, ry=None):
    return [(cx + math.cos(a) * r, cy + math.sin(a) * (r if ry is None else ry)) for a in (a0 + (a1 - a0) * i / n for i in range(n + 1))]
def sag(p, q, n, drop):
    """Points along a line that hangs between two others."""
    return [(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t - drop * 4 * t * (1 - t)) for t in (i / n for i in range(n + 1))]

class Build:
    def __init__(self): self.V, self.F, self.FM, self.mats, self.stack, self.fxs = [], [], [], [], [Matrix.Identity(4)], []
    def slot(self, m):
        if m not in self.mats: self.mats.append(m)
        return self.mats.index(m)
    @contextmanager
    def at(self, x=0, y=0, z=0, rz=0, s=1, rx=0, ry=0, sx=1, sy=1, sz=1):
        self.stack.append(self.stack[-1] @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Diagonal((s * sx, s * sy, s * sz, 1)))
        try: yield self
        finally: self.stack.pop()
    def raw(self, m, verts, faces, local=None):
        mx = self.stack[-1] @ local if local is not None else self.stack[-1]; base = len(self.V); i = self.slot(m); flip = mx.determinant() < 0
        self.V.extend((mx @ Vector(v))[:] for v in verts)
        for f in faces: self.F.append([base + k for k in (reversed(f) if flip else f)]); self.FM.append(i)
    def _bm(self, bm, m, local=None):
        bm.verts.index_update(); self.raw(m, [v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], local); bm.free()
    def fx(self, kind, x, y, z, **kw): self.fxs.append((kind, (self.stack[-1] @ Vector((x, y, z)))[:], kw))
    # ---- solids
    def box(self, m, x, y, z, w, d, h, rot=0, bev=0, seg=2):
        """A box standing on z, centred on x and y."""
        loc = Matrix.Translation((x, y, z + h / 2)) @ Matrix.Rotation(rot, 4, 'Z')
        if not bev:
            v = [((i - .5) * w, (j - .5) * d, (k - .5) * h) for k in (0, 1) for j in (0, 1) for i in (0, 1)]
            return self.raw(m, v, ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)), loc)
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((w, d, h, 1)))
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bev, min(w, d, h) * .45), segments=seg, affect='EDGES', profile=.5); self._bm(bm, m, loc)
    def frustum(self, m, x, y, z, w, d, h, w2, d2, ox=0, oy=0, rot=0):
        """A box whose top is a different size from its base (a pyramid when the top is nothing)."""
        v = [((i - .5) * (w2 if k else w) + ox * k, (j - .5) * (d2 if k else d) + oy * k, k * h) for k in (0, 1) for j in (0, 1) for i in (0, 1)]
        self.raw(m, v, ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)), Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'))
    def lathe(self, m, x, y, z, prof, seg=14, closed=False, alt=None, a0=0, sweep=TAU):
        """Turn a profile of (radius, height) pairs about the upright axis. `alt` paints alternate segments in a second material."""
        full = abs(sweep - TAU) < 1e-6; n = seg if full else seg + 1; ang = [a0 + sweep * i / seg for i in range(n)]; V, rows = [], []
        for r, h in prof:
            if r <= 1e-6: rows.append([len(V)] * n); V.append((0, 0, h))
            else: rows.append(list(range(len(V), len(V) + n))); V.extend((math.cos(a) * r, math.sin(a) * r, h) for a in ang)
        pairs = list(zip(rows, rows[1:])) + ([(rows[-1], rows[0])] if closed else []); F = [[] for _ in (0, 1)]
        for lo, hi in pairs:
            for i in range(seg if full else seg):
                j = (i + 1) % n if full else i + 1; q = [lo[i], lo[j], hi[j], hi[i]]; q = [k for a, k in enumerate(q) if k not in q[:a]]
                if len(q) > 2: F[i % 2 if alt else 0].append(q)
        if not closed and full:
            if prof[0][0] > 1e-6: F[0].append(list(reversed(rows[0])))
            if prof[-1][0] > 1e-6: F[0].append(rows[-1])
        loc = Matrix.Translation((x, y, z)); self.raw(m, V, F[0], loc)
        if alt: self.raw(alt, V, F[1], loc)
    def cyl(self, m, x, y, z, r, h, r2=None, seg=14): self.lathe(m, x, y, z, [(r, 0), (r if r2 is None else r2, h)], seg)
    def ball(self, m, x, y, z, r, sz=1, sub=2, sx=1, sy=1):
        if sub not in _ico:
            bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); bm.verts.index_update(); _ico[sub] = ([v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces]); bm.free()
        self.raw(m, *_ico[sub], Matrix.Translation((x, y, z)) @ Matrix.Diagonal((r * sx, r * sy, r * sz, 1)))
    def torus(self, m, x, y, z, R, r, seg=16, tseg=6, sweep=TAU, a0=0): self.lathe(m, x, y, z, [(R + math.cos(a) * r, math.sin(a) * r) for a in (i * TAU / tseg for i in range(tseg))], seg, closed=True, a0=a0, sweep=sweep)
    def tube(self, m, pts, r, seg=6, joint=None):
        """A rod through a run of points."""
        pts = [Vector(p) for p in pts]; ring = [(math.cos(i * TAU / seg), math.sin(i * TAU / seg)) for i in range(seg)]
        V = [(c, s, k) for k in (0, 1) for c, s in ring]; F = [(i, (i + 1) % seg, seg + (i + 1) % seg, seg + i) for i in range(seg)] + [list(reversed(range(seg))), list(range(seg, 2 * seg))]
        for p, q in zip(pts, pts[1:]):
            d = q - p; L = d.length
            if L > 1e-6: self.raw(m, V, F, Matrix.Translation(p) @ Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4() @ Matrix.Diagonal((r, r, L, 1)))
        if (joint if joint is not None else r >= .28):
            for p in pts[1:-1]: self.ball(m, p.x, p.y, p.z, r, sub=1)
    def poly(self, m, pts, z, h):
        """A flat outline (as seen from above), given thickness."""
        n = len(pts); self.raw(m, [(x, y, z) for x, y in pts] + [(x, y, z + h) for x, y in pts], [list(reversed(range(n))), list(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    def prism(self, m, pts, y, d):
        """An outline drawn on the front (x across, z up), given depth back from y."""
        n = len(pts); self.raw(m, [(x, y, z) for x, z in pts] + [(x, y + d, z) for x, z in pts], [list(range(n)), list(reversed(range(n, 2 * n)))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)])
    def grid(self, m, w, h, nx=8, nz=3):
        """A sheet of cloth standing in the x-z plane from its pole at x = 0."""
        self.raw(m, [(w * i / nx, 0, h * (j / nz - .5)) for j in range(nz + 1) for i in range(nx + 1)], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)])
    # ---- roofs
    def gable(self, m, wall, x, y, z, w, d, h, over=1, t=.6, ridge='x', bev=.12):
        """A pitched roof with eaves that overhang. `ridge` says which way the ridge runs; w is always the size across x."""
        with self.at(x, y, z, rz=math.pi / 2 if ridge == 'x' else 0):
            span, run = (d, w) if ridge == 'x' else (w, d); a = math.atan2(h, span / 2); L = math.hypot(span / 2, h) + over
            if wall: self.prism(wall, [(-span / 2, 0), (span / 2, 0), (0, h)], -run / 2, run)
            for s in (-1, 1):
                ux, uz = s * math.cos(a), -math.sin(a); nx, nz = s * math.sin(a), math.cos(a)
                with self.at(ux * L / 2 + nx * t / 2, 0, h + uz * L / 2 + nz * t / 2, ry=a if s > 0 else math.pi - a): self.box(m, 0, 0, -t / 2, L, run + 2 * over, t, bev=bev, seg=1)
            self.box(m, 0, 0, h + t * .55, t * 1.1, run + 2 * over + .1, t * .7, bev=.1, seg=1)
    def pagoda(self, m, x, y, z, w, d, h, curl=1.4, top=.28, n=5, rows=5, under=None):
        """A roof that sweeps down and turns up at the corners."""
        c = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]; V, ring = [], 4 * n
        for r in range(rows + 1):
            u = r / rows
            for k in range(4):
                for i in range(n):
                    t = i / n; ex, ey = c[k][0] + (c[(k + 1) % 4][0] - c[k][0]) * t, c[k][1] + (c[(k + 1) % 4][1] - c[k][1]) * t; ez = curl * (2 * t - 1) ** 2
                    V.append((ex * (1 - u + u * top), ey * (1 - u + u * top), ez * (1 - u) ** 2.4 + h * u ** 1.7))
        F = [(r * ring + i, r * ring + (i + 1) % ring, (r + 1) * ring + (i + 1) % ring, (r + 1) * ring + i) for r in range(rows) for i in range(ring)] + [list(range(rows * ring, (rows + 1) * ring))]
        self.raw(m, V, F, Matrix.Translation((x, y, z))); V2 = V[:ring] + [(0, 0, .2)]; self.raw(under or m, V2, [(ring, (i + 1) % ring, i) for i in range(ring)], Matrix.Translation((x, y, z - .05)))
    # ---- lettering
    def text(self, m, s, x, y, z, size, depth=.5, font='LilitaOne-Regular', bev=0, align='CENTER', space=1):
        """Solid letters standing on the front, facing -y; (x, z) is the middle of the baseline."""
        if font not in _fonts: _fonts[font] = bpy.data.fonts.load(os.path.join(HERE, 'fonts', font + '.ttf'))
        cu = bpy.data.curves.new('_t', 'FONT'); cu.body = s; cu.font = _fonts[font]; cu.size = size; cu.extrude = depth / 2; cu.bevel_depth = bev; cu.bevel_resolution = 0; cu.align_x = align; cu.resolution_u = 2; cu.space_character = space
        ob = bpy.data.objects.new('_t', cu); scene.collection.objects.link(ob); me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        self.raw(m, [(v.co.x, -v.co.z, v.co.y) for v in me.vertices], [list(p.vertices) for p in me.polygons], Matrix.Translation((x, y, z)))
        bpy.data.meshes.remove(me); bpy.data.objects.remove(ob, do_unlink=True); bpy.data.curves.remove(cu)
    def done(self, name, loc=(0, 0, 0), anim=None):
        me = bpy.data.meshes.new(name); me.from_pydata(self.V, [], self.F); me.polygons.foreach_set('material_index', self.FM); me.update()
        for m in self.mats: me.materials.append(_mat(m))
        ob = bpy.data.objects.new(name, me); ob.location = loc; scene.collection.objects.link(ob)
        if anim: ANIMS[name] = anim
        for kind, p, kw in self.fxs: FX.append({'k': kind, 'o': name, 'p': [round(v, 2) for v in ax3(p)], **kw})
        return ob

# ------------------------------------------------------------------ parts of buildings
def window(b, x, z, w, h, y=0, frame=WHITE, mull=(1, 1), sill=True, shut=None, box=None, lintel=None, pane=None, deep=.45, arch=False):
    """A window on a wall facing the front, whose face is at y. x is its middle and z its sill."""
    f = pl(frame); t = max(.28, min(.5, w * .1)); pn = pane or random.choice(PANES)
    b.box(pn, x, y + .1, z, w, .2, h)
    for sx in (-1, 1): b.box(f, x + sx * (w / 2 + t / 2), y - deep / 2 + .05, z - t, t, deep, h + 2 * t)
    b.box(f, x, y - deep / 2 + .05, z + h, w, deep, t); b.box(f, x, y - deep / 2 + .05, z - t, w, deep, t)
    if arch: b.prism(pn, arc(x, z + h + t, w / 2, 0, math.pi, 8), y, .2); b.prism(f, arc(x, z + h + t, w / 2 + t, 0, math.pi, 8) + arc(x, z + h + t, w / 2, math.pi, 0, 8), y - deep + .05, deep)
    for i in range(1, mull[0] + 1): b.box(f, x - w / 2 + w * i / (mull[0] + 1), y - .08, z, .18, .2, h)
    for j in range(1, mull[1] + 1): b.box(f, x, y - .08, z + h * j / (mull[1] + 1) - .09, w, .2, .18)
    if sill: b.box(f, x, y - deep / 2 - .15, z - t - .32, w + 2 * t + .7, deep + .45, .34, bev=.08, seg=1)
    if lintel: b.box(pl(lintel), x, y - .22, z + h + t, w + 2 * t + .5, .5, .75, bev=.08, seg=1)
    if shut:
        for sx in (-1, 1):
            cx = x + sx * (w / 2 + t + w * .2); b.box(pk(shut), cx, y - .14, z - t * .5, w * .38, .26, h + t)
            for k in range(3): b.box(pl(shade(shut, .8)), cx, y - .29, z + h * (.14 + k * .3), w * .28, .06, h * .16)
    if box:
        b.box(pk(WOOD), x, y - deep - .5, z - t - 1.1, w + .7, 1.05, .9, bev=.1, seg=1)
        for i in range(max(3, round(w / .9))):
            fx = x - w / 2 + (i + .5) * w / max(3, round(w / .9)); b.ball(lf(random.choice((LEAF, '#4a8a48', '#86bd5c'))), fx, y - deep - .5, z - t - .12, .55, .8, sub=1)
            b.ball(pl(random.choice(box if isinstance(box, (list, tuple)) else (PINKH, YEL, WHITE, RED))), fx + random.uniform(-.2, .2), y - deep - .75, z - t + .32, .3, sub=1)

def door(b, x, z, w, h, col, y=0, frame=WHITE, glass=0, knob=GOLD, panels=2, step=None, arch=False):
    """A door on a wall facing the front."""
    b.box(pl(frame), x, y - .1, z, w + 1, .45, h + .5, bev=.1, seg=1); b.box(pl(col), x, y - .3, z, w, .35, h, bev=.07, seg=1); dk = pl(shade(col, .78))
    if glass: b.box(random.choice(PANES[:5]), x, y - .5, z + h * (1 - glass) - .5, w * .64, .1, h * glass, bev=.05, seg=1)
    lo = h * (1 - glass) - .8 if glass else h
    for k in range(panels if lo > 2 else 0): b.box(dk, x, y - .5, z + .5 + k * (lo - .6) / panels, w * .66, .08, (lo - .6) / panels - .4)
    b.ball(mt(knob), x + w * .33, y - .62, z + h * .46, .26, sub=1)
    if arch: b.prism(random.choice(PANES[:5]), arc(x, z + h + .5, w / 2 - .2, 0, math.pi, 8), y - .2, .15); b.prism(pl(frame), arc(x, z + h + .5, w / 2 + .5, 0, math.pi, 8) + arc(x, z + h + .5, w / 2 - .2, math.pi, 0, 8), y - .45, .45)
    if step: b.box(st(step), x, y - 1.1, z - .55, w + 2, 2, .55, bev=.1, seg=1)

def awning(b, x, z, w, y=0, out=3.4, drop=1.5, cols=(RED, WHITE), n=None, val=.9):
    """A striped awning with a scalloped edge, hung from the wall at z."""
    n = n or max(3, round(w / 1.5)); sw = w / n; prof = [(0, 0), (-out, -drop), (-out, -drop - val), (-out + .2, -drop - val), (-out + .2, -drop - .25), (0, -.25)]; k = len(prof)
    for i in range(n):
        m = pl(cols[i % len(cols)]); x0 = x - w / 2 + i * sw
        b.raw(m, [(x0, y + py, z + pz) for py, pz in prof] + [(x0 + sw, y + py, z + pz) for py, pz in prof], [list(range(k)), list(reversed(range(k, 2 * k)))] + [(j, k + j, k + (j + 1) % k, (j + 1) % k) for j in range(k)])
        b.prism(m, arc(x0 + sw / 2, z - drop - val, sw / 2, math.pi, TAU, 6), y - out, .2)
    for sx in (-1, 1): b.tube(mt(IRON), [(x + sx * (w / 2 - .3), y, z - drop - .5), (x + sx * (w / 2 - .3), y - out + .3, z - drop - .2)], .09, 4)

def steps(b, m, x, y, z, w, n, rise=1, run=1.3):
    """A flight of solid steps climbing away from the viewer, starting at y."""
    for i in range(n): b.box(m, x, y + i * run + (n - i) * run / 2, z, w, (n - i) * run, (i + 1) * rise, bev=.08, seg=1)

def chimney(b, x, y, z, h, col=BRICK, w=2, smoke=True):
    b.box(br(col), x, y, z, w, w, h, bev=.08, seg=1); b.box(st(STONED), x, y, z + h, w + .5, w + .5, .4, bev=.08, seg=1); b.cyl(pl('#7a4a3a'), x, y, z + h + .4, .5, .7, seg=8)
    if smoke: b.fx('smoke', x, y, z + h + 1.2)

def sign(b, s, x, z, y=0, size=2.2, col=GOLD, board=None, pad=1.2, depth=.45, w=None, font='LilitaOne-Regular', glow=False, frame=None, kind=None):
    """Lettering on the front, with a board behind it if one is asked for."""
    w = w or (len(s) * size * .62 + pad * 2)
    if board:
        b.box(pl(board) if not kind else M(kind, board), x, y, z - pad * .55, w, .5, size * .78 + pad * 1.1, bev=.14, seg=1)
        if frame: b.box(mt(frame), x, y + .08, z - pad * .55 - .2, w + .4, .42, size * .78 + pad * 1.1 + .4, bev=.14, seg=1)
    b.text((bu(col) if glow == 'bulb' else ne(col) if glow else mt(col) if col in (GOLD, SILVER) else pl(col)), s, x, y - .25 - depth / 2, z, size, depth, font=font)

# ------------------------------------------------------------------ things that stand in the street
def lamp(b, x, y, z=0, h=9.5, col=IRON, style='globe', light='#ffe9a6', rz=0):
    m = mt(col)
    with b.at(x, y, z, rz=rz):
        b.lathe(m, 0, 0, 0, [(.75, 0), (.75, .25), (.4, .9), (.24, 1.2), (.2, h)], 8)
        if style == 'globe': b.lathe(m, 0, 0, h, [(.2, 0), (.5, .15), (.5, .3)], 8); b.ball(gw(light), 0, 0, h + 1.05, .9); b.lathe(m, 0, 0, h + 1.8, [(.4, 0), (.12, .35), (0, .6)], 8); b.fx('glow', 0, 0, h + 1.05, s=7.5)
        elif style == 'twin':
            b.tube(m, [(-1.6, 0, h - .2), (1.6, 0, h - .2)], .14, 5)
            for sx in (-1, 1): b.ball(gw(light), sx * 1.6, 0, h + .75, .75); b.cyl(m, sx * 1.6, 0, h - .2, .32, .3, seg=8); b.fx('glow', sx * 1.6, 0, h + .75, s=6)
            b.ball(m, 0, 0, h + .2, .3, sub=1)
        else:                                                                               # a lantern hung from a crook
            b.tube(m, [(0, 0, h)] + [(1.5 - math.cos(a) * 1.5, 0, h + math.sin(a) * 1.2) for a in (i * math.pi / 6 for i in range(1, 6))] + [(2.6, 0, h - .1)], .13, 5)
            b.frustum(gw(light), 2.6, 0, h - 1.5, .7, .7, 1.2, 1.05, 1.05); b.frustum(m, 2.6, 0, h - .3, 1.3, 1.3, .5, .1, .1); b.box(m, 2.6, 0, h - 1.62, .8, .8, .14); b.fx('glow', 2.6, 0, h - .9, s=7)

def bench(b, x, y, z=0, rz=0, col=GREEN, w=5):
    with b.at(x, y, z, rz=rz):
        for i in range(3): b.box(pk(col), 0, -.55 + i * .55, 1.25, w, .45, .16)
        for i in range(2): b.box(pk(col), 0, .78, 1.75 + i * .6, w, .14, .46)
        for sx in (-1, 1): b.box(mt(IRON), sx * (w / 2 - .5), .1, 0, .22, 1.5, 1.25); b.box(mt(IRON), sx * (w / 2 - .5), .78, 1.2, .2, .2, 1.7)

def _seed(*v): return random.Random(hash(tuple(round(float(q), 3) for q in v)))
def _tones(c): return (shade(c, .86), c, shade(c, 1.1), shade(c, 1.18))
def _pinkish(c): h = c.lstrip('#'); r, g, bl = (int(h[i:i + 2], 16) for i in (0, 2, 4)); return r > 200 and r > g + 18 and bl > g - 6
def bloom(b, rnd, x, y, z, col, h=1., r=.3, eye=YEL, stalk='#4a8a48'):
    """A flower: a stalk with a leaf or two, a ring of petals turned up to the light, an eye."""
    st = lf(stalk); t = rnd.uniform(0, TAU); c, s = math.cos(t) * .05 * h, math.sin(t) * .05 * h
    b.raw(st, [(x - c, y - s, z), (x + c, y + s, z), (x, y, z + h), (x - s, y + c, z), (x + s, y - c, z)], [(0, 1, 2), (3, 4, 2)])
    for q in range(2): a = t + 1.3 + q * 2.6; b.raw(st, [(x, y, z + h * (.2 + q * .2)), (x + math.cos(a) * h * .34, y + math.sin(a) * h * .34 + .04 * h, z + h * (.5 + q * .2)), (x + math.cos(a) * h * .5, y + math.sin(a) * h * .5 - .04 * h, z + h * (.36 + q * .2))], [(0, 1, 2)])
    tip = rnd.uniform(-.25, .25); b.raw(pl(col), [(x, y, z + h)] + [(x + math.cos(t + i * TAU / 6) * r, y + math.sin(t + i * TAU / 6) * r, z + h + r * .35 + math.cos(i * TAU / 6) * tip * r) for i in range(6)], [(0, i + 1, (i + 1) % 6 + 1) for i in range(6)])
    b.raw(pl(eye), [(x + math.cos(t + i * TAU / 3) * r * .34, y + math.sin(t + i * TAU / 3) * r * .34, z + h + r * .3) for i in range(3)] + [(x, y, z + h + r * .62)], [(0, 1, 3), (1, 2, 3), (2, 0, 3)])
def pot(b, x, y, z=0, r=1, col='#c8744a', plant='ball', leaf=LEAF, flower=None, s=1):
    rnd = _seed(x, y, z, r, 5)
    with b.at(x, y, z, s=s):
        b.lathe(pl(col), 0, 0, 0, [(r * .62, 0), (r * .9, r * 1.2), (r, r * 1.2), (r, r * 1.45), (r * .82, r * 1.45), (r * .8, r * 1.3), (0, r * 1.3)], 12); b.cyl(pl('#4a3a2c'), 0, 0, r * 1.3, r * .8, r * .04, seg=12)
        if plant == 'ball':
            with b.at(0, 0, r * 1.25): shrub(b, rnd, r * 1.05, _tones(leaf), (flower, shade(flower, 1.2)) if flower else None, dens=.8 if DETAIL > 1 else .4, stems=8 if DETAIL > 1 else 4, size=1.15 if DETAIL > 1 else 2., twigs=3 if DETAIL > 1 else 1, lite=DETAIL < 2)
        elif plant == 'topiary':
            b.cyl(M('bark', WOODD), 0, 0, r * 1.3, r * .14, r * 2.2, seg=6)
            for cz, cr, n in ((r * 3.9, r * 1.2, 150), (r * 2.3, r * .75, 70)):
                b.ball(lf(shade(leaf, .82)), 0, 0, cz, cr * .9, sub=2)
                for k in range(round(n * (.35, .6, 1)[DETAIL])):               # clipped: the leaves lie close, all over it
                    v = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized(); t = v.cross(Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))).normalized(); u = v.cross(t); L = cr * (.3, .26, .2)[DETAIL]; p = Vector((0, 0, cz)) + v * cr * .93
                    b.raw(lf(rnd.choice(_tones(leaf))), [(p - t * L)[:], (p + u * L * .45 + v * L * .2)[:], (p + t * L)[:], (p - u * L * .45 + v * L * .2)[:]], [(0, 1, 2), (0, 2, 3)])
        elif plant == 'cone':
            b.cyl(M('bark', WOODD), 0, 0, r * 1.25, r * .12, r * .5, seg=5); b.lathe(lf(shade(leaf, .8)), 0, 0, r * 1.5, [(r * .8, 0), (r * .6, r * 1.6), (r * .25, r * 3.1), (0, r * 3.8)], 8); n = round(190 * (.35, .6, 1)[DETAIL])
            for k in range(n):                                                 # a little fir: sprays that hang outwards, tier upon tier
                t = (k + .5) / n; a = k * 2.39996; rr = r * (.95 * (1 - t) + .06); zz = r * (1.5 + 3.9 * t); L = r * (.5, .42, .34)[DETAIL] * (1.2 - .5 * t); o = Vector((math.cos(a), math.sin(a), -.45)).normalized(); sd = Vector((-math.sin(a), math.cos(a), 0)); p = Vector((math.cos(a) * rr * .8, math.sin(a) * rr * .8, zz))
                b.raw(lf(rnd.choice(_tones(leaf))), [p[:], (p + o * L * .5 + sd * L * .3)[:], (p + o * L)[:], (p + o * L * .5 - sd * L * .3)[:]], [(0, 1, 2), (0, 2, 3)])
        elif plant == 'spiky':
            n = (8, 11, 15)[DETAIL]; tn = _tones(leaf)
            for i in range(n):                                                 # long leaves that rise from the middle and arch over, each folded along its length
                a = i * 2.39996 + rnd.uniform(-.2, .2); e = 1.45 - 1.1 * (i / n) ** .8; L = r * rnd.uniform(2.3, 3.1) * (.75 + .25 * i / n); H = Vector((math.cos(a), math.sin(a), 0)); S = Vector((-math.sin(a), math.cos(a), 0)); pts = [Vector((0, 0, r * 1.3))]; w = r * .26; V = []; m = 5
                for k in range(m): el = e - (.25 + .8 * (i / n)) * ((k + .5) / m) ** 1.5 * 1.6; pts.append(pts[-1] + (H * math.cos(el) + Vector((0, 0, math.sin(el)))) * (L / m))
                for k, q in enumerate(pts): ww = w * math.sin(PI * (.12 + .88 * (1 - k / m))) ** .7; V += [(q - S * ww + Vector((0, 0, ww * .35)))[:], q[:], (q + S * ww + Vector((0, 0, ww * .35)))[:]]
                b.raw(lf(tn[i % 4]), V, [(k * 3 + c, k * 3 + c + 1, k * 3 + c + 4, k * 3 + c + 3) for k in range(m) for c in (0, 1)])
        if flower and plant != 'ball':
            for i in range(5): a = i * TAU / 5 + .3; bloom(b, rnd, math.cos(a) * r * .6, math.sin(a) * r * .6, r * 1.3, flower, r * (1.5 + (i % 2) * .5), r * .34)

def _tree(b, rnd, kind, leaf, fruit, lod, dens=1.):
    tn = _tones(leaf)
    if kind == 'pine':
        bk = M('bark', '#6a4e38'); limb(b, bk, [(0, 0, -.3), (0, 0, 3), (.05, 0, 6.5), (0, 0, 9.6)], [.5, .4, .24, .05], (5, 6, 8)[lod]); tiers = (5, 7, 9)[lod]
        for k in range(tiers):
            t = k / (tiers - 1); zz = 1.9 + 7.2 * t; L = 3.3 * (1 - t) ** .8 + .5; nb = (5, 6, 7)[lod] - (1 if t > .6 else 0)
            for q in range(nb):
                a = q * TAU / nb + k * 1.1 + rnd.uniform(-.2, .2); H = Vector((math.cos(a), math.sin(a), 0)); pts = [Vector((0, 0, zz)), Vector((0, 0, zz)) + H * L * .5 + Vector((0, 0, -L * .1)), Vector((0, 0, zz)) + H * L + Vector((0, 0, L * .02))]
                limb(b, bk, pts, [.11, .08, .03], 3); leaves(b, rnd, [lf(c) for c in tn[:3]], pts, (9, 13, 20)[lod], (.95, .8, .62)[lod] * (1.1 - .4 * t), .28, wide=.2, droop=.5, f0=.15, ctr=Vector((0, 0, zz + L * .5)))
        return
    if kind == 'cypress':
        limb(b, M('bark', '#6a4e38'), [(0, 0, -.3), (0, 0, 1.4)], [.36, .3], 6); b.lathe(lf(shade(leaf, .78)), 0, 0, 1, [(.7, 0), (1.05, 1.5), (.9, 4.5), (.38, 7.1), (0, 8)], 8); n = (110, 200, 330)[lod]
        for k in range(n):                                                 # every spray points up and a little out, close against the next
            t = (k + .5) / n; a = k * 2.39996; rr = .9 + .45 * math.sin(PI * min(1, t * 1.6)) if t < .55 else 1.35 * (1 - (t - .55) / .45) ** .8 + .08; zz = 1 + 7.2 * t; L = (1.15, .95, .75)[lod]; o = Vector((math.cos(a) * .42, math.sin(a) * .42, 1)).normalized(); sd = Vector((-math.sin(a), math.cos(a), 0)); p = Vector((math.cos(a) * rr * .9, math.sin(a) * rr * .9, zz - .4))
            b.raw(lf(rnd.choice(tn)), [p[:], (p + o * L * .5 + sd * L * .24)[:], (p + o * L)[:], (p + o * L * .5 - sd * L * .24)[:]], [(0, 1, 2), (0, 2, 3)])
        return
    blossom = _pinkish(leaf); birch = kind == 'birch'
    tw = tree3(b, rnd, 8.6, (shade(leaf, .94), leaf, shade(leaf, 1.25), shade(leaf, 1.5)) if blossom else tn, '#d8d2c2' if birch else '#5b4a3c', 'blossom' if blossom else 'leafy', spread=.8 if birch else 1.05, size=.85 if birch else 1., extra=('#9a7a4a',) if blossom and lod else None, lod=lod, dens=dens)
    if birch:
        for k in range(5): a = rnd.uniform(0, TAU); zz = .6 + k * .55; b.box(pl('#3a3632'), math.cos(a) * .2, math.sin(a) * .2, zz, .3, .3, .09, rot=a)
    if fruit:
        for k in range(11): p = rnd.choice(tw)[0][-1]; b.ball(pl(fruit), p.x, p.y, p.z - .2, .3, sub=1)

def _lod(fine): return ((2 if fine else 1) if DETAIL > 1 else 0), (1.5 if DETAIL < 2 and fine else 1.)
def tree(b, x, y, z, s=1, kind='round', leaf=LEAF, fruit=None, fine=True):
    """A tree about eight and a half tall (times s): 'round', 'birch', 'pine' or 'cypress'; pink or white leaves make it one in blossom."""
    rz = random.uniform(0, TAU); rnd = random.Random(rz); lod, dens = _lod(fine)
    if kind not in ('pine', 'cypress'):
        for _ in range(20 + (18 if fruit else 0)): random.random()             # (what the tree this replaces used to draw, so that whatever is placed after it stays where it was)
    with b.at(x, y, z, s=s, rz=rz): _tree(b, rnd, kind, leaf, fruit, lod, dens)

COPIES = {}
def copy(key, make, x, y, z, rz=0., s=1.):
    """Stand a model somewhere by name. It is made the first time it is asked for; after that it is the same one again, which costs the
    file a line. (The page gathers everything called 'copy_…' back into one piece, so it costs the picture nothing either.)"""
    n = COPIES.setdefault(key, []); name = 'copy_%s_%d' % (key, len(n))
    if n: ob = inst(n[0], name, (x, y, z), rz, s)
    else: bb = Build(); make(bb); ob = bb.done(name, (x, y, z)); ob.rotation_euler = (0, 0, rz); ob.scale = (s, s, s)
    n.append(ob); return ob
def tree_copy(x, y, z, s=1, kind='round', leaf=LEAF, fruit=None, fine=True, v=0):
    """As tree(), but one of a few models of that kind of tree stood here, rather than a tree of its own."""
    rz = random.uniform(0, TAU); lod, dens = _lod(fine); key = '_'.join((kind, leaf.lstrip('#'), (fruit or '').lstrip('#'), str(v)))
    if kind not in ('pine', 'cypress'):
        for _ in range(20 + (18 if fruit else 0)): random.random()
    return copy('tree_' + key, lambda bb: _tree(bb, random.Random(sum(map(ord, key))), kind, leaf, fruit, lod, dens), x, y, z, rz, s)
def bush_copy(x, y, z, s=1, leaf='#4a8a48', flower=None, v=0, rz=0.):
    key = '_'.join((leaf.lstrip('#'), (flower or '').lstrip('#'), str(v))); return copy('bush_' + key, lambda bb: _bush(bb, random.Random(sum(map(ord, key))), leaf, flower), x, y, z, rz, s)
def palm_copy(x, y, z, h=10, lean=.25, rz=0, s=1, v=0):
    """As palm(), but one of three palms stood here at the height asked for."""
    H, LN = (9., 10.5, 12.)[v % 3], (.18, .24, .3)[v % 3]; return copy('palm_%d' % (v % 3), lambda bb: palm(bb, 0, 0, 0, H, LN, 0, 1), x, y, z, rz, s * h / H)

def palm(b, x, y, z, h=10, lean=.25, rz=0, s=1, nuts=True):
    """A coconut palm: a ringed trunk that leans and straightens, and a crown of fronds, each a stalk bending over with its two rows of leaflets."""
    rnd = _seed(x, y, h, lean, rz)
    with b.at(x, y, z, rz=rz, s=s):
        N = (7, 7, 12)[DETAIL]; pts = [(lean * h * (1 - (1 - t) ** 2.2) / .9, .012 * h * math.sin(t * 5 + rz * 3), -.3 + (h + .3) * t) for t in (i / N for i in range(N + 1))]; r0 = .052 * h + .12
        limb(b, pl('#8d7b63'), pts, [r0 * (1 + .75 * math.exp(-i / N * 16)) * (1 - .36 * i / N) * (1.1 if i % 2 else 1.) for i in range(N + 1)], (6, 6, 9)[DETAIL])
        top = Vector(pts[-1]); b.ball(pl('#7d8a4a'), top.x, top.y, top.z + .1, r0 * 1.2, 1.3, sub=1); n = (9, 9, 15)[DETAIL]; m = (8, 8, 18)[DETAIL]; Z = Vector((0, 0, 1)); L0 = .5 * h + .8
        for i in range(n):
            u = i / (n - 1); a = i * 2.39996 + rnd.uniform(-.2, .2); e0 = 1.25 - 1.5 * u ** .85 + rnd.uniform(-.08, .08); L = L0 * (rnd.uniform(.82, 1.) if u > .12 else rnd.uniform(.5, .65)); droop = .75 + .75 * u + rnd.uniform(-.1, .1)
            H = Vector((math.cos(a), math.sin(a), 0)); S = Vector((-math.sin(a), math.cos(a), 0)); ns = 8; fp = [top + H * L0 * .03 + Z * .1]; T = []; col = lf(('#4c8a36', '#5a9a3e', '#437a33')[i % 3] if u < .9 or rnd.random() < .5 else '#8f9443')
            for k in range(ns): e = e0 - droop * ((k + .5) / ns) ** 1.4; t = H * math.cos(e) + Z * math.sin(e); T.append(t); fp.append(fp[-1] + t * (L / ns))
            b.tube(pl('#8fa24c'), [q[:] for q in fp[:-1]], L * .007 + .01, 3, joint=False)
            for j in range(m):
                sf = .1 + .9 * (j + .5) / m; f = sf * ns; k = min(ns - 1, int(f)); p = fp[k].lerp(fp[k + 1], f - k); t = T[k]; up = t.cross(S); ln = .26 * L * math.sin(PI * (sf * .82 + .1)) ** .7 * rnd.uniform(.9, 1.05); w = L * (.6 / m) * (.6 + .5 * math.sin(PI * sf))
                for sd in (-1, 1):
                    out = (S * sd * .8 + t * .45 + up * .28).normalized(); mid = p + out * ln * .5; tip = mid + (S * sd * .62 + t * .4 - Z * (.5 + .3 * rnd.random())).normalized() * ln * .5
                    b.raw(col, [(p - t * w)[:], (p + t * w)[:], (mid + t * w * .8)[:], (mid - t * w * .8)[:], tip[:]], [(0, 1, 2, 3), (3, 2, 4)])
        if nuts:
            for k in range(rnd.randint(3, 5)): a = rnd.uniform(0, TAU); b.ball(pl(rnd.choice(('#6f9a3e', '#8aa040', '#7a5a3a'))), top.x + math.cos(a) * r0 * 1.2, top.y + math.sin(a) * r0 * 1.2, top.z - r0 * (.9 + rnd.random()), r0 * .8, 1.15, sub=1)

def _bush(b, rnd, leaf, flower):
    shrub(b, rnd, 1.75, _tones(leaf), (flower, shade(flower, 1.25)) if flower else None, dens=.9 if DETAIL > 1 else .6, stems=9 if DETAIL > 1 else 5, size=1.1 if DETAIL > 1 else 2., twigs=3 if DETAIL > 1 else 1, lite=DETAIL < 2)
def bush(b, x, y, z, s=1, leaf='#4a8a48', flower=None):
    with b.at(x, y, z, s=s): _bush(b, _seed(x, y, z, s), leaf, flower)

def flowers(b, x, y, z, n=6, r=1.6, cols=(PINKH, YEL, WHITE, '#b98ae0')):
    rnd = _seed(x, y, z, n)
    for k in range(n):
        fx, fy = x + random.uniform(-r, r), y + random.uniform(-r, r); h = random.uniform(.7, 1.2); c = random.choice(cols); bloom(b, rnd, fx, fy, z, c, h, .32, eye=YEL if c != YEL else ORANGE)

def barrel(b, x, y, z=0, r=1.4, h=3.2, col=WOOD):
    b.lathe(pk(col), x, y, z, [(r * .8, 0), (r, h * .3), (r, h * .7), (r * .8, h)], 12)
    for t in (.14, .5, .86): b.torus(mt(GREYD), x, y, z + h * t, r * (.87 if t != .5 else 1.01), .09, 12, 4)

def crate(b, x, y, z=0, s=1.8, rz=0, col=WOODL, fill=None, n=6):
    with b.at(x, y, z, rz=rz):
        b.box(pk(shade(col, .8)), 0, 0, 0, s, s * .8, s * .12)
        for sy in (-1, 1): [b.box(pk(col), 0, sy * s * .37, s * (.1 + k * .2), s, s * .06, s * .15) for k in range(3)]
        for sx in (-1, 1): [b.box(pk(col), sx * s * .47, 0, s * (.1 + k * .2), s * .06, s * .8, s * .15) for k in range(3)]
        if fill:
            for k in range(n): b.ball(pl(fill[k % len(fill)] if isinstance(fill, (list, tuple)) else fill), random.uniform(-.3, .3) * s, random.uniform(-.22, .22) * s, s * random.uniform(.45, .62), s * .19, sub=1)

def umbrella(b, x, y, z=0, r=3.2, h=5.2, cols=(RED, WHITE), n=8, tilt=0):
    b.tube(mt(SILVER), [(x, y, z), (x, y, z + h + .5)], .12, 5, joint=False)
    with b.at(x, y, z + h - 1, ry=tilt):
        b.lathe(pl(cols[0]), 0, 0, 0, [(r, 0), (r * .66, .75), (r * .3, 1.25), (0, 1.45)], n, alt=pl(cols[1])); b.ball(mt(GOLD), 0, 0, 1.6, .2, sub=1)

def cafe(b, x, y, z=0, rz=0, col=WHITE, chair=IRON, brolly=None, cloth=None):
    """A round table with two chairs facing each other across it."""
    with b.at(x, y, z, rz=rz):
        b.lathe(mt(chair), 0, 0, 0, [(.8, 0), (.8, .12), (.14, .3), (.14, 1.9)], 8); b.cyl(pl(col), 0, 0, 1.9, 1.5, .16, seg=14)
        if cloth: b.lathe(pl(cloth), 0, 0, 1.25, [(1.75, 0), (1.56, .7), (1.56, .86), (0, .86)], 14)
        for sx in (-1, 1):
            with b.at(sx * 2.5, 0, 0, rz=0 if sx < 0 else math.pi):
                b.cyl(pk(WOODL) if chair == IRON else pl(chair), 0, 0, 1.1, .72, .14, seg=10)
                for lx, ly in ((-.5, -.5), (.5, -.5), (-.5, .5), (.5, .5)): b.tube(mt(chair), [(lx, ly, 0), (lx * .9, ly * .9, 1.1)], .07, 4, joint=False)
                b.tube(mt(chair), [(-.62, -.5, 1.1), (-.72, -.55, 2.2)] + [(-.72, -.55 * math.cos(a), 2.2 + .5 * math.sin(a)) for a in (i * math.pi / 5 for i in range(1, 5))] + [(-.72, .55, 2.2), (-.62, .5, 1.1)], .07, 4)
        if brolly: umbrella(b, 0, 0, 0, 3.3, 6.2, brolly)

def bottle(b, x, y, z, col='#3a5a3a', h=2.4, r=.42, cap=GOLD, label=None):
    b.lathe(pl(col), x, y, z, [(r, 0), (r, h * .55), (r * .4, h * .74), (r * .36, h)], 8); b.cyl(mt(cap), x, y, z + h, r * .42, h * .06, seg=6)
    if label: b.cyl(pl(label), x, y, z + h * .16, r * 1.04, h * .26, seg=8)

def wineglass(b, x, y, z, wine=None, h=2.3, r=.62):
    b.lathe(cl('#eef6f8'), x, y, z, [(r * .7, 0), (r * .7, .06), (.07, .14), (.07, h * .46), (r, h * .7), (r * .82, h), (r * .74, h), (r * .9, h * .72), (0, h * .5)], 10)
    if wine: b.lathe(pl(wine), x, y, z, [(0, h * .52), (r * .84, h * .72), (r * .8, h * .88), (0, h * .88)], 10)

def cat(b, x, y, z, col='#e8a85a', rz=0, s=1, sit=True):
    with b.at(x, y, z, rz=rz, s=s):
        m = pl(col); b.ball(m, 0, 0, .75, .8, 1.05 if sit else .8, sx=.85, sy=1 if sit else 1.4); b.ball(m, 0, -.5, 1.75, .6, .9)
        for sx in (-1, 1): b.lathe(m, sx * .34, -.5, 2.1, [(.24, 0), (0, .45)], 4); b.ball(pl(INK), sx * .22, -1.02, 1.82, .08, sub=1)
        b.ball(pl(PINK), 0, -1.08, 1.66, .07, sub=1); b.tube(m, [(0, .6, .3), (.7, 1, .35), (1.1, .8, .9), (1, .6, 1.5)], .14, 5)

def pigeon(b, x, y, z, rz=0, col='#8a94a6', s=1, hat=None):
    with b.at(x, y, z, rz=rz, s=s):
        b.ball(pl(col), 0, 0, .6, .55, .85, sy=1.35); b.ball(pl(shade(col, .8)), 0, -.55, 1.15, .36); b.frustum(pl(ORANGE), 0, -.95, 1.06, .16, .3, .12, .02, .02)
        b.frustum(pl(shade(col, .7)), 0, .9, .5, .5, .7, .16, .8, .3); b.ball(pl('#6aa890'), 0, -.42, .95, .3, .5, sub=1)
        for sx in (-1, 1): b.ball(pl(INK), sx * .2, -.82, 1.24, .06, sub=1); b.tube(pl(ORANGE), [(sx * .18, 0, .15), (sx * .18, -.1, 0)], .05, 3, joint=False)
        if hat: b.cyl(pl(hat), 0, -.55, 1.45, .4, .26, seg=8); b.box(pl(hat), 0, -.9, 1.45, .6, .4, .07); b.ball(mt(GOLD), 0, -.94, 1.6, .09, sub=1)

def duck(b, x, y, z, rz=0, col=WHITE, s=1):
    with b.at(x, y, z, rz=rz, s=s):
        b.ball(pl(col), 0, 0, .35, .6, .7, sy=1.4); b.ball(pl(col), 0, -.6, .95, .38); b.frustum(pl(ORANGE), 0, -1.05, .86, .3, .4, .12, .24, .05); b.frustum(pl(col), 0, .75, .4, .5, .5, .3, .1, .1, oy=.3)
        for sx in (-1, 1): b.ball(pl(INK), sx * .2, -.86, 1.05, .06, sub=1)

def bike(b, x, y, z=0, rz=0, col=RED, basket=False):
    with b.at(x, y, z, rz=rz):
        for wx in (-1.7, 1.7):
            with b.at(wx, 0, 1.15, rx=math.pi / 2): b.torus(pl(INK), 0, 0, 0, 1.08, .11, 14, 4); b.cyl(mt(SILVER), 0, 0, -.06, .14, .12, seg=6)
        m = mt(col); b.tube(m, [(-1.7, 0, 1.15), (-.5, 0, 2.5), (1.1, 0, 2.6), (1.7, 0, 1.15)], .1, 4); b.tube(m, [(-.5, 0, 2.5), (.1, 0, 1.15), (1.1, 0, 2.6)], .1, 4); b.tube(m, [(-1.7, 0, 1.15), (.1, 0, 1.15)], .08, 4)
        b.tube(mt(SILVER), [(1.1, 0, 2.6), (1.25, 0, 3.2)], .08, 4); b.tube(pl(INK), [(1.25, -.6, 3.25), (1.25, .6, 3.25)], .09, 4); b.box(pl(INK), -.6, 0, 2.75, .9, .36, .16, bev=.06, seg=1)
        if basket: b.box(pk(WOODL), 1.95, 0, 2.55, .9, 1, .7); b.ball(pl(PINKH), 1.9, .15, 3.4, .28, sub=1); b.ball(pl(YEL), 2.1, -.2, 3.35, .25, sub=1); b.ball(lf(LEAF), 1.95, 0, 3.2, .4, sub=1)

def hydrant(b, x, y, z=0, col=RED):
    b.lathe(pl(col), x, y, z, [(.55, 0), (.55, .2), (.4, .3), (.4, 1.5), (.5, 1.6), (.36, 1.9), (0, 2.1)], 8)
    for sx in (-1, 1): b.tube(pl(col), [(x, y, z + 1.1), (x + sx * .6, y, z + 1.1)], .17, 5, joint=False)

def mailbox(b, x, y, z=0, rz=0, col=BLUE):
    with b.at(x, y, z, rz=rz):
        b.box(pl(col), 0, 0, .5, 1.5, 1.3, 1.8, bev=.12, seg=1)
        with b.at(0, 0, 2.3, ry=math.pi / 2): b.cyl(pl(col), 0, 0, -.75, .65, 1.5, seg=10)
        b.box(pl(shade(col, .7)), 0, -.67, 2, 1, .06, .2)
        for lx in (-.55, .55): b.box(pl(shade(col, .7)), lx, 0, 0, .2, 1.1, .5)

def bin(b, x, y, z=0, col=GREEND):
    b.lathe(mt(col), x, y, z, [(.6, 0), (.75, 1.7), (.8, 1.7), (.8, 1.85), (.6, 1.85)], 10); b.lathe(mt(shade(col, .8)), x, y, z + 1.85, [(.82, 0), (.5, .3), (0, .36)], 10)

def fence(b, pts, h=1.9, col=WHITE, gap=.85, kind='picket'):
    """A fence through a run of (x, y) points on the ground."""
    m = pk(col) if kind == 'picket' else mt(col)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0); n = max(1, round(L / gap)); a = math.atan2(y1 - y0, x1 - x0)
        for z in ((h * .35, h * .75) if kind == 'picket' else (h * .2, h * .92)): b.tube(m, [(x0, y0, z), (x1, y1, z)], .09 if kind == 'picket' else .07, 4, joint=False)
        for i in range(n + 1):
            t = i / n; px, py = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            if kind == 'picket': b.box(m, px, py, 0, .36, .12, h, rot=a); b.frustum(m, px, py, h, .36, .12, .25, .02, .12, rot=a)
            else: b.tube(m, [(px, py, 0), (px, py, h)], .06, 4, joint=False); b.ball(m, px, py, h + .08, .1, sub=1) if i % 4 == 0 else None

def lights(b, p, q, n=9, drop=1.2, cols=LIGHTS, r=.3):
    """A string of coloured bulbs hung between two points."""
    pts = sag(p, q, n + 1, drop); b.tube(pl(INK), pts, .05, 3, joint=False)
    for i, (x, y, z) in enumerate(pts[1:-1]): b.ball(bu(cols[i % len(cols)]), x, y, z - r * .9, r, 1.2, sub=1)

def bunting(b, p, q, n=8, drop=1, cols=(RED, YEL, TEAL, PINKH, WHITE), size=.9):
    pts = sag(p, q, n, drop); b.tube(pl(WHITE), pts, .045, 3, joint=False); a = math.atan2(q[1] - p[1], q[0] - p[0])
    for i, ((x0, y0, z0), (x1, y1, z1)) in enumerate(zip(pts, pts[1:])):
        with b.at((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, rz=a): b.prism(pl(cols[i % len(cols)]), [(-size * .5, 0), (size * .5, 0), (0, -size * 1.25)], -.03, .06)

def lantern(b, x, y, z, r=1, col=RED, trim=GOLD):
    """A paper lantern hanging from the point (x, y, z)."""
    b.tube(pl(INK), [(x, y, z), (x, y, z - .5)], .05, 3, joint=False); b.cyl(mt(trim), x, y, z - .75, r * .45, .25, seg=8); b.ball(gw(col), x, y, z - .75 - r * .85, r, .88); b.cyl(mt(trim), x, y, z - .95 - r * 1.75, r * .45, .25, seg=8)
    for k in range(6): a = k * TAU / 6; b.tube(mt(trim), [(x + math.cos(a) * r * math.sin(e) * 1.01, y + math.sin(a) * r * math.sin(e) * 1.01, z - .75 - r * .85 + r * .88 * math.cos(e)) for e in (i * math.pi / 5 for i in range(6))], .035, 3, joint=False)
    b.tube(pl(trim), [(x, y, z - 1.2 - r * 1.75), (x, y, z - 2 - r * 1.75)], .08, 3, joint=False); b.fx('glow', x, y, z - .75 - r * .85, s=5, c=[1, .45, .3])

def post_sign(b, x, y, z, boards, h=6.5, rz=0):
    """A wooden signpost: boards is a list of (text, colour, turn)."""
    with b.at(x, y, z, rz=rz):
        b.cyl(pk(WOODD), 0, 0, 0, .3, h, seg=6); b.ball(pk(WOODD), 0, 0, h, .36, sub=1)
        for i, (s, col, turn) in enumerate(boards):
            with b.at(0, 0, h - 1.2 - i * 1.5, rz=turn):
                w = sum(advance(s, .9, 'Fredoka-Bold')) + 1.7; b.prism(pk(col), [(-.4, -.55), (w - .7, -.55), (w, 0), (w - .7, .55), (-.4, .55)], -.42, .3); b.text(pl(WHITE), s, w / 2 - .25, -.47, -.32, .9, .12, font='Fredoka-Bold')
                with b.at(w / 2 - .25, -.27, 0, rz=PI): b.text(pl(WHITE), s, 0, -.2, -.32, .9, .12, font='Fredoka-Bold')

def advance(s, size, font='LilitaOne-Regular'):
    """How far each letter of s moves the pen on at this size, so letters can be set one at a time."""
    from fontTools.ttLib import TTFont
    f = _fonts.setdefault('adv:' + font, TTFont(os.path.join(HERE, 'fonts', font + '.ttf'))); cmap, hm, em = f.getBestCmap(), f['hmtx'], f['head'].unitsPerEm
    return [hm[cmap[ord(ch)]][0] / em * size for ch in s]

def saguaro(b, x, y, z, h=7, s=1, rz=0):
    with b.at(x, y, z, rz=rz, s=s):
        g = lf('#4f9a5a'); b.lathe(g, 0, 0, 0, [(.75, 0), (.85, h * .5), (.8, h - .5), (.45, h), (0, h + .15)], 9)
        for sx, z0, up in ((1, h * .4, h * .42), (-1, h * .56, h * .3)): b.tube(g, [(0, 0, z0), (sx * 1.7, 0, z0), (sx * 1.9, 0, z0 + up)], .48, 7); b.ball(g, sx * 1.9, 0, z0 + up, .5, sub=1); b.ball(pl(PINKH), sx * 1.9, 0, z0 + up + .5, .24, sub=1)
        b.ball(pl(PINKH), .2, 0, h + .25, .28, sub=1); b.ball(pl(WHITE), -.25, .1, h + .2, .2, sub=1)

def agave(b, x, y, z, s=1, col='#6a9a8a'):
    with b.at(x, y, z, s=s):
        for ring, (n, tilt, L) in enumerate(((5, .35, 2.6), (7, .85, 2.9), (8, 1.25, 2.6))):
            for k in range(n):
                with b.at(0, 0, .2, rz=k * TAU / n + ring * .4, ry=tilt): b.lathe(lf(col if (k + ring) % 2 else shade(col, 1.15)), 0, 0, 0, [(.34, 0), (.28, L * .5), (0, L)], 5)

def car(b, col=YEL, taxi=True, van=False):
    """A small car, nose towards +x, standing on its wheels at the origin."""
    b.box(pl(col), 0, 0, .55, 8.4, 3.9, 1.7, bev=.5, seg=2); b.box(pl(col), -.3 if not van else -.6, 0, 2.1, 4.6 if not van else 6.4, 3.5, 1.7 if not van else 2.4, bev=.55, seg=2)
    g = M('glassd', '#93bcd0'); top = 1.7 if not van else 2.4; cx, L = (-.3, 4.6) if not van else (-.6, 6.4)
    b.box(g, cx, 0, 2.45, L - 1.3, 3.56, top - .85); b.box(g, cx, 0, 2.45, L + .06, 2.8, top - .85)
    for wx in (-2.6, 2.6):
        for wy in (-1.9, 1.9):
            with b.at(wx, wy, .75, rx=math.pi / 2): b.cyl(pl(INK), 0, 0, -.3, .78, .6, seg=12); b.cyl(mt(SILVER), 0, 0, -.33, .36, .66, seg=8)
    for wy in (-1.25, 1.25): b.ball(gw('#fff3c0'), 4.18, wy, 1.4, .34, sub=1); b.ball(bu('#ff5a4a'), -4.18, wy, 1.4, .28, sub=1)
    b.box(mt(SILVER), 4.15, 0, .6, .3, 3.6, .4, bev=.1, seg=1); b.box(mt(SILVER), -4.15, 0, .6, .3, 3.6, .4, bev=.1, seg=1)
    if taxi:
        b.box(gw('#fff0a0'), -.3, 0, 3.8, 1.5, .7, .55, bev=.12, seg=1)
        for k in range(6): b.box(pl(INK), -2 + k * .7, -1.97, 1.55, .35, .06, .35); b.box(pl(INK), -2 + k * .7, 1.97, 1.55, .35, .06, .35)

# ------------------------------------------------------------------ trees with every bough, twig and leaf
def limb(b, m, pts, radii, seg=6):
    """A bough: rings of the given radii along a line, carried round its bends without twisting, and closed at its end."""
    P = [Vector(p) for p in pts]; n = len(P); V = []; u = None
    for i, p in enumerate(P):
        t = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized()
        if u is None: u = t.cross(Vector((0, 1, 0)) if abs(t.y) < .9 else Vector((1, 0, 0)))
        u = (u - t * u.dot(t)).normalized(); v = t.cross(u)
        V.extend((p + (u * math.cos(a) + v * math.sin(a)) * radii[i])[:] for a in (k * TAU / seg for k in range(seg)))
    b.raw(m, V, [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k) for i in range(n - 1) for k in range(seg)] + [list(range((n - 1) * seg, n * seg))])
def _wander(rnd, p, d, L, n, up=0., turn=.2):
    """Points along something that grows from p towards d: it wanders a little, and turns up to the light."""
    pts = [Vector(p)]; d = Vector(d).normalized()
    for i in range(n):
        d = (d + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * turn + Vector((0, 0, up))).normalized(); pts.append(pts[-1] + d * (L / n))
    return pts
def _along(pts, f):
    f = max(0., min(.9999, f)) * (len(pts) - 1); i = int(f); return pts[i].lerp(pts[i + 1], f - i), (pts[i + 1] - pts[i]).normalized()
def _side(rnd, d, lift=.2, fwd=.55):
    """A direction off to one side of d, tipped forward along it and up."""
    a = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))); s = a - d * a.dot(d)
    if s.length < 1e-3: s = Vector((1, 0, 0))
    return (s.normalized() + d * fwd + Vector((0, 0, lift))).normalized()
def leaves(b, rnd, mats, pts, n, size=1., spread=.8, wide=.34, droop=.35, f0=0., ctr=None, clump=0, tri=False):
    """Leaves about a twig: each one a blade folded along its middle, set off a little way from the wood. With `ctr` (the middle of the
    crown) they grow as leaves do, pointing outwards with their faces to the sky and their tips hanging; without it they lie any way.
    `clump` gathers them into bunches of that many, as blossom is."""
    Z = Vector((0, 0, 1)); c = None
    for i in range(n):
        if clump and i % clump == 0: p, d = _along(pts, f0 + (1 - f0) * rnd.random()); c = p + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * spread * .7
        if clump: p = c; o = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized(); q = p + o * rnd.uniform(0, spread * .34)
        else: p, d = _along(pts, f0 + (1 - f0) * rnd.random())
        if not clump and ctr is not None: o = ((p - ctr).normalized() * .8 + Vector((rnd.gauss(0, .5), rnd.gauss(0, .5), rnd.gauss(0, .35) - droop)) + d * .3).normalized()
        elif not clump: o = (Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1) - droop)) + d * .4).normalized()
        s = o.cross(Z) if (ctr is not None and not clump) else o.cross(Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))))
        if s.length < 1e-3: continue
        s.normalize(); up = s.cross(o)
        if ctr is not None and not clump: a = rnd.gauss(0, .45); s, up = s * math.cos(a) + up * math.sin(a), up * math.cos(a) - s * math.sin(a)
        L = size * rnd.uniform(.7, 1.25); w = L * wide
        if not clump: q = p + o * rnd.uniform(.05, spread) + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * spread * .3
        mid = q + o * L * .4 + up * w * .3; tip = q + o * L - up * L * .12
        if tri: b.raw(rnd.choice(mats), [(q + s * w * 1.25)[:], tip[:], (q - s * w * 1.25)[:]], [(0, 1, 2)])
        else: b.raw(rnd.choice(mats), [q[:], (mid + s * w)[:], tip[:], (mid - s * w)[:]], [(0, 1, 2), (0, 2, 3)])
def lobe(b, rnd, mats, c, R, n, L):
    """A mass of foliage seen from far off: leaves laid over one another all round it like the scales of a cone, tips outwards and down."""
    Z = Vector((0, 0, 1)); c = Vector(c)
    for _ in range(n):
        v = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1) + .25)).normalized()
        if v.z < -.7: continue
        t = v * v.z - Z; t = t.normalized() if t.length > .05 else Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0)).normalized()
        o = (t * .75 + v * .5 + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * .35).normalized(); sd = o.cross(v)
        if sd.length < 1e-3: continue
        sd.normalize(); l = L * rnd.uniform(.8, 1.25); w = l * .38; p = c + v * R * rnd.uniform(.78, 1.05); q = p - o * l * .4
        b.raw(rnd.choice(mats), [q[:], (p + sd * w + v * w * .3)[:], (p + o * l * .6)[:], (p - sd * w + v * w * .3)[:]], [(0, 1, 2), (0, 2, 3)])
def tree3(b, rnd, h=26., leaf=('#4c8a36', '#5a9a3e', '#437a33'), bark='#5b4a3c', kind='leafy', dens=1., size=1., snow=None, lb=None, spread=1., fine=True, extra=None, lod=None):
    """A tree where the builder stands: a trunk with its roots showing, boughs that fork and turn up, twigs, and a leaf (or a bunch of
    petals) for every place one would grow. kind: 'leafy', 'blossom' (petals in `leaf`, a few young leaves in `extra`) or 'bare'.
    `snow` is a material to lay along the top of the boughs; `lb` another builder for the leaves, if they are to be an object of their own.
    `lod` is how closely it will be looked at: 2 from beside it, 1 from across a park, 0 from the air (fewer, larger leaves about a dark heart)."""
    lod = (2 if fine else 1) if lod is None else lod; lite = lod == 0
    lb = lb or b; bk = M('bark', bark); LM = [lf(c) for c in leaf]; r0 = h * .034; twigs = []; ctr = Vector((0, 0, h * .6)); ends = []
    tp = _wander(rnd, (0, 0, -.6), (rnd.uniform(-.1, .1), rnd.uniform(-.06, .06), 1), h * rnd.uniform(.33, .4) + .6, 6, up=.3, turn=.06)
    limb(b, bk, tp, [r0 * (1 + 1.2 * math.exp(-i * 1.5)) * (1 - .28 * i / 6) for i in range(7)], (5, 7, 10)[lod])
    for k in range(0 if lite else 5):
        a = k * TAU / 5 + rnd.uniform(-.3, .3); c, s = math.cos(a) * r0, math.sin(a) * r0; limb(b, bk, [(c * .8, s * .8, r0 * 1.9), (c * 2., s * 2., .3), (c * 3.5, s * 3.5, -.6)], [r0 * .55, r0 * .45, r0 * .2], 5)
    nb = 3 if lite else rnd.randint(4, 5); a0 = rnd.uniform(0, TAU); n = 4 if lite else 7; ns = 3 if lite else 6; nt = (0, 2, 4)[lod]
    for k in range(nb + 1):
        lead = k == nb; a = a0 + k * TAU / nb + rnd.uniform(-.35, .35); el = rnd.uniform(1.15, 1.4) if lead else rnd.uniform(.42, .85)
        d = (math.cos(a) * math.cos(el) * spread, math.sin(a) * math.cos(el) * spread, math.sin(el)); L = h * (rnd.uniform(.5, .58) if lead else rnd.uniform(.38, .47))
        bp = _wander(rnd, tp[-1] if lead else tp[-2].lerp(tp[-1], rnd.uniform(.2, 1.)), d, L, n, up=.1, turn=.13); rb = r0 * (.66 if lead else rnd.uniform(.5, .62)); br = [rb * (1 - .8 * i / n) for i in range(n + 1)]; limb(b, bk, bp, br, (4, 6, 7)[lod]); ends.append(bp[-1]); ends.append(bp[-2].lerp(ctr, .35))
        if snow: limb(b, snow, [p + Vector((0, 0, r * .62)) for p, r in zip(bp[1:], br[1:])], [r * .9 for r in br[1:]], 5)
        for j in range(ns):
            f = .28 + .72 * j / (ns - 1); p, dd = _along(bp, f); r = rb * (1 - .8 * f); end = j == ns - 1; m = 2 if lite else 4
            sp = _wander(rnd, p, dd if end else _side(rnd, dd, .25), h * (.1 if end else rnd.uniform(.17, .24) * (1.15 - .45 * f)), m, up=.12, turn=.18); rs = max(.1 if h > 15 else h * .006, min(r * .7, h * .008)); sr = [rs * (1 - .6 * i / m) for i in range(m + 1)]; limb(b, bk, sp, sr, (3, 4, 5)[lod])
            if snow and j % 2 == 0: limb(b, snow, [q + Vector((0, 0, rr * .6)) for q, rr in zip(sp, sr)], [rr * 1.05 for rr in sr], 4)
            twigs.append((sp, .35))
            for q in range(nt):
                p2, d2 = _along(sp, .25 + .75 * (q + rnd.random()) / nt); tw = _wander(rnd, p2, _side(rnd, d2, .15), h * rnd.uniform(.07, .11) * (1.5 if lite else 1), 2 if lite else 3, up=.08, turn=.25); tr = max(.07 if h > 15 else h * .004, rs * .42); limb(b, bk, tw, [tr, tr * .85, tr * .7, tr * .45][:len(tw)], 4 if kind == 'bare' else 3); twigs.append((tw, 0.))
                if kind == 'bare' and not lite:
                    for e in range(2): p3, d3 = _along(tw, rnd.uniform(.3, .9)); t3 = _wander(rnd, p3, _side(rnd, d3, .1), h * rnd.uniform(.035, .06), 2, turn=.2); limb(b, bk, t3, [tr * .6, tr * .5, tr * .3], 3)
                    if snow and rnd.random() < .5: e_ = tw[-1]; b.ball(snow, e_.x, e_.y, e_.z + .1, h * rnd.uniform(.012, .02), .6, sub=1)
    big = 1.
    if lite and kind != 'bare':
        lb.ball(lf(shade(leaf[0], .7)), 0, 0, h * .62, h * .17, .9, sub=1)
        for c in ends: lobe(lb, rnd, LM, c + Vector((0, 0, h * .02)), h * rnd.uniform(.15, .2), round(30 * dens), h * (.15 if kind == 'leafy' else .12))
        return twigs
    if kind == 'leafy':
        for tw, f0 in twigs: leaves(lb, rnd, LM, tw, round((17, 10, 14)[lod] * dens), h * .047 * size * big, h * .034 * big, f0=f0, ctr=ctr, tri=lite)
    elif kind == 'blossom':
        EM = [lf(c) for c in (extra or ())]
        for tw, f0 in twigs:
            leaves(lb, rnd, LM, tw, round((24, 21, 28)[lod] * dens), h * .027 * size * big, h * .034 * big, wide=.5, f0=f0, clump=7, tri=lite)
            if EM and rnd.random() < .6: leaves(lb, rnd, EM, tw, 2, h * .032 * size * big, h * .02, f0=f0, ctr=ctr)
    return twigs
def inst(ob, name, loc, rz=0., s=1., sz=1., anim=None):
    """The same model again somewhere else, turned and scaled: it costs the file a line rather than a tree."""
    o = bpy.data.objects.new(name, ob.data); o.location = loc; o.rotation_euler = (0, 0, rz); o.scale = (s, s, s * sz); scene.collection.objects.link(o)
    if anim: ANIMS[name] = anim
    return o
def blades(b, rnd, mats, x, y, z, n=7, h=1.2, r=.5):
    """A tuft of grass: a few blades, each leaning its own way."""
    for _ in range(n):
        a = rnd.uniform(0, TAU); d = rnd.uniform(0, r); px, py = x + math.cos(a) * d, y + math.sin(a) * d; ha = h * rnd.uniform(.55, 1.2); la = rnd.uniform(0, TAU); ln = ha * rnd.uniform(.1, .5); w = .085 * h + .035; wa = rnd.uniform(0, TAU)
        b.raw(rnd.choice(mats), [(px - math.cos(wa) * w, py - math.sin(wa) * w, z - .1), (px + math.cos(wa) * w, py + math.sin(wa) * w, z - .1), (px + math.cos(la) * ln, py + math.sin(la) * ln, z + ha)], [(0, 1, 2)])
def shrub(b, rnd, r=3., leaf=('#4f8a40', '#5f9a4a', '#437a3a'), flower=None, bark='#5b4a3c', dens=1., stems=9, size=1., twigs=3, lite=False):
    """A bush where the builder stands: stems from one root, their twigs, and all their leaves (and flowers at the ends, if a colour is given)."""
    bk = M('bark', bark); LM = [lf(c) for c in leaf]; FM = [lf(c) for c in flower] if flower else None; CT = Vector((0, 0, r * .25))
    if lite:
        b.ball(lf(shade(leaf[0], .72)), 0, 0, r * .36, r * .5, .8, sub=1); lobe(b, rnd, LM, (0, 0, r * .36), r * .7, 46, r * .5)
        if FM: lobe(b, rnd, FM, (0, 0, r * .42), r * .78, 12, r * .26)
        return
    for k in range(stems):
        a = k * TAU / stems + rnd.uniform(-.3, .3); el = rnd.uniform(.45, 1.35); st = _wander(rnd, (0, 0, -.2), (math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el)), r * rnd.uniform(.75, 1.1), 4, up=.1, turn=.2)
        limb(b, bk, st, [r * .05, r * .042, r * .034, r * .024, r * .014], 4); leaves(b, rnd, LM, st, round(30 * dens), r * .2 * size, r * .3, f0=.2, ctr=CT, tri=lite)
        for q in range(twigs):
            p2, d2 = _along(st, rnd.uniform(.4, .95)); tw = _wander(rnd, p2, _side(rnd, d2, .2), r * .45, 2, turn=.25); limb(b, bk, tw, [r * .024, r * .018, r * .01], 3); leaves(b, rnd, LM, tw, round(22 * dens), r * .2 * size, r * .26, ctr=CT, tri=lite)
            if FM: leaves(b, rnd, FM, tw, 10 if size <= 1 else 5, r * .1 * size, r * .2, wide=.5, f0=.55, clump=5, tri=lite)
