// SPDX-License-Identifier: MIT
// North-up Taiwan subset of NOAA NCEI ETOPO 2022 (15 arc seconds).
// Resampled for play. https://doi.org/10.25921/fd45-gt74
// See Sources/game_terrain.py. The sea sentinel is 0, land is metres.
const width=241, height=361;
export function locate(lon,lat){
  return [120+(lon-121)/.0115,180+(23.60-lat)/.0105];
}
let pending;
export async function terrain(){
  pending ||= fetch(new URL('./island.bin', import.meta.url))
    .then(r=>{
      if(!r.ok)throw Error('Terrain HTTP '+r.status);
      return r.arrayBuffer();
    })
    .then(buffer=>{
      if(buffer.byteLength!==width*height*2)throw Error('Unexpected elevation grid');
      const data=new DataView(buffer);
      return Uint16Array.from({length:width*height},(_,i)=>data.getUint16(2*i,true));
    })
    .catch(error=>{pending=null;throw error;});
  return {width,height,heights:(await pending).slice(),locate};
}
