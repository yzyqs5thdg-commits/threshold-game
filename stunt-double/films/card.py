from studio import *
import bmesh
W, H, T = 1.72, 1.08, 0.028
def rounded(w, h, r, n=10):
    pts = []
    for cx, cy, a0 in ((w - r, h - r, 0), (-w + r, h - r, 90), (-w + r, -h + r, 180), (w - r, -h + r, 270)):
        for k in range(n + 1): a = math.radians(a0 + 90 * k / n); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts
def clip(poly, m, d):
    out = []
    for i, p in enumerate(poly):
        q = poly[(i + 1) % len(poly)]; a = (p[0] - m[0]) * d[0] + (p[1] - m[1]) * d[1]; b = (q[0] - m[0]) * d[0] + (q[1] - m[1]) * d[1]
        if a <= 0: out.append(p)
        if a * b < 0: u = a / (a - b); out.append((p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u))
    return out
def gift():
    """Deep red lacquer with a satin gold ribbon printed across it, so it reads as a gift card with no words."""
    m = mat("red", (.42, .002, .006), 0, .07, coat=1); t = m.node_tree; n, L = t.nodes, t.links; b = n["Principled BSDF"]; uv = n.new("ShaderNodeUVMap"); uv.uv_map = "o"; sp = n.new("ShaderNodeSeparateXYZ"); L.new(uv.outputs[0], sp.inputs[0]); outs = []
    for ax, c, w in ((0, .72, .1), (1, .22, .1)):
        a = n.new("ShaderNodeMath"); a.operation = "COMPARE"; a.inputs[1].default_value = c; a.inputs[2].default_value = w; L.new(sp.outputs[ax], a.inputs[0]); outs.append(a)
    mx = n.new("ShaderNodeMath"); mx.operation = "MAXIMUM"; L.new(outs[0].outputs[0], mx.inputs[0]); L.new(outs[1].outputs[0], mx.inputs[1]); c = n.new("ShaderNodeMix"); c.data_type = "RGBA"; L.new(mx.outputs[0], c.inputs[0]); c.inputs[6].default_value = (.42, .002, .006, 1); c.inputs[7].default_value = (1, .66, .26, 1)
    L.new(c.outputs[2], b.inputs["Base Color"]); L.new(mx.outputs[0], b.inputs["Metallic"]); return m
def setup(s):
    mp = env(s, 1.0, bands=.8, tint=(1, .25, .15)); red = gift(); edge = mat("edge", (.35, .004, .006), 0, .25, coat=.5); rnd = random.Random(3); hit = (.45, -.12); seeds = []
    for k in range(190):
        a, r = rnd.uniform(0, math.tau), 2.6 * rnd.random() ** 1.7 + .03; p = (hit[0] + r * math.cos(a), hit[1] + r * math.sin(a))
        if abs(p[0]) < W and abs(p[1]) < H: seeds.append(p)
    S = []
    for p in seeds:
        poly = rounded(W, H, .13)
        for q in seeds:
            if q is p: continue
            poly = clip(poly, ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), (q[0] - p[0], q[1] - p[1]))
            if len(poly) < 3: break
        if len(poly) < 3: continue
        cx, cy = sum(v[0] for v in poly) / len(poly), sum(v[1] for v in poly) / len(poly)
        me = bpy.data.meshes.new("s"); bm = bmesh.new(); up = [bm.verts.new((x - cx, y - cy, T)) for x, y in poly]; dn = [bm.verts.new((x - cx, y - cy, -T)) for x, y in poly]
        bm.faces.new(up); bm.faces.new(dn[::-1]); lay = bm.loops.layers.uv.new('o')
        for i in range(len(poly)): j = (i + 1) % len(poly); f = bm.faces.new((up[i], dn[i], dn[j], up[j])); f.material_index = 1
        for f in bm.faces:
            for l in f.loops: l[lay].uv = (l.vert.co.x + cx, l.vert.co.y + cy)
        bm.to_mesh(me); bm.free(); me.materials.append(red); me.materials.append(edge); o = bpy.data.objects.new("s", me); bpy.context.collection.objects.link(o)
        d = math.hypot(cx - hit[0], cy - hit[1]); S.append((o, cx, cy, d, [rnd.uniform(-1, 1) for _ in range(3)], rnd.uniform(.6, 1.4)))
    root = bpy.data.objects.new("root", None); bpy.context.collection.objects.link(root); root.rotation_euler = (math.radians(68), math.radians(9), math.radians(20))
    for x in S: x[0].parent = root
    strip((-4, -4, 5), (0, 0, 0), 1.2, 7, 260); strip((5, -1, 2), (0, 0, 0), .6, 6, 260, (.85, .92, 1)); strip((0, 4, -1), (0, 0, 0), 7, .8, 300, (1, .8, .7))
    camera((0, -9.6, .3), (0, 0, 0), 62, 2.8)
    def at(s, t):
        # whole, burst, hang, then pulled back together
        b = 0 if t < .14 else 1 - (1 - min(1, (t - .14) / .5)) ** 3.2 if t < .66 else (1 - (t - .66) / .3) if t < .96 else 0
        if .66 <= t < .96: b = b * b * (3 - 2 * b)
        for o, cx, cy, d, r, v in S:
            e = b * v * (1.9 / (d + .75)); ax, ay = (cx - hit[0]) / (d + .2), (cy - hit[1]) / (d + .2)
            o.location = (cx + ax * e * .42, cy + ay * e * .42, (r[0] * .8 + .7) * e * .8); o.rotation_euler = [x * e * 1.25 for x in r]
        root.rotation_euler[2] = math.radians(20 - 8 * math.sin(math.tau * t)); mp.inputs["Rotation"].default_value[2] = .4 * math.sin(math.tau * t)
    at.world = lambda s, t: setattr(mp.inputs['Rotation'], 'default_value', (.5, .35, .4 * math.sin(math.tau * t)))
    return at, [x[0] for x in S] + [root]
if __name__ == "__main__": run(setup, "card")
