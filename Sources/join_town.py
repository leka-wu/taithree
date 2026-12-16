# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: MIT
"""Combine the local scenery and the numbered glTF files. Preserve model-space origins and materials."""
from pathlib import Path
import json,struct,math,sys
D=Path(__file__).absolute().parent
P=D/'pack'
layout={int(i):v for i,v in json.loads((D/'layout.json').read_text()).items()}
names=json.loads((D/'names.json').read_text())
if 'draft' not in sys.argv:
    layout[68]=[-.7,7.575,.322,5.497,math.pi/2,'海線鐵路']
    layout[69]=[.338,-7.257,-.309,3.576,-math.pi/2-.109,'港邊']
def read(path):
    b=path.read_bytes();l=struct.unpack_from('<I',b,12)[0]
    return json.loads(b[20:20+l]),b[l+28:]
g={'asset':{'version':'2.0','generator':'Taiwan Everyday – Coast'},'scene':0,'scenes':[{'name':'海線小鎮','nodes':[]}],'nodes':[],'meshes':[],'materials':[],'buffers':[],'bufferViews':[],'accessors':[]}
blob=bytearray()
colors={}
def add(f,i,t=None):
    d,b=read(f)
    m0=len(g['meshes']);a0=len(g['accessors']);v0=len(g['bufferViews']);n0=len(g['nodes'])
    for v in d['bufferViews']:
        v['byteOffset']=v.get('byteOffset',0)+len(blob);g['bufferViews'].append(v)
    blob.extend(b)
    for a in d['accessors']:
        a['bufferView']+=v0;g['accessors'].append(a)
    for m in d['meshes']:
        for p in m['primitives']:
            mat=d['materials'][p['material']]
            key=json.dumps(mat,sort_keys=True)
            if key not in colors:
                colors[key]=len(g['materials'])
                g['materials'].append(mat)
            p['material']=colors[key]
            p['indices']+=a0
            for k in p['attributes']:p['attributes'][k]+=a0
        g['meshes'].append(m)
    nodes=[]
    for o in d['nodes']:
        assert set(o)=={'name','mesh'}
        o['mesh']+=m0;nodes.append(len(g['nodes']));g['nodes'].append(o)
    if t is None:g['scenes'][0]['nodes'].extend(nodes);return
    x,y,z,s,rot,area=t;name,en,sz=names[i-1]
    if len(nodes)==1:root=g['nodes'][n0]
    else:
        root=dict(children=nodes);n0=len(g['nodes']);g['nodes'].append(root)
    root.update(name=f'{i:02d}  {name}',translation=[x,z,-y],rotation=[0,math.sin(rot/2),0,math.cos(rot/2)],scale=[s/sz]*3,extras={'number':i,'zone':area})
    g['scenes'][0]['nodes'].append(n0)
add(D/'Terrain.glb',0)
for i in sorted(layout):add(P/'GLB'/(f'{i:02d}_'+names[i-1][1]+'.glb'),i,layout[i])
g['buffers']=[dict(byteLength=len(blob))]
g['asset']['copyright']='© 2026 樂咖 / Leka Wu · 呆灣有影 · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · https://daiwan.lekawu.com/'
js=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode()
js+=b' '*((-len(js))%4)
(P/'Coast.glb').write_bytes(struct.pack('<4s4I',b'glTF',2,len(blob)+len(js)+28,len(js),0x4e4f534a)+js+struct.pack('<I4s',len(blob),b'BIN\0')+blob)
print('Town:',len(layout),'items',len(blob),'bytes',len(g['materials']),'materials',len(g['meshes']),'meshes')
