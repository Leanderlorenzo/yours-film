// Read the installed CoreAudio instrument bank. No recordings bundled.
import {readFileSync} from 'node:fs'
import {SR,clamp} from './dsp.mjs'
const data=readFileSync('/System/Library/Components/CoreAudio.component/Contents/Resources/gs_instruments.dls')
function chunks(b){
 const a=[]
 for(let i=0;i+8<=b.length;){
   const n=b.readUInt32LE(i+4),t=b.toString('ascii',i,i+4),v=b.subarray(i+8,i+8+n)
   a.push(t==='LIST'?[v.toString('ascii',0,4),v.subarray(4)]:[t,v]);i+=8+n+n%2
 }
 return a
}
const tags=b=>Object.fromEntries(chunks(b)),bank=tags(data.subarray(12)),w=chunks(bank.wvpl).map(x=>tags(x[1])),prog={}
for(const [,b] of chunks(bank.lins)){
 const {insh,lrgn}=tags(b)
 if(insh.readUInt32LE(4))continue
 prog[insh.readUInt32LE(8)]=chunks(lrgn).map(([,r])=>{
  const {rgnh,wsmp:a,wlnk}=tags(r),sample=w[wlnk.readUInt32LE(8)]
  let gain=0
  const pcm=Float32Array.from(sample.data,x=>x-128)
  for(const x of pcm)gain=Math.max(gain,Math.abs(x))
  return {hi:rgnh.readUInt16LE(2),lo:rgnh.readUInt16LE(0),pcm,rate:sample['fmt '].readUInt32LE(4),root:a.readUInt16LE(4)-a.readInt16LE(6)/100,loop:a.length>20?a.readUInt32LE(32):0,end:a.length>20?a.readUInt32LE(28)+a.readUInt32LE(32):pcm.length-1,gain}
 })
}
const chairs={reed:[71,-.18],fag:[70,.23],fl:[73,.31],tuba:[58,.08],piz:[45,-.36],harp:[46,.33],vln:[40,-.28],bow:[48,-.16],cel:[8,.19],bell:[10,-.25],wood:[12,.12],br:[57,-.32],horn:[60,.26],pic:[72,.4],cello:[42,.13],xy:[13,-.15]}
export function pit(bus,room){
 return (k,f,n,d,v=.1,bend=0,pan=null)=>{
  const [p,pos]=chairs[k],{pcm,root,rate,gain,loop,end}=prog[p].find(a=>a.lo<=n&&n<=a.hi)
  const step=rate/SR*2**((n-root)/12), start=Math.round(f*2000), N=Math.floor(d*2000)
  const hit=[45,46,8,10,12,13].includes(p),attack=hit?38:Math.min(N*.23,p===48?4700:860),rel=Math.min(N*.44,hit?6800:3500)
  let a=0,low=0
  for(let i=0;i<N;i++){
   if(a>=end){if(!loop)break;a-=loop}
   let j=a|0,t=i/N
   const z=(pcm[j]+(pcm[j+1]-pcm[j])*(a-j))/gain
   low+=(z-low)*(hit?.56:.32)
   const env=Math.min(1,i/attack,(N-i)/rel)*(hit?Math.exp(-i/(p===45?11500:36500)):.78+.22*Math.sin(Math.PI*t))
   const y=low*v*env*({fag:.68,reed:.74,fl:.83,cel:.87,wood:1.25,piz:1.58,harp:1.32,bow:1.17}[k]??1)
   bus.add(i+start,y,pan??pos);room.add(i+start,y*(hit?.27:.43),pan??pos)
   a+=step*2**((bend*t*t+(hit?0:.066*Math.sin(i*.00068)*Math.min(1,i/10500)-.115*Math.exp(-i/750)))/12)
  }
 }
}
