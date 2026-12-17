// SPDX-License-Identifier: MIT
import * as T from '../vendor/three.module.min.js';
const color=n=>new T.Color(n);
const palette=[
 [0,0xffda82],[2,0xe9ce68],[3.5,0xb5d965],[8,0x71c957],[17,0x389e57],
 [25,0x257656],[30,0x689273],[34,0xb6b399],[37,0xe3d9bd],[39,0xfffcf2]
].map(([h,c])=>[h,color(c)]);
export const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
const hot=color(0xff6328),coal=color(0x944932);
const step=2,beach=7;
export function relief(data){
 const W=Math.ceil(data.width/step),H=Math.ceil(data.height/step);
 const N=W*H,cx=W>>1,cz=H>>1;
 const x=i=>(i%W-cx)*step,z=i=>(Math.floor(i/W)-cz)*step;
 const near=(a,b)=>(Math.round(b/step)+cz)*W+Math.round(a/step)+cx;
 const land=[],edge=[],base=new Float32Array(N),sand=new Uint8Array(N);
 const around=[1,-1,W,-W,1+W,1-W,W-1,-1-W];
 let loX=1e5,loZ=1e5,hiX=-1e5,hiZ=-1e5;
 for(let i=0;i<N;i++){
   if(i%W<2||i%W>=W-2||i<2*W||i>N-2*W)continue;
   const a=i%W*step,b=Math.floor(i/W)*step,v=data.heights[b*data.width+a];
   if(!v)continue;
   base[i]=3.25+Math.pow(Math.min(v/3900,1),.84)*45;
   land.push(i);loX=Math.min(loX,x(i));hiX=Math.max(hiX,x(i));loZ=Math.min(loZ,z(i));hiZ=Math.max(hiZ,z(i));
 }
 if(!land.length)throw Error('Empty terrain');
 for(const i of land){
   if(around.some(d=>!base[i+d])){edge.push(i);sand[i]=1;}
 }
 function smooth(src,amount=1){
   const copy=src.slice();
   for(const i of land){
     let v=copy[i]*4;
     for(const d of around)v+=copy[i+d]||copy[i];
     src[i]+=(v/12-copy[i])*amount;
   }
 }
 for(let k=0;k<3;k++)smooth(base);
 for(const i of edge)base[i]=Math.min(base[i],2.6);
 const positions=new Float32Array(N*3),colours=new Float32Array(N*3),indices=[],shore=new Set(),rim=new Map();
 for(let i=0;i<N;i++){
   positions[i*3]=x(i);positions[i*3+2]=z(i);
 }
 // Add a sandy fringe extending one sample beyond the height field.
 function tri(a,b,c){
   if(!(base[a]||base[b]||base[c]))return;
   indices.push(a,b,c);
   for(const [i,j] of [[a,b],[b,c],[c,a]]){
     if(base[i])continue;
     shore.add(i);
     if(base[j])continue;
     if(!rim.delete(j*N+i))rim.set(i*N+j,[i,j]);
   }
 }
 for(let i=0;i<N-W-1;i++){
   tri(i,i+W,i+1);tri(i+1,i+W,i+W+1);
 }
 const links=new Map();
 for(const [a,b] of rim.values()){
   if(!links.has(a))links.set(a,[]);
   if(!links.has(b))links.set(b,[]);
   links.get(a).push(b);links.get(b).push(a);
 }
 for(let k=0;k<3;k++){
   const p=positions.slice();
   for(const [i,list] of links){
     for(const a of [0,2]){
       positions[i*3+a]=.48*p[i*3+a]+.52*list.reduce((v,j)=>v+p[j*3+a],0)/list.length;
     }
   }
 }
 for(const i of shore)color(0xffda87).toArray(colours,i*3);
 // Offset each shoreline along its own normals, including outlying islands.
 const splash=positions.slice(),shoreNormal=new Float32Array(positions.length);
 for(const [i,j] of rim.values()){
   const a=i*3,b=j*3;
   for(const k of [a,b]){
     shoreNormal[k]+=positions[a+2]-positions[b+2];
     shoreNormal[k+2]+=positions[b]-positions[a];
   }
 }
 for(const i of shore){
   const n=i*3,dx=shoreNormal[n],dz=shoreNormal[n+2];
   const s=(3.1+.57*Math.sin(i*.47))/Math.max(.01,Math.hypot(dx,dz));
   splash[n]+=s*dx;splash[n+2]+=s*dz;
 }
 const surf=new T.BufferGeometry();
 surf.setAttribute('position',new T.BufferAttribute(splash,3));surf.setIndex(indices);
 const foam=new T.Mesh(surf,new T.MeshBasicMaterial({color:0xc6f8df,side:T.DoubleSide}));
 foam.position.y=-7.04;
 const group=new T.Group();group.name='Taiwan';
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(positions,3));
 geo.setAttribute('color',new T.BufferAttribute(colours,3));
 geo.setIndex(indices);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide});
 const surface=new T.Mesh(geo,mat);
 surface.name='Mountain ranges';surface.receiveShadow=surface.castShadow=true;
 group.add(surface);
 const bands=[[0,0xffd37b],[-1.8,0xffb968],[-2,0xe78947],[-3.8,0xcc6d41],[-4.15,0xf3a052],[-5.5,0xe48a4e],[-beach,0x995343]];
 const sides=[],shades=[],faces=[];
 for(const [a,b] of rim.values()){
   const start=sides.length/3;
   for(const [level,tint] of bands){
     for(const i of [a,b]){
       sides.push(positions[3*i],level,positions[3*i+2]);
       color(tint).toArray(shades,shades.length);
     }
   }
   for(let k=0;k<bands.length-1;k++){
     const j=start+k*2;faces.push(j,j+2,j+1,j+1,j+2,j+3);
   }
 }
 const sideGeo=new T.BufferGeometry();
 sideGeo.setAttribute('position',new T.Float32BufferAttribute(sides,3));
 sideGeo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
 sideGeo.setIndex(faces);sideGeo.computeVertexNormals();
 const strata=new T.Mesh(sideGeo,mat);strata.name='Coastal strata';group.add(strata);
 const floor=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:0x965236,side:T.DoubleSide}));
 const floorPos=positions.slice();
 for(let i=0;i<N;i++)floorPos[3*i+1]=-beach;
 floor.geometry.setAttribute('position',new T.BufferAttribute(floorPos,3));floor.geometry.setIndex(indices.slice().reverse());floor.geometry.computeVertexNormals();
 floor.name='Base';group.add(floor);
 const tint=new T.Color();
 function refresh(state){
   const {h,heat,river}=state;
   for(const i of land){
     positions[3*i+1]=h[i];
     const k=palette.findIndex(p=>p[0]>h[i]);
     if(k<0)tint.copy(palette.at(-1)[1]);
     else{
       const [a,u]=palette[k-1],[b,v]=palette[k];
       tint.lerpColors(u,v,(h[i]-a)/(b-a));
     }
     if(heat[i])tint.lerp(coal,Math.min(heat[i]*2.4,1)).lerp(hot,Math.max(0,(heat[i]-.68)*3));
     if(river[i])tint.lerp(stream,river[i]/255);
     tint.toArray(colours,3*i);
   }
   geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;
   geo.computeVertexNormals();geo.computeBoundingSphere();
 }
 const stream=color(0x3cc5e4);
 function height(h,a,b){
   const u=a/step+cx,v=b/step+cz;
   if(u<0||u>=W-1||v<0||v>=H-1)return -beach;
   const i=Math.floor(v)*W+Math.floor(u),r=u%1,t=v%1;
   if(!h[i]&&!h[i+1]&&!h[i+W]&&!h[i+W+1])return -beach;
   return r+t<=1?h[i]*(1-r-t)+h[i+1]*r+h[i+W]*t:
       h[i+W+1]*(r+t-1)+h[i+1]*(1-t)+h[i+W]*(1-r);
 }
 function circle(a,b,r,fn){
   const c=near(a,b),n=Math.ceil(r/step);
   for(let q=-n;q<=n;q++)for(let p=-n;p<=n;p++){
     const i=c+q*W+p;
     if(!base[i])continue;
     const d=Math.hypot(x(i)-a,z(i)-b)/r;
     if(d<1)fn(i,d);
   }
 }
 function sculpt(state,tool,a,b,r,strength){
   const {h,heat,river}=state;
   const previous=tool==='erode'?h.slice():null,centre=h[near(a,b)];
   circle(a,b,r,(i,d)=>{
     const f=(1-d*d)**2;
     if(tool==='rise')h[i]+=strength*f;
     if(tool==='volcano'){
       const rim=d<.24?(d/.24)**1.5:Math.pow((1-d)/.76,1.3);
       h[i]=h[i]*(1-f*.66)+(centre||base[i])*f*.66+(rim*.76+.24*f)*strength;
       heat[i]=Math.max(0,Math.min(1,(.78-d)*1.62));
     }else heat[i]=Math.max(0,heat[i]-f*strength*.1);
     if(tool==='erode'){
       const mean=around.reduce((sum,d)=>sum+(previous[i+d]||previous[i]),0)/8;
       h[i]+=((mean-previous[i])*.8-strength)*f;
     }
     h[i]=clamp(h[i],sand[i]?1.3:2.95,sand[i]?4:68);
     if(previous)h[i]=Math.min(previous[i],h[i]);
     if(tool!=='erode'&&f>.2)river[i]=0;
   });
 }
 // Lowest-cost drainage path to a coast. Penalize uphill cuts heavily.
 // In a closed basin this chooses the lowest spillway, then cuts a channel.
 function drain(state,start){
   const {h,river,heat}=state;
   if(!base[start])return [];
   const cost=new Float32Array(N).fill(Infinity),parent=new Int32Array(N).fill(-1);
   const heap=[];
   function push(i,score){
     cost[i]=score;
     let n=heap.length;
     while(n&&heap[(n-1)>>1][1]>score){heap[n]=heap[(n-1)>>1];n=(n-1)>>1;}
     heap[n]=[i,score];
   }
   function pop(){
     const first=heap[0],end=heap.pop();
     if(heap.length){
       let i=0,j=1;
       while(j<heap.length){
         if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++;
         if(end[1]<=heap[j][1])break;
         heap[i]=heap[j];i=j;j=2*i+1;
       }
       heap[i]=end;
     }
     return first;
   }
   let end=start;
   push(start,0);
   while(heap.length){
     const [i,total]=pop();
     if(total>cost[i]+.001)continue;
     if(sand[i]){end=i;break;}
     for(const d of around){
       const j=i+d;
       if(!base[j])continue;
       const uphill=Math.max(0,h[j]-h[i]);
       const next=total+(Math.abs(d)===1||Math.abs(d)===W?1:1.414)+uphill*14+.12*h[j];
       if(next<cost[j]){parent[j]=i;push(j,next);}
     }
   }
   const route=[];
   for(let i=end;i!==-1;i=parent[i])route.unshift(i);
   let last=Infinity;
   for(const i of route){
     h[i]=Math.min(h[i],last*.997,Math.max(.8,Math.min(last-.035,h[i]-.9)));
     last=h[i];heat[i]=0;river[i]=255;
   }
   // Cut banks only after freezing the entire river bed. A steep bank
   // must never raise a lower neighbour, particularly at the coast.
   for(const i of route){
     circle(x(i),z(i),4.1,(j,d)=>{
       if(i===j||river[j]===255)return;
       h[j]=Math.min(h[j],Math.max(h[i],h[j]-(1-d)*1.35));
       river[j]=Math.max(river[j],Math.floor((1-d)*197));
     });
   }
   return route;
 }
 function reset(){
   return {h:base.slice(),heat:new Float32Array(N),river:new Uint8Array(N),trees:[],huts:[],tracks:[],rivers:[],badges:0};
 }
 return {group,surface,foam,x,z,near,height,refresh,reset,land,edge,sand,base,sculpt,drain,loX,loZ,hiX,hiZ};
}
