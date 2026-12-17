// SPDX-License-Identifier: MIT
import {THREE as T,model} from '../model.js'
// One scale for the rendered scenery, all arena boundaries and vehicle lanes.
// Models, body radii and dash distance remain independent of the floor size.
export const fieldScale=1.65
export const bounds={r:6.3*fieldScale,x:6.25*fieldScale,z:5.25*fieldScale}
const tau=Math.PI*2
const world=document.querySelector('#world'), backdrop=document.querySelector('#scenery')
let renderer,camera,aspect,arena=0,playing=false
const models=new Map(), active=new T.Group(), environment=new T.Group(), scene=new T.Scene()
const materials=new Map()
const dodec=new T.DodecahedronGeometry(1,0)
const geom={
  ball:new T.SphereGeometry(1,16,10),chip:dodec,box:new T.BoxGeometry(),
  arrow:new T.ConeGeometry(1,1,3),disk:new T.CylinderGeometry(1,1,1,80),
  ring:new T.TorusGeometry(1,.05,6,64),stroke:new T.TorusGeometry(1,.025,5,64),
  panel:new T.PlaneGeometry(),pill:new T.CapsuleGeometry(.5,.45,4,12)
}
function material(color,flat=false){
  const k=color+' '+flat
  if(!materials.has(k))materials.set(k,flat?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.8}))
  return materials.get(k)
}
function shape(group,key,col,x,y,z,w,h,d,flat=false){
  const mesh=new T.Mesh(geom[key],col.isMaterial?col:material(col,flat))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d)
  group.add(mesh)
  return mesh
}
function ring(group,color,x,y,z,size,fine=false){
  const m=shape(group,fine?'stroke':'ring',color,x,y,z,size,size,size,true)
  m.rotation.x=-Math.PI/2
  return m
}
function transparent(color,opacity){
  return new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false})
}
function canvasMap(size,paint){
  const c=document.createElement('canvas')
  c.width=c.height=size
  paint(c.getContext('2d'),size)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  return map
}
const shadowMap=canvasMap(64,c=>{
  const fill=c.createRadialGradient(32,32,0,32,32,32)
  fill.addColorStop(0,'#4816048c');fill.addColorStop(.5,'#48160448');fill.addColorStop(1,'#48160400')
  c.fillStyle=fill;c.fillRect(0,0,64,64)
})
const shadowMat=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false})
function shadow(group,x,y,z,w,d=w*.83){
  const m=shape(group,'panel',shadowMat,x,y,z,w,d,1)
  m.rotation.x=-Math.PI/2
  return m
}
const textures=[0,1,2].map(id=>new T.MeshBasicMaterial({map:canvasMap(1024,(c,s)=>{
  c.translate(512,512)
  const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
  const loop=(r,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
  if(id===0){
    c.fillStyle='#d54a36';c.fillRect(-512,-512,s,s)
    for(let i=0;i<36;i++){
      c.rotate(tau/36);c.fillStyle='#fff0a416';c.beginPath();c.moveTo(0,0);c.lineTo(500,10);c.lineTo(500,55);c.fill()
    }
    loop(503,18,'#8f2b23');loop(493,8,'#ffe29a');loop(451,3,'#ffc483')
    for(let i=0;i<54;i++){
      c.rotate(tau/54)
      for(let j=0;j<4;j++)dot(471+Math.cos(j*tau/4)*8,Math.sin(j*tau/4)*8,6,'#fca564')
      dot(471,0,4,'#fff8bc')
    }
    dot(0,0,314,'#922f26');dot(0,0,306,'#ffe8b6');dot(0,0,292,'#fff3d9')
    loop(283,3,'#318f82')
    for(let i=0;i<24;i++){
      c.rotate(tau/24)
      c.strokeStyle='#93c3a0';c.lineWidth=5;c.beginPath();c.arc(260,0,20,-1.6,1.6);c.stroke()
      dot(259,0,8,'#f1a679')
    }
    loop(226,3,'#318f82')
    for(let i=0;i<8;i++){
      c.rotate(tau/8);c.fillStyle='#f6d3a5';c.beginPath();c.ellipse(89,0,84,29,0,0,tau);c.fill()
    }
    dot(0,0,42,'#fff3d9')
  }else{
    const shades=id===1?['#e5b286','#eabb92','#efbe94','#efbb89']:['#b5d5cd','#d0e1d8','#c2dcd0','#bfd8ce']
    c.fillStyle=id===1?'#ae694e':'#91aaa7';c.fillRect(-512,-512,s,s)
    for(let x=-8;x<8;x++)for(let y=-8;y<8;y++){
      c.fillStyle=shades[(x*x+y*y+11*x+128)%4]
      c.fillRect(x*64+1,y*64+1,62,62)
      if(id===1&&y%2===0){c.fillStyle='#d3a07e';c.fillRect(x*64+2,y*64,1,63)}
    }
    c.strokeStyle=id===1?'#bc5134':'#276761';c.lineWidth=27;c.strokeRect(-497,-497,994,994)
    c.strokeStyle='#ffdf88';c.lineWidth=11;c.setLineDash([24,20]);c.strokeRect(-497,-497,994,994)
    c.setLineDash([])
    loop(200,6,'#faf2d195');loop(215,4,'#faf2d195');dot(0,0,55,'#faf2d195')
  }
})}))
export async function loadModel(id){
  if(!models.has(id))models.set(id,model(id,1).then(root=>{
    const box=new T.Box3().setFromObject(root)
    root.userData.height=box.max.y-box.min.y
    return root
  }).catch(e=>{models.delete(id);throw e}))
  return models.get(id)
}
const cache=new Map()
export async function prepare(ids){
  await Promise.all([...new Set(ids)].map(async id=>cache.set(id,await loadModel(id))))
}
function spawn(group,id,size,x,y,z,rot=0){
  const m=cache.get(id).clone()
  m.scale.multiplyScalar(size);m.position.set(x,y+size*m.userData.height*.5,z);m.rotation.y=rot;group.add(m)
  return m
}
const props=[[35,131,11,138,32],[33,138,42,13],[31,133,134,14]]
export function objectsFor(map){return props[map]}
function decorate(){
  environment.clear()
  environment.scale.setScalar(playing?fieldScale:1)
  const group=environment
  const tile=arena===0?'#bad1a5':arena===1?'#93bd93':'#9dcbd3'
  const base=arena===2?-4.9:-1.64
  const box=(...a)=>shape(group,'box',...a)
  const disk=(c,x,y,z,r,h)=>shape(group,'disk',c,x,y,z,r,h,r)
  const ball=(c,x,y,z,r)=>shape(group,'ball',c,x,y,z,r,r,r)
  const obj=(...a)=>spawn(group,...a)
  box(tile,0,base-.1,0,80,.2,80)
  function bushes(x,z,r){
    shadow(group,x,base+.01,z,r*4)
    for(let i=0;i<4;i++)ball(['#387f6c','#63a466','#7fba69','#5da95f'][i],x+r*Math.cos(i*2)*.72,base+r*(i===1?.71:.3),z+r*Math.sin(i*2)*.71,r*(1-i*.075))
  }
  function tree(x,z,r){
    disk('#926242',x,base+r*.75,z,r*.21,r*1.7)
    shadow(group,x,base+.01,z,r*3.7)
    ball('#3e8863',x,base+r*1.83,z,r*1.15)
    ball('#6cb865',x-r*.18,base+r*2.23,z+r*.11,r*.99)
    ball('#99ca66',x-r*.3,base+r*2.65,z+r*.35,r*.55)
  }
  for(let i=-14;i<=14;i+=3)tree(i,-14.4+.7*Math.sin(i),2+Math.cos(i)*.5)
  for(let i=-16;i<=16;i+=3){
    for(const s of [-1,1])bushes(s*(10.6+Math.sin(i)),i,1.3)
  }
  if(arena===0){
    box('#e9b683',0,base+.005,0,17,.02,30)
    box('#e9b683',0,base+.005,0,38,.02,15)
    obj(35,6,0,base,-10)
    for(const s of [-1,1]){
      obj(32,5,s*6.5,base,-9.6,-s*.26)
      for(const z of [-3.5,3.5]){
        shadow(group,8*s,base+.03,z,5)
        obj(131,3.6,s*8.5,base,z)
        disk('#b9321b',8.5*s,base+.9,z,1.28,.2)
        for(let i=0;i<2;i++)obj(11,.82,s*(7.2+i*2),base,z+1.4)
      }
    }
    for(let i=0;i<10;i++){
      const a=(i+.5)*tau/10, x=6.94*Math.sin(a),z=6.94*Math.cos(a)
      obj(11,1.3,x,base,z,a)
      shadow(group,x,base+.025,z,1.9)
    }
    shadow(group,0,base+.02,0,16)
    disk('#8a2821',0,-.88,0,6.15,1.4)
    disk('#b63525',0,-.5,0,6.25,.75)
    disk('#ffb32d',0,-.205,0,6.3,.13)
    disk('#a01e1d',0,-.09,0,6.29,.14)
    disk(textures[0],0,-.02,0,6.25,.04)
  }else if(arena===1){
    obj(33,15,0,base,-10.35)
    for(const s of [-1,1]){
      for(let i=0;i<4;i++)bushes(7.5*s,-7+i*2.1,.95)
      bushes(s*7.85,5.62,1.21)
      tree(s*8,-3,1.7)
      obj(42,2,s*7.45,base,2.66,-s*.55)
      obj(13,.87,s*6.73,base,4.3,.2)
      for(let x of [2,4])obj(138,1.22,s*x,2.85,-7)
    }
  }else{
    for(const s of [-1,1]){
      for(let i=-1;i<2;i++)obj(31,7.2,s*10.7,base-.96+i*.42,i*8,-s*1.46)
      obj(31,7.4,s*3.45,base-.23,-10)
      obj(133,2.66,s*4.2,2.01,-8.45)
      for(let i of [-1,1]){
        box('#4e787d',s*7.65,1.66,i*2.5,2.5,.16,1.59)
        obj(134,1.42,s*7.54,1.73,i*2.5,-s*1.12)
      }
    }
  }
  if(arena!==2){
    for(let i=-5;i<=5;i++){
      const y=3.65+.065*i*i
      if(arena===0)obj(138,.98,i*1.71,y-.95,-7.32)
      const b=box('#614831',1.71*i,y,-7.35,1.85,.045,.05)
      b.rotation.z=.073*i
    }
    for(let i=-6;i<7;i++)bushes(i*1.8,8.6+.44*Math.cos(i*3),.9)
  }
  if(arena!==0){
    box(arena===1?'#af6447':'#68878b',0,base*.5-.05,0,12.4,-base,10.4)
    box(arena===1?'#894331':'#467579',0,-.28,0,12.58,.23,10.56)
    box('#ffd567',0,-.124,0,12.62,.082,10.58)
    box(textures[arena],0,-.042,0,12.4,.084,10.4)
    if(arena===2)for(let i=-5;i<6;i+=2)box('#3a565f',i,-1.65,5.21,1.34,1.5,.05)
  }
}
export function init(){
  renderer=new T.WebGLRenderer({canvas:document.querySelector('#game'),alpha:true,antialias:true,powerPreference:'high-performance'})
  scene.add(environment,active)
  const sky=new T.HemisphereLight(0xfff7ef,0xffdeb9,1.82)
  const sun=new T.DirectionalLight(0xfff3df,2.1)
  sun.position.set(-6,12,6)
  const fill=new T.DirectionalLight(0xe3ffff,.78)
  fill.position.set(3,1,-6)
  scene.add(sky,sun,fill)
}
let dim,shake=0
export function build(id,match){
  playing=match;arena=id;shake=0;active.clear()
  decorate();resize()
}
export function resize(){
  if(!renderer)return
  const w=world.clientWidth,h=world.clientHeight
  if(!w||!h)return
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7,Math.sqrt(2250000/w/h)))
  renderer.setSize(w,h,false)
  aspect=w/h
  const angle=playing?(aspect<1?.95:.86):.58
  const sideMargin=w<=510 ? 1.15 : 1.6
  const k=playing?Math.min(w/(2*(bounds.x+sideMargin)),h/(arena===0?21.6:19.65)):Math.min(w/15.8,h/10.7)
  const center=h*(playing?(aspect<.8?.485:.535):.715)
  camera=new T.OrthographicCamera(-w/k/2,w/k/2,center/k,(center-h)/k,.1,96)
  camera.position.set(0,35*Math.sin(angle),35*Math.cos(angle))
  camera.lookAt(0,0,0)
  dim={w,h,k,center,base:k,origin:center,left:w/2,zoom:1,sin:Math.sin(angle),cos:Math.cos(angle)}
  backdrop.style.transform=''
  backdrop.style.transformOrigin='0 0'
  backdrop.width=renderer.domElement.width
  backdrop.height=renderer.domElement.height
  active.visible=false;environment.visible=true
  renderer.render(scene,camera)
  backdrop.getContext('2d').drawImage(renderer.domElement,0,0)
  active.visible=true;environment.visible=false
}
// The floor is cached once at full field of view. Apply the camera's identical
// transform to it in screen space instead of rendering the buildings every frame.
export function frame(people,dt){
  if(!dim||!playing||steady.matches)return
  const d=dim,{w,h,base,origin,sin}=d
  let xmin=0,xmax=0,zmin=0,zmax=0
  for(const p of people){
    if(p.dead>0&&p.dead<1.3)continue
    const x=p.x+p.vx*.105,z=p.z+p.vz*.105
    xmin=Math.min(xmin,x);xmax=Math.max(xmax,x)
    zmin=Math.min(zmin,z);zmax=Math.max(zmax,z)
  }
  const extent=Math.max(-xmin,xmax,Math.max(-zmin,zmax)*(w<h ? .58 : 1))
  // Keep the visible field stable during most actions. Zoom out ahead of
  // fast runners and widen for a ring-out even if the target just respawned.
  const cap=w<h?1.42:1.2
  const goal=1+(cap-1)*Math.min(1,Math.max(0,(8.75-extent)/3.6))
  const zoom=d.zoom+(goal-d.zoom)*(1-Math.exp(-dt*(goal<d.zoom?8:1.9)))
  const sx=(zoom-1)*w*.5,sy=(zoom-1)*Math.min(origin,h-origin)
  const wantX=Math.max(-sx,Math.min(sx,-base*(xmin+xmax)*.23))
  const wantY=Math.max(-sy,Math.min(sy,-base*sin*(zmin+zmax)*.23))
  const follow=1-Math.exp(-dt*3.4)
  const x=Math.max(-sx,Math.min(sx,(d.left-w/2)*(1-follow)+wantX*follow))
  const y=Math.max(-sy,Math.min(sy,(d.center-origin)*(1-follow)+wantY*follow))
  d.zoom=zoom;d.k=base*zoom;d.left=w/2+x;d.center=origin+y
  camera.left=-d.left/d.k;camera.right=(w-d.left)/d.k
  camera.top=d.center/d.k;camera.bottom=(d.center-h)/d.k
  camera.updateProjectionMatrix()
  backdrop.style.transform='translate('+(d.left-w*.5*zoom)+'px,'+(d.center-origin*zoom)+'px) scale('+zoom+')'
}
export function point(x,y,z){
  const {left,k,center,sin,cos}=dim
  return [left+x*k,center+k*(z*sin-y*cos)]
}
const steady=matchMedia('(prefers-reduced-motion:reduce)')
export function impact(power){if(!steady.matches)shake=Math.max(shake,power)}
export function render(dt){
  if(!camera)return
  if(shake>0){
    shake=Math.max(0,shake-dt*36)
    world.style.transform=shake?'translate('+((Math.random()-.5)*shake)+'px,'+((Math.random()-.5)*shake)+'px)':''
  }else world.style.transform=''
  renderer.render(scene,camera)
}
export {T,active,geom,shape,spawn,ring,shadow,transparent,material}
