// SPDX-License-Identifier: MIT
// Scores live on this device. Keep the shelf quiet until there's a score to beat.
const games = [...document.querySelectorAll('.game')];
function records(){
  for(const game of games){
    const key = game.dataset.game;
    const el = game.querySelector('.best');
    let score=0;
    try {
      score = Number(localStorage.getItem('taiuan.'+key+'.best'));
      if(key==='stack')score=Math.max(score,Number(localStorage.getItem('taiuan.stack.free.best'))||0);
    } catch {}
    el.hidden=!(Number.isFinite(score)&&score>0);
    const unit={forge:TaiGi.text('枚','个'),brawl:TaiGi.text('次擊出','擺'),stack:TaiGi.text('件','項'),find:'分'};
    el.querySelector('b').textContent=score+' '+unit[key];
    el.title=TaiGi.text('這台裝置的最高紀錄','這台的上懸紀錄');
  }
}
TaiGi.onChange(records);
window.addEventListener('pageshow',records);
window.addEventListener('storage',records);
