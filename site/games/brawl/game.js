// SPDX-License-Identifier: MIT
import {catalog} from '../model.js'
import {food,areas,items,controls,colors,keyHelp,unlock,sound,setSound} from './menu.js'
import {prepare,objectsFor,active,init,build,shadow,spawn,ring,resize,render} from './stage.js'
import {battle} from './battle.js'
const $=id=>document.getElementById(id)
const tr=TaiGi.text
const panels=$('overlay'),start=$('start')
const codes=[
  ['KeyW','KeyS','KeyA','KeyD','Space','KeyE','KeyQ'],
  ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Slash','Period']
]
const held=new Set()
const inputs=[{},{}]
const touch=()=>matchMedia('(pointer:coarse),(max-width:810px)').matches
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let mode='lobby',humans=1,selected=[1,0],choosing=0,arena=0,roster=[],match,info=[],soundOn=true
let last=performance.now(),busy=0,preview=[],raf=0,visible=true
const thumb=id=>'/thumb/'+info[id-1].file.replace('.glb','.jpg')
function button(text,action){
  const b=document.createElement('button')
  b.textContent=text;b.onclick=action
  return b
}
function press(b,value){b.setAttribute('aria-pressed',String(value))}
function pick(){
  press($('solo'),humans===1);press($('duo'),humans===2)
  $('choosing').hidden=humans===1
  ;[...$('choosing').children].forEach((b,i)=>press(b,i===choosing))
  ;[...$('arenas').children].forEach((b,i)=>press(b,i===arena))
  $('special').textContent=areas[arena][1]
  for(let i=0;i<food.length;i++){
    const b=$('roster').children[i],who=selected.slice(0,humans).indexOf(i)
    b.className=who===0?'selected':who===1?'second':''
    press(b,who>=0)
    b.querySelector('i').textContent=who===-1?'':(who+1)+'P'
    b.querySelector('i').hidden=who===-1
  }
  const choice=food[selected[choosing]]
  $('talent').innerHTML='<strong>'+choice[2]+'</strong><span>'+choice[3]+'</span>'
  const help=humans===1&&touch()?tr('左手移動，右手衝撞、放絕招、用道具','倒手徙位，正手挵、用絕招佮道具'):keyHelp(0)+(humans===2?keyHelp(1):'')
  document.querySelector('.instructions').innerHTML=help
}
async function showStage(){
  const gen=++busy
  $('loading').hidden=false
  start.disabled=true
  try{
    await prepare([...objectsFor(arena),...food.map(a=>a[0]),37])
    if(mode!=='lobby'||gen!==busy)return
    build(arena,false)
    $('loading').hidden=true;start.disabled=false
    showFoods()
  }catch(error){failure(error)}
}
function showFoods(){
  if(start.disabled||mode!=='lobby')return
  active.clear();preview=[]
  const row=selected[choosing],other=humans===1?(row===0?1:0):selected[1-choosing]
  const balanced=(idx,s)=>s*(idx===6||idx===1?1.18:1)
  const arrange=[
    [food[row][0],balanced(row,3.65),-.24,1.6,-.32],
    [food[other][0],balanced(other,1.95),-3.97,.85,.5],
    [37,2.84,3.8,1.04,-.86],
  ]
  for(const [id,size,x,z,rot] of arrange){
    const m=spawn(active,id,size,x,.48,z,rot)
    shadow(active,x,.03,z,size*1.12)
    preview.push({m,y:m.position.y,rot})
  }
  ring(active,'#ffdf6e',-.24,.05,1.6,2.33,true)
  paintMenu(performance.now())
}
function paintMenu(now){
  if(!preview.length)return
  preview.forEach(({m,y,rot},i)=>{
    if(reduced)return
    m.position.y=y+.135*Math.sin(now*.003+i*2)
    m.rotation.y=rot+.28*Math.sin(now*.0018+i)
    m.rotation.z=.046*Math.sin(now*.0022+i)
  })
  render(0)
}
function chooseFood(i){
  const old=selected[choosing]
  if(selected[1-choosing]===i)selected[1-choosing]=old
  selected[choosing]=i
  sound([443+i*44])
  pick();showFoods()
}
function clearInput(){
  held.clear()
  for(const p of inputs)Object.assign(p,{x:0,z:0,dash:false,skill:false,item:false})
  joy=null;$('move').firstElementChild.style.transform=''
}
async function launch(){
  if(mode==='loading')return
  unlock();panels.close()
  const gen=++busy
  mode='loading';start.disabled=true;$('loading').hidden=false
  $('loading').textContent=tr('準備開桌…','欲開桌矣…')
  $('settings').inert=$('stages').inert=true
  roster=selected.slice(0,humans)
  while(roster.length<4){
    const i=Math.floor(Math.random()*food.length)
    if(!roster.includes(i))roster.push(i)
  }
  try{
    await prepare([...objectsFor(arena),...roster.map(i=>food[i][0]),...items.map(a=>a[0]).filter(Boolean)])
    if(gen!==busy)return
    $('labels').replaceChildren()
    clearInput()
    document.body.className='match'+(humans===1?' touch':'')
    window.scrollTo(0,0)
    $('loading').hidden=true
    $('pause').hidden=$('hud').hidden=false
    $('tools').inert=false
    preview=[]
    build(arena,true)
    match=battle(arena,roster,humans,inputs,finish)
    drawPads()
    mode='play'
    last=performance.now()
    if(document.hidden)pause()
  }catch(error){failure(error)}
}
function menu(){
  panels.close()
  clearInput()
  mode='lobby';match=null
  $('settings').inert=$('stages').inert=false
  document.body.className=''
  $('pause').hidden=$('hud').hidden=true;$('labels').replaceChildren()
  $('loading').textContent=tr('上菜中…','咧辦桌…')
  pick();showStage()
}
function showDialog(head,html,actions){
  $('heading').textContent=head
  $('info').innerHTML=html
  $('options').replaceChildren(...actions.map(([txt,callback])=>button(txt,callback)))
  if(!panels.open)panels.showModal()
  panels.scrollTop=0
}
function failure(e){
  console.error(e)
  mode='error'
  showDialog(tr('這桌還沒準備好','這桌猶未傳好勢'),'<p>'+tr('請確認網路連線，並使用支援 WebGL 2 的瀏覽器','請看網路敢有通，瀏覽器嘛愛有支援 WebGL 2')+'</p>',
    [[tr('回遊戲間','轉𨑨迌間'),()=>location.assign(TaiGi.link('/games/'))],[tr('重試','閣試一擺'),()=>location.reload()]])
}
function help(){
  const play=tr('衝撞把對手推出邊界得 1 分，掉下去會再上場。90 秒內得分最高的贏，同分看誰掉下去比較少次。','共對手挵出場就有 1 分，跋落去會閣入場。90 秒內看啥人分數上懸，仝分就比啥人跋較少擺。')
  const instruction=tr('頭上的 1P 是你。沒按方向時會自動朝最近的對手出招。衝撞太遠，自己也會飛出去！','頭殼頂有 1P 的就是你。無揤方向會家己揣上倚彼个對手。挵傷遠，家己嘛會飛出去！')
  const hand=tr('手機單人用左搖桿和右邊按鈕，雙人需要鍵盤。場上共四人，其他位子由電腦補齊。','手機家己耍，倒爿徙位、正爿揤鈕。兩个人愛用鍵盤。攏總四个人，賰的位予電腦補。')
  const pickup=tr('先用掉手上的道具，再碰場上的金色小盤補貨。車道亮起時記得閃開！','先共手裡的道具用掉，閣去金色盤仔補貨。車路若光起來就愛閃！')
  const physics=tr('滷肉飯重，地瓜球輕又彈。助跑後正面衝撞力道最大，擦到邊會把人撞歪。兩人同時衝撞，雙方都會彈開！','滷肉飯重，番薯球輕閣會彈。先走才對正面挵落去上有力，挵著邊仔會歪去。兩个人做伙挵，兩爿攏會彈開！')
  const html='<p>'+play+'</p><p>'+physics+'</p><p>'+instruction+'</p><div class="instructions">'+keyHelp(0)+keyHelp(1)+'</div><p>'+hand+'</p><p>'+pickup+'</p><ul>'+items.map(([id,name,desc])=>'<li><b>'+name+'</b><span>'+desc+'</span></li>').join('')+'</ul>'
  showDialog(tr('怎麼玩？','按怎耍？'),html,[[tr('知道了','知影矣'),()=>panels.close()]])
}
function pause(){
  if(mode!=='play')return
  mode='paused'
  clearInput()
  const html='<p>'+areas[arena][0]+' ・ '+areas[arena][1]+'</p><div class="instructions">'+keyHelp(0)+(humans===2?keyHelp(1):'')+'</div>'+
    match.people.slice(0,humans).map(p=>'<p>'+p.name+'　'+food[p.idx][2]+'<br>'+food[p.idx][3]+(p.item>=0?'<br>'+items[p.item][1]+' ・ '+items[p.item][2]:'')+'</p>').join('')
  showDialog(tr('休息一下','歇一下仔'),html,[[tr('重新選角','轉去閣揀'),menu],[tr('再來一場','閣一場'),launch],[tr('繼續玩','紲落去耍'),resume]])
}
function resume(){
  if(mode!=='paused')return
  panels.close();mode='play';last=performance.now()
}
function finish(players){
  mode='end';$('clock').textContent='0:00'
  clearInput()
  const order=players.slice().sort((a,b)=>b.score-a.score||a.falls-b.falls)
  const best=order[0]
  const tie=order.filter(p=>p.score===best.score&&p.falls===best.falls)
  const heading=tie.length>1?tr('平手！','平手！'):best.name+' '+food[best.idx][1]+tr(' 獲勝！',' 贏矣！')
  let stats='<ul>'+order.map(p=>'<li class="rank"><img src="'+thumb(food[p.idx][0])+'" alt=""><b style="color:'+colors[p.i]+'">'+p.name+'</b>'+food[p.idx][1]+'<strong>'+p.score+' '+tr('分','分')+'</strong></li>').join('')+'</ul>'
  if(humans===1)try{
    const key='taiuan.brawl.best'
    const n=Math.max(Number(localStorage.getItem(key))||0,players[0].score)
    localStorage.setItem(key,n)
    stats+='<p>'+tr('單人最高紀錄','家己耍上懸分')+'　'+n+' 分</p>'
  }catch{}
  if(order[1].score===best.score)stats+='<p>'+tr('同分時，掉出場次數較少的贏','仝分就比啥人跋出場較少擺')+'</p>'
  sound([392,523,659,784,0,988,1046],.12)
  showDialog(heading,stats,[[tr('重新選角','轉去閣揀'),menu],[tr('再來一場','閣一場'),launch]])
}
panels.oncancel=e=>{
  if(mode==='lobby')return
  e.preventDefault()
  if(mode==='paused')resume()
  else if(mode==='end')menu()
}
let joy
const stick=$('move')
function moveStick(e){
  if(e.pointerId!==joy)return
  const b=stick.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,z=e.clientY-b.y-b.height/2
  const length=Math.hypot(x,z)
  const pressure=Math.max(0,Math.min(1,(length-4)/(b.width*.30)))
  const scale=length>4?pressure/length:0
  inputs[0].x=x*scale;inputs[0].z=z*scale
  const r=length>4?Math.min(b.width*.35,length)/length:0
  stick.firstElementChild.style.transform='translate('+x*r+'px,'+z*r+'px)'
}
stick.onpointerdown=e=>{
  if(mode!=='play'||joy!=null)return
  joy=e.pointerId;stick.setPointerCapture(joy);moveStick(e)
}
stick.onpointermove=moveStick
stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
  if(e.pointerId!==joy)return
  joy=null;inputs[0].x=inputs[0].z=0
  stick.firstElementChild.style.transform=''
}
function drawPads(){
  $('actions').replaceChildren()
  match.people.slice(0,humans).forEach((p,i)=>{
    const box=document.createElement('div')
    box.className='pad';box.style.setProperty('--player',colors[i])
    box.innerHTML='<b>'+p.name+'</b><span>'+controls[i][0]+'</span>'
    p.buttons=['dash','skill','item'].map((key,j)=>{
      const b=button('',()=>{})
      b.onpointerdown=e=>{
        if(mode==='play'){e.preventDefault();inputs[i][key]=true}
      }
      b.onclick=e=>{if(e.detail===0&&mode==='play')inputs[i][key]=true}
      b.innerHTML='<kbd>'+controls[i][j+1]+'</kbd><i></i>'
      box.append(b)
      return b
    })
    $('actions').append(box)
  })
  updatePads()
}
function updatePads(){
  for(let i=0;i<humans;i++){
    const p=match.people[i]
    p.buttons.forEach((b,j)=>{
      const wait=j===0?p.cool:j===1?p.skill:0
      b.disabled=!!(p.dead||wait||j===2&&p.item<0)
      const name=j===0?tr('衝撞','挵'):j===1?tr('絕招','絕招'):p.item<0?tr('撿道具','抾道具'):items[p.item][1]
      const txt=wait&&wait>.2?Math.ceil(wait)+'s':name
      const label=b.lastElementChild
      if(label.textContent!==txt)label.textContent=txt
    })
  }
}
function keys(e,down){
  if(down&&!e.repeat&&(e.code==='Escape'||e.code==='KeyP')){
    if(mode==='play'){e.preventDefault();pause()}
    else if(mode==='paused'){e.preventDefault();resume()}
    return
  }
  if(mode!=='play'||e.ctrlKey||e.metaKey||e.altKey)return
  for(let i=0;i<humans;i++){
    const codeset=codes[i],at=codeset.indexOf(e.code)
    if(at<0)continue
    e.preventDefault()
    if(down)held.add(e.code);else held.delete(e.code)
    if(at>=4&&down&&!e.repeat)inputs[i][['dash','skill','item'][at-4]]=true
    if(at<4){
      inputs[i].x=Number(held.has(codeset[3]))-Number(held.has(codeset[2]))
      inputs[i].z=Number(held.has(codeset[1]))-Number(held.has(codeset[0]))
    }
  }
}
window.addEventListener('keydown',e=>keys(e,true))
window.addEventListener('keyup',e=>keys(e,false))
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(!visible)pause()})
$('sound').onclick=()=>{
  unlock();soundOn=!soundOn;press($('sound'),soundOn)
  setSound(soundOn);sound([523,659])
}
$('pause').onclick=pause
$('guide').onclick=help
function animate(now){
  requestAnimationFrame(animate)
  if(!visible)return
  if(mode==='play'){
    match.tick(Math.min(.25,(now-last)/1000))
    last=now;updatePads()
  }else if(mode==='lobby'&&!reduced&&!panels.open&&now-last>36){
    paintMenu(now);last=now
  }
}
async function setup(){
  try{
    init()
    info=await catalog()
    food.forEach(([id,name],i)=>{
      const b=button('',()=>chooseFood(i))
      b.innerHTML='<i hidden></i><img src="'+thumb(id)+'" alt=""><span>'+name+'</span>'
      $('roster').append(b)
    })
    areas.forEach(([name],i)=>{
      $('arenas').append(button(name,()=>{if(arena!==i){arena=i;pick();showStage()}}))
    })
    ;[...$('choosing').children].forEach((b,i)=>b.onclick=()=>{choosing=i;pick();showFoods()})
    $('solo').onclick=()=>{humans=1;choosing=0;pick();showFoods()}
    $('duo').onclick=()=>{humans=2;choosing=1;pick();showFoods()}
    start.onclick=launch
    pick()
    await showStage()
    const onResize=()=>{
      cancelAnimationFrame(raf)
      raf=requestAnimationFrame(()=>{
        resize()
        if(mode==='lobby')paintMenu(performance.now())
        else match?.draw(0)
      })
    }
    new ResizeObserver(onResize).observe($('world'))
    window.addEventListener('resize',onResize)
    requestAnimationFrame(animate)
  }catch(error){failure(error)}
}
setup()
