import {play} from './plunger.mjs'
// Yours · 26. The falling question, in F. All starts and lengths are in pictures.
import {writeFileSync} from 'node:fs'
import * as D from './dsp.mjs'
import {SR,Bus,clamp,lerp} from './dsp.mjs'
import {quartet} from './instruments9.mjs'
import {TOTAL,FPS,cues,SHOTS} from '../animation/film.js'
const sec=TOTAL/FPS+2,mus=new Bus(sec),fx=new Bus(sec),rv=new Bus(sec),note=quartet(mus,rv)
D.seed(1221)
import {music} from './music.mjs'
import {action} from './action.mjs'
music(mus,rv)
const foleyCues=cues()
const wind=(f,d,v,lo,hi,pan=0)=>D.air(fx,f/24,d/24,u=>lerp(lo,hi,u),D.hump(.51),{v:v*.44,q:.88,pan})
for(const c of foleyCues){
  const t=c.F/24
  switch(c.name){
    case 'bonk':case 'donk':case 'doink':D.bonk(fx,t,{f:c.name==='doink'?274:412,v:.29});D.pop(fx,t,{f:240,v:.176,d:.114,up:.39});break
    case 'boing': if(c.F!==1242)D.boing(fx,t,138,{v:.063,d:.35,wob:9});break
    case 'clack':case 'pick':case 'pat':D.snap(fx,t,{v:c.name==='clack'?.096:.081,pan:.11});break
    case 'draw':case 'scribble':case 'scrape':{
      if(c.F<1824){D.nib(fx,t,c.d/24,{v:.054,soft:1,beats:4,pan:.17});break}
      // Preserve the two brush recordings and the random sequence of the rest of the score.
      const src=new Bus(2),frames=c.d>20?46:36
      D.nib(src,0,frames/24,{v:.033,soft:1,beats:4,pan:.17})
      const start=Math.round(t*SR), count=c.d*SR/24
      for(let i=0;i<count;i++){
        const j=Math.floor(i*Math.min(1,frames/c.d)), fade=clamp((count-i)/550)
        fx.l[start+i]+=src.l[j]*fade;fx.r[start+i]+=src.r[j]*fade
      }
      break
    }
    case 'twang':D.pluck(fx,t,c.F===997?41:50,{v:.061,dur:.47,damp:.35});break
    case 'snap':D.snap(fx,t,{v:c.F===997?.33:.132});break
    case 'hump':case 'pip':case 'bulge':case 'bloom':D.pop(fx,t,{v:c.name==='hump'?.028:.046,f:332+(c.n??1)*22,up:1.6,d:.064});break
    case 'slap':D.clap(fx,t,{v:.142});break
    case 'whip':case 'hop':case 'zip':wind(c.F-2,6,.153,620,3960);break
    case 'thud':case 'thump':D.kick(fx,t,{f:71,d:.178,v:c.F===1931?.071:.176});break
    case 'plop':D.pop(fx,t,{f:127,v:.37,d:.13,up:4.7});break
    case 'voim':D.boing(fx,t,95,{v:.131,d:.62,wob:11});break
    case 'round':D.nib(fx,t,.23,{v:.014,soft:1,beats:2});break
    case 'roar':wind(c.F,c.d,.148,284,490);break
  }
}
for(const args of [[0,20,.125,560,3460,u=>u*.64-.53],[20,35,.065,1760,450],[47,13,.154,1800,350],[235,13,.147,510,2300,u=>u*.5-.58],[347,19,.14,490,2300],[500,23,.129,417,2677],[598,21,.072,730,2010],[765,20,.171,470,2700],[784,29,.206,196,825],[940,53,.12,350,3320,u=>u*.87-.52],[997,8,.161,406,2130],[1001,31,.197,630,2115],[1189,11,.115,2425,454,u=>.11-.56*u],[1240,5,.246,650,3112],[1244,19,.16,390,1080],[1307,9,.259,2070,290,u=>.51-u*.96],[1341,15,.121,1540,320,u=>.6-.22*u],[1656,80,.095,310,1180],[1739,24,.209,343,2601],[1784,40,.125,2407,414,.37]])wind(...args)
// Paper, wire, wood. Spatial cues follow the action within the frame.
D.nib(fx,0,20/24,{v:.049,pan:u=>-.53+.64*u,soft:1,beats:18})
D.clink(fx,20/24,{v:.033,pan:.02,n:3,f:1556,d:.11})
D.sigh(fx,54/24,.179,{up:1,v:.08})
D.clink(fx,312/24,{v:.041,n:2,f:1670,d:.118})
for(const [i,f] of [328,335,340,344].entries())D.squeak(fx,f/24,.086,{v:.021+i*.007,f:630+i*103})
D.pluck(fx,348.9/24,55,{v:.193,dur:.3,damp:.36})
D.pop(fx,349/24,{v:.174,f:175,up:4.1,d:.127})
D.sigh(fx,350/24,.145,{v:.071,up:1,pan:-.15})
D.nib(fx,357/24,.14,{v:.167,soft:1})
for(let i=0;i<6;i++){
  const t=669+i*10.7
  wind(t,6,.091,910,269,.26-i*.06)
  D.pop(fx,t/24,{v:.063,pan:.26-i*.06,f:133+12*(i%2),up:1.48,d:.12})
}
for(const f of [679,697,715,733]){
  D.bonk(fx,f/24,{v:.081,f:210,pan:.17})
  D.snap(fx,(f+.52)/24,{v:.073,pan:.17})
}
// The rider and the piano trade short phrases. No spoken copy.
D.sigh(fx,882/24,.181,{v:.055,up:1})
for(const [f,s,pitch] of [
 [888,[['b',24],['ah',61],['d',30],['ih',68],['w',31],['ow',85]],[228,342,278,326,252]],
 [897,[['m',23],['ey',98],['k',31],['ax',55],['l',20],['ih',55]],[274,322,362,309,365]],
 [906,[['b',24],['ih',54],['d',19],['ae',59],['b',19],['ah',49],['w',30],['ow',92]],[358,265,316,280,233,212]]
]) D.speak(fx,f/24,{s,slow:.98,pitch},{v:0,close:.54,pan:-.04,breath:.68,rev:rv,send:.079})
D.sigh(fx,915/24,.156,{v:.06})
for(const f of [925,930,935])D.nib(fx,f/24,.14,{v:.089,pan:.25-(f-925)*.046})
for(const [i,f] of [974,979,983,987,990,993].entries())D.squeak(fx,f/24,.085,{v:.036+i*.007,f:505+97*i,pan:-.19+i*.093})
D.clap(fx,997/24,{v:.177});D.kick(fx,997/24,{f:62,v:.28,d:.13})
wind(997,5,.199,2280,280,u=>.31-.69*u)
D.sigh(fx,1024/24,.245,{v:.061,up:1})
for(const [i,f] of [1200,1210,1219,1235].entries()){
  D.nib(fx,(f-1)/24,.25,{v:.14,pan:-.49,soft:1})
  D.bonk(fx,f/24,{f:145+47*i,v:.112,pan:-.49})
}
D.squeak(fx,1237/24,.162,{v:.06,f:620,pan:-.29})
for(const [i,f] of [1253,1259,1266,1272,1278,1284,1290,1296].entries()){
  wind(f-1,3.7,i%2?.084:.115,340,1660,.24)
  if(i%2===0)D.wet(fx,f/24,.126,{v:.052,pan:.19,f0:521,f1:910})
}
D.nib(fx,1298/24,.342,{soft:1,v:.12,pan:.34,beats:17})
for(const [frame,v] of [[1370,.128],[1377,.076],[1838,.085],[1845,.05]])D.bonk(fx,frame/24,{v,f:285,pan:frame>1800?.35:-.16})
D.nib(fx,1429/24,.146,{v:.11,pan:-.37,soft:1,beats:2})
D.snap(fx,1308/24,{v:.29,pan:.55});D.clap(fx,1312/24,{v:.139})
wind(1314,9,.154,1210,362,-.39)
D.nib(fx,1324.85/24,.311,{v:.163,pan:-.45,soft:1})
D.bonk(fx,1328/24,{v:.16,f:157,pan:-.4});D.bonk(fx,1332/24,{v:.107,f:329,pan:-.31})
for(const [i,f] of [1719,1722,1725,1727,1729,1731,1732.6,1734,1735.3,1736.45].entries()){
  D.nib(fx,f/24,.061,{v:.098+i*.024,soft:1,pan:i%2?-.21:.21,beats:16})
  D.snap(fx,f/24,{v:.023+.006*i,pan:i%2?.21:-.21})
}
D.boom(fx,1740/24,{f:45,from:155,d:.48,dirt:.105,v:.233})
for(const d of [-1,1])wind(1740,9,.204,455,3590,u=>d*u*.75)
for(let i=0;i<11;i++)D.nib(fx,(1741+10*D.rnd())/24,.078,{v:.15,pan:D.rnd()*1.5-.75})
// Syllables during the two passes across the drawings. Leave air before the close-up.
for(const [f,s,pitch] of [
 [817,[['b',31],['ae',78],['d',24],['ow',112]],[244,335,306,271]],
 [825,[['m',36],['ih',72],['l',29],['ey',91]],[315,385,323,297]],
 [851,[['d',25],['ah',96],['w',26],['ih',73]],[295,351,291,313]],
 [859,[['b',30],['ow',86],['d',23],['ae',109]],[364,302,255,205]]
])D.speak(fx,f/24,{s,slow:1.08,pitch},{v:0,pan:.19,close:.53,breath:.68})
D.pluck(fx,983/24,49,{v:.096,dur:.26,damp:.32})
D.pluck(fx,990/24,61,{v:.103,dur:.15,damp:.42})
// Atmospheric entry. Soft buffeting under a pair of pencil trails.
D.air(fx,18/24,36/24,u=>185+430*u*u,u=>D.hump(.72)(u)*(.78+.14*Math.sin(27*u)+.08*Math.sin(61*u)),{v:.29,q:.72})
for(const side of [-1,1]){
  D.air(fx,20/24,32/24,u=>1260+1640*u+290*Math.sin(19*u+side),
    u=>D.hump(.68)(u)*(.75+.17*Math.sin(41*u+side)+.08*Math.sin(81*u)),{v:.077,q:.78,pan:.32*side})
  for(const f of [23,29,34,38,42,45,48]){
    const t=f+.77*side+D.rnd()*.49
    D.nib(fx,t/24,.058+.091*D.rnd(),{v:.053+.04*D.rnd(),soft:1,beats:3,pan:side*.31})
    D.air(fx,t/24,.026,()=>3250,D.hump(.17),{v:.028,q:.78,pan:.33*side})
  }
}
import {chatter} from '../animation/chat.js'
const {env,far}=action(fx,foleyCues)
for(const {at,s,pitch,v} of chatter){
  const pan=at<878?.13+.16*Math.cos((at-800)/8):at>=940?-.1:.08
  D.speak(fx,at/24,{s,pitch,slow:1},{v:0,close:at>=940?.25:.68,pan,breath:.63,rev:rv,send:at>=940?.26:.085})
  play(fx,at,pan,far)
  if(at===833||at===917){
    D.wet(fx,(at+2.6)/24,.121,{v:.106,f0:470,f1:208,pan})
    D.pop(fx,(at+5.5)/24,{v:.098,f:161,up:2.5,d:.054,pan})
  }
}
D.nib(fx,776.6/24,.298,{v:.19,pan:.13,beats:6})
D.slide(fx,777/24,.245,420,1092,{v:.066,pan:.09})
D.tom(fx,783/24,119,{v:.23,d:.129,pan:.13})
D.bonk(fx,784/24,{v:.146,f:203,pan:.18})
D.air(fx,786/24,.475,u=>705-480*u,D.hump(.21),{v:.271,pan:u=>.28-.65*u})
for(const f of [812,838,865,928])D.air(env,(f-3)/24,.47,u=>228+550*u,D.hump(.59),{v:.136,pan:u=>.43-.72*u})

const n=TOTAL*2000
for(const ch of ['l','r'])for(let i=0;i<n;i++)far[ch][i]+=.184*fx[ch][i]
const hall=D.room(far,{size:.88,decay:1.14,damp:.51}),room=D.room(rv,{size:1.17,decay:1.67,damp:.41})
const MB=new Bus(sec),FB=new Bus(sec),master=new Bus(sec)
const moves=[[0,-6],[20,-3],[55,0],[74,-1],[99,-3],[165,-1],[231,0],[250,0],[275,-3],[314,-2],[347,0],[357,-4],[403,-5],[429,-2],[480,-1],[505,0],[550,-3],[600,-1],[646,0],[700,0],[767,0],[937,0],[943,-4],[970,-3],[988,-1],[995,-4],[997,0],[1035,0],[1092,-3],[1148,-2],[1200,0],[1334,0],[1345,-4],[1356,0],[1394,-4],[1444,-3],[1535,-1],[1591,-3],[1630,-2],[1728,0],[1738,-4],[1740,0],[1763,-3],[1775,-6],[1818,-1],[1824,0],[1843,-2],[1914,-2],[1925,-1],[1956,-4]]
let idx=1
let det=0,lim=0,pk=0
for(let i=0;i<n;i++){
 const f=i/2000,fade=clamp((n-i)/19000)
 det=Math.max(.9996*det,Math.abs(fx.l[i]),Math.abs(fx.r[i]))
 const duck=1/(1+1.82*det)
 for(const ch of ['l','r']){
 MB[ch][i]=(mus[ch][i]+room[ch][i]*.86)*duck*1.03
 FB[ch][i]=(fx[ch][i]+env[ch][i]*1.18+far[ch][i]*.8+hall[ch][i]*.53)
 }
 const peak=Math.max(...['l','r'].map(c=>Math.abs(MB[c][i]+FB[c][i])))
 lim=Math.max(peak,lim*.99983)
 if(f>moves[idx][0])idx++
 const [a,b]=moves[idx-1],[x,y]=moves[idx]
 const gain=10**(lerp(b,y,(f-a)/(x-a))/20)*fade*Math.min(1,(.28/(lim+.00001))**.61)
 for(const c of ['l','r']){
 MB[c][i]*=gain;FB[c][i]*=gain
 master[c][i]=MB[c][i]+FB[c][i];pk=Math.max(pk,Math.abs(master[c][i]),Math.abs(MB[c][i]),Math.abs(FB[c][i]))
 }
}
console.log('peak',pk)
if(!Number.isFinite(pk))throw Error('invalid mix')
for(const [j,b] of [master,MB,FB].entries()){
 for(const c of ['l','r'])for(let i=0;i<n;i++)b[c][i]*=.84/pk
 writeFileSync(process.argv[2+j]||['mix21.wav','score21.wav','effects21.wav'][j],D.wav(b.l.slice(0,n),b.r.slice(0,n)))
}
