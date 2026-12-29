import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Each independently animated part is a single vertex-coloured mesh. Parts
// shared by several tables are built only once, including the facial details.
const fabric=new T.MeshLambertMaterial({vertexColors:true})
const shapes=new Map()
const ink=0x261d27,cream=0xfff2ce,white=0xfff9ee,red=0xbd3024
const v=(x,y,z)=>new T.Vector3(x,y,z)
const layer=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group()
  g.position.set(x,y,z);parent.add(g)
  return g
}
function part(parent,key,build){
  if(!shapes.has(key)){
    const pieces=[]
    function add(g,col,x,y,z,rx=0,ry=0,rz=0){
      g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
      const c=new T.Color(col),n=g.attributes.position.count
      const colors=new Float32Array(n*3)
      for(let i=0;i<n;i++)c.toArray(colors,i*3)
      g.setAttribute('color',new T.BufferAttribute(colors,3))
      pieces.push(g)
    }
    function ball(col,x,y,z,w,h=w,d=w,tilt=0,n=10){
      const g=new T.SphereGeometry(1,n,Math.max(5,Math.round(n*.65)))
      add(g.scale(w,h,d),col,x,y,z,0,0,tilt)
    }
    function link(col,a,b,r,end=r,n=9){
      const start=v(...a),finish=v(...b),dir=finish.clone().sub(start)
      const g=new T.CylinderGeometry(end,r,dir.length(),n)
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize()))
      start.lerp(finish,.5)
      add(g,col,start.x,start.y,start.z)
    }
    function curl(col,r,...pts){
      const path=new T.CatmullRomCurve3(pts.map(p=>v(...p)))
      add(new T.TubeGeometry(path,pts.length*2,r,5,false),col,0,0,0)
    }
    build(ball,link,curl,add)
    shapes.set(key,mergeGeometries(pieces))
  }
  const mesh=new T.Mesh(shapes.get(key),fabric)
  parent.add(mesh);return mesh
}

function ground(){
  const n=32,data=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){
    const d=Math.hypot((i%n-15.5)/16,(Math.floor(i/n)-15.5)/16)
    data.set([255,255,255,Math.round(130*Math.max(0,1-d*d)**2)],i*4)
  }
  const alpha=new T.DataTexture(data,n,n)
  alpha.magFilter=T.LinearFilter;alpha.needsUpdate=true
  return new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:alpha,color:0x351524,transparent:true,depthWrite:false}))
}
const footfall=ground()
function shadow(parent,w,h){
  const m=footfall.clone()
  m.scale.set(w,1,h);m.position.y=.012;parent.add(m)
}

// Hair, complexion, jacket, accent and trousers.
const looks=[
  [0x30202a,0xffc093,0xf09c17,0x88382b,0x28354f],
  [0x6e342b,0xffbf98,0x238579,0xfcd889,0x24465c],
  [0x342532,0xd8865d,0xc6424e,0xfbd699,0x513947],
  [0x24222d,0xffd4a6,0x3c73a3,0xece8d4,0x363646],
  [0x96512b,0xffc08d,0x7f486f,0xffd980,0x303439],
  [0x33232b,0xbb734d,0x4b6955,0xffecb8,0x342733]
]
function face(parent,i,waiter){
  const [hair,skin]=looks[i],glasses=!waiter&&(i===0||i===4)
  return part(parent,'face'+i+waiter,(ball,link,curl,add)=>{
    ball(skin,0,0,0,.198,.203,.188,0,22)
    for(const s of [-1,1]){
      ball(skin,s*.194,-.02,0,.036,.049,.033)
      ball(0xde8464,s*.215,-.022,.017,.013,.027,.012)
      ball(ink,.071*s,-.011,.173,.018,.027,.012)
      ball(white,.071*s-.005,-.001,.183,.006)
      ball(0xe48971,.112*s,-.055,.148,.024,.011,.006,s*.12)
      ball(hair,.076*s,.037,.168,.028,.007,.007,-s*.14)
      if(glasses){
        add(new T.TorusGeometry(.053,.0055,5,18),0x492c23,s*.076,-.014,.191,0,s*.23)
        link(0x492c23,[s*.128,-.014,.179],[s*.202,-.006,.03],.005)
      }
    }
    if(glasses)link(0x492c23,[-.026,-.013,.204],[.026,-.013,.204],.005)
    ball(skin,0,-.047,.179,.019,.015,.017)
    curl(0x843930,.005,[-.029,-.077,.172],[0,-.087,.17],[.029,-.077,.172])
    // Swept fringe, nape, temples and a few different silhouettes.
    ball(hair,0,.035,-.062,.208,.202,.169,0,16)
    ball(hair,0,.133,-.006,.207,.127,.202,0,16)
    for(const s of [-1,1]){
      ball(hair,.174*s,.065,.044,.039,.111,.066,-s*.14)
      if(!waiter&&(i===1||i===4)){
        ball(hair,.177*s,-.045,-.084,.069,.198,.113,s*.1)
        ball(hair,.166*s,-.005,.025,.036,.153,.051,s*.09)
      }
    }
    if(waiter){
      for(let j=-2;j<=2;j++)ball(hair,j*.077,.176,.067,.07,.076,.074)
      link(red,[0,.085,-.005],[0,.151,-.005],.219,.216,24)
      link(cream,[0,.093,-.005],[0,.101,-.005],.22,.22,24)
      ball(red,.205,.119,-.079,.045)
      ball(red,.249,.111,-.118,.068,.025,.033,-.35)
      ball(red,.215,.066,-.115,.027,.076,.029,.39)
    }else if(i===2||i===5){
      for(let j=-2;j<=2;j++){
        ball(hair,j*.073,.144-.009*j*j,.123-.018*j*j,.08,.08,.079)
        ball(hair,j*.067,.214-.011*j*j,.02,.08,.079,.08)
      }
      if(i===2)ball(hair,.04,.26,-.11,.107,.116,.115)
    }else{
      ball(hair,-.057,.137,.133,.143,.065,.066,.32,15)
      ball(hair,.122,.129,.102,.064,.103,.071,.55,15)
      if(i===1)ball(hair,0,.196,-.19,.111,.135,.109)
      if(i===3)ball(hair,.024,.218,.044,.122,.058,.07,.34)
    }
  })
}
function body(parent,i,waiter,seated){
  const [,skin,shirt,trim,pants]=looks[i],coat=waiter?cream:shirt
  return part(parent,'coat'+i+waiter+seated,(ball,link,curl)=>{
    ball(pants,0,.019,0,.18,.107,.113)
    link(coat,[0,.013,0],[0,.349,0],.19,.174,16)
    ball(coat,0,.337,0,.199,.088,.15)
    link(skin,[0,.407,0],[0,.503,0],.071,.065)
    ball(waiter?red:trim,0,.414,0,.117,.035,.116)
    if(waiter){
      // Apron with a sash, narrow straps and a brass fastener.
      link(0x263248,[0,-.049,0],[0,.166,0],.206,.199,18)
      link(0x42536d,[0,.145,0],[0,.173,0],.202,.202,18)
      ball(0x263248,0,.213,.145,.136,.151,.048)
      for(const s of [-1,1]){
        link(0x263248,[.105*s,.316,.145],[.114*s,.402,.031],.016)
        ball(0xf0b756,.105*s,.31,.156,.012)
      }
    }else{
      link(trim,[0,.008,0],[0,.032,0],.193,.192,18)
      if(i%2===0){
        for(let j=0;j<4;j++)ball(trim,0,.12+j*.069,.181-j*.003,.011)
      }else{
        curl(trim,.018,[-.115,.396,.049],[-.069,.336,.166],[.004,.314,.181],[.073,.336,.164],[.115,.396,.049])
        for(const s of [-1,1])link(cream,[s*.037,.322,.18],[s*.045,.215,.184],.005)
      }
    }
    if(seated){
      for(const s of [-1,1]){
        const x=s*.107
        link(pants,[x,.02,0],[x,.008,.349],.088,.075)
        ball(pants,x,.004,.348,.077)
        link(pants,[x,0,.347],[x,-.59,.309],.072,.061)
        ball(ink,x,-.62,.36,.078,.054,.132)
        const elbow=[.224*s,.114,.132]
        link(shirt,[.178*s,.341,0],elbow,.079,.064)
        ball(shirt,...elbow,.065)
        const hand=s===1?.38:.31
        link(shirt,elbow,[s*.171,hand-.027,.288],.065,.051)
        ball(skin,.153*s,hand,.309,.053,.048,.061)
      }
      for(const x of [-.009,.009])link(0x834024,[.191+x,.397,.245],[.045+x,.479,.537],.005)
    }
  })
}
function armature(parent,i,waiter){
  const [,skin,shirt,trim]=looks[i]
  return part(parent,'sleeve'+i+waiter,(ball,link)=>{
    const cuff=waiter?cream:shirt
    ball(cuff,0,0,0,.079)
    link(cuff,[0,0,0],[0,-.239,0],.08,.064)
    ball(cuff,0,-.236,0,.064)
    const reach=waiter?[0,-.151,.254]:[0,-.441,.058]
    link(cuff,[0,-.234,0],reach,.064,.049)
    link(waiter?0x253452:trim,reach,[0,reach[1]+(waiter?.005:-.018),reach[2]+(waiter?.018:.004)],.051,.051)
    ball(skin,0,reach[1]-(waiter?0:.043),reach[2]+(waiter?.043:.015),.053,.062,.062)
    ball(skin,0,reach[1]-.019,reach[2]+.064,.031,.04,.032)
  })
}
function tray(parent){
  return part(parent,'tray',(ball,link)=>{
    link(0x40202a,[0,.242,.34],[0,.264,.34],.315,.321,24)
    link(red,[0,.26,.34],[0,.271,.34],.322,.322,24)
    link(white,[0,.27,.34],[0,.38,.34],.083,.151,24)
    link(0x35538c,[0,.348,.34],[0,.36,.34],.133,.14,24)
    link(0xd76a1b,[0,.379,.34],[0,.382,.34],.144,.144,24)
    ball(cream,.06,.383,.32,.051,.023,.041)
    ball(0xff9823,.06,.401,.32,.023,.012,.021)
    for(let n=0;n<6;n++)ball(0x55962b,-.04+.026*Math.cos(n),.387,.32+.044*Math.sin(n),.016,.007,.013)
    for(const x of [-.009,.009])link(0xa95319,[-.16,.383,.33+x],[.205,.401,.386+x],.006)
  })
}
function human(seed,waiter,seated){
  const i=seed%looks.length,pants=waiter?0x263248:looks[i][4]
  const root=new T.Group(),hips=layer(root,0,seated?.56:.69),upper=layer(hips)
  const head=face(upper,i,waiter)
  if(seated)upper.scale.set(.86,.83,.91)
  head.position.set(0,.646,.007)
  body(upper,i,waiter,seated)
  const limbs=[]
  if(!seated){
    shadow(root,.94,.65)
    for(const s of [-1,1]){
      const knee=part(hips,'thigh'+pants,(ball,link)=>{
        link(pants,[0,.018,0],[0,-.298,0],.089,.072)
        ball(pants,0,-.296,0,.074)
      })
      knee.position.set(.098*s,0,0)
      const foot=part(knee,'shin'+pants,(ball,link)=>{
        link(pants,[0,.015,0],[0,-.306,0],.072,.058)
        ball(ink,0,-.321,.039,.078,.064,.132)
        ball(cream,0,-.354,.042,.079,.031,.134)
      })
      foot.position.set(0,-.298,0)
      const arm=armature(upper,i,waiter)
      arm.position.set(.198*s,.336,0)
      limbs.push({s,knee,foot,arm})
    }
    if(waiter)tray(upper)
  }
  const offset=seed*1.71
  function animate(time,pace=0,reaction=0,rise=1){
    const t=time*7.3+offset,gait=Math.sin(t)*pace
    head.rotation.y=Math.sin(time*.93+offset)*(seated?.36:.1)
    head.rotation.x=(seated?.1:.015)+Math.sin(time*2.5+offset)*.043-.27*reaction
    head.rotation.z=Math.sin(time*1.6+offset)*.037+reaction*.115
    upper.rotation.x=-.18*reaction
    if(seated)return
    const sit=1-rise*rise*(3-2*rise),push=Math.sin(Math.PI*rise)
    upper.rotation.x+=.32*push+.08*sit
    head.rotation.y+=.42*sit
    hips.position.y=.69-.042*gait*gait+.005*Math.sin(time*3)+.035*reaction-.27*sit
    upper.rotation.y=gait*(waiter?.04:.12)
    upper.rotation.z=.031*gait
    for(const {s,knee,foot,arm} of limbs){
      const bend=.59*Math.max(0,Math.cos(t)*s)*pace
      knee.rotation.x=-.39*gait*s-bend*.6-1.43*sit
      foot.rotation.x=bend+.05+1.43*sit
      arm.rotation.x=waiter?-.13*reaction:gait*s*.43-.15*reaction-.88*sit-.36*push
      arm.rotation.z=s*(.072+(waiter?.04:.58)*reaction)
    }
  }
  return {root,animate}
}

function tabby(seed){
  const root=new T.Group(),body=layer(root,0,.241),orange=0xf78d26,stripe=0xaf491d
  shadow(root,.64,.98)
  part(body,'tabby',ball=>{
    ball(orange,0,0,-.012,.138,.141,.267)
    ball(cream,0,-.041,.039,.125,.118,.221)
    for(let i=-1;i<=1;i++)ball(stripe,0,.079,-.068+i*.082,.124,.066,.022)
  })
  const head=part(body,'catFace',(ball,link,curl)=>{
    ball(orange,0,0,0,.168,.149,.139,0,16)
    for(const s of [-1,1]){
      link(orange,[s*.093,.076,.006],[s*.136,.215,.004],.083,.01,6)
      link(0xe68571,[s*.101,.115,.066],[s*.131,.189,.024],.044,.005,5)
      ball(cream,s*.04,-.053,.11,.071,.055,.038)
      ball(ink,s*.063,.008,.128,.021,.027,.012)
      ball(white,s*.063-.004,.017,.14,.006)
      for(let j=0;j<2;j++)curl(ink,.002,[s*.076,-.042+j*.015,.142],[s*.14,-.048+j*.025,.127],[s*.196,-.061+j*.048,.121])
      curl(ink,.003,[0,-.048,.15],[s*.014,-.062,.149],[s*.033,-.056,.149])
    }
    ball(0xc05750,0,-.036,.154,.017,.011,.009)
    for(let i=-1;i<=1;i++)ball(stripe,.036*i,.117,.085,.012,.058,.023,i*.24)
  })
  head.position.set(0,.085,.219)
  const tail=part(body,'tail',(ball,link,curl)=>{
    curl(orange,.034,[0,0,0],[.02,.054,-.104],[.013,.183,-.161],[.01,.274,-.11])
    ball(cream,.01,.278,-.112,.036,.049,.043)
  })
  tail.position.set(0,.036,-.224)
  const paws=[]
  for(const x of [-1,1])for(const z of [-1,1]){
    const leg=part(body,'catLeg',(ball,link)=>{
      link(orange,[0,0,0],[0,-.149,0],.056,.039)
      ball(cream,0,-.149,.012,.047,.042,.061)
    })
    leg.position.set(.079*x,-.047,.146*z)
    paws.push({leg,phase:x*z})
  }
  return {root,animate(time,pace=0,reaction=0){
    const t=11*time+seed
    body.position.y=.241+.012*pace*Math.sin(t*2)+reaction*.049
    tail.rotation.z=.65*Math.sin(time*3.3)
    head.rotation.x=-.21+.06*Math.sin(t)-reaction*.3
    head.rotation.z=.09*Math.cos(time*2.1)
    for(const {leg,phase} of paws)leg.rotation.x=phase*.62*pace*Math.sin(t)
  }}
}

export function guest(kind,seed=0){
  const index=Math.abs(Math.trunc(seed))
  return kind==='cat'?tabby(index):human(index,kind==='waiter',kind==='seated')
}
