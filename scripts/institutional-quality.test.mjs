import './fde-demo.test.mjs';
import './commercial-packages.test.mjs';
import './voice-agent-demo.test.mjs';
import './cleaning-closeout.test.mjs';
import './premium-deep-links.test.mjs';
import './premium-home.test.mjs';
import './cinematic-motion.test.mjs';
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
Object.assign(pages, {'guides/google-maps-jersey-uk/index.html':'/guides/google-maps-jersey-uk/','pt/guias/google-maps-jersey-reino-unido/index.html':'/pt/guias/google-maps-jersey-reino-unido/','guides/get-more-customers-from-google/index.html':'/guides/get-more-customers-from-google/','pt/guias/conseguir-clientes-atraves-do-google/index.html':'/pt/guias/conseguir-clientes-atraves-do-google/'});
Object.assign(pages, {'guides/index.html':'/guides/','pt/guias/index.html':'/pt/guias/'});
Object.assign(pages, {"services/index.html": "/services/", "pt/servicos/index.html": "/pt/servicos/", "services/web-design-jersey/index.html": "/services/web-design-jersey/", "pt/servicos/criacao-websites-jersey/index.html": "/pt/servicos/criacao-websites-jersey/", "services/seo-services-jersey/index.html": "/services/seo-services-jersey/", "pt/servicos/servicos-seo-jersey/index.html": "/pt/servicos/servicos-seo-jersey/", "services/ai-consultant-jersey/index.html": "/services/ai-consultant-jersey/", "pt/servicos/consultoria-ia-jersey/index.html": "/pt/servicos/consultoria-ia-jersey/", "services/business-automation-jersey/index.html": "/services/business-automation-jersey/", "pt/servicos/automacao-empresarial-jersey/index.html": "/pt/servicos/automacao-empresarial-jersey/", "services/google-maps-optimisation-jersey/index.html": "/services/google-maps-optimisation-jersey/", "pt/servicos/otimizacao-google-maps-jersey/index.html": "/pt/servicos/otimizacao-google-maps-jersey/", "services/crm-systems-jersey/index.html": "/services/crm-systems-jersey/", "pt/servicos/sistemas-crm-jersey/index.html": "/pt/servicos/sistemas-crm-jersey/"});
Object.assign(pages, {'guides/holiday-let-cleaning-handover-checklist/index.html':'/guides/holiday-let-cleaning-handover-checklist/','pt/guias/checklist-entrega-limpeza-alojamento/index.html':'/pt/guias/checklist-entrega-limpeza-alojamento/'});
Object.assign(pages, {'voice-agent-demo/index.html':'/voice-agent-demo/'});
Object.assign(pages, {"services/ai-receptionist-alba/index.html": "/services/ai-receptionist-alba/", "pt/servicos/rececionista-virtual-alba/index.html": "/pt/servicos/rececionista-virtual-alba/", "services/website-repairs/index.html": "/services/website-repairs/", "pt/servicos/correcoes-websites/index.html": "/pt/servicos/correcoes-websites/", "services/digital-transformation-packages/index.html": "/services/digital-transformation-packages/", "pt/servicos/pacotes-transformacao-digital/index.html": "/pt/servicos/pacotes-transformacao-digital/", "experience/index.html": "/experience/", "pt/experimentar/index.html": "/pt/experimentar/", "about/index.html": "/about/", "pt/sobre/index.html": "/pt/sobre/"});
const site='https://antoniopereiraweb.co.uk';
const cleanHtml=html=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<[^>]+>/g,' ');
const staticFiles=[...Object.keys(pages),'404.html','robots.txt','sitemap.xml','CNAME','app.js','apw-mark.svg','favicon.svg','fonts/OFL.txt','fonts/manrope.woff2','legal.css','media/apw-architecture.webp','media/apw-intro.mp4','media/apw-poster.webp','media/bento-ai.webp','media/bento-automation.webp','media/bento-visibility.webp','media/bento-web.webp','styles.css','guide.css','guides/close-out-checklist.js','guides/close-out-checklist.css','demo/demo.js','demo/demo.css','voice-agent-demo/receptionist.js','voice-agent-demo/receptionist.css','favicon.ico','apple-touch-icon.png','android-chrome-192x192.png','android-chrome-512x512.png','site.webmanifest','media/apw-social-card.png'];
const portfolioAssets = ['cleaning','construction','garage'].flatMap(sector => ['', '-pt'].map(suffix => `assets/portfolio/${sector}${suffix}.webp`));
const fdeDemoFiles=['experience/fde','pt/experimentar/fde'].flatMap(dir=>['index.html','fde.css','fde.js'].map(file=>dir+'/'+file));
const servicePhotoAssets = ['media/premium-service-seo.webp','media/premium-service-alba.webp','media/premium-service-repairs.webp','media/premium-service-packages.webp','media/premium-service-web.webp','media/premium-service-automation.webp','media/premium-service-crm.webp','media/premium-service-ai.webp'];
staticFiles.push(...portfolioAssets,...servicePhotoAssets,'commercial-packages-v1.css','premium-redesign-v1.css','premium-motion-v2.css','premium-motion-v2.js','apw-cinema.css','apw-cinema.js',...fdeDemoFiles);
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
 const input=new Map([...Object.keys({...pages,'404.html':'/404.html'}),...fdeDemoFiles.filter(f=>f.endsWith('.html'))].map(f=>[f,parseHtml(doc(f),f)]));
 input.set('sitemap.xml',parseXml(doc('sitemap.xml'),'sitemap.xml'));
 console.log('Checked',input.size,'HTML/XML documents and',validateInternalReferences(root,input),'references');
});
// Only the exact two approved enquiry-only offers are exempt, and only on the two homepages.
const approvedOfferSections = new Map([
 ['services/website-repairs/index.html', `<section aria-labelledby="fixed-offers-heading" id="fixed-offers">
        <h2 id="fixed-offers-heading">Fixed-price website fixes</h2>
        <p><strong>£125 · Mobile Enquiry Fix</strong><br>Fix the path from one page to your existing quote or contact option. For fixes scoped to two hours or less, with mobile and desktop tests and before-and-after evidence.</p>
        <p><strong>£150 · Local SEO Fix</strong><br>Improve one service page’s title, meta description, internal links and basic indexing issues, as needed. No search ranking guarantees.</p>
        <p>Enquiries welcome from Jersey and the UK. Scope and payment terms agreed in writing before work starts.</p>
      </section>`],
 ['pt/servicos/correcoes-websites/index.html', `<section aria-labelledby="fixed-offers-heading" id="fixed-offers">
        <h2 id="fixed-offers-heading">Correções de website a preço fixo</h2>
        <p><strong>£125 · Corrigir pedidos de orçamento no telemóvel</strong><br>Corrijo o percurso de uma página até à opção de orçamento ou contacto existente. Para correções de até duas horas, com testes em telemóvel e computador e prova do antes e depois.</p>
        <p><strong>£150 · Correção de SEO local</strong><br>Melhoro o título, a descrição e as ligações internas de uma página de serviço e corrijo problemas básicos de indexação, conforme o diagnóstico. Sem garantias de posição nas pesquisas.</p>
        <p>Aceito pedidos de Jersey e do Reino Unido. O âmbito e as condições de pagamento são acordados por escrito antes de começar.</p>
      </section>`],
]);
const approvedPackageSections = new Map([
 ['services/digital-transformation-packages/index.html', `<section class="wrap section packages-section" id="commercial-packages" aria-labelledby="packages-heading">
    <header class="section-head">
      <div><p class="kicker">SCOPED PROJECTS &amp; ONGOING CARE</p><h2 id="packages-heading">Choose a practical starting point.</h2></div>
      <p class="section-note">Three complementary packages for small businesses. The existing fixed-price website fixes remain available.</p>
    </header>
    <div class="package-grid">
      <article class="package-card" aria-labelledby="package-essentials">
        <p class="package-label">01 · Website foundation</p>
        <h3 id="package-essentials">Digital Essentials</h3>
        <p class="package-price">£500</p>
        <p>One new or improved page (up to 600 words), clear call to action using the existing contact option or form, basic SEO, and mobile and desktop quality checks.</p>
        <ul class="package-details"><li>One revision; maximum 6 hours.</li><li>Estimated delivery: 1–2 weeks.</li></ul>
        <p class="package-payment"><strong>Payment:</strong> £250 at the start and £250 on delivery.</p>
        <a class="button button-quiet" href="#consultation" aria-label="Request a quote for Digital Essentials">Request a quote</a>
      </article>
      <article class="package-card package-featured" aria-labelledby="package-conversion">
        <p class="package-label">02 · Customer enquiry and workflow</p>
        <h3 id="package-conversion">Conversion &amp; Workflow</h3>
        <p class="package-price">£1,250</p>
        <p>Up to three pages with copy and SEO; one structured form or enquiry; one PDF or three follow-up drafts; one simple workflow using existing tools, with human review, tests and handover.</p>
        <ul class="package-details"><li>One revision per phase; maximum 16 hours.</li><li>Estimated delivery: 3–4 weeks.</li></ul>
        <p class="package-payment"><strong>Payment:</strong> £500 at the start, £500 after phase 1 and £250 on delivery.</p>
        <a class="button primary" href="#consultation" aria-label="Request a quote for Conversion and Workflow">Request a quote</a>
      </article>
      <article class="package-card" aria-labelledby="package-growth">
        <p class="package-label">03 · Monthly improvement</p>
        <h3 id="package-growth">Growth Care</h3>
        <p class="package-price">£400/month</p>
        <p>One SEO improvement and one conversion or process improvement, plus quality checks, monitoring and a report.</p>
        <ul class="package-details"><li>Up to 4 hours per month.</li><li>Payment at the start of each agreed month; renewal by explicit agreement.</li></ul>
        <p class="package-payment"><strong>Scope:</strong> agree the month's two improvements before work starts.</p>
        <a class="button button-quiet" href="#consultation" aria-label="Request a quote for Growth Care">Request a quote</a>
      </article>
    </div>
    <p class="package-note">All estimates are subject to access and availability. Scope, payment terms and any exclusions are confirmed in writing before work begins. No paid tools or additional charges are assumed; no guarantees of rankings, savings or sales. These are quote enquiries only, with no automatic payment or contract.</p>
  </section>`],
 ['pt/servicos/pacotes-transformacao-digital/index.html', `<section class="wrap section packages-section" id="commercial-packages" aria-labelledby="packages-heading">
    <header class="section-head">
      <div><p class="kicker">PROJETOS DELIMITADOS E ACOMPANHAMENTO</p><h2 id="packages-heading">Escolhe um ponto de partida.</h2></div>
      <p class="section-note">Três pacotes complementares para pequenas empresas. As correções de website a preço fixo continuam disponíveis.</p>
    </header>
    <div class="package-grid">
      <article class="package-card" aria-labelledby="package-essentials">
        <p class="package-label">01 · Base digital</p>
        <h3 id="package-essentials">Digital Essentials</h3>
        <p class="package-price">£500</p>
        <p>Uma página nova ou melhorada (até 600 palavras), chamada para ação através do contacto ou formulário existente, SEO básico e testes de qualidade no telemóvel e computador.</p>
        <ul class="package-details"><li>Uma revisão; máximo de 6 horas.</li><li>Entrega estimada: 1–2 semanas.</li></ul>
        <p class="package-payment"><strong>Pagamento:</strong> £250 no início e £250 na entrega.</p>
        <a class="button button-quiet" href="#consultation" aria-label="Pedir orçamento para Digital Essentials">Pedir orçamento</a>
      </article>
      <article class="package-card package-featured" aria-labelledby="package-conversion">
        <p class="package-label">02 · Conversão e processos</p>
        <h3 id="package-conversion">Conversion &amp; Workflow</h3>
        <p class="package-price">£1.250</p>
        <p>Até três páginas com texto e SEO; um formulário ou pedido estruturado; um PDF ou três rascunhos de seguimento; um fluxo de trabalho simples com ferramentas existentes, revisão humana, testes e passagem de conhecimento.</p>
        <ul class="package-details"><li>Uma revisão por fase; máximo de 16 horas.</li><li>Entrega estimada: 3–4 semanas.</li></ul>
        <p class="package-payment"><strong>Pagamento:</strong> £500 no início, £500 após a fase 1 e £250 na entrega.</p>
        <a class="button primary" href="#consultation" aria-label="Pedir orçamento para Conversion and Workflow">Pedir orçamento</a>
      </article>
      <article class="package-card" aria-labelledby="package-growth">
        <p class="package-label">03 · Melhoria mensal</p>
        <h3 id="package-growth">Growth Care</h3>
        <p class="package-price">£400/mês</p>
        <p>Uma melhoria de SEO e uma melhoria de conversão ou processo, além de testes de qualidade, monitorização e um relatório.</p>
        <ul class="package-details"><li>Até 4 horas por mês.</li><li>Pagamento no início de cada mês acordado; renovação por acordo expresso.</li></ul>
        <p class="package-payment"><strong>Âmbito:</strong> as duas melhorias do mês são acordadas antes de iniciar.</p>
        <a class="button button-quiet" href="#consultation" aria-label="Pedir orçamento para Growth Care">Pedir orçamento</a>
      </article>
    </div>
    <p class="package-note">Todas as estimativas dependem do acesso e da disponibilidade. O âmbito, os pagamentos e eventuais exclusões são acordados por escrito antes de começar. Não se pressupõem ferramentas pagas nem encargos adicionais; sem garantias de posições nas pesquisas, poupanças ou vendas. Apenas pedidos de orçamento, sem pagamento automático nem contrato.</p>
  </section>`],
]);
const approvedSampleParagraphs = new Map([
 ['guides/holiday-let-cleaning-handover-checklist/index.html', "<p>The checklist above is free. Cleaning Visit Close-Out is the full internal business-use template for recording exceptions, agreed extras, ownership and follow-up, priced at £4.99 per company. Request a free sample for your business before deciding whether to purchase. This page does not sell or take payment.</p>"],
 ['pt/guias/checklist-entrega-limpeza-alojamento/index.html', "<p>A checklist acima é gratuita. Cleaning Visit Close-Out é o modelo integral de utilização interna empresarial para registar exceções, extras, responsáveis e seguimento, por £4,99 por empresa. Pede uma amostra gratuita para a tua empresa antes de decidir comprar. Esta página não realiza vendas nem recebe pagamentos.</p>"],
]);
const approvedSampleMailto = new Map([
 ['guides/holiday-let-cleaning-handover-checklist/index.html', 'mailto:info@antoniopereiraweb.co.uk?subject=Cleaning%20Visit%20Close-Out%20%E2%80%94%20checklist%20sample%20%28EN%29'],
 ['pt/guias/checklist-entrega-limpeza-alojamento/index.html', 'mailto:info@antoniopereiraweb.co.uk?subject=Cleaning%20Visit%20Close-Out%20%E2%80%94%20checklist%20sample%20%28PT%29'],
]);
// 24 Dec 2026: the owner approved this precise English home search description.
const approvedEnHomeDescription="Jersey-based digital consultant for websites, local SEO, Google Maps and automation across the UK. Mobile enquiry fixes £125; local SEO fixes £150. Enquiries welcome.";
const approvedEnHomeTitle="Web Design, SEO &amp; AI Consultant Jersey | Antonio Pereira";
const publicPrice=/(?:£|€|\$)\s*\d|\bGBP\s*\d/i;
function checkApprovedPublicPrices(f, html) {
 const approved = approvedOfferSections.get(f) || approvedSampleParagraphs.get(f);
 if (approved) {
  const chunks = html.split(approved);
  assert.equal(chunks.length, 2, f + ': expected one exact approved offer section');
  html = chunks.join(' ');
 }
 const packages = approvedPackageSections.get(f);
 if (packages) {
  const parts = html.split(packages);
  assert.equal(parts.length, 2, f + ': expected one exact approved package section');
  html = parts.join(' ');
 }
 assert.doesNotMatch(cleanHtml(html), publicPrice, f);
}
test('Public price policy rejects altered offers and prices outside the exact bilingual repairs-page exception',()=>{
 for(const [f, block] of approvedOfferSections){
  assert.doesNotThrow(()=>checkApprovedPublicPrices(f, block));
  assert.throws(()=>checkApprovedPublicPrices(f, block.replace('£125','£150')));
  assert.throws(()=>checkApprovedPublicPrices(f, block.replace('</section>','<p>£175</p></section>')));
  assert.throws(()=>checkApprovedPublicPrices(f, block+'<p>GBP 175</p>'));
  assert.throws(()=>checkApprovedPublicPrices(f, block+block));
  assert.throws(()=>checkApprovedPublicPrices('demo/index.html', block));
 }
});
test('Three approved packages are mandatory on each packages page and their price exception is exact and route-scoped',()=>{
 for(const [f,block] of approvedPackageSections) {
  const home=doc(f);
  assert.equal(home.split(block).length,2,f);
  assert.doesNotThrow(()=>checkApprovedPublicPrices(f,home));
  const prior='';
  assert.throws(()=>checkApprovedPublicPrices(f,prior+block+block));
  assert.throws(()=>checkApprovedPublicPrices(f,prior+block.replace('£500','£550')));
  assert.throws(()=>checkApprovedPublicPrices(f,prior+block.replace('6 hours','7 hours').replace('6 horas','7 horas')));
  assert.throws(()=>checkApprovedPublicPrices(f,prior+block+'<p>GBP 175</p>'));
  assert.throws(()=>checkApprovedPublicPrices('demo/index.html',block));
  const other=[...approvedPackageSections.keys()].find(x=>x!==f);
  assert.throws(()=>checkApprovedPublicPrices(other,block+approvedPackageSections.get(other)));
 }
});
test('Sample price exception applies only to the exact approved paragraph on its own guide',()=>{
 for(const [f,block] of approvedSampleParagraphs){
  assert.doesNotThrow(()=>checkApprovedPublicPrices(f,block));
  assert.throws(()=>checkApprovedPublicPrices(f,block.replace(/£4[.,]99/,'£6.99')));
  assert.throws(()=>checkApprovedPublicPrices(f,block+block));
  assert.throws(()=>checkApprovedPublicPrices(f,block+'<p>GBP 175</p>'));
  const other=[...approvedSampleParagraphs.keys()].find(x=>x!==f);
  assert.throws(()=>checkApprovedPublicPrices(other,block));
  assert.throws(()=>checkApprovedPublicPrices('demo/index.html',block));
 }
});
test('No forms, on-site data capture, administrative bridges or unapproved public prices; only exact approved enquiry links',()=>{
 for(const f of Object.keys(pages)) {
  assert.doesNotMatch(doc(f),/<(?:form|input|textarea|select|iframe|object|embed)\b|href=["'](?:https?:\/\/)?(?:checkout\.stripe)|href=["'][^"']*(?:\/api\/|\/desk\/|\/oauth\/)/i,f);
  checkApprovedPublicPrices(f,doc(f));
  if(!['privacy.html','terms.html'].includes(f)) {
   const mail=[...doc(f).matchAll(/href=["'](mailto:[^"']+)["']/gi)].map(m=>m[1]);
   const exact='mailto:info@antoniopereiraweb.co.uk?subject=Business%20project%20enquiry';
   const count=['index.html','pt/index.html'].includes(f)?1:['demo/index.html','pt/demo/index.html'].includes(f)?2:0;
   assert.deepEqual(mail,approvedSampleMailto.has(f) ? [approvedSampleMailto.get(f)] : Array(count).fill(f.startsWith('pt/') ? 'mailto:info@antoniopereiraweb.co.uk?subject=Pedido%20de%20or%C3%A7amento' : exact),f);
   assert.match(doc(f),/connect-src 'none'/);
   assert.match(doc(f),/form-action 'none'/);
  }
 }
 for(const f of ['app.js','demo/demo.js','voice-agent-demo/receptionist.js']) {
  const js=doc(f);
  // The only approved price-bearing JavaScript is the exact EN home meta string.
  const approved=f==='app.js' ? '"meta":'+JSON.stringify(approvedEnHomeDescription) : '';
  if(approved) assert.equal(js.split(approved).length,2,f);
  const guarded=approved ? js.replace(approved,'') : js;
  assert.doesNotMatch(guarded,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|CookieStore)\b|[\xA3\x80]\s*[0-9]/i,f);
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
test('Approved Jersey and UK business enquiries with bilingual safeguards and unchanged video/demo',()=>{
 assert.match(doc('index.html'),/Contact by Email/);
 assert.match(doc('pt/index.html'),/Contactar por e-mail/);
 assert.match(doc('index.html'),/Based in Jersey, serving businesses across Jersey and the United Kingdom\. Open to new project enquiries\./);
 assert.match(doc('pt/index.html'),/Com base em Jersey, trabalho com empresas em Jersey e em todo o Reino Unido\. Aceito pedidos para novos projetos\./);
 assert.match(doc('index.html'),/does not make a booking or create a contract/);
 assert.match(doc('pt/index.html'),/não constitui uma marcação ou um contrato/);
 assert.match(doc('privacy.html'),/Business enquiries/);
 assert.match(doc('privacy.html'),/Pedidos empresariais/);
 assert.match(doc('index.html'),/href="\/demo\/"/);
 assert.match(doc('pt/index.html'),/href="\/pt\/demo\/"/);
 assert.match(doc('demo/index.html'),/fictional data/i);
 assert.match(doc('pt/demo/index.html'),/dados fictícios/i);
 assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root,'media/apw-intro.mp4'))).digest('hex'),'e302af45b442545225d45a702145ca048637d39e066bcdae73d755ae79e5add4');
});

test('Institutional home metadata, local icons, social image and structured data are coherent',()=>{
 const manifest=JSON.parse(doc('site.webmanifest'));
 assert.equal(manifest.name,'Antonio Pereira');
 assert.equal(manifest.theme_color,'#102641');
 assert.equal(manifest.start_url,'/');
 for(const [file, size] of [['apple-touch-icon.png',180], ['android-chrome-192x192.png',192],['android-chrome-512x512.png',512],['media/apw-social-card.png',1200]]) {
  const b=fs.readFileSync(path.join(root,file));
  assert.equal(b.readUInt32BE(0),0x89504e47,file);
  assert.equal(b.readUInt32BE(16),size,file);
  assert.equal(b.readUInt32BE(20),size===1200?630:size,file);
 }
 const ico=fs.readFileSync(path.join(root,'favicon.ico'));
 assert.deepEqual([...ico.subarray(0,4)],[0,0,1,0]);
 assert.ok(ico.readUInt16LE(4)>=2,'favicon ICO contains sizes for older browsers and Google');
 assert.deepEqual(manifest.icons.map(i=>[i.src.replace(/^\//,''),i.sizes]),[['android-chrome-192x192.png','192x192'],['android-chrome-512x512.png','512x512']]);
 for(const f of ['index.html','pt/index.html']) {
  const html=doc(f);
  const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
  const desc=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && desc);
  assert.ok(html.includes('property="og:title" content="'+title+'"'));
  assert.ok(html.includes('property="og:description" content="'+desc+'"'));
  if(f==='index.html') {
   assert.equal(title,approvedEnHomeTitle);
   assert.equal(desc,approvedEnHomeDescription);
  } else assert.doesNotMatch(title+desc,/Google Business Profile Optimisation|[£€$]\s*[0-9]/);
  for(const file of ['/favicon.ico','/favicon.svg','/apple-touch-icon.png','/site.webmanifest','/android-chrome-192x192.png']) assert.ok(html.includes('href="'+file),file);
  assert.match(html,/property="og:site_name" content="Antonio Pereira"/);
  assert.ok(html.includes('property="og:image" content="'+site+'/media/apw-social-card.png"'));
  assert.match(html,/name="twitter:card" content="summary_large_image"/);
  const found=[...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(found.length,1);
  const json=JSON.parse(found[0][1]);
  assert.equal(json['@context'],'https://schema.org');
  assert.match(found[0][1],/"@type"\s*:\s*"WebSite"/);
  assert.match(found[0][1],/"@type"\s*:\s*"Person"/);
  assert.doesNotMatch(found[0][1],/PostalAddress|streetAddress|postalCode|telephone|email|offers|price|aggregateRating/i);
  assert.match(html,/connect-src 'none'/);
  assert.match(html,/form-action 'none'/);
 }
});

test('Approved portfolio images are local, small, 640×440 WebP captures',()=>{
 for(const file of portfolioAssets){
  const b=fs.readFileSync(path.join(root,file));
  assert.ok(b.length<36000,file);
  assert.equal(b.toString('ascii',0,4),'RIFF',file);
  assert.equal(b.toString('ascii',8,12),'WEBP',file);
 }
});

test('All 39 canonical pages expose a route to Jersey and UK business enquiries',()=>{
 const address='info@antoniopereiraweb.co.uk';
  assert.equal(Object.keys(pages).length,39);
 for (const [f,route] of Object.entries(pages)) {
  const email='mailto:'+address+'?subject='+(route.startsWith('/pt/') ? 'Pedido%20de%20or%C3%A7amento' : 'Business%20project%20enquiry');
  const h=doc(f);
  if (route==='/'||route==='/pt/') {
   assert.ok(h.includes('href="'+email+'"'),route);
  } else if (route==='/demo/'||route==='/pt/demo/') {
   const links=[...h.matchAll(/href="(mailto:[^"]+)"/g)].map(x=>x[1]);
   assert.deepEqual(links,[email,email],route);
   const entries=[...h.matchAll(/<section class="workflow-contact"[^>]*>([\s\S]*?)<\/section>/g)];
   assert.equal(entries.length,2,route);
   assert.ok(entries[0].index<h.indexOf('id="workflow"')&&entries[1].index>h.indexOf('id="workflow"'),route);
   for(const e of entries) assert.ok(!cleanHtml(e[1]).includes(address),route);
   assert.match(h,route.startsWith('/pt/')?/em Jersey e em todo o Reino Unido/:/from Jersey and across the UK/);
  } else if (route==='/privacy.html'||route==='/terms.html') {
   for(const target of ['/#contact','/pt/#contact']) assert.ok(h.includes('href="'+target+'"'),route);
  } else {
   const target=route.startsWith('/pt/')?'/pt/#contact':'/#contact';
   assert.equal(h.split('href="'+target+'"').length-1,1,route);
    if(['/services/ai-consultant-jersey/','/services/business-automation-jersey/'].includes(route)) {
     assert.ok(h.indexOf('href="'+target+'"')<h.indexOf('<div class="hub-grid">'),route+' early contact');
     assert.match(h,/<a class="button primary" href="\/#contact">Contact by Email<\/a>/);
    }
  }
 }
});

test('Verified Zoho is the only commercial CTA; addresses are not displayed; privacy has its own subject',()=>{
 const business=f=>'mailto:info@antoniopereiraweb.co.uk?subject='+(f.startsWith('pt/') ? 'Pedido%20de%20or%C3%A7amento' : 'Business%20project%20enquiry');
 const privacy='mailto:info@antoniopereiraweb.co.uk?subject=Privacy%20enquiry';
 for(const home of ['index.html','pt/index.html']){
  const h=doc(home);
  assert.ok(h.includes('href="'+business(home)+'"'),home);
  assert.doesNotMatch(cleanHtml(h),/info@antoniopereiraweb\.co\.uk|antoniopereiraweb\.co\.uk@gmail\.com/i,home);
 }
 for(const demo of ['demo/index.html','pt/demo/index.html']){
  assert.ok(doc(demo).includes('href="'+business(demo)+'"'),demo);
  assert.doesNotMatch(cleanHtml(doc(demo)),/info@antoniopereiraweb\.co\.uk|antoniopereiraweb\.co\.uk@gmail\.com/i,demo);
 }
 assert.equal(doc('privacy.html').split('href="'+privacy+'"').length-1,2);
 assert.ok(doc('privacy.html').includes('https://www.zoho.com/privacy.html'));
});

test('One approved WhatsApp CTA per commercial page, localized, with no visible number',()=>{
 for(const [f,route] of Object.entries(pages)){
  const h=doc(f), links=[...h.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map(m=>m[1]);
  if(route==='/privacy.html'||route==='/terms.html'){assert.deepEqual(links,[],route);continue}
  const pt=route.startsWith('/pt/');
  assert.equal(links.length,1,route);
  const u=new URL(links[0]);
  assert.equal(u.pathname,'/447700704591',route);
  assert.deepEqual([...u.searchParams.keys()],['text'],route);
  assert.equal(u.searchParams.get('text'),pt?'Olá, gostaria de falar sobre um projeto para a minha empresa.':'Hi, I’d like to discuss a project for my business.',route);
  assert.ok(h.includes(pt?'Conversar no WhatsApp':'Chat on WhatsApp'),route);
  assert.ok(!/447700704591|07700\s?704591/.test(cleanHtml(h)),route);
 }
});

test('UK-wide enquiry scope is consistent without extending in-person coverage or enabling UK contracting',()=>{
 const en=doc('index.html'), pt=doc('pt/index.html'), app=doc('app.js');
 assert.match(en,/England, Scotland, Wales and Northern Ireland/);
 assert.match(pt,/Inglaterra, Escócia, País de Gales e Irlanda do Norte/);
 assert.match(en,/Services are remote across the UK\. In-person meetings are by appointment in Jersey only/);
 assert.match(pt,/No Reino Unido, os serviços são prestados à distância\. As reuniões presenciais são apenas em Jersey/);
 assert.match(en,/UK work can start only after applicable requirements have been checked/);
 assert.match(pt,/depois de confirmados os requisitos aplicáveis/);
 for(const f of Object.keys(pages)){
  const h=doc(f);
  assert.doesNotMatch(h,/Business enquiries by email, Jersey only|pedidos empresariais por email, só em Jersey|Jersey businesses only|Só para empresas em Jersey/i,f);
  if(f.startsWith('services/')||f.startsWith('pt/servicos/')) assert.match(h,/<meta name="description" content="[^"]*(?:UK|Reino Unido)/i,f);
 }
 for(const h of [en,pt]){
  const json=JSON.parse(h.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
  assert.deepEqual(json['@graph'].find(x=>x['@type']==='Service').areaServed.map(x=>x.name),['Jersey','United Kingdom']);
  const note=h.match(/data-i="heroNote">([^<]+)/)[1];
  assert.ok(app.includes(note));
 }
});

test('Service demo copy distinguishes a fictional workflow from open project enquiries',()=>{
 const servicePages=Object.keys(pages).filter(f=>/^(?:services|pt\/servicos)\/[^/]+\/index\.html$/.test(f));
 assert.equal(servicePages.length,18);
 for(const f of Object.keys(pages)){
  const h=doc(f);
  assert.doesNotMatch(h,/This website is for information only|Bookings are not open|Este site é apenas informativo|As marcações estão fechadas/i,f);
  if(!servicePages.includes(f)) continue;
  const paragraph=h.match(/<section class="hub-discovery(?: premium-demo-call)?"><div><h2>[^<]+<\/h2><p>([^<]+)/)?.[1];
  assert.ok(paragraph,f);
  assert.match(paragraph,f.startsWith('pt/')?/demonstração usa dados fictícios e não faz marcações nem envia pedidos.*orçamento em Jersey ou no Reino Unido/:/demo uses fictional data and does not book appointments or send enquiries.*project quote in Jersey or the UK/,f);
 }
});

// The approved 24 Dec EN service search snippets must remain exact.
test('Approved English service metadata and early buyer enquiry',()=>{
 for(const [f,title,description] of [["services/ai-consultant-jersey/index.html","AI Consultant Jersey for Small Businesses | Antonio Pereira","Reduce repetitive enquiries, draft replies and improve workflows with a practical AI pilot. Jersey-based, serving UK businesses. Request a project quote."],["services/business-automation-jersey/index.html","Business Automation Jersey for SMEs | Antonio Pereira","Reduce missed follow-ups and repetitive admin with practical workflow automation. Jersey-based, available remotely across the UK. Request a project quote."]]) {
  const html=doc(f);
  assert.ok(html.includes('<title>'+title+'</title>'),f);
  assert.ok(html.includes('<meta name="description" content="'+description+'">'),f);
 }
});

test('FDE fictional simulations are noindex, not in sitemap, and strict local synthetic-only calculations',()=>{
 for(const dir of ['experience/fde','pt/experimentar/fde']){
  const h=doc(dir+'/index.html'), js=doc(dir+'/fde.js');
  assert.match(h,/name="robots" content="noindex,nofollow"/);
  for(const policy of ["default-src 'none'","connect-src 'none'","form-action 'none'","object-src 'none'"])assert.ok(h.includes(policy));
  assert.doesNotMatch(h,/<(?:form|textarea|iframe|object|embed)\b|(?:type="(?:email|tel|text|password)")/i);
  assert.doesNotMatch(js,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|CookieStore)\b/);
  assert.ok(!doc('sitemap.xml').includes('/'+dir+'/'));
  assert.match(h,dir.startsWith('pt/')?/Simulação fictícia/i:/Fictional simulation/i);
  assert.doesNotMatch(h,/PRIVATE DEMO|DEMONSTRAÇÃO PRIVADA/i);
 }
});
