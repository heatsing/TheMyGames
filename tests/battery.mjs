import {Round, crossed} from '../src/games/battery/logic.js'
import assert from 'node:assert/strict'
for(let n=0;n<8;n++){
 let g=new Round(n)
 let wait=t=>{for(let i=0;i<Math.round(t*60);i++)g.step(1/60)}
 function drag(a,b){g.down({...a});assert.ok(g.drag,n+' '+JSON.stringify(a));wait(.1);g.move(b);g.up();wait(.1)}
 wait(5);assert.equal(g.phase,'ready')
 if(n===2){
  drag(g.plug,g.phone);assert.ok(!g.lock);drag({x:68,y:200},{x:-65,y:363})
 }
 if(n===3){
  assert.ok(crossed(g.path).size>0)
  drag(g.nodes[0],{x:-145,y:620})
  drag(g.nodes[1],{x:-27,y:560})
  if(!g.solved)drag(g.nodes[2],{x:-30,y:430})
  if(!g.solved)drag(g.nodes[3],{x:128,y:480})
  assert.ok(g.solved)
 }
 if(n===4){drag(g.adapter,{x:0,y:600});drag(g.plug,g.socket);assert.ok(g.power)}
 if(n===6)for(let j=0;j<2;j++)drag({x:0,y:386},{x:118,y:387})
 if(n===7){g.down({...g.plug});for(let i=0;i<80;i++){g.move({...g.phone});g.step(1/60)}}
 else drag(g.plug,g.phone)
 if(n===5){wait(.5);assert.ok(g.lock);g.down({x:0,y:510});g.move({x:Math.sign(g.target)*59,y:524})}
 wait(2);console.log(n+1,g.phase,g.stars);assert.equal(g.phase,'won')
 g=new Round(n);g.down(n===3?g.nodes[1]:n===4?g.adapter:g.plug);wait(45);assert.equal(g.phase,'lost')
}
