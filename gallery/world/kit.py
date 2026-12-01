"""The handful of shapes everything on the map is modelled from, and the small props made out of them.

A material's name says how the page should paint it: 'brick_a85a44' is brick in that colour, 'glass_…' is a window that
lights up at night, 'bulb_…' twinkles, and so on (map3d.js reads the part before the underscore). Everything is in the
model's millimetres; the front of a place faces -y and z is up."""
import math, os, random
from contextlib import contextmanager
import bpy, bmesh
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
TAU, PI = math.tau, math.pi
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

def pot(b, x, y, z=0, r=1, col='#c8744a', plant='ball', leaf=LEAF, flower=None, s=1):
    with b.at(x, y, z, s=s):
        b.lathe(pl(col), 0, 0, 0, [(r * .62, 0), (r * .9, r * 1.2), (r, r * 1.2), (r, r * 1.45), (r * .82, r * 1.45)], 10)
        if plant == 'ball': b.ball(lf(leaf), 0, 0, r * 2.35, r * 1.15); b.ball(lf(shade(leaf, 1.25)), -r * .4, -r * .4, r * 2.8, r * .6, sub=1)
        elif plant == 'topiary': b.cyl(pk(WOODD), 0, 0, r * 1.3, r * .14, r * 2.2, seg=5); b.ball(lf(leaf), 0, 0, r * 3.9, r * 1.2); b.ball(lf(leaf), 0, 0, r * 2.3, r * .75, sub=1)
        elif plant == 'cone': b.lathe(lf(leaf), 0, 0, r * 1.3, [(r * .95, 0), (r * .7, r * 1.6), (r * .3, r * 3.2), (0, r * 4)], 8)
        elif plant == 'spiky':
            for i in range(7): a = i * TAU / 7; b.tube(lf(leaf), [(0, 0, r * 1.3), (math.cos(a) * r * .7, math.sin(a) * r * .7, r * 2.6), (math.cos(a) * r * 1.5, math.sin(a) * r * 1.5, r * 3)], r * .16, 4, joint=False)
        if flower:
            for i in range(5): a = i * TAU / 5 + .3; b.ball(pl(flower), math.cos(a) * r * .75, math.sin(a) * r * .75, r * (2.6 + (i % 2) * .5), r * .32, sub=1)

def tree(b, x, y, z, s=1, kind='round', leaf=LEAF, fruit=None, fine=True):
    with b.at(x, y, z, s=s, rz=random.uniform(0, TAU)):
        if kind == 'pine':
            b.cyl(pk('#7a5a3c'), 0, 0, 0, .6, 2.4, r2=.45, seg=7)
            for k in range(4): b.lathe(lf(leaf), 0, 0, 1.5 + k * 1.75, [(2.9 - k * .6, 0), (2.5 - k * .55, .5), (.5, 2.6), (0, 3)], 9)
            return
        if kind == 'cypress': b.cyl(pk('#7a5a3c'), 0, 0, 0, .4, 1.2, seg=6); b.lathe(lf(leaf), 0, 0, 1, [(.9, 0), (1.3, 1.5), (1.1, 4.5), (.5, 7.2), (0, 8.2)], 9); return
        bark = pk('#e8e2d2' if kind == 'birch' else '#7a5a3c')
        b.lathe(bark, 0, 0, 0, [(1.05, 0), (.72, .7), (.6, 2), (.5, 4.2)], 7)
        for a in (0.4, 2.6, 4.5): b.tube(bark, [(0, 0, 2.6), (math.cos(a) * 1.4, math.sin(a) * 1.4, 4.6)], .26, 5, joint=False)
        if kind == 'birch':
            for k in range(3): b.box(pl(INK), 0, -.5, 1 + k * .9, .5, .3, .14, rot=k)
        hi = lf(shade(leaf, 1.16)); b.ball(lf(leaf), 0, 0, 5.6, 2.9, .9)
        for k in range(5): a = k * TAU / 5 + random.uniform(-.3, .3); r = random.uniform(1.5, 2.1); b.ball(lf(leaf if k % 2 else shade(leaf, .9)), math.cos(a) * r, math.sin(a) * r, random.uniform(4.2, 5.6), random.uniform(1.6, 2.1), .88)
        b.ball(hi, -.9, -.9, 7, 1.5, .8); b.ball(hi, 1.2, -.6, 6.4, 1.1, .8)
        if fruit:
            for k in range(9): a = random.uniform(0, TAU); e = random.uniform(-.2, .9); b.ball(pl(fruit), math.cos(a) * math.cos(e) * 3.1, math.sin(a) * math.cos(e) * 3.1, 5.4 + math.sin(e) * 2.6, .34, sub=1)

def palm(b, x, y, z, h=10, lean=.25, rz=0, s=1, nuts=True):
    with b.at(x, y, z, rz=rz, s=s):
        pts = [(lean * h * (t ** 1.8), 0, h * t) for t in (i / 6 for i in range(7))]
        for i, (p, q) in enumerate(zip(pts, pts[1:])): b.tube(pk('#9a7a52' if i % 2 else '#8a6a44'), [p, q], .62 - i * .045, 7, joint=False); b.torus(pk('#7a5a3c'), q[0], 0, q[2], .6 - i * .045, .1, 7, 4)
        tx, tz = pts[-1][0], pts[-1][2]
        for i in range(8):
            a = i * TAU / 8 + .2; ca, sa = math.cos(a), math.sin(a); fr = [(tx + ca * r, sa * r, tz + .5 + up) for r, up in ((0, 0), (1.6, .9), (3.2, .7), (4.6, -.4), (5.6, -1.9))]
            for k, (p, q) in enumerate(zip(fr, fr[1:])):
                d = Vector(q) - Vector(p); L = d.length; mid = (Vector(p) + Vector(q)) / 2
                with b.at(mid.x, mid.y, mid.z, rz=a, ry=-math.atan2(d.z, math.hypot(d.x, d.y))): b.ball(lf(('#4a9a50', '#5fae54')[i % 2]), 0, 0, 0, L * .62, .12, sub=1, sy=(.95, 1.1, .9, .55)[k] / (L * .62))
        if nuts:
            for a in (0, 2.1, 4.2): b.ball(pl('#6b4428'), tx + math.cos(a) * .6, math.sin(a) * .6, tz - .1, .52, sub=1)

def bush(b, x, y, z, s=1, leaf='#4a8a48', flower=None):
    with b.at(x, y, z, s=s):
        b.ball(lf(leaf), 0, 0, .7, 1.5, .75); b.ball(lf(shade(leaf, 1.2)), 1.1, .3, .55, 1.05, .75); b.ball(lf(shade(leaf, .9)), -.9, .5, .5, .9, .75)
        if flower:
            for k in range(6): a = k * 1.05; b.ball(pl(flower), math.cos(a) * 1.1, math.sin(a) * .9 - .2, 1 + (k % 3) * .25, .26, sub=1)

def flowers(b, x, y, z, n=6, r=1.6, cols=(PINKH, YEL, WHITE, '#b98ae0')):
    for k in range(n):
        fx, fy = x + random.uniform(-r, r), y + random.uniform(-r, r); h = random.uniform(.7, 1.2)
        b.tube(lf('#4a8a48'), [(fx, fy, z), (fx, fy, z + h)], .07, 3, joint=False); b.ball(pl(random.choice(cols)), fx, fy, z + h, .3, .8, sub=1); b.ball(pl(YEL), fx, fy, z + h + .14, .12, sub=1)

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
