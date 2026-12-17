/*
MIT License

Copyright (c) 2026 樂咖 / Leka Wu

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
associated documentation files (the "Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the
following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial
portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
// SPDX-License-Identifier: MIT
// 台灣有影 · 模型與預覽圖採 CC BY 4.0，樂咖。
'use strict';
(() => {
const $ = id => document.getElementById(id);
const dlg = $('dlg'), cv = $('cv'), controls = $('controls');
const query = $('query'), list = $('gallery'), message = $('message');
const filterButtons = [...document.querySelectorAll('.filters button')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let baseTitle = document.title;
const tr = TaiGi.text;
let entries = [], current = -1, ids = [], filter = 0, pointerMap = new Map();
let activeLoad, ready = false, spinning = false, frame = 0, previousFrame = 0;
let gl, program, all = [], unit, yaw = .322, tilt = .425, zoom = 1;
const number = i => String(i+1).padStart(2,'0');
const cats = ["小吃","甜點飲料","水果","居家","街景","交通","童玩","文具校園","山景","新聞現場"];
const category=i=>cats.indexOf(entries[i].category);
const fileURL = item => '/GLB/' + encodeURIComponent(item.file);
const thumbnail = item => '/thumb/' + encodeURIComponent(item.file.replace(/\.glb$/i,'.jpg'));
const address = i => TaiGi.link('https://taiuan.lekawu.com/') + '#' + number(i) + (noHerbs?'-plain':'');

// The packaged GLBs use one or more meshes with indexed, non-interleaved triangle primitives.
// The source GLB has a single optional, independent cilantro mesh. For a
// herb-free download rebuild the accessor table and binary chunk, so that
// importing the result into another editor also removes the leaves and stems.
let noHerbs=false, herbURL='';
function disposeHerbs(){
  if(herbURL) URL.revokeObjectURL(herbURL);
  herbURL='';
}
function withoutHerbs(bytes){
  const n=new DataView(bytes.buffer).getUint32(12,true);
  const g=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+n)));
  const body=g.meshes.find(x=>x.name.endsWith('.body'));
  if(!body || !g.meshes.some(x=>x.name.endsWith('.Cilantro')))throw Error('Missing garnish');
  const materials=[],accessors=[],views=[],chunks=[];
  let offset=0;
  const move=id=>{
    const a=g.accessors[id],v=g.bufferViews[a.bufferView];
    const src=28+n+(v.byteOffset||0),pad=(-offset)&3;
    if(pad){chunks.push(new Uint8Array(pad));offset+=pad}
    chunks.push(bytes.subarray(src,src+v.byteLength));
    views.push({...v,byteOffset:offset});offset+=v.byteLength;
    return accessors.push({...a,bufferView:views.length-1})-1;
  };
  for(const part of body.primitives){
    part.material=materials.push(g.materials[part.material])-1;
    for(const key of Object.keys(part.attributes))part.attributes[key]=move(part.attributes[key]);
    part.indices=move(part.indices);
  }
  const doc={asset:g.asset,scene:0,scenes:[{nodes:[0]}],nodes:[{name:body.name,mesh:0}],meshes:[body],materials,accessors,bufferViews:views,buffers:[{byteLength:offset}]};
  doc.asset.extras={...doc.asset.extras,variant:'不加香菜',changes:'Cilantro removed by request'};
  const encoded=new TextEncoder().encode(JSON.stringify(doc));
  const extra=new Uint8Array((-encoded.length)&3).fill(32);
  const jsonLength=encoded.length+extra.length,binPad=new Uint8Array((-offset)&3);
  const bufSize=offset+binPad.length;
  const head=new Uint32Array([0x46546c67,2,28+jsonLength+bufSize,jsonLength,0x4e4f534a]);
  return new Blob([head,encoded,extra,new Uint32Array([bufSize,0x004e4942]),...chunks,binPad],{type:'model/gltf-binary'});
}
function setHerbs(omit,updateURL=true){
  const item=entries[current];
  if (!item?.cilantro)return;
  noHerbs=omit;
  if (omit&&!herbURL){$('dl').removeAttribute('href');return;}
  $('withHerbs').setAttribute('aria-pressed',String(!omit));
  $('noHerbs').setAttribute('aria-pressed',String(omit));
  $('dl').href=omit?herbURL:fileURL(item);
  $('dl').download=omit?item.file.replace('.glb','_NoCilantro.glb'):item.file;
  if(updateURL)history.replaceState(history.state,'','#'+number(current)+(omit?'-plain':''));
  $('feedback').hidden=$('manualCopy').hidden=true;
  draw();
}
$('withHerbs').onclick=()=>setHerbs(false);
$('noHerbs').onclick=()=>setHerbs(true);

function shader(type,src){
 const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;
}
function setup(){
 program=gl.createProgram()
 gl.attachShader(program,shader(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 normal;
 uniform vec3 center;uniform vec2 xy;uniform vec2 angles;uniform float scale;
 out vec3 n;out float elev;
 vec3 rot(vec3 a){
 float c=cos(angles.x),s=sin(angles.x),r=cos(angles.y),t=sin(angles.y);
 float z=s*a.x+c*a.z;
 return vec3(c*a.x-s*a.z,r*a.y-t*z,t*a.y+r*z);
 }
 void main(){
 vec3 v=rot((pos-center)*scale);
 n=rot(normal);elev=(pos.y-center.y)*scale;
 gl_Position=vec4(v.xy*xy,-v.z*.24,1.);
 }`))
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 n;in float elev;uniform vec3 color;uniform float metal;out vec4 result;
 void main(){
 vec3 N=normalize(n); if(N.z<0.)N=-N;
 vec3 l=normalize(vec3(-.56,.84,.64));
 float a=max(dot(N,l),0.);
 float edge=max(dot(N,normalize(vec3(.78,.61,-.38))),0.);
 float diffuse=.615+.50*a+.16*N.y+.18*edge;
 float gloss=pow(max(dot(N,normalize(l+vec3(0.,0.,1.))),0.),36.);
 float side=pow(max(dot(N,normalize(vec3(.85,.42,.35))),0.),24.);
 vec3 col=color*diffuse*(vec3(1.,.982,.962)+(.035*vec3(-1.,0.,1.)*(1.-N.y)))+.115*gloss+.085*side+.16*metal*(gloss+side);
 col+=.078*pow(1.-N.z,3.)*max(.0,N.y+.16);
 col*=smoothstep(-1.25,-.4,elev)*.075+.925;
 result=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);
 }`))
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 for(const k of ['center','scale','xy','angles','color','metal'])uniforms[k]=gl.getUniformLocation(program,k)
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)
}
const uniforms={}
function loadModel(bytes){
 if(!program)setup()
 for(const o of all){for(const b of o.buffers)gl.deleteBuffer(b);gl.deleteVertexArray(o.vao)}
 all=[]
 const dv=new DataView(bytes.buffer),len=dv.getUint32(12,true),bin=28+len
 const g=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+len)))
 let lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
 for(const mesh of g.meshes)for(const p of mesh.primitives){
 const vao=gl.createVertexArray();gl.bindVertexArray(vao)
 const buffers=[]
 function buf(id,l){
 const a=g.accessors[id],v=g.bufferViews[a.bufferView],target=l<0?gl.ELEMENT_ARRAY_BUFFER:gl.ARRAY_BUFFER
 const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(target,b)
 const start=bin+(v.byteOffset||0)+(a.byteOffset||0)
 gl.bufferData(target,bytes.subarray(start,start+v.byteLength),gl.STATIC_DRAW)
 if(l>=0){gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(l)}
 return a}
 const a=buf(p.attributes.POSITION,0);buf(p.attributes.NORMAL,1)
 for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],a.min[k]);hi[k]=Math.max(hi[k],a.max[k])}
 const ind=buf(p.indices,-1),m=g.materials[p.material].pbrMetallicRoughness
 all.push({garnish:mesh.name.endsWith('.Cilantro'),vao,buffers,n:ind.count,type:ind.componentType,rgb:m.baseColorFactor.slice(0,3),metal:m.metallicFactor})
 }
 gl.uniform3fv(uniforms.center,lo.map((v,i)=>(v+hi[i])/2))
 unit=1.38/Math.max(...lo.map((v,i)=>hi[i]-v))
 draw()
}
function draw(){
 if(!gl||!program||!dlg.open||cv.hidden)return
 const d=Math.min(devicePixelRatio,2),w=Math.max(2,Math.round(cv.clientWidth*d)),h=Math.max(2,Math.round(cv.clientHeight*d))
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.uniform1f(uniforms.scale,unit)
 gl.uniform2f(uniforms.xy,zoom*Math.min(1,h/w),zoom*Math.min(1,w/h))
 gl.uniform2f(uniforms.angles,yaw,tilt)
 for(const o of all){if(o.garnish&&noHerbs)continue;gl.bindVertexArray(o.vao);gl.uniform3fv(uniforms.color,o.rgb);gl.uniform1f(uniforms.metal,o.metal);gl.drawElements(gl.TRIANGLES,o.n,o.type,0)}
}
function reset(){
 const poses={"14":[0.6747,0.9066],"15":[0.3097,0.3473],"16":[0.0222,0.3852],"11":[0.4089,0.5264],"7":[0.3218,0.5639],"19":[0.3218,0.5935],"22":[0.3218,0.6149],"25":[0.3218,0.6007],"31":[0.4182,0.4031],"32":[0.4182,0.3415],"33":[0.2915,0.5429],"34":[0.4182,0.3858],"35":[0.4182,0.4031],"36":[0.4636,0.3903],"37":[0.9098,0.4059],"38":[0.9736,0.3562],"39":[0.3514,0.3638],"40":[0.9098,0.4775],"41":[0.4636,0.6211],"42":[0.6273,0.4104],"43":[0.4182,0.4117],"44":[0.3218,0.4299],"47":[0.3029,0.8913],"48":[0.4182,0.5015],"50":[0.2783,0.8796],"52":[0.3218,0.7591],"53":[0.2915,0.6166],"55":[0.3218,0.7591],"56":[0.3218,0.6754],"57":[-0.2242,1.1363],"59":[0.2355,0.3625],"49":[0.3097,0.3723],"61":[0.3805,0.3556],"62":[0.3631,0.3421],"63":[0.4182,0.4031],"64":[0.3631,0.3774],"65":[0.4986,0.3973],"66":[0.4229,0.3498],"67":[0.9453,0.3851],"68":[0.9453,0.3851],"69":[0.852,0.5139],"70":[0.2915,0.3148],"71":[0.2915,0.3061],"72":[0.3218,0.3719],"73":[0.4182,0.4453],"74":[0.5071,0.5277],"75":[0.4182,0.4201],"76":[0.1974,0.2861],"77":[0.4182,0.4698],"78":[0.4182,0.5093],"79":[0.3218,0.3534],"80":[0.3709,0.7218],"81":[0.852,0.4775],"83":[0.3805,0.6389],"84":[0.5071,0.3102],"85":[0.5071,0.5631],"86":[0.3719,0.3403],"87":[0.3631,0.333],"88":[0.3631,0.333],"89":[0.3631,0.333],"90":[0.3631,0.333],"91":[0.3631,0.333],"92":[0.3631,0.4675],"93":[0.3631,0.7156],"94":[0.3631,0.4675],"95":[0.3631,0.7156],"96":[0.3631,0.4675],"97":[0.3631,0.7156],"98":[0.3631,0.7156],"99":[0.3631,0.4675],"100":[0.3631,0.4675],"101":[0.2637,0.3345],"102":[0.5566,0.5637],"103":[0.2915,0.3825],"104":[0.1781,0.5261],"105":[0.3805,0.3058],"106":[0.2915,0.3907],"107":[-0.2355,0.3539],"108":[0.2915,0.3907],"109":[0.3805,0.3878],"110":[0.2823,0.4399],"111":[0.3218,0.6357],"112":[0.6435,0.4145],"113":[0.5191,0.9792],"114":[0.588,0.9905],"115":[0.588,0.7705],"116":[0.588,0.946],"117":[0.4049,1.0409],"118":[0.6947,1.0907],"119":[0.588,1.0644],"120":[0.4636,0.5594],"121":[0.3218,0.4429],"122":[0.6435,0.6107],"123":[0.4049,0.9652],"124":[0.4636,0.6641],"125":[0.4182,0.4698],"126":[0.4182,0.4698],"127":[0.4049,1.0053],"128":[0.5071,0.5277],"129":[0.9273,0.8761],"130":[0.3588,0.9104],"136":[0.3805,0.9783],"145":[0.3218,0.9018],"150":[-0.4182,0.4117],"146":[0.3588,0.7612]}
 ;[yaw,tilt]=poses[current+1]||[.322,.425];zoom=1
}

function releaseModel() {
  if (gl && !gl.isContextLost()) {
    for (const {buffers,vao} of all) {
      for (const buffer of buffers) gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
    }
  }
  all = [];
  ready = false;
}

function spin(enabled) {
  cancelAnimationFrame(frame);
  previousFrame = 0;
  spinning = !!enabled && ready && dlg.open;
  $('playIcon').setAttribute('d', spinning ? 'M8 6v12M16 6v12' : 'm7 5 11 7-11 7z');
  $('spin').setAttribute('aria-pressed',String(spinning));
  $('spin').querySelector('span').textContent = spinning ? tr('暫停','停咧') : tr('旋轉','踅');
  if (spinning && !document.hidden) frame = requestAnimationFrame(rotate);
}
function rotate(t) {
  if (!spinning || !ready || !dlg.open || document.hidden) return;
  if (!previousFrame) previousFrame = t;
  const dt = Math.min(67, t-previousFrame);
  if (dt >= 30) {
    yaw += dt * .00021;
    previousFrame = t;
    draw();
  }
  frame = requestAnimationFrame(rotate);
}
document.addEventListener('visibilitychange',()=>spin(spinning));
motion.addEventListener?.('change',e=>{ if(e.matches)spin(false); });
$('spin').onclick = () => spin(!spinning);
let hintText='';
const hintLabels = {
  '3D 預覽暫停，先顯示縮圖。':'3D 暫時看袂著，代先看圖。',
  '載入 3D 模型中…':'咧載入 3D 模型…',
  '靜態預覽 · 互動需要 WebGL 2':'這馬干焦會當看圖，欲踅愛有 WebGL 2',
  '暫時無法預覽 3D 模型':'這馬猶看袂著 3D 模型',
  '靜態縮圖含香菜，可選擇下載版本。':'圖內底有芫荽，下載的時會使揀欲加抑是免。'
};
function hints(text, retry=false) {
  hintText=text;
  const hint = $('hint');
  hint.hidden = !text;
  hint.querySelector('span').textContent = tr(text,hintLabels[text]||text);
  $('retry').hidden = !retry;
}
function fallback(text, retry) {
  spin(false);
  controls.hidden = true;
  cv.hidden = true;
  $('still').hidden = false;
  releaseModel();
  hints(text, retry);
}
cv.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  program = null;
  activeLoad?.abort();
  fallback('3D 預覽暫停，先顯示縮圖。', true);
});
cv.addEventListener('webglcontextrestored', () => { if(dlg.open)loadCurrent(); });
function cancelCurrent() {
  pointerMap.clear();
  disposeHerbs();
  activeLoad?.abort();
  spin(false);
  releaseModel();
}
async function loadCurrent() {
  cancelCurrent();
  const item = entries[current];
  const request = new AbortController();
  activeLoad = request;
  $('herbs').hidden=true;
  // An herb-free shared link must never offer the original while the GLB loads.
  if(noHerbs) $('dl').removeAttribute('href');
  else $('dl').href=fileURL(item);
  $('dl').download=item.file;
  cv.hidden = controls.hidden = true;
  $('still').hidden = false;
  $('still').src = thumbnail(item);
  $('still').alt = displayName(item);
  $('still').onerror = () => { $('still').alt = displayName(item)+tr('（縮圖載入失敗）','（圖開袂起來）'); };
  hints('載入 3D 模型中…');
  gl ||= cv.getContext('webgl2',{antialias:true,alpha:true});
  if (!gl && !item.cilantro) return fallback('靜態預覽 · 互動需要 WebGL 2', false);
  if (gl?.isContextLost()) return fallback('暫時無法預覽 3D 模型',true);
  const timeout = setTimeout(()=>request.abort(),30000);
  try {
    const response = await fetch(fileURL(item),{signal:request.signal});
    if (!response.ok) throw Error(String(response.status));
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (activeLoad!==request || !dlg.open) return;
    const view = new DataView(bytes.buffer);
    if (view.getUint32(0,true)!==0x46546c67 || view.getUint32(8,true)!==bytes.length) throw Error('GLB');
    if(item.cilantro){
      herbURL=URL.createObjectURL(withoutHerbs(bytes));
      $('herbs').hidden=false;
      setHerbs(noHerbs,false);
    }
    if (!gl) return fallback('靜態縮圖含香菜，可選擇下載版本。',false);
    cv.hidden = false;
    $('still').hidden = true;
    loadModel(bytes);
    if (gl.getError()!==gl.NO_ERROR || !all.length) throw Error('WebGL');
    ready = true;
    controls.hidden = false;
    hints('');
    spin(!motion.matches);
  } catch {
    if (activeLoad===request && dlg.open) fallback('暫時無法預覽 3D 模型',true);
  } finally {
    clearTimeout(timeout);
  }
}
$('retry').onclick = loadCurrent;

// The editor's descriptive phrases and dictionary headwords are labelled separately.
// Only a matching, complete dictionary recording is played, never joined syllables.
let showTai = false, voice;
function useTaiwanese(show) {
  showTai = show;
  for(const [i,item] of entries.entries()) {
    const title = list.children[i].querySelector('.title');
    const han = title.querySelector('span'), lo = title.querySelector('.roman');
    const t = show && item.taigi;
    han.textContent = t ? t.han : item.name;
    han.lang = t ? (t.han===t.lo?'nan-Latn':'nan-Hant') : 'zh-Hant';
    lo.hidden = !t || t.han===t.lo;
    lo.textContent = lo.hidden ? '' : t.lo;
  }
}
function displayName(item) {
  return showTai ? item.taigi.han : item.name;
}
function showCopy(item) {
  const name=displayName(item);
  document.title=name+'｜台灣有影';
  $('name').textContent=name;
  $('name').lang=showTai?(name===item.taigi.lo?'nan-Latn':'nan-Hant'):'zh-Hant';
  $('key').textContent=number(current)+' · '+filterButtons[category(current)+1].textContent;
  $('still').alt=name;
  showReading(item.taigi);
  // Keep closing quotes with the sentence before the line break.
  $('notes').textContent=tr(item.story,item.taigi.story).replace(/(。[」』）】》〉”’]*)\s*/gu,'$1\n').trimEnd();
  $('feedback').hidden=$('manualCopy').hidden=true;
}
function silence(){
  if(voice){voice.onended=voice.onerror=null;voice.pause();voice=null;}
  $('listen').classList.remove('playing');
  $('soundStatus').hidden = true;
}
function showReading(t){
  silence();
  $('origin').open=false;
  $('reading').hidden=!t;
  if(!t)return;
  const romanName=showTai && t.han===t.lo;
  $('origin').querySelector('.language').textContent=t.kind==='phrase'?'台語組詞':(romanName?'看出處':tr('台語','台羅'));
  $('origin').querySelector('.pair').hidden=romanName;
  $('han').hidden=showTai || t.han===t.lo;
  $('han').textContent=t.han;
  $('lo').textContent=t.lo;
  $('listen').hidden=!t.audio;
  $('basis').textContent={
    entry:tr('教育部辭典收錄的名稱','教育部辭典有收這个名'),
    example:tr('教育部辭典的例句有這個說法','教育部辭典的例句有按呢講'),
    reference:tr('名稱參考下方用例，另列相關詞條','這个名參考下跤的用例，閣會當查相關的詞'),
    phrase:tr('依物件特徵組合的說法，可分開查詞','照物件的款式抑是用途共詞鬥做伙，會使分開查')
  }[t.kind];
  if(t.variants?.length){
    const alt=document.createElement('span');
    alt.lang='nan-Latn';alt.textContent=t.variants.join('、');
    $('basis').append(document.createElement('br'),tr('也唸作 ','嘛會使唸做 '),alt);
  }
  const links=$('citations');
  links.replaceChildren();
  function cite(text,url) {
    const a=document.createElement('a');
    a.textContent=text+' ↗';
    a.href=url;
    a.target='_blank';a.rel='noopener noreferrer';
    links.append(a);
  }
  if(t.source) cite(t.source[0],t.source[1]);
  for(const [i,[id,word]] of t.refs.entries()) cite(t.kind==='example'&&i===0?'「'+word+'」的例句':word,'https://sutian.moe.edu.tw/zh-hant/su/'+id+'/');
  $('origin').querySelector('.license').hidden=!t.refs.length;
  $('origin').querySelector('summary').title=tr('查看台語用法與出處','看台語按怎講、對佗位來');
}
$('listen').onclick=()=>{
  if(voice){silence();return;}
  const clip=entries[current]?.taigi?.audio;
  if(!clip)return;
  const player=voice=new Audio('https://sutian.moe.edu.tw'+clip);
  $('listen').classList.add('playing');
  $('soundStatus').hidden=false;
  $('soundStatus').textContent='教育部《臺灣台語常用詞辭典》原音';
  function failed(){
    if(player!==voice)return;
    silence();
    $('soundStatus').textContent=tr('暫時無法播放，可連到辭典聽發音','這馬放袂出聲，會當去辭典聽看覓');
    $('soundStatus').hidden=false;
    $('origin').open=true;
  }
  player.onended=silence;
  player.onerror=failed;
  player.play().catch(failed);
};
window.addEventListener('pagehide',silence);

function openAt(i) {
  if (!ids.includes(i)) clearFilters();
  const item = entries[i], cat = category(i);
  current = i;
  noHerbs=!!item.cilantro&&location.hash.endsWith('-plain');
  showCopy(item);
  $('prev').disabled=$('next').disabled=ids.length===1;
  $('stage').style.background=['#fbe9cf','#ffe0d4','#e3efdc','#ddede8','#fae7cf','#deeff0','#fce7d9','#e3eeea','#dbeeea','#fce8d0'][cat];
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop=0;
  reset();
  loadCurrent();
}
function navigate(i) {
  if (!entries[i]) return;
  const method=dlg.open?'replaceState':'pushState';
  history[method](dlg.open ? history.state : {gallery:true},'','#'+number(i));
  openAt(i);
}
function change(n) {
  if (ids.length>1) navigate(ids[(ids.indexOf(current)+n+ids.length)%ids.length]);
}
function route() {
  const hash=location.hash.slice(1).replace(/-plain$/,'');
  const index=/^\d{1,3}$/.test(hash)?Number(hash)-1:-1;
  if (entries[index]) {
    if (!dlg.open || index!==current) openAt(index);
    else if(entries[index].cilantro) setHerbs(location.hash.endsWith("-plain"),false);
  } else {
    if (dlg.open) dlg.close();
    if(hash==='new')setFilter(0);
  }
}
function closeDialog() {
  // Preserve a browser's back destination when opening one model directly from a shared link.
  if (history.state?.gallery && location.hash) history.back();
  else {
    history.replaceState(null,'',location.pathname+location.search);
    dlg.close();
  }
}
$('prev').onclick=()=>change(-1);
$('next').onclick=()=>change(1);
$('closeBtn').onclick=closeDialog;
dlg.addEventListener('cancel',e=>{e.preventDefault();closeDialog();});
dlg.addEventListener('close',()=>{
  if(dlg.open)return;
  cancelCurrent();
  silence();
  current=-1;
  document.title=baseTitle;
});
dlg.addEventListener('click',e=>{if(e.target===dlg)closeDialog();});
window.addEventListener('hashchange',route);
window.addEventListener('popstate',route);
document.addEventListener('keydown',e=>{
  if (!dlg.open || e.target.tagName==='TEXTAREA')return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
    e.preventDefault();
    change(e.key==='ArrowLeft'?-1:1);
  }
});

function adjust(action) {
  if (!ready) return;
  spin(false);
  action();
  draw();
}
function magnify(scale) { zoom=Math.max(.45,Math.min(3.5,zoom*scale)); }
$('minus').onclick=()=>adjust(()=>magnify(1/1.18));
$('plus').onclick=()=>adjust(()=>magnify(1.18));
$('reset').onclick=()=>adjust(reset);
$('topView').onclick=()=>adjust(()=>{tilt=Math.PI/2;yaw=0;zoom=1.05;});
$('rear').onclick=()=>adjust(()=>{reset();yaw+=Math.PI;tilt=Math.min(tilt,.38);});
function distance() {
  const [a,b]=pointerMap.values();
  return Math.hypot(a[0]-b[0],a[1]-b[1]);
}
cv.onpointerdown=e=>{
  if(!ready || pointerMap.size>=2) return;
  cv.setPointerCapture(e.pointerId);
  pointerMap.set(e.pointerId,[e.clientX,e.clientY]);
  spin(false);
};
cv.onpointermove=e=>{
  const p=pointerMap.get(e.pointerId);
  if(!p || !ready)return;
  if(pointerMap.size===2) {
    const prevDistance=distance();
    p[0]=e.clientX;p[1]=e.clientY;
    if(prevDistance>1)magnify(distance()/prevDistance);
  } else {
    yaw-=(e.clientX-p[0])*.011;
    tilt=Math.max(-Math.PI/2,Math.min(Math.PI/2,tilt+(e.clientY-p[1])*.011));
    p[0]=e.clientX;p[1]=e.clientY;
  }
  draw();
};
cv.onlostpointercapture=cv.onpointercancel=cv.onpointerup=e=>pointerMap.delete(e.pointerId);
cv.addEventListener('wheel',e=>{
  e.preventDefault();
  const rate = e.deltaMode===1 ? .048 : e.ctrlKey ? .013 : .0019;
  adjust(()=>magnify(Math.exp(-e.deltaY*rate)));
},{passive:false});
new ResizeObserver(()=>{ if(ready)draw(); }).observe(cv);

async function copy(text,label) {
  const model=current;
  const box=$('manualCopy');
  try{
    await navigator.clipboard.writeText(text);
    if(model!==current)return;
    box.hidden=true;
    $('feedback').textContent=tr('已複製'+label,'網址複製好矣');
  } catch {
    if(model!==current)return;
    box.hidden=false;box.value=text;
    box.focus();box.select();
    $('feedback').textContent=tr('請手動複製下方文字','請共下跤的字複製起來');
  }
  $('feedback').hidden=false;
}
$('share').onclick=()=>copy(address(current),'模型連結');


function status(text='',action,label) {
  message.hidden=!text;
  message.querySelector('p').textContent=text;
  const button=message.querySelector('button');
  button.hidden=!action;button.onclick=action||null;button.textContent=label||'';
}
const normalize=TaiGi.normalize;
function showResults() {
  if(!entries.length)return;
  const q=normalize(query.value);
  const numeric=/^\d+$/.test(q);
  ids=[];
  for(let i=0;i<entries.length;i++){
    const item=entries[i];
    const inVolume=!filter||item.category===cats[filter-1];
    const matches=!q || (numeric ? (q.length>1?number(i).startsWith(q):String(i+1).startsWith(q)) : item.search.includes(q));
    const card=list.children[i];
    card.hidden=!(inVolume&&matches);
    if(!card.hidden){
      card.style.setProperty('--lag',Math.min(ids.length,8)*28+'ms');
      ids.push(i);
    }
  }
  $('count').textContent=ids.length+tr(' 件',' 項');
  $('surprise').disabled=!ids.length;
  if(!ids.length)status(tr('沒找到符合的模型。','揣無這項物件，換一个名試看覓。'),clearFilters,tr('顯示全部','攏總看'));
  else status();
}
function setFilter(n) {
  filter=n;
  filterButtons.forEach((b,k)=>b.setAttribute('aria-pressed',String(n===k)));
  showResults();
}
function clearFilters(){query.value='';setFilter(0);}
filterButtons.forEach((b,k)=>b.onclick=()=>setFilter(k));
query.oninput=showResults;
query.onkeydown=e=>{
  if(e.key==='Enter' && ids.length){
    const exact=Number(normalize(query.value))-1;
    navigate(ids.includes(exact)?exact:ids[0]);
  }
};
$('surprise').onclick=()=>{if(ids.length)navigate(ids[Math.floor(Math.random()*ids.length)]);};

let failed=false;
function showLoadState() {
  if(failed)status(tr('圖鑑暫時無法載入。','圖鑑這馬開袂起來。'),init,tr('重新載入','閣試一擺'));
  else status(tr('正在翻開圖鑑…','咧翻圖鑑…'));
}
TaiGi.onChange(show=>{
  baseTitle=document.title;
  useTaiwanese(show);
  if(!entries.length){showLoadState();return;}
  showResults();
  // A language change must not reload the model or reset the user's view.
  if(dlg.open && current!==-1){
    const expanded=$('origin').open;
    showCopy(entries[current]);
    $('origin').open=expanded;
    hints(hintText,!$('retry').hidden);
    spin(spinning);
  }
});
async function init() {
  failed=false;showLoadState();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(),20000);
  try {
    const response=await fetch('/catalog.json?v=taigi2',{signal:controller.signal});
    if(!response.ok)throw Error('catalog');
    const data=await response.json();
    if(!Array.isArray(data)||data.length!==150)throw Error('catalog');
    const cards=document.createDocumentFragment();
    data.forEach((item,i)=>{
      const card=$('card').content.firstElementChild.cloneNode(true);
      card.href='#'+number(i);
      const img=card.querySelector('img');
      if(i<5)img.loading='eager';
      img.src=thumbnail(item);
      img.onerror=()=>{img.alt=tr('縮圖暫時無法顯示','圖暫時開袂起來');};
      card.querySelector('.num').textContent=number(i);
      card.querySelector('.title span').textContent=item.name;
      card.onclick=e=>{
        if(e.button||e.metaKey||e.shiftKey||e.altKey||e.ctrlKey)return;
        e.preventDefault();navigate(i);
      };
      item.search=[item.name,...TaiGi.names(item.taigi),item.category,filterButtons[cats.indexOf(item.category)+1].dataset.nan||item.category,item.story,item.taigi.story,item.file.replace('.glb',''),item.design].map(normalize).join(' ');
      cards.append(card);
    });
    entries=data;
    list.replaceChildren(cards);
    useTaiwanese(showTai);
    showResults();
    route();
  }catch{
    failed=true;showLoadState();
  }finally{
    clearTimeout(timeout);
  }
}
init();
})();
