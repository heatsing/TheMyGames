export const levels=[
 ['The last percent',15,'Drag the white plug into the phone.'],
 ['Lights out',17,'Drag the plug to shine a light. Find the hidden port.'],
 ['Out of reach',20,'Pull the phone closer to the cable, then plug in.'],
 ['In knots',32,'Drag the gold loops until no cable sections cross.'],
 ['Outlet hog',24,'Slide the black adapter down and out of the socket.'],
 ['Loose contact',22,'Insert the plug, then adjust the cable angle.'],
 ['Group chat',18,'Swipe messages sideways to clear the port.'],
 ['Bumpy ride',22,'Catch the moving port. Hold and follow it for 1 second.']
]
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function cross(a,b,c){return (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)}
export function crossed(points){
 const bad=new Set()
 for(let i=0;i<points.length-1;i++)for(let j=i+2;j<points.length-1;j++){
   let a=points[i],b=points[i+1],c=points[j],d=points[j+1]
   if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0){bad.add(i);bad.add(j)}
 }
 return bad
}
export class Round{
 constructor(n,random=Math.random){
  this.n=n;this.limit=this.left=levels[n][1];this.phase='ready';this.t=0;this.fill=0;this.errors=0
  this.phone={x:n===1?(random()-.5)*186:n===2?68:0,y:n===1?360+random()*88:n===2?365:n===3?370:n===4?379:424}
  this.plug={x:n===3?-118:n===2?-92:-70,y:n===3?430:522}
  this.anchor={x:n===2?-90:72,y:720}
  this.nodes=[{x:-80,y:608},{x:104,y:478},{x:-44,y:463},{x:118,y:605}]
  this.socket={x:0,y:463};this.adapter={x:0,y:463};this.block=true;this.power=false
  this.angle=0;this.target=random()<.5?-.53:.53;this.messages=[0,1];this.next=2;this.nextAt=3.5
  this.info='';this.until=0;this.drag=null;this.lock=false;this.solved=false
  if(n===7)this.motion()
 }
 get path(){return [{x:this.plug.x,y:this.plug.y+54},...this.nodes,this.anchor]}
 get hint(){
  if(this.t<this.until)return this.info
  if((this.n===3&&this.solved)||(this.n===4&&this.power)||(this.n===6&&!this.messages.length))return 'Quick! Drag the plug into the charging port.'
  if(this.n===4&&!this.block)return 'Drag the white adapter up into the free socket.'
  if(this.n===5&&this.lock)return 'Drag the cable end sideways into green. Hold for 1.5 s.'
  if(this.n===7&&this.fill>0)return 'Keep holding and track the moving port!'
  return levels[this.n][2]
 }
 note(txt,d=1.15){this.info=txt;this.until=this.t+d}
 motion(){
  this.phone.x=89*Math.sin(this.t*1.23)+8*Math.sin(this.t*4.2)
  this.phone.y=409+18*Math.sin(this.t*3.6)+6*Math.sin(this.t*11)
 }
 down(p){
  if(this.phase==='won'||this.phase==='lost'||this.drag)return
  const {n,phone,plug}=this
  let kind,obj,index
  if(n===3&&!this.solved){
   index=this.nodes.findIndex(a=>dist(p,a)<40)
   if(index>=0){obj=this.nodes[index];kind='node'}
  }else if(n===4&&!this.power){
   if(this.block&&Math.abs(p.x)<82&&Math.abs(p.y-491)<65){kind='block';obj=this.adapter}
   else if(!this.block&&Math.abs(p.x-plug.x)<64&&Math.abs(p.y-plug.y-30)<65){kind='adapter';obj=plug}
  }else if(n===6&&this.messages.length&&Math.abs(p.x)<171&&p.y>=235&&p.y<=477){
    index=this.messages.length>1&&p.y<358?1:0;kind='message';obj=p
  }else if(this.lock&&n===5&&Math.abs(p.x-phone.x)<149&&p.y>phone.y-25){kind='angle';obj=p}
  else if(!this.lock&&Math.abs(p.x-plug.x)<46&&p.y>=plug.y-25&&p.y<=plug.y+121){kind='plug';obj=plug}
  else if(n===2&&Math.abs(p.x-phone.x)<111&&p.y<phone.y+8&&p.y>phone.y-355){kind='phone';obj=phone}
  if(!kind){this.note(n===3&&!this.solved?'Grab a gold loop.':this.hint);return}
  this.phase='live';this.drag={kind,index,start:p,x:obj.x,y:obj.y,delta:0};this.until=0
  if(kind==='angle')this.move(p)
 }
 move(p){
  const d=this.drag
  if(!d||this.phase!=='live')return
  let dx=p.x-d.start.x,dy=p.y-d.start.y,x=clamp(d.x+dx,-162,162),y=clamp(d.y+dy,90,622)
  switch(d.kind){
   case 'phone':this.phone={x:clamp(x,-88,88),y:clamp(y,365,549)}
    if(Math.abs(this.plug.x-this.phone.x)<106)this.plug.y=Math.max(this.plug.y,this.phone.y+28)
    break
   case 'node':this.nodes[d.index]={x:clamp(x,-155,155),y:clamp(y,403,632)};break
   case 'block':this.adapter.y=clamp(463+dy,463,613);break
   case 'adapter':this.plug={x,y:Math.max(y,425)};break
   case 'message':d.delta=dx;break
   case 'angle':this.angle=clamp(Math.atan2(p.x-this.phone.x,Math.max(40,p.y-this.phone.y)),-1,1);break
   case 'plug':{
    if(this.n===2){
     const r=Math.hypot(x+90,y-720)
     if(r>241){x=-90+(x+90)*241/r;y=720+(y-720)*241/r;this.note('Cable too short. Move the phone down and left.',.8)}
    }
    const f=this.phone
    if(Math.abs(x-f.x)<105)y=Math.max(y,f.y-5)
    this.plug={x,y}
    if(this.near()&&this.n!==7){
      if(this.n===6&&this.messages.length){this.note('Swipe the alerts away first.');return}
      this.plug={...f};this.lock=true;this.drag=null;this.until=0
    }
   }
  }
 }
 near(){return Math.abs(this.plug.x-this.phone.x)<(this.n===7?39:25)&&Math.abs(this.plug.y-this.phone.y)<(this.n===7?38:31)}
 up(cancel=false){
  let d=this.drag;if(!d)return
  this.drag=null
  if(d.kind==='block'){
   if(!cancel&&this.adapter.y>547){this.block=false;this.plug={x:72,y:549}}
   else this.adapter.y=463
  }
  if(d.kind==='adapter'){
    if(!cancel&&dist(this.plug,this.socket)<48){this.power=true;this.plug={x:-99,y:540};this.anchor={x:112,y:571}}
    else this.plug={x:72,y:549}
  }
  if(d.kind==='node'&&!cancel){
    const pts=this.path
    this.solved=!crossed(pts).size&&pts.every((a,i)=>pts.every((b,j)=>i===j||dist(a,b)>35))
    if(!this.solved)this.note('Separate the loops and clear the red crossings.',.65)
  }
  if(d.kind==='message'&&!cancel&&Math.abs(d.delta)>70)this.messages.splice(d.index,1)
  if(d.kind==='angle'&&!cancel&&this.fill>0)this.note('Keep the cable held in the green zone.')
  if(d.kind==='plug'&&!this.lock){
   if(!cancel)this.errors++
   if(this.plug.y<this.phone.y+12&&Math.abs(this.plug.x-this.phone.x)<115)this.plug.y=this.phone.y+34
  }
 }
 step(dt){
  if(this.phase!=='live')return
  this.t+=dt
  if(this.n===7)this.motion()
  if(this.n===6&&!this.lock){
    if(this.t>=this.nextAt){if(this.messages.length<2)this.messages.push(this.next++);this.nextAt+=3.5}
  }
  let ok=this.n===7?this.drag?.kind==='plug'&&this.near():this.n===5?this.drag?.kind==='angle'&&Math.abs(this.angle-this.target)<.18:this.lock
  this.fill=ok?Math.min(1,this.fill+dt/(this.n===7?1:this.n===5?1.5:.43)):0
  if(!this.lock||this.n===5)this.left=Math.max(0,this.left-dt*(this.n===6?1+this.messages.length*.52:1))
  if(this.fill>=1){this.phase='won';this.lock=true;this.plug={...this.phone};this.drag=null}
  else if(!this.left){this.phase='lost';this.drag=null}
 }
 get stars(){return 1+Number(this.left>this.limit*.27)+Number(this.left>this.limit*.56&&this.errors<=1)}
}
