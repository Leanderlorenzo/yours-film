// Things both hands draw, each with its own line: the phone, a hose, a large hand, the wall, a spring, rings.
import { TAU, RAD, clamp, lerp, hyp, hash2, noise1, rng, mix2, add, sub, mul, dist, dir, polar, ang, len, resample, spline, cut, pointAt, circle } from './k.js'
import { tube, frame, soften, sides } from './body.js'
import { VIOLET, closed } from './styles.js'
import { write } from './script.js'

// the phone: an outline, a screen inside it, and nothing else. It has no colour. text: { lines: [...], size, top } is written on the screen
// persp: seen from near its top end: that end is larger and longer, the far end small (0: flat on)
export function phone(s, st, { x, y, a = -90, h = 60, w = h * .52, bend = 0, persp = 0, sd = 1, text = null, screen = h > 46, halo = st.halo }) {
  const F = frame([x, y], a, 1), r = Math.min(w, h) * .2, rr = (hh, ww, rad) => { const P = [], arc = (cu, cv, a0) => { for (let i = 0; i <= 5; i++) { const q = (a0 + i * 18) * RAD; P.push([cu + Math.cos(q) * rad, cv + Math.sin(q) * rad]) } }; arc(hh / 2 - rad, ww / 2 - rad, 0); arc(-hh / 2 + rad, ww / 2 - rad, 90); arc(-hh / 2 + rad, -ww / 2 + rad, 180); arc(hh / 2 - rad, -ww / 2 + rad, 270); return [...P, P[0]] }
  const B = (u, v) => { const t = u / (h / 2); return F(u * (1 + persp * .35 * t), (v + bend * h * (t * t - .4)) * (1 + persp * t)) }, Q = resample(rr(h, w, r), Math.max(2, h / 30)).map(([u, v]) => B(u, v))
  st.hide(s, Q); if (halo) { const g = Math.max(3.4, Math.min(9, h * .05)); st.ln(s, resample(rr(h + g * 2, w + g * 2, r + g), Math.max(2, h / 30)).map(([u, v]) => B(u, v)), { sd: sd + 5, drift: h > 60 ? .7 : .3, c: halo, once: 1, keep: 1 }) } st.ln(s, Q, { sd: sd + 1, drift: h > 60 ? .6 : .25, once: 1, keep: 1 })
  if (screen) { const m = Math.max(3, w * .085); st.ln(s, resample(rr(h - m * 3.6, w - m * 2, r * .5), Math.max(2, h / 30)).map(([u, v]) => B(u - m * .15, v)), { sd: sd + 2, drift: .3, w: st.pen * .8, once: 1, keep: 1 }); st.ln(s, [B(h / 2 - m * .95, -w * .09), B(h / 2 - m * .95, w * .09)], { sd: sd + 3, drift: .1, once: 1, keep: 1 }) }
  if (text) { const size = text.size ?? w * .09, lh = size * (text.lead ?? 2.9); text.lines.forEach((ln, i) => { const L = write(ln, 0, 0, size, {}), u0 = (text.top ?? h * .2) - i * lh, v0 = -L.width / 2; L.forEach((P, j) => st.ln(s, P.map(([tx, ty]) => B(u0 - ty, v0 + tx)), { sd: sd + 10 + i * 7 + j, drift: .4, w: st.pen * (text.w ?? .9), once: 1, keep: 1 })) }) }
  return { poly: Q, top: B(h / 2, 0), foot: B(-h / 2, 0), at: B }
}
// a hose: a tube round a middle line. from: the shape it grows out of (its line starts where it leaves that shape). digits: ticks at its round end
export function hose(s, st, mid, w, { w1 = null, sd = 1, from = null, capA = 0, capB = 1, bend = .9, digits = 0, c, hide = 1, back = 4 } = {}) {
  const M = bend ? soften(mid, bend, 8) : mid, wf = w1 == null ? w : t => lerp(w, w1, t), T = tube(M, wf, wf, { capA, capB })
  if (hide) st.hide(s, T.poly)
  let L = T.l, R = T.r; if (from) [L, R] = sides(T, from, back)
  if (capA) st.ln(s, closed(T.poly), { sd, c }); else if (!capB) { st.ln(s, L, { sd, c }); st.ln(s, R, { sd: sd + 1, c }) } else st.ln(s, [...L, ...T.endB, ...R.slice().reverse()], { sd, c })
  if (digits) { const n = T.mid.length - 1, p = T.mid[n], a = ang(T.mid[Math.max(0, n - 4)], p), F = frame(p, a, w1 ?? w); for (let i = 0; i < digits; i++) { const v = (i - (digits - 1) / 2) * .62; st.ln(s, [F(.9, v), F(-.3, v * 1.05)], { sd: sd + 20 + i, drift: .3, c, once: 1 }) } }
  return T
}
const PALM = [[-.02, -.3], [.3, -.45], [.8, -.5], [1.04, -.38], [1.08, 0], [1.02, .4], [.7, .5], [.28, .44], [-.02, .3]]
// a hand large enough to have fingers: a palm and five hoses. a: where the fingers point. f: -1 turns it over. fan: how far they spread. lens: how long each is, in palms
export function bigHand(s, st, { x, y, a = -90, size = 200, f = 1, fan = 1, sd = 1, arm = null, armW = null, lens = [.95, 1.1, 1.02, .8], curl = [0, 0, 0, 0], thumb = 58, thumbLen = .7, c, echo = 0, echoGap = .09, point = 0, echoPen = null }) {
  if (point) { lens = [.42, .48, .5, 1.3]; curl = [100, 100, 100, 0]; thumb = thumb === 58 ? 24 : thumb; thumbLen = .5 }
  const F = frame([x, y], a, size), pt = (u, v) => F(u, v * f), W = .105 * size, palm = spline(PALM.map(([u, v]) => pt(u, v)), true, 6), tips = [], mids = []
  for (let i = 0; i < 4; i++) { const b = pt(.86, -.36 + i * .24), d = a + f * (-13 + i * 9) * fan, L = lens[i] * size, m = polar(b, d, L * .5), e = polar(m, d + f * curl[i], L * .5); tips.push(e); mids.push(curl[i] ? soften([b, m, e], .8, 8) : [b, m, e]) }
  if (thumb != null) { const b = pt(.3, .36), e = polar(b, a + f * thumb, thumbLen * size); tips.push(e); mids.push([b, mix2(b, e, .5), e]) }
  // louder: the whole hand said again, further out each time
  for (let j = echo; j >= 1; j--) { const d = j * echoGap * size, c0 = pt(.52, 0), big = palm.map(p => { const q = dist(p, c0) || 1; return [p[0] + (p[0] - c0[0]) / q * d, p[1] + (p[1] - c0[1]) / q * d] }), all = [big, ...mids.map((m, i) => tube(m, (i === 4 ? W * 1.14 : W) + d, (i === 4 ? W * 1.14 : W) + d, { capA: 0, capB: 1 }).poly)]
    if (echoPen) { all.forEach((P, i) => s.crayon(closed(P), { c: echoPen[(j - 1) % echoPen.length], w: 9, sd: sd + 70 + j * 9 + i, a: .85 })); for (const P of all) { s.erase(P); s.erase(P, { layer: 'col' }) } continue }
    all.forEach((P, i) => st.ln(s, closed(P), { sd: sd + 70 + j * 9 + i, w: (st.pen ?? 3) * 2, once: 1, keep: 1, c })); for (const P of all) s.erase(P) }
  st.hide(s, palm); st.ln(s, palm, { sd, c })
  if (arm) hose(s, st, [pt(.3, 0), pt(-.12, 0), ...arm], armW?.[0] ?? .3 * size, { w1: armW?.[1] ?? .3 * size, sd: sd + 2, from: palm, capB: 0, c })
  mids.forEach((m, i) => { if (i < 4 && lens[i] <= 0) return; hose(s, st, m, i === 4 ? W * 1.14 : W, { w1: i === 4 ? W : W * .9, sd: sd + 4 + i * 2, from: palm, c, bend: 0 }) })
  return { palm, pt, tips }
}
// the same hand with thumb and first finger brought together at one point; the other three are curled away
export function pinchHand(s, st, { x, y, a = -90, size = 200, f = 1, to, sd = 1, arm = null, armW = null, c }) {
  const F = frame([x, y], a, size), pt = (u, v) => F(u, v * f), W = .105 * size, palm = spline(PALM.map(([u, v]) => pt(u, v)), true, 6)
  st.hide(s, palm); st.ln(s, palm, { sd, c })
  if (arm) hose(s, st, [pt(.3, 0), pt(-.12, 0), ...arm], armW?.[0] ?? .3 * size, { w1: armW?.[1] ?? .3 * size, sd: sd + 2, from: palm, capB: 0, c })
  for (let i = 1; i < 4; i++) { const b = pt(.86, -.36 + i * .24), d = a + f * (-13 + i * 9), m = polar(b, d, size * .3), e = polar(m, d + f * 86, size * .24); hose(s, st, [b, m, e], W, { sd: sd + 4 + i * 2, from: palm, c, bend: .7 }) }
  const bt = pt(.3, .36); hose(s, st, [bt, add(mix2(bt, to, .5), mul(dir(a + f * 90), size * .16)), to], W * 1.12, { w1: W * .8, sd: sd + 14, from: palm, c, bend: .85 })
  const bi = pt(.86, -.36); hose(s, st, [bi, add(mix2(bi, to, .55), mul(dir(a - f * 90), size * .2)), to], W, { w1: W * .78, sd: sd + 4, from: palm, c, bend: .85 })
  return { palm, pt }
}
// ---- the wall is one upright line. what it does is said as how far it is pushed aside at each height
export const wallPath = (H, x, f = () => 0, { y0 = -90, y1 = H + 90, step = 8 } = {}) => { const P = []; for (let y = y0; y <= y1; y += step) P.push([x + f(y), y]); return P }
export const bump = (yc, d, w) => y => d * Math.exp(-(((y - yc) / w) ** 2))
export const spike = (yc, d, hw, p = 2.4) => y => { const t = Math.abs(y - yc) / hw; return t >= 1 ? 0 : d * (1 - t) ** p }
export const shake = (yc, amp, wl, decay) => y => amp * Math.sin((y - yc) / wl * TAU) * Math.exp(-Math.abs(y - yc) / decay)
export const sum = (...F) => y => F.reduce((a, f) => a + f(y), 0)
// a spring between two points, seen a little from the side so that its turns show as loops
export const coil = (a, b, n = 5, amp = 30, loop = 1.7) => { const d = sub(b, a), L = hyp(d[0], d[1]) || 1, t = [d[0] / L, d[1] / L], q = [-t[1], t[0]], c = L / (TAU * n) * loop, P = [], m = n * 26; for (let i = 0; i <= m; i++) { const u = i / m, th = u * n * TAU, al = L * u + c * (Math.cos(th) - 1) * Math.min(1, u * 6, (1 - u) * 6), ac = amp * Math.sin(th); P.push([a[0] + t[0] * al + q[0] * ac, a[1] + t[1] * al + q[1] * ac]) } return P }
// rings round a point, like a stone thrown into water or the years of a tree. wobble: how far they leave the circle the further out they are
export function rings(s, st, c, r0, r1, gap, { sd = 1, wobble = 0, lobes = 3, col, grow = 0, a0 = 0, a1 = 360, each = null, pens = null, pw = 4.4 } = {}) {
  const p1 = hash2(sd, 3) * TAU, p2 = hash2(sd, 7) * TAU, p3 = hash2(sd, 11) * TAU; let i = 0
  for (let r = r0; r <= r1; r += gap * (1 + grow * i), i++) { const m = Math.max(28, Math.round(r / 4)), P = []; for (let j = 0; j <= m; j++) { const a = (a0 + (a1 - a0) * j / m) * RAD, q = r * (1 + wobble * ((r - r0) / ((r1 - r0) || 1)) * (.55 * Math.sin(lobes * a + p1) + .3 * Math.sin((lobes + 2) * a + p2) + .15 * Math.sin((lobes * 2 + 1) * a + p3))); P.push([c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q]) }
    if (pens) s.crayon(P, { c: pens[i % pens.length], w: pw, sd: sd + i * 3, a: .85, drift: 1 }); else st.ln(s, P, { sd: sd + i * 3, once: 1, keep: 1, per: 500, c: col, ...(each ? each(i, r) : {}) }) }
}
// short lines that leave a point: something has just happened here
export function ticks(s, st, c, r0, r1, n, { a0 = 0, a1 = 360, sd = 1, col, jit = .25 } = {}) { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (n > 1 ? i / (n - (a1 - a0 >= 360 ? 0 : 1)) : .5) + (hash2(sd, i) - .5) * jit * 30, k = 1 + (hash2(sd, i + 9) - .5) * jit * 2; st.ln(s, [polar(c, a, r0), polar(c, a, r0 + (r1 - r0) * k)], { sd: sd + i, drift: .2, c: col, once: 1 }) } }
// the outline of a shape, said again n times further out (for what has been made louder)
export function echoes(s, st, P, n, gap, { sd = 1, col, pens = null } = {}) { const c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]); for (let j = n; j >= 1; j--) { const Q = P.map(p => { const d = dist(p, c) || 1; return [p[0] + (p[0] - c[0]) / d * gap * j, p[1] + (p[1] - c[1]) / d * gap * j] }); st.hide(s, Q); if (pens) s.crayon(closed(Q), { c: pens[j % pens.length], w: 4.4, sd: sd + j * 5, a: .85 }); else st.ln(s, closed(Q), { sd: sd + j * 5, once: 1, keep: 1, c: col }) } }
// ---- patches of pattern, as somebody fills paper who likes the movement more than the patch. rect: [x0, y0, x1, y1]
const mk = (s, pen) => (P, o) => pen ? s.pen(P, { c: o.c, w: o.w, sd: o.sd, drift: o.drift ?? 1 }) : s.crayon(P, o)
export function loopRows(s, rect, { c, r = 12, sd = 1, w = 4.5, a = .8, pen = 0 } = {}) { const draw = mk(s, pen); const [x0, y0, x1, y1] = rect; r *= s.u ?? 1; let i = 0; for (let y = y0 + r; y < y1; y += r * 2.1, i++) { const P = [], n = Math.max(4, Math.round((x1 - x0) / (r * .3))); for (let j = 0; j <= n; j++) { const th = j * .95 + i; P.push([x0 + j * (x1 - x0) / n + Math.sin(th) * r * .8, y - Math.cos(th) * r * .85]) } draw(P, { c, w, a, sd: sd + i * 7, drift: .8, tremor: .3 }) } }
export function dashField(s, rect, { c, n = 60, len = 18, sd = 1, w = 4.5, a = .85, ang = -80, spread = 40, pen = 0 } = {}) { const draw = mk(s, pen), [x0, y0, x1, y1] = rect, r = rng(sd * 7 + 3), u = s.u ?? 1; for (let i = 0; i < n; i++) { const p = [lerp(x0, x1, r()), lerp(y0, y1, r())], q = ang + r.s() * spread, l = len * u * r.r(.6, 1.3); draw([p, polar(p, q, l * .5), polar(p, q + r.s() * 30, l)], { c, w, a, sd: sd + i, drift: .3, tremor: .2 }) } }
export function scaleRows(s, rect, { c, r = 14, sd = 1, w = 4.5, a = .85, pen = 0 } = {}) { const draw = mk(s, pen), [x0, y0, x1, y1] = rect; r *= s.u ?? 1; let i = 0; for (let y = y0 + r; y < y1; y += r * 1.25, i++) { const P = []; for (let x = x0 - (i % 2) * r; x < x1 - r; x += r * 2) for (let j = 0; j <= 6; j++) { const th = Math.PI * (1 - j / 6); P.push([x + r + Math.cos(th) * r, y - Math.sin(th) * r * .9]) } if (P.length > 2) draw(P, { c, w, a, sd: sd + i * 5, drift: .5 }) } }
// a knot of scribble: a hand going round and round and across, in several pencils
export function knot(s, c0, R, { cols, n = 5, sd = 1, w = 3, a = .75, pen = 0 } = {}) { const draw = mk(s, pen), r = rng(sd * 11 + 1); for (let i = 0; i < n; i++) { const P = [], m = 30 + Math.floor(r() * 14), a0 = r() * 360, e = r.r(.5, 1), ph = r() * 6, turns = r.r(1.6, 3.2), rot = r() * 180; for (let j = 0; j <= m; j++) { const t = j / m, an = (a0 + t * 360 * turns) * RAD, q = R * (.25 + .75 * Math.abs(Math.sin(t * 8 + ph))), u = Math.cos(an) * q, v = Math.sin(an) * q * e, cr = Math.cos(rot * RAD), sr = Math.sin(rot * RAD); P.push([c0[0] + u * cr - v * sr, c0[1] + u * sr + v * cr]) } draw(spline(P, false, 4), { c: cols[i % cols.length], w, a, sd: sd + i * 3, drift: .8 }) } }
export function windowPath([x, y, w, h], bulge = 0, n = 14) { const P = [], e = (x0, y0, x1, y1, nx, ny) => { for (let i = 0; i < n; i++) { const t = i / n, b = bulge * Math.sin(Math.PI * t); P.push([x0 + (x1 - x0) * t + nx * b, y0 + (y1 - y0) * t + ny * b]) } }; e(x, y, x + w, y, 0, -1); e(x + w, y, x + w, y + h, 1, 0); e(x + w, y + h, x, y + h, 0, 1); e(x, y + h, x, y, -1, 0); return P }
export { VIOLET }
