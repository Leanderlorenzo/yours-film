// Small maths kit for the film "Yours". Nothing reads the clock: every picture is a function of its numbers.
export const TAU = Math.PI * 2, RAD = Math.PI / 180
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x
export const lerp = (a, b, t) => a + (b - a) * t
export const hyp = Math.hypot
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export function hash(n) { let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296 }
export const hash2 = (a, b) => hash((Math.imul(Math.round(a * 131) | 0, 73856093) ^ Math.imul(Math.round(b * 131) | 0, 19349663)) | 0)
export function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash2(i, seed), hash2(i + 1, seed), u) * 2 - 1 }
export const fbm1 = (x, seed = 0, o = 3) => { let a = 0, w = .5, s = 0; for (let k = 0; k < o; k++) { a += noise1(x, seed + k * 17) * w; s += w; x *= 2.07; w *= .5 } return a / s }
export function rng(seed) { let i = 0; const f = () => hash2(seed, i++); f.r = (a, b) => a + (b - a) * f(); f.s = () => f() * 2 - 1; return f }
export const mix2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
export const mul = (a, k) => [a[0] * k, a[1] * k]
export const dist = (a, b) => hyp(a[0] - b[0], a[1] - b[1])
// angles in degrees, screen-wise: 0 points right, 90 points down
export const dir = a => [Math.cos(a * RAD), Math.sin(a * RAD)]
export const polar = (p, a, d) => [p[0] + Math.cos(a * RAD) * d, p[1] + Math.sin(a * RAD) * d]
export const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD

// ---- polylines
export const len = P => { let s = 0; for (let i = 1; i < P.length; i++) s += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s }
// evenly spaced copy; the ends stay where they are
export function resample(P, step) {
  const T = len(P); if (T < 1e-6 || P.length < 2) return P.map(p => [p[0], p[1]])
  const n = Math.max(1, Math.round(T / step)), out = []; let j = 1, s = 0, seg = dist(P[0], P[1])
  for (let i = 0; i <= n; i++) { const t = T * i / n; while (j < P.length - 1 && s + seg < t) { s += seg; j++; seg = dist(P[j - 1], P[j]) } const u = clamp((t - s) / (seg || 1)); out.push([lerp(P[j - 1][0], P[j][0], u), lerp(P[j - 1][1], P[j][1], u)]) }
  return out
}
// a smooth line through the points (centripetal Catmull-Rom). a point may carry a third number 1: a corner
export function spline(P, closed = false, n = 10) {
  if (P.length < 3) return P.map(p => [p[0], p[1]])
  const N = P.length, out = [], g = i => closed ? P[(i + N) % N] : P[clamp(i, 0, N - 1)], segs = closed ? N : N - 1
  for (let i = 0; i < segs; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), c1 = p1[2] === 1, c2 = p2[2] === 1
    const d1 = Math.sqrt(dist(p0, p1)) || 1e-3, d2 = Math.sqrt(dist(p1, p2)) || 1e-3, d3 = Math.sqrt(dist(p2, p3)) || 1e-3
    let m1 = [(p1[0] - p0[0]) / d1 - (p2[0] - p0[0]) / (d1 + d2) + (p2[0] - p1[0]) / d2, (p1[1] - p0[1]) / d1 - (p2[1] - p0[1]) / (d1 + d2) + (p2[1] - p1[1]) / d2]
    let m2 = [(p2[0] - p1[0]) / d2 - (p3[0] - p1[0]) / (d2 + d3) + (p3[0] - p2[0]) / d3, (p2[1] - p1[1]) / d2 - (p3[1] - p1[1]) / (d2 + d3) + (p3[1] - p2[1]) / d3]
    m1 = [m1[0] * d2, m1[1] * d2]; m2 = [m2[0] * d2, m2[1] * d2]
    if (c1 || (!closed && i === 0)) m1 = [p2[0] - p1[0], p2[1] - p1[1]]; if (c2 || (!closed && i === segs - 1)) m2 = [p2[0] - p1[0], p2[1] - p1[1]]
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, d = t3 - t2; out.push([a * p1[0] + b * m1[0] + c * p2[0] + d * m2[0], a * p1[1] + b * m1[1] + c * p2[1] + d * m2[1]]) }
  }
  out.push(closed ? [out[0][0], out[0][1]] : [P[N - 1][0], P[N - 1][1]]); return out
}
// the part between two shares of its length
export function cut(P, a, b) {
  const T = len(P), A = a * T, B = b * T, out = []; let s = 0
  for (let i = 1; i < P.length; i++) { const d = dist(P[i - 1], P[i]); if (s + d >= A && s <= B) { if (!out.length) out.push(mix2(P[i - 1], P[i], clamp((A - s) / (d || 1)))); out.push(mix2(P[i - 1], P[i], clamp((B - s) / (d || 1)))) } s += d }
  return out.length > 1 ? out : [P[0], P[0]]
}
export function pointAt(P, t) { const T = len(P) * clamp(t); let s = 0; for (let i = 1; i < P.length; i++) { const d = dist(P[i - 1], P[i]); if (s + d >= T) return mix2(P[i - 1], P[i], (T - s) / (d || 1)); s += d } return P[P.length - 1] }
export function normals(P) { const n = P.length, N = []; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], d = dist(a, b) || 1; N.push([-(b[1] - a[1]) / d, (b[0] - a[0]) / d]) } return N }
// a copy pushed sideways by d (a number, or a function of the share 0…1). plus is to the left of travel on screen
export function offset(P, d) { const N = normals(P), f = typeof d === 'function' ? d : () => d, n = P.length - 1; return P.map((p, i) => { const k = f(n ? i / n : 0); return [p[0] + N[i][0] * k, p[1] + N[i][1] * k] }) }
export const tf = (P, { x = 0, y = 0, s = 1, r = 0, fx = 1 } = {}) => { const c = Math.cos(r * RAD), n = Math.sin(r * RAD); return P.map(p => { const a = p[0] * s * fx, b = p[1] * s; return [x + a * c - b * n, y + a * n + b * c] }) }
export const circle = (x, y, rx, ry = rx, n = 28, a0 = 0, rot = 0) => { const P = [], c = Math.cos(rot * RAD), s = Math.sin(rot * RAD); for (let i = 0; i <= n; i++) { const a = a0 * RAD + i / n * TAU, u = Math.cos(a) * rx, v = Math.sin(a) * ry; P.push([x + u * c - v * s, y + u * s + v * c]) } return P }
export const bbox = P => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of P) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]) } return [a, b, c, d] }
export function inside(p, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c } return c }
// easing, named by what it feels like
export const ease = { io: t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }, out: t => 1 - Math.pow(1 - clamp(t), 3), in: t => Math.pow(clamp(t), 3), back: (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1 } }
