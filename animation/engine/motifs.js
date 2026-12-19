// What he makes once it gets out of hand. Nothing here is drawn well on purpose: lines are said in goes, twice, or not at all;
// colour does not sit in its outline; the same thing is never filled the same way twice.
// Each thing is drawn through a drawer, so that one hand can do it in paint, pastel and pencil and the other in black line alone.
import { TAU, RAD, clamp, lerp, hash2, rng, spline, polar, mix2, add, mul, dir, circle, cut, pointAt, len, offset, bbox, inside, resample, normals } from './k.js'
import { goes, A, closed } from './styles.js'
import { loopRows, dashField, scaleRows, knot } from './props.js'

export function drawer(s, st, b = 1, w = null) {
  // write-on: a thing is drawn line by line. Every line it draws is counted; w says how many are there, the last one as far as it has come
  let nLine = 0, quiet = 0; const st0 = st, gate = (P, fn) => { if (w == null || quiet) return fn(P); const i = nLine++; if (i + 1 <= w) return fn(P); if (i < w) { const Q = cut(P, 0, w - i); if (Q.length > 1 && len(Q) > 1) fn(Q) } }
  if (w != null) { st = Object.create(st0); st.ln = (s2, P, o) => gate(P, Q => st0.ln(s2, Q, o)) }
  const ex = st.mode === 'expr', ink = st.ink, col = k => A[k] ?? k
  const D = {
    ex, s, st, b, lines: () => nLine,
    stroke(Q, { tool = 'pen', key = 'black', w, sd = 1, press = 1 } = {}) {
      if (!ex) { if (tool === 'pastel') { s.brush(Q, { c: ink, w: w ?? 9, prof: 'flat', dry: .6, sd, drift: 1 }); return } const ww = (tool === 'thin' ? (w ?? 2) : (w ?? st.pen)) * press
        if (ww > st.pen * 1.4) s.brush(Q, { c: ink, w: ww * 1.2, prof: 'flat', dry: .42, sd, drift: 1.2 }); else s.pen(Q, { c: ink, w: ww, sd, drift: 1.2 }); return }
      if (tool === 'pen') s.pen(Q, { c: ink, w: (w ?? st.pen) * press, sd, drift: 1.2 })
      else if (tool === 'pastel') s.brush(Q, { layer: 'col', c: col(key), w: w ?? 12, prof: 'flat', dry: .62, mul: 1, a: .88, sd, drift: 1.2 })
      else if (tool === 'thin') s.crayon(Q, { c: col(key), w: w ?? 2.6, a: .8, sd })
      else s.crayon(Q, { c: col(key), w: w ?? 5, a: .88, sd }) },
    // a contour: said in goes, some of them twice, some left out
    con(P, { tool = 'pen', key = 'black', w, sd = 1, keep = 0, per = 110 } = {}) { goes(P, { per: per * (s.u ?? 1), lap: .3, skip: keep ? 0 : .05, twice: .26, jog: 2.2 * (s.u ?? 1), turn: 2.2, sd }, (Q, i, again) => D.stroke(Q, { tool, key, w: w ? w * (again ? .8 : 1) : undefined, sd: sd + i * 3 + (again ? 50 : 0), press: (ex ? [.85, 1, 1, 1.12] : [.5, .78, 1, 1, 1.3, 1.9, 2.5])[Math.floor(hash2(sd + 7, i + (again ? 31 : 0)) * (ex ? 4 : 7))] })) },
    // a few heavy pulls side by side: a back, a neck
    pull(P, { key = 'violet', w = 13, n = 2, sd = 1, off = 6, weave = .7 } = {}) { for (let i = 0; i < n; i++) { const d0 = (i - (n - 1) / 2) * off + (hash2(sd, i) - .5) * 5, ph = hash2(sd, i + 11) * 6, f = 3 + 4 * hash2(sd, i + 13); D.stroke(offset(P, t => (d0 + off * weave * Math.sin(t * f + ph)) * (s.u ?? 1)), { tool: 'pastel', key, w: w * (.8 + .4 * hash2(sd, i + 5)), sd: sd + i * 7 }) } },
    // a dark mass: the same place gone over until it is nearly shut
    mass(poly, { key = 'violet', sd = 1, gap = 7 } = {}) { if (ex) for (let i = 0; i < 3; i++) s.scrawl(poly, { c: col(key), gap: gap * (1 + i * .3), ang: -60 + i * 50, sd: sd + i * 9, w: 7, cover: .9, a: .8, loops: .05 }); else for (let i = 0; i < 2; i++) s.scrawl(poly, { c: ink, tool: 'pen', gap: gap * .8 * (1 + i * .4), ang: -60 + i * 70, sd: sd + i * 9, w: 2.4, cover: .92, loops: .05 }) },
    // flat colour that sits beside its line (paint only)
    flat(poly, key, { off = [5, -4], sd = 1, a = .95 } = {}) { if (ex) { s.fill(poly.map(p => [p[0] + off[0] * (s.u ?? 1), p[1] + off[1] * (s.u ?? 1)]), { c: col(key), layer: 'pap', rough: 2.2 * (s.u ?? 1), sd, a }); return }
      // in black a flat is a place gone over with the pen: shut where it was red, open where it was pink
      const [x0, y0, x1, y1] = bbox(poly), big = (x1 - x0) * (y1 - y0) > 12000 * (s.u ?? 1) ** 2
      if (key === 'red' || key === 'orange') s.scrawl(poly, { c: ink, tool: 'pen', gap: 4.2, ang: -50 + 100 * hash2(sd, 1), sd, w: 2.2, cover: .96, loops: 0, over: .04 })
      else if (big) D.patches(poly, { sd, cell: 96, p: .55, gap: 11, ang: 58, w: 1.2 }); else s.scrawl(poly, { c: ink, tool: 'pen', gap: 10, ang: 58 + 20 * hash2(sd, 2), sd, w: 1.2, cover: .7, loops: 0, over: 0 }) },
    // shading as a hand does a large place: a patch here, a patch there, each at its own slant, none of them long
    patches(poly, { sd = 1, cell = 170, p = .5, gap = 13, ang = -55, w = 1.5, loops = 0 } = {}) { const u = s.u ?? 1, [x0, y0, x1, y1] = bbox(poly), r = rng(sd * 5 + 3), c = cell * u
      for (let y = y0; y < y1; y += c * .8) for (let x = x0; x < x1; x += c) { if (r() > p) continue; const cx = x + c * r.r(.3, .7), cy = y + c * r.r(.3, .6); if (!inside([cx, cy], poly)) continue; const hw = c * r.r(.34, .6), hh = c * r.r(.26, .46), a = r.s() * 20 * RAD, cs = Math.cos(a), sn = Math.sin(a)
        const Q = [[-hw, -hh], [hw, -hh * r.r(.6, 1.2)], [hw * r.r(.7, 1.1), hh], [-hw * r.r(.7, 1.1), hh * r.r(.7, 1.1)]].map(q => [cx + q[0] * cs - q[1] * sn, cy + q[0] * sn + q[1] * cs])
        s.scrawl(Q, { c: ink, tool: 'pen', gap: gap * r.r(.8, 1.3), ang: ang + r.s() * 28, sd: sd + Math.round(x + y), w: w * r.r(.8, 1.3), cover: .86, loops, over: 0 }) } },
    scr(poly, key, { sd = 1, gap = 11, ang = -50, w = 5, dark = 0, cover = .75 } = {}) { if (ex) s.scrawl(poly, { c: col(key), gap, ang, sd, w, cover }); else if (dark) s.scrawl(poly, { c: ink, tool: 'pen', gap: gap * 1.1, ang, sd, w: 2, cover: cover * .9 }) },
    // paint. In black there is none: a field is a dry brush dragged across, a patch of fast hatching, loops, or a scatter of dots
    paint(poly, key, o = {}) { if (ex) { s.daub(poly, { c: col(key), ...o }); return } const sd = o.sd ?? 1
      if (key === 'sky') { const y0 = bbox(poly)[1]; s.daub(poly.map(p => [p[0], y0 + (p[1] - y0) * .4]), { c: ink, layer: 'm', dir: o.dir ?? 0, w: 17, sd, cover: .2, dry: 1.5, a: .92, rag: .5, tone: 0 }) }   // only along its top: it must not go through a face
      else if (key === 'orange') D.patches(poly, { sd, cell: 190, p: .5, gap: 12, ang: 28, w: 1.5, loops: .18 })
      else if (key === 'pink') D.patches(poly, { sd, cell: 170, p: .42, gap: 14, ang: -62, w: 1.3 })
      else D.stip(poly, sd) },
    wash(poly, key, o = {}) { if (ex) s.wash(poly, { c: col(key), a: .55, edge: .3, mottle: .6, rough: 5, ...o }); else D.stip(poly, o.sd ?? 1, .5) },
    stip(poly, sd = 1, dens = 1) { const [x0, y0, x1, y1] = bbox(poly), u = s.u ?? 1, r = rng(sd * 7 + 1), n = Math.round((x1 - x0) * (y1 - y0) / (1100 * u * u) * dens); for (let i = 0; i < n; i++) { const p = [r.r(x0, x1), r.r(y0, y1)]; if (inside(p, poly)) s.dot(p[0], p[1], r.r(1.1, 3.1) * u, { c: ink }) } },
    // paint put on thick: a ragged fringe where the brush ran out, then the ground itself, whole and cloudy, then the brush gone back into it twice
    field(poly, key, { sd = 1, dir = 0, w = 60, fringe = 1.06 } = {}) { if (!ex) { D.paint(poly, key, { sd, dir }); return } const c = hx(col(key)), [x0, y0, x1, y1] = bbox(poly), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
      s.daub(poly.map(p => [cx + (p[0] - cx) * fringe, cy + (p[1] - cy) * fringe]), { c, dir, w, sd, cover: .62, dry: .85, a: .6, rag: .5 })
      s.ground(poly, { c, sd: sd + 1, dir, mix: MIX[key] }); s.daub(poly, { c: c.map(v => Math.min(255, v * 1.1 + 12)), dir, w: w * .9, sd: sd + 2, cover: .5, dry: .7, a: .34, rag: 0 }); s.daub(poly, { c: c.map(v => v * .88), dir: dir + 64, w: w * .7, sd: sd + 3, cover: .3, dry: .9, a: .3, rag: 0 }) },
    // ---- round 5: more than one medium in one thing
    ln(P, o = {}) { st.ln(s, P, { drift: 1.7, ...o }) },                                                     // his line: what a thing is drawn with
    // stitches along a seam: short strokes across it, or along it
    stitch(P, { sd = 1, step = 15, len = 6, across = 1, w = 2.2 } = {}) { const u = s.u ?? 1, R = resample(P, step * u), N = normals(R); R.forEach((p, i) => { if (hash2(sd, i) < .08) return; const n = N[i], d = across ? n : [-n[1], n[0]], L = len * u * (.7 + .6 * hash2(sd + 1, i)), j = (hash2(sd + 2, i) - .5) * .5; s.pen([[p[0] - d[0] * L - n[1] * L * j, p[1] - d[1] * L + n[0] * L * j], [p[0] + d[0] * L + n[1] * L * j, p[1] + d[1] * L - n[0] * L * j]], { c: ink, w, sd: sd + i, drift: .3 }) }) },
    // something printed: dots in rows, the rows not straight to the page
    half(poly, { sd = 1, pitch = 11, r = 2.5, ang = 24, key = 'black' } = {}) { const u = s.u ?? 1, [x0, y0, x1, y1] = bbox(poly), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2, p = pitch * u, ca = Math.cos(ang * RAD), sa = Math.sin(ang * RAD), c = ex ? col(key) : ink
      for (let v = -R; v <= R; v += p) for (let w0 = -R; w0 <= R; w0 += p) { const q = [cx + w0 * ca - v * sa, cy + w0 * sa + v * ca]; if (inside(q, poly)) s.dot(q[0], q[1], r * u * (.7 + .6 * hash2(sd + v, w0)), { c }) } },
    // a brush flicked: drops, most of them near where it happened
    splat(x, y, R, key = 'black', sd = 1, n = 14) { const u = s.u ?? 1, r = rng(sd * 3 + 5), c = ex ? col(key) : ink; for (let i = 0; i < n; i++) { const d = R * r() ** 1.6, p = polar([x, y], r() * 360, d * u); s.dot(p[0], p[1], (1.1 + 5 * (1 - d / R) * r()) * u, { c, layer: ex && key !== 'black' ? 'pap' : 'm' }) } },
    // a line scratched back out of paint, or out of black
    scratch(P, { sd = 1, w = 2 } = {}) { if (ex) s.pen(P, { c: st.paper, layer: 'pap', w, sd, drift: 1.2 }); else s.pen(P, { c: '#ffffff', w, sd, drift: 1.2 }) },
    // a piece of something else, cut out and stuck on: its edges are straight, and tape holds two of its corners
    scrap(poly, kind, key, sd = 1) { const u = s.u ?? 1; st.hide(s, poly); if (ex) s.fill(poly, { c: '#f1e9d2', layer: 'pap', rough: .4 * u, sd }); D.patch(poly, kind, { key, sd: sd + 1 }); s.pen(closed(poly), { c: ink, w: 1.6, sd: sd + 2, drift: .5 })
      for (const i of [0, 2]) { const p = poly[i], q = poly[(i + 1) % poly.length], a = (Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD + 42) * RAD, c = Math.cos(a), n = Math.sin(a), t = [[-17, -6], [17, -6], [17, 6], [-17, 6]].map(([x, y]) => [p[0] + (x * c - y * n) * u, p[1] + (x * n + y * c) * u]); st.hide(s, t); if (ex) s.fill(t, { c: '#dccb98', layer: 'pap', rough: .5 * u, sd: sd + 3 + i, a: .85 }); s.pen(closed(t), { c: ink, w: 1.2, sd: sd + 5 + i, drift: .3 }) } },
    // paint, or ink, dragged along by something fast: it starts fat and is pulled out to nothing
    streak(P, key, { w = 24, sd = 1 } = {}) { if (ex) s.brush(P, { layer: 'pap', c: col(key), w, prof: 'tear', dry: .8, a: .92, sd, drift: .5 }); else { const h = hash2(sd, 3); if (h < .3) s.brush(P, { c: ink, w: w * .3, prof: 'tear', dry: 1.1, sd, drift: .5 }); else s.pen(P, { c: ink, w: 1.2 + 2.4 * h, sd, drift: .5 }) } },
    // a first try, left standing: thin, and not where the thing ended up
    tryout(P, sd = 1, crossed = 0) { D.stroke(P, { tool: 'thin', key: 'graphite', w: ex ? 2.4 : 1.3, sd }); if (crossed) { const b = bbox(P), m = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], r = Math.min(b[2] - b[0], b[3] - b[1]) * .3; for (const d of [-1, 1]) D.stroke([[m[0] - r, m[1] - d * r], [m[0] + r, m[1] + d * r]], { tool: 'crayon', key: 'red', w: 4, sd: sd + 3 + d }) } },
    // a patch: a place given another skin. Each kind is another medium; sewn: stitches round it
    patch(poly, kind = 'ink', { sd = 1, key = 'pink', sewn = 0, off = [0, 0] } = {}) { const u = s.u ?? 1, P = poly.map(p => [p[0] + off[0] * u, p[1] + off[1] * u])
      if (kind === 'ink') s.fill(P, { c: ink, rough: 2.2 * u, sd, layer: 'm' })
      else if (kind === 'paint') { if (ex) s.ground(P, { c: hx(col(key)), sd, rough: 4, cloud: 1.6, relief: 1.6, mix: MIX[key] }); else D.patches(P, { sd, cell: 44, p: .95, gap: 7, ang: -50, w: 1.4 }) }
      else if (kind === 'hatch') s.scrawl(P, { c: ex ? col('graphite') : ink, tool: ex ? 'crayon' : 'pen', gap: 6, ang: 44 + 70 * hash2(sd, 3), sd, w: ex ? 3 : 1.5, cover: .93, loops: 0, over: 0, a: .82 })
      else if (kind === 'cross') { for (const a of [40, -46]) s.scrawl(P, { c: ink, tool: 'pen', gap: 9, ang: a, sd: sd + a, w: 1.5, cover: .96, loops: 0, over: 0 }) }
      else if (kind === 'half') D.half(P, { sd, key })
      else if (kind === 'loops' || kind === 'scales') { const b = bbox(P); s.clip(P, () => D.pat(kind, [b[0] - 8 * u, b[1] - 8 * u, b[2] + 8 * u, b[3] + 8 * u], key, { sd })) }
      else if (kind === 'crayon') s.scrawl(P, { c: ex ? col(key) : ink, tool: ex ? 'crayon' : 'pen', gap: 8, ang: -40 + 60 * hash2(sd, 5), sd, w: ex ? 5 : 1.6, cover: .86, loops: .12, over: .04 })
      else if (kind === 'pastel') { const b = bbox(P), n = Math.max(3, Math.round((b[3] - b[1]) / (9 * u))); s.clip(P, () => { for (let i = 0; i < n; i++) { const y = lerp(b[1], b[3], (i + .5) / n); D.stroke([[b[0] - 6 * u, y + (hash2(sd, i) - .5) * 8 * u], [b[2] + 6 * u, y + (hash2(sd + 1, i) - .5) * 8 * u]], { tool: 'pastel', key, w: 9, sd: sd + i }) } }) }
      if (sewn) D.stitch(closed(poly), { sd: sd + 9, step: 13, len: 5 }) },
    // paint that ran: a thin line down from where it was put, and a drop at the end
    drip(x, y, L, key, sd = 1) { if (!ex) return; const u = s.u ?? 1; s.wetline([[x, y], [x + 2 * u, y + L * .5], [x - 1 * u, y + L]], { c: col(key), w: 5, a: .85, sd }); s.dot(x - 1 * u, y + L, 5 * u, { c: col(key), layer: 'pap', sd }) },
    thin(P, key = 'graphite', o = {}) { D.stroke(P, { tool: 'thin', key, ...o }) },
    dot(x, y, r, key = 'black') { s.dot(x, y, r * (s.u ?? 1), { c: ex ? col(key) : ink }) },
    // a patch of one mark, again and again: loops, dashes, scales
    pat(kind, rect, key, o = {}) { const f = { loops: loopRows, dashes: dashField, scales: scaleRows }[kind]; f(s, rect, { c: ex ? col(key) : ink, w: ex ? 4.6 : 2.2, pen: !ex, ...o }) },
    knot(c0, R, keys, o = {}) { knot(s, c0, R, { cols: ex ? keys.map(col) : [ink], w: ex ? 3 : 1.8, pen: !ex, n: ex ? 6 : 4, ...o }) },
  }
  if (w != null) { const f0 = D.stroke; D.stroke = (Q, o) => gate(Q, P => f0(P, o))
    // what turns up with the paint is not part of the line: it is not counted, and comes whole
    for (const k of ['patch', 'scrap', 'scr', 'half', 'stitch', 'pull', 'drip', 'knot', 'thin', 'mass', 'patches', 'pat', 'splat', 'field', 'paint', 'wash', 'flat', 'streak', 'scratch']) { const f = D[k]; D[k] = (...a) => { quiet++; try { return f(...a) } finally { quiet-- } } } }
  // bloom below 1: a thing is still coming. Paint spreads from the middle of where it will lie; whatever goes on top of it turns up one after the other, each a little too large at first
  if (b < 1) { const grow = (poly, t) => { const [x0, y0, x1, y1] = bbox(poly), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; return poly.map(p => [cx + (p[0] - cx) * t, cy + (p[1] - cy) * t, p[2]]) }, pt = 1 - (1 - clamp(b / .6)) ** 3
    const seedOf = a => { for (const v of a) if (v && typeof v === 'object' && !Array.isArray(v) && 'sd' in v) return v.sd; const n = a.filter(v => typeof v === 'number'); return n.length ? n[n.length - 1] : 1 }, turn = sd => clamp((b - (.3 + .55 * hash2(sd, 77))) / .12)
    for (const k of ['field', 'paint', 'wash', 'flat']) { const f = D[k]; D[k] = (poly, ...a) => { if (b > .02) f(grow(poly, .2 + .8 * pt), ...a) } }
    for (const k of ['patch', 'scrap', 'scr', 'half']) { const f = D[k]; D[k] = (poly, ...a) => { const t = turn(seedOf(a)); if (t > 0) f(t < 1 ? grow(poly, .45 + .75 * t) : poly, ...a) } }
    for (const k of ['stitch', 'pull', 'drip', 'knot', 'thin', 'mass', 'splat', 'patches', 'stip']) { const f = D[k]; D[k] = (...a) => { if (turn(seedOf(a)) > 0) f(...a) } }
    { const f = D.dot; D.dot = (x, y, r, key) => { if (b > .35) f(x, y, r, key) } } }
  return D
}
// what gets into a colour while it is wet
const MIX = { pink: ['#ffd9c2', '#e2457a'], orange: ['#f9b233', '#d93a1a'], sky: ['#f4fbff', '#5aa2d6'], yellow: ['#fff3a8', '#f09a1a'], lav: ['#c9c3e6', '#4a3f86'], ochre: ['#f1e3b0', '#b08a3a'], red: ['#f07a4a', '#8f1d1d'], green: ['#8fae5e', '#1f3a36'], leaf: ['#d9e39a', '#4f8a66'], grey: ['#e9e7e2', '#6f6c66'] }
const hx = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] }
// where a thing is put: x, y, size, turned over (f = -1), turned round (r, degrees). Points of a thing are in its own units
const place = ({ x = 0, y = 0, s = 1, f = 1, r = 0 }) => { const c = Math.cos(r * RAD), n = Math.sin(r * RAD); return (px, py) => { const a = px * s * f, b = py * s; return [x + a * c - b * n, y + a * n + b * c] } }
const M = (at, P) => P.map(p => [...at(p[0], p[1]), p[2]])
// nobody puts a point where they meant to
const jit = (P, d, sd) => P.map((p, i) => [p[0] + (hash2(sd, i * 2 + 1) - .5) * 2 * d, p[1] + (hash2(sd, i * 2 + 2) - .5) * 2 * d, p[2]])
const sp = (P, closed = false, n = 5) => spline(P, closed, n)

// ---- a beast: long body, legs like sticks, head up, mouth open. Pastel: every form is two or three pulls
export function beast(D, T, sd = 1) { const at = place(T), z = T.s ?? 1, L = P => sp(M(at, jit(P, 3, sd + P.length)))
  D.paint(M(at, [[20, -70], [240, -90], [270, -10], [200, 40], [40, 20]]), 'lav', { dir: -8, w: 34 * z, sd: sd + 1, cover: .86, dry: .7 }); D.paint(M(at, [[70, -84], [210, -100], [230, -40], [90, -30]]), 'lav', { dir: 70, w: 26 * z, sd: sd + 2, cover: .6, dry: .9, a: .6 })
  D.pull(L([[24, 66], [70, 52], [120, 56], [158, 50], [182, 22], [196, 0]]), { n: 3, w: 6.4 * z, sd: sd + 3, off: 6 * z, weave: .4 })     // back and neck, said three times and never in the same place
  D.pull(L([[38, 112], [86, 126], [130, 122], [168, 100]]), { n: 2, w: 6 * z, sd: sd + 5, off: 6 * z, weave: .4 })                       // the belly; between the two is paper
  D.pull(L([[26, 64], [18, 90], [40, 114]]), { n: 2, w: 5.6 * z, sd: sd + 7, off: 5 * z, weave: .3 }); D.pull(L([[168, 102], [178, 72], [182, 40]]), { n: 2, w: 5.6 * z, sd: sd + 8, off: 5 * z, weave: .3 })
  for (const [i, P] of [[[46, 110], [34, 160], [42, 216]], [[60, 118], [72, 166], [56, 218]], [[148, 116], [138, 166], [152, 218]], [[164, 106], [178, 160], [166, 216]]].entries()) D.pull(L(P), { n: 2, w: 5.4 * z, sd: sd + 10 + i * 3, off: 5 * z, weave: .5 })
  D.pull(L([[26, 64], [8, 46], [2, 8]]), { n: 2, w: 5 * z, sd: sd + 23, off: 4 * z, weave: .4 })                                          // tail
  D.mass(M(at, [[186, 12], [200, -16], [236, -22], [250, 2], [232, 30], [200, 34]]), { sd: sd + 25, gap: 6 * z })
  D.pull(L([[236, -4], [270, -32]]), { n: 2, w: 5.4 * z, sd: sd + 27, off: 4 * z }); D.pull(L([[232, 16], [268, 12]]), { n: 2, w: 5.4 * z, sd: sd + 29, off: 4 * z })  // the mouth, open
  for (const [a, b] of [[[196, -8], [186, -36]], [[208, -14], [210, -42]]]) D.pull(L([a, b]), { n: 1, w: 5.4 * z, sd: sd + a[0] })
  D.thin(L([[206, 0], [214, 8], [222, -2], [228, 10]]), 'ochre', { sd: sd + 33 }); D.thin(L([[50, 84], [100, 96], [150, 84]]), 'graphite', { sd: sd + 35 }); D.thin(L([[36, 72], [92, 62], [150, 62], [180, 34]]), 'black', { sd: sd + 37, w: 2 }) }
// ---- a head, seen from the side, far too large. It has something in its mouth
export function head(D, T, sd = 1) { const at = place(T), z = T.s ?? 1, L = (P, n = 5) => sp(M(at, jit(P, 2.5, sd + P.length)), false, n)
  const face = [[44, 62], [90, 16], [150, 34], [160, 72], [198, 120], [168, 130], [180, 144], [160, 152], [176, 166], [158, 198], [108, 202], [104, 262]]
  D.flat(M(at, [[54, 66], [92, 26], [146, 40], [156, 76], [184, 120], [164, 132], [170, 164], [152, 192], [108, 196], [70, 180], [52, 120]]), 'pink', { off: [8 * z, -6 * z], sd: sd + 1 })
  D.con(L(face), { sd: sd + 3, keep: 1 }); D.con(L([[44, 62], [30, 130], [50, 200], [40, 262]]), { sd: sd + 5 })
  for (let i = 0; i < 13; i++) { const t = i / 12, b = [lerp(40, 124, t), lerp(64, 14, t) + 14 * Math.sin(t * Math.PI)], a = lerp(-164, -50, t) + (hash2(sd, i) - .5) * 30, l = 34 + 40 * hash2(sd, i + 9); D.stroke(M(at, [b, polar(b, a, l)]), { tool: 'pastel', key: 'green', w: (6 + 5 * hash2(sd, i + 3)) * z, sd: sd + 10 + i }) }
  const eye = sp(M(at, [[110, 86], [128, 74], [148, 86], [128, 96]]), true, 4); D.flat(eye, 'red', { off: [0, 0], sd: sd + 31 }); D.con(eye, { sd: sd + 33, w: 3, keep: 1 }); D.dot(...at(130, 86), 5 * z); D.stroke(L([[104, 68], [150, 62]]), { sd: sd + 35 })
  D.con(sp(M(at, [[66, 100], [56, 112], [64, 130], [76, 120], [70, 106]]), false, 4), { sd: sd + 37, w: 3 })
  for (let i = 0; i < 4; i++) D.stroke(M(at, [[152 + i * 6, 146 + i * 1.5], [150 + i * 6, 157 + i * 1.5]]), { w: 2.4, sd: sd + 40 + i })                  // teeth
  for (let i = 0; i < 4; i++) D.thin(M(at, [[104 + i * 9, 132], [100 + i * 9, 152 + i * 2]]), 'brown', { sd: sd + 45 + i })                             // the cheek
  D.con(M(at, [[172, 150], [238, 136], [240, 146], [174, 158]]), { sd: sd + 51, w: 3, per: 300 }); D.flat(M(at, [[226, 137], [240, 136], [241, 146], [228, 148]]), 'orange', { off: [0, 0], sd: sd + 53 })
  D.thin(sp(M(at, [[244, 132], [258, 100], [238, 76], [262, 48], [244, 20], [268, -8]])), 'grey', { sd: sd + 55, w: 3.4 }); D.thin(sp(M(at, [[250, 124], [268, 96], [252, 70], [272, 40]])), 'graphite', { sd: sd + 57 }) }
// ---- somebody dancing: one line round the whole body, a pink head, red hands with too many fingers, hair that stands up
const POSES = [
  [[56, 46], [34, 58], [4, 74], [-10, 62], [-2, 86], [38, 78], [46, 132], [36, 154], [28, 212], [8, 250], [26, 256], [42, 218], [58, 162], [82, 198], [106, 188], [118, 238], [132, 232], [112, 176], [80, 150], [76, 128], [80, 76], [112, 32], [124, 14], [100, 26], [72, 56], [64, 46]],
  [[56, 46], [30, 50], [8, 20], [-2, -6], [-12, 6], [14, 40], [40, 74], [44, 130], [32, 152], [44, 204], [30, 252], [48, 256], [60, 206], [60, 160], [72, 204], [92, 250], [108, 244], [86, 200], [82, 150], [76, 128], [82, 74], [116, 86], [142, 70], [136, 58], [112, 68], [72, 54], [64, 46]],
  [[56, 46], [36, 60], [20, 110], [2, 132], [14, 142], [38, 116], [46, 132], [40, 156], [14, 196], [-6, 240], [10, 250], [34, 206], [58, 166], [70, 210], [64, 256], [82, 258], [88, 206], [80, 152], [76, 128], [80, 78], [104, 112], [120, 140], [132, 130], [112, 100], [74, 56], [64, 46]],
]
const HANDS = [[[-10, 62], [124, 14]], [[-2, -6], [142, 70]], [[2, 132], [132, 130]]], FEET = [[[8, 250], [118, 238]], [[30, 252], [92, 250]], [[-6, 240], [64, 256]]]
export function dancer(D, T, v = 0, sd = 1) {
  const joint=place(T),at=T.knees?((x,y)=>{
    const b=T.knees,leg=clamp((y-135)/119),jointX=(x<64?-1:1)*39*Math.sin(Math.PI*leg)
    return joint(x+b*(jointX-31*(1-leg)),y+70*b*(1-leg))
  }):joint, z = T.s ?? 1, P = jit(POSES[v % 3], 2.5, sd)
  const hc = [60, 22], hd = sp(M(at, jit([[42, 30], [44, 6], [62, -4], [80, 8], [78, 34], [62, 46]], 2, sd + 3)), true, 4)
  D.flat(hd, 'pink', { off: [4 * z, -3 * z], sd: sd + 1 }); HANDS[v % 3].forEach((h, i) => D.flat(sp(M(at, [[h[0] - 9, h[1] - 9], [h[0] + 9, h[1] - 11], [h[0] + 11, h[1] + 8], [h[0] - 8, h[1] + 10]]), true, 3), 'red', { off: [2 * z, 2 * z], sd: sd + 5 + i }))
  D.con(sp(M(at, P), false, 4), { sd: sd + 7, keep: 1, per: 150 }); D.con(hd, { sd: sd + 9, keep: 1 })
  for (let i = 0; i < 7; i++) { const b = [46 + i * 5.4, 6 - 6 * Math.sin(i / 6 * Math.PI)], a = -124 + i * 12 + (hash2(sd, i) - .5) * 20; D.stroke(M(at, [b, polar(b, a, 16 + 14 * hash2(sd, i + 4))]), { w: 3, sd: sd + 20 + i }) }
  for (const [i, e] of [[52, 20], [70, 18]].entries()) D.con(sp(M(at, [[e[0] - 6, e[1]], [e[0], e[1] - 4], [e[0] + 6, e[1]], [e[0], e[1] + 4]]), true, 3), { w: 2.4, sd: sd + 30 + i, keep: 1 }); D.stroke(M(at, [[58, 34], [68, 35]]), { w: 2.4, sd: sd + 33 })
  HANDS[v % 3].forEach((h, i) => { for (let j = 0; j < 6; j++) { const a = (i ? -70 : -150) + (v === 2 ? 120 : 0) + j * 24 + (hash2(sd + i, j) - .5) * 14; D.stroke(M(at, [h, polar(h, a, 14 + 8 * hash2(sd, j + i * 7))]), { w: 2.6, sd: sd + 40 + i * 8 + j }) } })
  FEET[v % 3].forEach((f, i) => { for (let j = 0; j < 4; j++) D.stroke(M(at, [[f[0] + j * 5 - 4, f[1] + 4], [f[0] + j * 7 - 8, f[1] + 16]]), { w: 2.4, sd: sd + 60 + i * 5 + j }) }) }
// ---- a bird that is mostly head
export function bird(D, T, sd = 1) { const at = place(T), z = T.s ?? 1, L = P => sp(M(at, jit(P, 3, sd + P.length)))
  D.wash(M(at, [[20, 50], [150, 20], [250, 40], [250, 110], [120, 120], [10, 96]]), 'grey', { sd: sd + 1 })
  D.con(L([[0, 70], [60, 48], [130, 38], [210, 30], [244, 26]]), { sd: sd + 3 }); D.con(L([[244, 78], [200, 96], [130, 106], [60, 92], [0, 70]]), { sd: sd + 5 })
  D.mass(M(at, [[212, 30], [246, 22], [266, 46], [258, 76], [226, 84], [206, 60]]), { key: 'brown', sd: sd + 7, gap: 6 * z }); D.flat(M(at, [[262, 44], [306, 62], [260, 76]]), 'orange', { off: [0, 0], sd: sd + 9 }); D.con(M(at, [[262, 44], [306, 62], [260, 76]]), { sd: sd + 11, w: 3, keep: 1 })
  for (const [i, e] of [[40, -6], [62, 10], [88, 24]].entries()) D.stroke(L([[150 - i * 6, 60], e]), { sd: sd + 13 + i }); for (let i = 0; i < 4; i++) D.stroke(L([[6, 70], [-40 - i * 4, 50 + i * 14]]), { sd: sd + 17 + i, w: 3 })
  for (const [i, x] of [150, 178].entries()) { const f = [x - 8 + i * 12, 142 + i * 4]; D.stroke(L([[x, 102], f]), { sd: sd + 23 + i, w: 3 }); for (const a of [50, 90, 130]) D.stroke(M(at, [f, polar(f, a, 14)]), { w: 2.4, sd: sd + 26 + a }) }
  D.thin(L([[70, 60], [110, 76], [160, 64], [200, 80]]), 'blue', { sd: sd + 31 }) }
// ---- a fish, in a box somebody drew round it
export function fish(D, T, sd = 1, box = 1) { const at = place(T), L = P => sp(M(at, jit(P, 2.5, sd + P.length)))
  const body = [[0, 52], [34, 22], [72, 10], [150, 30], [166, 48], [202, 12], [188, 50], [200, 94], [164, 58], [120, 86], [50, 84], [0, 52]]
  D.scr(M(at, [[20, 40], [72, 16], [140, 34], [150, 60], [110, 80], [50, 78]]), 'orange', { sd: sd + 1, gap: 9, cover: .6 }); D.con(L(body), { sd: sd + 3, tool: 'thin', key: 'graphite', w: 3 })
  D.con(sp(M(at, circle(36, 42, 9, 9, 10)), true, 3), { sd: sd + 5, w: 2.4, keep: 1 }); D.dot(...at(37, 43), 3); D.thin(L([[62, 26], [74, 50], [60, 76]]), 'graphite', { sd: sd + 7 }); for (let i = 0; i < 3; i++) D.thin(L([[92 + i * 18, 32 + i * 3], [102 + i * 18, 50], [92 + i * 18, 70 - i * 3]]), 'graphite', { sd: sd + 9 + i })
  if (box) for (const [i, P] of [[[-26, -18], [232, -22]], [[230, -26], [234, 122]], [[238, 118], [-24, 122]], [[-22, 126], [-26, -24]]].entries()) D.thin(M(at, P), 'grey', { sd: sd + 15 + i, w: 3 }) }
// ---- a skull and a bone: somebody thought it was funny
export function skull(D, T, sd = 1) { const at = place(T), z = T.s ?? 1, L = P => sp(M(at, jit(P, 2, sd + P.length)), false, 4)
  D.con(L([[10, 40], [14, 12], [40, 0], [66, 12], [70, 40], [60, 58], [58, 78], [22, 78], [20, 58], [10, 40]]), { sd: sd + 1, tool: 'thin', key: 'brown', w: 3.2, keep: 1 })
  for (const [i, x] of [28, 52].entries()) D.mass(M(at, circle(x, 36, 8, 10, 10)), { key: 'brown', sd: sd + 3 + i, gap: 4 * z }); D.thin(M(at, [[40, 46], [36, 56], [44, 56], [40, 46]]), 'brown', { sd: sd + 7 }); D.thin(M(at, [[22, 64], [58, 64]]), 'brown', { sd: sd + 9 }); for (let i = 0; i < 4; i++) D.thin(M(at, [[28 + i * 8, 64], [28 + i * 8, 78]]), 'brown', { sd: sd + 11 + i }) }
export function bone(D, T, sd = 1) { const at = place(T), L = P => sp(M(at, jit(P, 1.5, sd + P.length)), false, 4)
  D.con(L([[8, -6], [0, -12], [-8, -4], [-2, 0], [-8, 6], [0, 12], [8, 6], [62, 6], [70, 12], [78, 4], [72, 0], [78, -6], [70, -12], [62, -6], [8, -6]]), { sd, tool: 'thin', key: 'brown', w: 3.2, keep: 1 }) }
// ---- a hand with a finger too many
export function sixHand(D, T, sd = 1) { const at = place(T), z = T.s ?? 1, L = P => sp(M(at, jit(P, 2.5, sd + P.length)), false, 4)
  D.flat(M(at, [[24, 110], [110, 104], [118, 170], [70, 196], [22, 176]]), 'red', { off: [5 * z, 3 * z], sd: sd + 1 })
  D.con(L([[20, 112], [14, 150], [30, 186], [70, 198], [110, 184], [122, 150], [116, 112]]), { sd: sd + 3 }); D.con(L([[46, 196], [42, 260]]), { sd: sd + 5 }); D.con(L([[96, 192], [104, 260]]), { sd: sd + 7 })
  for (let i = 0; i < 6; i++) { const bx = 22 + i * 18, l = [70, 96, 110, 104, 84, 56][i], a = -100 + i * 7 + (hash2(sd, i) - .5) * 10, t = polar([bx, 112], a, l), q = polar([bx + 12, 112], a + 3, l - 4); D.con(sp(M(at, [[bx, 114], mix2([bx, 112], t, .5), t, [(t[0] + q[0]) / 2 + 1, Math.min(t[1], q[1]) - 7], q, mix2([bx + 12, 112], q, .5), [bx + 12, 114]]), false, 4), { sd: sd + 10 + i, w: 3, keep: 1 }); D.stroke(M(at, [[t[0] + 2, t[1] + 6], [q[0] - 1, q[1] + 7]]), { w: 2.2, sd: sd + 20 + i }) } }
// ---- small things: an eye, a crown, an arrow, a cross, a star, a ladder, a row of teeth, a ring with something in it
export function eye(D, T, sd = 1) { const at = place(T), z = T.s ?? 1, e = sp(M(at, jit([[0, 20], [40, 0], [80, 20], [40, 40]], 2, sd)), true, 4); D.con(e, { sd, keep: 1 }); D.con(sp(M(at, circle(40, 20, 14, 14, 10)), true, 3), { sd: sd + 3, w: 2.6, keep: 1 }); D.mass(M(at, circle(40, 20, 7, 7, 8)), { key: 'black', sd: sd + 5, gap: 3 * z }); for (let i = 0; i < 5; i++) D.stroke(M(at, [[14 + i * 13, 4 - 3 * Math.sin(i / 4 * Math.PI) * 3], [10 + i * 14, -12 - 6 * Math.sin(i / 4 * Math.PI)]]), { w: 2.2, sd: sd + 7 + i }) }
export function crown(D, T, sd = 1) { const at = place(T); D.con(M(at, jit([[0, 40], [8, 0], [24, 28], [40, -4], [56, 28], [72, 0], [80, 40], [0, 40]], 2.5, sd)), { sd, keep: 1 }); D.scr(M(at, [[4, 38], [10, 8], [24, 30], [40, 4], [56, 30], [70, 8], [76, 38]]), 'yellow', { sd: sd + 3, gap: 7, cover: .7 }) }
export function arrow(D, T, sd = 1, key = 'blue') { const at = place(T); D.stroke(M(at, jit([[0, 8], [70, 4]], 2, sd)), { tool: 'crayon', key, sd }); D.stroke(M(at, jit([[2, 14], [66, 12]], 2, sd + 1)), { tool: 'crayon', key, sd: sd + 1 }); D.stroke(M(at, jit([[60, -8], [92, 8], [62, 26]], 2, sd + 2)), { tool: 'crayon', key, sd: sd + 2 }) }
export function cross(D, T, sd = 1, key = 'red') { const at = place(T); D.stroke(M(at, jit([[0, 0], [26, 28]], 2, sd)), { tool: 'crayon', key, sd }); D.stroke(M(at, jit([[26, 0], [0, 28]], 2, sd + 1)), { tool: 'crayon', key, sd: sd + 1 }) }
export function star(D, T, sd = 1, key = 'black') { const at = place(T); for (let i = 0; i < 3; i++) D.stroke(M(at, [polar([0, 0], i * 60 + 10, -14), polar([0, 0], i * 60 + 10, 14)]), { tool: 'crayon', key, w: 3.4, sd: sd + i }) }
export function ladder(D, T, n = 9, sd = 1) { const at = place(T); D.con(M(at, jit([[0, 0], [6, -n * 34]], 3, sd)), { sd }); D.con(M(at, jit([[44, 0], [40, -n * 34]], 3, sd + 1)), { sd: sd + 1 }); for (let i = 0; i < n; i++) D.stroke(M(at, jit([[-4, -18 - i * 34], [48, -22 - i * 34]], 3, sd + i + 2)), { sd: sd + 4 + i, w: 3 }) }
export function ringFlower(D, T, sd = 1, keys = ['orange', 'grey']) { const at = place(T), z = T.s ?? 1; D.scr(M(at, circle(0, 0, 20, 19, 12)), keys[1], { sd, gap: 6, cover: .9, dark: 1 }); D.stroke(sp(M(at, jit(circle(0, 0, 28, 26, 9), 3, sd)), true, 4), { tool: 'crayon', key: keys[0], w: 5.4, sd: sd + 3 }); D.stroke(sp(M(at, jit(circle(2, 1, 33, 30, 9), 3, sd + 5)), true, 4), { tool: 'crayon', key: keys[0], w: 4, sd: sd + 5 }) }
export function teeth(D, T, n = 6, sd = 1) { const at = place(T); D.con(M(at, jit([[0, 0], [n * 16, -2], [n * 16 + 2, 22], [-2, 24], [0, 0]], 2, sd)), { sd, w: 3, keep: 1 }); for (let i = 1; i < n; i++) D.stroke(M(at, [[i * 16 + (hash2(sd, i) - .5) * 4, 0], [i * 16 + (hash2(sd, i + 5) - .5) * 4, 23]]), { w: 2.4, sd: sd + i }) }
// ---- a scrap of paper with one mark all over it, stuck on
export function scrap(D, rect, kind, key, sd = 1, lined = 0) { const [x0, y0, x1, y1] = rect, u = D.s.u ?? 1; if (D.ex && lined) for (let x = x0 + 14 * u; x < x1; x += 22 * u) D.s.crayon([[x, y0], [x + 2 * u, y1]], { c: '#bcd0e6', w: 1.6, a: .7, sd: sd + x })
  D.pat(kind, rect, key, { sd, ...(kind === 'dashes' ? { n: Math.round((x1 - x0) * (y1 - y0) / (520 * u * u)) } : {}) }) }
export { place, M, jit }

// how many lines a thing is made of. It is drawn once where nothing can be seen, and the number is kept
const LINES = new Map()
export function linesOf(key, s, st, fn) { if (!LINES.has(key)) { let n = 0; s.clip([[-9e4, -9e4], [-9e4 + 1, -9e4], [-9e4, -9e4 + 1]], () => { const D = drawer(s, st, 1, 1e9); fn(D); n = D.lines() }); LINES.set(key, n) } return LINES.get(key) }
