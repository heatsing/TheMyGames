function paint(c,p,fill,stroke,width){
  if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
  if(stroke&&width>0){c.strokeStyle=stroke;c.lineWidth=width;p?c.stroke(p):c.stroke()}
}
export function rect(c,x,y,w,h,fill,stroke=null,lw=3,r=0){
  c.beginPath()
  if(r&&c.roundRect)c.roundRect(x,y,w,h,r)
  else c.rect(x,y,w,h)
  paint(c,null,fill,stroke,lw)
}
export function oval(c,x,y,rx,ry,fill,stroke=null,lw=3,rotation=0){
  c.beginPath()
  c.ellipse(x,y,Math.abs(rx),Math.abs(ry),rotation,0,Math.PI*2)
  paint(c,null,fill,stroke,lw)
}
export function circle(c,x,y,r,fill,stroke=null,lw=3){
  oval(c,x,y,r,r,fill,stroke,lw)
}
export function line(c,x1,y1,x2,y2,color,width=3){
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2)
  paint(c,null,null,color,width)
}
export function poly(c,points,fill,stroke=null,lw=3){
  c.beginPath();c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath()
  paint(c,null,fill,stroke,lw)
}
export function path(c,d,fill,stroke=null,lw=3){
  paint(c,typeof d==='string'?new Path2D(d):d,fill,stroke,lw)
}
export function label(c,text,x,y,size=24,fill='#30213b',align='center',stroke=null,lw=4){
  c.font='900 '+size+'px N, sans-serif';c.textBaseline='middle';c.textAlign=align
  if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.strokeText(text,x,y)}
  c.fillStyle=fill;c.fillText(text,x,y)
}
export function gradient(c,x1,y1,x2,y2,...colors){
  const g=c.createLinearGradient(x1,y1,x2,y2)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
