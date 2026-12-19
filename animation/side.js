// What the pictures with a wall in them share: the floor, the other one, what is left and right of the wall, and his rounds
import { clamp } from './engine/k.js'
import { mirror } from './engine/poses.js'
import { E } from './engine/anim.js'
import { G } from './boards.js'
import { P, put } from './kit.js'
export const BASE = 990, WY = sc => BASE - (G - 14) * sc
// the other one: on his back, one foot on the other knee, and the foot wags once a beat
export const lying = (f, at, more = {}) => { const u = (((f % 12) + 12) % 12) / 12, w = 16 * (u < .25 ? E.out(u / .25) : 1 - E.io((u - .25) / .75)), po = mirror(put(P('back', { lF: [-50, -8 - w * .35, -78 - w * 1.5], ...more }), { x: 0, floor: at.floor ?? BASE, k: at.k, sd: at.sd ?? 53 })); po.x = at.x; return po }
export const flipPut = (po, at, more = {}) => { const p = mirror(put(po, { x: 0, floor: at.floor, k: at.k, sd: at.sd ?? 57 }, more)); p.x = at.x; if (at.y != null) p.y = at.y; return p }
export const leftOf = (s, Wp, fn) => s.clip([[-100, -100], ...Wp, [-100, 1180]], fn), rightOf = (s, Wp, fn) => s.clip([[2100, -100], ...Wp, [2100, 1180]], fn)
// the rounds: his own outline again and again. n: how many, as a number with a fraction; the newest one is still on its way out
export const rounds = (po, n, o = {}) => ({ ...po, echo: Math.max(1, Math.ceil(n)), echoPop: n >= 1 ? E.back(clamp(n - Math.ceil(n) + 1)) : n, echoGap: o.gap ?? .34, echoGrow: o.grow ?? .012, echoBreath: o.breath, ghost: 0, ...(o.draw != null ? { echoDraw: o.draw } : {}) })
