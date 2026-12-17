// SPDX-License-Identifier: MIT
import {boot,objects,go,spotlight,highlight,lightStage,setActive} from './map.js'
const $=id=>document.getElementById(id),tr=TaiGi.text
const links=new Map(objects.map(o=>[o.id,o]))
const zones=['全景',tr('車站','火車站'),tr('老街','舊街仔'),tr('三合院','大厝起'),tr('大街','大街仔'),'廟埕',tr('早市','菜市仔'),'食堂','客廳','港邊']
const region={'海線鐵路':1,'木造車站':1,'公寓巷口':2,'三合院':3,'小鎮大街':4,'廟埕':5,'早市':6,'海邊食堂':7,'海風客廳':8,'港邊':9}
const scorecard=document.querySelector('.scorecard')
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const rounds=8,limit=90000
const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('taiuan.find.'+key))??fallback}catch{return fallback}}
function set(key,value){try{localStorage.setItem('taiuan.find.'+key,JSON.stringify(value))}catch{}}
const seen=new Set([].concat(get('seen',[])).filter(id=>links.has(id)))
let best=Number(get('best',0))||0,muted=!!get('muted',false)
let mode='practice',state='menu',deck=[],wins=[],target,points,combo,longest,gift,hints,misses,remain,stage,phase=0
let last=0,hold=0,toastTime=0,idle=0,manualLight=false
const thumb=o=>'/thumb/'+encodeURIComponent(o.data.file.replace(/\.glb$/i,'.jpg'))
const han=o=>o.data.taigi.han
const sample=o=>o.data.taigi.audio?'https://sutian.moe.edu.tw'+o.data.taigi.audio:null
const prize=links.get(50)
const clip=new Audio()
let ctx
function unlock(){
 if(muted||!window.AudioContext)return
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
function tune(notes){
 if(!ctx||muted||ctx.state!=='running')return
 notes.forEach((hz,i)=>{
   const t=ctx.currentTime+i*.085
   const osc=ctx.createOscillator(),vol=ctx.createGain()
   osc.frequency.value=hz;osc.type='sine';osc.connect(vol);vol.connect(ctx.destination)
   vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(.095,t+.009)
   vol.gain.exponentialRampToValueAtTime(.0001,t+.3)
   osc.start(t);osc.stop(t+.31)
 })
}
function stopVoice(){
 clip.pause()
 $('listen').classList.remove('playing')
}
clip.onended=stopVoice
function voice(user=false){
 stopVoice()
 if(!sample(target)||state!=='play'||muted)return
 const current=target
 clip.src=sample(target)
 $('listen').classList.add('playing')
 clip.play().catch(err=>{
   if(current!==target||err.name==='AbortError'||state!=='play')return
   stopVoice()
   if(user)toast(tr('原音暫時無法播放，請看台羅','這馬聽袂著，代先看台羅'))
 })
}
function drawSound(){
 $('sound').querySelector('use').setAttribute('href',muted?'#i-quiet':'#i-ear')
 $('sound').setAttribute('aria-pressed',String(!muted))
}
function mute(value){
 muted=value;set('muted',muted);drawSound()
 if(muted){stopVoice();ctx?.suspend().catch(()=>{})}
 else unlock()
}
$('sound').onclick=()=>{mute(!muted);if(!muted)tune([523,783])}
$('listen').onclick=()=>{if(muted)mute(false);voice(true)}
function daylight(i){
 phase=i;document.body.dataset.phase=i
 $('light').querySelector('use').setAttribute('href',i===2?'#i-moon':'#i-sun')
 $('light').title=[tr('白天','日時'),tr('黃昏','暗頭仔'),tr('夜晚','暗時')][i]
 lightStage(i)
}
$('light').onclick=()=>{manualLight=true;daylight((phase+1)%3)}
function toast(text,ms=1800,win=false){
 $('message').textContent=text
 $('message').hidden=false
 $('message').classList.toggle('win',win)
 toastTime=ms
}
function sparkle(){
 if(!motion)return
 for(let i=0;i<22;i++){
   const a=i*2.4,s=52+Math.random()*93,el=document.createElement('i')
   el.className='star'
   el.style.cssText='left:50%;top:50%;background:'+['#ffd25d','#fffbe5','#ff6d4e','#39c09c'][i%4]
   $('world').append(el)
   el.animate([{opacity:1,transform:'scale(.35)'},{opacity:1,offset:.3},{opacity:0,transform:'translate('+Math.round(Math.cos(a)*s)+'px,'+Math.round(Math.sin(a)*s+12)+'px) rotate(265deg)'}],{duration:760,easing:'ease-out'}).onfinish=()=>el.remove()
 }
}
function records(){
 $('records').textContent=tr('已找到 ','揣著 ')+seen.size+' / '+objects.length+'　·　'+tr('限時最高 ','上懸 ')+best+' 分'
}
function update(){
 $('score').textContent=points
 $('combo').hidden=combo<2
 $('combo').textContent=tr('連中 ','連紲 ')+combo
 $('progress').classList.toggle('alert',mode==='race'&&remain<=10000)
 const text=mode==='practice'?wins.length+' / '+rounds:Math.ceil(remain/1000)+' 秒'
 if($('progress').textContent!==text)$('progress').textContent=text
}
function area(i,instant=false){
 if(!instant&&hints===2)highlight(null)
 go(i,instant)
 for(const [k,b] of [...$('areas').children].entries())b.classList.toggle('on',k===i)
}
for(const [i,name] of zones.entries()){
 const b=document.createElement('button');b.textContent=name
 b.onclick=()=>{if(state==='play'){area(i);idle=0}}
 $('areas').append(b)
}
function shuffle(array){
 const a=array.slice()
 for(let n=a.length-1;n>0;n--){
   const i=Math.floor(Math.random()*(n+1))
   ;[a[i],a[n]]=[a[n],a[i]]
 }
 return a
}
// Begin with familiar silhouettes and a recorded word. In each tier, favor
// undiscovered objects so repeat visits add new places to the collection.
function makeDeck(){
 const groups=[[],[],[]]
 for(const o of objects)groups[o.size>=1.6?0:o.size>=.83?1:2].push(o)
 const sorted=groups.map(g=>shuffle(g).sort((a,b)=>Number(seen.has(a.id))-Number(seen.has(b.id))))
 const first=sorted[0].find(o=>sample(o))
 sorted[0].splice(sorted[0].indexOf(first),1)
 const list=[first,sorted[0].shift(),sorted[1].shift(),sorted[1].shift(),sorted[2].shift(),sorted[1].shift(),sorted[2].shift(),sorted[2].shift()]
 return list.concat(shuffle(sorted.flat()))
}
function prompt(){
 const hard=mode==='race'&&wins.length>=3
 const picture=!hard||!!hints||!sample(target)
 $('photo').hidden=!picture;$('mystery').hidden=picture
 $('question').textContent=hints?tr('在','佇')+'「'+zones[region[target.area]]+'」':tr('請找出','揣看覓')+(picture?'':' · '+tr('聽音辨物','聽音來揣'))
 $('han').textContent=han(target)
 $('lo').textContent=target.data.taigi.lo===han(target)?'':target.data.taigi.lo
 $('photo').src=thumb(target)
 $('listen').hidden=!sample(target)
 $('hint').querySelector('span').textContent=['提示',tr('畫圈','箍起來'),tr('帶路','報路')][hints]
 $('gestures').textContent=matchMedia('(pointer: coarse)').matches?
 tr('單指轉動 · 雙指縮放 · 點地點飛過去','一指踅 · 兩指放大縮細 · 揤所在飛過去'):
 tr('拖曳旋轉 · 滾輪縮放 · 右鍵平移 · 點地點飛過去','拖咧踅 · 滾輪放大縮細 · 右鍵徙位 · 揤所在飛過去')
}
function ask(){
 if(mode==='practice'&&wins.length>=rounds){finish();return}
 if(!deck.length)deck=makeDeck()
 target=deck.shift()
 hints=0;misses=0;idle=0;state='play'
 highlight(null);setActive(true)
 $('message').hidden=true
 prompt();update()
 // First questions start in the right neighborhood. Later ones start at the
 // whole island, but the two-step hint can always take you right to the item.
 const easy=wins.length<(mode==='practice'?3:2)
 area(easy?region[target.area]:0)
 if(mode==='practice'&&!manualLight)daylight(wins.length>=6?2:wins.length>=3?1:0)
 voice()
}
function hint(){
 if(state!=='play')return
 hints=Math.min(hints+1,2)
 idle=0
 prompt();stopVoice();tune([440,588])
 for(const b of $('areas').children)b.classList.remove('on')
 spotlight(target,hints===2)
 if(hints===2)highlight(target)
 toast(hints===1?tr('就在這附近，再按一次畫圈','就佇遮，閣揤一擺箍起來'):tr('點一下金圈裡的物件','揤金箍仔內底的物件'),1450)
}
$('hint').onclick=hint
$('marker').onclick=()=>{if(hints===2)choose(target.id)}
function choose(id){
 if(state!=='play')return
 const o=links.get(id)
 idle=0
 if(!o){
   toast(tr('試試點小鎮裡的物品','揤小鎮內底的物件試看覓'),1200)
   return
 }
 const bonus=o===prize&&!gift?200:0
 if(bonus){
   gift=true;points+=bonus
   seen.add(prize.id);set('seen',[...seen])
   if(o!==target){
     tune([493,587,740,987]);sparkle()
     toast(tr('紅包到手，先別告訴爸媽！ +200','紅包提著矣，莫予爸母知影！ +200'),2300,true)
     update()
     return
   }
 }
 if(o!==target){
   misses++;combo=0;update();tune([294,233])
   toast('這是'+'「'+han(o)+'」'+(misses>=2?tr('，按提示試試','，揤提示看覓'):tr('，再找找','，閣揣看覓')))
   return
 }
 stopVoice();state='found';setActive(false)
 wins.push(o);combo++;longest=Math.max(longest,combo)
 const score=100-Math.min(hints*25,50)+Math.min(combo-1,5)*20
 points+=score
 seen.add(o.id);set('seen',[...seen])
 highlight(target,true);spotlight(target,true)
 $('photo').hidden=false;$('mystery').hidden=true
 $('question').textContent=tr('找到了！','揣著矣！')
 sparkle()
 tune(combo>=3?[523,659,784,1046]:[523,659,784])
 toast((bonus?tr('紅包加碼','紅包加分'):han(o))+'　+'+(score+bonus),1700,true)
 hold=mode==='race'?1080:1560
 update()
}
function switchBoard(playing){
 document.body.dataset.view=playing?'game':'menu'
 $('menu').hidden=playing
 $('playing').hidden=scorecard.hidden=$('pause').hidden=!playing
 $('shade').hidden=true
 $('map').tabIndex=playing?0:-1
}
function start(type){
 unlock()
 mode=type;points=0;combo=0;longest=0;remain=limit;hold=0;gift=false
 wins=[];deck=makeDeck()
 stage=0;if(!manualLight)daylight(0)
 switchBoard(true)
 last=performance.now()
 ask()
}
function modal(result){
 $('shade').hidden=false
 $('pauseContent').hidden=result
 $('result').hidden=!result
 document.querySelector('.sheet').setAttribute('aria-labelledby',result?'result-title':'sheet-title')
 document.querySelector('.sheet').scrollTop=0
 $('world').inert=true;$('playing').inert=true;document.querySelector('header').inert=true
 $(result?'again':'resume').focus({preventScroll:true})
}
function closeModal(){
 $('world').inert=false;$('playing').inert=false;document.querySelector('header').inert=false
 $('shade').hidden=true
}
function finish(){
 state='over';stopVoice();setActive(false)
 const record=mode==='race'&&points>best
 if(record){best=points;set('best',best)}
 $('result-title').textContent=record?tr('刷新紀錄！','創新紀錄矣！'):mode==='practice'&&wins.length===rounds?tr('小鎮走透透！','小鎮踅透透！'):tr('這趟的收穫','這擺揣著的物件')
 $('total').textContent=points
 $('summary').textContent=tr('找到 ','揣著 ')+wins.length+tr(' 件 · 最多連中 ',' 項 · 上濟連紲揣著 ')+longest+tr(' 件',' 項')+(gift?' · 紅包 +200':'')
 $('prizes').replaceChildren()
 for(const o of wins){
   const link=document.createElement('a'),img=new Image()
   link.href=TaiGi.link('/#'+String(o.id).padStart(2,'0'))
   img.src=thumb(o);img.alt=''
   link.append(img,han(o))
   link.title='看圖鑑'+' · '+han(o)
   $('prizes').append(link)
 }
 const tip=wins.length?tr('點物件看圖鑑','揤物件看圖鑑'):tr('下次試試提示，會直接帶路','後擺揤提示，就會共你報路')
 $('record').textContent=(mode==='race'?tr('最高 ','上懸 ')+best+' 分 · ':'')+tip
 modal(true)
 tune([392,523,659,784,1046])
}
let prior='play'
function pause(){
 if(state!=='play'&&state!=='found')return
 prior=state;state='pause'
 stopVoice();setActive(false);modal(false)
}
function resume(){
 if(state!=='pause')return
 state=prior;last=performance.now()
 closeModal();setActive(state==='play')
 $('pause').focus({preventScroll:true})
}
function home(){
 closeModal();state='menu';setActive(false);highlight(null)
 manualLight=false;daylight(0)
 records();switchBoard(false);area(0,true)
 $('practice').focus({preventScroll:true})
}
$('practice').onclick=()=>start('practice')
$('race').onclick=()=>start('race')
$('pause').onclick=pause
$('resume').onclick=resume
$('finish').onclick=finish
$('home').onclick=home
$('again').onclick=()=>{closeModal();start(mode)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',()=>{pause();stopVoice()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
   e.preventDefault()
   if(state==='pause')resume()
   else if(state==='over')home()
   else pause()
 }else if(e.key.toLowerCase()==='h'&&!e.ctrlKey&&!e.metaKey)hint()
})
// Use elapsed visible time; no fixed-frame countdown, no charge while paused.
function tick(){
 if(state!=='play'&&state!=='found')return
 const now=performance.now(),dt=Math.max(0,now-last)
 last=now
 toastTime-=dt
 if(toastTime<=0)$('message').hidden=true
 if(mode==='race'){
   remain=Math.max(0,remain-dt)
   update()
   if(remain<=0){finish();return}
   const next=remain<=30000?2:remain<=60000?1:0
   if(stage!==next){stage=next;if(!manualLight)daylight(stage)}
 }
 if(state==='found'){
   hold-=dt
   if(hold<=0)ask()
 }else{
   const before=idle
   idle+=dt
   if(before<11500&&idle>=11500&&!hints)toast(tr('沒看到？按「提示」飛過去','揣無？揤「提示」飛過去'))
 }
}
function failed(error){
 console.error(error)
 stopVoice();state='error';closeModal();switchBoard(false)
 $('practice').disabled=$('race').disabled=true
 $('loading').hidden=false;$('records').hidden=true
 $('loading').textContent=tr('小鎮開啟失敗，請檢查連線與 WebGL 2','小鎮開袂起來，請檢查網路佮 WebGL 2')
 $('reload').hidden=false;$('reload').onclick=()=>location.reload()
}
async function init(){
 drawSound();daylight(0);$('map').tabIndex=-1
 const [data]=await Promise.all([fetch('/catalog.json?v=taigi2').then(r=>r.json()),boot(choose)])
 for(const o of objects)o.data=data.find(i=>i.id===o.id)
 if(!objects.every(o=>o.data?.taigi?.lo))throw Error('Missing names')
 $('practice').disabled=$('race').disabled=false
 $('loading').hidden=true;$('records').hidden=false
 records()
 document.body.dataset.ready='yes'
 setInterval(tick,80)
}
$('map').addEventListener('webglcontextlost',e=>{e.preventDefault();failed(Error('WebGL lost'))})
init().catch(failed)
