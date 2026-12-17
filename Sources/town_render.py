# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from make import *
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=clear();scene.name='海線小鎮'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.import_scene.gltf(filepath=str(D/'pack'/'Coast.glb'))
groups={}
roots=[o for o in scene.objects if 'number' in o]
assert len(roots)==62 or ('test' in opts and len(roots)==60)
for ob in list(scene.objects):
    root=ob.parent or ob
    area=root.get('zone','小鎮地景')
    if area not in groups:
        groups[area]=bpy.data.collections.new(area);scene.collection.children.link(groups[area])
    for col in list(ob.users_collection):col.objects.unlink(ob)
    groups[area].objects.link(ob)
    ob.select_set(False)
assert set(range(1,61))<=set(x['number'] for x in roots)
print('Confirmed',len(roots),'numbered assets',len(groups),'districts',flush=True)
stage=bpy.data.collections.new('攝影棚');scene.collection.children.link(stage)
def link(n,d):
    ob=bpy.data.objects.new(n,d);stage.objects.link(ob);return ob
bpy.context.view_layer.update()
verts=[ob.matrix_world@Vector(v) for ob in bpy.data.objects if ob.type in {'MESH','CURVE'} for v in ob.bound_box]
cam=link('Coast',bpy.data.cameras.new('Coast'))
scene.camera=cam
cam.data.type='ORTHO'
cam.rotation_euler=Vector((-5.1,18.1,-17.03)).to_track_quat('-Z','Y').to_euler()
R=cam.rotation_euler.to_matrix()
corners=np.array(verts)@np.array(R)
mid=(corners.min(0)+corners.max(0))/2
target=R@Vector(mid)
cam.location=target+R@Vector((0,0,36))
cam.data.ortho_scale=max(np.ptp(corners,axis=0)[:2]*[1.,1.54])*1.045
floor=mesh([(-80,-80,0),(80,-80,0),(80,80,0),(-80,80,0)],[(0,1,2,3)],'#FFEBCA')
floor.location.z=-1.072
scene.collection.objects.unlink(floor);stage.objects.link(floor)
world=bpy.data.worlds.new('Soft day');scene.world=world;world.use_nodes=True
world.node_tree.nodes.get('Background').inputs[0].default_value=(.914,.947,1.,1)
world.node_tree.nodes.get('Background').inputs[1].default_value=.563
for n,p,energy,size,col in [('Key',(-11,-13,20),7950,10.,(1,.876,.71)),('Bounce',(14,-7,13),3025,12.,(.83,.933,1)),('Sky',(-1,14,17),8140,10.5,(1,.982,.87))]:
    L=link(n,bpy.data.lights.new(n,'AREA'))
    L.data.shape='DISK';L.data.size=size;L.data.energy=energy;L.data.color=col
    L.location=p;L.rotation_euler=(Vector((0,0,1))-L.location).to_track_quat('-Z','Y').to_euler()
scene.render.engine='CYCLES'
scene.cycles.samples=4 if quality=='test' else 16
scene.cycles.max_bounces=4;scene.cycles.diffuse_bounces=2;scene.cycles.glossy_bounces=2
scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
scene.render.resolution_x,scene.render.resolution_y=(1152,748) if quality=='test' else (2400,1560)
scene.view_settings.view_transform='Khronos PBR Neutral';scene.view_settings.exposure=-.61
scene.render.image_settings.file_format='PNG'
scene.render.use_stamp_filename=False
scene.render.filepath='//Coast.png'
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            s=area.spaces.active
            s.region_3d.view_perspective='ORTHO';s.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
            s.region_3d.view_distance=32.8;s.region_3d.view_location=target
            s.shading.type='SOLID';s.shading.color_type='MATERIAL';s.shading.light='STUDIO';s.shading.studio_light='paint.sl'
            s.shading.show_cavity=True;s.shading.cavity_type='BOTH';s.overlay.show_overlays=False
bpy.context.view_layer.update()
scene['Copyright']='© 2026 樂咖 / Leka Wu · 台灣有影 · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · https://taiuan.lekawu.com/'
scene['License']='https://creativecommons.org/licenses/by/4.0/'
scene['Source']='https://taiuan.lekawu.com/'
if quality!='test':bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Coast.blend'),compress=True)
scene.render.filepath=str(dest/'Coast.png')
bpy.ops.render.render(write_still=True)
