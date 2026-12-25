// The caller moves the whole animal through the frame. Local units are % of its width.
const ink='#392234', cream='#fff7df', shade='#f8cca3', blush='#ff8882'
const outlines=new Map()
const coats={
 dog:{fur:'#ffae40',shadow:'#e37025',light:'#ffdc76',collar:'#ef4761',iris:'#995331'},
 cat:{fur:'#514864',shadow:'#372e4b',light:'#807193',collar:'#22beb1',iris:'#81e7a4'}
}

export function drawPet(c,kind,x,y,size,phase){
 const dog=kind==='dog', {fur,shadow,light,collar,iris}=coats[kind]
 const angle=phase*Math.PI*2, wag=Math.sin(2*angle), bob=Math.cos(angle)
 c.save()
 c.translate(x,y)
 c.scale(size/100,size/100)
 c.lineCap=c.lineJoin='round'

 function paint(path,color,width){
  if(color){c.fillStyle=color;c.fill(path)}
  if(width){c.strokeStyle=ink;c.lineWidth=width;c.stroke(path)}
 }
 function draw(d,color,width=0){
  if(!outlines.has(d))outlines.set(d,new Path2D(d))
  paint(outlines.get(d),color,width)
 }
 function oval(x,y,rx,ry,color,width=0,tilt=0){
  const path=new Path2D()
  path.ellipse(x,y,rx,ry,tilt,0,2*Math.PI)
  paint(path,color,width)
 }
 function mirror(fn){
  for(const s of [-1,1]){
   c.save()
   c.scale(s,1)
   fn(s)
   c.restore()
  }
 }

 // A broad chest, a scalloped bib and a little brass tag.
 draw('M-35 118 Q-39 77 -33 52 Q-28 32 -17 21 H17 Q28 32 33 52 Q39 77 35 118',fur,3)
 draw('M-17 35 Q-29 56 -22 86 L-17 81 Q-14 99 0 110 Q15 97 18 81 L22 86 Q29 56 17 35Z',cream)
 draw('M-27 25 Q0 37 27 25 L27 37 Q0 51 -27 37Z',collar,2.6)
 oval(0,46,5,5.5,'#ffca37',2)
 oval(-1.3,44,1.7,1.1,cream)

 mirror(s=>{
  c.translate(27,-20)
  c.rotate((dog ? .12 : .08)*Math.sin(2*angle+s))
  draw(dog?'M-14 -4 C4 -37 19 -39 15 -11 Q14 1 8 11Z':'M-15 -4 Q-6 -22 8 -29 Q14 -33 14 -24 L12 11Z',fur,3)
  draw(dog?'M-6 -4 Q13 -39 9 -11 L5 4Z':'M-9 -5 L8 -22 L8 4Z','#ff9589')
  draw('M-4 -5 L6 -12 L4 2Z','#d8586c')
  draw('M-6 -3 L0 -8 L0 -4 L6 -6 L2 2Z',cream)
 })

 // Cheek tufts break up the silhouette on the darker coat.
 const head=dog?'M-39 -6 C-38 -25 -19 -35 0 -33 C23 -34 38 -22 39 -6 Q40 -1 45 3 L41 4 L45 9 Q39 23 22 28 Q0 39 -22 28 Q-39 23 -45 9 L-41 4 L-45 3 Q-40 -1 -39 -6Z'
  :'M-39 -9 C-35 -42 34 -42 39 -9 L44 -4 L41 -3 L46 2 L41 4 L45 10 Q38 26 11 31 Q0 36 -11 31 Q-38 26 -45 10 L-41 4 L-46 2 L-41 -3 L-44 -4Z'
 draw(head,fur)
 c.save()
 c.clip(outlines.get(head))
 draw('M-48 -19 Q-36 25 0 25 Q36 25 48 -19 V40 H-48Z',shadow)
 draw('M-43 -21 Q-20 -28 -10 -29 Q2 -35 30 -23 L34 -32 L0 -42 L-36 -34Z',light)
 draw(dog?'M-6 -36 C-2 -21 -11 -19 -9 -4 Q-16 6 -44 8 L-48 40 H48 L44 8 Q16 6 9 -4 C11 -19 2 -21 6 -36Z'
  :'M0 -16 Q-4 6 -36 9 L-37 35 H37 L36 9 Q4 6 0 -16Z',cream)
 draw('M-44 6 Q-25 26 0 27 Q25 26 44 6 L40 39 H-40Z',shade)
 c.restore()
 draw(head,null,3)

 mirror(s=>{
  const gaze=1.4*Math.sin(angle+s*.3)
  oval(29,8,7,3.4,blush)
  oval(17,-19+s*bob,5.5,2.4,dog?cream:light,0,.25)
  oval(17,-4,11,12,dog?'#fffcf7':iris,2.4)
  oval(16+s*gaze,-3.7,dog?8.7:8,dog?10:10.4,'#24182c')
  if(dog)oval(16+s*gaze,2,5,2.8,iris)
  oval(16+s*gaze-s*3,-8,3.2,3.3,'white')
  oval(16+s*gaze+s*3,-2,1.4,1.4,'white')
  if(!dog)draw('M31 8 L47 4 M32 12 L47 14 M31 15 L42 20',null,1.6)
 })

 if(dog){
  draw('M-13 12 Q-11 27 0 26 Q11 27 13 12Z','#651e37',2.6)
  c.save()
  c.translate(0,17)
  c.rotate(.24*wag)
  c.scale(1,1+.12*Math.cos(angle*3))
  draw('M-8 0 Q-11 17 -1 17 Q10 17 8 0Z','#fa6680',2.5)
  draw('M0 0 L0 7',null,1.6)
  oval(3,12,2.5,1.4,'#ffafae',0,-.5)
  c.restore()
 }else{
  draw('M-10 12 Q-10 24 0 24 Q10 24 10 12Z','#6f2345',2)
  draw('M-6 20 Q0 14 6 20 Q0 26 -6 20','#ff7691')
 }
 draw('M-14 9 C-15 18 -4 18 0 11 C4 18 15 18 14 9',cream,2.3)
 if(!dog)draw('M2 15 L5 19 L7 16Z',cream,1.2)
 draw('M0 7 V11',null,2)
 draw(dog?'M-7 5 C-9 -1 9 -1 7 5 Q0 15 -7 5Z':'M-4 6 Q0 3 4 6 Q0 13 -4 6Z',dog?ink:'#ff8798',1.8)
 if(dog)oval(-2.4,3.2,2.5,1.2,'#997684')

 // Paws at different heights read as a wave even when the shutter freezes.
 mirror(s=>{
  const lift=s===(dog?-1:1)
  if(lift)draw('M24 36 Q10 60 28 63 Q45 64 34 36',fur,2.8)
  c.translate(25,59)
  c.rotate(lift ? .24+.15*wag : .12)
  c.translate(0,lift?-35+3*bob:-13+1.5*wag)
  draw('M-11 16 L-12 5 Q-15 -7 -7 -8 Q0 -19 7 -8 Q16 -7 12 5 L11 16',cream,2.7)
  draw('M-10 10 Q0 18 11 9 L11 16 Q6 25 0 21 Q-9 24 -10 16Z',shade)
  draw('M-11 16 Q-9 24 0 21 Q6 25 11 16',null,2.7)
  oval(0,5,5.5,4.3,'#fa8291')
  oval(0,-5.5,2.5,3,'#fa8291')
  for(const side of [-1,1])oval(6.6*side,-2,2.3,2.7,'#fa8291',0,.33*side)
 })
 c.restore()
}
