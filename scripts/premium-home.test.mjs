import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
const read = p => readFileSync(new URL('../'+p, import.meta.url),'utf8');
for(const pt of [false,true]) test(pt?'Página inicial premium PT':'Premium EN homepage',()=>{
 const h=read(pt?'pt/index.html':'index.html');
 const base=pt?'/pt/demo/':'/demo/';
 const hub=pt?'/pt/experimentar/':'/experience/';
 const service=pt?'/pt/servicos/':'/services/';
 const cards=[...h.matchAll(/<a class="premium-card [^"]+" id="[^"]+" href="([^"]+)">[\s\S]*?<\/a>/g)];
 assert.equal(cards.length,8);
 assert.equal(new Set(cards.map(c=>c[1])).size,8);
 for(const c of cards){assert.ok(c[1].startsWith(service));assert.ok(c[0].includes('<h3>'));assert.ok(c[0].includes('<img '));assert.ok(read(c[1].slice(1)+'index.html').includes('<h1>'));}
 assert.doesNotMatch(h,/<dialog\b|data-service-dialog|id="service-dialog"/);
 assert.ok(h.includes('href="'+hub+'"')&&h.includes('href="'+base+'"'));
 assert.ok(h.indexOf('id="services"')<h.indexOf('id="portfolio"'));
 for(const id of ['about','fixed-offers','portfolio','services','local-visibility','website-journey','commercial-packages','package-essentials','package-conversion','package-growth','sectors','audit-example','consultant','process','consultation','request','contact','pricing','faq'])assert.ok(h.includes('id="'+id+'"'),id);
 const demos=read(hub.slice(1)+'index.html');
 for(const sector of ['cleaning','construction','garage']){assert.ok(demos.includes(base+'?sector='+sector));assert.ok(demos.includes('/assets/portfolio/'+sector+(pt?'-pt':'')+'.webp'));}
 assert.equal((demos.match(/data-portfolio-card/g)||[]).length,3);
 assert.ok(h.includes("connect-src 'none'")&&h.includes("form-action 'none'"));
 assert.equal((h.match(/<form\b/gi)||[]).length,0);
 assert.ok(read(pt?'pt/sobre/index.html':'about/index.html').includes('/media/apw-intro.mp4'));
});
test('motion is optional, previews reserve space and narrow phones stack',()=>{
 const c=read('premium-redesign-v1.css');
 assert.match(c,/@media\(prefers-reduced-motion:no-preference\)/);
 assert.match(c,/\.premium-card-image\{[^}]*aspect-ratio/);
 assert.match(c,/@media\(max-width:560px\)\{\.premium-card-grid\{grid-template-columns:1fr\}/);
});
