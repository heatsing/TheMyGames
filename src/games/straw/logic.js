// Tip energy builds with the pull, then part of it goes into stretching the seal.
export function pierce(pull,offset,resistance){
  const aim=Math.abs(offset)
  const energy=Math.min(1,Math.max(0,pull))**1.55
  const threshold=resistance*(1+.37*aim)
  if(aim>.91)return {kind:'miss',points:0,depth:0}
  if(energy<threshold)return {kind:'bounce',points:0,depth:energy/threshold}
  const depth=(energy-threshold)/.37
  if(depth>1)return {kind:'splash',points:0,depth}
  const points=Math.round(100-36*aim-45*Math.abs(depth-.56))
  return {kind:'sip',points,depth}
}
export const flavors=[
  ['Peach milk','#ff9864','#ffce8b','#f26f76',.19],
  ['Matcha','#7db853','#dff8a5','#4c966c',.24],
  ['Taro cloud','#ab77ee','#edd2ff','#7857cd',.32],
  ['Brown sugar','#ce7847','#ffe0a6','#904434',.16],
  ['Berry blast','#fb68a2','#ffb6c8','#d1376e',.38]
]
