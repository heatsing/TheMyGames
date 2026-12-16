// Gilt cloisonné pins. The numbers are the object atlas IDs, not tray positions.
export const charmNames = {
  0:'Sun', 1:'Raincloud', 2:'Lightning', 4:'Acorn', 5:'Mountain',
  6:'Daisy', 9:'Paper plane', 12:'Bluebird', 14:'Butterfly'
}

const cache = new Map()
const tau = Math.PI*2

// Paint the fine bevels at a common resolution just once, even if the lens
// and the collection tray are showing the same pin at different scales.
export function drawCharm(ctx,index,x,y,size) {
  if (!Object.hasOwn(charmNames,index) || !(size>0)) return
  index=Number(index)
  if (!cache.has(index)) {
    const tile = typeof OffscreenCanvas==='function' ? new OffscreenCanvas(300,300) : document.createElement('canvas')
    tile.width = tile.height = 300
    const c = tile.getContext('2d')
    c.scale(3,3)
    c.save()
    paint(c,index)
    c.restore()
    c.globalCompositeOperation = 'destination-over'
    c.shadowBlur = 6
    c.shadowColor = '#3b160574'
    c.shadowOffsetX = 3
    c.shadowOffsetY = 5
    c.drawImage(tile,0,0,100,100)
    cache.set(index,tile)
  }
  ctx.save()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(cache.get(index),x-size/2,y-size/2,size,size)
  ctx.restore()
}

function paint(c, index) {
  const ramp = (g,colors) => {
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  const glaze = (top,mid,bottom) => ramp(c.createLinearGradient(29,13,65,88),[top,mid,bottom])
  const brass = ramp(c.createLinearGradient(10,0,90,36),[
    '#b66a22','#ffe89a','#fffcca','#d68022','#fac054','#fff6ba',
    '#d78120','#ffe098','#fff7c5','#ae5a1c','#ffdb68'
  ])
  const amber = glaze('#fffeb3','#ffbd20','#db4a00')
  const ice = glaze('#fff','#fcfcff','#acbadd')
  const blue = glaze('#71faff','#24b2e5','#15448d')
  const dark = '#512609'
  c.lineJoin = c.lineCap = 'round'

  // Segments are straight, quadratic or cubic depending on control points.
  function path(points,close=true) {
    c.beginPath()
    if (typeof points[0]==='number') c.arc(...points,0,tau)
    else {
      c.moveTo(...points[0])
      for (const p of points.slice(1)) {
        if(p.length===2) c.lineTo(...p)
        else if(p.length===4) c.quadraticCurveTo(...p)
        else c.bezierCurveTo(...p)
      }
      if (close) c.closePath()
    }
  }
  function stroke(color,width) {
    c.strokeStyle=color
    c.lineWidth=width
    c.stroke()
  }
  function fill(color) {
    c.fillStyle=color
    c.fill()
  }
  function patch(p,color) { path(p); fill(color) }
  function wire(p,w=1.7) {
    path(p,false)
    stroke('#683009',w+1.2)
    stroke(brass,w)
  }
  function jewel(p,color,rim=6) {
    // A low relief brass wall below each raised edge.
    c.save()
    c.translate(.65,1.55)
    path(p)
    stroke(dark,rim+1.4)
    fill(dark)
    c.restore()
    path(p)
    stroke(dark,rim+1.3)
    stroke(brass,rim)
    stroke('#ffefaf',rim*.47)
    stroke('#8c420e',1.7)
    fill(color)
    c.save()
    c.clip()
    stroke('#390f143e',2.3)
    c.restore()
  }
  function glint(x,y,r) {
    patch([x,y,r],'#ffffffe3')
    patch([x+r*2.4,y-r*.6,r*.47],'#ffffffb0')
  }
  function gem(x,y,r) {
    jewel([x,y,r],ramp(c.createRadialGradient(x-r*.35,y-r*.48,0,x,y,r),
      ['#fffda1','#ffca16','#ff8304','#fa5300','#ac3000']),6)
    patch([[x-r*.84,y],[x-r*.89,y-r*.85,x+r*.08,y-r*.98,x+r*.48,y-r*.65],
      [x-r*.4,y-r*.7,x-r*.6,y+r*.28]],'#fff6c88f')
    glint(x-r*.48,y-r*.49,r*.19)
    patch([x+r*.35,y+r*.42,r*.17],'#ffec78a8')
  }

  if(index===0) {
    const star=[]
    for(let i=0;i<20;i++){
      const a=i*tau/20, r=i%2 ? 25 : 40.5
      star.push([50+r*Math.sin(a),49-r*Math.cos(a)])
    }
    jewel(star,amber)
    for(let i=0;i<10;i++) {
      c.save()
      c.translate(50,49)
      c.rotate(i*tau/10)
      patch([[0,-40],[7.7,-23.8],[0,-20]],'#da51008a')
      c.restore()
    }
    gem(50,49,20)
  } else if(index===1) {
    c.translate(0,2)
    for(const x of [26,50,74]) {
      const y=x===50 ? 86 : 79
      jewel([[x,y-20],[x-7,y-11,x-7,y-7],[x-7,y+2,x+7,y+2,x+7,y-7],[x+7,y-11,x,y-20]],blue,5)
      glint(x-3,y-9,1.3)
    }
    jewel([[22,55],[3,53,5,26,23,26],[31,1,65,3,70,24],[93,19,98,51,78,55]],
      glaze('#fcffff','#9be4ff','#5585df'))
    patch([[13,44],[25,57,28,44,33,44],[45,47,57,47,62,38],[73,49,84,41,88,36],
      [88,45,84,52,77,53],[23,53],[16,52,13,44]],'#2773c37e')
    patch([[27,29],[32,10,51,10,59,17],[41,15,33,27]],'#fffffff5')
    glint(18,34,2.3)
  } else if(index===2) {
    jewel([[42,10],[77,10],[56,39],[76,39],[27,88],[41,54],[22,54]],amber)
    patch([[42,10],[77,10],[47,28],[22,54]],'#fff891')
    patch([[56,39],[76,39],[41,53],[27,88]],'#ff8000')
    wire([[77,10],[40,47],[76,39]],1.35)
    wire([[40,47],[27,88]],1.35)
    glint(43,18,2)
  } else if(index===4) {
    jewel([[48,28],[45,15,53,9],[60,10],[52,19,55,29]],'#985522',4.7)
    jewel([[51,28],[58,10,72,11,83,16],[76,32,67,34,51,28]],
      glaze('#a7ed42','#0e985e','#063834'),4.5)
    wire([[54,28],[67,20,76,19]],1.2)
    jewel([[21,45],[17,75,34,77,44,87],[68,79,78,67,75,49]],
      glaze('#ffd66a','#ee8327','#81221c'))
    patch([[25,54],[26,69,28,72,39,78],[32,68,34,58]],'#ffdf90a8')
    glint(37,65,2)
    jewel([[15,45],[17,9,83,22,80,55],[78,61,14,52,15,45]],
      glaze('#b95331','#76281b','#411219'))
    wire([[22,41],[31,35],[38,44],[49,37],[56,47],[66,41],[73,51]],1.45)
  } else if(index===5) {
    gem(64,31,15)
    jewel([[14,73],[39,18],[60,54],[69,37],[88,74],[80,84,20,84,14,73]],
      glaze('#6cebd4','#0b9ea8','#134172'))
    patch([[39,19],[58,55],[45,72]],'#113d72')
    patch([[69,38],[86,73],[75,73]],'#133f78')
    const snow=[[27,45],[36,39],[42,46],[47,40],[54,45]]
    patch([...snow,[39,19]],ice)
    wire(snow)
    patch([[61,54],[68,50],[74,54],[76,52],[69,38]],ice)
    wire([[60,55],[68,50],[74,54],[76,52]],1.2)
    const valley=[[15,73],[37,64,47,78,60,65],[70,61,74,70,87,73]]
    patch([...valley,[80,83,20,83,15,73]],'#5fd699')
    wire(valley,2.2)
  } else if(index===6) {
    for(let i=0;i<8;i++) {
      c.save()
      c.translate(50,49)
      c.rotate(i*tau/8)
      jewel([[0,0],[-38,-54,38,-54,0,0]],ramp(c.createLinearGradient(-10,-34,8,-10),
        ['#fff','#fffdf2','#ffd3d9']),5)
      patch([[0,-12],[-6,-36,4,-28,0,-12]],'#f093a8')
      glint(-4,-34,1.7)
      c.restore()
    }
    gem(50,49,15)
  } else if(index===9) {
    jewel([[10,39],[89,12],[69,84],[46,65],[32,77],[31,53]],ice)
    patch([[31,53],[89,12],[46,65],[32,77]],'#158dbd')
    patch([[37,55],[89,12],[46,65],[32,77]],'#123f77')
    patch([[39,57],[89,12],[70,84]],'#f35444')
    patch([[39,57],[89,12],[54,61]],'#ffac80')
    wire([[31,53],[89,12],[38,57],[69,84]],2.2)
    wire([[38,57],[32,77]],1.6)
  } else if(index===12) {
    c.translate(0,2)
    jewel([[73,34],[89,43],[74,48]],amber,5)
    jewel([[10,52],[37,58],[49,51,46,30,62,27],[79,24,86,46,74,61],
      [61,80,44,72,32,69],[13,79],[21,66]],blue)
    patch([[44,66],[58,43,64,57,79,44],[79,64,62,76,44,66]],'#ff8c39')
    wire([[44,66],[58,43,64,57,79,44]])
    jewel([[53,55],[52,18,27,26,17,12],[16,21,17,27,22,32],
      [16,34,19,40,26,45],[19,52,43,62,53,55]],blue,5)
    wire([[22,32],[32,40,38,41]],1.4)
    wire([[26,45],[33,48,39,49]],1.4)
    jewel([67,37,3.4],'#102036',2)
    glint(66,36,1)
  } else if(index===14) {
    c.translate(0,-1)
    for(const direct of [-1,1]) {
      c.save()
      c.translate(50,49)
      c.scale(direct,1)
      wire([[0,-4],[0,-22,9,-29]],2.1)
      patch([9,-29,2.6],brass)
      jewel([[0,0],[11,-28,44,-47,39,-15],[36,-3,33,0,26,3],
        [52,29,7,55,0,12]],ramp(c.createLinearGradient(36,-27,17,27),
          ['#69efff','#2084c8','#6b177e']),5.5)
      patch([[4,6],[25,4],[50,29,8,50,4,6]],ramp(c.createLinearGradient(24,3,18,31),['#fa645d','#af1856']))
      wire([[1,7],[14,0,26,3]],2.1)
      wire([[1,6],[18,-9,35,-21]],1.5)
      wire([[2,7],[26,-5,30,-1]],1.3)
      wire([[3,8],[18,11,19,33]],1.6)
      jewel([24,17,4],'#fcc86b',2.4)
      glint(26,-19,2.5)
      c.restore()
    }
    jewel([[50,38],[42,41,47,69,50,72],[53,69,58,41,50,38]],'#1c2159',4)
  }
}
