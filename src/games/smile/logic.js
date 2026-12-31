// One attempt can run for as long as the photographer needs. Each burst
// of distractions leaves a real, uninterrupted opportunity for a group shot.
export const sizes=[3,5,8,12,16,20,24,30]
const poses=['blink','look','yawn','sneeze','tongue','pick']
const choose=(list,random)=>list[Math.floor(random()*list.length)]

export function burst(level,random=Math.random){
  const n=sizes[level]
  const duration=1.45+.26*level+random()*(1.35+level*.12)
  const clear=1.25-.116*level+random()*.22
  const events=[]
  // The last row has a restless child at the center and two spots for pets.
  const add=(id,pose,start,end)=>{
    if(events.some(e=>e.id===id&&e.end>start-.12&&e.start<end+.12))return false
    events.push({id,pose,start,end})
    return true
  }
  if(level>=1){
    const pose=choose(level===1?['dog','cat']:['dog','cat','run','run'],random)
    const length=pose==='run'?1.8:1.4
    const start=random()*(duration-length)
    add(pose==='run'||level===1?n-1:n-2,pose,start,start+length)
  }
  // Stagger the main distractions, then add independent, shorter ones.
  let t=0
  while(t<duration-.18){
    const pose=choose(poses,random)
    const span=pose==='blink'?.38+random()*.18:.8+random()*.55
    const offset=Math.floor(random()*n)
    for(let i=0;i<n;i++){
      if(add((offset+i)%n,pose,t,Math.min(t+span,duration)))break
    }
    t+=span*(.95-.04*level)
  }
  for(let i=0;i<Math.floor(n*(.36+level*.09));i++){
    const pose=choose(poses,random)
    const length=pose==='blink'?.35:.56+random()*.63
    const start=random()*(duration-length)
    add(Math.floor(random()*n),pose,start,start+length)
  }
  return {n,events,duration,period:duration+clear}
}

function expression(pose,phase){
  const pet=pose==='cat'||pose==='dog'
  // The pet only spoils the photo while it's actually in front of someone.
  const lift=Math.min(1,phase*5,(1-phase)*5)
  return {pose,phase,lift,miss:!pet||lift>.52}
}

export function frameAt(plan,time){
  const faces=Array(plan.n).fill(null)
  for(const {id,pose,start,end} of plan.events){
    if(time<start||time>=end)continue
    const phase=(time-start)/(end-start)
    faces[id]=expression(pose,phase)
  }
  return faces
}

// Store the pose data, not a PNG or its score. Reconstruct the score exactly
// as for a live shutter press, including pets partly inside the frame.
export function restoreFrame(data,level){
  if(!data||data.level!==level||!Array.isArray(data.faces)||data.faces.length!==sizes[level])return null
  const {w,h,time,reduced}=data
  if(![w,h].every(n=>Number.isInteger(n)&&n>0&&n<=16384)||!Number.isFinite(time)||time<0)return null
  const faces=[]
  for(const face of data.faces){
    if(face===null){faces.push(null);continue}
    if(!face||![...poses,'cat','dog','run'].includes(face.pose)||
       !Number.isFinite(face.phase)||face.phase<0||face.phase>1)return null
    faces.push(expression(face.pose,face.phase))
  }
  return {w,h,time,reduced:!!reduced,level,faces}
}

export function grade(faces){
  const misses=[]
  faces.forEach((f,id)=>{if(f?.miss)misses.push({id,pose:f.pose})})
  return {total:faces.length,smiles:faces.length-misses.length,misses,perfect:!misses.length}
}

// Only count a previous opening if it was actually shown. For the next one
// sample the same pose logic as the shutter, including partial pet occlusion.
export function shutterTiming(plan,elapsed,sincePerfect=Infinity){
  for(let tick=0;tick<=Math.ceil((plan.period-elapsed)*36);tick++){
    const ahead=tick/36
    if(ahead>sincePerfect)return -sincePerfect
    if(!frameAt(plan,elapsed+ahead).some(face=>face?.miss))return ahead
  }
  return null
}

export function caption(result){
  if(result.perfect)return result.total===30?'All 30! Frame this one.':'Picture perfect!'
  const reasons={
    yawn:'Someone needs a nap.',look:'Eyes over here!',tongue:'Very mature.',blink:'Who blinked?',
    sneeze:'Bless you!',pick:'Not the nose!',run:'Wait for me!',cat:'The cat stole the show.',dog:'Who invited the dog?'
  }
  const pet=result.misses.find(m=>['cat','dog'].includes(m.pose))
  if(pet)return reasons[pet.pose]
  if(result.misses.length>2)return 'Let’s try that again.'
  return reasons[result.misses[0].pose]
}

// Arrange the group for the available film area. Coordinates refer to the
// center of each face. Keep the youngest child front and center at every size.
export function positions(n,w,h){
  const margin=Math.min(h*.22,Math.max(62,h*.14))
  const area=h-margin
  let best=0,rows=1
  for(let r=1;r<=Math.ceil(n/2);r++){
    const cols=Math.ceil(n/r)
    const size=Math.min(w*.96/(cols*1.13+.05),area/(1.1*r+.67))
    if(size>best){rows=r;best=size}
  }
  const out=[]
  const gap=Math.min(best*(rows===1?1.16:1.06),w*.96/Math.ceil(n/rows))
  const top=Math.max(margin+(area-(rows-1)*best*1.1)*.47,h-best*(1.1*(rows-1)+1.32))
  for(let r=0;r<rows;r++){
    const count=Math.floor(n/rows)+(r<n%rows?1:0)
    const front=r===rows-1
    const middle=Math.floor(count/2)
    const row=[]
    for(let i=0;i<count;i++){
      const x=w*.5+(i-(count-1)/2)*gap
      const child=front&&i===middle
      const s=best*(child?.86:1)
      const y=top+r*best*1.1+(child?best*(rows===1?.32:.105):0)
      row.push({x,y,size:s,front})
    }
    if(front)row.push(row.splice(middle,1)[0])
    out.push(...row)
  }
  return out
}
