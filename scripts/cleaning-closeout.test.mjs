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
test('sample CTA opens the existing mailbox with the language-specific product subject and preserves alternatives',()=>{for(const [file,lang,title,contact,free,price,disclaimer] of [
  ['guides/holiday-let-cleaning-handover-checklist/index.html','EN','Request a free sample','/#contact','The checklist above is free.','£4.99 per company','This page does not sell or take payment.'],
  ['pt/guias/checklist-entrega-limpeza-alojamento/index.html','PT','Pedir amostra gratuita','/pt/#contact','A checklist acima é gratuita.','£4,99 por empresa','Esta página não realiza vendas nem recebe pagamentos.']
]){const h=fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');const primary=h.match(/<a class="button primary" href="([^"]+)">([^<]+)<\/a>/);assert.ok(primary,'primary CTA missing');assert.equal(primary[2],title);const url=new URL(primary[1]);assert.equal(url.protocol,'mailto:');assert.equal(url.pathname,'info@antoniopereiraweb.co.uk');assert.equal(url.searchParams.get('subject'),'Cleaning Visit Close-Out — checklist sample ('+lang+')');assert.equal([...url.searchParams.keys()].join(','),'subject');assert.ok(h.includes('href="'+contact+'"'));assert.match(h,/href="https:\/\/wa\.me\//);assert.ok(h.includes(free));assert.ok(h.includes(price));assert.ok(h.includes(disclaimer));}});
