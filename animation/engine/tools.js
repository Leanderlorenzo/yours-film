// The sheet and what can be held over it: a pen, a pencil, a brush, a marker, a pot of ink.
// Everything is given in sheet units (1920 wide); k says how many pixels a unit is.
// Marks go on a white layer that is multiplied onto the paper, as pigment is. "cel" is paint that covers.
import { TAU, clamp, lerp, hyp, hash2, noise1, fbm1, len, resample, normals, offset, cut, bbox, rng } from './k.js'

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
const TILES = new Map()
// a square of noise that repeats without a seam being found. f(v, x, y) → [r, g, b, a]
function tile(key, n, f) {
  if (TILES.has(key)) return TILES.get(key)
  const c = cv(n, n), d = c.getContext('2d'), im = d.createImageData(n, n), D = im.data
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const [r, g, b, a] = f(x, y), i = (y * n + x) * 4; D[i] = r; D[i + 1] = g; D[i + 2] = b; D[i + 3] = a }
  d.putImageData(im, 0, 0); TILES.set(key, c); return c
}
const wrapNoise = (n, cell, seed) => { const m = Math.round(n / cell); return (x, y) => { const u = x / cell, v = y / cell, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), h = (p, q) => hash2(((p % m) + m) % m + seed * 57, ((q % m) + m) % m + seed * 13); return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b) } }
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] }
const rgba = (c, a = 1) => { const [r, g, b] = typeof c === 'string' ? hex(c) : c; return `rgba(${r},${g},${b},${a})` }

export class Sheet {
  constructor(canvas, { k = 1, W = 1920, H = 1080 } = {}) { this.canvas = canvas; this.size(k, W, H) }
  size(k, W = 1920, H = 1080) {
    if (this.k === k && this.W === W && this.H === H) return
    Object.assign(this, { k, W, H }); const w = Math.round(W * k), h = Math.round(H * k)
    this.canvas.width = w; this.canvas.height = h; this.o = this.canvas.getContext('2d')
    this.L = {}; for (const n of ['pap', 'col', 'm', 'cel']) { const c = cv(w, h); this.L[n] = c; this[n] = c.getContext('2d') }
  }
  // give the layers back (a page with many sheets on it would keep a great deal of memory otherwise)
  free() { for (const n of ['pap', 'col', 'm', 'cel']) { this.L[n].width = 0; this.L[n].height = 0 } this.k = null }
  // paper: its colour, a little cloud, a little tooth
  begin(st, { W = 1920, H = 1080, k = this.k, sd = 1, cam = null } = {}) {
    this.size(k, W, H); this.st = st; this.sd = sd; this.u = cam ? 1 / cam.z : 1; const { pap, col, m, cel } = this, w = this.canvas.width, h = this.canvas.height
    for (const c of [pap, col, m, cel]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.filter = 'none' }
    pap.fillStyle = st.paper; pap.fillRect(0, 0, w, h)
    const cl = st.cloud ?? .012, to = st.tooth ?? .02
    if (cl) { const n1 = wrapNoise(512, 128, 3), n2 = wrapNoise(512, 32, 5); const t = tile('cloud' + cl, 512, (x, y) => { const v = (n1(x, y) * .65 + n2(x, y) * .35 - .5) * 2; return v > 0 ? [255, 255, 255, v * cl * 255] : [0, 0, 0, -v * cl * 255] }); pap.save(); pap.scale(k * 2.4, k * 2.4); pap.fillStyle = pap.createPattern(t, 'repeat'); pap.fillRect(0, 0, w, h); pap.restore() }
    if (to) { const t = tile('tooth' + to, 256, (x, y) => { const v = hash2(x * 3.1 + 7, y * 2.7 + 3) - .5; return v > 0 ? [255, 255, 255, v * to * 510] : [0, 0, 0, -v * to * 510] }); pap.fillStyle = pap.createPattern(t, 'repeat'); pap.fillRect(0, 0, w, h) }
    m.fillStyle = '#fff'; m.fillRect(0, 0, w, h); cel.clearRect(0, 0, w, h); col.clearRect(0, 0, w, h)
    for (const c of [pap, col, m, cel]) { if (cam) c.setTransform(k * cam.z, 0, 0, k * cam.z, k * (W / 2 - cam.x * cam.z), k * (H / 2 - cam.y * cam.z)); else c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = 'round'; c.lineJoin = 'round' }
    return this
  }
  end() {
    const { o, m, st, k } = this, w = this.canvas.width, h = this.canvas.height
    // where a dry stick met the hills of the paper and missed the valleys
    if (st.grain) { const g = st.grain, n1 = wrapNoise(512, g.size * 2, 7), n2 = wrapNoise(512, g.size * 4, 9), n3 = wrapNoise(512, 64, 4), t = tile('grain' + g.size + '_' + g.cut, 512, (x, y) => { const v = n1(x, y) * .55 + n2(x, y) * .3 + n3(x, y) * .15; return v > g.cut ? [255, 255, 255, clamp((v - g.cut) / (1 - g.cut) * 3.2) * 255] : [255, 255, 255, 0] }); m.save(); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.globalAlpha = g.a; m.scale(k, k); m.fillStyle = m.createPattern(t, 'repeat'); m.fillRect(0, 0, this.W, this.H); m.restore() }
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.filter = 'none'; o.drawImage(this.L.pap, 0, 0)
    // coloured pencil: it misses the valleys of the paper, so the paper shows in it as specks. It lies under the ink
    { const c = this.col, n1 = wrapNoise(256, 2, 21), n2 = wrapNoise(256, 4, 23), n3 = wrapNoise(256, 19, 25), t = tile('pgrain5', 256, (x, y) => { const v = n1(x, y) * .5 + n2(x, y) * .32 + n3(x, y) * .18; return [0, 0, 0, v > .54 ? clamp((v - .54) * 6) * 255 : 0] }); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = st.pgrain ?? .6; c.scale(k * 1.15, k * 1.15); c.fillStyle = c.createPattern(t, 'repeat'); c.fillRect(0, 0, w, h); c.restore(); o.globalCompositeOperation = 'multiply'; o.drawImage(this.L.col, 0, 0) }
    o.globalCompositeOperation = 'multiply'; if (st.soft) o.filter = `blur(${st.soft * k}px)`; o.drawImage(this.L.m, 0, 0); o.filter = 'none'
    o.globalCompositeOperation = 'source-over'; if (st.celSoft) o.filter = `blur(${st.celSoft * k}px)`; o.drawImage(this.L.cel, 0, 0); o.filter = 'none'
    if (st.post) st.post(this, o, w, h)
    return this
  }
  // ---- the hand: nobody draws the line they meant
  hand(P, { drift = this.st.drift ?? 1.2, driftW = this.st.driftW ?? 150, tremor = this.st.tremor ?? .35, tremorW = this.st.tremorW ?? 9, sd = 1, step = 2.5, pin = 0 } = {}) {
    const u = this.u ?? 1; drift *= u; driftW *= u; tremor *= u; tremorW *= u; const Q = resample(P, step * u), n = Q.length - 1; if (n < 1) return Q; const L = len(Q), N = normals(Q), b = this.boil ?? 0
    return Q.map((p, i) => { const s = i * L / n, e = pin ? Math.min(1, Math.sin(Math.PI * i / n) * 3) : 1, d = (noise1(s / driftW + b * 3.7, sd * 1.7 + 3) * drift + noise1(s / (driftW * .31), sd * 2.3 + 11 + b) * drift * .35) * e + noise1(s / tremorW, sd * 3.1 + 7 + b * 5) * tremor; return [p[0] + N[i][0] * d, p[1] + N[i][1] * d] })
  }
  // a band of changing width along a line, closed with round ends
  ribbon(c, Q, wf) {
    const n = Q.length - 1; if (n < 1) return; const N = normals(Q), W = Q.map((_, i) => Math.max(.05, wf(i / n) / 2))
    c.beginPath(); c.moveTo(Q[0][0] + N[0][0] * W[0], Q[0][1] + N[0][1] * W[0]); for (let i = 1; i <= n; i++) c.lineTo(Q[i][0] + N[i][0] * W[i], Q[i][1] + N[i][1] * W[i])
    let a = Math.atan2(N[n][1], N[n][0]); c.arc(Q[n][0], Q[n][1], W[n], a, a - Math.PI, true)
    for (let i = n - 1; i >= 0; i--) c.lineTo(Q[i][0] - N[i][0] * W[i], Q[i][1] - N[i][1] * W[i])
    a = Math.atan2(N[0][1], N[0][0]); c.arc(Q[0][0], Q[0][1], W[0], a + Math.PI, a, true); c.closePath(); c.fill()
  }
  // ---- a pen: as wide as it is. it pools where it lands and where it turns
  pen(P, { w = this.st.pen ?? 4, c = this.st.ink, sd = 1, blob = this.st.blob ?? .22, even = this.st.even ?? .1, raw = 0, layer = 'm', ...h } = {}) {
    if (P.length < 2) return; w *= this.u ?? 1; const Q = raw ? P : this.hand(P, { sd, ...h }), L = len(Q); if (L < .5 * (this.u ?? 1)) return
    const ctx = this[layer]; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = rgba(c)
    const e0 = hash2(sd, 3) * blob, e1 = hash2(sd, 5) * blob * .7, r = w * 1.6
    this.ribbon(ctx, Q, t => { const s = t * L; return w * (1 + even * fbm1(s / 34, sd + 21) + e0 * Math.exp(-s * s / (r * r)) + e1 * Math.exp(-(L - s) * (L - s) / (r * r))) })
  }
  dot(x, y, r, { c = this.st.ink, sd = 1, layer = 'm' } = {}) { const ctx = this[layer]; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = rgba(c); ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, q = r * (1 + .16 * noise1(i * .9, sd * 5 + 2)); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q * 1.06, y + Math.sin(a) * q) } ctx.closePath(); ctx.fill() }
  // ---- a pencil: grey, and greyer where it is pressed. p: how hard, 0…1.3
  pencil(P, { w = this.st.pencil ?? 4.2, c = this.st.lead ?? this.st.ink, p = 1, sd = 1, taper = .5, raw = 0, ...h } = {}) {
    if (P.length < 2) return; const Q = raw ? P : this.hand(P, { sd, ...h }), L = len(Q); if (L < .5) return; const ctx = this.m, r = Math.min(L * .25, w * 5)
    const wf = t => { const s = t * L, e = taper ? Math.min(1, .35 + .65 * Math.min(s, L - s) / r) : 1; return w * (.72 + .28 * p) * (.84 + .3 * fbm1(s / 26, sd + 4)) * e }
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = rgba(c, clamp(.5 + .42 * p)); this.ribbon(ctx, Q, wf)
    if (p > .75) { ctx.fillStyle = rgba(c, .5 * (p - .5)); this.ribbon(ctx, Q, t => wf(t) * .55) }                                    // the core, where the point bit
    ctx.globalCompositeOperation = 'source-over'
  }
  // a patch filled by going there and back across it. a: which way (degrees), gap: how far apart
  zig(poly, { a = -58, gap = 7, sd = 1, rag = .22, inset = 0 } = {}) {
    const ca = Math.cos(-a * Math.PI / 180), sa = Math.sin(-a * Math.PI / 180), R = poly.map(p => [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]), [x0, , x1] = bbox(R), out = []; let i = 0
    for (let x = x0 + gap * .5; x < x1; x += gap * (.82 + .36 * hash2(i, sd + 3)), i++) { const ys = []; for (let j = 0, q = R.length - 1; j < R.length; q = j++) { const A = R[j], B = R[q]; if ((A[0] > x) !== (B[0] > x)) ys.push(A[1] + (x - A[0]) * (B[1] - A[1]) / (B[0] - A[0])) } if (ys.length < 2) continue; ys.sort((u, v) => u - v)
      const y0 = ys[0] + inset - gap * rag * hash2(i, sd + 9) * 2 + gap * rag * .4, y1 = ys[ys.length - 1] - inset + gap * rag * hash2(i, sd + 13) * 2 - gap * rag * .4, xx = x + gap * .25 * (hash2(i, sd + 17) - .5), up = i % 2; const p0 = [xx, up ? y1 : y0], p1 = [xx + gap * .35, up ? y0 : y1]; out.push(p0, p1) }
    const cb = Math.cos(a * Math.PI / 180), sb = Math.sin(a * Math.PI / 180); return out.map(p => [p[0] * cb - p[1] * sb, p[0] * sb + p[1] * cb])
  }
  hatch(poly, { tool = 'pencil', a = -58, gap = 6.5, sd = 1, passes = 2, ...o } = {}) { for (let i = 0; i < passes; i++) { const Z = this.zig(poly, { a: a + i * 7 - 3, gap: gap * (1 + i * .13), sd: sd + i * 31 }); if (Z.length > 2) this[tool](Z, { sd: sd + i * 5, drift: .6, tremor: .25, step: 4, taper: 0, ...o }) } }
  // ---- a brush: fat where it lands, and at the end of its ink it splits into its hairs
  // prof: how wide along the way (0…1 → share of w), dry: 0 loaded … 1 nearly empty
  brush(P, { w = this.st.brush ?? 16, c = this.st.ink, sd = 1, prof = 'belly', dry = this.st.dry ?? .25, raw = 0, layer = 'm', a = 1, mul = 0, ...h } = {}) {
    if (P.length < 2) return; w *= this.u ?? 1; const Q = raw ? P : this.hand(P, { sd, tremor: .2, ...h }), L = len(Q); if (L < .5 * (this.u ?? 1)) return; const ctx = this[layer]; ctx.globalCompositeOperation = mul ? 'multiply' : 'source-over'; ctx.fillStyle = rgba(c, a)
    const pf = typeof prof === 'function' ? prof : PROF[prof], W = t => Math.max(.6, w * pf(t) * (1 + .09 * fbm1(t * L / 46, sd + 5) + .04 * noise1(t * L / 7, sd + 9)))
    const nb = clamp(Math.round(w / 2.6), 1, 26), start = dry <= 0 ? 2 : 1 - clamp(dry * (.55 + .5 * hash2(sd, 41)), 0, .96)   // from where on the hairs part
    if (nb < 3 || start >= 1) { this.ribbon(ctx, Q, W); return }
    const n = Q.length - 1, iS = Math.max(2, Math.round(start * n)); this.ribbon(ctx, Q.slice(0, iS + 1), t => W(t * iS / n))
    const N = normals(Q)
    for (let j = 0; j < nb; j++) { const u = (j + .5) / nb * 2 - 1, lane = 1.5 / nb, life = start + (1 - start) * (.25 + .95 * hash2(sd + j, 43)), run = []; let cur = null
      for (let i = iS - 1; i <= n; i++) { const t = i / n, on = t <= life && (t < start + .04 || noise1(t * L / (9 + 16 * hash2(j, sd + 47)), sd * 7 + j * 3) > -.25 - .5 * (1 - (t - start) / (1 - start + 1e-6))); if (on) { const o = u * W(t) / 2 * .93; (cur ??= []).push([Q[i][0] + N[i][0] * o, Q[i][1] + N[i][1] * o, t]) } else if (cur) { run.push(cur); cur = null } } if (cur) run.push(cur)
      for (const r of run) if (r.length > 1) { const m = r.length - 1; this.ribbon(ctx, r, q => { const t = lerp(r[0][2], r[m][2], q); return W(t) * lane * Math.min(1, .25 + Math.min(q, 1 - q) * m * .6) }) } }
  }
  // ---- ink poured into a shape. rough: how far the edge strays
  fill(poly, { c = this.st.ink, rough = this.st.rough ?? .8, sd = 1, layer = 'm', a = 1, streak = 0, multiply = 0 } = {}) {
    if (poly.length < 3) return; const ctx = this[layer]; let Q = poly
    if (rough) { Q = resample([...poly, poly[0]], 3.5); const N = normals(Q), L = len(Q), n = Q.length - 1; Q = Q.map((p, i) => { const s = i * L / n, d = noise1(s / 21, sd + 3) * rough + noise1(s / 5.5, sd + 9) * rough * .45; return [p[0] + N[i][0] * d, p[1] + N[i][1] * d] }) }
    ctx.globalCompositeOperation = multiply ? 'multiply' : 'source-over'; ctx.fillStyle = rgba(c, a); ctx.beginPath(); Q.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.closePath(); ctx.fill()
    if (streak) { const [x0, y0, x1, y1] = bbox(Q), r = rng(sd * 3 + 1); ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'source-over'; const an = (streak.a ?? 80) * Math.PI / 180, dx = Math.cos(an), dy = Math.sin(an), D = hyp(x1 - x0, y1 - y0); for (let i = 0; i < (streak.n ?? 9); i++) { const px = lerp(x0, x1, r()), py = lerp(y0, y1, r()), l = D * r.r(.15, .5); ctx.strokeStyle = rgba(streak.c ?? '#ffffff', r.r(.04, streak.al ?? .13)); ctx.lineWidth = r.r(3, streak.w ?? 16); ctx.beginPath(); ctx.moveTo(px - dx * l, py - dy * l); ctx.lineTo(px + dx * l, py + dy * l); ctx.stroke() } ctx.restore() }
    ctx.globalCompositeOperation = 'source-over'
  }
  // ---- a coloured pencil. It has its own layer under the ink, and what lies under a stroke shows through it: blue over pink is violet
  crayon(P, { w = this.st.crayon ?? 5, c = '#2f62b0', a = .8, sd = 1, raw = 0, ...h } = {}) {
    if (P.length < 2) return; w *= this.u ?? 1; const Q = raw ? P : this.hand(P, { sd, drift: 1.5, driftW: 110, tremor: .45, tremorW: 9, ...h }), L = len(Q); if (L < .5 * (this.u ?? 1)) return; const ctx = this.col
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(c, a)
    this.ribbon(ctx, Q, t => { const s2 = t * L; return w * (.76 + .36 * fbm1(s2 / (30 * (this.u ?? 1)), sd + 4)) * Math.min(1, .5 + Math.min(s2, L - s2) / (w * 1.5)) })
    ctx.fillStyle = rgba(c, a * .4); this.ribbon(ctx, Q, t => w * .5 * (.8 + .3 * fbm1(t * L / (17 * (this.u ?? 1)), sd + 9)))                      // the core, where the point bit
    ctx.globalCompositeOperation = 'source-over'
  }
  // a patch scribbled in: there and back across it, and not minding the edge. over: how far past the edge it goes (share of its size)
  scribble(poly, { c, a = .7, gap = 9, ang = -55, sd = 1, w, over = .06, rag = .5, passes = 1, ...o } = {}) {
    if (poly.length < 3) return; const u = this.u ?? 1; let Q = poly; if (over) { const [x0, y0, x1, y1] = bbox(poly), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; Q = poly.map(p => [cx + (p[0] - cx) * (1 + over), cy + (p[1] - cy) * (1 + over)]) }
    for (let i = 0; i < passes; i++) { const Z = this.zig(Q, { a: ang + i * 38, gap: gap * u * (1 + i * .25), sd: sd + i * 31, rag }); if (Z.length > 2) this.crayon(Z, { c, a, sd: sd + i * 5, w, drift: .7, tremor: .3, step: 4, ...o }) }
  }
  // ---- paint put on with a flat brush: strokes side by side across a shape, none the same length, paper showing between and at their ends
  daub(poly, { c, dir = 0, w = 46, a = .93, sd = 1, cover = .93, dry = .5, rag = .5, layer = 'pap', tone = .07 } = {}) {
    if (poly.length < 3) return; const u = this.u ?? 1, r = rng(sd * 9 + 2), D = Math.PI / 180, ca = Math.cos(-dir * D), sa = Math.sin(-dir * D), R = poly.map(p => [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca]), [, y0, , y1] = bbox(R), cb = Math.cos(dir * D), sb = Math.sin(dir * D), back = p => [p[0] * cb - p[1] * sb, p[0] * sb + p[1] * cb], W = w * u, base = typeof c === 'string' ? hex(c) : c
    for (let y = y0 + W * .3; y < y1; y += W * r.r(.5, .82)) { const xs = []; for (let j = 0, q = R.length - 1; j < R.length; q = j++) { const A = R[j], B = R[q]; if ((A[1] > y) !== (B[1] > y)) xs.push(A[0] + (y - A[1]) * (B[0] - A[0]) / (B[1] - A[1])) } if (xs.length < 2 || r() > cover) continue; xs.sort((p, q) => p - q)
      const a0 = xs[0] - W * (.2 + rag * r()), a1 = xs[xs.length - 1] + W * (.2 + rag * r()), fwd = r() < .5, yy = y + r.s() * W * .1, t = 1 + r.s() * tone
      this.brush([[fwd ? a0 : a1, yy], [(a0 + a1) / 2, yy + r.s() * W * .22], [fwd ? a1 : a0, yy + r.s() * W * .2]].map(back), { layer, c: base.map(v => Math.max(0, Math.min(255, v * t))), a, w: W * r.r(.85, 1.3), prof: 'flat', dry: dry * r.r(.6, 1.3), sd: sd + Math.round(y), drift: 2.4 * u, tremor: .3 }) }
  }
  // ---- a painted ground: thick paint that covers what is under it. Whole, but never even: it is cloudy where the brush went back in, and its edge strays
  ground(poly, { c, a = .97, sd = 1, rough = 10, cloud = 1, layer = 'pap', dir = 0, relief = 1, mix = null } = {}) {
    if (poly.length < 3) return; const ctx = this[layer], u = this.u ?? 1, base = typeof c === 'string' ? hex(c) : c; let Q = resample([...poly, poly[0]], 6 * u); const N = normals(Q), L = len(Q), n = Q.length - 1
    Q = Q.map((p, i) => { const t = i * L / n / u, d = (noise1(t / 60, sd + 3) * rough + noise1(t / 13, sd + 8) * rough * .5 + noise1(t / 4, sd + 11) * rough * .16) * u; return [p[0] + N[i][0] * d, p[1] + N[i][1] * d] })
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = rgba(base, a); ctx.beginPath(); Q.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.closePath(); ctx.fill()
    ctx.save(); ctx.clip(); const [x0, y0, x1, y1] = bbox(Q), r = rng(sd * 5 + 2), area = (x1 - x0) * (y1 - y0) / (u * u), D = Math.PI / 180, cd = Math.cos(dir * D), sn = Math.sin(dir * D)
    // other paint that got into it while it was wet: large, soft, never the same place twice
    if (mix) for (const [j, m] of mix.entries()) { const mc = typeof m === 'string' ? hex(m) : m, nm = Math.max(2, Math.round(area / 60000)); for (let i = 0; i < nm; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), w = r.r(120, 420) * u, h = r.r(50, 170) * u; for (let q = 0; q < 4; q++) { ctx.fillStyle = rgba(mc, r.r(.07, .16)); ctx.beginPath(); ctx.ellipse(x + r.s() * 30 * u, y + r.s() * 20 * u, w / 2 * (1 - q * .18), h / 2 * (1 - q * .18), dir * D + r.s() * .5, 0, TAU); ctx.fill() } } }
    if (cloud) { const nb = Math.round(cloud * area / 6000); for (let i = 0; i < nb; i++) { const big = r() < .12, x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), w = r.r(40, 240) * u * (big ? 2.4 : 1), h = r.r(24, 110) * u * (big ? 2.2 : 1), up = r() < .55, k = up ? r.r(.1, .42) : r.r(.05, .2)
        // lighter: some white has got into it. darker: it lies thicker there
        ctx.fillStyle = rgba(base.map(v => up ? v + (255 - v) * k : v * (1 - k)), r.r(.1, .32) * (big ? .7 : 1)); ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, dir * D + r.s() * .8, 0, TAU); ctx.fill() } }
    // the hairs of the brush: thin ridges and furrows along the way it went
    if (relief) { const nr = Math.round(relief * area / 1500); ctx.lineCap = 'round'; for (let i = 0; i < nr; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), l = r.r(40, 190) * u, up = r() < .5, bend = r.s() * 10 * u; ctx.strokeStyle = rgba(base.map(v => up ? v + (255 - v) * .5 : v * .72), r.r(.1, .3)); ctx.lineWidth = r.r(.8, 2.6) * u; ctx.beginPath(); ctx.moveTo(x - cd * l / 2, y - sn * l / 2); ctx.quadraticCurveTo(x - sn * bend, y + cd * bend, x + cd * l / 2, y + sn * l / 2); ctx.stroke() } }
    ctx.restore()
  }
  // (a loop in it is round, a little flat, and does not quite close where it began)
  // ---- a patch scribbled in as a hand does it: the spacing wanders, it lifts and starts again, leaves corners out, and now and then goes round instead of across
  scrawl(poly, { c, tool = 'crayon', gap = 10, ang = -55, sd = 1, w, cover = .8, over = .08, loops = .1, a = .75, ...o } = {}) {
    if (poly.length < 3) return; const u = this.u ?? 1, r = rng(sd * 17 + 3), [x0, y0, x1, y1] = bbox(poly), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, Q = poly.map(p => [cx + (p[0] - cx) * (1 + over), cy + (p[1] - cy) * (1 + over)])
    const Z = this.zig(Q, { a: ang + r.s() * 14, gap: gap * u, sd, rag: .9 }); if (Z.length < 4) return; let run = []
    const flush = () => { if (run.length > 2) this[tool](run, { c, a: a * r.r(.7, 1.1), sd: sd + run.length * 3, w: w ? w * r.r(.8, 1.3) : undefined, drift: .8, tremor: .4, step: 4, ...o }); run = [] }
    for (let i = 0; i + 1 < Z.length; i += 2) { const p = Z[i], q = Z[i + 1]; if (r() > cover + .12 * Math.sin(i * .37 + sd)) { flush(); if (r() < .5) i += 2 * Math.floor(r() * 3); continue }
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], k1 = r.r(.7, 1.08), k2 = r.r(.7, 1.08), pp = [m[0] + (p[0] - m[0]) * k1, m[1] + (p[1] - m[1]) * k1], qq = [m[0] + (q[0] - m[0]) * k2, m[1] + (q[1] - m[1]) * k2]; run.push(pp, qq)
      if (r() < loops) { const rad = gap * u * r.r(1.2, 2.6); const sq = r.r(.6, 1); for (let j = 1; j <= 22; j++) { const t = j / 22 * TAU * 1.06; run.push([qq[0] + Math.cos(t) * rad - rad, qq[1] + Math.sin(t) * rad * sq]) } }
      if (r() < .09) flush() }
    flush()
  }
  // take the marks away again inside a shape: what stands in front hides what is behind
  erase(poly, { grow = 0, layer = 'm' } = {}) { if (poly.length < 3) return; const ctx = this[layer]; ctx.globalCompositeOperation = layer === 'm' ? 'source-over' : 'destination-out'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.beginPath(); poly.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.closePath(); ctx.fill(); if (grow) { ctx.lineWidth = grow * 2; ctx.stroke() } ctx.globalCompositeOperation = 'source-over' }
  // ---- a broad marker: flat, see-through, darker where it crosses itself
  marker(P, { w = this.st.marker ?? 60, c = this.st.tint, a = this.st.tintA ?? .55, sd = 1, layer = 'pap', ...h } = {}) {
    if (P.length < 2) return; const Q = this.hand(P, { sd, drift: w * .07, driftW: 190, tremor: 0, step: 5, ...h }), L = len(Q); if (L < 1) return; const ctx = this[layer]
    ctx.globalCompositeOperation = 'multiply'; const wf = (t, k = 1) => w * k * (.86 + .2 * fbm1(t * L / 70, sd + 2)) * Math.min(1, .55 + Math.min(t, 1 - t) * L / (w * .5))
    ctx.fillStyle = rgba(c, a); this.ribbon(ctx, Q, t => wf(t))
    // the felt is never evenly wet: a second, narrower pull inside the first, and a few dry lanes
    ctx.fillStyle = rgba(c, a * .3); this.ribbon(ctx, offset(Q, (hash2(sd, 4) - .5) * w * .3), t => wf(t, .6))
    for (let j = 0; j < 3; j++) { const u = (hash2(sd + j, 12) - .5) * .8; ctx.fillStyle = rgba(c, a * .14); this.ribbon(ctx, offset(cut(Q, .04 + .1 * hash2(sd, j + 20), .96 - .1 * hash2(sd, j + 24)), u * w), t => w * (.08 + .1 * hash2(sd, j + 15))) }
    ctx.globalCompositeOperation = 'source-over'
  }
  // a wash: thin colour that gathers at its edge
  // holes: shapes the wash goes round and leaves as bare paper. mottle: how uneven the pigment lies
  wash(poly, { c = this.st.tint, a = .5, sd = 1, edge = .25, layer = 'pap', rough = 2.5, holes = null, mottle = 0, step = 5 } = {}) {
    if (poly.length < 3) return; const ctx = this[layer]; let Q = resample([...poly, poly[0]], step); const N = normals(Q), L = len(Q), n = Q.length - 1; Q = Q.map((p, i) => { const d = noise1(i * L / n / 34, sd + 3) * rough + noise1(i * L / n / 9, sd + 8) * rough * .4; return [p[0] + N[i][0] * d, p[1] + N[i][1] * d] })
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(c, a); ctx.beginPath(); Q.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.closePath()
    if (holes) for (const h of holes) { if (h.length < 3) continue; h.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.closePath() }
    ctx.fill('evenodd')
    if (edge || mottle) { ctx.save(); ctx.clip('evenodd'); if (edge) { ctx.strokeStyle = rgba(c, a * edge); ctx.lineWidth = 6; ctx.stroke() }
      if (mottle) { const [x0, y0, x1, y1] = bbox(Q), r = rng(sd * 5 + 2), nb = Math.round(mottle * (x1 - x0) * (y1 - y0) / 26000); for (let i = 0; i < nb; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), w = r.r(30, 150), h = r.r(60, 320), dk = r() < .6; ctx.globalCompositeOperation = dk ? 'multiply' : 'source-over'; ctx.fillStyle = dk ? rgba(c, r.r(.05, .16)) : `rgba(255,255,255,${r.r(.03, .09)})`; ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, r.s() * .25, 0, TAU); ctx.fill() } }
      ctx.restore() } ctx.globalCompositeOperation = 'source-over'
  }
  // a wet line: colour that has run a little to both sides
  wetline(P, { w = 5, c = this.st.ink, a = .8, sd = 1, layer = 'pap', ...h } = {}) { if (P.length < 2) return; w *= this.u ?? 1; const Q = this.hand(P, { sd, drift: 2, tremor: .2, ...h }), L = len(Q); if (L < 1) return; const ctx = this[layer], r = Math.min(L * .3, w * 5)
    const wf = t => { const s2 = t * L; return w * (.7 + .5 * fbm1(s2 / 40, sd + 4)) * Math.min(1, .4 + Math.min(s2, L - s2) / r) }; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(c, a * .3); this.ribbon(ctx, Q, t => wf(t) * 2.1); ctx.fillStyle = rgba(c, a); this.ribbon(ctx, Q, wf); ctx.globalCompositeOperation = 'source-over' }
  // whatever fn draws shows only inside the shape, on every layer
  clip(poly, fn) { const C = [this.pap, this.col, this.m, this.cel]; for (const c of C) { c.save(); c.beginPath(); poly.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); c.clip() } try { fn() } finally { for (const c of C) c.restore() } }
  // take everything drawn so far away inside a shape, down to the paper's washes
  clear(poly) { for (const n of ['m', 'cel', 'col']) { const c = this[n]; c.save(); c.beginPath(); poly.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); c.clip(); if (n === 'm') { c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff'; c.fill() } else { c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(); c.globalCompositeOperation = 'source-over' } c.restore() } }
}
// how a brush stroke swells: share of its full width along its way
export const PROF = {
  belly: t => .18 + .82 * Math.sin(Math.PI * clamp(t * .94 + .03)) ** .7,
  tear: t => (t < .08 ? .55 + .45 * t / .08 : 1 - .82 * ((t - .08) / .92) ** 1.4),
  press: t => .22 + .78 * clamp(t * 1.15) ** 1.3,
  flat: t => Math.min(1, .55 + Math.min(t, 1 - t) * 9),
  hair: t => .5 + .5 * Math.sin(Math.PI * t),
}
export { rgba }
