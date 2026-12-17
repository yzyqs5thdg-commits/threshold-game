"""Builds the two friends' doll (people.json, glTF with its geometry inside) from people_model.py.

    python gallery/world/export_people.py

The file holds every part of the doll at the origin; people3d.js joins them up by the measures carried in the glTF's `extras`."""
import base64, json, os, sys
import bpy
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import kit, people_model

bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene; kit.scene = scene; kit.DETAIL = 2
people_model.build(); tris = 0
for o in scene.objects: o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.calc_loop_triangles(); tris += len(o.data.loop_triangles)
tmp = os.path.join(HERE, '_tmp_people')
bpy.ops.export_scene.gltf(filepath=tmp + '.gltf', export_format='GLTF_SEPARATE', export_normals=False, export_texcoords=False, export_vertex_color='NONE', export_apply=False, export_yup=True, export_cameras=False, export_lights=False, export_animations=False)
doc = json.load(open(tmp + '.gltf'))
for buf in doc['buffers']:
    raw = open(os.path.join(HERE, buf['uri']), 'rb').read(); os.remove(os.path.join(HERE, buf['uri'])); buf['uri'] = 'data:application/octet-stream;base64,' + base64.b64encode(raw).decode('ascii')
os.remove(tmp + '.gltf'); doc['extras'] = dict(m=people_model.MEASURES)
out = os.path.join(HERE, 'people.json')
with open(out, 'w') as fh: json.dump(doc, fh, separators=(',', ':'))
print(f'people: {len(scene.objects)} parts · {tris} triangles · {os.path.getsize(out) / 1e6:.2f} MB')
for o in sorted(scene.objects, key=lambda o: -len(o.data.loop_triangles))[:8]: print('  ', o.name, len(o.data.loop_triangles))
