import {mount} from '../mini/shell.js'
import {rect,oval,circle,line,poly,label,gradient} from '../mini/art.js'
import {round,choose,tick,waiting,receipt,PAY,checkout} from './logic.js'
import {shopper,ink,paper,gold,red,mint} from './art.js'

const teal='#086d70',white='#fffdf3'
const {sin,cos,PI}=Math
const clamp=x=>Math.min(1,Math.max(0,x))

function shop(c,w,h,small){
  const top=small?56:77
  rect(c,0,0,w,h,gradient(c,0,0,0,h,'#117275','#72dfbc'))
  const cell=small?28:44
  for(let i=0;i*cell<w;i++)for(let j=1;j*cell<h;j++)if((i+j)%2)rect(c,i*cell,j*cell,cell,cell,'#ffffff1a')
  rect(c,0,0,w,top,'#2c8590')
  for(let i=0;i<w;i+=15)line(c,i,0,i-20,top,'#236a7d',3)
  const n=small?14:22
  for(let i=0;i<n;i++){
    const x=w/n*i
    oval(c,x+w/n/2,top+6,w/n/2,13,'#32254d60')
    oval(c,x+w/n/2,top,w/n/2,13,i%2?red:paper,ink,2)
    rect(c,x,top-22,w/n+.8,23,i%2?red:paper)
    rect(c,x,top-14,w/n+.8,6,i%2?'#f17766':'#fff')
  }
  line(c,0,top-22,w,top-22,ink,3)
}

function sign(c,w,small,s,t){
  const k=small?1:1.34
  c.save();c.translate(w/2,small?35:47);c.scale(k,k)
  rect(c,-160,-27,320,61,ink,null,0,19)
  rect(c,-160,-30,320,60,'#fe594f',ink,3,19)
  rect(c,-155,-25,310,50,null,'#ffa860',2,15)
  for(const d of [-1,1])for(let i=-1;i<=1;i++)circle(c,d*146,i*13,3.2,(Math.floor(t*2)+i)%2?paper:gold)
  const title=s.phase==='pick'?'CHECKOUT':s.phase==='done'?'THANK YOU!':s.phase==='pay'?'PAYING':s.locked?'LINE '+(s.lane+1):'SWITCH?'
  if(s.phase==='pick'||s.phase==='done'){
    label(c,title,0,3,36,ink)
    label(c,title,0,0,36,paper,'center',ink,2.5)
  }else{
    label(c,title,-41,1,30,paper,'center',ink,3)
    rect(c,51,-19,83,38,ink,null,0,11)
    label(c,Math.floor(s.time)+'s',92,1,26,gold)
  }
  c.restore()
}

function numberPlate(c,n,count,active,problem,paid,progress){
  const panel=problem?red:active?gold:'#305572'
  rect(c,-63,2,126,47,ink,null,0,12)
  rect(c,-63,-2,126,47,panel,ink,3,12)
  rect(c,-55,3,36,36,white,ink,2,9)
  label(c,n+1,-37,22,27,ink)
  rect(c,-13,3,69,36,'#142d48',null,0,8)
  if(paid||!count)label(c,paid?'PAID':active?'YOU':'OPEN',22,22,17,gold)
  else{
    circle(c,4,14,5,mint)
    rect(c,-4,21,16,8,mint,null,0,4)
    label(c,'×'+count,32,21,22,white)
  }
  if(progress!=null){
    rect(c,-58,41,116,6,ink,null,0,3)
    if(progress>0)rect(c,-58,41,116*progress,6,problem?'#ff9242':mint,null,0,3)
  }
}

function reaction(c,p,y,t){
  const bad=p.extra>9
  const color=bad?'#bc314c':'#087858'
  const age=t-p.scanned
  c.save();c.translate(0,y);c.rotate(bad?-.065:.05)
  const k=.8+.2*clamp(age*2)+.13*sin(Math.min(1,age/1.7)*PI)
  c.scale(k,k)
  rect(c,-63,-15,126,32,color,paper,3.5,13)
  label(c,p.event,0,1,20,white)
  c.restore()
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const f=(age*.115+i*.33)%1
    const x=side*(48+12*sin(f*PI)),a=y-40-f*(y-100)
    if(p.kind==='deals'){
      c.save();c.translate(x,a);c.rotate(side*f*3)
      rect(c,-10,-7,20,14,gold,ink,1.7,2)
      label(c,'%',0,0,12,ink)
      c.restore()
    }else if(p.kind==='milk')oval(c,x,a,4,6,white,'#87caeb',1.5,side*.4)
    else label(c,bad?'!':'+',x,a,17+9*sin(f*PI),bad?'#ff6551':gold,'center',ink,2.5)
  }
}

function register(c,y,t){
  c.save();c.translate(0,y)
  oval(c,0,35,50,8,'#19445337')
  // An empty till, still waiting for a last shopper.
  rect(c,-34,-28,68,49,'#9bc4c4',ink,3,7)
  rect(c,-27,-21,54,23,'#274460',ink,3,5)
  for(const d of [-1,1])oval(c,d*11,-11,3,t%3<.14?1:4,mint)
  line(c,-3,-9,0,-7,mint,2)
  line(c,0,-7,3,-9,mint,2)
  poly(c,[-34,7,34,7,43,22,-43,22],white,ink,3)
  rect(c,-43,22,86,12,'#9bc4c4',ink,3,5)
  for(let x=-24;x<=12;x+=12)line(c,x-3,15,x+2,15,'#546182',5)
  line(c,22,15,29,15,red,5)
  c.restore()
}

function ticket(c,y,time,caption,age){
  c.save()
  c.translate(0,y)
  const k=.7+.3*clamp(age*2.5)
  c.scale(k,k)
  rect(c,-55,-46,110,93,'#17283b40',null,0,4)
  rect(c,-55,-52,110,93,white,ink,2.6,4)
  label(c,caption,0,-33,17,ink)
  for(let x=-46;x<45;x+=8)line(c,x,-20,x+3,-20,'#8dd8c1',2)
  label(c,time+'s',0,2,31,teal)
  for(let x=-38;x<38;x+=4)line(c,x,22,x,32,ink,x%3===0?3:1)
  c.restore()
}

function customer(c,p,x,y,scale,t,mood='smile',angle=0){
  const phase=t*3+p.face*15
  c.save();c.translate(x,y)
  c.scale(scale,scale)
  oval(c,0,58,46,9,'#19445337')
  c.translate(0,2*sin(phase));c.rotate(angle+.025*sin(phase*.86))
  shopper(c,p.kind,p.face,mood==='smile'&&(t+p.face*.53)%3.9<.16?'blink':mood,t)
  c.restore()
}
const me={kind:'you',face:0}

mount(api=>{
  const {w,h,portrait:small}=api
  const cols=small?3:6,space=w/cols,roof=small?85:112,tall=small?295:473
  const centers=Array.from({length:6},(_,i)=>({x:space*(i%cols+.5),y:roof+(tall+11)*Math.floor(i/cols)}))
  let s,t,focus,over,delay
  function start(lanes){
    s=round(lanes);t=0;focus=-1;over=false;delay=0
    api.buttons()
    api.hint(small?'Tap the line you think will finish first.':'Pick the fastest line · Click or press 1–6')
    api.score('')
  }
  function select(i){
    const fresh=s.phase==='pick'
    if(!choose(s,i)){
      if(!s.locked&&s.phase==='wait'&&s.lane!==i&&s.time<2)
        api.hint('Joining the line… Tap again to switch.')
      return
    }
    focus=-1
    api.tone(fresh?410:310,.18,'triangle',.1,fresh?790:990)
    if(fresh){
      api.buttons('Stay')
      api.hint('Tap another line to switch once.')
    }else{
      api.buttons()
      api.hint('You switched! No going back.')
    }
  }
  function down(x,y){
    const i=centers.findIndex(p=>Math.abs(x-p.x)<space/2-2&&y>p.y-5&&y<p.y+tall+5)
    if(i!==-1)select(i)
  }
  function key(code,pressed){
    if(!pressed||s.locked||s.phase==='pay')return
    if(/^Digit[1-6]$/.test(code)){select(Number(code.slice(5))-1);return}
    if(code==='Enter'){select(focus<0?0:focus);return}
    const offset={ArrowRight:1,ArrowLeft:-1,ArrowUp:-cols,ArrowDown:cols}[code]
    if(offset)focus=focus<0?0:(focus+offset+6)%6
  }
  function action(){
    if(s.phase==='wait'&&!s.locked){
      s.locked=true
      api.tone(600,.14,'triangle',.08,900)
      api.hint('Sticking with line '+(s.lane+1)+'…')
      api.buttons()
    }
  }
  function end(){
    over=true
    const {saved,best,actual,stayed,fastest,score}=receipt(s)
    const heading=saved>0?'Saved '+saved+'s!':saved<0?'Oops! '+(-saved)+'s slower':actual===best?'Fastest checkout!':s.move?'It’s a tie!':'Wrong line again!'
    const whatIf=s.move?' Line '+(s.origin+1)+' would have taken '+stayed+'s.':''
    const comparison=actual===best?' Nobody beat you.':s.move&&stayed===best?' That was the fastest line.':' Fastest start: line '+(fastest+1)+' in '+best+'s.'
    const review={
      title:'All six lines · if you stayed from the start',
      rows:s.lanes.map((lane,i)=>{
        const seconds=checkout(lane)+PAY
        const label='Line '+(i+1)+(i===s.origin?' · Your start':'')+(seconds===best?' · Fastest':'')
        return {label,value:seconds+'s',highlight:seconds===best}
      })
    }
    api.hint('')
    api.end(heading,'Line '+(s.lane+1)+' took '+actual+'s.'+whatIf+comparison,score,{label:'Same shoppers',review,start:()=>start(s.lanes)})
  }
  function step(dt){
    t+=dt
    if(s.phase==='pick'||over)return
    if(s.phase==='done'){
      if((delay+=dt)>.95)end()
      return
    }
    const prev=s.time,phase=s.phase
    tick(s,dt)
    if(phase==='wait'&&s.phase==='pay'){
      api.buttons();api.hint('Your turn!')
      api.tone(920,.08,'sine',.08)
    }
    if(s.phase==='done'){
      api.hint('Paid in '+Math.round(s.time)+' seconds!')
      api.tone(650,.29,'triangle',.1,1300)
      return
    }
    for(const p of s.lanes[s.lane]){
      if(p.arrival>s.join)continue
      if(p.event&&prev<p.scanned&&s.time>=p.scanned){
        if(p.extra>9)api.tone(280,.36,'triangle',.125,85)
        else api.tone(1050,.1,'sine',.065)
      }
      if(prev<p.end&&s.time>=p.end)api.tone(830,.08,'sine',.07)
    }
  }

  function lane(c,i){
    const {x,y}=centers[i],mine=s.lane===i,here=mine&&s.time>=s.join
    const queue=waiting(s,i),front=queue[0],active=s.phase!=='pick'
    const event=front?.event&&s.time>=front.scanned,slow=event&&front.extra>9
    const onTill=mine&&(s.phase==='pay'||s.phase==='done')
    const price=onTill?(s.time-s.till)/PAY:front&&active?
      event?(s.time-front.scanned)/front.extra:(s.time-front.start)/front.scan:null
    c.save();c.translate(x,y)
    const half=space/2-5
    const edge=mine?gold:focus===i?white:ink
    rect(c,-half,5,2*half,tall,ink,null,0,16)
    rect(c,-half,0,2*half,tall,mine?'#ffec9c':'#dcf6ec',edge,mine||focus===i?5:2.6,16)
    const top=small?102:132
    const step=small?33:49
    for(let j=1;j<50;j++){
      const by=49+step*j
      if(by>tall-12)break
      line(c,-half+3,by,half-3,by,mine?'#efd27d':'#c1e6dd',2)
    }
    for(const side of [-1,1]){
      const col=side*(half-8)
      line(c,col,56,col,tall-22,mine?'#e3b13f':'#9edccf',4)
      for(let d=0;d<3;d++)line(c,col,60+10*d,col,63+10*d,white,3)
    }
    for(let j=0;j<2;j++){
      const yy=small?195+j*29:259+j*96
      for(const d of [-1,1]){
        const sx=small?j*51-26:0
        oval(c,sx+d*6,yy,4,7,'#23537426',null,0,.18*d)
        oval(c,sx+d*5,yy+11,3.2,3.2,'#23537426')
      }
    }
    numberPlate(c,i,queue.length,mine,slow,mine&&s.phase==='done',price)
    if(front){
      const alpha=front.start>0?clamp((s.time-front.start)/1.6):1
      const shake=slow?sin(t*22)*.05:0
      const mood=slow?(front.kind==='deals'?'smile':'shock'):active&&mine&&s.time>front.start+5?'angry':'smile'
      customer(c,front,0,top+(1-alpha)*35,(small?.86:1.12)*(.68+.32*alpha),t,mood,shake)
      if(event)reaction(c,front,small?137:191,s.time)
    }else if(onTill){
      customer(c,me,0,top,small?.87:1.12,t)
      if(s.phase==='done')ticket(c,small?225:302,s.till+PAY,'YOU PAID',delay*6)
    }else{
      register(c,top,t)
    }
    for(let j=1;j<queue.length;j++){
      const p=queue[j],pos=small?(queue.length===2?0:j===1?-26:26):0
      const cy=small?queue.length===2?199:j===1?190:210:j===1?264:361
      const k=small?queue.length===2?.63:.47:.76
      const fresh=p.arrival>0&&s.time-p.arrival<3
      customer(c,p,pos,cy,k*(fresh?.75+.25*(s.time-p.arrival)/3:1),t,fresh?'shock':'smile')
    }
    if(here&&!onTill){
      const spot=small?[0,218,264,266]:[0,278,364,431]
      const k=small?[0,.84,.47,.44]:[0,1,.78,.57]
      customer(c,me,0,spot[queue.length],k[queue.length],t,slow?'shock':s.time>=25?'angry':'smile')
    }else if(!mine&&!s.locked&&s.phase!=='pay'&&s.phase!=='done'){
      const b=tall-(small?28:33),color=active?teal:gold
      rect(c,-55,b-17,110,39,ink,null,0,18)
      rect(c,-55,b-20,110,37,color,ink,2.7,17)
      label(c,active?'Switch':'Join',0,b,23,active?paper:ink)
    }else if(s.origin===i&&s.move){
      const stayed=checkout(s.lanes[i])+PAY
      if(s.time>=stayed)ticket(c,small?222:320,stayed,'OLD LINE',s.time-stayed)
      else label(c,'Left line',0,tall-24,18,teal)
    }
    c.restore()
  }
  function draw(c){
    c.save();c.lineCap=c.lineJoin='round'
    shop(c,w,h,small)
    sign(c,w,small,s,t)
    for(let i=0;i<6;i++)lane(c,i)
    if(s.move&&s.time<s.join){
      const f=clamp((s.time-s.move)/(s.join-s.move))
      const a=centers[s.origin],b=centers[s.lane]
      customer(c,me,a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f+tall-34-45*sin(f*PI),.8,t,'shock',sin(f*PI*5)*.12)
    }
    if(s.phase==='done'){
      for(let i=0;i<54;i++){
        const u=delay-.014*(i%9)
        if(u<0)continue
        const x=centers[s.lane].x+sin(i*13)*w*.75*u
        const y=centers[s.lane].y+150+u*(740*u-400-i%7*72)
        c.save();c.translate(x,y);c.rotate(i+u*11)
        rect(c,-4,-8,8,16,[gold,red,mint,paper][i%4],ink,1.1,2);c.restore()
      }
    }
    c.restore()
  }
  return {reset:()=>start(),down,key,draw,step,action,staticFrame:()=>Math.floor(t*40)}
})
