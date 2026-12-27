/* Translates the persistent bottom navigation on every page. */
(() => {
  'use strict';
  const labels = {
    fa: { home: 'خانه', level: 'سطح امتیاز', invite: 'دعوت دوستان' },
    ps: { home: 'کور', level: 'د امتیاز کچه', invite: 'ملګري راوبلئ' },
    en: { home: 'Home', level: 'Points level', invite: 'Invite friends' }
  };
  const items = ['home', 'level', 'invite'];
  function apply(lang) {
    const words = labels[lang] || labels.fa;
    document.querySelectorAll('.app-bottom-nav .bottom-nav-item').forEach((el, i) => {
      const key = items[i];
      if (!key) return;
      const label = words[key];
      const span = el.querySelector('span');
      if (span) span.textContent = label;
      el.setAttribute('aria-label', label);
      el.setAttribute('title', label);
    });
    document.documentElement.lang = lang || 'fa';
  }
  function current() {
    return localStorage.getItem('bostPreferredLanguage') || localStorage.getItem('bostAuthLanguage') || 'fa';
  }
  function updateActiveItem() {
    const nav = document.querySelector('.app-bottom-nav');
    if (!nav) return;
    const here = new URL(window.location.href);
    const normalizePath = path => path.endsWith('/') ? path + 'index.html' : path;
    const currentPath = normalizePath(here.pathname);
    nav.querySelectorAll('.bottom-nav-item').forEach(el => {
      const target = new URL(el.getAttribute('href') || '', window.location.href);
      const targetPath = normalizePath(target.pathname);
      let active = currentPath === targetPath;
      if (active && target.searchParams.has('feature')) {
        active = here.searchParams.get('feature') === target.searchParams.get('feature');
      } else if (active && !target.searchParams.has('feature') && here.searchParams.has('feature')) {
        active = false;
      }
      el.classList.toggle('is-active', active);
      if (active) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
  }
  document.addEventListener('DOMContentLoaded', () => { apply(current()); updateActiveItem(); });
  document.addEventListener('change', e => {
    if (e.target.matches('#languageSelect,#postsLanguage,#pfLanguage,#authLanguage,[data-site-language]')) {
      setTimeout(() => apply(e.target.value || current()), 0);
    }
  });
  document.addEventListener('bost-language-change', e => apply(e.detail?.language || current()));
  document.addEventListener('bost-site-language-change', e => apply(e.detail?.language || current()));
  window.addEventListener('storage', e => { if (e.key === 'bostPreferredLanguage' || e.key === 'bostAuthLanguage') apply(current()); });
  if (document.readyState !== 'loading') { apply(current()); updateActiveItem(); }
})();
