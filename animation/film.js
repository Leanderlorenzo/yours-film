// Yours, Cut 26. All shot lengths are in frames at 24 fps. Draw on ones, refresh pen texture on twos.
// Use cues() to resolve the score and effects against the start frame of each shot.
import { clamp } from './engine/k.js'
import { FPS } from './engine/anim.js'
import { st, CUES } from './kit.js'
import { addTest } from './test.js'
export { FPS }
const S = [], shot = (id, frames, draw, o = {}) => S.push({ id, frames, draw, ...o })
const only = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('test') : null
if (only) addTest({ shot })
else { const { addAct1 } = await import('./act1.js'), { addAct2 } = await import('./act2.js'), { addAct3 } = await import('./act3.js'), { addAct4 } = await import('./act4.js'); addAct1({ shot }); addAct2({ shot }); addAct3({ shot }); addAct4({ shot }) }
export const SHOTS = S; let t = 0; for (const q of S) { q.at = t; t += q.frames }
export const TOTAL = t
export function shotOf(F) { let q = S[0]; for (const x of S) if (F >= x.at) q = x; return q }
export const keyOf = F => String(clamp(Math.round(F), 0, TOTAL - 1))
export function render(s, F, k = 1) { F = clamp(Math.round(F), 0, TOTAL - 1); const q = shotOf(F), f = F - q.at; s.boil = F >> 1; s.begin(st, { k, cam: q.cam ? q.cam(f) : null, sd: 1 }); q.draw(s, st, f); s.end(); return q.id }
// what can be heard, in pictures from the start of the film
export const cues = () => { const at = Object.fromEntries(S.map(q => [q.id, q.at])); return CUES.filter(c => c.shot in at).map(c => ({ ...c, F: at[c.shot] + c.f })).sort((a, b) => a.F - b.F) }
