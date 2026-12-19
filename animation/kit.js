// What every shot of the film uses: poses put on floors, lines as far as they are drawn, the violet as far as it has come.
import { POSE, mirror } from './engine/poses.js'
import { TAU, RAD, lerp, clamp, hash2, spline, polar, cut, len, circle, mix2 } from './engine/k.js'
import { joints } from './engine/rig.js'
import { expr } from './engine/styles.js'
import { phone, ticks } from './engine/props.js'
import { write } from './engine/script.js'
import { FPS, E, kf, prog, act, ik, rod, sm, sstep } from './engine/anim.js'
import { sq, LONG } from './boards.js'
export const st = expr
export const P = (name, more = {}) => ({ ...POSE[name], ...more })
const LOW = ['toeN', 'toeF', 'anN', 'anF', 'haN', 'haF', 'knN', 'knF', 'elN', 'elF', 'pel', 'chest', 'hc']
// a pose put on a floor: the lowest bone of this body comes to lie on it
export const put = (po, at, more = {}) => { const p = { ...po, ...more, x: at.x ?? 0, y: at.y ?? 0, k: at.k, sd: at.sd ?? 1 }; if (at.floor != null) { const J = joints({ ...p, x: 0, y: 0 }, p.prop ?? st.prop); let m = -1e9; for (const j of LOW) if (J[j]) m = Math.max(m, J[j][1]); p.y = at.floor - m - (st.pad ?? .15) * p.k } return p }
// a pose hung up by its head: the head is where it is told to be, whatever the rest does
export const pin = (po, hc, k, sd = 1, more = {}) => { const p = { ...po, ...more, x: 0, y: 0, k, sd }, J = joints(p, p.prop ?? st.prop); p.x = hc[0] - J.hc[0]; p.y = hc[1] - J.hc[1]; return p }
export const fig = (s, po) => st.figure(s, po)
export const ln = (s, Q, o) => st.ln(s, Q, o)
export const part = (Q, u) => u >= 1 ? Q : u <= .001 ? Q.slice(0, 2) : cut(Q, 0, u)                 // a line as far as it has been drawn
export const mixP = (a, b, t) => a.map((p, i) => [lerp(p[0], b[i][0], t), lerp(p[1], b[i][1], t)])
// stretched (above 1) or squashed: the trunk that much longer, and whatever else is named, on its way from what it is to what is given
export const morph = (u, s1, more = {}) => { const t = sq(st, lerp(1, s1, u)), L = { ...t.len }; for (const k in more) L[k] = lerp(st.prop[k] ?? 1, more[k], u); return { len: L, pf: t.pf } }
export const shakeCam = (f, f0, amp = 12, z = 1) => { const a = f >= f0 ? amp * Math.exp(-(f - f0) / 4) : 0; return { x: 960 + a * Math.sin(f * 2.9 + 1), y: 540 + a * Math.cos(f * 3.7), z } }
export const speed = (s, x, y, n, l, o = {}) => { for (let i = 0; i < n; i++) ln(s, [[x + (o.dx ?? 0) * i, y + (o.dy ?? 26) * i], [x + (o.dx ?? 0) * i + l * (o.ux ?? 1) * (.7 + .5 * hash2(i, o.sd ?? 3)), y + (o.dy ?? 26) * i + l * (o.uy ?? 0)]], { sd: 60 + i + (o.sd ?? 0), drift: .3, once: 1 }) }
// ---- the violet
export const vstem = (x, y, h, r, lean = 0, nod = 1) => [[x, y], [x + lean * .12 + 3, y - h * .5], [x + lean * .8, y - h * .94], [x + lean + nod * r * .55, y - h - r * .12], [x + lean + nod * r * 1.05, y - h + r * .3]]
// as far as it has come: u how much of the stem, o how open the head
export const violet = (s, { C, u = 1, o = 1, r = 36, leafAt = [.14], sd = 4, ...more }) => { if (u <= .001) return null; const S2 = part(spline(C, false, 10), u), L = leafAt.filter(a => a < u * .94); if (o <= .02) { st.thread(s, S2, { sd }); return S2[S2.length - 1] } return st.violet(s, { stem: S2, r: r * o, sd, leaves: L.length, leafAt: L.map(a => a / u), ...more }) }
// a word as far as it has been written
export const word = (s, text, x, y, size, u = 1, o = {}) => { const W = write(text, x, y, size, o), T = W.reduce((a, Q) => a + len(Q), 0); let d = u * T; W.forEach((Q, i) => { const l = len(Q); if (d > 0) ln(s, part(Q, d / l), { sd: (o.sd ?? 1) + i, drift: .5 }); d -= l }) }

// ---- bonk: the same two pictures twice in the film, once for each of them
export const SQH = { sp: [38, 33], nk: 14, hd: 0, aN: [9, 3, 0], aF: [17, 5, 0], lN: [-151, -147, -150], lF: [-137, -143, -138], face: 1, order: ['aF', 'lF', 'T', 'lN', 'aN', 'neck', 'head'] }
export function bonk(s, f, { hc, k = 100, flip = 0, sd = 9, lead = 3 }) { const M = p => flip ? mirror(p) : p, fx = flip ? -1 : 1
  if (f < lead) { const po = pin(M(P('lookup', { gaze: [.14, -.05], hd: -120, eyeR: 1.35, mouth: 'o' })), [hc[0] - fx * k * .5, hc[1] - k * .85], k, sd), r = fig(s, po), h = r.J.hc, y = lerp(h[1] - k * 5, h[1] - k * 1.7, f / lead)
    phone(s, st, { x: h[0] + fx * 6, y, a: -90 + fx * 4, h: k * 2.0, w: k * .44, sd: 5, screen: 0 }); for (let i = 0; i < 4; i++) ln(s, [[h[0] - 60 + i * 40, y - k * 1.3], [h[0] - 62 + i * 40, y - k * 3.4]], { sd: 20 + i, drift: .2, once: 1 }); return }
  const g = f - lead, up = { ...SQH, sp: [70, 62], nk: 30, lN: [-118, -112, -114], lF: [-104, -108, -104], aN: [2, -2, 0], aF: [10, 2, 0] }, over = { ...SQH, sp: [22, 14], nk: 6, lN: [-164, -158, -160], lF: [-152, -156, -150] }, flat = { ...SQH, sp: [3, 1], nk: 2, hd: 0, aN: [6, 2, 0], aF: [12, 4, 0], lN: [-178, 178, 180], lF: [176, -178, 180] }
  const a = act(g, [[0, SQH], [3, SQH], [8, up, 'outX'], [11, up], [19, flat, 'in'], [22, over, 'out'], [26, flat, 'in'], [40, flat]]), u = kf(g, [[0, 1], [3, 1], [8, .3, 'out'], [22, 0, 'io']])
  const po = pin(M({ ...a, ...morph(u, 1.12, { head: 1.56, headW: .46, th: 2.5, sh: 2.5, ua: 1.9, fa: 1.9 }), eyes: g < 15 ? 'none' : undefined, blink: g >= 15 && g < 19 ? 1 : 0 }), hc, k, sd), r = fig(s, po), h = r.J.hc
  // the phone: bent over his head, then off it, round once, and down beside him
  const t = prog(g, 3, 21, 'lin'), px = h[0] + fx * (4 + 330 * t), py = g < 3 ? h[1] - k * .47 : Math.min(hc[1] + k * .22, h[1] - k * .47 - k * 3.2 * t * (1 - t) * 1.6 + (hc[1] + k * .22 - (h[1] - k * .47)) * E.in(t))
  phone(s, st, { x: px, y: py, a: fx * (-4 - 364 * E.out(t)) + (flip ? 180 : 0), h: k * 1.6, w: k * .52, bend: g < 3 ? .075 * fx : 0, sd: 5, screen: 0 })
  if (g < 5) ticks(s, st, [h[0] + fx * 8, h[1] - k * .6], k * .62, k * (1.02 + g * .1), 7, { a0: -160, a1: -20, sd: 31 })
  // the eyes: out on their own, and back in
  if (g < 15) for (const [i, [du, dv]] of [[1.5, -1.5], [1.95, -1.2]].entries()) { const q = g / 15, o = q < .35 ? E.out(q / .35) : 1 - E.in((q - .35) / .65), e = [h[0] + fx * du * k * o, h[1] + dv * k * o - k * .5 * Math.sin(Math.PI * q)]; st.dot(s, e[0], e[1], k * .06); if (q < .4) ln(s, [[e[0] - fx * k * .2, e[1] + k * .16], [e[0] - fx * k * .42, e[1] + k * .34]], { sd: 70 + i, drift: .2, once: 1 }) } }

// =================================================================================================== added for the third cut
// ---- sound: every shot says what can be heard in it and when. The score is made from this list, so picture and sound cannot drift apart
export const CUES = []
export const cue = (shot, f, name, o = {}) => CUES.push({ shot, f, name, ...o })

// ---- a hand or a foot put where it has to be. The limb bends the way that limb bends, and stretches if it must
const JN = po => joints({ ...po, aN: null, aF: null, lN: null, lF: null }, po.prop ?? st.prop)
export function legTo(po, S, ankle, foot = 0, o = {}) { const J = JN(po), pr = { ...J.pr, ...(po['len' + S] ?? {}) }, k = po.k, r = ik(J['hip' + S], ankle, pr.th * k, pr.sh * k, o.bend ?? -(po.face ?? 1), o.max ?? 9)
  po['l' + S] = [r.a1, r.a2, foot]; if (r.st > 1.0005) po['len' + S] = { ...(po['len' + S] ?? {}), th: pr.th * r.st, sh: pr.sh * r.st }; return po }
// to: where the end of the hand is. hand: which way the hand points (null: the way the forearm does)
export function armTo(po, S, to, hand = null, o = {}) { const J = JN(po), pr = { ...J.pr, ...(po['len' + S] ?? {}) }, k = po.k, wr = hand == null ? to : polar(to, hand + 180, pr.ha * k), l2 = (hand == null ? pr.fa + pr.ha : pr.fa) * k
  const r = ik(J['sh' + S], wr, pr.ua * k, l2, o.bend ?? (po.face ?? 1), o.max ?? 9); po['a' + S] = [r.a1, r.a2, hand ?? r.a2]; if (r.st > 1.0005) po['len' + S] = { ...(po['len' + S] ?? {}), ua: pr.ua * r.st, fa: pr.fa * r.st, ...(hand == null ? { ha: pr.ha * r.st } : {}) }; return po }

// ---- walking and running. A foot that is down stays where it was put, whatever the body does; that is what makes a step a step.
// hx(f): where his hips are along the ground. steps: [{ t, S }], a foot S ('N' near, 'F' far) comes down at picture t.
// run: each foot is down for .72 of a step and there is air between two steps; walk: 1.2 steps, so both are down for a moment
// how high a foot is on its way forward: up fast behind him, kept high while the knee comes through, and down late (run); a low arc (walk)
const LIFT = (u, run) => run ? sm([[0, 0], [.28, 1], [.6, .84], [1, 0]], u) : Math.sin(Math.PI * clamp(u) ** .8)
export function gait({ hx, steps, k, ground, run = 1, rest = {}, len = LONG, face = 1, lift = null, hold = null, sd = 21, lean = null, bob = 1, arms = null, long = 1 }) {
  const P = steps.length > 1 ? steps[1].t - steps[0].t : 12, hd = hold ?? (run ? P * .62 : P * 1.22), pr = { ...st.prop, ...len }, Lt = pr.th + pr.sh, an = .16, ftL = pr.ft * k, rollA = run ? 46 : 30, roll = run ? 3 : 4
  const pl = { N: [], F: [] }; for (const q of steps) pl[q.S].push({ t0: q.t, t1: q.t + (q.hold ?? hd), x: q.x ?? hx(q.t) + (hx(q.t + hd) - hx(q.t)) * (run ? .6 : .5) + (q.dx ?? 0) })
  for (const S of ['N', 'F']) { const L = pl[S]; L.unshift({ t0: -1e9, t1: L.length ? L[0].t0 - (run ? 2 * P - hd : P * .78) : 1e9, x: rest[S] ?? hx(steps[0]?.t ?? 0) }); L[L.length - 1].t1 = 1e9 }
  const LF = lift ?? (run ? .44 * Lt : .1 * Lt), t0 = steps[0]?.t ?? 0, tN = steps[steps.length - 1]?.t ?? 0
  const foot = (S, f) => { const L = pl[S]; let i = 0; while (i + 1 < L.length && L[i + 1].t0 <= f) i++; const p = L[i], n = L[i + 1], gy = ground - an * k
    if (f <= p.t1) { const r = n ? sstep((f - (p.t1 - roll)) / roll) : 0, a = rollA * r, slap = i > 0 ? (run ? -16 : -22) * (1 - clamp((f - p.t0) / 2)) : 0; return { an: [p.x + ftL * (1 - Math.cos(a * RAD)) * face, gy - ftL * Math.sin(a * RAD)], foot: a + slap, down: 1 } }
    const u = clamp((f - p.t1) / (n.t0 - p.t1)), x0 = p.x + ftL * (1 - Math.cos(rollA * RAD)) * face, e = sstep(u), a = sm(run ? [[0, rollA], [.22, 78], [.55, 28], [.86, -16], [1, -16]] : [[0, rollA], [.3, 40], [.7, -8], [1, -22]], u)
    return { an: [lerp(x0, n.x, e), gy - ftL * Math.sin(rollA * RAD) * (1 - sstep(u * 4)) - LF * k * LIFT(u, run)], foot: a, down: 0, u } }
  return f => { const env = sstep((f - (t0 - P)) / P) * (1 - sstep((f - tN - P * .3) / (P * .9))), tl = f >= t0 ? Math.floor((f - t0) / P) * P + t0 : t0 - P, tau = (f - Math.min(tl, tN)) / P
    // the hips: lowest just after a foot has come down, highest in the air (run), or highest over the standing leg (walk)
    const Hs = Lt * .975 + an, H = run ? lerp(Hs, Lt * (.9 - .075 * bob * Math.cos(TAU * (tau - .2))) + an, env) : lerp(Hs, Lt * (.955 + .028 * bob * Math.cos(TAU * (tau - .5))) + an, env)
    const ln0 = (lean ?? (run ? 21 : 5)) * env, dl = (run ? 5 : 2) * Math.sin(TAU * (tau - .45)) * env, s0 = -90 + face * (ln0 + dl), sqz = run ? 1 - .05 * env * Math.cos(TAU * (tau - .22)) : 1
    const po = { face: 1, sp: [-90 + ln0 + dl, -90 + ln0 * .78 + dl * .6], nk: -90 + ln0 * .5 - 3 * Math.sin(TAU * (tau - .32)) * env, hd: -90 + ln0 * .3 + (run ? 6 : 3) * Math.sin(TAU * (tau - .34)) * env, x: hx(f), y: ground - H * k, k, sd, ...sq(st, sqz) }; po.len = { ...len, ...po.len }
    const fN = foot('N', f), fF = foot('F', f), ph = (f - t0) / (2 * P), sw = Math.sin(TAU * (ph + (steps[0]?.S === 'N' ? .08 : .58)))      // the far arm goes forward with the near leg
    po.aF = run ? [86 - 52 * sw * env, 86 - 52 * sw * env - (78 - 12 * sw) * env, 0] : [90 - 26 * sw * env, 90 - 26 * sw * env - 16 * env, 0]; po.aF[2] = po.aF[1]
    po.aN = run ? [94 + 48 * sw * env, 94 + 48 * sw * env - (72 + 12 * sw) * env] : [90 + 24 * sw * env, 90 + 24 * sw * env - 14 * env]; po.aN[2] = po.aN[1]
    if (arms) Object.assign(po, arms({ f, tau, env, sw, po }))
    if (face < 0) { po.sp = po.sp.map(a => 180 - a); po.nk = 180 - po.nk; po.hd = 180 - po.hd; po.face = -1; for (const A of ['aN', 'aF']) if (po[A]) po[A] = po[A].map(a => 180 - a) }
    legTo(po, 'N', fN.an, face < 0 ? 180 - fN.foot : fN.foot, { max: long ? 1.22 : 1 }); legTo(po, 'F', fF.an, face < 0 ? 180 - fF.foot : fF.foot, { max: long ? 1.22 : 1 }); po.feet = { N: fN, F: fF }; po.tau = tau; po.env = env; return po } }
// steps one after the other from picture t0, every P pictures, n of them, beginning with foot S
export const stepsFrom = (t0, n, P = 12, S = 'N') => Array.from({ length: n }, (_, i) => ({ t: t0 + i * P, S: (i % 2 === 0) === (S === 'N') ? 'N' : 'F' }))

// ---- the violet on a rod: its stem keeps its length whatever it does, so its head goes in arcs.
// th: how far it is bent over (plus: to the right). nod: which way the head hangs (+1 right, -1 left, and anything between). whip: how far the tip lags
export const vrod = (x, y, h, r, th = 0, nod = 1, o = {}) => { const R = rod([x, y], h, th, { p: o.p ?? 1.6, th2: o.whip ?? 0, from: o.from ?? 0, n: 14 }), t = R[R.length - 1], a = (th + (o.whip ?? 0) * 0) * RAD, ux = Math.sin(a), uy = -Math.cos(a), vx = Math.cos(a), vy = Math.sin(a)
  return [...R, [t[0] + vx * nod * r * .55 + ux * r * .12, t[1] + vy * nod * r * .55 + uy * r * .12], [t[0] + vx * nod * r * 1.05 - ux * r * .3, t[1] + vy * nod * r * 1.05 - uy * r * .3]] }

// =================================================================================================== added for the fourth cut
// what something has behind it that comes down fast: lines, never the same length twice, and a few that have come loose
// p: where it is; a: which way it goes (degrees); L: how long the lines are
export const tail = (s, p, a, L, { n = 7, gap = 16, sd = 90, spread = .2, w = 1 } = {}) => { const d = [Math.cos(a * RAD), Math.sin(a * RAD)], q = [-d[1], d[0]], b = s.boil ?? 0
  for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * gap, l = L * (.45 + .75 * hash2(i + sd, b)), s0 = [p[0] + q[0] * o, p[1] + q[1] * o], k = 1 + spread * l / 100, e = [p[0] + q[0] * o * k - d[0] * l, p[1] + q[1] * o * k - d[1] * l]
    ln(s, [s0, mix2(s0, e, .5), e], { sd: sd + i, drift: .3, once: 1, w: st.pen * w * (.55 + .45 * hash2(i, sd)) })
    if (hash2(i, b + 3) < .5) { const g = l * (1.15 + .5 * hash2(i, b + 5)); ln(s, [[e[0] - d[0] * (g - l), e[1] - d[1] * (g - l)], [e[0] - d[0] * (g - l + l * .18), e[1] - d[1] * (g - l + l * .18)]], { sd: sd + 20 + i, drift: .2, once: 1, w: st.pen * w * .6 }) } } }
// how high his hips are when he stands on the legs he came with
export const HIPN = (st.prop.th + st.prop.sh) * .975 + .16
// the phone, long and thin when it is fast, short and wide where it stops: q above 1 is stretch
export const sqPhone = (h, q) => ({ h: h * q, w: h * .52 / Math.sqrt(q) })
