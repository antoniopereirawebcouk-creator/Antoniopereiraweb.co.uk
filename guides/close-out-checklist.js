'use strict';
(() => {
  const items = [...document.querySelectorAll('[data-check-item]')];
  const result = document.getElementById('check-count');
  const reset = document.getElementById('check-reset');
  function render() {
    const n = items.filter(item => item.getAttribute('aria-pressed') === 'true').length;
    result.textContent = n === items.length ? result.dataset.complete : result.dataset.partial.replace('{n}', String(n));
  }
  function set(item, checked) {
    item.setAttribute('aria-pressed', String(checked));
    item.classList.toggle('checked', checked);
  }
  for (const item of items) item.addEventListener('click', () => {
    set(item, item.getAttribute('aria-pressed') !== 'true');
    render();
  });
  reset.addEventListener('click', () => { for (const item of items) set(item, false); render(); });
  render();
})();
