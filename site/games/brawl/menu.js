// SPDX-License-Identifier: MIT
const t=TaiGi.text
export const food=[
 [22,t('滷肉飯','滷肉飯'),t('肉汁滑壘','滷汁溜滑滑'),t('往前潑滷汁，讓對手滑到煞不住','滷肉湯潑落去，對手欲停嘛停袂牢')],
 [21,t('珍珠奶茶','真珠奶茶'),t('珍珠連發','真珠連發'),t('朝最近的對手連射五顆珍珠','向上倚的對手連紲射五粒真珠')],
 [55,t('臭豆腐','臭豆腐'),t('臭氣沖天','臭甲欲死'),t('一陣臭氣，震飛附近所有人','一陣臭味共邊仔的人攏挵飛去')],
 [52,t('蚵仔煎','蚵仔煎'),t('躺平閃避','趴咧閃'),t('貼地躲攻擊，彈起來震開對手','趴咧閃，彈起來共對手挵開')],
 [23,'大腸包小腸',t('翻滾衝撞','輾過去'),t('往前翻滾，能撞飛一整排對手','向頭前輾，一逝攏予你挵飛去')],
 [59,t('刈包','割包'),t('一口咬住','一喙咬牢'),t('靠近咬住一名對手，轉身甩出去','倚過去咬牢對手，斡身共對手擲出去')],
 [30,t('地瓜球','番薯球'),t('三連跳','跳三擺'),t('連跳三次，每次落地都震得更遠','連紲跳三擺，逐擺落地攏震較遠')],
 [51,t('芒果雪花冰','檨仔雪花冰'),t('瞬間冷凍','結冰矣'),t('凍住附近的對手，再衝上去撞','共邊仔的對手凍起來，閣衝過去挵')]
]
export const areas=[
 [t('辦桌轉盤','辦桌圓桌'),t('大圓桌會轉，最後 15 秒加速！','圓桌會踅，上尾 15 秒踅閣較緊！')],
 [t('三合院','大厝起'),t('遠處喇叭一響，閃開穿過前院的小黃','聽著叭叭聲，就愛閃過埕的計程車')],
 [t('公寓頂樓','公寓頂懸'),t('颱風說來就來，逆著風跑才不會掉下去','風颱講來就來，逆風走才袂跋落去')]
]
export const items=[
 [37,t('小黃','計程車'),t('叫車橫掃對手，自己也要閃','叫車來挵人，家己嘛愛閃')],
 [38,t('垃圾車','糞埽車'),t('聽到音樂快閃開，車會掃過整條路','聽著音樂緊閃，規條路攏共你掃過去')],
 [14,t('藍白拖','淺拖仔'),t('丟出去再飛回來，打兩次','擲出去閣飛轉來，挵兩擺')],
 [11,t('塑膠椅','椅頭仔'),t('先擋衝撞，兩秒後自動砸出去','先擋咧，兩秒了後擲出去')],
 [13,t('茄芷袋','加薦仔'),t('套住近處對手，讓對手動彈不得','共邊仔的對手套咧，予對手振動袂得')],
 [1,'電鍋',t('留在原地，兩秒後跳起來震飛附近對手','囥佇原位，兩秒了後跳起來震開邊仔的人')],
 [0,t('香菜','芫荽'),t('可能加速，也可能腿軟','有時仔走較緊，有時仔軟跤')],
 [136,t('筊杯','桮'),t('擲到聖筊得到護盾，笑筊沒事發生','跋著象桮有保護，笑桮就無代誌')],
 [17,t('安全帽','安全帽'),t('戴上就不怕撞，保護四秒','戴落去免驚挵，保護四秒鐘')],
 [16,t('機車','機車'),t('騎上去猛衝，別自己衝出場','騎咧衝，家己莫衝出去')]
]
export const controls=[
 ['WASD','Space','E','Q'],
 ['↑↓←→','Enter','/','.']
]
export const colors=['#006e73','#c63525','#6447ad','#a05707']
export function keyHelp(i){
  const k=controls[i]
  return '<div><b style="color:'+colors[i]+'">'+(i+1)+'P</b>　<kbd>'+k[0]+'</kbd> '+t('移動','徙位')+' <kbd>'+k[1]+'</kbd> '+t('衝撞','挵')+' <kbd>'+k[2]+'</kbd> '+t('絕招','絕招')+' <kbd>'+k[3]+'</kbd> '+t('道具','道具')+'</div>'
}
let ctx
export function unlock(){
  try{
    if(!ctx)ctx=new AudioContext()
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }catch{}
}
let master=true
export function setSound(on){master=on}
export function sound(notes,d=.085,type='sine',v=.063){
  if(!ctx||!master||ctx.state!=='running')return
  notes.forEach((n,i)=>{
    if(!n)return
    const now=ctx.currentTime+i*d
    const osc=ctx.createOscillator(),g=ctx.createGain()
    osc.type=type;osc.frequency.value=n
    g.gain.setValueAtTime(.001,now)
    g.gain.exponentialRampToValueAtTime(v,now+.008)
    g.gain.exponentialRampToValueAtTime(.0001,now+d+.055)
    osc.connect(g);g.connect(ctx.destination)
    osc.start(now);osc.stop(now+d+.07)
  })
}
