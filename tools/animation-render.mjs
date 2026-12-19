// The film "Yours" to a file.  node tools/animation-render.mjs out/yours-26.mp4 [--k 1] [--from 0] [--to n] [--crf 16] [--sound out/yours.wav]
import { spawn } from 'node:child_process'
import { serve } from './serve.mjs'
import { chrome } from './chrome.mjs'
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a.splice(i, 2)[1] }, k = +opt('k', 1), from = +opt('from', 0), crf = opt('crf', 16), snd = opt('sound', null), out = a[0] ?? 'delivery/yours-26-1080p.mp4'; let to = opt('to', null)
const srv = await serve(0), c = await chrome({ w: 1920, h: 1080 }); await c.open(`http://127.0.0.1:${srv.address().port}/animation/film.html?still=0`); const inf = await c.ev('info()'); to = to === null ? inf.total : +to
const args = ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '24', '-c:v', 'mjpeg', '-i', '-']; if (snd) args.push('-ss', String(from / 24), '-i', snd)
args.push('-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf), '-tune', 'animation', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart'); if (snd) args.push('-c:a', 'aac', '-b:a', '288k'); args.push('-t', String((to - from) / 24), out)
const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] }), t0 = Date.now()
try { for (let i = from; i < to; i++) { const d = await c.ev(`still(${i}, ${k}, 'image/jpeg', .987)`), b = Buffer.from(d.split(',')[1], 'base64'); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); if ((i - from) % 240 === 0) console.log(`${i - from}/${to - from}  ${((Date.now() - t0) / 1000).toFixed(0)} s`) } } catch (e) { console.error(String(e.message ?? e).slice(0, 1500)); process.exitCode = 1 }
ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(out, `${((Date.now() - t0) / 1000).toFixed(0)} s`); if (c.logs.length) console.log(c.logs.slice(0, 5).join('\n').slice(0, 800)); c.close(); srv.close(); setTimeout(() => process.exit(), 400)
