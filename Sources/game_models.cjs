// SPDX-License-Identifier: MIT
// Rebuild only the lightweight game meshes. The original GLBs and their hashes stay intact.
// Node 22 with meshoptimizer 0.22.0 (build time only).
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { MeshoptSimplifier: simplify } = require('meshoptimizer');
const root = path.join(__dirname,'..');
const dest = path.join(root,'site','games','figures');
const catalog = require(path.join(root,'catalog.json'));
function parts(name) {
  const glb = fs.readFileSync(path.join(root,'GLB',name));
  const n = glb.readUInt32LE(12);
  const doc = JSON.parse(glb.toString('utf8',20,20+n));
  function array(i) {
    const a = doc.accessors[i], view = doc.bufferViews[a.bufferView];
    const Type = {5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
    assert(!view.byteStride && !a.byteOffset);
    return new Type(glb.buffer, glb.byteOffset+28+n+view.byteOffset, a.count*(a.type==='VEC3'?3:1));
  }
  return doc.meshes.flatMap(mesh=>mesh.primitives.map(p=>{
    const factors=doc.materials[p.material].pbrMetallicRoughness.baseColorFactor;
    return {
      p:array(p.attributes.POSITION), n:array(p.attributes.NORMAL), i:array(p.indices),
      rgb:factors.slice(0,3).map(c=>Math.round(255*(c<.0031308?12.92*c:1.055*c**(1/2.4)-.055)))
    };
  }));
}
function build(item) {
  const primitives = parts(item.file);
  // Simplify each colour separately. Normal weights keep highlights on rounded edges.
  const vertices = [], indices = [];
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
  const ratio = Math.min(.50,5500/item.tris);
  for (const {p,n,i,rgb} of primitives) {
    const goal=Math.min(i.length, Math.max(42,3*Math.ceil(i.length*ratio/3)));
    const [out] = simplify.simplifyWithAttributes(new Uint32Array(i),p,3,n,3,[.035,.035,.035],null,goal,.047);
    const used = new Map();
    for (const vi of out) {
      const k = vi*3;
      if (!used.has(vi)) {
        for (let d=0; d<3; d++) {
          low[d] = Math.min(low[d],p[k+d]);
          high[d] = Math.max(high[d],p[k+d]);
        }
        used.set(vi,vertices.length);
        vertices.push([p[k],p[k+1],p[k+2],n[k],n[k+1],n[k+2],...rgb]);
      }
      indices.push(used.get(vi));
    }
  }
  const length = Math.max(...high.map((v,d)=>v-low[d]));
  assert(length>0 && vertices.length>0 && vertices.length<65536 && indices.length%3===0);
  // Header, packed positions / normals / sRGB, then 16-bit triangle indices.
  const out=Buffer.alloc(8+12*vertices.length+indices.length*2);
  out.writeUInt32LE(vertices.length); out.writeUInt32LE(indices.length,4);
  for (const [i,v] of vertices.entries()) {
    const k=8+i*12;
    for(let d=0;d<3;d++){
      const x=(v[d]-(low[d]+high[d])*.5)/length;
      out.writeInt16LE(Math.round(x*65534),k+2*d);
      out.writeInt8(Math.round(v[d+3]*127),k+6+d);
      out.writeUInt8(v[d+6],k+9+d);
    }
  }
  new Uint16Array(out.buffer,out.byteOffset+8+12*vertices.length,indices.length).set(indices);
  fs.writeFileSync(path.join(dest,item.id+'.bin'),out);
  return [item.id,item.tris,indices.length/3,out.length];
}
simplify.ready.then(()=>{
  simplify.useExperimentalFeatures=true;
  fs.mkdirSync(dest,{recursive:true});
  for(const item of catalog)console.log(...build(item));
});
