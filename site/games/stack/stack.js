// SPDX-License-Identifier: MIT
// 台灣有影 · 3D objects by 樂咖 / Leka Wu, CC BY 4.0
import { THREE as T, model, catalog } from '../model.js';
import { coast } from './coast.js';

const $=id=>document.getElementById(id);
const tr=TaiGi.text;
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide=matchMedia('(max-height:500px) and (min-aspect-ratio:6/5)');
const canvas=$('scene'), effects=$('effects').getContext('2d');
const K='taiuan.stack.best';
let best=0, sound=true, ac;
try {
  best=Math.max(0,parseInt(localStorage.getItem(K),10)||0);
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
let time=0,wait=0,stable=0,swing=0,auto=true,elapsed=0,weather=null,weatherBag=[];
let W=1,H=1,originX=0,originY=0,scale=1,desired=1,floorY=1,topY=1,shakeX=0,shakeY=0;
let noticeEnd=0,confetti=[],rain=[],clock=0;
const unit=()=>tr(' 件',' 項');
const title=id=>tr(list[id-1]?.name,list[id-1]?.taigi.han);
const fresh=()=>phase==='cover'||phase==='loading';
const samples=[85,4,1,97];
let heroSpan=965;
const startGroup=[[4,86,85,111],[11,1,134,76,128],[24,55,27,33,36,99,97,95]];
const P=545;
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
  if(!deck.length)deck=shuffle(list.map(i=>i.id));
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
  trim(truck,P,21,248,0,10.5,0,0xf1a64b);
  trim(truck,P+3,6,250,0,1,0,0xffda77);
  trim(truck,P,5,240,0,23,0,0x194e55);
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
  const curb=new T.Mesh(new T.PlaneGeometry(P,28),new T.MeshBasicMaterial({color:0x143746,transparent:true,opacity:.11,depthWrite:false}));
  curb.position.set(0,-38,110);truck.add(curb);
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
// Approximate the silhouette in the game plane. The two short horizontal
// supports give round food and narrow handles just enough room to balance.
function collider(node,loose){
  const pts=[];
  node.updateMatrixWorld(true);
  const v=new T.Vector3();
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  node.traverse(o=>{
    if(!o.isMesh)return;
    const pos=o.geometry.getAttribute('position');
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
      const x=v.x,y=-v.y;
      minX=Math.min(x,minX);minY=Math.min(y,minY);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
      pts.push({x,y});
    }
  });
  const w=maxX-minX,h=maxY-minY;
  const bw=w*(loose ? .235 : .425);
  for(const y of [minY,maxY])for(const x of [-bw,bw])pts.push({x,y});
  const hull=Matter.Vertices.hull(pts);
  const center=Matter.Vertices.centre(hull);
  const body=Matter.Bodies.fromVertices(center.x,center.y,[hull],{
    friction:.84,frictionStatic:1.35,restitution:.015,frictionAir:.014,
    density:.00065,slop:.035
  },false,.4,0,.55);
  Matter.Body.setMass(body,clamp(body.mass,7,28));
  return {body,dx:center.x,dy:center.y,w,h};
}
async function packageOf(id,index){
  const mesh=await model(id);
  const node=new T.Group();
  node.add(mesh);
  const long=[37,38,40,67,68,69,81,83,118,119,129].includes(id);
  mesh.rotation.y=long?-1.42:-.18;
  mesh.updateMatrixWorld(true);
  const dims=new T.Box3().setFromObject(mesh,true),extent=dims.getSize(new T.Vector3());
  const length=[322,273,258][index]||rand(184,266);
  mesh.scale.setScalar(length/Math.max(extent.x,extent.y));
  mesh.position.copy(dims.getCenter(new T.Vector3())).multiplyScalar(-mesh.scale.x);
  const el={id,node,...collider(node,index>=3)};
  el.angle=0;el.turns=0;
  el.hit=false;
  return el;
}
function ground(){
  const engine=Matter.Engine.create({positionIterations:14,velocityIterations:12});
  engine.gravity.y=1.5;
  const plank=Matter.Bodies.rectangle(0,10,P,20,{isStatic:true,friction:1,restitution:0,slop:.02});
  Matter.Composite.add(engine.world,plank);
  Matter.Events.on(engine,'collisionStart',e=>{
    if(phase!=='fall'||!slot||slot.hit)return;
    if(e.pairs.some(p=>p.bodyA===slot.body||p.bodyB===slot.body)){
      slot.hit=true;
      const {x,y}=slot.body.position;
      sparks(x,y+height(slot)/2,8);
      ding(160,.11,0,'triangle',78);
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
  originX=W*(land ? (intro ? .724 : .425) : .5);
  if(land){floorY=H-18;topY=intro?65:70;}
  else{
    floorY=Math.min(H*.862,(intro?$('welcome'):$('dock')).getBoundingClientRect().top-(intro&&best?49:14));
    topY=intro?$('cover').getBoundingClientRect().bottom+16:$('scoreBox').getBoundingClientRect().bottom+47;
    if(!intro&&W<530)topY=Math.max(topY,$('nextBox').getBoundingClientRect().bottom+4);
  }
  const baseWidth=land ? W*(intro ? .48 : .66) : W;
  scale=Math.min(baseWidth/(intro?712:885),(floorY-topY)/(intro?heroSpan:1100));
  scale=Math.max(.1,scale);
  desired=scale;
  originY=floorY-roadY*scale;
  if(phase==='aim'){frameAim();alignView();aimTick(0);}
  coast($('coast'),W,H,floorY,d);
  rain=Array.from({length:Math.ceil(W/7)},()=>[rand(-50,W+50),rand(-40,H),rand(8,28)]);
}
const height=e=>e.turns%2?e.w:e.h;
const width=e=>e.turns%2?e.h:e.w;
const ceiling=()=>Math.min(0,...stack.map(e=>Math.min(...e.body.vertices.map(p=>p.y))));
function frameAim(){
  const high=ceiling();
  const cap=Math.min((wide.matches ? W*.66 : W)/885,(floorY-topY)/1100);
  const clearance=held?Math.max(185,height(held)+10):205;
  desired=Math.min(cap,(floorY-topY)/(roadY+clearance+135-high));
}
function alignView(){
  if(scale>desired){
    scale=desired;
    originY=floorY-roadY*scale;
  }
}
function aimAt(x){
  if(!held)return;
  auto=false;
  const end=maxAim();
  held.x=clamp(x,-end,end);
}
function maxAim(){
  const limit=Math.min(originX,W-originX)/scale;
  return Math.max(80,Math.min(P*.66,limit-width(held)/2-8));
}
function aimTick(d){
  const high=ceiling();
  const end=maxAim();
  swing+=d*Math.min(1.8,1.05+score*.026);
  if(auto)held.x=Math.sin(swing)*end*(score<3 ? .65 : .94);
  if(moving)aimAt(held.x+d*moving*300);
  held.x=clamp(held.x,-end,end);
  held.y=Math.min(high-height(held)/2-108,(topY-originY)/scale+height(held)/2+11);
  held.node.position.set(held.x,-held.y,0);
  held.node.rotation.z=-held.angle;
}
function setButtons(){
  const disabled=phase!=='aim'||paused;
  for(const id of ['left','right','rotate','drop'])$(id).disabled=disabled;
}
function labels(){
  muteLabel();
  $('record').hidden=!best;
  $('record').querySelector('span').textContent=tr('最高 ','上懸 ')+best+unit();
  $('start').querySelector('span').textContent=phase==='loading'?tr('準備中…','等我一下仔…'):tr('開始疊','來疊看覓');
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
    (!score?tr('拖曳對準，鬆手放下','拖咧對準，放手就落去'):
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
  stack=[];held=null;unload();hero.visible=true;weather=null;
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
  swing=rand(-1.4,1.4);auto=true;
  if(turn===0)swing=0;
  stage('aim');frameAim();alignView();aimTick(0);
}
function newGame(){
  if(!started)return;
  unlock();ding(440);ding(660,.15,.085);
  if($('panel').open)$('panel').close();
  run++;modal=null;paused=false;clock=0;
  hero.visible=false;unload();acc=0;
  world=ground();held=null;stack=[];slot=null;
  score=0;lives=3;record=false;time=0;weather=null;weatherBag=[];elapsed=0;
  moving=0;pointer=null;shakeX=shakeY=0;
  confetti=[];hideNotice();
  const first=startGroup.map(pick);
  deck=[...first,...shuffle(list.map(i=>i.id).filter(i=>!first.includes(i)))];
  following=nextId();
  incoming=startLoad(following,0);
  loadHeld();resize();
}
function turnItem(){
  if(paused||phase!=='aim')return;
  held.turns=(held.turns+1)%4;
  held.angle=held.turns*Math.PI/2;
  frameAim();alignView();aimTick(0);
  ding(420,.1,0,'triangle',710);
}
function release(){
  if(paused||phase!=='aim')return;
  auto=false;moving=0;pointer=null;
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
    for(const el of stack){el.body.friction=.07;el.body.frictionStatic=.33;}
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
    for(const el of stack){el.body.friction=.84;el.body.frictionStatic=1.35;}
    weather=null;
    loadHeld();
  }
}
function update(){
  time+=dt;
  if(time>=noticeEnd)hideNotice();
  if(phase==='event')updateEvent();
  // Substep to catch thin, fast-moving pieces such as a pencil or a ruler.
  Matter.Engine.update(world,dt*500);
  Matter.Engine.update(world,dt*500);
  let removed=false;
  for(let i=stack.length-1;i>=0;i--){
    const el=stack[i],p=el.body;
    position(el,p);
    if(p.position.y>Math.max(height(el)*.5,100)||Math.abs(p.position.x)>620){
      if(!el.lost){
        el.lost=true;
        lives=Math.max(0,lives-1);
        sparks(p.position.x,p.position.y,10,true);ding(240,.32,0,'triangle',75);
        notice(tr('掉了一件！','落去一項矣！'),.95,'warn');labels();
        removed=true;
      }
      if(p.position.y>650||Math.abs(p.position.x)>900){
        stack.splice(i,1);drawn.remove(el.node);Matter.Composite.remove(world.world,p);
      }
    }
  }
  if(!lives){finish();return;}
  if(phase==='fall'){
    wait+=dt;
    const b=slot.body;
    if(slot.hit&&b.speed<.6&&b.angularSpeed<.011)stable+=dt;
    else stable=0;
    if(slot.lost){slot=null;loadHeld();}
    else if(stable>.32||wait>3.6&&slot.hit&&b.speed<1.6){
      slot=null;
      score++;
      if(score>best){
        best=score;record=true;
        try {localStorage.setItem(K,String(best));}catch{}
      }
      const precise=Math.abs(b.position.x)<27;
      sparks(b.position.x,b.position.y,precise?19:10);
      ding(490+25*(score%8),.18);
      if(precise)ding(790,.16,.095);
      if(score%4===0)challenge();
      else{
        if(!removed)notice(precise?tr('正中間！ +1','拄拄佇中央！ +1'):tr('穩啦！ +1','足穩！ +1'),.85);
        loadHeld();
      }
    }
  }
  if(phase==='aim'){frameAim();aimTick(dt);}
  scale+=(desired-scale)*.105;
  originY=floorY-roadY*scale;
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
  const candidates=[deckTop,...stack.filter(e=>!e.lost).map(e=>e.body.vertices)];
  for(const poly of candidates){
    const reflected=poly.map(v=>({x:v.x,y:-v.y}));
    distance=Math.min(distance,gap(vertices,poly),gap(reflected,bottom));
  }
  return {vertices,distance};
}
function renderEffects(){
  const c=effects;
  c.clearRect(0,0,W,H);
  if(phase==='aim'&&held){
    const x=originX+held.x*scale;
    const a=originY+(held.y+height(held)/2)*scale+6;
    const {vertices,distance}=landing(held);
    const safe=Number.isFinite(distance);
    const w=width(held)*scale*.5;
    const y=safe?originY+(held.y+distance-height(held)/2)*scale:floorY;
    c.save();
    c.fillStyle=safe?'#fff9e630':'#e363403c';c.fillRect(x-w,a,2*w,Math.max(0,y-a));
    c.lineWidth=2;c.lineCap='round';c.strokeStyle=safe?'#22665d99':'#af3d30';
    c.setLineDash([3,7]);
    c.beginPath();c.moveTo(x,a);c.lineTo(x,y-9);c.stroke();
    if(safe){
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
          const x=originX+side*(310+((i*73+age*550)%470))*scale;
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
let acc=0,coverTime=0;
function loop(ms){
  requestAnimationFrame(loop);
  if(paused||document.hidden||!drawScene)return;
  const delta=Math.min(.1,(ms-(clock||ms))/1000);
  clock=ms;
  if(fresh()){
    if(reduced&&coverTime!==0)return;
    coverTime+=delta;
    if(!reduced)hero.rotation.y=Math.sin(coverTime*.85)*.17;
  }else{
    acc+=delta;
    while(acc>=dt&&!paused){acc-=dt;update();}
  }
  drawScene();renderEffects();
}
function rigidPause(){
  if(!fresh()&&!paused)modalView('pause');
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)rigidPause();clock=0;});
window.addEventListener('blur',()=>{moving=0;pointer=null;});
window.addEventListener('resize',()=>{resize();coverTime=0;drawScene?.();renderEffects();});
$('start').onclick=newGame;
$('rotate').onclick=turnItem;
$('drop').onclick=release;
$('pauseBtn').onclick=rigidPause;
$('help').onclick=()=>modalView('help');
$('mainAction').onclick=closePanel;
$('secondAction').onclick=()=>modal==='end'?home():newGame();
$('panel').addEventListener('cancel',e=>{e.preventDefault();if(modal==='pause'||modal==='help')closePanel();});
canvas.addEventListener('pointerdown',e=>{
  if(phase!=='aim'||paused||pointer||e.button!==0)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);
  pointer={id:e.pointerId,x:e.clientX,drag:false};auto=false;
});
canvas.addEventListener('pointermove',e=>{
  if(!pointer||e.pointerId!==pointer.id||phase!=='aim')return;
  if(Math.abs(e.clientX-pointer.x)>4||pointer.drag){
    pointer.drag=true;aimAt((e.clientX-originX)/scale);
  }
});
canvas.addEventListener('pointerup',e=>{
  if(pointer?.id!==e.pointerId)return;
  pointer=null;release();
});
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
      e.preventDefault();newGame();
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
  $('start').disabled=false;started=true;requestAnimationFrame(loop);
}
boot().catch(bootFailure);
