const {sin,cos,PI}=Math
export function water(c,bg,W,H,t){
 const sw=bg.naturalWidth,sh=bg.naturalHeight
 const width=Math.min(sw,sh*W/H),offset=(sw-width)*.5
 c.drawImage(bg,offset,0,width,sh,0,0,W,H)
 // Refract narrow surface bands at two distinct wave speeds.
 for(let y=0;y<42;y+=2){
  let k=1-y/42,d=k*(6*sin(y*.34+t*1.8)+3*sin(t*2.8-y*.63))
  c.drawImage(bg,offset+width*.02+d,y*sh/H,width*.96,2*sh/H,0,y,W,2)
 }
 c.save();c.globalCompositeOperation='screen'
 for(let j=0;j<10;j++){
   let x=W*(.27+j*.018)+sin(t*.47+j*2.4)*23
   let skew=65*(j-5)+sin(j*1.7+t*.33)*48
   let light=c.createLinearGradient(x,0,x+skew,467)
   light.addColorStop(0,'rgba(180,249,240,'+(.045+.024*sin(t*.43+j))+')')
   light.addColorStop(.8,'#96ffff00')
   c.fillStyle=light;c.beginPath();c.moveTo(x,0);c.lineTo(x+10+j*3,0);c.lineTo(x+skew+78,486);c.lineTo(x+skew-61,486);c.fill()
 }
 for(let i=0;i<64;i++){
  let x=(17+i*167+sin(t*.32+i)*16)%W,y=510-(i*37+t*(1.4+i%6))%483
  c.fillStyle='rgba(223,255,241,'+(.18+.15*sin(t+i))+')'
  c.beginPath();c.arc(x,y,.45+i%3*.29,0,PI*2);c.fill()
 }
 for(let i=0;i<46;i++){
   let h=(t*(34+i%9*5)+i*79)%490,y=502-h,x=W*.86+sin(i*91)*11+sin(h*.048+i)*6+sin(h*.015)*8
   let r=(.7+i%5*.54)*(1+h/680)
   c.strokeStyle='#daffff70';c.lineWidth=.65;c.beginPath();c.arc(x,y,r,0,2*PI);c.stroke()
   c.fillStyle='#ffffffba';c.beginPath();c.arc(x-r*.39,y-r*.52,r*.23,0,PI*2);c.fill()
 }
 for(let j=0;j<32;j++){
  let x=(j*121+sin(t*.65+j)*37)%W,y=486+(j*37)%85
  c.strokeStyle='rgba(221,255,192,'+(.042+.032*sin(t*1.6+j))+')';c.lineWidth=2
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+34,y+sin(t+j)*22,x+63,y+3);c.stroke()
 }
 c.restore()
}
