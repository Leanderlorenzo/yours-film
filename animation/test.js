// try-outs: one movement at a time, on a bare floor with a mark every 100, so that a foot that slides can be seen
import { lerp, clamp } from './engine/k.js'
import { E, kf, prog } from './engine/anim.js'
import { LONG } from './boards.js'
import { st, fig, ln, gait, stepsFrom, legTo, armTo } from './kit.js'
export function addTest({ shot }) {
  const G = 1000, floor = (s, cam = 0) => { ln(s, [[cam - 100, G], [cam + 2100, G]], { sd: 3 }); for (let x = Math.floor(cam / 100) * 100; x < cam + 2000; x += 100) ln(s, [[x, G], [x, G + (x % 500 === 0 ? 26 : 12)]], { sd: 4 + x, drift: .1, once: 1 }) }
  // a run: a step a beat
  { const hx = f => 300 + 29 * f, run = gait({ hx, steps: stepsFrom(6, 20, 12, 'N'), k: 40, ground: G, run: 1, rest: { N: 300, F: 280 } })
    shot('run', 96, (s, st, f) => { const cam = Math.max(0, hx(f) - 960); floor(s, cam); fig(s, run(f)) }, { cam: f => ({ x: 960 + Math.max(0, hx(f) - 960), y: 540, z: 1 }) }) }
  // a walk: a step a beat, half as far
  { const hx = f => 300 + 15 * f, walk = gait({ hx, steps: stepsFrom(6, 20, 12, 'N'), k: 40, ground: G, run: 0, rest: { N: 300, F: 280 } })
    shot('walk', 96, (s, st, f) => { const cam = Math.max(0, hx(f) - 960); floor(s, cam); fig(s, walk(f)) }, { cam: f => ({ x: 960 + Math.max(0, hx(f) - 960), y: 540, z: 1 }) }) }
}
