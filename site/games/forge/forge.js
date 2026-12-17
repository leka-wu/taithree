// SPDX-License-Identifier: MIT
// 台灣有影 · 樂咖 / Leka Wu · 台灣造山運動
import { terrain } from '../island.js';
import { THREE as T, model } from '../model.js';
import { relief, clamp } from './relief.js';
import { woodland, waterways, railway, wavelets, cloud } from './mini.js';
import { sculpture } from './glb.js';

const $=id=>document.getElementById(id);
const tr=TaiGi.text;
const W=$('world'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const V=(x,y,z)=>new T.Vector3(x,y,z);
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const key='taiuan.forge.island.v1';
const tools=[
 ['rise','造山','造山','按住拖曳，擠出山脈','揤咧拖，挵出山脈','擠出一道山脈','挵出一逝山脈'],
 ['erode','侵蝕','削山','拖過山坡，削出峽谷','拖過山坡，削出山谷','在山間開出峽谷','佇山內開山谷'],
 ['rain','降雨','落雨','點高地，讓水流向海','揤山頂，予水流入海','下一場雨，讓溪水入海','落一陣雨予溪水入海'],
 ['volcano','火山','火山','點一下，火山就噴發','揤一下，火山就會噴','讓一座火山噴發','予一座火山噴出來'],
 ['tree','種樹','種樹','拖曳種出一片森林','拖咧種一片樹林','種一片森林','種一片樹林'],
 ['hut','山屋','山厝','點一處空地蓋山屋','揀一个空地起山厝','蓋一間山屋','起一間山厝'],
 ['rail','鐵路','鐵路','在島上畫條線，小火車就會開','佇島頂畫一逝，火車仔就會駛','讓小火車通車','予火車仔通車'],
 ['erase','清除','拭掉','擦掉樹、山屋和鐵路','共樹仔、山厝佮鐵路拭掉']
];
// Raising and eroding share one landscape stamp.
const goalKeys=['rise','rain','volcano','tree','hut','rail'];
const brushes=new Set(['rise','erode','tree','volcano','erase']);
const single=new Set(['rain','volcano','hut']);
const ui=new Map();
const undo=[],redo=[],pointers=new Map();
let map,state,renderer,sea,boat,brush,forest,streams,railPreview;
let ready=false,stored=true,mode='rise',radius=24,orbit=false;
let active=null,last=null,rail=[],changed=false,timer=0;
let width=1,height=1,focus=V(0,12,0),yaw=.42,tilt=.9,zoom=1,scale=1,offset=0;
let trains=[],vapor=[],effects=[],needsRender=true,needShadow=true;
let sceneTime=0;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,2400);
const ray=new T.Raycaster(),mouse=new T.Vector2();
const railGroup=new T.Group(),island=new T.Group();
const Y=(x,z)=>map.height(state.h,x,z);
const buttonIcon=name=>'<svg aria-hidden="true"><use href="./icons.svg#'+name+'"/></svg>';
const count=flags=>goalKeys.reduce((n,k,i)=>n+((flags>>i)&1),0);
function notify(message,ms=2000){
 clearTimeout(timer);$('toast').textContent=message;$('toast').hidden=false;
 timer=setTimeout(()=>$('toast').hidden=true,ms);
}
function nodeButton(tool){
 const b=document.createElement('button');
 b.id=tool[0];b.innerHTML=buttonIcon(tool[0])+'<span></span>';
 b.onclick=()=>select(tool[0]);
 b.disabled=true;$('tools').append(b);ui.set(tool[0],b);
}
tools.forEach(nodeButton);
function labels(){
 for(const t of tools){
   const [k,a,b,c,d]=t,btn=ui.get(k);
   btn.querySelector('span').textContent=tr(a,b);btn.title=tr(c,d);
   btn.setAttribute('aria-pressed',String(!orbit&&k===mode));
   btn.disabled=!ready;
 }
 const info=tools.find(t=>t[0]===mode);
 if(ready)$('hint').textContent=orbit?tr('拖曳旋轉，選工具繼續造島','拖咧踅，揀工具紲落去造島'):tr(info[3],info[4]);
 $('sizes').hidden=!ready||orbit||!brushes.has(mode);
 $('rotateView').setAttribute('aria-pressed',String(orbit));
 W.classList.toggle('spin',orbit);
 for(const b of $('sizes').children)b.setAttribute('aria-pressed',String(+b.value===radius));
}
function select(tool){
 mode=tool;orbit=false;
 if(brush)brush.visible=false;
 labels();needsRender=true;
}
for(const b of $('sizes').children)b.onclick=()=>{radius=+b.value;labels();};
function status(){
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
 $('counter').textContent=count(state.badges)+' / '+goalKeys.length;
}
function panel(kind){
 const titles={helpPane:tr('怎麼玩？','按怎耍？'),resetPane:tr('重新造島','對頭來'),stampPane:tr('造島集章','造島收印仔')};
 $('heading').textContent=titles[kind];
 for(const k in titles)$(k).hidden=k!==kind;
 $('saved').textContent=stored?tr('自動存在這台裝置的瀏覽器，回來能接著玩','這台的瀏覽器會家己存，轉來會當紲落去耍'):tr('目前無法自動儲存，離開前記得下載模型','這馬袂當存，離開頭前愛記得下載模型');
 if(kind==='stampPane'){
   $('stampPane').replaceChildren();
   for(const [i,key] of goalKeys.entries()){
     const t=tools.find(t=>t[0]===key),b=document.createElement('button');
     const got=!!(state.badges&(1<<i));
     b.classList.toggle('complete',got);
     b.innerHTML=buttonIcon(key)+'<span>'+tr(t[5],t[6])+'</span>'+(got?'<svg><use href="#check"/></svg>':'');
     b.onclick=()=>{$('dialog').close();select(key);};
     $('stampPane').append(b);
   }
 }
 $('dialog').showModal();$('dialog').scrollTop=0;
}
$('done').onclick=()=>$('dialog').close();
$('help').onclick=()=>panel('helpPane');
$('goals').onclick=()=>panel('stampPane');
$('clear').onclick=()=>panel('resetPane');
$('reload').onclick=()=>location.reload();
TaiGi.onChange(labels);

function nearRail(line,p){
 for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z;
   const t=clamp(((p[0]-x)*dx+(p[1]-z)*dz)/(dx*dx+dz*dz||1),0,1);
   if((p[0]-x-dx*t)**2+(p[1]-z-dz*t)**2<30)return true;
 }
 return false;
}
function startIsland(flat=false){
 const s=map.reset();
 if(flat){
   for(const i of map.land)s.h[i]=map.sand[i]?1.5:4;
   return s;
 }
 let seed=912;
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
 const sample=(a,b)=>{
   const i=map.near(a,b);
   if(!map.base[i]||map.sand[i]||s.h[i]>37||s.trees.some(v=>length(v,[a,b])<5))return;
   s.trees.push([a,b,.68+rand()*.62,Math.floor(rand()*4)]);
 };
 for(let k=0;k<54;k++){
   const i=map.land[Math.floor(rand()*map.land.length)];
   const a=map.x(i),b=map.z(i);
   if(s.h[i]>5&&s.h[i]<30){
     sample(a,b);
     for(let j=0;j<5;j++)sample(a+rand()*17-8,b+rand()*17-8);
   }
 }
 // A tiny scenic line through the western foothills gives the island life.
 const line=[[-60,52],[-54,41],[-55,26],[-46,12],[-46,0],[-42,-13],[-30,-26]];
 if(line.every(([a,b])=>map.base[map.near(a,b)]))s.tracks.push(line);
 s.trees=s.trees.filter(t=>!nearRail(line,t));
 for(const [a,b] of [[-25,-6],[20,-68],[14,35],[-41,92]]){
   if(!map.base[map.near(a,b)])continue;
   s.trees=s.trees.filter(p=>length(p,[a,b])>10);
   s.huts.push([a,b,.18]);
 }
 for(const [a,b] of [[8,-22],[7,52],[26,-78]])if(map.base[map.near(a,b)])s.rivers.push(map.drain(s,map.near(a,b)));
 return s;
}
function packed(bytes){
 const u=new Uint8Array(bytes.buffer);
 let text='';
 for(let i=0;i<u.length;i+=12000)text+=String.fromCharCode(...u.subarray(i,i+12000));
 return btoa(text);
}
function store(){
 try{
   const s=state;
   localStorage.setItem(key,JSON.stringify({...s,h:packed(s.h),heat:packed(s.heat),river:packed(s.river)}));
   const rank='taiuan.forge.best';
   localStorage.setItem(rank,String(Math.max(Number(localStorage.getItem(rank))||0,count(s.badges))));
   stored=true;
 }catch{
   if(stored)notify(tr('無法儲存在本機，離開前請下載模型','袂當存，離開頭前愛下載模型'));
   stored=false;
 }
}
function restore(){
 try{
   const s=JSON.parse(localStorage.getItem(key));
   if(!s)return null;
   for(const name of ['h','heat','river']){
     const a=Uint8Array.from(atob(s[name]),c=>c.charCodeAt(0));
     s[name]=name==='river'?a:new Float32Array(a.buffer);
     if(s[name].length!==map.base.length||!s[name].every(Number.isFinite))return null;
   }
   for(const rows of [s.trees,s.tracks,s.huts,s.rivers])if(!Array.isArray(rows))return null;
   return s;
 }catch{return null;}
}
function snapshot(){undo.push(structuredClone(state));if(undo.length>32)undo.shift();}
function save(){
 redo.length=0;status();store();needsRender=needShadow=true;
}
function travel(back){
 if(!ready||active)return;
 const [from,to]=back?[undo,redo]:[redo,undo];
 if(!from.length)return;
 to.push(state);state=from.pop();clearFX();refresh();status();store();
}
$('undo').onclick=()=>travel(true);
$('redo').onclick=()=>travel(false);
for(const name of ['flat','original'])$(name).onclick=()=>{
 snapshot();state=startIsland(name==='flat');clearFX();refresh();save();overview();select('rise');
 $('dialog').close();
};
$('download').onclick=()=>{
 if(!ready)return;
 try{
   const url=URL.createObjectURL(sculpture(island)),link=document.createElement('a');
   link.href=url;link.download='Taiuan-Island.glb';document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
   notify(tr('我的島打包好了！','我的島包好勢矣！'));
 }catch(e){console.error(e);notify(tr('無法下載，請再試一次','袂當下載，請閣試一擺'));}
};

function remove(root){
 if(!root)return;
 root.removeFromParent();
 root.traverse(m=>m.geometry?.dispose());
}
function refresh(ground=true,plants=true,roads=true){
 if(ground)map.refresh(state);
 if(plants||ground){
   remove(forest);forest=woodland(state,Y);island.add(forest);
 }
 if(ground||roads){
   remove(streams);streams=waterways(state.rivers,Y,map);island.add(streams);
   for(const t of trains)remove(t.root);
   trains=state.tracks.map(points=>railway(points,Y));
   for(const t of trains){t.animate(sceneTime);railGroup.add(t.root);}
 }
 needsRender=needShadow=true;
}
function setView(){
 const halfW=width/(2*zoom*scale),halfH=height/(2*zoom*scale);
 const shift=offset/(zoom*scale);
 camera.left=-halfW;camera.right=halfW;camera.top=halfH+shift;camera.bottom=-halfH+shift;
 camera.position.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(960).add(focus);
 camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld();needsRender=true;
}
function overview(){
 if(!map)return;
 const rect=$('area').getBoundingClientRect();
 offset=(rect.top+rect.bottom-height)/2;
 const portrait=width<height*.87;
 yaw=portrait?-.055:.61;tilt=portrait?1.01:.79;
 const left=V(Math.cos(yaw),0,-Math.sin(yaw)),up=V(-Math.sin(yaw)*Math.sin(tilt),Math.cos(tilt),-Math.cos(yaw)*Math.sin(tilt));
 let u=Infinity,v=Infinity,r=-Infinity,t=-Infinity;
 for(const i of map.land){
   const point=V(map.x(i),state.h[i],map.z(i));
   const a=point.dot(left),b=point.dot(up);u=Math.min(a,u);r=Math.max(a,r);v=Math.min(v,b);t=Math.max(t,b);
 }
 const c=(u+r)/2,d=((v+t)/2-Math.cos(tilt)*14)/Math.sin(tilt);
 focus.set(c*Math.cos(yaw)-d*Math.sin(yaw),14,-c*Math.sin(yaw)-d*Math.cos(yaw));
 scale=Math.max(.28,Math.min((rect.width-8)/(r-u+13),(rect.height-2)/(t-v+22)));
 zoom=1;setView();
}
function resize(){
 if(!renderer)return;
 width=Math.max(1,W.clientWidth);height=Math.max(1,W.clientHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.max(1,1860/Math.max(width,height))));
 renderer.setSize(width,height,false);
 if(map)overview();
}
function plane(a,b){
 mouse.set(a/width*2-1,1-b/height*2);
 ray.setFromCamera(mouse,camera);
 return ray.ray.intersectPlane(new T.Plane(V(0,1,0),-12),V());
}
function pick(a,b){
 mouse.set(a/width*2-1,1-b/height*2);ray.setFromCamera(mouse,camera);
 const p=ray.intersectObject(map.surface,false)[0]?.point;
 if(!p)return null;
 const i=map.near(p.x,p.z);
 return map.base[i]?[p.x,p.z]:null;
}
function changeZoom(factor,x=width/2,y=height/2+offset){
 const p=plane(x,y);zoom=clamp(zoom*factor,.62,4.75);setView();
 focus.add(p.sub(plane(x,y)));boundView();
}
function boundView(){
 focus.x=clamp(focus.x,map.loX,map.hiX);focus.z=clamp(focus.z,map.loZ,map.hiZ);setView();
}
$('closer').onclick=()=>{if(ready)changeZoom(1.32);};
$('further').onclick=()=>{if(ready)changeZoom(1/1.32);};
$('rotateView').onclick=()=>{
 if(!ready)return;
 orbit=!orbit;labels();brush.visible=false;needsRender=true;
};
$('overview').onclick=()=>{if(ready){overview();select(mode);}};
window.addEventListener('resize',resize);

const lavaMat=new T.MeshBasicMaterial({color:0xff8430}),rainMat=new T.MeshBasicMaterial({color:0xc7ffff});
const particle=new T.SphereGeometry(1,6,5);
function burst(kind,x,z){
 if(reduced.matches)return;
 const rain=kind==='rain',group=new T.Group();
 if(rain){const puff=cloud();puff.position.y=38;group.add(puff);}
 for(let k=0;k<(rain?40:26);k++){
   const m=new T.Mesh(particle,rain?rainMat:lavaMat);group.add(m);
   const seed=Math.random();
   m.userData={seed,angle:Math.PI*2*Math.random(),v:14+18*seed};
   if(rain)m.scale.set(.34,2.45,.34);else m.scale.setScalar(.6+Math.random()*.93);
 }
 group.position.set(x,Y(x,z)+1.8,z);scene.add(group);effects.push({group,rain,t:0});
}
function clearFX(){
 for(const e of effects){
   if(e.rain)e.group.children[0].geometry.dispose();
   e.group.removeFromParent();
 }
 effects.length=0;
}
function animateFX(dt){
 for(let j=effects.length-1;j>=0;j--){
   const e=effects[j];e.t+=dt;
   if(e.t>1.67){
     if(e.rain)e.group.children[0].geometry.dispose();
     e.group.removeFromParent();effects.splice(j,1);continue;
   }
   for(const m of e.group.children){
     const {seed,angle,v}=m.userData;
     if(seed===undefined)continue;
     if(e.rain){
       const t=(e.t+seed)%1;
       m.position.set(Math.cos(angle)*v*.55+t*1.6,37*(1-t),Math.sin(angle)*v*.36);
     }else{
       const t=Math.max(0,e.t-seed*.41);
       m.position.set(Math.cos(angle)*v*t,t*(v+18-41*t)+2,Math.sin(angle)*v*t);
       m.visible=t>0&&m.position.y>-10;
     }
   }
   e.group.scale.setScalar(Math.min(1,e.t*7,(1.67-e.t)*5));
 }
}

function award(tool){
 const index=goalKeys.indexOf(tool==='erode'?'rise':tool);
 if(index<0||state.badges&(1<<index))return;
 state.badges|=1<<index;
 const t=tools.find(t=>t[0]===goalKeys[index]);
 notify(count(state.badges)===goalKeys.length
   ?tr('六枚都集到了！下載你的台灣島吧','六粒印仔攏有矣！下載你的台灣島')
   :tr('集章成功　','印仔到手　')+tr(t[5],t[6]),1800);
}
function plant(a,b){
 let n=0;
 for(let i=0;i<Math.ceil(radius*.64)&&state.trees.length<380;i++){
   const angle=Math.random()*6.28,r=i?Math.sqrt(Math.random())*radius:0;
   const pos=[a+r*Math.cos(angle),b+r*Math.sin(angle)];
   const j=map.near(...pos);
   if(!map.base[j]||map.sand[j]||state.heat[j]>.65||state.river[j]>155)continue;
   if(state.huts.some(p=>length(p,pos)<8)||state.trees.some(p=>length(p,pos)<4.4))continue;
   if(state.tracks.some(line=>nearRail(line,pos)))continue;
   state.trees.push([...pos,.78+.57*Math.random(),Math.floor(Math.random()*6)]);n++;
 }
 return n;
}
function paint(pos,power){
 const [a,b]=pos;
 switch(mode){
   case 'rail':
     if(rail.length<180)rail.push(pos);
     return;
   case 'tree':
     if(!plant(a,b))return;
     break;
   case 'hut':
     if(state.huts.length>=45||state.huts.some(p=>length(p,pos)<12))return;
     state.huts.push([a,b,yaw]);state.trees=state.trees.filter(p=>length(p,pos)>8);
     break;
   case 'erase':{
     const old=state.trees.length+state.huts.length+state.tracks.length;
     const keep=p=>length(pos,p)>radius;
     state.trees=state.trees.filter(keep);state.huts=state.huts.filter(keep);
     state.tracks=state.tracks.filter(t=>t.every(keep));
     if(old===state.trees.length+state.huts.length+state.tracks.length)return;
     break;
   }
   case 'rain':{
     const source=map.near(a,b);
     if(map.sand[source])return;
     const path=map.drain(state,source);
     state.rivers=state.rivers.filter(r=>r[0]!==source);
     if(state.rivers.length>=30)state.rivers.shift();
     state.rivers.push(path);
     burst(mode,a,b);
     break;
   }
   case 'volcano':
     state.trees=state.trees.filter(t=>length(pos,t)>radius*.57);
     map.sculpt(state,mode,a,b,radius,32);burst(mode,a,b);
     break;
   default:
     map.sculpt(state,mode,a,b,radius,(mode==='rise'?18:11)*power);
 }
 changed=true;
}
function preview(){
 if(mode==='rail'){
   if(rail.length<2)return;
   remove(railPreview);
   const geometry=new T.BufferGeometry().setFromPoints(rail.map(([x,z])=>V(x,Y(x,z)+2,z)));
   railPreview=new T.Line(geometry,lineMat);
   railPreview.renderOrder=10;
   scene.add(railPreview);
 }else if(mode==='tree'||mode==='erase')refresh(false,true,mode==='erase');
 else map.refresh(state);
 needsRender=true;
}
function stroke(pos,finish=false){
 const spacing=mode==='rail'?3.2:Math.max(2.8,radius*(mode==='tree'?.47:.24));
 if(!active.started){
   active.started=true;snapshot();last=active.first;
   paint(last,finish&&(!pos||length(last,pos)<spacing)?1:.62);
 }
 if(!single.has(mode)&&pos&&length(pos,last)>=spacing){
   const old=last,steps=Math.ceil(length(old,pos)/spacing);
   for(let i=1;i<=steps;i++){
     const x=old[0]+(pos[0]-old[0])*i/steps,z=old[1]+(pos[1]-old[1])*i/steps;
     if(map.base[map.near(x,z)])paint([x,z],.26);
   }
   last=pos;
 }else if(active.moved&&!finish&&pos!==last)return;
 if(!finish)preview();
}
function complete(cancel=false){
 if(!active?.started)return;
 remove(railPreview);railPreview=null;
 if(!cancel&&mode==='rail'&&rail.length>1){
   let total=0;
   for(let i=1;i<rail.length;i++)total+=length(rail[i],rail[i-1]);
   if(total>=8&&state.tracks.length<10){
     state.tracks.push(rail);changed=true;
     state.trees=state.trees.filter(t=>!nearRail(rail,t));
   }
 }
 if(cancel||!changed){
   if(cancel&&changed){state=undo.pop();refresh();}
   else undo.pop();
   if(!cancel){
     const reason={
       rail:state.tracks.length===10?tr('鐵路滿了，先清除一條吧','鐵路滿矣，先拭掉一條'):tr('在島上畫長一點，讓火車有路走','佇島頂畫較長，予火車仔有路行'),
       tree:state.trees.length>=380?tr('樹種滿了','樹仔種滿矣'):tr('找塊空地種樹吧','揣空地來種樹仔'),
       hut:state.huts.length>=45?tr('山屋已經蓋滿了','山厝起滿矣'):tr('山屋太近囉','山厝倚傷近矣'),
       rain:tr('往高一點的地方下雨吧','揀較懸的所在落雨')
     };
     if(reason[mode])notify(reason[mode]);
   }
 }else{
   const ground=['rise','erode','volcano','rain'].includes(mode);
   // A new ridge can sever a river. Route uphill sections back to the coast.
   if(ground&&mode!=='rain'){
     state.rivers=state.rivers.map(path=>path.some((p,i)=>i&&state.h[p]>state.h[path[i-1]]+.01)
        ?map.drain(state,path[0]):path);
   }
   award(mode);refresh(ground,mode!=='rain',mode==='rail'||mode==='erase');save();
 }
 active.started=false;last=null;changed=false;rail=[];
}
const lineMat=new T.LineBasicMaterial({color:0xfffbad,depthTest:false,transparent:true,opacity:.92});
function hover(pos){
 if(!brush)return;
 if(!pos||orbit){
   if(brush.visible){brush.visible=false;needsRender=true;}
   return;
 }
 const a=brush.geometry.attributes.position;
 const r=brushes.has(mode)?radius:mode==='hut'?7:4;
 for(let k=0;k<a.count;k++){
   const angle=k*2*Math.PI/a.count;
   const x=pos[0]+r*Math.cos(angle),z=pos[1]+r*Math.sin(angle);
   a.setXYZ(k,x,Y(x,z)+1,z);
 }
 a.needsUpdate=true;brush.visible=true;needsRender=true;
}
function gesture(){
 const [a,b]=[...pointers.values()];
 return {distance:Math.max(1,length(a,b)),mid:[(a[0]+b[0])/2,(a[1]+b[1])/2]};
}
W.oncontextmenu=e=>e.preventDefault();
W.onpointerdown=e=>{
 if(!ready)return;
 const a=e.clientX,b=e.clientY;
 pointers.set(e.pointerId,[a,b]);W.setPointerCapture(e.pointerId);hover(null);
 if(pointers.size>1){
   complete(true);active={kind:'pinch'};return;
 }
 const hit=orbit||e.button!==0||e.shiftKey?null:pick(a,b);
 const kind=e.shiftKey||e.button===1?'pan':hit?'edit':'orbit';
 active={kind,a,b,first:hit,pan:plane(a,b),yaw,tilt};
};
W.onpointermove=e=>{
 if(!ready)return;
 const a=e.clientX,b=e.clientY;
 if(!pointers.has(e.pointerId)){
   if(!active&&e.pointerType==='mouse')hover(orbit?null:pick(a,b));
   return;
 }
 const before=pointers.size>1?gesture():null;
 pointers.set(e.pointerId,[a,b]);
 if(before){
   const after=gesture(),anchor=plane(...before.mid);
   zoom=clamp(zoom*after.distance/before.distance,.62,4.75);setView();
   focus.add(anchor.sub(plane(...after.mid)));boundView();return;
 }
 if(!active||active.kind==='pinch')return;
 const dx=a-active.a,dy=b-active.b;
 if(!active.moved&&Math.hypot(dx,dy)<4)return;
 active.moved=true;
 if(active.kind==='pan'){
   focus.add(active.pan.clone().sub(plane(a,b)));boundView();
 }else if(active.kind==='orbit'){
   yaw=active.yaw-dx*.009;tilt=clamp(active.tilt+dy*.007,.26,1.56);setView();
 }else if(!single.has(mode)){
   const pos=pick(a,b);
   if(pos)stroke(pos);
   if(e.pointerType==='mouse')hover(pos);
 }
};
function up(e){
 if(!pointers.delete(e.pointerId))return;
 if(active?.kind==='edit'){
   const cancel=e.type!=='pointerup';
   if(!cancel)stroke(active.moved?pick(e.clientX,e.clientY):active.first,true);
   complete(cancel);
 }
 if(!pointers.size)active=null;
 hover(null);
}
W.onpointerup=W.onpointercancel=W.onlostpointercapture=up;
W.onpointerleave=()=>hover(null);
W.addEventListener('wheel',e=>{
 if(!ready)return;
 e.preventDefault();hover(null);changeZoom(Math.exp(-clamp(e.deltaY,-200,200)*.0019),e.clientX,e.clientY);
},{passive:false});
window.addEventListener('keydown',e=>{
 if(!ready||$('dialog').open||active)return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();travel(!e.shiftKey);}
 if(e.ctrlKey||e.metaKey)return;
 switch(e.key){
   case 'Escape':select(mode);break;
   case 'Home':overview();break;
   case '+':case '=':changeZoom(1.2);break;
   case '-':changeZoom(1/1.2);break;
   case 'ArrowLeft':yaw+=.15;setView();break;
   case 'ArrowRight':yaw-=.15;setView();break;
   case 'ArrowUp':tilt=clamp(tilt+.1,.26,1.56);setView();break;
   case 'ArrowDown':tilt=clamp(tilt-.1,.26,1.56);setView();break;
 }
});

let prev=0;
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden||!ready)return;
 if(!needsRender&&!effects.length&&(reduced.matches||now-prev<32))return;
 const dt=Math.min(.09,(now-prev)/1000);prev=now;
 if(!reduced.matches)sceneTime+=dt;
 trains.forEach(t=>t.animate(sceneTime));
 if(boat){
   boat.position.y=-3.5+Math.sin(sceneTime*1.45)*.52;
   boat.rotation.z=.067*Math.sin(sceneTime*1.3);
 }
 for(const [j,m] of vapor.entries())m.position.y=20+Math.sin(sceneTime*.72+j*2.1)*2;
 animateFX(dt);
 if(needShadow)renderer.shadowMap.needsUpdate=true;
 renderer.render(scene,camera);
 needsRender=needShadow=false;
}

async function boot(){
 renderer=new T.WebGLRenderer({canvas:W,alpha:true,antialias:true});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 scene.add(new T.HemisphereLight(0xfffdf8,0xffc49b,1.85));
 const keyLight=new T.DirectionalLight(0xfff7e3,2.1);
 keyLight.position.set(-175,370,140);
 keyLight.castShadow=true;keyLight.shadow.mapSize.set(1536,1536);
 Object.assign(keyLight.shadow.camera,{left:-216,right:216,top:216,bottom:-216,near:20,far:750});
 keyLight.shadow.normalBias=.48;keyLight.shadow.bias=-.00035;
 scene.add(keyLight);
 map=relief(await terrain());
 state=restore()||startIsland();
 island.add(map.group,railGroup);scene.add(island);
 sea=new T.Mesh(new T.PlaneGeometry(4800,4800),new T.ShadowMaterial({opacity:.27,color:0x0e4c5c}));
 sea.rotation.x=-Math.PI/2;sea.position.y=-7.1;sea.receiveShadow=true;
 scene.add(sea,map.foam,wavelets());
 for(const [a,b,s] of [[-103,-42,1.05],[127,35,1.48],[-179,137,1.49],[45,193,.86],[32,-179,1.12]]){
   const m=cloud();m.position.set(a,20,b);m.scale.setScalar(s);scene.add(m);vapor.push(m);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(3*54),3));
 brush=new T.LineLoop(geo,lineMat);brush.renderOrder=10;brush.visible=false;brush.frustumCulled=false;scene.add(brush);
 refresh();resize();ready=true;labels();status();
 for(const id of ['download','clear','goals'])$(id).disabled=false;
 $('loading').hidden=true;
 requestAnimationFrame(frame);
 try{
   boat=await model(69,33);boat.position.set(62,-3.5,84);boat.rotation.y=-.69;
   scene.add(boat);needsRender=needShadow=true;
 }catch{/* The decorative boat is optional when offline. */}
}
boot().catch(e=>{
 console.error(e);
 $('loading').firstElementChild.textContent=tr('請開啟 WebGL 2 並確認網路連線','請共 WebGL 2 拍開，閣看網路有通無');
 $('reload').hidden=false;
});
