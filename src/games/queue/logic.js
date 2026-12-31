// All intervals are in supermarket seconds. A round is fully scheduled before
// the first tap so a replay, including the late arrivals, is exactly the same.
export const RATE=5, WALK=4, PAY=5

export function deal(random=Math.random){
  const int=(a,b)=>a+Math.floor(random()*(b-a+1))
  const pick=a=>a[int(0,a.length-1)]
  const shuffle=a=>{
    for(let i=a.length-1;i>0;i--){
      const j=int(0,i)
      ;[a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  const crew=shuffle(Array.from({length:18},(_,i)=>i))
  function visit(kind,arrival=0){
    const face=crew.pop()??int(0,17)
    let scan=int(9,16),event='',extra=0
    // A visible clue changes the odds, not a guaranteed win or loss.
    switch(kind){
      case 'deals':
        scan=int(7,11)
        if(int(1,5)>1){event='Coupons!';extra=int(23,34)}
        else {event='One deal!';extra=8}
        break
      case 'cans':
        scan=int(5,8)
        if(int(1,5)<5){event='Bulk scan!';extra=3}
        else {event='One by one';extra=26}
        break
      case 'card':
        if(int(1,2)===1){event='Card error';extra=int(20,30)}
        else {event='Tap & go';extra=3}
        break
      case 'list':
        if(int(1,2)===1){event='Forgot one!';extra=int(17,28)}
        else{event='All here!';extra=3}
        break
      case 'melon':
        if(int(1,3)===1){event='No code!';extra=int(13,23)}
        break
      case 'milk':
        if(int(1,3)===1){event='Spill!';extra=int(14,21)}
        break
      case 'bread':
        if(int(1,5)===1){event='New shift';extra=int(11,18)}
        break
    }
    return {kind,arrival,face,scan,event,extra}
  }
  const ordinary=['bread','milk','melon']
  const sizes=shuffle([1,1,2,2,2,3])
  const kinds=shuffle(['deals','cans','card','list',...shuffle([...ordinary]).slice(0,2)])
  return kinds.map((kind,i)=>{
    const people=[visit(kind)]
    while(people.length<sizes[i])people.push(visit(pick(ordinary)))
    const next=Math.max(int(16,29),sizes[i]===3?people[0].scan+people[0].extra+1:0)
    people.push(visit(pick(ordinary),next))
    return schedule(people)
  })
}

export function schedule(people){
  let end=0
  return people.map(person=>{
    const start=Math.max(person.arrival,end)
    const scanned=start+person.scan
    end=scanned+person.extra
    return {...person,start,scanned,end}
  })
}

// Reserve a place at the back when the player reaches the line. A latecomer
// can beat you to a new checkout, never overtake you in your current one.
export function checkout(line,join=0){
  const people=line.filter(p=>p.arrival<=join)
  return Math.max(join,people.at(-1)?.end??0)
}
export function round(lanes=deal()){
  return {lanes,phase:'pick',time:0,origin:-1,lane:-1,move:null,locked:false}
}
export function choose(s,i){
  if(!Number.isInteger(i)||i<0||i>=s.lanes.length||s.lane===i)return false
  if(s.phase==='pick'){
    s.origin=i
    s.phase='wait'
    s.join=0
  }else if(s.phase==='wait'&&!s.locked&&s.time>=2){
    s.move=Math.ceil(s.time)
    s.join=s.move+WALK
    s.locked=true
  }else return false
  s.lane=i
  s.till=checkout(s.lanes[i],s.join)
  return true
}
export function tick(s,dt){
  if(s.phase!=='wait'&&s.phase!=='pay')return
  s.time=Math.min(s.till+PAY,s.time+dt*RATE*(s.locked&&s.time<s.till?2.7:1))
  if(s.time>=s.till+PAY)s.phase='done'
  else if(s.time>=s.till)s.phase='pay'
}
export function waiting(s,i){
  const cut=i===s.lane?s.join:Infinity
  return s.lanes[i].filter(p=>p.arrival<=cut&&p.arrival<=s.time&&p.end>s.time)
}
export function receipt(s){
  const times=s.lanes.map(l=>checkout(l)+PAY)
  const actual=s.till+PAY,stayed=times[s.origin]
  const best=Math.min(...times)
  return {actual,stayed,best,fastest:times.indexOf(best),saved:stayed-actual,
    score:Math.round(1000*best/actual)}
}
