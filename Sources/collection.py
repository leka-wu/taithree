# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
"""Generate one editable collection, all models in original units of metres."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).absolute().parent))
from make import *
scene=clear()
bpy.context.preferences.filepaths.save_version=0
scene.name='台灣有影 • Taiwan Everyday 150'
for c in list(scene.collection.children):bpy.data.collections.remove(c)
bpy.context.view_layer.update()
groups=[]
for name in ['01  灶腳時光','02  巷口散步','03  點心時間','04  街頭巷尾','05  家裡的寶','06  來呷好料','07  街坊鄰居','08  放學以後','09  果香食光','10  街景與山林','11  文具與校園','12  街頭日常','13  新聞現場']:
    group=bpy.data.collections.new(name)
    scene.collection.children.link(group)
    groups.append(group)
for i,(title,en,meters) in enumerate(names,1):
    obs=make(i)
    arrs,center,dims,allv=geom(obs)
    label=f'{i:02d}_{en}'
    sub=bpy.data.collections.new(f'{i:02d}  {title}  {en}')
    groups[(i-1)//10 if i<=60 else 6 if i<=73 else 7 if i<=86 else 8 if i<=100 else 12 if i==121 else 10 if i==146 else 9 if i<=110 else 10 if i<=130 else 11 if i<=142 else 12].children.link(sub)
    root=bpy.data.objects.new(f'{i:02d}  {title}',None)
    root.empty_display_type='CIRCLE';root.empty_display_size=.045
    sub.objects.link(root)
    subsets={}
    a=2.1/dims.max()
    off=Matrix.Scale(a,4) @ Matrix.Translation(Vector(-center))
    for ob in obs:
        if not ob.parent:
            ob.parent=root
            ob.matrix_basis=off@ob.matrix_basis
        for c in list(ob.users_collection):c.objects.unlink(ob)
        part=ob.get('part')
        if part and part not in subsets:
            subsets[part]=bpy.data.collections.new(f'{i:02d}  '+part)
            sub.children.link(subsets[part])
        subsets.get(part,sub).objects.link(ob)
        ob.name=f'{i:02d}.'+ob.name
    root.location=(((i-1)%10-4.5)*2.65,(7-(i-1)//10)*4.94,0)
    root.rotation_euler[2]=.25
    root['GLB_scale']=meters/2.1
    root['item']=label
    print('Built',label,len(obs),flush=True)
scene.world=bpy.data.worlds.new('Soft daylight')
scene.world.color=(.74,.81,.9)
scene.view_settings.view_transform='Khronos PBR Neutral'
scene.render.engine='CYCLES'
scene.cycles.samples=24
scene.cycles.use_denoising=True
scene.render.film_transparent=True
light_col=bpy.data.collections.new('Studio')
scene.collection.children.link(light_col)
for key,power,rot in [('Key',2.0,(.48,-.52,-.28)),('Fill',.62,(.93,.66,.35)),('Rim',1.05,(-1.05,.0,.4))]:
    light=bpy.data.lights.new(key,'SUN')
    light.energy=power;light.angle=.46
    ob=bpy.data.objects.new(key,light);light_col.objects.link(ob);ob.rotation_euler=rot;ob.location=(0,0,12)
cam=bpy.data.objects.new('Overview',bpy.data.cameras.new('Overview'))
light_col.objects.link(cam)
scene.camera=cam
cam.data.type='ORTHO'
cam.data.ortho_scale=46.5
scene.render.resolution_x=1700;scene.render.resolution_y=2750;scene.render.resolution_percentage=100
cam.rotation_euler=(pi/2-.642,0,0)
rot=cam.rotation_euler.to_quaternion()
cam.location=Vector((0,0,.83))+rot@Vector((0,0,48))
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            s=area.spaces.active
            s.region_3d.view_perspective='ORTHO'
            s.region_3d.view_rotation=rot
            s.region_3d.view_distance=43.2
            s.region_3d.view_location=Vector((0,0,.8))
            s.shading.type='SOLID';s.shading.color_type='MATERIAL'
            s.shading.light='STUDIO';s.shading.studio_light='paint.sl'
            s.shading.show_cavity=True;s.shading.cavity_type='BOTH'
            s.overlay.show_overlays=False
            s.shading.background_type='WORLD'
bpy.context.view_layer.update()
for o in bpy.context.selected_objects:o.select_set(False)
txt=bpy.data.texts.new('開始使用 • README')
txt.write('台灣有影 / Taiwan Everyday 150\n每個編號有一個父物件，移動它即可移動整組。在大綱視圖展開各件集合，可單獨編輯小零件。\n這是等大展示場景。需要接近實物的建議尺寸時，請匯入 GLB 或把父物件的 XYZ 縮放一起設為自訂屬性 GLB_scale 的值，並清除父物件的旋轉。\nAll geometry is editable. Each parent is turned slightly for display. Use GLB files to place individual items at their approximate metre scales.')
scene['Copyright']='© 2026 樂咖 / Leka Wu · 台灣有影 · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · https://taiuan.lekawu.com/'
scene['License']='https://creativecommons.org/licenses/by/4.0/'
scene['Source']='https://taiuan.lekawu.com/'
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Taiwan_Everyday_150.blend'),compress=True)
