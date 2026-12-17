// SPDX-License-Identifier: MIT
// Original artwork by 樂咖 / Leka Wu · 台灣有影 · CC BY 4.0.
// Sources/game_models.cjs produces a single draw-call mesh per piece from its GLB.
import * as THREE from './vendor/three.module.min.js';
export {THREE};

let list;
export function catalog(){
  return list ||= fetch('/catalog.json?v=taigi2').then(response=>{
    if(!response.ok)throw Error('Catalog HTTP '+response.status);
    return response.json();
  }).catch(e=>{list=null;throw e;});
}
const cache = new Map();
const material = new THREE.MeshStandardMaterial({
  vertexColors:true, roughness:.59, metalness:.025, side:THREE.DoubleSide
});
const linear = Float32Array.from({length:256},(_,i)=>{
  const c=i/255;
  return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
});
async function geometry(id){
  const response=await fetch('/games/figures/'+id+'.bin');
  if(!response.ok)throw Error('Model '+id+' HTTP '+response.status);
  const data=await response.arrayBuffer();
  const view=new DataView(data), count=view.getUint32(0,true), length=view.getUint32(4,true);
  if(!count || !length || length%3 || count>=65536 || data.byteLength!==8+12*count+2*length)
    throw Error('Invalid model '+id);
  const positions=new Float32Array(count*3);
  const colors=new Float32Array(count*3);
  const normals=new Int8Array(count*3);
  for(let k=8,i=0;i<positions.length;i+=3,k+=12){
    for(let d=0;d<3;d++){
      positions[i+d]=view.getInt16(k+d*2,true)/65534;
      normals[i+d]=view.getInt8(k+6+d);
      colors[i+d]=linear[view.getUint8(k+9+d)];
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  geo.setAttribute('normal',new THREE.BufferAttribute(normals,3,true));
  geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
  geo.setIndex(new THREE.BufferAttribute(new Uint16Array(data,8+12*count,length),1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}
// Each call returns an independently moveable group with a centered pivot.
// The underlying buffers and material are shared across all instances in a game.
export async function model(id,size=1){
  id=Number(id);
  if(!Number.isInteger(id)||id<1||id>150)throw RangeError('Invalid model id');
  if(!cache.has(id))cache.set(id,geometry(id).catch(e=>{cache.delete(id);throw e;}));
  const mesh=new THREE.Mesh(await cache.get(id),material);
  mesh.castShadow=mesh.receiveShadow=true;
  const group=new THREE.Group();
  group.name='Taiuan '+id;
  group.userData.number=id;
  group.add(mesh);
  group.scale.setScalar(size);
  return group;
}
