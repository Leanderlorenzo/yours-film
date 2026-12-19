import {chatter} from './chat.js'
import {flow,arcPose} from './engine/motion.js'
// II · all of it. The tall view (no frame round it), the ride up with him, one long take in which he makes a house and a mountain,
// pulls on both and is thrown over them on to a rocket he draws in the air; and the ride: everything behind him is drawn by the line,
// fills with paint and slips away.
import { TAU, RAD, lerp, clamp, hash2, spline, polar, mix2, circle, pointAt, resample, len } from './engine/k.js'
import { phone, ticks } from './engine/props.js'
import { drawer, linesOf, place, head, dancer, bird, fish, skull, bone, eye, arrow, cross, star } from './engine/motifs.js'
import { cow, giraffe, house, mountains, sunflower, rocket, sprout, sunThing, cloud, stand } from './engine/things.js'
import { FPS, E, kf, wob, ring, spring, prog, mixPose, act, mixV, sm, sstep } from './engine/anim.js'
import { J_, sq, LONG, held, inset, G } from './boards.js'
import { rider, riderPo, turnPose, RIDE, flames } from './rocketeer.js'
import { st, P, put, pin, fig, ln, part, mixP, morph, shakeCam, speed, violet, word, cue, legTo, armTo, gait, stepsFrom, vrod, tail, HIPN } from './kit.js'

// ---- the life of a thing. It is drawn by the line (ten pictures), comes up with a small bounce, fills with paint, and never quite stands still.
const POP = [[0, -.16], [5, .07, 'out'], [9, -.03, 'io'], [13, 0, 'io']], MOD = [[0, 0], [4, -.2, 'io'], [10, 1.16, 'outX'], [14, .94, 'io'], [18, 1, 'io']]
export const beatOf = t => { const x = ((t % 12) + 12) % 12; return x < 2 ? sstep(x / 2) : Math.exp(-(x - 2) / 2.6) }          // a small jump on every beat: up in two pictures, down in ten
const lifeOf = (a, ph, t, beat = 0) => a < 0 ? null : { a, w: a < 10 ? E.out(a / 10) : null, sq: (1 + (a < 13 ? kf(a, POP) : 0)) * (1 + .017 * Math.sin(t / 7 + ph) + beat * beatOf(t)), b: a > 30 ? 1 : prog(a, 4, 24, 'out'), lean: 0, hop: 0 }
// how a thing comes, when it is to be seen coming: out of the floor far too tall and thin, off the floor for a moment, down flat and wide,
// and then it rings like jelly, to and fro as well. k: how much of all that; slow: a heavy thing takes longer over it
const jelly = a => a < 4 ? lerp(-.55, .56, E.outX(a / 4)) : .56 * Math.exp(-(a - 4) / 6.5) * Math.cos(Math.PI * (a - 4) / 4.2)
export const popOf = (a0, k = 1, slow = 1) => { const a = a0 / slow; return a < 0 || a >= 30 ? null : { sq: 1 + k * jelly(a), lean: .1 * k * Math.exp(-a / 7) * Math.sin(a * .95), hop: 52 * k * Math.sin(Math.PI * clamp((a - 2) / 6)) } }
// something small that jumps into being: past its size and back, twice
const boing = a => a <= 0 ? 0 : spring(a, 2.5, 6.5)
const modOf = a => a > 40 ? 1 : a < 0 ? 0 : kf(a, MOD), pre = m => 1 + .5 * Math.min(0, m)
// ---- his world. t: the clock. born(id), mod(id): when a thing comes and when it is changed (a thing that was always there: -1e6).
// age(x): how long ago he passed x, for what comes up along the line by itself. vio: how tall the violet stands in this picture
export function world(s, { fold=null,t = 0, born = () => -1e6, mod = () => -1e6, age = () => 1e6, from = -1e9, to = 1e9, line = [44, 3000], sky = 0, pulses = [], vio = 2700, tilt = {}, rocketToo = 0, big = null, dead = 0, cloudY = 96, beat = 0 }) {
  const force=fold?.force??0, neck=fold?.neck??0, spring=fold?.spring??0, lift=fold?.lift??0,
    flowers=fold?.flowers??0, cottage=fold?.cottage??0, kick=fold?.kick??0
  const D1 = drawer(s, st), has = (a, b = a) => b >= from && a <= to, Db = b => b >= 1 ? D1 : drawer(s, st, b), lf = (id, ph = 0) => { const L = lifeOf(t - born(id), ph, t, beat), b = L && big ? big(id, L.a) : null; if (typeof b === 'number') L.sq *= b; else if (b) { L.sq *= b.sq; L.lean = b.lean; L.hop = b.hop } return L }, md = id => modOf(t - mod(id))
  const thing = (L, key, fn) => { if (L.w == null) return fn(Db(L.b)); const N = linesOf(key, s, st, fn); return fn(drawer(s, st, L.b, L.w * N)) }
  // paint that lies under everything, where he has been
  if (has(1240, 2380) && age(1500) > 0) { const g = clamp(age(1500) / 30), Pg = [[1240, 962], [1240 + 460 * g, 936], [1240 + 1140 * g, 958], [1240 + 1160 * g, 1064], [1260, 1072]]; D1.wash(Pg, 'ochre', { sd: 7, mottle: 1.2 }); D1.paint(Pg, 'ochre', { dir: 4, w: 40, sd: 8, cover: .5, dry: 1, a: .5 }) }
  if (has(2040, 2560)) { const a = t - born('sunf') - 10; if (a > 0) D1.paint([[2060, 110], [2520, 60], [2560, 500], [2100, 540]], 'pink', { dir: 70, w: 64, sd: 4, cover: .7 * clamp(a / 20), dry: .95 }) }
  if (sky) { if (has(500, 1300)) D1.wash([[520, -700], [1250, -760], [1320, -180], [900, 60], [540, -120]], 'sky', { sd: 2, a: .6, edge: .4, mottle: .8 }); if (has(1700, 2300)) D1.paint([[1700, -640], [2300, -700], [2340, -360], [1740, -320]], 'pink', { dir: 74, w: 70, sd: 3, cover: .75, dry: .9 })
    if (has(2400, 3000)) D1.wash(spline([[2400, -1250], [2700, -1400], [3020, -1260], [3060, -900], [2760, -760], [2440, -860]], true, 6), 'lav', { sd: 5, a: .5, edge: .4, mottle: .8, rough: 16 }); if (has(700, 1500)) D1.paint([[740, -1300], [1420, -1340], [1460, -960], [780, -920]], 'orange', { dir: -8, w: 66, sd: 6, cover: .7, dry: .9 }) }
  // where it began
  if (vio > 0 && has(0, 120)) { const sw = 10 * Math.sin(t / 26), h = vio; st.violet(s, { stem: spline([[44, G], [36 + sw * .3, G - h * .16], [54 + sw, G - h * .4], [40 + sw * 1.6, G - h * .7], [48 + sw * 1.8, G - h], [48 + sw * 1.8 + 30, G - h - 4], [48 + sw * 1.8 + 56, G - h + 16]]), r: h < 1000 ? 30 : 26, sd: 12, leaves: 4, leafAt: [.03, .08, .14, .2] }) }
  // his line. A jerk of his hand runs along it as a bump
  { const x0 = Math.max(line[0], from - 1), x1 = Math.min(line[1], to + 1), Q = []; for (let x = x0; x <= x1; x += 22) { let y = G + 4 * Math.sin(x / 260); for (const p of pulses) y -= (p.a ?? 38) * p.h * Math.exp(-(((x - p.x) / (p.w ?? 46)) ** 2)); Q.push([x, y]) } if (Q.length > 1) ln(s, Q, { sd: 10 }) }
  // the house: when he pulls the line it gets up. And a sun, the second try, that goes up on a string from its chimney
  if (has(120, 700)) { const L = lf('house', 1.5); if (L) { const m = md('house'), top = thing(L, 'house', D => house(D, { time:L.a,x: 150, y: G - L.hop, s: 1.38, sq: L.sq * pre(m), lean: .04 * Math.max(0, m) + .012 * Math.sin(t / 11) + (tilt.house ?? 0) + L.lean }, 13, { legs: clamp(m, 0, 1.06), tongue: clamp((L.a - 22) / 10), smoke: L.a > 20 ? Math.min(3, 1 + Math.floor((L.a - 20) / 6)) : 0 }))
      const a2 = t - mod('house') - 6; if (a2 > 0) { const up = E.back(clamp(a2 / 12)), sy = lerp(top[1], 120, up); sunThing(Db(clamp((a2 - 4) / 22)), { x: 560, y: sy + 6 * Math.sin(t / 9), s: 1.15 * (.3 + .7 * up) }, 15); ln(s, spline([top, [top[0] + 60, top[1] - 150 * up], [470, sy + 170 * up], [520, sy + 70 * up]]), { sd: 16, w: st.pen * .55 }) } } }
  if (has(500, 760)) { const L = lf('house2', 2.5); if (L) { const m = md('house2'), hop = Math.max(0, Math.sin(Math.PI * clamp(m))) * (m < 1 ? 1 : 0); thing(L, 'house2', D => house(D, { time:L.a+8,x: 548, y: G - 150 * hop, s: .8, sq: L.sq * pre(m) * (1 + .25 * hop), lean: .09 + .03 * Math.sin(t / 6) }, 19, { legs: 1, smoke: L.a > 20 ? 2 : 0, tongue: clamp((L.a - 18) / 10) })) } }
  if (has(720, 1440)) { const L = lf('mount', 3.5); if (L) { const m = md('mount'); thing(L, 'mount', D => mountains(D, { x: 730, y: G - L.hop, s: 1.3, sq: L.sq * pre(m) * (1 + .16 * Math.max(0, m)), lean: .05 * Math.max(0, m) + (tilt.mount ?? 0) + L.lean }, 23)) } }
  // somebody small at the bottom, with something in his mouth
  if (has(1240, 1480)) { const a = t - born('head'); if (a > 0) { const up = boing(a); head(Db(clamp(a / 20)), { x: 1352, y: G - 262 * .46 * up, s: .46 * (.4 + .6 * up) }, 25); if (a > 8) skull(D1, { x: 1284, y: G - 58, s: .74 * boing(a - 8), r: -8 + 4 * Math.sin(t / 5) }, 26); if (a > 12) bone(D1, { x: 1246, y: G - 12, s: .8 * boing(a - 12), r: 10 }, 27) } }
  // the cow: longer legs, and one leg more
  if (has(1450, 2110)) { const L = lf('cow', 4.5); if (L) { const m = md('cow'); thing(L, 'cow', D => cow(D, { x: 1500-66*cottage,hock:cottage, y: G - L.hop, s: 1.2, sq: L.sq * pre(m), lean: L.lean }, 29, { tall: 1 + .45 * Math.max(0, m), legs: m > .5 ? 5 : 4 })) } }
  // The little house rests behind the stem. Its two feet stay put as the eaves tip over.
  if(fold?.village){
    // Ground colour and dry brush marks run beyond both lenses.
    D1.paint([[1550,416],[1970,494],[2040,705],[1510,620]],'sky',{dir:-14,w:42,sd:304,cover:.57,dry:.93})
    house(D1,{time:t,x:1982-34*cottage,y:G,s:.60,roofLoad:cottage,rebound:spring},
      19,{legs:1,smoke:2,tongue:.28})
  }
  // a cloud he tied to the flower; it rains when he says so
  if (has(2040, 2420)) { const a = t - born('cloud'); if (a > 0) { const inx = E.out(clamp(a / 14)), cx = lerp(2700, 2230, inx), m = md('cloud'); cloud(Db(clamp(a / 18)), { x: cx + 8 * Math.sin(t / 12), y: cloudY, s: 1.25 * (.6 + .4 * boing(a)) }, 31, { rain: 1.5 * clamp(m) }); ln(s, spline([[2150, 520], [2100, 400], [lerp(2400, 2130, inx), cloudY + 154], [cx - 40, cloudY + 64]]), { sd: 32, w: st.pen * .55 }) } }
  if (has(2000, 2420)) { const L = lf('sunf', 5.5); if (L) { const m = md('sunf'); thing(L, 'sunf', D => sunflower(D, { x: 2170+33*flowers,buckle:flowers, y: G - L.hop, s: 1.25, sq: L.sq * pre(m), lean: .02 * Math.sin(t / 10) + L.lean }, 33, { h: 540-164*flowers, bend:60-96*flowers+55*spring, r: 62 * (1 + .36 * Math.max(0, m)), face: m > .5 ? 'teeth' : 'none' })) }
    const L2 = lf('sunf2', 6.5); if (L2) { const m = md('sunf2'); thing(L2, 'sunf2', D => sunflower(D, { x: 2330-119*cottage,buckle:cottage, y: G - L2.hop, s: .86, sq: L2.sq * pre(m), lean: L2.lean }, 35, { h:330-157*cottage,face:'eye',bend:lerp(40,-44,clamp(m))-53*cottage })) } }
  // the giraffe: its neck goes, and ties itself
  if (has(2400, 2800)) { const L = lf('gir', 7.5); if (L) { const m = md('gir'); thing(L, 'gir', D => giraffe(D, { x:2440-239*force,y:G-L.hop,s:1.25,knees:force,arc:116*neck+77*spring, sq: L.sq * pre(m), lean: L.lean }, 37, { neck: lerp(260, 900, clamp(m, 0, 1.08)), knot: clamp((m - .5) * 2), knotAt: lerp(.5, .15, clamp(m)) })); if (t - mod('gir') > 26) bird(D1, { x:2400-180*force+200*lift,y:388+6*Math.abs(Math.sin(t/5))-296*lift,s:.44,r:-6-37*lift+35*spring }, 39) } }
  // three who dance, and a rocket that leaves
  if (has(2700, 3060)) { for (const [i, [dx, fl]] of [[2772, 1], [2930, -1], [2900, 1]].entries()) { const a = t - born('danc') - i * 4; if (a > 0) { const up = boing(a), v = (i + Math.floor(t / 6)) % 3, hopD = 12 * Math.abs(Math.sin(TAU * t / 24 + i)),
          bend=fold?.human?.[i]??force, jump=fold?.hop?.[i]??0
        // Three separate landings. One tumbles over the others as the feet run out of room.
        const target=[2282,2407,2384][i], toe=fl*42, theta=[-16,18,-35][i]*bend+kick*(i-1)*16,
          sc=.7*(.5+.5*up),dy=258*sc, rad=theta*RAD,
          feet=[[[8,250],[26,256],[132,232]],[[0,250],[82,258]],[[30,252],[92,250]]][i],
          contact=Math.max(...feet.map(([px,py])=>py*sc*Math.cos(rad)+(fl*px*sc-toe)*Math.sin(rad))),
          base=lerp(dy-i*4,contact+2,clamp(bend*5))
        dancer(Db(clamp(a/16)), {
          x:lerp(dx,target,bend)+toe*(1-Math.cos(rad))+dy*Math.sin(rad),
          y:G-base-hopD*(1-bend)-jump,
          r:theta,s:sc,f:fl,knees:bend*(i===2?.55:1.06)
        }, bend>.06?[0,2,1][i]:v, 41 + i * 3) } }
    const L = rocketToo ? lf('rocket', 5) : null; if (L) { const m = modOf(t - mod('rocket')), go = E.out(clamp(m)), rx = lerp(2830, 2930, go), ry = lerp(G - 130 * 1.05, 380, go) + 8 * Math.sin(t / 4) * go; if (go > .1) { const tr = spline([[2800, G], [2760, lerp(G, 860, go)], [lerp(2800, 2850, go), lerp(G, 780, go)], [2790, lerp(G, 690, go)], [lerp(2800, 2880, go), lerp(G, 640, go)], [2850, lerp(G, 560, go)], [rx - 25, ry + 120]]); ln(s, tr, { sd: 51, w: st.pen * .7 }); for (const [i, q] of [.2, .45, .7].entries()) D1.knot(pointAt(tr, q), (22 + i * 6) * go, ['graphite', 'grey', 'orange'], { sd: 52 + i, n: 5 }) }
      thing(L, 'rocket', D => rocket(D, { x: rx, y: ry, s: 1.05, r: 18 * go, sq: L.sq * pre(m) }, 55)); if (go > .6) for (const [i, [cx, cy]] of [[2760, 300], [3010, 170], [2820, 120], [3040, 520]].entries()) (i % 2 ? star : cross)(D1, { x: cx, y: cy, s: 1.3 }, 57 + i, i % 2 ? 'black' : 'red') } }
  // the rocket, where the line left it: on its side on the floor, and now and then something still comes out of it
  if (dead && has(2800, 3500)) { rocket(D1, { x: 2990, y: G - 66, s: 1.05, r: 97 + 1.5 * Math.sin(t / 13) }, 55, { fire: 0 }); const a = ((t % 36) + 36) % 36; if (a < 22) D1.knot([2960 - a * 2, G - 130 - a * 5], 9 + a * 1.6, ['graphite', 'grey'], { sd: 400 + Math.floor(t / 36) % 7, n: 4 }) }
  // what comes up along the line by itself
  for (let i = 0, px = 96; px < 3000; i++, px += 58 + 90 * hash2(1, i)) { const busy = (px > 140 && px < 470) || (px > 520 && px < 660) || (px > 1330 && px < 1480) || (px > 1500 && px < 1940) || (px > 2440 && px < 2720); if (busy || !has(px)) continue; const a = age(px) - 4; if (a > 0) sprout(D1, px, G + 2, Math.floor(hash2(4, i) * 5), 71 + i, (.8 + .6 * hash2(6, i)) * E.back(clamp(a / 8))) }
  if (!sky) return
  // far up: what you only see from far off
  if (has(1300, 1800)) cloud(D1, { x: 1540 + 10 * Math.sin(t / 14), y: -260, s: 1.7 }, 91); if (has(500, 800)) cloud(D1, { x: 640, y: -540, s: 1.4 }, 93, { rain: 1 }); if (has(800, 1100)) cloud(D1, { x: 960 - 8 * Math.sin(t / 17), y: -1120, s: 1.5 }, 95)
  if (has(1700, 2200)) { const w = 14 * Math.sin(t / 9), tr = spline([[2064, G], [2010, 700], [2096 + w, 360], [1990 - w, 60], [2110 + w, -200], [1940, -500], [2040 + w, -780], [1950, -990]]); ln(s, tr, { sd: 97, w: st.pen * .6 }); for (const [i, q] of [.3, .5, .7, .86].entries()) D1.knot(pointAt(tr, q), 26 + i * 7, ['graphite', 'grey', 'orange'], { sd: 98 + i, n: 5 }); rocket(D1, { x: 1930, y: -1130 + 10 * Math.sin(t / 5), s: .9, r: -14 }, 103) }
  if (has(1500, 1800)) { const kt = [1690 + 16 * Math.sin(t / 13), -520 + 10 * Math.sin(t / 8)]; fish(D1, { x: kt[0] - 90, y: kt[1] - 50, s: 1.0, r: -12 + 5 * Math.sin(t / 8) }, 105); ln(s, spline([[1704, G - 400 * 1.45 + 180], [1730, 420], [1790, 120], [1650, -220], [kt[0], kt[1] + 70]]), { sd: 107, w: st.pen * .55 }) }
  for (const [i, [cx, cy, c]] of [[1160, -620, 'red'], [2360, -560, 'black'], [1480, -900, 'black'], [2640, -1060, 'red'], [300, -360, 'blue'], [2240, -1240, 'black'], [520, -960, 'red'], [1250, -1380, 'blue']].entries()) if (has(cx)) (i % 2 ? star : cross)(D1, { x: cx, y: cy, s: 1.7 }, 110 + i, c)
  if (has(2400, 2800)) { const m = [2620, -1180]; D1.paint(circle(m[0] + 10, m[1] - 8, 96, 84, 12), 'yellow', { dir: 30, w: 46, sd: 119, cover: .8, dry: .8 }); ln(s, spline(circle(m[0], m[1], 84, 80, 10).slice(0, 10).map((p, i) => [p[0] + (hash2(i, 3) - .5) * 10, p[1] + (hash2(i, 5) - .5) * 10]), false, 4), { sd: 120 }); ln(s, spline([[m[0] + 20, m[1] - 78], [m[0] - 30, m[1] - 20], [m[0] - 26, m[1] + 40], [m[0] + 24, m[1] + 80]]), { sd: 121 }); eye(D1, { x: m[0] - 4, y: m[1] - 30, s: 1.1 }, 122) }
}
// the world at a size and a place on the screen. x, y: where its top left corner is
export function worldAt(s, o) { const { x, y, sc = 1 } = o, Ls = [s.pap, s.col, s.m, s.cel], u0 = s.u; for (const c of Ls) { c.save(); c.translate(x, y); c.scale(sc, sc) } s.u = (u0 ?? 1) / sc * clamp(sc * 1.3, .55, 1); try { world(s, o) } finally { for (const c of Ls) c.restore(); s.u = u0 } }
// the stance he keeps on those legs: both feet where they are, the hips over them
export const HIP = (LONG.th + LONG.sh) * .975 + .16

export function addAct2({ shot }) {
  // 6 · how tall? The whole sheet, and nothing round it: he is the speck at the bottom. The violet is still going up when we get here.
  //     He sits where it left him, and his head goes up after it, further and further back. He does not fall over
  // Cut on contact, holding the stem on the same vertical axis.
  shot('tall',51,(s,st,local)=>inset(s,{z:.355,far:1},()=>{
    const t=local+2,F=1036/.355,VXT=960/.355,k=34,f=t-5
    const u=clamp(local/10)
    const height=flow(local,[[0,402,83],[4,722,73],[8,954,35],[10,1009],[14,979],[18,996],[23,988],[30,991]])
    const top=F-height/.355
    const sway=39*wob(t-11,1.53,3.4)+9*sstep((t-11)/10)*Math.sin(t/9)
    const stem=spline([[VXT,F],[VXT+sway*.16,lerp(F,top,.3)],[VXT+sway*.62,lerp(F,top,.71)],[VXT+sway,top],[VXT+sway+20*sstep(f/10),top+5]],false,12)
    const lf=[.08,.22,.4,.6].filter((a,i)=>f>=11+i*4)
    st.violet(s,{stem,r:17+9*E.back(clamp((t-4)/9)),sd:9,leaves:lf.length,leafAt:lf})
    if(t<13)for(let i=0;i<5;i++){
      const x=VXT+(i%2?1:-1)*(77+i*21),y=top+25+i*145
      if(y<F-236)ln(s,[[x,y],[x+2,y+125*(1-u)]],{sd:60+i,once:1})
    }
    const sit=P('sit',{hd:-148}),air={...sit,sp:[-42,-58],hd:-104,aN:[12,-32,-45],aF:[31,0,-27],lN:[143,203,187],lF:[150,195,179]},
      dazed={...sit,sp:[-120,-96],hd:-96,aN:[57,10,0],aF:[135,150,167],lN:[-20,40,-54]},
      up={...sit,sp:[-82,-108],nk:-128,hd:-129,aN:[21,-56,-69],aF:[141,159,167],lN:[-42,27,-66]},
      back={...sit,sp:[-110,-114],nk:-134,hd:-186}
    const pose=arcPose(t,[[0,air],[2,{...air,sp:[-44,-50],hd:-79,aN:[32,4,-13],aF:[55,20,1]},'lin'],[3,{...dazed,sp:[-62,-66],lN:[114,152,167],lF:[115,148,153]},'lin'],[4,{...up,lN:[55,129,119],lF:[62,116,97]},'lin'],[5,{...up,lN:[-19,104,54],lF:[4,99,43]},'lin'],[7,up,'lin'],[9,sit,'lin'],[12,{...sit,sp:[-97,-91]},'lin'],[16,sit],[21,{...sit,hd:-111,sp:[-86,-79]}],[24,sit],[35,{...back,sp:[-125,-125],aN:[-113,-92,-106]}],[39,back],[44,back],[47,{...back,hd:-109}],[52,{...sit,hd:-78}]],{aF:[0,.4,.76],lF:[0,.4,.65]})
    const sqz=kf(t,[[0,1.10],[2,.53,'lin'],[3,.6],[5,1.23,'lin'],[8,1.01,'lin'],[9,.82,'lin'],[12,1.08,'lin'],[17,1,'lin']])
    const po=put({...pose,...sq(st,sqz),mouth:t<15?'O':0,eyeR:t<16?1.5:1,blink:t===2||t===9,gaze:t<44?[.04,-.22]:[.16,.11]},{x:VXT-224+43*sstep(t/9),floor:F,k,sd:13})
    const b=clamp((t-3)/6)
    po.y-=t<2?49-21*t:119*4*b*(1-b)+18*Math.sin(Math.PI*clamp((t-9)/5))
    fig(s,po)
    if(t>=29&&t<36)ticks(s,st,[po.x-47,po.y-103],62,127-5*(t-29),3,{a0:-144,a1:-73,sd:43})
    if(t>=2&&t<7)ticks(s,st,[po.x,F-6],45+7*t,99+14*t,7,{a0:-171,a1:-8,sd:48})
    phone(s,st,{x:VXT+58,y:F-11-20*Math.sin(Math.PI*clamp((t-2)/6)),a:-4-16*Math.sin(Math.PI*clamp((t-2)/6)),h:35,sd:3,screen:0})
  }))
  cue('tall',3,'rise',{long:1});cue('tall',9,'ding');for(const [i,f] of [14,18,22,26].entries())cue('tall',f,'pip',{n:i})
  // 7 · he wants that too. Still sitting, he leans over for the phone, looks up the stem, and tells it. Down into a ball, and he stays down there
  //     a long moment, shaking. Then he goes: much faster than the violet did and further, past its head, and comes back down to it
  const KU = 64, FU = 1012, XU = 700, SXU = 1140, HU = 3700, GO = 96
  const SIT0U = P('sit',{hd:-78,gaze:[.08,.1]}), LEANU = { ...P('sit'), sp: [-60, -44], nk: -34, hd: -22, aN: [30, 40, 40], gaze: [.1, .14] }, SITU = P('sit', { aN: [20, -40, -60] }), LOOKPH = { ...P('sit'), sp: [-92, -86], nk: -70, hd: -48, aN: [10, -50, -80], aF: [84, 44, 30], gaze: [.08, .1] }, SAY = { ...P('sit'), sp: [-94, -90], nk: -86, hd: -80, aN: [30, -72, -112], aF: [100, 70, 60] }
  const BALL = { sp: [-70, -34], nk: -58, hd: -104, aN: [-14, -96, -84], aF: [70, 18, 0], lN: [-36, 98, 0], lF: [-22, 94, 0], face: 1, order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] }
  const BALLP = put({ ...BALL, ...morph(1, .7, { ua: 1.1, fa: 1.0 }) }, { x: XU, floor: FU, k: KU, sd: 17 }), JB = J_(st, BALLP), YC = BALLP.y, YE = FU - HU + 3.3 * KU, FEET = { N: JB.anN, F: JB.anF }, PEAK = GO + 20
  const PHU = [SXU + 1.7 * KU, FU - KU * .2]
  const riseU=f=>flow(f-GO,[[0,0,.1],[3,.39],[8,.81],[14,1.043],[19,1.092],[28,.985],[35,1.007],[43,1]]), yU = f => lerp(YC, YE, riseU(f)), scrU=f=>flow(f-GO,[[0,YC,-106],[3,519],[8,393],[16,352],[21,371],[29,595],[36,555],[45,590]])
  const camU = f => f < GO ? 540 : yU(f) - scrU(f) + 540
  shot('up', 156, (s, st, f) => { const k = KU, g = f - GO, cy = camU(f), still = 1 - sstep((f - 124) / 22)          // nothing sways in its last pictures: the next shot begins on the very same one
    const sw = 8 * Math.sin(f / 19) * still, nod = kf(f, [[0, 1], [GO + 34, 1], [GO + 38, 1.25, 'io'], [GO + 46, -1, 'back']])
    for (const [i, [x, y, z]] of [[400, FU - 1500, 1.5], [1560, FU - 2650, 1.3]].entries()) if (Math.abs(y - cy) < 900) cloud(drawer(s, st), { x: x + 10 * Math.sin(f / 14 + i), y, s: z }, 91 + i * 2)
    violet(s, { C: vrod(SXU, FU, HU, 60, sw * .12 + (f >= PEAK ? 3 * wob(f - PEAK, 2, 3) * still : 0), nod, { p: 2.2 }), r: 60, sd: 10, leafAt: [.02, .07, .14, .22, .31, .4, .5, .6, .7, .8, .89, .95], leaf: 44, turn: 20 * (1 - nod) })
    let r, p
    if (g < 0) { const a = arcPose(f, [[0,SIT0U],[4,{...SIT0U,sp:[-121,-109],hd:-55}],[11,LEANU],[14,LEANU],[19,{...SITU,sp:[-115,-109],hd:-137,aN:[-27,-88,-95]}],[24,SITU],[31,{...SITU,hd:-153}],[36,SITU], [43, LOOKPH, 'io'], [47, LOOKPH], [52, SAY, 'back'], [60,SAY],[64,{...SAY,sp:[-109,-115],hd:-112}],[74,BALL],[81,{...BALL,sp:[-81,-44],hd:-120}],[92,{...BALL,sp:[-66,-26],hd:-102}],[GO,BALL]],{aF:[0,.71,1.2]}), talk = f >= 50 && f < 62, d = prog(f, 62, 74, 'io'), deep=flow(f,[[64,0],[73,1.1],[78,.85],[86,1.36],[90,1.26],[94,1.74],[95,1.75]]),tr=f>=75?Math.sin(1.6*f)*(1+4*sstep((f-75)/15)):0
      const b = { ...a, ...(d > 0 ? morph(Math.min(1.9, deep), .7, { ua: 1.1, fa: 1.0 }) : {}), mouth: talk ? ((f >> 1) % 2 ? 'O' : 'o') : 0, say: talk ? 1 : 0, blink: f >= 38 && f < 42 ? 1 : 0 }
      const pp = put(b, { x: XU + tr+flow(f,[[5,0],[12,65],[16,53],[22,-19],[31,0]]), floor: FU, k, sd: 17 }), rc=flow(f,[[5,0],[9,.4],[12,1],[14,1],[20,0]]); if (rc > 0) { const J = J_(st, pp); const hand=mix2(J.haN,PHU,rc);hand[1]-=Math.sin(Math.PI*rc)*(f<12?74:57);armTo(pp,'N',hand,null,{max:4,bend:1}) }
      r = fig(s, pp); if (f < 12) p = phone(s, st, { x: PHU[0], y: PHU[1], a: -4, h: k * .9, sd: 41 }); else p = held(s, st, r.J, 'N', { size: .9, turn: (-4 - r.J.hdirN) * (1 - sstep((f - 12) / 5)) }) }
    else { const e = riseU(f), v = clamp(e - riseU(f - 1), 0, 1) * 11, top = f >= PEAK, wb = 60 * wob(f - PEAK + 2, 1.25, 2) * (f >= PEAK - 2 ? 1 : 0) * still, un = E.out(clamp(g / 3)), x = lerp(XU, XU + 84, sstep(g / 6)) + 44 * Math.sin(Math.PI * clamp(g / 20) * 1.5) * (1 - clamp(g / 22)) + wb
      const armUp = kf(g, [[0, 0], [4, -1, 'out'], [18, -1], [26, 1.3, 'outX'], [34, .9, 'io'], [42, 1, 'io']]), look = prog(g, 40, 48, 'io'), far = prog(g, 48, 56, 'back')
      const po = { face: 1, sp: mixV([-70, -34], [-90 - wb * .06, -90 - wb * .1], un), nk: lerp(-58, -90 + 10 * Math.min(1, v) - wb * .1, un), hd: lerp(-104, -84, clamp(g / 8)) + 14 * Math.min(1, v) - 8 * look + 6 * far, aN: armUp <= 0 ? mixV([-14, -96, -84], [90 + 14 * armUp, 90 + 8 * armUp, 90], un) : mixV([90, 90, 90], [34, -46, -70], Math.min(1.25, armUp)), aF: far > 0 ? mixV([84, 92, 90], [-64, -150, -170], Math.min(1.1, far)) : armUp < 0 ? [86 + 30 * armUp, 92 + 16 * armUp, 90] : [84, 92, 90], gaze: far > 0 ? [.14, .03] : [.08, look > 0 ? -.04 : .02], blink: g >= 44 && g < 48 ? 1 : 0, mouth: g < 24 ? 'O' : 0, ...sq(st, 1 + .42 * Math.min(1, v) - (g < 3 ? .3 * (1 - g / 3) : 0) - (top ? .1 * Math.max(0, wob(f - PEAK, 2.4, 4)) : 0)), x, y: yU(f), k, sd: 17, order: ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN'] }
      const yl = top ? lerp(yU(PEAK), po.y, sstep((f - PEAK - 8) / 24)) : po.y, Lh = Math.max(1.75, (FU - yl) / k / 2 * lerp(1.004, .996, top ? sstep((f - PEAK - 8) / 24) : 0)); po.len = { ...po.len, th: Lh, sh: Lh }; const wS = top ? sstep((f - PEAK - 8) / 24) : 0; if (wS > 0) { const J0 = J_(st, { ...po, lN: null, lF: null }); for (const S of ['N', 'F']) { const d = Math.hypot(FEET[S][0] - J0['hip' + S][0], FEET[S][1] - J0['hip' + S][1]) / k / 2 * .9995, L = lerp(Lh, d, wS); po['len' + S] = { th: L, sh: L } } }
      legTo(po, 'N', FEET.N, 0, { max: 1.01 }); legTo(po, 'F', FEET.F, 0, { max: 1.01 }); r = fig(s, po); p = held(s, st, r.J, 'N', { size: .9 })
      if (g < 22 && v > .1) for (let i = 0; i < 11; i++) { const lx = x + (i % 2 ? 1 : -1) * (130 + 70 * (i % 4)), ly = po.y - 420 + ((g * 213 + i * 197) % 1200); ln(s, [[lx, ly], [lx + 2, ly + 300 * Math.min(1, v) + 30]], { sd: 60 + i, drift: .2, once: 1 }) } }
    if (g >= 0) { const gp = [XU + 96, FU], t = p.top, w = 16 * Math.sin(f / 5) * clamp(g / 12) * still; ln(s, spline([gp, [gp[0] - 10 - w, lerp(gp[1], t[1], .3)], [gp[0] + 8 + w, lerp(gp[1], t[1], .62)], [t[0] - 12, lerp(gp[1], t[1], .9)], t], false, 10), { sd: 11 }) } },
  { cam: f => ({ x:960+180*(1-sstep((f-10)/26)), y:camU(f), z: 1 }) })
  cue('up', 8, 'stretch', { d: 5, v: .5 }); cue('up', 14, 'pick'); cue('up', 24, 'look', { d: 10 }); cue('up', 50, 'say', { d: 11, hi: 1 }); cue('up', 62, 'crank', { d: 12 }); cue('up', 76, 'rattle', { d: 20 }); cue('up', GO, 'shoot', { long: 1, big: 1 }); cue('up', PEAK, 'ding', { v: .8 }); cue('up', PEAK + 4, 'wobble'); cue('up', GO + 42, 'turn'); cue('up', GO + 52, 'look', { d: 6 })

  // 8 · up there is far more room, and no cut that can be seen: we are still close on him, and pull back until his feet are in the picture.
  //     He is as tall as the violet. One take, and everything in it is larger than it need be:
  //     he swings the line round his head and throws it; it lands, the floor bulges once, twice, and a house stands up, far too tall, and sits down again.
  //     He throws it again, over the roof, and a mountain comes. Then he takes hold of the line, which lies over the roof and the peak, and pulls:
  //     the house gets up, both of them bend over to him like a bow, and he hangs in it and shakes. They let go. Fast: he is gone over them,
  //     his legs tuck up as his line draws the rocket.
  const K8 = 40, X8 = -178, GY = G - 6, SH8 = 12, POP1 = 72, POP2 = 120, H1 = 158, H2 = 170, RELO = 192, REL = RELO + SH8, ENDB = 240
  const LONG8 = { th: 7.6, sh: 7.5 }, HIP8 = (LONG8.th + LONG8.sh) * 1.004 + .26, VH8 = (HIP8 + 3.3) * K8, FN = [X8 + 8, GY - .16 * K8], FF = [X8 - 32, GY - .16 * K8], FN0 = X8 + .84, FF0 = X8 - 1.12, DIP8 = 2.8, DX8 = 1.05          // FN0, FF0: where his feet were in the last picture of the shot before, seen from here
  const S0 = { face: 1, sp: [-90, -90], nk: -90, hd: -86, aN: [40, -52, -70], aF: [84, 92, 90], gaze: [.08, 0] }, UPEND = { ...S0, aN: [34, -46, -70], aF: [-64, -150, -170], gaze: [.14, .03] }, LOOKP = { ...S0, nk: -82, hd: -64, aN: [30, -66, -90], gaze: [.1, .08] }
  const CAST = { ...S0, sp: [-64, -54], nk: -52, hd: -50, aN: [10, 24, 30], aF: [150, 160, 160], mouth: 'o' }, WATCH = { ...S0, sp: [-76, -70], nk: -64, hd: -60, aN: [20, 6, 0], aF: [100, 96, 90], gaze: [.12, .06] }, EDGE = { ...WATCH, sp: [-96, -100], nk: -98, hd: -92, aN: [10, -30, -40], aF: [70, 40, 30], mouth: 'o', eyeR: 1.2 }
  const TAKE = { ...S0, sp: [-118, -128], nk: -124, hd: -116, aN: [-70, -110, -110], aF: [-130, -80, -90], mouth: 'O', eyeR: 1.45, gaze: [.1, .04] }, JOY = { ...S0, sp: [-92, -96], nk: -98, hd: -112, aN: [-70, -80, -90], aF: [-110, -100, -90], mouth: 'O' }, WIND2 = { ...S0, sp: [-104, -110], nk: -104, hd: -92, aN: [-150, -196, -200], aF: [30, 20, 10] }
  const LOOKUP = { ...S0, sp: [-96, -102], nk: -110, hd: -132, aN: [60, 20, 10], aF: [96, 90, 90], mouth: 'O', gaze: [.1, -.06] }, GRIP = { ...S0, sp: [-74, -66], nk: -62, hd: -56, aN: [-34, -22, -16], aF: [-22, -12, -6], gaze: [.1, .02] }, HAUL = { ...S0, sp: [-124, -118], nk: -110, hd: -100, aN: [-28, -40, -34], aF: [-16, -28, -22], mouth: 'O' }, HAUL2 = { ...S0, sp: [-146, -140], nk: -128, hd: -112, aN: [-30, -38, -32], aF: [-18, -26, -20], mouth: 'O', eyeR: 1.2 }
  const HAUL3 = { ...HAUL2, sp: [-150, -144] }, ARROW8 = { face: 1, sp: [-8, -4], nk: -4, hd: -22, aN: [172, 186, 180], aF: [192, 176, 180], lN: [174, 183, 180], lF: [187, 177, 180], gaze: [.1, 0] }, ORD8 = ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN']
  // what he makes in this take comes the way things come (popOf): the house all of it, the mountain slower and less, because it is a mountain
  const BIG = (id, a) => id === 'house' ? popOf(a, .95) : id === 'mount' ? popOf(a, .55, 1.3) : popOf(a, id === 'gir' ? .7 : 1), bigOn = (L, id) => { const b = L ? BIG(id, L.a) : null; if (b) { L.sq *= b.sq; L.lean = b.lean; L.hop = b.hop } return L }
  // Horizontal velocity survives the launch. The climb and recovery are vertical curves only.
  const BEAT8 = .012, TI = 18, RYC = 516, XSC = 1220, YSC = 484, RZ = 1.12
  const HO = (r,sqz=1,z=RZ) => { const q = riderPo({ x: 0, y: 0, r, k: K8, z,sqz }).po; return [q.x, q.y] }
  const S0H = [X8 - 250 * DX8, GY - (HIP8 - 3.9 * DIP8) * K8]
  const hipF = t => {
    t = Math.max(0,t)
    const x=S0H[0]+flow(t,[[0,0,134],[5,683],[11,1371],[17,2028],[22,2720],
      [33,4005],[46,5230],[59,6543],[71,7602],[85,8749],[100,10470],[116,11768],[156,15500,107],[400,39900,100]])
    const y=t<=11?-505+(S0H[1]+505)*(1-t/11)**2:flow(t,[
      [11,-505],[16,-244],[23,307],[28,486],[37,568],[44,691],[51,587],[65,254],[70,205],
      [77,311],[91,668],[97,727],[103,675],[114,360],[131,148],[144,240],[159,537]])
    return [x,y]
  }
  const dirF=t=>{
    const a=hipF(t-2.4), b=hipF(t+2.4)
    const bank=flow(t,[[0,0],[9,0],[12,-14],[15,-10],[17,4],[21,-7],[25,1],[31,-4],[38,4],[46,-6],[56,-3],[67,7],[77,4],[90,1],[98,-8],[110,-1]])
    return Math.atan2(b[1]-a[1],b[0]-a[0])/RAD+bank
  }
  // Length change is anchored at the saddle. Impact, held squat, ignition and recoil.
  const sqzF=t=>flow(t,[[7,.63],[12,.98],[14,.94],[16,1.21],[17,1.18],[19,.94],[21,1.18],[25,.967],[29,1.035],[34,1],[41,1.09],[46,.91],[52,1.08],[63,1.02],[69,.92],[76,1.07],[89,1.04],[97,.88],[104,1.12],[110,1]])
  const fireF=t=>t<TI?0:flow(t,[[18,324],[20,816],[25,368],[32,494],[43,582],[47,315],[53,696],[68,379],[76,588],[95,409],[103,714],[110,513]])
  const joltF=t=>flow(t,[[14,0],[16,-1.07],[17,-1.02],[21,1.18],[26,-.17],[31,.09],[35,0]])
  const camF = t => {
    const [x,y]=hipF(t), u=clamp(t/12), v=clamp(t/6)
    const sx=t<0?520+S0H[0]+145*sstep((t+53)/34):flow(t,[
      [0,665+S0H[0],100],[5,798],[12,1137],[17,1044],[24,1310],[33,1228],
      [47,963],[55,925],[71,1316],[77,1293],[92,947],[100,865],[110,1010,14]])
    const sy=t<0?S0H[1]-6:flow(t,[[0,S0H[1]-6,-78],[6,354],[10,343],[12,323],[14,363,34],[15,420,68],[17,528],[21,396],[25,469],[27,481],
      [28,484],[37,564],[44,691],[53,488],[67,303],[72,292],[91,614],[97,717],[110,524,-15]])
    return {cx:x-sx,cy:y-6-sy,px:sx,py:sy,z:1-.18*sstep(t/9)+.20*sstep((t-12)/27)-.245*sstep((t-41)/33)+.153*sstep((t-79)/24)-.145*sstep((t-105)/29)}
  }
  const seatF = (t,more={}) => {const j=joltF(t),r=dirF(t), br=sstep((t-12)/8)
    return { ...RIDE, sp: [-84-r*.56-19*j+10*br,-76-r*.68-24*j+13*br], nk:-72-r*.5-19*j,hd:-68-r*.4+12*j,
      aF:mixV(RIDE.aF,[-65,-104,-90],j),mouth:'O',...more } }
  // his line while he is in the air: behind him like the tail of a kite, and it sinks. Once it has lit the line comes down:
  // from the phone to the tail of the rocket, where it is made fast, and from there to the floor, further along every picture
  const kiteF = (t, f, top, cx, cy) => { const Q = [top]; for (let j = 1; j <= 16; j++) { const p = hipF(Math.max(0, t - j * .94)); Q.push([p[0] - cx - 50 + 22 * Math.sin(j * .9 - f * .7), Math.min(G - 12 - cy, p[1] - 6 - cy - 40 + 22 * Math.cos(j * .8 - f * .6) + (t > 12 ? j * (t - 12) * 2.4 : 0))]) } return Q }
  const landF = t => sstep((t - TI) / 10), lineEndF = t => lerp(1440,hipF(t)[0]-396-51*Math.sin(t/6),landF(t))
  const knot8 = (s, p, r, u = 1) => { if (u <= .02) return; const c = Math.cos(r * RAD), sn = Math.sin(r * RAD); for (const d of [-9, 9]) ln(s, part(circle(p[0] + d * c, p[1] + d * sn, 13, 58, 14, 0, r), u), { sd: 15 + d, drift: .3 }) }
  const lineF = (s, t, f, R, r, cx, cy, jk = 0) => { const b = landF(t), K = spline(kiteF(t, f, R.lead?R.at(0,34):R.top, cx, cy), false, 5); if (b <= 0) return ln(s, K, { sd: 11 })
    const gpx = lineEndF(t), e = [gpx - cx, G - 12 - cy + 4 * Math.sin(gpx / 260)], tl=R.at(0,34), rope=[R.top,[R.top[0]-32,R.top[1]+60],[tl[0]+8,tl[1]-64],tl]
    if(R.lead)rope.splice(0,rope.length,tl)
    for(let j=1;j<=24;j++){
      const u=j/24,lag=hipF(t-6*u),h=lag[1]-hipF(t)[1], flap=Math.sin(11*u-t*.38)
      rope.push([lerp(tl[0],e[0],u)-Math.sin(Math.PI*u)*(117+72*flap+45*Math.sin(t*.2)),
       Math.min(e[1],lerp(tl[1],e[1],sstep(u))+(h*.66+52*Math.cos(9*u-t*.38))*Math.sin(Math.PI*u))])
    }
    const Lr=spline(rope,false,3)
    if (b >= 1) ln(s, Lr, { sd: 11 }); else { const N = 60, at = Q => Array.from({ length: N }, (_, i) => pointAt(Q, i / (N - 1))); ln(s, mixP(at(K), at(Lr), b), { sd: 11 }) } knot8(s, tl, r, clamp((t - TI - 6) / 12)) }
  // what the air has in it once it has lit: lines going past (more of them every picture at first), and its smoke, left where it was made:
  // one puff every five pictures, and it goes on getting larger where it is
  const airF = (s, t, cx, cy) => { if (t <= TI) return; const hp = hipF(t), hx = hp[0] - cx, hy = hp[1] - cy, n = Math.round(11 * sstep((t - TI) / 10)), D = drawer(s, st)
    for (let i = 0; i < n; i++) { const sp = 70 + 60 * hash2(i, 41), x = 1900 - ((((t * sp + i * 311) % 1700) + 1700) % 1700), y = 120 + hash2(i, 43) * 600, l = 120 + 240 * hash2(i, 45); if (Math.abs(y - hy) < 190 && x < hx + 480 && x + l > hx - 620) continue; ln(s, [[x, y], [x + l, y + 2]], { sd: 500 + i, drift: .2, once: 1, w: st.pen * (.45 + .4 * hash2(i, 47)) }) }
    for (let i = 0; i < 9; i++) { const tb = 5 * Math.floor(t / 5) - 5 * i, age = t - tb; if (tb < TI + 1) break; const p = hipF(tb), o = HO(dirF(tb)); D.knot([p[0] - o[0] - 70 - cx - age * 1.5, p[1] - o[1] - 6 - cy - age * 1.4], 13 + age * 1.7, ['graphite', 'grey', 'orange'], { sd: 400 + (((tb / 5) % 9) + 9) % 9, n: 4 }) } }
  const passT = x => { let a = 0, b = 400; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (hipF(m)[0] < x) a = m; else b = m } return a }
  const bornW = id => ({ house: POP1, mount: POP2 })[id] ?? 1e9
  const modW = id => id === 'house' ? H1 : id === 'mount' ? H1 + 4 : 1e9
  // Each mark lives in world coordinates. Seeds follow it off screen. The next one starts as the nib passes.
  const parade = (s,t,cx,cy) => scenery(s,t,hipF(t)[0],cx,cy,hipF,30,126)
  // close on him at first, exactly as the picture before left him; then back, until the floor is in it
  const Z8 = 64 / K8, O8 = [784 - Z8 * (X8 + 520), 590 - Z8 * (GY - HIP8 * K8)], P8 = [(784 - Z8 * (X8 + 520)) / (1 - Z8), (590 - Z8 * (GY - HIP8 * K8)) / (1 - Z8)], smo8 = t => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10) }, zo8 = f => smo8((f - 3) / 30), go8 = f => sstep((f - 18) / 36), SW8 = 17          // go8: what sways only begins to once we are well on our way back; SW8: until then the violet is the one the shot before drew, to the pixel
  const draw8 = (s, st, f) => { const k = K8, fo = Math.max(0, f - SH8), tF = f - REL, CM = camF(tF), cx = CM.cx, cy = CM.cy, W2S = p => [p[0] - cx, p[1] - 6 - cy]
    // ---- how hard he pulls, and what that does to what he made
    const p1 = prog(fo, H1, H1 + 6, 'out'), p2 = prog(fo, H2, H2 + 8, 'out'), bow = f < REL ? .45 * p1 + .55 * p2 + (fo > H2 + 8 ? .02 * (f % 2 ? 1 : -1) : 0) : ring(f - REL, 3.2, 3.6), tilt = { house: -.2 * bow, mount: -.14 * bow }
    const pulses = []; if (fo >= 56 && fo < 62) pulses.push({ x: 300, h: .5 * Math.sin(Math.PI * (fo - 56) / 6), w: 110, a: 60 }); if (fo >= 63 && fo < 72) pulses.push({ x: 300, h: Math.sin(Math.PI * (fo - 63) / 9) ** .7, w: 170, a: 84 }); if (fo >= 114 && fo < 120) pulses.push({ x: 1080, h: Math.sin(Math.PI * (fo - 114) / 6), w: 260, a: 70 })
    const cast1 = E.out(clamp((fo - 48) / 6)), cast2 = E.out(clamp((fo - 110) / 8)), lineTo = fo < 48 ? X8 + 150 : fo < 110 ? lerp(X8 + 150, 520, cast1) : lerp(520, 1440, cast2)
    if (tF > 23) parade(s,tF,cx,cy)
    const beat = BEAT8 * sstep((fo - POP1 - 20) / 12)          // from the house on, what he has made moves with the count
    worldAt(s, { x: -cx, y: -6 - cy, sc: 1, t: fo, born: bornW, mod: modW, age: xx => tF > 0 ? tF - passT(xx + 250) : -1, from: cx - 700, to: cx + 2500, line: [X8 + 8, tF > 0 ? lineEndF(tF) : lineTo], pulses, vio: 0, tilt, big: BIG, cloudY: 240, beat })
    if (f < SW8) inset(s, { x: -O8[0] / Z8, y: -O8[1] / Z8, z: 1 / Z8 }, () => violet(s, { C: vrod(SXU, HU - 3.3 * KU + 590, HU, 60, 0, -1, { p: 2.2 }), r: 60, sd: 10, leafAt: [.02, .07, .14, .22, .31, .4, .5, .6, .7, .8, .89, .95], leaf: 44, turn: 40 }))
    else violet(s, { C: vrod(44.5 - cx, GY - cy, VH8, 60 / Z8, 3 * Math.sin((f + 156) / 19) * .12 * go8(f), -1, { p: 2.2 }), r: 60 / Z8, sd: 10, leafAt: [.13, .404, .671], leaf: 44 / Z8, turn: 40 })
    const Lh = bigOn(lifeOf(fo - POP1, 1.5, fo, beat), 'house')
    const mh = modOf(fo - H1), roof = Lh ? W2S(stand({ x: 150, y: G - Lh.hop, s: 1.38, sq: Lh.sq * pre(mh), lean: .04 * Math.max(0, mh) + .012 * Math.sin(fo / 11) + tilt.house + Lh.lean })(72, -500 - 150 * clamp(mh, 0, 1.06))) : null
    const Lm = bigOn(lifeOf(fo - POP2, 3.5, fo, beat), 'mount')
    const mm = modOf(fo - H1 - 4), peak = Lm ? W2S(stand({ x: 730, y: G - Lm.hop, s: 1.3, sq: Lm.sq * pre(mm) * (1 + .16 * Math.max(0, mm)), lean: .05 * Math.max(0, mm) + tilt.mount + Lm.lean })(258, -806)) : null
    airF(s, tF, cx, cy)
    // ---- he
    let po, r, top, R = null, rr = 0
    if (f < REL) { const a = act(fo, [[0, UPEND], [10, UPEND], [16, LOOKP, 'io'], [24, LOOKP], [48, S0], [51, CAST, 'outX'], [56, WATCH, 'io'], [59, { ...EDGE, sp: [-88, -90] }, 'out'], [63, WATCH, 'io'], [68, EDGE, 'out'], [71, EDGE], [75, TAKE, 'outX'], [88, TAKE], [94, JOY, 'outX'], [104, JOY], [109, WIND2, 'io'], [112, CAST, 'outX'], [118, WATCH, 'io'], [122, LOOKUP, 'outX'], [138, LOOKUP], [148, GRIP, 'io'], [154, GRIP], [H1 + 4, HAUL, 'outX'], [H2 - 4, { ...HAUL, sp: [-112, -106] }, 'io'], [H2 + 6, HAUL2, 'outX'], [RELO, HAUL3, 'lin']])
      const dip = kf(fo, [[0, 0], [24, 0], [48, .4, 'io'], [51, -1.6, 'outX'], [58, -.4, 'io'], [71, -.8, 'io'], [75, .6, 'outX'], [88, .5], [94, .5, 'outX'], [97, -.8, 'in'], [100, .4, 'out'], [103, -.6, 'in'], [106, .2, 'out'], [109, .3, 'io'], [112, -1.2, 'outX'], [122, 0, 'io'], [148, -.5, 'io'], [H1 + 4, -1.7, 'outX'], [H2 - 4, -1.2, 'io'], [H2 + 6, -3.6, 'outX'], [RELO, -3.9, 'lin']])
      const dx = DX8 * kf(fo, [[0, 0], [24, 0], [48, -30, 'io'], [51, 60, 'outX'], [58, 40, 'io'], [71, 10, 'io'], [75, -70, 'outX'], [88, -64], [94, 0, 'outX'], [109, -30, 'io'], [112, 60, 'outX'], [122, 20, 'io'], [148, 50, 'io'], [H1 + 4, -120, 'outX'], [H2 - 4, -80, 'io'], [H2 + 6, -236, 'outX'], [RELO, -250, 'lin']])
      // on legs that long nobody stands still: he sways over his feet, until he pulls
      const w0 = 22 * wob(fo, 1.3, 2.4) * (fo > 0 ? 1 : 0) + 11 * Math.sin(fo / 10.5) * sstep((fo - 20) / 30) * (1 - p1), tr=fo>=H2+6?Math.sin((fo-176)*1.47)*(1+(fo-176)*.23):0, sw = fo >= 24 && fo < 48 ? (fo - 24) / 24 : 0, ph = -90 + 720 * sw ** 1.5
      po = { ...a, x: X8 + dx + w0 + tr - (sw ? 26 * Math.cos(ph * RAD) * Math.sin(Math.PI * sw) : 0), y: GY - (HIP8 + dip * DIP8) * k, k, sd: 17, len: LONG8, order: ORD8 }
      if(fo>=175){
        const tension=flow(fo,[[175,0],[178,.28],[181,.13],[188,1],[190,.94],[192,.32,-.55]])
        po.x-=38*tension;po.y+=57*tension
        po.sp=[a.sp[0]-11*tension,a.sp[1]-16*tension]
        po.hd=a.hd-11*tension+31*sstep((fo-187)/5)
        po.aN=[-30-10*tension,-38-7*tension,-32];po.aF=[-20-9*tension,-23-16*tension,-20]
        po.blink=fo>=185&&fo<=189
        po.gaze=[.1,-.15]
        if(fo>=186&&fo<191)ticks(s,st,[X8+5,GY-19],38,61+9*(fo-186),4,{a0:-178,a1:-94,sd:42})
      }
      if (sw) { po.sp = [-90 + 7 * Math.cos(ph * RAD), -90 + 10 * Math.cos(ph * RAD)]; const J = J_(st, po); armTo(po, 'N', [J.nb[0] + 30 + 130 * Math.cos(ph * RAD), J.nb[1] - 170 + 50 * Math.sin(ph * RAD)], null, { max: 1.3 }) }
      { const wf = sstep(zo8(f) / .7); legTo(po, 'N', [lerp(FN0, FN[0], wf), FN[1]], 0, { max: 2.2 }); legTo(po, 'F', [lerp(FF0, FF[0], wf), FF[1]], 0, { max: 2.2 }) } po.x -= cx; po.y -= cy; r = fig(s, po); top = held(s, st, r.J, 'N', { size: .9, screen: 1 }).top }
    else { // gone. Long and thin along the way he goes; over the top he folds, and his line draws something round him. It lights while he is falling
      const g = tF, hp = hipF(g), r8 = dirF(g), w = sstep((g - 5) / 10), q = E.back(clamp(g / 5)), lv = mixPose(ARROW8, seatF(g), w); rr = r8
      const more = { ...sq(st, 1 + .7 * (1 - sstep(g / 8)) + flow(g,[[12,.035],[15,0],[17,-.37],[18,-.31],[21,.21],[26,-.075],[31,0]]), { th: lerp(LONG8.th * 1.15, 1.75, q), sh: lerp(LONG8.sh * 1.15, 1.7, q) }), mouth: 'O', eyeR: g > TI - 4 && g < TI + 8 ? 1.5 : 1.2 }
      if(g<9){const b = g<3 ? arcPose(g,[[0,{...HAUL3,sp:[-126,-109],nk:-79,hd:-63,aN:[-19,-32,-33],aF:[-12,-27,-28],lN:[-32,106,60],lF:[-22,113,46]}],[1,{...turnPose(lv,r8),sp:[-74,-57],aN:[-6,68,120],aF:[142,153,147],lN:[68,121,122],lF:[81,114,145]}],[2,turnPose(lv,r8)]]) : turnPose(lv, r8);
        if(g<2){more.len.th=g?3.38:5.42;more.len.sh=g?3.38:5.7;more.len.tl*=g?.86:.62;more.len.tu*=g?.86:.62} po = { ...b, ...more, x: hp[0] - cx, y: hp[1] - 6 - cy, k, sd: 21, order: ORD8 }; if(!g){legTo(po,'N',W2S(FN),0,{max:2});legTo(po,'F',W2S(FF),0,{max:2})} r = fig(s, po); top = held(s, st, r.J, 'N', { size: .9, turn: 180 }).top; if(g>0)tail(s, r.J.toeN, r8, 240 + 30 * g, { n: 6, gap: 13, sd: 90, spread: .16 }) }
      else { const a=g-9, z=RZ*flow(g,[[9,.4],[12,.91],[14,1.045],[15,1],[17,.934],[19,1.051],[23,1]]),
          gap=flow(g,[[9,173],[12,147],[14,58,-53],[15,0,-54],[16,0],[18,0]]),ho=HO(r8,sqzF(g),z);
          more.mouth=0
          more.blink=g===16||g===17
          const tuck=flow(g,[[9,0],[13,1],[15,.34],[17,.06],[21,.59],[26,-.16],[32,0]])
          more.lN=[lv.lN[0]+r8-31*tuck,lv.lN[1]+r8+32*tuck,lv.lN[2]+r8+27*tuck]
          more.lF=[lv.lF[0]+r8-15*tuck,lv.lF[1]+r8+14*tuck,lv.lF[2]+r8+12*tuck]
           R = rider(s, { x: hp[0] - ho[0] - cx, y: hp[1] - ho[1] - 6 - cy+gap, r: r8, z, k, f:g, born: a < 6 ? sstep((a+.6)/6) : null, bloom: prog(a, 1, 7, 'out'), fire: fireF(g, f), pose: lv, more, sqz: sqzF(g),
        lead:g>=13,phoneSize:1+.29*sstep((g-9)/9),phoneAngle:lerp(10,-78,sstep((g-10)/8)),
        adjust:po=>{
          po.y-=gap; const J=J_(st,po), h=J.hc, reach=sstep((g-9)/7)
          if(reach>0){
            const goal=mix2(J.haN,[h[0]+k*2.22,h[1]+k*(.98+.16*Math.sin(.42*g))],reach)
            goal[1]+=k*.62*Math.sin(reach*Math.PI)
            armTo(po,'N',goal,null,{bend:1,max:1.5})
          }
        } }); top = R.top
        if(g>=25) inflect(s,R,k,768+g)
        if(g>=15&&g<18)ticks(s,st,R.seat,87+21*(g-15),150+13*(g-15),4,{a0:-158,a1:-109,sd:918,jit:.21})

        if (g < TI - 4) tail(s, R.at(0, 50), r8, 200 * (1 - a / 11), { n: 5, gap: 16, sd: 90, spread: .2 })
        if (g >= TI && g < TI + 6) ticks(s, st, R.at(0, 10), 60 + (g - TI) * 22, 110 + (g - TI) * 40, 9, { a0: r8 + 110, a1: r8 + 250, sd: 39, jit: .5 }) } }
    // ---- the line
    const gp = W2S([X8 + 8, G - 6]), ws = 10 * Math.sin((f + 156) / 5) * go8(f), zb = zo8(f)
    if (fo < 24 || (fo >= 54 && fo < POP1)) { const Qw = spline([gp, [gp[0] - 6 - ws, lerp(gp[1], top[1], .3)], [gp[0] + 5 + ws, lerp(gp[1], top[1], .62)], [top[0] - 8, lerp(gp[1], top[1], .9)], top], false, 10)
      if (zb >= 1) ln(s, Qw, { sd: 11 }); else { const N = 200, at = Q => Array.from({ length: N }, (_, i) => pointAt(Q, i / (N - 1))), gB = [(XU + 96 - O8[0]) / Z8, (HU - 3.3 * KU + 590 - O8[1]) / Z8], Qo = spline([gB, [gB[0] - 10 / Z8, lerp(gB[1], top[1], .3)], [gB[0] + 8 / Z8, lerp(gB[1], top[1], .62)], [top[0] - 12 / Z8, lerp(gB[1], top[1], .9)], top], false, 10); ln(s, zb <= 0 ? Qo : mixP(at(Qo), at(Qw), zb), { sd: 11 }) } }          // Qo: the line through the very points the shot before drew it through
    else if (fo < 48) { const sw = (fo - 24) / 24, ph = -90 + 720 * sw ** 1.5, C = [top[0] - 130 * Math.cos(ph * RAD), top[1] - 50 * Math.sin(ph * RAD)], Q = []; for (let j = 0; j <= 46; j++) { const a = (ph - j * 15 * Math.min(1, sw * 3 + .2)) * RAD, rr = 1 + j * .03; Q.push([C[0] + 130 * rr * Math.cos(a), C[1] + 50 * rr * Math.sin(a) + j * 1.6]) } ln(s, spline(Q, false, 4), { sd: 11 }) }
    else if (fo < 54) { const tip = [lerp(top[0] + 60, 520 - cx, cast1), lerp(top[1] - 160, GY - 6, cast1 ** 2)], Q = []; for (let j = 0; j <= 20; j++) { const t = j / 20, p = mix2(top, tip, t); Q.push([p[0], p[1] - 240 * Math.sin(Math.PI * t) * (1 - cast1) - 26 * Math.sin(t * 14 - f * 1.4) * Math.sin(Math.PI * t)]) } ln(s, Q, { sd: 11 }) }
    else if (f < REL && roof) { const taut = Math.max(kf(fo, [[POP1, 0], [H1, 0], [H1 + 5, .9, 'outX'], [H2 - 4, .6, 'io'], [H2 + 6, 1, 'outX']]), 0), sag = (1 - taut) * (150 + 30 * Math.sin(fo / 9)) + (fo >= H1 + 5 ? 16 * ring(fo - H1 - 5, 6, 5) : 0), m1 = mix2(top, roof, .5); ln(s, spline([top, [m1[0], m1[1] + sag], roof], false, 10), { sd: 11, drift: .4 })
      if (fo >= 110 && fo < 122) { const tip = [lerp(roof[0] + 40, 1440 - cx, cast2), lerp(roof[1] - 60, GY - 6, cast2 ** 2)], Q = []; for (let j = 0; j <= 20; j++) { const t = j / 20, p = mix2(roof, tip, t); Q.push([p[0], p[1] - 200 * Math.sin(Math.PI * t) * (1 - cast2) - 20 * Math.sin(t * 14 - f * 1.4) * Math.sin(Math.PI * t)]) } ln(s, Q, { sd: 12 }) }
      if (peak) { const m2 = mix2(roof, peak, .5); ln(s, spline([roof, [m2[0], m2[1] + sag * .5 + 40 * (1 - taut)], peak], false, 10), { sd: 12, drift: .4 }); ln(s, spline([peak, [peak[0] + 150, peak[1] + 300], W2S([1436, G - 6])], false, 8), { sd: 13, drift: .5 }) }
      if (taut > .7) for (const [A, Bq] of [[top, roof], ...(peak ? [[roof, peak]] : [])]) for (const [i, q] of [.35, .65].entries()) { const c = mix2(A, Bq, q), nx = -(Bq[1] - A[1]), ny = Bq[0] - A[0], l = Math.hypot(nx, ny); for (const d of [-1, 1]) ln(s, [[c[0] + d * nx / l * 16, c[1] + d * ny / l * 16], [c[0] + d * nx / l * 34, c[1] + d * ny / l * 34]], { sd: 60 + i * 2 + d + Math.round(A[0]), drift: .2, once: 1 }) } }
    else if (f >= REL) { const g = tF; if (R) lineF(s, g, f, R, rr, cx, cy); else if(!g&&roof)ln(s,spline([top,roof,...(peak?[peak]:[]),W2S([1436,G-6])]),{sd:11})
      else ln(s,spline(kiteF(g,f,top,cx,cy),false,5),{sd:11})
      if(R&&g>=10&&g<14){
        const aft=R.at(0,36)
        ln(s,spline([top, [top[0]-28,top[1]+74], [aft[0]-45,aft[1]+24],aft]),{sd:14})
      } }
    // ---- what goes with it
    if (fo >= 54 && fo < 58) for (let i = 0; i < 3; i++) ln(s, circle(430 - cx + i * 40, GY - 14 - i * 6, 14 + i * 6, 9 + i * 4, 12), { sd: 80 + i, drift: .3, once: 1 })
    if (fo >= POP1 && fo < POP1 + 8) ticks(s, st, W2S([296, G - 300]), 330 + (fo - POP1) * 16, 400 + (fo - POP1) * 26, 11, { a0: -170, a1: -10, sd: 31, jit: .5 })
    if (fo >= POP2 && fo < POP2 + 8) ticks(s, st, W2S([1080, G - 500]), 520 + (fo - POP2) * 16, 600 + (fo - POP2) * 26, 11, { a0: -170, a1: -10, sd: 33, jit: .5 })
    if (f >= REL && f < REL + 10) { const q = (f - REL) / 10; for (const [i, [dx, rr]] of [[0, 34], [-100, 50], [80, 30]].entries()) ln(s, circle(X8 - 200 + dx - cx - 30 * q, GY - 30 - cy - 60 * q - i * 12, rr * (1 + 1.2 * q), rr * .7 * (1 + 1.2 * q), 14), { sd: 90 + i, drift: .3, once: 1 }); if (f < REL + 5) ticks(s, st, W2S([X8 - 240, GY - 150]), 150, 230 + (f - REL) * 30, 8, { a0: -150, a1: 30, sd: 37, jit: .5 }) } }
  shot('build', ENDB, (s, st, f) => { const e = zo8(f), CM = camF(f - REL); if (CM.z !== 1) return inset(s, { x: CM.px * (1 - CM.z), y: CM.py * (1 - CM.z), z: CM.z }, () => draw8(s, st, f)); if (e >= 1) return draw8(s, st, f); const z = Z8 ** (1 - e); inset(s, { x: P8[0] * (1 - z), y: P8[1] * (1 - z), z }, () => draw8(s, st, f)) },          // back about one place that does not move, a little at first, a little at the end
  {cam:f=>({x:960-133*sstep((f-165)/27)*(1-sstep((f-204)/7)),y:540+17*wob(f-84,3.5,7)+24*wob(f-132,2.8,6)+16*wob(f-204,3.6,8),z:1})})
  { const c = (f, n, o) => cue('build', f + SH8, n, o); c(4, 'look', { d: 8 }); c(24, 'lasso', { d: 24 }); c(49, 'whip'); c(54, 'slap'); c(57, 'bulge'); c(64, 'bulge', { big: 1 }); c(POP1, 'make', { n: 0, big: 1 }); c(POP1 + 2, 'gasp'); c(POP1 + 6, 'bloomS'); for (const [i, f] of [92, 96, 100].entries()) c(f, 'pip', { n: i }); c(97, 'step'); c(103, 'step')
    c(110, 'whip'); c(116, 'bulge', { big: 1 }); c(POP2, 'make', { n: 3, big: 1 }); c(POP2, 'rumble', { d: 18 }); c(126, 'look', { d: 10 }); c(148, 'creak', { d: 8 }); c(H1, 'heave'); c(H1 + 2, 'mod', { n: 0 }); c(H2 - 6, 'creak', { d: 6 }); c(H2, 'heave', { big: 1 }); c(H2 + 6, 'strain', { d: RELO - H2 - 6 }) }
  cue('build', REL, 'twang', { big: 1 }); cue('build', REL, 'fling', { d: 14, fast: 1 }); cue('build', REL + 3, 'snap'); cue('build', REL + 9, 'scribble', { d: 9 }); cue('build', REL + 15, 'make', { n: 5 }); cue('build', REL + TI - 3, 'sputter', { d: 3 }); cue('build', REL + TI, 'fire', { big: 1 }); cue('build', REL + TI + 1, 'roar', { d: ENDB - REL - TI - 1 })

  cue('build', REL + 30, 'make',{n:1})
  const T0R = ENDB - REL
  // Let the inflection ripple from the cheek to the handset, with a staggered release.
  function inflect(s,R,k,f){
    const h=R.J.hc,p=R.J.haN
    const m=[h[0]+.41*k,h[1]+.15*k], end=[p[0]-.34*k,p[1]-.09*k]
    const dx=end[0]-m[0],dy=end[1]-m[1],len=Math.max(1,Math.hypot(dx,dy))
    for(let i=0;i<3;i++){
      let pulse=0,wave=0
      for(const {at,s} of chatter){
        const u=f-at-.77*i+.42,d=s.reduce((a,b)=>a+b[1],0)*.024+1.8
        if(u<=0||u>=d)continue
        const power=Math.sin(Math.PI*u/d)**.64
        pulse+=power*(.84+.16*Math.sin(u*1.43+at))
        wave+=power*Math.sin(u*1.17)
      }
      if(pulse<.08)continue
      const along=.19+.277*i+.042*wave,height=k*(.136+.056*i)*pulse
      const points=[]
      for(let j=-4;j<=4;j++){
        const t=j/4,x=k*(.068*(1-t*t)+.027*Math.sin(t*3.8+f*1.2-i))*pulse,y=height*t
        points.push([m[0]+along*dx+(dx*x-dy*y)/len,m[1]+along*dy+(dy*x+dx*y)/len])
      }
      ln(s,points,{sd:431+i,c:'#5e42ae',w:(k>50?4.7:4.05)*(.6+.4*pulse),once:1})
    }
  }
  shot('ride', 74, (s,st,f) => {
    const t=T0R+f, CM=camF(t), {cx,cy}=CM
    CM.z*=1-.145*sstep(f/11)
    inset(s,{x:CM.px*(1-CM.z),y:CM.py*(1-CM.z),z:CM.z},()=>{
      parade(s,t,cx,cy)
      worldAt(s,{x:-cx,y:-6-cy,sc:1,t:ENDB-SH8+f,born:bornW,mod:modW,age:xx=>t-passT(xx+250),from:cx-450,to:cx+2500,line:[X8+8,lineEndF(t)],vio:0,big:BIG,beat:BEAT8})
      airF(s,t,cx,cy)
      const hp=hipF(t), r=dirF(t),ho=HO(r,sqzF(t)), look=sstep((f-5)/9)*(1-sstep((f-25)/10)), cheer=sstep((f-42)/8)*(1-sstep((f-53)/10)), match=sstep((f-58)/14)
      const bank=dirF(t+3)-dirF(t-4),bounce=wob(t-44,1.45,3.8)+wob(t-71,1.53,5)*.69+wob(t-97,1.45,3.8),duck=sstep((t-60)/9)*(1-sstep((t-70)/8))
      const lift=flow(f,[[0,0],[7,.12],[15,.94],[20,1],[27,.83],[40,-.16],[55,-.11],[68,.18],[73,.12]]),
        watch=flow(f,[[0,0],[28,0],[38,.5],[47,1],[54,.93],[66,0],[73,0]]),
        adjust=po=>{
          po.hd=-65+.31*r-10*look+9*lift-12*watch
          po.gaze=[.13-.15*watch,.1*(1-lift)-.27*watch]
          po.mouth=0
          // Settle the far hand onto the hull before we change lens.
          if(match){
            po.sp=mixV(po.sp,[-86.176,-81.2],match)
            po.nk=lerp(po.nk,-73.824,match)
            po.hd=lerp(po.hd,-70.952,match)
            po.lN=mixV(po.lN,[48+r,102+r,9+r],match)
            po.gaze=mixV(po.gaze,[.1,.09],match)
            const base=[hp[0]-ho[0]-cx,hp[1]-ho[1]-6-cy],far=polar(base,r,155*RZ)
            const target=[far[0]+16*RZ,far[1]-60*RZ]
            armTo(po,'F',mix2(J_(st,po).haF,target,match),null,{bend:1,max:1.28})
          }
          const h=J_(st,po).hc,aim=[h[0]+91+9*lift+16*watch,h[1]+41-24*lift+-5*watch+5*bounce]
          armTo(po,'N',mix2(aim,[h[0]+2.326*K8,h[1]+.956*K8],match),null,{bend:1,max:1.56})
        }
      const R=rider(s,{x:hp[0]-ho[0]-cx,y:hp[1]-ho[1]-6-cy,r,z:RZ,sqz:sqzF(t),k:K8,f:t,fire:fireF(t)*(1+.32*duck),
        adjust,lead:1,phoneAngle:lerp(-77-7*lift+10*watch,-77.8,match),phoneSize:1.29+.1*lift,
        more:{...sq(st,1+(.15*bounce-.25*duck)*(1-match)),blink:t===69||t===70,sp:[-76+r*.4-.96*bank+16*duck,-70+r*.6-1.13*bank+22*duck],
          nk:-70+.38*r-.91*bank,lN:[53+.61*r+bank*.51,98-1.01*bank+17*bounce,11+13*bounce+.92*(dirF(t-6)-r)]}, 
        pose:seatF(t,{hd:-68-r*.62-54*look-19*cheer,gaze:[.08-.36*look,.12*look],aF:mixV([27+bank*.5,61-bank,68],[-45+21*bounce,-100+bank,-111+bank],cheer),
          aN:mixV([155-r*.39,191+12*Math.sin(t*.18),192],[176,205,193],look),lN:[45,102-r*1.38,14-r],eyeR:1.2,mouth:0})})
      const head=R.J.hc,grip=R.J.haN
      lineF(s,t,t,R,r,cx,cy)
      inflect(s,R,K8,804+f)
    })
  })
  for(const a of [13,21])cue('ride',a,'voice',{d:7})
  cue('ride',0,'roar',{d:74})
  for(let i=0;i<6;i++)cue('ride',6+12*i,'make',{n:[3,6,4,1,2,5,4,6][i]})
  cue('ride',48,'whee',{up:1})
  // A cut in on the same bank. Maintain the same hand-to-chest relationship.
  function garden(D,f,pan,front){
    const nx=1370-pan*.88
    if(!front){
    sunflower(D,{x:245-pan*1.22,y:1436+930*(1-sstep((f+9)/10)),s:2.66,r:8+f*.8},43,{h:445,r:69,bend:28})

    D.field(spline([[nx+67,1043],[nx+128,714],[nx+650,672],[nx+732,1120]],true,6),'pink',{dir:75,w:48,sd:231})
    house(D,{x:nx+176,y:1140,s:.83,lean:-.16,time:18+f},19,{tongue:1,smoke:2,legs:1})
    cow(D,{x:nx+1002,y:1024,s:1.27,r:-8},29)
    dancer(D,{x:nx+1544,y:759-31*Math.sin(f/2),s:1.12},(Math.floor(f/4)+30)%3,45)
    eye(D,{x:nx+515,y:87,s:1.46,r:13-1.5*f},53)
    return
    }
    // Near-plane leaves cross at a different rate from the house and cow.
    const px=450-pan*1.22
    sunflower(D,{x:px+2843,y:1427,s:2.2,r:-19+f*.85},113,{h:300,r:62,bend:28})
    head(D,{x:px+1490,y:994,s:.78,r:-7},17)
    star(D,{x:nx+1344,y:304,s:1.32,r:7*f},62,'red')
  }
  shot('say',62,(s,st,f)=>{
    const t=f+110,a=flow(f,[[0,0],[3,.044],[6,.48],[8,.91],[10,1]]),letGo=flow(f,[[37,0],[40,.12],[43,.79],[46,1]]),speak=a-letGo,
      drive=flow(f,[[0,-.2],[5,-.45],[12,.23],[17,.26],[24,-.36],[27,-.51],[31,1.03],[34,.98],[41,-.08],[46,.67]]),
      wrist=flow(f,[[0,0],[6,.05],[12,1],[18,.82],[24,.23],[29,.31],[35,.64],[41,.33],[46,0]]),
      dir=flow(f,[[0,dirF(110),.92],[8,-9],[16,-3],[26,-6],[36,4],[40,7],[47,-4,-1.2],[50,-3],[56,-19],[62,-8,2]]), bank=sstep((f-32)/17), k=68-11*bank,z=1.84-.29*bank,
      baseX=flow(f,[[0,799,12],[3,819],[16,487],[21,460],[34,596],[39,578],[47,795,24],[50,837],[56,664],[62,577,1]]),baseY=flow(f,[[0,905,-14],[6,844],[14,815],[28,793],[36,728],[43,667],[50,744],[57,649],[62,575,-12]]), D=drawer(s,st)
    for(let j=0;j<24;j++){
      const xx=2300-(f*(258+87*hash2(j,12))+j*623)%3350,yy=65+898*hash2(j,33),dy=38*hash2(j,4)-32
      const q=[[xx,yy],[xx+313,yy+dy*.4],[xx+495+460*hash2(j,56),yy+dy]]
      if(yy>150&&yy<670&&xx<1510&&xx+910>562)continue
      if(j%4===0)D.streak(q,['lav','sky','yellow','pink'][j/4%4|0],{sd:45+j,w:19+13*hash2(j,44)})
      else ln(s,q,{sd:73+j,once:1,w:2.1})
    }
    const g=f-47,pan=133*g+(g>0?3.45*g*g:0)
    if(g>=-14)garden(D,g,pan,false)
    const lean=drive*16+bank*6*Math.sin(g*.39),
      thrust=flow(f,[[0,1],[7,.93],[14,1.08],[23,1],[34,1.04],[43,.92],[50,.97],[56,1.14],[62,1]]),
      pose={...RIDE,sp:[-84+lean*.68-dir,-78+lean-dir],nk:-72-dir+lean*.57,hd:-69-dir+lean*.61-17*sstep((g-2)/10),
        lN:[48+9*Math.sin(f/7),97+5*Math.cos(f/8),9],aN:[158-dir*.9,186-dir,188-dir],aF:[48,82,81],
        blink:f===7||f===8||f===26||f===27,eyeR:1.18+letGo*.2,mouth:0,gaze:[.1,.09-.13*wrist]},
      // Keep the face-to-screen gap on one rising path through the hard cut.
      local=J_(st,riderPo({x:0,y:0,r:dir,z,k,sqz:thrust,pose}).po).hc,
      x=lerp(flow(f,[[0,1044,16],[4,1086],[12,901,-33]])-local[0]-.25*k*(2.28-.35*wrist-.23*drive),baseX,sstep((f-3)/10)),
      y=lerp(flow(f,[[0,423,-17],[5,368],[12,412,6]])-local[1]-.25*k*(.93-.65*wrist-.13*drive),baseY,sstep((f-3)/10)),
      adjust=po=>{
        const J=J_(st,po),h=J.hc, shoulder=J.shN,
          P=[h[0]+k*(2.28-.35*wrist-.23*drive),h[1]+k*(.93-.65*wrist-.13*drive)]
        armTo(po,'N',P,null,{bend:1,max:1.23})
        armTo(po,'F',polar([x,y],dir,155*z).map((q,i)=>q+(i?-60:16)*z),null,{bend:1,max:1.28})
      }
    const R=rider(s,{x,y,r:dir,z,k,sqz:thrust,f:t,fire:524+1170*(thrust-1),pose,phoneSize:1.29+.08*speak,phoneAngle:-76-12*wrist+7*drive,adjust,lead:1})
    const h=R.J.hc,p=R.J.haN,tl=R.at(0,34)
    ln(s,spline([tl,[x-196+117*bank,y+85+116*bank],[x-400+102*bank,y+115+150*bank+65*Math.sin(f*.3)],[-230,lerp(y+32,989,bank)]]),{sd:14})
    if(g>=-14)garden(D,g,pan,true)
    inflect(s,R,k,878+f)
  })
  cue('say',0,'roar',{d:47});cue('say',47,'roar',{d:15,big:1});for(let i=0;i<5;i++)cue('say',47+i*3,'slam',{n:i}); for(const n of [10,28])cue('say',n,'voice',{n})

}

// A long strip of little neighbourhoods, drawn only as the rocket leaves them.
// The shape grows in four frames, leans in the slipstream, then settles on the same foot.
export function scenery(s,t,hx,cx,cy,path,start,end,offset=0,view=2200) {
  const ground=G-6-cy, D=drawer(s,st)
  const keys=['ochre','pink','sky','yellow','lav','orange']
  for(let i=0;i<=Math.floor((end-start)/6);i++){
    const b=start+6*i, a=t-b, X=path(b)[0]-220, x=X-cx, id=i+offset, sd=1300+id*37
    if(a<0||x< -900||x>view+650)continue
    const g=sstep((a+.5)/4), size=g*(1+.135*Math.sin(Math.PI*clamp((a-1)/5))), z=size
    const d=drawer(s,st,clamp((a+.3)/4)), key=keys[id%6], y=ground, high=1.4*Math.exp(-a*.32)
    const T={x:x-205,y,s:z,lean:-.09*high}
    const pen=(P,n)=>ln(s,spline(P),{sd:sd+n,w:st.pen*.75})
    const paint=(dx,dy,w,H,col,seed)=>{
      const l=x+dx-w*g*.5, r=l+w*g, top=y+dy-H*g
      d.paint([[l,top+40],[r,top-26],[r+16,y+dy],[l-45,y+dy+15]],col,{dir:id%2?73:-17,w:65,sd:sd+seed,cover:.65,dry:.95,a:.72})
    }
    if(id%2===0)paint(-40,14,560,122,key,26)
    else paint(-70,-370,448,426,key,26)
    // A second generation of violets bows in the wake, each with its own timing.
    if(a>=2){
      const u=sstep((a-2)/6), h=(206+116*(id%3))*u, X=x+249, r=(31+6*(id%3))*u
      if(u>.02){
        const th=-32*Math.sin((a-2)*.42)*Math.exp(-.105*(a-2))+8*Math.sin(a*.11)
        const C=vrod(X,y,h,r,th,-.65)
        d.streak(C.slice(0,12),'lav',{w:21*u,sd:sd+53})
        violet(s,{C,r,sd:sd+34,turn:th,leafAt:[.24,.48]})
      }
    }
    switch(id%16){
      case 0: cow(d,{...T,s:1.24*z},sd,{legs:5,tall:1.75});break
      case 1: sunflower(d,{...T,x,s:z*1.26},sd,{h:558,r:79,bend:-48,face:'teeth'});break
      case 2: giraffe(d,{...T,s:z*1.09},sd,{neck:680,knot:.96,knotAt:.5});break
      case 3: case 12: {
        const Y=y-(id%16===3?690:516)*z
        pen([[x,y],[x-68,mix2([0,y],[0,Y],.54)[1]],[x+28,Y+48*z]],3)
        fish(d,{x:x-144*z,y:Y-60*z,s:z*1.6,r:-12},sd,0)
        break }
      case 4: house(d,{...T,time:a,s:1.12*z},sd,{legs:1,smoke:3,tongue:1});break
      case 5: {for(let j=0;j<3;j++){const Z=sstep((a-j+1)/4);dancer(d,{x:x-252+j*173,y:y-291*Z,s:1.08*Z,f:j===1?-1:1},j,sd+j*5)}break}
      case 6: case 13: mountains(d,{...T,x:x-340,s:z*(id%16===6?1.1:.76)},sd);break
      case 7: {const Y=y-755*z;cloud(d,{x:x-44,y:Y,s:z*1.38},sd,{rain:1.3});sunflower(d,{...T,x,s:z*.8},sd+10,{h:340,face:'eye'});break}
      case 8: {head(d,{x:x-180,y:y-370*z,s:1.36*z},sd);bird(d,{x:x-90,y:y-566*z,s:1.16*z,r:-15},sd+12);break}
      case 9: cow(d,{...T,x:x+215,f:-1,s:1.36*z},sd,{legs:4,tall:.98});break
      case 10: {for(let j=0;j<3;j++)sunflower(d,{...T,x:x-292+j*210,s:z*(.63+j*.28)},sd+6*j,{h:584,r:61,face:['eye','none','teeth'][j],bend:35-j*31});break}
      case 11: {const Y=y-810*z;pen([[x,y],[x-84,y-290*z],[x+30,Y]],3);sunThing(d,{x:x+12,y:Y,s:z*1.7},sd+5);break}
      case 14: {house(d,{...T,time:a,x:x-285,s:.86*z},sd,{legs:.85});house(d,{...T,time:a,x:x-12,s:1.28*z},sd+7,{legs:0,smoke:1});break}
      case 15: giraffe(d,{...T,s:1.34*z},sd,{neck:575,knot:.7,knotAt:.31});break
    }
    for(let j=0;j<3;j++)sprout(d,x+222+j*66,y,(j+id)%5,sd+j+21,z*(1.4-.26*j))
    if(id%3===1)bird(d,{x:x-304,y:y-877*z,s:z*.97,r:-19},sd+14)
    if(id%3===2)star(d,{x:x+196,y:y-862*z,s:z*2.3,r:8},sd+15,'red')
  }
}
