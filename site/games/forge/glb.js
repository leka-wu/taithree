// SPDX-License-Identifier: MIT
// This writer handles the indexed, solid-colour geometry used in the sandbox.
// Bake all object transforms, including the current train positions. 1 unit = 1 mm.
export function sculpture(root){
 const credit='© 2026 樂咖 / Leka Wu · 台灣有影 · https://taiuan.lekawu.com/ · Original game artwork CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · Taiwan subset, resampled & modified from NOAA NCEI, ETOPO 2022 15 Arc-Second Global Relief Model, https://doi.org/10.25921/fd45-gt74 (accessed 2026-12-17)';
 const doc={
   asset:{version:'2.0',generator:'台灣有影 · 台灣造山運動',copyright:credit,
     extras:{note:'遊戲示意模型，地形經過誇張及玩家編輯，非測量資料。Game illustration with exaggerated and edited terrain.'}},
   scene:0,scenes:[{name:'我的台灣島',nodes:[]}],nodes:[],meshes:[],buffers:[{byteLength:0}],
   bufferViews:[],accessors:[],materials:[{name:'Matte clay',doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.85}}]
 };
 const blocks=[];
 let length=0;
 function data(typed,dimensions,target){
   const bytes=new Uint8Array(typed.buffer,typed.byteOffset,typed.byteLength);
   const view=doc.bufferViews.push({buffer:0,byteOffset:length,byteLength:bytes.length,target})-1;
   blocks.push({bytes,at:length});length=(length+bytes.length+3)&~3;
   const componentType=typed instanceof Float32Array?5126:typed instanceof Uint32Array?5125:5123;
   const acc={bufferView:view,componentType,count:typed.length/dimensions,type:dimensions===1?'SCALAR':'VEC3'};
   if(dimensions===3){
     acc.min=[Infinity,Infinity,Infinity];acc.max=[-Infinity,-Infinity,-Infinity];
     for(let j=0;j<typed.length;j++){
       const v=typed[j];
       if(!Number.isFinite(v))throw Error('Non-finite vertex');
       acc.min[j%3]=Math.min(acc.min[j%3],v);acc.max[j%3]=Math.max(acc.max[j%3],v);
     }
   }
   return doc.accessors.push(acc)-1;
 }
 root.updateMatrixWorld(true);
 root.traverseVisible(m=>{
   if(!m.isMesh||!m.geometry.index?.count)return;
   const geo=m.geometry.clone().applyMatrix4(m.matrixWorld);
   geo.translate(0,7,0).scale(.001,.001,.001);
   const a=geo.attributes;
   // Discard unreferenced ocean grid points and unused cap vertices.
   const refs=new Int32Array(a.position.count).fill(-1),used=[];
   const indices=geo.index.array.map(index=>{
     if(refs[index]===-1)refs[index]=used.push(index)-1;
     return refs[index];
   });
   function compact(attr){
     const dst=new Float32Array(3*used.length);
     if(!attr)return dst.fill(1);
     for(let j=0;j<used.length;j++){
       const n=used[j]*3;
       for(let c=0;c<3;c++)dst[j*3+c]=attr.array[n+c];
     }
     return dst;
   }
   const attributes={POSITION:data(compact(a.position),3,34962)};
   if(a.normal){
     const normals=compact(a.normal);
     for(let j=0;j<normals.length;j+=3){
       if(!normals[j]&&!normals[j+1]&&!normals[j+2])normals[j+1]=1;
     }
     attributes.NORMAL=data(normals,3,34962);
   }
   const colours=compact(a.color),tint=m.material.color.toArray();
   for(let i=0;i<colours.length;i++)colours[i]=Math.min(1,Math.max(0,colours[i]*tint[i%3]));
   attributes.COLOR_0=data(colours,3,34962);
   const primitive={attributes,indices:data(indices,1,34963),material:0};
   const mesh=doc.meshes.push({name:m.name,primitives:[primitive]})-1;
   doc.scenes[0].nodes.push(doc.nodes.push({name:m.name,mesh})-1);
   geo.dispose();
 });
 doc.buffers[0].byteLength=length;
 const json=new TextEncoder().encode(JSON.stringify(doc)),n=(json.length+3)&~3;
 const result=new Uint8Array(28+n+length),v=new DataView(result.buffer);
 const u=(offset,value)=>v.setUint32(offset,value,true);
 u(0,0x46546c67);u(4,2);u(8,result.length);u(12,n);u(16,0x4e4f534a);
 result.fill(32,20,20+n);result.set(json,20);u(20+n,length);u(24+n,0x004e4942);
 for(const {bytes,at} of blocks)result.set(bytes,28+n+at);
 return new Blob([result],{type:'model/gltf-binary'});
}
