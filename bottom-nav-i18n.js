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
  document.addEventListener('DOMContentLoaded', () => apply(current()));
  document.addEventListener('change', e => {
    if (e.target.matches('#languageSelect,#postsLanguage,#pfLanguage,#authLanguage,[data-site-language]')) {
      setTimeout(() => apply(e.target.value || current()), 0);
    }
  });
  document.addEventListener('bost-language-change', e => apply(e.detail?.language || current()));
  document.addEventListener('bost-site-language-change', e => apply(e.detail?.language || current()));
  window.addEventListener('storage', e => { if (e.key === 'bostPreferredLanguage' || e.key === 'bostAuthLanguage') apply(current()); });
  if (document.readyState !== 'loading') apply(current());
})();
