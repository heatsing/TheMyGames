export const names=['Duck','Banana','Phone','Ball','Soap','Melon','Sofa','TNT']
export const sizes=[39,42,47,50,42,96,151,47]
export const secrets=['Bubble bath','Quack attack','Fruit punch']
export const recipes=[[0,4],[0,0,0],[5,7]]
export const clues=['A duck needs a bath.','Three birds make a flock.','Make the melon go boom.']
export const capacity=6

export function restoreMix(ids){
  return Array.isArray(ids)&&ids.length<=capacity&&ids.every(i=>Number.isInteger(i)&&i>=0&&i<names.length)?ids.slice():[]
}

export function cleanupProgress(phase,dx,dy){
  const amount=phase==='flood'?Math.abs(dx)/90:phase==='jam'?dy/62:0
  return Math.max(0,Math.min(1,amount))
}

// Some objects squeeze through the trap. Others stay afloat or plug it.
export function outcome(ids){
  const has=id=>ids.includes(id)
  const secret=has(5)&&has(7)?10:ids.filter(n=>n===0).length>=3?9:has(0)&&has(4)?8:null
  const load=ids.reduce((sum,i)=>sum+sizes[i]**2,0)
  const kind=has(7)?'boom':has(6)||load>13500?'flood':has(5)||has(2)?'jam':has(3)?'bounce':'flush'
  const title=secret!==null?secrets[secret-names.length]+'!':{
    boom:'KA-BOOM!',flood:'Tidal wave!',jam:has(2)?'Call a plumber!':'Clogged!',
    bounce:'Boing!',flush:has(4)?'Squeaky clean!':has(0)?'Bye, duck!':'Down it goes!'
  }[kind]
  const finds=[...new Set(ids)]
  if(secret!==null)finds.push(secret)
  return {kind,title,secret,finds}
}
export function tray(portrait,i){
  return portrait?[63+i%4*118,537+106*Math.floor(i/4)]:[65+i*110,540]
}
