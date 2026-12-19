// A quiet Chrome of our own, driven over its debugging socket. No libraries.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const BIN = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
export async function chrome({ w = 1920, h = 1080 } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'vfilm-'))
  const p = spawn(BIN, ['--headless=new', `--user-data-dir=${dir}`, '--remote-debugging-port=0', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb', `--window-size=${w},${h}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
  const port = await new Promise((ok, no) => { let s = ''; const t = setTimeout(() => no(new Error('Chrome did not start: ' + s.slice(-300))), 30000); p.stderr.on('data', d => { s += d; const m = /ws:\/\/127\.0\.0\.1:(\d+)\//.exec(s); if (m) { clearTimeout(t); ok(+m[1]) } }) })
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(), ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r)
  let id = 0; const pend = new Map(), logs = []
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { pend.get(m.id)?.(m); pend.delete(m.id) } else if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.args.map(a => a.value ?? a.description).join(' ')); else if (m.method === 'Runtime.exceptionThrown') logs.push('! ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)) }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  await send('Runtime.enable'); await send('Page.enable')
  const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.error) throw new Error(r.error.message); const e = r.result.exceptionDetails; if (e) throw new Error(e.exception?.description ?? e.text); return r.result.result.value }
  const open = async (url, ready = 'window.READY===true', ms = 60000) => { await send('Page.navigate', { url }); const t0 = Date.now(); for (;;) { await new Promise(r => setTimeout(r, 80)); let ok = false; try { ok = await ev(ready) } catch { } if (ok) return; const bad = logs.find(l => l.startsWith('! ')); if (bad) throw new Error(bad); if (Date.now() - t0 > ms) throw new Error('page not ready: ' + logs.join('\n')) } }
  const close = () => { try { ws.close() } catch { } p.kill(); setTimeout(() => { try { rmSync(dir, { recursive: true, force: true }) } catch { } }, 400) }
  return { ev, open, send, logs, close, pid: p.pid }
}
