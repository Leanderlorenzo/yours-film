// Key values in film frames. Optional third number is the speed in units per frame.
// Carry speed over a breakdown drawing. Only a change of direction needs a stop.
export function flow(x,k){
  const n=k.length,last=n-1
  if(x<=k[0][0])return k[0][1]
  if(x>=k[last][0])return k[last][1]
  const i=k.findIndex(q=>q[0]>=x)-1,dt=k[i+1][0]-k[i][0],u=(x-k[i][0])/dt
  const sec=j=>(k[j+1][1]-k[j][1])/(k[j+1][0]-k[j][0])
  const vel=j=>{
    if(k[j][2]!=null)return k[j][2]
    if(j===0||j===last)return 0
    const a=sec(j-1),b=sec(j)
    return a*b>0?2*a*b/(a+b):0
  }
  return k[i][1]+(k[i+1][1]-k[i][1])*u*u*(3-2*u)
    +dt*u*(1-u)*((1-u)*vel(i)-u*vel(i+1))
}
// Continue an angle through 360. Distinct offsets for upper arm, wrist, etc.
// The first and last drawings are poses. Breakdowns carry angular momentum.
export function arcPose(f,keys,trail={}){
  const p={...keys.reduce((a,b)=>f>=b[0]?b:a,keys[0])[1]}
  for(const key of ['sp','nk','hd','aN','aF','lN','lF']){
    if(!keys.every(k=>k[1][key]!=null))continue
    const one=j=>{
      let a
      const points=keys.map(([t,q])=>{
        const v=j===null?q[key]:q[key][j]
        a=a==null?v:a+((v-a+900)%360)-180
        return [t,a]
      })
      return flow(f-(trail[key]?.[j]??(typeof trail[key]==='number'?trail[key]:0)),points)
    }
    p[key]=Array.isArray(p[key])?p[key].map((v,j)=>one(j)):one(null)
  }
  return p
}
