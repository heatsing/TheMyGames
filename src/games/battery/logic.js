export const levels=[
 ['The last percent',15,'Drag the white plug into the phone.'],
 ['Lights out',17,'Use the light on the plug to find the port.'],
 ['Out of reach',20,'Short cable! Drag the phone down and left.'],
 ['In knots',32,'Move the gold loops to clear the red crossings.'],
 ['Outlet hog',24,'Pull the black adapter down to unplug it.'],
 ['Loose contact',22,'Plug in, then tilt the cable into the green zone.'],
 ['Group chat',18,'Swipe both alerts away. Each one drains power.'],
 ['Bumpy ride',22,'Follow the moving port for 1 second without letting go.']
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
export const reach=241
// A keyboard player grabs the same part that a pointer would. Pick the
// current obstacle first, then the cable. Space releases or cycles a loop.
export function keyboardGrip(g,loop=0){
 if(g.n===2&&!g.reachable)return {x:g.phone.x,y:g.phone.y-72}
 if(g.n===3&&!g.solved)return {...g.nodes[loop]}
 if(g.n===4&&!g.power&&g.block)return {...g.adapter}
 if(g.blocked)return {x:0,y:410}
 if(g.n===5&&g.lock)return {x:g.phone.x+100*Math.tan(g.angle),y:g.phone.y+100}
 if(!g.lock)return {x:g.plug.x,y:g.plug.y+38}
}
export function nudge(g,dx,dy){
 const d=g.drag
 if(!d)return
 const {kind,start}=d
 if(kind==='angle'){
  const angle=clamp(g.angle+dx/124,-1,1)
  return g.move({x:g.phone.x+100*Math.tan(angle),y:g.phone.y+100})
 }
 if(kind==='message')return g.move({x:start.x+d.delta+dx,y:start.y})
 // Base each movement on the clamped position so reversing at a stop is immediate.
 const p=kind==='node'?g.nodes[d.index]:kind==='phone'?g.phone:kind==='block'?g.adapter:g.plug
 g.move({x:start.x+p.x-d.x+dx,y:start.y+p.y-d.y+dy})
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
  this.slip=0;this.taut=false
  if(n===7)this.motion()
 }
 get path(){return [{x:this.plug.x,y:this.plug.y+54},...this.nodes,this.anchor]}
 get reachable(){return this.n!==2||dist(this.phone,this.anchor)<=reach}
 get blocked(){return this.n===6&&this.messages.length>0}
 get contact(){
  if(this.n===7)return this.drag?.kind==='plug'&&this.near()
  if(this.n===5)return this.drag?.kind==='angle'&&Math.abs(this.angle-this.target)<.18
  return this.lock
 }
 get hint(){
  if(this.phase==='won')return 'Connected! Your phone is charging.'
  if(this.phase==='lost')return 'Battery empty.'
  if(this.contact)return this.n===7?'Stay with the port…':this.n===5?'Hold steady…':'Connected!'
  if(this.t<this.until)return this.info
  if(this.n===2&&this.reachable)return 'Within reach! Plug in the cable.'
  if((this.n===3&&this.solved)||(this.n===4&&this.power)||(this.n===6&&!this.blocked))return 'Plug in the white cable now!'
  if(this.n===4&&!this.block)return 'Drag the white adapter into the empty socket.'
  if(this.n===5&&this.lock)return 'Tilt the cable '+(this.target<0?'left':'right')+' into green. Hold for 1.5 seconds.'
  if(this.n===6&&this.messages.length===1)return 'One alert left. Swipe it away!'
  if(this.n===7&&this.fill>0)return 'Catch the port again!'
  return levels[this.n][2]
 }
 note(txt,d=1.15){this.info=txt;this.until=this.t+d}
 motion(){
  this.phone.x=89*Math.sin(this.t*1.23)+8*Math.sin(this.t*4.2)
  this.phone.y=409+18*Math.sin(this.t*3.6)+6*Math.sin(this.t*11)
 }
 // Hover and input use the same hit regions, including the visible adapter body.
 hit(p){
  if(this.phase==='won'||this.phase==='lost')return
  const {n,phone,plug}=this
  if(n===3&&!this.solved){
   let index=-1,nearest=40
   this.nodes.forEach((a,i)=>{const r=dist(p,a);if(r<nearest){index=i;nearest=r}})
   if(index>=0)return {kind:'node',obj:this.nodes[index],index}
   return
  }
  if(n===4&&!this.power){
   if(this.block&&Math.abs(p.x)<68&&Math.abs(p.y-480)<66)return {kind:'block',obj:this.adapter}
   if(!this.block&&Math.abs(p.x-plug.x)<64&&Math.abs(p.y-plug.y-16)<65)return {kind:'adapter',obj:plug}
   return
  }
  if(this.blocked&&Math.abs(p.x)<171&&p.y>=235&&p.y<=477){
   const index=p.y<358?1:0
   if(this.messages[index]!=null)return {kind:'message',obj:p,index}
  }
  if(this.lock&&n===5&&Math.abs(p.x-phone.x)<149&&p.y>phone.y-25)return {kind:'angle',obj:p}
  if(!this.lock&&Math.abs(p.x-plug.x)<46&&p.y>=plug.y-25&&p.y<=plug.y+121)return {kind:'plug',obj:plug}
  if(!this.lock&&n===2&&Math.abs(p.x-phone.x)<111&&p.y<phone.y+8&&p.y>phone.y-355)return {kind:'phone',obj:phone}
 }
 down(p){
  if(this.drag)return
  const hit=this.hit(p)
  if(!hit)return
  const {kind,index,obj}=hit
  this.phase='live';this.drag={kind,index,start:p,x:obj.x,y:obj.y,delta:0};this.until=0
  if(kind==='angle')this.move(p)
 }
 move(p){
  const d=this.drag
  if(!d||this.phase!=='live')return
  let dx=p.x-d.start.x,dy=p.y-d.start.y,x=clamp(d.x+dx,-162,162),y=clamp(d.y+dy,90,622)
  switch(d.kind){
   case 'phone':this.phone={x:clamp(x,-88,88),y:clamp(y,365,549)}
    if(Math.abs(this.plug.x-this.phone.x)<106)this.plug.y=Math.max(this.plug.y,this.phone.y+38)
    break
   case 'node':this.nodes[d.index]={x:clamp(x,-155,155),y:clamp(y,403,632)};break
   case 'block':this.adapter.y=clamp(463+dy,463,613);break
   case 'adapter':this.plug={x,y:Math.max(y,425)};break
   case 'message':d.delta=dx;break
   case 'angle':this.angle=clamp(Math.atan2(p.x-this.phone.x,Math.max(40,p.y-this.phone.y)),-1,1);break
   case 'plug':{
    const f=this.phone
    if(Math.abs(x-f.x)<105)y=Math.max(y,f.y-5)
    if(this.n===2){
     const a=this.anchor,r=Math.hypot(x-a.x,y-a.y)
     this.taut=r>reach
     if(this.taut){x=a.x+(x-a.x)*reach/r;y=a.y+(y-a.y)*reach/r}
    }
    this.plug={x,y}
    if(this.near()&&this.n!==7){
      if(this.blocked){this.note('Swipe the alerts away first.');return}
      this.plug={...f};this.lock=true;this.taut=false;this.until=0
      // The same finger can now pivot the connected cable, or lift and re-grip.
      this.drag=this.n===5?{kind:'angle',start:p,x:p.x,y:p.y}:null
    }
   }
  }
 }
 get portRadius(){return this.n===7?39:25}
 get holdTime(){return this.n===7?1:this.n===5?1.5:.43}
 near(){return this.reachable&&Math.abs(this.plug.x-this.phone.x)<this.portRadius&&Math.abs(this.plug.y-this.phone.y)<(this.n===7?38:31)}
 up(cancel=false){
  const d=this.drag;if(!d)return
  this.drag=null;this.taut=false
  if(d.kind==='block'){
   if(!cancel&&this.adapter.y>547){this.block=false;this.plug={x:72,y:549}}
   else{this.adapter.y=463;if(!cancel)this.note('Pull farther down, past the arrow.')}
  }
  if(d.kind==='adapter'){
    if(!cancel&&dist(this.plug,this.socket)<48){this.power=true;this.plug={x:-99,y:540};this.anchor={x:112,y:571}}
    else{
     this.plug={x:72,y:549}
     if(!cancel)this.note('Release the adapter when the ring turns green.')
    }
  }
  if(d.kind==='node'&&!cancel){
    const pts=this.path
    const clear=!crossed(pts).size
    this.solved=clear&&pts.every((a,i)=>pts.every((b,j)=>i===j||dist(a,b)>35))
    if(clear&&!this.solved)this.note('Spread the overlapping loops apart.')
  }
  if(d.kind==='message'&&!cancel){
   if(Math.abs(d.delta)>70)this.messages.splice(d.index,1)
   else this.note('Swipe farther left or right until the alert turns green.')
  }
  if(d.kind==='plug'&&!this.lock){
   if(!cancel){
    this.errors++
    if(this.n===7&&this.fill>0)this.note('Keep holding as the phone moves.')
    else if(this.n===2&&!this.reachable)this.note('Move the phone inside the dotted arc first.')
    else if(!this.blocked&&this.n!==1)this.note('Aim the metal tip at the gold slot.')
   }
   if(this.plug.y<this.phone.y+12&&Math.abs(this.plug.x-this.phone.x)<115)this.plug.y=this.phone.y+34
  }
  if(this.n===5||this.n===7){this.fill=0;this.slip=0}
 }
 step(dt){
  if(this.phase!=='live')return
  // Never award more hold time than the player had left on the clock.
  const drain=this.blocked?1+this.messages.length*.52:this.lock&&this.n!==5?0:1
  if(drain)dt=Math.min(dt,this.left/drain)
  this.t+=dt
  this.left=Math.max(0,this.left-dt*drain)
  if(this.n===7)this.motion()
  if(this.n===6&&!this.lock&&this.t>=this.nextAt){
   if(this.messages.length<2){this.messages.push(this.next++);this.until=0}
   this.nextAt+=3.5
  }
  if(this.contact){
   this.slip=0
   this.fill=Math.min(1,this.fill+dt/this.holdTime)
  }else if(this.fill>0){
   // A hand wobble costs no progress for 120 ms, but earns no charge either.
   const decay=Math.max(0,dt-Math.max(0,.12-this.slip))
   this.slip+=dt
   this.fill=Math.max(0,this.fill-1.6*decay)
  }
  if(this.fill>=1-1e-9){this.phase='won';this.lock=true;this.plug={...this.phone};this.drag=null;this.fill=1}
  else if(this.left<1e-9){this.phase='lost';this.drag=null;this.left=0}
 }
 get stars(){return 1+Number(this.left>this.limit*.27)+Number(this.left>this.limit*.56&&this.errors<=1)}
}
