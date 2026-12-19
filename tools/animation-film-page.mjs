// Build the review page from the actual encoded frames. The thumbnails and typeface live inside the page.
import {readFileSync,writeFileSync,mkdtempSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {SHOTS,FPS,TOTAL,shotOf} from '../animation/film.js'
const film='delivery/yours-26-1080p.mp4'
const sections=[
  ['I','One line',[
    [0,'A tiny world.'],[12,'A spark amongst the stars.'],[19,'Still a long way to go.'],[22,'What do you want to build?'],[32,'The air catches fire.'],[46,'Straight for his head.'],[53,'A quiet morning.'],
    [56,'He hears it.'],[61,'Right on the head.'],[69,'Up go the legs.'],
    [96,'A tickle.'],[116,'The first loop slips out.'],[150,'It keeps going.'],
    [177,'A violet opens at the other end.'],[214,'He pulls.'],[242,'The flower pulls harder.'],[248,'Into the stem.'],[249,'Knocked flat.'],
    [259,'A ringing in his ears.'],[296,'Just within reach.'],[312,'One touch.'],[321,'He pulls his hand away.'],
    [332,'The stem winds itself up.'],[349,'The petals catch his hand.'],[351,'The jolt.'],[354,'Off the ground.'],[356,'Coming down.'],[357,'He hits the ground.'],[360,'Back in the air.'],[385,'How tall?'],[407,'Still growing.'],[408,'A second look.']]],
  ['II','A world in his wake',[
    [420,'He takes the phone.'],[462,'He speaks into the phone.'],[500,'One last turn.'],
    [520,'His legs catch up.'],[563,'Eye to eye.'],[593,'Room to draw.'],
    [613,'Round his head.'],[643,'Something under the paper.'],[651,'A house springs up.'],
    [668,'The house opens its eye.'],[679,'The door bites down.'],[685,'Smoke curls up.'],[700,'A mountain, too.'],[737,'One long pull.'],
    [757,'His feet dig in.'],[765,'Everything bends.'],[768,'The line lets go.'],[771,'He clears the roof.'],[777,'He tucks his legs in.'],
    [780,'Fins first.'],[785,'Over the flag.'],[787,'Ignition.'],
    [801,'A cow on the line.'],[809,'A dive into the garden.'],[814,'A giraffe tied in a knot.'],
    [821,'He talks into the phone.'],[826,'Up past the house.'],[844,'A private rain shower.'],[849,'A bird takes a seat.'],[856,'He looks up.'],
    [871,'A fish on a string.'],[877,'He takes a breath.'],[878,'A closer look.'],[882,'A pause before he speaks.'],[890,'A few words.'],[899,'Another idea.'],[910,'One last thought.'],[924,'Into the sunflowers.'],[929,'Through the drawings.'],[939,'Over the last hill.']]],
  ['III','The wall',[
    [940,'The world behind him.'],[955,'One more dip.'],[966,'One last violet.'],[976,'The line runs out.'],
    [982,'The slack lifts.'],[988,'He braces.'],[993,'Still holding.'],[996,'The last inch of give.'],[997,'Snap.'],
    [999,'Off the seat.'],[1000,'The rocket kicks back.'],[1001,'Headfirst.'],[1013,'A long way down.'],
    [1025,'He sees it.'],[1031,'Too late.'],[1032,'The wall.'],[1059,'Slowly down.'],
    [1076,'Flat.'],[1091,'One last inch.'],[1092,'The other side.'],[1148,'He tries his hands.'],[1180,'Then the phone.'],
    [1194,'A leap backwards.'],[1204,'The drawings give way.'],[1221,'One last shove.'],[1222,'The giraffe buckles.'],
    [1227,'The roof folds over.'],[1230,'He grips the drawings.'],[1238,'The dancers crouch.'],[1241,'Hold.'],[1242,'The drawings let go.'],[1243,'They go with him.'],[1244,'Inside the wall.'],
    [1250,'The wall stretches.'],[1266,'His feet start kicking.'],[1285,'Still no foothold.'],[1305,'The limit.'],
    [1308,'Through.'],[1312,'The wall springs back.'],[1314,'He folds.'],[1318,'Head over heels.'],[1325,'Hips first.'],[1328,'Shoulders.'],[1332,'Then his heels.'],[1337,'The phone goes on alone.']]],
  ['IV','Pass it on',[
    [1343,'Still falling.'],[1344,'Another quiet morning.'],[1355,'Here it comes.'],[1357,'Bonk.'],[1369,'Over his knees.'],
    [1381,'First bounce.'],[1389,'A smaller one.'],[1409,'Where did it go?'],
    [1424,'There.'],[1429,'Fingers meet the phone.'],[1436,'He lifts it.'],
    [1444,'A closer look.'],[1460,'His first line.'],[1486,'It goes around him.'],
    [1522,'Again and again.'],[1569,'No stopping him.'],[1615,'They see each other.'],
    [1632,'A knot between them.'],[1668,'The phone spins free.'],[1690,'They push back.'],[1719,'One more breath.'],[1726,'The phone disappears.'],[1735,'The whole knot shivers.'],[1739,'It squeezes tight.'],[1741,'Everything flies apart.'],
    [1772,'For a moment it hangs there.'],[1794,'Down again.'],[1799,'Still falling.'],[1800,'Someone new.'],[1823,'One frame to go.'],[1824,'Mod the world.'],
    [1843,'The pen sets off.'],[1870,'The address takes shape.'],[1892,'A new pair of hands.'],[1904,'He winds up.'],[1909,'A flick.'],[1925,'A little hop.'],[1952,'One violet.']]]
]
const frames=sections.flatMap(a=>a[2].map(([f])=>f))
if(new Set(frames.map(f=>shotOf(f).id)).size!==SHOTS.length||frames.some((f,i)=>f>=TOTAL||(i&&f<=frames[i-1])))throw Error('Check board order and coverage')
const temp=mkdtempSync(join(tmpdir(),'yours-boards-'))
const jpg=(file)=>'data:image/jpeg;base64,'+readFileSync(file).toString('base64')
const stills=new Map()
let poster
try{
  const select=sections.map(([,title,items])=>'('+items.map(([n])=>'eq(n,'+n+')').join('+')+')').join('+')
  execFileSync('ffmpeg',['-v','error','-i',film,'-vf',"select='"+select+"',scale=848:477:flags=lanczos,format=yuvj444p",'-fps_mode','passthrough','-q:v','2',join(temp,'%03d.jpg')])
  if(readdirSync(temp).length!==frames.length)throw Error('Missing frame')
  frames.forEach((f,i)=>stills.set(f,jpg(join(temp,String(i+1).padStart(3,'0')+'.jpg'))))
  execFileSync('ffmpeg',['-v','error','-ss',String(7/24),'-i',film,'-frames:v','1','-q:v','2',join(temp,'poster.jpg')])
  poster=jpg(join(temp,'poster.jpg'))
}finally{rmSync(temp,{recursive:true,force:true})}
const css=readFileSync('storyboard/yours5.css','utf8').replace('fonts/space-grotesk.woff2','data:font/woff2;base64,'+readFileSync('storyboard/fonts/space-grotesk.woff2').toString('base64'))
const tc=f=>[Math.floor(f/1440),Math.floor(f/24)%60,f%24].map(x=>String(x).padStart(2,'0')).join(':')
const boards=sections.map(([num,title,items])=>`<section id="act${num}"><h2><em><i>${num}</i>${title}</em><span>${tc(items[0][0])} – ${tc(items.at(-1)[0])}</span></h2>
<div class="grid">${items.map(([f,cap])=>`<button class="still" data-frame="${f}"><img alt="" width="848" height="477" loading="lazy" src="${stills.get(f)}"><span><time>${tc(f)}</time>${cap}</span></button>`).join('\n')}</div></section>`).join('\n')
const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Yours · Cut 26</title><style>
${css}
body{max-width:1820px;margin:auto;padding-block:26px 72px}header,.controls,nav,footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
header{border-top:2px solid;padding:20px 0 22px;align-items:flex-end}
h1{font-size:clamp(62px,7vw,114px);margin:0;line-height:.9}
.meta{text-align:right;line-height:1.48}.meta b{font-weight:500;color:var(--violet)}
#film{scroll-margin-top:12px}video{display:block;width:100%;height:auto;max-height:74vh;aspect-ratio:16/9;background:#1d1c1e;object-fit:contain;border:2px solid var(--ink)}
button{appearance:none;background:transparent;border:0;border-radius:0;color:inherit;cursor:pointer;font:inherit;text-align:left;padding:0}
.controls{font-size:16px;margin:12px 0;gap:12px 23px}.controls output,time{font-variant-numeric:tabular-nums;color:var(--violet)}
.controls output{margin-right:auto}video:not([controls]){cursor:pointer}video:focus-visible{outline:3px solid var(--violet);outline-offset:2px}#resume{color:var(--violet);font-weight:500}button:hover,button:focus-visible{color:var(--violet)}button:focus-visible{outline:3px solid var(--violet);outline-offset:4px}
nav{justify-content:flex-start;gap:10px 27px;border-top:1px solid var(--ink);padding-top:15px}
nav button{color:var(--violet);font-weight:500}nav button:hover,.controls button:hover{text-decoration:underline;text-underline-offset:5px}
h2{line-height:1.1}h2 span{color:#58574e}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:34px var(--gap);align-items:start}
.still img{border:1.5px solid var(--ink);aspect-ratio:16/9}.still:hover img{border-color:var(--violet);outline:1px solid var(--violet)}
.still span{display:block;margin-top:9px;line-height:1.35}time{display:inline-block;margin-right:12px;font-size:.88em}
.intro{margin:52px 0 30px;max-width:54ch;font-size:clamp(18px,1.5vw,25px);line-height:1.32}
.intro+section{margin-top:34px}footer{margin-top:58px;padding-top:16px;border-top:2px solid}
@media(max-width:980px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:620px){.grid{grid-template-columns:1fr;gap:28px}.meta,nav,.controls{font-size:14px}.controls{gap:10px 12px}.controls:has(#resume:not([hidden])){gap:8px 9px}@media(max-width:370px){.controls{font-size:13px}}.controls a{display:none}.intro{margin-top:36px}header{padding:14px 0 18px}h1{font-size:54px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head>
<body>
<header><h1>Yours</h1><div class="meta"><b>Cut 26</b> &nbsp; 01:21.5<br>Tell Violet · 24 fps</div></header>
<main><div id="film">
<video controls playsinline preload="metadata" poster="${poster}" src="${film}" aria-label="Yours, seventeenth cut, with sound"></video>
<div class="controls"><output aria-live="off">00:00:00</output><button hidden id="resume">Play</button><button id="prev" aria-label="Previous frame">← Frame</button><button id="next" aria-label="Next frame">Frame →</button><button id="speed" aria-label="Toggle half speed">1× speed</button><a href="${film}" download>Save MP4</a></div>
<nav aria-label="Play revised scenes">${[[0,'Opening'],[233,'First pull'],[307,'Flower'],[729,'Catapult'],[804,'Rocket ride'],[873,'Voice'],[940,'Tether'],[994,'Flight'],[1183,'Wind-up'],[1235,'Stretch'],[1301,'Rebound'],[1331,'Pickup'],[1632,'Knot'],[1723,'Burst'],[1795,'Finale']].map(([f,label])=>`<button data-play="${f}">${label}</button>`).join('')}</nav></div>
<p class="intro">Select a scene to play it with sound, or choose a drawing below to pause on that frame. The last two digits count frames.</p>
${boards}</main>
<footer><span>Yours · ${SHOTS.length} shots · ${frames.length} drawings</span><a href="#film">Back to the film ↑</a></footer>
<script>
const film=document.querySelector('video'), panel=document.querySelector('#film'), out=document.querySelector('output')
const tc=${tc.toString()}
const here=()=>Math.max(0,Math.min(1955,Math.floor(film.currentTime*24+.0001)))
const show=()=>{out.value=tc(here())}
const resume=document.getElementById('resume')
let last=0
function preview(still){film.controls=!still;resume.hidden=!still}
resume.onclick=()=>film.play()
film.addEventListener('click',()=>{if(!film.controls)film.play()})
film.addEventListener('keydown',e=>{
  if(!film.controls&&['Enter',' '].includes(e.key)){e.preventDefault();film.play()}
})
film.addEventListener('play',()=>preview(false))
function go(f,play=false,focus=false){
  film.pause()
  preview(!play)
  last=Math.min(1955,Math.max(0,f))
  film.currentTime=(last+.12)/24
  out.value=tc(last)
  if(focus){panel.scrollIntoView({block:'start',behavior:'instant'});film.focus({preventScroll:true})}
  if(play)film.play().catch(()=>{})
}
function step(delta){go((film.seeking?last:here())+delta)}
document.querySelector('#prev').onclick=()=>step(-1)
document.querySelector('#next').onclick=()=>step(1)
document.querySelector('#speed').onclick=e=>{film.playbackRate=film.playbackRate===1?.5:1;e.currentTarget.textContent=film.playbackRate+'× speed'}
for(const b of document.querySelectorAll('[data-play]'))b.onclick=()=>go(+b.dataset.play,true,true)
for(const b of document.querySelectorAll('[data-frame]'))b.onclick=()=>go(+b.dataset.frame,false,true)
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||document.fullscreenElement)return
  const r=film.getBoundingClientRect()
  if(r.bottom<innerHeight*.24||r.top>innerHeight*.67)return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
},true)
film.addEventListener('timeupdate',show)
film.addEventListener('seeked',show)
function tick(){if(!film.paused){show();requestAnimationFrame(tick)}}
film.addEventListener('play',tick)
</script></body></html>`
writeFileSync('yours-film-26.html',html)
console.log(frames.length+' drawings covering '+SHOTS.length+' shots')
