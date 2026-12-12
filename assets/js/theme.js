/* Light / dark theme: follows the device until the visitor picks one, then remembers it */
(() => {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return localStorage.getItem('theme'); } catch (e) { return null; } };
  const apply = () => { root.dataset.theme = saved() || (system.matches ? 'dark' : 'light'); };
  apply();
  system.addEventListener('change', apply);
  // Keeps other tabs and the embedded product screens in step
  window.addEventListener('storage', (event) => { if (event.key === 'theme') apply(); });

  document.addEventListener('DOMContentLoaded', () => {
    if (window.self !== window.top) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-switch';
    button.setAttribute('role', 'switch');
    button.setAttribute('aria-label', 'Dark theme');
    button.innerHTML = '<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.800 1.800M17.200 17.200 19 19M19 5l-1.800 1.800M6.800 17.200 5 19"/></svg>'
      + '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/></svg>';
    button.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
    const sync = () => button.setAttribute('aria-checked', String(root.dataset.theme === 'dark'));
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    sync();

    const site = document.querySelector('.site-header .actions');
    const bell = document.querySelector('.top [aria-label="Notifications"]');
    const top = document.querySelector('.top');
    if (site) site.prepend(button);
    else if (bell) bell.before(button);
    else if (top) top.append(button);
    else { button.classList.add('floating'); document.body.append(button); }
  });
})();
