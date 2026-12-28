from studio import *
def setup(s):
    """A gold bar that will not stay a bar: it sags at one end and runs off in slow heavy drops."""
    mp = env(s, 1.0, bands=.8, tint=(1, .45, .15)); m = mat("gold", (1, .6, .17), 1, .07); mb = bpy.data.metaballs.new("m"); o = bpy.data.objects.new("m", mb); bpy.context.collection.objects.link(o); mb.resolution = .06; mb.render_resolution = .022; mb.threshold = .5; mb.materials.append(m)
    e = mb.elements.new(type="CUBE"); e.size_x, e.size_y, e.size_z = 1.35, .42, .3; e.co = (-.35, 0, .55); e.radius = .5; e.stiffness = 8
    e = mb.elements.new(type="CUBE"); e.size_x, e.size_y, e.size_z = 1.2, .3, .3; e.co = (-.35, 0, .72); e.radius = .5; e.stiffness = 6
    rnd = random.Random(2); D = []
    for lane, (x, y, n, r) in enumerate(((1.25, -.12, 5, .33), (.72, -.3, 4, .25), (1.55, .12, 4, .2), (.1, -.38, 3, .19), (-.62, -.34, 3, .15), (1.0, .2, 3, .17))):
        neck = mb.elements.new(type="BALL"); neck.co = (x, y, .32); neck.radius = r * 1.25; D.append((neck, None, x, y, r, 0))
        for k in range(n):
            for j in range(4): e = mb.elements.new(type="BALL"); D.append((e, j, x, y, r * (1 - .22 * j), k / n + lane * .137))
    strip((-4, -3, 5), (0, 0, 0), 1.6, 7, 420, (1, .95, .88)); strip((5, 0, 2), (0, 0, 0), .7, 6, 380); strip((0, 4, 1), (0, 0, 0), 6, .7, 340); o.rotation_euler = (math.radians(14), math.radians(5), math.radians(-26))
    camera((0, -12.4, .5), (.1, 0, -.35), 60, 3.2)
    def at(s, t):
        for e, j, x, y, r, ph in D:
            if j is None: e.radius = r * (1.25 + .12 * math.sin(math.tau * (t * 2 + x))); continue
            p = (t + ph) % 1; q = p; fall = max(0, .55 * q + 5.2 * q ** 3 - j * r * .62 * min(1, p / .2)); e.co = (x, y, .3 - fall); e.radius = max(.001, r * min(1, p / .12) * (1 if p < .9 else (1 - p) / .1))
        o.rotation_euler[2] = math.radians(-26 + 5 * math.sin(math.tau * t)); mp.inputs["Rotation"].default_value[2] = .4 * math.sin(math.tau * t); mb.update_tag()
    return at
if __name__ == "__main__": run(setup, "gold")
