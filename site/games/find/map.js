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

// Interactive, independently framed game view of the original coast.bin.
// Geometry, IDs, hit buffer and shadow pass are based on the town viewer.

const M={"count":1376351,"idx":7646661,"fast":1883742,"blocks":[[0,0,125532,0,125532,0.0,0.0,-0.311,12.414,8.6165,0.759],[0,125532,86256,125532,86256,-3.3925,-3.8449,1.31,7.64,1.8321,1.1935],[0,211788,22812,211788,22812,7.3455,-3.64,1.2722,1.97,1.591,1.1732],[0,234600,83139,234600,83139,-0.0365,0.5332,2.1869,12.5135,8.0338,2.1004],[0,317739,127740,317739,127740,-0.1987,0.0962,1.7127,12.5707,6.4357,1.7281],[1,445479,68736,445479,14670,-6.8294,-2.8493,1.1883,0.3953,0.32,0.2713],[2,514215,103344,460149,26244,8.692,-4.3834,0.7795,0.4173,0.3466,0.5575],[3,617559,217452,486393,28392,6.0659,-4.3941,1.1055,0.2686,0.1838,0.3145],[4,835011,66840,514785,19626,6.827,-4.387,1.0227,0.3734,0.3208,0.2317],[5,901851,188124,534411,30834,7.5515,-4.3887,1.021,0.1968,0.2041,0.23],[6,1089975,106380,565245,20400,2.1575,-2.8406,1.3805,0.4424,0.2731,0.4635],[7,1196355,122364,585645,27708,-6.01,-2.85,1.0688,0.3418,0.3418,0.1518],[8,1318719,63912,613353,15366,-7.741,-2.7835,0.6285,0.344,0.3489,0.4985],[9,1382631,59052,628719,18762,-3.8857,-2.8665,1.2387,0.3462,0.3069,0.3217],[10,1441683,84360,647481,18192,-5.1662,-2.85,1.1687,0.4044,0.2772,0.2517],[11,1526043,35472,665673,11640,3.919,-4.919,0.4205,0.399,0.399,0.2905],[12,1561515,95016,677313,7470,-10.1976,2.4351,0.586,0.4915,0.2517,0.44],[13,1656531,137772,684783,16020,-0.088,-3.661,0.4645,0.3359,0.1751,0.3345],[14,1794303,116232,700803,18564,-5.9828,2.4451,0.2022,0.2059,0.2521,0.0562],[15,1910535,191814,719367,29139,-6.7148,2.8264,0.5765,0.4141,0.2431,0.4365],[16,2102349,204264,748506,28512,2.3932,2.8431,0.8353,0.9231,0.561,0.7053],[17,2306613,60852,777018,19680,3.3559,2.323,0.3313,0.2186,0.2165,0.1853],[18,2367465,147468,796698,52602,0.901,-3.683,0.443,0.3075,0.3038,0.313],[19,2514933,122940,849300,27234,6.9775,2.128,0.2383,0.1787,0.1793,0.0923],[20,2637873,107328,876534,21126,-5.2198,2.6556,0.357,0.322,0.3045,0.217],[21,2745201,76956,897660,16872,-3.432,-4.915,1.162,0.2424,0.2424,0.394],[22,2822157,86304,914532,34746,-6.86,-4.915,1.0088,0.3183,0.3183,0.2408],[23,2908461,64992,949278,14556,-2.7943,-4.8855,0.9622,0.381,0.2801,0.1942],[24,2973453,42960,963834,7596,2.1084,-4.9234,0.9651,0.3013,0.2861,0.1971],[25,3016413,112068,971430,28044,2.8197,-4.9007,0.9738,0.3415,0.2651,0.2058],[26,3128481,68316,999474,18792,-9.237,-5.092,0.8768,0.2457,0.1806,0.0738],[27,3196797,55032,1018266,21264,0.7197,-4.9027,0.9734,0.3417,0.195,0.2054],[28,3251829,27096,1039530,5334,3.4639,-2.5418,1.3555,0.1784,0.1195,0.4385],[29,3278925,49308,1044864,22491,-8.6747,-5.092,1.0003,0.2464,0.1871,0.1973],[30,3328233,57816,1067355,20412,-1.992,-4.915,1.1795,0.2463,0.1812,0.4115],[31,3386049,152760,1087767,24276,-5.842,4.518,2.3715,1.6907,1.3866,2.2415],[32,3538809,79356,1112043,19092,-2.566,4.022,1.2934,1.4295,1.2174,1.1634],[33,3618165,142404,1131135,35334,6.37,4.537,1.4206,2.9345,2.033,1.2906],[34,3760569,73272,1166469,18600,0.209,3.891,1.4875,1.1039,0.968,1.3575],[35,3833841,101688,1185069,40140,-9.8301,-3.1595,1.4858,1.5696,1.4175,1.3558],[36,3935529,121896,1225209,33984,-9.225,4.511,1.2404,1.8855,1.4427,1.1104],[37,4057425,204072,1259193,27216,-3.424,0.959,0.6178,1.0715,0.6334,0.6028],[38,4261497,222816,1286409,23160,9.263,0.928,0.695,1.3925,0.6799,0.679],[39,4484313,98424,1309569,15132,-7.9676,2.5825,0.8195,0.5103,0.4987,0.6735],[40,4582737,383196,1324701,52224,6.714,-0.535,0.6152,1.2035,0.6729,0.5992],[41,4965933,99744,1376925,16860,7.0835,-2.8715,1.1786,0.29,0.2271,0.1876],[42,5065677,100212,1393785,26778,6.0817,2.1517,0.578,0.3953,0.4888,0.433],[43,5165889,135984,1420563,15318,8.4296,-2.7821,0.9335,0.7083,0.4016,0.7115],[44,5301873,156606,1435881,21717,-0.908,-2.85,1.3725,0.333,0.333,0.4555],[45,5458479,151332,1457598,25086,-8.1217,-4.3028,0.589,0.3871,0.4068,0.459],[46,5609811,92760,1482684,20448,3.713,-2.85,1.2495,0.1364,0.1364,0.3325],[47,5702571,153804,1503132,14124,0.7761,-2.8494,0.9507,0.3682,0.2415,0.0337],[48,5856375,371028,1517256,50982,8.2052,2.1733,0.3137,0.3606,0.3961,0.1677],[49,6227403,252660,1568238,6438,6.1533,-2.8525,1.3702,0.5498,0.1754,0.3792],[50,6480063,106980,1574676,7476,-10.6801,-5.0963,0.8623,0.2873,0.2401,0.0593],[51,6587043,161604,1582152,70806,3.0512,-2.8524,1.1865,0.3281,0.3282,0.2695],[52,6748647,110976,1652958,36090,-6.183,-4.915,0.8528,0.3238,0.3238,0.0848],[53,6859623,199140,1689048,25992,-3.036,-2.85,1.1318,0.4089,0.268,0.2148],[54,7058763,22872,1715040,13350,-1.306,-4.915,1.19,0.3438,0.2107,0.422],[55,7081635,77280,1728390,27426,-5.487,-4.915,0.8712,0.3214,0.3214,0.1032],[56,7158915,108432,1755816,39006,-4.813,-4.915,0.9571,0.3288,0.3288,0.1891],[57,7267347,61968,1794822,9000,1.4167,-4.8967,0.8787,0.5005,0.2925,0.1107],[58,7329315,28764,1803822,12642,-0.0135,-2.8703,1.1912,0.3526,0.194,0.2742],[59,7358079,76584,1816464,22266,-2.2108,-2.8538,1.156,0.3196,0.2658,0.239],[60,7434663,66744,1838730,23694,-9.9581,-5.0916,0.986,0.3214,0.2647,0.183],[68,7501407,98220,1862424,12672,-0.7,7.575,1.4721,2.7485,0.8225,1.1501],[69,7599627,47034,1875096,8646,0.342,-7.2865,0.6532,1.7824,0.7617,0.9622]],"list":[{"id":1,"title":"綠寶電鍋","area":"早市","p":[-6.8294,-2.8493,1.1883],"size":0.7907,"a":0.146},{"id":2,"title":"涼風桌扇","area":"海風客廳","p":[8.692,-4.3834,0.7795],"size":1.115,"a":-0.452},{"id":3,"title":"小花熱水瓶","area":"海風客廳","p":[6.0659,-4.3941,1.1055],"size":0.629,"a":0.277},{"id":4,"title":"雙層便當盒","area":"海風客廳","p":[6.827,-4.387,1.0227],"size":0.7467,"a":-0.131},{"id":5,"title":"紅蓋醬瓜罐","area":"海風客廳","p":[7.5515,-4.3887,1.021],"size":0.46,"a":0.121},{"id":6,"title":"手搖剉冰機","area":"早市","p":[2.1575,-2.8406,1.3805],"size":0.927,"a":0.129},{"id":7,"title":"蒸籠小包子","area":"早市","p":[-6.01,-2.85,1.0688],"size":0.6837,"a":-0.144},{"id":8,"title":"瓦斯桶","area":"早市","p":[-7.741,-2.7835,0.6285],"size":0.997,"a":0.22},{"id":9,"title":"涼水壺與杯","area":"早市","p":[-3.8857,-2.8665,1.2387],"size":0.6923,"a":-0.175},{"id":10,"title":"湯鍋與湯杓","area":"早市","p":[-5.1662,-2.85,1.1687],"size":0.8088,"a":0.024},{"id":11,"title":"紅色塑膠凳","area":"海邊食堂","p":[3.919,-4.919,0.4205],"size":0.798,"a":0.298},{"id":12,"title":"紅綠郵筒","area":"木造車站","p":[-10.1976,2.4351,0.586],"size":0.9829,"a":0.14},{"id":13,"title":"茄芷袋","area":"早市","p":[-0.088,-3.661,0.4645],"size":0.6718,"a":-0.248},{"id":14,"title":"藍白拖","area":"公寓巷口","p":[-5.9828,2.4451,0.2022],"size":0.5042,"a":-0.294},{"id":15,"title":"放學雨衣與雨靴","area":"公寓巷口","p":[-6.7148,2.8264,0.5765],"size":0.873,"a":0.043},{"id":16,"title":"小綿羊機車","area":"公寓巷口","p":[2.3932,2.8431,0.8353],"size":1.8463,"a":0.348},{"id":17,"title":"半罩安全帽","area":"公寓巷口","p":[3.3559,2.323,0.3313],"size":0.4371,"a":-0.33},{"id":18,"title":"塑膠菜籃","area":"早市","p":[0.901,-3.683,0.443],"size":0.626,"a":0.294},{"id":19,"title":"螺旋蚊香","area":"三合院","p":[6.9775,2.128,0.2383],"size":0.3586,"a":-0.063},{"id":20,"title":"水瓢與臉盆","area":"公寓巷口","p":[-5.2198,2.6556,0.357],"size":0.644,"a":0.236},{"id":21,"title":"珍珠奶茶","area":"海邊食堂","p":[-3.432,-4.915,1.162],"size":0.788,"a":0.149},{"id":22,"title":"滷肉飯","area":"海邊食堂","p":[-6.86,-4.915,1.0088],"size":0.6365,"a":0.073},{"id":23,"title":"大腸包小腸","area":"海邊食堂","p":[-2.7943,-4.8855,0.9622],"size":0.7619,"a":-0.405},{"id":24,"title":"鳳梨酥","area":"海邊食堂","p":[2.1084,-4.9234,0.9651],"size":0.6027,"a":0.075},{"id":25,"title":"花生湯圓","area":"海邊食堂","p":[2.8197,-4.9007,0.9738],"size":0.683,"a":-0.227},{"id":26,"title":"草仔粿","area":"廟埕","p":[-9.237,-5.092,0.8768],"size":0.4915,"a":0.33},{"id":27,"title":"紅豆車輪餅","area":"海邊食堂","p":[0.7197,-4.9027,0.9734],"size":0.6833,"a":0.176},{"id":28,"title":"三色冰棒","area":"早市","p":[3.4639,-2.5418,1.3555],"size":0.877,"a":0.213},{"id":29,"title":"竹葉粽","area":"廟埕","p":[-8.6747,-5.092,1.0003],"size":0.4928,"a":-0.159},{"id":30,"title":"地瓜球","area":"海邊食堂","p":[-1.992,-4.915,1.1795],"size":0.823,"a":0.071},{"id":31,"title":"鐵窗花公寓","area":"公寓巷口","p":[-5.842,4.518,2.3715],"size":4.483,"a":0.0},{"id":32,"title":"巷口早餐店","area":"公寓巷口","p":[-2.566,4.022,1.2934],"size":2.859,"a":0.0},{"id":33,"title":"紅磚三合院","area":"三合院","p":[6.37,4.537,1.4206],"size":5.869,"a":0.0},{"id":34,"title":"霓虹檳榔攤","area":"公寓巷口","p":[0.209,3.891,1.4875],"size":2.715,"a":0.0},{"id":35,"title":"土地公小廟","area":"廟埕","p":[-9.8301,-3.1595,1.4858],"size":3.1392,"a":0.065},{"id":36,"title":"木造火車小站","area":"木造車站","p":[-9.225,4.511,1.2404],"size":3.771,"a":0.0},{"id":37,"title":"計程車小黃","area":"小鎮大街","p":[-3.424,0.959,0.6178],"size":2.143,"a":-1.5708},{"id":38,"title":"音樂垃圾車","area":"小鎮大街","p":[9.263,0.928,0.695],"size":2.785,"a":-1.5708},{"id":39,"title":"紅頂公用電話亭","area":"木造車站","p":[-7.9676,2.5825,0.8195],"size":1.347,"a":-0.219},{"id":40,"title":"載菜發財車","area":"小鎮大街","p":[6.714,-0.535,0.6152],"size":2.407,"a":1.5708},{"id":41,"title":"轉盤紅電話","area":"海風客廳","p":[7.0835,-2.8715,1.1786],"size":0.58,"a":-0.177},{"id":42,"title":"阿公的藤搖椅","area":"三合院","p":[6.0817,2.1517,0.578],"size":0.9777,"a":0.413},{"id":43,"title":"腳踏裁縫機","area":"海風客廳","p":[8.4296,-2.7821,0.9335],"size":1.423,"a":-0.152},{"id":44,"title":"水果磅秤","area":"早市","p":[-0.908,-2.85,1.3725],"size":0.911,"a":0.218},{"id":45,"title":"廟口保冷茶桶","area":"廟埕","p":[-8.1217,-4.3028,0.589],"size":0.918,"a":-0.24},{"id":46,"title":"彈珠汽水","area":"早市","p":[3.713,-2.85,1.2495],"size":0.665,"a":-0.168},{"id":47,"title":"木框算盤","area":"早市","p":[0.7761,-2.8494,0.9507],"size":0.7364,"a":-0.187},{"id":48,"title":"竹編斗笠","area":"三合院","p":[8.2052,2.1733,0.3137],"size":0.7921,"a":0.293},{"id":49,"title":"雙卡收錄音機","area":"海風客廳","p":[6.1533,-2.8525,1.3702],"size":1.0996,"a":0.037},{"id":50,"title":"紅包與金元寶","area":"廟埕","p":[-10.6801,-5.0963,0.8623],"size":0.5746,"a":0.2},{"id":51,"title":"芒果雪花冰","area":"早市","p":[3.0512,-2.8524,1.1865],"size":0.6564,"a":-0.073},{"id":52,"title":"蚵仔煎","area":"海邊食堂","p":[-6.183,-4.915,0.8528],"size":0.6476,"a":0.232},{"id":53,"title":"早餐店蛋餅","area":"早市","p":[-3.036,-2.85,1.1318],"size":0.8177,"a":0.071},{"id":54,"title":"夜市雞排","area":"海邊食堂","p":[-1.306,-4.915,1.19],"size":0.844,"a":-0.286},{"id":55,"title":"泡菜臭豆腐","area":"海邊食堂","p":[-5.487,-4.915,0.8712],"size":0.6428,"a":-0.174},{"id":56,"title":"紅燒牛肉麵","area":"海邊食堂","p":[-4.813,-4.915,0.9571],"size":0.6577,"a":0.032},{"id":57,"title":"番茄糖葫蘆","area":"海邊食堂","p":[1.4167,-4.8967,0.8787],"size":1.0009,"a":-0.337},{"id":58,"title":"黑珍珠蓮霧","area":"早市","p":[-0.0135,-2.8703,1.1912],"size":0.7051,"a":0.256},{"id":59,"title":"刈包","area":"早市","p":[-2.2108,-2.8538,1.156],"size":0.6393,"a":0.201},{"id":60,"title":"粉紅壽桃","area":"廟埕","p":[-9.9581,-5.0916,0.986],"size":0.6428,"a":-0.145},{"id":68,"title":"藍白區間車","area":"海線鐵路","p":[-0.7,7.575,1.4721],"size":5.497,"a":1.5708},{"id":69,"title":"港邊小漁船","area":"港邊","p":[0.342,-7.2865,0.6532],"size":3.5647,"a":-1.6798}]}, $=s=>document.getElementById(s), cv=$('map'), gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});
const pi=Math.PI,clamp=(a,l,h)=>Math.max(l,Math.min(h,a)),cos=Math.cos,sin=Math.sin;
let cam=[0,0,1,.25,.7,29],pan=false,ready=false,raf=0,matchID=0,phase=0,flight=null,w=1,h=1,dpr=1,full,fast,vao,light,main,picker,stopped=0,pending=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const objects=M.list;
const marker=$('marker')
let marked=null, active=false
function program(v,f){
 const p=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
 const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);gl.deleteShader(s)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 return {p,u:Object.fromEntries(Array.from({length:gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)},(_,i)=>{let k=gl.getActiveUniform(p,i).name;return [k,gl.getUniformLocation(p,k)]}))}
}
const lightCode=`
const vec3 sun=normalize(vec3(-.45,-.59,1.));
vec3 lit(vec3 p){
  vec3 a=normalize(cross(vec3(0.,0.,1.),sun)),b=cross(sun,a);
  return vec3(dot(p,a)/16.1,dot(p,b)/16.1,-dot(p,sun)/24.);
}`
const vertex=`
layout(location=0) in vec3 vertex;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 paint;
uniform float tide;uniform vec3 center,rx,ry,rz;uniform vec2 scale;
out vec3 n,world,vcol;flat out float id;
void main(){
 world=vertex/2048.;n=normal;id=paint.w;vcol=pow(paint.rgb/255.,vec3(2.2));
 vec3 p=world-center;
 // Move only the fishing boat, with the same coordinates in the pick pass.
 if(id==69. && tide!=0.){
   float a=.019*tide;
   mat2 roll=mat2(cos(a),sin(a),-sin(a),cos(a));
   vec2 keel=vec2(-7.2865,.12);
   p.yz += roll*(world.yz-keel)+keel-world.yz+vec2(0.,.048*tide);
   n.yz=roll*n.yz;
 }gl_Position=vec4(vec2(dot(rx,p),dot(ry,p))*scale,-dot(rz,p)/45.,1.);
}`
function initPrograms(){
 main=program(vertex,lightCode+`
 in vec3 n,world,vcol;flat in float id;out vec4 pixel;
 uniform vec3 rz;uniform highp sampler2DShadow shadowMap;uniform float phase,matchID;
 float shadow(vec3 N){

   vec3 pt=lit(world+N*.012)*.5+.5;
   pt.z-=.00017;
   vec2 offset=1.12/vec2(textureSize(shadowMap,0));
   vec2 ds=vec2(dFdx(pt.z),dFdy(pt.z));
   vec2 dx=dFdx(pt.xy),dy=dFdy(pt.xy);
   float det=dx.x*dy.y-dx.y*dy.x;
   vec2 slope=clamp((vec2(dy.y,-dy.x)*ds.x+vec2(-dx.y,dx.x)*ds.y)/max(abs(det),1e-13)*sign(det),vec2(-1.),vec2(1.));
   float value=0.;
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
     vec2 d=vec2(float(i),float(j))*offset;
     value+=texture(shadowMap,pt+vec3(d,dot(slope,d)));
   }
   return value/9.;
 }
 void main(){
   vec3 N=normalize(n);if(dot(N,rz)<0.)N=-N;
   float sh=shadow(N);
   float key=max(0.,dot(N,sun));
   float rim=max(0.,dot(N,normalize(vec3(.4,.8,.61))));
   float fill=max(0.,dot(N,normalize(vec3(.87,-.56,.35))));
   vec3 amb=mix(vec3(.39,.32,.28),vec3(.5,.54,.6),N.z*.5+.5);
   vec3 litColor=amb+.155*fill+.19*rim+vec3(.69,.602,.504)*key*sh;
   float spec=pow(max(0.,dot(N,normalize(sun+rz))),39.);
   vec3 c=vcol*litColor+vec3(.12,.112,.1)*spec*sh+.047*pow(max(0.,dot(N,normalize(vec3(.75,.53,.85)+rz))),20.);
   c+=.059*pow(1.-max(0.,dot(N,rz)),3.)*max(.0,N.z+.14);
   c*=.88+.12*sh;
   c=c-max(c-vec3(.89),vec3(0.))*.60;
   if(phase==1.)c=c*vec3(1.14,.77,.63)+vec3(.035,.012,.019);
   if(phase==2.){
     // Warm lamps and windows against cool moonlight; keep small pieces legible.
     float lamp=smoothstep(.31,.75,vcol.r)*smoothstep(.14,.49,vcol.g)*(1.-smoothstep(.17,.58,vcol.b));
     vec3 moon=c*vec3(.32,.44,.69)+vec3(.008,.012,.031);
     c=mix(moon,c+vec3(.36,.16,.015),lamp);
   }
   if(matchID>0. && id==matchID)c=mix(c,vec3(1.,.74,.07),.35)+vec3(.12,.08,.04);
   pixel=vec4(pow(clamp(c,.0,1.),vec3(1./2.2)),1.);
 }`)
 picker=program(vertex,'flat in float id;out vec4 pixel;void main(){pixel=vec4(id/255.,0.,0.,1.);}')
 light=program('layout(location=0) in vec3 vertex;'+lightCode+'void main(){gl_Position=vec4(lit(vertex/2048.),1.);}','void main(){}')
}
function gpuData(b){
 let offset=0
 function planes(S,T,num,k){
   let data=new T(num*k),bytes=new Uint8Array(data.buffer),stride=k*T.BYTES_PER_ELEMENT
   for(let i=0;i<stride;i++)for(let j=i;j<bytes.length;j+=stride)bytes[j]=b[offset++]
   return data
 }
 vao=gl.createVertexArray();gl.bindVertexArray(vao)
 function buf(data,target=gl.ARRAY_BUFFER){
   const u=gl.createBuffer();gl.bindBuffer(target,u);gl.bufferData(target,data,gl.STATIC_DRAW);return u
 }
 function attrib(i,T,size,type,unit=false){
   buf(planes(0,T,M.count,size));gl.vertexAttribPointer(i,size,type,unit,0,0);gl.enableVertexAttribArray(i)
 }
 attrib(0,Int16Array,3,gl.SHORT);attrib(1,Int8Array,3,gl.BYTE,true);attrib(2,Uint8Array,4,gl.UNSIGNED_BYTE)
 function triangles(n){
   const a=planes(0,Uint32Array,n,1)
   let j=0;for(let i=0;i<a.length;i++){const t=a[i];j+=(t>>>1)^-(t&1);if(j<0||j>=M.count)throw Error('index');a[i]=j}
   return buf(a,gl.ELEMENT_ARRAY_BUFFER)
 }
 full=triangles(M.idx);fast=triangles(M.fast)
 if(offset!==b.length)throw Error('data')
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.DITHER)
 const dim=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),2048)
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,dim,dim,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
 for(const [a,v] of [[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,v)
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('depth')
 gl.viewport(0,0,dim,dim);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(light.p)
 gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.05,1.4)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,full);gl.drawElements(gl.TRIANGLES,M.idx,gl.UNSIGNED_INT,0);gl.disable(gl.POLYGON_OFFSET_FILL)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f)
}

function frameVectors(){
 const [x,y,z,a,b,span]=cam
 return [[cos(a),sin(a),0],[-sin(a)*sin(b),cos(a)*sin(b),cos(b)],[sin(a)*cos(b),-cos(a)*cos(b),sin(b)]]
}
const tide=0
function render(quick=false,point){
 if(!ready)return

 const [rx,ry,rz]=frameVectors(),unit=cam[5]/w,W=cam[5]/2,H=h*unit/2,shader=point?picker:main,U=shader.u
 gl.useProgram(shader.p);gl.bindVertexArray(vao);gl.viewport(0,0,cv.width,cv.height)
 if(point){gl.enable(gl.SCISSOR_TEST);gl.scissor(...point)}
 gl.clearColor(0,0,0,0);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT)
 gl.uniform1f(U.tide,tide)
 gl.uniform3fv(U.center,cam.slice(0,3));gl.uniform3fv(U.rx,rx);gl.uniform3fv(U.ry,ry);gl.uniform3fv(U.rz,rz)
 gl.uniform2f(U.scale,1/W,1/H);if(!point){gl.uniform1i(U.shadowMap,0);gl.uniform1f(U.phase,phase);gl.uniform1f(U.matchID,matchID)}
 let prevBuf
 for(const [id,off,n,small,count,x,y,z,sx,sy,sz] of M.blocks){
  const dx=x-cam[0],dy=y-cam[1],dz=z-cam[2]
  if(Math.abs(dx*rx[0]+dy*rx[1])>W+sx*Math.abs(rx[0])+sy*Math.abs(rx[1])||Math.abs(dx*ry[0]+dy*ry[1]+dz*ry[2])>H+sx*Math.abs(ry[0])+sy*Math.abs(ry[1])+sz*ry[2])continue
  const low=quick&&Math.max(sx,sy,sz)/unit<150&&id!==matchID
  const target=low?fast:full
  if(prevBuf!==target){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,target);prevBuf=target}
  gl.drawElements(gl.TRIANGLES,low?count:n,gl.UNSIGNED_INT,(low?small:off)*4)
 }
 if(point){
  const px=new Uint8Array(point[2]*point[3]*4)
  gl.readPixels(...point,gl.RGBA,gl.UNSIGNED_BYTE,px)
  gl.disable(gl.SCISSOR_TEST)
  return px
 }
 placeMarker()
}
// The pick buffer uses the actual visible geometry. Enlarge hits on the coast,
// shelf or pavement by a few pixels without taking a hit from another object.
function pick(x,y,slop){
 const X=Math.round(x*cv.width/w),Y=cv.height-1-Math.round(y*cv.height/h)
 const r=Math.ceil(slop*dpr)
 const l=Math.max(0,X-r),b=Math.max(0,Y-r)
 const W=Math.min(cv.width,X+r+1)-l,H=Math.min(cv.height,Y+r+1)-b
 if(W<=0||H<=0)return 0
 const ids=render(false,[l,b,W,H])
 let hit=0,dist=r*r+1
 for(let i=0;i<W*H;i++){
   const id=ids[i*4]
   if(!id)continue
   const d=(i%W+l-X)**2+(Math.floor(i/W)+b-Y)**2
   if(d<dist){hit=id;dist=d}
 }
 // Restore the scissored screen area immediately in the same event.
 render(true)
 return hit
}
function schedule(quick=false){
 if(!ready)return
 if(quick){
   stopped=performance.now()+100; clearTimeout(pending)
   pending=setTimeout(()=>{stopped=0;schedule()},130)
 }
 if(!raf)raf=requestAnimationFrame(run)
}
function run(t){
 raf=0
 if(flight){
   const f=flight,u=clamp((t-f.t)/f.len,0,1),k=u*u*(3-2*u)
   cam=f.a.map((v,i)=>v+(f.b[i]-v)*k)
   if(u>=1)flight=null
 }
 render(!!flight||t<stopped)
 if(flight)schedule()
}
function fly(to,instant=false){
 flight=null
 to[3]=cam[3]+Math.atan2(sin(to[3]-cam[3]),cos(to[3]-cam[3]))
 if(instant||reduced){cam=to;schedule();return}
 flight={a:cam.slice(),b:to,t:performance.now(),len:480}
 schedule()
}
function span(x,y){return Math.max(x,y*w/h)}
// Frame district shortcuts inside the quiet space between the clue and the dock.
function framed(x,y){
 if(document.body.dataset.view==='menu')return span(x,y)
 const compact=w<=760||h>=w
 const reserved=h<=620&&w>=h?112:compact?(h<=740?258:345):295
 return Math.max(x*w/(w-(compact?0:112)),y*w/Math.max(120,h-reserved))
}
const views=[
 [0,0,1,.22,.81,30,21],
 [-8.9,4.15,1.36,.34,.46,8.7,6.3],
 [-2.25,3.88,1.55,.18,.5,12.85,7.5],
 [6.65,4.03,1.27,.3,.72,9.5,7.1],
 [1,.32,.61,.08,.94,23,6.1],
 [-9.74,-3.86,1.27,.36,.464,6.77,5.37],
 [-1.84,-3.21,1,.036,.36,13.45,5.9],
 [-1.55,-4.88,.9,.102,.98,13.85,6.2],
 [7.59,-3.45,1.21,.258,.48,6.38,4.78],
 [1.23,-6.87,.43,.35,.454,8.09,5.3]
]
let scene={region:0}
function resetView(instant=true){
 const {target,region}=scene
 if(target){
   const id=target.id
   let a=target.a+.32,b=.6
   if([14,19,25,47,50,52,53,55,56,57,60].includes(id))b=.95
   if([37,38,40,68,69].includes(id)){a=[40,68].includes(id)?.24:-.38;b=.88}
   if(target.area==='早市')b=.31
   if([42,43,49].includes(id))b=.51
   if([15,16].includes(id))a=.15
   if(id===33)b=.73
   const special={18:[-.65,1.32],28:[0,.27],44:[-.65,.27],47:[0,1.32],48:[-.65,1.32],59:[0,.87]}
   if(special[id])[a,b]=special[id]
   const side=target.size*(scene.close?2.3:target.size>2?3.1:4.4)
   const focus=target.p.slice()
   // Aim the first hint at the left sandal, not at the gap between the pair.
   if(id===14&&!scene.close)focus[0]-=.09
   fly([...focus,a,b,span(side,side*.92)],instant)
 }else{
   const [x,y,z,a,b,dx,dy]=views[region]
   fly([x,y,z,a,b,framed(dx,dy)],instant)
 }
}
export function go(region,instant=false){scene={region};resetView(instant)}
export function spotlight(target,close=false){scene={target,close};resetView(false)}
export function lightStage(value){phase=value;schedule()}
export function setActive(value){active=value;fingers.clear()}
export function highlight(target,found=false){
 marked=target;matchID=target?.id||0
 marker.classList.toggle('found',found)
 if(!target)marker.hidden=true
 schedule()
}
function placeMarker(){
 if(!marked)return
 if(flight){marker.hidden=true;return}
 const delta=marked.p.map((v,i)=>v-cam[i])
 const [rx,ry]=frameVectors(),s=w/cam[5]
 const project=v=>v.reduce((n,c,i)=>n+delta[i]*c,0)
 const x=w/2+project(rx)*s,y=h/2-project(ry)*s
 marker.hidden=x<0||x>w||y<0||y>h
 marker.style.left=x+'px';marker.style.top=y+'px'
 marker.style.width=clamp(marked.size*s*1.09,52,Math.min(w,h)*.54)+'px'
}
function resize(){
 if(!ready||!cv.clientWidth||!cv.clientHeight)return
 w=cv.clientWidth;h=cv.clientHeight
 dpr=Math.min(devicePixelRatio,1.8,2150/Math.max(w,h))
 cv.width=Math.max(1,Math.round(w*dpr));cv.height=Math.max(1,Math.round(h*dpr))
 resetView(true)
}
export async function boot(onSelect){
 if(!gl)throw Error('WebGL 2')
 const response=await fetch('/coast.bin')
 if(!response.ok)throw Error('HTTP '+response.status)
 const bytes=new Uint8Array(await response.arrayBuffer())
 const stream=bytes[0]===31&&bytes[1]===139?new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')):bytes
 initPrograms()
 gpuData(new Uint8Array(await new Response(stream).arrayBuffer()))
 if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL')
 ready=true
 choose=onSelect
 resize()
 new ResizeObserver(resize).observe(cv)
}
let choose
function move(dx,dy){
 const [r,u]=frameVectors()
 for(let j=0;j<3;j++)cam[j]=clamp(cam[j]+(-r[j]*dx+u[j]*dy)*cam[5]/w,[-14,-10,-1][j],[14,10,6][j])
}
function zoom(f,x=w/2,y=h/2){
 const old=cam[5];cam[5]=clamp(old*f,.62,span(38,27))
 const k=old/cam[5]-1
 move((w/2-x)*k,(h/2-y)*k)
}
function twist(dx,dy){
 cam[3]-=dx*.008;cam[4]=clamp(cam[4]+dy*.007,.09,pi/2)
}
function coords(e){
 const rect=cv.getBoundingClientRect()
 return [e.clientX-rect.left,e.clientY-rect.top]
}
const fingers=new Map()
let dragged=false,start,wasPan=false
function touch(){
 const a=[...fingers.values()],m=a[0],n=a[1]||a[0]
 return [(m[0]+n[0])/2,(m[1]+n[1])/2,Math.hypot(m[0]-n[0],m[1]-n[1])]
}
cv.oncontextmenu=e=>e.preventDefault()
cv.onpointerdown=e=>{
 if(!active)return
 e.preventDefault();flight=null;cv.setPointerCapture(e.pointerId)
 fingers.set(e.pointerId,coords(e))
 start=touch();dragged=fingers.size>1;wasPan=pan||e.shiftKey||e.button!==0
}
cv.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return
 const a=touch();fingers.set(e.pointerId,coords(e))
 const b=touch(),dx=b[0]-a[0],dy=b[1]-a[1]
 if(Math.hypot(b[0]-start[0],b[1]-start[1])>5)dragged=true
 if(!dragged)return
 if(fingers.size>1){move(dx,dy);if(b[2]>2&&a[2]>2)zoom(a[2]/b[2],b[0],b[1])}
 else if(wasPan)move(dx,dy)
 else twist(dx,dy)
 schedule(true)
}
cv.onpointerup=e=>{
 if(!fingers.delete(e.pointerId))return
 if(!dragged&&e.button===0&&ready&&active){
   const [x,y]=coords(e)
   choose(pick(x,y,e.pointerType==='touch'?14:6))
 }
 stopped=0;schedule()
}
cv.onpointercancel=cv.onlostpointercapture=e=>{fingers.delete(e.pointerId);schedule()}
cv.addEventListener('wheel',e=>{
 if(!active)return
 e.preventDefault();flight=null
 zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?.053:e.ctrlKey?.014:.0018),-.62,.62)),...coords(e))
 schedule(true)
},{passive:false})
for(const t of ['gesturestart','gesturechange','gestureend'])cv.addEventListener(t,e=>e.preventDefault())
$('plus').onclick=()=>{flight=null;zoom(.73);schedule()}
$('minus').onclick=()=>{flight=null;zoom(1.37);schedule()}
$('pan').onclick=()=>{pan=!pan;cv.classList.toggle('pan',pan);$('pan').setAttribute('aria-pressed',pan)}
$('over').onclick=()=>{const o=cam.slice();o[3]=0;o[4]=pi/2;fly(o)}
document.addEventListener('keydown',e=>{
 if(!active||e.ctrlKey||e.metaKey||e.altKey)return
 const k=e.key
 if(k==='Enter'&&e.target===cv){e.preventDefault();choose(pick(w/2,h/2,9));return}
 if(!['+','=','-','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return
 e.preventDefault();flight=null
 if(k==='+'||k==='=')zoom(.8)
 else if(k==='-')zoom(1.25)
 else{const dx=k==='ArrowLeft'?32:k==='ArrowRight'?-32:0,dy=k==='ArrowUp'?32:k==='ArrowDown'?-32:0
 if(e.shiftKey||pan)move(dx,dy);else twist(dx,dy)}
 schedule(true)
})
