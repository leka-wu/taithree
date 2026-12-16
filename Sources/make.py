# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
"""Run using Blender 5.2 in background mode. See README."""
import bpy,sys,os,importlib,json,math,struct,time,traceback
import numpy as np
from pathlib import Path
from mathutils import Vector,Matrix
D=Path(__file__).resolve().parent
sys.path.insert(0,str(D))
from toy import *
names=json.loads((D/'names.json').read_text())
opts=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
quality='test' if 'test' in opts else 'final'
dest=D/'test' if quality=='test' else D/'pack'
for folder in ['GLB','Previews']:(dest/folder).mkdir(exist_ok=True,parents=True)
ids=[int(k) for k in opts if k.isdigit()] or list(range(1,len(names)+1))
def clear():
    bpy.data.batch_remove(list(bpy.data.objects))
    scene=bpy.context.scene
    scene.unit_settings.system='METRIC'
    scene.unit_settings.scale_length=1.
    return scene
def make(i):
    base=set(bpy.data.objects)
    src='rain' if i in [14,15] else 'kitchen' if i<=10 else 'street' if i<=20 else 'food' if i<=30 else 'houses' if i<=36 else 'road' if i<=40 else 'home' if i<=50 else 'snacks' if i<=60 else 'places' if i<=73 else 'memories' if i<=86 else 'treats' if i<=100 else 'island' if i<=110 else 'stationery' if i<=130 and i!=121 else 'streetnews'
    getattr(importlib.import_module(src),f'm{i:02d}')()
    obs=[o for o in bpy.data.objects if o not in base]
    bpy.context.view_layer.update()
    return obs
def geom(obs):
    deps=bpy.context.evaluated_depsgraph_get()
    arrs={}
    for o in obs:
        if o.type not in ['MESH','CURVE']:continue
        ev=o.evaluated_get(deps)
        m=ev.to_mesh()
        m.calc_loop_triangles()
        if not len(m.loop_triangles):
            ev.to_mesh_clear();continue
        n=len(m.loops)
        pos=np.empty(len(m.vertices)*3,'f')
        m.vertices.foreach_get('co',pos)
        ix=np.empty(n,'i')
        m.loops.foreach_get('vertex_index',ix)
        norm=np.empty(n*3,'f')
        m.corner_normals.foreach_get('vector',norm)
        tris=np.empty(len(m.loop_triangles)*3,'i')
        m.loop_triangles.foreach_get('loops',tris)
        w=np.array(o.matrix_world)
        A=w[:3,:3]
        v=pos.reshape(-1,3)[ix]@A.T+w[:3,3]
        nr=norm.reshape(-1,3)@np.linalg.inv(A)
        nr/=np.maximum(np.linalg.norm(nr,axis=1,keepdims=True),1e-9)
        if np.linalg.det(A)<0:tris=tris.reshape(-1,3)[:,::-1].flatten()
        col=o.data.materials[0]
        group=o.get('part','body')
        if len(o.data.materials)==1:
            arrs.setdefault((group,col.name),[]).append((v,nr,tris))
        else:
            mats=np.array([t.material_index for t in m.loop_triangles])
            for slot in np.unique(mats):
                chunk=tris.reshape(-1,3)[mats==slot].reshape(-1)
                keys,indices=np.unique(chunk,return_inverse=True)
                arrs.setdefault((group,o.data.materials[slot].name),[]).append((v[keys],nr[keys],indices.reshape(-1)))
        ev.to_mesh_clear()
    allv=np.vstack([a for group in arrs.values() for a,b,c in group])
    lo,hi=allv.min(0),allv.max(0)
    center=(lo+hi)/2;center[2]=lo[2]
    return arrs,center,hi-lo,allv
def write_glb(i,path,arrs,center,scale):
    g={'asset':{'version':'2.0','generator':'Taiwan Daily / procedural toy collection'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'materials':[],'buffers':[],'bufferViews':[],'accessors':[]}
    g['asset'].update(copyright='© 2026 樂咖 / Leka Wu · 呆灣有影 · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · https://daiwan.lekawu.com/',extras=dict(license='CC-BY-4.0',source='https://daiwan.lekawu.com/',notice='As is without warranty. Credit the author, link the license and state changes.'))
    blob=bytearray()
    def acc(a,kind,target):
        a=np.ascontiguousarray(a)
        while len(blob)%4:blob.append(0)
        k=len(g['bufferViews'])
        g['bufferViews'].append(dict(buffer=0,byteOffset=len(blob),byteLength=a.nbytes,target=target))
        blob.extend(a.tobytes())
        g['accessors'].append(dict(bufferView=k,componentType={'f':5126,'H':5123,'I':5125}[a.dtype.char],count=len(a),type=kind,min=a.min(axis=0).reshape(-1).tolist(),max=a.max(axis=0).reshape(-1).tolist()))
        return k
    tri_count=0
    parts={}
    for (group,mname),data in sorted(arrs.items()):
        poly=[];offset=0
        for v,n,t in data:
            poly.append(t+offset)
            offset+=len(v)
        v=(np.vstack([x[0] for x in data])-center)*scale
        n=np.vstack([x[1] for x in data])
        # Z-up to glTF Y-up
        a=np.hstack([v[:,[0,2,1]]*[1,1,-1],n[:,[0,2,1]]*[1,1,-1]]).astype('<f4')
        a[:,3:]=a[:,3:].round(5)
        valid=np.linalg.norm(a[:,3:],axis=1)>.5
        a[~valid,3:]=[0,1,0]
        uniq,inv=np.unique(np.ascontiguousarray(a).view('V24').reshape(-1),return_inverse=True)
        vn=uniq.view('f').reshape(-1,6)
        index=inv.reshape(-1)[np.concatenate(poly)].reshape(-1,3)
        index=index[(index[:,0]!=index[:,1])&(index[:,0]!=index[:,2])&(index[:,2]!=index[:,1])]
        if not len(index):continue
        index=index.flatten().astype('H' if len(vn)<65536 else 'I')
        tri_count+=len(index)//3
        material=bpy.data.materials[mname]
        shader=material.node_tree.nodes.get('Principled BSDF')
        j=len(g['materials'])
        g['materials'].append(dict(name=mname,doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=list(material.diffuse_color),metallicFactor=shader.inputs['Metallic'].default_value,roughnessFactor=shader.inputs['Roughness'].default_value)))
        prim=dict(attributes=dict(POSITION=acc(vn[:,:3],'VEC3',34962),NORMAL=acc(vn[:,3:],'VEC3',34962)),indices=acc(index,'SCALAR',34963),material=j)
        parts.setdefault(group,[]).append(prim)
    for group,pp in parts.items():
        name=names[i-1][1]+'.'+group
        k=len(g['nodes'])
        g['meshes'].append(dict(name=name,primitives=pp))
        g['nodes'].append(dict(name=name,mesh=k))
        g['scenes'][0]['nodes'].append(k)
    while len(blob)%4:blob.append(0)
    g['buffers']=[dict(byteLength=len(blob))]
    js=json.dumps(g,separators=(',',':')).encode()
    js+=b' '*((-len(js))%4)
    path.write_bytes(struct.pack('<4s4I',b'glTF',2,len(blob)+len(js)+28,len(js),0x4e4f534a)+js+struct.pack('<I4s',len(blob),b'BIN\x00')+blob)
    return tri_count
def studio(i,scene,vs,path):
    def link(name,data):
        o=bpy.data.objects.new(name,data)
        scene.collection.objects.link(o);return o
    def aim(o,where):
        o.rotation_euler=(Vector(where)-o.location).to_track_quat('-Z','Y').to_euler()
    cam=link('Lens',bpy.data.cameras.new('Lens'))
    cam.data.type='ORTHO'
    cam.location=json.loads((D/'camera.json').read_text()).get(str(i),(3,-9,4.3))
    aim(cam,(0,0,0))
    R=np.array(cam.rotation_euler.to_matrix())
    pr=vs@R
    mid=(pr.min(0)+pr.max(0))/2
    cam.location+=Vector(R@mid)
    cam.data.ortho_scale=float((pr.max(0)-pr.min(0))[:2].max())*1.21
    scene.camera=cam
    world=bpy.data.worlds.new('Daylight')
    scene.world=world;world.use_nodes=True
    bg=world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value=(.94,.965,1,1)
    bg.inputs[1].default_value=.49
    for name,p,energy,size,col in [('Softbox',(-3,-4,6),590,3.6,(1,.93,.84)),('Fill',(4,-3,3.8),171,4,(.83,.93,1)),('Edge',(1.5,3.5,5),460,3,(1,.94,.81))]:
        L=link(name,bpy.data.lights.new(name,'AREA'))
        L.data.shape='DISK';L.data.energy=energy;L.data.size=size;L.data.color=col
        L.location=p;aim(L,(0,0,.8))
    floor=['#F6E9D4','#DFEDEB','#FFE4DB','#DFEDEB','#F6E9D4','#FFE4DB','#DFEDEB','#F6E9D4','#FFE4DB'][(i-1)//10 if i<=60 else 6 if i<=73 else 7 if i<=86 else 8]
    if i>100:floor=["#F8EAD4","#E0EFED","#FFE6DE","#E2EDEE"][(i-101)//5%4]
    if i==101:floor="C6E4DA"
    o=mesh([(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[(0,1,2,3)],floor)
    o.location.z=-.001
    scene.render.engine='CYCLES'
    if 'metal' in opts:
        pref=bpy.context.preferences.addons['cycles'].preferences
        pref.compute_device_type='METAL'
        pref.refresh_devices()
        for dev in pref.devices:dev.use=dev.type=='METAL'
        scene.cycles.device='GPU'
    scene.cycles.samples=4 if quality=='test' else (12 if i<=40 or 61<=i<=73 else 10)
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=3
    scene.cycles.diffuse_bounces=2
    scene.cycles.glossy_bounces=2
    scene.cycles.sample_clamp_indirect=3
    scene.render.resolution_percentage=100
    scene.render.resolution_x=scene.render.resolution_y=440 if quality=='test' else (800 if i<=40 or 61<=i<=73 else 640)
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGB'
    scene.render.use_stamp_filename=False
    scene.render.filepath=str(path)
    scene.view_settings.view_transform='Khronos PBR Neutral'
    scene.view_settings.exposure=-.49
    bpy.ops.render.render(write_still=True)
def one(i):
    scene=clear()
    obs=make(i)
    arrs,center,dims,allv=geom(obs)
    title,en,meters=names[i-1]
    label=f'{i:02d}_{en}'
    sf=meters/dims.max()
    t=write_glb(i,dest/'GLB'/(label+'.glb'),arrs,center,sf)
    print('EXPORTED',i,len(obs),'parts',t,'triangles','dims',dims*sf,flush=True)
    if 'norender' not in opts:
        a=2./dims.max()
        mat=Matrix.Scale(a,4)@Matrix.Translation(Vector(-center))
        for ob in obs:
            if not ob.parent:ob.matrix_world=mat@ob.matrix_world
        studio(i,scene,(allv-center)*a,dest/'Previews'/(label+'.png'))
if __name__=='__main__':
    for i in ids:
        try:one(i)
        except Exception:
            traceback.print_exc();print('ERROR',i,flush=True);raise
