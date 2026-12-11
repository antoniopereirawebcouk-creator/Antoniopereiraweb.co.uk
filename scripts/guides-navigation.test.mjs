import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const groups=[
 {home:'index.html',hub:'/guides/',alt:'/pt/guias/',language:'en-GB',a:'/guides/google-maps-jersey-uk/',b:'/guides/get-more-customers-from-google/',services:'/'},
 {home:'pt/index.html',hub:'/pt/guias/',alt:'/guides/',language:'pt-PT',a:'/pt/guias/google-maps-jersey-reino-unido/',b:'/pt/guias/conseguir-clientes-atraves-do-google/',services:'/pt/'}
];
for(const x of groups) test('Guides discovery, bilingual metadata and information-only journey: '+x.language,()=>{
 const file=p=>p.slice(1)+'index.html';
 const home=read(x.home);
 for(const cls of ['mainnav','mobile-links']) {
  const block=home.match(new RegExp('<nav class="'+cls+'"[^>]*>([\\s\\S]*?)</nav>'))?.[1];
  assert.ok(block?.includes('href="'+x.hub+'"'),'missing Guides link in '+cls);
 }
 const hub=read(file(x.hub));const O='https://antoniopereiraweb.co.uk';
 assert.ok(hub.includes('lang="'+x.language+'"'));
 assert.ok(hub.includes('rel="canonical" href="'+O+x.hub+'"'));
 assert.ok(hub.includes('hreflang="en" href="'+O+'/guides/"'));
 assert.ok(hub.includes('hreflang="pt" href="'+O+'/pt/guias/"'));
 assert.ok(read('sitemap.xml').includes('<loc>'+O+x.hub+'</loc>'));
 assert.ok(hub.includes('href="'+x.a+'"')&&hub.includes('href="'+x.b+'"')&&hub.includes('href="'+x.alt+'"'));
 for(const [a,b,id] of [[x.a,x.b,'local-visibility'],[x.b,x.a,'website-journey']]){
  const page=read(file(a));
  assert.ok(page.includes('href="'+x.hub+'"')&&page.includes('href="'+b+'"'));
  assert.ok(page.includes('href="'+x.services+'#'+id+'"')&&home.includes('id="'+id+'"'));
 }
 for(const text of [hub,read(file(x.a)),read(file(x.b))]){
   const links=[...text.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map(m=>m[1]);
   const waApproved = new Set(["https://wa.me/447700704591?text=Hi%2C%20I%20run%20a%20business%20in%20Jersey%20and%20would%20like%20to%20discuss%20a%20project.", "https://wa.me/447700704591?text=Ol%C3%A1%2C%20tenho%20uma%20empresa%20em%20Jersey%20e%20gostaria%20de%20falar%20sobre%20um%20projeto."]);
   assert.ok(links.length===1 && waApproved.has(links[0]));
   assert.match(text,/<meta name="description" content="[^"]{70,175}">/);
   assert.doesNotMatch(text,/<(?:form|input|iframe|script)\b|mailto:|#consultation|(?:£|€|\$)\s*\d|noindex|nosnippet/i);
   assert.match(text,/form-action 'none'/);assert.match(text,/connect-src 'none'/);
 }
});
