# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
from pathlib import Path
import os,bpy,json
from mathutils import Vector
from collections import Counter
p=Path(__file__).resolve().parent
dest=p/'pack'
bpy.ops.wm.open_mainfile(filepath=str(dest/'Taiwan_Everyday_150.blend'),load_ui=False)
roots=[o for o in bpy.context.scene.objects if 'GLB_scale' in o]
assert len(roots)==150
for root in roots:
    assert len(root.children)>1
    bounds=[ob.matrix_world@Vector(v) for ob in root.children for v in ob.bound_box]
    c=sum((Vector(q) for q in bounds),Vector())/len(bounds)
    assert (c-root.location).length<2.5,(root.name,c,root.location)
    assert not any('Face.' in ob.name for ob in root.children)
    print('ROOT',root.name,len(root.children),flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
paths=sorted((dest/'GLB').glob('*.glb'))
assert len(paths)==150
for file in paths:
    bpy.ops.import_scene.gltf(filepath=str(file))
    obs=list(bpy.context.scene.objects)
    assert len(obs)=={14:2,15:3,59:2,93:2,94:2}.get(int(file.name.split('_')[0]),1),(file,len(obs))
    assert all(o.type=='MESH' and len(o.data.vertices)>0 and len(o.material_slots)>0 for o in obs)
    assert not any(o.name.endswith('.face') for o in obs)
    print('OK',file.name,sum(len(o.data.polygons) for o in obs),flush=True)
    bpy.data.batch_remove(obs)
print('All 150 re-imported',flush=True)
