import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const codePath=new URL('../guides/close-out-checklist.js',import.meta.url);
function fixture() {
  assert.ok(fs.existsSync(codePath),'checklist logic must exist');
  const b=Array.from({length:5},()=>({pressed:'false',setAttribute(k,v){if(k==='aria-pressed')this.pressed=v},getAttribute(){return this.pressed},addEventListener(k,fn){this.click=fn},classList:{toggle(){}}}));
  const result={textContent:'',dataset:{complete:'All 5 reviewed',partial:'{n} of 5 reviewed'}};
  const reset={addEventListener(k,fn){this.click=fn}};
  const document={querySelectorAll(){return b},getElementById(id){return id==='check-count'?result:reset}};
  vm.runInNewContext(fs.readFileSync(codePath,'utf8'),{document});
  return {b,result,reset};
}
test('initial, toggle five, toggle off and reset count',()=>{const {b,result,reset}=fixture();assert.equal(result.textContent,'0 of 5 reviewed');b[0].click();assert.equal(result.textContent,'1 of 5 reviewed');for(const x of b.slice(1))x.click();assert.equal(result.textContent,'All 5 reviewed');b[0].click();assert.equal(result.textContent,'4 of 5 reviewed');reset.click();assert.equal(result.textContent,'0 of 5 reviewed');assert.ok(b.every(x=>x.pressed==='false'))});
test('both pages enforce local-only script, no forms or data transmission and business enquiry',()=>{for(const f of ['guides/holiday-let-cleaning-handover-checklist/index.html','pt/guias/checklist-entrega-limpeza-alojamento/index.html']){assert.ok(fs.existsSync(new URL('../'+f,import.meta.url)));const h=fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');assert.equal((h.match(/data-check-item/g)||[]).length,5);assert.match(h,/connect-src 'none'/);assert.match(h,/form-action 'none'/);assert.doesNotMatch(h,/<(?:form|input|textarea|select|iframe)\b/i);assert.match(h,/Cleaning Visit Close-Out/);assert.match(h,/\/guides\/close-out-checklist\.js/)}});
test('script excludes network APIs, storage and cookies',()=>{assert.ok(fs.existsSync(codePath));assert.doesNotMatch(fs.readFileSync(codePath,'utf8'),/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|CookieStore|cookie)\b/)});
