from studio import *
from coins import coin
from card import clip
import bmesh
H, TH = 1.25, .11  # half the side of the box, half the thickness of its walls
def glass():
    """Thick clear glass. Shadows pass through it, so what is inside stays lit."""
    m = bpy.data.materials.new("glass"); m.use_nodes = True; t = m.node_tree; n, L = t.nodes, t.links; out = n["Material Output"]; b = n["Principled BSDF"]; b.inputs["Transmission Weight"].default_value = 1; b.inputs["Roughness"].default_value = 0; b.inputs["IOR"].default_value = 1.42; b.inputs["Base Color"].default_value = (.965, .985, .98, 1)
    lp = n.new("ShaderNodeLightPath"); tr = n.new("ShaderNodeBsdfTransparent"); mx = n.new("ShaderNodeMixShader"); L.new(lp.outputs["Is Shadow Ray"], mx.inputs[0]); L.new(b.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0]); return m
def setup(s):
    s.cycles.transmission_bounces = 11; s.cycles.max_bounces = 13; s.cycles.transparent_max_bounces = 24
    mp = env(s, .9, bands=.8, tint=(1, .5, .2)); g = glass(); steel = mat("steel", (.8, .81, .84), 1, .06); gold = coin(mat("gold", (1.0, .62, .2), 1, .13)); rnd = random.Random(11); P = []; whole = []; parts = []
    Q = [((0, -1, 0), (1, 0, 0), (0, 0, 1), 46), ((0, 1, 0), (-1, 0, 0), (0, 0, 1), 16), ((-1, 0, 0), (0, -1, 0), (0, 0, 1), 26), ((1, 0, 0), (0, 1, 0), (0, 0, 1), 26), ((0, 0, 1), (1, 0, 0), (0, 1, 0), 24)]
    for nrm, U, V, count in Q:
        nrm, U, V = Vector(nrm), Vector(U), Vector(V); hit = (.25, -.05) if nrm.y < 0 else (0, 0); seeds = []
        while len(seeds) < count:
            a, r = rnd.uniform(0, math.tau), 1.75 * H * rnd.random() ** 1.25 + .04; p = (hit[0] + r * math.cos(a), hit[1] + r * math.sin(a))
            if abs(p[0]) < H and abs(p[1]) < H: seeds.append(p)
        w = H - (TH if nrm.x else 0); h = H if not nrm.z else H - TH; h0 = -H
        lo, hi = -H, H - (2 * TH if not nrm.z else 0); bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.location = V * (lo + hi) / 2 + nrm * (H - TH); o.scale = [abs(U[i]) * 2 * w + abs(V[i]) * (hi - lo) + abs(nrm[i]) * 2 * TH - .004 for i in range(3)]; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(g); bv = o.modifiers.new("b", "BEVEL"); bv.width = .02; bv.segments = 3; whole.append(o)
        for p in seeds:
            poly = [(-w, lo), (w, lo), (w, hi), (-w, hi)]
            for q in seeds:
                if q is p: continue
                poly = clip(poly, ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), (q[0] - p[0], q[1] - p[1]))
                if len(poly) < 3: break
            if len(poly) < 3: continue
            cx, cy = sum(v[0] for v in poly) / len(poly), sum(v[1] for v in poly) / len(poly); k = .9985; me = bpy.data.meshes.new("g"); bm = bmesh.new()
            up = [bm.verts.new(U * (x - cx) * k + V * (y - cy) * k + nrm * TH) for x, y in poly]; dn = [bm.verts.new(U * (x - cx) * k + V * (y - cy) * k - nrm * TH) for x, y in poly]; bm.faces.new(up); bm.faces.new(dn[::-1])
            for i in range(len(poly)): j = (i + 1) % len(poly); bm.faces.new((up[i], dn[i], dn[j], up[j]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.materials.append(g); o = bpy.data.objects.new("g", me); bpy.context.collection.objects.link(o); bv = o.modifiers.new("b", "BEVEL"); bv.width = .008; bv.segments = 2; parts.append(o)
            home = U * cx + V * cy + nrm * (H - TH); d = math.hypot(cx - hit[0], cy - hit[1]); out = (nrm * rnd.uniform(.9, 1.5) + (U * cx + V * cy) * .55 + Vector([rnd.gauss(0, .16) for _ in range(3)])) * (1.5 / (d + .8)); P.append((o, home, out, [rnd.uniform(-1, 1) for _ in range(3)], Vector((0, 0, 0)), d * .012, 1))
    # coins: loose, heaped up to about two thirds
    inner = H - 2 * TH - .02; r = .2; layer = 0; z = -H + .06
    while z < H * .52:
        for gx in range(-4, 5):
            for gy in range(-4, 5):
                x, y = gx * .27 + rnd.uniform(-.07, .07), gy * .27 + rnd.uniform(-.07, .07); lim = inner - r * .98
                if abs(x) > lim or abs(y) > lim or rnd.random() < .12: continue
                front = y < -lim + .2; tilt = [rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), rnd.uniform(0, 6)]
                if front: tilt = [math.pi / 2 + rnd.uniform(-.3, .3), rnd.uniform(-.25, .25), rnd.uniform(-.2, .2)]; y = -inner + .05 + rnd.uniform(0, .05)
                o = bpy.data.objects.new("c", gold); bpy.context.collection.objects.link(o); o.scale = [r / .5] * 3; home = Vector((x, y, z + rnd.uniform(-.02, .02))); v = Vector((x, y - .5, z + .55)) * rnd.uniform(.7, 1.7) + Vector([rnd.gauss(0, .3) for _ in range(3)]); v.y -= .5; P.append((o, home, v, [rnd.uniform(-2, 2) for _ in range(3)], Vector(tilt), .02 + .03 * rnd.random(), 1.15))
        z += .17
    def ring(rad, dep, loc, bev=.03):
        bpy.ops.mesh.primitive_cylinder_add(radius=rad, depth=dep, vertices=160, location=(0, 0, 0)); o = bpy.context.object; o.data.materials.append(steel); [setattr(p, "use_smooth", True) for p in o.data.polygons]; bv = o.modifiers.new("b", "BEVEL"); bv.width = bev; bv.segments = 6; return o, Vector(loc)
    for (o, loc), v in ((ring(.33, .16, (.3, -H - .08, -.02)), (.5, -2.6, .25)), (ring(.23, .16, (.3, -H - .2, -.02)), (.5, -2.75, .25)), (ring(.1, .18, (-.38, -H - .09, -.02)), (-1.2, -1.9, .1))): P.append((o, loc, Vector(v), [.5, .25, .3], Vector((math.pi / 2, 0, 0)), .012, 1))
    for z in (-.72, .62):
        bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = (.2, .1, .34); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(steel); bv = o.modifiers.new("b", "BEVEL"); bv.width = .03; bv.segments = 4; P.append((o, Vector((H - .13, -H - .05, z)), Vector((1.7, -1.1, z)), [.8, .5, 1], Vector((0, 0, 0)), .012, 1))
    root = bpy.data.objects.new("root", None); bpy.context.collection.objects.link(root)
    for p in P: p[0].parent = root
    for o in whole: o.parent = root
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -H - .012)); fl = bpy.context.object; fm = mat("floor", (.002, .002, .003), 0, .2); fl.data.materials.append(fm); t_ = fm.node_tree; n, L = t_.nodes, t_.links; b = n["Principled BSDF"]; b.inputs["Specular IOR Level"].default_value = .35
    gm = n.new("ShaderNodeNewGeometry"); ln = n.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; L.new(gm.outputs["Position"], ln.inputs[0]); mr = n.new("ShaderNodeMapRange"); mr.interpolation_type = "SMOOTHSTEP"; mr.inputs[1].default_value = 1.6; mr.inputs[2].default_value = 4.2; L.new(ln.outputs["Value"], mr.inputs[0]); em = n.new("ShaderNodeEmission"); em.inputs[0].default_value = (0, 0, 0, 1); em.inputs[1].default_value = 0; mx = n.new("ShaderNodeMixShader"); L.new(mr.outputs[0], mx.inputs[0]); L.new(b.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], n["Material Output"].inputs[0])
    for o in whole + parts:
        for f in range(0, FR + 2):
            t = ((f - 1) % FR) / FR; one = t < .16 or t >= .972; o.hide_render = one if o in parts else not one; o.keyframe_insert("hide_render", frame=f)
    strip((-4.5, -3.5, 5), (0, 0, 0), 1.6, 6, 520); strip((5, -1.5, 3), (0, 0, 0), .8, 6, 420, (.86, .92, 1)); strip((0, 5, 2.6), (0, 0, 0), 8, .8, 700); strip((0, -5, 4), (0, 0, 0), 5, .8, 160, (1, .93, .84)); camera((0, -11.4, 1.5), (0, 0, .02), 62, 14)
    def at(s, t):
        # whole and still, one knock, the burst slowing to a hang, then drawn back together
        for o, home, v, spin, r0, late, m in P:
            u = t - .16 - late
            if t < .7: q = max(0, u); b = 1 - math.exp(-q * 7.5) + q * .22
            else: e = .54 - late; full = 1 - math.exp(-e * 7.5) + e * .22; w = min(1, (t - .7) / .27); b = full * (1 - w * w * (3 - 2 * w))
            o.location = home + v * b * 1.02 * m; o.location.z = max(-H + .07, o.location.z) if b > 0 else o.location.z; o.rotation_euler = [r0[i] + spin[i] * b * 1.5 for i in range(3)]
        root.rotation_euler[2] = math.radians(24 - 5 * math.sin(math.tau * t))
    at.world = lambda s, t: setattr(mp.inputs['Rotation'], 'default_value', (.5, .35, .25 * math.sin(math.tau * t)))
    return at, [p[0] for p in P] + [root]
if __name__ == "__main__": run(setup, "safe")
