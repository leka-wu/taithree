// SPDX-License-Identifier: MIT
// Fixed-step arena physics. X and Z are planar coordinates. A vertical arc
// controls airtime and the landing impulse of the bouncing fighters.
import {T,active,shape,spawn,ring,shadow,transparent,point,impact,render,frame,bounds,fieldScale} from './stage.js'
import {food,items,colors,sound} from './menu.js'
const tr=TaiGi.text
const tau=Math.PI*2, PI=Math.PI, rand=Math.random
const $=id=>document.getElementById(id)
const length=Math.hypot, clamp=(x,m,M)=>Math.max(m,Math.min(M,x))
const distance=(a,b)=>length(a.x-b.x,a.z-b.z)
const direction=(a,b)=>unit(b.x-a.x,b.z-a.z)
function unit(x,z){const l=length(x,z)||1;return [x/l,z/l]}
const glow=transparent('#a0f7ec',.33),frost=transparent('#a1eeff',.79),oil=transparent('#84380a',.78)
const warn=transparent('#ff6545',.57),aura=transparent('#f7fbd6',.56)
const spawnSpots=[[-4.15,2.95],[4.15,2.95],[-4.15,-2.95],[4.15,-2.95]]
// Mass, footprint radius, grip and restitution. In roster order.
const bodies=[
  [1.24,.99,1.03,.24], // pork rice
  [ .95,.84,.97,.33],  // milk tea
  [1.09,.95,1.13,.31], // tofu
  [1.12,1.01,.94,.20], // oyster omelette
  [1.02,.92,.98,.36],  // sausage
  [ .92,.89,1.06,.46], // gua bao
  [ .80,.82,.91,.58],  // sweet potato balls
  [1.14,.96,.84,.29]   // shaved ice
]
const gravity=34
const dtPhysics=1/120
const damping=(rate,dt)=>1-Math.exp(-rate*dt)
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const noMotion=matchMedia('(prefers-reduced-motion:reduce)')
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
  const rOut=(x,z)=>map?Math.max(Math.abs(x)-bounds.x,Math.abs(z)-bounds.z):length(x,z)-bounds.r
  const nearest=p=>people.filter(q=>q!==p&&!q.dead&&!q.held).sort((a,b)=>distance(a,p)-distance(b,p))[0]
  function reset(p){
    const [x,z]=spawnSpots[p.i]
    Object.assign(p,{x,z,vx:0,vz:0,face:Math.atan2(-x,-z),dead:0,dash:0,cool:.1,skill:.1,shield:.95,
      hitBy:null,marked:0,stun:0,invuln:0,ice:0,oil:0,boost:0,weak:0,air:0,hops:0,flat:0,
      helm:0,stool:0,bike:0,bag:0,rolling:0,grab:0,held:null,holding:null,shot:0,shots:0,think:0,ai:p.ai?{}:null,spin:0,
      yaw:Math.atan2(-x,-z),lift:0,spring:0,compression:0,trail:0,
      roll:0,chain:0,chainTTL:0,queue:0,queueKey:'',
      item:p.falls?-1:0})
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
    const [mass,radius,grip,rebound]=bodies[idx]
    const size=idx===1||idx===6?2.26:radius*2.17
    const root=new T.Group()
    active.add(root)
    const foodModel=spawn(root,food[idx][0],size,0,.16,0)
    const ht=foodModel.userData.height*size
    const mark=new T.Group();root.add(mark)
    const shade=shadow(mark,0,.04,0,radius*3)
    const alert=ring(mark,'#ffe759',0,.052,0,radius+.21,true)
    ring(mark,'#fffef5',0,.053,0,radius+.08)
    ring(mark,colors[i],0,.081,0,radius)
    const arrow=shape(mark,'arrow',colors[i],0,.089,radius+.24,.21,.48,.1,true)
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
    const p={i,idx,name,ai,size,ht,mass,radius,grip,rebound,shade,alert,root,foodModel,mark,bubble,cube,bagView:bag,bikeView:bike,helmet,seat,tag:title,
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
    if(by&&p!==by){p.hitBy=by;p.marked=2.85}
  }
  function immune(p){
    return p.dead||p.shield>0||p.flat>0||(p.hops&&p.air>.62)||p.invuln>0||p.held
  }
  function compress(p,speed){
    p.spring=Math.min(4.6,p.spring+speed)
  }
  function lift(p,power){
    p.lift=Math.max(p.lift,power)
    p.spring=-1.8
  }
  function momentum(p,x,z){
    // Cap only extreme stacks of impulses. Normal glancing collisions retain
    // their tangential component, allowing players to slip across one another.
    const speed=length(x,z)
    const scale=Math.min(1,31/(speed||1))
    p.vx=x*scale;p.vz=z*scale
  }
  function launch(q,by,x,z,power,spin){
    const combo=q.chainTTL&&by&&q.hitBy===by?Math.min(4,q.chain+1):1
    q.chain=combo;q.chainTTL=1.3
    const gain=(1+.065*(combo-1))*(q.ice?1.2:1)
    momentum(q,x*gain,z*gain)
    q.stun=clamp(.156+power*.0118,.22,.49)
    q.invuln=.086;q.ice=q.dash=q.bike=q.rolling=q.bag=q.hops=q.queue=q.shots=0
    q.spin=clamp(spin,-15,15)
    lift(q,clamp(power*.34,2.7,8.35))
    markHit(q,by)
    burst(q.x,q.z,by?colors[by.i]:'#ff644b',clamp(power*.059,.56,1.48),power>16?9:5)
    if(combo===2&&by&&!by.ai)pop(by,tr('連擊！','連挵！'))
    sound([clamp(226-power*3.4,90,200),72],.061,'triangle',.115)
    impact(power>22?5:power>13?3:1.5)
  }
  function hit(q,by,dx,dz,speed){
    if(immune(q))return false
    // Directional impulse from projectiles and explosions. A heavy bowl
    // resists knockback better than a milk tea or a stack of sweet potato balls.
    const power=speed*1.13/Math.sqrt(q.mass)
    const tangent=q.vz*dx-q.vx*dz
    launch(q,by,q.vx*.47+dx*power,q.vz*.47+dz*power,power,
      tangent*.61+Math.cos(q.face)*dx*8-Math.sin(q.face)*dz*8)
    return true
  }
  function blast(p,x,z,r,power,color,except=p){
    burst(x,z,color,r*.92,13)
    for(const q of people){
      const d=length(q.x-x,q.z-z)
      if(q===except||d>r)continue
      const [dx,dz]=d>.01?unit(q.x-x,q.z-z):[Math.sin(q.face),Math.cos(q.face)]
      hit(q,p,dx,dz,power*(1.18-.43*(d/r)**2))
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
    p.lift=clamp(1+p.lift,1.2,5.1);p.spin=p.spin||6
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
    const obj=itemModel(index,1.39)
    obj.position.x=x;obj.position.z=z
    const base=shape(active,'disk','#f7c348',x,.1,z,.79,.16,.79)
    const halo=ring(active,'#fff6a3',x,.19,z,.78)
    const title=tag('pickup',items[index][1])
    place(title,x,.15,z+.98)
    prizes.push({index,x,z,obj,title,base,halo})
  }
  // Mark the outer rim so the rotating banquet surface is easy to read.
  const turntable=new T.Group()
  if(map===0){
    active.add(turntable)
    for(let i=0;i<18;i++){
      const angle=tau*i/18
      const a=shape(turntable,'arrow','#ffdd96',5.08*fieldScale*Math.cos(angle),.022,5.08*fieldScale*Math.sin(angle),.143,.34,.065,true)
      a.rotation.order='YXZ'
      a.rotation.x=PI/2;a.rotation.y=-angle
    }
  }
  givePrize(1,0,0)
  givePrize(prizeOrder.shift(),-2.15,-5.86)
  givePrize(prizeOrder.shift(),2.15,5.86)
  function turn(o,spin){
    const x=o.x,z=o.z,c=Math.cos(spin),s=Math.sin(spin)
    o.x=x*c-z*s;o.z=x*s+z*c
  }
  function updatePrizes(dt,spin){
    nextPrize-=dt
    if(nextPrize<=0&&prizes.length<5){
      for(let i=0;i<20;i++){
        const x=(rand()-.5)*17,z=(rand()-.5)*13.5
        const clear=q=>distance({x,z},q)>2.85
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
      if(spin){
        turn(a,spin)
        for(const m of [a.obj,a.base,a.halo]){
          m.position.x=a.x;m.position.z=a.z
        }
      }
      for(const p of people){
        if(p.item!==-1||p.dead||p.held||p.stun||p.air>.94||distance(a,p)>1.32)continue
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
    const z=clamp((target?.z||0)+(target?.vz||0)*.24,-bounds.z+.5,bounds.z-.5)
    const dir=left?1:-1
    const width=kind?2.57:1.95
    const road=shape(active,'box',warn,0,.095,z,2*bounds.x+5,.025,width)
    const arrows=[]
    for(let i=-7;i<=7;i++){
      const m=shape(active,'arrow','#fff4b7',i*1.52,.16,z,.29,.45,.16,true)
      m.rotation.z=-dir*PI/2;arrows.push(m)
    }
    const m=spawn(active,kind?38:37,kind?4.7:3.86,-dir*(bounds.x+3),0,z,dir*PI/2)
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
      const x=(-bounds.x-3+a.age*(a.kind?16:22))*a.dir
      a.m.position.x=a.shade.position.x=x
      for(const p of people){
        const side=p.z-a.z
        if(a.touched.has(p)||Math.abs(side)>a.width/2+p.radius*.68||Math.abs(p.x-x)>(a.kind?2.35:1.93))continue
        const [nx,nz]=unit(a.dir,1.1*side/a.width)
        if(hit(p,a.owner,nx,nz,a.kind?24.5:22))a.touched.add(p)
      }
      if(x*a.dir>bounds.x+3.5){active.remove(a.m,a.shade);roads.splice(i,1)}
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
      if(s.kind===2&&s.age>.59){
        if(!s.back){s.back=true;s.touched.clear()}
        ;[s.dx,s.dz]=direction(s,s.p)
      }
      const travel=dt*(s.kind===-1?15:s.back?19:16)
      s.x+=travel*s.dx;s.z+=travel*s.dz
      const arc=s.kind===2?Math.sin(Math.min(1,s.age/1.2)*PI)*.83:s.kind===3?Math.max(0,s.age*(.78-s.age)*6):Math.abs(Math.sin(s.age*10))*.28
      s.m.position.set(s.x,.64+arc,s.z)
      s.m.rotation.y+=dt*12
      let expired=s.age>(s.kind===2?1.48:1.06)||s.back&&distance(s,s.p)<.5
      for(const q of people){
        if(q===s.p||s.touched.has(q)||distance(q,s)>q.radius+(s.kind===-1?.16:.48))continue
        if(hit(q,s.p,s.dx,s.dz,s.kind===-1?8.9:16)){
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
  function updateTraps(dt,spin){
    for(let i=traps.length-1;i>=0;i--){
      const a=traps[i]
      a.life-=dt
      if(spin){
        turn(a,spin)
        a.halo.position.x=a.obj.position.x=a.x
        a.halo.position.z=a.obj.position.z=a.z
      }
      if(a.kind){
        a.halo.scale.setScalar(1+2.68*(2-a.life))
        a.obj.rotation.z=Math.sin(a.life*32)*.14
      }else for(const q of people){
        if(q!==a.p&&!immune(q)&&distance(q,a)<2){
          if(!q.oil){
            const [dx,dz]=length(q.vx,q.vz)>.5?unit(q.vx,q.vz):direction(a,q)
            q.vx=dx*12.4;q.vz=dz*12.4
            markHit(q,a.p)
          }
          q.oil=.78
        }
      }
      if(a.life<=0){
        if(a.kind){
          blast(a.p,a.x,a.z,6.36,19,'#ffb83d',null)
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
    if(i===9){p.bike=p.dash=.34;p.cool=1.1;p.vx=Math.sin(p.face)*23;p.vz=Math.cos(p.face)*23}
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
        blast(p,p.x,p.z,4.65,17,'#b4df58')
        for(let i=0;i<8;i++){
          const a=i*tau/8
          const f=shape(active,'ball',glow,p.x,1,p.z,1,1,1)
          effect(f,.61,t=>{
            f.position.set(p.x+Math.sin(a)*t*4.5,.71+t,p.z+Math.cos(a)*t*4.5)
            f.scale.setScalar(.85*Math.sin(t*PI))
          })
        }
        break
      case 3:p.flat=1.32;break
      case 4:p.rolling=p.dash=.32;p.vx=dx*21;p.vz=dz*21;break
      case 5:
        if(who&&!immune(who)&&distance(who,p)<4.1){
          p.grab=.55;p.holding=who;who.held=p
        }else blast(p,p.x,p.z,2.8,13,'#ffe0b7')
        break
      case 6:p.hops=3;lift(p,8.7);break
      case 7:
        burst(p.x,p.z,'#72dfff',5,14)
        for(const q of people)if(q!==p&&!immune(q)&&distance(q,p)<5.0){q.ice=1.55;markHit(q,p)}
        break
    }
  }
  function decide(p){
    const target=nearest(p)
    const a=p.ai
    if(!target){a.x=-p.x;a.z=-p.z;return}
    const d=distance(target,p)
    const edge=rOut(p.x,p.z)>-1.9
    const item=p.item<0&&prizes.find(q=>distance(p,q)<4.8)
    let [x,z]=direction(p,item&&d>1.8?item:target)
    const straight=d<4.8
    if(!straight){x+=rand()-.5;z+=rand()-.5}
    a.dash=straight&&rand()<.23&&!edge
    a.skill=(p.idx===1||d<4.25)&&rand()<.25&&!edge
    a.item=clock>4&&p.item>=0&&rand()<.46
    if(edge){x=-p.x;z=-p.z}
    if(p.idx===1&&d<1.55&&!edge&&rand()<.6){x*=-1;z*=-1}
    if((roads.some(r=>r.age<-.22&&Math.abs(r.z-p.z)<1.86))&&rand()<.65){
      x=0;z=p.z>0?-1:1
    }
    ;[a.x,a.z]=unit(x,z)
  }
  function verticalStep(p,dt){
    // Short spring around the resting shape. Compression at contact and
    // stretching on takeoff are driven by the landing speed, not wall time.
    p.spring+=(-245*p.compression-20*p.spring)*dt
    p.compression=clamp(p.compression+p.spring*dt,-.13,.24)
    if(!p.air&&!p.lift)return
    p.lift-=gravity*dt
    p.air+=p.lift*dt
    if(p.air>0)return
    p.air=0
    const speed=-p.lift
    p.lift=0
    compress(p,speed*.61)
    const jumping=p.hops>0
    if(jumping){
      p.hops--
      blast(p,p.x,p.z,3.95-.51*p.hops,18-3*p.hops,'#ffbc26')
      if(p.hops)p.lift=8.65
      sound([154,112],.066,'triangle',.084)
    }else if(speed>4.4){
      // Conserve a portion of the energy of the first landing.
      p.lift=speed*p.rebound*.68
      p.vx*=.91;p.vz*=.91
      if(!noMotion.matches){
        const ringMark=ring(active,'#fff4bd',p.x,.086,p.z,.55,true)
        effect(ringMark,.2,t=>{ringMark.scale.setScalar(.52+t*1.14)})
      }
      sound([99],.052,'sine',.085)
    }
  }
  // Short paired lines trailing the current direction of motion. Reuse
  // shared geometries and cap emission at one pair every 40 ms per player.
  function streak(p,dt){
    p.trail-=dt
    const speed=length(p.vx,p.vz)
    if(noMotion.matches||p.trail>0||speed<12||!(p.dash||p.stun))return
    p.trail=.04
    const dx=p.vx/speed,dz=p.vz/speed
    for(const s of [-.45,.45]){
      const x=p.x-dx*.47+s*dz,z=p.z-dz*.47-s*dx
      const m=shape(active,'pill',s>0?'#fff8d2':colors[p.i],x,.14+p.air*.6,z,.13,.9,.13,true)
      m.rotation.order='YXZ';m.rotation.y=Math.atan2(dx,dz);m.rotation.x=Math.PI*.5
      effect(m,.16,t=>{m.scale.y=(1-t)*1.12;m.scale.x=m.scale.z=.13*(1-t)})
    }
  }
  const timers=['dash','cool','skill','shield','marked','stun','invuln','oil','ice','boost','weak','flat','helm','stool','bike','bag','rolling','grab','chainTTL','queue']
  function updatePlayer(p,dt,omega){
    if(p.dead){
      if(!p.ai)for(const k of keys)controls[p.i][k]=false
      p.dead-=dt
      if(p.dead<=0)reset(p)
      return
    }
    const wasChair=p.stool,wasFlat=p.flat,wasGrab=p.grab
    for(const field of timers)p[field]=Math.max(0,p[field]-dt)
    const q=nearest(p)
    if(wasChair&&!p.stool)throwShot(p,3,q?Math.atan2(q.x-p.x,q.z-p.z):p.face)
    if(wasFlat&&!p.flat)blast(p,p.x,p.z,3.6,17,'#ffc439')
    if(p.grab&&p.holding)p.face+=dt*tau/.55
    if(wasGrab&&!p.grab&&p.holding){
      const victim=p.holding
      victim.held=null;p.holding=null
      const dx=Math.sin(p.face),dz=Math.cos(p.face)
      victim.x=p.x+dx*1.24;victim.z=p.z+dz*1.24
      victim.air=.94
      hit(victim,p,dx,dz,20)
    }
    if(p.held){
      p.x=p.held.x+.81*Math.sin(p.held.face);p.z=p.held.z+.81*Math.cos(p.held.face)
      p.vx=p.vz=p.air=p.lift=0
      return
    }
    if(p.shots>0&&(p.shot-=dt)<=0){
      p.shots--;p.shot=.135
      throwShot(p,-1,q?Math.atan2(q.x-p.x,q.z-p.z):p.face)
      sound([355],.038)
    }
    verticalStep(p,dt)
    if(p.ai&&(p.think-=dt)<=0){decide(p);p.think=.19+rand()*.22}
    const input=p.ai?p.ai:controls[p.i]
    const force=Math.min(1,length(input.x||0,input.z||0))
    const [dx,dz]=unit(input.x||0,input.z||0)
    const can=!p.stun&&!p.dash&&!p.ice&&!p.bag&&!p.grab
    // Buffer a human's key press in the last 120 ms of a cooldown/landing.
    const action=input.item?'item':input.skill?'skill':input.dash?'dash':''
    if(action){p.queueKey=action;p.queue=p.ai?dt:.12}
    if(can){
      if(force>.05)p.face=Math.atan2(dx,dz)
      else if(q)p.face=Math.atan2(q.x-p.x,q.z-p.z)
      if(p.queue>0){
        if(p.queueKey==='item'&&p.item!==-1){
          useItem(p);p.queue=0
        }else if(p.queueKey==='skill'&&!p.skill){
          skill(p);p.queue=0
        }else if(p.queueKey==='dash'&&!p.cool){
          const ux=Math.sin(p.face),uz=Math.cos(p.face)
          const closing=Math.max(0,p.vx*ux+p.vz*uz)
          const power=18.1+Math.min(5.35,.8*closing)
          momentum(p,ux*power,uz*power)
          p.dash=.178;p.cool=.93*p.mass**.6;p.queue=0;p.spring=-2.1
          sound([190,285],.039,'triangle')
        }
      }
    }
    for(const key of keys)input[key]=false
    const airborne=p.air>.018||p.lift>1
    const loose=p.oil||p.stun||airborne&&!p.hops
    if(!p.dash){
      const speed=(p.ai?4.15:6.13)*(p.boost?1.49:p.weak?.48:1)*force/Math.pow(p.mass,.25)
      const grip=p.ice||p.bag ? 18 :
        p.oil ? .56 : p.stun ? (airborne ? .53 : 2.35) :
        p.hops ? 6 : airborne ? 4.85 : 11.05
      const t=damping(grip*p.grip,dt)
      // Velocities are in the world frame. The turntable pulls through
      // friction, so a launched or sliding fighter keeps its own momentum.
      p.vx+=((can?dx*speed:0)-omega*p.z-p.vx)*t
      p.vz+=((can?dz*speed:0)+omega*p.x-p.vz)*t
    }
    if(wind>0&&!p.shield){
      const drag=dt*(loose?1.15:1)/p.mass
      p.vx+=windX*drag;p.vz+=windZ*drag
    }
    p.x+=p.vx*dt;p.z+=p.vz*dt
    p.roll=p.rolling?p.roll+dt*22:p.roll*(1-damping(15,dt))
    if(p.rolling)p.roll=wrap(p.roll)
    p.yaw+=p.spin*dt+wrap(p.face-p.yaw)*damping(p.stun?2.4:15,dt)
    p.spin*=Math.exp(-3.4*dt)
    streak(p,dt)
  }
  function collide(a,b){
    if(a.dead||b.dead||a.held||b.held||a.flat||b.flat||Math.abs(a.air-b.air)>((a.hops||b.hops) ? .62 : 1.06))return
    const d=distance(a,b)
    const depth=a.radius+b.radius-d
    if(depth<=0)return
    const [dx,dz]=d>.0001?unit(b.x-a.x,b.z-a.z):[1,0]
    const mA=a.mass*(a.shield?8:a.bike?1.8:1)
    const mB=b.mass*(b.shield?8:b.bike?1.8:1)
    // Split penetration in inverse proportion to mass. Both fighters can
    // be shielded or dashing, so resolve them together without turn priority.
    const weight=mB/(mA+mB)
    a.x-=dx*depth*weight;a.z-=dz*depth*weight
    b.x+=dx*depth*(1-weight);b.z+=dz*depth*(1-weight)
    const normalA=a.vx*dx+a.vz*dz,normalB=-(b.vx*dx+b.vz*dz)
    const closing=normalA+normalB
    if(closing<=0)return
    const attackA=a.dash&&normalA>3.8&&closing>1.7,attackB=b.dash&&normalB>3.8&&closing>1.7
    const chainA=!attackA&&a.stun&&normalA>10&&a.hitBy
    const chainB=!attackB&&b.stun&&normalB>10&&b.hitBy
    const strikeA=(attackA||chainA)&&!immune(b)
    const strikeB=(attackB||chainB)&&!immune(a)
    const clash=!!(strikeA&&strikeB)
    const rebound=clash ? .98 : (a.shield||b.shield) ? .68 : (a.rebound+b.rebound)*.5
    const relSide=(a.vz-b.vz)*dx-(a.vx-b.vx)*dz
    // Elastic normal impulse + limited tangential friction. Glancing hits
    // deflect the attacker, head-on hits transfer more momentum.
    const impulse=(1+rebound)*closing/(1/mA+1/mB)
    const friction=clamp(relSide*.09,-impulse*.18,impulse*.18)
    const ix=dx*impulse-dz*friction,iz=dz*impulse+dx*friction
    const ax=a.vx-ix/mA,az=a.vz-iz/mA,bx=b.vx+ix/mB,bz=b.vz+iz/mB
    const hitA=a.bike||a.rolling,hitB=b.bike||b.rolling
    const speedA=Math.min(1,normalA/18)
    const speedB=Math.min(1,normalB/18)
    const springA=clash?0:attackA?(hitA?9.6:5.82)*speedA:2
    const springB=clash?0:attackB?(hitB?9.6:5.82)*speedB:2
    const ax0=a.vx,az0=a.vz,bx0=b.vx,bz0=b.vz
    if(strikeA){
      launch(b,chainA||a,bx+dx*springA, bz+dz*springA,
        clamp(impulse/mB+springA,7,24),relSide*.6+5)
    }else{
      momentum(b,bx,bz)
      if(normalA>2&&impulse/mB>4&&!b.shield&&!b.invuln&&!attackB)markHit(b,a)
    }
    if(strikeB){
      launch(a,chainB||b,ax-dx*springB,az-dz*springB,
        clamp(impulse/mA+springB,7,24),relSide*.6-5)
    }else{
      momentum(a,ax,az)
      if(normalB>2&&impulse/mA>4&&!a.shield&&!a.invuln&&!attackA)markHit(a,b)
    }
    // The long sausage roll and scooter punch through the first target.
    if(attackA&&!strikeB){
      if(hitA&&strikeA)momentum(a,ax0*.9,az0*.9)
      else a.dash=a.bike=a.rolling=0
    }
    if(attackB&&!strikeA){
      if(hitB&&strikeB)momentum(b,bx0*.9,bz0*.9)
      else b.dash=b.bike=b.rolling=0
    }
    if(closing>4.6){
      compress(a,impulse/mA*.21);compress(b,impulse/mB*.21)
      if(!strikeA&&!strikeB&&closing>8){
        burst((a.x+b.x)*.5,(a.z+b.z)*.5,'#fff6c4',.49,4)
        sound([187],.048,'sine',.078)
      }
    }
  }
  function updateWorld(dt){
    const omega=map===0 ? .135+.33*clamp((15-remaining)/1.75,0,1) : 0
    turntable.rotation.y-=dt*omega
    if(map!==0&&(hazard-=dt)<=0){
      if(map===1){callVehicle(null,0);hazard=9}
      else{
        const side=rand()>.5?1:-1
        windX=35*side;windZ=rand()*14-7;wind=2.38;hazard=9.8
        announce((side>0?'→ →   ':'← ←   ')+tr('強風來襲','風颱來矣')+(side>0?'   → →':'   ← ←'),2.1)
      }
    }
    if(wind>0){
      wind-=dt
      if(rand()<.25){
        const s=Math.sign(windX),z=(rand()-.5)*17
        const m=shape(active,'box',aura,0,.34,z,1.35,.023,.06)
        effect(m,.62,t=>m.position.x=(t-.5)*s*27)
      }
    }
    for(const p of people)updatePlayer(p,dt,omega)
    for(let i=0;i<3;i++)for(let j=i+1;j<4;j++)collide(people[i],people[j])
    updateRoads(dt);updateShots(dt);updateTraps(dt,omega*dt);updatePrizes(dt,omega*dt)
    for(const p of people)if(!p.dead&&!p.held){
      const margin=p.hops&&p.air>0?p.radius*.73:p.radius*.11
      if(rOut(p.x,p.z)>margin)fall(p)
    }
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
    frame(people,dt)
    const crowded=[]
    for(const p of people){
      const fallTime=p.dead?1.9-p.dead:0
      const speed=length(p.vx,p.vz)
      const bounce=Math.abs(Math.sin(clock*11+p.i))*.08*Math.min(1,speed/5)*(p.air||p.dead?0:1)
      let h=.11+p.air+bounce+(p.bike?.78:0)+(p.held?1.39:0)
      const squash=p.flat?.12:1-p.compression
      if(p.dead){
        p.root.visible=fallTime<.66
        h+=p.lift*fallTime-gravity*fallTime*fallTime*.5
      }
      const fallDrift=Math.min(.32,fallTime)
      p.root.position.set(p.x+fallDrift*p.vx*.7,h<0?h:0,p.z+fallDrift*p.vz*.7)
      p.foodModel.position.y=Math.max(.05,h)+p.ht*.5*squash
      const radius=p.size/Math.sqrt(Math.max(.8,squash))
      p.foodModel.scale.set(radius,p.size*squash,radius)
      p.foodModel.rotation.set(p.vz*.017+p.roll,p.yaw+p.spin*fallTime,-p.vx*.017+fallTime*9)
      p.alert.visible=!p.ai&&rOut(p.x,p.z)>-1.75&&!p.dead
      if(p.alert.visible)p.alert.scale.setScalar(p.radius+.28+.07*Math.sin(clock*16))
      const shadowRadius=p.radius*3/(1+p.air*.28)
      p.shade.scale.set(shadowRadius,shadowRadius*.83,1)
      p.mark.rotation.y=p.face;p.mark.visible=!p.held&&!p.dead
      p.bubble.visible=!!p.shield&&!p.dead
      p.bubble.position.y=h+.74
      p.seat.visible=!!p.stool;p.seat.position.x=Math.sin(p.face);p.seat.position.z=Math.cos(p.face)
      p.cube.visible=!!p.ice;p.bagView.visible=!!p.bag
      p.bikeView.visible=!!p.bike;p.bikeView.rotation.y=p.face
      p.helmet.visible=!!p.helm;p.helmet.position.y=h+p.ht*squash+.19
      p.foodModel.visible=!p.bag
      const status=p.ice?tr('凍','凍'):p.bag?tr('套','套'):p.boost?'↑':p.oil?tr('滑','溜'):''
      const title=p.name+(status?' '+status:'')
      if(p.tag.textContent!==title)p.tag.textContent=title
      if(!p.dead){
        const [u,v]=point(p.x,h+p.ht*squash+.21,p.z)
        // Draw human labels first. Only offset a second label when it
        // would obscure another in a tight four-way collision.
        let top=v
        for(let k=0;k<crowded.length;k++){
          const prev=crowded[k]
          if(Math.abs(top-prev.top)<22&&Math.abs(u-prev.u)<39){
            top=prev.top-23;k=-1
          }
        }
        crowded.push({u,top})
        p.tag.style.transform='translate('+Math.round(u)+'px,'+Math.round(top)+'px) translate(-50%,-100%)'
      }
    }
    for(const a of prizes){
      a.obj.rotation.y=clock*1.9
      a.obj.position.y=1+Math.sin(clock*3+a.x)*.1
      place(a.title,a.x,.16,a.z+1.23)
      const [u,v]=point(a.x,.16,a.z+1.23)
      a.title.hidden=people.some(p=>!p.dead&&distance(p,a)<2.19)||
        crowded.some(label=>Math.abs(u-label.u)<44&&Math.abs(v-label.top)<23)
    }
    render(dt)
  }
  function tick(dt){
    elapsed+=dt
    while(elapsed>=dtPhysics){
      elapsed-=dtPhysics;clock+=dtPhysics
      if(clock<=0)continue
      remaining=90-clock
      if(remaining<=0){done(people);return}
      if((notice-=dtPhysics)<=0&&$('event').textContent)$('event').textContent=''
      updateWorld(dtPhysics)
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
