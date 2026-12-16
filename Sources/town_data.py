# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: MIT
from pathlib import Path
import json,numpy as np,struct,gzip
D=Path(__file__).resolve().parent
b=(D/'pack/Coast.glb').read_bytes();l=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+l])
def get(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]
    ar=np.frombuffer(b,offset=l+28+v['byteOffset'],dtype={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']],count=a['count']*(3 if a['type']=='VEC3' else 1))
    return ar.reshape(a['count'],-1)
vertices=[];norms=[];colors=[];idx=[];light=[];targets=[];off=0;cum=0;cum2=0;blocks=[]
for rid in g['scenes'][0]['nodes']:
    root=g['nodes'][rid];num=root.get('extras',{}).get('number',0)
    s=root.get('scale',[1])[0];x,y,z=root.get('translation',[0,0,0]);r=root.get('rotation',[0,0,0,1])
    co=1-2*r[1]**2;si=2*r[1]*r[3]
    # Convert glTF Y-up to right-handed Z-up world positions.
    A=np.array([[co,si,0],[0,0,1],[si,-co,0]])
    parts=[]
    for k in root.get('children',[rid]):
        for p in g['meshes'][g['nodes'][k]['mesh']]['primitives']:
            pos=get(p['attributes']['POSITION'])@A*s+[x,-z,y];n=get(p['attributes']['NORMAL'])@A
            mat=g['materials'][p['material']]['pbrMetallicRoughness']
            rgb=np.array(mat['baseColorFactor'][:3]);col=np.where(rgb<.0031308,rgb*12.92,1.055*rgb**(1/2.4)-.055)
            orig=get(p['indices']).ravel().astype('i')
            used,first,back=np.unique(orig,return_index=True,return_inverse=True)
            order=first.argsort();remap=used[order];tri=order.argsort()[back.ravel()].reshape(-1,3)
            parts.append((pos[remap],n[remap],col,tri))
    lo=np.min([q[0].min(0) for q in parts],0);hi=np.max([q[0].max(0) for q in parts],0)
    start=cum;start2=cum2
    for pos,n,col,tri in parts:
        vertices.append(pos);norms.append(n);colors.append(np.tile(np.r_[col*255,num],(len(pos),1)))
        idx.append((tri.ravel()+off).astype('<i4'));cum+=tri.size
        if num:
            h=np.round((pos-lo)*((74 if num>=31 and num<=40 or num>=68 else 43)/(hi-lo).max())).astype(np.int32)
            key=h[:,0]+128*h[:,1]+16384*h[:,2]
            _,first,rev=np.unique(key,return_index=True,return_inverse=True)
            simple=first[rev.ravel()[tri]]
            aa,bb,cc=simple.T
            simple=simple[(aa!=bb)&(aa!=cc)&(bb!=cc)]
        else:simple=tri
        light.append((simple.ravel()+off).astype('<i4'));cum2+=simple.size
        off+=len(pos)
    center=(lo+hi)*.5
    blocks.append([num,start,cum-start,start2,cum2-start2,*center.round(4).tolist(),*(.5*(hi-lo)).round(4).tolist()])
    if num:targets.append(dict(id=num,title=root['name'].split('  ')[1],area=root['extras']['zone'],p=center.round(4).tolist(),size=round(float((hi-lo).max()),4),a=round(2*np.arcsin(r[1]),4)))
def planes(a):return np.ascontiguousarray(a).view('u1').T.copy().tobytes()
def compress_indices(t):
    t=np.concatenate(t)
    delta=np.diff(t,prepend=np.int32(0))
    zz=(delta<<1)^(delta>>31)
    return planes(zz.reshape(-1,1))
pos=np.vstack(vertices);assert abs(pos).max()<15.9
raw=planes(np.rint(pos*2048).astype('<i2'))+planes(np.rint(np.vstack(norms)*127).astype('i1'))+planes(np.rint(np.vstack(colors)).astype('u1'))+compress_indices(idx)+compress_indices(light)
blob=gzip.compress(raw,compresslevel=4,mtime=0)
print('verts',off,'tris',cum//3,'fast',cum2//3,'bytes',len(raw),'packed',len(blob))
(D/'town.gz').write_bytes(blob)
(D/'town.json').write_text(json.dumps(dict(count=off,idx=cum,fast=cum2,blocks=blocks,list=targets),ensure_ascii=False))
