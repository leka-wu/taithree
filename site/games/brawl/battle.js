// SPDX-License-Identifier: MIT
// Fixed-step arena physics. X and Z are planar coordinates. A vertical arc
// controls airtime and the landing impulse of the bouncing fighters.
import {T,active,shape,spawn,ring,shadow,transparent,point,impact,render} from './stage.js'
import {food,items,colors,sound} from './menu.js'
const tr=TaiGi.text
const tau=Math.PI*2, PI=Math.PI, rand=Math.random
const $=id=>document.getElementById(id)
const length=Math.hypot, clamp=(x,m,M)=>Math.max(m,Math.min(M,x))
const distance=(a,b)=>length(a.x-b.x,a.z-b.z)
const direction=(a,b)=>unit(b.x-a.x,b.z-a.z)
function unit(x,z){const l=length(x,z)||1;return [x/l,z/l]}
const hats=['1P','2P','AI 1','AI 2']
const glow=transparent('#a0f7ec',.33),frost=transparent('#a1eeff',.79),oil=transparent('#84380a',.78)
const warn=transparent('#ff6545',.57),aura=transparent('#f7fbd6',.56)
const spawnSpots=[[-3,1.75],[3,1.75],[-3,-1.9],[3,-1.9]]
export const label=i=>i<2?hats[i]:'AI '+(i-1)
export function tag(cls,txt){
  const e=document.createElement('span')
  e.className=cls;e.textContent=txt;$('labels').append(e);return e
}
function place(e,x,y,z){
  const [u,v]=point(x,y,z)
  e.style.transform='translate('+Math.round(u)+'px,'+Math.round(v)+'px) translate(-50%,-100%)'
}
export function itemModel(i,size){
  if(items[i][0])return spawn(active,items[i][0],size,0,0,0)
  const g=new T.Group()
  for(let k=0;k<4;k++){
    const angle=(k-1.5)*.61
    shape(g,'box','#337940',0,.02,0,.04,.66,.05).rotation.z=angle
    for(const m of [-1,1]){
      shape(g,'ball','#399e44',-Math.sin(angle)*.32+m*.07,Math.cos(angle)*.35,.07,.13,.15,.08).rotation.z=angle
    }
  }
  g.scale.setScalar(size);g.userData.height=.9;active.add(g)
  return g
}
export function battle(map,choices,humans,controls,done){
  const people=[],fx=[],shots=[],prizes=[],roads=[],traps=[]
  const keys=['dash','skill','item']
  let elapsed=0,clock=-2.5,remaining=90,lastBeat=-1,notice=0
  let hazard=7,wind=0,nextPrize=5.8,windX=0,windZ=0
  let prizeOrder=[...items.keys()].slice(2)
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  shuffle(prizeOrder)
  function announce(text,time=1.65){$('event').textContent=text;notice=time}
  const scoreBoard=$('scores')
  scoreBoard.replaceChildren()
  $('clock').classList.remove('last')
  $('clock').textContent='1:30'
  $('event').textContent=''
  $('countdown').textContent='3'
  const rOut=(x,z)=>map?Math.max(Math.abs(x)-6.25,Math.abs(z)-5.25):length(x,z)-6.3
  const nearest=p=>people.filter(q=>q!==p&&!q.dead&&!q.held).sort((a,b)=>distance(a,p)-distance(b,p))[0]
  function reset(p){
    const [x,z]=spawnSpots[p.i]
    Object.assign(p,{x,z,vx:0,vz:0,face:Math.atan2(-x,-z),dead:0,dash:0,cool:.1,skill:.1,shield:.95,
      hitBy:null,marked:0,stun:0,invuln:0,ice:0,oil:0,boost:0,weak:0,air:0,hops:0,leap:0,flat:0,
      helm:0,stool:0,bike:0,bag:0,rolling:0,grab:0,held:null,holding:null,shot:0,shots:0,think:0,ai:p.ai?{}:null,spin:0,
      item:p.falls?-1:0,lock:0})
    p.tag.hidden=false;p.root.visible=true
    if(p.ai){
      // Give the humans a clean opening before the AI starts using special moves.
      p.think=(p.falls ? .33 : .87)+rand()*.57
      p.skill=(p.falls?1:2.45)+rand()*2.6
      p.cool=(p.falls ? .9 : 1.68)+rand()*.72
    }
  }
  for(const [i,idx] of choices.entries()){
    const ai=i>=humans, name=ai?'AI '+(1+i-humans):(i+1)+'P'
    const size=idx===1||idx===6?1.96:1.68
    const root=new T.Group()
    active.add(root)
    const foodModel=spawn(root,food[idx][0],size,0,.16,0)
    const ht=foodModel.userData.height*size
    const mark=new T.Group();root.add(mark)
    shadow(mark,0,.04,0,2.4,2)
    ring(mark,'#fffef5',0,.053,0,.883)
    ring(mark,colors[i],0,.081,0,.811)
    const arrow=shape(mark,'arrow',colors[i],0,.089,1,.17,.36,.1,true)
    arrow.rotation.x=PI/2
    const bubble=shape(root,'ball',glow,0,.7,0,1.16,1.18,1.16)
    const cube=shape(root,'box',frost,0,.7,0,1.86,1.8,1.86)
    const bag=spawn(root,13,1.95,0,0,0),bike=spawn(root,16,1.87,0,0,0)
    const helmet=spawn(root,17,.86,0,ht,0),seat=spawn(root,11,1.05,0,.2,1)
    const title=tag(ai?'tag ai':'tag human',name)
    title.style.background=colors[i]
    const line=document.createElement('div')
    line.className='score';line.style.setProperty('--tint',colors[i])
    line.innerHTML='<i>'+name.replace(' ','')+'</i><strong>0</strong>'
    scoreBoard.append(line)
    const p={i,idx,name,ai,size,ht,root,foodModel,mark,bubble,cube,bagView:bag,bikeView:bike,helmet,seat,tag:title,
      scoreEl:line.lastElementChild,score:0,falls:0}
    reset(p)
    if(ai)p.item=-1
    people.push(p)
  }
  function effect(obj,life,move){
    fx.push({obj,life,age:0,move})
  }
  function pop(p,str,col='#ffed87'){
    if(p.ai&&str!=='+1')return
    const txt=tag('pop',str),x=p.x,z=p.z
    txt.style.color=col
    effect(txt,.78,a=>{place(txt,x,2.9+a*1.8,z);txt.style.opacity=Math.min(1,(1-a)*3)})
  }
  function burst(x,z,color,size=1,amount=8){
    const stroke=ring(active,color,x,.12,z,.1)
    effect(stroke,.32,a=>stroke.scale.setScalar(size*(.2+1.2*a)))
    for(let i=0;i<amount;i++){
      const ang=tau*i/amount,extent=size*(.8+rand()*.62),ht=.44+rand()*1.2
      const dot=shape(active,'chip',i%2?color:'#fff3aa',x,.3,z,.12,.12,.12,true)
      effect(dot,.48+rand()*.17,a=>{
        dot.position.set(x+Math.sin(ang)*a*extent,.21+(1-a)*.48+4*a*(1-a)*ht,z+Math.cos(ang)*a*extent)
        dot.scale.setScalar(.16*(1-a))
      })
    }
  }
  function markHit(p,by){
    if(by&&p!==by){p.hitBy=by;p.marked=3.65}
  }
  function immune(p){return p.dead||p.shield>0||p.flat>0||p.air>.65||p.invuln>0||p.held}
  function hit(q,by,dx,dz,speed){
    if(immune(q))return false
    const boost=speed*(q.ice?1.23:1)
    q.vx=dx*boost;q.vz=dz*boost
    q.stun=.22+speed*.01;q.invuln=.13;q.ice=q.dash=q.bike=q.rolling=q.bag=0
    q.spin=rand()>.5?1:-1
    markHit(q,by)
    burst(q.x,q.z,by?colors[by.i]:'#ff644b',.87)
    sound([149,82],.065,'triangle',.12)
    impact(speed>16?8:4)
    return true
  }
  function blast(p,x,z,r,power,color,except=p){
    burst(x,z,color,r*.92,13)
    for(const q of people){
      if(q===except||distance(q,{x,z})>r)continue
      const [dx,dz]=unit(q.x-x||.03,q.z-z)
      hit(q,p,dx,dz,power)
    }
  }
  function fall(p){
    const winner=p.hitBy&&p.marked>0?p.hitBy:null
    if(winner){
      winner.score++;winner.scoreEl.textContent=winner.score
      announce(winner.name+' '+tr('撞飛','挵飛')+' '+p.name+'　+1')
      pop(winner,'+1')
    }else announce(p.name+tr(' 自己摔出場了',' 家己跋落去矣'))
    p.falls++;p.dead=1.9;p.tag.hidden=true
    if(!p.ai){
      const pos=spawnSpots[p.i]
      const respawn=tag('tag human',p.name+' ↻')
      respawn.style.background=colors[p.i]
      const floor=ring(active,colors[p.i],pos[0],.14,pos[1],1.01)
      effect(respawn,1.89,a=>{place(respawn,pos[0],.7,pos[1]);respawn.style.opacity=.62+Math.cos(a*20)*.34})
      effect(floor,1.89,a=>floor.scale.setScalar(.21+.83*a))
    }
    if(p.holding){p.holding.held=null;p.holding=null}
    burst(p.x,p.z,colors[p.i],1.65,12)
    sound(winner?[659,830,988,1318]:[440,294,147],.103)
  }
  function givePrize(index,x,z){
    const obj=itemModel(index,1.09)
    obj.position.x=x;obj.position.z=z
    const base=shape(active,'disk','#f7c348',x,.1,z,.68,.16,.68)
    const halo=ring(active,'#fff6a3',x,.19,z,.65)
    const title=tag('pickup',items[index][1])
    place(title,x,.15,z+.98)
    prizes.push({index,x,z,obj,title,base,halo})
  }
  // Mark the outer rim so the rotating banquet surface is easy to read.
  const turntable=new T.Group()
  if(map===0){
    active.add(turntable)
    for(let i=0;i<12;i++){
      const angle=tau*i/12
      const a=shape(turntable,'arrow','#ffdd96',5.08*Math.cos(angle),.022,5.08*Math.sin(angle),.143,.34,.065,true)
      a.rotation.order='YXZ'
      a.rotation.x=PI/2;a.rotation.y=-angle
    }
  }
  givePrize(1,0,0)
  givePrize(prizeOrder.shift(),-1.4,-3.7)
  givePrize(prizeOrder.shift(),1.4,3.7)
  function updatePrizes(dt){
    nextPrize-=dt
    if(nextPrize<=0&&prizes.length<4){
      for(let i=0;i<20;i++){
        const x=(rand()-.5)*9,z=(rand()-.5)*8
        const clear=q=>distance({x,z},q)>2
        if(rOut(x,z)<-1&&prizes.every(clear)&&people.every(clear)){
          if(!prizeOrder.length)prizeOrder=shuffle([...items.keys()])
          givePrize(prizeOrder.shift(),x,z)
          nextPrize=3.5
          break
        }
      }
    }
    for(let k=prizes.length-1;k>=0;k--){
      const a=prizes[k]
      for(const p of people){
        if(p.item!==-1||p.dead||p.held||p.stun||distance(a,p)>1.05)continue
        p.item=a.index
        active.remove(a.obj,a.base,a.halo);a.title.remove();prizes.splice(k,1)
        pop(p,items[p.item][1]);sound([587,880],.08)
        break
      }
    }
  }
  function callVehicle(owner,kind){
    const target=owner?nearest(owner):people.find(p=>!p.dead)
    const left=owner?owner.x<0:rand()<.5
    const z=clamp(target?.z||0,-4,4)
    const dir=left?1:-1
    const width=kind?2.28:1.64
    const road=shape(active,'box',warn,0,.095,z,16,.025,width)
    const arrows=[]
    for(let i=-4;i<=4;i++){
      const m=shape(active,'arrow','#fff4b7',i*1.52,.16,z,.29,.45,.16,true)
      m.rotation.z=-dir*PI/2;arrows.push(m)
    }
    const m=spawn(active,kind?38:37,kind?4.1:3.18,-dir*10,0,z,dir*PI/2)
    m.visible=false
    const shade=shadow(active,0,.13,z,5,2)
    shade.visible=false
    roads.push({owner,m,arrows,road,z,dir,kind,width,age:-1.17,touched:new Set(),shade})
    announce(kind?tr('垃圾車來了！快閃開','糞埽車來矣！緊閃'):tr('叭叭！小黃來了','叭叭！計程車來矣'),1.2)
    sound(kind?[659,622,659,622,659,494,587,523,440]:[440,392,0,440,392],.125,'triangle',.12)
  }
  function updateRoads(dt){
    for(let i=roads.length-1;i>=0;i--){
      const a=roads[i]
      a.age+=dt
      if(a.age<0){
        a.road.visible=Math.sin(a.age*24)<.63
        for(const m of a.arrows)m.position.x+=a.dir*dt
        continue
      }
      if(!a.m.visible){
        active.remove(a.road,...a.arrows)
        a.m.visible=a.shade.visible=true
      }
      const x=(-10+a.age*(a.kind?12:16))*a.dir
      a.m.position.x=a.shade.position.x=x
      for(const p of people){
        if(a.touched.has(p)||Math.abs(p.z-a.z)>a.width/2+.37||Math.abs(p.x-x)>(a.kind?2:1.55))continue
        if(hit(p,a.owner,a.dir,0,a.kind?23:20))a.touched.add(p)
      }
      if(x*a.dir>11){active.remove(a.m,a.shade);roads.splice(i,1)}
    }
  }
  function throwShot(p,kind,angle){
    const size=kind===-1?.41:1.25
    const m=kind===-1?shape(active,'ball','#4a2924',0,0,0,.21,.21,.21):itemModel(kind,size)
    const dx=Math.sin(angle),dz=Math.cos(angle)
    shots.push({p,kind,m,x:p.x,z:p.z,dx,dz,age:0,back:false,touched:new Set()})
  }
  function updateShots(dt){
    for(let i=shots.length-1;i>=0;i--){
      const s=shots[i]
      s.age+=dt
      if(s.kind===2&&s.age>.51){
        if(!s.back){s.back=true;s.touched.clear()}
        ;[s.dx,s.dz]=direction(s,s.p)
      }
      s.x+=dt*s.dx*11;s.z+=dt*s.dz*11
      s.m.position.set(s.x,.7+.13*Math.sin(s.age*10),s.z)
      s.m.rotation.y+=dt*12
      let expired=s.age>(s.kind===2?1.48:1.06)||s.back&&distance(s,s.p)<.5
      for(const q of people){
        if(q===s.p||s.touched.has(q)||distance(q,s)>(s.kind===-1?.87:1.2))continue
        if(hit(q,s.p,s.dx,s.dz,s.kind===-1?8.8:15)){
          s.touched.add(q)
          if(s.kind!==2){expired=true;break}
        }
      }
      if(expired){active.remove(s.m);shots.splice(i,1)}
    }
  }
  function trap(p,kind,x,z){
    const obj=kind?spawn(active,1,1.4,x,.1,z):shape(active,'disk',oil,x,.05,z,1.81,.04,1.81)
    const halo=ring(active,kind?'#ff571c':'#be782b',x,.083,z,kind?1:1.83)
    traps.push({p,x,z,kind,obj,halo,life:kind?2:4.4})
  }
  function updateTraps(dt){
    for(let i=traps.length-1;i>=0;i--){
      const a=traps[i]
      a.life-=dt
      if(a.kind){
        a.halo.scale.setScalar(1+2*(2-a.life))
        a.obj.rotation.z=Math.sin(a.life*32)*.14
      }else for(const q of people){
        if(q!==a.p&&!immune(q)&&distance(q,a)<2){
          if(!q.oil){
            const [dx,dz]=length(q.vx,q.vz)>.5?unit(q.vx,q.vz):direction(a,q)
            q.vx=dx*9;q.vz=dz*9
            markHit(q,a.p)
          }
          q.oil=.78
        }
      }
      if(a.life<=0){
        if(a.kind){
          blast(a.p,a.x,a.z,5.1,18,'#ffb83d',null)
          sound([930,240,120])
        }
        active.remove(a.obj,a.halo);traps.splice(i,1)
      }
    }
  }
  function useItem(p){
    const i=p.item
    if(i<0)return
    p.item=-1
    const target=nearest(p)
    sound([510,720],.06)
    if(i<2)callVehicle(p,i)
    if(i===2)throwShot(p,i,target?Math.atan2(target.x-p.x,target.z-p.z):p.face)
    if(i===3)p.shield=p.stool=2
    if(i===4){
      if(target&&!immune(target)){
        target.bag=1.8;markHit(target,p);burst(target.x,target.z,'#df5e37')
      }else pop(p,tr('被擋了','擋落來矣'))
    }
    if(i===5)trap(p,1,p.x,p.z)
    if(i===6){
      if(rand()<.68){p.boost=5;pop(p,tr('加速！','走較緊！'))}
      else{p.weak=2;pop(p,tr('腿軟…','軟跤…'))}
    }
    if(i===7){
      if(rand()<.67){p.shield=6;pop(p,tr('聖筊！','象桮！'))}
      else pop(p,tr('笑筊…','笑桮…'))
    }
    if(i===8)p.shield=p.helm=4
    if(i===9){p.bike=p.dash=.34;p.cool=1.1;p.vx=Math.sin(p.face)*17;p.vz=Math.cos(p.face)*17}
  }
  function skill(p){
    p.skill=5.3
    const who=nearest(p)
    pop(p,food[p.idx][2])
    sound([340,440,590,750],.046)
    const dx=Math.sin(p.face),dz=Math.cos(p.face)
    switch(p.idx){
      case 0:trap(p,0,p.x+dx*1.77,p.z+dz*1.77);break
      case 1:p.shots=5;p.shot=0;break
      case 2:
        blast(p,p.x,p.z,3.85,16,'#b4df58')
        for(let i=0;i<8;i++){
          const a=i*tau/8
          const f=shape(active,'ball',glow,p.x,1,p.z,1,1,1)
          effect(f,.61,t=>{
            f.position.set(p.x+Math.sin(a)*t*3.4,.71+t,p.z+Math.cos(a)*t*3.4)
            f.scale.setScalar(.85*Math.sin(t*PI))
          })
        }
        break
      case 3:p.flat=1.32;break
      case 4:p.rolling=p.dash=.32;p.vx=dx*16;p.vz=dz*16;break
      case 5:
        if(who&&!immune(who)&&distance(who,p)<3.3){
          p.grab=.55;p.holding=who;who.held=p
        }else blast(p,p.x,p.z,2.8,13,'#ffe0b7')
        break
      case 6:p.hops=3;p.leap=0;break
      case 7:
        burst(p.x,p.z,'#72dfff',3.95,14)
        for(const q of people)if(q!==p&&!immune(q)&&distance(q,p)<4.3){q.ice=1.55;markHit(q,p)}
        break
    }
  }
  function decide(p){
    const target=nearest(p)
    const a=p.ai
    if(!target){a.x=-p.x;a.z=-p.z;return}
    const d=distance(target,p)
    const edge=rOut(p.x,p.z)>-1.18
    const item=p.item<0&&prizes.find(q=>distance(p,q)<3.8)
    let [x,z]=direction(p,item&&d>1.8?item:target)
    const straight=d<3.5
    if(!straight){x+=rand()-.5;z+=rand()-.5}
    a.dash=straight&&rand()<.29&&!edge
    a.skill=(p.idx===1||d<3.55)&&rand()<.34&&!edge
    a.item=clock>4&&p.item>=0&&rand()<.46
    if(edge){x=-p.x;z=-p.z}
    if(p.idx===1&&d<1.55&&!edge&&rand()<.6){x*=-1;z*=-1}
    if((roads.some(r=>r.age<-.22&&Math.abs(r.z-p.z)<1.45))&&rand()<.65){
      x=0;z=p.z>0?-1:1
    }
    ;[a.x,a.z]=unit(x,z)
  }
  function updatePlayer(p,dt){
    if(p.dead){
      p.dead-=dt
      if(p.dead<=0)reset(p)
      return
    }
    const wasChair=p.stool,wasFlat=p.flat,wasGrab=p.grab
    for(const field of ['dash','cool','skill','shield','marked','stun','invuln','oil','ice','boost','weak','flat','helm','stool','bike','bag','rolling','grab','lock'])p[field]=Math.max(0,p[field]-dt)
    const q=nearest(p)
    if(wasChair&&!p.stool)throwShot(p,3,q?Math.atan2(q.x-p.x,q.z-p.z):p.face)
    if(wasFlat&&!p.flat)blast(p,p.x,p.z,3.6,17,'#ffc439')
    if(wasGrab&&!p.grab&&p.holding){
      const victim=p.holding
      victim.held=null;p.holding=null
      hit(victim,p,Math.sin(p.face),Math.cos(p.face),21)
    }
    if(p.held){
      p.x=p.held.x;p.z=p.held.z;p.vx=p.vz=0
      return
    }
    if(p.shots>0&&(p.shot-=dt)<=0){
      p.shots--;p.shot=.135
      throwShot(p,-1,q?Math.atan2(q.x-p.x,q.z-p.z):p.face)
      sound([355],.038)
    }
    if(p.hops){
      p.leap+=dt*2.15
      if(p.leap>=1){
        p.hops--;p.leap=0
        blast(p,p.x,p.z,3-.38*p.hops,18-3*p.hops,'#ffbc26')
      }
      p.air=1.55*Math.sin(p.leap*PI)
    }
    if(p.ai&&(p.think-=dt)<=0){decide(p);p.think=.14+rand()*.16}
    const input=p.ai?p.ai:controls[p.i]
    let [dx,dz]=unit(input.x||0,input.z||0)
    const can=!p.stun&&!p.dash&&!p.ice&&!p.bag&&!p.held&&!p.grab
    if(can){
      if(dx||dz)p.face=Math.atan2(dx,dz)
      else if(q)p.face=Math.atan2(q.x-p.x,q.z-p.z)
      if(input.item&&p.item!==-1)useItem(p)
      else if(input.skill&&!p.skill)skill(p)
      else if(input.dash&&!p.cool){
        p.vx=Math.sin(p.face)*13.5;p.vz=Math.cos(p.face)*13.5
        p.dash=.176;p.cool=1.03;sound([190,285],.039,'triangle')
      }
    }
    for(const key of keys)input[key]=false
    if(!p.dash){
      const speed=(p.ai?3.14:4.55)*(p.boost?1.57:p.weak?.45:1)
      let grip=p.ice||p.bag?18:p.stun?2.28:p.oil?.46:10.2
      const decay=1-Math.exp(-grip*dt)
      p.vx+=((can?dx*speed:0)-p.vx)*decay
      p.vz+=((can?dz*speed:0)-p.vz)*decay
    }
    if(wind>0&&!p.shield){p.vx+=dt*windX;p.vz+=dt*windZ}
    const spin=map===0?(remaining<=15?.6:.175):0
    const x=p.x,z=p.z
    p.x+=dt*(p.vx-spin*z);p.z+=dt*(p.vz+spin*x)
  }
  function collide(a,b){
    if(a.dead||b.dead||a.held||b.held||a.flat||b.flat||a.air>.75||b.air>.75)return
    const d=distance(a,b)
    if(d>1.53)return
    const [dx,dz]=unit(b.x-a.x||.001,b.z-a.z)
    const depth=1.53-d
    const forceA=(a.vx*dx+a.vz*dz),forceB=-(b.vx*dx+b.vz*dz)
    if(a.dash&&forceA>3&&hit(b,a,dx,dz,a.bike||a.rolling?19:14.85)){
      if(!a.bike&&!a.rolling){a.dash=0;a.vx*=.23;a.vz*=.23}
    }else if(b.dash&&forceB>3&&hit(a,b,-dx,-dz,b.bike||b.rolling?19:14.85)){
      if(!b.bike&&!b.rolling){b.dash=0;b.vx*=.23;b.vz*=.23}
    }else{
      const j=Math.max(0,forceA+forceB)*.8
      if(!a.shield){a.vx-=dx*j;a.vz-=dz*j;if(j>3)markHit(a,b)}
      if(!b.shield){b.vx+=dx*j;b.vz+=dz*j;if(j>3)markHit(b,a)}
    }
    const weight=b.shield?.94:a.shield?.06:.5
    a.x-=dx*depth*weight;a.z-=dz*depth*weight
    b.x+=dx*depth*(1-weight);b.z+=dz*depth*(1-weight)
  }
  function updateWorld(dt){
    if(map===0)turntable.rotation.y-=dt*(remaining<=15?.6:.175)
    if(map!==0&&(hazard-=dt)<=0){
      if(map===1){callVehicle(null,0);hazard=9}
      else{
        const side=rand()>.5?1:-1
        windX=29*side;windZ=rand()*12-6;wind=2.15;hazard=9.8
        announce((side>0?'→ →   ':'← ←   ')+tr('強風來襲','風颱來矣')+(side>0?'   → →':'   ← ←'),2.1)
      }
    }
    if(wind>0){
      wind-=dt
      if(rand()<.36){
        const s=Math.sign(windX),z=(rand()-.5)*10
        const m=shape(active,'box',aura,0,.34,z,1.35,.023,.06)
        effect(m,.64,t=>m.position.x=(t-.5)*s*16)
      }
    }
    for(const p of people)updatePlayer(p,dt)
    for(let i=0;i<3;i++)for(let j=i+1;j<4;j++)collide(people[i],people[j])
    updateRoads(dt);updateShots(dt);updateTraps(dt);updatePrizes(dt)
    for(const p of people)if(!p.dead&&!p.held&&rOut(p.x,p.z)>.09)fall(p)
    for(let i=fx.length-1;i>=0;i--){
      const a=fx[i];a.age+=dt
      if(a.age<a.life)a.move(a.age/a.life)
      else{
        if(a.obj.isObject3D)active.remove(a.obj)
        else a.obj.remove()
        fx.splice(i,1)
      }
    }
  }
  function draw(dt){
    for(const p of people){
      const fallTime=p.dead?1.9-p.dead:0
      const speed=length(p.vx,p.vz)
      const bounce=Math.abs(Math.sin(clock*11+p.i))*.1*Math.min(1,speed/4)
      let h=.1+p.air+bounce+(p.bike?.78:0)+(p.held?1.54:0)
      const squash=p.flat?.12:1
      if(p.dead){
        p.root.visible=fallTime<.62
        h+=4*fallTime-19*fallTime*fallTime
      }
      const fallDrift=fallTime&&Math.min(.72,fallTime*5)
      p.root.position.set(p.x+fallDrift*Math.sign(p.x),h<0?h:0,p.z+fallDrift*Math.sign(p.z))
      p.foodModel.position.y=Math.max(.05,h)+p.ht*.5*squash
      p.foodModel.scale.y=p.size*squash
      p.foodModel.rotation.set((p.rolling?clock*19:0)+p.vz*.022,p.face+(p.stun?p.spin*clock*9:0)+(p.grab?clock*13:0),-p.vx*.02+fallTime*9)
      p.mark.rotation.y=p.face;p.mark.visible=!p.held&&!p.dead
      p.bubble.visible=!!p.shield
      p.seat.visible=!!p.stool;p.seat.position.x=Math.sin(p.face);p.seat.position.z=Math.cos(p.face)
      p.cube.visible=!!p.ice;p.bagView.visible=!!p.bag
      p.bikeView.visible=!!p.bike;p.bikeView.rotation.y=p.face
      p.helmet.visible=!!p.helm
      p.foodModel.visible=!p.bag
      const status=p.ice?tr('凍','凍'):p.bag?tr('套','套'):p.boost?'↑':p.oil?tr('滑','溜'):''
      const title=p.name+(status?' '+status:'')
      if(p.tag.textContent!==title)p.tag.textContent=title
      if(!p.dead)place(p.tag,p.x,h+p.ht*squash+.21,p.z)
    }
    for(const a of prizes){
      a.obj.rotation.y=clock*1.9
      a.obj.position.y=.84+Math.sin(clock*3+a.x)*.1
      place(a.title,a.x,.16,a.z+1.16)
      a.title.hidden=people.some(p=>!p.dead&&distance(p,a)<1.8)
    }
    render(dt)
  }
  function tick(dt){
    elapsed+=dt
    while(elapsed>=1/90){
      elapsed-=1/90;clock+=1/90
      if(clock<=0)continue
      remaining=90-clock
      if(remaining<=0){done(people);return}
      if((notice-=1/90)<=0&&$('event').textContent)$('event').textContent=''
      updateWorld(1/90)
    }
    const sec=Math.ceil(remaining)
    const beat=Math.floor(clock)
    if(beat!==lastBeat){
      lastBeat=beat
      $('countdown').textContent=beat<0?-beat:''
      if(beat<1)sound([beat<0?392:784],.15)
      if(beat===0)announce(tr('按道具叫小黃，自己也要躲！','揤道具叫車，家己嘛愛閃！'),2.35)
      if(sec===15){$('clock').classList.add('last');announce(tr('最後 15 秒！','上尾 15 秒！'))}
      if(sec<=5)sound([587],.12)
    }
    const time=(sec>=60?'1:':'0:')+String(sec%60).padStart(2,'0')
    if($('clock').textContent!==time)$('clock').textContent=time
    draw(dt)
  }
  return {tick,people,draw}
}
