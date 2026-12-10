import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const script = fs.readFileSync(new URL('../demo/demo.js', import.meta.url), 'utf8');
const scenarios = ['cleaning', 'construction', 'garage'];
function runFixture(lang) {
  const pt = lang === 'pt-PT';
  const html = fs.readFileSync(new URL(pt ? '../pt/demo/index.html' : '../demo/index.html', import.meta.url), 'utf8');
  const attrs = /\bid="([^"]+)"/g;
  const refs = new Map();
  let focused;
  function create(sector) {
    const attrs = new Map();
    let handler;
    return {
      dataset: {sector}, textContent: '', children: [], disabled: false, hidden: true,
      setAttribute: (k,v) => attrs.set(k,v),
      removeAttribute: k => attrs.delete(k),
      getAttribute: k => attrs.get(k),
      addEventListener(event, fn) { assert.equal(event,'click'); handler = fn; },
      click() { if (!this.disabled) handler(); },
      focus() { focused = this; },
    };
  }
  for (const [,id] of html.matchAll(attrs)) refs.set(id,create());
  const sectors = [...html.matchAll(/data-sector="([^"]+)"/g)].map(([,sector])=>create(sector));
  assert.deepEqual(sectors.map(s=>s.dataset.sector), scenarios);
  refs.get('workflow-stages').children = Array.from({length:3},()=>create());
  const document = {
    documentElement: {lang: /<html[^>]*\blang="([^"]+)"/.exec(html)?.[1]},
    getElementById: id => refs.get(id),
    querySelectorAll(selector) { assert.equal(selector,'[data-sector]'); return sectors; },
  };
  assert.equal(document.documentElement.lang,lang);
  vm.runInNewContext(script,{document},{timeout:500});
  return {refs,sectors,focused:()=>focused};
}

for (const lang of ['en-GB','pt-PT']) for(const [i,sector] of scenarios.entries()) {
  test(`${lang} ${sector}: select, quote, sample agenda, reset and focus`,()=>{
    const {refs,sectors,focused}=runFixture(lang);
    const advance=refs.get('workflow-advance'), reset=refs.get('workflow-reset');
    const stages=refs.get('workflow-stages').children;
    const detail=refs.get('workflow-detail');
    const announcement=refs.get('workflow-announcement');
    const pt=lang==='pt-PT';
    assert.equal(refs.get('workflow').hidden,false);
    sectors[i].click();
    assert.deepEqual(sectors.map(s=>s.getAttribute('aria-pressed')),scenarios.map((_,n)=>String(i===n)));
    assert.equal(stages[0].getAttribute('aria-current'),'step');
    assert.match(detail.textContent,pt?/fictíci[oa]/:/fictional/);
    advance.click();
    assert.equal(stages[1].getAttribute('aria-current'),'step');
    assert.match(detail.textContent,pt?/Não foi enviado/:/has not been sent/);
    advance.click();
    assert.equal(stages[2].getAttribute('aria-current'),'step');
    assert.equal(advance.disabled,true);
    assert.equal(focused(),reset);
    assert.match(detail.textContent,pt?/Nenhuma|nenhuma marcação real/:/No real booking/);
    assert.ok(announcement.textContent);
    reset.click();
    assert.equal(stages[0].getAttribute('aria-current'),'step');
    assert.equal(advance.disabled,false);
    assert.equal(focused(),advance);
  });
}
