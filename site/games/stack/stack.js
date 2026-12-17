// SPDX-License-Identifier: MIT
// 台灣有影 · 3D objects by 樂咖 / Leka Wu, CC BY 4.0
import { THREE as T, model, catalog } from '../model.js';
import { collider, createWorld, stepWorld, weatherGrip } from './physics.js';
import { coast, highSky } from './coast.js';

const $=id=>document.getElementById(id);
const tr=TaiGi.text;
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide=matchMedia('(max-height:500px) and (min-aspect-ratio:6/5)');
const canvas=$('scene'), effects=$('effects').getContext('2d');
const K='taiuan.stack.best', F='taiuan.stack.free.best';
let free=true, freeBest=0, challengeBest=0, survey=false, lastLift=0, baseDrop=0, rig;
let best=0, sound=true, ac;
try {
  freeBest=Math.max(0,parseInt(localStorage.getItem(F),10)||0);
  challengeBest=Math.max(0,parseInt(localStorage.getItem(K),10)||0);
  sound=localStorage.getItem('taiuan.stack.mute')!=='1';
} catch {}
function unlock(){
  if(!sound)return;
  try {
    ac ||= new AudioContext();
    if(ac.state==='suspended') ac.resume().catch(()=>{});
  } catch {}
}
function ding(freq,len=.14,delay=0,wave='sine',end=freq){
  if(!ac||!sound||ac.state!=='running')return;
  const oscillator=ac.createOscillator(),gain=ac.createGain(),start=ac.currentTime+delay;
  oscillator.type=wave;
  oscillator.frequency.setValueAtTime(freq,start);
  oscillator.frequency.exponentialRampToValueAtTime(end,start+len);
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime(.085,start+.01);
  gain.gain.exponentialRampToValueAtTime(.0001,start+len);
  oscillator.connect(gain);gain.connect(ac.destination);
  oscillator.start(start);oscillator.stop(start+len+.01);
}
function muteLabel(){
  $('mute').setAttribute('aria-pressed',String(sound));
  $('mute').querySelector('use').setAttribute('href',sound?'#sound':'#quiet');
  $('mute').title=sound?tr('關閉音效','關聲'):tr('開啟音效','開聲');
}
$('mute').onclick=()=>{
  sound=!sound;muteLabel();unlock();ding(570);
  try{localStorage.setItem('taiuan.stack.mute',sound?'0':'1');}catch{}
};

let phase='loading',paused=false,moving=0,pointer=null,modal=null;
let list=[],held,world,unload,drawScene,hero,truck,started=false,run=0;
let stack=[],deck=[],slot=null,incoming,following,score=0,lives=3,record=false;
let time=0,wait=0,stable=0,elapsed=0,weather=null,weatherBag=[];
let W=1,H=1,originX=0,originY=0,scale=1,floorY=1,topY=1,shakeX=0,shakeY=0;
let noticeEnd=0,confetti=[],rain=[],clock=0;
const unit=()=>tr(' 件',' 項');
const title=id=>tr(list[id-1]?.name,list[id-1]?.taigi.han);
const fresh=()=>phase==='cover'||phase==='loading';
const samples=[85,4,1,97];
let heroSpan=965;
const startGroup=[[4,86,85,111],[11,1,134,76,128],[24,55,27,33,36,99,97,95]];
const P=1170,vanWidth=545;
const roadY=332;
const dt=1/60;
let updateRendererSize;
function shuffle(items){
  const a=items.slice();
  for(let j=a.length-1;j>0;j--){
    const i=Math.floor(Math.random()*(j+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function nextId(){
  if(deck.length)return deck.shift();
  // Draw with replacement. Every short run brings back one familiar item.
  const group=Array.from({length:8},()=>pick(list).id);
  const after=4+Math.floor(Math.random()*4);
  group[after]=group[Math.floor(Math.random()*(after-1))];
  deck=group;
  return deck.shift();
}
function position(el,p){
  const c=Math.cos(p.angle),s=Math.sin(p.angle);
  el.node.position.set(p.position.x-c*el.dx+s*el.dy,-p.position.y+s*el.dx+c*el.dy,0);
  el.node.rotation.z=-p.angle;
}
function makeScene(){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  const scene=new T.Scene();
  const cam=new T.OrthographicCamera(-1,1,1,-1,1,8000);
  cam.position.z=3800;
  const main=new T.Group();main.rotation.x=.117;scene.add(main);
  const key=new T.DirectionalLight(0xfff2de,2.0);key.position.set(-4,7,5);
  const rim=new T.DirectionalLight(0xfffbeb,1.8);rim.position.set(2,4,-5);
  scene.add(new T.HemisphereLight(0xfffdfa,0xf5dfd1,2.15),key,rim);
  const group=new T.Group();main.add(group);
  hero=new T.Group();main.add(hero);
  truck=new T.Group();main.add(truck);
  const trim=(parent,w,h,d,x,y,z,c,rad=0)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));
    mesh.position.set(x,-y,z);mesh.rotation.z=rad;
    parent.add(mesh);return mesh;
  };
  trim(truck,vanWidth,21,248,0,10.5,0,0xf1a64b);
  trim(truck,vanWidth+3,6,250,0,1,0,0xffda77);
  trim(truck,vanWidth,5,240,0,23,0,0x194e55);
  for(const x of [-193,-84,74,227])for(const side of [-1,1]){
    const y=x<0?46:114;
    trim(truck,10,y,10,x,22+y/2,side*113,0x285567);
  }
  for(let i=-8;i<=8;i++)trim(truck,13,15,2,i*31,12,124,0x955941,-.49);
  const shadow=document.createElement('canvas');shadow.width=256;shadow.height=64;
  const ctx=shadow.getContext('2d');ctx.scale(1,.25);
  const grad=ctx.createRadialGradient(128,128,0,128,128,127);
  grad.addColorStop(0,'#173d4bcc');grad.addColorStop(.5,'#173d4b99');grad.addColorStop(1,'#173d4b00');
  ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
  const smudge=new T.Mesh(new T.PlaneGeometry(800,73),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}));
  smudge.position.set(0,-roadY,-180);truck.add(smudge);
  const curb=new T.Mesh(new T.PlaneGeometry(vanWidth,28),new T.MeshBasicMaterial({color:0x143746,transparent:true,opacity:.11,depthWrite:false}));
  curb.position.set(0,-38,110);truck.add(curb);
  // The original truck keeps its dimensions. A second axle assembly and
  // drawbar extend the level loading deck without stretching the GLB.
  const trailer=new T.Group();
  main.add(trailer);
  const length=P-vanWidth,mid=vanWidth/2;
  trailer.position.x=mid;
  const wheel=(x,y,rad,d,z,c)=>{
    const tire=new T.Mesh(new T.CylinderGeometry(rad,rad,d,36),new T.MeshStandardMaterial({color:c}));
    tire.rotation.x=Math.PI/2;tire.position.set(x,-y,z);trailer.add(tire);
  };
  trim(trailer,length,21,248,0,10.5,0,0xf1a64b);
  trim(trailer,length+3,6,250,0,1,0,0xffda77);
  trim(trailer,length,6,240,0,23,0,0x194e55);
  for(let i=-9;i<=9;i++)trim(trailer,13,15,2,i*31,12,124,0x955941,-.49);
  trim(trailer,length-30,28,213,0,40,0,0x086298);
  trim(trailer,length-30,9,215,0,60,0,0x398dc5);
  trim(trailer,length-75,130,184,12,136,0,0x126498);
  trim(trailer,length-66,90,112,18,231,0,0x1e4055);
  trim(trailer,132,18,34,-length/2,222,0,0x293f4f);
  for(const side of [-1,1]){
    const panelZ=side*96;
    for(let x=-190;x<=218;x+=101){
      trim(trailer,85,104,8,x,128,panelZ,0x237db5);
      trim(trailer,79,5,8,x,85,panelZ+side*4,0x4094ca);
      trim(trailer,18,7,11,x,173,panelZ+side*4,0xf5c259);
    }
    trim(trailer,length-44,16,12,8,193,panelZ,0x0e476b);
    for(let k=0;k<6;k++)trim(trailer,18,150,10,-242+k*101,120,panelZ+side*6,0x15547d);
    for(const x of [-165,166]){
      wheel(x,273,58,42,side*95,0x243342);
      wheel(x,273,49,7,side*117,0x283e49);
      wheel(x,273,32,9,side*122,0xaec9d1);
      wheel(x,273,22,12,side*125,0x627d87);
      wheel(x,273,13,6,side*132,0xc1d6d9);
      for(let j=0;j<5;j++){
        const angle=j*Math.PI*2/5;
        wheel(x+25*Math.sin(angle),273+25*Math.cos(angle),2.85,5,side*128,0x496471);
      }
    }
    trim(trailer,27,39,14,length/2-30,206,side*98,0x26394a);
    trim(trailer,19,16,15,length/2-30,200,side*101,0xeb462d);
    trim(trailer,19,9,15,length/2-30,214,side*101,0xffbc30);
  }
  trailer.add(smudge.clone(),curb.clone());
  const guards=new T.Group();main.add(guards);
  for(const side of [-1,1]){
    trim(guards,17,78,251,side*(P/2+9),-13,0,0x166176);
    trim(guards,21,17,256,side*(P/2+9),-52,0,0xffad38);
    trim(guards,9,39,4,side*(P/2+9),-13,127,0xe3f3db);
  }
  rig=playing=>{
    truck.position.x=playing?-length/2:0;
    trailer.visible=playing;guards.visible=playing&&free;
    // Shear only the depth axis for the tabletop view. Unlike a rotation,
    // this keeps the 2D drop guide exact even far above the camera's Z range.
    main.matrixAutoUpdate=!playing;
    if(playing)main.matrix.makeShear(0,0,0,0,0,-.06);
    else main.updateMatrix();
    main.matrixWorldNeedsUpdate=true;
  };
  rig(false);
  updateRendererSize=()=>{
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,Math.max(1,Math.min(2,1750/Math.max(W,H)))));
    renderer.setSize(W,H,false);
  };
  drawScene=()=>{
    cam.left=-(originX+shakeX)/scale;cam.right=(W-originX-shakeX)/scale;
    cam.top=(originY+shakeY)/scale;cam.bottom=-(H-originY-shakeY)/scale;
    cam.updateProjectionMatrix();
    renderer.render(scene,cam);
  };
  unload=()=>group.clear();
  return group;
}
async function packageOf(id,index){
  const mesh=await model(id);
  const node=new T.Group();
  node.add(mesh);
  const long=[37,38,40,67,68,69,81,83,118,119,129].includes(id);
  mesh.rotation.y=long?-1.42:-.18;
  mesh.updateMatrixWorld(true);
  const dims=new T.Box3().setFromObject(mesh,true),extent=dims.getSize(new T.Vector3());
  const length=[264,235,210][index]||rand(175,245);
  mesh.scale.setScalar(length/Math.max(extent.x,extent.y));
  mesh.position.copy(dims.getCenter(new T.Vector3())).multiplyScalar(-mesh.scale.x);
  const el={id,node,...collider(node,index>=3,id)};
  el.angle=0;el.turns=0;
  el.hit=false;el.impactTime=-1;
  return el;
}
function ground(){
  const engine=createWorld(P,free);
  Matter.Events.on(engine,'collisionStart',e=>{
    if(phase!=='fall'||!slot)return;
    for(const pair of e.pairs){
      const {parentA:a,parentB:b,normal,supports}=pair.collision;
      if(a!==slot.body&&b!==slot.body)continue;
      const other=a===slot.body?b:a;
      if(other.label==='wall'||Math.abs(normal.y)<.08)continue;
      slot.hit=true;
      // A light tap against a bag and a hard landing on steel sound different.
      const va=Matter.Body.getVelocity(a),vb=Matter.Body.getVelocity(b);
      const hitSpeed=Math.abs(normal.x*(va.x-vb.x)+normal.y*(va.y-vb.y));
      if(hitSpeed<3.3||time-slot.impactTime<.12)continue;
      slot.impactTime=time;
      const point=supports[0]||slot.body.position;
      const strength=clamp(Math.sqrt(slot.body.mass)*hitSpeed/90,.08,1);
      sparks(point.x,point.y,Math.ceil(2+strength*7));
      const note=clamp(275-slot.body.mass*5,98,250);
      ding(note,.08+strength*.095,0,'triangle',note*.45);
      if(strength>.68)ding(note*2,.07,.033,'sine',note*1.3);
    }
  });
  return engine;
}
let drawn;
function resize(){
  W=canvas.clientWidth;H=canvas.clientHeight;
  const d=Math.min(devicePixelRatio||1,2);
  effects.canvas.width=Math.round(W*d);effects.canvas.height=Math.round(H*d);
  effects.setTransform(d,0,0,d,0,0);
  updateRendererSize?.();
  const intro=fresh();
  const land=wide.matches;
  originX=W*(land ? (intro ? .724 : .381) : .5);
  if(land){floorY=H-18;topY=intro?65:70;}
  else{
    floorY=Math.min(H*.862,(intro?$('welcome'):$('dock')).getBoundingClientRect().top-(intro&&(freeBest||challengeBest)?59:14));
    topY=intro?$('cover').getBoundingClientRect().bottom+16:$('scoreBox').getBoundingClientRect().bottom+47;
    if(!intro&&W<530)topY=Math.max(topY,$('nextBox').getBoundingClientRect().bottom+4);
  }
  const baseWidth=land ? W*(intro ? .48 : .66) : W;
  scale=Math.min(baseWidth/(intro?712:885),(floorY-topY)/(intro?heroSpan:1100));
  scale=Math.max(.1,scale);
  $('game').style.setProperty('--fade',(floorY-5)+'px');
  originY=floorY-roadY*scale;
  if(!intro){
    updateCamera(true);
    if(phase==='aim')aimTick(0);
  }else{
    lastLift=0;
    $('game').classList.remove('aloft');
    $('coast').style.transform='';
  }
  coast($('coast'),W,H,floorY,d);
  highSky($('altitude'),W,H,d);
  rain=Array.from({length:Math.ceil(W/7)},()=>[rand(-50,W+50),rand(-40,H),rand(8,28)]);
}
// Keep the width and piece size readable. Once the bed leaves the screen,
// the camera climbs with the highest contact surface instead of endlessly
// shrinking the player's controls. Survey is a separate fit-to-tower view.
const height=e=>e.turns%2?e.w:e.h;
const width=e=>e.turns%2?e.h:e.w;
function ceiling(){
  let high=0;
  for(const el of stack){
    if(!el.lost&&el!==slot)high=Math.min(high,el.body.bounds.min.y);
  }
  return high;
}
function updateCamera(instant=false){
  const high=ceiling();
  const room=Math.max(115,floorY-topY);
  const cap=Math.max(.04,Math.min((wide.matches ? W*.71 : W)/(P+105),room/1020));
  // Reserve headroom for any orientation. A turn never moves the camera.
  const top=high-472, span=roadY-top;
  const fit=Math.min(cap,room/span);
  const tall=fit<cap*.86;
  if(!tall&&survey)viewMode(false);
  const normal=Math.max(cap*.86,fit);
  baseDrop=Math.max(high-1050,Math.min(roadY-room/normal,top)+10/normal);
  if($('survey').hidden===tall)$('survey').hidden=!tall;
  const target=survey?fit:normal;
  scale=instant||reduced?target:scale+(target-scale)*.12;
  const bottom=floorY-roadY*scale;
  let focus=Math.max(bottom,topY-top*scale);
  if(slot&&!survey){
    // When dropping into a deep gap, stay with the actual piece.
    focus=Math.max(bottom,Math.min(focus,floorY-56-slot.body.position.y*scale));
  }
  if(instant||reduced)originY=focus;
  else originY+=(focus-originY)*.18;
  const lift=Math.max(0,originY-bottom);
  if(Math.abs(lift-lastLift)>.45||instant){
    lastLift=lift;
    $('coast').style.transform='translateY('+Math.round(Math.min(H,lift))+'px)';
    $('altitude').style.transform='translateY('+Math.round((lift*.6)%H)+'px)';
    $('game').classList.toggle('aloft',lift>30);
  }
}
function viewMode(value){
  survey=value;
  $('survey').setAttribute('aria-pressed',String(value));
  $('survey').querySelector('span').textContent=value?tr('回塔頂','轉頂懸'):tr('看全景','看規座');
}
$('survey').onclick=()=>viewMode(!survey);
function aimAt(x){
  if(!held)return;
  const end=maxAim();
  held.x=clamp(x,-end,end);
}
function maxAim(){
  return Math.max(0,P/2-width(held)/2-2);
}
function aimTick(d){
  if(moving)aimAt(held.x+d*moving*435);
  else aimAt(held.x);
  // Even in survey view the drop starts at the same world position.
  const high=ceiling();
  held.y=Math.min(high-145-height(held)/2,baseDrop+height(held)/2);
  held.node.position.set(held.x,-held.y,0);
  held.node.rotation.z=-held.angle;
}
function setButtons(){
  const disabled=phase!=='aim'||paused;
  for(const id of ['left','right','rotate','drop'])$(id).disabled=disabled;
}
function labels(){
  muteLabel();
  best=free?freeBest:challengeBest;
  $('lives').hidden=free;
  $('record').hidden=!freeBest&&!challengeBest;
  $('record').querySelector('span').textContent=[
    freeBest?tr('自由疊 ','自由疊 ')+freeBest+unit():'',
    challengeBest?tr('挑戰 ','挑戰 ')+challengeBest+unit():''
  ].filter(Boolean).join('　·　');
  $('start').querySelector('span').textContent=phase==='loading'?tr('準備中…','等我一下仔…'):'自由疊';
  $('game').dataset.stage=phase;
  $('hud').hidden=$('dock').hidden=$('pauseBtn').hidden=fresh();
  $('lang').hidden=$('welcome').hidden=$('cover').hidden=!fresh();
  $('score').textContent=score;
  Array.from($('lives').children).forEach((el,i)=>el.classList.toggle('empty',i>=lives));
  $('lives').setAttribute('aria-label',tr('剩下 '+lives+' 顆心','賰 '+lives+' 粒心'));
  $('nextBox').hidden=!following||phase==='ended';
  if(following){
    const img=$('nextThumb');
    const name=title(following);
    img.alt=name;$('nextBox').title=tr('下一件 ','後一項 ')+name;
    $('nextName').textContent=name;
    const path='/thumb/'+encodeURIComponent(list[following-1].file.replace('.glb','.jpg'));
    if(img.getAttribute('src')!==path)img.src=path;
  }
  const hints={
    wait:tr('下一件來了…','後一項來矣…'),
    event:tr('引擎發動，撐住！','撐咧，莫予落去！'),
    fall:tr('穩住，穩住…','徛予穩…'),
    ended:tr('收工！','收工！')
  };
  $('instruction').textContent=phase==='aim'?
    (!score?tr('拖曳選位置，再按放下','拖咧揀位，閣揤放落去'):
      title(held.id)):hints[phase]||'';
  setButtons();
}
function stage(name){phase=name;labels();}
function notice(text,seconds=1.1,kind='good'){
  $('notice').hidden=false;
  $('notice').dataset.kind=kind;
  $('notice').textContent=text;noticeEnd=time+seconds;
}
function hideNotice(){$('notice').hidden=true;}
function sparks(x,y,n=18,miss=false){
  if(reduced)return;
  for(let i=0;i<n;i++)confetti.push({
    x,y,vx:rand(-215,215),vy:rand(-340,-85),age:0,ttl:rand(.4,.85),
    color:pick(miss?['#ff7f65','#fff2c8']:['#ffc73c','#eb5b3a','#fff3ba','#32afa2']),r:rand(2.5,5.5)
  });
}
function modalView(kind){
  pointer=null;moving=0;paused=true;modal=kind;
  const help=kind==='help',end=kind==='end',error=kind==='error';
  $('headline').textContent=help?tr('怎麼玩？','按怎耍？'):end?(record?tr('新紀錄！','破紀錄矣！'):tr('收工啦！','收工矣！')):error?tr('車子發不動','車仔發袂起來'):tr('路邊休息一下','路邊歇一下仔');
  $('result').hidden=help||kind==='pause';
  $('result').textContent=error?tr('請確認網路連線，並使用支援 WebGL 2 的瀏覽器','請先看網路敢有通，瀏覽器愛有支援 WebGL 2'):tr('這趟疊了 ','這擺疊 ')+score+unit()+'　'+tr('最高 ','上懸 ')+best+unit()+'\n'+(score>=12?tr('全村的貨都給你載了！','規庄的貨攏予你載去矣！'):score>=5?tr('車子很穩，老闆要加薪了','車仔真穩，頭家愛加薪矣'):tr('先把重心往中間移一點','盡量共物件囥佇中央'));
  $('helpText').hidden=end||error;
  $('mainAction').textContent=help?tr('知道了','知影矣'):end?tr('再跑一趟','閣走一趟'):error?tr('重新載入','閣試一擺'):tr('繼續','紲落去');
  $('modes').hidden=kind!=='pause';
  $('secondAction').hidden=help||error;
  $('secondAction').textContent=end?tr('回標題','轉去頭前'):tr('重新開始','對頭來');
  setButtons();
  if(!$('panel').open)$('panel').showModal();
}
function closePanel(){
  if(modal==='error'){location.reload();return;}
  const restart=modal==='end';
  $('panel').close();paused=false;modal=null;clock=0;
  if(restart)newGame();
  else setButtons();
}
function home(){
  if($('panel').open)$('panel').close();
  run++;modal=null;paused=false;
  stack=[];held=null;unload();hero.visible=true;rig(false);slot=null;weather=null;
  confetti=[];shakeX=shakeY=0;hideNotice();
  stage('cover');resize();coverTime=0;drawScene();renderEffects();
}
function finish(){
  stage('ended');weather=null;shakeX=shakeY=0;
  for(const [i,c] of (record?[523,659,784,1047]:[494,392,330,262]).entries())ding(c,.25,i*.12);
  modalView('end');
}
function startLoad(id,index){
  // Preload at most one item while the player lines up the current one.
  return packageOf(id,index).catch(()=>null);
}
async function loadHeld(){
  const version=run;
  stage('wait');
  const el=await incoming;
  if(version!==run||phase!=='wait')return;
  if(!el){modalView('error');return;}
  held=el;held.x=0;held.y=0;
  drawn.add(held.node);
  following=nextId();
  const turn=elapsed++;
  incoming=startLoad(following,turn+1);
  stage('aim');updateCamera();aimTick(0);
}
function newGame(freeMode=free){
  if(!started)return;
  unlock();ding(440);ding(660,.15,.085);
  if($('panel').open)$('panel').close();
  run++;modal=null;paused=false;clock=0;
  free=freeMode;viewMode(false);rig(true);
  hero.visible=false;unload();acc=0;
  world=ground();held=null;stack=[];slot=null;
  score=0;lives=3;record=false;time=0;weather=null;weatherBag=[];elapsed=0;
  moving=0;pointer=null;shakeX=shakeY=0;
  confetti=[];hideNotice();
  const first=startGroup.map(pick);
  deck=[...first,pick(list).id,pick(first)];
  following=nextId();
  incoming=startLoad(following,0);
  loadHeld();resize();
}
function turnItem(){
  if(paused||phase!=='aim')return;
  held.turns=(held.turns+1)%4;
  held.angle=held.turns*Math.PI/2;
  aimTick(0);
  ding(420,.1,0,'triangle',710);
}
function release(){
  if(paused||phase!=='aim')return;
  moving=0;pointer=null;
  aimTick(0);
  const el=held;
  const {body,angle,dx,dy,x,y}=el;
  Matter.Body.setAngle(body,angle);
  Matter.Body.setPosition(body,{x:x+dx*Math.cos(angle)-dy*Math.sin(angle),y:y+dx*Math.sin(angle)+dy*Math.cos(angle)});
  Matter.Composite.add(world.world,body);
  stack.push(el);slot=el;held=null;
  wait=stable=0;
  ding(630,.115,0,'triangle',310);
  stage('fall');
}
const events=[
  ['quake','地震！','地牛翻身！'],
  ['typhoon','颱風來了！','風颱來矣！'],
  ['rain','梅雨，當心打滑！','落梅雨，會跋倒喔！'],
  ['brake','發財車急煞！','發財仔車緊煞車！']
];
function challenge(){
  if(!weatherBag.length)weatherBag=shuffle(events);
  const [kind,zh,nan]=weatherBag.pop();
  if(kind==='rain')for(const el of stack)weatherGrip(el.body,true);
  weather={kind,age:-1.15,dir:pick([-1,1]),power:1+Math.min(.9,(score-4)*.035)};
  notice(tr(zh,nan),3.1,'warn');stage('event');
  ding(415,.18,0,'triangle');ding(415,.18,.22,'triangle');
}
function updateEvent(){
  if(!weather)return;
  weather.age+=dt;
  const {age:s,kind,dir,power}=weather;
  if(s<0)return;
  if(s<dt){
    if(kind==='brake'){ding(375,.23,0,'triangle',364);ding(507,.22,.04,'triangle',486);}
    if(kind==='quake')ding(92,1.4,0,'triangle',42);
    if(kind==='typhoon')ding(145,1.1,.12,'sine',414);
    if(kind==='rain')for(let i=0;i<5;i++)ding(940-i*98,.15,i*.18,'sine',780-i*98);
  }
  const intensity=Math.sin(Math.PI*s/2);
  const g=world.gravity;
  if(kind==='typhoon')g.x=.24*dir*power*intensity;
  if(kind==='rain'){
    g.x=.115*dir*power*intensity;
  }
  if(kind==='quake'){
    g.x=.63*power*Math.sin(24*s)*intensity;
    g.y=1.5+.6*Math.sin(27*s)*intensity;
    if(!reduced){shakeX=5*Math.sin(24*s)*intensity;shakeY=4*Math.cos(27*s)*intensity;}
  }
  if(kind==='brake'){
    g.x=(s<.45 ? -.22 : s<.71 ? .56 : -.04)*power;
    if(!reduced)shakeX=-Math.min(30,W*.057)*Math.sin(2.6*s)*intensity;
  }
  if(s>=2){
    g.x=0;g.y=1.5;shakeX=shakeY=0;
    if(kind==='rain')for(const el of stack)weatherGrip(el.body,false);
    weather=null;
    loadHeld();
  }
}
function update(){
  time+=dt;
  if(time>=noticeEnd&&!$('notice').hidden)hideNotice();
  if(phase==='event')updateEvent();
  stepWorld(world,dt);
  let removed=false;
  for(let i=stack.length-1;i>=0;i--){
    const el=stack[i],p=el.body;
    if(!p.isSleeping||!el.still)position(el,p);
    el.still=p.isSleeping;
    if(!free&&(p.position.y>Math.max(height(el)*.5,100)||Math.abs(p.position.x)>P/2+270)){
      if(!el.lost){
        el.lost=true;
        lives=Math.max(0,lives-1);
        sparks(p.position.x,p.position.y,10,true);ding(240,.32,0,'triangle',75);
        notice(tr('掉了一件！','落去一項矣！'),.95,'warn');labels();
        removed=true;
      }
      if(p.position.y>650||Math.abs(p.position.x)>P/2+450){
        stack.splice(i,1);drawn.remove(el.node);Matter.Composite.remove(world.world,p);
      }
    }
  }
  if(!lives){finish();return;}
  if(phase==='fall'){
    wait+=dt;
    const b=slot.body;
    // A piece can come to rest wedged between two objects. A solver
    // contact can turn into a supporting one without a second start event.
    const supported=slot.hit||b.plugin.cargo.base;
    if(supported&&b.speed<.6&&b.angularSpeed<.011)stable+=dt;
    else stable=0;
    if(slot.lost){slot=null;loadHeld();}
    else if(stable>.25||(wait>2.9&&supported&&b.speed<1.6)||(wait>5&&supported&&b.speed<3)){
      slot=null;
      score++;
      if(score>best){
        best=score;record=true;
        if(free)freeBest=best;else challengeBest=best;
        try {localStorage.setItem(free?F:K,String(best));}catch{}
      }
      const precise=Math.abs(b.position.x)<27;
      sparks(b.position.x,b.position.y,precise?19:10);
      ding(490+25*(score%8),.18);
      if(precise)ding(790,.16,.095);
      if(!free&&score%4===0)challenge();
      else{
        if(!removed)notice(precise?tr('正中間！ +1','拄拄佇中央！ +1'):tr('穩啦！ +1','足穩！ +1'),.85);
        loadHeld();
      }
    }
  }
  updateCamera();
  if(phase==='aim')aimTick(dt);
  confetti=confetti.filter(c=>{
    c.age+=dt;c.x+=c.vx*dt;c.vy+=600*dt;c.y+=c.vy*dt;
    return c.age<c.ttl;
  });
}
// Sweep the held convex hull vertically against the deck and the goods
// already on it. A narrow object can land beside the current highest one.
const deckTop=[{x:-P/2,y:0},{x:P/2,y:0}];
function gap(a,b){
  let result=Infinity;
  for(const p of a){
    for(let j=0;j<b.length;j++){
      const l=b[j],r=b[(j+1)%b.length];
      const dx=r.x-l.x;
      if(Math.abs(dx)<1e-7)continue;
      const t=(p.x-l.x)/dx;
      if(t>=0&&t<=1)result=Math.min(result,l.y+t*(r.y-l.y)-p.y);
    }
  }
  return result;
}
function landing(el){
  const cos=Math.cos(el.angle),sin=Math.sin(el.angle);
  const vertices=el.body.vertices.map(v=>({x:el.x+cos*v.x-sin*v.y,y:el.y+sin*v.x+cos*v.y}));
  let distance=Infinity;
  const bottom=vertices.map(v=>({x:v.x,y:-v.y}));
  const candidates=[deckTop];
  const radius=width(el)/2;
  for(const placed of stack){
    const {min,max}=placed.body.bounds;
    if(!placed.lost&&min.x<=el.x+radius&&max.x>=el.x-radius)candidates.push(placed.body.vertices);
  }
  for(const poly of candidates){
    const reflected=poly.map(v=>({x:v.x,y:-v.y}));
    distance=Math.min(distance,gap(vertices,poly),gap(reflected,bottom));
  }
  return {vertices,distance};
}
function renderEffects(){
  const c=effects;
  c.clearRect(0,0,W,H);
  if(free&&!fresh()){
    const ends=originY+shakeY;
    const grad=c.createLinearGradient(0,topY-29,0,Math.min(floorY,ends));
    grad.addColorStop(0,'#ffffff00');grad.addColorStop(.25,'#fffcec99');grad.addColorStop(1,'#fffcece6');
    c.save();c.setLineDash([6,8]);c.strokeStyle=grad;c.lineCap='round';c.lineWidth=2;
    for(const side of [-1,1]){
      const x=originX+side*scale*P/2+shakeX;
      c.beginPath();c.moveTo(x,topY-29);c.lineTo(x,Math.min(floorY,ends-42*scale));c.stroke();
    }
    c.restore();
  }
  if(phase==='aim'&&held){
    const x=originX+held.x*scale;
    const a=originY+(held.y+height(held)/2)*scale+6;
    const {vertices,distance}=landing(held);
    const safe=Number.isFinite(distance);
    const w=width(held)*scale*.5;
    const landingY=originY+(held.y+distance-height(held)/2)*scale;
    const y=safe?Math.min(floorY-4,landingY):floorY;
    c.save();
    c.fillStyle=safe?'#fff9e630':'#e363403c';c.fillRect(x-w,a,2*w,Math.max(0,y-a));
    c.lineWidth=2;c.lineCap='round';c.strokeStyle=safe?'#22665d99':'#af3d30';
    c.setLineDash([3,7]);
    c.beginPath();c.moveTo(x,a);c.lineTo(x,y-9);c.stroke();
    if(safe&&landingY<floorY){
      c.beginPath();c.rect(0,0,W,floorY+4);c.clip();
      c.beginPath();
      for(const p of vertices)c.lineTo(originX+scale*p.x,originY+scale*(p.y+distance));
      c.closePath();c.fillStyle='#fffde35c';c.fill();
      c.setLineDash([5,5]);c.strokeStyle='#235b5799';c.lineWidth=1.7;c.stroke();
    }
    c.setLineDash([]);
    c.fillStyle=safe?'#ffca45':'#ff6445';c.strokeStyle=safe?'#a96424':'#831601';
    c.lineWidth=1.5;
    if(y-a>=12){c.beginPath();c.moveTo(x-7,y-12);c.lineTo(x+7,y-12);c.lineTo(x,y-3);c.closePath();c.fill();c.stroke();}
    c.restore();
  }
  if(weather&&weather.age>0&&!reduced){
    const {kind,age,dir}=weather;
    c.save();
    if(kind==='brake'||kind==='quake'){
      c.globalAlpha=Math.max(0,Math.sin(Math.PI*age/2));
      c.lineCap='round';c.lineWidth=4;c.strokeStyle='#fffbe3';
      for(const side of [-1,1]){
        if(side<0&&kind==='brake')continue;
        for(let i=0;i<8;i++){
          const x=originX+side*(555+((i*73+age*550)%470))*scale;
          const y=floorY-(i+1)*38*scale;
          c.beginPath();c.moveTo(x,y);
          c.lineTo(x+side*83*scale,y+(kind==='quake'?7:0));c.stroke();
        }
      }
    }
    if(kind==='rain'||kind==='typhoon'){
      c.globalAlpha=Math.max(0,Math.sin(Math.PI*age/2));
      c.fillStyle='#1f548d26';c.fillRect(0,0,W,H);
      c.lineWidth=kind==='rain'?2:3;c.strokeStyle='#ffffffba';c.lineCap='round';
      for(const [rx,ry,r] of rain){
        const vertical=kind==='rain';
        const x=((rx+age*(vertical?-170:dir*(900+10*r))+W*5)%(W+100))-50;
        const y=(ry+age*(vertical?780:55)+H)%(H+100)-50;
        c.beginPath();c.moveTo(x,y);c.lineTo(x+(vertical?-r*.35:r*dir*2.1),y+(vertical?r:0));c.stroke();
      }
    }
    c.restore();
  }
  for(const bit of confetti){
    c.save();c.globalAlpha=1-bit.age/bit.ttl;
    c.translate(originX+bit.x*scale,originY+bit.y*scale);
    c.rotate(bit.age*8);c.fillStyle=bit.color;c.fillRect(-bit.r,-bit.r,bit.r*1.8,bit.r);c.restore();
  }
}
let acc=0,coverTime=0,lastStill='';
function sameFrame(){
  // Aiming has no time limit. Let the GPU rest between inputs once even
  // the lower layers have settled. Pointer events still update immediately.
  if(phase!=='aim'||!held||moving||confetti.length||pointer!==null||
      stack.some(piece=>!piece.body.isSleeping)){
    lastStill='';
    return false;
  }
  const signature=[run,score,held.x,held.y,held.turns,originY.toFixed(2),scale.toFixed(6),W,H].join('|');
  if(signature===lastStill)return true;
  lastStill=signature;
  return false;
}
function loop(ms){
  requestAnimationFrame(loop);
  if(paused||document.hidden||!drawScene)return;
  const delta=Math.min(.1,(ms-(clock||ms))/1000);
  clock=ms;
  if(fresh()){
    if(coverTime)return;
    coverTime=1;
  }else{
    acc+=delta;
    while(acc>=dt&&!paused){acc-=dt;update();}
    if(sameFrame())return;
  }
  drawScene();renderEffects();
}
function rigidPause(){
  if(!fresh()&&!paused)modalView('pause');
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)rigidPause();clock=0;});
window.addEventListener('blur',()=>{moving=0;pointer=null;});
window.addEventListener('resize',()=>{resize();coverTime=0;drawScene?.();renderEffects();});
$('start').onclick=()=>newGame(true);
$('trial').onclick=()=>newGame(false);
$('modes').onclick=home;
$('rotate').onclick=turnItem;
$('drop').onclick=release;
$('pauseBtn').onclick=rigidPause;
$('help').onclick=()=>modalView('help');
$('mainAction').onclick=closePanel;
$('secondAction').onclick=()=>modal==='end'?home():newGame();
$('panel').addEventListener('cancel',e=>{e.preventDefault();if(modal==='pause'||modal==='help')closePanel();});
function pointHere(e){
  aimAt((e.clientX-originX-shakeX)/scale);
  aimTick(0);
}
canvas.addEventListener('pointerdown',e=>{
  if(phase!=='aim'||paused||pointer||e.button!==0)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);
  pointer=e.pointerId;
  pointHere(e);
});
canvas.addEventListener('pointermove',e=>{
  if(pointer===e.pointerId&&phase==='aim'&&!paused)pointHere(e);
});
// Let go to keep the new position, then turn or fine-tune before committing.
canvas.addEventListener('pointerup',e=>{
  if(pointer!==e.pointerId)return;
  if(phase==='aim'&&!paused)pointHere(e);
  pointer=null;
});
canvas.addEventListener('lostpointercapture',()=>{pointer=null;});
canvas.addEventListener('pointercancel',()=>{pointer=null;});
for(const [id,dir] of [['left',-1],['right',1]]){
  const button=$(id);
  button.onpointerdown=e=>{
    if(phase!=='aim'||paused)return;
    button.setPointerCapture(e.pointerId);moving=dir;
    aimAt(held.x+dir*9);
  };
  button.onclick=e=>{if(!e.detail&&held)aimAt(held.x+dir*12);};
  button.onlostpointercapture=()=>{moving=0;};
}
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='KeyP'&&!e.repeat&&modal==='pause'){closePanel();return;}
  if(paused)return;
  if(fresh()){
    if(e.code==='Space'&&started&&!e.repeat&&document.activeElement===document.body){
      e.preventDefault();newGame(true);
    }
    return;
  }
  if(e.code==='KeyP'||e.code==='Escape'){
    if(!e.repeat)rigidPause();e.preventDefault();return;
  }
  if(!['ArrowRight','ArrowLeft','ArrowDown','Space','KeyR','ArrowUp','KeyA','KeyD'].includes(e.code))return;
  e.preventDefault();if(phase!=='aim'||e.repeat)return;
  if(e.code==='Space'||e.code==='ArrowDown')release();
  else if(e.code==='KeyR'||e.code==='ArrowUp')turnItem();
  else {moving=['KeyD','ArrowRight'].includes(e.code)?1:-1;aimAt(held.x+moving*8);}
});
window.addEventListener('keyup',e=>{
  if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code))moving=0;
});
function bootFailure(e){console.error(e);modalView('error');}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();bootFailure('webglcontextlost');});
async function boot(){
  if(!window.Matter)throw Error('Missing physics');
  drawn=makeScene();
  TaiGi.onChange(()=>{labels();resize();});
  const [index,van,...goods]=await Promise.all([catalog(),model(40,563),...samples.map((id,i)=>model(id,[350,279,217,154][i]))]);
  list=index;
  van.rotation.y=-1.405;
  van.position.set(-2,-185,0);
  truck.add(van);
  let y=0;
  for(const [i,item] of goods.entries()){
    item.rotation.y=[.09,-.25,.17,-.24][i];
    const dim=new T.Box3().setFromObject(item,true).getSize(new T.Vector3());
    item.position.set([4,-5,11,-7][i],y+dim.y/2+1,0);
    y+=dim.y;hero.add(item);
  }
  heroSpan=y+roadY+22;stage('cover');resize();drawScene();
  $('start').disabled=$('trial').disabled=false;started=true;requestAnimationFrame(loop);
}
boot().catch(bootFailure);
