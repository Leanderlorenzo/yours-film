import {flow,arcPose} from './engine/motion.js'
// I · A single speck hits the paper world. Fall with it. Then wait with the flower.
import { drawer } from './engine/motifs.js'
import { VIO } from './engine/styles.js'
import { TAU, RAD, lerp, clamp, hash2, spline, polar, mix2, circle, resample, len, pointAt } from './engine/k.js'
import { phone, coil, ticks } from './engine/props.js'
import { FPS, E, kf, wob, ring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, held, inset } from './boards.js'
import { st, P, put, pin, fig, ln, part, mixP, morph, shakeCam, speed, violet, word, SQH, cue, armTo, vrod, tail, sqPhone } from './kit.js'

const BX = 500, BF = 944, BK = 104
const calves = f => { const w = Math.sin(TAU * f / 48), v = Math.sin(TAU * f / 48 + 1.4); return { lN: [180, -74 + 16 * w, -150 + 24 * w], lF: [181, -104 - 16 * v, -172 - 24 * v] } }
const SUNK = { sp: [-4, -21], nk: -44, hd: -56, aN: [80, -70, -66], gaze: [.12, .03] }
const FLAT = { ...SQH, sp: [3, 1], nk: 2, hd: 0, aN: [6, 2, 0], aF: [12, 4, 0], lN: [-178, 178, 180], lF: [176, -178, 180] }
const dizzy = (s, c, k, f) => ln(s, Array.from({ length: 26 }, (_, i) => polar(c, i * 42 + f * 22, (3 + i * .9) * k / 46)), { sd: 60, drift: .2, w: st.pen * .8 })
// lines that stream past when the picture itself is falling
const stream = (s, f, a, n, L, sd = 30) => { const d = [Math.cos(a * RAD), Math.sin(a * RAD)]; for (let i = 0; i < n; i++) { const x0 = hash2(i, sd) * 2300 - 190, y0 = hash2(i, sd + 1) * 1500 - 210, sp = 70 + 60 * hash2(i, sd + 2), o = ((f * sp + i * 173) % 1700), x = x0 - d[0] * o, y = y0 - d[1] * o, l = L * (.5 + hash2(i, sd + 3)); if (x > -300 && x < 2200 && y > -300 && y < 1380) ln(s, [[x, y], [x - d[0] * l, y - d[1] * l]], { sd: sd + i, drift: .2, once: 1, w: st.pen * (.5 + .5 * hash2(i, sd + 4)) }) } }

export function addAct1({ shot }) {
  // The flame and its point share one trajectory, tangent to the wake.
  shot('orbit',20,(s,st,f)=>{
    const D=drawer(s,st),u=f/19, t=.29*u+.71*u*u, planet=[1325,732],R=137,
      floor=planet[1]-R,person=put(P('belly',{...calves(f-4),...SUNK}),{x:planet[0]-4,floor:floor+1,k:3.35,sd:5}),
      target=J_(st,person).hc,dir=20,head=polar(target,dir+180,1088-190*t),r=4.3+.85*t
    // Sparse fixed stars. A few longer strokes catch the light at different times.
    for(let i=0;i<102;i++){
      const x=38+hash2(i,291)*1844,y=34+hash2(i,351)*1012,
        a=hash2(i,337),w=.75+1.35*hash2(i,472),h=4.5+4*a+1.45*Math.sin(f*.24+i)
      if(Math.hypot(x-planet[0],y-planet[1])<R+82||Math.abs(y-target[1]-(x-target[0])*Math.tan(dir*RAD))<71)continue
      const color=i%5===0?'#8881ab':'#605d63'
      if(a<.82)st.dot(s,x,y,w,{c:color,sd:500+i})
      else{
        const opt={c:color,w:1.55,drift:.08,once:1,sd:600+i}
        ln(s,[[x-.18*h,y-h],[x+.18*h,y+h]],opt)
        ln(s,[[x-.68*h,y+.12*h],[x+.68*h,y-.12*h]],opt)
      }
    }
    ln(s,spline(circle(...planet,R,R,50),true,6),{sd:411,w:2.95,drift:.85})
    const density=s.u
    s.u=(density??1)*.32
    fig(s,person)
    s.u=density
    const scale=.224+.022*t
    const S=(along,across)=>polar(polar(head,dir+180,along*scale),dir+90,across*scale)
    for(const [i,key] of ['orange','red','yellow','vio2','vio2'].entries()){
      const phase=f*.38+2.6*u*u-i*1.7,w=(i-2)*5.6, L=(128+126*t+26*Math.sin(phase))*(1-i*.134)
      const q=Array.from({length:13},(_,j)=>S(L*j/12,w*(1-j/14)+(4+4*j/12)*Math.sin(phase-j*.8)))
      D.pull(q,{key,sd:80+i,n:3,w:3.3-i*.245,off:1.2,weave:.75})
    }
    for(let i=0;i<9;i++){
      const age=(f*(.52+.31*u)+1.7*i)%12, d=i%2?1:-1
      st.dot(s,...S(43+age*20,d*(18+age*1.7)*hash2(i,13)),1.5*(1-age/13),{c:['#e45326','#ffb925',VIO][i%3]})
    }
    for(let i=0;i<6;i++){const y=(i%2?1:-1)*(32+(i>>1)*16),l=13+41*i+12*Math.sin(f*.32+i)
      ln(s,[S(l,y),S(l+74+118*t,y+(i%2?2:-2))],{sd:i,once:1,w:i>3?.87:1.32})}
    const shell=spline([S(95,-5),S(43,-19),S(58,-29),S(9,-23),S(-16,-12),S(-20,6),S(8,26),S(43,24),S(33,15),S(119,12),S(86,3)],false,6)
    ln(s,shell,{sd:52,w:1.27});st.dot(s,...head,r,{c:VIO})
  })
  shot('comet',32,(s,st,f)=>{
    const u=f/31, v=.21*u+.79*u**3.6, k=13+3*v,h=592-181*v,y=365+271*v,
      a=-97+10*(1-(1-u)**2)-3*v,x=960-19*(1-u)**3+14*Math.sin(u*Math.PI)
    const p=put(P('belly',{...calves(f+16),...SUNK}),{x:0,floor:963,k,sd:5})
    p.x=960-J_(st,p).hc[0]
    fig(s,p)
    for(const d of [-1,1])for(let i=0;i<6;i++){
      const id=i+(d===1?6:0),e=y+((f*(19+id*.77)+f*f*.31+hash2(id,77)*480)%530)-321,
        dx=d*(165+i*47+27*hash2(id,55)),L=208+182*hash2(id,17),wake=v=>[960+(x-960+dx)*(.32*(966-v)/(966-y)+.68),v]
      ln(s,[wake(e-L),wake(e)],{sd:id+85,once:1,w:i===2?2.65:1.9})
    }
    const caseP={x,y,a,h,w:h*.581,persp:.115+.062*v,bend:.011*(1-u),sd:7}
    // A bow of hot coloured pencil, drawn in the tumbling phone's local frame.
    // Air splits at the lower corners. Each fibre sheds sparks up the outside.
    const D=drawer(s,st),heat=flow(f,[[0,.24],[6,.52],[13,.77],[18,.63],[26,1],[30,.56],[31,.32]]),
      hotPoint=(l,w)=>polar(polar([x,y],a,h*l),a+90,h*w),
      rim=(d,t,off)=>hotPoint(-.492+.136*(1-Math.cos(t*Math.PI/2))-off*Math.cos(t*Math.PI/2),
        d*(.261*Math.sin(t*Math.PI/2)**.55+off*Math.sin(t*Math.PI/2)))
    for(const d of [-1,1]){
      const phase=f*.64+d*1.86
      for(const [j,key] of ['red','orange','yellow'].entries()){
        const off=(.015+.013*(2-j))*heat+.009,
          Q=Array.from({length:17},(_,i)=>rim(d,i/16,off+.004*Math.sin(phase+i*.66)))
        const len=.24+.49*heat+.115*Math.sin(phase+j*2)
        for(let m=1;m<=35;m++){
          const u=m/35, tongue=Math.sin(phase*1.3-11*u+j*.64)
          Q.push(hotPoint(-.356+u*len,d*(.261+off+u*(.087+.035*tongue+.011*Math.sin(phase-35*u)))))
        }
        D.pull(Q,{key,sd:400+j+3*d,n:2,w:(10-1.6*j)*heat+1,off:3.1*heat,weave:1.22})
      }
      for(let j=0;j<4;j++){
        const seed=19+j+6*d, wave=phase+.9*j, L=.15+.42*heat+.1*Math.sin(wave)
        const Q=Array.from({length:32},(_,m)=>{
          const t=m/31
          return hotPoint(-.41+L*t,d*(.256+.04*heat+t*(.048+.021*j)+.013*Math.sin(6*t-wave)+.008*Math.cos(25*t-phase)))
        })
        ln(s,Q,{c:j===0?'#b6392c':j===2?'#373142':'#f18b22',sd:seed,w:j===2?1.4:2.3,drift:1.25})
      }
      for(let j=0;j<13;j++){
        const age=(f*(.061+.023*hash2(j,37))+hash2(j,d+18))%1,
          t=-.345+age*(.76+.45*hash2(j,55)),
          b=d*(.311+.036*heat+age*(.095+.15*hash2(j,28))+.024*Math.sin(phase*.41+j))
        const c=['#d04c36','#f29c22','#533bab'][j%3],size=heat*(1-age)
        if(j%3)ln(s,[hotPoint(t,b),hotPoint(t+.076*size,b+.012*d*size)],{c,w:1.1+2.2*size,sd:500+j})
        else st.dot(s,...hotPoint(t,b),1+3*size,{c})
      }
    }
    const back=phone(s,st,{...caseP,y:y+9,screen:0})
    ln(s,back.poly,{c:VIO,w:9,sd:80})
    phone(s,st,{...caseP,text:{lines:['what do','you want','to build ?'],top:.151*h,size:h*.046,w:.91},screen:1})
  })
  cue('orbit',0,'comet',{d:20});for(const [i,f] of [0,8,16].entries())cue('comet',f,'ask',{n:i})

  // 2 · he, bored: on his belly, chin in his hand, calves in the air. A second of that. He hears it, looks up, and it lands.
  //     Squash on three pictures; the rest of him goes up stiff as a board, over, and down flat. Then something comes out of the phone
  const SQM = morph(1, 1.12, { head: 1.56, headW: .46, th: 2.5, sh: 2.5, ua: 1.9, fa: 1.9 }), HL = J_(st, put(P('lookup'), { x: BX, floor: BF, k: BK, sd: 5 })).hc, HCb = [HL[0] + .5 * BK, J_(st, put({ ...SQH, ...SQM }, { x: 0, floor: BF, k: BK, sd: 9 })).hc[1]], FLR = BF - BK * .27, L2 = 24
  shot('bonk', 44, (s, st, frame) => { const f=frame+16,g = f - L2, k = BK
    if (g < 0) { const B0 = P('belly', { ...calves(32+f), ...SUNK }), LK = P('lookup', { gaze: [.14, -.05], hd: -120, eyeR: 1.35, mouth: 'o' }), po = put(act(f, [[0, B0], [17,{...B0,hd:-77,gaze:[.01,-.2]}],[19,{...B0,sp:[5,-11],hd:-72,aN:[74,-83,-72]},'lin'],[22,{...LK,hd:-135},'out'],[24,LK,'lin']]), { x: BX, floor: BF, k, sd: 5 }); fig(s, po)
      if (f >= 19) { const y = lerp(-380, HL[1] - k * 1.8, ((f - 19) / 5) ** 1.25), q = sqPhone(k * 1.9, 1.5); phone(s, st, { x: HL[0] + 6, y, a: -86, ...q, sd: 5, screen: 0 }); tail(s, [HL[0] + 6, y - q.h / 2], 90, 520, { n: 6, gap: 14, sd: 20 }) } return }
    const up = { ...SQH, sp: [70, 62], nk: 30, lN: [-118, -112, -114], lF: [-104, -108, -104], aN: [2, -2, 0], aF: [10, 2, 0] }, over = { ...SQH, sp: [22, 14], nk: 6, lN: [-164, -158, -160], lF: [-152, -156, -150] }
    const a=arcPose(g,[[0,SQH],[2,{...SQH,sp:[33,29]}],[6,{...up,lN:[-146,-167,-182],lF:[-131,-160,-158]}],[9,up],
       [11,{...up,sp:[68,57],lN:[-107,-93,-116],lF:[-99,-86,-95]}],
       [15,{...SQH,lN:[-121,-107,-105],lF:[-107,-93,-92]}],
       [18,{...over,sp:[13,9],lN:[-161,-147,-139],lF:[-151,-140,-117]}],
       [19,{...FLAT,lN:[-176,-163,-159],lF:[-171,-154,-136]}],
       [20,FLAT],[22,{...over,sp:[14,10]}],[25,FLAT],[27,{...FLAT,sp:[7,5],lF:[-177,-169,-168]}],[30,FLAT]])
    const u=flow(g,[[0,1],[2,1],[6,.38],[13,.14],[19,.19],[22,0]])
    if(g===19||g===20)ticks(s,st,[291,BF-6],44,107,6,{sd:58,a0:-161,a1:-14})
    const po = pin({ ...a, ...morph(u, 1.12, { head: 1.56, headW: .46, th: 2.5, sh: 2.5, ua: 1.9, fa: 1.9 }), eyes: g < 15 ? 'none' : undefined, blink: (g >= 15 && g < 19) || (g >= 36 && g < 42) ? 1 : 0 }, HCb, k, 9), r = fig(s, po), h = r.J.hc
    const t = prog(g, 3, 21, 'lin'), t2 = clamp((g - 21) / 8), sh = g >= 34 && g < 40 ? Math.sin(g * 2.6) : 0, sqz = g < 3 ? .62+.055*g : g < 21 ? 1 + .25 * Math.sin(Math.PI * t) : 1 - .2 * Math.sin(Math.PI * clamp((g - 21) / 4))
    const px = h[0] + 4 + 415 * t + 65 * (1-(1-t2)**2) + 2 * sh, py = g < 3 ? h[1] - k * .47 : g < 21 ? Math.min(FLR, h[1] - k * .47 - k * 6.72 * t * (1 - t) + (FLR - (h[1] - k * .47)) * t) : FLR - 46 * 4 * t2 * (1 - t2)
    const ph = phone(s, st, { x: px, y: py, a: (g < 21 ? -4 - 364 * (t+.18*t*(1-t)) : -368 + 8 * sstep(t2)) + 3 * sh, ...sqPhone(k * 1.6, sqz), bend: g < 3 ? .075 : 0, sd: 5, screen: 0 })
    if (g < 5) ticks(s, st, [h[0] + 8, h[1] - k * .6], k * .62, k * (1.02 + g * .1), 7, { a0: -160, a1: -20, sd: 31 })
    if (g >= 21 && g < 25) ticks(s, st, [px, FLR + 20], 60, 84, 4, { a0: -150, a1: -30, sd: 33 })
    if (g < 15) for (const [i, [du, dv]] of [[1.5, -1.5], [1.95, -1.2]].entries()) { const q = g / 15, o = q < .35 ? E.out(q / .35) : 1 - E.in((q - .35) / .65), e = [h[0] + du * k * o, h[1] + dv * k * o - k * .5 * Math.sin(Math.PI * q)]; st.dot(s, e[0], e[1], k * .06); if (q < .4) ln(s, [[e[0] - k * .2, e[1] + k * .16], [e[0] - k * .42, e[1] + k * .34]], { sd: 70 + i, drift: .2, once: 1 }) }
    if (g >= 27) dizzy(s, [h[0] - k * .1, h[1] - k * 1.25], k * .8, g) },
  { cam: f => ({x:960+6*wob(f-8,3,9),y:540+28*wob(f-8,4,9)+14*wob(f-27,4,10),z:1}) })
  cue('bonk', 2, 'gasp'); cue('bonk', 8, 'bonk', { big: 1 }); cue('bonk', 8 + 3, 'boing', { up: 1 }); cue('bonk', 8 + 19, 'thud'); cue('bonk', 8 + 21, 'clack'); cue('bonk', 8 + 26, 'clack', { v: .5 }); cue('bonk', 8 + 27, 'dizzy', { d: 20 })
  cue('bonk', 8 + 34, 'rattle', { d: 6 })

  // 3 · no cut. We are still close: the phone rattles, the line comes out of the top of it in a curl and lies down on the floor.
  //     Then we go back with it, a long way, until he is a small thing at the left and it grows across the whole sheet. It grows the way
  //     something grows that lies on a floor: every bit of new length first stands up behind its tip as a hump, and is pushed out flat;
  //     nothing of it ever goes below the floor. At the far end it stands up and opens. He sees it, gets on his knees, tugs:
  //     the tug runs all the way over as a hump. Then he pulls with everything: the line comes off the floor and the violet bends over to him
  //     like a rod with a fish on it. It lets go, and he is fetched: along the floor, flat out, in ten pictures, into its foot. Donk
  const Z3 = .42, K3 = 26, YL = 1774, XL = 400, VXL = 4174, STEM3 = 8.6 * K3, R3 = 1.5 * K3, ZC = BK / K3, LS = 3, TL1 = 69, TUG = 100, HEAVE = 122, GO3 = 142, DONK = 152, XK = XL + 1.3 * K3
  // where he lies in this picture's own measure, and the one place on the screen that does not move while we go back: the view turns round it
  const HCf = J_(st, put(FLAT, { x: XL, floor: YL, k: K3, sd: 9 })).hc, O0 = [HCb[0] - ZC * HCf[0], HCb[1] - ZC * HCf[1]], CF = [-O0[0] / (ZC - Z3), -O0[1] / (ZC - Z3)], CS = [Z3 * CF[0], Z3 * CF[1]]
  const smo = t => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10) }, outF = f => smo((f - 14) / 28), viewF = f => { const z = ZC * (Z3 / ZC) ** outF(f); return { z, x: CS[0] - z * CF[0], y: CS[1] - z * CF[1] } }
  const PHF = [HCf[0] + 484 / ZC, HCf[1] + (FLR - HCb[1]) / ZC], YLN = HCf[1] + (BF - 4 - HCb[1]) / ZC
  const SEE3 = P('belly', { nk: -60, hd: -84, gaze: [.13, .03], eyeR: 1.3, aN: [78, 2, 0], lN: [180, -30, -110], lF: [181, -56, -140] }), RAM3 = P('ram', { nk: -24, hd: -40, gaze: [.06, .06], mouth: 'O', order: ['aF', 'lF', 'T', 'lN', 'aN', 'neck', 'head'] })
  const KN = (sp0, sp1, more = {}) => ({ face: 1, sp: [sp0, sp1], nk: sp1 + 6, hd: sp1 + 10, lN: [84, 176, 172], lF: [98, 178, 174], gaze: [.1, .02], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'], ...more })
  const K0 = KN(-84, -80, { aN: [-8, -20, -10], aF: [2, -10, 0] }), KT = KN(-102, -106, { aN: [18, -50, -30], aF: [28, -40, -20] }), KF = KN(-56, -42, { aN: [-10, -4, 0], aF: [0, 4, 0], mouth: 'o' }), KB = KN(-134, -148, { aN: [-22, -12, -6], aF: [-12, -4, 0], mouth: 'O', nk: -130, hd: -114, lN: [70, 176, 172], lF: [84, 178, 174] }), KB2 = KN(-146, -162, { aN: [-24, -14, -8], aF: [-14, -6, 0], mouth: 'O', nk: -138, hd: -118, lN: [62, 176, 172], lF: [76, 178, 174] })
  // how far the line has grown (0 to 1). Eleven pushes, one every six pictures; between two of them its tip all but stops
  const NC = (TL1 - LS) / 6, grown = f => { const t = clamp((f - LS) / 6, 0, NC), i = Math.floor(t), u = t - i; return ((i + u - .85 * Math.sin(TAU * u) / TAU) / NC) ** 2 }
  // the humps: they run along it to the tip and are tallest just behind it. Close by they are short and low, from far off long and tall
  const humps = f => { const w = sstep((f - 10) / 26), lam = lerp(90, 360, w), amp = K3 * lerp(1.1, 7.4, w) * (f < TL1 ? 1 : Math.exp(-(f - TL1) / 7)), tau = (f - LS) / 6
    return (x, x0, x1) => { const d = x1 - x; return d <= 0 || x <= x0 ? 0 : amp * Math.sin(Math.PI * (d / lam + tau)) ** 4 * sstep(d / (.4 * lam)) * Math.exp(-d / (2.4 * lam)) * sstep((x - x0) / (.6 * lam)) } }
  const slide3 = f => 2.2 * K3 * prog(f, HEAVE + 4, GO3, 'lin'), X0D = XK + 2.2 * K3, X1D = VXL - 3.75 * K3, eD = g => flow(g,[[0,0],[2,.038],[4,.231],[7,.611],[10,1,.129]]), xD = g => lerp(X0D, X1D, eD(g))
  shot('far', 153, (s, st, f) => { const V = viewF(f), e = outF(f); inset(s, { x: V.x, y: V.y, z: V.z }, () => { const u0 = s.u; s.u = (u0 ?? 1) * lerp(1, .66, e); try { const k = K3, g = f - GO3, yl = lerp(YLN, YL - 2, e)
    const taut = f < HEAVE ? 0 : prog(f, HEAVE, HEAVE + 3, 'outX')
    // ---- he
    let po, r, top
    if (g < 0) { const UPL = { ...SEE3, nk: -70, hd: -98 }, a = act(f, [[0, FLAT], [44, FLAT], [52, SEE3, 'back'], [80, SEE3], [83, UPL, 'outX'], [86, UPL], [94, K0, 'back'], [TUG - 2, K0], [TUG + 3, KT, 'out'], [TUG + 9, K0, 'io'], [HEAVE - 6, K0], [HEAVE - 1, KF, 'io'], [HEAVE + 3, KB, 'outX'], [HEAVE + 8, KB], [GO3, KB2, 'lin']]), tr = f >= HEAVE + 5 ? (f % 2 ? 1.6 : -1.6) * (1 + (f - HEAVE - 5) / 9) : 0
      po = put({ ...a, ...morph(prog(f, HEAVE, HEAVE + 3, 'out'), 1.16, { ua: 2.05, fa: 1.9 }), blink: f < 6 ? 1 : 0 }, { x: lerp(XL, XK, prog(f, 86, 94, 'io')) + slide3(f) + tr, floor: YL, k, sd: 9 }); po.y += tr * .5
      const rc = kf(f, [[82, 0], [87, 1, 'outX'], [88, 1], [93, 0, 'io']]); if (rc > 0 && f < 88) { const J = J_(st, po); armTo(po, 'N', mix2(J.haN, [PHF[0] - .6 * k, PHF[1] - .3 * k], rc), null, { max: 3 }) }
      r = fig(s, po); if (f < 46) { const hq = r.J.hc; dizzy(s, [hq[0] - k * .1, hq[1] - k * lerp(1.25, 1.3, e)], k * lerp(.8, 1.3, e) * (1 - sstep((f - 40) / 6)), 36 + f) } }
    else if (f < DONK) { const b = mixPose(KB2, RAM3, E.outX(clamp(g / 2))), stz = 1 + .55 * clamp(g / 2); po = put({ ...b, ...sq(st, stz, { th: 1.75 * 1.45, sh: 1.7 * 1.45, ua: 2.5, fa: 2.3 }) }, { x: xD(g), floor: YL, k, sd: 9 }); r = fig(s, po) }
    else { const q = f - DONK, b = mixPose(RAM3, P('squash'), .55); po = put({ ...b, ...sq(st, kf(q, [[0, .62], [2, .52, 'out'], [4, .7, 'io']])), eyes: 'none' }, { x: X1D + 1.3 * k, floor: YL, k, sd: 9 }); r = fig(s, po) }
    // ---- the phone: where it came down; it rattles before anything comes out of it. Later in his hand
    const psz = k * lerp(1.6, 1.05, sstep((f - 80) / 8)), sh = f < 4 ? Math.sin((36 + f) * 2.6) : 0
    if (f < 88) top = phone(s, st, { x: PHF[0] + 2 * sh / ZC, y: PHF[1], a: 3 * sh, ...sqPhone(psz, 1), sd: 5, screen: 0 }).top
    else if (f < DONK) top = held(s, st, r.J, 'N', { size: psz / k }).top
    else { const q = f - DONK; top = [r.J.hc[0] + k * (1 + .9 * q), YL - k * (2.4 + 1.6 * q - .22 * q * q)]; phone(s, st, { x: top[0], y: top[1], a: -40 - 70 * q, h: k * 1.05, sd: 5 }) }
    // ---- the violet: it stands up, it nods when the tug gets there, it comes over when he pulls, it whips back, and it takes the hit
    const th = f < HEAVE ? (f >= TL1 + 6 ? 10 * ring(f - TL1 - 6, 2.4, 4) : 0) - (f >= TUG + 11 ? 16 * wob(f - TUG - 11, 3, 5) : 0) : g < 0 ? -72 * taut - 14 * prog(f, HEAVE + 4, GO3, 'lin') + (f > HEAVE + 5 ? (f % 2 ? 1.5 : -1.5) : 0) : f < DONK ? kf(g, [[0, -86], [3, 26, 'outX'], [6, -20, 'io'], [10, -30, 'io']]) : kf(f - DONK, [[0, 30], [2, 64, 'outX'], [4, 50, 'io']])
    const C = vrod(VXL, YL, STEM3, R3, th, 1, { p: f >= DONK ? 1 : 1.25 }), tipS = C[14]
    // ---- the line
    if (f >= LS && f < DONK) { const H = humps(f), step = clamp(9 / V.z, 3, 16), x1 = f < TL1 ? lerp(top[0], VXL, grown(f)) : VXL, c = (f - TUG) / 12, xc = lerp(top[0], VXL, c), tug = x => c >= 0 && c <= 1.1 ? 5.4 * k * (1 - .45 * c) * Math.exp(-(((x - xc) / (5 * k)) ** 2)) : 0
      const curl = [top, [top[0] + 8.5, top[1] - 7.5], [top[0] + 16.5, top[1] - 2], [top[0] + 10, top[1] + 4], [top[0] + 24, yl]], x0 = f < 88 ? top[0] + 24 : top[0] + 2.2 * k
      let base
      if (f < 88 && x1 < top[0] + 28) base = part(spline(curl, false, 8), clamp((x1 - top[0]) / 28))
      else { base = f < 88 ? spline(curl, false, 8) : [top, [top[0] + .7 * k, top[1] + 1.5 * k]]; for (let x = x0 + step; x < x1 - 1; x += step) base.push([x, yl - H(x, x0, x1) - tug(x)]); base.push([x1, f < TL1 ? yl : YL]) }
      if (taut <= 0) st.thread(s, base, { sd: 9 }); else { const N = 60, vib = (g < 0 ? 76 * ring(f - HEAVE - 2, 6, 3.4) + (f > HEAVE + 8 ? 7 * Math.sin(f * 2.6) : 0) : 9 * Math.sin(f * 2.1)) * taut, Q = []; for (let i = 0; i <= N; i++) { const t = i / N, a = pointAt(base, t), b = mix2(top, tipS, t); Q.push([lerp(a[0], b[0], taut), lerp(a[1], b[1], taut) + vib * Math.sin(Math.PI * t)]) } st.thread(s, Q, { sd: 9 }) } }
    violet(s, { C, u: prog(f, TL1 - 1, TL1 + 8, 'outX'), o: E.back(clamp((f - TL1 - 6) / 8)) * (1 + .14 * wob(f - TL1 - 14, 3, 5)), r: R3, sd: 4, leafAt: [.2] })
    // ---- what the floor says about it: skid marks while he is held, dust where he leaves, scratches and lines where he is dragged
    if (f >= HEAVE + 5 && g < 0) for (let i = 0; i < 3; i++) ln(s, [[po.x + (2.4 + i * 1.3) * k, YL - 6], [po.x + (4.2 + i * 1.3) * k, YL - 9]], { sd: 80 + i, drift: .2, once: 1 })
    if (f >= HEAVE && f < HEAVE + 6) ticks(s, st, [top[0] + k, top[1]], 1.4 * k, (2.4 + (f - HEAVE) * .3) * k, 5, { a0: -60, a1: 60, sd: 31 })
    if (g >= 0) { for (const [i, g0] of [0, 1.5].entries()) { const q = (g - g0) / 9; if (q >= 0 && q < 1) for (const [j, [dx, rr]] of [[0, 1.3], [-2.6, 1.9], [2.2, 1.1]].entries()) ln(s, circle(X0D + dx * k - 2 * k * q + i * 5 * k, YL - k * (.6 + 1.8 * q) - j * 6, rr * k * (1 + 1.5 * q), rr * k * .7 * (1 + 1.5 * q), 12), { sd: 70 + i * 3 + j, drift: .3, once: 1 }) }
      if (f < DONK) { if (g >= 1) { for (let j = 1; j <= 6; j++) { const xj = po.x - (5 + j * 5.5) * k * clamp(g / 3); ln(s, [[xj, YL - 4], [xj - 3.6 * k, YL - 7]], { sd: 60 + j, drift: .2, once: 1 }) } speed(s, po.x - 13 * k - 34 * k * clamp(g / 3), po.y - 2.1 * k, 5, 30 * k * clamp(g / 3), { dy: .85 * k, sd: 2 }) } }
      else { const q = f - DONK, c0 = [VXL - .4 * k, YL - 1.2 * k]; ticks(s, st, c0, 1.6 * k, (2.6 + q * .5) * k, 7, { a0: -170, a1: -20, sd: 33, jit: .5 }) } } } finally { s.u = u0 } }) },
  {cam:f=>{
    const t=f-GO3,track=flow(t,[[1,0],[4,.136],[8,.682],[10,1,.125]])
    return {x:960+(Z3*VXL-960)*track,y:540-119*track+6*wob(f-HEAVE,3,7),z:1}
  }})
  cue('far', LS, 'sprout'); for (let i = 0; i < NC; i++) cue('far', LS + 3 + i * 6, 'hump', { n: i, of: NC }); cue('far', TL1 - 1, 'rise'); cue('far', TL1 + 6, 'bloom'); cue('far', 83, 'take'); cue('far', 88, 'pick'); cue('far', TUG + 1, 'pluck', { v: .6 }); cue('far', TUG + 1, 'ripple', { d: 12, far: 1 }); cue('far', TUG + 12, 'nod'); cue('far', HEAVE - 6, 'creak', { d: 6 }); cue('far', HEAVE, 'twang'); cue('far', HEAVE + 4, 'strain', { d: GO3 - HEAVE - 4 })
  cue('far', GO3, 'zip'); cue('far', GO3 + 1, 'scrape', { d: DONK - GO3 - 1 }); cue('far', DONK, 'donk')

  // 4 · close, on the hit: his head is at its foot and it is bent right over. It whips back and shakes; he comes off it and lies there.
  //     It looks at him. He puts his hand on it, the whole hand: it shivers, winds itself down into a spring, and goes.
  //     It leaves him sitting, looking up after it; the phone lies where it came down
  const K5 = 124, F5 = 950, X5 = 150, H5 = 2.6 * K5, R5 = 54
  const at5 = (po, more = {}) => put({ ...po, ...more }, { x: X5, floor: F5, k: K5, sd: 13 })
  const OPEN = more => ({ ...P('point', more), hand: {} }), READY = OPEN({ aN: [-15, -56, -52] }), TOUCH = OPEN({ aN: [-22, -16, -12] }), BACKOFF = OPEN({ aN: [6, -96, -70], hd: -66, nk: -52 }), NOSE = P('nose'), SIT5 = P('sit'), SQP = { ...mixPose(P('ram'), P('squash'), .55), order: FLAT.order }
  const T1 = (() => { const J = J_(st, at5(TOUCH)); return polar(J.haN, J.hdirN, K5 * .1) })(), VX5 = T1[0] + 10, PH5 = VX5 + 1.7 * K5, GO5 = 96, HIT5 = [VX5 - .62 * K5, F5 - .62 * K5], NH5 = J_(st, at5(FLAT)).hc
  shot('flower', 108, (s, st, local) => { const f=local-3,k=K5
    // ---- he
    let r
    if (f < 12) { const u = flow(f,[[0,0],[3,.53],[7,1.09],[11,1]]), a = f < 0 ? SQP : mixPose(SQP, FLAT, clamp(f/7)), po = pin({ ...a, ...sq(st, flow(f,[[-3,.76,-.17],[-1,.48],[1,.64],[4,1.16],[8,.94],[12,1]])), eyes: 'none' }, mix2(HIT5, NH5, u), k, 13); r = fig(s, po) }
    else if (f<=GO5+1) {
      // Only the fingertip reacts. The palm stays within reach of the petals until they slap it upwards.
      const wait={...TOUCH,aN:[-15,-24,-20],aF:[72,2,0],hd:-56}
      const a=arcPose(f,[[12,FLAT],[22,FLAT],[30,NOSE,'back'],[40,NOSE],[45,{...NOSE,hd:NOSE.hd-11}],[51,{...READY,aN:[-12,-72,-87]}],[54,READY],[60,TOUCH,'lin'],[62,TOUCH],[65,{...wait,aN:[-19,-37,-26]},'lin'],[70,wait,'lin'],[96,wait],[97,{...wait,aN:[-24,-36,-35]},'lin']])
      const eye=flow(f,[[23,.03],[26,-.14],[37,-.08],[45,-.02],[62,0],[77,.14],[95,.14],[97,-.15]])
      const po=at5({...a,hd:a.hd+(f>=30?7*wob(f-30,3,5):0),eyes:f<16?'none':undefined,
        blink:(f>=16&&f<21)||(f>=34&&f<38)||(f>=75&&f<78)?1:0,gaze:[.12,eye],mouth:0,eyeR:f>91?1.23:1})
      if(f>=45)po.order=['lF','aF','T','lN','aN','neck','head']
      if(f>=54){
        const u=sstep((f-54)/6),dx=flow(f,[[58,-55],[60,-32],[62,-30],[65,-126],[73,-91],[85,-38],[96,-38],[97,-23]])
        const Y=flow(f,[[57,552],[60,624],[62,624],[65,479],[72,556],[86,708],[96,711],[97,584,-120]])
        armTo(po,'N',mix2(J_(st,po).haN,[VX5+dx,Y],u),null,{max:1.19})
      }
      r=fig(s,po)
    }else{
      // The rising petals lift his wrist. Shoulder, spine and knees follow in that order.
      const g=f-GO5
      const A={...OPEN({}),sp:[-8,-32],nk:-62,hd:-78,aN:[-37,-65,-64],aF:[57,-9,-22],lN:[180,-73,-156],lF:[178,-105,-178]},
        B={...A,sp:[-22,-48],nk:-85,hd:-102,aN:[-22,-73,-84],aF:[13,-29,-33],lN:[178,-95,-177],lF:[174,-124,-182]},
        C={...A,sp:[-37,-60],nk:-98,hd:-113,aN:[-13,-61,-77],aF:[-8,-26,-39],lN:[171,-116,-153],lF:[177,-154,-157]},
        D={...C,sp:[-50,-78],hd:-125,aN:[6,-51,-55],aF:[3,-17,-21],lN:[149,-148,-175],lF:[155,-164,-188]}
      const catchPose={...D,sp:[-42,-58],hd:-104,aN:[12,-32,-45],aF:[31,0,-27],lN:[143,-157,-173],lF:[150,-165,-181]}
      const a=act(g,[[2,A],[3,B,'lin'],[4,C,'lin'],[6,D,'lin'],[8,catchPose,'lin']])
      const lift=[0,0,32,115,188,183,153,99,22][g], sc=[1,1,1.08,1.11,1.06,1.02,.99,1.01,.99][g]
      const po=put({...a,...sq(st,sc),eyeR:1.65,mouth:'O',gaze:[.06,-.21],order:['aF','lF','T','lN','aN','neck','head']},
        {x:X5-66*sstep((g-1)/5),floor:F5-lift,k,sd:13})
      r=fig(s,po)
      if(g<6)ticks(s,st,r.J.hc,87+g*5,138+g*15,4,{a0:-164,a1:-102,sd:31})
    }
    const h = r.J.hc
    if (f < 5) ticks(s, st, [VX5 - 10, F5 - k * .7], k * .5, k * (.9 + f * .14), 7, { a0: -200, a1: -30, sd: 31 })
    if (f < 16) for (const [i, [du, dv]] of [[-1.2, -1.7], [-1.9, -1.2]].entries()) { const q = clamp((f+3) / 19), o = q < .35 ? E.out(q / .35) : 1 - E.in((q - .35) / .65), e = [h[0] + du * k * o, h[1] + dv * k * o - k * .5 * Math.sin(Math.PI * q)]; st.dot(s, e[0], e[1], k * .06) }
    if (f >= 8 && f < 28) dizzy(s, [h[0] - k * .1, h[1] - k * 1.25], k * .8, f)
    // ---- the phone: out of his hands when he hit, and down beside him
    { const t = clamp((f+3) / 12), t2 = clamp((f - 9) / 7), y0 = F5 - k * .2; phone(s, st, { x: PH5 + (137*t-68)*(1 - t) + 122*4*t*(1-t), y: f < 9 ? lerp(581,y0,t) - 1250*t*(1-t) : y0 - 40 * 4 * t2 * (1 - t2), a: f < 9 ? -4 - 341 * (1 - t) : -4 + 14 * (1 - t2), ...sqPhone(k * .9, f >= 9 && f < 12 ? .7 : 1), sd: 5 }); if (f >= 9 && f < 13) ticks(s, st, [PH5, F5 - 2], 60, 84, 4, { a0: -150, a1: -30, sd: 33 }) }
    // ---- the violet
    const th = f < 60 ? (f<0?flow(f,[[-3,39,13],[0,67]]):67*ring(f,2.3,3.9)) - (f >= 28 && f < 42 ? 7 * (Math.sin(Math.PI * clamp((f - 28) / 6)) + Math.sin(Math.PI * clamp((f - 35) / 6))) : 0) : f < 66 ? 8 * sstep((f - 60) / 2) + 5 * Math.sin((f - 60) * 2.4) : 4 * ring(f - 66, 3, 14)
    const nod = kf(f, [[0, 1], [16, 1], [20, 1.25, 'io'], [28, -1, 'back'], [60, -1], [70, 0, 'io'], [108, 0]])
    if (f < 70) { violet(s, { C: vrod(VX5, F5, H5, R5, th, nod, { p: f < 12 ? 1.1 : 1.5 }), r: R5, sd: 6, turn: 24 * (1 - nod) * .5 + th * .5, leafAt: [.12] }); if (f >= 60 && f < 64) ticks(s, st, [T1[0] + 14, T1[1]], 16, 34, 3, { a0: -50, a1: 50, sd: 35 }) }
    else if (f <= GO5) { const d=flow(f,[[70,0],[74,.06],[82,.81],[86,.92],[89,.87],[95,1],[96,1]]), sh = f>=80 ? (3+clamp((f-80)/14)*10)*Math.sin(1.1*(f-80)+.04*(f-80)**2) : 0, top = [VX5 + sh*.48, F5 - lerp(H5, k * 1.0, d)]; st.violet(s, { stem: [...coil([VX5, F5], top, 5, k * .2 * d + .5), [top[0], top[1] - R5 * .12 * (1 - d)], [top[0], top[1] + R5 * .3 * (1 - d)]], r: R5, sd: 6, leaves: 1, leafAt: [.05], flat: lerp(1, .45, d), turn: 12 * (1 - d) })
      if (d > .9) for (const e of [-1, 1]) for (let i = 0; i < 2; i++) ln(s, [[top[0] + e * (k * .78 + i * 16), top[1] - 14 + i * 22], [top[0] + e * (k * .9 + i * 16), top[1] - 22 + i * 26]], { sd: 40 + i + e, drift: .2, once: 1 }) }
    else {
      const g=f-GO5,t=g/7, tip=F5-124-[0,214,642,1124,1630,2120,2582,3036,3474][g]
      st.thread(s,spline([[VX5,F5],[VX5-4,lerp(F5,tip,.34)],[VX5+5,lerp(F5,tip,.7)],[VX5,tip]],false,10),{sd:8})
      st.violet(s,{stem:[[VX5,tip+53],[VX5,tip]],r:R5,sd:6,leaves:0})
      for(let i=0;i<5;i++){const x=VX5+(i%2?1:-1)*(88+40*i),y=tip+190+i*241
        if(y<F5-200) ln(s,[[x,y],[x+2,y+150]],{sd:60+i,once:1})}
    } },
    {cam:f=>({x:VX5,y:540+19*wob(f+1,3.3,8)+14*wob(f-101,3.5,10),z:1})})
  cue('flower',3+0, 'wobble', { v: 1.6 }); cue('flower',3+3, 'boing'); cue('flower',3+8, 'dizzy', { d: 18 }); cue('flower',3+9, 'clack', { v: .6 }); cue('flower',3+22, 'turn'); cue('flower',3+31, 'nod'); cue('flower',3+38, 'nod'); cue('flower',3+60, 'pat'); cue('flower',3+60, 'tink'); cue('flower',3+61, 'shiver', { d: 6 }); cue('flower',3+70, 'crank', { d: 14 }); cue('flower',3+82, 'rattle', { d: 12 }); cue('flower',3+GO5, 'shoot'); cue('tall',0,'thud',{v:.72})
}
