// From joints to the parts of a body, and the order they lie in. Each hand (style) then draws the parts its own way.
import { polar, mix2, add, sub, mul, dist, ang, inside, len, resample, spline, circle } from './k.js'
import { joints, tube, hairpin, limb, egg, frame, leaveAt, soften, prof } from './rig.js'

// pf: the build of a body, in heads. tf/tb: torso to the front and to the back from seat (0) to neck (1)
export function parts(J, pf) {
  const k = J.k, f = J.f, S = p => typeof p === 'number' ? p * k : p.map(([t, v]) => [t, v * k])
  // the seat: what the trunk has below the hips. Standing, it lies between the legs; when he sits or crouches (the thighs turned away
  // from the way the spine points down) there is none, or it would hang out under him
  let fc = 0, fn = 0; for (const S2 of ['N', 'F']) if (J['kn' + S2]) { fc += Math.cos(Math.atan2(J['kn' + S2][1] - J['hip' + S2][1], J['kn' + S2][0] - J['hip' + S2][0]) - (J.s0 + 180) * Math.PI / 180); fn++ }
  const fu = fn ? Math.min(1, Math.max(0, (fc / fn - .1) / .7)) : 1, s0L = pf.seatFold ?? .06, seatL = s0L + ((pf.seat ?? .4) - s0L) * fu * fu * (3 - 2 * fu)
  const seat = polar(J.pel, J.s0 + 180, seatL * k), mid = soften([seat, J.pel, J.chest, J.nb], pf.spine ?? .8, 8)
  const front = S(pf.tf), back = S(pf.tb ?? pf.tf)
  const T = J.view === 'front' ? tube(mid, front, front, { capA: pf.seatCap ?? 1, capB: 0 }) : tube(mid, f > 0 ? front : back, f > 0 ? back : front, { capA: pf.seatCap ?? 1, capB: 0 })
  const side = (K2, s) => { if (!Array.isArray(K2) || !Array.isArray(K2[0]) || !Array.isArray(K2[0][0])) return [S(K2), S(K2)]; const [fr, bk] = K2; return f > 0 ? [S(bk), S(fr)] : [S(fr), S(bk)] }   // [front, back] pairs follow the facing
  // hose: the limb runs on into its hand or foot and ends round
  const arm = s => { if (!J['el' + s]) return null; const [a, b] = side(pf.arm); return tube(pf.hose ? soften([J['sh' + s], J['el' + s], J['wr' + s], J['ha' + s]], pf.bend ?? .9, 8) : limb(J['sh' + s], J['el' + s], J['wr' + s], pf.bend ?? .5), a, b, { capA: 0, capB: pf.hose ? 1 : 0 }) }
  const leg = s => { if (!J['kn' + s]) return null; const [a, b] = side(pf.leg); return tube(pf.hose ? soften([J['hip' + s], J['kn' + s], J['an' + s], J['toe' + s]], pf.bendLeg ?? pf.bend ?? .9, 8) : limb(J['hip' + s], J['kn' + s], J['an' + s], pf.bendLeg ?? pf.bend ?? .5), a, b, { capA: 0, capB: pf.hose ? 1 : 0 }) }
  const neck = pf.neck ? tube([mix2(J.nb, J.chest, .12), J.nt, mix2(J.nt, J.hc, .5)], S(pf.neck), S(pf.neck), { capA: 0, capB: 0 }) : null
  return { J, T, aN: arm('N'), aF: arm('F'), lN: leg('N'), lF: leg('F'), neck, head: egg(J.hc, J.hd, J.pr.head / 2 * k, J.pr.headW / 2 * k, pf.egg ?? {}) }
}
export const ORDER = ['aF', 'lF', 'T', 'neck', 'head', 'lN', 'aN']
// the two sides of a limb as lines that begin inside the body they grow from
export function sides(tb, torso, back = 4) { let L = leaveAt(tb.l, torso, back), R = leaveAt(tb.r, torso, back); const m = Math.floor(tb.l.length * .16); if (L.length < 6) L = tb.l.slice(m); if (R.length < 6) R = tb.r.slice(Math.floor(tb.r.length * .16)); return [L, R] }
export { joints, tube, hairpin, limb, egg, frame, leaveAt, soften, prof }
