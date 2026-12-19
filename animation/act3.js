
import {flow,arcPose} from './engine/motion.js'
// III · The line catches. A close shot follows the rider. After hitting the wall he backs up,
// sets himself like a sprinter, and drives the phone through.
import { TAU, RAD, lerp, clamp, hash2, spline, polar, mix2, circle, cut, pointAt } from './engine/k.js'
import { phone, wallPath, bump, spike, shake, sum, ticks } from './engine/props.js'
import { drawer, dancer, skull, bone, eye, arrow, cross, star, head } from './engine/motifs.js'
import { cow, giraffe, house, mountains, sunflower, sunThing } from './engine/things.js'
import { FPS, E, kf, wob, ring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, wall, held, inset, G } from './boards.js'
import { st, P, put, pin, fig, ln, part, morph, shakeCam, speed, cue, legTo, armTo, tail, violet, vrod } from './kit.js'
import { worldAt, beatOf, scenery } from './act2.js'
import { rider, riderPo, turnPose, RIDE } from './rocketeer.js'
import { BASE, WY, lying, leftOf } from './side.js'

const knotW = (s, p, r) => { const c = Math.cos(r * RAD), sn = Math.sin(r * RAD); for (const d of [-9, 9]) ln(s, circle(p[0] + d * c, p[1] + d * sn, 13, 58, 14, 0, r), { sd: 15 + d, drift: .3 }) }
const ORD = ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'], HST = 3.7347, LEG = 3.45      // how high his hips are when he stands, and how long his legs are, in heads
export function addAct3({ shot }) {
  // A cut to a wide lens. The camera overtakes him, coasts to a stop at the violet and waits there for the break.
  const KW=40,GW=G-6,TAUT=42,PIN=16
  const path9=t=>[flow(t,[[-15,-2130,161],[1,173],[11,1455],[19,2603],[30,4377],[38,5878],[41,6490,188],[42,6677,181]]),
    flow(t,[[-15,-970,-32],[-5,-1673],[2,-1744],[9,-1519],[14,-885],[20,74],[23,171],[28,4],[36,-889],[41,-1228,-51],[42,-1278,-50]])]
  const XA=path9(PIN)[0]-409
  const ang9=t=>Math.atan2(path9(t+.55)[1]-path9(t-.55)[1],path9(t+.55)[0]-path9(t-.55)[0])/RAD
  const FLYP = (th, fl) => ({ face: 1, sp: [th, th], nk: th, hd: th - 24, aN: [th + 175 - fl * .4, th + 183 - fl * .6, th + 180], aF: [th + 186 + fl * .4, th + 178 + fl * .6, th + 180], lN: [th + 175 + fl * .6, th + 183 + fl, th + 180], lF: [th + 186 - fl * .6, th + 177 - fl, th + 180] })
  shot('tight',61,(s,st,frame)=>{
    // Camera travels through the dip a few pictures sooner. Track distance separately
    // from strain so the motor keeps working after the last visible slack disappears.
    const g=frame-57,f=frame<57?flow(frame,[[0,-15,1],[12,-2],[26,16],[35,29],[41,36],[44,38.3],[48,39.42],[52,40.04],[56,41,.19]]):42+g,
      z=.224,D=drawer(s,st),cam=flow(f,[[-15,-5460,183],[-5,-3510],[5,-1127],[14,0]]),floor=846
    const t=Math.min(f,TAUT),[X,Y]=path9(t),
      tight=flow(g,[[-31,0],[-26,.14],[-21,.56],[-17,.91],[-14,1]]),
      stretch=flow(g,[[-19,0],[-14,.21],[-11,.54],[-8,.37],[-4,.98],[-3,1.12],[-1,1.12]]),
      release=clamp((g+1)/3.35), twist=1-(1-release)**2, travel=Math.max(0,g),
      turn=sstep((f-13)/6)*(1-sstep((f-25)/6)),
      brace=flow(g,[[-19,0],[-14,.41],[-11,.83],[-8,.48],[-4,1.14],[-3,1.21],[-1,1.21]])
    inset(s,{y:floor-GW*z,z},()=>{
      const ax=Math.min(X-409,XA)-cam
      const oldScale=s.u;s.u*=.59;const area=.99
      const drawEnd=3020+ax-XA+cam
      if(drawEnd>10)worldAt(s,{x:XA-cam-3020*area,y:GW-G*area,sc:area,t:537+f,sky:0,
        born:id=>537+({house:-5,mount:2,cow:6,sunf:8,gir:10,danc:13}[id]??-5),
        age:x=>(drawEnd-x)/160,from:30,to:Math.max(1,drawEnd),vio:0,line:[40,Math.max(44,drawEnd)]})
      ln(s,[[-900,GW],[ax,GW]],{sd:87})
      if(f<7){
        const cx=-cam-2047
        cow(D,{x:cx-426,y:GW,s:1.31},145)
        sunflower(D,{x:cx-80,y:GW,s:1.33},198,{h:816,r:120,bend:61})
        for(let i=0;i<4;i++)dancer(D,{x:cx-918-i*238,y:GW-296-62*Math.abs(Math.sin(.32*f+i)),s:1.17},i%3,191+i)
      }
      const a=clamp((f-PIN+5)/6)
      if(a>0){
        const th=-19*Math.sin(a*Math.PI)+83*tight-129*twist-47*wob(travel,2.6,3)
        const C=vrod(XA-cam,GW,618*a,81*a,th,.58)
        D.streak(C.slice(0,13),'lav',{w:63*a,sd:69})
        violet(s,{C,r:81*a,turn:th,sd:84,leafAt:[.18,.43]})
      }
      for(let j=0;j<6;j++){
        const b=4*Math.floor(Math.min(t,41)/4)-4*j,age=f-b,p=path9(b)
        if(age<22&&b>=-15)D.knot([p[0]-cam-55,p[1]-age*5],(17+age*1.5)*clamp((22-age)/10),['graphite','orange'],{sd:600+b,n:3})
      }
      const kick=flow(g,[[-1,0,.145],[0,.224],[1,.546],[3,.92],[6,1.06]]),rot=ang9(t)+14*stretch-76*twist+10*travel,
        rx=X-cam-254*stretch-1960*kick, ry=Y+67*stretch+823*kick-27*travel,
        ship={x:rx,y:ry,r:rot,z:1.17,k:46,sqz:1+.64*stretch-1.14*twist+.59*sstep((g-.5)/3)}
      const pose={...RIDE,sp:[-72-24*turn-55*brace-rot*.9,-69-30*turn-73*brace-rot*.9],hd:-62-28*turn-11*brace-rot,nk:-65-26*turn-13*brace-rot*.7,
        aF:mixV([42,84,66],[21,48,51],sstep((f-10)/12)),aN:mixV(RIDE.aN,[180,196,192],brace),
        lN:[54+21*brace,107-42*brace,24],gaze:[.08-.47*turn,.12*turn],eyeR:1+.6*brace,mouth:0}
      const R=rider(s,{...ship,f:frame-15,fire:g<0?706+184*stretch:72*(1-twist),pose,he:g<0,lead:1,phoneSize:1.34,phoneAngle:-78+17*brace,
        adjust:po=>{
          const h=J_(st,po).hc
          armTo(po,'N',[h[0]+107-27*brace,h[1]+39+22*brace+5*Math.sin(f*.41)],null,{bend:1,max:1.55})
        }})
      const tl=R.at(0,34)
      let top=R.top
      if(g>=0){
        // His hips depart on the first drawing of the break, along the tangent. The motor recoils along the cord.
        const u=clamp((g+1)/2.35),th=-21+g*.7,
          origin=riderPo({...ship,x:path9(TAUT-1)[0]-cam-252,y:path9(TAUT-1)[1]+68,sqz:1.61,r:ang9(TAUT-1)+11,pose}).po
        const po={...mixPose({...origin,sp:[-48,-22],nk:-25,hd:-45,aN:[147,181,168],lN:[81,143,149]},FLYP(th,12),u),
          ...sq(st,1.2+.51*u,{th:2.42,sh:2.23}),x:origin.x+210+g*252,y:origin.y-81-g*84+2.4*g*g,k:55+1.45*g,sd:21,mouth:0,eyeR:1.48,order:ORD}
        const r=fig(s,po)
        top=held(s,st,r.J,'N',{size:1,turn:180}).top
        if(g>0)tail(s,r.J.toeN,th,Math.min(1536,366*g),{n:8,gap:17,sd:90,spread:.13})
      }
      knotW(s,tl,rot)
      if(g>=0)ln(s,spline([top,[top[0]-113,top[1]+41],[top[0]-219,top[1]+77+47*Math.sin(g)],[top[0]-325-39*g,top[1]+137+63*Math.cos(g*.71)]]),{sd:12})
      const pts=[],end=g<0?tl:[path9(TAUT-1)[0]-cam-292,path9(TAUT-1)[1]+64]
      for(let i=0;i<=96;i++){
        const u=i/96,bend=Math.sin(Math.PI*u),w=1-tight,delay=.31*f
        const x=lerp(ax,end[0],u)+bend*w*(332*Math.sin(7*u-delay)+149*Math.cos(5*u))
        const y=lerp(GW,end[1],u**(1+1.76*w))+w*bend*(527*Math.cos(11*u-delay)-240)
        const wave=flow(g,[[-16,0],[-13,38],[-9,12],[-5,21],[-2,0]])*
          Math.sin(u*6*Math.PI+g*1.13)*bend
        pts.push([x+.41*wave,Math.min(GW,y+wave)])
      }
      const ink=Q=>ln(s,Q,{sd:11,w:st.pen*(1.48+.44*tight),drift:.15})
      if(g<0)ink(pts)
      else for(const left of [true,false]){
        const start=left?[ax,GW]:tl,brk=pts[76],retract=1-(1-clamp((g+1)/7))**2
        ink(Array.from({length:66},(_,i)=>{
          const u=i/65,p=mix2(start,brk,u*(1-retract*.94)),amp=u*473*Math.sin(Math.PI*clamp((g+1)/7))
          return [p[0]+(left?-1:1)*amp*.44,p[1]+(left?1:-1)*Math.sin(u*12-g*.78)*amp+u*retract*(left?67:318)]
        }))
      }
      if(f>=PIN)D.knot([ax,GW],41,['lav','graphite','orange'],{sd:782,n:6})
      if(g>=-15&&g<0)for(const i of [32,62,76])for(const d of [-1,1]){
        const p=pts[i],a=68+90*(1+d)
        ln(s,[polar(p,a,50),polar(p,a,70+4*(g+15))],{sd:51+i+d,once:1})
      }
      // Two fibres pull loose at the future break, with a beat of stillness before rupture.
      if(g>=-9&&g<0){
        const m=pts[73],n=pts[79],v=flow(g,[[-9,0],[-5,.63],[-2,1]])
        for(const d of [-1,1]){
          const q=mix2(m,n,.5)
          ln(s,spline([m,[q[0]-31,q[1]+d*32*v],[q[0]+12,q[1]+d*35*v],n]),{w:st.pen*.93,sd:220+d,once:1})
        }
      }
      if(g>=0&&g<5)ticks(s,st,mix2([ax,GW],end,.76),70+60*g,368+98*g,13,{a0:-168,a1:166,sd:69,jit:.35})
      s.u=oldScale
    })
  })
  cue('tight',0,'roar',{d:TAUT+15,big:1}); cue('tight',38,'look',{d:7})
  cue('tight',26,'clack'); cue('tight',26,'tense',{d:31}); cue('tight',42,'gasp')
  for(let i=0;i<4;i++)cue('tight',15+TAUT-9+i*2,'tick',{n:i})
  cue('tight',15+TAUT,'twang',{big:1,tight:1});cue('tight',15+TAUT,'buck')
  cue('tight',15+TAUT,'snap');cue('tight',15+TAUT,'fling',{d:13,fast:1});cue('tight',15+TAUT+4,'clatter',{d:9})

  // 11b · and close: he, through the air, as fast as anything in this film goes, and long and thin with it. What goes past goes past as streaks.
  //       He sees the wall before we do
  // The full side silhouette and pencil echo from 8b. Action cut to the collision.
  shot('fly',31,(s,st,f)=>{
    const k=104,D=drawer(s,st),see=sstep((f-17)/3),th=flow(f,[[0,-13,1.3],[6,-4],[12,2],[21,-3],[26,-2],[30,-.5,.75]]),
      x0=flow(f,[[0,1107,39],[2,1145],[11,810],[17,766],[22,819],[26,788],[30,1044,114]]),
      y0=flow(f,[[0,527,-26],[3,478],[12,555],[20,578],[25,530],[30,543,5]]),KEYS=['pink','orange','sky','yellow','lav','ochre','red']
    for(let i=0;i<35;i++){
      const x=2300-((f*(291+153*hash2(i,7))+i*1193)%3820),
        y=14+1040*hash2(i,73), l=380+1060*hash2(i,79)
      if(Math.abs(y-y0)<(f<7?224:139)&&x<x0+7*k&&x+l>x0-9*k)continue
      const q=[[x,y],[x+l*.55,y-4*hash2(i,4)],[x+l,y+1]]
      if(i<10)D.streak(q,KEYS[i%7],{w:14+31*hash2(i,17),sd:27+i})
      else ln(s,q,{sd:600+i,drift:.2,once:1,w:st.pen*(.4+.7*hash2(i,9))})
    }
    const curl=flow(f,[[0,.88],[8,0],[14,-.31],[20,.32],[25,-.42],[30,0]]), stiff=sstep((f-26)/4)
    const pose={...FLYP(th,4*curl),sp:[th+6*curl,th-4*curl],hd:th-19-13*see+17*stiff,
      lN:[th+176,th+179+14*curl,th+183+23*curl],lF:[th+186,th+184-12*curl,th+182-14*curl],
      ...sq(st,1.64+.14*stiff+.08*curl,{th:2.63,sh:2.55,head:1.22+.12*see,headW:.74}),gaze:[.12,.02],mouth:0,eyeR:1.23+.6*see,order:ORD}
    fig(s,{...pose,ghost:1,x:x0-3.4*k-20*Math.sin(f*.57),y:y0+9*Math.cos(f*.76),k,sd:25})
    const r=fig(s,{...pose,x:x0,y:y0,k,sd:21}),top=held(s,st,r.J,'N',{size:1,turn:180}).top
    tail(s,[r.J.toeN[0]-40,r.J.toeN[1]],th,900,{n:9,gap:26,sd:90,spread:.1,w:1.1})
    ln(s,spline([top,[top[0]-260,top[1]+40+30*Math.sin(f*.53)],[top[0]-620,top[1]-20+40*Math.sin(f*.51+1)],[top[0]-1000,top[1]+30+40*Math.sin(f*.54+2)],[-200,top[1]+60]],false,8),{sd:12})
    if(see>0&&f<24)ticks(s,st,r.J.hc,.84*k,(1.04+see*.36)*k,3,{a0:-56,a1:-7,sd:70})
  })
  cue('fly', 0, 'fling', { d: 25, fast: 1, close: 1 }); cue('fly', 14, 'gasp')

  // 11c · First frame on contact. Head first, flat on to it like something thrown at a window: he stays, sticking out of it, and twangs.
  //       Then he hangs, slides down it, and comes off it like a tree
  const WXW = 6000, IMP = 0, DROOP = IMP + 13, SLIDE = IMP + 22, STOOD = IMP + 30, FALL = IMP + 32, THUD = IMP + 44, YI = 446, CAMW = WXW - 1500
  const headW = f => { const u = clamp((6+f)/6); return [lerp(WXW - 820, WXW - .3 * KW, u), YI - 70 * (1 - u) ** 2] }, tanW = f => { const a = headW(f - .5), b = headW(f + .5); return Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD }
  const flyW = f => { const th = tanW(Math.min(f, IMP - .5)); return pin({ ...FLYP(th, 7 * Math.sin(f * 1.9)), ...sq(st, 1.6, { th: 1.75 * 1.35, sh: 1.7 * 1.35 }), gaze: [.1, 0], mouth: 0, eyeR: 1.6, order: ORD }, headW(f), KW, 21) }
  // on the wall: his head is where it hit, and everything else hangs on that
  const TH1 = tanW(IMP - .5), YS = GW - 7.185 * KW, HN = [WXW - 3, YI - 1.9 * KW], HF = [WXW - 3, YI + 1.5 * KW], F0 = [WXW - 10, GW]
  const contactW=(f,y)=>{
    const g=f-IMP
    if(f>=FALL)return 0
    return bump(YI,g<2?76:54*Math.exp(-g/9)+18*wob(g-2,4,3),166)(y)+shake(YI+g*8,12*Math.exp(-g/9),150,330)(y)
  }
  const stuckW = f => { const g = f - IMP, k = KW; let po, hc, hn = HN, hf = HF, stick = 1
    if (f < DROOP) { const q = kf(g, [[0, 1.3], [1, .82, 'lin'], [3, .42, 'out'], [6, 1.24, 'outX'], [9, .95, 'io'], [12, 1, 'io']]), hq = kf(g, [[0, .78], [2, .46, 'out'], [6, .66, 'io'], [13, .74, 'io']]), fold = kf(g, [[0, 0], [1, .35, 'lin'], [3, 1, 'out'], [6, -.12, 'outX'], [9, .04, 'io'], [12, 0, 'io']])
      const tw=t=>t<3?TH1*(1-t/3):19*wob(t-3,3.65,5.8), th = tw(g), thL = tw(Math.max(0, g - 1.2)) * 1.2, thS = tw(Math.max(0, g - 2.4)) * 1.4, lq = lerp(1, .66, clamp(fold))
      po = { face: 1, sp: [th, th * .6], nk: th * .3, hd: 0, aN: [th+150,th+181,th+174], aF: [th+203,th+186,th+180], lN: [180 + thL - 72 * fold, 180 + thS + 84 * fold, 180 + thS], lF: [180 + thL + 62 * fold, 180 + thS - 74 * fold, 180 + thS], ...sq(st, q, { head: hq, headW: .9 / Math.sqrt(hq), th: 1.75 * lq, sh: 1.7 * lq }) }
      hc = [WXW - (.5 * hq * k + 1), YI + 5 * sstep(g / 12)]; stick = kf(g, [[0, 0], [2, 1, 'outX']]) }
    else if (f < SLIDE) { const d = (f - DROOP) / 8, dr = t => -90 * clamp(t)**2.3, w = E.io(clamp(d)), bo = f >= SLIDE - 1 ? 14 * Math.exp(-(f - SLIDE + 1) / 2) : 0, hq = lerp(.74, 1.32, w), hw = lerp(.9 / Math.sqrt(.74), .48, w), hd = -90 * w
      po = { face: 1, sp: [dr(d + .05), dr(d)], nk: dr(d), hd, aN: [-40, -80, -90], aF: [40, 80, 90], lN: [180 + dr(d - .1) + bo, 180 + dr(d - .22) + bo * 1.6, lerp(180, 40, w)], lF: [184 + dr(d - .14) + bo, 178 + dr(d - .28) + bo * 1.4, lerp(180, 50, w)], ...sq(st, 1 + .07 * Math.sin(Math.PI * clamp(d)), { head: hq, headW: hw }) }
      hc = [WXW - .5 * k * Math.hypot(hq * Math.cos(hd * RAD), hw * Math.sin(hd * RAD)) - 1, YI + 5] }
    else if (f < FALL) { const t = (f - SLIDE) / (STOOD - SLIDE), e = clamp(t)**2.42, l = f - STOOD, dip = l >= 0 ? Math.sin(Math.PI * clamp(l / 3)) : 0
      po = { face: 1, sp: [-90, -90], nk: -90, hd: -90, aN: [-58, -84, -88], aF: [-112, -96, -90], lN: [90, 90, l >= 0 ? 0 : 40], lF: [92, 90, l >= 0 ? 0 : 50], ...sq(st, 1 - .12 * dip, { head: lerp(1.32, 1.62, Math.sin(Math.PI * clamp(t))), headW: .48 }) }
      hc = [WXW - .24 * k - 1, lerp(YI + 5, YS, e) + 12 * dip]; hn = [HN[0], lerp(HN[1], hc[1] - 2.3 * k, sstep((t - .3) / .7))]; hf = [HF[0], lerp(HF[1], hc[1] - 1.5 * k, sstep((t - .15) / .85))] }
    else { const th = f < THUD ? flow(f,[[FALL,0],[FALL+4,8],[FALL+8,32],[THUD,90,18]]) : 90 - 7 * Math.sin(Math.PI * clamp((f - THUD) / 4)), HW = HST * k, flop = f >= THUD ? E.bo(clamp((f - THUD) / 9)) : 0, un = sstep(th / 30), aN = lerp(-58 - th, -174, flop), aF = lerp(-112 + 30 * sstep((th - 50) / 40) - th, -184, flop)
      // his hands were on the wall when he began to go over: they come off it, they do not jump off it; and the dip he stood up with runs out
      const dipF = Math.sin(Math.PI * clamp((f - STOOD) / 3)), q = { face: 1, sp: [-90 - th, -90 - th], nk: -90 - th, hd: -90 - th + (f >= THUD ? 10 * wob(f - THUD, 3, 5) : 0), aN: [aN, aN - 26 * (1 - flop), aN - 30 * (1 - flop)], aF: [aF, aF + 16 * (1 - flop), aF + 22 * (1 - flop)], lN: [90 - th, 90 - th, -th - 10], lF: [94 - th, 92 - th, -th - 16], ...sq(st, 1 - .12 * dipF, { head: lerp(1.32, 1, un), headW: lerp(.48, .8, un) }), blink: 1, x: F0[0] - Math.sin(th * RAD) * HW, y: GW - Math.cos(th * RAD) * HW - .55 * k * sstep(th / 90), k, sd: 21, order: ORD }
      if (f < FALL + 6) { const w = sstep((f - FALL) / 6), free = { N: q.aN, F: q.aF }, hcE = [WXW - .24 * k - 1, YS + 12 * dipF]; armTo(q, 'N', [HN[0], hcE[1] - 2.3 * k], -90, { max: 2.4 }); armTo(q, 'F', [HF[0], hcE[1] - 1.5 * k], -90, { max: 2.4 }); q.aN = mixV(q.aN, free.N, w); q.aF = mixV(q.aF, free.F, w); delete q.lenN; delete q.lenF }
      return q }
        hc[0]+=contactW(f,hc[1])-6*(1-sstep(g/5));hn=[WXW-5+contactW(f,hn[1]),hn[1]];hf=[WXW-5+contactW(f,hf[1]),hf[1]]
    const p = pin({ ...po, order: ORD, eyes: g < 16 ? 'none' : undefined, blink: g >= 16 ? 1 : 0 }, hc, k, 21), a0 = { N: p.aN, F: p.aF }
    armTo(p, 'N', hn, -90, { max: 2.4 }); armTo(p, 'F', hf, f < SLIDE ? 90 : -90, { max: 2.4 }); if (stick < 1) { p.aN = mixV(a0.N, p.aN, stick); p.aF = mixV(a0.F, p.aF, stick); delete p.lenN; delete p.lenF }
    return p }
  const PH0=J_(st,stuckW(IMP)).haN
  shot('wall', 60, (s, st, f) => inset(s, { x:flow(f,[[0,-270],[11,-310],[22,-370],[33,-429],[43,-748],[50,-923],[59,-915]]), y:flow(f,[[0,-32],[15,-72],[27,-196],[44,-251],[50,-240]]), z: 1.25 }, () => { const cam = CAMW, k = KW, wx = WXW - cam, g = f - IMP
    // ---- he
    const po = f < IMP ? flyW(f) : stuckW(f); po.x -= cam; const r = fig(s, po), hc = r.J.hc; let top = null
    if (f < IMP) { top = held(s, st, r.J, 'N', { size: 1.0, turn: 180 }).top; tail(s, [r.J.toeN[0] - 20, r.J.toeN[1]], tanW(f), 460, { n: 7, gap: 13, sd: 90, spread: .12 }) }
    // ---- the wall: it gives where his head is, and rings; and once more where the rest of him arrives
    wall(s,st,wallPath(1080,wx,y=>contactW(f,y)),{sd:30})
    if (g >= 0 && g < 12) ticks(s, st, [wx + 56, YI], 70 + g * 6, 124 + g * 9, 6, { a0: -56, a1: 56, sd: 31 })
    if (g >= 0 && g < 16) for (const [i, [du, dv]] of [[-1.9, -2.2], [-2.7, -1.5]].entries()) { const q = g / 16, o = q < .3 ? E.out(q / .3) : 1 - E.in((q - .3) / .7), e = [hc[0] + du * k * o, hc[1] + dv * k * o]; st.dot(s, e[0], e[1], k * .075); if (q < .4) ln(s, [[e[0] + k * .16, e[1] + k * .24], [e[0] + k * .3, e[1] + k * .48]], { sd: 70 + i, drift: .2, once: 1 }) }
    if (f >= SLIDE && f < FALL) for (const [i, dx] of [9, 24].entries()) ln(s, [[wx - dx, YI - 30 + i * 50], [wx - dx - 2, Math.max(YI + 10, hc[1] - 60 - i * 26)]], { sd: 76 + i, drift: .5, w: st.pen * .6 })
    if (f >= STOOD && f < STOOD + 4) for (const d of [-1, 1]) ln(s, [[wx - 40 + d * 40 - (d < 0 ? 40 : 0), GW - 4], [wx - 40 + d * 66 - (d < 0 ? 40 : 0), GW - 14]], { sd: 80 + d, drift: .2, once: 1 })
    if (f >= THUD && f < THUD + 5) { for (const d of [-1, 1]) for (let i = 0; i < 2; i++) ln(s, [[hc[0] + d * (130 + i * 40), GW - 4], [hc[0] + d * (176 + i * 46), GW - 12 - i * 8]], { sd: 84 + d + i * 3, drift: .2, once: 1 }) }
    // ---- the phone: with him until then; it hits the wall a moment after he does, and goes up and away (it comes down in the next picture)
    if (g >= 0) { const t = (g - 3) / 30, px = g < 3 ? lerp(PH0[0], WXW - 34 + contactW(3,YI-100), g / 3) - cam : wx - 34 + contactW(3,YI-100)*Math.exp(-t*15) - 200 * t, py = g < 3 ? lerp(PH0[1], YI - 100, g / 3)-Math.sin(g*Math.PI/3)*59 : YI - 100 - 1500 * t + 600 * t * t; if (py > -120) phone(s, st, { x: px, y: py, a: g < 3 ? -6-g*47 : -148 - 700 * t, h: 44+20*sstep(g/3), sd: 3 }); if (g >= 3 && g < 9) ticks(s, st, [wx - 30, YI - 100], 40, 60 + (g - 3) * 5, 4, { a0: 110, a1: 250, sd: 51 }) }
    // ---- the line: behind him while he flies; then it runs up behind him in folds, and lies down
    if (g < 0) { const Q = [top]; for (let j = 1; j <= 7; j++) { const h = headW(f - j * .7); Q.push([h[0] - cam - 3.6 * k - j * 30, h[1] + 30 + 18 * Math.sin(j * .9 - f * .8)]) } Q.push([-120, YI + 170]); ln(s, spline(Q, false, 5), { sd: 11 }) }
    else if (g < 26) { const e2 = [60, GW - 8], amp = (1 - .6 * prog(g, 2, 14, 'out')) * (1 - sstep((g - 10) / 16)), P1 = [lerp(PH0[0]-cam-41,wx-170,sstep(g/4)), lerp(PH0[1]+18,GW-10,sstep((g-1)/20))], Z = [e2]; for (let i = 1; i <= 26; i++) { const q = (i / 26) ** .62, c = mix2(e2, P1, q), a = (10 + 30 * q) * amp; Z.push([c[0] + (i % 2 ? -a * .7 : a * .7), c[1] + (i % 2 ? a : -a)]) } ln(s, spline(Z, false, 5), { sd: 11 }) }
    else ln(s, [[60, GW - 8], [wx - 320, GW - 8], [wx - 170, GW - 10]], { sd: 11 }) }),
  { cam: f => ({x:960+41*wob(f,3.3,9),y:540+24*wob(f-THUD,3.2,8),z:1}) })
  cue('wall', 0, 'fling', { d: IMP, fast: 1 }); cue('wall', IMP, 'doink', { big: 1 }); cue('wall', IMP + 1, 'ringwall', { d: 22 }); cue('wall', IMP + 3, 'clack', { v: .6 }); cue('wall', IMP + 3, 'twang', { d: 10 }); cue('wall', DROOP, 'creak', { d: 8 }); cue('wall', SLIDE - 1, 'slap'); cue('wall', SLIDE, 'squeak', { d: STOOD - SLIDE }); cue('wall', STOOD, 'step'); cue('wall', FALL, 'creak', { d: 12 }); cue('wall', THUD, 'thud', { big: 1 })

  // 12 · both sides, and from here on the wall is in the middle of the picture and stays there. On his: he, flat on his back, and everything he made.
  // The jumper plants his feet. His weight goes back, then his shoulders come over his knee.
  const KS = 34, WS = 960, HS = HST * KS, FX = WS - 17, LY = [FX - LEG * KS - 5, BASE - .55 * KS], PHS = [LY[0] - LEG * KS - 2.6 * KS, BASE - 12], XJ0 = WS - 5.1 * KS, CR = 92, OFF = 96, LAND = 108, HOLD = 132, GOW = 150, YC = 600, WX0 = 430 - 3000 * .56, OX = 1500, WEDGE = 400, XP0 = WS - 34 - 6.6 * KS, YP0 = YC + 26
  // Three transfers of weight. The grip, the clowns, the long neck and the stems travel on separate arcs.
  const loadW=f=>flow(f,[[107,0],[108,.023],[111,.41],[116,.275],[120,.62],[125,.535],[129,.764],[133,.728],[142,.952],[147,1],[149,.985],[150,.698],[151,.064,-.38]])
  const xbW=f=>450-225*loadW(f)
  const JA = { face: 1, sp: [-90, -88], nk: -86, hd: -82, aN: [30, -30, -40], aF: [70, 30, 20], lN: [86, 92, 0], lF: [96, 90, 0], gaze: [.08, 0] }, JC = { ...JA, sp: [-60, -38], nk: -32, hd: -38, aN: [118, 150, 150], aF: [140, 170, 170] }
  const JT = { ...JA, sp: [-106, -114], nk: -106, hd: -94, aN: [-30, -52, -60], aF: [-8, -30, -40], lN: [18, 118, 30], lF: [44, 132, 40], mouth: 'O' }, JL = { ...JA, sp: [-64, -46], nk: -44, hd: -50, aN: [40, -10, -20], aF: [150, 120, 110], mouth: 'o' }
  const crowd=(s,f)=>{
    const force=loadW(f),unwind=sstep((f-149)/2),
      delay=d=>lerp(loadW(f-d),force,unwind),
      neck=delay(2),flowers=delay(3.4),cottage=delay(5.8),
      human=[delay(1.3),force,delay(.58)],
      hop=[0,1,2].map(i=>{
        const stride=(a,d,h)=>{const u=clamp((f-a)/d);return 4*h*u*(1-u)}
        return stride(108+i,7+i,36+i*15)+stride(118+i,6,24+i*18)
            + (i===2?79*sstep((f-125)/7)*(1-unwind):0) +unwind*(42+i*16)
      }),
      spring=.78*wob(f-111,2.2,4)+.74*wob(f-120,2.5,4)+.57*wob(f-129,2.3,4)+.84*sstep((f-149)/2),
      lift=sstep((f-110)/8)*(1-sstep((f-139)/10)), jump=clamp((f-149)/2)
    // Extend paper and ground past the close framing. Feet stay round and planted throughout.
    const x=WX0+202*jump**2.3
    worldAt(s,{x,y:WY(.56),sc:.56,t:600+f,sky:1,line:[44,(WS-x)/.56],fold:{force,neck,flowers,spring,lift,cottage,human,hop,village:true,kick:unwind}})
    if(force>.12){
      const D=drawer(s,st),p=force,X=xbW(f)-62
      for(let j=0;j<3;j++){
        const a=j*18, b=[[-660,BASE-60-a],[-390,BASE-49-a],[X-243,BASE-45-a],[X-169,BASE-89-a],[X-182,BASE-141-a],[X-111,BASE-149-a],[X-93,BASE-102-a],[X-32,BASE-91-a],[X,BASE-132-a]]
        D.streak(spline(b),['orange','pink','lav'][j],{sd:832+j,w:(13+j*4)*p})
      }
    }
  }
  // Compress against the phone. He rides the membrane once it has caught him.
  const reach=(s,tip,y,u,go,phase)=>{
    // Hips swing a little, heels much more. Each foot trails its own knee by two pictures.
    const smear=clamp(1-u), k=KS, pull=clamp((go-.75)/.29), t=phase,
      kick=flow(t,[[0,0],[3,.1],[9,1],[18,.89],[25,.09],[29,.15],[37,1],[46,.88],[53,.59],[57,.21],[61,0]]),
      beat=flow(t,[[0,0,.24],[8,3.13],[21,10.14],[28,11],[35,13.69],[47,20.5],[61,28.8,1]]),
      swing=kick,
      x=tip-311-33*pull-58*smear, py=y+19+7*pull+9*swing*Math.cos(beat-.5),
      q=1.31+.21*pull+.35*smear+.049*swing*Math.sin(beat-.9)
    const leg=(d)=>[180+4*d+22*d*swing*Math.sin(beat+d*.24),
      180+5*d+d*swing*(18+38*Math.sin(beat-.99+d*.2)),180+4*d+d*swing*(37+43*Math.sin(beat-1.62+d*.2))]
    const po={...P('ram'),...sq(st,q,{th:2.03+.26*pull+.61*smear,sh:1.94+.33*pull+.57*smear}),
      x,y:py,k,sd:21,sp:[-6-3*swing*Math.sin(beat),-3],nk:-28,hd:-27-7*pull+5*kick*Math.sin(beat*.5)-22*flow(t,[[18,0],[24,1],[29,1],[35,0]]),
      order:['aF','lF','T','lN','aN','neck','head'],lN:leg(-1),lF:leg(1),
      gaze:[.14,-.03],mouth:0,eyeR:1.32,blink:t===20||t===21||t===46||t>57?1:0}
    armTo(po,'N',[tip-50,y+3],0,{max:5})
    armTo(po,'F',[tip-52,y+13],0,{max:5})
    const r=fig(s,po)
    if(swing>.2&&Math.abs(Math.cos(beat-1.04))>.76){
      for(const [j,h] of [r.J.toeN,r.J.toeF].entries()) {
        const direction=(j?1:-1)*Math.sign(Math.cos(beat-1))
        ln(s,spline([[h[0]-22,h[1]+8*direction],[h[0]-20,h[1]+26*direction],[h[0]-11,h[1]+43*direction]]),{sd:52+j,once:1,w:2.2})
      }
    }
    if(smear>.1)tail(s,r.J.toeN,0,345,{n:6,gap:10,sd:90,spread:.09})
  }
  const wall10=(f,y)=>{
    const push=sstep((f-45)/6)*(1-sstep((f-68)/6)),beat=Math.sin(Math.PI*clamp((f-52)/9))+.82*Math.sin(Math.PI*clamp((f-61)/9))
    return WS+shake(700,4*Math.exp(-f/10),80,400)(y)+bump(805,push*(26+18*beat),135)(y)-bump(805,12*wob(f-74,3,5),130)(y)
  }
  shot('sides',152,(s,st,f)=>{const k=KS,wx=WS,push=sstep((f-45)/6)*(1-sstep((f-68)/6))
    const Wp=wallPath(1080,0,y=>wall10(f,y))
    crowd(s,f)
    wall(s,st,Wp,{sd:30});fig(s,lying(f,{x:OX,k}))
    // ---- he
    let po
    if (f < CR) { const sit = E.back(clamp((f - 12) / 10)), up = prog(f, 28, 40, 'io'), lean=sstep((f-39)/12),off=sstep((f-68)/11), ta = lerp(lerp(lerp(-180, -96, clamp(sit, 0, 1.08)), -90, up), lerp(-64, -90, off), lean) - 8 * push
      const fold = prog(f, 22, 30, 'io'), px = lerp(lerp(LY[0], LY[0] + 1.9 * k, up), lerp(wx - 4.5 * k, XJ0, off), lean) - .4 * k * push, py = lerp(lerp(LY[1], BASE - HS * (1 + .05 * Math.sin(Math.PI * clamp((f - 36) / 8))), up), lerp(BASE - HS * .88, BASE - HS, off), lean)
      const fN0 = lerp(lerp(FX, LY[0] + 2.85 * k, fold), lerp(wx - 6.1 * k, XJ0 + .54 * k, off), lean), fF0 = lerp(lerp(FX - 8, LY[0] + 1.6 * k, fold), lerp(wx - 7.9 * k, XJ0 - .7 * k, off), lean), slip=ph0=>{const u=((f+ph0)%10)/10;return [-37*push*(u<.7?sstep(u/.7):1-sstep((u-.7)/.3)),-17*push*Math.sin(Math.PI*clamp((u-.7)/.3))]}, sN = slip(0), sF = slip(5)
      const pant = f >= 76 && f < 90 ? 3 * Math.sin(TAU * (f - 76) / 7) : 0, shk = f >= 22 && f < 32 ? 12 * Math.exp(-(f - 22) / 5) * Math.sin(TAU * (f - 22) / 4) : 0, look = prog(f, 80, 85, 'io') * (1 - prog(f, 87, 91, 'io')), have = prog(f, 86, 91, 'back')
      po = { face: 1, sp: [ta + pant, ta + 6 * lean * (1 - off) + pant], nk: ta + 10 * lean * (1 - off) + 14 * look, hd: ta + 16 * lean * (1 - off) + shk + 30 * look, aN: mixV([lerp(-176, 96, clamp(sit)), lerp(-178, 86, clamp(sit)), 90], [30, -30, -40], have), aF: [lerp(-184, 84, clamp(sit)), lerp(-180, 92, clamp(sit)), 90], gaze: look > .5 ? [.02, .3] : [.08, 0], mouth: push > .5 ? 'O' : f >= 76 && f < 90 ? 'o' : 0, blink: f >= 14 && f < 20 ? 1 : 0, x: px, y: py, k, sd: 21, order: ORD }
      legTo(po, 'N', [fN0 + sN[0], BASE - .16 * k + sN[1]], 0, { max: 1.8 }); legTo(po, 'F', [fF0 + sF[0], BASE - .16 * k + sF[1]], 0, { max: 1.8 })
      if(f>=38&&f<81){
        const load=sstep((f-45)/7)*(1-sstep((f-67)/8)), bend=load*Math.sin((f-52)*.62)
        po.sp=[ta+13*load+8*bend,ta+11*load+7*bend]; po.hd=ta+18*load+6*bend
        po.x+=16*bend;po.y+=load*(13+10*bend)
        legTo(po,'N',[fN0+sN[0],BASE-.16*k+sN[1]],0,{max:1.8})
        legTo(po,'F',[fF0+sF[0],BASE-.16*k+sF[1]],0,{max:1.8})
        for(const [S,Y,dt] of [['N',764,0],['F',824,2]]){
          const h=J_(st,po), amount=sstep((f-38-dt)/(7-dt))*(1-sstep((f-72-dt)/7))
          const pos=mix2(h['ha'+S],[wall10(f,Y)-5.1,Y],amount)
          armTo(po,S,pos,lerp(h['hdir'+S],-87,amount),{max:3,bend:1})
        }
      }
      const rch = kf(f, [[82, 0], [87, 1, 'outX'], [89, 1], [92, 0, 'io']]); if (rch > 0) {
        const j=J_(st,po), v=mix2(j.haN,PHS,rch), ang=lerp(j.hdirN,174,rch)
        armTo(po,'N',v,ang,{max:8,bend:-1})
      }
      if (f >= 2 && f < 14) ln(s, Array.from({ length: 22 }, (_, i) => polar([LY[0] - LEG * k - .1 * k, BASE - 2.3 * k], i * 42 + f * 22, (2 + i * .7) * k / 26)), { sd: 60, drift: .2, w: st.pen * .7 }) }
    else if (f < LAND) { // back from it in one jump, a long one: down first, and he comes down with his back against what he made
      const cr = flow(f,[[CR,0],[OFF-1,1]]), u = clamp((f - OFF) / (LAND - OFF)), JB = { ...JT, sp: [-112, -122], nk: -112, hd: -100, aN: [-10, -60, -80], aF: [150, 176, 180], lN: [40, 100, 0], lF: [66, 112, 0], mouth: 'O' }
      if (f < OFF) { po = { ...mixPose({ ...JA, sp: [-90, -90], nk: -90, hd: -90, aF: [84, 92, 90] }, JC, cr), x: XJ0 + .46 * k * cr, y: BASE - HS * (1 - .46 * cr), k, sd: 21, order: ORD }; legTo(po, 'N', [XJ0 + .54 * k, BASE - .16 * k], 0, { max: 1.1 }); legTo(po, 'F', [XJ0 - .7 * k, BASE - .16 * k], 0, { max: 1.1 }) }
      else {
        // Hips lift first. The back arm lands on the drawings while the legs are still swinging forward.
        const a=arcPose(f,[[OFF,JC],[OFF+2,{...JT,sp:[-103,-122],aN:[-4,31,-41],aF:[156,123,127],lN:[69,106,47],lF:[102,103,40]}],
          [OFF+6,{...JT,sp:[-117,-136],hd:-73,aN:[-23,-80,-96],aF:[139,162,193],lN:[-11,117,13],lF:[37,134,38]}],
          [OFF+9,{...JT,sp:[-111,-125],aF:[161,165,185],lN:[19,94,-8],lF:[53,109,22]}],[LAND,JB]],{lF:[0,.32,.59],aN:[0,.3,.66]})
        const ux=flow(u,[[0,0,.55],[.22,.202],[1,1,.93]])
        po={...a,...sq(st,flow(u,[[0,.86],[.17,1.32],[.55,.88],[.93,1.15],[1,1]])),
          x:lerp(XJ0+.46*k,xbW(LAND),ux),y:lerp(BASE-HS*.54,BASE-HS*.82,u)-4*8.62*k*u*(1-u),k,sd:21,order:ORD}
      }
    }
    else if(f<GOW){
      const h=xbW(f), brace=sstep((f-109)/6), lean=flow(f,[[125,0],[129,.11],[136,1]]),load=flow(f,[[135,0],[139,.28],[145,.86],[148,1],[150,.87]]),strain=sstep((f-148)/2),
        impact=Math.sin(Math.PI*clamp((f-108)/7)), snub=Math.sin(Math.PI*clamp((f-117)/7))+.85*Math.sin(Math.PI*clamp((f-126)/7))
      const inAir={...JT,sp:[-112,-122],nk:-112,hd:-100,aN:[-10,-60,-80],aF:[150,176,180],lN:[40,100,0],lF:[66,112,0]}
      const prop={...JA,sp:[-124,-103],nk:-96,hd:-68,aN:[-8,-64,-69],aF:[143,170,144]}
      const wind={...prop,sp:[-114,-78],nk:-67,hd:-58,aN:[-27,-92,-98]}
      const launch={...JA,sp:[-70,5],nk:-19,hd:-46,aN:[39,-24,-30],aF:[184,178,186],gaze:[.1,-.04]}
      const coil={...launch,sp:[-54,8],nk:-24,hd:-42,aN:[19,-12,-7],aF:[203,172,180]}
      const pose=arcPose(f,[[108,inAir],[113,prop,'lin'],[119,prop],[125,wind,'lin'],[128,wind],[135,launch],[139,{...launch,nk:-25,hd:-32}],[147,coil],[149,{...coil,nk:-32,hd:-54}]],{aN:[0,.44,.83],hd:.52})
      po={...pose,...sq(st,1-.32*impact-.17*snub+.11*lean-.18*load),
        x:h+23*lean-38*load+12*strain,y:BASE-104+46*impact+17*snub+10*brace-14*lean+42*load,
        k,sd:21,eyeR:1.09+.33*lean,mouth:impact>.28?'o':0,order:ORD,blink:f===112||f===113||f===128?1:0}
      const foot=sstep((f-127)/8)
      legTo(po,'N',[h+111-42*lean-11*load,BASE-6],0,{max:1.38})
      legTo(po,'F',[h+31-101*foot,BASE-6-18*foot-35*Math.sin(foot*Math.PI)],48*foot,{max:1.56,bend:1})
      // Gripping the bundle with his far hand, he strains to keep the phone pointed at the target.
      const A=J_(st,po),grip=sstep((f-108)/4), armY=BASE-156-39*lean+42*load
      armTo(po,'F',mix2(A.haF,[h-62,armY],grip),lerp(A.hdirF,99,grip),{max:3,bend:-1})
      if(grip>0){
        const palm=J_(st,po).haF, loop=sstep((f-108)/4),bundle=[h-222,BASE-279+82*loadW(f)]
        const strand=spline([bundle,[h-133,palm[1]-14],[palm[0]-4,palm[1]-5],[palm[0]-9,palm[1]+22],[h-168,BASE-52]])
        drawer(s,st).streak(strand,'lav',{w:23*loop,sd:221})
        ln(s,part(strand,loop),{sd:84,once:1})
      }
      if(lean>0){
        const mark=[h+217+17*lean-49*load+12*strain,BASE-135+24*load-8*strain]
        armTo(po,'N',mix2(A.haN,mark,lean),lerp(A.hdirN,0,lean),{max:2.5,bend:1})
      }
      for(const a of [108,117,126]){
        const u=clamp((f-a)/8)
        if(u>0&&u<1){
          ticks(s,st,[h-43,BASE-151],68+24*u,92+50*u,5,{a0:-142,a1:-67,sd:97})
          for(let j=0;j<3;j++)ln(s,circle(h+135+j*23+49*u,BASE-13-46*u*(1-j*.21),13*(1-u)+j,10*(1-u)+j,13),{sd:42+j,once:1})
        }
      }
      if(f>137)for(let i=0;i<3;i++){
        const x=h-6+i*19
        ln(s,[[x,armY-45],[x+5,armY-67-5*i]],{sd:61+i,once:1})
      }
    }else{
      // Two drawings of released energy. Match wrist height across the cut into the membrane.
      const a=f-GOW,tip=a?622:503,y=a?832:867, D=drawer(s,st)
      for(let i=0;i<14;i++){
        const yy=y+(i-6.5)*18,dx=193+62*hash2(i,8)
        D.streak([[-460,yy],[dx,yy+5],[tip-85-62*hash2(i,4),lerp(y,yy,.19)]],['pink','orange','ochre','lav','sky','red'][i%6],{sd:90+i,w:9+i%4*4})
      }
      if(!a){
        const po={...P('ram'),...sq(st,1.12),x:273,y:899,k,sd:21,sp:[-18,-8],nk:-27,hd:-28,lF:[147,151,163],lN:[108,165,139],order:['aF','lF','T','lN','aN','neck','head']}
        armTo(po,'N',[tip-36,y],0);armTo(po,'F',[tip-41,y+14],0);fig(s,po)
      }else reach(s,tip,y,0,0,0)
      phone(s,st,{x:tip-25,y,a:0,h:50,sd:5})
      ticks(s,st,[99,BASE-63],47,106+54*a,7,{a0:-146,a1:7,sd:37})
      return
    }
    if(f>=37)po.order=['aF','lF','T','lN','aN','neck','head']
    const r = fig(s, po)
    // ---- the phone: down out of the sky behind his head; later in his hand
    if (f < 89) { const t = clamp((f - 2) / 6), t2 = clamp((f - 8) / 6); if (f >= 2) phone(s, st, { x: PHS[0] + 40 * (1 - t), y: f < 8 ? lerp(-120, PHS[1], t ** 1.6) : PHS[1] - 40 * 4 * t2 * (1 - t2), a: f < 8 ? -100 - 300 * t : -6 + 20 * (1 - t2), h: 1.15 * k, sd: 5, screen: 0 }); if (f >= 8 && f < 12) ticks(s, st, [PHS[0], BASE - 2], 28, 48, 3, { a0: -150, a1: -30, sd: 33 }) }
    else held(s, st, r.J, 'N', { size: 1.15, sd:5 })
    if (push > .5) { for (let i = 0; i < 3; i++) ln(s, [[po.x - 4.2 * k - i * k, BASE - 6], [po.x - 2.9 * k - i * k, BASE - 9]], { sd: 80 + i, drift: .2, once: 1 }); for (const e of [-1, 1]) ln(s, [[wx + 40, BASE - HS - 1.2 * k + e * 66], [wx + 80, BASE - HS - 1.2 * k + e * 94]], { sd: 60 + e, drift: .2, once: 1 }) }
    if (f >= OFF && f < OFF + 6) { const q = (f - OFF) / 6; for (const [i, [dx, rr]] of [[0, 17], [-46, 23], [36, 14]].entries()) ln(s, circle(XJ0 + dx + 26 * q, BASE - 18 - 40 * q - i * 8, rr * (1 + 1.2 * q), rr * .7 * (1 + 1.2 * q), 12), { sd: 70 + i, drift: .3, once: 1 }) }
  },{cam:f=>{
    // Track the backwards jump. Carry the shoulder position into the reverse wind-up.
    if(f<130)return {x:flow(f,[[94,960],[100,920],[110,748],[117,711],[129,654]]),y:flow(f,[[96,540],[104,515],[115,628],[129,705]]),z:1}
    return {x:flow(f,[[130,333,-4],[135,314],[144,267],[149,259],[151,359,42]]),
      y:flow(f,[[130,745],[139,757],[148,762],[151,807,22]]),z:flow(f,[[130,1.86],[147,1.91],[149,1.92],[151,2.32,.23]])}
  }})
  cue('sides', 8, 'clack'); cue('sides', 2, 'dizzy', { d: 10 }); cue('sides', 14, 'situp'); cue('sides', 22, 'shake', { d: 8 }); cue('sides', 30, 'situp', { v: .7 }); cue('sides', 44, 'pat'); for (let i = 0; i < 4; i++) cue('sides', 50 + i * 5, 'skid', { n: i }); cue('sides', 50, 'strain', { d: 20 }); cue('sides', 72, 'sigh', { d: 10 }); cue('sides', 83, 'stretch', { d: 5, v: .6 }); cue('sides', 89, 'pick')
  cue('sides', CR, 'crank', { d: OFF - CR }); cue('sides', OFF, 'hop'); cue('sides', OFF + 1, 'fall', { d: LAND - OFF - 1, up: 1, short: 1 }); cue('sides', LAND, 'thump'); cue('sides',117,'skid',{n:1}); for (let i = 0; i < 13; i++) cue('sides', i * 12, 'tock', { hi: i % 2, other: 1 })
  cue('sides', 118, 'creak', { d: 11 }); cue('sides', HOLD + 5, 'strain', { d: GOW - HOLD - 5 }); cue('sides', GOW, 'boing', { up: 1, big: 1 }); cue('sides', GOW, 'zip'); cue('sides', GOW + 1, 'puff')

  // 13 · the same picture: the phone is at the wall, and he pushes it through. Everything he made comes after him along the line and goes
  //      into the wall with him, the colour first; only the phone will get out
  // The skin yields progressively. Force comes from the scrabbling feet, then the last inch goes at once.
  const membrane=(s,st,f)=>{
    const wx=WS,yc=YC,k=KS,HW=500,D=drawer(s,st),u=clamp(f/64)
    const go=f<64?flow(f,[[0,.801,.052],[3,.899],[9,.923],[16,.929],[21,.961],[29,.967],[34,.97],[40,1.002],[49,1.009],[54,1.02],[60,1.028],[63,1.04,.009]]):[1.004,.857,.589,.271][f-64]
    const power=flow(f,[[0,2.54,.22],[7,3.12],[18,2.88],[24,3.24],[34,3.08],[44,3.42],[56,3.49],[63,3.7],[67,2.51]])
    const tipx=wx+840*go,Wp=wallPath(1080,wx,spike(yc,tipx-wx,HW,power))
    const half = x => x <= wx ? HW : HW * (1 - clamp((x - wx) / (tipx - wx + 1)) ** (1 / power)), strandAt = (a, x0, x1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const x = lerp(x0, x1, i / n); return [x, yc + a * half(x) * .94] }), pull = go/1.04
    fig(s,lying(f+152,{x:OX,k}))
    leftOf(s,Wp,()=>{
      worldAt(s,{x:WX0+400*pull,y:WY(.56),sc:.56,t:752+f,sky:1,line:[44,(WS-WX0-400*pull)/.56]})
      const KEYS = ['pink', 'orange', 'sky', 'lav', 'yellow', 'ochre', 'red']; for (let i = 0; i < 34; i++) { const a = -.95 + 1.9 * (i + hash2(i, 3) * .8) / 34, far = hash2(i, 11) < .22, x0 = (far ? 330 + 200 * hash2(i, 5) : 610 + 300 * hash2(i, 5)) + 60 * pull, x1 = lerp(x0 + 60, lerp(wx + 300, tipx - 26, hash2(i, 7) ** .5), go), Q = strandAt(a, x0, x1).map((q, j) => [q[0], q[1] + 9 * Math.sin(j * .9 + i + f / 3) * (1 - j / 18)])
        if (go > .03) { if (i % 5 === 4) D.stroke(Q, { tool: 'crayon', key: KEYS[(i + 3) % KEYS.length], w: 5, sd: 40 + i }); else D.streak(Q, KEYS[(i * 3) % KEYS.length], { w: 10 + 40 * hash2(i, 9) ** 1.5 * (1 - Math.abs(a) * .5), sd: 40 + i }) } }
      for (let i = 0; i < 12; i++) { const a = -.9 + 1.8 * hash2(i, 13), x0 = 760 + 400 * hash2(i, 15) * go; if (go > .03) ln(s, strandAt(a, x0, x0 + (120 + 260 * hash2(i, 17)) * go, 6), { sd: 90 + i, w: st.pen * .6, drift: .3 }) }
      const g2=go/1.04,scaleIn=1, toss=12*wob(f,1.85,5.8)+4*wob(f-20,1.9,4)+5*wob(f-37,2,4)
      if (f>=0) { inset(s, { x: lerp(560, 1000, g2), y:yc-150+toss,z:.3*scaleIn, far:1, zx: lerp(1, 1.7, g2) }, () => house(D, { x: 0, y: 0, s: 1, r:90+toss*.73 }, 19, { smoke: 0, tongue: 0, legs: 0 }))
        inset(s, { x: lerp(540, 1030, g2), y:yc+190-toss,z:.3*scaleIn, far:1, zx: lerp(1, 2.5, g2) }, () => cow(D, { x: 0, y: 0, s:1,r:toss*.65 }, 29)); inset(s, { x: lerp(620, 1140, g2), y: yc + 34, z: .26*scaleIn, far:1, zx: lerp(1, 1.9, g2) }, () => giraffe(D, { x: 0, y: 0, s: 1, r:90+toss*.42 }, 37, { neck: 820, knotAt: .3 }))
        inset(s, { x: lerp(660, 1210, g2), y: yc - 46, z: .24*scaleIn, far:1, zx: lerp(1, 1.8, g2) }, () => sunflower(D, { x: 0, y: 0, s: 1, r: 90 }, 33, { h: 620, r: 54, bend: 20 })) } })
    reach(s,tipx,yc,1,go,f)
    if(f>=64){
      wall(s,st,Wp,{sd:30})
      for(const j of [-1,1])ln(s,[[tipx-112,yc+j*35],[tipx+115+72*(f-64),yc+j*26]],{sd:318+j,once:1})
      return
    }
    wall(s, st, Wp, { sd: 30 }); phone(s, st, { x: tipx - 34, y: yc, a: 0, h: 66, sd: 5 }); for (const d of [-1, 1]) ln(s, [[tipx + 26, yc + d * 22], [tipx + 70 + 30 * prog(f, 46, 60), yc + d * 38]], { sd: 60 + d, drift: .2, once: 1 }); if (f < 5) ticks(s, st, [wx + 20, yc], 40 + f * 10, 80 + f * 18, 6, { a0: -70, a1: 70, sd: 31 })
  }
  shot('push',64,membrane)
  cue('push', 0, 'thump', { v: .8 }); cue('push', 1, 'stretch', { d: 44 }); cue('push', 44, 'rattle', { d: 16 })

  // 14 · and it is through: out of the very point of it. The wall snaps back and rings, and throws him out of itself, backwards, into everything he made.
  //      The phone is on the other side: up, and down, and it does not wait in the air
  const OHX = OX + 3.2 * KS, arcV=t=>[lerp(WS+840*1.04-34,OHX,t)+42*4*t*(1-t),lerp(YC,BASE-110,t)-4*476*t*(1-t)]
  shot('voim',36,(s,st,f)=>{
    const wx=WS,yc=YC,k=KS,D=drawer(s,st)
    if(f<4)membrane(s,st,64+f)
    else{
      // The wrist comes free just as the stretched point overtakes the vertical wall.
      const w=f-4,pulse=flow(w,[[0,29,-159],[2,-152],[6,75],[10,-35],[15,15],[21,-5],[29,0]]),
        ring=31*Math.sin(w*.81)*Math.exp(-w/7),Wv=wallPath(1080,wx, sum(bump(yc,pulse,196),shake(yc+w*8,ring,190,433)))
      leftOf(s,Wv,()=>{
        const slip=96*(1-sstep(w/4))-129*sstep(w/10)
        worldAt(s,{x:WX0+slip,y:WY(.56),sc:.56,t:816+f,sky:1,line:[44,(WS-WX0-slip)/.56]})
        if(w<8)for(const [i,key] of ['pink','orange','sky','yellow'].entries()){
          const x=931-i*31-w*46, y=yc+(-121+73*i)*(1+w*.047)
          D.streak([[x+91,y],[x,y+10],[x-196+16*w,y+26]],key,{sd:150+i,w:32-3*w})
        }
      })
      wall(s,st,Wv,{sd:30})
      if(w<7)for(const d of [-1,1])ln(s,spline(Array.from({length:10},(_,j)=>{
        const y=yc-99+22*j
        return [wx+d*(42+9*w)+pulse*Math.exp(-((y-yc)**2)/40000),y]
      })),{sd:84+d,once:1,w:1.9})
      const key=(sp,nk,hd,aN,aF,lN,lF)=>({...P('ram'),sp,nk,hd,aN,aF,lN,lF}),
        released=key([-9,-18],-30,-35,[-3,6,2],[0,8,14],[174,170,180],[185,179,169]),
        fold=key([-36,-57],-67,-51,[-15,18,27],[24,36,25],[128,183,156],[124,144,141]),
        hollow=key([-98,-72],-71,-59,[3,-22,-51],[35,-30,-55],[32,96,47],[14,75,55]),
        tuck=key([-146,-90],-89,-75,[-34,14,6],[-60,8,2],[-53,22,-44],[-39,8,-43]),
        tip=key([-167,-138],-123,-114,[-90,-70,-47],[-118,-95,-65],[-61,-37,-109],[-39,-32,-87]),
        flail=key([-156,-128],-140,-141,[-113,-123,-94],[-67,-38,-56],[-27,-8,-97],[-14,-39,-85]),
        sat=key([-134,-108],-119,-137,[-56,-60,-38],[-75,-92,-109],[-22,4,-53],[-29,18,-56]),
        up=key([-176,-162],-163,-171,[-58,-78,-72],[-90,-105,-89],[-80,-65,-105],[-69,-73,-140]),
        flop=key([-179,-178],-180,-186,[-79,-101,-88],[-103,-126,-106],[-73,-92,-155],[-65,-83,-120]),
        limp=key([181,178],176,180,[6,2,0],[-8,-3,0],[2,-2,0],[-6,3,0]),
        bounce={...limp,sp:[-168,-167],hd:-158,lN:[-35,-7,-48],lF:[-19,-23,-40],aN:[-30,15,-8]},
        pose=arcPose(f,[[4,released],[6,fold,'lin'],[8,hollow,'lin'],[10,tuck,'lin'],[13,tip,'lin'],[16,flail,'lin'],[17,sat,'lin'],[19,up,'lin'],[20,flop,'lin'],[21,flop],[24,limp,'lin'],[26,bounce,'lin'],[29,limp,'lin'],[35,{...limp,hd:166},'lin']],{aF:[0,.34,.51],lF:[0,.25,.64],hd:.17})
      const x=flow(f,[[4,679,-96],[6,581],[10,535],[17,476],[20,468],[24,452],[29,445]]),
        stretch=flow(f,[[4,1.58,-.43],[6,.76],[9,.72],[13,1.1],[16,1.29],[17,.54],[19,1.17],[21,.89],[24,1.08],[27,.97],[30,1]]),
        extra=1-sstep(w/3),pr=sq(st,stretch,{ua:1.5+.85*extra,fa:1.4+.9*extra,th:1.75+.52*extra,sh:1.7+.48*extra}),
        po=put({...pose,...pr,order:['aF','lF','T','lN','aN','neck','head'],mouth:f<15?'O':0,eyeR:1.52,blink:f>=17&&f<30?1:0},{x,floor:BASE,k,sd:21})
      if(f<17){const air=f-4;po.y=613-97.4*air+9.54*air*air}
      else if(f>17)po.y-=flow(f,[[17,0],[18,30],[20,0],[24,0],[26,12],[29,0]])
      const R=fig(s,po)
      if(f<=7)tail(s,R.J.haN,174,590-77*(f-4),{n:5,gap:19,sd:280,spread:.09})
      if(f>=8&&f<=13)for(let i=0;i<3;i++){
        const start=-182+(f-8)*21
        ln(s,Array.from({length:10},(_,n)=>polar([x,po.y-11],start+5*n,165+i*16)),{sd:271+i,once:1,w:2})
      }
      if([17,18,20,21,24,25].includes(f)){
        const pt=f<19?[po.x,BASE]:f<22?[R.J.hc[0],BASE]:[R.J.toeN[0],BASE]
        ticks(s,st,pt,38,81+17*(f%2),7,{a0:-173,a1:-7,sd:61})
      }
    }
    if(f<6)ticks(s,st,[WS+840*1.04+10,yc],30+f*8,70+f*14,6,{a0:-70,a1:70,sd:31})
    const t = f / 48, pp = arcV(t); for (let i = 1; i <= 6; i++) { const q = t - i * .05; if (q > .02) ln(s, [arcV(q), arcV(q - .022)], { sd: 70 + i, once: 1 }) } phone(s, st, { x: pp[0], y: pp[1], a:-19-624*t, h: 60, sd: 5 }); if(f>=4)fig(s,lying(f+216,{x:OX,k})) }, { cam:f=>({x:960-22*wob(f,3.5,8),y:540+14*wob(f-17,3,9)+7*wob(f-20,4,13),z:1}) })
  cue('voim', 0, 'voim'); cue('voim', 1, 'ringwall', { d: 26, big: 1 }); cue('voim',17,'thud');cue('voim',20,'pat');cue('voim',24,'pat'); cue('voim', 2, 'fall', { d: 34, up: 1 })
}
