import bpy, math, sys, random
from mathutils import Vector
def clean(w, h, spp, frames=96, fps=24):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    s.render.engine = "CYCLES"; c = s.cycles; c.device = "CPU"; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.03
    c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 10; c.glossy_bounces = 6; c.transmission_bounces = 10; c.sample_clamp_indirect = 6; c.caustics_reflective = False; c.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y, s.render.fps = w, h, fps; s.frame_start, s.frame_end = 1, frames; s.render.threads_mode = "AUTO"; s.render.use_persistent_data = True
    s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"
    w_ = bpy.data.worlds.new("w"); s.world = w_; w_.use_nodes = True; w_.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1); return s
def env(s, strength=1.0, scale=1.0, tint=(1, .32, .2), turn=0.0, bands=2.2):
    """A studio you only see in reflections: soft wide panels with thin colored edges. The background itself stays black."""
    t = s.world.node_tree; n = t.nodes; L = t.links; n.clear()
    co = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (0.5, 0.35, turn); mp.name = "turn"; L.new(co.outputs["Generated"], mp.inputs[0])
    nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = bands * scale; nz.inputs["Detail"].default_value = 0; nz.inputs["Distortion"].default_value = 0.7; L.new(mp.outputs[0], nz.inputs["Vector"])
    r = n.new("ShaderNodeValToRGB"); L.new(nz.outputs[0], r.inputs[0]); c = r.color_ramp; c.interpolation = "EASE"
    stops = [(0.0, (.004, .005, .008)), (.40, (.012, .014, .022)), (.468, (.05, .06, .1)), (.49, (.25, .45, 1.0)), (.505, (1, 1, 1)), (.535, (.8, .82, .88)), (.60, (.2, .21, .25)), (.655, (.1, .1, .12)), (.675, tint), (.69, (.05, .03, .03)), (1, (.004, .004, .006))]
    while len(c.elements) < len(stops): c.elements.new(0.5)
    for e, (p, col) in zip(c.elements, stops): e.position = p; e.color = (*col, 1)
    bg = n.new("ShaderNodeBackground"); L.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength; bk = n.new("ShaderNodeBackground"); bk.inputs[0].default_value = (0, 0, 0, 1)
    lp = n.new("ShaderNodeLightPath"); mx = n.new("ShaderNodeMixShader"); L.new(lp.outputs["Is Camera Ray"], mx.inputs[0]); L.new(bg.outputs[0], mx.inputs[1]); L.new(bk.outputs[0], mx.inputs[2]); o = n.new("ShaderNodeOutputWorld"); L.new(mx.outputs[0], o.inputs[0]); return mp
def mat(name, color, metal=0, rough=0.1, trans=0, ior=1.45, coat=0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; i = b.inputs
    i["Base Color"].default_value = (*color, 1); i["Metallic"].default_value = metal; i["Roughness"].default_value = rough; i["Transmission Weight"].default_value = trans; i["IOR"].default_value = ior; i["Coat Weight"].default_value = coat; i["Coat Roughness"].default_value = 0.02
    if emit: i["Emission Color"].default_value = (*emit[0], 1); i["Emission Strength"].default_value = emit[1]
    return m
def look(o, at): o.rotation_euler = (Vector(at) - o.location).to_track_quat("-Z", "Y").to_euler()
def strip(loc, at, sx, sy, power, color=(1, 1, 1), seen=False):
    l = bpy.data.lights.new("l", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y, l.energy, l.color = sx, sy, power, color
    o = bpy.data.objects.new("l", l); o.location = loc; bpy.context.collection.objects.link(o); look(o, at); o.visible_camera = seen; return o
def camera(loc, at, lens=70, f=None, focus=None):
    c = bpy.data.cameras.new("c"); c.lens = lens; o = bpy.data.objects.new("c", c); o.location = loc; bpy.context.collection.objects.link(o); look(o, at); bpy.context.scene.camera = o
    if f: c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = focus or (Vector(loc) - Vector(at)).length
    return o
FR = 80
def bake(objs, at, s, spin=()):
    """Write the motion down as keyframes so the camera can blur it like a real one."""
    for f in range(0, FR + 2):
        at(s, ((f - 1) % FR) / FR)
        for o in objs:
            for p in ("location", "rotation_euler", "scale"): o.keyframe_insert(p, frame=f)
    for a in bpy.data.actions:
        for l in a.layers:
            for st in l.strips:
                for cb in st.channelbags:
                    for c in cb.fcurves:
                        for k in c.keyframe_points: k.interpolation = "LINEAR"
def run(setup, name):
    import os, time
    w, h, spp = map(int, sys.argv[1:4]); fr = sys.argv[4]; out = sys.argv[5]; s = clean(w, h, spp); got = setup(s); at, objs = got if isinstance(got, tuple) else (got, None)
    if objs: bake(objs, at, s); s.render.use_motion_blur = True; s.render.motion_blur_shutter = .3
    fs = [int(x) for x in fr.split(",")] if "-" not in fr else list(range(int(fr.split("-")[0]), int(fr.split("-")[1]) + 1))
    s.render.image_settings.file_format = "JPEG"; s.render.image_settings.quality = 96
    for f in fs:
        p = f"{out}/{name}_{f:03d}.jpg"
        if os.path.exists(p): continue
        t = time.time(); s.frame_set(f)
        if not objs: at(s, (f - 1) / FR)
        else: at.world(s, (f - 1) / FR) if hasattr(at, "world") else None
        s.render.filepath = p; bpy.ops.render.render(write_still=True); print("done", name, f, round(time.time() - t, 1), flush=True)
