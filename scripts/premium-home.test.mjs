import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
const read = (p) => readFileSync(new URL('../'+p, import.meta.url),'utf8');
for(const pt of [false,true]) test(pt?'página inicial PT':'EN homepage',()=>{
 const h=read(pt?'pt/index.html':'index.html');
 const base=pt?'/pt/demo/':'/demo/';
 const hero=h.match(/<div class="actions">([\s\S]*?)<\/div>/)?.[1];
 if(pt) {
  assert.ok(hero?.includes('class="button primary" href="'+base+'"'),'Portuguese interactive demo remains primary');
  assert.ok(hero?.includes('href="#consultation" aria-describedby="booking-note"'),'Portuguese email enquiries remain secondary');
 } else {
  assert.ok(hero?.startsWith('<a class="button primary hero-consultation" href="#consultation" aria-describedby="booking-note">Contact by Email</a>'),'approved English primary action is a quote enquiry');
  assert.ok(hero?.includes('class="button secondary" href="'+base+'"'),'English demo remains accessible as secondary action');
 }
 assert.ok(h.indexOf('id="portfolio"')<h.indexOf('id="services"') && h.includes('id="portfolio"'),'portfolio follows hero, before service grid');
 assert.ok(h.includes('id="consultant"'),'factual consultant profile exists');
 for(const sector of ['cleaning','construction','garage']){
   assert.ok(h.includes(base+'?sector='+sector),'direct sector route '+sector);
   assert.ok(h.includes('/assets/portfolio/'+sector+(pt?'-pt':'')+'.webp'));
 }
 assert.equal((h.match(/data-portfolio-card/g)||[]).length,3);
 assert.ok(h.includes(pt?'Cenários fictícios':'Fictional scenarios'));
 assert.ok(h.includes('aria-labelledby="consultant-title"'));
 assert.ok(h.includes('connect-src \'none\'') && h.includes('form-action \'none\''));
 assert.equal((h.match(/<form\b/gi)||[]).length,0);
});
test('motion is optional and images have reserved space',()=>{
 const c=read('styles.css');
 assert.match(c,/@media\s*\(prefers-reduced-motion:\s*no-preference\)/);
 assert.match(c,/\.proof-media[^\n]+aspect-ratio/);
});
