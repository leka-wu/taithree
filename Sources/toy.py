# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
"""Soft little objects. Positive Z is up and -Y is front. Sizes are full lengths."""
from math import *
import bpy,bmesh
from mathutils import Vector,Matrix,Euler
P=dict(mint='62CDB1',jade='258E7A',cream='FFF1D5',white='FFFCF3',red='F25753',pink='FF9DAC',yellow='FFC44A',blue='529BDD',navy='335976',orange='F58B48',cocoa='542F2D',steel='BDCDD1',lilac='AD9BDF')
Z=(0,0,0)
def linear(x):
    return x/12.92 if x<0.04045 else ((x+.055)/1.055)**2.4
def mat(c):
    if isinstance(c,bpy.types.Material):return c
    code=P.get(c,c).lstrip('#').upper()
    key='M.'+code
    m=bpy.data.materials.get(key)
    if m:return m
    m=bpy.data.materials.new(key)
    rgb=tuple(linear(int(code[i:i+2],16)/255) for i in (0,2,4))+(1.0,)
    m.diffuse_color=rgb
    m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=rgb
    b.inputs['Roughness'].default_value=.29 if code in ('FBC029','FBC322','FFE777','E85A2D','BDCDD1','F25753','258E7A','F84442') else .44
    b.inputs['Specular IOR Level'].default_value=.30
    b.inputs['Metallic'].default_value=.25 if code=='BDCDD1' else 0.
    return m
def obj(geo,c,p=Z,rot=Z,name='Piece'):
    ob=bpy.data.objects.new(name,geo)
    bpy.context.collection.objects.link(ob)
    geo.materials.append(mat(c))
    ob.location=p
    ob.rotation_euler=rot
    return ob
def mesh(verts,faces,c,bevel=0,smooth=True):
    me=bpy.data.meshes.new('Shape')
    me.from_pydata(verts,[],faces)
    me.update()
    bm=bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    if bevel>0:
        edges=[e for e in bm.edges if e.is_manifold and e.calc_face_angle(0)>.48]
        if edges:
            bmesh.ops.bevel(bm,geom=edges,offset=bevel,segments=5,affect='EDGES',clamp_overlap=True,profile=.5)
    for f in bm.faces:f.smooth=smooth
    if smooth:
        for e in bm.edges:e.smooth=e.calc_face_angle(0)<0.86
    bm.to_mesh(me)
    bm.free()
    me.update()
    return obj(me,c)
def place(o,p,rot,name):
    o.location=p
    o.rotation_euler=rot
    o.name=name
    return o
def box(p,size,c,r=.08,rot=Z):
    x,y,z=[abs(a)*.5 for a in size]
    vs=[(i*x,j*y,k*z) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
    fs=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]
    return place(mesh(vs,fs,c,min(x*.995,y*.995,z*.995,r)),p,rot,'SoftBlock')
def lathe(p,profile,c,rot=Z,n=64):
    vs=[];fs=[];prev=[]
    cs=[(cos(tau*i/n),sin(tau*i/n)) for i in range(n)]
    for rad,z in profile:
        if abs(rad)<1.e-7:
            row=[len(vs)]*n
            vs.append((0,0,z))
        else:
            row=list(range(len(vs),len(vs)+n))
            vs.extend([(rad*ca,rad*sa,z) for ca,sa in cs])
        if prev:
            for j in range(n):
                f=tuple(dict.fromkeys([prev[j-1],prev[j],row[j],row[j-1]]))
                if len(f)>2:fs.append(f)
        prev=row
    return place(mesh(vs,fs,c),p,rot,'Turned')
def ball(p,size,c,rot=Z):
    x,y,z=[abs(a)*.5 for a in size]
    n=16 if max(size)<.11 else 24 if max(size)<.45 else 36
    k=n//2
    o=lathe(p,[(cos(pi*i/k-pi/2),sin(pi*i/k-pi/2)) for i in range(k+1)],c,rot,n)
    o.scale=(x,y,z)
    o.name='Dumpling'
    return o
def cone(p,r1,r2,h,c,b=.03,rot=Z,n=48):
    d=h*.5
    b=max(0,min(b,d*.98,min(r1,r2)*.94))
    prof=[(0,-d)]
    if b>0:
        for i in range(6):
            u=pi*.5*i/5
            z=b*(1-cos(u))
            prof.append((r1+(r2-r1)*z/h-b*(1-sin(u)),-d+z))
        for i in range(6):
            u=pi*.5*i/5
            z=b*(1-sin(u))
            prof.append((r2+(r1-r2)*z/h-b*(1-cos(u)),d-z))
    else:
        if r1:prof.append((r1,-d))
        if r2:prof.append((r2,d))
    return lathe(p,prof+[(0,d)],c,rot,n)
def cyl(p,r,h,c,b=.035,rot=Z,n=48):
    return cone(p,r,r,h,c,b,rot,n)
def ring(p,r,t,c,rot=Z):
    vs=[];fs=[]
    n=56 if r>.28 else 32
    m=12 if t>.035 else 8
    for i in range(n):
        a=i*tau/n
        for j in range(m):
            q=j*tau/m
            vs.append(((r+t*cos(q))*cos(a),(r+t*cos(q))*sin(a),t*sin(q)))
            k=i*m+j; l=i*m+(j+1)%m
            fs.append((k,(k+m)%(n*m),(l+m)%(n*m),l))
    return place(mesh(vs,fs,c),p,rot,'Loop')
def tube(pts,t,c,smooth=True,cyclic=False):
    pts=[tuple(p) for p in pts]
    if cyclic and pts[0]==pts[-1]:pts=pts[:-1]
    geo=bpy.data.curves.new('Piping','CURVE')
    geo.dimensions='3D'
    geo.bevel_depth=t;geo.bevel_resolution=2 if t>.02 else 1
    geo.resolution_u=5 if len(pts)<14 else 2
    geo.use_fill_caps=True;geo.twist_mode='MINIMUM'
    s=geo.splines.new('BEZIER' if smooth else 'POLY')
    a=s.bezier_points if smooth else s.points
    a.add(len(pts)-1)
    for i,v in enumerate(pts):
        if smooth:
            a[i].co=v
            a[i].handle_left_type='AUTO'
            a[i].handle_right_type='AUTO'
        else:a[i].co=(*v,1.)
    s.use_cyclic_u=cyclic
    return obj(geo,c,name='Cord')
