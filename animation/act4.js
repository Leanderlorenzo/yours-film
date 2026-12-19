import {flow,arcPose} from './engine/motion.js'
// IV · the other side, and both. One take for the other one: it lands on him, he sits up and retrieves it from the floor, looks at it, and the line comes out of it
// and goes round him; he gets up, it goes round again, and then there is no stopping it. Cut on his jump to both sides. They see each other.
// It grows between them, and goes. Everything leaves the picture; we go up with the phone, it stops, and falls. Cut, as wide as in the storyboard:
// somebody lies there, the phone is a speck coming down from the top of the picture, and behind it, on the hit: Mod the world.
import { TAU, RAD, lerp, clamp, hash2, rng, spline, polar, mix2, circle, cut, pointAt } from './engine/k.js'
import { mirror } from './engine/poses.js'
import { VIO, A, closed } from './engine/styles.js'
import { phone, wallPath, bump, shake, sum, ticks } from './engine/props.js'
import { drawer, dancer, bird, fish, skull, bone, eye, crown, arrow, cross, star, teeth, sixHand } from './engine/motifs.js'
import { cow, giraffe, house, sunflower, rocket } from './engine/things.js'
import { write } from './engine/script.js'
import { FPS, E, kf, wob, ring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, RING, RING_K, wall, held, inset, G } from './boards.js'
import { st, P, put, pin, fig, ln, part, morph, shakeCam, speed, vstem, violet, word, cue, SQH, legTo, armTo, tail, sqPhone } from './kit.js'
import { worldAt } from './act2.js'
import { BASE, WY, lying, flipPut, leftOf, rightOf, rounds } from './side.js'

export function addAct4({ shot }) {
  // 15 · Over his knees, two bounces, still. Let his eyes find it a beat before his hand does.
  const KB = 86, BB = 980, XB = 1150, WB = 210, HIT = 12
  const REST = P('back'), UPB = { ...REST, sp: [181, 178], nk: 176, hd: 180, aN: [-80, -93, -90], aF: [-104, -87, -90], lN: [-66, -84, -70], lF: [-48, -76, -60], order: ['aF', 'lF', 'T', 'lN', 'aN', 'neck', 'head'] }, UPB2 = { ...UPB, aN: [-74, -100, -96], aF: [-112, -80, -84], lN: [-58, -92, -76], lF: [-40, -70, -52] }, FLATB = { ...UPB, aN: [6, 2, 0], aF: [-8, -3, 0], lN: [2, -2, 0], lF: [-6, 3, 0] }
  // The knees and the wrists fold at different times. Two diminishing heel taps.
  const startle=g=>arcPose(g,[
    [0,UPB],[2,{...UPB,lN:[-80,-105,-135],aN:[-67,-83,-58]}],
    [6,UPB2],[9,{...UPB2,lN:[-44,-73,-93],aN:[-40,-73,-92],aF:[-72,-87,-90]}],
    [13,{...FLATB,lN:[-10,-22,-53],lF:[-20,-36,-73],aN:[-11,-16,-48],aF:[-19,-28,-62]}],
    [14,FLATB],[17,{...FLATB,lN:[-17,-12,-34],lF:[-9,-21,-39],aN:[-7,-14,-13],aF:[-13,-21,-36]}],
    [21,FLATB],[23,{...FLATB,lF:[-9,-1,-10],aF:[-10,-5,-8]}],[26,FLATB]
  ],{lF:[0,.42,.82],aF:[0,.39,.78]})
  const SITA = P('sit', { nk: -100, hd: -100 }), RUBH = { ...SITA, sp: [-98, -92], aN: [-64, -150, -166], nk: -96, hd: -88, lenN: { ua: 1.2, fa: 1.1 } }, LOOKD = { ...P('sitlook'), sp: [-64, -48], nk: -36, hd: -27, aN: [24, -6, -10], aF: [34, 4, 0], gaze: [.06, .12] }, SITL = P('sitlook', { gaze: [.06, .04] }), SITL2 = { ...SITL, hd: -66, nk: -76 }
  const STL = { ...P('stand'), sp: [-90, -92], nk: -94, hd: -98, aN: [-24, -66, -86], aF: [70, 84, 90], gaze: [.08, -.04] }, MIC = P('mic', { mouth: 'O' })
  const D1 = P('dance', { mouth: 'O' }), D2 = { ...D1, sp: [-96, -80], nk: -100, hd: -118, aN: [-18, -112, -160], aF: [-140, -62, -20], lN: [-8, 44, -30], lF: [88, 96, 0] }, D3 = { ...D1, sp: [-90, -92], aN: [-150, -100, -60], aF: [-30, -80, -120], lN: [70, 110, 0], lF: [110, 70, 0] }, JUMP = { ...P('stand'), sp: [-90, -94], nk: -96, hd: -110, aN: [-62, -80, -90], aF: [-118, -100, -90], lN: [78, 104, 30], lF: [104, 80, 40], mouth: 'O' }
  // how many rounds there are at picture f, and how far the newest has been drawn (null: it is whole)
  const DRAWN = [[100, 122], [136, 148], [148, 156], [156, 162]], NUTS = 192, END = 240
  const roundsAt = f => { for (const [i, [a, b]] of DRAWN.entries()) { if (f < a) return { n: i, dr: null }; if (f < b) return { n: i + 1, dr: E.io(clamp((f - a) / (b - a))) } } if (f < NUTS) return { n: Math.min(9, 4 + Math.max(0, (f - 162) / 6)), dr: null }; return { n: 9 + 27 * E.io(clamp((f - NUTS) / 42)), dr: null } }
  shot('other', END, (s, st, f) => { const k = KB, g = f - HIT, R = roundsAt(f)
    const press = clamp(((R.n ?? 0) - 12) / 20), Wn = wallPath(1080, WB, sum(bump(600, -74 * press, 330), shake(600 + f * 5, 12 * press, 120, 500)))
    leftOf(s, Wn, () => worldAt(s, { x: WB - 3000 * .3 - 50, y: BB - (G - 14) * .3, sc: .3, t: 900 + f, sky: 1 })); 
    // ---- he
    let po, a
    if (g < 0) po = lying(f, { x: XB, k, floor: BB, sd: 59 })
    else if (g < 30) { a = startle(g); const u = flow(g,[[0,.83],[2,1.03],[5,.98],[10,.41],[14,0]]); po = flipPut({ ...a, ...morph(u, .8, { head: 1.5, headW: .5, th: 2.4, sh: 2.4, ua: 2.0, fa: 1.9 }), eyes: g < 14 ? 'none' : undefined, blink: g >= 14 && g < 18 ? 1 : 0 }, { x: XB, floor: BB, k, sd: 59 }) }
    else { const rub = f >= 62 && f < 72 ? Math.sin(TAU * (f - 62) / 5) : 0, i = Math.floor((f - NUTS) / 12), u = ((f - NUTS) % 12) / 12, K = [D1, D2, D3, D2]
      a = f < NUTS ? arcPose(f,[
        [42,FLATB],[47,FLATB],[51,{...FLATB,sp:[187,206],hd:-123,lF:[-33,-11,-52],aN:[-31,-61,-67]}],
        [57,{...SITA,sp:[-81,-70],hd:-82}],[62,RUBH],[71,RUBH],[74,{...RUBH,hd:-46,nk:-64}],
        [82,LOOKD],[86,LOOKD],[94,{...SITL,sp:[-92,-82],hd:-54}],[100,{...SITL,sp:[-105,-101],hd:-85}],
        [111,{...SITL2,sp:[-83,-77],hd:-57}],[119,{...SITL2,sp:[-88,-85],hd:-79}],
        [125,{...SITL,sp:[-74,-57],hd:-62}],[134,{...STL,sp:[-97,-98],hd:-89}],[140,{...STL,hd:-63}],
        [148,STL],[160,MIC],[174,{...MIC,sp:[-95,-105],hd:-116}],[180,MIC],
        [188,{...MIC,sp:[-78,-64],nk:-59,hd:-64}],[NUTS,D1]
      ],{aF:[0,.64,1.1],aN:[0,.32,.48],hd:.28})
        : f>=228?arcPose(f,[[228,D2],[231,{...D2,sp:[-65,-62],hd:-77,aN:[-2,24,2],aF:[-173,-208,-191]}],[235,JUMP],[240,{...JUMP,lF:[121,88,70]}]],{aN:[0,.3,.65],lF:[0,.5,1.1]})
        : mixPose(K[i%4],K[(i+1)%4],sstep(clamp(u*1.36)))
      if(f>=57&&f<=81){
        const k=sstep((f-57)/5)*(1-sstep((f-74)/7))
        a.lenN={ua:1+.2*k,fa:1+.1*k}
      }
      const b = { ...a, blink: (f >= 44 && f < 50) || (f >= 92 && f < 95)||(f>=115&&f<=117)||(f>=130&&f<132) ? 1 : 0 }; if (rub) b.aN = [a.aN[0] + 5 * rub, a.aN[1] + 9 * rub, a.aN[2]]
      const beat = f >= 162 && f < NUTS ? Math.abs(Math.sin(Math.PI * (f - 162) / 6)) : 0, hop = f >= NUTS ? Math.abs(Math.sin(Math.PI * (f - NUTS) / 12)) : 0, jump = f >= END - 8 ? Math.sin(Math.PI * clamp((f - (END - 8)) / 12)) : 0, popup = f >= 126 && f < 140 ? Math.sin(Math.PI * clamp((f - 126) / 14)) : 0
      po = flipPut({ ...b, ...sq(st,flow(f,[[42,1],[51,.91],[57,1.08],[63,1],[122,1],[125,.90],[132,1.07],[138,.974],[142,1],[184,1],[188,.85],[192,1],[227,1],[231,.76],[234,1.25],[239,1]])+.05*beat+.035*hop) }, { x: XB + (f >= NUTS ? 30 * Math.sin((f - NUTS) / 26) : 0), floor: BB, k, sd: 59 }); po.y -= 14 * beat + 34 * hop + 60 * popup + 130 * jump }
    // Lift the heel of the phone last. Bring it in to read, check underneath, and turn the wrist to draw.
    const onFloor=[619,BB-21],grip=85
    let phoneAngle
    if(f>=73&&f<158){
      const A=J_(st,po),take=sstep((f-73)/10),rise=flow(f,[[86,0],[90,.14],[98,1.045],[102,1]]),read=sstep((f-100)/10),
        stand=sstep((f-122)/14),freedom=sstep((f-144)/14),turn=sstep((f-114)/8),
        offX=-236+79*read-43*turn-15*stand,
        offY=36+12*read-36*turn-35*stand-65*sstep((f-137)/9),
        to=[A.hc[0]+offX,A.hc[1]+offY],next=mix2(onFloor,to,rise),
        dest=mix2(mix2(A.haN,next,take),A.haN,freedom)
      dest[1]-=65*Math.sin(Math.PI*take)+74*Math.sin(Math.PI*rise)
      const palm=180+49*rise-13*read-23*turn+27*stand
      armTo(po,'N',dest,lerp(lerp(A.hdirN,palm,take),A.hdirN,freedom),{bend:-1,max:5})
      const help=sstep((f-89)/10)*(1-sstep((f-114)/12))
      if(help>0)armTo(po,'F',mix2(A.haF,[dest[0]+14,dest[1]+32],help),lerp(A.hdirF,203,help),{bend:-1,max:3})
      const tilt=flow(f,[[85,180],[89,187],[96,282],[100,268],[110,248],[114,250],[122,294],[129,283],[136,257],[144,280],[150,270]])
      phoneAngle=lerp(tilt,A.hdirN+20,freedom)
      po.gaze=[.11,.08*(1-stand)];po.eyeR=1+.22*read*(1-turn)
      if(f>=99&&f<104)po.mouth='o'
      po.order=['aF','lF','T','lN','aN','neck','head']
    }
    // ---- his rounds, and the line that draws them
    const J0 = J_(st, po), hadPhone = f >= grip; let r
    if (R.n > 0) { const ro = rounds(po, R.n, { gap: f < NUTS ? .3 : lerp(.3, .36, clamp((f - NUTS) / 30)), breath: f / 3, ...(R.dr != null ? { draw: R.dr } : {}) }); if (R.dr != null) { ro.echo = R.n; ro.echoPop = 1; ro.echoFrom = polar(J0.haN,phoneAngle??(J0.hdirN+20),k*.475) }
      rightOf(s, Wn, () => { r = fig(s, ro) }); if (R.dr != null && ro.echoTip) { const t0 = polar(J0.haN,phoneAngle??(J0.hdirN+20),k*.475); ln(s, spline([t0, mix2(t0, ro.echoTip, .5).map((v, i2) => v + (i2 ? -30 : 20)), ro.echoTip]), { sd: 11 }) } }
    else r = fig(s, po)
    wall(s, st, Wn, { sd: 30 })
    // ---- the phone
    const h = r.J.hc
    // Carry the phone's screen-space trajectory across the cut. The last third is the fastest.
    if(g<0){
      const t=clamp(f/HIT),x=lerp(1660,1437,t),y=435+453*(.57*t+.43*t*t)
      phone(s,st,{x,y,a:-124-56*t,h:117+24*t,w:k*.46,sd:5,screen:0})
      for(let i=-1;i<3;i++){
        const y0=y-61-Math.abs(i)*11
        ln(s,[[x+27+i*19,y0],[x+72+i*22,y0-91-72*t-14*(i%2)]],{sd:21+i,drift:.23,once:1})
      }
    }
    else if(!hadPhone){
      const u=clamp((g-2)/23),b=clamp((g-25)/8),c=clamp((g-33)/5)
      const x=lerp(1437,onFloor[0]+58,u)-46*b-12*c
      const y=lerp(888,onFloor[1]-6,u)-525*4*u*(1-u)-70*4*b*(1-b)-17*4*c*(1-c)+6*b
      phone(s,st,{x,y,a:-180-345*u-15*b+13*Math.sin(Math.PI*b)-4*Math.sin(Math.PI*c),
        h:k*lerp(1.6,.95,sstep(u)),w:k*lerp(.48,.494,u),sd:41,bend:g<3?-.075:0})
      if(g<5)ticks(s,st,[h[0]-8,h[1]-k*.64],k*.66,k*(1.06+g*.1),7,{a0:-160,a1:-20,sd:31})
      for(const at of [25,33])if(g>=at&&g<at+3)ticks(s,st,[x,BB],40,66,4,{a0:-158,a1:-26,sd:33})
    } else held(s,st,r.J,'N',{size:.95,turn:phoneAngle==null?20:phoneAngle-r.J.hdirN})
    if (g >= 0 && g < 14) for (const [i, [du, dv]] of [[1.4, -1.5], [1.9, -1.15]].entries()) { const q = g / 14, o = q < .35 ? E.out(q / .35) : 1 - E.in((q - .35) / .65), e = [h[0] + du * k * o, h[1] + dv * k * o]; st.dot(s, e[0], e[1], k * .06); if (q < .4) ln(s, [[e[0] - k * .2, e[1] + k * .16], [e[0] - k * .42, e[1] + k * .34]], { sd: 70 + i, drift: .2, once: 1 }) }
    if (f >= 32 && f < 46) ln(s, Array.from({ length: 26 }, (_, i) => polar([h[0] + k * .1, h[1] - k * 1.2], i * 42 + f * 22, (3 + i * .9) * 1.4)), { sd: 60, drift: .2, w: st.pen * .8 }) },
  { cam: f => f >= HIT && f < HIT + 12 ? shakeCam(f, HIT, 16) : null })
  cue('other', 0, 'fall', { d: 12, short: 1 }); cue('other', HIT, 'bonk', { big: 1 }); cue('other', HIT + 3, 'boing', { up: 1 }); cue('other', HIT + 14, 'thud'); cue('other', HIT + 25, 'clack', { v: .8 }); cue('other', HIT + 33, 'clack', { v: .38 }); cue('other', 32, 'dizzy', { d: 12 }); cue('other', 52, 'situp'); cue('other', 62, 'rub', { d: 10 }); cue('other', 77, 'stretch',{d:6,v:.32}); cue('other', 85, 'pick')
  for (const [i, [a, b]] of DRAWN.entries()) { cue('other', a, 'draw', { d: b - a, hi: i }); cue('other', b, 'round', { n: i }) } for (let i = 5; i <= 9; i++) cue('other', 162 + (i - 4) * 6, 'round', { n: i - 1 }); cue('other', 128, 'whee'); cue('other', END - 8, 'whee', { up: 1 })
  for (let i = 0; i < 4; i++) cue('other', NUTS + i * 12, 'stomp', { n: i })

  // 16 · they see each other. He lands, his rounds reach the wall and it hums; the first one has both hands on it. He stops, turns; hold. And in the line between them, a knot
  shot('look', 72, (s, st, f) => { const wx = 960, D = drawer(s, st), hum = 1 + .6 * Math.sin(f / 4), Wl = wallPath(1080, wx); leftOf(s, Wl, () => worldAt(s, { x: wx - 3000 * .56 - 110, y: WY(.56), sc: .56, t: 1200 + f, sky: 1 }))
    const turn = prog(f, 14, 26, 'io'), stn = { ...P('stand'), nk: -88, hd: -84, aN: [70, -40, -60] }, a = arcPose(f,[[0,JUMP],[4,{...D1,sp:[-72,-59],hd:-79}],[9,{...D1,hd:-112}],[14,D1],[18,{...D1,hd:-63}],[26,stn],[43,stn],[51,{...stn,sp:[-99,-104],hd:-101}],[59,{...stn,sp:[-79,-68],hd:-59}],[69,{...stn,sp:[-75,-62],hd:-55,aN:[28,4,0]}]],{aN:[0,.6,1.15],hd:.3}), kn = prog(f, 48, 56, 'back'), gz = kn > 0 ? [.1, .16] : [.1, 0], land = f < 4 ? 1 - f / 4 : 0
    const po = flipPut({ ...a, gaze: gz, blink: f >= 44 && f < 48 ? 1 : 0, ...(f < 8 ? sq(st, 1 - .12 * Math.sin(Math.PI * clamp((f - 3) / 5))) : {}) }, { x: wx + 170, floor: BASE, k: 34, sd: 59 }); po.y -= 46 * land; let r; rightOf(s, Wl, () => { r = fig(s, rounds(po, 36, { gap: .38, grow: .05, breath: f / 4 })) })
    for (const d of [-9, 0, 10]) wall(s, st, wallPath(1080, wx + d, shake(540 + d * 20 + f * 6, (d ? 7 : 4) * hum, 90, 700)), { sd: 30 + d, once: 1 })
    { const LN = P('lean'), ST = { ...P('stand'), sp: [-88, -84], nk: -80, hd: -72 - 8 * turn, aN: [96, 86, 90], aF: [84, 92, 90] }, x0 = wx - 8 - J_(st, put(LN, { x: 0, floor: BASE, k: 34, sd: 21 })).haN[0], ps = arcPose(f, [[0, ST], [48, ST], [53, { ...ST, sp: [-98, -102], nk: -100, hd: -92, aN: [40, -30, -50], aF: [60, 10, 0] }, 'outX'], [58, { ...ST, sp: [-98, -102], nk: -100, hd: -92, aN: [40, -30, -50], aF: [60, 10, 0] }], [68, LN, 'io'], [72, LN]]); const hold=put({ ...ps, gaze: kn > 0 ? [.1, .1] : [.1, 0], blink: f >= 40 && f < 44 ? 1 : 0, mouth: f >= 50 && f < 60 ? 'o' : 0 }, { x: x0 - 10 * prog(f, 48, 53, 'outX') * (1 - prog(f, 58, 68, 'io')), floor: BASE, k: 34, sd: 21 })
      if(f>58){
        const approach=sstep((f-58)/10)
        for(const [S,Y] of [['N',732],['F',795]]){
          const J=J_(st,hold),A=J['ha'+S]
          armTo(hold,S,mix2(A,[wx-13+shake(360+f*6,7*hum,90,700)(Y),Y],approach),lerp(J['hdir'+S],-88,approach),{max:3,bend:1})
        }
      }
      fig(s,hold) } held(s, st, r.J, 'N', { size: .9 })
    if (kn > 0) { const c = [wx + 2, 610]; st.hide(s, circle(c[0], c[1], 30 * kn, 34 * kn, 14)); D.knot(c, 30 * kn * (1 + .1 * Math.sin(f / 2)), ['graphite', 'vio2', 'red', 'cyan'], { sd: 7, n: 7 }); if (f < 64) ticks(s, st, c, 44, 60 + (f - 48) * 2, 7, { sd: 91, jit: .6 }) } })
  cue('look', 3, 'stomp', { big: 1 }); cue('look', 6, 'hum', { d: 64 }); cue('look', 20, 'turn'); cue('look', 30, 'meet'); cue('look', 48, 'knot')

  // 17 · it grows, from the inside. In breaths, each larger than the last, until both worlds are pressed flat against the sides and the two push back with everything they have
  shot('swell', 84, (s, st, f) => {
    // The last squeeze shudders around a fixed axis. The outline and palms use the same pressure curve.
    const panic=sstep((f-59)/19), hz=(f-61)*1.02+.029*(f-61)**2,
      pulse=panic*Math.sin(hz),jolt=panic*Math.cos(hz*.89),
      c=[960+26*pulse,610+30*sstep(f/8)+20*jolt], D = drawer(s, st), g=flow(f,[[0,.051],[3,.069],[8,.169],[12,.142],[18,.132],[23,.112],
        [26,.16],[31,.413],[36,.38],[42,.351],[47,.312],[50,.35],[56,.798],[62,.737],[67,.706],
        [72,.786],[79,1.035],[81,.96],[83,.736,-.15]]), W=575*g+panic*9*Math.sin(hz), sh=18*pulse
    const LX = y => 960 - W * Math.max(0, Math.sin(Math.PI * clamp((y - 20) / 1260))) ** .62 + 13*g*Math.sin(y*.018+f*.26)+panic*17*Math.sin(y*.027+hz)+sh*.4, edge = LX(640), room = Math.max(60, edge - 40), zx = clamp(room / 850, .13, 1), z = 1 + .7 * g
    // No anamorphic squeeze. The rim displaces the crowd, then the knees and stems take the load.
    const lag=(d)=>clamp(flow(f-d,[[0,0],[4,.05],[9,.21],[17,.11],[24,.09],[33,.52],
        [43,.34],[49,.28],[59,.86],[67,.69],[78,1],[83,.82]]))
    const push=lag(0), recoil=lag(0)-lag(3),
      origin=815-1680-272*g-38*push+4*pulse
    inset(s,{clip:[-400,-220,edge+397,1580]},()=>worldAt(s,{
      x:origin,y:WY(.56),sc:.56,t:1296+f,sky:1,line:[-500,3350],
      fold:{force:push,neck:lag(2),flowers:lag(3),cottage:lag(5),spring:recoil*1.5,
        human:[lag(1),lag(0),lag(2)],hop:[0,28*push,104*push],lift:lag(3)}
    }))
    // Follow the outline from the last drawing of their meeting. Let the coloured echoes
    // slip away from the central figure as both characters put their weight against the knot.
    const echo0=flipPut({...P('stand'),sp:[-75,-62],hd:-55,nk:-88,aN:[28,4,0]},
        {x:1130,k:34,sd:59,floor:BASE})
    const release=sstep(f/15), slide=1920-edge+170+950*release*zx*z,
      cutAt=1920-edge+150*release
    inset(s,{x:slide-1130*z*zx,y:863*(1-z),z,zx,clip:[cutAt,-10,2000,1100]},
      ()=>fig(s,{...rounds(echo0,36,{gap:.38,grow:.05,breath:(72+f)/4}),echoOnly:1}))
    const Lc = [], Rc = []; for (let y = -90; y <= 1170; y += 30) { Lc.push([LX(y), y]); Rc.push([1920 - LX(y), y]) } const belly = [...Lc, ...Rc.slice().reverse()]; st.hide(s, belly); const q = clamp(g+.044*pulse, 0, 1.1)
    // The interior wheel turns inside the membrane. The two sets of marks slip against one another.
    const spin=(a,fn)=>{
      const layers=[s.pap,s.col,s.m,s.cel]
      for(const ctx of layers){ctx.save();ctx.translate(...c);ctx.rotate(a);ctx.translate(-c[0],-c[1])}
      try{fn()}finally{for(const ctx of layers)ctx.restore()}
    }
    const force=.025*f+.000145*f*f+.77*g+.118*pulse+.55*panic, phase=Math.sin(.32*f)
    s.clip(belly,()=>{
    spin(force,()=>{
    if (g > .12) { D.field(circle(c[0] - 130 * q, c[1] + 40 * q, 300 * q, 270 * q, 20), 'pink', { dir: 78, w: 88 * q + 8, sd: 3 }); D.field(circle(c[0] + 170 * q, c[1] - 170 * q, 270 * q, 200 * q, 20), 'orange', { dir: -28, w: 62 * q + 8, sd: 5 }); const Q = circle(c[0] + 90 * q, c[1] + 250 * q, 260 * q, 170 * q, 20); D.wash(Q, 'sky', { sd: 6, a: .7, edge: .4, mottle: .8 }); D.paint(Q, 'sky', { dir: 12, w: 50 * q + 6, sd: 7, cover: .5, dry: .95 }); D.paint(circle(c[0] - 210 * q, c[1] - 230 * q, 190 * q, 150 * q, 20), 'lav', { dir: 50, w: 44 * q + 6, sd: 9, cover: .85, dry: .7 }) }
    if (g > .3) { eye(D, { x: c[0] - 420 * q, y: c[1] - 90 * q, s: 2.3 * q, r: -24 + f }, 51); sixHand(D, { x: c[0] + 200 * q, y: c[1] - 520 * q, s: 1.7 * q, r: 24 - f * .6 }, 49); teeth(D, { x: c[0] - 250 * q, y: c[1] + 290 * q, s: 2 * q, r: 14 }, 6, 55); skull(D, { x: c[0] + 300 * q, y: c[1] + 150 * q, s: 1.8 * q, r: -16 + f * .8 }, 35); crown(D, { x: c[0] - 60 * q, y: c[1] - 430 * q, s: 2 * q, r: -10 }, 19) }
    })
    spin(-force*1.49,()=>{
    for (let i = 0; i < 6; i++) { const Q = spline(circle(c[0] + 20 * Math.sin(i * 2), c[1] + 14 * Math.cos(i * 3), (250 + i * 44 + 36*Math.sin(.19*f+i)) * q, (230 + i * 50 + 25*Math.cos(.23*f+i)) * q, 16).slice(0, -1).map((p, j) => [p[0] + (hash2(i, j) - .5) * 30 * q, p[1] + (hash2(i + 9, j) - .5) * 30 * q]), true, 5); if (i % 2) s.crayon(closed(Q), { c: RING[i % RING.length], w: 5, sd: 70 + i, a: .9 }); else ln(s, closed(Q), { sd: 70 + i, drift: 2 }) }
    D.knot(c, 26 + 400 * q, ['graphite', 'vio2', 'red', 'cyan', 'black'], { sd: 7, n: Math.round(8 + 18 * clamp(q)), w: 4.4 }); D.knot([c[0] + 30 * q, c[1] + 40 * q], 14 + 240 * q, ['black', 'blue', 'orange'], { sd: 9, n: Math.round(5 + 7 * clamp(q)), w: 3.6 }); if (q > .3) D.mass(circle(c[0], c[1], 90 * q, 100 * q, 14), { key: 'violet', sd: 11, gap: 7 })
    })
    })
    ln(s, Lc, { sd: 30 }); ln(s, Rc, { sd: 32 }); if (g > .3) for (const [i, y] of [200, 330, 470, 640, 800, 930].entries()) for (const d of [-1, 1]) { const x = d < 0 ? LX(y) : 1920 - LX(y); ln(s, [[x + d * 26, y + (i % 2 ? 10 : -8)], [x + d * (62 + 16 * (i % 3)), y + (i % 2 ? 18 : -14)]], { sd: 40 + i * 2 + d, drift: .2, once: 1 }) }
    if(panic>.08)for(const d of [-1,1])for(let j=0;j<3;j++){
      const y0=235+155*j+(f%2)*13
      for(let i=0;i<2;i++){
        const Q=Array.from({length:9},(_,n)=>{
          const y=y0+n*(6+3*panic),v=LX(y)-36-16*i-10*jolt
          return [d===1?v:1920-v,y]
        })
        ln(s,Q,{sd:261+i*9+j,once:1,drift:.7,w:2.6*panic})
      }
    }
    // Opposed pairs of hands have a fixed height. Knees, spine and elbows absorb the load.
    for(const side of [1,-1]){
      const off=side===1?0:2, load=clamp(g*1.21), drive=.5-.5*Math.cos(TAU*(f+off)/24),
        strain=sstep((f-69)/11),K=36,X=side===1?x=>x:x=>1920-x,
        pressIn=sstep(f/8),x=lerp(side===1?835:790,edge-176-48*load+31*drive-21*strain+6*jolt,pressIn),
        y=lerp(863,BASE-109-23*load+18*drive+7*strain+5*pulse,pressIn),
        po={...P('lean'),...sq(st,.97+.17*load+.09*drive),x,y,k:K,sd:side===1?21:59,
          sp:[lerp(side===1?-82:-75,-53+21*drive,pressIn),lerp(side===1?-76:-62,-43+16*drive-4*strain,pressIn)],nk:-68+19*drive,hd:-63+11*drive-8*load+7*jolt,
          eyeR:1.16,gaze:[.12,-.04],blink:drive>.96||f===81?1:0,mouth:drive>.66?'o':0,
          order:['aF','lF','T','lN','aN','neck','head']}
      for(const [S,yy] of [['N',732],['F',795]]){
        const xx=LX(yy)-5.7
        armTo(po,S,[xx,yy],-89,{max:4,bend:S==='N'?-1:1})
      }
      const stance=clamp((f+off)/12),slip=Math.sin(Math.PI*clamp(((f+off)%24)/11))*load
      legTo(po,'N',[x+24-47*drive,BASE-6],0,{max:1.64})
      legTo(po,'F',[Math.max(14,x-102-23*load),BASE-16-13*slip],20+29*slip,{max:2,bend:1})
      fig(s,side===1?po:{...mirror(po),x:X(x)})
      if(load>.29) for(let i=0;i<3;i++){
        const xx=x-115-i*29,yy=BASE-8-7*i
        ln(s,[[X(xx-70*load),yy],[X(xx),yy-3]],{sd:81+i,once:1})
      }
    }
    // A loose, tilted orbit with a trailing wrist roll. The phone disappears into the ink.
    const orbit=t=>{
      const u=sstep(t/12),infall=clamp((t-51)/18), phase=.97-.082*t-.00099*t*t-.006*Math.max(0,t-48)**2,
        rad=(178+95*sstep((t-8)/25)+109*sstep((t-31)/18)+29*Math.sin(2*phase+.5))*(1-infall**2.3),
        x=960+rad*(Math.cos(phase)+.13*Math.sin(phase)),
        y=640+rad*.89*Math.sin(phase)-.16*rad*Math.cos(phase)+17*Math.sin(phase*3)*(1-infall)
      return mix2([985,805],[x,y],u)
    }
    if(f<69){
      const p=orbit(f),suck=clamp((f-57)/12),u=sstep(f/11),h=(31+24*u+10*Math.sin(.16*f)**2)*(1-suck**2),
        rot=180+60*sstep(f/6)-6.3*f-.069*f*f+19*Math.sin(.36*f)*u+34*wob(f-48,1.65,2.2)
      if(f>5&&f<68)for(let j=0;j<2;j++){
        const Q=Array.from({length:14},(_,i)=>orbit(f-(.7+i*.19)*(1+.23*j)))
        ln(s,Q.map(([x,y])=>[x+8*j,y+11*j]),{sd:136+j,once:1,w:st.pen*.78})
      }
      if(h>4)phone(s,st,{x:p[0],y:p[1],a:rot,h,sd:5,screen:h>40})
    }
  })
  for (const [i, f] of [0, 24, 48, 72].entries()) cue('swell', f, 'breath', { n: i, d: [8, 10, 12, 10][i] }); cue('swell', 72, 'rattle', { d: 12 }); cue('swell', 0, 'swell', { d: 84 })

  // 19 · plop. Through the wall, through both worlds, through the edge of the picture, and it keeps going: everything leaves. We go up with the phone:
  //      long and thin while it is fast, short and wide where it stops; there it turns over, and it falls. We cut while it is still falling
  const TOP = 32, DROP = 34, CUT = 60, KE = 17, ZE = KE / 28, YE = 1000, XE = 1530, HE0 = J_(st, lying(0, { x: XE, k: KE, floor: YE, sd: 3 })).hc, PXE = HE0[0] - .5 * KE
  shot('plop', CUT, (s, st, f) => { const c0 = [960, 640], D = drawer(s, st), r = rng(91)
    // everything is on its way out, faster than the picture can hold it, and falls away as we go up
    const o =  .54+1.18*(1-(1-clamp(f/19))**2) + 1.7 * Math.max(0, (f - 6) / 34) ** 1.35, up=1840*(1-(1-clamp(f/TOP))**2), fall = f > 10 ? .34 * (f - 10) ** 2 : 0, c = [c0[0], c0[1] + up + fall], gone = f > 37
    const vis = p => p[0] > -260 && p[0] < 2180 && p[1] > -260 && p[1] < 1340, clear = p => (Math.abs(p[0] - 986) > 170 || p[1] > c[1] - 260) && vis(p), KEYS = ['graphite', 'vio2', 'red', 'cyan', 'black', 'blue', 'orange'], at = (a, d) => polar(c, a, d * o), spin = f * 5
    if (!gone) {
      for (let i = 0; i < 13; i++) { const a = i * 27.7 + r.s() * 9, d = r.r(300, 900), p = at(a, d), rx = r.r(110, 230), key = ['pink', 'orange', 'sky', 'lav', 'ochre', 'pink', 'orange'][i % 7], ry = r.r(34, 78), wd = r.r(38, 66), dr = .5 + .4 * r(); const js = Array.from({ length: 6 }, () => [r.s() * 9, r.r(20, 260), r.r(3, 11)]); if (!clear(p)) continue
        D.paint(circle(p[0], p[1], rx * (.4 + .6 * Math.min(o, 1.6)), ry, 14, 0, a), key, { dir: a, w: wd, sd: 3 + i, cover: .9, dry: dr, rag: .6 }); for (const [j, [da, dd, rr]] of js.entries()) { const q = polar(p, a + da, (rx + dd) * o); if (clear(q)) s.dot(q[0], q[1], rr, { c: A[key], layer: 'pap', sd: i * 9 + j }) } }
      for (let i = 0; i < 52; i++) { const a = i * (360 / 52) + r.s() * 5, r0 = r.r(60, 250), r1 = r.r(480, 1300), bend = r.s() * 34, cl = 34 * r(), pr = [.5, .8, 1, 1.3, 2.2][Math.floor(r() * 5)], tail = Math.max(.4, 1 - .5 * Math.max(0, o - 1)), Q = spline([at(a, lerp(r1, r0 * .4 + r0 * .6 * Math.min(o, 1), tail)), at(a + bend * .3, lerp(r0, r1, .35)), at(a + bend, lerp(r0, r1, .7)), at(a + bend * 1.7, r1), polar(at(a + bend * 1.7, r1), a + bend * 1.7 + 130, cl)], false, 8); if (!clear(Q[Q.length - 1]) && !clear(Q[0])) continue
        D.stroke(Q, { tool: i % 3 ? 'crayon' : 'pen', key: KEYS[i % KEYS.length], w: i % 3 ? 4.6 : undefined, sd: 110 + i, press: pr }) }
      for (let i = 0; i < 12; i++) { const a = r() * 360 + spin * .3, R = r.r(300, 980) * o, w = r.r(16, 46), kind = i % 3, Q = []; for (let j = 0; j <= 16; j++) Q.push(polar(c, a + w * j / 16, R + (kind === 1 ? (j % 2 ? 9 : -9) : 0))); const dz = r(); if (!clear(Q[8])) continue
        if (kind === 2) Q.forEach((q, j) => j % 2 || D.dot(q[0], q[1], 3 + 2 * dz, KEYS[i % 5])); else D.stroke(Q, { tool: 'crayon', key: RING_K[i % RING_K.length], sd: 170 + i, w: 5, press: kind ? 1 : 1.9 }) }
      // a second, smaller burst a moment later: what was still in the knot
      if (f >= 5) { const o2 = E.outX(clamp((f - 5) / 12)) + 1.6 * Math.max(0, (f - 10) / 30) ** 1.3, r2 = rng(17); for (let i = 0; i < 46; i++) { const p = polar(c, r2() * 360, r2.r(120, 760) * o2); if (clear(p)) s.dot(p[0], p[1], r2.r(3, 9), { c: A[RING_K[i % 5]], layer: i % 3 ? 'pap' : 'm', sd: i }) } }
      const putAt = (i, d0, d1, k0 = 1.2, k1 = 2) => { let p; const a0 = r.s() * 20, d = r.r(d0, d1), rot = r.s() * 180, sz = r.r(k0, k1); for (let t = 0; t < 6; t++) { p = polar(c, i * 137.5 + a0 + t * 31, d * o); if (clear(p)) break } return { x: p[0], y: p[1], r: rot + spin * (i % 2 ? 1 : -1) * (.6 + .1 * (i % 5)), s: sz * (.5 + .5 * clamp(o, 0, 2.2)), ok: clear(p) } }
      const T = [[skull, 1, 330, 560, 41], [skull, 2, 480, 800, 43], [bone, 3, 300, 540, 45], [bone, 4, 420, 720, 47], [bone, 5, 580, 900, 49], [eye, 6, 360, 620, 51], [eye, 7, 500, 800, 53], [crown, 8, 400, 660, 55]]; for (const [fn, i, d0, d1, sd] of T) { const q = putAt(i, d0, d1); if (q.ok) fn(D, q, sd) }
      { let q = putAt(9, 440, 720); if (q.ok) teeth(D, q, 5, 57); q = putAt(10, 480, 720); if (q.ok) fish(D, { ...q, s: 1.3 }, 59, 0); q = putAt(11, 560, 780); if (q.ok) sixHand(D, { ...q, s: 1.5 }, 61); q = putAt(31, 520, 700); if (q.ok) bird(D, { ...q, s: 1.2 }, 93) }
      for (let i = 0; i < 6; i++) { const q = putAt(12 + i, 300, 900); if (q.ok) arrow(D, q, 63 + i, ['blue', 'red', 'black'][i % 3]) } for (let i = 0; i < 10; i++) { const q = putAt(18 + i, 260, 920); if (q.ok) (i % 2 ? star : cross)(D, q, 70 + i, ['red', 'black', 'blue'][i % 3]) }
      { const q = (x, y) => [c[0] + (x - c0[0]) * o, c[1] + (y - c0[1]) * o], big = (x, y, fn) => { const p = q(x, y); if (vis(p)) fn(p) }, bt = Math.floor(f / 4), grow = .7 + .5 * clamp(o, 0, 2.4)
        big(470, 800, p => dancer(D, { x: p[0], y: p[1], r: 150 + spin, s: 1.8 * grow }, bt, 81)); big(1440, 250, p => dancer(D, { x: p[0], y: p[1], r: -60 - spin, s: 1.6 * grow }, bt + 1, 83)); big(1280, 1010, p => dancer(D, { x: p[0], y: p[1], r: 200 + spin, s: 1.5 * grow }, bt + 2, 97))
        big(640, 300, p => cow(D, { x: p[0], y: p[1], s: .8 * grow, r: -150 + spin * .7 }, 201)); big(1380, 900, p => house(D, { x: p[0], y: p[1], s: .6 * grow, r: 140 - spin * .6 }, 203, { legs: 1, smoke: 0 })); big(1290, 470, p => sunflower(D, { x: p[0], y: p[1], s: .7 * grow, r: 64 + spin }, 205, { h: 260 }))
        big(700, 560, p => rocket(D, { x: p[0], y: p[1], s: .55 * grow, r: -120 + spin * 1.4 }, 207)); big(1130, 760, p => giraffe(D, { x: p[0], y: p[1], s: .34 * grow, r: 100 - spin * .5 }, 209, { neck: 700, knotAt: .3 }))
        // the wall: two loose ends, going
        ln(s, spline([[1150, -90], [1120, 40], [1190, 150], [1300, 160], [1340, 100], [1290, 60], [1250, 96]].map(p => q(p[0], p[1] - 200 * (1 - Math.min(o, 1))))), { sd: 30 }); ln(s, spline([[900, 1170], [880, 1040], [790, 950], [690, 950], [650, 1010], [700, 1050], [740, 1016]].map(p => q(p[0], p[1] + 200 * (1 - Math.min(o, 1))))), { sd: 32 })
        if (f < 24) { st.hide(s, circle(c[0], c[1], 130 * Math.min(o, 1.4), 120 * Math.min(o, 1.4), 20)); if(f===0)D.knot(c,111,['graphite','vio2','red','cyan','black'],{sd:7,n:11}); ticks(s, st, c, 150 * o, (215 + f * 6) * o, 16, { sd: 36, jit: .6 }) }
        // the two of them, on their way out, long and thin, and turning over
        const p1=[142-20*f,867-83*f+f*f*2.2],p2=[1774+18*f,851-94*f+f*f*2.4], stv = lerp(2.2, 1.5, clamp(f / 20)), tw = f * 7
        if (vis(p1)) { const b = { ...P('stand'), face: 1, sp: [-34, -26], nk: -18, hd: -10, aN: [-8, 4, 0], aF: [14, 22, 0], lN: [28 + 6 * Math.sin(f / 3), 20, 0], lF: [52 - 6 * Math.sin(f / 3), 40, 0] }; for (const key of ['sp', 'aN', 'aF', 'lN', 'lF']) b[key] = b[key].map(v => v - tw); b.nk -= tw; b.hd -= tw; fig(s, { ...b, ...sq(st, stv, { ua: 2.2, fa: 2.1, th: 2.3, sh: 2.3 }), mouth: 'O', gaze: [.08, 0], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'], x: p1[0], y: p1[1], k: 36, sd: 21 }) }
        if (vis(p2)) { const b = { ...P('stand'), face: 1, sp: [-146, -154], nk: -162, hd: -170, aN: [-172, 176, 180], aF: [166, 158, 180], lN: [152 + 6 * Math.sin(f / 3), 160, 180], lF: [128 - 6 * Math.sin(f / 3), 140, 180] }; for (const key of ['sp', 'aN', 'aF', 'lN', 'lF']) b[key] = b[key].map(v => v + tw); b.nk += tw; b.hd += tw; const o2 = ({ ...b, ...sq(st, stv, { ua: 2.2, fa: 2.1, th: 2.3, sh: 2.3 }), mouth: 'O', gaze: [.08, 0], order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'], x: 0, y: 0, k: 40, sd: 59 }); fig(s, { ...rounds({ ...o2, x: p2[0], y: p2[1] }, 3, { gap: .34 }), paint: 0 }) } } }
    // what is still coming down when everything else has gone
    if (f >= 30 && f < 60) for (const [i, [x0, d, fn, sd]] of [[560, 0, bone, 45], [1420, 7, star, 71], [300, 13, skull, 41]].entries()) { const t = f - 30 - d, y = -140 + t * (26 + i * 5) + .5 * t * t; if (t > 0 && y < 1300) fn(D, { x: x0 + 30 * Math.sin(t / 5 + i), y, r: t * (9 + i * 4) * (i % 2 ? -1 : 1), s: 1.3 }, sd, 'red') }
    // Single ballistic arc, observed from a camera rising with him. Reach the wider shot already falling.
    const d=(f-TOP),upward=clamp(-d/TOP),down=clamp(d/(CUT-TOP)),rush=upward**1.48+down**1.54
    const py=165+475*(.69*upward**10+.31*upward**2)+208*down**2.16,px=lerp(960,960+.74*(PXE-960),sstep(f/51))
    const spin9=sstep((f-4)/48),rot=-90+360*spin9-18*sstep((f-45)/15),
      Q=sqPhone(80+21*Math.sin(Math.PI*f/CUT)-47*sstep((f-47)/14),1+.61*rush+.65*Math.exp(-((f-2)**2)/9)-.12*Math.exp(-d*d/12))
    if(f>0&&f<19)st.hide(s,circle(px,py,Q.w*.83,Q.h*.63,25))
    if(rush>.09&&f>0){
      const a=f<TOP?-90:90
      tail(s,polar([px,py],a+180,Q.h*.53),a,(f<TOP?316:137)*rush,{n:5,gap:Q.w*.21,sd:96,spread:.16})
    }
    if(f>0)phone(s,st,{x:px,y:py,a:rot,...Q,sd:5})
  })
  cue('plop', 0, 'plop'); cue('plop', 5, 'pop2'); cue('plop', 2, 'scatter', { d: 38 }); cue('plop', 0, 'rise', { long: 1, v: .7, d: TOP }); cue('plop', TOP, 'ding', { v: .7 }); cue('plop', TOP + 2, 'wobble'); cue('plop', DROP - 4, 'rattle', { d: 4 }); cue('plop', DROP, 'fall', { d: CUT - DROP, long: 1 })

  // 20 · as in the storyboard: very wide and white, somebody on his back with one foot on the other knee, and high above him a speck: the phone,
  //      on its way down, straight, three lines over it. It lands on him. On the hit, behind all of it, what the film has to say; then the address.
  //      This one finds the phone too, and the first thing comes out of it
  const HITE = 24, ENDF = 156, TS = 124, TX = (1920 - 1565 * TS / 118) / 2, TY = 470, PLE = [XE - 5.2 * KE, YE - KE * .27], VXE = PLE[0] - 330 * ZE
  shot('end', ENDF, (s, st, f) => { const k = KE, g = f - HITE
    // Pen travels by arc length. Lift it between words and return for each t and dot.
    if(g>=0){
      function hand(text,x,y,h,schedule,sd,col,width){
        write(text,x,y,h,{}).forEach((path,i)=>{
          const [start,finish]=schedule[i],u=clamp((g-start)/(finish-start))
          if(!u)return
          const q=part(path,.74*u+.26*sstep(u)), tip=q.at(-1)
          ln(s,q,{sd:sd+i,drift:.4,w:width,...(col?{c:col}:{})})
          if(u<1 || (i>0 && path.length===2 && Math.abs(path[1][0]-path[0][0])<4))
            st.dot(s,...tip.slice(0,2),width*.83,col?{c:col}:{})
        })
      }
      write('Mod the world',TX,TY,TS,{}).forEach((path,i)=>ln(s,path,{sd:5+i,drift:.4,w:st.pen*1.15}))
      hand('tellviolet.com',TX+8,TY+176,58,[[14,67],[68,70],[71,72],[73,75],[76,77]],31,VIO,st.pen*1.04)
    }
    // ---- somebody: small, so the pen is finer for him and for everything that is his
    const u0 = s.u; s.u = (u0 ?? 1) * .72; try {
    let po, have = 0
    if (g < 0) po = lying(f, { x: XE, k, floor: YE, sd: 3 }, f >= 15 ? { eyeR: 1.4, mouth: 'o' } : {})
    else if (g < 30) { const a = startle(g), u = flow(g,[[0,.83],[2,1.03],[5,.98],[10,.41],[14,0]]); po = flipPut({ ...a, ...morph(u, .8, { head: 1.5, headW: .5, th: 2.4, sh: 2.4, ua: 2.0, fa: 1.9 }), eyes: g < 14 ? 'none' : undefined, blink: g >= 14 && g < 18 ? 1 : 0 }, { x: XE, floor: YE, k, sd: 3 }) }
    else {
      const rock={...FLATB,lF:[-44,-7,-86],lN:[-65,6,-70],hd:-124},
        peek={...SITL,sp:[-75,-63],hd:-53,nk:-57,aN:[-4,-45,-52],aF:[5,-37,-31]},
        wind={...SITL,sp:[-105,-113],nk:-92,hd:-86,aN:[-50,-72,-70],aF:[-20,-62,-58]},
        flick={...SITL,sp:[-56,-47],nk:-43,hd:-51,aN:[12,-12,-6],aF:[33,-24,-20]},
        wait={...peek,sp:[-62,-51],aN:[22,-16,-10],aF:[17,-12,4],hd:-57},
        pop={...SITL,sp:[-108,-124],nk:-112,hd:-85,lN:[-42,1,-87],lF:[-13,17,-35],aN:[-39,-61,-48],aF:[-113,-135,-152]},
        land={...peek,sp:[-63,-43],nk:-40,hd:-51,aN:[22,-31,-25],aF:[148,137,162]},
        wonder={...SITL,sp:[-88,-81],hd:-91,nk:-86,aN:[24,-42,-24],aF:[99,125,149],gaze:[.14,-.08]},
        nod={...wonder,sp:[-78,-64],hd:-65,nk:-63,aN:[27,-32,-16]},
        a=arcPose(g,[[30,FLATB],[39,FLATB],[44,rock,'lin'],[50,{...SITA,sp:[-78,-62]},'lin'],[54,SITA,'lin'],[59,{...SITA,hd:-69},'lin'],[66,LOOKD,'lin'],[69,LOOKD],[74,peek,'lin'],[79,wind,'lin'],[81,wind],[84,flick,'lin'],[88,peek,'lin'],[92,wait],[95,{...wait,sp:[-57,-38],hd:-30,nk:-36}],[96,wait],[100,pop,'lin'],[103,{...pop,hd:-102,aF:[-145,-156,-176]},'lin'],[107,land,'lin'],[111,wonder,'lin'],[115,{...wonder,hd:-85},'lin'],[121,nod],[128,wonder,'lin'],[132,{...wonder,hd:-94}]],{hd:.42,aN:[0,.16,.48],aF:[0,.47,.9],lF:[0,.52,.86]}),
        hop=clamp((g-96)/11), lift=4*hop*(1-hop),
        squash=sm([[41,1],[45,.77],[50,1.16],[54,.91],[58,1],[79,1.08],[84,.9],[88,1],[96,.77],[99,1.23],[103,1.06],[107,.69],[111,1.08],[116,1],[121,.94],[129,1]],g)
      po=flipPut({...a,...sq(st,squash),blink:((g>=43&&g<48)||(g>=78&&g<81)||(g>=106&&g<109)||(g>=119&&g<122))?1:0, eyeR:g>=97&&g<106?1.34:1},{x:XE+35*hop,floor:YE-76*lift,k,sd:3})
      const rc=sm([[61,0],[66,1],[69,1],[74,0]],g)
      if(rc>0){const J=J_(st,po);armTo(po,'N',mix2(J.haN,PLE,rc),null,{max:3,bend:-1})}
      if(g>=105){
        const hand=J_(st,po).haF, t=sstep((g-105)/2)
        armTo(po,'F',mix2(hand,[po.x+38,YE-4],t),null,{bend:-1,max:1.13})
      }
      have=g>=68
    }
    const r = fig(s, po), h = r.J.hc
    // ---- the phone. A speck at the top of the picture, and down: off his head, over him, and down beyond his feet
    let top = null
    if (g < 0) { const u = .47*(f/HITE)+.53*(f/HITE)**2, y = lerp(314, HE0[1] - k * 1.0, u), z = k / 24; phone(s, st, { x: PXE, y, a: -108 + 16 * u, h: k * 1.25, sd: 3, screen: 0 }); for (let i = 0; i < 3; i++) ln(s, [[PXE + (-14 + i * 14) * z, y - (42 + (i % 2) * 8) * z], [PXE + (-16 + i * 14) * z, y - 88 * z]], { sd: 20 + i, drift: .2, once: 1 }) }
    else if (!have) { const t = prog(g, 3, 24, 'lin'), t2 = clamp((g - 24) / 7), y0 = HE0[1] - k * .5, sqz = g < 3 ? .62 : g < 24 ? 1 + .25 * Math.sin(Math.PI * t) : 1 - .2 * Math.sin(Math.PI * clamp((g - 24) / 4)), px = g < 3 ? PXE : lerp(PXE, PLE[0], t), py = g < 3 ? y0 : g < 24 ? Math.min(PLE[1], y0 - k * 3.8 * 4 * t * (1 - t) * .8 + (PLE[1] - y0) * E.in(t)) : PLE[1] - .44 * k * 4 * t2 * (1 - t2)
      phone(s, st, { x: px, y: py, a: g < 24 ? -92 - 264 * E.out(t) : -356 - 8 * sstep(t2), ...sqPhone(k * 1.25, sqz), sd: 5, screen: 0 }); if (g < 5) ticks(s, st, [HE0[0], HE0[1] - k * .5], k * .7, k * (1.4 + g * .3), 7, { a0: -160, a1: -20, sd: 33 }); if (g >= 24 && g < 28) ticks(s, st, [PLE[0], YE - 2], 20, 34, 3, { a0: -150, a1: -30, sd: 35 }) }
    else top = held(s, st, r.J, 'N', { size: 1.25,a:sm([[68,-184],[74,-127],[81,-101],[84,-167],[88,-144],[96,-166],[102,-99],[107,-151],[113,-128],[121,-157],[130,-132]],g) }).top
    if(g>=98&&g<104)ticks(s,st,h,22+(g-98)*2,33+(g-98)*4,3,{a0:-145,a1:-70,sd:52})
    if (g >= 0 && g < 14) for (const [i, [du, dv]] of [[1.4, -1.5], [1.9, -1.15]].entries()) { const q = g / 14, o = q < .35 ? E.out(q / .35) : 1 - E.in((q - .35) / .65), e = [h[0] + du * k * o, h[1] + dv * k * o]; st.dot(s, e[0], e[1], k * .08) }
    if (g >= 30 && g < 44) ln(s, Array.from({ length: 22 }, (_, i) => polar([h[0] + k * .1, h[1] - k * 1.2], i * 42 + g * 22, (3 + i * .9) * k / 46 * 1.2)), { sd: 60, drift: .2, w: st.pen * .7 })
    // ---- and the first thing comes out of it: the line, along the floor, and what stands up at the end of it
    if(top && g>=83){
      const y=YE-3,z=ZE, legClear=57*clamp((g-96)/4)*clamp((107-g)/4),T=[top,[top[0]-21*z,top[1]-23*z],[top[0]-49*z-legClear*.55,top[1]-5*z],[top[0]-38*z-legClear*.93,top[1]+16*z],[top[0]-79*z-legClear,y]]
      for(let i=1;i<=12;i++){
        const x=lerp(top[0]-79*z-legClear,VXE,i/12)
        T.push([x,y-16*z*Math.sin(i*.9-g*.55)**2*Math.sin(i*Math.PI/12)*clamp(1.85-(g-83)/13)])
      }
      st.thread(s,part(spline(T,false,8),sstep((g-83)/8)),{sd:9})
      const H=sm([[90,0],[92,16],[96,294],[100,226],[105,263],[111,248],[114,251],[119,229],[125,254],[130,250]],g),
        lean=sm([[90,-15],[96,-34],[101,34],[107,-8],[112,8],[119,86],[126,-7],[131,11]],g),
        bloom=sm([[95,0],[98,1.43],[101,.86],[105,1.11],[111,1],[118,.92],[124,1.06],[130,1]],g)
      if(H>1)violet(s,{C:vstem(VXE,y,H*z,48*z,lean*z,sstep((g-93)/4)),o:bloom,r:48*z,sd:4,leafAt:[.22,.46]})
    }
    } finally { s.u = u0 } },
  { cam: f => ({x:960,y:540,...(f>=HITE&&f<HITE+10?shakeCam(f,HITE,12):{}),z:.74}) })
  cue('end', 0, 'fall', { d: HITE, long: 1, last: 1 }); cue('end', 16, 'gasp'); cue('end', HITE, 'bonk', { big: 1, last: 1 }); cue('end', HITE + 3, 'boing', { up: 1 }); cue('end', HITE + 14, 'thud', { v: .5 }); cue('end', HITE + 24, 'clack', { v: .6 }); cue('end', HITE + 30, 'dizzy', { d: 12 })
  cue('end', HITE, 'title'); cue('end', HITE + 14, 'draw', { d: 53, soft: 1, v:.46 }); cue('end', HITE + 68, 'draw', { d: 9, soft: 1, v:.4 }); cue('end', HITE+107, 'thud',{v:.28}); cue('end', HITE + 48, 'situp', { v: .5 }); cue('end', HITE + 68, 'pick'); cue('end', HITE + 83, 'sprout'); cue('end', HITE + 91, 'rise', { v: .5 }); cue('end', HITE + 96, 'bloom', { last: 1 }); cue('end', HITE + 96, 'end')
}
