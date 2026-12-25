// Original paper-doll portraits. All measurements are in hundredths of a head.
const ink='#352239', cream='#fff4d7', shine='#fffcf1'
const skin=[
  ['#ffbb86','#ed875c','#f7715e'],['#ffcf9e','#f19a72','#fc776c'],
  ['#f5a46c','#d97450','#ee5d4d'],['#b96548','#924537','#e74d48'],
  ['#dd8860','#bd5a42','#ff6761'],['#ffe0bf','#f19f80','#f5847a']
]
const hair=[
  ['#774131','#a55b39'],['#402639','#693748'],['#583329','#8f4830'],
  ['#25243b','#4c4061'],['#dc6231','#ff9843'],['#e9d9c2','#fff4da'],
  ['#f5b140','#ffe583'],['#898297','#bfb5c7']
]
const shirts=[
  ['#ffb525','#e86d29'],['#21bdaa','#117c82'],['#ef4d44','#b22c44'],
  ['#5c98f3','#3651a8'],['#c591ee','#9354b5'],['#ff83a1','#dc485c'],
  ['#a8d651','#53964b'],['#ff8b3b','#d64934']
]
// Haircut, skin, hair, outfit, accessories. Last slot in each group is the child.
const cast=[
  ['wave',0,0,0,'specs stache'],['bob',1,1,1,'flower earrings'],
  ['bun',3,3,4,'hoops'],['bald',1,5,3,'specs stache'],
  ['curl',4,2,7,''],['bun',5,5,5,'specs earrings'],['spike',0,3,1,''],
  ['bob',3,3,2,'specs'],['wave',4,1,6,'beard'],['bangs',5,4,4,'freckles'],
  ['bald',2,7,1,'stache'],['curl',1,6,3,'specs'],['cap',4,3,5,''],
  ['spike',3,1,0,'specs'],['bob',5,6,7,'hoops'],['wave',1,4,2,'freckles'],
  ['bangs',0,3,5,'flower'],['bald',4,5,6,'specs'],['curl',3,3,4,'flower'],
  ['bun',2,0,3,'earrings'],['cap',5,1,1,'specs'],['wave',3,7,7,'stache'],
  ['bangs',1,5,6,'specs'],['spike',4,0,4,'beard'],['bob',2,4,0,'specs'],
  ['bald',5,2,5,'beard'],['curl',0,0,1,'freckles'],['wave',1,6,3,''],
  ['bun',4,2,7,'flower'],['cap',1,2,2,'kid freckles']
]
const pathCache=new Map()
function shape(s){
  if(!pathCache.has(s))pathCache.set(s,new Path2D(s))
  return pathCache.get(s)
}
export function portrait(c,id,pose,phase,lean=0){
  const [cut,tone,h,s,extras]=cast[id]
  const [face,shade,cheek]=skin[tone], [locks,gloss]=hair[h], [tee,hem]=shirts[s]
  const has=key=>extras.includes(key),kid=has('kid')
  const blink=pose==='blink',look=pose==='look',yawn=pose==='yawn',achoo=pose==='sneeze'
  const pick=pose==='pick',silly=pose==='tongue',run=pose==='run'
  const wave=Math.sin(phase*Math.PI)
  const flip=id%2?1:-1
  c.lineCap='round';c.lineJoin='round'
  function paint(p,fill,line=ink,width=2.3){
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
  }
  const path=(d,...args)=>paint(shape(d),...args)
  const line=(d,color=ink,width=2.3)=>path(d,null,color,width)
  function oval(x,y,rx,ry,fill,edge=null,weight,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2)
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=weight||2.3;c.stroke()}
  }
  const pair=fn=>{c.save();fn(1);c.scale(-1,1);fn(-1);c.restore()}
  function flower(x,y,r,color){
    c.save();c.translate(x,y)
    for(let k=0;k<5;k++){oval(0,-r*.52,r*.34,r*.48,color);c.rotate(2*Math.PI/5)}
    oval(0,0,r*.28,r*.28,'#ffae26')
    c.restore()
  }

  // Rounded shoulders, neck and clothing
  const body='M-55 133L-54 86Q-54 55 -32 51L-14 46V33H14V46L32 51Q54 55 54 86L55 133Q0 144 -55 133Z'
  path('M-41 124H41V320H-41Z',id%2?'#425277':'#375475')
  path('M-42 132Q0 140 42 132V146Q0 154 -42 146Z','#34425d')
  line('M0 155V320')
  pair(side=>{
    if(pick&&side===1)return
    path('M36 76L51 83Q58 165 54 177Q56 192 44 192Q32 192 33 177L36 152Z',face)
    line('M40 171V180',shade,2)
  })
  path(body,tee)
  c.save();c.clip(shape(body))
  path('M-54 81Q-54 54 -27 51L-14 48Q-49 63 -42 118L-51 134Z',hem,null)
  line('M24 54Q46 56 48 74',cream,3.2)
  if(kid){
    path('M-26 48L-21 76H21L26 48H36L32 82L37 139H-37L-32 82L-36 48Z','#408eda')
    path('M-19 90H19V104L0 112L-19 104Z','#57aeed',ink,1.7)
    pair(()=>oval(26,78,3.2,3.2,'#ffda49',ink,1.5))
  }else if(id%4===0){
    for(let i=0;i<12;i++)flower(-41+i%4*27+(i%8<4?0:8),68+Math.floor(i/4)*22,6.7,cream)
    line('M0 64V128',hem,2)
    for(const y of [76,94,112])oval(4,y,1.9,1.9,cream)
    pair(()=>path('M1 63L25 69L22 47L14 44Z',tee,ink,1.6))
  }else if(id%4===1){
    for(const y of [69,86,103,120]){c.fillStyle=cream;c.fillRect(-58,y,116,7.5)}
  }else if(id%4===2){
    path('M10 75H33V89L21 95L10 89Z',hem,ink,1.5)
    oval(22,80,2,2,cream)
  }else{
    path('M-14 49L-18 69L0 60L18 69L14 49',cream,ink,1.8)
  }
  pair(()=>line('M36 81Q32 102 36 139',ink,1.8))
  c.restore()
  path('M-14 32V48Q0 65 14 48V32',shade)
  // Animated head on a neck pivot
  c.save();c.translate(0,42)
  c.rotate(lean+(look?flip*.135:achoo?-.10:yawn?-.125:silly?.09:0))
  c.translate(0,-42+(achoo?4*Math.sin(phase*9):yawn?-2*wave:0))

  if(cut==='bob'||cut==='bangs'){
    path('M-44 34C-62 -15 -43 -53 -4 -53C39 -57 57 -24 47 14Q46 34 52 38Q38 55 10 47H-30Q-49 49 -53 37Q-46 39 -44 34Z',locks)
    line('M-46 -9Q-50 17 -43 28',gloss,3.6)
  }
  if(cut==='bun'){
    oval(22,-47,20,16,locks,ink)
    line('M15 -55Q25 -62 34 -52',gloss,3.5)
    line('M8 -45L34 -34',tee,6)
  }
  if(cut==='curl'){
    oval(0,-14,47,38,locks,ink)
    for(let i=0;i<=8;i++){
      const a=i*Math.PI/8
      oval(39*Math.cos(a),-12-34*Math.sin(a),12,12,locks,ink,2)
    }
  }
  if(cut==='bald')pair(()=>oval(38,-12,10,15,locks,ink))
  pair(()=>{
    oval(42,10,9.2,11.1,face,ink)
    oval(44,10,4,5,shade)
    if(has('earrings'))oval(45,20,4,4,'#ffcf35',ink,1.5)
    if(has('hoops'))oval(45,22,5,7,null,'#ffcd49',2.6)
  })
  const head='M-43 2C-44 -31 -27 -44 0 -44C27 -44 44 -31 43 2C48 31 27 44 1 44C-27 44 -48 30 -43 2Z'
  path(head,face)
  c.save();c.clip(shape(head))
  path('M-49 -38L47 -39L45 -8Q22 -7 5 -23Q-8 -12 -28 -18L-42 7Z',cut==='bald'?face:shade,null)
  path('M-45 8Q-36 39 1 39Q35 40 45 9V49H-45Z',shade,null)
  if(has('beard'))path('M-44 7Q-36 28 -17 23Q0 16 17 23Q36 28 44 7L45 44H-45Z',locks,null)
  c.restore()
  if(cut==='bald'){
    oval(-15,-32,9,3.6,'#fff1c9aa',null,0,-.35)
    line('M-8 -18Q0 -21 11 -18',shade,1.6)
  }else if(cut==='cap'){
    path('M-43 1Q-54 -40 -8 -44L42 -24Q48 -16 41 3L34 -11Q18 -11 9 -19Q-4 -11 -21 -15L-30 -10V-18Z',locks)
    oval(-4,-54,6,4,'#ef5444',ink,2)
    path('M-45 -16Q-44 -55 -6 -54Q29 -56 41 -25L41 -14Q-2 -24 -45 -10Z',tee)
    path('M-45 -13Q-45 -43 -18 -51Q-31 -38 -29 -15Z',hem,null)
    path('M-44 -13Q-18 -28 35 -26Q57 -23 54 -16Q53 -11 39 -13Q-10 -21 -44 -9Z',tee)
    line('M20 -23Q44 -24 49 -19','#ff9d6b',2)
    path('M0 -50L3 -44L10 -43L5 -38L6 -31L0 -34L-6 -31L-5 -38L-10 -43L-3 -44Z','#ffde48',ink,1.6)
  }else if(cut==='curl'){
    path('M-47 -4Q-53 -43 -23 -45Q13 -61 36 -38Q54 -26 42 -1Q38 -16 26 -19Q15 -12 8 -23Q-1 -12 -12 -21Q-21 -11 -32 -18Z',locks)
    for(let i=0;i<4;i++)oval(-33+i*16,-31-(i%3)*4,7,5,gloss)
  }else if(cut==='spike'){
    path('M-42 0Q-52 -14 -45 -26L-51 -31L-34 -36L-43 -46L-22 -43L-20 -56L-5 -50L10 -59L12 -51L34 -53L29 -44L46 -39L40 -32Q52 -23 42 1L33 -23L19 -19L21 -28L0 -20L-1 -27L-24 -19L-29 -24Z',locks)
    line('M-30 -32L-17 -37M-10 -38L6 -44',gloss,4)
  }else if(cut==='wave'){
    path('M-43 0Q-51 -6 -47 -24Q-44 -39 -36 -39Q-36 -49 -22 -49Q-13 -60 3 -53C24 -63 28 -47 45 -49Q45 -40 38 -36Q51 -27 42 1L32 -19L32 -30Q18 -17 -7 -20L-2 -26Q-20 -16 -34 -22Q-34 -7 -43 0Z',locks)
    path('M-32 -36Q-17 -53 3 -46Q20 -52 27 -43Q13 -45 7 -38Q-7 -45 -32 -36Z',gloss,null)
    line('M-22 -31Q-9 -36 -4 -37',gloss,2.6)
  }else if(cut==='bangs'){
    path('M-43 2Q-51 -50 -4 -51Q48 -55 43 4L34 -18L17 -16L13 -24L11 -16L-23 -15L-25 -21L-27 -15L-36 -15Z',locks)
    line('M-28 -33Q-22 -38 -8 -39M0 -40L10 -39',gloss,4)
  }else{
    path('M-43 8C-63 -35 -19 -62 9 -51Q51 -53 43 5Q32 -5 26 -27Q22 -30 17 -35Q-3 -15 -35 -15Z',locks)
    path('M-35 -25Q-24 -48 6 -45Q-14 -39 -18 -30L-21 -33Z',gloss,null)
    line('M29 -39Q39 -30 39 -21',gloss,3.6)
  }
  if(has('flower')){
    flower(35,-29,14,'#f06447');flower(35,-29,12.3,'#fffbdd')
    oval(35,-29,4.3,4.3,'#ffb321')
  }

  // Facial features move together when somebody turns away.
  c.translate(look?flip*(6+wave):0,0)
  for(const d of [-1,1]){
    c.save();c.translate(d*18,4)
    c.globalAlpha=.65
    oval(10*d,13,8.6,4.4,cheek)
    c.globalAlpha=1
    if(has('freckles'))for(const [a,b] of [[4,12],[10,15],[14,11]])oval(a*d,b,1,1,'#ad5339')
    else{
      line(d===1?'M8 12L7 14M12 12L11 14':'M-8 12L-9 14M-12 12L-13 14','#ffdfad99',1.3)
    }
    c.save();c.translate(0,achoo?2:pick?-3:0)
    c.rotate(achoo?-d*.35:pick?-.22:0)
    line('M-7 -13Q0 -18 7 -13',tone===3?ink:locks,cut==='wave'?3.6:2.5)
    c.restore()
    if(blink||achoo||yawn){
      if(achoo)line(d===1?'M7 -5L-5 0L7 5':'M-7 -5L5 0L-7 5',ink,3.3)
      else line('M-7 0Q0 5 7 0',ink,3.3)
    }else{
      const happy=!look&&!pick&&!silly&&!run
      const wide=look||run||silly
      const radius=wide?9.1:7.5
      const px=look?flip*4:pick?-d*3:silly?d*2:run?3:-d*.7
      const py=pick?-3:silly?d*2:1
      oval(0,0,radius,wide?10.3:9,shine,ink,1.9)
      oval(px,py,5.2,6.9,ink)
      oval(px-1.7,py-2.9,1.95,2.15,shine)
      oval(px+2.3,py+2.5,.8,.9,shine)
      if(happy&&has('earrings'))line(d===1?'M5 -6L9 -9M7 -3L11 -5':'M-5 -6L-9 -9M-7 -3L-11 -5',ink,2)
    }
    if(has('specs')){
      oval(0,0,14.3,14.3,'#eefeff10',ink,2.8)
      line('M-10 -5L-6 -9M-10 -1L-8 -3','#fffceeaa',1.8)
      line(d===1?'M14 -2L22 -4':'M-14 -2L-22 -4',ink,2.6)
    }
    c.restore()
  }
  if(has('specs'))line('M-4 3Q0 -1 4 3',ink,2.6)
  const smile='M-15 21Q-2 24 15 20C12 37 -10 38 -15 21Z'
  if(yawn){
    oval(0,26,9.5,12.8,'#66253b',ink)
    oval(0,33,6,3.2,'#ff7a79')
    oval(-28,7,2.3,4.3,'#96ebff',ink,1.2)
  }else if(achoo){
    path('M-15 28Q-4 17 0 23Q10 19 16 30Q3 26 -15 31Z','#7a223c')
    for(let i=0;i<4;i++){
      const t=(phase*2+i*.23)%1
      oval(-6-(14+i*10)*t,20+(23+i*4)*t,1.7,3.4,'#85dbff',ink,1,-.8)
    }
  }else if(silly){
    path('M-14 21Q1 27 16 19Q7 37 -14 21','#70223e')
    path('M-6 26Q-8 44 2 44Q12 44 9 25Q0 28 -6 26Z','#ff5870',ink,1.9)
    line('M2 28L2 35','#bd254e',1.5)
  }else if(look||run){
    oval(look?flip*3:0,26,5.4,6.1,'#733047',ink,2)
  }else if(pick){
    line('M-9 27Q-2 24 7 27',ink,2.4)
  }else if(id%3===1&&!kid&&!has('beard')){
    line('M-13 22Q0 37 13 22',ink,2.7)
    pair(()=>line('M12 21L15 23',ink,1.8))
  }else{
    path(smile,'#6a2537')
    c.save();c.clip(shape(smile))
    oval(2,34,10,5.6,'#ff7273')
    path('M-15 19H16V23Q3 30 -14 24Z',cream,null)
    c.restore()
    line(smile,ink,1.8)
  }
  if(has('stache')){
    path('M0 15C-8 9 -15 21 -21 17Q-16 27 0 20Q14 27 21 17C14 21 7 9 0 15Z',locks,ink,1.6)
  }
  oval(0,12,4,2.7,shade)
  line('M-1 8Q-5 13 2 13',ink,1.65)
  if(pick){
    path('M26 55L20 39C28 32 19 24 15 25Q14 20 9 22L5 13Q2 8 -1 12Q-3 15 4 28Q-4 22 -5 27Q-5 34 6 41L11 57',face)
    line('M9 22L11 28M15 25L16 30',shade,1.9)
    path('M8 53L26 45L48 79Q51 96 33 97Q21 97 18 85Z',tee)
  }
  c.restore()
}
