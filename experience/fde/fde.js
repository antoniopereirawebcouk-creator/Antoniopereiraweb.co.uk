
'use strict';
const valid=(raw,min,max,whole=false)=>{
  if(typeof raw!=='string'&&typeof raw!=='number')return null;
  if(typeof raw==='string'&&!/^\d+(?:\.\d+)?$/.test(raw.trim()))return null;
  const n=Number(raw);
  return Number.isFinite(n)&&n>=min&&n<=max&&(!whole||Number.isInteger(n))?n:null;
};
function route(input){
  if(!['group','booking','delivery'].includes(input.request)||!['open','closed'].includes(input.timing)||!['complete','missing'].includes(input.details))return {kind:'invalid'};
  const closed=input.timing==='closed';
  if(input.details==='missing')return {kind:'missing',closed};
  if(input.request!=='group')return {kind:input.request+'-'+(closed?'queue':'review'),closed};
  const party=valid(input.party,1,500,true),contact=valid(input.contact,1,500,true),reservation=valid(input.reservation,1,500,true);
  if([party,contact,reservation].some(n=>n===null))return {kind:'invalid'};
  const policyA=party>=contact,policyB=party>=reservation;
  return {kind:policyA!==policyB?'conflict':policyA?'preorder':'routine',party,policyA,policyB,closed};
}
function estimate(input){
  const volume=valid(input.volume,0,10000,true),before=valid(input.before,0,480),after=valid(input.after,0,480),rate=valid(input.rate,0,1000);
  if([volume,before,after,rate].some(n=>n===null))return null;
  const hours=volume*(before-after)/60;
  return {hours,value:hours*rate,direction:hours>0?'saving':hours<0?'extra':'equal'};
}
const api={route,estimate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.FDE=api;



'use strict';
const $=id=>document.getElementById(id);
const read=ids=>Object.fromEntries(ids.map(id=>[id,$(id).value]));
let queue=[],counter=0,current;
const messages={
 conflict:{title:'Conflicting instructions detected',tag:'Exception · hold',owner:'Policy owner',reason:'The two instructions disagree for this party size. Do not confirm or reject a reservation until the authorised policy owner reconciles the rule.',draft:'Suggested staff note: verify the minimum group size for food pre-orders and use the same wording on both enquiry pages.'},
 preorder:{title:'Pre-order threshold met',tag:'Human review',owner:'Reservations team',reason:'Both example rules require a food pre-order. Staff should check availability and the agreed ordering process before responding.',draft:'Suggested staff note: share the confirmed ordering process only after review.'},
 routine:{title:'Below the pre-order thresholds',tag:'Human review',owner:'Reservations team',reason:'Neither example rule requires a pre-order at this party size. This does not confirm availability or a booking.',draft:'Suggested staff note: verify date, time and availability before replying.'},
 missing:{title:'Essential details missing',tag:'Exception · clarify',owner:'Intake review',reason:'There is not enough information to proceed safely. Staff should clarify the required details before routing or confirming availability.',draft:'Suggested staff note: request only the missing information needed to handle the enquiry.'},
 invalid:{title:'Check the example inputs',tag:'Invalid input · hold',owner:'Intake review',reason:'For a group request, party size and rule thresholds must be whole numbers between 1 and 500.',draft:'Correct the inputs before creating a review item.'},
 'booking-queue':{title:'Queue for booking review',tag:'After-hours · queue',owner:'Bookings team',reason:'The example office is unstaffed. Route this enquiry to the bookings team for its next staffed period; no time commitment is made.',draft:'Suggested staff note: review hire date, requirements and availability once staffed.'},
 'booking-review':{title:'Route to bookings team',tag:'Human review',owner:'Bookings team',reason:'The example office is staffed. Route the request to the bookings team to confirm requirements and availability.',draft:'Suggested staff note: do not promise or reserve a date automatically.'},
 'delivery-queue':{title:'Queue for operations review',tag:'After-hours · queue',owner:'Delivery team',reason:'This is a delivery or setup request, not a new booking. Route to the separate delivery team when staffed; no delivery slot is offered.',draft:'Suggested staff note: verify existing job reference and delivery constraints before responding.'},
 'delivery-review':{title:'Route to delivery team',tag:'Human review',owner:'Delivery team',reason:'Route to the operations team rather than the booking queue; staff must verify the existing job and delivery arrangements.',draft:'Suggested staff note: check job reference and constraints before confirming.'}
};
function update(){
 const values=read(['request','party','contact','reservation','channel','timing','details']);
 $('group-fields').hidden=values.request!=='group';
 const result=FDE.route(values),m=messages[result.kind];
 current={...result,...m,request:values.request,channel:values.channel};
 $('rule-results').hidden=values.request!=='group';
 $('rule-contact').textContent=typeof result.policyA==='boolean'?(result.policyA?'Pre-order required':'Not required'):'Not assessed';
 $('rule-reservation').textContent=typeof result.policyB==='boolean'?(result.policyB?'Pre-order required':'Not required'):'Not assessed';
 $('result-title').textContent=m.title;$('tag').textContent=m.tag;$('owner').textContent=m.owner;
 $('reason').textContent=m.reason+(result.closed&&values.request==='group'?' The office is not staffed; hold for its next staffed period.':'');
 $('draft').textContent=m.draft;
 $('outcome').classList.toggle('warn',['conflict','missing','invalid'].includes(result.kind));
 $('enqueue').disabled=result.kind==='invalid'||queue.length>=20;
 $('enqueue').textContent=queue.length>=20?'Queue full — review an item':'Add example to review queue';
}
function renderQueue(){
 $('count').textContent=queue.length+' example'+(queue.length===1?'':'s');
 $('empty').hidden=queue.length>0;$('clear').disabled=queue.length===0;
 const list=$('queue');list.replaceChildren();
 for(const item of queue){
  const li=document.createElement('li'),body=document.createElement('div'),title=document.createElement('h3'),small=document.createElement('small'),btn=document.createElement('button');
  title.textContent='Example '+item.id+' · '+item.title;
  small.textContent=item.owner+' · '+item.tag+(item.request==='group'&&item.party?' · '+item.party+' guests via '+item.channel:'');
  body.append(title,small);btn.type='button';btn.textContent='Mark reviewed';btn.setAttribute('aria-label','Mark example '+item.id+' reviewed');
  btn.addEventListener('click',()=>{queue=queue.filter(x=>x.id!==item.id);renderQueue();update()});
  li.append(body,btn);list.append(li);
 }
}
function model(){
 const result=FDE.estimate(read(['volume','rate','before','after']));
 if(!result){$('hours').textContent='—';$('value').textContent='—';$('hour-label').textContent='Check whole-number volume';$('value-label').textContent='Check all estimate inputs';return}
 const prefix=result.direction==='extra'?'−':'';
 $('hours').textContent=prefix+Math.abs(result.hours).toFixed(2)+' h';
 $('value').textContent=prefix+Math.abs(result.value).toLocaleString('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:2});
 $('hour-label').textContent=result.direction==='extra'?'extra hours/week':result.direction==='saving'?'hours/week potentially freed':'no time difference';
 $('value-label').textContent=result.direction==='extra'?'additional staff-time cost/week':result.direction==='saving'?'weekly staff-time equivalent':'no cost difference';
}
function set(values){for(const [id,v] of Object.entries(values))$(id).value=v}
const defaults={request:'group',party:'11',contact:'12',reservation:'11',channel:'reservation',timing:'open',details:'complete',volume:'30',rate:'18',before:'10',after:'4'};
$('run').addEventListener('click',update);$('request').addEventListener('change',update);
for(const id of ['party','contact','reservation','channel','timing','details'])$(id).addEventListener('input',update);
for(const id of ['volume','rate','before','after'])$(id).addEventListener('input',model);
$('scenario').addEventListener('click',()=>{set({request:'booking',timing:'closed',details:'complete'});update()});
$('enqueue').addEventListener('click',()=>{if(current.kind==='invalid'||queue.length>=20)return;queue.push({...current,id:++counter});renderQueue();update()});
$('clear').addEventListener('click',()=>{queue=[];renderQueue();update()});
$('reset').addEventListener('click',()=>{set(defaults);queue=[];counter=0;renderQueue();update();model()});
set(defaults);renderQueue();update();model();
