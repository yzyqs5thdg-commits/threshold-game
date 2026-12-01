"""Turns the Blender model of the map into what the web page loads: world.json (the geometry, as glTF) and world-data.js
(where the places are and the roads between them). Run with a Python that has Blender's `bpy`:

    python gallery/world/export_world.py

It reads physical/a-map-of-us.blend, strips what only the printed board needs, adds the jail, a lighthouse and
some little houses, and writes both files next to this script."""
import json, math, os, random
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

# ---------------------------------------------------------------- the board: keep the land, drop the sea plate (the page draws its own water)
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
    def ball(self, m, x, y, z, r, sz=1):
        g = bmesh.ops.create_icosphere(self.bm, subdivisions=2, radius=r)['verts']
        self._add(g, m, Matrix.Translation((x, y, z)) @ Matrix.Diagonal((1, 1, sz, 1)))
    def roof(self, m, x, y, z, w, d, h, rot=0):
        """A gable roof, ridge along the building's depth."""
        v = [self.bm.verts.new(p) for p in ((-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (0, -d / 2, h), (-w / 2, d / 2, 0), (w / 2, d / 2, 0), (0, d / 2, h))]
        for idx in ((0, 1, 2), (5, 4, 3), (0, 2, 5, 3), (2, 1, 4, 5), (1, 0, 3, 4)): self.bm.faces.new([v[i] for i in idx])
        self._add(v, m, Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'))
    def done(self, name, loc=(0, 0, 0)):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces); me = bpy.data.meshes.new(name); self.bm.to_mesh(me); self.bm.free()
        for m in self.mats: me.materials.append(mat(m))
        ob = bpy.data.objects.new(name, me); ob.location = loc; scene.collection.objects.link(ob); return ob

for name, col in (('jailwall', '#8f9a94'), ('jaildark', '#4c5651'), ('lamp', '#ffe9a6'), ('rock', '#7d8a90'), ('wall2', '#f6ecd4'), ('wall3', '#efd9c0'), ('roofblue', '#5a6a9c'), ('roofteal', '#2f8a8c'),
                  ('roofgold', '#e2a53a'), ('police', '#3c5af0'), ('window', '#ffe9a6')): mat(name, col)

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
jx, jy, ji = jail; junction = gt[ji]
b = Build()
b.cyl('road', 0, 0, .02, 10.5, .12, seg=40)                                              # a little square in front, and a path to the road
dx, dy = junction[0] - jx, junction[1] - jy; b.box('road', dx / 2, dy / 2, .02, math.hypot(dx, dy), 6.2, .1, math.atan2(dy, dx))
b.box('jailwall', 0, 1, 0, 24, 15, 20); b.box('jaildark', 0, 1, 20, 26, 17, 2.2)
for i in range(5): b.box('jaildark', -10.8 + i * 5.4, -6.4, 22.2, 3, 2.2, 2.6); b.box('jaildark', -10.8 + i * 5.4, 8.4, 22.2, 3, 2.2, 2.6)
b.box('navy', -5, -6.6, 8, 9, .5, 7.6)                                                   # a barred window
for i in range(4): b.box('jaildark', -8.4 + i * 2.3, -6.9, 8, .9, .5, 7.6)
b.box('jaildark', 6, -6.6, 0, 6.6, .5, 12); b.cyl('gold', 4.2, -7, 6, .6, .6, seg=10)    # the door
b.cyl('jaildark', -9, 4, 22.2, .8, 6, seg=10); b.ball('police', -9, 4, 29.4, 1.9)         # the light on the roof
b.box('wood', 0, -8.6, 13.5, 13, .5, 3.4)                                                 # a sign over the door
b.done('place_jail', (jx, jy, TOP))
pos['jail'] = (jx, jy)

# ---------------------------------------------------------------- a lighthouse on a rock in the channel
lx, ly = 306.0, 202.0
b = Build(); b.ball('rock', 0, 0, .4, 8.5, .42); b.ball('rock', -5, 2.5, .2, 4.5, .5); b.ball('rock', 5.5, -2, .2, 3.6, .5)
b.cyl('white', 0, 0, 2.6, 3.9, 21, r2=2.7, seg=20); b.cyl('red', 0, 0, 6.4, 3.75, 3.6, r2=3.55, seg=20); b.cyl('red', 0, 0, 14.6, 3.25, 3.6, r2=3.05, seg=20)
b.cyl('black', 0, 0, 23.6, 3.8, 1, seg=20); b.cyl('lamp', 0, 0, 24.6, 2.3, 3.6, seg=12); b.cyl('red', 0, 0, 28.2, 3.2, 3.4, r2=.2, seg=20)
b.done('deco_lighthouse', (lx, ly, SEA))

# ---------------------------------------------------------------- little houses wherever there is room
random.seed(12); b = Build(); houses = []; tries = 0
while len(houses) < 30 and tries < 6000:
    tries += 1; x, y = random.uniform(14, 426), random.uniform(14, 206); w, d, h = random.uniform(6.5, 9.5), random.uniform(6, 8), random.uniform(5, 7.5)
    if not clear(x, y, 7.5) or any(math.hypot(x - p[0], y - p[1]) < 27 for p in pos.values()) or any(math.hypot(x - q[0], y - q[1]) < 15 for q in houses): continue
    houses.append((x, y)); rot = random.choice((0, 0, math.pi / 2)) + random.uniform(-.12, .12); wall = random.choice(('wall2', 'wall3', 'cream', 'white'))
    b.box(wall, x, y, TOP, w, d, h, rot); b.roof(random.choice(('red', 'roofblue', 'roofteal', 'roofgold', 'rust')), x, y, TOP + h, w + 1.6, d + 1.2, h * .62, rot)
    c, s = math.cos(rot), math.sin(rot); b.box('wood', x + s * (d / 2), y - c * (d / 2), TOP, 1.7, .4, 3.2, rot)
    for sx in (-1, 1): b.box('window', x + c * sx * w * .28 + s * (d / 2 + .05), y + s * sx * w * .28 - c * (d / 2 + .05), TOP + h * .5, 1.5, .3, 1.5, rot)
    if random.random() < .4: b.box('brick', x + c * w * .25, y + s * w * .25, TOP + h, 1.4, 1.4, h * .62 + 1.4, rot)
b.done('deco_houses')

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
dock = (8 + 424 * .663, 220 - (8 + 204 * .461)); start = (dock[0] + 18, dock[1]); rest = (dock[0] + 27, dock[1]); pier = (dock[0] + 13, dock[1])
edges.append({'a': 'un', 'b': 'pier', 'pts': r2([pos['un'], (dock[0] - 6, dock[1]), pier])})
sea = {}
for name, (cx, rx, off, bend) in {'bahamas': (8 + 424 * .865, 424 * .11, -9, .04), 'mexico': (8 + 424 * .86, 424 * .115, 9, -.03)}.items():
    end = (cx - rx - 16, pos[name][1] + off); track = [rest] + curve(start, end, bend)[3:]
    shore = None
    for i in range(1, 60):                                                                 # where the boat's line first meets the island
        x, y = end[0] + (pos[name][0] - end[0]) * i / 60, end[1] + (pos[name][1] - end[1]) * i / 60
        if what(x, y)[0] in ('sand', 'grass'): shore = (x + 2, y); break
    sea[name] = {'track': r2(track), 'shore': [round(shore[0], 2), round(shore[1], 2)]}
data = {'top': TOP, 'sea': SEA, 'size': [440, 220], 'places': {k: [round(v[0], 2), round(v[1], 2)] for k, v in pos.items()}, 'nodes': {'jx': r2([junction])[0], 'pier': r2([pier])[0]},
        'edges': edges, 'rest': r2([rest])[0], 'crossings': sea, 'lighthouse': [lx, ly]}
with open(os.path.join(HERE, 'world-data.js'), 'w') as fh:
    fh.write('/* Written by export_world.py: where the places are and the roads between them, in the model\'s millimetres. */\nwindow.WORLD = ' + json.dumps(data, separators=(',', ':')) + ';\n')

# ---------------------------------------------------------------- write the model: smooth-shaded and without normals, so it is small (the page shades it flat)
for o in scene.objects:
    for p in o.data.polygons: p.use_smooth = True
tmp = os.path.join(HERE, '_tmp_world')
bpy.ops.export_scene.gltf(filepath=tmp + '.gltf', export_format='GLTF_SEPARATE', export_normals=False, export_texcoords=False, export_apply=False, export_yup=True, export_cameras=False, export_lights=False, export_animations=False)
# the page can only be served JSON, so the geometry goes inside the .gltf as base64 and the whole thing is saved as world.json
import base64
doc = json.load(open(tmp + '.gltf'))
for buf in doc['buffers']:
    raw = open(os.path.join(HERE, buf['uri']), 'rb').read(); os.remove(os.path.join(HERE, buf['uri'])); buf['uri'] = 'data:application/octet-stream;base64,' + base64.b64encode(raw).decode('ascii')
os.remove(tmp + '.gltf')
with open(os.path.join(HERE, 'world.json'), 'w') as fh: json.dump(doc, fh, separators=(',', ':'))
print('jail at', (round(jx, 1), round(jy, 1)), '·', len(houses), 'houses ·', len(scene.objects), 'objects ·', round(os.path.getsize(os.path.join(HERE, 'world.json')) / 1e6, 2), 'MB')
