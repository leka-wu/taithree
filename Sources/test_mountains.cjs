// SPDX-License-Identifier: MIT
// Start the built site locally first. See README for Playwright and Chrome.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
const base='http://127.0.0.1:'+(Number(process.argv[2])||8000)+'/games/'

async function glb(download){
  const data=await fs.readFile(await download.path())
  assert.equal(download.suggestedFilename().slice(-4),'.glb')
  assert.equal(data.toString('ascii',0,4),'glTF')
  assert.equal(data.readUInt32LE(4),2)
  assert.equal(data.readUInt32LE(8),data.length)
  const offset=20+data.readUInt32LE(12)
  const doc=JSON.parse(data.toString('utf8',20,offset))
  assert.equal(data.readUInt32LE(offset),data.length-offset-8)
  assert.equal(doc.buffers[0].byteLength,data.length-offset-8)
  assert.match(doc.asset.copyright,/ETOPO 2022/)
  const names=doc.meshes.map(m=>m.name)
  for(const name of ['Mountain ranges','Coastal strata','Base','Watercourses',
                      'Forest and mountain lodges','Mountain railway','Mountain railway engine']){
    assert(names.includes(name),name)
  }
  for(const mesh of doc.meshes){
    for(const prim of mesh.primitives){
      const {POSITION,NORMAL,COLOR_0}=prim.attributes
      const vertices=doc.accessors[POSITION].count
      assert(vertices>0)
      for(const a of [NORMAL,COLOR_0])assert.equal(doc.accessors[a].count,vertices)
      const indices=doc.accessors[prim.indices]
      assert.equal(indices.count%3,0)
      const start=offset+8+doc.bufferViews[indices.bufferView].byteOffset
      for(let i=0;i<indices.count;i++){
        const vertex=indices.componentType===5123?data.readUInt16LE(start+i*2):data.readUInt32LE(start+i*4)
        assert(vertex<vertices)
      }
    }
  }
  console.log('GLB',data.length,'bytes,',names.length,'meshes, indices and credits OK')
}

async function forge(p,mobile){
  const act=s=>mobile?p.locator(s).tap():p.locator(s).click()
  const state=()=>p.evaluate(()=>{
    const s=JSON.parse(localStorage.getItem('taiuan.forge.island.v1'))
    return {badges:s.badges,trees:s.trees.length,tracks:s.tracks.length,huts:s.huts.length,
      rivers:s.rivers.length,high:Math.max(...new Float32Array(Uint8Array.from(atob(s.h),c=>c.charCodeAt(0)).buffer))}
  })
  await p.goto(base+'forge/?lang=zh')
  await p.locator('#download:enabled').waitFor()
  // A river must end on
  // the coast, flow downhill, and never raise the adjacent ground.
  const survey=await p.evaluate(async()=>{
    const {terrain}=await import('../island.js')
    const {relief}=await import('./relief.js')
    const grid=await terrain()
    const m=relief(grid)
    const summit=m.land.reduce((i,j)=>m.base[i]>m.base[j]?i:j)
    const ok=[summit,...m.land.filter((_,i)=>i%580===0)].every(id=>{
      const s=m.reset(),r=m.drain(s,id)
      return r[0]===id&&m.sand[r.at(-1)]&&r.every((j,i)=>!i||s.h[r[i-1]]>=s.h[j])
        &&s.h.every((v,i)=>v<=m.base[i])
    })
    return {land:m.land.length>6000,ok}
  })
  assert.deepEqual(survey,{land:true,ok:true})
  await act('#clear')
  await act('#flat')
  const size=await p.locator('#area').boundingBox()
  const x=Math.round(size.x+size.width/2),y=Math.round(size.y+size.height/2)
  const tap=(a,b)=>mobile?p.touchscreen.tap(a,b):p.mouse.click(a,b)
  const plain=await state()
  await tap(x,y)
  const peak=await state()
  assert(peak.high>plain.high)
  await act('#undo')
  assert.deepEqual(await state(),plain)
  await act('#redo')
  assert.deepEqual(await state(),peak)
  await act('#erode')
  await tap(x,y)
  await act('#rain')
  await tap(x,y)
  assert.equal((await state()).rivers,1)
  assert((await state()).high<=peak.high)
  await act('#tree')
  await tap(x-30,y+30)
  assert((await state()).trees>0)
  await act('#hut')
  await tap(x+27,y-22)
  assert.equal((await state()).huts,1)
  await act('#volcano')
  await tap(x+42,y-62)
  await act('#rail')
  if(mobile){
    const cdp=await p.context().newCDPSession(p)
    const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
    await touch('touchStart',x-33,y+50)
    for(let i=1;i<=6;i++)await touch('touchMove',x-33+7*i,y+50-11*i)
    await touch('touchEnd')
    await cdp.detach()
  }else{
    await p.mouse.move(x-82,y+63)
    await p.mouse.down()
    await p.mouse.move(x+32,y+24,{steps:7})
    await p.mouse.up()
  }
  const island=await state()
  assert.equal(island.tracks,1)
  assert.equal(island.badges,63)
  await act('#erase')
  await tap(x-33,y+50)
  assert.equal((await state()).tracks,0)
  await act('#undo')
  assert.deepEqual(await state(),island)
  await act('#closer')
  await act('#overview')
  await act('.name-mode button[value=nan]')
  assert.equal(await p.locator('#rain span').textContent(),'落雨')
  await p.reload()
  await p.locator('#download:enabled').waitFor()
  assert.deepEqual(await state(),island)
  assert.equal(await p.locator('#counter').textContent(),'6 / 6')
  const download=p.waitForEvent('download')
  await act('#download')
  await glb(await download)
  console.log('Forge',mobile?'touch':'mouse','uplift, undo, redo, stamp collection, save and export OK')
}

;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader',
    '--enable-unsafe-swiftshader','--no-first-run','--disable-background-networking','--mute-audio']})
  try{
    for(const mobile of [false,true]){
      const errors=[]
      const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:810},
        isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
      p.setDefaultTimeout(20000)
      p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
      p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
      await forge(p,mobile)
      assert.deepEqual(errors,[])
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))
      await p.close()
    }
  }finally{await browser.close()}
})()
