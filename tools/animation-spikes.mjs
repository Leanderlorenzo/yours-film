// small jumps: pictures into which the change is far larger than just before and just after. Every second picture the line wobbles afresh (that is meant),
// so a picture is only listed if it also stands out from the wobble two pictures either side of it
import { readFileSync } from 'node:fs'
const [dir, file] = process.argv.slice(2), m = await import(`../${dir}/film.js`), tx = readFileSync(file, 'utf8'), v = []; for (const x of tx.matchAll(/YAVG=([\d.]+)/g)) v.push(+x[1])
const cut = new Set(m.SHOTS.map(q => q.at)), id = F => { const q = m.shotOf(F); return q.id + ' ' + (F - q.at) }
for (let F = 3; F < v.length - 2; F++) { const d = v[F - 1], nb = Math.max(v[F - 2], v[F], .05), same = Math.max(v[F - 3] ?? 0, v[F + 1] ?? 0, .05); if (d > .9 && d > 2.2 * nb && d > 1.6 * same && !cut.has(F)) console.log(String(F).padStart(5), id(F).padEnd(12), 'change', d.toFixed(2), 'neighbours', v[F - 2].toFixed(2), v[F].toFixed(2), 'two away', (v[F - 3] ?? 0).toFixed(2), (v[F + 1] ?? 0).toFixed(2)) }
for (const q of m.SHOTS) if (q.at) console.log('cut into', q.id.padEnd(7), 'change', v[q.at - 1].toFixed(2), 'before', v[q.at - 2].toFixed(2), 'after', v[q.at].toFixed(2))
