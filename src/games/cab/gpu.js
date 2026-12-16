// Project the same meshes as the CPU renderer, keeping static geometry on the GPU.
// The transparent instrument canvas sits over the city and receives pointer input.
import {View} from '../ride/render.js'

const vertex=`#version 300 es
layout(location=0) in vec3 world;
layout(location=1) in vec2 uv;
layout(location=2) in vec3 paint;
uniform vec4 transform;
uniform vec4 lens;
out vec2 texCoord;
out vec3 base;
out float metres;
void main(){
  float x = transform.x + dot(world.xz,transform.zw);
  float d = transform.y + dot(world.xz,vec2(transform.w,-transform.z));
  gl_Position=vec4(x*lens.x,(world.y-lens.w)*lens.y+d*lens.z,1.001*d-.28,d);
  texCoord=uv;
  base=paint;
  metres=d;
}`
const fragment=`#version 300 es
precision highp float;
in vec2 texCoord;
in vec3 base;
in float metres;
uniform sampler2D atlas;
uniform vec3 mist;
out vec4 color;
void main(){
  vec4 pixel=texCoord.x<0. ? vec4(base,1.) : texture(atlas,texCoord)*vec4(base,1.);
  if(pixel.a<.45)discard;
  color=vec4(mix(pixel.rgb,mist,clamp((metres-26.)*.005,0.,.92)),1.);
}`

const WIDTH=4096,HEIGHT=2048
function makeProgram(gl){
 const program=gl.createProgram()
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,source);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 return program
}

class Atlas{
 constructor(gl){
  this.gl=gl
  this.rows=[]
  this.used=0
  this.tiles=new WeakMap()
  if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<WIDTH)throw Error('Texture size limit')
  const tex=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,WIDTH,HEIGHT)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  if(gl.getError()!==gl.NO_ERROR)throw Error('No GPU texture memory')
 }
 tile(m){
  const cached=this.tiles.get(m)
  if(cached)return cached
  // The asphalt tile has its own left column. Share other rows by height.
  let row=m.h===1024?{x:0,y:0}:this.rows.find(r=>r.h===m.h&&r.x+m.w<=WIDTH)
  if(!row){
   if(this.used+m.h>HEIGHT)throw Error('City texture capacity exceeded')
   row={x:1024,y:this.used,h:m.h}
   this.rows.push(row);this.used+=m.h
  }
  const {gl}=this,x=row.x,y=row.y
  gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,m.w,m.h,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(m.data.buffer))
  row.x+=m.w
  const uv=[(x+.5)/WIDTH,(y+.5)/HEIGHT,(x+m.w-.5)/WIDTH,(y+m.h-.5)/HEIGHT]
  this.tiles.set(m,uv)
  return uv
 }
}

function fill(faces,data,atlas){
 let n=0
 for(const face of faces){
  const m=face[4],tex=typeof m!=='number',uv=tex?atlas.tile(m):null
  const shade=face[0][0]===face[1][0]&&face[0][1]!==face[3][1]?.87:1
  const r=tex?shade:(m&255)/255*shade,g=tex?shade:(m>>>8&255)/255*shade,b=tex?shade:(m>>>16&255)/255*shade
  for(const i of [0,1,2,0,2,3]){
   const p=face[i]
   data[n++]=p[0];data[n++]=p[1];data[n++]=p[2]
   data[n++]=uv?uv[i===1||i===2?2:0]:-1
   data[n++]=uv?uv[i>=2?3:1]:-1
   data[n++]=r;data[n++]=g;data[n++]=b
  }
 }
 return n
}

class StreetView extends View{
 constructor(canvas,layer,gl){
  super(canvas,true)
  this.gl=gl;this.layer=layer
  const program=makeProgram(gl)
  this.transform=gl.getUniformLocation(program,'transform')
  this.lens=gl.getUniformLocation(program,'lens')
  this.mist=gl.getUniformLocation(program,'mist')
  this.atlas=new Atlas(gl)
  this.cache=new WeakMap()
  this.stream=gl.createBuffer()
  this.data=new Float32Array(1024*48)
  gl.enable(gl.DEPTH_TEST)
  for(let i=0;i<3;i++)gl.enableVertexAttribArray(i)
  this.resize()
 }
 resize(){
  if(!this.gl){super.resize();return}
  const rect=this.ctx.canvas.getBoundingClientRect()
  const ratio=Math.min(2,window.devicePixelRatio||1,1660/rect.width,1080/rect.height)
  const w=this.w=this.ctx.canvas.width=Math.max(1,Math.round(rect.width*ratio))
  const h=this.h=this.ctx.canvas.height=Math.max(1,Math.round(rect.height*ratio))
  this.layer.width=Math.round(w*this.quality);this.layer.height=Math.round(h*this.quality)
  this.gl.viewport(0,0,this.layer.width,this.layer.height)
  this.f=Math.max(w*.635,h*.59);this.hz=h*.421
 }
 begin(p,rain){
  this.s=Math.sin(p.yaw);this.c=Math.cos(p.yaw);this.x=p.x;this.z=p.z;this.eye=1.39
  this.ctx.clearRect(0,0,this.w,this.h)
  this.layer.classList.toggle('wet',!!rain)
  this.layer.classList.toggle('outside',this.hz<this.h*.35)
  const gl=this.gl
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform3f(this.mist,rain?.77:1,rain?.81:.91,rain?.82:.77)
 }
 draw(mesh,ox=0,oz=0,turn=0){
  const gl=this.gl
  if(!mesh.faces.length)return
  let buffer=this.cache.get(mesh)
  if(!buffer){
   const count=mesh.faces.length*48
   if(this.data.length<count)this.data=new Float32Array(count*2)
   fill(mesh.faces,this.data,this.atlas)
   buffer=mesh.fixed?gl.createBuffer():this.stream
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   gl.bufferData(gl.ARRAY_BUFFER,this.data.subarray(0,count),mesh.fixed?gl.STATIC_DRAW:gl.STREAM_DRAW)
   if(mesh.fixed)this.cache.set(mesh,buffer)
  }else gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0)
  gl.vertexAttribPointer(1,2,gl.FLOAT,false,32,12)
  gl.vertexAttribPointer(2,3,gl.FLOAT,false,32,20)
  const cs=Math.cos(turn),sn=Math.sin(turn)
  gl.uniform4f(this.transform,(ox-this.x)*this.c+(oz-this.z)*this.s,(ox-this.x)*this.s-(oz-this.z)*this.c,cs*this.c+sn*this.s,cs*this.s-sn*this.c)
  gl.uniform4f(this.lens,2*this.f/this.w,2*this.f/this.h,1-2*this.hz/this.h,this.eye)
  gl.drawArrays(gl.TRIANGLES,0,mesh.faces.length*6)
 }
 finish(){}
}

export function driverView(canvas,recover){
 const layer=document.createElement('canvas')
 layer.id='street'
 layer.setAttribute('aria-hidden','true')
 try{
  const gl=layer.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'})
  if(gl){
   const view=new StreetView(canvas,layer,gl)
   canvas.before(layer)
   layer.addEventListener('webglcontextlost',recover,{once:true})
   return view
  }
 }catch(e){console.warn('Using canvas rendering',e)}
 return new View(canvas)
}
