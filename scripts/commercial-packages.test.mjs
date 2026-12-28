import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=process.env.APW_SITE?path.resolve(process.env.APW_SITE):fileURLToPath(new URL('../',import.meta.url));
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const sections=[
 ['services/digital-transformation-packages/index.html',['£500','£1,250','£400/month','600 words','one new or improved page','one revision','6 hours','1–2 weeks','£250 at the start','£250 on delivery','up to three pages','one structured form or enquiry','one PDF or three follow-up drafts','one simple workflow','human review','handover','one revision per phase','16 hours','3–4 weeks','£500 at the start','£500 after phase 1','£250 on delivery','one SEO improvement','one conversion or process improvement','4 hours per month','start of each agreed month','renewal by explicit agreement','subject to access and availability','no guarantees','no automatic payment']],
 ['pt/servicos/pacotes-transformacao-digital/index.html',['£500','£1.250','£400/mês','600 palavras','uma página nova ou melhorada','uma revisão','6 horas','1–2 semanas','£250 no início','£250 na entrega','até três páginas','um formulário ou pedido estruturado','um PDF ou três rascunhos de seguimento','um fluxo de trabalho simples','revisão humana','passagem de conhecimento','uma revisão por fase','16 horas','3–4 semanas','£500 no início','£500 após a fase 1','£250 na entrega','uma melhoria de SEO','uma melhoria de conversão ou processo','4 horas por mês','início de cada mês acordado','renovação por acordo expresso','dependem do acesso e da disponibilidade','sem garantias','sem pagamento automático']]
];
for(const [filename,expected] of sections){
 test(filename+' has all three exact-scope packages and a single accessible internal quote link per package',()=>{
  const html=read(filename);
  const blocks=[...html.matchAll(/<section class="wrap section packages-section" id="commercial-packages" aria-labelledby="packages-heading">[\s\S]*?<\/section>/g)];
  assert.equal(blocks.length,1);
  const block=blocks[0][0], text=block.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').toLowerCase();
  for(const fragment of expected)assert.ok(text.includes(fragment.toLowerCase()),'Missing: '+fragment);
  for(const name of ['Digital Essentials','Conversion &amp; Workflow','Growth Care'])assert.ok(block.includes(name));
  assert.equal((block.match(/<article class="package-card(?: package-featured)?"/g)||[]).length,3);
  assert.equal((block.match(/href="#consultation"/g)||[]).length,3);
  assert.doesNotMatch(block,/<(?:form|input|select|textarea|script|iframe)|https?:|mailto:|target=|checkout|stripe|paypal|\bon[a-z]+=|style=/i);
  assert.equal(html.split('href="/commercial-packages-v1.css"').length,2);
  const repairs=read(filename.startsWith("pt/")?"pt/servicos/correcoes-websites/index.html":"services/website-repairs/index.html"); assert.match(repairs,/id="fixed-offers"/);assert.match(repairs,/£125/);assert.match(repairs,/£150/);
  assert.match(html,/connect-src 'none'/);assert.match(html,/form-action 'none'/);
 });
}
test('package styling uses bounded flexible grid and narrow-phone stack, with existing site colours and touch targets',()=>{
 const css=read('commercial-packages-v1.css');
 assert.doesNotMatch(read('styles.css'),/\.package-grid\{/);
 assert.match(css,/\.package-grid\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(css,/@media\(max-width:860px\)\{[^}]*\.package-grid\{grid-template-columns:1fr\}/);
 assert.match(css,/\.package-card\{[^}]*min-width:0/);
 assert.match(css,/\.package-card \.button\{[^}]*min-height:47px/);
});
