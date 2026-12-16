import assert from 'node:assert/strict'
import {start,throwHand,advance,gesture,rivals} from '../src/games/hands/duel.mjs'
for(let move=0;move<3;move++)for(let rival=0;rival<3;rival++){
 let g=throwHand({...start(),round:rival},move)
 assert.equal(g.rival,rival)
 assert.equal(g.result,move===rival?0:(rival+1)%3===move?1:-1)
}
assert.deepEqual([-45,-4,0,2,45].map(dx=>gesture(dx,20)),[0,1,1,1,2])
let g=start()
for(const moves of [[1,2,0],[2,0,1],[0,2,1]]){
 for(const move of moves)g=throwHand(g,move)
 assert.equal(g.over,true)
 assert.equal(g.you,3)
 assert.equal(g.streak,(g.level+1)*3)
 assert.equal(g.champion,g.level===2)
 assert.equal(throwHand(g,2),g)
 g=advance(g)
}
assert.deepEqual(g,start())
for(let i=0;i<rivals.length;i++){
 let g=start(i)
 for(let j=0;j<7;j++)g=throwHand(g,rivals[i].move(g))
 assert.equal(g.over,false)
 assert.equal(g.you+g.them,0)
 for(let j=0;j<3;j++)g=throwHand(g,(rivals[i].move(g)+2)%3)
 assert.equal(g.them,3)
 assert.deepEqual(advance(g),start(i))
}
console.log('Duel rules, gestures, rival patterns, streaks, ties, retries and replay OK')
