// SPDX-License-Identifier: MIT
// Stack physics uses the visible mesh projected into the same plane as the drop guide.
import { THREE as T } from '../model.js';

// Density relative to wood, dry grip, rebound and rolling resistance.
// A full pot carries more momentum than a bag; cloth absorbs most of the impact.
const materials=new Map();
function group(ids,...values){for(const id of ids)materials.set(id,values);}
group([1,2,3,4,6,8,10,16,31,32,33,34,35,36,37,38,40,43,44,49,61,62,63,64,
       65,66,67,68,73,81,86,102,103,104,105,106,107,108,109,110,128,132,133,134,141,150],
      1.30,.69,.105,.025);
group([5,46,82],1.08,.42,.16,.016);
group([13,15,48,75,79,85,101,127,143],.70,1,.018,.08);
group([11,14,17,18,20,21,28,45,78,83,84,115,116,120,142],.86,.79,.20,.033);
group([23,24,26,27,29,30,54,57,58,59,60,77,87,88,89,90,91,92,94,97,99,100,146],
      .93,.85,.14,.045);
const standard=[1,.83,.135,.038];

// Reduce flat bevels and retain the small contact patches on rounded surfaces.
// No ledges extend beyond the mesh bounds. Each orientation has the same treatment.
function outline(pts,tolerance){
  const hull=Matter.Vertices.hull(pts);
  for(let j=hull.length-1;j>=0&&hull.length>4;j--){
    const n=hull.length,a=hull[(j+n-1)%n],p=hull[j],b=hull[(j+1)%n];
    if((p.x<a.x&&p.x<b.x)||(p.x>a.x&&p.x>b.x)||(p.y<a.y&&p.y<b.y)||(p.y>a.y&&p.y>b.y))continue;
    const dx=b.x-a.x,dy=b.y-a.y;
    if(Math.abs(dx*(p.y-a.y)-dy*(p.x-a.x))<tolerance*Math.hypot(dx,dy))hull.splice(j,1);
  }
  return hull;
}
export function collider(node,loose,id){
  const pts=[],v=new T.Vector3();
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  let area=0,sx=0,sy=0,moment=0;
  node.updateMatrixWorld(true);
  node.traverse(o=>{
    if(!o.isMesh)return;
    const pos=o.geometry.getAttribute('position'),indices=o.geometry.index?.array;
    const start=pts.length;
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
      const x=v.x,y=-v.y;
      minX=Math.min(x,minX);maxX=Math.max(x,maxX);
      minY=Math.min(y,minY);maxY=Math.max(y,maxY);
      pts.push({x,y});
    }
    // Integrate over projected triangles, not vertex count. Highly tessellated
    // details like a pot handle should not outweigh the main body.
    const at=i=>pts[start+(indices?indices[i]:i)];
    for(let i=0;i<(indices?.length??pos.count);i+=3){
      const a=at(i),b=at(i+1),c=at(i+2);
      const weight=Math.abs((b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y));
      const x=a.x+b.x+c.x,y=a.y+b.y+c.y;
      area+=weight;sx+=weight*x/3;sy+=weight*y/3;
      moment+=weight*(x*x+y*y+a.x*a.x+a.y*a.y+b.x*b.x+b.y*b.y+c.x*c.x+c.y*c.y)/12;
    }
  });
  const w=maxX-minX,h=maxY-minY,span=Math.max(w,h);
  const snap=Math.min(Math.min(w,h)*.048,span*(loose ? .019 : .032));
  for(const p of pts){
    if(p.x-minX<snap)p.x=minX;else if(maxX-p.x<snap)p.x=maxX;
    if(p.y-minY<snap)p.y=minY;else if(maxY-p.y<snap)p.y=maxY;
  }
  const hull=outline(pts,span*.003);
  const center=Matter.Vertices.centre(hull);
  const [density,grip,bounce,rolling]=materials.get(id)||standard;
  const body=Matter.Bodies.fromVertices(center.x,center.y,[hull],{
    friction:grip,frictionStatic:1.42,restitution:bounce,frictionAir:.012,slop:.035
  });
  const mass=4.8+Math.min(27,body.area*.00051*density);
  Matter.Body.setMass(body,mass);
  const dx=.65*sx/area+.35*center.x,dy=.65*sy/area+.35*center.y;
  const radius2=moment/area-(sx/area)**2-(sy/area)**2;
  Matter.Body.setInertia(body,body.inertia*.4+mass*radius2*4*.6);
  Matter.Body.setCentre(body,{x:dx,y:dy});
  body.plugin.cargo={grip,rolling,span,quiet:0,base:null,second:null};
  return {body,dx,dy,w,h};
}
export function weatherGrip(body,wet){
  body.friction=body.plugin.cargo.grip*(wet ? .009 : 1);
  body.frictionStatic=wet ? .33 : 1.42;
}

export function createWorld(width,walls=false){
  const engine=Matter.Engine.create({positionIterations:16,velocityIterations:14});
  engine.gravity.y=1.5;
  const surface={isStatic:true,slop:.022};
  const floor=Matter.Bodies.rectangle(0,24,width,48,{...surface,label:'floor'});
  Matter.Composite.add(engine.world,floor);
  if(walls)for(const dir of [-1,1]){
    const wall=Matter.Bodies.rectangle(dir*(width/2+30),-500000,60,1000100,{...surface,label:'wall'});
    // Body.setStatic resets friction. A side wall should guide, not support a load.
    wall.friction=wall.frictionStatic=0;
    Matter.Composite.add(engine.world,wall);
  }
  // The default broad phase sorts on X. In a tall tower most objects share
  // that coordinate, so only test sleeping layers near an active Y range.
  Matter.Events.on(engine,'beforeSolve',()=>{
    const all=Matter.Composite.allBodies(engine.world);
    if(all.length<70)return;
    let top=Infinity,bottom=-Infinity;
    for(const b of all)if(!b.isSleeping&&!b.isStatic){
      top=Math.min(top,b.bounds.min.y);
      bottom=Math.max(bottom,b.bounds.max.y);
    }
    const nearby=all.filter(b=>b.isStatic||!b.isSleeping||
        (b.bounds.max.y>=top-350&&b.bounds.min.y<=bottom+350));
    Matter.Detector.setBodies(engine.detector,nearby);
  });
  const impacts=[];
  Matter.Events.on(engine,'collisionStart',e=>{
    for(const {collision:{parentA:a,parentB:b,normal,supports},contactCount} of e.pairs){
      if(a.isSleeping&&b.speed>1)Matter.Sleeping.set(a,false);
      if(b.isSleeping&&a.speed>1)Matter.Sleeping.set(b,false);
      // The many solver passes needed for towers dissipate a flat landing's
      // rebound. Preserve a material-specific fraction of the impact speed
      // only when the two contacts straddle the centre of mass.
      if(contactCount!==2||Math.abs(normal.y)<.996)continue;
      const item=normal.y<0?a:b,base=item===a?b:a;
      const x=item.position.x;
      if(item.isStatic||(supports[0].x-x)*(supports[1].x-x)>0)continue;
      const closing=Matter.Body.getVelocity(item).y-Matter.Body.getVelocity(base).y;
      if(closing<6)continue;
      const rebound=base.isStatic?item.restitution:Math.sqrt(item.restitution*base.restitution);
      impacts.push({item,base,target:closing*rebound});
    }
  });
  Matter.Events.on(engine,'afterUpdate',()=>{
    for(const {item,base,target} of impacts){
      const delta=target+item.velocity.y-base.velocity.y;
      if(delta<=0)continue;
      const impulse=delta/(item.inverseMass+base.inverseMass);
      Matter.Body.setVelocity(item,{x:item.velocity.x,y:item.velocity.y-impulse*item.inverseMass});
      if(!base.isStatic)Matter.Body.setVelocity(base,{x:base.velocity.x,y:base.velocity.y+impulse*base.inverseMass});
    }
    impacts.length=0;
  });
  return engine;
}

// Rest only on a fixed base. Track that contact so moving a lower layer
// always releases the next one, even if the pile has stood still for minutes.
const fixed=b=>b.isStatic||b.isSleeping;
export function stepWorld(engine,dt){
  const bodies=Matter.Composite.allBodies(engine.world);
  const shaking=engine.gravity.x!==0||engine.gravity.y!==1.5;
  let active=false;
  for(const b of bodies){
    if(b.isStatic)continue;
    const c=b.plugin.cargo;
    if(b.isSleeping&&(shaking||!c.base||!fixed(c.base)||(c.second&&!fixed(c.second)))){
      Matter.Sleeping.set(b,false);
    }
    if(b.isSleeping)continue;
    active=true;c.base=c.second=null;
    if(b.speed>20)Matter.Body.setSpeed(b,20);
  }
  if(!active)return;
  for(let i=0;i<3;i++)Matter.Engine.update(engine,dt*1000/3);
  for(const p of engine.pairs.list){
    if(!p.isActive)continue;
    const {parentA:a,parentB:b,normal}=p.collision;
    if(Math.abs(normal.y)<.26)continue;
    const above=normal.y<0?a:b,base=above===a?b:a;
    if(above.isStatic||above.isSleeping)continue;
    const c=above.plugin.cargo;
    if(!c.base)c.base=base;
    else if(c.base!==base)c.second=base;
  }
  for(const b of bodies){
    if(b.isStatic||b.isSleeping)continue;
    const c=b.plugin.cargo;
    if(c.base&&b.angularSpeed>.00001)Matter.Body.setAngularVelocity(b,b.angularVelocity*(1-c.rolling));
    if(!shaking&&c.base&&b.speed+c.span*b.angularSpeed*.5<.085){
      c.quiet+=dt;
      if(c.quiet>.48&&fixed(c.base)&&(!c.second||fixed(c.second))){
        Matter.Sleeping.set(b,true);
        c.quiet=0;
      }
    }else c.quiet=0;
  }
}
