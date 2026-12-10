import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {parseHtml,parseXml,validateInternalReferences} from './validate-site.mjs';
let root=process.env.APW_SITE ? path.resolve(process.env.APW_SITE) : undefined;
const doc=p=>fs.readFileSync(path.join(root,p),'utf-8');
const pages={'index.html':'/','pt/index.html':'/pt/','demo/index.html':'/demo/','pt/demo/index.html':'/pt/demo/','privacy.html':'/privacy.html','terms.html':'/terms.html'};
const site='https://antoniopereiraweb.co.uk';
const cleanHtml=html=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<[^>]+>/g,' ');
const staticFiles=[...Object.keys(pages),'404.html','robots.txt','sitemap.xml','CNAME','app.js','apw-mark.svg','favicon.svg','fonts/OFL.txt','fonts/manrope.woff2','legal.css','media/apw-architecture.webp','media/apw-intro.mp4','media/apw-poster.webp','media/bento-ai.webp','media/bento-automation.webp','media/bento-visibility.webp','media/bento-web.webp','styles.css','demo/demo.js','demo/demo.css'];
// Explicit APW_SITE checks the exact staged artifact; default stages from checkout.
if (!root) {
 const source=fileURLToPath(new URL('../',import.meta.url));
 root=fs.mkdtempSync(path.join(tmpdir(),'apw-institution-'));
 test.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 for(const rel of staticFiles) {
  const from=path.join(source,rel);
  // Reject symbolic parent directories, not just a symbolic final file.
  let cursor=source;
  for(const part of rel.split('/')) {
   cursor=path.join(cursor,part);
   assert.ok(!fs.lstatSync(cursor).isSymbolicLink(),rel);
  }
  assert.ok(fs.lstatSync(from).isFile(),rel);
  const to=path.join(root,rel);
  fs.mkdirSync(path.dirname(to),{recursive:true});
  fs.copyFileSync(from,to);
 }
}
test('Only exact public files allowed; no admin or credentials in deployment artifact',()=>{
 const found=[];
 const walk=dir=>{for(const entry of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
  const rel=path.posix.join(dir,entry.name); assert.ok(!entry.isSymbolicLink(),rel);
  if(entry.isDirectory())walk(rel);else if(entry.isFile())found.push(rel);else assert.fail(rel);
 }};
 walk('');
 assert.deepEqual(found.sort(),staticFiles.slice().sort());
 assert.equal(doc('CNAME').trim(),'antoniopereiraweb.co.uk');
});
test('All nested HTML, XML, same-domain references and fragments resolve',()=>{
 const input=new Map(Object.keys({...pages,'404.html':'/404.html'}).map(f=>[f,parseHtml(doc(f),f)]));
 input.set('sitemap.xml',parseXml(doc('sitemap.xml'),'sitemap.xml'));
 console.log('Checked',input.size,'HTML/XML documents and',validateInternalReferences(root,input),'references');
});
test('Informational only: no forms, requests, data capture, administrative bridges or public prices',()=>{
 for(const f of Object.keys(pages)) {
  assert.doesNotMatch(doc(f),/<(?:form|input|textarea|select|iframe|object|embed)\b|href=["'](?:https?:\/\/)?(?:wa\.me|checkout\.stripe)|href=["'][^"']*(?:\/api\/|\/desk\/|\/oauth\/)/i,f);
  assert.doesNotMatch(cleanHtml(doc(f)),/(?:£|€|\$)\s*\d|\bGBP\s*\d/i,f);
  if(!['privacy.html','terms.html'].includes(f)) {
   assert.doesNotMatch(doc(f),/href=["']mailto:/i,f);
   assert.match(doc(f),/connect-src 'none'/);
   assert.match(doc(f),/form-action 'none'/);
  }
 }
 for(const f of ['app.js','demo/demo.js']) {
  assert.doesNotMatch(doc(f),/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|CookieStore)\b|[\xA3\x80]\s*[0-9]/i,f);
 }
});
test('Private identity not exposed; privacy states real hosting logs and JOIC',()=>{
 for(const f of Object.keys(pages)) {
  assert.doesNotMatch(doc(f),/\bJE[1-5]\s?\d[A-Z]{2}\b|["'](?:streetAddress|postalCode|privateKey|accessToken)["']|BEGIN (?:RSA |EC )?PRIVATE KEY/i,f);
 }
 assert.match(doc('privacy.html'),/Antonio Pereira/);
 assert.equal((doc('privacy.html').match(/104300/g)||[]).length,2);
 assert.match(doc('privacy.html'),/GitHub Pages/);
 assert.match(doc('privacy.html'),/IP addresses for security/);
 assert.match(doc('terms.html'),/sole trader established in Jersey/);
 assert.doesNotMatch(doc('privacy.html')+doc('terms.html'),/requires final review|trading as Antonio Pereira Web/i);
});
test('Canonical pages, bilingual reciprocity, crawl readiness and excluded error page',()=>{
 for(const [f,r] of Object.entries(pages)) {
  const t=doc(f);
  assert.match(t,/<meta name="description" content="[^"]+">/i,f);
  assert.ok(t.includes('rel="canonical" href="'+site+r+'"'),f);
  assert.doesNotMatch(t,/name="robots"[^>]*noindex/i,f);
  assert.match(t,/<html\b[^>]*\blang="(?:en-GB|pt-PT)"[^>]*>/i,f);
  assert.ok(doc('sitemap.xml').includes('<loc>'+site+r+'</loc>'),f);
 }
 for(const [p,en,pt] of [['index.html','/','/pt/'],['pt/index.html','/','/pt/'],['demo/index.html','/demo/','/pt/demo/'],['pt/demo/index.html','/demo/','/pt/demo/']]){
  for(const [loc,url] of [['en',en],['pt',pt],['x-default',en]])assert.ok(doc(p).includes('hreflang="'+loc+'" href="'+site+url+'"'),p);
 }
 assert.match(doc('404.html'),/name="robots" content="noindex"/);
 assert.doesNotMatch(doc('sitemap.xml'),/404/);
 assert.ok(doc('robots.txt').includes('Sitemap: '+site+'/sitemap.xml'));
});
test('Approved bilingual UI and video: free consultation leads only to information; demo links separate',()=>{
 assert.match(doc('index.html'),/<a[^>]*href="#consultation"[^>]*>[\s\S]*?Book a Free Consultation/i);
 assert.match(doc('pt/index.html'),/Marcar uma consulta gratuita/);
 assert.match(doc('index.html'),/Consultations[\s\S]{0,100}not open/i);
 assert.match(doc('pt/index.html'),/ainda não estão disponíveis/i);
 assert.match(doc('index.html'),/href="\/demo\/"/);
 assert.match(doc('pt/index.html'),/href="\/pt\/demo\/"/);
 assert.match(doc('demo/index.html'),/fictional data/i);
 assert.match(doc('pt/demo/index.html'),/dados fictícios/i);
 assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root,'media/apw-intro.mp4'))).digest('hex'),'e302af45b442545225d45a702145ca048637d39e066bcdae73d755ae79e5add4');
});
