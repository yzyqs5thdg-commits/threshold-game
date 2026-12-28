from studio import *
import bmesh
def coin(m):
    me = bpy.data.meshes.new("coin"); bm = bmesh.new(); R, T, N = 0.5, 0.045, 96
    prof = [(0, .026), (.40, .026), (.415, .03), (.43, .045), (.485, .045), (.5, .036), (.5, -.036), (.485, -.045), (.43, -.045), (.415, -.03), (.40, -.026), (0, -.026)]
    rows = [[bm.verts.new((r * math.cos(a * math.tau / N) * (1.0 if abs(r - .5) > 1e-6 or a % 2 else .992), r * math.sin(a * math.tau / N) * (1.0 if abs(r - .5) > 1e-6 or a % 2 else .992), z)) for a in range(N)] if r else [bm.verts.new((0, 0, z))] for r, z in prof]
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
    mp = env(s, 1.0, bands=1.1, tint=(1, .5, .2)); me = coin(mat("gold", (1.0, 0.62, 0.2), 1, 0.13)); rnd = random.Random(8); C = []
    # Coins come in fours on the same path, a quarter of the way apart. Moving each one to the next one's place makes a slow loop with no seam.
    for g in range(52):
        ph, lane, r0, sp, size = rnd.random(), (rnd.gauss(0, 1), rnd.gauss(0, 1)), [rnd.uniform(-3, 3) for _ in range(3)], [rnd.choice((-1, 0, 1)), rnd.choice((-1, 1))], rnd.uniform(.62, .8)
        for q in range(4):
            o = bpy.data.objects.new("c", me); bpy.context.collection.objects.link(o); o.scale = [size] * 3; C.append((o, ph + q / 4, lane, r0, sp, 1))
    strip((-4, -3, 6), (0, 0, 0), 2, 8, 500, (1, .95, .88)); strip((5, 2, 2), (0, 0, 0), 1, 7, 600); strip((0, -2, -5), (0, 0, 0), 9, .8, 250, (1, .3, .15))
    camera((0, -10.5, .4), (0, 0, 0), 50, 7, 10.2)
    def at(s, t):
        for o, ph, (a, b), r0, sp, n in C:
            p = (ph + t / 4) % 1; x = -9.5 + 19 * p; wide = .35 + 1.0 * (1 - p) ** 1.5
            y = .9 * math.sin(p * 5.2 + .6) + b * wide * .8; z = 1.25 * math.sin(p * 6.3 + .5) * (1 - p * .3) + a * wide * .75
            o.location = (x, y, z); o.rotation_euler = (r0[0] + math.tau * sp[0] * t, r0[1] + math.tau * sp[1] * t, r0[2])
        mp.inputs["Rotation"].default_value[2] = .3 * math.sin(math.tau * t)
    at.world = lambda s, t: setattr(mp.inputs['Rotation'], 'default_value', (.5, .35, .3 * math.sin(math.tau * t)))
    return at, [c[0] for c in C]
if __name__ == "__main__": run(setup, "coins")
