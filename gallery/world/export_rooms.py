"""Builds the rooms' stage sets: one model per room (room-<id>.json, glTF with its geometry inside), from rooms/<id>.py.

    python gallery/world/export_rooms.py            every room
    python gallery/world/export_rooms.py bar jail   just these

Each rooms/<id>.py has a build() that models the room with kit.py and roomkit.py. Beside the geometry, the file carries
the notes the page needs (in the glTF's `extras`): marked spots, picture frames, camera, light, what moves and what
gives off smoke or light. rooms.js lists the rooms that have a set, so the page knows which to ask for."""
import base64, importlib, json, os, sys
import bpy
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import kit, roomkit

bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene; kit.scene = scene; kit.DETAIL = 2
ids = sys.argv[1:] or sorted(f[:-3] for f in os.listdir(os.path.join(HERE, 'rooms')) if f.endswith('.py') and not f.startswith('_'))
for rid in ids:
    for o in list(scene.objects): bpy.data.objects.remove(o, do_unlink=True)
    for me in list(bpy.data.meshes): bpy.data.meshes.remove(me)
    kit.ANIMS.clear(); kit.FX.clear(); roomkit.DATA.clear()
    importlib.import_module('rooms.' + rid).build()
    tris = 0
    for o in scene.objects: o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.calc_loop_triangles(); tris += len(o.data.loop_triangles)
    tmp = os.path.join(HERE, '_tmp_' + rid)
    bpy.ops.export_scene.gltf(filepath=tmp + '.gltf', export_format='GLTF_SEPARATE', export_normals=False, export_texcoords=False, export_vertex_color='NONE', export_apply=False, export_yup=True, export_cameras=False, export_lights=False, export_animations=False)
    doc = json.load(open(tmp + '.gltf'))
    for buf in doc['buffers']:
        raw = open(os.path.join(HERE, buf['uri']), 'rb').read(); os.remove(os.path.join(HERE, buf['uri'])); buf['uri'] = 'data:application/octet-stream;base64,' + base64.b64encode(raw).decode('ascii')
    os.remove(tmp + '.gltf'); doc['extras'] = dict(roomkit.DATA, anims=dict(kit.ANIMS), fx=list(kit.FX))
    out = os.path.join(HERE, f'room-{rid}.json')
    with open(out, 'w') as fh: json.dump(doc, fh, separators=(',', ':'))
    print(f'{rid}: {len(scene.objects)} objects · {tris} triangles · {os.path.getsize(out) / 1e6:.2f} MB · {len(kit.ANIMS)} moving · {len(roomkit.DATA["frames"])} frames')
have = sorted(f[5:-5] for f in os.listdir(HERE) if f.startswith('room-') and f.endswith('.json'))
with open(os.path.join(HERE, 'rooms.js'), 'w') as fh: fh.write('/* Written by export_rooms.py: the rooms that have a 3D set. */\nwindow.ROOMS = ' + json.dumps(have) + ';\n')
