// What he builds with the line: a house, mountains, a cow, a giraffe, sunflowers, a rocket, a sun.
// Each is drawn with his own line, in one go up from the ground and back to it, by somebody who has only heard of these things.
// Then it blooms: paint that was there before the outline, patches in other skins, stitches, a piece of something else stuck on,
// a first try left standing. And each has one thing wrong with it that nobody asked for.
// A thing stands on the line. Its root is 0,0 and up is minus.
import { TAU, RAD, clamp, lerp, hash2, rng, spline, polar, mix2, circle } from './k.js'
import { closed } from './styles.js'
import { hose } from './props.js'
import { place, M, jit, eye } from './motifs.js'

const sp = (P, c = false, n = 5) => spline(P, c, n)
// sq: stretched (above 1) or squashed (below 1) at this moment, and as much thinner or wider as it takes. lean: how far it tips over
export const stand = T => {
  // Local coordinates of a folding roof and sprung legs. Keep the door and eye together.
  if(T.roofLoad){
    const at=place(T), b=T.roofLoad, toes=T.toes??1, rebound=T.rebound??0
    return (x,y)=>{
      const wall=clamp(-y/(150*toes)),roof=clamp((-y-150*toes-215)/282)
      return at(x-41*b*wall-93*b*roof+rebound*54*roof+
          (x<110?-1:1)*46*b*Math.sin(Math.PI*wall),
          y+72*b*wall+83*b*roof+roof*b*(x-105)*.29)
    }
  }
  if(T.hock){
    const at=place(T),b=T.hock
    return (x,y)=>{
      const leg=clamp(-y/226)
      return at(x-41*b*leg+63*b*Math.sin(Math.PI*leg)*(x>180?1:-1),y+94*b*leg+leg*b*(x-132)*.057)
    }
  }
  if(T.knees){
    const at=place(T),q=T.knees
    return (x,y)=>{
      const h=clamp(-y/340), joint=Math.sin(Math.PI*h), flex=(x<102?-1:1)*joint*110*q,
        drop=145*q*h, neck=clamp((-y-445)/890)
      return at(x+flex-26*q*h+T.arc*Math.sin(1.98*Math.PI*neck)+46*q*Math.sin(3*Math.PI*neck)-q*neck*43,y+drop+92*q*neck)
    }
  }
  const at = place(T), q = T.sq ?? 1, w = T.wq ?? 1 / Math.sqrt(q), lean = T.lean ?? 0; return (px, py) => at(px * w - py * lean, py * q) }
const kit = (D, T, sd) => { const at = stand(T), L = (P, c = false, n = 5, j = 2.6) => sp(M(at, jit(P, j, sd + P.length * 3 + Math.round(Math.abs(P[0][0])))), c, n)
  return { at, z: T.s ?? 1, L, P: Q => M(at, Q), shape: (Q, q, o = {}) => { D.st.hide(D.s, Q); D.ln([...Q, Q[0], Q[1]], { sd: q, ...o }) }, open: (Q, q, o = {}) => { D.st.hide(D.s, Q); D.ln(Q, { sd: q, ...o }) } } }
const blob = (k, c, r, sd, n = 7) => sp(k.P(Array.from({ length: n }, (_, i) => { const a = i / n * 360 + (hash2(sd, i) - .5) * 30, q = r * (.62 + .7 * hash2(sd + 3, i)); return [c[0] + Math.cos(a * RAD) * q, c[1] + Math.sin(a * RAD) * q * .8] })), true, 4)
// a row of teeth: paper, so that it shows in a dark mouth
const grin = (D, k, x0, y0, n, w, h, sd) => { const R = k.P([[x0, y0], [x0 + n * w, y0 - 3], [x0 + n * w + 3, y0 + h], [x0 - 2, y0 + h + 3]]); D.st.hide(D.s, R); D.ln(closed(R), { sd, drift: .5, w: D.st.pen * .8 }); for (let i = 1; i < n; i++) D.ln(k.P([[x0 + i * w + (hash2(sd, i) - .5) * 4, y0], [x0 + i * w + (hash2(sd + 1, i) - .5) * 4, y0 + h]]), { sd: sd + i, drift: .2, w: D.st.pen * .6 }) }
const leafEye = (D, k, c, w, sd) => { const e = sp(k.P([[c[0] - w, c[1] + w * .2], [c[0], c[1] - w * .62], [c[0] + w, c[1] + w * .3], [c[0], c[1] + w * .8]]), true, 4); D.st.hide(D.s, e); D.ln(closed(e), { sd, drift: .4 }); D.patch(k.P([[c[0] - w * .7, c[1] + w * .34], [c[0] + w, c[1] + w * .3], [c[0], c[1] + w * .8]]), 'ink', { sd: sd + 1 }) }

// ---- a cow. Five legs, like trouser legs with turn-ups; she is wound up with a key; her tail is where the line comes up into her
export function cow(D, T, sd = 1, { tall = 1, legs = 5 } = {}) { const k0 = kit(D, T, sd), z = k0.z, ty = y => y >= -156 ? y * tall : y - 156 * (tall - 1), Bq = Q => Q.map(p => [p[0], ty(p[1])]), k = { ...k0, L: (Q, c, n, j) => k0.L(Bq(Q), c, n, j), P: Q => k0.P(Bq(Q)), at: (x, y) => k0.at(x, ty(y)) }, { L } = k
  D.paint(k.P([[20, -300], [250, -320], [270, -120], [40, -100]]), 'ochre', { dir: 12, w: 46 * z, sd: sd + 2, cover: .8, dry: .9, a: .8 })
  D.ln(L([[32, -238], [6, -228], [-14, -172], [-8, -92], [-20, -32], [-16, 0]]), { sd: sd + 1 })
  for (const [i, [xc, y1, w]] of [[60, 0, 46], [116, -8, 34], [198, -62, 30], [262, 0, 44], [312, -14, 36]].entries()) { if (i === 2 && legs < 5) continue; const Q = L([[xc - w / 2 - 2, -156], [xc - w / 2 + 3, y1 - 36], [xc - w / 2, y1 - 9], [xc - w / 2 + 9, y1], [xc + w / 2 - 7, y1 + 2], [xc + w / 2, y1 - 11], [xc + w / 2 - 3, y1 - 44], [xc + w / 2 + 2, -156]], false, 4, 1.8)
    k.open(Q, sd + 10 + i * 3); D.ln(L([[xc - w / 2 + 1, y1 - 34], [xc, y1 - 24], [xc + w / 2 - 2, y1 - 36]], false, 4, 1), { sd: sd + 11 + i * 3 }) }
  const ud = L([[148, -150], [152, -118], [170, -108], [188, -120], [192, -150]], false, 4, 1); D.flat(ud, 'pink', { off: [3 * z, 3 * z], sd: sd + 26 }); D.ln(ud, { sd: sd + 27 }); for (const x of [160, 178]) D.ln(k.P([[x, -110], [x - 1, -98]]), { sd: sd + 28 + x })
  k.shape(L([[38, -248], [120, -266], [214, -254], [300, -272], [334, -250], [342, -190], [320, -150], [230, -142], [140, -152], [60, -140], [28, -172], [24, -222]], true, 5, 3.4), sd + 30)
  // the key in her back
  D.ln(k.P([[168, -262], [170, -306]]), { sd: sd + 31 }); for (const d of [-1, 1]) D.ln(sp(k.P(circle(170 + d * 17, -322, 15, 13, 9)), true, 3), { sd: sd + 32 + d, drift: .5 }); for (const d of [-1, 1]) D.ln(k.P([[170 + d * 44, -344], [170 + d * 58, -356]]), { sd: sd + 33 + d, drift: .2, w: D.st.pen * .7 })
  // the head: up, and chewing
  k.shape(L([[330, -354], [304, -392], [298, -356], [320, -338]], true, 4, 1), sd + 34); D.ln(L([[348, -370], [354, -410], [366, -374]], false, 4, 1), { sd: sd + 36 })
  k.shape(L([[298, -262], [316, -324], [338, -362], [374, -376], [422, -358], [450, -336], [444, -310], [410, -298], [372, -286], [352, -258]], true, 5), sd + 38)
  leafEye(D, k, [376, -344], 15, sd + 40)
  D.ln(k.P([[428, -342], [438, -337]]), { sd: sd + 42 }); D.ln(L([[404, -302], [424, -312], [444, -316]], false, 4, 1), { sd: sd + 43 })
  const f = L([[442, -318], [470, -336], [498, -318]], false, 4, 1); D.ln(f, { sd: sd + 44 }); const fc = f[f.length - 1]; for (let i = 0; i < 4; i++) D.ln(sp(circle(fc[0] + Math.cos(i * 1.57 + .5) * 9 * z, fc[1] + Math.sin(i * 1.57 + .5) * 9 * z, 7 * z, 6 * z, 8), true, 3), { sd: sd + 45 + i, drift: .3, w: D.st.pen * .8 }); D.dot(fc[0], fc[1], 3.4 * z, 'yellow')
  // her patches: the black ones she came with, and the ones that came from somewhere else
  for (const [i, [c, r]] of [[[100, -224], 40], [[34, -196], 22], [[352, -352], 15], [[58, -84], 17], [[268, -66], 18], [[120, -56], 12]].entries()) D.patch(blob(k, c, r, sd + 50 + i), 'ink', { sd: sd + 50 + i })
  D.patch(L([[186, -250], [254, -258], [258, -198], [190, -192]], true, 3, 3), 'loops', { key: 'red', sd: sd + 60, sewn: 1 }); D.patch(blob(k, [292, -214], 32, sd + 61), 'paint', { key: 'pink', sd: sd + 61, off: [5, -4] })
  D.patch(L([[146, -194], [186, -200], [192, -160], [150, -154]], true, 3, 2), 'half', { key: 'blue', sd: sd + 62 }); D.patch(L([[298, -54], [326, -58], [328, -28], [300, -26]], true, 3, 1), 'hatch', { sd: sd + 63, sewn: 1 })
  for (const d of [-1, 1]) D.ln(k.P([[198 - d * 9, -112 - 9], [198 + d * 9, -112 + 9]]), { sd: sd + 64 + d, drift: .2 }) }

// ---- a giraffe. The legs are too long, the neck does not stop and has a knot in it. Every patch is another skin, sewn on
export function giraffe(D, T, sd = 1, { neck = 900, knot = 1, knotAt = .36 } = {}) { const k = kit(D, T, sd), { L, z } = k, top = -440 - neck, mx = y => 196 + 26 * Math.sin((y + 440) / 140) * clamp((-440 - y) / 240) + (-440 - y) * .04
  const KIND = ['paint', 'ink', 'loops', 'hatch', 'paint', 'half', 'crayon', 'cross', 'pastel'], KEY = ['ochre', 'black', 'red', 'black', 'pink', 'brown', 'brown', 'black', 'orange']
  D.ln(L([[4, -416], [-22, -380], [-30, -300], [-22, -250]]), { sd: sd + 1 }); D.patch(blob(k, [-22, -238], 12, sd + 2), 'ink', { sd: sd + 2 })
  for (const [i, [xc, y1]] of [[14, 0], [70, -6], [140, 0], [204, -8]].entries()) { const w = 24, kn = -170 + (i % 2 ? 16 : -12), sl = (i < 2 ? -1 : 1) * (i % 2 ? 18 : 6), Q = L([[xc - w / 2 - sl, -340], [xc - w / 2 + 2 - sl * .5, kn], [xc - w / 2 - 5, kn + 26], [xc - w / 2 + 1, y1 - 30], [xc - w / 2 - 4, y1 - 4], [xc + w / 2 + 6, y1], [xc + w / 2 + 2, y1 - 30], [xc + w / 2 + 4, kn + 30], [xc + w / 2 - 1 - sl * .5, kn], [xc + w / 2 + 1 - sl, -340]], false, 4, 1.4)
    k.open(Q, sd + 10 + i * 3); D.ln(k.P([[xc - w / 2, y1 - 26], [xc + w / 2 + 2, y1 - 28]]), { sd: sd + 11 + i * 3 }) }
  D.paint(k.P([[-20, -470], [240, -520], [250, -320], [-10, -300]]), 'ochre', { dir: -14, w: 44 * z, sd: sd + 24, cover: .85, dry: .8 })
  k.shape(L([[0, -420], [60, -436], [130, -452], [200, -476], [228, -440], [220, -366], [180, -334], [100, -326], [30, -332], [-6, -360]], true, 5), sd + 26)
  // the neck: up, once round itself, and up again
  const kn = typeof knot === 'number' ? knot : knot ? 1 : 0, yk = -440 - neck * knotAt, R = 58 * kn, cx = mx(yk) + R, A = [], B = []; for (let y = -430; y > yk; y -= 36) A.push([mx(y), y]); A.push([mx(yk), yk])
  if (R > 8 && neck > 300) { for (let a = 200; a <= 450; a += 25) A.push([cx + Math.cos(a * RAD) * R, yk + Math.sin(a * RAD) * R]); for (let a = 420; a <= 545; a += 25) B.push([cx + Math.cos(a * RAD) * (R - 4), yk + Math.sin(a * RAD) * (R - 4)]) } else B.push([mx(yk), yk])
  for (let y = yk - 36; y > top; y -= 36) B.push([mx(y) + (R > 8 ? 6 : 0), y]); B.push([mx(top) + (R > 8 ? 6 : 0), top])
  hose(D.s, D.st, k.P(A), 22 * z, { w1: 19 * z, sd: sd + 30, capA: 0, capB: 0, bend: .6 }); hose(D.s, D.st, k.P(B), 19 * z, { w1: 14 * z, sd: sd + 33, capA: 0, capB: 0, bend: .6 })
  // the head, at last
  const hx0 = B[B.length - 1][0], hy = top; k.shape(L([[hx0 - 26, hy + 18], [hx0 - 30, hy - 30], [hx0 - 6, hy - 56], [hx0 + 40, hy - 52], [hx0 + 106, hy - 26], [hx0 + 114, hy - 4], [hx0 + 84, hy + 12], [hx0 + 24, hy + 24]], true, 5, 1.6), sd + 36)
  for (const [i, x] of [hx0 - 8, hx0 + 16].entries()) { D.ln(k.P([[x, hy - 54], [x - 4 + i * 6, hy - 94]]), { sd: sd + 38 + i }); D.patch(blob(k, [x - 4 + i * 6, hy - 98], 7, sd + 40 + i, 6), 'ink', { sd: sd + 40 + i }) }
  k.shape(L([[hx0 - 28, hy - 26], [hx0 - 66, hy - 42], [hx0 - 40, hy - 12]], true, 4, 1), sd + 42); leafEye(D, k, [hx0 + 36, hy - 30], 13, sd + 44)
  D.ln(k.P([[hx0 + 94, hy - 22], [hx0 + 102, hy - 18]]), { sd: sd + 46 }); const tg = L([[hx0 + 96, hy + 4], [hx0 + 132, hy + 28], [hx0 + 164, hy + 6], [hx0 + 152, hy - 24], [hx0 + 134, hy - 6]], false, 5, 1); D.stroke(tg, { tool: 'pastel', key: 'pink', w: 9 * z, sd: sd + 47 }); D.ln(tg, { sd: sd + 48 })
  // patches: on the body, then up the neck as far as it goes
  const quad = (c0, c1, w, h, q) => L([[c0 - w / 2, c1 - h / 2 + 4], [c0 + w / 2, c1 - h / 2], [c0 + w / 2 + 3, c1 + h / 2], [c0 - w / 2 + 2, c1 + h / 2 - 3]], true, 3, 3 + q % 3)
  for (const [i, [c0, c1, w, h]] of [[52, -388, 50, 44], [116, -398, 44, 52], [176, -420, 40, 50], [96, -350, 60, 26], [14, -230, 16, 40], [140, -120, 16, 44]].entries()) D.patch(quad(c0, c1, w, h, i), KIND[i % KIND.length], { key: KEY[i % KEY.length], sd: sd + 50 + i, sewn: i % 2 === 0 })
  const N = [...A, ...B]; for (let j = 2, i = 3; j < N.length - 1; j += 2, i++) D.patch(quad(N[j][0] + (i % 2 ? 4 : -3), N[j][1], 26, 34, i), KIND[i % KIND.length], { key: KEY[i % KEY.length], sd: sd + 60 + i, sewn: i % 3 === 0 })
  return k.at(hx0 + 40, hy - 20) }

// ---- a house, by somebody who has heard of houses. The roof is too big, one window looks at you, the door has teeth and a tongue. legs: it has got up
export function house(D, T, sd = 1, { legs = 0, smoke = 3, tongue = 1 } = {}) { const k = kit(D, T, sd), { L, z } = k, up = -150 * legs, Y = y => y + up
  if (legs > .04) for (const [i, x] of [50, 170].entries()) { const kn = [x + (i ? 30 : -26) * legs, -84 * legs], ft = [x + (i ? -8 : 10), 0]; D.ln(L([[x, up - 4], kn, ft], false, 4, 2), { sd: sd + 1 + i }); D.ln(L([[x + 13, up - 4], [kn[0] + 13, kn[1] + 4], [ft[0] + 11, -5]], false, 4, 2), { sd: sd + 3 + i }); for (const a of [-158, 176, 150, 24]) D.ln(k.P([ft, polar(ft, a, 32)]), { sd: sd + 5 + i * 5 + a, drift: .3 }) }
  // paint: put on before anybody knew where the walls would be
  D.field(k.P([[-50, Y(8)], [-74, Y(-214)], [118, Y(-262)], [150, Y(-10)]]), 'pink', { dir: 82, w: 50 * z, sd: sd + 10, fringe: 1.06 })
  D.paint(k.P([[96, Y(-30)], [256, Y(-50)], [270, Y(-262)], [112, Y(-250)]]), 'orange', { dir: -24, w: 34 * z, sd: sd + 11, cover: .72, dry: .95 })
  if (legs > .5) for (const [i, [x, l]] of [[-30, 70], [20, 120], [88, 60]].entries()) D.drip(...k.at(x, Y(4)), l * z * legs, 'pink', sd + 12 + i)
  D.tryout(L([[-84, Y(-236)], [30, Y(-590)], [266, Y(-316)]], false, 3, 6), sd + 15)
  const roof = k.P([[-58, Y(-186)], [40, Y(-380)], [72, Y(-500)], [104, Y(-470)], [270, Y(-250)], [222, Y(-256)], [-12, Y(-196)]]); D.patch(roof, D.ex ? 'hatch' : 'cross', { sd: sd + 16 }); D.scr(roof, 'red', { sd: sd + 17, gap: 10 * z, ang: -36, cover: .8 })
  // one line: up the short wall, out under the eave, up a roof that is too big, down, in, down the long wall
  const out = L([[0, Y(0)], [-12, Y(-196)], [-58, Y(-186)], [40, Y(-380)], [72, Y(-500)], [104, Y(-470)], [270, Y(-250)], [222, Y(-256)], [232, Y(-120)], [212, Y(0)]], false, 4, 3); D.ln(legs > .04 ? closed(out) : out, { sd: sd + 18 })
  const t=T.time??0, cycle=t%36, breath=Math.sin(t*Math.PI/9),
    little=cycle<9?Math.sin(Math.PI*cycle/9):0, chimney=10*breath, spit=clamp(1-(cycle%12)/6)
  k.open(L([[168,Y(-384)],[158+chimney,Y(-472-11*spit)],[204+chimney,Y(-478-11*spit)],[206,Y(-334)]],false,4,2),sd+20)
  // Each puff leaves a pulsing chimney, rises downwind and rolls into the next one.
  for(let j=0;j<smoke;j++){
    const a=(t+12*j)%36,u=a/36,r=(9+50*u)*(1-clamp((u-.73)/.27)**2),w=2*Math.PI*u,
      c=k.at(182+95*u+19*Math.sin(6*u+t*.11)+chimney*(1-u),Y(-493-291*u))
    if(r>1)D.knot(c,r*z,['graphite','grey','blue'],{sd:sd+21+j,n:D.ex?5:3})
  }
  // a small window right at the top, and one that looks
  const w1 = L([[58, Y(-422)], [90, Y(-428)], [94, Y(-392)], [60, Y(-386)]], true, 3, 2); k.shape(w1, sd + 24); D.ln(k.P([[75, Y(-426)], [77, Y(-388)]]), { sd: sd + 25, w: D.st.pen * .7 })
  // A glance to the new arrivals and a blink just ahead of the jaw.
  const lid=1-.981*Math.max(0,1-Math.abs((t+6)%43-21)/3),look=clamp((cycle-9)/5)-clamp((cycle-25)/7)
  const ex=84+lerp(-29,31,look),ey=Y(-231+5*breath)
  const E=L([[8,ey],[43,ey-28*lid],[91,ey-37*lid],[160,ey-3],[117,ey+28*lid],[64,ey+32*lid]],true,5,1.2)
  D.con(E,{sd:sd+27,keep:1})
  if(lid>.16){D.con(k.P(circle(ex,ey,24,24*lid,18)),{sd:sd+28,w:2.6,keep:1})
    D.mass(k.P(circle(ex,ey,13,13*lid,14)),{key:'black',sd:sd+29,gap:4*z})}
  for(let j=0;j<5;j++)D.ln(k.P([[38+20*j,ey-29*lid],[27+21*j,ey-56*lid-6]]),{sd:sd+80+j})
  const open=.63+.27*breath+.15*little, ht=64+107*open
  const dr=L([[120,Y(0)],[113-6*open,Y(-ht+26)],[150+3*breath,Y(-ht)],[191+6*open,Y(-ht+26)],[182,Y(0)]],false,4,2)
  D.patch([...dr],'ink',{sd:sd+30});D.ln(dr,{sd:sd+31})
  grin(D,k,119,Y(-ht+24),4,16,21,sd+33);grin(D,k,123,Y(-32-19*(1-open)),4,15,20,sd+38)
  if (tongue) { const tl = (typeof tongue === 'number' ? tongue : 1)*(.79+.21*breath), tg = legs > .5 ? L([[150, Y(-10)], [150 + 14 * tl, Y(-10 + 56 * tl)], [150 - 2 * tl, Y(-10 + 106 * tl + 9*breath)], [150 + 22 * tl, Y(-10 + 138 * tl)]], false, 5, 2) : L([[150, Y(-8)], [150 + 46 * tl, Y(6)], [150 + 100 * tl, Y(-8)], [150 + 156 * tl, Y(8-23*little)]], false, 5, 2); D.pull(tg, { key: 'pink', n: 2, w: 14 * z, sd: sd + 43, off: 9 * z, weave: .2 }); D.ln(tg, { sd: sd + 45, w: D.st.pen * .7 }) }
  D.scrap(k.P([[196, Y(-206)], [262, Y(-218)], [270, Y(-150)], [204, Y(-138)]]), 'half', 'blue', sd + 47)
  D.thin(L([[226, Y(-116)], [240, Y(-60)], [222, Y(-8)]], false, 4, 2), 'graphite', { sd: sd + 52 })
  return k.at(182, Y(-478)) }

// ---- mountains: the line goes up and down until it has had enough. The tall one has fallen over at the top; one looks; one has been sewn up
export function mountains(D, T, sd = 1) { const k = kit(D, T, sd), { L, z } = k
  const R = [[0, 0], [40, -176], [70, -150], [104, -396], [150, -236], [178, -306], [226, -640], [258, -806], [306, -760], [288, -640], [326, -424], [362, -486], [428, -530], [468, -372], [500, -250], [540, 0]]
  D.field(k.P([[20, -10], [50, -380], [240, -720], [440, -560], [530, -30]]), 'lav', { dir: -62, w: 60 * z, sd: sd + 2, fringe: 1.05 }); D.wash(k.P([[-20, 10], [80, -420], [170, -250], [210, 10]]), 'sky', { sd: sd + 4, a: .6, edge: .4, mottle: .8 })
  for (const [i, [a, b]] of [[[262, -790], [330, -420]], [[432, -520], [506, -240]], [[106, -388], [152, -240]]].entries()) D.pull(sp(k.P([a, mix2(a, b, .5), b])), { key: i ? 'violet' : 'black', n: 2, w: 10 * z, sd: sd + 6 + i, off: 11 * z })
  D.tryout(L([[190, -520], [240, -900], [330, -500]], false, 3, 5), sd + 9, 1)
  D.ln(L(R, false, 3, 5), { sd: sd + 10 })
  // snow: white put on thick, and a blue zigzag where it stops
  for (const [i, [px, py, w]] of [[262, -800, 74], [104, -396, 42], [428, -530, 50]].entries()) { const cap = k.P([[px, py + 6], [px - w * .7, py + w * 1.5], [px - w * .3, py + w * 1.2], [px, py + w * 1.7], [px + w * .34, py + w * 1.2], [px + w * .7, py + w * 1.6]]); if (D.ex && (D.b ?? 1) > .55) D.s.ground(cap, { c: [252, 250, 244], sd: sd + 12 + i, rough: 3, cloud: .6, relief: 2 }); D.stroke(sp(cap.slice(1), false, 2), { tool: 'crayon', key: 'cyan', w: 4, sd: sd + 15 + i }) }
  { const c = k.at(206, -560); eye(D, { x: c[0], y: c[1], s: z * 1.25, r: (T.r ?? 0) + 8 }, sd + 20) }
  const seam = sp(k.P([[306, -480], [322, -340], [356, -200], [376, -50]])); D.ln(seam, { sd: sd + 23, w: D.st.pen * .6 }); D.stitch(seam, { sd: sd + 22, step: 22, len: 12, w: 2.6 })
  D.patch(L([[50, -150], [112, -162], [118, -92], [56, -84]], true, 3, 3), 'scales', { key: 'cyan', sd: sd + 25, sewn: 1 }); D.patch(L([[412, -330], [460, -340], [464, -276], [416, -268]], true, 3, 3), 'cross', { sd: sd + 27 })
  D.scrap(k.P([[440, -190], [520, -204], [530, -130], [450, -116]]), 'loops', 'red', sd + 29)
  D.ln(k.P([[304, -760], [330, -850]]), { sd: sd + 35 }); const fl = k.P([[330, -850], [380, -830], [334, -806]]); D.patch(fl, 'paint', { key: 'red', sd: sd + 36 }); D.ln(closed(fl), { sd: sd + 37, drift: .5 }) }

// ---- a sunflower that has got too big for its stem. Its petals are not all there, and the middle of it has teeth, or looks
export function sunflower(D, T, sd = 1, { h = 520, r = 60, face = 'teeth', bend = 60 } = {}) { const k = kit(D, T, sd), { L, z } = k, c = [bend, -h], r0 = rng(sd * 3 + 1)
  // Store the excess length in two S-bends. The flower face and leaf widths do not shrink.
  const bnd=T.buckle??0
  const stem = L([[0, 0], [-14-54*bnd, -h * .28], [16+71*bnd, -h * .5], [-6-72*bnd, -h * .7], [bend * .7+41*bnd, -h * .92], c], false, 5, 3); D.stroke(stem, { tool: 'pastel', key: 'leaf', w: 9 * z, sd: sd + 1 }); D.ln(stem, { sd: sd + 2 })
  for (const [i, [t, d]] of [[.26, -1], [.46, 1], [.66, -1]].entries()) { const b = stem[Math.round(t * (stem.length - 1))], l = (76 + 40 * hash2(sd, i)) * z, P = sp([b, [b[0] + d * l * .5, b[1] - l * .34], [b[0] + d * l * 1.1, b[1] + l * (.1-.77*bnd)], [b[0] + d * l * .7, b[1] + l * .34], b], false, 6); D.flat(P, 'leaf', { off: [d * 6 * z, 5 * z], sd: sd + 4 + i, a: .85 }); D.ln(P, { sd: sd + 7 + i }); D.ln([b, [b[0] + d * l * .86, b[1] + l * (.16-.62*bnd)]], { sd: sd + 10 + i, w: D.st.pen * .6 }) }
  // the yellow: put on before anybody knew how large the flower would get, and some orange dragged through it
  D.field(k.P(circle(c[0] + 14, c[1] - 10, r * 2.3, r * 2.0, 14)), 'yellow', { dir: 30 + sd * 7 % 60, w: 44 * z, sd: sd + 14, fringe: 1.08 }); D.paint(k.P(circle(c[0] - 30, c[1] + 30, r * 1.5, r * 1.1, 12)), 'orange', { dir: 60, w: 30 * z, sd: sd + 15, cover: .6, dry: 1 })
  // the petals: one line that goes out and comes back. Never as far twice, some of them hang, and where one is missing the line just goes on
  const n = 15, P = []; for (let i = 0; i < n; i++) { const a0 = i / n * 360 + r0.s() * 9, miss = r0() < .16, l = miss ? r * 1.06 : r * (1.5 + 1.7 * r0() ** 1.5), w = 360 / n * .46, droop = (l / r - 1.4) ** 2 * r * .16, tip = [c[0] + Math.cos(a0 * RAD) * l, c[1] + Math.sin(a0 * RAD) * l + droop]
    if(bnd && !miss){
      const x=tip[0]-c[0],y=tip[1]-c[1],contact=clamp((x-r*.17)/r)
      tip[0]-=bnd*contact*(x-.8*r)
      tip[1]+=(y>0?1:-1)*bnd*contact*r*.83
    }
    P.push([c[0] + Math.cos((a0 - w) * RAD) * r * 1.02, c[1] + Math.sin((a0 - w) * RAD) * r * 1.02]); if (!miss) P.push(mix2([c[0] + Math.cos((a0 - w * .7) * RAD) * l * .7, c[1] + Math.sin((a0 - w * .7) * RAD) * l * .7], tip, .2), tip, mix2([c[0] + Math.cos((a0 + w * .7) * RAD) * l * .7, c[1] + Math.sin((a0 + w * .7) * RAD) * l * .7], tip, .2)) }
  D.ln(sp(k.P(P), true, 4), { sd: sd + 16 }); for (let i = 0; i + 3 < P.length; i += 9) D.scr(k.P([P[i], P[i + 1], P[i + 2], P[i + 3]]), 'orange', { sd: sd + 18 + i, gap: 6 * z, ang: i * 40, cover: .8, dark: 1 })
  const disc = k.P(circle(c[0], c[1], r, r * .92, 14)); D.patch(disc, 'ink', { sd: sd + 30 }); D.ln(sp(disc, true, 3), { sd: sd + 31 })
  if (face === 'eye') { const e = k.at(c[0] - 44, c[1] - 22); D.st.hide(D.s, k.P(circle(c[0], c[1], r * .78, r * .5, 12))); eye(D, { x: e[0], y: e[1], s: z * r / 56, r: T.r ?? 0 }, sd + 33) }
  else if (face !== 'none') { grin(D, k, c[0] - r * .62, c[1] + r * .04, 5, r * .25, r * .34, sd + 33); for (const d of [-1, 1]) { const e = k.at(c[0] + d * r * .3, c[1] - r * .4); D.st.hide(D.s, circle(e[0], e[1], r * .15 * z, r * .15 * z, 8)); D.dot(e[0], e[1], r * .06 * z) } }
  return k.at(c[0], c[1]) }

// ---- a rocket: bent, with a patch on it and somebody at the window. It stands on what comes out of it
export function rocket(D, T, sd = 1, { who = 1, fire = 1 } = {}) { const k0 = kit(D, T, sd), z = k0.z, bow = y => 26 * ((y + 20) / 300) ** 2, B = Q => Q.map(p => [p[0] + bow(p[1]), p[1]]), k = { ...k0, L: (Q, c, n, j) => k0.L(B(Q), c, n, j), P: Q => k0.P(B(Q)), at: (x, y) => k0.at(x + bow(y), y) }, { L } = k
  // what comes out of the bottom: three kinds of fire
  if (fire) for (const [i, [x, l, key]] of [[-30, 150, 'orange'], [0, 230, 'red'], [28, 160, 'yellow'], [-12, 120, 'orange'], [14, 200, 'yellow']].entries()) D.pull(sp(k.P([[x, 20], [x * 1.6 + 10 * Math.sin(i), 20 + l * .5], [x * 2 + 16 * Math.cos(i * 2), 20 + l]])), { key, n: 2, w: 11 * z, sd: sd + 1 + i * 3, off: 9 * z, weave: 1.1 })
  if (fire) D.ln(L([[-44, 14], [-62, 70], [-30, 40], [-22, 110], [0, 50], [18, 120], [30, 44], [60, 76], [44, 14]], false, 3, 4), { sd: sd + 18 })
  D.paint(k.P([[-80, 10], [-90, -170], [-20, -330], [60, -300], [90, 0]]), 'sky', { dir: 70, w: 40 * z, sd: sd + 20, cover: .85, dry: .8 })
  for (const d of [-1, 1]) { const f = L([[d * 54, -120], [d * (d < 0 ? 132 : 104), -40], [d * (d < 0 ? 110 : 96), 44], [d * 58, 0]], true, 4, 2); D.flat(f, 'red', { off: [d * 5 * z, 4 * z], sd: sd + 22 + d }); k0.shape(f, sd + 24 + d) }
  k0.shape(L([[-56, 4], [-68, -150], [-36, -268], [0, -338], [40, -262], [66, -142], [58, 2], [0, 16]], true, 5, 2.4), sd + 28)
  const nose = k.P([[-36, -268], [0, -338], [40, -262], [0, -206]]); D.ln(L([[-52, -214], [0, -198], [54, -218]], false, 4, 1), { sd: sd + 30 }); D.patch(nose, D.ex ? 'hatch' : 'cross', { sd: sd + 31 }); D.scr(nose, 'red', { sd: sd + 32, gap: 7 * z, ang: 60, cover: .85 })
  // the window, and who is in it
  const w = sp(k.P(circle(0, -140, 34, 31, 10)), true, 3); D.st.hide(D.s, w); D.patch(w, 'ink', { sd: sd + 33 }); D.ln(closed(w), { sd: sd + 34 })
  if (who) for (const d of [-1, 1]) { const e = k.at(d * 11 - 2, -144 + d * 3); D.st.hide(D.s, circle(e[0], e[1], 7.5 * z, 6.5 * z, 8)); D.dot(e[0] + 2 * z, e[1] + 1.5 * z, 2.6 * z) }
  D.patch(L([[-42, -84], [10, -90], [14, -36], [-38, -30]], true, 3, 3), 'cross', { sd: sd + 38, sewn: 1 }); D.patch(L([[20, -72], [54, -76], [54, -40], [22, -36]], true, 3, 2), 'half', { key: 'blue', sd: sd + 40 })
  for (let i = 0; i < 5; i++) D.dot(...k.at(-46 + i * 23, -14), 2.6 * z)
  return k.at(0, 130) }

// ---- small things that come up along the line by themselves
export function sprout(D, x, y, kind = 0, sd = 1, z = 1) { const s = D.s, u = s.u ?? 1, r = rng(sd * 7 + 3), h = (26 + 40 * r()) * z * u, K = ((kind % 5) + 5) % 5
  if (K === 0) { for (let i = 0; i < 4; i++) D.stroke([[x + (i - 1.5) * 5 * u, y], [x + (i - 1.5) * 11 * u + r.s() * 5 * u, y - h * (.5 + .6 * r())]], { tool: 'crayon', key: 'leaf', w: 4, sd: sd + i }); D.ln([[x, y], [x + r.s() * 6 * u, y - h * .7]], { sd: sd + 5, w: D.st.pen * .6, drift: .3 }) }
  else if (K === 1) { const t = [x + r.s() * 8 * u, y - h * 1.3]; D.ln(sp([[x, y], [x + r.s() * 10 * u, y - h * .6], t]), { sd, w: D.st.pen * .7 }); for (let i = 0; i < 5; i++) D.ln(sp(circle(t[0] + Math.cos(i * 1.26) * 8 * u * z, t[1] + Math.sin(i * 1.26) * 8 * u * z, 6.5 * u * z, 6 * u * z, 8), true, 3), { sd: sd + 2 + i, w: D.st.pen * .7, drift: .3 }); D.dot(t[0], t[1], 3 * z, ['red', 'pink', 'orange', 'cyan'][sd % 4]) }
  else if (K === 2) { const t = [x, y - h]; D.ln([[x - 4 * u, y], [x - 3 * u, t[1]]], { sd, drift: .3 }); D.ln([[x + 5 * u, y], [x + 4 * u, t[1]]], { sd: sd + 1, drift: .3 }); const cap = sp([[t[0] - 26 * u * z, t[1] + 4 * u], [t[0] - 18 * u * z, t[1] - 22 * u * z], [t[0] + 4 * u, t[1] - 30 * u * z], [t[0] + 24 * u * z, t[1] - 18 * u * z], [t[0] + 28 * u * z, t[1] + 5 * u]], false, 5); D.patch([...cap], D.ex ? 'crayon' : 'hatch', { key: 'red', sd: sd + 2 }); D.ln(closed(cap), { sd: sd + 3 }) }
  else if (K === 3) { const Z = [[x, y]]; for (let i = 1; i <= 6; i++) Z.push([x + (i % 2 ? 1 : -1) * (5 + i * 1.6) * u * z, y - h * 1.2 * i / 6]); D.stroke(Z, { tool: 'crayon', key: 'green', w: 4, sd }); D.ln(Z, { sd: sd + 1, w: D.st.pen * .55, drift: .3 }) }
  else { const t = [x + r.s() * 5 * u, y - h * .8]; D.ln([[x, y], t], { sd, w: D.st.pen * .7, drift: .3 }); const b = sp(circle(t[0], t[1] - 9 * u * z, 9 * u * z, 12 * u * z, 9), true, 3); D.patch(b, D.ex ? 'crayon' : 'hatch', { key: ['pink', 'orange', 'cyan', 'yellow'][sd % 4], sd: sd + 2 }); D.ln(closed(b), { sd: sd + 3, w: D.st.pen * .7 }) } }

// ---- a sun: the first try crossed out, the second one scribbled until it ran
export function sunThing(D, T, sd = 1) { const at = place(T), z = T.s ?? 1, r = rng(sd * 5 + 1)
  D.tryout(sp(M(at, jit(circle(-150, 30, 40, 38, 8), 4, sd + 3)), true, 4), sd + 1, 1); for (let i = 0; i < 6; i++) D.tryout(M(at, [polar([-150, 30], i * 60 + 10, 48), polar([-150, 30], i * 60 + 10, 70)]), sd + 2 + i)
  D.field(M(at, circle(10, -8, 84, 72, 12)), 'yellow', { dir: 20, w: 40 * z, sd: sd + 9, fringe: 1.1 }); D.paint(M(at, circle(-20, 20, 60, 44, 10)), 'orange', { dir: -40, w: 30 * z, sd: sd + 10, cover: .6, dry: 1 }); for (const [i, [x, l]] of [[-30, 150], [22, 90], [52, 210]].entries()) D.drip(...at(x, 56), l * z, 'yellow', sd + 11 + i)
  const S = []; for (let i = 0; i <= 70; i++) { const t = i / 70; S.push([Math.cos(t * 5.4 * TAU) * (8 + 52 * t) + 6 * Math.sin(i), Math.sin(t * 5.4 * TAU) * (8 + 46 * t)]) } D.stroke(sp(M(at, S), false, 2), { tool: 'crayon', key: 'red', w: 5, sd: sd + 15 }); D.ln(sp(M(at, jit(circle(0, 0, 62, 56, 9).slice(0, 9), 6, sd)), false, 4), { sd: sd + 17 })
  for (let i = 0; i < 11; i++) { const a = i * 33 + r.s() * 9, l = 26 + 80 * r(), a0 = polar([0, 0], a, 72), a1 = polar([0, 0], a + r.s() * 6, 72 + l); if (i % 4 === 0) { const Z = [a0]; for (let j = 1; j <= 5; j++) Z.push(polar(polar([0, 0], a, 72 + l * j / 5), a + 90, (j % 2 ? 8 : -8))); D.ln(M(at, Z), { sd: sd + 20 + i, drift: .3 }) } else D.stroke(M(at, [a0, a1]), { tool: i % 2 ? 'crayon' : 'pen', key: 'orange', w: i % 2 ? 4.4 : undefined, sd: sd + 20 + i, press: 1 + r() }) } }

// ---- a cloud: the pen going round until it looked like one. rain: it is being wrung out
export function cloud(D, T, sd = 1, { rain = 0 } = {}) { const at = place(T), z = T.s ?? 1
  D.wash(M(at, [[-100, -30], [0, -80], [120, -40], [140, 36], [20, 56], [-90, 44]]), 'sky', { sd: sd + 1, a: .6, edge: .4, mottle: .8 })
  for (const [i, [x, y, rx, ry]] of [[-54, 0, 46, 34], [0, -26, 56, 42], [58, -4, 52, 36], [8, 16, 74, 26], [-20, -8, 30, 24], [34, 8, 28, 20]].entries()) D.ln(sp(M(at, jit(circle(x, y, rx, ry, 9), 6, sd + i)), true, 4), { sd: sd + 3 + i, w: D.st.pen * (i > 2 ? .55 : 1) })
  if (rain) for (let i = 0; i < 14; i++) { const x = -80 + i * 13 + (hash2(sd, i) - .5) * 10, y0 = 46 + 20 * hash2(sd + 1, i), l = 30 + rain * 90 * hash2(sd + 2, i); D.stroke(M(at, [[x, y0], [x - 10, y0 + l]]), { tool: i % 3 ? 'crayon' : 'pen', key: 'cyan', w: i % 3 ? 3.6 : undefined, sd: sd + 10 + i }) } }
