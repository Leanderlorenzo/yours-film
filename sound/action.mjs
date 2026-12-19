import {play} from './plunger.mjs'
import {execFileSync} from 'node:child_process'
import * as D from './dsp.mjs'
import {SR,Bus,clamp,lerp} from './dsp.mjs'
export function action(fx,events){
 const env=new Bus(84),far=new Bus(84),lib='/Library/Application Support/Logic/Alchemy Samples/'
 const src={}
 for(const [id,file] of Object.entries({stick:'Sound Effects/Foley/Small Wood Sticks',water:'Sound Effects/Natural/Water Drop/Droplets 02',surf:'Sound Effects/Ambience Nature/Crystal Clear Waves',bowl:'Drums/Unusual Drums/Water Bowl/Water Bowl 03A',tin:'Drums/Unusual Drums/Water Bowl/Water Bowl 08B'})){
 const buf=execFileSync('ffmpeg',['-v','error','-i',lib+file+'.wav','-ac','1','-ar','48000','-f','f32le','-'],{maxBuffer:10e6})
 src[id]=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4)
 }
 function cut(k,f,d,rate,v,pan,offset=0,to=pan,bus=fx){
  const a=src[k],start=offset*SR|0,N=Math.min(2000*d,(a.length-start-2)/Math.abs(rate))|0
  let peak=.001
  for(let i=0;i<N;i++)peak=Math.max(peak,Math.abs(a[start+Math.floor(i*Math.abs(rate))]))
  for(let i=0;i<N;i++){
   const x=start+(rate>0?i:N-i)*Math.abs(rate),j=x|0
   bus.add(Math.round(2000*f)+i,(a[j]+(x-j)*(a[j+1]-a[j]))*v/peak*Math.min(1,i/(rate<0?N*.65:80),(N-i)/(N*.32)),lerp(pan,to,i/N))
  }
 }
 const air=(f,d,a,b,v,p,q=p,bus=fx)=>D.air(bus,f/24,d/24,u=>lerp(a,b,u),D.hump(.56),{v:v*.72,q:.9,pan:u=>lerp(p,q,u)})
 const scratch=(f,d,v,p,q=p,beats=4)=>D.nib(fx,f/24,d/24,{v:v*.57,soft:1,beats,pan:u=>lerp(p,q,u)})
 const click=(f,v,p,r=1,d=5)=>cut('stick',f,d,r,v,p,.37+((f*37)%86)/10)
 const pop=(f,h,v,p,up=1.85,d=.086)=>D.pop(fx,f/24,{f:h,v,pan:p,up,d})
 const squeal=(f,h,v,p,d=.11)=>D.squeak(fx,f/24,d,{v,f:h,pan:p})
 const body=(f,h,v,p)=>{D.tom(fx,f/24,h,{v,d:.16,pan:p});scratch(f,3.6,v*.72,p,p-.07,3);click(f+.6,v*.55,p,.54)}
 const breath=(f,p,v=.097,d=.18,up=true)=>D.sigh(fx,f/24,d,{up,v,pan:p})
 const pull=(f,d,p,h=300)=>{for(let i=0;i<d-1;){const u=i/d;squeal(f+i,h*(1+u*.86),.033+.045*u,p,.061);click(f+i,.047+.046*u,p,.44+.53*u,2);i+=3.45-2.45*u}air(f,d,165,670,.117,p)}
 // Bed of distant air moving across paper. Perspective drops at the wide cuts.
 for(const [f,d,v] of [[0,60,.033],[62,289,.019],[355,146,.026],[504,260,.032],[770,168,.052],[940,52,.026],[998,35,.1],[1036,204,.018],[1243,89,.044],[1344,287,.022],[1632,109,.056],[1740,79,.047],[1828,125,.015]]){
 for(const s of [-1,1]){cut('surf',f,d,.35,v,s*.8,3+(f%11)+s,s*.69,env);air(f,d,260,600,v*.94,s*.76,s*.76,env)}
 }
 for(const {name,F:f} of events){
 const p=f<406?-.18:f<785?-.32:f<1048?.26:f<1242?-.32:f<1344?.27:.08
 switch(name){
 case 'bonk':case 'donk':case 'doink':body(f,97,.214,p);cut('tin',f,10,1.57,.109,p);D.boom(far,f/24,{v:.105,f:53,d:.26});break
 case 'clack':case 'pick':case 'pat':click(f,.134,p,1.1);cut('bowl',f,4,2,.042,p);break
 case 'dizzy':for(let j=0;j<3;j++)D.clink(far,(f+j*2.8)/24,{v:.044,f:1800+530*j,n:2,d:.2,pan:p+.3*Math.sin(j*3.8)});break
 case 'hump':scratch(f-1,6,.097,-.42+(f-102)*.014,-.36+(f-102)*.014,2);break
 case 'sprout':case 'bloom':case 'bloomS':cut('water',f,7,1.76,.089,p);scratch(f,7,.139,p,p+.12);break
 case 'gasp':case 'breath':case 'sigh':breath(f,p,.122,name==='breath'?.33:.18,name!=='sigh');break
 case 'heave':case 'situp':case 'nod':case 'turn':case 'look':case 'take':case 'rub':case 'shake':scratch(f-1,4,.075,p,p+.14,2);air(f-2,5,600,1400,.07,p);break
 case 'rise':case 'fly':case 'shoot':case 'fall':air(f-1,name==='shoot'?9:6,2740,210,.17,p,-p);break
 case 'tink':case 'ding':case 'meet':cut('bowl',f,13,1.75,.096,p);break
 case 'thud':case 'thump':case 'stomp':case 'step':body(f,name==='step'?190:114,name==='step'?.081:.161,p);break
 case 'crank':case 'creak':case 'strain':case 'stretch':pull(f,f===1229?10:7,p,270+f%260);break
 case 'rattle':case 'shiver':case 'sputter':cut('stick',f,7,.81,.125,p,2.7);break
 case 'wobble':case 'boing':case 'buck':cut('bowl',f,8,.75,.069,p);break
 case 'make':scratch(f-3,8,.18,.25,-.62,7);click(f,.157,-.29,.63,7);pop(f,128+f%240,.048,-.19,2.15);break
 case 'slam':air(f-2,4,2430,286,.24,.68,-.77);break
 case 'tick':click(f,.137,p,1.65);D.snap(fx,f/24,{v:.075,pan:p});break
 case 'clatter':cut('stick',f,8,.63,.141,p,4,-.66);break
 case 'ringwall':cut('tin',f,26,.51,.161,p);D.pluck(far,f/24,45,{v:.076,dur:1.28,damp:.48});break
 case 'skid':case 'squeak':scratch(f,4,.164,p,p+.06);squeal(f,464+f%210,.066,p);break
 case 'tock':click(f,.052,f%24?.56:-.56,1.14,3);break
 case 'round':air(f-1,6,1800,490,.066,.66,-.61);break
 }
 }
 // Cork under tension, rustle of petals, little intake at the phone.
 cut('surf',20,39,.68,.115,-.35,8,.19)
 D.boom(far,46/24,{v:.107,d:.49,from:84,f:41})
 cut('water',164,11,-1.28,.11,.27);D.pluck(fx,197/24,56,{v:.046,dur:.73})
 cut('water',199,14,.81,.129,-.41,0,.39);pull(221,16,-.23)
 pull(322,24,.04);cut('water',348,9,1.28,.18,.01)
 D.speak(fx,458/24,{s:[['d',26],['ah',102],['l',35],['ow',171]],slow:1.09,pitch:[235,316,352,278]},{v:0,pan:-.21})
 play(fx,458,-.21,far)
 pull(483,19,.12,440);scratch(503,14,.143,.03,.1,13)
 for(let i=0;i<3;i++)air(598+i*8,8,450,1830,.145,i%2?.68:-.55,i%2?-.54:.6)
 for(const f of [648,696]){cut('stick',f-6,14,.38,.214,.25,5);D.boom(far,f/24,{v:.206,d:.54,f:55});body(f,79,.153,.35)}
 cut('tin',668,6,1.28,.101,.11);click(679,.21,.13,.71);breath(683,.26,.078,.35,false)
 pull(751,15,-.31,363)
 // Exhaust has a low irregular motor, crackles, and a stereo slipstream. Cut to distance.
 for(const f of [783,785,786,997,1242,1308,1740])D.boom(far,f/24,{v:f<786?.08:.233,f:47,from:149,d:f===1740?.85:.34})
 for(const side of [-1,1])for(const [f,d,v] of [[786,154,.25],[940,54,.075]]){
 D.air(env,f/24,d/24,u=>99+44*u+23*Math.sin(15*u+side),u=>Math.min(1,u*65,(1-u)*22)*(.73+.14*Math.sin(304*u)+.13*Math.sin(212*u+side)),{v,pan:.41*side,q:.93})
 }
 for(let i=0;i<64;i++)click(786+i*2.35,.061*D.rnd(),-.32,.54,2)
 for(const f of [804,828,862,919,950,1002,1013])air(f-3,9,2600,310,.153,.68,-.68)
 cut('water',840,10,1.57,.141,.26,0,-.31)
 D.slide(far,849/24,.156,1701,2620,{v:.047,pan:-.32})
 cut('water',869,8,.85,.114,-.19);pull(970,25,.27,343)
 cut('stick',996.8,9,1.2,.28,.19,2,-.39);D.pluck(fx,997/24,35,{v:.112,damp:.33,dur:.54})
 // Rubber stretched over a glass wall. Separate finger contact from resistance.
 cut('water',1033,14,.52,.132,.39);squeal(1054,590,.08,.12,.51)
 for(const f of [1136,1142,1147,1152,1157,1181]){cut('water',f,4,1.26,.106,.02);pop(f,131,.106,.01,1.37)}
 for(const [i,f] of [1199,1208,1217,1222,1227,1232,1237].entries()){
 cut('stick',f,6,.51+.14*i,.147,-.58,1+i);squeal(f,254+84*i,.055,-.49)
 }
 cut('surf',1242,21,.85,.222,-.53,14,.57);cut('water',1244,24,.48,.17,.44)
 D.wet(fx,1244/24,.72,{v:.108,f0:250,f1:933,pan:.39})
 pull(1288,18,.36,309);cut('water',1308,18,.7,.18,.45,0,-.43)
 air(1337,17,580,2973,.175,-.4,.3)
 // Pencil circles, breathing against the knot, inward pull and release.
 for(let i=0;i<15;i++)scratch(1445+9*i,8,.071+.034*D.rnd(),.61*Math.sin(i),.53*Math.sin(i+1),4+i%4)
 for(const f of [1472,1576])breath(f,.18,.111,.22,false)
 cut('water',1632,15,-.88,.111,0);body(1632,167,.136,0)
 for(let f=1632;f<1737;){const u=(f-1632)/106,d=14-11*u
 air(f,d,230+610*u,1960,.066+.096*u,.67,-.67);scratch(f,d,.088+.07*u,-.37,.48,5);f+=d}
 cut('surf',1712,25,-.84,.27,.49,2,0);cut('water',1725,8,.7,.17,.09)
 for(let i=0;i<18;i++){const p=D.nz()*.85;click(1740+19*D.rnd(),.06+.109*D.rnd(),p,.6+1.27*D.rnd());pop(1741+10*D.rnd(),145+367*D.rnd(),.069,p)}
 cut('surf',1740,31,.65,.253,-.57,10,.6);D.slide(far,1740/24,.73,376,1720,{v:.047,pan:.22})
 air(1774,48,230,2700,.169,-.25,.24);click(1824,.259,.08,.66)
 for(const f of [1838,1844,1851,1858,1866,1873,1892,1900,1908,1914])scratch(f,5,.134,(f-1880)/105,(f-1876)/105,4)
 cut('water',1919,13,1.43,.092,.18)
 return {env,far}
}
