// A body is hips somewhere and bones that each point somewhere. Lengths are counted in heads.
// Angles are degrees on the sheet: 0 right, 90 down, 180 left, 270 up.
import { clamp, lerp, dist, dir, polar, ang, add, sub, mul, mix2, len, resample, spline, normals, hyp, inside } from './k.js'

export const PROP = { head: 1, headW: .8, neck: .28, tl: 1.25, tu: 1.3, ua: 1.35, fa: 1.2, ha: .62, th: 1.95, sh: 1.85, ft: .82, shW: 1.75, hipW: 1.15 }

// pose → where every joint is. view 'side': shoulders and hips sit on the spine; 'front': they spread across it
export function joints(po, pr0 = PROP) {
  const pr = { ...pr0, ...(po.len ?? {}) }, k = po.k, P = (p, a, d) => polar(p, a, d * k), f = po.face ?? 1
  const pel = [po.x, po.y], [s0, s1] = po.sp, chest = P(pel, s0, pr.tl), nb = P(chest, s1, pr.tu), nt = P(nb, po.nk ?? s1, pr.neck), hd = po.hd ?? po.nk ?? s1, crown = P(nt, hd, pr.head), hc = mix2(nt, crown, .5)
  const J = { pel, chest, nb, nt, crown, hc, hd, k, f, pr, s0, s1, view: po.view ?? 'side' }
  const across = (a, d) => [Math.cos((a + 90) * Math.PI / 180) * d * k, Math.sin((a + 90) * Math.PI / 180) * d * k]
  if (J.view === 'front') { const o = across(s1, pr.shW / 2), h = across(s0, pr.hipW / 2); J.shN = add(mix2(chest, nb, .86), o); J.shF = sub(mix2(chest, nb, .86), o); J.hipN = add(pel, h); J.hipF = sub(pel, h) }
  else { const o = across(s1, .1 * f), h = across(s0, .06 * f); J.shN = add(mix2(chest, nb, .84), o); J.shF = sub(mix2(chest, nb, .84), mul(o, 1.6)); J.hipN = add(pel, h); J.hipF = sub(pel, mul(h, 1.4)) }
  for (const s of ['N', 'F']) {
    const a = po['a' + s], l = po['l' + s], q = po['len' + s] ? { ...pr, ...po['len' + s] } : pr
    if (a) { J['el' + s] = P(J['sh' + s], a[0], q.ua); J['wr' + s] = P(J['el' + s], a[1], q.fa); J['hdir' + s] = a[2] ?? a[1]; J['ha' + s] = P(J['wr' + s], J['hdir' + s], q.ha) }
    if (l) { J['kn' + s] = P(J['hip' + s], l[0], q.th); J['an' + s] = P(J['kn' + s], l[1], q.sh); J['fdir' + s] = l[2] ?? (l[1] - 90 * f); J['toe' + s] = P(J['an' + s], J['fdir' + s], q.ft) }
  }
  return J
}
// a corner made soft: r is how much of the shorter side the curve may eat
export function soften(P, r = .5, n = 7) {
  if (P.length < 3 || r <= 0) return P.map(p => [p[0], p[1]]); const out = [P[0]]
  for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], d0 = dist(a, b), d1 = dist(b, c), q = Math.min(d0, d1) * r * .5, p = mix2(b, a, q / (d0 || 1)), e = mix2(b, c, q / (d1 || 1)); for (let j = 0; j <= n; j++) { const t = j / n, v = 1 - t; out.push([v * v * p[0] + 2 * v * t * b[0] + t * t * e[0], v * v * p[1] + 2 * v * t * b[1] + t * t * e[1]]) } }
  out.push(P[P.length - 1]); return out
}
const prof = (K, t) => { if (typeof K === 'number') return K; if (typeof K === 'function') return K(t); let i = 1; while (i < K.length - 1 && K[i][0] < t) i++; const [t0, v0] = K[i - 1], [t1, v1] = K[i], u = clamp((t - t0) / ((t1 - t0) || 1)); return lerp(v0, v1, u * u * (3 - 2 * u)) }
// a tube round a middle line. rl, rr: how thick to the left and right along the way. returns its two sides and its whole outline
// where the tube folds, the inside of the fold is cleaned so that no loop is left
export function tube(mid, rl, rr = rl, { step = 3, capA = 0, capB = 1 } = {}) {
  const C = resample(mid, step), n = C.length - 1, N = normals(C), L = [], R = [], RL = [], RR = []
  for (let i = 0; i <= n; i++) { const t = i / n, a = prof(rl, t), b = prof(rr, t); RL.push(a); RR.push(b); L.push([C[i][0] + N[i][0] * a, C[i][1] + N[i][1] * a]); R.push([C[i][0] - N[i][0] * b, C[i][1] - N[i][1] * b]) }
  const clean = (S, Rr) => S.filter((p, i) => { for (let j = 0; j <= n; j += 2) { if (Math.abs(j - i) < 3) continue; if (hyp(p[0] - C[j][0], p[1] - C[j][1]) < Math.min(Rr[i], Rr[j]) * .96) return false } return true })
  const l = clean(L, RL), r = clean(R, RR), cap = (c, a, rad, from, to) => { const o = [], a0 = Math.atan2(from[1] - c[1], from[0] - c[0]); let a1 = Math.atan2(to[1] - c[1], to[0] - c[0]); const mid = Math.atan2(a[1], a[0]); let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; let dm = mid - a0; while (dm > Math.PI) dm -= 2 * Math.PI; while (dm < -Math.PI) dm += 2 * Math.PI; if (Math.sign(dm) !== Math.sign(d)) d = d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI; const ra = hyp(from[0] - c[0], from[1] - c[1]), rb = hyp(to[0] - c[0], to[1] - c[1]); for (let i = 1; i < 8; i++) { const t = i / 8, q = a0 + d * t, rr2 = lerp(ra, rb, t) * (1 + (rad - 1) * Math.sin(Math.PI * t)); o.push([c[0] + Math.cos(q) * rr2, c[1] + Math.sin(q) * rr2]) } return o }
  const tA = sub(C[0], C[Math.min(n, 2)]), tB = sub(C[n], C[Math.max(0, n - 2)])
  const endB = capB ? cap(C[n], tB, capB, l[l.length - 1], r[r.length - 1]) : [], endA = capA ? cap(C[0], tA, capA, r[0], l[0]) : []
  return { mid: C, l, r, endA, endB, poly: [...l, ...endB, ...r.slice().reverse(), ...endA] }
}
// the open outline of a tube, as one line: up one side, round the end, back down the other
export const hairpin = T => [...T.l, ...T.endB, ...T.r.slice().reverse()]
// where a line first leaves a shape, a little before (so it starts inside the body it grows from)
export function leaveAt(S, poly, back = 3) { let i = 0; while (i < S.length - 1 && inside(S[i], poly)) i++; return S.slice(Math.max(0, i - back)) }
// the head: an egg along the head's own direction
export function egg(c, a, rl, rw, { n = 30, chin = .0, sq = 0 } = {}) { const ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180), P = []; for (let i = 0; i <= n; i++) { const q = i / n * Math.PI * 2, u = Math.cos(q), v = Math.sin(q), w = rw * (1 - chin * Math.max(0, -u)) * (1 + sq * (Math.abs(v) ** 3 - Math.abs(v))), x = u * rl, y = v * w; P.push([c[0] + x * ca - y * sa, c[1] + x * sa + y * ca]) } return P }
// local frame at a point: (along, across) → sheet
export const frame = (p, a, k = 1) => { const ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180); return (u, v) => [p[0] + (u * ca - v * sa) * k, p[1] + (u * sa + v * ca) * k] }
// the limb's middle line from three joints; bend 0 is a folding rule, 1 is a hose
export function limb(a, j, b, bend = .5) { if (bend >= .99) return spline([a, mix2(a, j, .5), j, mix2(j, b, .5), b], false, 8); return soften([a, j, b], bend, 8) }
export { prof }
