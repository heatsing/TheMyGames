export const names=['Rock','Paper','Scissors']
export const rivals=[
 {name:'Juno',hint:'Juno cycles through rock, paper, scissors.',move:g=>g.round%3},
 {name:'Echo',hint:'Echo starts with paper, then copies you.',move:g=>g.last??1},
 {name:'Nova',hint:'Nova starts with scissors, then beats your last move.',move:g=>g.round?(g.last+1)%3:2}
]
export function start(level=0,streak=0){
 return {level,streak,round:0,you:0,them:0,last:null,history:[]}
}
export function mystery(streak=0,random=Math.random){
 return {...start(Math.floor(random()*rivals.length),streak),mystery:true}
}
export function throwHand(g,move){
 if(g.over||![0,1,2].includes(move))return g
 const rival=rivals[g.level].move(g)
 const result=[0,1,-1][(move-rival+3)%3]
 const you=g.you+(result===1),them=g.them+(result===-1)
 const history=[...g.history.slice(-2),{move,rival,result}]
 return {...g,round:g.round+1,result,you,them,last:move,rival,
   history,streak:result<0?0:g.streak+result,over:you===3||them===3,
   champion:!g.mystery&&you===3&&g.level===rivals.length-1}
}
export function advance(g){
 if(!g.over)return g
 if(g.mystery)return mystery(g.streak)
 if(g.champion)return start()
 if(g.them===3)return start(g.level)
 return start(g.level+1,g.streak)
}
export function gesture(dx,threshold){
 return dx<=-threshold?0:dx>=threshold?2:1
}
