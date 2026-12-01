"""Turns the Blender model of the map into what the web page loads: world.json (the geometry, as glTF) and world-data.js
(where the places are and the roads between them). Run with a Python that has Blender's `bpy` and `numpy`:

    python gallery/world/export_world.py

It reads physical/a-map-of-us.blend and keeps the places from it. The printed board itself is only used as a
stencil: from it the script works out where the land, the beach and the roads are, and sculpts a landscape in its
place, with hills, a sloping shore and trees. It adds the jail, a lighthouse, houses and glass in the windows, and
writes both files next to this script."""
import json, math, os, random
import numpy as np
import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'physical', 'a-map-of-us.blend')
TOP, SEA = 5.6, 3.0                                   # ground level and sea level in the model, in millimetres

bpy.ops.wm.open_mainfile(filepath=SRC)
for s in list(bpy.data.scenes):
    if s.name != 'The game, set up': bpy.data.scenes.remove(s)
scene = bpy.data.scenes['The game, set up']
for o in list(scene.objects):
    if o.type != 'MESH' or o.name in ('table', 'figure_jana', 'figure_friend'): bpy.data.objects.remove(o, do_unlink=True)

def mat(name, hexcol=None):
    m = bpy.data.materials.get(name)
    if m or hexcol is None: return m
    m = bpy.data.materials.new(name); h = hexcol.lstrip('#'); rgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in rgb]; m.diffuse_color = (*lin, 1); m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF'); b.inputs['Base Color'].default_value = (*lin, 1); b.inputs['Roughness'].default_value = .6
    return m

# ---------------------------------------------------------------- the printed board, kept only to ask where the land, the sand and the roads are
tiles = [o for o in scene.objects if o.name.startswith('board_tile')]
ground = []                                            # (BVH, per-face material names) for asking "what is here?"
for o in tiles:
    names = [m.name for m in o.data.materials]
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if names[f.material_index] in ('sea', 'cream')], context='FACES')
    bm.to_mesh(o.data); bm.free(); o.data.update()
    me = o.data; ground.append((BVHTree.FromPolygons([v.co for v in me.vertices], [p.vertices[:] for p in me.polygons]), [names[p.material_index] for p in me.polygons]))

def what(x, y):
    """The material and height of the topmost thing at a point on the board."""
    best = (None, -1)
    for bvh, names in ground:
        loc, _, idx, _ = bvh.ray_cast(Vector((x, y, 100)), Vector((0, 0, -1)))
        if loc is not None and loc.z > best[1]: best = (names[idx], loc.z)
    return best

pos = {o.name[6:]: (o.matrix_world.translation.x, o.matrix_world.translation.y) for o in scene.objects if o.name.startswith('place_') and o.name.count('_') == 1}

# ---------------------------------------------------------------- the jail, beside the road from Central Park to Table for two
def curve(p, q, bend, n=18):
    mx, my = (p[0] + q[0]) / 2 + (q[1] - p[1]) * bend, (p[1] + q[1]) / 2 - (q[0] - p[0]) * bend
    return [((1 - t) ** 2 * p[0] + 2 * t * (1 - t) * mx + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * my + t * t * q[1]) for t in [i / (n - 1) for i in range(n)]]

gt = curve(pos['garden'], pos['table'], .08, 41)
def clear(x, y, r):
    return all(what(x + math.cos(a) * rr, y + math.sin(a) * rr)[0] in ('grass', 'road') for rr in (0, r * .5, r) for a in [i * math.pi / 6 for i in range(12)])
jail = None
for i in list(range(20, 34)) + list(range(19, 8, -1)):
    (x0, y0), (x1, y1) = gt[i - 1], gt[i + 1]; tx, ty = x1 - x0, y1 - y0; n = math.hypot(tx, ty); nx, ny = -ty / n, tx / n
    for side in (1, -1):
        cx, cy = gt[i][0] - side * abs(nx) * 19 * (1 if nx > 0 else -1), gt[i][1] - side * ny * 19 * (1 if nx > 0 else -1)
        if clear(cx, cy, 12) and all(math.hypot(cx - p[0], cy - p[1]) > 30 for p in pos.values()): jail = (cx, cy, i); break
    if jail: break
assert jail, 'no room for the jail'
jx, jy, ji = jail; junction = gt[ji]; pos['jail'] = (jx, jy)

# ---------------------------------------------------------------- the landscape
STEP, PAD = 1.6, 24.0
gx = np.arange(-PAD, 440 + PAD + .01, STEP); gy = np.arange(-PAD, 220 + PAD + .01, STEP); NX, NY = len(gx), len(gy)
grass = np.zeros((NY, NX), bool); roadm = np.zeros((NY, NX), bool)
for j, y in enumerate(gy):
    if not 0 <= y <= 220: continue
    for i, x in enumerate(gx):
        if 0 <= x <= 440:
            m = what(x, y)[0]
            if m and m not in ('sand', 'wood'): grass[j, i] = True; roadm[j, i] = m == 'road'
XX, YY = np.meshgrid(gx, gy)
_t = np.clip(((XX - jx) * (junction[0] - jx) + (YY - jy) * (junction[1] - jy)) / ((junction[0] - jx) ** 2 + (junction[1] - jy) ** 2), 0, 1)
roadm |= (np.hypot(XX - jx - _t * (junction[0] - jx), YY - jy - _t * (junction[1] - jy)) < 3.3) | (np.hypot(XX - jx, YY - jy) < 10.5)
def nearest(points):
    """For every grid point, the distance to the nearest of some points."""
    P = np.stack([XX.ravel(), YY.ravel()], 1); out = np.empty(len(P))
    for a in range(0, len(P), 4000):
        d = np.full(min(4000, len(P) - a), 1e18)
        for k in range(0, len(points), 2000): q = points[k:k + 2000]; d = np.minimum(d, ((P[a:a + 4000, None, 0] - q[None, :, 0]) ** 2 + (P[a:a + 4000, None, 1] - q[None, :, 1]) ** 2).min(1))
        out[a:a + 4000] = np.sqrt(d)
    return out.reshape(NY, NX)
edge = lambda m: m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1))
pts = lambda m: np.stack([XX[m], YY[m]], 1)
shore = np.where(grass, nearest(pts(edge(~grass))), -nearest(pts(edge(grass))))          # millimetres inland (+) or out to sea (-)
toroad = nearest(np.concatenate([pts(roadm)[::2], np.array(list(pos.values()))]))
for _ in range(4): shore = (shore * 2 + np.roll(shore, 1, 0) + np.roll(shore, -1, 0) + np.roll(shore, 1, 1) + np.roll(shore, -1, 1)) / 6   # round off the stencil's corners
sstep = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
rng = np.random.RandomState(5)
def smooth_noise(cells):
    c = rng.rand(int(NY * STEP / cells) + 3, int(NX * STEP / cells) + 3); fy, fx = YY / cells - gy[0] / cells, XX / cells - gx[0] / cells; iy, ix = fy.astype(int), fx.astype(int); ty, tx = sstep(0, 1, fy - iy), sstep(0, 1, fx - ix)
    return (c[iy, ix] * (1 - tx) + c[iy, ix + 1] * tx) * (1 - ty) + (c[iy + 1, ix] * (1 - tx) + c[iy + 1, ix + 1] * tx) * ty
hills = sstep(11, 28, toroad) * sstep(6, 20, shore) * (smooth_noise(46) * .7 + smooth_noise(19) * .3) ** 1.3 * 20
ZZ = (SEA - 6.5) + (TOP - (SEA - 6.5)) * sstep(-15, 3, shore) + hills
def blur(a, n=1):
    for _ in range(n): a = (a + np.roll(a, 1, 0) + np.roll(a, -1, 0) + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 5
    return a
lin = lambda h: np.array([((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) / 255 > .04045 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5)])
mixc = lambda a, b, t: a + (b - a) * t[..., None]
patch, fine = smooth_noise(28), smooth_noise(7)
col = mixc(np.broadcast_to(lin('#74bd58'), (NY, NX, 3)).copy(), lin('#9ccf66'), patch * .8); col = mixc(col, lin('#5fa64e'), fine * .45); col = mixc(col, lin('#b9d77c'), sstep(3, 12, hills) * .55)
sandc = mixc(np.broadcast_to(lin('#f5e4b6'), (NY, NX, 3)).copy(), lin('#dcc890'), sstep(4.4, 3.5, ZZ)); sandc = mixc(sandc, lin('#1f6a94'), sstep(3.5, -2.0, ZZ) ** .8)
col = mixc(sandc, col, sstep(4.8, 5.45, ZZ)); col = mixc(col, lin('#ecdcb4') * (.93 + .1 * fine[..., None]), np.clip(blur(roadm.astype(float), 2) * 1.5, 0, 1) * sstep(4.9, 5.4, ZZ)); col = mixc(col, lin('#ffffff'), np.exp(-((ZZ - 3.66) / .2) ** 2) * .55)
me = bpy.data.meshes.new('land'); idx = lambda j, i: j * NX + i
me.from_pydata(np.stack([XX.ravel(), YY.ravel(), ZZ.ravel()], 1).tolist(), [], [(idx(j, i), idx(j, i + 1), idx(j + 1, i + 1), idx(j + 1, i)) for j in range(NY - 1) for i in range(NX - 1)])
ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.concatenate([col.reshape(-1, 3), np.ones((NX * NY, 1))], 1).ravel()); me.color_attributes.active_color = ca; me.color_attributes.render_color_index = 0
me.materials.append(mat('land', '#ffffff')); scene.collection.objects.link(bpy.data.objects.new('land', me))
def height(x, y):
    fx, fy = (x - gx[0]) / STEP, (y - gy[0]) / STEP; i, j = min(NX - 2, max(0, int(fx))), min(NY - 2, max(0, int(fy))); tx, ty = fx - i, fy - j
    return (ZZ[j, i] * (1 - tx) + ZZ[j, i + 1] * tx) * (1 - ty) + (ZZ[j + 1, i] * (1 - tx) + ZZ[j + 1, i + 1] * tx) * ty
at = lambda grid, x, y: grid[min(NY - 1, max(0, round((y - gy[0]) / STEP))), min(NX - 1, max(0, round((x - gx[0]) / STEP)))]

# ---------------------------------------------------------------- small builders
class Build:
    def __init__(self): self.bm = bmesh.new(); self.mats = []
    def slot(self, m):
        if m not in self.mats: self.mats.append(m)
        return self.mats.index(m)
    def _add(self, geom, m, matrix):
        bmesh.ops.transform(self.bm, matrix=matrix, verts=geom); i = self.slot(m)
        for f in {f for v in geom for f in v.link_faces}: f.material_index = i
    def box(self, m, x, y, z, w, d, h, rot=0):
        g = bmesh.ops.create_cube(self.bm, size=1)['verts']
        self._add(g, m, Matrix.Translation((x, y, z + h / 2)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Diagonal((w, d, h, 1)))
    def cyl(self, m, x, y, z, r, h, r2=None, seg=16):
        g = bmesh.ops.create_cone(self.bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)['verts']
        self._add(g, m, Matrix.Translation((x, y, z + h / 2)))
    def ball(self, m, x, y, z, r, sz=1, sub=2, sx=1):
        g = bmesh.ops.create_icosphere(self.bm, subdivisions=sub, radius=r)['verts']
        self._add(g, m, Matrix.Translation((x, y, z)) @ Matrix.Diagonal((sx, 1, sz, 1)))
    def roof(self, m, x, y, z, w, d, h, rot=0):
        """A gable roof, ridge along the building's depth."""
        v = [self.bm.verts.new(p) for p in ((-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (0, -d / 2, h), (-w / 2, d / 2, 0), (w / 2, d / 2, 0), (0, d / 2, h))]
        for idx in ((0, 1, 2), (5, 4, 3), (0, 2, 5, 3), (2, 1, 4, 5), (1, 0, 3, 4)): self.bm.faces.new([v[i] for i in idx])
        self._add(v, m, Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'))
    def done(self, name, loc=(0, 0, 0)):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces); me = bpy.data.meshes.new(name); self.bm.to_mesh(me); self.bm.free()
        for m in self.mats: me.materials.append(mat(m))
        ob = bpy.data.objects.new(name, me); ob.location = loc; scene.collection.objects.link(ob); return ob

for name, col in (('leafA', '#5fa052'), ('leafB', '#4a8a48'), ('leafC', '#86bd5c'), ('blossom', '#f4b0c8'), ('autumn', '#e2a244'), ('pine', '#2f6a4a'), ('trunk', '#7a5a3c'), ('pane', '#a8d0e0'), ('frame', '#fbf6ea'), ('land', '#ffffff'),
                  ('jailwall', '#8f9a94'), ('jaildark', '#4c5651'), ('lamp', '#ffe9a6'), ('rock', '#7d8a90'), ('wall2', '#f6ecd4'), ('wall3', '#efd9c0'), ('roofblue', '#5a6a9c'), ('roofteal', '#2f8a8c'),
                  ('roofgold', '#e2a53a'), ('police', '#3c5af0'), ('window', '#ffe9a6')): mat(name, col)

# ---------------------------------------------------------------- the jail itself
b = Build()
b.box('jailwall', 0, 1, 0, 24, 15, 20); b.box('jaildark', 0, 1, 20, 26, 17, 2.2)
for i in range(5): b.box('jaildark', -10.8 + i * 5.4, -6.4, 22.2, 3, 2.2, 2.6); b.box('jaildark', -10.8 + i * 5.4, 8.4, 22.2, 3, 2.2, 2.6)
b.box('navy', -5, -6.6, 8, 9, .5, 7.6)                                                   # a barred window
for i in range(4): b.box('jaildark', -8.4 + i * 2.3, -6.9, 8, .9, .5, 7.6)
b.box('jaildark', 6, -6.6, 0, 6.6, .5, 12); b.cyl('gold', 4.2, -7, 6, .6, .6, seg=10)    # the door
b.cyl('jaildark', -9, 4, 22.2, .8, 6, seg=10); b.ball('police', -9, 4, 29.4, 1.9)         # the light on the roof
b.box('wood', 0, -8.6, 13.5, 13, .5, 3.4)                                                 # a sign over the door
b.done('place_jail', (jx, jy, TOP))

# ---------------------------------------------------------------- a lighthouse on a rock in the channel
lx, ly = 306.0, 202.0
b = Build(); b.ball('rock', 0, 0, .4, 8.5, .42); b.ball('rock', -5, 2.5, .2, 4.5, .5); b.ball('rock', 5.5, -2, .2, 3.6, .5)
b.cyl('white', 0, 0, 2.6, 3.9, 21, r2=2.7, seg=20); b.cyl('red', 0, 0, 6.4, 3.75, 3.6, r2=3.55, seg=20); b.cyl('red', 0, 0, 14.6, 3.25, 3.6, r2=3.05, seg=20)
b.cyl('black', 0, 0, 23.6, 3.8, 1, seg=20); b.cyl('lamp', 0, 0, 24.6, 2.3, 3.6, seg=12); b.cyl('red', 0, 0, 28.2, 3.2, 3.4, r2=.2, seg=20)
b.done('deco_lighthouse', (lx, ly, SEA))

# ---------------------------------------------------------------- little houses wherever there is room
random.seed(12); b = Build(); houses = []; tries = 0
while len(houses) < 34 and tries < 9000:
    tries += 1; x, y = random.uniform(14, 426), random.uniform(14, 206); w, d, h = random.uniform(6.5, 9.5), random.uniform(6, 8), random.uniform(5, 7.5)
    hs = [height(x + dx, y + dy) for dx in (-5, 0, 5) for dy in (-4, 0, 4)]
    if at(shore, x, y) < 9 or at(toroad, x, y) < 9 or max(hs) - min(hs) > .7 or any(math.hypot(x - p[0], y - p[1]) < 27 for p in pos.values()) or any(math.hypot(x - q[0], y - q[1]) < 15 for q in houses): continue
    houses.append((x, y)); z = min(hs) - .1; rot = random.choice((0, 0, math.pi / 2)) + random.uniform(-.12, .12); wall = random.choice(('wall2', 'wall3', 'cream', 'white'))
    b.box(wall, x, y, z, w, d, h + .2, rot); b.roof(random.choice(('red', 'roofblue', 'roofteal', 'roofgold', 'rust')), x, y, z + h + .2, w + 1.6, d + 1.2, h * .62, rot)
    c, s = math.cos(rot), math.sin(rot); b.box('wood', x + s * (d / 2), y - c * (d / 2), z, 1.7, .4, 3.4, rot)
    for sx in (-1, 1): b.box('window', x + c * sx * w * .28 + s * (d / 2 + .05), y + s * sx * w * .28 - c * (d / 2 + .05), z + h * .5, 1.5, .3, 1.5, rot)
    if random.random() < .45: b.box('brick', x + c * w * .25, y + s * w * .25, z + h, 1.4, 1.4, h * .62 + 1.6, rot)
b.done('deco_houses')

# ---------------------------------------------------------------- trees in groves, bushes, flowers, and rocks along the shore
random.seed(7); b = Build(); trees = []
def free(x, y, gap, inland=6, road=5.5):
    return 4 < x < 436 and 4 < y < 216 and at(shore, x, y) > inland and at(toroad, x, y) > road and all(math.hypot(x - p[0], y - p[1]) > 25 for p in pos.values()) and all(math.hypot(x - q[0], y - q[1]) > 8.5 for q in houses) and all(math.hypot(x - q[0], y - q[1]) > gap for q in trees)
def tree(x, y, s, kind):
    z = height(x, y) - .2
    if kind == 'pine':
        b.cyl('trunk', x, y, z, .6 * s, 2.2 * s, seg=7)
        for k in range(3): b.cyl('pine', x, y, z + (1.6 + k * 2.1) * s, (2.7 - k * .65) * s, 3.2 * s, r2=.1, seg=9)
        return
    b.cyl('trunk', x, y, z, .75 * s, 3.6 * s, r2=.5 * s, seg=7); b.ball(kind, x, y, z + 5 * s, 2.7 * s, .9)
    for k in range(random.choice((2, 3, 3))): a = random.uniform(0, 6.28); r = random.uniform(1.3, 1.9) * s; b.ball(kind, x + math.cos(a) * r, y + math.sin(a) * r, z + random.uniform(3.9, 5.3) * s, random.uniform(1.6, 2.1) * s, .88)
groves = 0
while groves < 400 and len(trees) < 120:
    groves += 1; cx, cy = random.uniform(8, 432), random.uniform(8, 212); kind = random.choice(('leafA', 'leafA', 'leafB', 'leafB', 'leafC', 'pine', 'blossom', 'autumn'))
    for k in range(random.choice((1, 2, 3, 4, 5))):
        x, y = cx + random.uniform(-9, 9), cy + random.uniform(-9, 9)
        if free(x, y, 5.2) and len(trees) < 120: trees.append((x, y)); tree(x, y, random.uniform(.8, 1.25), kind if random.random() < .8 else random.choice(('leafA', 'leafB', 'leafC')))
for _ in range(300):                                                                       # bushes and little drifts of flowers
    x, y = random.uniform(8, 432), random.uniform(8, 212)
    if not free(x, y, 3.4, inland=4, road=4.2): continue
    z = height(x, y)
    if random.random() < .4: b.ball(random.choice(('leafB', 'leafC', 'leafA')), x, y, z + .5, random.uniform(1.1, 1.7), .75, sub=1); b.ball('leafB', x + 1.2, y + .5, z + .3, 1, .75, sub=1)
    else:
        f = random.choice(('blossom', 'yellow', 'white', 'blossom'))
        for k in range(4): b.ball(f, x + random.uniform(-1.8, 1.8), y + random.uniform(-1.8, 1.8), z + .25, .42, .8, sub=1)
n = 0
while n < 34:                                                                              # rocks where the beach meets the water
    x, y = random.uniform(6, 434), random.uniform(6, 214)
    if -3.5 < at(shore, x, y) < 1.5 and all(math.hypot(x - p[0], y - p[1]) > 22 for p in pos.values()): n += 1; r = random.uniform(1, 2.4); b.ball('rock', x, y, height(x, y) + r * .2, r, .6, sub=1, sx=random.uniform(.8, 1.4))
b.done('deco_plants')

# ---------------------------------------------------------------- the pier, on posts
dock = (8 + 424 * .663, 220 - (8 + 204 * .461)); b = Build(); b.box('wood', dock[0] + 4.5, dock[1], TOP - 1.4, 23, 7, .8)
for i in range(8): b.box('trunk', dock[0] - 6 + i * 3, dock[1], TOP - .62, .25, 7, .06)
for dx in (-4, 4, 12, 15.5):
    for dy in (-3, 3): b.cyl('trunk', dock[0] + dx, dock[1] + dy, SEA - 4, .6, TOP - SEA + 4.6, seg=8)
b.done('deco_pier')

# ---------------------------------------------------------------- glass in the windows of the places: (x, wall front y, bottom z, width, height) from each place's own centre
PANES = {'frontdoor': [(-7.5, -9, 15, 5, 6.5), (7.5, -9, 15, 5, 6.5), (-7.5, -9, 24.5, 5, 6.5), (7.5, -9, 24.5, 5, 6.5), (0, -9, 24.5, 5, 6.5)], 'rooftop': [(x, -9, z, 4, 5) for x in (-6, 0, 6) for z in (6, 14, 21)],
         'kitchen': [(-8, -11, 6, 5, 5), (8, -11, 6, 5, 5)], 'chai': [(-5.5, -10, 4, 11, 7)], 'table': [(-5.5, .5, 3.2, 9, 6)], 'dumplings': [(-6, .9, 4, 9, 5.5)], 'bar': [(-5.5, -9, 4, 10, 6)], 'bahamas': [(-9.5, -1, 5.5, 4, 4)]}
for pid, wins in PANES.items():
    b = Build()
    for x, fy, z, w, h in wins:
        b.box('pane', x, fy + .58, z, w, .2, h); b.box('frame', x, fy + .42, z, .34, .12, h); b.box('frame', x, fy + .42, z + h / 2 - .17, w, .12, .34)
        if w > 8: b.box('frame', x - w / 4, fy + .42, z, .3, .12, h); b.box('frame', x + w / 4, fy + .42, z, .3, .12, h)
    b.done(f'place_{pid}_panes', (pos[pid][0], pos[pid][1], TOP))

# ---------------------------------------------------------------- roads, the pier and the boat's two crossings, for the page to walk along
EDGES = ('frontdoor-kitchen kitchen-chai road-rooftop rooftop-garden garden-un medal-city city-table table-dumplings frontdoor-rooftop kitchen-garden rooftop-city un-dumplings '
         'road-medal frontdoor-road chai-booth booth-un chai-tarot tarot-garden tarot-un bar-table bar-un garden-bar').split()
r2 = lambda pts: [[round(x, 2), round(y, 2)] for x, y in pts]
edges = []
for e in EDGES:
    a, c = e.split('-'); pts = curve(pos[a], pos[c], .08); on = [what(x, y)[0] == 'road' for x, y in pts[3:-3]]
    assert sum(on) >= len(on) * .7, f'the road {e} is not where the model has it ({sum(on)}/{len(on)})'
    edges.append({'a': a, 'b': c, 'pts': r2(pts)})
edges.append({'a': 'garden', 'b': 'jx', 'pts': r2(gt[:ji + 1])}); edges.append({'a': 'jx', 'b': 'table', 'pts': r2(gt[ji:])}); edges.append({'a': 'jail', 'b': 'jx', 'pts': r2([(jx, jy), junction])})
start = (dock[0] + 18, dock[1]); rest = (dock[0] + 27, dock[1]); pier = (dock[0] + 13, dock[1])
edges.append({'a': 'un', 'b': 'pier', 'pts': r2([pos['un'], (dock[0] - 6, dock[1]), pier])})
sea = {}
for name, (cx, rx, off, bend) in {'bahamas': (8 + 424 * .865, 424 * .11, -9, .04), 'mexico': (8 + 424 * .86, 424 * .115, 9, -.03)}.items():
    end = (cx - rx - 16, pos[name][1] + off); track = [rest] + curve(start, end, bend)[3:]
    shore_pt = None
    for i in range(1, 60):                                                                 # where the boat's line first meets the island
        x, y = end[0] + (pos[name][0] - end[0]) * i / 60, end[1] + (pos[name][1] - end[1]) * i / 60
        if height(x, y) > SEA + 1.4: shore_pt = (x + 1.5, y); break
    sea[name] = {'track': r2(track), 'shore': [round(shore_pt[0], 2), round(shore_pt[1], 2)]}
for o in tiles: bpy.data.objects.remove(o, do_unlink=True)                                # the stencil has done its work
data = {'top': TOP, 'sea': SEA, 'size': [440, 220], 'places': {k: [round(v[0], 2), round(v[1], 2)] for k, v in pos.items()}, 'nodes': {'jx': r2([junction])[0], 'pier': r2([pier])[0]},
        'edges': edges, 'rest': r2([rest])[0], 'crossings': sea, 'lighthouse': [lx, ly]}
with open(os.path.join(HERE, 'world-data.js'), 'w') as fh:
    fh.write('/* Written by export_world.py: where the places are and the roads between them, in the model\'s millimetres. */\nwindow.WORLD = ' + json.dumps(data, separators=(',', ':')) + ';\n')

# ---------------------------------------------------------------- write the model: smooth-shaded and without normals, so it is small (the page shades it flat)
for o in scene.objects:
    for p in o.data.polygons: p.use_smooth = True
tmp = os.path.join(HERE, '_tmp_world')
bpy.ops.export_scene.gltf(filepath=tmp + '.gltf', export_format='GLTF_SEPARATE', export_normals=False, export_texcoords=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_apply=False, export_yup=True, export_cameras=False, export_lights=False, export_animations=False)
# the page can only be served JSON, so the geometry goes inside the .gltf as base64 and the whole thing is saved as world.json
import base64
doc = json.load(open(tmp + '.gltf'))
for buf in doc['buffers']:
    raw = open(os.path.join(HERE, buf['uri']), 'rb').read(); os.remove(os.path.join(HERE, buf['uri'])); buf['uri'] = 'data:application/octet-stream;base64,' + base64.b64encode(raw).decode('ascii')
os.remove(tmp + '.gltf')
with open(os.path.join(HERE, 'world.json'), 'w') as fh: json.dump(doc, fh, separators=(',', ':'))
print('jail at', (round(jx, 1), round(jy, 1)), '·', len(houses), 'houses ·', len(scene.objects), 'objects ·', round(os.path.getsize(os.path.join(HERE, 'world.json')) / 1e6, 2), 'MB')
