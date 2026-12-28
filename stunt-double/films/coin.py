from studio import *
import bmesh
def coin(m):
    me = bpy.data.meshes.new("coin"); bm = bmesh.new(); R, T, N = 0.5, 0.045, 360
    prof = [(0, .026), (.40, .026), (.415, .03), (.43, .045), (.485, .045), (.5, .036), (.5, -.036), (.485, -.045), (.43, -.045), (.415, -.03), (.40, -.026), (0, -.026)]
    rows = [[bm.verts.new((r * math.cos(a * math.tau / N) * (1.0 if abs(r - .5) > 1e-6 or (a // 2) % 2 else .994), r * math.sin(a * math.tau / N) * (1.0 if abs(r - .5) > 1e-6 or (a // 2) % 2 else .994), z)) for a in range(N)] if r else [bm.verts.new((0, 0, z))] for r, z in prof]
    for A, B in zip(rows, rows[1:]):
        for a in range(N):
            b = (a + 1) % N
            if len(A) == 1: bm.faces.new((A[0], B[a], B[b]))
            elif len(B) == 1: bm.faces.new((A[a], B[0], A[b]))
            else: bm.faces.new((A[a], B[a], B[b], A[b]))
    # a plain raised ring in the middle so the face catches light
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(25)); return me
def setup(s):
    """One coin, turning, as if it could still land either way."""
    mp = env(s, 1.0, bands=.75, tint=(1, .45, .15)); me = coin(mat("gold", (1.0, 0.62, 0.2), 1, 0.09)); o = bpy.data.objects.new("c", me); bpy.context.collection.objects.link(o); o.scale = (3.3, 3.3, 3.3)
    root = bpy.data.objects.new("r", None); bpy.context.collection.objects.link(root); o.parent = root; root.rotation_euler = (0, math.radians(16), 0)
    strip((-4, -4, 5), (0, 0, 0), 1.4, 7, 420, (1, .95, .88)); strip((5, -1, 1), (0, 0, 0), .5, 6, 360); strip((0, 4, 3), (0, 0, 0), 6, .8, 420); camera((0, -12.4, .4), (0, 0, 0), 62, 2.4)
    def at(s, t):
        o.rotation_euler = (math.pi / 2, 0, math.tau * t + .35 * math.sin(math.tau * t)); o.location.z = .12 * math.sin(math.tau * t)
    at.world = lambda s, t: setattr(mp.inputs['Rotation'], 'default_value', (.5, .35, .25 * math.sin(math.tau * t)))
    return at, [o]
if __name__ == "__main__": run(setup, "coin")
