import {mount} from '../mini/shell.js'
import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'
import {locks,angle,root,styles,wanted,grow,trim,match,reaction} from './logic.js'

const ink='#302039',paper='#fff7d9'
const colors=[
  ['#562536','#963f38','#e47345','#ffbf83','#ff947c'],
  ['#292440','#4b365a','#86668e','#ba6849','#ed7b67'],
  ['#a6362c','#d95c2d','#ffbb58','#ffd49e','#fb937a'],
  ['#442531','#6d3531','#b9613e','#f0a472','#ff7d68']
]
const contour=(c,hair,portion,fill,edge,w)=>{
  const p=new Path2D()
  for(let i=0;i<locks;i++){
    const a=angle(i),d=(hair[i]-root(a))*portion+root(a)
    p.lineTo(Math.cos(a)*d,-Math.sin(a)*d)
  }
  for(let i=locks-1;i>=0;i--){
    const a=angle(i),r=root(a)-4
    p.lineTo(Math.cos(a)*r,-Math.sin(a)*r)
  }
  p.closePath()
  path(c,p,fill,edge,w)
}
function face(c,hair,palette,mood='smile',look=0){
  const [base,mid,light,skin,rose]=palette
  // Ears, tapered cheeks and fade.
  for(const side of [-1,1]){
    oval(c,98*side,40,21,26,skin,ink,4)
    oval(c,103*side,39,8,13,rose)
  }
  path(c,'M-98 17 Q-105-111 0-111 Q105-111 98 17 C110 109 54 142 0 142 C-54 142-110 109-98 17Z',skin,ink,4)
  path(c,'M-94 58Q-79 137 2 140Q77 135 94 58Q78 118 4 125Q-66 121-94 58Z','#822e361f')
  oval(c,-30,-69,26,8,'#fff5d476',null,0,-.25)
  for(let i=0;i<locks;i+=2){
    const a=angle(i)
    for(const dr of [5,12])circle(c,Math.cos(a)*(root(a)-dr),-Math.sin(a)*(root(a)-dr),1.8,'#66303155')
  }
  contour(c,hair,1,base,ink,5)
  contour(c,hair,.88,mid,null,0)
  for(let i=1;i<locks-1;i+=2){
    const a=angle(i),x=Math.cos(a),y=-Math.sin(a),d=hair[i]-root(a)
    if(d<9)continue
    c.save()
    c.translate(x*root(a),y*root(a));c.rotate(-a)
    oval(c,d*.8,0,Math.min(16,d*.23),3.8,i%6===1?light:base,null,0,-.1)
    line(c,2,-3,d*.4,1,base,2)
    c.restore()
  }
  // Expressive brow and eye movement follows the clippers.
  const scared=['oops','ah','panic','worry'].includes(mood)
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    oval(c,66,56,18,9,rose)
    if(mood==='delight'){
      path(c,'M24 32Q41 -4 62 32',null,ink,6)
      poly(c,[69,-14,73,-2,85,2,73,6,69,18,65,6,53,2,65,-2],'#fff064',ink,2)
    }else if(mood==='sneeze'||mood==='blink'){
      path(c,'M61 15L31 29L60 41',null,ink,6)
    }else{
      oval(c,43,26,scared?21:18,scared?25:21,paper,ink,4)
      const x=40+s*look*7
      oval(c,x,24,mood==='panic'?4:scared?7:10,mood==='panic'?5:scared?10:14,ink)
      circle(c,x-3,19,3.2,'#fff')
      if(mood==='panic'||(mood==='worry'&&s===1))
        path(c,'M77 -24 C74 -10 59 -1 67 9 Q78 20 85 8 Q89 0 77 -24Z','#97f5ff',ink,2.8)
    }
    path(c,scared?'M21-12 Q43-29 65-13':'M21 0 Q38-14 66-8',null,base,8)
    c.restore()
  }
  if(mood==='panic'){
    path(c,'M-33 113Q-30 84 0 84Q30 84 33 113Q4 126-33 113Z','#672036',ink,4)
    path(c,'M-21 94Q0 88 21 94L21 99Q-3 96-21 99Z',paper)
    oval(c,0,111,16,5,'#f3746d')
  }else if(mood==='worry'){
    path(c,'M-27 103L-17 98L-9 104L0 97L9 104L17 98L27 103',null,ink,5)
  }else if(mood==='sneeze'||mood==='ah'||mood==='oops'){
    oval(c,0,97,17,19,'#641e36',ink,4)
    oval(c,1,106,11,6,'#f46464')
  }else{
    path(c,'M-35 85Q0 96 35 85Q27 113 0 113Q-27 113-35 85Z','#68283c',ink,4)
    path(c,'M-29 89Q0 97 29 89L22 97Q0 101-22 97Z',paper)
    oval(c,0,106,15,4,'#f87575')
  }
  path(c,'M0 63C-19 50-36 77-59 64Q-47 92-4 77L0 73L4 77Q47 92 59 64C36 77 19 50 0 63Z',mid,ink,4)
  path(c,'M-5 38Q-26 67 5 64Q17 64 20 58',skin,ink,3.5)
  oval(c,-3,55,8,4,rose)
  if(mood==='sneeze')for(const i of [-1,1])for(const j of [0,1])
    oval(c,i*(68+j*24),116-j*10,5,13,'#93ecff',ink,2,-i*.92)
}
function bust(c,x,y,k,palette){
  c.save();c.translate(x,y);c.scale(k,k)
  path(c,'M-227 480L-214 251Q-208 155-51 147V99H51V147Q208 155 214 251L227 480Z','#29466a',ink,5)
  for(let i=-4;i<=4;i++)line(c,i*29,175+Math.abs(i)*6,i*46,370,'#54729a',10)
  path(c,'M-71 146Q0 207 71 146L60 127H-60Z',paper,ink,4)
  rect(c,-46,94,92,62,palette[3],ink,4,23)
  path(c,'M-5 185L-35 168Q-54 164-45 200L-9 195H9L45 200Q54 164 35 168L5 185Z','#ee5546',ink,4)
  circle(c,0,188,12,'#ff8265',ink,3)
  c.restore()
}
function shop(c,w,h,time){
  c.fillStyle=gradient(c,0,0,0,h,'#1c737b','#3cb5a4')
  c.fillRect(0,0,w,h)
  for(let x=0;x<=w;x+=34)line(c,x,0,x,h,'#80dec538',15)
  const m=w>500?250:34
  rect(c,m-20,31,w-m*2+40+(w>500?176:0),h-128,'#bb6043',ink,5,60)
  rect(c,m-12,39,w-m*2+24+(w>500?176:0),h-144,'#ffd374',ink,4,54)
  rect(c,m,51,w-m*2+(w>500?176:0),h-168,gradient(c,0,0,0,h,'#67d5e1','#d8f6e6'),ink,4,44)
  for(const i of [0,1]){
    const x=m+32+i*55
    poly(c,[x,193,x+70,64,x+103,64,x,255],'#ffffff44')
  }
  for(const i of [-1,1]){
    const x=i===1?w-34:33
    const y=w>500?96:182
    rect(c,x-23,y-18,46,229,'#ffcd60',ink,4,16)
    rect(c,x-20,y,40,194,paper,ink,3,6)
    c.save();c.beginPath();c.rect(x-18,y+2,36,190);c.clip()
    for(let j=-2;j<5;j++){
      const t=y+j*58+(time*22)%58
      line(c,x-33,t,x+33,t-40,'#e64e50',16)
      line(c,x-33,t+29,x+33,t-11,'#2373b5',15)
    }
    line(c,x-8,y,x-8,y+194,'#ffffff7a',7)
    c.restore()
    rect(c,x-24,y-6,48,10,'#e0faff',ink,3,4)
    rect(c,x-24,y+189,48,10,'#e0faff',ink,3,4)
  }
  rect(c,-5,h-116,w+10,160,'#683849',ink,5)
  rect(c,-5,h-119,w+10,25,'#db8e55',ink,4)
  for(let i=0;i<3;i++){
    const x=(w>500?95:63)+i*43,y=h-119
    rect(c,x-7,y-78+i*7,14,37,'#ba8377',ink,3,4)
    rect(c,x-13,y-84+i*7,26,15,'#e8d4a5',ink,3,3)
    rect(c,x-18,y-60+i*7,36,60-i*7,['#6ac7eb','#ffd451','#f07864'][i],ink,3,8)
    rect(c,x-13,y-31,26,21,paper,null,0,4)
  }
}
function example(c,x,y,k,hair,colors,title,detail,mood='smile'){
  c.save();c.translate(x,y);c.scale(k,k)
  rect(c,-128,-160,256,320,'#22203655',null,0,16)
  rect(c,-132,-166,256,320,paper,ink,4,16)
  rect(c,-118,-114,228,213,'#afe3de',ink,3,10)
  c.save();c.translate(-4,-4);c.scale(.55,.55);face(c,hair,colors,mood);c.restore()
  label(c,title,-4,-138,23,ink)
  label(c,detail,-4,125,25,ink)
  c.restore()
}
function clippers(c,x,y,k,on,detail){
  c.save();c.translate(x,y);c.scale(k,k);c.rotate(-.28)
  if(detail)c.scale(.52,.85)
  rect(c,-21,0,42,100,'#fc614b',ink,4,19)
  rect(c,-15,11,12,61,'#ffc299',null,0,7)
  rect(c,-23,1,46,17,'#6492ac',ink,3,4)
  for(let i=-3;i<=3;i++)line(c,i*6,7,i*6,-6,paper,3)
  circle(c,3,38,7,on?'#acfc64':'#ffe9a3',ink,2)
  if(on)for(const s of [-1,1])for(const i of [0,1])
    line(c,s*28,i*12,s*37,i*13-6,'#fff5b6',4)
  c.restore()
}

mount(api=>{
  const {w,h,portrait:small}=api
  const k=small?1:1.23,cx=small?240:532,cy=small?424:302
  let style,palette,target,hair,drag,cursor,t,actionTime,flinch,score,finished,parts,buzz,head,before,undo
  let mood,speech,until,original,compare,detail
  function tools(){
    api.buttons('Done',...(undo.length?['Undo']:[]),detail?'Wide blade':'Fine blade')
    api.hint(detail?'Use the narrow blade around ears and edges.':'Drag the blade to match the photo. Mind the sneezes!')
  }
  const comments={worry:'Easy!',panic:'MY HAIR!',delight:'Love it!'}
  function react(){
    const next=reaction(hair,target)
    if(mood===next)return
    mood=next;speech=comments[mood];until=t+1.25
    if(mood==='panic')api.tone(570,.28,'triangle',.08,146)
    if(mood==='delight')api.tone(530,.13,'sine',.07,924)
  }
  function reset(retry=false){
    if(!retry){
      style=(style===undefined?Math.floor(Math.random()*styles.length):(style+1)%styles.length)
      palette=colors[Math.floor(Math.random()*colors.length)]
    }
    before=null;undo=[];detail=false
    hair=grow();target=hair.map((_,i)=>wanted(angle(i),style))
    original=hair.slice();compare=false;mood='smile';until=0;speech=''
    t=buzz=score=0;flinch=false;finished=false;drag=false;parts=[];cursor=null
    actionTime=4+Math.random()*2;head={x:cx,y:cy,a:0}
    api.score('');tools()
  }
  function cut(x,y){
    const u=(x-head.x)/k,v=(y-head.y)/k,cs=Math.cos(head.a),sn=Math.sin(head.a)
    const pieces=trim(hair,u*cs+v*sn,v*cs-u*sn,detail?8:17)
    if(pieces.length&&buzz<=0){
      buzz=.065
      api.tone(104+Math.random()*18,.06,'sawtooth',.024,84)
    }
    for(const p of pieces){
      if(p.n<1||parts.length>105)continue
      parts.push({x:head.x+(cs*p.x-sn*p.y)*k,y:head.y+(sn*p.x+cs*p.y)*k,vx:Math.random()*230-115,vy:Math.random()*-180,a:Math.random()*6,l:Math.min(28,p.n)})
    }
  }
  function move(x,y){
    if(!drag||finished)return
    const n=Math.max(1,Math.ceil(Math.hypot(x-cursor.x,y-cursor.y)/(detail?3:7)))
    for(let i=1;i<=n;i++)cut(cursor.x+(x-cursor.x)*i/n,cursor.y+(y-cursor.y)*i/n)
    react()
    cursor={x,y}
  }
  function lift(cancel=false){
    if(!drag)return
    drag=false
    if(cancel){hair=before;parts=[];mood=reaction(hair,target);until=0}
    else if(hair.some((d,i)=>d<before[i])){
      // A sneeze can ruin several short strokes. Empty taps cost nothing.
      undo.push(before)
      if(undo.length>32)undo.shift()
      tools()
    }
    before=null
  }
  function step(dt){
    if(finished)return
    t+=dt;buzz-=dt;actionTime-=dt
    if(actionTime<-.61)actionTime=4+Math.random()*3
    flinch=actionTime<0
    const kick=flinch?Math.sin(-actionTime/.61*Math.PI):0
    head.x=cx+Math.sin(t*1.8)*6+kick*30
    head.y=cy+Math.cos(t*2.1)*3+kick*30
    head.a=Math.sin(t*1.4)*.044+kick*.32
    if(drag){cut(cursor.x,cursor.y);react()}
    for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=640*dt;p.a+=dt*5}
    parts=parts.filter(p=>p.y<h+24)
  }
  function draw(c){
    c.save();c.lineJoin=c.lineCap='round'
    shop(c,w,h,t)
    if(finished){
      rect(c,0,0,w,h,'#142039b8')
      const q=small?.89:1.35
      const x=w/2,y=h*.5
      if(compare)example(c,x-(small?115:192),y,q,original,palette,'Before','Uncut')
      else example(c,x-(small?115:192),y,q,target,palette,'Requested',styles[style])
      const missed=hair.reduce((n,d,i)=>n+Math.max(0,d-target[i]-4),0)
      const lost=hair.reduce((n,d,i)=>n+Math.max(0,target[i]-d-4),0)
      example(c,x+(small?115:192),y,q,hair,palette,'Your cut',score>=90?'Looking sharp':missed>lost?'Still shaggy':'A little short',score>=90?'delight':score>=72?'smile':mood==='panic'?'panic':'oops')
      label(c,score>=90?'Fresh cut!':score>=72?'That’ll do!':'Is there a hat?',x,small?122:46,small?36:46,paper,'center',ink,8)
      label(c,score+'% match',x,small?h-124:h-50,40,'#ffde54','center',ink,8)
      c.restore();return
    }
    if(small){
      example(c,93,108,.61,target,palette,'Requested',styles[style])
      label(c,'Just a Trim',324,86,40,'#ffdc5b','center',ink,7)
      label(c,styles[style],324,131,25,paper,'center',ink,5)
    }else example(c,144,280,.91,target,palette,'Requested',styles[style])
    bust(c,cx,cy,k,palette)
    c.save();c.translate(head.x,head.y);c.scale(k,k);c.rotate(head.a)
    const expression=flinch?'sneeze':actionTime<1?'ah':(t%3.6>3.42?'blink':mood)
    face(c,hair,palette,expression,drag?Math.sign(cursor.x-head.x):0)
    c.restore()
    if(actionTime<1||(speech&&t<until)){
      const text=flinch?'CHOO!':actionTime<1?'Ah…':speech
      const x=small?386:794,y=small?202:124
      path(c,'M'+(x-21)+' '+(y+19)+'l-34 28l7 -30',paper,ink,4)
      rect(c,x-80,y-27,160,54,paper,ink,4,20)
      label(c,text,x,y,27,text===comments.delight?'#127068':'#ba2939')
    }
    for(const p of parts)oval(c,p.x,p.y,3,p.l,palette[0],null,0,p.a)
    if(drag){
      circle(c,cursor.x,cursor.y,(detail?8:17)*k,'#ffed992f',paper,2)
      clippers(c,cursor.x,cursor.y,k,true,detail)
    }
    else if(!parts.length)clippers(c,small?w-76:154,h-152,1.16,false,detail)
    c.restore()
  }
  return {reset,step,draw,staticFrame:()=>finished?(compare?'before':'target'):null,
    down(x,y){if(!finished){before=hair.slice();drag=true;cursor={x,y};cut(x,y)}},
    move,up(x,y){move(x,y);lift()},cancel(){lift(true)},
    action(i){
      if(drag)return
      if(finished){
        if(i===2){
          compare=!compare
          api.buttons('Next client','Retry',compare?'Target':'Before')
        }else reset(i===1)
        return
      }
      if(i===1&&undo.length){
        hair=undo.pop();parts=[];mood=reaction(hair,target);until=0
        tools();api.tone(230,.18,'triangle',.09,720)
        return
      }
      if(i!==0){
        detail=!detail;tools();api.tone(detail?680:410,.07,'triangle',.06)
        return
      }
      finished=true;drag=false;score=match(hair,style)
      api.score(score+'%');api.hint(score>=85?'They’re leaving a tip!':'The hair will grow back. Eventually.')
      api.buttons('Next client','Retry','Before');api.tone(score>=85?550:250,.34,'triangle',.12,score>=85?1050:96)
    }
  }
})
