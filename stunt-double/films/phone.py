from studio import *
def setup(s):
    mb = bpy.data.metaballs.new("m"); o = bpy.data.objects.new("m", mb); bpy.context.collection.objects.link(o); mb.resolution = 0.05; mb.render_resolution = 0.013; mb.threshold = 0.6
    mb.materials.append(mat("chrome", (0.93, 0.94, 0.96), 1, 0.025)); o.rotation_euler = (math.radians(-16), math.radians(-24), math.radians(-20))
    grip = []; ends = []; top = lambda u: .34 * (1 - abs(u) ** 3.2)
    for k in range(29):
        u = k / 28 * 2 - 1; e = mb.elements.new(type="BALL"); e.co = (u * 1.62, 0, top(u)); grip.append((e, u))
    for x in (-1.62, 1.62):
        for z, r in ((-.12, .56), (-.26, .6), (-.4, .66), (-.5, .68)):
            for a in range(6): e = mb.elements.new(type="BALL"); q = r - .42; e.co = (x + q * math.cos(a * math.tau / 6), q * math.sin(a * math.tau / 6), z); e.radius = .4; e.stiffness = 2; ends.append((e, .4))
    rnd = random.Random(4); drops = []
    for k in range(22):
        e = mb.elements.new(type="BALL"); u = rnd.uniform(-1.9, 1.9) if k % 3 else rnd.uniform(1.0, 1.9); drops.append((e, u, rnd.random(), rnd.uniform(-.3, .3), rnd.uniform(.14, .34), rnd.uniform(1.3, 2.5), rnd.uniform(-.35, .5)))
    mp = env(s, 1.1, bands=0.85)
    strip((-3.5, -2.5, 4.5), (0, 0, 0), 1.6, 7, 160); strip((0, 4, 2.6), (0, 0, 0), 7, 0.8, 200)
    cam = camera((0, -12.2, 0.6), (0, 0, 0.45), 62, 14)
    def at(s, t):
        tau = 2 * math.pi
        for e, u in grip: e.radius = 0.44 + 0.035 * math.sin(tau * (2 * t) - u * 9)
        for k, (e, r) in enumerate(ends): e.radius = r * (1 + .03 * math.sin(tau * 2 * t + k * .5))
        for e, u, ph, y, r, rise, dr in drops:
            p = (t + ph) % 1; z0 = top(min(1, abs(u) / 1.62))
            g = min(1, p / 0.22) * min(1, (1 - p) / 0.3); e.radius = max(0.001, r * g); q = p ** 1.7
            e.co = (u + dr * q, y * (0.3 + q), z0 + 0.1 + rise * q)
        o.rotation_euler[2] = math.radians(-20 + 5 * math.sin(tau * t)); mb.update_tag(); mp.inputs['Rotation'].default_value[2] = 0.5 * math.sin(tau * t)
    return at
if __name__ == "__main__": run(setup, "phone")
