// Static server for the film and its pages. node tools/serve.mjs [port]   (byte ranges, so films can be scrubbed)
import { createServer } from 'node:http'
import { createReadStream, readdirSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.md': 'text/plain; charset=utf-8', '.woff2': 'font/woff2' }
// this folder lives in iCloud, which puts files away as soon as the disk is full, and fetching one back can take half a minute.
// so whatever is small is read once and kept, until somebody changes it
const KEPT = new Map(), SMALL = 4 << 20
function kept(f, st) { const k = st.mtimeMs + ':' + st.size, c = KEPT.get(f); if (c?.k === k) return c.b; const b = readFile(f); KEPT.set(f, { k, b }); b.catch(() => KEPT.delete(f)); return b }
async function warm(dir = root) { for (const e of readdirSync(dir, { withFileTypes: true })) { const f = join(dir, e.name); if (e.isDirectory()) { if (!/^(delivery|research|out|node_modules|\..*)$/.test(e.name)) await warm(f) } else if (/\.(js|css|html|woff2)$/.test(e.name)) { const st = statSync(f); if (st.size < SMALL) await kept(f, st).catch(() => { }) } } }
export function serve(port = 4470, post = null) {
  const s = createServer((q, r) => {
    const u = new URL(q.url, 'http://x'); if (q.method === 'POST' && post) return post(u, q, r)
    let p = normalize(decodeURIComponent(u.pathname)); if (p.endsWith('/')) p += 'index.html'; const f = join(root, p)
    if (!f.startsWith(root)) { r.writeHead(403); return r.end() }
    let st; try { st = statSync(f); if (st.isDirectory()) { r.writeHead(302, { location: u.pathname + '/' }); return r.end() } } catch { r.writeHead(404); return r.end('not here') }
    const h = { 'content-type': T[extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' }, m = /bytes=(\d*)-(\d*)/.exec(q.headers.range ?? '')
    if (st.size < SMALL) return kept(f, st).then(all => { const a = m?.[1] ? +m[1] : 0, b = m?.[2] ? Math.min(+m[2], all.length - 1) : all.length - 1; r.writeHead(m ? 206 : 200, { ...h, ...(m ? { 'content-range': `bytes ${a}-${b}/${all.length}` } : {}), 'content-length': m ? b - a + 1 : all.length }); r.end(q.method === 'HEAD' ? undefined : m ? all.subarray(a, b + 1) : all) }, () => { r.writeHead(503); r.end('still in iCloud') })
    if (m) { const a = m[1] ? +m[1] : 0, b = m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${st.size}`, 'content-length': b - a + 1 }); return createReadStream(f, { start: a, end: b }).pipe(r) }
    r.writeHead(200, { ...h, 'content-length': st.size }); q.method === 'HEAD' ? r.end() : createReadStream(f).pipe(r)
  })
  return new Promise((ok, no) => { s.once('error', no); s.listen(port, '127.0.0.1', () => ok(s)) })
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const p = +(process.argv[2] ?? 4470); await serve(p); console.log(`http://localhost:${p}/`); warm() }
