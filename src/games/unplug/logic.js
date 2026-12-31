// Every crossing is a swap of two adjacent lanes. Disjoint swaps may share a row.
// A cord's route records its actual lane all the way from device to socket.
export const devices=['Lamp','Monitor','Fan','Radio','Toaster']
const rows=[2,3,3,4,4,5]
export const rounds=rows.length
export function puzzle(round,random=Math.random){
  const count=3+Math.floor(round/2)
  const items=devices.slice(0,count)
  if(round){
    for(let i=count-1;i>0;i--){
      const j=Math.floor(random()*(i+1))
      ;[items[i],items[j]]=[items[j],items[i]]
    }
  }
  const routes=items.map((_,i)=>[i]),sockets=items.map((_,i)=>i)
  const start=random()<.5?0:1
  for(let row=0;row<rows[round];row++){
    const first=(row+start)%2
    for(let i=first;i<count-1;i+=2){
      // Keep at least one crossing per row. The outside pair can occasionally rest.
      if(i!==first&&random()<.2)continue
      ;[sockets[i],sockets[i+1]]=[sockets[i+1],sockets[i]]
    }
    sockets.forEach((device,i)=>routes[device].push(i))
  }
  const candidates=routes.map((path,i)=>({i,crosses:path.slice(1).filter((p,j)=>p!==path[j]).length}))
    .filter(d=>d.crosses>=Math.min(2+Math.floor(round/3),rows[round]-1))
  const target=candidates[Math.floor(random()*candidates.length)].i
  return {items,routes,sockets,target,phase:random()*6.28}
}
export class Shift{
  constructor(random=Math.random){
    this.random=random
    this.round=0;this.misses=0
    this.board=puzzle(0,random)
    this.ruledOut=new Set()
    this.state='playing'
  }
  nextPlug(from,direction){
    const count=this.board.sockets.length
    let i=from<0&&direction<0?0:from
    do i=(i+direction+count)%count
    while(this.ruledOut.has(i))
    return i
  }
  pull(socket){
    if(this.state!=='playing'||!Number.isInteger(socket)||socket<0||socket>=this.board.items.length||this.ruledOut.has(socket))return
    this.selected=this.board.sockets[socket]
    const correct=this.selected===this.board.target
    if(!correct){this.misses++;this.ruledOut.add(socket)}
    this.state=correct?'correct':'wrong'
    return this.state
  }
  settle(){
    if(this.state==='correct'){
      if(this.round+1===rounds){this.state='won';return}
      this.board=puzzle(++this.round,this.random)
      this.ruledOut.clear()
    }else if(this.state==='wrong'){
      if(this.misses>=3){this.state='tripped';return}
    }else return
    this.state='playing'
  }
  get solved(){return this.round+Number(this.state==='won')}
}
