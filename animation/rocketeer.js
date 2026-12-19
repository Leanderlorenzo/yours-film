// He on his rocket. No long legs any more, no running: he sits on it, holds on with one hand, and the phone in the other hand pays out the line.
// The rocket is the one from his world (engine/things.js), lying along the way it goes; what comes out of the back of it is drawn again every picture.
import { TAU, RAD, lerp, clamp, hash2, spline, polar, mix2 } from './engine/k.js'
import { drawer, linesOf, place } from './engine/motifs.js'
import { rocket, stand } from './engine/things.js'
import { held, J_ } from './boards.js'
import { st, fig, ln } from './kit.js'

// how he sits: a little forward, the near leg down the side of it, the phone held out behind him
export const RIDE = { face: 1, sp: [-84, -76], nk: -72, hd: -68, aN: [152, 192, 190], aF: [14, 24, 10], lN: [44, 98, 10], lF: [56, 102, 10], gaze: [.08, 0] }
export const turnPose = (po, d) => { const o = { ...po, sp: po.sp.map(a => a + d), nk: po.nk + d, hd: po.hd + d }; for (const S of ['aN', 'aF', 'lN', 'lF']) if (po[S]) o[S] = po[S].map(a => a + d); return o }
// fire: a handful of pulls of pastel out of the back, none as long as the last time, and the pen over them
export function flames(s, base, dir, L, f, { z = 1, sd = 300 } = {}) { if (L < 6) return; const D = drawer(s, st), d = [Math.cos(dir * RAD), Math.sin(dir * RAD)], q = [-d[1], d[0]], b = f >> 1
  for (const [i, [o, k, key]] of [[-30, .62, 'orange'], [0, 1, 'red'], [28, .7, 'yellow'], [-12, .5, 'orange'], [14, .84, 'yellow']].entries()) { const l = L * k * (.6 + .6 * hash2(i + sd, b)), w = 14 * z * Math.sin(f * .9 + i), P = [0, .34, .68, 1].map(t => [base[0] + q[0] * (o * z * (1 + .5 * t) + w * t) + d[0] * l * t, base[1] + q[1] * (o * z * (1 + .5 * t) + w * t) + d[1] * l * t])
    D.pull(spline(P), { key, n: 2, w: 11 * z, sd: sd + i * 3, off: 9 * z, weave: 1.1 }) }
  const Z = [-44, -24, -4, 16, 40].map((o, i) => [base[0] + q[0] * o * z + d[0] * L * (i % 2 ? .5 : .16) * (.7 + .5 * hash2(i, b + 5)), base[1] + q[1] * o * z + d[1] * L * (i % 2 ? .5 : .16) * (.7 + .5 * hash2(i, b + 5))]); ln(s, Z, { sd: sd + 30, drift: .4 }) }
// where he is when he sits on it, without drawing anything
export const riderPo = ({ x, y, r = 0, z = 1.05, k = 40, sd = 21, pose = RIDE, more = {}, dip = 0, sqz = 1 }) => { const T = { x, y: y + dip, s: z, r: r + 90, sq: sqz }, at = stand(T), seat = at(-64, -150), up = [Math.sin(r * RAD), -Math.cos(r * RAD)]
  return { T, at, seat, po: { ...turnPose(pose, r), ...more, x: seat[0] + up[0] * k * .46, y: seat[1] + up[1] * k * .46, k, sd } } }
// x, y: the tail end of the rocket; r: where its nose points (0 right, -90 up); z: its size; k: the size of his head.
// born: how far the rocket has been drawn yet (null: all of it); fire: how long its flames are; pose: what he does up there (angles as if it flew level)
export function rider(s, { x, y, r = 0, z = 1.05, k = 40, f = 0, sd = 21, born = null, bloom = 1, fire = 0, pose = RIDE, more = {}, dip = 0, he = 1, sqz = 1, phoneTurn = 180,phoneAngle,phoneSize=1,adjust,lead=0 }) {
  const { T, at, seat, po } = riderPo({ x, y, r, z, k, sd, pose, more, dip, sqz })
  if(adjust)adjust(po)
  // Cable enters the hull behind the near forearm, then leaves the motor.
  // The board and the rider occlude the middle of the run.
  if(he&&lead){
    const grip=J_(st,po).haN, foot=polar(grip,phoneAngle+180,k*phoneSize*.48),
      socket=at(0,-256),dx=socket[0]-foot[0],len=Math.hypot(dx,socket[1]-foot[1])
    ln(s,spline([foot,[foot[0]+.12*k,foot[1]+.31*len],
      [foot[0]+.48*dx,foot[1]+.74*len+.17*k*Math.sin(f*.29)],socket]),{sd:519,w:st.pen*.84})
  }
  if (he) fig(s, { ...po, order: ['aF', 'lF'] })
  if (fire > 0) flames(s, at(0, 14), r + 180, fire, f, { z })
  const own = { fire: fire > 0 ? 1 : 0 }; if (born == null) rocket(drawer(s, st, bloom), T, 55, own); else { const fn = D => rocket(D, T, 55, own), N = linesOf('rocket-he-rides' + own.fire, s, st, fn); fn(drawer(s, st, bloom, born * N)) }
  if (!he) return { at, seat, po }
  const R = fig(s, { ...po, order: adjust?['T','lN','aN','neck','head']:['T', 'neck', 'head', 'lN', 'aN'] }), p = held(s, st, R.J, 'N', { size:phoneSize, turn:phoneTurn, ...(phoneAngle==null?{}:{a:phoneAngle}) })
  return { at, seat, po, J: R.J, top: p.top, lead }
}
