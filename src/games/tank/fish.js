import * as T from 'three'
const {sin,cos,PI,sqrt,pow,max,min,abs}=Math
const skinVS=`
uniform float phase,turn,effort,breath,bite,kind,wing;
varying vec3 local,normalV;
varying vec2 st;
void main(){
  st=uv;local=position;
  vec3 p=position;
  float u=clamp((26.-p.x)/126.,0.,1.);
  float wave=phase-5.0*u;
  float curve=(turn*18.+sin(wave)*(9.+effort*18.));
  float dz=u*u*curve;
  float slope=-(2.*u*curve-5.*u*u*cos(wave)*(9.+18.*effort))/126.;
  float bend=atan(slope);
  float k=cos(bend),q=sin(bend);
  if(kind==1.){
    p.z+=st.x*st.x*(1.8+effort*2.5)*sin(wave-st.x*1.4+p.y*.08);
    if(wing!=0.){
      float sweep=sin(phase*1.35+st.y*.6);
      p.z+=wing*st.x*(4.+6.*sweep);
      p.y+=st.x*4.*cos(phase*1.35);
      p.x+=st.x*3.5*sweep;
    }
  }
  if(kind==0.)p.z*=1.+.036*breath*smoothstep(12.,30.,p.x);
  if(kind==2.)p.y+=sign(p.y-1.)*(bite*1.65+breath*.22);
  p.x+=u*u*u*min(12.,abs(curve)*.26+abs(turn)*2.)-p.z*q;
  p.z=p.z*k+dz;
  p.y+=u*u*1.65*sin(phase*.59+u);
  normalV=normalMatrix*vec3(normal.x*k-normal.z*q,normal.y,normal.z*k+normal.x*q);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const skinFS=`
varying vec3 local,normalV;
varying vec2 st;
uniform float species,kind,seed,clock,depth,wing;
uniform vec3 pigment;
float hash(vec2 p){return fract(sin(dot(p,vec2(53.12,91.7)))*951.527);}
void main(){
 vec3 n=normalize(normalV);
 if(n.z<0.)n=-n;
 vec3 v=local;
 float x=v.x,y=v.y;
 float i=species;
 float alpha=1.;
 float stripe=sin(x*.23+y*.14+seed)+.7*sin(x*.12-y*.28)+.29*sin(y*.83+x*.47);
 float shine=pow(max(0.,dot(n,normalize(vec3(-.25,.62,.76)))),19.);
 vec3 color=pigment;
 if(kind==0.){
   float top=st.y;
   float back=smoothstep(.38,1.,top);
   float belly=smoothstep(.17,.98,-top);
   if(i<.5){
    color=mix(vec3(1.,.31,.025),vec3(1.,.68,.075),.54+.24*stripe);
    color=mix(color,vec3(.91,.18,.015),back*.95);
   }else if(i<1.5){
    color=vec3(.98,.94,.85);
    float mask=stripe+top*.86+.36*sin(x*.32);
    if(mask>.43||distance(vec2(x,y),vec2(40.,11.))<9.)color=vec3(.99,.19,.045);
    if(mask<-.94&&top>-.45)color=vec3(.075,.105,.13);
   }else if(i<2.5){
    color=mix(vec3(.12,.48,.64),vec3(.51,.94,.96),.59+.22*sin(x*.58+sin(y*.25)+.25*stripe));
    if(length(vec2(x+13.,y-1.)*vec2(1.,1.15))<4.2||length(vec2(x+43.,y))<3.)color=vec3(.04,.11,.17);
   }else if(i<3.5){
    color=mix(vec3(1.,.23,.035),vec3(1.,.84,.22),smoothstep(-38.,34.,x+y*.50));
    if(x < -32.&&abs(y)<5.5+stripe)color=vec3(.11,.085,.1);
   }else if(i<4.5){
    color=mix(vec3(.97,.41,.16),vec3(.37,.57,.56),smoothstep(-18.,6.,y-x*.28));
    if(abs(y-.08*x)<1.55)color*=.22;
   }else color=mix(vec3(.64,.84,.91),vec3(1.,.98,.91),.5+.24*stripe);
   color=mix(color,vec3(1.,.91,.76),belly*.84);
   color*=1.-back*.27;
   if(x<23.+y*y*.012){
    vec2 grid=vec2((x-y*y*.008)/4.15,y/3.65);
    grid.x+=mod(floor(grid.y),2.)*.5;
    vec2 f=fract(grid)-.5;
    float tile=hash(floor(grid)+seed);
    float arc=abs(f.x+.35-f.y*f.y*1.5);
    color*=.96+.11*tile-.23*(1.-smoothstep(.02,.14,arc));
    color+=vec3(.98,.86,.6)*(.06+.18*tile)*smoothstep(.05,.5,f.y)*(1.-smoothstep(.25,.52,abs(f.x)));
    shine*=.47+tile*1.7;
    if(i>3.5&&i<4.5&&length(f)<.245)color=vec3(.98,.96,.82);
   }
   float gill=x-24.-.022*y*y+.12*y;
   if(abs(y)<14.)color*=1.-.42*(1.-smoothstep(.0,1.15,abs(gill)));
   if(x>45.&&abs(y-.6+.18*(54.-x))<.57)color*=.40;
   color*=.68+.33*n.z+.26*n.y;
   color+=shine*vec3(.34,.36,.36);
 }else if(kind==1.){
   float ray=pow(.5+.5*cos(st.y*6.28318*17.+st.x*.56),6.);
   float soft=smoothstep(.0,.23,st.x);
   color+=vec3(.38,.29,.17)*ray;
   color=mix(color,vec3(1.,.95,.81),smoothstep(.65,1.,st.x)*.63);
   if(i>1.5&&i<2.5||i>3.5&&i<4.5){
     vec2 d=fract(vec2(st.x*6.,st.y*13.))-.5;
     if(length(d)<.14)color+=.42;
   }
   alpha=(.64+.32*ray-.21*st.x)*(.58+.42*soft);
   color*=.92+.09*sin(st.y*44.+st.x*2.);
 }else if(kind==3.){color*=.8+.22*n.z+.2*n.y;color+=shine*.34;}
 float caustic=sin(.17*x+.13*y+clock*1.4+seed+sin(y*.19+clock)*1.25);
 if(kind<2.)color+=vec3(.065,.1,.096)*smoothstep(.77,1.,caustic)*max(0.,n.y+.15);
 color=mix(color,vec3(.03,.34,.36),.22*(1.-depth));
 gl_FragColor=vec4(color,alpha);
}`
const profiles=[
 [26,16,48,33,0xff8027],[16,12,35,23,0xecc1a0],[26,10,27,22,0x55b0be],
 [18,10,30,19,0xde4018],[25,10,26,23,0xd16d46],[17,12,53,29,0xb7deee]
]
function geometry(n,m,fn){
 const pos=[],uv=[],indices=[]
 for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){
  const t=j/n,v=k/m,p=fn(t,v)
  pos.push(...p.slice(0,3));uv.push(t,p[3]??v)
  let a=j*(m+1)+k
  if(j*k)indices.push(a-m-2,a-1,a,a-m-2,a,a-m-1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 return geo
}
export function blueprint(i,small=false){
 const [h,w,L,H,finColor]=profiles[i],gourami=i===2||i===4,carp=i===1||i===5,veil=i===0||i===5
 const parts=[]
 function add(geo,kind=0,color=0xffffff,side=0){parts.push({geo,kind,color,side})}
 const radii=carp?[.025,.31,.54,.70,.83,.95,1,.99,.96,.88,.77,.65,.51,.37,.25,.206,.22]:
 [ .035,.34,.57,.75,.90,.98,1,.98,.94,.85,.74,.60,.46,.32,.215,.175,.21 ]
 function size(u){
  const k=min(15,Math.floor(16*u)),s=u*16-k
  const a=radii[max(0,k-1)],b=radii[k],c=radii[k+1],d=radii[min(16,k+2)]
  return b+.5*s*(c-a+s*(2*a-5*b+4*c-d+s*(3*(b-c)+d-a)))
 }
 const center=u=>1+sin(PI*u)*(i===0?2.2:1.25)-u
 add(geometry(small?48:80,small?26:48,(u,v)=>{
  let f=size(u),a=2*PI*v,up=cos(a)
  return [55-106*u,center(u)+up*f*h*(up<0?.94:1),sin(a)*f*w,up]
 }))
 function fin(fn,color=finColor,wing=0){add(geometry(small?7:15,small?30:38,fn),1,color,wing)}
 for(let side of (i===0?[-1,1]:[0])){
  fin((t,v)=>{
   let k=v*2-1,lobe=pow(abs(k),.72)
   let len=L*(carp||i===0?.61+.39*lobe:1-.33*pow(abs(k),3))
   let flutter=sin(v*27)*.82*t*t
   return [-47-t*(len+flutter),k*(4+t*(H-4))*(1-.13*pow(abs(k),8)*t)+(veil?5*sin(PI*t)-6*t*t:1.8*t),side*(1+t*7)+2*t*sin(PI*v)]
  })
 }
 fin((t,v)=>{
   let u=(gourami?.4:.285)+v*(gourami?.48:.51),span=pow(max(0,sin(PI*pow(v,.56))),.72)
   return [55-106*u-t*(10+9*v),center(u)+h*size(u)*.9+t*(carp?10:17)*span,0]
 })
 fin((t,v)=>{
  let u=(gourami?.31:.57)+(gourami?.56:.25)*v
  return [55-u*106-16*t,-h*size(u)*.74-t*(gourami?15:12)*pow(sin(v*PI),.65),0]
 })
 function ell(x,y,z,a,b,d,color,kind=3){
  const geo=new T.SphereGeometry(1,small?10:18,small?7:12);geo.scale(a,b,d);geo.translate(x,y,z);add(geo,kind,color)
 }
 for(let side of [-1,1]){
   fin((t,v)=>[23-t*(12+19*v)*(.84+.16*sin(PI*v)),-4-4*v-t*(18-20*v),side*(w*.85+6*t)],finColor,side)
   if(gourami){
     fin((t,v)=>[20-66*t,-h*.62-30*sin(t*1.98)+v*(2-t),side*6],0xffd893,side)
   }else fin((t,v)=>[7-10*v-t*(11+9*v),-h*.58-t*(19-8*v),side*(3+4*t)],finColor,side*.22)
   if(carp)fin((t,v)=>[51-t*6,-1-10*t+v,side*(4+t*4)],0xffdfa6)
   const eyeY=h*.2+1,eyeX=39,z=w*size(16/106)*.93,r=carp?3.25:3.68
   ell(eyeX,eyeY,z*side,r+1,r+.81,1.9,0x402f20)
   ell(eyeX+.3,eyeY,(z+1.15)*side,r,r,1.9,i===2?0xe89e47:0xf5cb67)
   ell(eyeX+.65,eyeY,(z+2.24)*side,r*.72,r*.72,1.45,0x07131b)
   ell(eyeX+1.54,eyeY+1.2,(z+3.57)*side,.78,.78,.42,0xffffff)
   ell(49,4.4,side*w*.33,.75,.6,.6,0x684832)
 }
 ell(54.3,1,0,1.55,1.15,3.4,0x5a3429)
 for(let dy of [-1,1])ell(54.1,1+dy*.86,0,1.52,.8,3.25,0xd28a55,2)
 return parts
}
export function createSchool(){
 const el=document.createElement('canvas')
 if(!el.getContext('webgl2',{alpha:true,antialias:true}))return null
 const renderer=new T.WebGLRenderer({canvas:el,alpha:true,antialias:true})
 renderer.setClearColor(0,0)
 renderer.debug.onShaderError=()=>{lost=true}
 const camera=new T.OrthographicCamera(0,1100,0,-570,1,2000)
 camera.position.z=900
 const scene=new T.Scene(),library=new Map(),models=new Map()
 function create(i,f){
  const group=new T.Group(),common={}
  for(const [name,value] of Object.entries({phase:0,turn:0,effort:0,breath:0,bite:0,species:i,seed:f.mark,depth:1,clock:0}))common[name]={value}
  if(!library.has(i))library.set(i,blueprint(i))
  const mats=new Map()
  for(const {geo,kind,color,side} of library.get(i)){
    const id=[kind,color,side].join('/')
    if(!mats.has(id)){
      let rgb=new T.Color(color).convertLinearToSRGB()
      mats.set(id,new T.ShaderMaterial({vertexShader:skinVS,fragmentShader:skinFS,uniforms:{...common,kind:{value:kind},wing:{value:side},pigment:{value:rgb}},side:T.DoubleSide,transparent:kind===1,depthWrite:kind!==1,forceSinglePass:true}))
    }
    group.add(new T.Mesh(geo,mats.get(id)))
  }
  scene.add(group)
  let entry={group,common,mats};models.set(f,entry);return entry
 }
 let lost=false;el.addEventListener('webglcontextlost',()=>lost=true)
 return (ctx,actors,state,t,W,H)=>{
  if(lost)return false
  if(el.width!==ctx.canvas.width||el.height!==ctx.canvas.height){
   renderer.setSize(ctx.canvas.width,ctx.canvas.height,false);camera.right=W;camera.updateProjectionMatrix()
  }
  for(const [actor,m] of models)if(!actors.includes(actor)){
    scene.remove(m.group);for(let material of m.mats.values())material.dispose();models.delete(actor)
  }
  for(const f of actors){
   let {group,common:u}=models.get(f)||create(state.fish[f.i].i,f)
   group.position.set(f.x,-f.y,f.z)
   group.rotation.set(f.bank,-f.yaw,f.pitch,'YZX')
   group.scale.setScalar(f.size)
   u.phase.value=f.phase;u.turn.value=f.curve;u.breath.value=sin(t*5+f.mark)
   u.effort.value=f.effort;u.bite.value=f.bite;u.clock.value=t;u.depth.value=f.depth
  }
  renderer.render(scene,camera);if(lost)return false;ctx.drawImage(el,0,0,W,H);return true
 }
}
