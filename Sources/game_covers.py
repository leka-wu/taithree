# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
"""Render three original miniature sets from the published GLBs using Blender."""
import sys,json
from pathlib import Path
from math import radians as rad, sin, cos, pi
import bpy
from mathutils import Vector, Matrix, Euler
root=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(root/'Sources'))
from toy import box,ball,cone,cyl,ring,tube,mesh
items=json.loads((root/'catalog.json').read_text())
dest=root/'site/games'
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
test='test' in args

def piece(i,s,at,rotation=(0,0,0)):
    before=set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(root/'GLB'/items[i-1]['file']))
    shapes=[ob for ob in bpy.data.objects if ob not in before and ob.type=='MESH']
    pts=[ob.matrix_world@Vector(v) for ob in shapes for v in ob.bound_box]
    lo,hi=[Vector([f(p[k] for p in pts) for k in range(3)]) for f in (min,max)]
    factor=s/max(hi-lo)
    pose=Matrix.Translation(Vector(at))@Euler(tuple(map(rad,rotation)),'XYZ').to_matrix().to_4x4()@Matrix.Scale(factor,4)@Matrix.Translation(-.5*(hi+lo))
    for o in shapes:o.matrix_world=pose@o.matrix_world

def spark(at,r,color='FFF1BA',n=4):
    verts=[];faces=[]
    for y in (-r*.10,r*.10):
        for k in range(n*2):
            a=k*pi/n
            t=r*(.37 if k%2 else 1.)
            verts.append((at[0]+t*sin(a),at[1]+y,at[2]+t*cos(a)))
    m=n*2
    faces=[tuple(range(m)),tuple(range(m,m*2))]
    for j in range(m):faces.append((j,(j+1)%m,(j+1)%m+m,j+m))
    mesh(verts,faces,color,r*.07)
def cloud(x,y,z,s=1):
    for a,b,t in [(-.34,0,.63),(.04,.11,.85),(.4,-.04,.52)]:
        ball((x+s*a,y,z+b*s),(t*s,.47*s,t*.84*s),'FFFEEC')
def brawl():
    # Rounded banquet platter on a lacquered base.
    for z,r,h,c in [(-1.1,2.47,.27,'BB2922'),(-.99,2.59,.15,'FFA024'),(-.895,2.63,.17,'F5412D'),(-.8,2.37,.046,'FFD68D')]:
        cyl((0,0,z),r,h,c,.08,n=120)
    ring((0,0,-.77),2.25,.032,'F56132')
    piece(21,2.92,(-1.27,-.16,.71),(-5,19,-7))
    piece(22,2.38,(.98,-.72,.25),(28,-18,-12))
    piece(37,1.97,(1.09,.6,1.72),(3,-13,-52))
    for x,z,r in [(-2.19,1.48,.13),(-1.99,1.84,.19),(-1.56,2.16,.087),(-.11,-.42,.12),(.28,-.61,.09),(-.45,-.59,.09)]:
        ball((x,-.8,z),(r*2,)*3,'5D2825')
    spark((-.13,-.56,.98),.45,'FFD13B',7)
    spark((-2.37,0,.65),.24)
    spark((2.31,0,1.10),.27)
    for x,z,l,tilt in [(-.17,1.94,.50,-7),(.06,1.87,.32,18),(2.35,.53,.49,65),(-2.28,-.2,.52,-65)]:
        box((x,-.5,z),(.102,.114,l),'FFE396',.05,(0,rad(tilt),0))
    return 6.05,.28,19
def stack():
    piece(40,4.24,(-.16,0,-1.12),(0,-5,-64))
    piece(86,1.78,(.65,0,.43),(0,8,12))
    piece(1,1.41,(.93,0,1.82),(0,13,-13))
    piece(87,1.24,(-1.15,.25,.85),(-6,-25,9))
    piece(11,1.03,(-.58,.05,2.15),(5,-32,13))
    for x,z,b in [(-1.44,1.89,.27),(2.00,1.28,.29),(1.76,2.17,.19),(-2.16,.39,.19)]:
        spark((x,0,z),b,'FFF3B9')
    for x,y,z,s in [(-2.0,.5,-1.42,.66),(-2.29,.4,-1.47,.46),(1.62,.4,-1.59,.78),(2.07,.28,-1.54,.56),(2.43,.28,-1.5,.32)]:
        ball((x,y,z),(s,s,s),'FFFAE2')
    return 6.55,.22,15
def find():
    # An island vignette, with the object of the search inside the lens.
    cyl((-.13,0,-.94),2.53,.38,'299BA3',.14,n=120)
    cyl((-.13,0,-.77),2.5,.13,'57D4CE',.064,n=120)
    cyl((-.18,.24,-.62),2.16,.32,'F9C877',.13,n=120)
    cyl((-.18,.24,-.46),2.08,.15,'9CCA67',.07,n=120)
    piece(33,2.82,(-.58,.51,.38),(0,0,-20))
    piece(69,1.40,(-1.3,-1.67,-.39),(0,-7,-58))
    piece(13,1.43,(.84,-.89,.72),(0,-6,-12))
    for x,y,h in [(-1.78,-.45,1.13),(-2.08,-.21,.91),(.68,1.42,1.58),(1.3,.69,1.65)]:
        cyl((x,y,-.13),.086,.65,'904C31')
        ball((x,y,h/2-.06),(.61,.56,h),'439C5B')
    for x,y in [(-.4,-2.1),(-2,-.93),(.34,-1.8),(1.34,-1.43),(.95,-1.9)]:
        tube([(x-.17,y,-.684),(x,y+.04,-.684),(x+.15,y,-.684)],.031,'FBFFE9')
    c=(.84,-1.32,.90)
    ring(c,1.06,.125,'FFD055',(rad(68),0,0))
    ring(c,.932,.044,'244F57',(rad(68),0,0))
    a=Vector(c);b=Vector((.68,-.28,-.70))
    tube([a+b*1.05,a+b*1.43],.141,'FFC541',False)
    tube([a+b*1.38,a+b*2.15],.221,'175B65',False)
    ball(a+b*2.15,(.44,.44,.44),'175B65')
    spark((1.98,-1.18,1.84),.29,'FFF6B4')
    cloud(-1.72,.22,1.83,.92);cloud(.08,.89,1.98,.65)
    return 6.17,.23,27
def render(kind):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scale,z,angle=globals()[kind]()
    cam=bpy.data.objects.new('Lens',bpy.data.cameras.new('Lens'))
    scene.collection.objects.link(cam);scene.camera=cam
    cam.data.type='ORTHO';cam.data.ortho_scale=scale
    focus=Vector((0,0,z))
    cam.location=focus+Vector((0,-cos(rad(angle)),sin(rad(angle))))*16
    cam.rotation_euler=(focus-cam.location).to_track_quat('-Z','Y').to_euler()
    world=bpy.data.worlds.new('Morning');scene.world=world;world.use_nodes=True
    bg=world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value=(.94,.965,1,1);bg.inputs[1].default_value=.64
    for name,v,power,size,color in [('Key',(-4,-6,8),1070,5.3,(1,.91,.80)),('Fill',(5,-4,4),450,5.7,(.86,.95,1)),('Rim',(1,5,6),1250,4.2,(1,.93,.80))]:
        light=bpy.data.objects.new(name,bpy.data.lights.new(name,'AREA'))
        scene.collection.objects.link(light)
        light.data.shape='DISK';light.data.energy=power;light.data.size=size;light.data.color=color
        light.location=v;light.rotation_euler=(focus-light.location).to_track_quat('-Z','Y').to_euler()
    scene.render.engine='CYCLES'
    scene.cycles.samples=4 if test else 20
    scene.cycles.max_bounces=4;scene.cycles.use_denoising=True
    scene.cycles.diffuse_bounces=2;scene.cycles.glossy_bounces=2
    scene.render.resolution_percentage=100
    scene.render.resolution_x,scene.render.resolution_y=(460,410) if test else (1012,902)
    scene.render.film_transparent=True
    scene.view_settings.view_transform='Khronos PBR Neutral';scene.view_settings.exposure=-.50
    scene.render.image_settings.file_format='PNG' if test else 'WEBP'
    scene.render.image_settings.quality=94;scene.render.image_settings.color_mode='RGBA'
    scene.render.filepath=str((Path.cwd()/(kind+'.png')) if test else (dest/(kind+'.webp')))
    bpy.ops.render.render(write_still=True)
for name in ['brawl','stack','find']:
    if not any(k in args for k in ('brawl','stack','find')) or name in args:render(name)
