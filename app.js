"use strict";
(() => {
  const E=id=>document.getElementById(id);
  const H=x=>String(x??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[m]);
  const strings={"en":{"filmTranscript":"Film transcript","filmTranscriptBody":"Another enquiry. Who’s on it? Be easier to find. Website. Less chasing. More time for customers. Enquiry dashboard. Keep the team in sync. AI-assisted triage. Let AI sort. You decide. Make room for growth. Antonio Pereira. Book a Free Consultation. Illustrative scenes and product prototypes. Instrumental music only.","menuLabel":"Menu","mobileNavigation":"Mobile navigation","filmCredit":"Antonio Pereira commercial film","bentoGuide":"Open a card to see what changes for your customers and your team.","detailAction":"Explore service","detailClose":"Close details","detailIncludes":"What we would build","detailExample":"Example in practice","detailBenefit":"The benefit","detailFilm":"Illustration from our own demonstration","detailContact":"Service availability","principleTitle":"Start with one task worth improving.","principleText":"We first look at how your team handles it today. Then we decide whether a clearer page, a simple rule or an AI draft would help.","principleLink":"See the sector examples","consultTag":"PROJECT ENQUIRIES · JERSEY AND UK","consultTitle":"Tell me about your project.","consultText":"I welcome project enquiries and quote requests from Jersey and all four UK nations: England, Scotland, Wales and Northern Ireland. Services are remote across the UK. In-person meetings are by appointment in Jersey only. Please don’t send customer data, passwords or attachments. Sending a message does not make a booking or create a contract. UK work can start only after applicable requirements have been checked and we have agreed the terms in writing.","consultDemo":"Contact by Email","skip":"Skip to content","brandline":"INDEPENDENT DIGITAL CONSULTANCY","navServices":"Services","navSectors":"Sectors","navProcess":"How it works","requestShort":"Contact by Email","heroTag":"INDEPENDENT DIGITAL CONSULTANCY · JERSEY","heroTitle":"Websites that work.\nSystems that save time.","heroLead":"Web design, local SEO, Google Maps, AI consulting, business automation and CRM for businesses in Jersey and across the UK. I help you make it easier for customers to find and contact you, and reduce repetitive work from chasing enquiries to preparing quotes.","requestLong":"Contact by Email","explore":"See sector examples","heroNote":"Based in Jersey, serving businesses across Jersey and the United Kingdom. Open to new project enquiries.","play":"Play introduction","pause":"Pause introduction","filmFoot":"30-SECOND FILM","photoNote":"Editorial photograph · Pierre Châtel-Innocenti","signalA":"Local search","signalB":"Websites that work on mobile","signalC":"Enquiries and follow-up","servicesTag":"SERVICES","servicesTitle":"Websites, AI and automation","servicesNote":"Choose one project or connect the website, enquiries and follow-up. We’ll agree what needs to change before work begins.","sectorsTag":"SECTOR EXAMPLES","sectorsTitle":"How enquiries can work in your sector","sectorsNote":"Switch industries to see how a customer enquiry could move from the website to the team. These are fictional examples.","processTag":"THE PROCESS","processTitle":"How we’ll work together","processNote":"You’ll know what I’m changing, why it matters and what you’ll be able to check afterwards.","faqTag":"QUICK ANSWERS","faqTitle":"Frequently asked questions","faqNote":"Practical answers about working together.","footerPreview":"INDEPENDENT CONSULTANT · JERSEY","privacy":"Privacy","terms":"Terms","nojs":"Enable JavaScript to explore the interactive service cards and examples.","chooseService":"View service availability","chooseSector":"View service availability","flow":"FICTIONAL WORKFLOW","workSector":"Example sectors","language":"Language","mainNavigation":"Main navigation","signalLabel":"Areas of improvement","filmLabel":"Antonio Pereira introductory video","filmError":"The introduction could not play here. You can still explore the services and examples.","meta":"Jersey-based digital consultant for websites, local SEO, Google Maps and automation across the UK. Mobile enquiry fixes £125; local SEO fixes £150. Enquiries welcome.","title":"Web Design, SEO & AI Consultant Jersey | Antonio Pereira","demoTitle":"Try a business workflow","demoText":"Fictional demo only. Nothing is sent or saved.","demoLink":"Open the interactive demo"},"pt":{"filmTranscript":"Transcrição do vídeo","filmTranscriptBody":"Mais um pedido. Quem trata dele? Facilita que te encontrem. Website. Menos tempo a seguir pedidos. Mais tempo para os clientes. Painel de pedidos. Mantém a equipa informada. Triagem com apoio de IA. Deixa a IA classificar. Tu decides. Cria espaço para crescer. Antonio Pereira. Marca uma consulta gratuita. Cenas ilustrativas e protótipos dos sistemas. Apenas música instrumental.","menuLabel":"Menu","mobileNavigation":"Navegação móvel","filmCredit":"Vídeo comercial Antonio Pereira","bentoGuide":"Abre um cartão para ver o que muda para os teus clientes e para a tua equipa.","detailAction":"Explorar serviço","detailClose":"Fechar detalhes","detailIncludes":"O que podemos criar","detailExample":"Exemplo na prática","detailBenefit":"O benefício","detailFilm":"Imagem da nossa própria demonstração","detailContact":"Disponibilidade do serviço","principleTitle":"Começa por uma tarefa que valha a pena melhorar.","principleText":"Primeiro vemos como a tua equipa a faz hoje. Depois decidimos se ajuda uma página mais clara, uma regra simples ou um rascunho com IA.","principleLink":"Ver os exemplos por setor","consultTag":"PEDIDOS DE ORÇAMENTO · JERSEY E REINO UNIDO","consultTitle":"Conta-me mais sobre o teu projeto.","consultText":"Aceito pedidos de orçamento e propostas de novos projetos de empresas em Jersey, Inglaterra, Escócia, País de Gales e Irlanda do Norte. No Reino Unido, os serviços são prestados à distância. As reuniões presenciais são apenas em Jersey, mediante marcação. Não envies dados de clientes, palavras-passe nem anexos. O envio de uma mensagem não constitui uma marcação ou um contrato. Os trabalhos no Reino Unido só podem começar depois de confirmados os requisitos aplicáveis e acordadas as condições por escrito.","consultDemo":"Contactar por e-mail","skip":"Saltar para o conteúdo","brandline":"CONSULTORIA DIGITAL INDEPENDENTE","navServices":"Serviços","navSectors":"Setores","navProcess":"Como funciona","requestShort":"Contactar por e-mail","heroTag":"CONSULTORIA DIGITAL INDEPENDENTE · JERSEY","heroTitle":"Websites bem feitos.\nMenos tarefas repetitivas.","heroLead":"Crio websites e ajudo empresas em Jersey e no Reino Unido a reduzir trabalho repetitivo, da gestão de pedidos à preparação de orçamentos.","requestLong":"Contactar por e-mail","explore":"Ver exemplos por setor","heroNote":"Com base em Jersey, trabalho com empresas em Jersey e em todo o Reino Unido. Aceito pedidos para novos projetos.","play":"Reproduzir introdução","pause":"Pausar introdução","filmFoot":"VÍDEO DE 30 SEGUNDOS","photoNote":"Fotografia editorial · Pierre Châtel-Innocenti","signalA":"Pesquisa local","signalB":"Websites para telemóvel","signalC":"Pedidos e respostas","servicesTag":"SERVIÇOS","servicesTitle":"Websites, IA e automação","servicesNote":"Podes começar por um projeto ou ligar o website à gestão de pedidos. Definimos o que precisa de mudar antes de começar.","sectorsTag":"EXEMPLOS POR SETOR","sectorsTitle":"Como gerir pedidos no teu setor","sectorsNote":"Muda de setor para ver como um pedido pode passar do website para a equipa. São exemplos fictícios.","processTag":"O PROCESSO","processTitle":"Como vamos trabalhar","processNote":"Antes de avançar, explico o que vou mudar, porquê e o que poderás verificar no fim.","faqTag":"RESPOSTAS RÁPIDAS","faqTitle":"Perguntas frequentes","faqNote":"Respostas práticas sobre o nosso trabalho.","footerPreview":"CONSULTOR INDEPENDENTE · JERSEY","privacy":"Privacidade","terms":"Termos","nojs":"Ativa o JavaScript para explorar os cartões e os exemplos interativos.","chooseService":"Ver disponibilidade do serviço","chooseSector":"Ver disponibilidade do serviço","flow":"PERCURSO FICTÍCIO","workSector":"Setores de exemplo","language":"Idioma","mainNavigation":"Navegação principal","signalLabel":"Áreas de melhoria","filmLabel":"Vídeo de introdução ao Antonio Pereira","filmError":"Não foi possível reproduzir a introdução. Podes continuar a explorar os serviços e exemplos.","meta":"Websites, SEO local, IA, automação e CRM para empresas em Jersey e em todo o Reino Unido. Aceito pedidos para novos projetos.","title":"Antonio Pereira · Visibilidade local e sistemas digitais","demoTitle":"Experimenta um fluxo de trabalho","demoText":"Demonstração com dados fictícios. Não há envios nem gravação de dados.","demoLink":"Abrir a demonstração interativa"}};
  const icons={
    pin:'<path d="M19 9c0 5-7 10-7 10S5 14 5 9a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9" r="2"/>',
    web:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18m-13 5h8"/>',
    spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
    relay:'<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h8a4 4 0 1 1 0 8H9a2 2 0 1 0 0 4h8"/>',
    desk:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m0-9h12m-9 5h5"/>',
    care:'<path d="M12 3 5 6v5c0 5 4 8 7 10 3-2 7-5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>'
  };
  const services=[
    ["local-seo","pin",["Local SEO & Maps","Review your Google Business Profile, local service pages and the path from search to enquiry."],["SEO local e Maps","Revê o Perfil de Empresa no Google, as páginas de serviços locais e o percurso da pesquisa ao pedido."]],
    ["websites","web",["Website development","Give each service a page of its own, make it readable on a phone and let customers enquire without hunting for a contact form."],["Desenvolvimento de websites","Apresenta cada serviço numa página clara, fácil de ler no telemóvel e com um caminho direto para pedir informação."]],
    ["ai","spark",["Applied AI","Try AI for a first draft or an answer based on your approved information. Your team checks the facts and decides what goes out."],["IA aplicada","Testa IA para preparar um rascunho ou responder com informação aprovada. A tua equipa confirma os factos e decide o que é enviado."]],
    ["automation","relay",["Business automation","Send enquiries to one queue, give each one an owner and flag what needs a reply. Start with a process you can test from end to end."],["Automação do negócio","Reúne os pedidos numa fila, atribui um responsável e assinala o que está por responder. Começa por um processo que possas testar do início ao fim."]],
    ["crm","desk",["Enquiries & private CRM","Give each enquiry a reference, next step and internal status so the team knows what still needs a reply."],["Pedidos e CRM privado","Atribui uma referência, um próximo passo e um estado interno a cada pedido, para a equipa saber o que falta responder."]],
    ["care","care",["Website care & reporting","Agree the checks, track changes and report what was actually observed, with optional ongoing support."],["Manutenção e relatórios","Acorda as verificações, acompanha alterações e relata o que foi realmente observado, com apoio contínuo opcional."]]
  ];
  const serviceInfo={
    websites:{
      theme:"navy",media:"bento-web.webp",
      en:["A website that earns the next step.","Give customers one clear path from finding a service on their phone to asking for it.",["A mobile-first service page that answers the first questions.","A clear call to action and a shorter enquiry path.","Testing on small screens before handover."],"A cleaning company gives end-of-tenancy and recurring cleaning separate entry points, so the right kind of enquiry reaches the team."],
      pt:["Um website com um próximo passo claro.","Dá aos clientes um caminho simples, desde encontrar o serviço no telemóvel até fazer o pedido.",["Uma página pensada para telemóvel que responde às primeiras perguntas.","Um botão de contacto fácil de encontrar e menos etapas no pedido.","Testes em ecrãs pequenos antes da entrega."],"Uma empresa de limpeza apresenta a limpeza de fim de arrendamento e a recorrente em percursos distintos, para a equipa receber o pedido certo."]
    },
    ai:{
      theme:"mint",media:"bento-ai.webp",
      en:["Less time staring at a blank reply.","Use AI to get a first draft. Your team still checks the facts, edits the reply and decides what to send.",["Choose one repetitive writing or classification task.","Agree what information the assistant may use.","Keep a person in charge of approval, with a manual fallback."],"A garage team receives a draft summary of a servicing enquiry. It confirms availability manually; no appointment or message goes out automatically."],
      pt:["Menos tempo a começar respostas do zero.","Usa IA para um primeiro rascunho. A tua equipa confirma os factos, ajusta a resposta e decide o que envia.",["Escolher uma tarefa repetitiva de escrita ou classificação.","Acordar a informação que o assistente pode usar.","Manter aprovação humana e uma alternativa manual."],"Uma oficina recebe um resumo inicial de um pedido de revisão. A equipa confirma a disponibilidade manualmente; não há marcações nem mensagens automáticas."]
    },
    automation:{
      theme:"mist",media:"bento-automation.webp",
      en:["Keep enquiries from falling between tools.","Replace hand-copied notes with one visible queue, a clear owner and a next step you can check.",["Map the current enquiry process, including exceptions.","Set up a reference, review status and next step.","Test the complete flow with examples before using it for customers."],"A builder’s website enquiry appears as a review task. The team decides whether it needs a call, a site visit or a draft quote."],
      pt:["Evita perder pedidos entre ferramentas.","Troca notas copiadas à mão por uma fila visível, um responsável e um próximo passo fácil de verificar.",["Mapear o percurso atual dos pedidos e as exceções.","Criar referência, estado de revisão e próximo passo.","Testar todo o percurso com exemplos antes de o usar com clientes."],"Um pedido no website de uma construtora entra numa fila de revisão. A equipa decide se precisa de telefonema, visita à obra ou rascunho de orçamento."]
    },
    "local-seo":{
      theme:"ice",media:"bento-visibility.webp",
      en:["Make it easier to find the right service locally.","Check how the business appears in local search and give interested people a clearer path to enquire.",["Check service details, areas served and the Google Business Profile.","Review the service pages and where contact links lead.","Keep a dated record of what was observed; rankings are not guaranteed."],"A local garage reviews separate search intents for routine servicing and diagnosis. Both lead to the right next step without assuming a ranking change."],
      pt:["Facilita a descoberta do serviço certo na tua zona.","Verifica como a empresa aparece nas pesquisas locais e dá a quem tem interesse um caminho mais claro para fazer o pedido.",["Verificar serviços, zonas servidas e o Perfil de Empresa no Google.","Rever páginas de serviços e o destino dos links de contacto.","Registar observações com data; não se garantem posições."],"Uma oficina distingue pesquisas de revisões e de diagnóstico. Ambas encaminham para o próximo passo certo sem presumir alterações nas posições."]
    },
    crm:{
      theme:"deep",media:"",
      en:["Know who is waiting for an answer.","Give each enquiry a reference and a clear next step, without relying on someone’s memory or a shared inbox.",["A private list with references and review statuses.","A place to prepare drafts and assign the next action.","A simple view of what is open, in review or resolved."],"A small retailer can see that an enquiry is waiting for a stock check. A person confirms the answer; there is no live stock integration in this example."],
      pt:["Sabe quem está à espera de resposta.","Dá uma referência e um próximo passo a cada pedido, sem depender da memória de alguém ou de uma caixa de entrada partilhada.",["Lista privada com referências e estados de revisão.","Um lugar para preparar rascunhos e atribuir a ação seguinte.","Uma vista simples dos pedidos abertos, em revisão ou resolvidos."],"Uma loja vê que um pedido aguarda confirmação de stock. Uma pessoa confirma a resposta; este exemplo não tem ligação ao inventário."]
    },
    care:{
      theme:"paper",media:"",
      en:["See what worked and what needs attention.","Agree the checks that matter, keep a record of changes and review the results you can actually observe.",["Agree the scope of checks and optional ongoing support.","Document changes and any issues found.","Report the evidence separately from assumptions."],"After a change to a service page, check that the mobile enquiry route still works and record what can be measured next."],
      pt:["Vê o que funcionou e o que precisa de atenção.","Acorda as verificações que fazem sentido, regista as mudanças e revê o que é possível observar.",["Acordar o âmbito das verificações e o apoio contínuo opcional.","Documentar alterações e problemas encontrados.","Separar nos relatórios a evidência das suposições."],"Depois de alterar uma página, confirma-se que o pedido ainda funciona no telemóvel e regista-se o que pode ser medido a seguir."]
    }
  };
  const priorities=["websites","ai","automation","local-seo","crm","care"];
  function featureIcon(icon){
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+icons[icon]+'</svg>';
  }
  function renderServices(){
    const k=S.lang==="pt"?3:2;
    E("service-grid").innerHTML=priorities.map((id,i)=>{
      const [,icon]=services.find(a=>a[0]===id), info=serviceInfo[id], [name]=services.find(a=>a[0]===id)[k];
      const [,benefit]=info[S.lang];
      const media=info.media?'<span class="tile-media"><img alt="" src="/media/'+info.media+'" width="900" height="530" loading="lazy" decoding="async"></span>':'<span class="tile-motif" aria-hidden="true">'+featureIcon(icon)+'</span>';
      return '<article class="bento-item item-'+id+' '+(i<3?'primary-service':'secondary-service')+'"><h3 class="sr">'+H(name)+'</h3><button type="button" class="bento-card tile-'+id+' theme-'+info.theme+'" data-open-service="'+id+'" aria-haspopup="dialog" aria-controls="service-dialog" aria-labelledby="tile-name-'+id+'" aria-describedby="tile-summary-'+id+'"><span class="tile-top"><span class="symbol">'+featureIcon(icon)+'</span><span class="tile-index" aria-hidden="true">0'+(i+1)+'</span></span><span class="tile-name" id="tile-name-'+id+'">'+H(name)+'</span><span class="tile-summary" id="tile-summary-'+id+'">'+H(benefit)+'</span>'+media+'<span class="tile-bottom"><span>'+H(t("detailAction"))+'</span><span class="tile-plus" aria-hidden="true">+</span></span></button></article>';
    }).join("");
  }
  let detailCaller=null, detailIntent=null, closeTimer=null;
  function openDetail(id,caller){
    const dialog=E("service-dialog"), row=services.find(a=>a[0]===id), info=serviceInfo[id];
    if(!row||!info||dialog.open)return;
    const locale=S.lang, [name]=row[locale==="pt"?3:2], [head,benefit,bullets,example]=info[locale];
    detailCaller=caller;detailIntent=null;
    dialog.className="service-dialog theme-"+info.theme;
    E("service-dialog-content").innerHTML='<div class="detail-card"><div class="detail-head"><span class="symbol">'+featureIcon(row[1])+'</span><button class="detail-close" id="detail-close" type="button" aria-label="'+H(t("detailClose"))+'" autofocus>×</button></div><p class="detail-category">'+H(name)+'</p><h2 id="detail-title">'+H(head)+'</h2><p id="detail-summary">'+H(benefit)+'</p>'+
      (info.media?'<figure class="detail-media"><img alt="" src="/media/'+info.media+'" width="900" height="530" decoding="async"><figcaption>'+H(t("detailFilm"))+'</figcaption></figure>':'')+
      '<div class="detail-notes"><section><h3>'+H(t("detailIncludes"))+'</h3><ul>'+bullets.map(x=>'<li>'+H(x)+'</li>').join("")+'</ul></section><section><h3>'+H(t("detailExample"))+'</h3><p>'+H(example)+'</p></section></div>'+
      '<div class="detail-actions"><a id="detail-consult" class="button primary" href="#consultation">'+H(t("detailContact"))+'</a><button type="button" class="button secondary" data-detail-demo="'+id+'">'+H(t("chooseService"))+'</button></div></div>';
    dialog.showModal();
  }
  function dismissDetail(intent=null){
    const dialog=E("service-dialog");
    if(!dialog.open||dialog.classList.contains("is-closing"))return;
    detailIntent=intent;dialog.classList.add("is-closing");
    closeTimer=setTimeout(()=>dialog.close(),matchMedia("(prefers-reduced-motion: reduce)").matches?0:155);
  }
  const detail=E("service-dialog");
  detail.addEventListener("cancel",event=>{event.preventDefault();dismissDetail();});
  detail.addEventListener("close",()=>{
    if(closeTimer!==null)clearTimeout(closeTimer);closeTimer=null;
    detail.classList.remove("is-closing");
    const intent=detailIntent, caller=detailCaller;detailIntent=null;detailCaller=null;
    if(intent?.service){focusRequest();}
    else if(intent?.consultation){location.hash="consultation";E("consultation-title").setAttribute("tabindex","-1");E("consultation-title").focus({preventScroll:true});}
    else if(caller?.isConnected)caller.focus({preventScroll:true});
  });
  detail.addEventListener("click",event=>{
    if(event.target!==detail)return;
    const r=detail.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismissDetail();
  });
  const sectors=[
    ["cleaning",["Cleaning","End-of-tenancy cleaning","Separate a one-off move-out clean from a recurring service before a person quotes.",["Choose a move-out clean","This example starts on a page for tenants and landlords."],["Sort the enquiry","The dashboard labels it as a fictional cleaning enquiry."],["Prepare a reply","An authorised person checks scope and the next step."]],["Limpeza","Limpeza de fim de arrendamento","Distingue uma limpeza de saída de um serviço regular antes de preparar o orçamento.",["Escolher limpeza de saída","O exemplo começa numa página para inquilinos e senhorios."],["Classificar o pedido","O painel identifica um pedido fictício de limpeza."],["Preparar resposta","Uma pessoa autorizada revê o trabalho e o próximo passo."]]],
    ["construction",["Building","A first renovation enquiry","Collect the type of project before arranging an assessment.",["Choose a service","The visitor sees a renovation or property-maintenance route."],["Review the project type","A fictional building request gets its own reference."],["Decide if a visit is needed","The team checks whether to arrange an assessment manually."]],["Construção","Um primeiro pedido de renovação","Identifica o tipo de obra antes de combinar uma avaliação.",["Escolher um serviço","O visitante escolhe renovação ou manutenção do imóvel."],["Rever o tipo de obra","O pedido fictício de construção recebe uma referência."],["Decidir se é precisa uma visita","A equipa avalia e combina a visita manualmente, se necessário."]]],
    ["garage",["Garages","A servicing or repair enquiry","Keep routine servicing apart from a request that needs diagnosis.",["Choose an enquiry route","Servicing and repair have different starting points."],["Send to the private queue","An example garage enquiry is recorded without customer or vehicle details."],["Confirm by hand","The team checks what is needed before offering an appointment."]],["Oficinas","Um pedido de revisão ou reparação","Distingue uma revisão de rotina de um pedido que precisa de diagnóstico.",["Escolher o tipo de pedido","Revisões e reparações têm percursos diferentes."],["Registar na fila privada","O exemplo de oficina fica sem dados do cliente ou veículo."],["Confirmar manualmente","A equipa revê o pedido antes de sugerir uma marcação."]]],
    ["retail",["Retail","A product or availability enquiry","Make it clear when availability needs to be checked by the shop.",["Choose an enquiry","Start from a product or a service page."],["Keep the request visible","The dashboard records a fictional retail enquiry."],["Review stock or timing","A person checks details; no live inventory is connected."]],["Comércio","Um pedido sobre produto ou disponibilidade","Deixa claro quando a disponibilidade tem de ser verificada pela loja.",["Escolher um pedido","O percurso começa numa página de produto ou de serviço."],["Manter o pedido visível","O painel regista um pedido fictício de comércio."],["Verificar disponibilidade ou prazo","Uma pessoa confirma os detalhes; não há ligação ao inventário."]]],
    ["other",["Other services","A clearer local service request","Use a simple route for work that needs a person to assess it.",["Select a service","Start from the visitor’s main reason for getting in touch."],["Give it a reference","Track the example without collecting any personal information."],["Agree a next step","The owner decides whether to prepare an audit, a quote or a reply."]],["Outros serviços","Um pedido local mais claro","Usa um percurso simples para trabalhos que precisam de avaliação humana.",["Selecionar um serviço","Parte do principal motivo de contacto do visitante."],["Atribuir uma referência","Acompanha o exemplo sem recolher informação pessoal."],["Acordar o próximo passo","O titular decide se deve preparar auditoria, orçamento ou resposta."]]]
  ];
  const process={
    en:[["Agree the starting point","Review the site or local presence and choose the first bottleneck to address."],["Build and check","Test the mobile journey, prepare the agreed handover and verify the routes."],["Measure what is available","Separate observations from assumptions and agree any future support."]],
    pt:[["Acordar o ponto de partida","Vê o site ou a presença local e escolhe o primeiro problema a resolver."],["Construir e verificar","Testa a experiência no telemóvel, prepara a entrega acordada e confirma os percursos."],["Medir o que está disponível","Separa observações de suposições e acorda qualquer apoio futuro."]]
  };
  const faqs={
    en:[["Do you guarantee a Google ranking?","No. We can review visibility, pages and the enquiry path. Rankings vary with search, location and time."],["Can I just improve the website or Google profile?","Yes. Start with the service that fits your situation. Connections and ongoing care can be considered separately."],["Does this send an email or WhatsApp message?","The links open your email app or WhatsApp. Neither sends a message without your action."],["What can I ask for?","Businesses in Jersey and across the United Kingdom can enquire by email or WhatsApp, without making a booking or commitment."],["Is this AI answering my questions?","No. This section displays prewritten, approved answers. It does not call an AI provider."]],
    pt:[["Garantem uma posição no Google?","Não. Podemos rever a visibilidade, as páginas e o percurso até ao pedido. As posições variam com a pesquisa, a localização e o momento."],["Posso melhorar só o website ou o perfil Google?","Sim. Começa pelo serviço adequado ao teu caso. As ligações e a manutenção podem ser avaliadas à parte."],["Isto envia email ou mensagem de WhatsApp?","As ligações abrem a tua aplicação de email ou o WhatsApp. Nenhuma envia uma mensagem sem a tua ação."],["O que posso pedir?","As empresas em Jersey e em todo o Reino Unido podem pedir um orçamento por e-mail ou WhatsApp, sem marcação nem compromisso."],["É IA a responder às perguntas?","Não. Esta secção mostra respostas predefinidas e aprovadas. Não consulta um fornecedor de IA."]]
  };
  const S={lang:"en",sector:"cleaning",reqSig:"",reqKey:"",sentRef:"",feedback:"",busy:false,filmFailed:false};
  const video=E("film-video"),play=E("film-play");
  function t(key){return strings[S.lang][key]||"";}
  function renderSector(){
    const slot=S.lang==="en"?1:2;
    E("sector-tabs").innerHTML=sectors.map(s=>'<button type="button" id="sector-tab-'+s[0]+'" data-sector="'+s[0]+'" role="tab" aria-controls="sector-preview" aria-selected="'+String(s[0]===S.sector)+'" tabindex="'+(s[0]===S.sector?0:-1)+'">'+H(s[slot][0])+'</button>').join("");
    const row=sectors.find(s=>s[0]===S.sector)[slot];
    const panel=E("sector-preview");
    panel.setAttribute("aria-labelledby","sector-tab-"+S.sector);
    panel.innerHTML='<p class="kicker">'+H(t("flow"))+'</p><h3>'+H(row[1])+'</h3><p>'+H(row[2])+'</p><div class="steps">'+row.slice(3).map(([title,note],i)=>'<article class="step"><span>0'+(i+1)+'</span><strong>'+H(title)+'</strong><p>'+H(note)+'</p></article>').join("")+'</div><button class="button secondary" type="button" id="example-cta">'+H(t("chooseSector"))+'</button>';
  }
  function playLabel(){
    const span=play.querySelector("[data-i]");
    span.textContent=t(video.paused?"play":"pause");
    play.querySelector("[aria-hidden]").textContent=video.paused?"▷":"Ⅱ";
    E("film-status").textContent=S.filmFailed?t("filmError"):"";
  }
  function lang(code){
    if(!Object.prototype.hasOwnProperty.call(strings,code))return;
    S.lang=code;const pt=code==="pt",index=pt?2:1;
    document.documentElement.lang=pt?"pt-PT":"en-GB";document.documentElement.dataset.lang=code;
    document.title=t("title");document.querySelector('meta[name="description"]').content=t("meta");
    document.querySelectorAll("[data-i]").forEach(node=>{if(node===E("heading-main")){const [a,b]=t("heroTitle").split("\n");node.replaceChildren(a,document.createElement("br"),b);}else node.textContent=t(node.dataset.i);});
    document.querySelectorAll("[data-path]").forEach(node=>{node.href=node.dataset.path+(pt?"#portugues":"");});
    document.querySelector(".mainnav").setAttribute("aria-label",t("mainNavigation"));
    document.querySelector(".mobile-links").setAttribute("aria-label",t("mobileNavigation"));
    document.querySelector(".film").setAttribute("aria-label",t("filmLabel"));video.setAttribute("aria-label",t("filmLabel"));
    document.querySelector(".signal").setAttribute("aria-label",t("signalLabel"));
    E("sector-tabs").setAttribute("aria-label",t("workSector"));E("languages").setAttribute("aria-label",t("language"));
    renderServices();
    E("process-grid").innerHTML=process[code].map(([name,desc],i)=>'<article class="process-card"><span class="kicker">0'+(i+1)+'</span><h3>'+H(name)+'</h3><p>'+H(desc)+'</p></article>').join("");
    E("faq-items").innerHTML=faqs[code].map(([q,a])=>'<details><summary>'+H(q)+'</summary><p>'+H(a)+'</p></details>').join("");
    renderSector();playLabel();
  }
  function focusRequest(){
    E("consultation").scrollIntoView({block:"start"});
    E("consultation-title").setAttribute("tabindex","-1");E("consultation-title").focus({preventScroll:true});
  }
  document.addEventListener("click",e=>{
    const menu=e.target.closest(".mobile-menu a");if(menu)menu.closest("details").open=false;
    if(e.target.closest("#detail-consult")){e.preventDefault();dismissDetail({consultation:true});return;}
    const button=e.target.closest("button");if(!button)return;
    if(button.dataset.openService){openDetail(button.dataset.openService,button);return;}
    if(button.id==="detail-close"){dismissDetail();return;}
    if(button.dataset.detailDemo){dismissDetail({service:button.dataset.detailDemo});return;}
    if(button.dataset.sector){S.sector=button.dataset.sector;renderSector();E("sector-tab-"+S.sector).focus();return;}
    if(button.dataset.chooseService){focusRequest();return;}
    if(button.id==="example-cta"){focusRequest();}
  });
  E("sector-tabs").addEventListener("keydown",e=>{
    const keys=sectors.map(s=>s[0]);let i=keys.indexOf(S.sector);
    if(e.key==="ArrowRight")i=(i+1)%keys.length;
    else if(e.key==="ArrowLeft")i=(i+keys.length-1)%keys.length;
    else if(e.key==="Home")i=0;else if(e.key==="End")i=keys.length-1;else return;
    e.preventDefault();S.sector=keys[i];renderSector();E("sector-tab-"+S.sector).focus();
  });
  play.addEventListener("click",async()=>{
    if(!video.paused){video.pause();return;}
    try{
      if(video.ended)video.currentTime=0;
      await video.play();S.filmFailed=false;
    }catch{S.filmFailed=true;}
    playLabel();
  });
  for(const event of ["play","pause","ended"])video.addEventListener(event,playLabel);
  lang(document.documentElement.dataset.lang==="pt"?"pt":"en");
})();
