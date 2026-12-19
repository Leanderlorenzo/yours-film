// onset, syllables, pitch contour, emphasis
export const chatter=[
 [794,'w ih y ow',[238,324,415,375],.21],
 [804,'b l ah b l ae',[297,356,296,382],.25],
 [817,'b ae d ow',[244,335,306,271],.239],
 [825,'m ih l ey',[315,385,323,297],.239],
 [833,'b l er b',[340,351,211,182],.26],
 [842,'g ah g ah',[295,385,318,382],.205],
 [851,'d ah w ih',[295,351,291,313],.239],
 [859,'b ow d ae',[364,302,255,205],.232],
 [868,'w ih ih',[291,428,374],.23],
 [879,'b l ah',[250,359,299],.24],
 [888,'b ah d ih w ow',[228,342,278,326,252],.27],
 [897,'m ey k ax l ih',[274,322,362,309,365],.246],
 [906,'b ih d ae b ah w ow',[358,265,316,280,233,212],.27],
 [917,'b l er b',[354,328,219,177],.28],
 [927,'g ih g ae',[282,409,277,345],.24],
 [935,'w ow',[263,384,316],.22],
 [944,'b l ah d ah',[275,357,281,312],.155],
 [955,'w ih ow',[302,411,243],.15]
].map(([at,words,pitch,v])=>{
 const s=words.split(' ').map(w=>[w==='y'?'l':w,({ah:106,ae:92,ow:129,ih:77,ey:91,ax:62,er:164,l:33,w:39,m:38})[w]||25])
 return {at,s,pitch,v}
})
export function jaw(f){
 for(const {at,s} of chatter){
 let t=(f-at+.45)*1000/24
 if(t<0)break
 for(const [p,d] of s){
 if(t<d)return ['ae','ah','ax','ey'].includes(p)?'ha':p==='er'||p==='ow'?'O':p==='ih'?'o':'smile'
 t-=d
 }
 }
 return 'smile'
}
