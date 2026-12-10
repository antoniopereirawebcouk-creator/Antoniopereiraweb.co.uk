    (() => {
      const toggle = document.getElementById('menu-toggle');
      const navigation = document.getElementById('navigation');
      const mobile = window.matchMedia('(max-width: 760px)');

      toggle.hidden = false;
      navigation.dataset.collapsible = 'true';

      function closeMenu() {
        navigation.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
      }

      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(open));
        navigation.classList.toggle('is-open', open);
        toggle.textContent = open ? 'Close' : 'Menu';
      });

      navigation.addEventListener('click', event => {
        if (event.target.closest('a') && mobile.matches) closeMenu();
      });

      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
          closeMenu();
          toggle.focus();
        }
      });

      if (mobile.addEventListener) {
        mobile.addEventListener('change', closeMenu);
      }

      document.getElementById('year').textContent = new Date().getFullYear();
    })();
