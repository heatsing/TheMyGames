// A fresh token belongs to one launch. Only a retry of that launch reuses it.
window.recordPlay = (id, onCounts) => {
 const counts=read('counts'), recent=read('recent')
 const plays=Array.isArray(counts)?counts:[]
 plays[id]=(Number(plays[id])||0)+1
 save('counts',plays)
 save('recent',[id,...(Array.isArray(recent)?recent:[]).filter(n=>n!==id)])

 const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
 const body=JSON.stringify({id,token})
 async function send(retry){
  try{
   const r=await fetch('/players.php',{
    method:'POST',credentials:'omit',keepalive:true,cache:'no-store',
    headers:{'Content-Type':'application/json'},body
   })
   if(r.ok&&r.headers.get('content-type')?.includes('application/json')){
    const {counts}=await r.json()
    onCounts?.(counts)
   }
   if(r.status<500)return
  }catch{} // A lost reply can mean the server already recorded this launch.
  if(!retry)return
  if(navigator.onLine===false)window.addEventListener('online',()=>send(false),{once:true})
  else setTimeout(()=>send(false),500)
 }
 send(true)
}
