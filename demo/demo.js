(() => {
  'use strict';
  const pt = document.documentElement.lang === 'pt-PT';
  const copy = pt ? {
    fixtures: {
      cleaning: ['Limpeza após mudança', 'Uma pessoa pede uma limpeza após mudança, num T2 fictício.'],
      construction: ['Reparação de um muro de jardim', 'Uma pessoa pede uma avaliação de um muro baixo num jardim fictício.'],
      garage: ['Revisão antes de uma viagem', 'Uma pessoa pede uma revisão preventiva para um automóvel fictício.']
    },
    steps: [
      ['Pedido de exemplo', 'Preparar orçamento fictício', 'Organizar os detalhes do pedido e preparar um orçamento para revisão.'],
      ['Orçamento em rascunho', 'Adicionar à agenda fictícia', 'Depois da aprovação interna no cenário fictício, registar o serviço na agenda de exemplo.'],
      ['Serviço fictício agendado', 'Demonstração concluída', 'O fluxo terminou. A equipa veria o serviço na agenda; nenhum aviso real foi enviado.']
    ],
    draft: 'O rascunho inclui o serviço e o âmbito do pedido de exemplo. Não foi enviado.',
    booked: 'O serviço foi colocado na agenda de exemplo para terça-feira, de manhã. Não foi feita nenhuma marcação real.'
  } : {
    fixtures: {
      cleaning: ['End-of-tenancy clean', 'A customer asks for an end-of-tenancy clean for a fictional two-bedroom flat.'],
      construction: ['Garden wall repair', 'A customer asks for an assessment of a low wall in a fictional garden.'],
      garage: ['Pre-trip vehicle service', 'A customer requests a routine service for a fictional car before a trip.']
    },
    steps: [
      ['Example enquiry', 'Prepare draft quote', 'Organise the request details and prepare a draft quote for review.'],
      ['Draft quote', 'Add to sample diary', 'After internal approval in this example, record the job in the sample diary.'],
      ['Scheduled demo job', 'Demo complete', 'The workflow is complete. The team would see the job in the diary; no real reminder was sent.']
    ],
    draft: 'The draft includes the requested service and scope. It has not been sent.',
    booked: 'The job is in the sample diary for Tuesday morning. No real booking was made.'
  };
  const byId = (id) => document.getElementById(id);
  const sectors = Array.from(document.querySelectorAll('[data-sector]'));
  const stages = Array.from(byId('workflow-stages').children);
  const advance = byId('workflow-advance');
  const reset = byId('workflow-reset');
  const languages = byId('workflow-language');
  const query = typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('sector');
  let sector = sectors.some((button) => button.dataset.sector === query) ? query : 'cleaning';
  const sectorQuery = () => sector === 'cleaning' ? '' : '?sector=' + sector;
  let step = 0;

  function render(announce = false) {
    const [example, details] = copy.fixtures[sector];
    const [stage, action, next] = copy.steps[step];
    if (languages) languages.href = (pt ? '/demo/' : '/pt/demo/') + sectorQuery();
    byId('workflow-title').textContent = example;
    byId('workflow-detail').textContent = [details, copy.draft, copy.booked][step];
    byId('workflow-next').textContent = next;
    advance.textContent = action;
    advance.disabled = step === copy.steps.length - 1;
    sectors.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.sector === sector)));
    stages.forEach((item, index) => {
      if (index === step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    if (announce) byId('workflow-announcement').textContent = [example, stage, next].join('. ');
  }

  sectors.forEach((button) => button.addEventListener('click', () => {
    if (button.dataset.sector === sector) return;
    sector = button.dataset.sector;
    if (typeof history !== 'undefined') history.replaceState(null, '', (pt ? '/pt/demo/' : '/demo/') + sectorQuery());
    step = 0;
    render(true);
  }));
  advance.addEventListener('click', () => {
    if (step >= copy.steps.length - 1) return;
    step += 1;
    render(true);
    if (advance.disabled) reset.focus();
  });
  reset.addEventListener('click', () => {
    step = 0;
    render(true);
    advance.focus();
  });
  render();
  byId('workflow').hidden = false;
})();
