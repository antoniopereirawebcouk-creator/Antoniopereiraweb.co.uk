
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
 conflict:{title:'Foram detetadas instruções contraditórias',tag:'Exceção · suspender',owner:'Responsável pela regra',reason:'As duas instruções divergem para este número de pessoas. Não confirme nem recuse uma reserva até o responsável autorizado resolver a divergência.',draft:'Nota sugerida: confirme o número mínimo do grupo para encomendas antecipadas de refeições e utilize a mesma redação em ambas as páginas.'},
 preorder:{title:'Limiar da encomenda antecipada atingido',tag:'Análise humana',owner:'Equipa de reservas',reason:'Ambas as regras de exemplo exigem a encomenda antecipada de refeições. A equipa deve verificar a disponibilidade e o procedimento acordado antes de responder.',draft:'Nota sugerida: partilhe o procedimento de encomenda confirmado apenas após análise.'},
 routine:{title:'Abaixo dos limites da encomenda antecipada',tag:'Análise humana',owner:'Equipa de reservas',reason:'Nenhuma regra de exemplo exige encomenda antecipada para este número de pessoas. Isto não confirma disponibilidade nem uma reserva.',draft:'Nota sugerida: confirme data, hora e disponibilidade antes de responder.'},
 missing:{title:'Faltam informações essenciais',tag:'Exceção · esclarecer',owner:'Análise inicial',reason:'Não existem informações suficientes para prosseguir em segurança. A equipa deve esclarecer os dados necessários antes de encaminhar o pedido ou confirmar disponibilidade.',draft:'Nota sugerida: solicite apenas as informações em falta necessárias para tratar o pedido.'},
 invalid:{title:'Verifique os valores do exemplo',tag:'Valor inválido · suspender',owner:'Análise inicial',reason:'Para um pedido de grupo, o número de pessoas e os limites das regras devem ser números inteiros entre 1 e 500.',draft:'Corrija os valores antes de criar um item para análise.'},
 'booking-queue':{title:'Encaminhar para análise de reservas',tag:'Fora do horário · em fila',owner:'Equipa de reservas',reason:'O escritório do exemplo não tem equipa disponível. Encaminhe o pedido para a equipa de reservas no próximo período de atendimento; não há compromisso de prazo.',draft:'Nota sugerida: analise data, requisitos e disponibilidade quando a equipa estiver disponível.'},
 'booking-review':{title:'Encaminhar para a equipa de reservas',tag:'Análise humana',owner:'Equipa de reservas',reason:'O escritório do exemplo tem equipa disponível. Encaminhe para reservas para confirmar requisitos e disponibilidade.',draft:'Nota sugerida: não prometa nem reserve datas automaticamente.'},
 'delivery-queue':{title:'Encaminhar para análise operacional',tag:'Fora do horário · em fila',owner:'Equipa de entregas',reason:'Este pedido é de entrega ou montagem, não de nova reserva. Encaminhe para a equipa de entregas quando disponível; não é oferecido um horário de entrega.',draft:'Nota sugerida: verifique a referência do serviço e as restrições de entrega antes de responder.'},
 'delivery-review':{title:'Encaminhar para a equipa de entregas',tag:'Análise humana',owner:'Equipa de entregas',reason:'Encaminhe para a equipa de operações, em vez da fila de reservas; a equipa deve verificar o serviço e as condições de entrega existentes.',draft:'Nota sugerida: verifique a referência do serviço e as restrições antes de confirmar.'}
};
function update(){
 const values=read(['request','party','contact','reservation','channel','timing','details']);
 $('group-fields').hidden=values.request!=='group';
 const result=FDE.route(values),m=messages[result.kind];
 current={...result,...m,request:values.request,channel:values.channel};
 $('rule-results').hidden=values.request!=='group';
 $('rule-contact').textContent=typeof result.policyA==='boolean'?(result.policyA?'Encomenda antecipada obrigatória':'Não é necessária'):'Não avaliado';
 $('rule-reservation').textContent=typeof result.policyB==='boolean'?(result.policyB?'Encomenda antecipada obrigatória':'Não é necessária'):'Não avaliado';
 $('result-title').textContent=m.title;$('tag').textContent=m.tag;$('owner').textContent=m.owner;
 $('reason').textContent=m.reason+(result.closed&&values.request==='group'?' O escritório não tem equipa disponível; aguarde o próximo período de atendimento.':'');
 $('draft').textContent=m.draft;
 $('outcome').classList.toggle('warn',['conflict','missing','invalid'].includes(result.kind));
 $('enqueue').disabled=result.kind==='invalid'||queue.length>=20;
 $('enqueue').textContent=queue.length>=20?'Fila cheia — analise um item':'Adicionar exemplo à fila de análise';
}
function renderQueue(){
 $('count').textContent=queue.length+' exemplo'+(queue.length===1?'':'s');
 $('empty').hidden=queue.length>0;$('clear').disabled=queue.length===0;
 const list=$('queue');list.replaceChildren();
 for(const item of queue){
  const li=document.createElement('li'),body=document.createElement('div'),title=document.createElement('h3'),small=document.createElement('small'),btn=document.createElement('button');
  title.textContent='Exemplo '+item.id+' · '+item.title;
  small.textContent=item.owner+' · '+item.tag+(item.request==='group'&&item.party?' · '+item.party+' pessoas · '+(item.channel==='contact'?'página de contacto':'página de reservas'):'');
  body.append(title,small);btn.type='button';btn.textContent='Marcar como analisado';btn.setAttribute('aria-label','Marcar exemplo '+item.id+' como analisado');
  btn.addEventListener('click',()=>{queue=queue.filter(x=>x.id!==item.id);renderQueue();update()});
  li.append(body,btn);list.append(li);
 }
}
function model(){
 const result=FDE.estimate(read(['volume','rate','before','after']));
 if(!result){$('hours').textContent='—';$('value').textContent='—';$('hour-label').textContent='Verifique se o número de pedidos é inteiro';$('value-label').textContent='Verifique todos os valores da estimativa';return}
 const prefix=result.direction==='extra'?'−':'';
 $('hours').textContent=prefix+Math.abs(result.hours).toLocaleString('pt-PT',{minimumFractionDigits:2,maximumFractionDigits:2})+' h';
 $('value').textContent=prefix+Math.abs(result.value).toLocaleString('pt-PT',{style:'currency',currency:'GBP',maximumFractionDigits:2});
 $('hour-label').textContent=result.direction==='extra'?'horas adicionais/semana':result.direction==='saving'?'horas/semana eventualmente libertadas':'sem diferença de tempo';
 $('value-label').textContent=result.direction==='extra'?'custo adicional de tempo da equipa/semana':result.direction==='saving'?'equivalente semanal do tempo da equipa':'sem diferença de custo';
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
