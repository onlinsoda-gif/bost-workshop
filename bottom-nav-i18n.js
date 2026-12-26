/* Translates the persistent bottom navigation on every page. */
(() => {
  'use strict';
  const labels = {
    fa: { home: 'خانه', level: 'سطح امتیاز', invite: 'دعوت از دوستان' },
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

// Share the app from the persistent bottom navigation.
(() => {
  document.addEventListener('click', async (event) => {
    const item = event.target.closest('[data-bottom-invite]');
    if (!item) return;
    event.preventDefault();
    const lang = localStorage.getItem('bostPreferredLanguage') || localStorage.getItem('bostAuthLanguage') || 'fa';
    const url = window.location.origin + window.location.pathname;
    const title = lang === 'en' ? 'BOST WORKSHOP' : 'اپلیکیشن بست ورکشاپ';
    const text = lang === 'en' ? 'Try the BOST WORKSHOP app.' : lang === 'ps' ? 'د بست ورکشاپ اپلېکېشن وکاروئ.' : 'اپلیکیشن بست ورکشاپ را ببینید.';
    try {
      if (navigator.share) await navigator.share({ title, text, url });
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); alert(lang === 'en' ? 'App link copied.' : lang === 'ps' ? 'د اپلېکېشن لینک کاپي شو.' : 'لینک اپلیکیشن کاپی شد.'); }
      else window.prompt(lang === 'en' ? 'Copy app link:' : lang === 'ps' ? 'د اپلېکېشن لینک کاپي کړئ:' : 'لینک اپلیکیشن را کاپی کنید:', url);
    } catch (error) { if (error?.name !== 'AbortError') console.warn('Invite share failed:', error); }
  });
})();
