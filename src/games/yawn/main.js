import {mount} from '../mini/shell.js'
import {makeRoom,cascade,maxYawns,roomCount,shifts,layout,seatAt,navigate} from './logic.js'
import {rect,label} from '../mini/art.js'
import {background,banner,route,occupant} from './scene.js'

const waveTime=.39
const clamp=n=>Math.min(1,Math.max(0,n))
const ease=x=>{const n=clamp(x);return n*n*(3-2*n)}

mount(api=>{
  const {w,h,portrait:small}=api,positions=layout(small)
  const backdrop=document.createElement('canvas')
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let room,previous,chain,result,selected,time,clock,sounded
  let variant=0,finished=false,tries,high
  function enter(index){
    if(!room||room.level!==index){tries=new Map();high=0}
    finished=false
    room=makeRoom(index,variant)
    time=clock=0;chain=result=null;selected=sounded=-1
    backdrop.width=0
    api.hint(tries.size?'Best '+high+'/'+room.total+' saved. Numbers show past starts.':room.hint)
    api.score((index+1)+'/'+roomCount)
    api.buttons()
  }
  function reset(){
    if(finished)variant=(variant+1)%shifts
    previous=0;room=null
    enter(0)
  }
  function start(id){
    if(chain)return
    const run=cascade(room,id)
    if(!run){
      if(room.seats[id]?.phone){
        api.hint('Too busy scrolling! Tap another face.')
        api.tone(165,.12,'triangle',.065,90)
      }
      return
    }
    chain=run;selected=-1
    api.hint('Here it comes…')
  }
  function action(i){
    if(!result)return
    if(i===1){enter(room.level);return}
    if(room.level<roomCount-1){
      previous+=high;enter(room.level+1);return
    }
    const score=previous+high
    finished=true
    api.end(score===maxYawns?'Lights out!':'End of shift',
      score+' of '+maxYawns+' caught a yawn in '+roomCount+' rooms. '+(score===maxYawns?'Even the boss is snoring.':'Can one tap per room put everyone to sleep?'),
      score,{label:'Retry last room',start:()=>enter(room.level)})
  }
  function key(code,pressed){
    if(!pressed)return
    if(result){if(code==='Enter')action(0);return}
    if(chain)return
    if(/^Digit[1-9]$/.test(code))start(Number(code.at(-1))-1)
    else if(code==='Enter')start(selected===-1?4:selected)
    else if(code.startsWith('Arrow')){
      selected=navigate(selected===-1?4:selected,code)
      api.hint('Arrows to move · Enter to yawn')
    }
  }
  function step(dt){
    time+=dt
    if(!chain||result)return
    clock+=dt
    const step=Math.floor(clock/waveTime)
    if(step!==sounded&&step<chain.waves.length){
      sounded=step
      const boss=chain.waves[step].some(i=>room.seats[i].boss)
      const pitch=boss?115:168+(step*31)%108
      api.tone(pitch,.33,'triangle',.09,pitch*1.58)
      api.tone(pitch*1.55,.49,'sine',.035,pitch*.71)
    }
    if(clock>=(chain.waves.length-1)*waveTime+1.72){
      result=chain
      tries.set(chain.waves[0][0],chain.count)
      high=Math.max(chain.count,high)
      const line=chain.perfect
        ?['Meeting adjourned!','Everyone missed their stop.','Nobody saw the ending.','Class dismissed!','Even the boss is snoring!'][room.level]
        :chain.count+' of '+room.total+' caught it. '+(high>chain.count?'Best '+high+' kept.':'Try a new seat.')
      api.hint(line)
      api.buttons(room.level===roomCount-1?'Results':'Next room','Retry')
      api.tone(chain.perfect?510:250,.24,'triangle',.08,chain.perfect?1150:118)
    }
  }
  function pose(seat){
    const at=chain?.depth[seat.id]??-1,age=at<0?-1:clock-at*waveTime
    const asleep=ease((age-1.02)/.47)
    const open=ease(age/.32)*(1-ease((age-1.01)/.34))
    const t=time+seat.id*2.75
    const blink=!reduced&&(t+seat.character*.32)%3.82<.13
    const bob=reduced?0:Math.sin(t*(asleep?2:2.6))*(1.4+asleep)
    const gaze=seat.watching
    const seen=chain?.rays.filter(r=>r.to===seat.id&&clock>=(r.step+1)*waveTime)
    const source=seen?.[0]?.from??(gaze.length?gaze[Math.floor((reduced?0:t)*.65)%gaze.length]:null)
    const lookX=source==null?0:Math.sign(positions[source].x-positions[seat.id].x)
    const lookY=seat.phone?1:source==null?0:Math.sign(positions[source].y-positions[seat.id].y)
    const holding=seat.need===2&&seen?.length===1&&age<0
    return {open,asleep,bob,lookX,lookY,blink,boss:seat.boss,holding}
  }
  function draw(c){
    if(backdrop.width!==c.canvas.width||backdrop.height!==c.canvas.height){
      backdrop.width=c.canvas.width;backdrop.height=c.canvas.height
      const bg=backdrop.getContext('2d')
      bg.scale(backdrop.width/w,backdrop.height/h)
      bg.lineCap=bg.lineJoin='round'
      background(bg,w,h,room,small)
    }
    c.drawImage(backdrop,0,0,w,h)
    banner(c,w,small,room,result)
    for(const [a,b] of room.screens)route(c,positions[a],positions[b],small,'block',time,reduced)
    for(const seat of room.seats){
      occupant(c,room,seat,positions[seat.id],pose(seat),reduced?0:time,selected===seat.id)
    }
    for(const seat of room.seats)for(const to of seat.followers){
      const ray=chain?.rays.find(r=>r.from===seat.id&&r.to===to)
      let phase=chain?'off':'idle'
      if(ray){
        const progress=(clock-ray.step*waveTime)/waveTime
        if(progress>=.14)phase=reduced?1:clamp((progress-.14)/.86)
      }
      route(c,positions[seat.id],positions[to],small,phase,time,reduced)
    }
    if(!chain)for(const [id,n] of tries){
      const {x,y}=positions[id]
      rect(c,x+10,y-61,45,32,n===high?'#ffdf65':'#fff8e4','#231d45',3,14)
      label(c,n,x+32,y-44,21,'#241d45')
    }
  }
  return {reset,draw,step,key,action,accepts:k=>/^(Arrow|Enter|Digit[1-9])/.test(k),
    down(x,y){start(seatAt(positions,x,y))},
    staticFrame(){return [room.level,selected,chain?1:0,result?1:0,Math.floor(time*(chain&&!result?40:18))].join('/')}
  }
})
