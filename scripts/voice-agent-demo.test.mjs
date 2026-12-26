import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code = new URL('../voice-agent-demo/receptionist.js', import.meta.url);
function fixture(voices = []) {
  assert.ok(fs.existsSync(code), 'receptionist logic must exist');
  const buttons = ['hours','services','book','other','emergency','day-a','day-b','confirm','cancel','reset','listen'].map(key=>({dataset:{action:key},disabled:false,addEventListener(_,fn){this.click=fn}}));
  const fields = Object.fromEntries(['caller','response','booking-status','audio-status','availability'].map(k=>[k,{textContent:'',hidden:false}]));
  const spoken=[];
  const speechSynthesis={getVoices:()=>voices,cancel(){},speak(u){spoken.push(u)},addEventListener(){}};
  const document={querySelectorAll:()=>buttons,getElementById:id=>fields[id]};
  class SpeechSynthesisUtterance {constructor(text){this.text=text}}
  vm.runInNewContext(fs.readFileSync(code,'utf8'),{document,speechSynthesis,SpeechSynthesisUtterance});
  const act=key=>buttons.find(b=>b.dataset.action===key).click();
  return {buttons,fields,spoken,act};
}
test('answers hours and services with fictional facts',()=>{
  const {fields,act}=fixture();
  act('hours'); assert.match(fields.response.textContent,/Monday to Friday.*8 am.*5 pm/);
  act('services'); assert.match(fields.response.textContent,/servicing.*brake.*diagnostics/i);
});
test('requires a selected slot and explicit confirmation; cancel and reset clear the simulation',()=>{
  const {buttons,fields,act}=fixture();
  act('confirm'); assert.doesNotMatch(fields['booking-status'].textContent,/Confirmed/);
  act('book'); assert.equal(fields.availability.hidden,false);
  assert.equal(buttons.find(b=>b.dataset.action==='confirm').disabled,true);
  act('day-a'); assert.match(fields['booking-status'].textContent,/Day A.*10 am/);
  act('confirm'); assert.match(fields['booking-status'].textContent,/Confirmed.*simulated/i);
  assert.match(fields.response.textContent,/No real appointment/);
  act('cancel'); assert.doesNotMatch(fields['booking-status'].textContent,/Confirmed/);
  act('book'); act('day-b'); act('confirm'); assert.match(fields['booking-status'].textContent,/Day B.*2 pm/);
  act('reset'); assert.equal(fields.availability.hidden,true);
  assert.match(fields['booking-status'].textContent,/No simulated booking/);
});
test('unsupported or urgent requests are handed off safely, never a real call',()=>{
  const {act,fields}=fixture();
  act('other'); assert.match(fields.response.textContent,/human.*no real/i);
  act('emergency'); assert.match(fields.response.textContent,/emergency services/i);
});
test('only a positively identified local English voice may speak',()=>{
  const remote={name:'Cloud English',lang:'en-GB',localService:false};
  const localOther={name:'Local Portuguese',lang:'pt-PT',localService:true};
  const localEn={name:'Local English',lang:'en-GB',localService:true};
  let x=fixture([remote,localOther]);x.act('listen');
  assert.equal(x.spoken.length,0);assert.match(x.fields['audio-status'].textContent,/Text mode/);
  x=fixture([remote,localOther,localEn]);x.act('hours');x.act('listen');
  assert.equal(x.spoken.length,1);assert.equal(x.spoken[0].voice,localEn);assert.match(x.spoken[0].text,/Monday/);
});
test('page forbids network, capture, forms and clearly labels its limitation',()=>{
  const html=fs.readFileSync(new URL('../voice-agent-demo/index.html',import.meta.url),'utf8');
  const js=fs.readFileSync(code,'utf8');
  assert.match(html,/connect-src 'none'/);assert.match(html,/form-action 'none'/);
  assert.doesNotMatch(html,/<(?:form|input|textarea|select|iframe)\b/i);
  assert.doesNotMatch(js,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|CookieStore|getUserMedia|SpeechRecognition|webkitSpeechRecognition)\b/);
  assert.match(html,/fictional/i);assert.match(html,/No actual calls/i);assert.match(html,/No real appointments/i);
});
