"""Turns the Blender model of the map into what the web page loads: world.json (the geometry, as glTF) and world-data.js
(where the places are and the roads between them). Run with a Python that has Blender's `bpy` and `numpy`:

    python gallery/world/export_world.py

It reads physical/a-map-of-us.blend, but only as a stencil: from the printed board it works out where the land, the
beach, the roads and the places are, and sculpts a landscape there, with hills and a sloping shore. The places
themselves are modelled afresh in places.py, the houses, trees, pier, ferry and street furniture in scenery.py,
all from the shapes in kit.py. Both output files are written next to this script."""
import json, math, os, random, sys
import numpy as np
import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import kit, places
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

# ---------------------------------------------------------------- two more places in the free ground between the roads, each on a lane of its own; and, over a footbridge, the snowy island
pos['vinyl'], pos['balloon'] = (81.0, 86.0), (143.0, 86.0)
rc, ct = curve(pos['rooftop'], pos['city'], .08, 41), curve(pos['city'], pos['table'], .08, 41)
near = lambda pts, p: min(range(len(pts)), key=lambda i: math.hypot(pts[i][0] - p[0], pts[i][1] - p[1]))
hi = near(rc, (112, 86)); fork = rc[hi]                                                 # one crossroads serves both
SN = (150.0, -35.0, 61.0, 27.0)                                                          # the snowy island: its middle, and how far it reaches each way
qi = near(ct, (162, 50)); quay, bank0, bank1, square = ct[qi], (162.0, 11.0), (162.0, -14.0), (162.0, -22.0)
pos['winter'], pos['globes'] = (SN[0] - 28, SN[1]), (SN[0] + 34, SN[1])
td = curve(pos['table'], pos['dumplings'], .08, 41); mi = near(td, (224, 50)); moat, draw0, draw1 = td[mi], (226.0, 15.0), (226.0, -19.0); DC = (281.0, -37.0, 58.0, 28.0); pos['dream'] = (287.0, -37.0); yard = (244.0, -28.0)   # and the castle's own island, over a drawbridge
lanes = [(pos['vinyl'], fork), (pos['balloon'], fork), (quay, bank0), (bank1, square), (square, pos['winter']), (square, pos['globes']), (moat, draw0), (draw1, yard), (yard, pos['dream'])]

# ---------------------------------------------------------------- the landscape
STEP, PAD = 1.6, 24.0
PC = (474.0, 109.0, 33.0, 36.0)                         # Punta Cana: a third island, out past the other two (its middle, and how far it reaches each way)
NX0 = len(np.arange(-PAD, 440 + PAD + .01, STEP))      # how wide the grid was before that island: the old land keeps its old hills
gx = np.arange(-PAD, PC[0] + PC[2] + PAD + .01, STEP); gy = np.arange(-PAD - 60.8, 220 + PAD + .01, STEP); NX, NY = len(gx), len(gy)
grass = np.zeros((NY, NX), bool); roadm = np.zeros((NY, NX), bool)
for j, y in enumerate(gy):
    if not 0 <= y <= 220: continue
    for i, x in enumerate(gx):
        if 0 <= x <= 440:
            m = what(x, y)[0]
            if m and m not in ('sand', 'wood'): grass[j, i] = True; roadm[j, i] = m == 'road'
XX, YY = np.meshgrid(gx, gy)
_a = np.arctan2(YY - PC[1], XX - PC[0]); _w = 1 + .07 * np.sin(3 * _a + 1.2) + .045 * np.sin(5 * _a + .4)
grass |= (np.abs(XX - PC[0]) / (PC[2] * _w)) ** 3 + (np.abs(YY - PC[1]) / (PC[3] * _w)) ** 3 < 1
pos['puntacana'] = (PC[0] + .5, PC[1] + 1.0)
snowy = (np.abs(XX - SN[0]) / (SN[2] * _w)) ** 3 + (np.abs(YY - SN[1]) / (SN[3] * (1 + (_w - 1) * .6))) ** 3; grass |= snowy < 1
dreamy = (np.abs(XX - DC[0]) / (DC[2] * _w)) ** 3 + (np.abs(YY - DC[1]) / (DC[3] * (1 + (_w - 1) * .6))) ** 3; grass |= dreamy < 1
lots = np.zeros((NY, NX), bool)
for pid, (lw, ld) in places.LOT.items():                                                   # every place stands on level ground, with a little to spare
    lots |= (np.abs(XX - pos[pid][0]) < lw / 2 + 3.5) & (np.abs(YY - pos[pid][1]) < ld / 2 + 3.5) & (np.hypot(np.maximum(np.abs(XX - pos[pid][0]) - lw / 2 + 4, 0), np.maximum(np.abs(YY - pos[pid][1]) - ld / 2 + 4, 0)) < 7.5)
grass |= lots
_t = np.clip(((XX - jx) * (junction[0] - jx) + (YY - jy) * (junction[1] - jy)) / ((junction[0] - jx) ** 2 + (junction[1] - jy) ** 2), 0, 1)
roadm |= (np.hypot(XX - jx - _t * (junction[0] - jx), YY - jy - _t * (junction[1] - jy)) < 3.3) | (np.hypot(XX - jx, YY - jy) < 10.5)
for (ax, ay), (bx, by) in lanes:
    _t = np.clip(((XX - ax) * (bx - ax) + (YY - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1); roadm |= np.hypot(XX - ax - _t * (bx - ax), YY - ay - _t * (by - ay)) < 3.2
grass |= roadm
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
toroad = nearest(np.concatenate([pts(roadm)[::2], pts(lots)[::3], np.array(list(pos.values()))]))
for _ in range(4): shore = (shore * 2 + np.roll(shore, 1, 0) + np.roll(shore, -1, 0) + np.roll(shore, 1, 1) + np.roll(shore, -1, 1)) / 6   # round off the stencil's corners
sstep = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
rng = np.random.RandomState(5); rng2 = np.random.RandomState(11)
def smooth_noise(cells):
    c = rng.rand(int(NY * STEP / cells) + 3, int(NX0 * STEP / cells) + 3); c = np.hstack([c, rng2.rand(c.shape[0], int(NX * STEP / cells) - int(NX0 * STEP / cells))]); fy, fx = YY / cells - gy[0] / cells, XX / cells - gx[0] / cells; iy, ix = fy.astype(int), fx.astype(int); ty, tx = sstep(0, 1, fy - iy), sstep(0, 1, fx - ix)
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
_s = sstep(1.5, 1.05, snowy)                                                              # snow: down to the water, blue in the hollows, and trodden along the lanes
snowc = mixc(np.broadcast_to(lin('#fbfdff'), (NY, NX, 3)).copy(), lin('#d3e4f4'), fine * .5 + patch * .25); snowc = mixc(snowc, lin('#cfdbe8'), np.clip(blur(roadm.astype(float), 2) * 1.4, 0, 1) * .8); snowc = mixc(snowc, lin('#8cc4dc'), sstep(4.2, 3.2, ZZ)); snowc = mixc(snowc, lin('#1f6a94'), sstep(3.4, -2.0, ZZ) ** .8)
col = col * (1 - _s[..., None]) + snowc * _s[..., None]
_s = sstep(1.7, 1.0, dreamy)[..., None] * (np.where(roadm, 1, .0) + sstep(1.0, 1.15, dreamy))[..., None]; col = col * (1 - _s * .75) + col * np.array([1.12, .72, .84]) * _s * .75      # pink sand, pink paving
me = bpy.data.meshes.new('land'); idx = lambda j, i: j * NX + i
me.from_pydata(np.stack([XX.ravel(), YY.ravel(), ZZ.ravel()], 1).tolist(), [], [(idx(j, i), idx(j, i + 1), idx(j + 1, i + 1), idx(j + 1, i)) for j in range(NY - 1) for i in range(NX - 1)])
ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.concatenate([col.reshape(-1, 3), np.ones((NX * NY, 1))], 1).ravel()); me.color_attributes.active_color = ca; me.color_attributes.render_color_index = 0
me.materials.append(mat('land', '#ffffff')); scene.collection.objects.link(bpy.data.objects.new('land', me))
def height(x, y):
    fx, fy = (x - gx[0]) / STEP, (y - gy[0]) / STEP; i, j = min(NX - 2, max(0, int(fx))), min(NY - 2, max(0, int(fy))); tx, ty = fx - i, fy - j
    return (ZZ[j, i] * (1 - tx) + ZZ[j, i + 1] * tx) * (1 - ty) + (ZZ[j + 1, i] * (1 - tx) + ZZ[j + 1, i + 1] * tx) * ty
at = lambda grid, x, y: grid[min(NY - 1, max(0, round((y - gy[0]) / STEP))), min(NX - 1, max(0, round((x - gx[0]) / STEP)))]

# ---------------------------------------------------------------- the places, modelled afresh (places.py); the print model's own are dropped
kit.scene = scene; places.POS = pos; places.TOP = TOP
for o in list(scene.objects):
    if o not in tiles and o.name != 'land': bpy.data.objects.remove(o, do_unlink=True)
for n in pos: getattr(places, n)()

dock = (8 + 424 * .663, 220 - (8 + 204 * .461)); lx, ly = 306.0, 202.0                     # where the pier starts, and the lighthouse's rock

# ---------------------------------------------------------------- roads, the pier and the boat's two crossings, for the page to walk along
EDGES = ('frontdoor-kitchen kitchen-chai road-rooftop rooftop-garden garden-un medal-city frontdoor-rooftop kitchen-garden un-dumplings '
         'road-medal frontdoor-road chai-booth booth-un chai-tarot tarot-garden tarot-un bar-table bar-un garden-bar').split()
r2 = lambda pts: [[round(x, 2), round(y, 2)] for x, y in pts]
edges = []
def split(a, c, node, pts, i): edges.append({'a': a, 'b': node, 'pts': r2(pts[:i + 1])}); edges.append({'a': node, 'b': c, 'pts': r2(pts[i:])})
for e in EDGES:
    a, c = e.split('-'); pts = curve(pos[a], pos[c], .08); on = [what(x, y)[0] == 'road' for x, y in pts[3:-3]]
    assert sum(on) >= len(on) * .7, f'the road {e} is not where the model has it ({sum(on)}/{len(on)})'
    edges.append({'a': a, 'b': c, 'pts': r2(pts)})
edges.append({'a': 'garden', 'b': 'jx', 'pts': r2(gt[:ji + 1])}); edges.append({'a': 'jx', 'b': 'table', 'pts': r2(gt[ji:])}); edges.append({'a': 'jail', 'b': 'jx', 'pts': r2([(jx, jy), junction])})
split('rooftop', 'city', 'fork', rc, hi); split('city', 'table', 'quay', ct, qi)
for a, c, p, q in (('vinyl', 'fork', pos['vinyl'], fork), ('balloon', 'fork', pos['balloon'], fork), ('winter', 'square', pos['winter'], square), ('globes', 'square', pos['globes'], square)): edges.append({'a': a, 'b': c, 'pts': r2([p, q])})
edges.append({'a': 'quay', 'b': 'square', 'pts': r2([quay, bank0, bank1, square])})
split('table', 'dumplings', 'moat', td, mi); edges.append({'a': 'moat', 'b': 'dream', 'pts': r2([moat, draw0, draw1, yard, pos['dream']])})
start = (dock[0] + 24, dock[1]); rest = (dock[0] + 32.5, dock[1]); pier = (dock[0] + 13, dock[1])
edges.append({'a': 'un', 'b': 'pier', 'pts': r2([pos['un'], (dock[0] - 6, dock[1]), pier])})
sea = {}
for name, (cx, rx, off, bend) in {'bahamas': (8 + 424 * .865, 424 * .11, -9, .04), 'mexico': (8 + 424 * .86, 424 * .115, 9, -.03)}.items():
    end = (cx - rx - 16, pos[name][1] + off); track = [rest] + curve(start, end, bend)[3:]
    shore_pt = None
    for i in range(1, 60):                                                                 # where the boat's line first meets the island
        x, y = end[0] + (pos[name][0] - end[0]) * i / 60, end[1] + (pos[name][1] - end[1]) * i / 60
        if height(x, y) > SEA + 1.4: shore_pt = (x + 1.5, y); break
    sea[name] = {'track': r2(track), 'shore': [round(shore_pt[0], 2), round(shore_pt[1], 2)]}
# to Punta Cana the boat goes between the other two islands, keeping to the deepest water, and lands on the near shore
_mid = []
for x in np.arange(332.0, PC[0] - PC[2] - 13, 6.0):
    ys = np.arange(90.0, 130.0, .8); _mid.append((float(x), float(ys[int(np.argmin([at(shore, x, y) for y in ys]))])))
for _ in range(6): _mid = [_mid[0]] + [(b[0], (a[1] + 2 * b[1] + c[1]) / 4) for a, b, c in zip(_mid, _mid[1:], _mid[2:])] + [_mid[-1]]
end = (PC[0] - PC[2] - 13, pos['puntacana'][1] - 3); track = [rest] + _mid + [end]
for i in range(1, 60):
    x, y = end[0] + (pos['puntacana'][0] - end[0]) * i / 60, end[1] + (pos['puntacana'][1] - end[1]) * i / 60
    if height(x, y) > SEA + 1.4: sea['puntacana'] = {'track': r2(track), 'shore': [round(x + 1.5, 2), round(y, 2)]}; break
import scenery
from types import SimpleNamespace
houses = scenery.build(SimpleNamespace(isle3=PC, snow=SN, bridge=(bank0, bank1), dream=DC, draw=(draw0, draw1), pos=pos, height=height, at=at, shore=shore, toroad=toroad, hills=hills, edges=edges, dock=dock, TOP=TOP, SEA=SEA, lighthouse=(lx, ly), junction=junction))
for o in tiles: bpy.data.objects.remove(o, do_unlink=True)                                # the stencil has done its work
data = {'top': TOP, 'sea': SEA, 'size': [440, 220], 'places': {k: [round(v[0], 2), round(v[1], 2)] for k, v in pos.items()}, 'nodes': {'jx': r2([junction])[0], 'pier': r2([pier])[0], 'fork': r2([fork])[0], 'quay': r2([quay])[0], 'square': r2([square])[0], 'moat': r2([moat])[0]},
        'edges': edges, 'rest': r2([rest])[0], 'snow': list(SN), 'crossings': sea, 'lighthouse': [lx, ly], 'radii': places.RADII, 'anims': kit.ANIMS, 'fx': kit.FX}
with open(os.path.join(HERE, 'world-data.js'), 'w') as fh:
    fh.write('/* Written by export_world.py: where the places are and the roads between them, in the model\'s millimetres. */\nwindow.WORLD = ' + json.dumps(data, separators=(',', ':')) + ';\n')

# ---------------------------------------------------------------- write the model: smooth-shaded and without normals, so it is small (the page shades it flat)
for o in scene.objects: o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
tmp = os.path.join(HERE, '_tmp_world')
bpy.ops.export_scene.gltf(filepath=tmp + '.gltf', export_format='GLTF_SEPARATE', export_normals=False, export_texcoords=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_apply=False, export_yup=True, export_cameras=False, export_lights=False, export_animations=False)
# the page can only be served JSON, so the geometry goes inside the .gltf as base64 and the whole thing is saved as world.json
import base64
doc = json.load(open(tmp + '.gltf'))
for buf in doc['buffers']:
    raw = open(os.path.join(HERE, buf['uri']), 'rb').read(); os.remove(os.path.join(HERE, buf['uri'])); buf['uri'] = 'data:application/octet-stream;base64,' + base64.b64encode(raw).decode('ascii')
os.remove(tmp + '.gltf')
with open(os.path.join(HERE, 'world.json'), 'w') as fh: json.dump(doc, fh, separators=(',', ':'))
print(sum(len(o.data.loop_triangles) if o.data.calc_loop_triangles() is None else 0 for o in scene.objects), 'triangles')
print('jail at', (round(jx, 1), round(jy, 1)), '·', len(houses), 'houses ·', len(scene.objects), 'objects ·', round(os.path.getsize(os.path.join(HERE, 'world.json')) / 1e6, 2), 'MB')
