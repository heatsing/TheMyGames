// Scores are scoped to a single game. Replaying an animation only
// redisplays the original result, so it never adds a second entry.
export function recordResult(points,best,history){
  if(!Number.isFinite(points))return null
  const valid=n=>Number.isFinite(n)&&n>=0
  const before=valid(best)?best:0
  const recent=Array.isArray(history)?history.filter(valid).slice(-4):[]
  const delta=recent.length?points-recent.at(-1):null
  return {points,best:Math.max(points,before),record:points>before,delta,recent:[...recent,points]}
}

export function resultText(title,heading,detail,result,url){
  const score=result?' · Score '+result.points:''
  return title+score+' — '+heading+' '+detail+' '+url
}
