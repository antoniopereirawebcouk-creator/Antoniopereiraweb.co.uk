/** Regression tests for both exact deployed FDE scripts, not a reimplementation. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root=process.env.APW_SITE?path.resolve(process.env.APW_SITE):fileURLToPath(new URL('../',import.meta.url));
const base={channel:'reservation',party:'11',contact:'12',reservation:'11',timing:'open',request:'group',details:'complete'};
const locales=[
 {language:'EN',dir:'experience/fde/',locale:'en-GB',conflict:'Conflicting instructions detected',preorder:'Pre-order threshold met',routine:'Below the pre-order thresholds',invalid:'Check the example inputs',booking:'Queue for booking review',delivery:'Queue for operations review',missing:'Essential details missing',count:n=>n+' example'+(n===1?'':'s')},
 {language:'PT',dir:'pt/experimentar/fde/',locale:'pt-PT',conflict:'Foram detetadas instruções contraditórias',preorder:'Limiar da encomenda antecipada atingido',routine:'Abaixo dos limites da encomenda antecipada',invalid:'Verifique os valores do exemplo',booking:'Encaminhar para análise de reservas',delivery:'Encaminhar para análise operacional',missing:'Faltam informações essenciais',count:n=>n+' exemplo'+(n===1?'':'s')},
];
class Element {
 constructor(){
  this.value='';this.textContent='';this.children=[];this.handlers={};this.attrs={};this.hidden=false;this.disabled=false;this.classList={toggle:()=>{}};
 }
 addEventListener(name,f){this.handlers[name]=f;}
 setAttribute(key,val){this.attrs[key]=val;}
 append(...children){this.children.push(...children);}
 replaceChildren(...children){this.children=children;}
 click(){if(!this.disabled)this.handlers.click?.({target:this});}
 dispatch(name){this.handlers[name]?.({target:this});}
}
function fixture(config){
 const html=fs.readFileSync(path.join(root,config.dir,'index.html'),'utf8');
 const source=fs.readFileSync(path.join(root,config.dir,'fde.js'),'utf8');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,'duplicate element ID');
 assert.deepEqual([...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(m=>m[1]),['./fde.js'],'must test the actually linked script');
 assert.match(html,/connect-src 'none'/);
 assert.match(html,/form-action 'none'/);
 const elements=Object.fromEntries(ids.map(id=>[id,new Element()]));
 const context=vm.createContext({document:{getElementById:id=>elements[id]??null,createElement:()=>new Element()},console});
 context.window=context;
 let forbiddenCalls=0;
 const forbidden=()=>{forbiddenCalls++;throw Error('Unexpected network, media or storage access');};
 for(const api of ['fetch','XMLHttpRequest','WebSocket','EventSource'])context[api]=forbidden;
 context.navigator={sendBeacon:forbidden,mediaDevices:{getUserMedia:forbidden}};
 const blocked=new Proxy({},{get:forbidden,set:forbidden});
 context.localStorage=blocked;context.sessionStorage=blocked;context.indexedDB=blocked;context.CookieStore=blocked;
 Object.defineProperty(context.document,'cookie',{get:forbidden,set:forbidden});
 vm.runInContext(source,context,{filename:config.dir+'fde.js',timeout:1000});
 return {
  route:context.FDE.route, estimate:context.FDE.estimate, elements,
  change:(id,value,event='input')=>{elements[id].value=value;elements[id].dispatch(event);},
  label:id=>elements[id].textContent,
  assertNoDataAccess:()=>assert.equal(forbiddenCalls,0)
 };
}
const plain=x=>JSON.parse(JSON.stringify(x));
for(const c of locales){
 const fixtureCore=()=>fixture(c);
 const cases=[
  ['11-person enquiry detects contradiction',{},'conflict'],
  ['12-person enquiry meets both thresholds',{party:'12'},'preorder'],
  ['10-person enquiry is routine',{party:'10'},'routine'],
  ['aligned instructions avoid contradiction',{contact:'11'},'preorder'],
  ['missing information held for review',{party:'15',details:'missing'},'missing'],
  ['closed booking goes to staffed-period queue',{request:'booking',timing:'closed'},'booking-queue'],
  ['closed delivery goes to separate operations queue',{request:'delivery',timing:'closed'},'delivery-queue'],
  ['open booking remains human review',{request:'booking'},'booking-review'],
  ['open delivery remains human review',{request:'delivery'},'delivery-review'],
  ['missing delivery details held',{request:'delivery',details:'missing'},'missing'],
  ['unknown request fails closed',{request:'unsupported'},'invalid'],
  ['unknown timing fails closed',{timing:'unknown'},'invalid'],
  ['unknown detail state fails closed',{details:'unknown'},'invalid']
 ];
 for(const [name,change,expected] of cases)test(c.language+' FDE '+name,()=>{
  const x=fixtureCore();assert.equal(x.route({...base,...change}).kind,expected);x.assertNoDataAccess();
 });
 test(c.language+' FDE invalid numeric values and missing thresholds held',()=>{
  const x=fixtureCore();
  for(const field of ['party','contact','reservation'])for(const value of ['','0','-1','11.5','501','9999','abc','Infinity','0x10'])assert.equal(x.route({...base,[field]:value}).kind,'invalid',field+': '+value);
  x.assertNoDataAccess();
 });
 test(c.language+' FDE validates estimates, zero and negative outcomes',()=>{
  const x=fixtureCore();
  for(const [values,expected] of [
   [{volume:'30',before:'10',after:'4',rate:'18'},{hours:3,value:54,direction:'saving'}],
   [{volume:'20',before:'4',after:'10',rate:'20'},{hours:-2,value:-40,direction:'extra'}],
   [{volume:'30',before:'5',after:'5',rate:'18'},{hours:0,value:0,direction:'equal'}],
   [{volume:'0',before:'10',after:'0',rate:'30'},{hours:0,value:0,direction:'equal'}]
  ])assert.deepEqual(plain(x.estimate(values)),expected);
  const standard={volume:'30',before:'10',after:'4',rate:'18'};
  for(const [field,bads] of [['volume',['','-1','NaN','Infinity','10001','1.5']],['before',['','-1','481']],['after',['','-1','481']],['rate',['','-1','1001']]])for(const value of bads)assert.equal(x.estimate({...standard,[field]:value}),null,field+': '+value);
  x.assertNoDataAccess();
 });
 test(c.language+' FDE actual localized DOM: routing, review queue, estimator, reset and capacity',()=>{
  const x=fixture(c),{elements:e,change,label}=x;
  const expectedHours=n=>Math.abs(n).toLocaleString(c.locale,{minimumFractionDigits:2,maximumFractionDigits:2})+' h';
  const expectedCost=n=>Math.abs(n).toLocaleString(c.locale,{style:'currency',currency:'GBP',maximumFractionDigits:2});
  assert.equal(label('result-title'),c.conflict);assert.equal(label('hours'),expectedHours(3));assert.equal(label('value'),expectedCost(54));
  change('party','12');assert.equal(label('result-title'),c.preorder);
  change('party','10');assert.equal(label('result-title'),c.routine);
  change('contact','');assert.equal(label('result-title'),c.invalid);assert.equal(e.enqueue.disabled,true);
  e.reset.click();e.enqueue.click();assert.equal(e.queue.children.length,1);assert.equal(label('count'),c.count(1));
  e.scenario.click();assert.equal(label('result-title'),c.booking);assert.equal(e['group-fields'].hidden,true);e.enqueue.click();assert.equal(e.queue.children.length,2);
  change('request','delivery','change');assert.equal(label('result-title'),c.delivery);e.enqueue.click();assert.equal(e.queue.children.length,3);
  e.queue.children[1].children[1].click();assert.equal(e.queue.children.length,2);assert.equal(label('count'),c.count(2));
  change('details','missing');assert.equal(label('result-title'),c.missing);
  change('after','16');assert.equal(label('hours'),'−'+expectedHours(3));assert.equal(label('value'),'−'+expectedCost(54));
  change('volume','');assert.equal(label('value'),'—');
  e.clear.click();assert.equal(e.queue.children.length,0);assert.equal(e.empty.hidden,false);
  e.reset.click();assert.equal(label('result-title'),c.conflict);assert.equal(e['group-fields'].hidden,false);
  for(let i=0;i<21;i++)e.enqueue.click();assert.equal(e.queue.children.length,20);assert.equal(e.enqueue.disabled,true);
  e.queue.children[0].children[1].click();assert.equal(e.queue.children.length,19);assert.equal(e.enqueue.disabled,false);
  e.reset.click();assert.equal(e.queue.children.length,0);assert.equal(label('count'),c.count(0));assert.equal(label('hours'),expectedHours(3));assert.equal(label('value'),expectedCost(54));
  x.assertNoDataAccess();
 });
}
