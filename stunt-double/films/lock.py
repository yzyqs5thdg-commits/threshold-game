from studio import *
def setup(s):
    mp = env(s, 1.0, bands=.75, tint=(1, .35, .2)); steel = mat("steel", (.86, .87, .9), 1, .035); dark = mat("body", (.16, .165, .18), 1, .19, coat=.7); water = mat("merc", (.93, .94, .96), 1, .03); black = mat("hole", (.004, .004, .004), 0, .4)
    root = bpy.data.objects.new("root", None); bpy.context.collection.objects.link(root)
    def add(o, m, smooth=True):
        o.data.materials.append(m); o.parent = root
        if smooth: [setattr(p, "use_smooth", True) for p in o.data.polygons]
        return o
    bpy.ops.mesh.primitive_cube_add(size=2, location=(0, 0, -.55)); body = add(bpy.context.object, dark); body.scale = (1.12, .46, .88); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); bv = body.modifiers.new("b", "BEVEL"); bv.width = .2; bv.segments = 12
    bpy.ops.mesh.primitive_cylinder_add(radius=.27, depth=.06, vertices=128, location=(0, -.47, -.6), rotation=(math.pi / 2, 0, 0)); o = add(bpy.context.object, steel); q = o.modifiers.new("b", "BEVEL"); q.width = .02; q.segments = 5
    bpy.ops.mesh.primitive_cylinder_add(radius=.085, depth=.07, vertices=64, location=(0, -.475, -.55), rotation=(math.pi / 2, 0, 0)); add(bpy.context.object, black)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -.475, -.68)); o = add(bpy.context.object, black, False); o.scale = (.07, .07, .22)
    cu = bpy.data.curves.new("sh", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .155; cu.bevel_resolution = 12; sp = cu.splines.new("POLY"); pts = [(-.66, 0, -1.2)] + [(.66 * math.cos(math.pi - a * math.pi / 40), 0, .62 + .66 * math.sin(a * math.pi / 40)) for a in range(41)] + [(.66, 0, -.05)]; sp.points.add(len(pts) - 1)
    for p, v in zip(sp.points, pts): p.co = (*v, 1)
    sp.use_smooth = True; cu.use_fill_caps = True; cu.materials.append(steel); sh = bpy.data.objects.new("sh", cu); bpy.context.collection.objects.link(sh); sh.parent = root
    rnd = random.Random(5); D = []; bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1); me = bpy.context.object.data; bpy.context.object.hide_render = True; me.materials.append(water); [setattr(p, "use_smooth", True) for p in me.polygons]
    for k in range(170):
        o = bpy.data.objects.new("d", me); bpy.context.collection.objects.link(o); top = k % 3; x = rnd.uniform(-1.05, 1.05)
        D.append((o, Vector((x, rnd.uniform(-.42, .42), .34 if top else 1.4 - .5 * abs(x))), Vector((x * rnd.uniform(.4, 2.2) + rnd.gauss(0, .5), rnd.uniform(-2.2, .8), rnd.uniform(1.2, 4.2))), rnd.uniform(.01, .045) * (2.1 if k % 17 == 0 else 1), rnd.uniform(0, .05)))
    strip((-4, -4, 4), (0, 0, 0), 1.6, 7, 480); strip((4.5, -1, 2), (0, 0, 0), .7, 6, 380, (.85, .92, 1)); strip((0, 4, 3), (0, 0, 0), 6, .8, 520); strip((0, -3, -4), (0, 0, 0), 5, .5, 130, (1, .35, .2))
    cam = camera((0, -12.6, .7), (0, 0, .2), 60, 2.8)
    HIT = .30
    def at(s, t):
        k = max(0, t - HIT); lift = 0 if t < HIT else .62 * (1 - math.exp(-k * 34) * math.cos(k * 95)) if t < .84 else .62 * (1 - (lambda u: u * u * (3 - 2 * u))((t - .84) / .16)); jolt = math.exp(-k * 22) * math.sin(k * 120) * .05 if t >= HIT else -.012 * math.sin(min(1, t / HIT) * math.pi)
        sh.location.z = lift; root.location.z = jolt; root.rotation_euler = (0, 0, math.radians(-24 + 6 * math.sin(math.tau * t)))
        for o, p, v, r, d in D:
            q = max(0, t - HIT - d) * 1.75; o.location = p + v * (1 - math.exp(-q * 2.2)) * .62 + Vector((0, 0, -1.5 * q * q)); g = 1 if q > 0 else 0; o.scale = [max(1e-4, r * g * max(0, 1 - q / 1.25))] * 3
        mp.inputs["Rotation"].default_value[2] = .35 * math.sin(math.tau * t)
    at.world = lambda s, t: setattr(mp.inputs['Rotation'], 'default_value', (.5, .35, .35 * math.sin(math.tau * t)))
    return at, [d[0] for d in D] + [sh, root]
if __name__ == "__main__": run(setup, "lock")
