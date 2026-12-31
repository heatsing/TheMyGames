import {mount} from '../mini/shell.js'
import {rect,label,circle,line} from '../mini/art.js'
import {split,outline,foodNames} from './logic.js'
import {table,food} from './art.js'

mount(api=>{
  const {w,h,portrait}=api,ink='#572a2c',paper='#fff8df'
  let r
  const centerY=h*.515
  let deck,round,total,id,cx,cy,turn,poly,from,to,cut,last,age,shake,crumbs,roundBest
  let best=0,rows
  try{best=Number(localStorage.getItem('tmg-half-precision'))||0}catch{}
  function next(){
    round++;id=deck[round-1]
    poly=outline(id)
    r=id===2||id===3?(portrait?141:151):(portrait?163:166)
    turn=(Math.random()-.5)*.57
    cx=w/2+(Math.random()-.5)*r*.25
    cy=centerY+(Math.random()-.5)*r*.18
    age=0;shake=0;roundBest=0;from=to=cut=last=null;crumbs=[]
    api.score(round+' / 6')
    api.hint('Swipe straight through the food. Aim for exactly 50 / 50.')
    api.buttons()
  }
  function reset(){
    deck=[0,1,2,3,4,5]
    for(let i=5;i>1;i--){
      const j=1+Math.floor(Math.random()*i)
      ;[deck[i],deck[j]]=[deck[j],deck[i]]
    }
    rows=[];total=round=0;next()
  }
  function local([x,y]){
    const dx=(x-cx)/r,dy=(y-cy)/r
    return [dx*Math.cos(turn)+dy*Math.sin(turn),dy*Math.cos(turn)-dx*Math.sin(turn)]
  }
  function attempt(x,y){
    if(!from||cut)return
    const a=local(from),b=local([x,y])
    cut=split(poly,a,b)
    from=to=null
    if(!cut){
      api.hint('Missed! Start on one side and drag to the other.')
      shake=.3;api.tone(195,.14,'triangle',.07,106);return
    }
    age=0
    roundBest=Math.max(roundBest,cut.score)
    if(cut.score>best){
      best=cut.score
      try{localStorage.setItem('tmg-half-precision',String(best))}catch{}
    }
    api.tone(1720,.085,'triangle',.061,150)
    api.score(cut.score.toFixed(2)+'%')
    const gain=last?Math.round((cut.score-last.score)*100):0
    const comparison=gain===0?'Just as close as before.':(gain>0?'Closer! +':'Further away. −')+(Math.abs(gain)/100).toFixed(2)+' accuracy points.'
    api.hint(cut.score===100?'Perfect split!':last?comparison:'Retry freely. Your best cut on each food counts.')
    for(let i=0;i<32;i++){
      const t=Math.random(),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t
      if(Math.hypot(x,y)<.89)crumbs.push([x,y,Math.random()*2.7-1.35,-1.8*Math.random(),Math.random()*3+1])
    }
  }
  function step(dt){
    shake=Math.max(0,shake-dt)
    if(!cut)return
    const before=age
    age+=dt
    if(before<.46&&age>=.46){
      api.buttons(round===6?'Results':'Next','Retry')
      api.tone(290+cut.score*4,.18,'sine',.065,280+cut.score*6)
    }
  }
  function action(i){
    if(!cut||age<.46)return
    if(i===1){
      last=cut
      cut=null;age=0;crumbs=[]
      api.buttons();api.score(round+' / 6')
      api.hint('Last cut '+(last.percent/100).toFixed(2)+'% / '+((10000-last.percent)/100).toFixed(2)+'%. Try a new angle.')
      return
    }
    // Bank one score per food; a worse retry never replaces a better cut.
    total+=roundBest
    rows.push({label:foodNames[id],value:roundBest.toFixed(2)+'%',highlight:roundBest>=97})
    if(round<6)return next()
    api.end(total>=570?'Master slicer!':'Six slices complete', (total/6).toFixed(2)+'% average precision. A perfect run is 600.',+total.toFixed(2),
      {review:{title:'Best cut on each food',rows}})
  }
  function draw(c){
    table(c,w,h)
    const top=portrait?93:50
    const title=foodNames[id]
    const tw=36+title.length*14
    if(best>0){
      label(c,'Best '+best.toFixed(2)+'%',portrait?w/2:685,portrait?128:top,18,ink,'center',paper,3)
    }
    rect(c,w/2-tw/2,top-22,tw,44,ink,'#ffe4ad',3,22)
    label(c,title,w/2,top,23,paper)
    c.save()
    c.translate(cx+shake*12*Math.sin(shake*60),cy)
    c.rotate(turn)
    c.scale(r/100,r/100)
    const p=cut?1-Math.pow(Math.max(0,1-age/.47),3):0
    if(cut){
      for(let i=0;i<2;i++){
        c.save()
        const dir=i?-1:1
        const d=dir*p*(portrait?18:22)
        c.translate(cut.normal[0]*d,cut.normal[1]*d)
        c.rotate(dir*p*.065)
        food(c,id,poly,cut.parts[i],p)
        c.restore()
      }
      if(age<.8){
        c.globalAlpha=1-age/.8
        for(const [a,b,dx,dy,size] of crumbs)
          circle(c,(a+dx*age)*100,(b+dy*age+age*age*2.3)*100,size,paper,ink,.4)
      }
    }else{
      food(c,id,poly)
      if(last){
        // Show the player's last cut, never the solution.
        const [[x,y],[u,v]]=last.chord
        c.globalAlpha=from?.28:.82
        c.setLineDash([5,5])
        line(c,100*x,100*y,100*u,100*v,ink,4.6)
        line(c,100*x,100*y,100*u,100*v,'#a9fce6',2.3)
      }
    }
    c.restore()
    if(from){
      const [x,y]=from,[u,v]=to
      const d=Math.hypot(x-u,y-v)
      if(d>3){
        const dx=(u-x)/d*1350,dy=(v-y)/d*1350
        c.save();c.setLineDash([12,10])
        line(c,x-dx,y-dy,x+dx,y+dy,'#41212f90',6)
        line(c,x-dx,y-dy,x+dx,y+dy,paper,3)
        c.restore()
      }
      line(c,x,y,u,v,ink,8)
      line(c,x,y,u,v,'#fffdec',4)
      circle(c,x,y,7,paper,ink,3)
      circle(c,u,v,10,'#fa5536',paper,3)
    }
    if(cut&&age>.3){
      const a=Math.atan2(cut.normal[1],cut.normal[0])+turn
      for(let i=0;i<2;i++){
        // Locate the badge on its own side of an off-center cut.
        const distances=cut.parts[i].map(([x,y])=>x*cut.normal[0]+y*cut.normal[1])
        const d=(Math.min(...distances)+Math.max(...distances))*.5*r+(i?-1:1)*r*.2
        const x=Math.max(58,Math.min(w-58,cx+Math.cos(a)*d))
        const y=Math.max(top+57,Math.min(h-top-31,cy+Math.sin(a)*d))
        const v=(i?10000-cut.percent:cut.percent)/100
        rect(c,x-51,y-21,102,42,cut.score>=95?'#156a5c':ink,paper,3,21)
        label(c,v.toFixed(2)+'%',x,y,21,paper)
      }
    }
    for(let i=0;i<6;i++){
      const done=i<round-1||i===round-1&&cut
      circle(c,w/2+(i-2.5)*25,h-top+3,i===round-1?8:6,done?'#288874':i===round-1?'#fa5a38':'#ffedc9',ink,2)
    }
    if(last||cut&&age>.3){
      const x=portrait?w/2:166,y=portrait?h-47:h-top+3
      rect(c,x-115,y-18,230,36,'#156a5c',paper,2,18)
      label(c,'Kept  '+roundBest.toFixed(2)+'%',x,y,21,paper)
    }
  }
  return {reset,step,draw,action,down(x,y){if(!cut)from=to=[x,y]},move(x,y){if(from)to=[x,y]},up:attempt,cancel(){from=to=null}}
})
