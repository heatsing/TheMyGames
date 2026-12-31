// Seat numbers run left to right, starting at the top. Each pair is
// [person being watched, person watching]. Gold arrows show that direction.
const rooms=[
  {
    name:'Monday meeting',theme:'office',boss:1,
    hint:'Tap one face. Yawns follow the arrows.',
    looks:[[4,3],[4,5],[3,0],[3,6],[6,7],[7,8],[5,2],[5,8],[0,1],[2,1]]
  },
  {
    name:'Last train',theme:'train',phone:1,
    hint:'Phone users miss the show. Skip them.',
    looks:[[0,3],[3,6],[6,7],[7,8],[8,5],[5,2],[3,4],[7,4],[4,5],[1,2],[0,1],[4,1]]
  },
  {
    name:'Movie night',theme:'cinema',resist:[4],
    hint:'A ×2 face needs to see two yawns.',
    looks:[[8,5],[5,2],[8,7],[7,6],[7,4],[5,4],[4,3],[4,1],[1,0],[3,0],[2,1]]
  },
  {
    name:'Night class',theme:'class',phone:6,resist:[5],screens:[[3,4],[1,4]],
    hint:'Screens block a yawn. Watch the ×2.',
    looks:[[4,5],[4,7],[7,8],[8,5],[5,2],[2,1],[1,0],[0,3],[1,4],[4,3],[3,6]]
  },
  {
    name:'Overtime',theme:'office',boss:4,resist:[4,5,7],
    hint:'Three ×2 faces. One last yawn.',
    looks:[[0,1],[1,2],[2,5],[5,8],[8,7],[7,6],[6,3],[3,0],[1,4],[3,4],[4,5],[4,7]]
  }
]

// A second shift changes who is distracted and which routes feed the
// more stubborn yawners. Same-room retries always keep the same graph.
const remix=[
  {
    boss:0,
    looks:[[5,2],[2,1],[1,0],[5,4],[4,3],[3,0],[3,6],[5,8],[8,7],[7,6],[7,4]]
  },
  {
    phone:4,
    looks:[[1,0],[0,3],[3,6],[6,7],[1,2],[2,5],[5,8],[8,7]]
  },
  {
    resist:[2,8],
    looks:[[0,1],[1,2],[1,4],[4,5],[5,2],[0,3],[3,6],[6,7],[7,8],[5,8],[3,4],[4,7]]
  },
  {
    phone:8,resist:[3],screens:[[1,4],[4,7]],
    looks:[[2,1],[1,0],[0,3],[2,5],[5,4],[4,3],[3,6],[6,7],[4,7],[1,4]]
  },
  {
    resist:[0,5,7],
    looks:[[4,3],[4,1],[4,5],[7,4],[3,0],[1,0],[3,6],[1,2],[2,5],[5,8],[8,7],[6,7]]
  }
]

export const roomCount=rooms.length
export const shifts=8
export const maxYawns=rooms.reduce((s,r)=>s+9-Number(r.phone!=null),0)

export function makeRoom(level,variant=0){
  const source=variant%2?{...rooms[level],...remix[level]}:rooms[level]
  const flip=!!(variant&2),turn=!!(variant&4)
  const map=i=>{
    if(i==null)return null
    const x=i%3,y=Math.floor(i/3)
    return (turn?2-y:y)*3+(flip?2-x:x)
  }
  const screens=(source.screens||[]).map(pair=>pair.map(map))
  const seats=Array.from({length:9},(_,i)=>({
    id:i,character:(i+level*4+variant)%9,
    phone:i===map(source.phone),boss:i===map(source.boss),
    need:(source.resist||[]).map(map).includes(i)?2:1,
    watching:[],followers:[]
  }))
  const monitor=seats.find(s=>s.boss)
  if(monitor){
    const swap=seats.find(s=>s.character===4)
    swap.character=monitor.character;monitor.character=4
  }
  for(const [start,end] of source.looks){
    const a=map(start),b=map(end)
    if(seats[a].phone||seats[b].phone||screens.some(pair=>pair.includes(a)&&pair.includes(b)))continue
    seats[b].watching.push(a)
    seats[a].followers.push(b)
  }
  return {level,name:source.name,theme:source.theme,hint:source.hint,seats,screens,
    total:seats.filter(s=>!s.phone).length}
}

// Compute waves up front. Animation speed and dropped frames cannot change
// the result. A resistant person counts distinct sightings even on one wave.
export function cascade(room,start){
  const {seats}=room
  if(!Number.isInteger(start)||!seats[start]||seats[start].phone)return null
  const depth=seats.map(()=>-1),seen=seats.map(()=>0),waves=[[start]],rays=[]
  depth[start]=0
  let count=1
  for(let step=0;step<waves.length;step++){
    const next=[]
    for(const from of waves[step])for(const to of seats[from].followers){
      if(depth[to]!==-1&&depth[to]<=step)continue
      rays.push({from,to,step})
      if(++seen[to]===seats[to].need){
        depth[to]=step+1;next.push(to);count++
      }
    }
    if(next.length)waves.push(next)
  }
  return {depth,waves,rays,count,perfect:count===room.total}
}

// The same graph fits on portrait and landscape screens.
export function layout(portrait){
  const dx=portrait?156:252,dy=portrait?197:174
  const cx=portrait?240:450,cy=portrait?364:317
  const scale=portrait?.89:.87
  return Array.from({length:9},(_,i)=>({x:cx+(i%3-1)*dx,y:cy+(Math.floor(i/3)-1)*dy,scale}))
}
export function seatAt(positions,x,y){
  return positions.findIndex(p=>Math.abs(x-p.x)<=p.scale*76&&y-p.y>=-p.scale*78&&y-p.y<=p.scale*92)
}
export function navigate(index,code){
  const row=Math.floor(index/3),col=index%3
  if(code==='ArrowUp')return ((row+2)%3)*3+col
  if(code==='ArrowDown')return ((row+1)%3)*3+col
  if(code==='ArrowLeft')return row*3+(col+2)%3
  if(code==='ArrowRight')return row*3+(col+1)%3
  return index
}
