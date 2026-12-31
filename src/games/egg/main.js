import {mount} from '../mini/shell.js'
import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'
import {fall,release,advance,floors,holdBand,ledge,following,timingOffset} from './rules.js'
const ink='#272641',cream='#fff8e4',red='#ee4b52',mint='#00be99'
function sky(c,w,h,t){
  rect(c,0,0,w,h,gradient(c,0,0,0,h,'#5cc8ff','#c6f4fc','#ffe3a7','#ffbf94'))
  circle(c,w*.72,h*.32,88,'#fff3bc88')
  circle(c,w*.72,h*.32,72,'#fff9cf')
  for(let i=0;i<6;i++){
    const x=((i*284+90+t*12)%1490)-90,y=88+(i*97)%200
    oval(c,x,y,84,16,'#f5fbff')
    circle(c,x-19,y-16,28,'#f5fbff')
    circle(c,x+16,y-8,22,'#f5fbff')
  }
  for(let i=0;i<3;i++){
    const x=w*.64+50*i+Math.sin(t*.71)*26,y=138+i%2*23
    const dy=7*Math.cos(4.5*t+i)
    line(c,x,y,x-12,y-dy,ink,3)
    line(c,x,y,x+12,y-dy,ink,3)
  }
  for(let i=0;i<w/47+1;i++){
    const y=h*.57+Math.sin(i*17)*53
    rect(c,i*47,y,48,h-y,'#7797b0')
    rect(c,i*47+9,y-11,24,12,'#7797b0')
    for(let j=0;j<6;j++)rect(c,i*47+7,y+j*21+9,31,8,'#c9dcdd')
  }
  for(let i=0;i<w/70;i++){
    const y=h*.71+Math.sin(i*10)*55
    rect(c,i*70,y,70,h-y,i%2?'#586d97':'#596682')
    for(let j=0;j<9;j++)for(let k=0;k<3;k++)
      rect(c,i*70+8+k*20,y+10+j*19,12,12,(i+j+k)%4?'#38486b':'#ffcd7d')
  }
}
function brickwork(c,w,h,t){
  const x=w/2
  c.save();c.translate(x,0)
  for(const d of [-1,1]){
    c.save();c.scale(d,1)
    const start=Math.min(275,x-60),y=d===-1?75:206
    rect(c,start,y,x-start+10,h-y,'#f9785e',ink,4)
    for(let i=0;i<22;i++){
      const by=y+i*33
      line(c,start+3,by,x,by,'#d95c57',3)
      for(let j=0;j<4;j++)line(c,start+20+j*66+i%2*32,by,start+20+j*66+i%2*32,by+32,'#d95c57',2)
    }
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      const wx=start+18+j*87,wy=y+32+i*116
      rect(c,wx,wy,60,80,'#ffdca7',ink,3,5)
      rect(c,wx+5,wy+6,50,66,'#43547b',ink,2)
      line(c,wx+6,wy+36,wx+54,wy+36,'#ffc591',4)
      line(c,wx+30,wy+8,wx+30,wy+69,'#ffc591',4)
      rect(c,wx-4,wy+76,68,12,'#ffcc84',ink,2,3)
    }
    rect(c,start-9,y-15,x-start+10,24,'#ffd79a',ink,4,5)
    if(d===1){
      line(c,start+54,y-15,start+54,y-120,ink,5)
      poly(c,[start+53,y-120,start-12,y-87+Math.sin(t*4)*6,start+53,y-74],red,ink)
      circle(c,start+54,y-121,5,'#f9d45b',ink,2)
    }
    c.restore()
  }
  c.restore()
}
function platform(c,w,y,side,ready){
  c.save();c.translate(w/2,y);if(side>0)c.scale(-1,1)
  const left=-Math.min(275,w/2-60)-7,end=-Math.abs(side)+(ready?37:-65)
  rect(c,left,0,end-left,17,'#d1e3eb',ink,4,5)
  poly(c,[left,19,left,47,Math.min(end,left+64),19],'#637593',ink)
  for(let i=left+8;i<end-8;i+=22)line(c,i,4,i+6,13,ink,4)
  c.restore()
}
function egg(c,x,y,t,mode,zoom,red='#ee4b52'){
  c.save();c.translate(x,y);c.scale(zoom,zoom)
  c.rotate(mode==='ready'?.09*Math.sin(t*2):mode==='safe'?-.12:.04*Math.sin(t*12))
  if(mode!=='ready'&&mode!=='safe'){
    path(c,'M-30 -32Q-77 -84 -50 -123Q-47 -78 -12 -66Z',red,ink,3)
    path(c,'M32 -30Q67 -65 50 -80Q51 -62 14 -50Z',red,ink,3)
  }
  path(c,'M-37 -33C-38 -54 -20 -94 0 -94S38 -55 37 -33Q36 0 0 0Q-36 0 -37 -33Z',
    gradient(c,-18,-75,22,-4,'#ffffff',cream,'#ffdc9c'),ink,4)
  path(c,'M-35 -26Q0 -17 35 -27Q34 -20 30 -15Q-2 -7 -31 -16Z',red,ink,2)
  if(mode==='ready')path(c,'M-31 -21Q-62 -47 -78 -25L-67 -21L-76 -10Q-49 -26 -31 -13Z',red,ink,2)
  for(const d of [-1,1]){
    oval(c,d*22,-39,7,4,'#ff9582')
    if(mode==='safe')path(c,d<0?'M-20 -47Q-15 -57 -10 -47':'M10 -47Q15 -57 20 -47',null,ink,3)
    else{
      oval(c,d*15,-49,6,9,ink)
      circle(c,d*15-1,-52,2.6,cream)
      if(mode!=='ready')line(c,d*21,-65,d*13,-61,ink,3)
    }
  }
  if(mode==='fall')oval(c,0,-36,5,7,ink)
  else path(c,'M-9 -38Q0 -24 9 -38Q0 -35 -9 -38','#fa705e',ink,2.6)
  c.restore()
}
function basket(c,x,y,h,holding){
  for(let d of [-1,1]){
    const sx=x+64*d
    line(c,sx,y+40,sx,h,ink,16)
    line(c,sx,y+40,sx,h,'#97bdcd',9)
    for(let i=0;i<7;i++){
      const sy=y+39+(h-y-45)*i/7,dy=(h-y-45)/7
      line(c,sx-18,sy,sx+18,sy+dy/2,ink,8)
      line(c,sx-18,sy,sx+18,sy+dy/2,'#cde8e3',4)
    }
  }
  rect(c,x-88,y+3,176,46,'#e36f36',ink,4,13)
  for(let i=0;i<6;i++)line(c,x-72+i*25,y+36,x-60+i*25,y+21,'#feac55',7)
  rect(c,x-112,y-4,224,27,holding?mint:'#ffda57',ink,4,13)
  for(let i=0;i<7;i++)line(c,x-92+i*28,y+16,x-83+i*28,y+3,cream,6)
  rect(c,x-108,h-12,216,22,'#36506f',ink,3,8)
}
function splat(c,x,y,dt){
  const a=Math.min(1,dt*4)
  c.save();c.translate(x,y)
  oval(c,0,-3,104*a,11,cream,ink)
  for(let i=0;i<14;i++){
    const angle=i*3.6,dx=Math.cos(angle)*140*a,dy=Math.sin(angle)*56*a-200*a*(1-a)
    circle(c,dx,dy,4+i%5,cream,ink,2)
  }
  for(const d of [-1,1]){
    c.save();c.scale(d,1);c.translate(72*a,-12-130*a*(1-a));c.rotate(.62*a)
    path(c,'M-22 0Q0 34 28 0L14 4L5 -7L-2 1L-10 -8Z','#fffdf4',ink)
    c.restore()
  }
  oval(c,0,-12,38*a,25,'#ffb31b',ink,3)
  oval(c,-17,-24,9,4,'#fff8a5')
  for(const d of [-1,1]){
    line(c,d*14-4,-18,d*14+4,-10,ink,2.5)
    line(c,d*14+4,-18,d*14-4,-10,ink,2.5)
  }
  oval(c,0,-7,4,5,ink)
  c.restore()
}
mount(api=>{
  const {w,h}=api,x=w/2
  let state,points,lives,held,time,settle,ended,streak,saved,countdown,gain,lastPress
  const lane=85
  const side=s=>s.pair?(s.slot?lane:-lane):0
  function update(){api.score(points+' pts')}
  function ready(s,auto=false){
    state=s;held=false;settle=0;ended=false
    countdown=auto?(s.slot ? .62 : 1.1):0
    api.hint(!auto?'Tap to drop. Hold as the egg enters green.':
      s.slot?'Lift your finger. Hold again for the blue egg!':
      s.pair?'Double drop! Catch red, then blue.':'Next egg incoming. Hold in green!')
    if(auto)api.buttons()
    else api.buttons('Drop')
    update()
  }
  function reset(){time=points=saved=streak=0;lives=3;lastPress=null;ready(fall())}
  function next(){
    if(ended){
      lastPress=state.pressY
      ready(fall(state.floor,state.slot))
    }
    if(state.phase==='ready'){
      if(countdown>0)return
      release(state)
      api.hint(state.pair&&!state.slot?'Hold for red, then lift your finger.':'Hold through the catch. Aim for the gold line!')
      api.buttons()
      api.tone(840,.21,'sine',.085,450)
    }
  }
  function result(){
    lastPress=null
    const ok=state.phase==='safe'
    if(ok){
      saved++;streak++
      gain=Math.ceil(state.quality/(state.pair?2:1))
      points+=gain
      api.tone(540,.2,'sine',.12,1000+streak*49)
    }else{
      lives--;streak=0;api.tone(225,.25,'triangle',.15,32)
    }
    update()
    api.hint(ok?(state.pair&&!state.slot?'Lift your finger. Blue drops next!':'Soft landing! Release for the next drop.'):state.phase==='early'?'Too early! You ran out of room.':
      released()?'Keep holding until the egg lands.':'Too late! Hold a little sooner.')
  }
  function released(){
    return state.phase==='late'&&!state.holding&&state.pressY!==null&&state.pressY<=holdBand(state.floor).end
  }
  return {reset,action:next,
    down(){
      if(state.phase==='fall')held=true
      else next()
    },
    up(){held=false},cancel(){held=false},
    key(k,down){if(k==='ArrowDown'&&state.phase==='fall')held=down},
    step(dt){
      time+=dt
      if(ended)return
      if(countdown>0){
        countdown-=dt
        if(countdown<=0)next()
        return
      }
      const old=state.phase
      advance(state,held,dt)
      if(['safe','early','late'].includes(state.phase)){
        if(old!==state.phase)result()
        settle+=dt
        if(settle>(state.pair&&!state.slot&&state.phase==='safe' ? .54 : .84)){
          ended=true
          const upcoming=following(state)
          if(!lives)api.end('Out of eggs!',saved+' saved. Catch the egg with a moving cushion.',points)
          else if(state.phase!=='safe')api.buttons('Try again')
          else if(!upcoming)api.end('Uncrackable!',saved+' saved! '+points+' out of '+floors*100+' landing points.',points)
          else ready(upcoming,true)
        }
      }
    },
    draw(c){
      sky(c,w,h,time)
      brickwork(c,w,h,time)
      const phase=state.phase,by=state.basket*h,ey=state.y*h
      const cx=x+side(state),zoom=api.portrait?1.03:.86
      const ok=phase==='safe',broken=phase==='late'||phase==='early'
      platform(c,w,ledge(state.floor,state.slot)*h,side(state),phase==='ready')
      if(state.pair&&!state.slot){
        const y=ledge(state.floor,1)*h
        platform(c,w,y,lane,true)
        egg(c,x+lane,y,time,'ready',zoom,'#24baff')
      }
      rect(c,x-194,13,388,45,cream,ink,3,18)
      label(c,(state.pair?'Pair ':'Drop ')+state.floor+' / '+floors,x-123,37,21,ink)
      label(c,streak+' streak',x+2,37,19,'#07775c')
      for(let i=0;i<3;i++){
        oval(c,x+96+i*31,36,10.5,14.5,i<lives?'#ffc23b':'#d2c3ad',ink,2)
        oval(c,x+94+i*31,32,3,4,cream)
      }
      const band=holdBand(state.floor),greenTop=h*band.start,greenBottom=h*band.end
      if(!settle&&phase!=='brake'){
        for(let y=ledge(state.floor,state.slot)+.043;y<band.start;y+=.034)circle(c,cx,h*y,3.8,'#ffffffcc','#16345b77',1.4)
        rect(c,cx-105,greenTop,210,greenBottom-greenTop,'#14d69e80',ink,2.4,13)
        for(let d of [-1,1])poly(c,[cx+99*d,greenTop+6,cx+99*d,greenBottom-6,cx+78*d,(greenTop+greenBottom)/2],cream,ink,2)
        const target=h*band.ideal
        line(c,cx-82,target,cx+82,target,ink,8)
        line(c,cx-82,target,cx+82,target,'#ffda45',4)
        if(phase==='ready')label(c,'HOLD HERE',cx,(greenTop+target)/2,21,ink,'center',cream,5)
      }
      basket(c,cx,by,h,held&&phase==='fall')
      if(broken)splat(c,cx,by,settle)
      else egg(c,cx,ey+(ok?Math.sin(settle*17)*9*Math.exp(-settle*4):0),time,phase,zoom,state.slot?'#24baff':red)
      if(countdown>0){
        const q=countdown/(state.slot ? .62 : 1.1)
        line(c,cx-42,ey+29,cx+42,ey+29,ink,11)
        line(c,cx-42*q,ey+29,cx+42*q,ey+29,'#ffda45',6)
      }
      if(state.pressY!==null||lastPress!==null){
        // Keep the player's input visible after impact so the next attempt
        // can be adjusted without judging the speed of the falling egg.
        const previous=state.pressY===null
        const rx=cx+(state.slot?-136:136),mark=(state.pressY??lastPress)*h
        line(c,rx,greenTop,rx,greenBottom,ink,16)
        line(c,rx,greenTop,rx,greenBottom,mint,10)
        line(c,rx-7,h*band.ideal,rx+7,h*band.ideal,'#ffda45',5)
        poly(c,[rx+12,mark,rx+30,mark-11,rx+30,mark+11],broken||previous?red:cream,ink,3)
        if(previous)label(c,'LAST',rx+34,mark-27,16,cream,'center',ink,4)
      }
      if(settle){
        const msg=ok?'Saved! +'+gain:phase==='early'?'Too soon!':released()?'Hold longer!':'Too late!'
        label(c,msg,cx,h*.42,state.pair?33:40,ok?'#adff91':'#ffcf50','center',ink,9)
        const gap=timingOffset(state)
        const feedback=gap===null?'No hold detected':released()?'Released before landing':
          Math.abs(gap)<=10?'Right on gold!':Math.abs(gap)+' ms '+(gap<0?'before':'after')+' gold'
        rect(c,cx-132,h*.42+28,264,36,ink,cream,2,18)
        label(c,feedback,cx,h*.42+46,19,cream)
      }
    }
  }
})
