// SPDX-License-Identifier: MIT
// Original vector scenery for the coastal road. Drawn once on resize.
export function coast(canvas,W,H,road,d){
  canvas.width=W*d;canvas.height=H*d;
  const g=canvas.getContext('2d');
  g.scale(d,d);
  const path=(color,cmd)=>{
    g.fillStyle=color;g.fill(new Path2D(cmd));
  };
  const line=(color,width,cmd)=>{
    g.strokeStyle=color;g.lineWidth=width;g.stroke(new Path2D(cmd));
  };
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const oval=(c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill();};
  const shade=(a,b,c,h)=>{
    const gradient=g.createLinearGradient(0,c,0,h);
    gradient.addColorStop(0,a);gradient.addColorStop(1,b);
    return gradient;
  };
  const place=(x,y,s,fn)=>{g.save();g.translate(x,y);g.scale(s,s);fn();g.restore();};
  let seed=8171;
  function rnd(){seed=seed*16807%2147483647;return seed/2147483647;}
  const u=Math.min(H/920,W/650), horizon=road*.68;
  rect(shade('#83cfea','#fffae3',0,horizon+30),0,0,W,H);
  const sunX=W*.79,sunY=horizon*.54;
  const glow=g.createRadialGradient(sunX,sunY,0,sunX,sunY,201*u);
  glow.addColorStop(0,'#fff2bffc');glow.addColorStop(1,'#fff6dc00');
  oval(glow,sunX,sunY,210*u,210*u);
  oval('#fff8cb',sunX,sunY,50*u,50*u);
  for(const [x,y,r] of [[.01,.32,1.1],[.18,.62,.72],[.68,.76,.75],[.96,.28,.92],[.9,.64,.61]]){
    place(x*W,y*horizon,u*r,()=>{
      path('#fffeeecc','M-136 0Q-150 -22 -99 -23Q-83 -63 -44 -46C-32 -119 64 -112 71 -34Q129 -47 130 -9Q177 -7 160 2Z');
      rect('#fffeee99',-97,13,107,4);
    });
  }
  for(const [x,y,s]of[[.23,.38,1],[.2,.33,.65],[.25,.31,.63],[.87,.47,.87]]){
    place(x*W,y*horizon,u*s,()=>line('#317b82',3,'M-17 -4Q-4 -7 0 2Q6 -10 18 -9'));
  }
  const mountains=(base,height,color,shift)=>{
    for(let i=0;i<14;i++){
      const x=(i-.6+shift)*W/12;
      const y=base-height*(.21+rnd())*(.38+Math.abs(x/W-.5)*1.45);
      const w=W*(.07+rnd()*.25);
      path(color,'M'+[x-w,base]+'Q'+[x-.44*w,base-5,x-.2*w,y+17]+'Q'+[x,y-25,x+.17*w,y+8]+'Q'+[x+.5*w,base,x+w,base]+'Z');
    }
  };
  mountains(horizon+10,126*u,'#a0cbd2',0);
  mountains(horizon+12,98*u,'#78b4bb',.45);
  rect(shade('#77ced4','#37aebd',horizon,road),0,horizon,W,road-horizon);
  for(let i=0;i<86;i++){
    const x=rnd()*W,y=horizon+rnd()*(road-horizon)*.65;
    rect('#e7f6e788',x,y,rnd()*53*u+7,2*u);
  }
  for(const [x,y,s] of [[.325,.16,.4],[.7,.2,.65],[.852,.245,.55],[.23,.46,.88]]){
    place(x*W,horizon+y*(road-horizon),u*s,()=>{
      rect('#637980',-1,-56,3,57);path('#fffce4','M-4 -54L-27 -12H-4ZM4 -47V-12H25Z');
      path('#dc7863','M-35 -9H36L26 1H-24Z');rect('#ffffff77',-23,4,60,4);
    });
  }
  const coastY=road-(road-horizon)*.46;
  for(let i=0;i<16;i++){
    const x=i<8?(i-1)*.031:1-(i-9)*.027;
    const w=W*.05+6, height=(26+rnd()*76)*u;
    rect(['#eed4ad','#d9c7b2','#afd6cc','#ffefd8'][i%4],x*W,coastY-height,w,height+9);
    rect('#bd856c',x*W-2,coastY-height-4,w+4,5);
    rect('#617f8888',x*W+4,coastY-height+5,w*.5,7*u);
    if(i%2)rect('#617f8888',x*W+4,coastY-height+19*u,w*.5,7*u);
  }
  g.lineCap='round';
  place(W*.865,coastY,u*.94,()=>{
    path('#fff7db','M-14 -127H14L26 5H-26Z');
    path('#ec7d64','M-17 -94H17L19 -66H-19ZM-22 -37H22L24 -8H-24Z');
    rect('#42707b',-22,-133,44,10);rect('#527b80',-15,-158,30,26);
    rect('#ffe590',-9,-154,18,18);path('#da785e','M-21 -157L0 -175L21 -157Z');
    rect('#2b626c',-6,-58,12,12);
  });
  for(let i=0;i<20;i++){
    const x=(i<10?rnd()*.32:1-rnd()*.34)*W;
    oval(i%2?'#458e80':'#66ac79',x,coastY+32*u,70*u,randBush());
  }
  function randBush(){return (28+rnd()*43)*u;}
  const verge=coastY+(road-coastY)*.49;
  rect('#8ab783',0,verge-11*u,W,37*u);
  rect('#fff1cc',0,verge+5*u,W,18*u);
  rect('#cd997b',0,verge+16*u,W,10*u);
  for(let i=0;i<W;i+=60*u){
    rect('#d88271',i,verge+6*u,30*u,10*u);
    rect('#b5c9c3',i,verge-23*u,9*u,29*u);
  }
  rect('#d5e0d8',0,verge-18*u,W,10*u);
  rect('#ffffff',0,verge-22*u,W,6*u);
  const curb=verge+23*u;
  rect(shade('#879fa6','#566c77',curb,H),0,curb,W,H-curb);
  rect('#fdedb0',0,curb+12*u,W,4*u);
  const mid=road+Math.min((H-road)*.4,45*u);
  for(let x=-40*u;x<W;x+=195*u)rect('#edf0de',x,mid,110*u,8*u);
  for(let i=0;i<600;i++)rect('#47576318',W*rnd(),curb+(H-curb)*rnd(),(1+rnd()*5)*u,2*u);
  for(const [tx,ty,size] of [[.055,verge,1.13],[.957,verge,.84]]){
    place(tx*W,ty,u*size,()=>{
      const c='#367565';
      path('#9b7963','M-4 0Q-9 -112 0 -164H9Q1 -66 11 0Z');
      for(let i=0;i<5;i++){
        g.save();g.translate(4,-155);g.rotate(i*1.16+.28);
        path(i%2?c:'#4d9367','M-4 5Q-44 -34 -77 16Q-34 -3 -4 5');
        g.restore();
      }
    });
  }
}

// Two identical sky tiles scroll behind the cargo as the road leaves view.
export function highSky(canvas,w,h,d){
  const density=Math.min(1.5,d);
  canvas.width=w*density;canvas.height=2*h*density;
  const ctx=canvas.getContext('2d');
  ctx.scale(density,density);
  const s=Math.min(1.1,w/610,h/650);
  for(let tile=-1;tile<=2;tile++){
    for(const [x,y,r] of [[.03,.12,.9],[.27,.55,.42],[.89,.32,1],[.98,.89,.64],[.52,.82,.48],[.06,.7,1]]){
      ctx.save();ctx.translate(w*x,(tile+y)*h);ctx.scale(r*s,r*s);
      ctx.fillStyle='#f5ffff72';
      ctx.fill(new Path2D('M-121 0 Q-143 -16 -85 -19 Q-83 -57 -53 -44 C-37 -113 40 -84 51 -41 Q92 -55 105 -19 Q136 -15 125 0Z'));
      ctx.fillRect(-56,11,148,5);
      ctx.restore();
    }
    const envelope=new Path2D('M-40 -10 C-65 -94 67 -94 40 -10 Q35 4 11 26 H-11 Q-36 5 -40 -10');
    ctx.save();ctx.translate(.885*w,(tile+.53)*h);ctx.scale(s*.78,s*.78);
    ctx.globalAlpha=.72;
    ctx.fillStyle='#ffd676';ctx.fill(envelope);
    ctx.fillStyle='#ed7755';
    ctx.fill(new Path2D('M0 -69 C-74 -62 -29 4 -7 26 H7 C38 -10 47 -64 0 -69 M0 -69 C-29 -63 -11 6 -2 26 H2 C15 7 27 -67 0 -69'),'evenodd');
    ctx.strokeStyle='#6c8984';ctx.lineWidth=2;ctx.stroke(new Path2D('M-10 26 L-6 39 H6 L10 26'));
    ctx.fillStyle='#aa7047';ctx.fillRect(-8,37,16,11);
    ctx.restore();
    ctx.strokeStyle='#408695aa';ctx.lineCap='round';ctx.lineWidth=2*s;
    for(const [x,y] of [[.07,.36],[.105,.34],[.13,.38]]){
      ctx.save();ctx.translate(x*w,(tile+y)*h);ctx.scale(s,s);
      ctx.stroke(new Path2D('M-10 -4Q-6 -6 0 0Q4 -7 10 -5'));ctx.restore();
    }
  }
}
