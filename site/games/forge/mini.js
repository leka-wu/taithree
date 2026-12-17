// SPDX-License-Identifier: MIT
import * as T from '../vendor/three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const box=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,10,7),pine=new T.ConeGeometry(.5,1,10);
const cyl=new T.CylinderGeometry(.5,.5,1,12),dots=new T.SphereGeometry(.5,6,4);
const colour=new T.Color(),meshMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide});
const p=new T.Vector3(),normal=new T.Vector3(),normalMatrix=new T.Matrix3(),matrix=new T.Matrix4(),quat=new T.Quaternion();
const euler=new T.Euler(0,0,0,'YXZ');
// Merge our little painted components by material to avoid issuing a draw
// call for every twig, roof tile and sleeper on a phone.
class Kit{
 constructor(){this.p=[];this.n=[];this.c=[];this.f=[];}
 part(geo,tint,x,y,z,w,h,d,az=0,tilt=0,pitch=0){
   const i0=this.p.length/3,a=geo.attributes;
   colour.set(tint);
   matrix.compose(p.set(x,y,z),quat.setFromEuler(euler.set(pitch,az,tilt,'YXZ')),normal.set(w,h,d));
   normalMatrix.getNormalMatrix(matrix);
   for(let i=0;i<a.position.count;i++){
     p.fromBufferAttribute(a.position,i).applyMatrix4(matrix);this.p.push(p.x,p.y,p.z);
     normal.fromBufferAttribute(a.normal,i).applyMatrix3(normalMatrix).normalize();this.n.push(normal.x,normal.y,normal.z);
     this.c.push(colour.r,colour.g,colour.b);
   }
   for(const v of geo.index.array)this.f.push(i0+v);
 }
 beam(a,b,w,h,tint){
   const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y;
   const d=Math.hypot(dx,dz),l=Math.hypot(d,dy);
   this.part(box,tint,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,w,h,l+.08,Math.atan2(dx,dz),0,-Math.atan2(dy,d));
 }
 mesh(name){
   const geo=new T.BufferGeometry();
   for(const [key,v] of [['position',this.p],['normal',this.n],['color',this.c]])geo.setAttribute(key,new T.Float32BufferAttribute(v,3));
   geo.setIndex(this.f);
   const m=new T.Mesh(geo,meshMat);m.name=name;
   m.castShadow=m.receiveShadow=true;
   return m;
 }
}
export function woodland(state,Y){
 const k=new Kit();
 for(const [x,z,s,index] of state.trees){
   const y=Y(x,z);
   const t=(g,c,height,w,h,d=w,off=0)=>k.part(g,c,x+off*s,y+height*s,z,w*s,h*s,d*s);
   t(box,0x80512f,1.2,1.22,5.6);
   const palette=[0x0d7955,0x538b27,0x048c69,0x0a604e,0xde713b,0x8dba38];
   const c=palette[index%palette.length];
   if(index%2===0){
      t(ball,c,5,5.4,6.7);t(dots,c,4.4,4,4.1,4,1.6);
   }else{
      t(pine,c,4.6,6.4,7);t(pine,c,7.1,4.8,6.1);
   }
 }
 for(const [x,z,a] of state.huts){
   const y=Math.max(Y(x,z),...[-4,4].flatMap(dx=>[-3,3].map(dz=>Y(x+dx,z+dz)-1.5)));
   const part=(g,c,dx,dy,dz,w,h,d,tilt=0)=>k.part(g,c,x+dx*Math.cos(a)+dz*Math.sin(a),y+dy,z-dx*Math.sin(a)+dz*Math.cos(a),w,h,d,a,tilt);
   const depth=Math.max(4.9,y-Y(x,z)+5);
   part(box,0x814825,0,1.95-depth/2,0,12,depth,10);
   part(box,0xeb9e4c,0,2.8,0,11,5.2,8);
   part(box,0xffce85,0,5.15,0,6.86,6.86,7.96,Math.PI/4);
   for(const sign of [-1,1]){
     part(box,0xba392b,3.05*sign,7.18,0,8.55,1.38,11,-sign*.664);
     part(box,0xf25e33,3.05*sign,7.67,0,8.55,.72,11.18,-sign*.664);
     part(box,0x195962,sign*3.43,3,4.17,2.41,2.38,.43);
     part(box,0xfff0ab,sign*3.43,3,4.44,1.74,1.64,.16);
     part(box,0x844428,sign*3.43,3,4.54,.23,1.66,.14);
     part(box,0xffdd86,sign*5.58,3,0,.53,2.22,3);
     part(box,0x68472c,sign*5.63,3,0,.58,1.8,2.45);
   }
   part(box,0xc03526,0,9.75,0,1.1,1.2,11.36);
   part(box,0x265761,0,2.62,4.27,2.55,4.78,.6);
   part(box,0xeab96c,0,.75,5.16,4.4,1,1.84);
   part(cyl,0xffdf82,0,7,4.12,1.57,.36,1.57);
   part(box,0x82412c,-3.25,8,-2.8,1.63,4.5,1.71);
   part(box,0x402e21,-3.25,10.4,-2.8,2.26,.78,2.12);
 }
 return k.mesh('Forest and mountain lodges');
}
export function waterways(paths,Y,map){
 const builder=new Kit();
 for(const path of paths){
   let previous;
   for(const index of path){
     const x=map.x(index),z=map.z(index);
     const at=V(x,Y(x,z)+.19,z);
     if(previous)builder.beam(previous,at,1.93,.33,0x44cde0);
     builder.part(cyl,0x46cde5,x,at.y,z,1.96,.36,1.96);
     previous=at;
   }
   if(previous){
     builder.part(ball,0xa8f5eb,previous.x,previous.y-.62,previous.z,4.9,1.5,4.9);
   }
 }
 const m=builder.mesh('Watercourses');
 m.castShadow=false;return m;
}
function trainEngine(){
 const k=new Kit();
 const p=(...args)=>k.part(...args);
 p(box,0x3f3840,0,1.1,0,5.6,1.36,10.9);
 p(box,0xce3122,0,3.6,-2,5.3,4.8,5.5);
 p(box,0xffc039,0,2.55,-2,5.48,.75,5.71);
 p(box,0x263c50,0,6.25,-2,6.6,.84,6.42);
 p(cyl,0x354256,0,3.08,2.99,3.9,5,3.9,0,0,Math.PI/2);
 p(cyl,0xc82f24,0,3.08,5.5,3.9,.43,3.9,0,0,Math.PI/2);
 p(cyl,0xffd657,0,3.08,5.9,1.47,.52,1.47,0,0,Math.PI/2);
 p(cyl,0x222a36,0,5.29,3.6,1.2,2,1.2);p(cyl,0x19232c,0,6.5,3.6,2,.73,2);
 for(const sign of [-1,1]){
    p(box,0xffecaf,sign*2.66,4.43,-1.9,.13,2,3.58);
    p(box,0x9de2e6,sign*1.27,4.43,.81,1.76,1.93,.25);
    p(box,0x9de2e6,sign*1.27,4.43,-4.81,1.76,1.93,.25);
    for(const z of [-3,0,3])p(cyl,0x1a2936,sign*2.17,.6,z,2,.97,2,0,Math.PI/2);
 }
 return k.mesh('Mountain railway engine');
}
export function railway(nodes,Y){
 const k=new Kit();
 const pts=nodes.map(([x,z])=>V(x,0,z));
 const spline=new T.CatmullRomCurve3(pts);
 const sections=Math.max(6,Math.ceil(spline.getLength()/2.45));
 const path=spline.getSpacedPoints(sections);
 // A short raised viaduct follows the hillside. Level adjacent track
 // segments in both directions to prevent sudden vertical changes.
 const y=path.map(q=>Y(q.x,q.z));
 path.forEach((q,i)=>{
   const dir=path[Math.min(i+1,sections)].clone().sub(path[Math.max(i-1,0)]);dir.y=0;dir.normalize();
   const left=Y(q.x-2.2*dir.z,q.z+2.2*dir.x),right=Y(q.x+2.2*dir.z,q.z-2.2*dir.x);
   q.y=Math.max(y[i]+1.1,left+.64,right+.64,1.8);
 });
 for(let i=1;i<=sections;i++)path[i].y=Math.max(path[i].y,path[i-1].y-1.4);
 for(let i=sections-1;i>=0;i--)path[i].y=Math.max(path[i].y,path[i+1].y-1.4);
 const rails=[null,null];
 for(let i=0;i<path.length;i++){
   const q=path[i],dir=path[Math.min(i+1,sections)].clone().sub(path[Math.max(i-1,0)]);
   const rot=Math.atan2(dir.x,dir.z);
   k.part(box,0x96542b,q.x,q.y-.48,q.z,6.1,.7,1.43,rot);
   if(i%3===0){
     const height=Math.max(1,q.y-y[i]+.45);
     k.part(box,0x745451,q.x,q.y-height/2-.71,q.z,3.66,height,1.5,rot);
   }
   for(let j=0;j<2;j++){
     const s=(j?1:-1)*1.96;
     const at=V(q.x+s*Math.cos(rot),q.y+.02,q.z-s*Math.sin(rot));
     if(rails[j])k.beam(rails[j],at,.55,.46,0x264653);
     rails[j]=at;
   }
 }
 const root=new T.Group(),engine=trainEngine();engine.castShadow=false;root.add(k.mesh('Mountain railway'),engine);
 const line=new T.CatmullRomCurve3(path),speed=12/Math.max(18,line.getLength());
 const a=V(),b=V();
 function animate(t){
   const u=(t*speed)%2;
   line.getPointAt(u<1?u:2-u,a);
   line.getTangentAt(u<1?u:2-u,b);
   engine.position.copy(a);engine.position.y+=.69;
   engine.rotation.set(-Math.atan2(b.y,Math.hypot(b.x,b.z)),Math.atan2(b.x,b.z),0,'YXZ');
 }
 animate(0);
 return {root,animate};
}
export function wavelets(){
 const k=new Kit();
 let seed=55;
 const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 for(let i=0;i<1750;i++){
   const x=(random()-.5)*1010,z=(random()-.5)*940;
   k.part(dots,[0xb7f1df,0x68d3cf,0x64cec8,0x72d9cf][i%4],x,-6.94,z,random()*9+2,.12,random()*1.15+.45);
 }
 const trail=k.mesh('Ripples');trail.castShadow=false;
 trail.material=new T.MeshBasicMaterial({vertexColors:true});return trail;
}
export function cloud(){
 const k=new Kit();
 for(const [w,x,h,z] of [[16,-8,9,0],[23,0,15,0],[14,10,8,2],[14,-3,9,5]]){
   k.part(ball,0xffffff,x,h*.39,z,w,h,w*.78);
 }
 const m=k.mesh('Cloud');m.castShadow=false;return m;
}
