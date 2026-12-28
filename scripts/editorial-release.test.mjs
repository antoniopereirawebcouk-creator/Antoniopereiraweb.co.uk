import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseHtml, parseXml, validateInternalReferences } from './validate-site.mjs';
const O = 'https://antoniopereiraweb.co.uk';
const routes = [
 ['/guides/google-maps-jersey-uk/','/pt/guias/google-maps-jersey-reino-unido/'],
 ['/guides/get-more-customers-from-google/','/pt/guias/conseguir-clientes-atraves-do-google/'],
];
const primary = new Set(['support.google.com','developers.google.com']);
const read = f => fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const doc = r => r.slice(1)+'index.html';
const site = new URL('../',import.meta.url).pathname;
test('The two approved guides have two indexable versions, links, source evidence and no active data collection',()=>{
 const pages=new Map([['index.html',parseHtml(read('index.html'),'index.html')],['pt/index.html',parseHtml(read('pt/index.html'),'pt/index.html')],['sitemap.xml',parseXml(read('sitemap.xml'),'sitemap.xml')]]);
 for (const f of ['privacy.html','terms.html','demo/index.html','pt/demo/index.html','guides/index.html','pt/guias/index.html','services/digital-transformation-packages/index.html','pt/servicos/pacotes-transformacao-digital/index.html','experience/index.html','pt/experimentar/index.html','about/index.html','pt/sobre/index.html','services/index.html','pt/servicos/index.html','services/website-repairs/index.html','pt/servicos/correcoes-websites/index.html','services/ai-receptionist-alba/index.html','pt/servicos/rececionista-virtual-alba/index.html','experience/fde/index.html','pt/experimentar/fde/index.html']) pages.set(f,parseHtml(read(f),f));
 for(const [en,pt] of routes) {
  for(const [l,r] of [['en',en],['pt',pt]]) {
   assert.ok(fs.existsSync(new URL('../'+doc(r),import.meta.url)),`missing guide ${r}`);
   const body=read(doc(r));
   pages.set(doc(r),parseHtml(body,doc(r)));
   assert.match(body,new RegExp('<html lang="'+(l==='en'?'en-GB':'pt-PT')+'"'));
   assert.equal((body.match(/<h1\b/g)||[]).length,1);
   assert.match(body,/<title>[^<]{15,100}<\/title>/);
   assert.match(body,/<meta name="description" content="[^"]{70,175}">/);
   assert.ok(body.includes('rel="canonical" href="'+O+r+'"'));
   for(const [lang,u] of [['en',en],['pt',pt],['x-default',en]]) assert.ok(body.includes('hreflang="'+lang+'" href="'+O+u+'"'));
   assert.ok(read('sitemap.xml').includes('<loc>'+O+r+'</loc>'));
   assert.ok(read(l==='en'?'index.html':'pt/index.html').includes('href="'+r+'"'));
   assert.match(body,l==='en'?/Fictional example/:/Exemplo fictício/);
   assert.equal((body.match(/<h3>/g)||[]).length,2);
   assert.match(body,/connect-src 'none'/);
   assert.match(body,/form-action 'none'/);
   assert.doesNotMatch(body, /<(?:script|form|iframe|input|textarea|object|embed|video)\b|\bnoindex\b|\bnosnippet\b|mailto:|\bJE[1-5]\s*\d[A-Z]{2}\b|(?:£|\$|€)\s*\d/i);
   const waApproved = new Set(["https://wa.me/447700704591?text=Hi%2C%20I%E2%80%99d%20like%20to%20discuss%20a%20project%20for%20my%20business.", "https://wa.me/447700704591?text=Ol%C3%A1%2C%20gostaria%20de%20falar%20sobre%20um%20projeto%20para%20a%20minha%20empresa."]);
   const waLinks=[...body.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map(m=>m[1]);
   assert.ok(waLinks.length===1 && waApproved.has(waLinks[0]));
   for(const m of body.matchAll(/<a href="([^"]+)"/g)){
    if(m[1].startsWith('https:')) assert.ok(primary.has(new URL(m[1]).hostname),'external navigation '+m[1]);
    else assert.match(m[1], /^\//);
   }
   assert.ok(body.includes('href="'+(l==='en'?'/#services':'/pt/#services')+'"'));
   assert.ok(body.includes('href="/privacy.html"'));
  }
 }
 validateInternalReferences(site,pages);
});
