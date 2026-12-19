// Instruments for the scribbled film: things a person could make with a mouth, two hands and a drawer full of junk.
import { SR, TAU, Osc, SVF, clamp, lerp, mtof, rnd, nz } from './dsp.mjs'
const span = (t, d, f) => { const a = Math.round(t * SR), n = Math.round(d * SR); for (let i = Math.max(0, -a); i < n; i++) f(a + i, i / SR, i / n) }
// a trombone with a plunger over its bell. it talks without words: [[midi, seconds, how far it opens, bend at the end], …]
export function wah(b, t, syl, { v = .3, pan = 0, rev = null, send = .2, growl = 0, bright = 1, gap = .018, wob = 0, shift = 0 } = {}) {
  let at = t; for (const [m, d, open = .8, bend = 0] of syl) { const o = new Osc('saw', 0), o2 = new Osc('saw', .3), F = new SVF(), G = new SVF(), H = new SVF()
    span(at, d + .06, (i, s) => { const u = clamp(s / d), e = Math.min(1, s / .016) * (s > d ? Math.max(0, 1 - (s - d) / .06) : 1) * (1 - .22 * u), f = mtof(m + shift + bend * u * u - 1.6 * Math.exp(-s * 34) + wob * Math.sin(TAU * 7 * s)) * (1 + .011 * Math.sin(TAU * 5.7 * s) * clamp((s - .12) * 5)), g = 1 + growl * .55 * Math.sin(TAU * 29 * s), x = (o.next(f) + .5 * o2.next(f * 1.0035)) * .55 * g, op = open * Math.pow(Math.sin(Math.PI * Math.pow(u, .72)), .8), c = 330 + 1180 * op * bright
      const y = Math.tanh((F.run(x, c, 3.1).bp * 1.35 + G.run(x, c * 2.35, 2.8).bp * .5 * bright + H.run(x, 260, .7).lp * .4) * 1.7) * e * v, P = typeof pan === 'function' ? pan(s) : pan; b.add(i, y, P); rev?.add(i, y * send, P) }); at += d + gap } return at }
// Phrasing follows the rider's jaw keys. Each note is pitch, frames, opening and bend.
const parts={
458:[[57,3,.45],[62,5,.88,3]],
794:[[57,2,.52],[62,5.6,.93,6]],
804:[[69,2,.56],[65,2.8,.86,-1]],
817:[[65,2,.68],[69,3.5,.75,1]],
825:[[72,2.6,.44],[69,2.2,.7,-2]],
833:[[57,4.6,1,-5]],
842:[[65,2.2,.57],[69,2.4,.5,2]],
851:[[70,2.6,.76],[65,2.3,.44,-2]],
859:[[64,2.8,.47],[61,2.1,.87,-2]],
868:[[64,6.1,.72,7]],
879:[[69,3.2,.68,-1]],
888:[[62,1.8,.58],[65,1.9,.82],[69,3,.61,2]],
897:[[67,2.2,.58],[64,1.4,.45],[67,2.3,.76,-2]],
906:[[67,1.8,.52],[70,1.6,.76],[74,1.9,.54],[70,2.5,.86,-3]],
917:[[55,4.9,.94,-5]],
927:[[61,2.4,.6],[64,2.6,.66,2]],
935:[[69,3.6,.73,4]],
944:[[64,3,.68],[61,3,.53,-1]],
955:[[57,6,.87,5]]
}
export function play(bus,at,pan,rev){
 const far=at>=940,burp=at===833||at===917
 wah(bus,(at+.62)/24,parts[at].map(([m,d,o,b])=>[m,d/24,o,b]),{v:far?.065:at===458?.128:burp?.142:at>=878?.131:.111,bright:far?.72:burp?.8:.96,growl:burp?.67:0,wob:burp?.48:.069,pan,rev,send:far?.46:.19,gap:.014})
}
