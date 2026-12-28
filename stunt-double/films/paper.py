from studio import *
import numpy as np
def setup(s):
    """One endless till receipt, looping through the dark like a ribbon."""
    mp = env(s, .25, bands=.8); m = mat("paper", (.86, .85, .83), 0, .55); m.node_tree.nodes["Principled BSDF"].inputs["Subsurface Weight"].default_value = .15; m.use_backface_culling = False
    NU, NV = 900, 13; me = bpy.data.meshes.new("p"); me.from_pydata([(0, 0, 0)] * (NU * NV), [], [(i * NV + j, i * NV + j + 1, (i + 1) * NV + j + 1, (i + 1) * NV + j) for i in range(NU - 1) for j in range(NV - 1)]); me.materials.append(m); [setattr(p, "use_smooth", True) for p in me.polygons]
    uv = me.uv_layers.new(name="o"); vi = [l.vertex_index for l in me.loops]; uv.data.foreach_set("uv", [c for k in vi for c in ((k // NV) / NU, (k % NV) / (NV - 1))])
    # rows of printed marks, too soft to be words: it should read as a till receipt at a glance
    img = bpy.data.images.new("print", 6000, 256, float_buffer=False); px = np.ones((256, 6000, 4), "f"); r = random.Random(6); x = 20
    while x < 5960:
        if r.random() < .06: px[24:232, x:x + 3, :3] = .25; x += 34; continue
        a = r.randint(80, 150); y = 230
        while y > 230 - a: w = r.randint(5, 22); px[max(y - w, 100):y, x:x + 9, :3] = .16; y -= w + 5
        px[26:26 + r.randint(24, 46), x:x + 9, :3] = .16; x += 21 if r.random() > .12 else 52
    img.pixels.foreach_set(px.reshape(-1)); t = m.node_tree; tx = t.nodes.new("ShaderNodeTexImage"); tx.image = img; um = t.nodes.new("ShaderNodeUVMap"); um.uv_map = "o"; t.links.new(um.outputs[0], tx.inputs[0]); mu = t.nodes.new("ShaderNodeMix"); mu.data_type = "RGBA"; mu.blend_type = "MULTIPLY"; mu.inputs[0].default_value = 1; mu.inputs[7].default_value = (.86, .85, .83, 1); t.links.new(tx.outputs[0], mu.inputs[6]); t.links.new(mu.outputs[2], t.nodes["Principled BSDF"].inputs["Base Color"])
    o = bpy.data.objects.new("p", me); bpy.context.collection.objects.link(o); so = o.modifiers.new("s", "SOLIDIFY"); so.thickness = .008
    strip((-3, -2, 5), (0, 0, 0), 1.2, 4, 330); strip((5, 1, 0), (0, 0, 0), .6, 6, 300, (1, .3, .2)); strip((-4, 4, -1), (0, 0, 0), 1, 6, 480, (.7, .82, 1)); camera((0, -10.5, .5), (0, 0, 0), 55, 2.2)
    u = np.linspace(-1, 1, NU)
    def at(s, t):
        w = math.tau * t; a = u * 7.2
        c = np.stack([u * 5.6 + 1.15 * np.sin(a * 1.7 + w), 1.3 * np.cos(a * 1.25 + w) + .25 * np.sin(a * 3 + 2 * w), 1.25 * np.sin(a * 1.25 + w) + .35 * np.sin(a * .6 + w)], 1)
        T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; tw = .5 * np.sin(a * .9 + w) + .35
        up = np.stack([np.zeros(NU), np.sin(tw), np.cos(tw)], 1); B = up - (up * T).sum(1)[:, None] * T; B /= np.linalg.norm(B, axis=1)[:, None]; N = np.cross(T, B); v = np.linspace(-1, 1, NV)
        V = c[:, None] + B[:, None] * (v[None, :, None] * .4) + N[:, None] * ((v ** 2)[None, :, None] * .05); me.vertices.foreach_set("co", V.reshape(-1).astype("f")); me.update(); mp.inputs["Rotation"].default_value[2] = .3 * math.sin(w)
    return at
if __name__ == "__main__": run(setup, "paper")
