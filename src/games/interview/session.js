// Options are stored as [reply, hiring manager's response, score].
// Shuffling changes their positions without changing the saved decision.
export const jobs=[
 {
  title:'Project coordinator',brief:'Keep a store opening on schedule.',base:54,top:60,
  opening:'Our new store opens in ten days. When have you helped a team hit a deadline?',
  answers:[
   ['I ran check-ins for our last launch. We discussed progress every morning.', 'What changed as a result of those meetings?',1],
   ['I spotted a permit delay, moved the signage work forward and saved us two days.', 'You protected the schedule. I’d like to hear how you caught it.',2],
   ['My last team opened six stores in a year. Every location was ready on time.', 'That tells me about the team. What part of that work was yours?',0]
  ],
  detail:[
   'Six stores is a lot. What did you personally track across those openings?',
   'Between morning meetings, how did you spot a possible delay?',
   'How did you spot the permit problem before it cost you those two days?'
  ],
  detailAnswers:[
   ['I tracked handoff dates and flagged missing sign-offs two days before each deadline.', 'So you had an early warning system. That would help here.',2],
   ['I kept the launch calendar up to date after our weekly meetings.', 'That’s useful. A week is a long time if a supplier slips.',1],
   ['I used the same tracking software as the rest of the operations team.', 'I’m still wondering which warning signs you watched for.',0]
  ],
  inbox:['The electricians are at a locked door. You have the access code.', 'A printer needs final artwork by 10 a.m. to deliver today.', 'Finance needs your opening budget by Friday.'],
  conflict:'A supplier wants another day for the signs. The store opens tomorrow. What do you tell the team?',
  choices:[
   ['I’ll confirm temporary signs now, then get a written installation time for the permanent ones.', 'You’ve kept the opening possible and given us a way to follow up.',2],
   ['I’ll ask the supplier to work late and update the team after lunch.', 'That could work. What happens if they can’t stay late?',1],
   ['Let’s wait for a firm delivery date before sharing any news with the store.', 'The store would lose the chance to make other arrangements.',0]
  ],
  close:'Which part of the last opening slipped, and what would you like me to own this time?'
 },
 {
  title:'Guest services',brief:'Handle a sold-out hotel weekend.',base:43,top:49,
  opening:'A family arrives after a long trip. Their room won’t be ready for an hour. What do you say?',
  answers:[
   ['“I’m sorry. I’ll call housekeeping and see whether we can speed that up.”', 'I’d like to know what you’d do while they wait.',1],
   ['“Our check-in time is an estimate. We’ll call once the room is available.”', 'They’ve already had a long day. How would you rebuild trust?',0],
   ['“I’m sorry. Let me store your bags and find you a seat. I’ll update you in 15 minutes.”', 'They have somewhere to go and know exactly when they’ll hear from you.',2]
  ],
  detail:[
   'The family says they’ve heard that twice. With no room ready, what do you offer now?',
   'You called housekeeping, but they still have no estimate. What can you offer the family?',
   'It’s been 15 minutes and housekeeping has no update. What do you say to the family?'
  ],
  detailAnswers:[
   ['I’d give them my best guess so they can plan the next hour.', 'A second missed promise could make this worse.',0],
   ['I’d explain the delay and offer to move them to two smaller rooms if they prefer.', 'You’ve given them a choice and kept your word.',2],
   ['I’d let them know we’re still working on it and check back again in ten minutes.', 'You stayed in touch. We could also explore a room change.',1]
  ],
  inbox:['A guest at the desk reports water pouring into their room.', 'A taxi leaves at 9:15. Its passengers need their stored bags.', 'A guest requests extra towels for this evening.'],
  conflict:'Two rooms are booked under the same name. A colleague thinks one is a duplicate and wants to release it.',
  choices:[
   ['I’d hold both rooms for the rest of the day and leave a note for the next shift.', 'That protects the reservation. We still need an answer.',1],
   ['I’d release the newer booking and offer a refund if someone calls.', 'That could leave a family without a room tonight.',0],
   ['I’d check the booking IDs and contact the guest before releasing either room.', 'Good. Matching names alone wouldn’t tell us what the guest needs.',2]
  ],
  close:'What can I authorize at the desk when a guest has a problem, and when do I call a manager?'
 },
 {
  title:'Marketing associate',brief:'Launch a new coffee subscription.',base:50,top:58,
  opening:'Our trial subscriptions are growing, but few people renew. Where would you look first?',
  answers:[
   ['I’d compare renewal rates by sign-up source and read the cancellation notes for the weakest group.', 'That could separate a poor audience fit from an issue with the product.',2],
   ['I’d ask recent customers what they liked about the first box.', 'That’s a start. I’m especially curious about people who left.',1],
   ['I’d run another sign-up campaign to see whether higher volume fixes the problem.', 'That might bring in more trials with the same low renewal rate.',0]
  ],
  detail:[
   'Before we buy more ads, how would you test if a lower price keeps customers?',
   'Customers liked the coffee but mentioned price. How would you test a new offer?',
   'The weakest group cites price. How would you check if a new offer actually works?'
  ],
  detailAnswers:[
   ['I’d compare the next month’s renewal rate with this month’s.', 'That gives us a baseline. What if our audience changes?',1],
   ['I’d look at clicks on the new offer after 24 hours.', 'A click doesn’t tell us whether anyone stayed.',0],
   ['I’d split similar trials at random and compare paid renewals and margin after a month.', 'Good. We’d see whether keeping those customers paid off.',2]
  ],
  inbox:['A live ad is spending money on a broken checkout link.', 'The newsletter goes out at 9:30 and still needs a proofread.', 'The monthly performance report is due tomorrow.'],
  conflict:'An ad says the first box is free. There’s a delivery fee. Your teammate wants to keep the headline.',
  choices:[
   ['I’d put the fee next to the offer and track completed orders after the change.', 'People can see the full cost before they click. I like the measurement plan.',2],
   ['I’d leave the ad alone. The checkout page already shows the fee.', 'Customers shouldn’t have to reach checkout to find out.',0],
   ['I’d pause it and ask our lead to review the wording next week.', 'Pausing removes the risk. Could you offer a fix today?',1]
  ],
  close:'How do you decide whether a campaign brought in people who will stay past the trial?'
 }
]
export const topics=['First impression','Follow-up','Inbox test','Judgment','Pay discussion','Your questions']
export const start=(job,seed=Math.floor(Math.random()*10000))=>({job,seed,history:[],order:[],review:false})
export function valid(run){
 return Number.isInteger(run?.job)&&!!jobs[run.job]&&Number.isInteger(run.seed)&&Array.isArray(run.history)&&Array.isArray(run.order)&&run.history.length<=6&&run.history.every((n,i)=>i===2?['012','021','102','120','201','210'].includes(n):[0,1,2].includes(n))&&new Set(run.order).size===run.order.length&&run.order.every(n=>[0,1,2].includes(n))&&typeof run.review==='boolean'&&(!run.review||run.history.length>0)
}
export function question(run,at=run.history.length){
 const j=jobs[run.job],first=j.answers[run.history[0]]?.[2]
 switch(at){
  case 0:return [j.opening,j.answers]
  case 1:return [j.detail[first],j.detailAnswers]
  case 2:return ['It’s Monday, 9 a.m. These three messages just came in. What order would you handle them in?',j.inbox]
  case 3:return [(run.history[2]?.[0]==='0'?'You’ve handled the urgent issue. ':'Now imagine you’re short on time. ')+j.conflict,j.choices]
  case 4:return [`The range is $${j.base}k to $${j.top}k. We usually start at $${j.base}k. What are you looking for?`,[
   [`I’d be comfortable at $${j.base}k. Could we set a date to review performance?`,'That works for us. We review pay at six months.',1],
   [`With the responsibilities we’ve discussed, could we get to $${j.top}k? I’m open to a review after training.`,'Thanks for being clear. I’ll check how much room we have.',2],
   [`I’d need $${j.top+8}k on day one. That’s a firm minimum.`,'We can’t exceed the posted range. That would rule out this role.',0]
  ]]
  case 5:return ['Before we wrap up, what would you like to know about working here?',[
   ['What does a typical day on the team look like?', 'Mornings are busy. We usually save the afternoon for planning.',1],
   ['I think we covered everything in the listing. Thanks for your time.', 'Thanks for coming in. We’ll finish our notes now.',0],
   [j.close,['Deliveries slipped. You’d own the handoffs between vendors and the store.','You can move guests between rooms. I handle refunds and bigger changes.','We follow each sign-up group for three billing cycles. You’d own that report.'][run.job],2]
  ]]
 }
}
export function positions(run){
 let x=(run.seed+run.history.length*71+run.job*37)%6
 return ['120','201','021','102','210','012'][x].split('').map(Number)
}
export function response(run,at=run.history.length-1){
 const id=run.history[at]
 if(at!==2)return question(run,at)[1][id]
 const pts=id==='012'?2:id[0]==='0'?1:0
 return [id.split('').map((n,i)=>(i+1)+'. '+jobs[run.job].inbox[n]).join(' '),
 ['I’d handle the immediate problem first. '+jobs[run.job].inbox[0],'You handled the urgent issue. The morning deadline should come next.','You cleared the immediate problem and protected the next deadline.'][pts],pts]
}
export function choose(run,n){
 if(run.review||run.history.length===6||![0,1,2].includes(n))return
 if(run.history.length===2){
  const i=run.order.indexOf(n)
  if(i===-1)run.order.push(n)
  else run.order.splice(i,1)
 }else{run.history.push(n);run.review=true}
}
export function advance(run){
 if(run.review)run.review=false
 else if(run.history.length===2&&run.order.length===3){
  run.history.push(run.order.join(''));run.order=[];run.review=true
 }
}
export function result(run){
 const ratings=run.history.map((_,i)=>response(run,i)[2])
 const score=ratings.reduce((a,n)=>a+n,0)
 const j=jobs[run.job],over=run.history[4]===2
 const offer=!over&&score>=9
 const salary=offer?(run.history[4]===0?j.base:score>=11?j.top:Math.round((j.top+j.base)/2)):0
 const title=offer?'Job offer':over?'Pay mismatch':score>=6?'Second interview':'No offer'
 const text=offer?`We’d like you to join us at $${salary},000 a year. I hope you’ll say yes.`:over?'We can’t meet your minimum. We’ll keep you in mind for a more senior opening.':score>=6?'We’d like a second conversation with the team before we decide.':'We’re moving ahead with another candidate. Thank you for meeting with us.'
 const tip=['Connect your experience to a result the team needs.','Give a specific action you took and how you checked it worked.','Deal with the active problem first, then the closest deadline.','Propose a concrete fix and explain how you’ll follow up.','Check the budget before making a firm salary demand.','Use your last question to learn what success looks like in this job.'][over?4:ratings.indexOf(Math.min(...ratings))]
 return {title,text,score,ratings,salary,tip:score===12?'You backed up your answers, handled pressure and negotiated the top of the range.':tip}
}
