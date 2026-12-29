import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {floorMap,tableMap,windowMap,curtainMap,printMap,glowMap} from './textures.js'

export function createRoom(scene,length,puddles,people){
  const room=new T.Group()
  scene.add(room)
  const stations=[]
  for(let z=-3;z>=-length+2;z-=4)stations.push(z)
  const hemi=new T.HemisphereLight(0xfff1dc,0xe89a67,1.8)
  const sun=new T.DirectionalLight(0xffe4bc,1.72)
  sun.position.set(-5,7,3)
  const bounce=new T.DirectionalLight(0xbbeaff,.66)
  bounce.position.set(1,2,-4)
  room.add(hemi,sun,bounce)

  const solid=new T.MeshLambertMaterial({vertexColors:true})
  const emissive=new T.MeshBasicMaterial({vertexColors:true})
  const mapped=map=>new T.MeshBasicMaterial({map})
  const floor=mapped(floorMap(length,stations,puddles))
  const windowView=mapped(windowMap())
  const menu=mapped(printMap())
  const tabletops=mapped(tableMap())
  const banner=mapped(curtainMap())
  const glow=new T.MeshBasicMaterial({map:glowMap(),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const block=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  const tubes=new Map(),leaf=new T.SphereGeometry(1,7,5)
  const batches=new Map()
  const transform=new T.Matrix4(),rotation=new T.Quaternion(),angles=new T.Euler()
  const position=new T.Vector3(),size=new T.Vector3(),tint=new T.Color()
  // Bake all fixed transforms, colors and UV crops into one draw per material.
  function put(model,x,y,z,w,h,d,color,mat=solid,rx=0,ry=0,rz=0,crop){
    const g=model.clone()
    transform.compose(position.set(x,y,z),rotation.setFromEuler(angles.set(rx,ry,rz,'YXZ')),size.set(w,h,d))
    g.applyMatrix4(transform)
    if(mat.vertexColors){
      const n=g.attributes.position.count
      const rgb=new Float32Array(n*3)
      tint.setHex(color)
      for(let i=0;i<n;i++)tint.toArray(rgb,i*3)
      g.setAttribute('color',new T.BufferAttribute(rgb,3))
    }
    if(crop){
      const uv=g.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setX(i,crop[0]+uv.getX(i)*crop[1])
    }
    if(!batches.has(mat))batches.set(mat,[])
    batches.get(mat).push(g)
  }
  function box(x,y,z,w,h,d,color,mat=solid,ry=0){
    put(block,x,y,z,w,h,d,color,mat,0,ry)
  }
  function rod(x,y,z,r,h,col,ratio=1,mat=solid,segments=10,open=false){
    const key=segments+'/'+ratio+'/'+open
    if(!tubes.has(key))tubes.set(key,new T.CylinderGeometry(1,ratio,1,segments,1,open))
    put(tubes.get(key),x,y,z,r,h,r,col,mat)
  }
  function panel(x,y,z,w,h,ry,mat,crop){
    put(plane,x,y,z,w,h,1,0xffffff,mat,0,ry,0,crop)
  }
  const pi=Math.PI,wood=0x703524,dark=0x40231d,trim=0xaa5c2c,cream=0xffdfae
  const span=length+7,mid=-(length+1)/2,far=-length-4
  put(plane,0,0,mid,8,span,1,0xffffff,floor,-pi/2)
  for(const p of people)if(p.kind==='guest'){
    const x=p.seat
    rod(x,.34,-p.y,.24,.09,0x9b3623)
    rod(x,.275,-p.y,.215,.055,wood)
    for(const dx of [-.14,.14])for(const dz of [-.12,.12])box(x+dx,.135,-p.y+dz,.043,.27,.043,dark)
  }
  box(0,3.69,mid,8,.2,span,0x8d4c2c)
  for(let i=-14;i<=14;i++)box(i*.27,3.586,mid,.014,.013,span,dark)
  for(const x of [-3.46,-1.64,0,1.64,3.46])box(x,3.44,mid,.177,.24,span,dark)
  for(let z=1;z>far;z-=2){
    box(0,3.47,z,8,.24,.15,wood)
    box(0,3.326,z,7.94,.052,.19,dark)
    box(0,3.297,z,7.68,.01,.045,trim)
  }

  function plant(x,y,z,s){
    rod(x,y+.018*s,z,.28*s,.025*s,0x492a21)
    rod(x,y+.216*s,z,.275*s,.4*s,0x408279,.73)
    rod(x,y+.39*s,z,.29*s,.09*s,0x224841)
    rod(x,y+.445*s,z,.265*s,.025*s,dark)
    rod(x,y+.525*s,z,.068*s,.169*s,0x365b3f,1.46)
    for(let i=0;i<17;i++){
      const a=i*2.39996,outer=i/16
      const r=s*outer*.265
      const leafH=s*(.39-.15*outer)
      put(leaf,x+r*Math.sin(a),y+(.76-.231*outer)*s,z+r*Math.cos(a),
        .083*s,leafH,.036*s,[0x4b8d5f,0x719d48,0x266747,0x8dbd55][i%4],solid,outer*1.32,a,0)
    }
  }
  function lantern(x,y,z,paper){
    rod(x,(3.38+y)/2,z,.012,3.38-y,dark)
    const r=paper ? .198 : .227
    const width=i=>r*Math.sqrt(1-(i/7.2)**2)
    const paint=paper?[0xfff6bb,0xffedaa,0xffdd88,0xffca6c,0xffb156,0xf89339]:
      [0xff7840,0xff6733,0xff5025,0xeb391e,0xcd2522,0xaa171c]
    for(let i=-5;i<=5;i++){
      const top=width(i+.5),bottom=width(i-.5)
      rod(x,y+i*.056,z,top,.056,paint[Math.abs(i)],bottom/top,emissive,16,true)
      rod(x,y+i*.056+.028,z,top+.002,.006,paper?0xde8836:0x9c1715,1,emissive,16,true)
    }
    for(const sign of [-1,1])rod(x,y+.33*sign,z,r*.683,.066,0x2f2020,1,solid,16)
    rod(x,y-.368,z,.087,.012,0xffe28d,1,emissive)
    panel(x,y,z+r+.014,1.32,1.5,0,glow)
  }
  function bench(x,z,dir){
    box(x,.235,z,1.38,.4,.62,dark)
    box(x,.264,z,1.34,.294,.65,trim)
    box(x,.412,z,1.52,.068,.72,0xaf402a)
    box(x,.446,z,1.52,.018,.72,0xd76330)
    box(x,.674,z+dir*.328,1.49,.83,.12,dark)
    box(x,.748,z+dir*.345,1.43,.55,.115,wood)
    for(let i=-3;i<=3;i++)box(x+i*.194,.735,z+dir*.35,.159,.55,.144,0x9b4d27)
    box(x,1.046,z+dir*.32,1.54,.065,.17,trim)
    box(x,.744,z+dir*.234,1.42,.48,.081,0xa03924)
  }
  function condiment(x,y,z){
    rod(x,y+.009,z,.112,.014,dark)
    rod(x,y+.107,z,.077,.19,0x44251e)
    rod(x,y+.103,z,.079,.101,cream)
    rod(x,y+.225,z,.063,.056,0xd93222,1.25)
    rod(x,y+.255,z,.039,.016,dark)
  }
  function meal(x,y,z){
    box(x,y+.004,z,.63,.006,.46,0x6a3123)
    rod(x,y+.02,z,.199,.027,0x182b31)
    rod(x,y+.101,z,.2,.153,0xecdbba,.56,solid,16)
    rod(x,y+.156,z,.197,.027,0x165569,1,solid,16)
    rod(x,y+.18,z,.18,.006,0xab431f)
    rod(x+.045,y+.188,z,.063,.012,0xffdc81)
    for(let i=0;i<2;i++)box(x+.248+i*.023,y+.012,z,.014,.011,.369,0xf5c678)
  }
  function table(x,z,w,target){
    const y=target ? .8 : .76
    const depth=target ? 1.2 : 1.25
    for(const s of [-1,1])for(const d of [-1,1]){
      box(x+(w/2-.174)*s,(y-.1)/2,z+d*.45,.098,y-.1,.098,wood)
    }
    box(x,y-.122,z,w-.19,.092,1.05,dark)
    box(x,y-.052,z,w-.008,.103,depth-.008,trim)
    box(x,y-.026,z,w,.018,depth,0xe29b52)
    put(plane,x,y+.001,z,w,depth,1,0xffffff,tabletops,-pi/2,0,0,
      target ? [.5,.5] : x>0 ? [0,.5] : [.5,-.5])
    if(target){
      condiment(1.08,y,z-.22)
      plant(-1.07,y,z-.22,.41)
      box(0,y+.005,z,1.1,.007,.72,0x224648)
      for(const s of [-1,1])box(0,y+.01,z+s*.3,1.06,.002,.013,0xd5a05f)
      return
    }
    const side=Math.sign(x)
    for(const d of [-1,1]){
      bench(x,z+d*1.02,d)
      meal(x,y,z+d*.337)
    }
    const u=x+side*.54
    condiment(u,y,z-.193)
    rod(u,y+.115,z+.126,.11,.23,0x21504b)
    rod(u,y+.205,z+.126,.113,.023,0xffc982)
    for(let j=0;j<7;j++){
      const a=j*2.4
      put(block,u+Math.cos(a)*.056,y+.296,z+.126+Math.sin(a)*.057,.014,.308+j*.011,.014,0xe6b272,solid,0,0,.22*Math.cos(a))
    }
    rod(x-side*.5,y+.087,z+.25,.073,.172,0xe4dac6)
    rod(x-side*.5,y+.174,z+.25,.062,.006,0xb78127)
  }

  for(const side of [-1,1]){
    const x=3.86*side,rot=-side*pi/2
    box(x,1.8,mid,.14,3.6,span,0xd09457)
    box(x-side*.089,.469,mid,.067,.926,span,wood)
    for(let z=2.8;z>far;z-=.25)box(x-side*.122,.45,z,.043,.88,.023,dark)
    box(x-side*.15,.09,mid,.16,.18,span,dark)
    box(x-side*.167,.955,mid,.198,.092,span,trim)
    box(x-side*.2,2.93,mid,.233,.126,span,dark)
    box(x-side*.21,2.84,mid,.153,.032,span,0xffb95f,emissive)
    for(let i=0,z=1;z>far+1;z-=4,i++){
      if(side<0){
        panel(x+.088,1.916,z,3.68,1.794,rot,windowView,i%2?[1,-1]:undefined)
        for(const d of [-1.83,-.91,0,.91,1.83])box(x+.147,1.92,z+d,.113,1.82,.058,dark)
        for(const y of [1.43,2.48,2.68])box(x+.144,y,z,.102,.042,3.69,wood)
        box(x+.195,1.012,z,.316,.071,3.73,0xbb7137)
      }else{
        // Framed woodblock landscape and display shelves with ceramic bottles.
        box(x-.082,1.98,z,.1,1.524,1.16,dark)
        box(x-.145,1.98,z,.03,1.457,1.082,cream)
        panel(x-.168,1.98,z,.956,1.34,rot,menu,i%2?[1,-1]:undefined)
        for(const dz of [-1.205,1.205]){
          box(x-.1,1.937,z+dz,.091,1.585,1.027,dark)
          for(let j=0;j<3;j++){
            const y=1.195+j*.513
            box(x-.196,y,z+dz,.44,.059,1.085,trim)
            for(let k=-1;k<=1;k++){
              const q=z+dz+k*.294,col=[0x558073,0xd9bd92,0x9c5136,0x334453][(j+k+i+5)%4]
              rod(x-.245,y+.163,q,.107,.265,col)
              rod(x-.245,y+.321,q,.053,.082,col,1.89)
              rod(x-.245,y+.385,q,.053,.071,col)
              rod(x-.245,y+.16,q,.113,.124,cream,1,solid,10,true)
            }
          }
        }
      }
      box(x-side*.21,1.775,z-1.985,.256,3.55,.226,dark)
      box(x-side*.342,1.81,z-1.985,.023,3.4,.117,trim)
      if(z<2&&z>far+2)plant(x-side*.451,0,z-1.87,.865)
    }
    for(let i=0;i<stations.length;i++){
      const z=stations[i]
      table(side*2.41,z,1.58,false)
      lantern(side*1.878,2.45,z+.66,i%3===1)
      lantern(side*2.56,2.53,z+2.25,true)
    }
  }
  box(0,1.82,far,8,3.65,.22,wood)
  for(let i=-19;i<=19;i++)box(i*.2,1.71,far+.148,.141,3.42,.12,trim)
  for(const s of [-1,1]){
    panel(2.78*s,1.86,far+.239,1.44,1.793,0,windowView,[s>0 ? .49 : .05,.396])
    for(let i=-2;i<=2;i++)box(2.78*s+i*.355,1.86,far+.252,.04,1.81,.043,dark)
    for(const y of [.97,1.86,2.735])box(2.78*s,y,far+.255,1.47,.057,.06,dark)
    plant(s*1.96,0,far+1.61,1.35)
    lantern(s*1.43,2.25,far+.975,false)
  }
  box(0,1.98,far+.285,3.09,2.31,.09,dark)
  box(0,3.022,far+.37,3.446,.097,.11,0xefbd6a)
  for(let i=0;i<3;i++){
    const x=(i-1)*.954
    panel(x,2.236,far+.421,.926,1.4,0,banner,[i/3,1/3])
    for(const a of [-1,1])box(x+a*.307,2.984,far+.429,.108,.179,.093,0x1f5155)
  }
  table(0,-length-1.65,2.85,true)
  bench(0,-length-2.67,-1)

  for(const [material,parts] of batches){
    const whole=mergeGeometries(parts,false)
    room.add(new T.Mesh(whole,material))
    for(const part of parts)part.dispose()
  }
  batches.clear()
  for(const model of [block,plane,leaf,...tubes.values()])model.dispose()
  return ()=>{
    scene.remove(room)
    room.traverse(obj=>{
      if(!obj.isMesh)return
      obj.geometry.dispose()
      obj.material.map?.dispose()
      obj.material.dispose()
    })
  }
}
