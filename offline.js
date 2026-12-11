/* Small offline/online status indicator. Existing vehicle, reminder and service
   history features already persist locally with localStorage. */
(() => {
  'use strict';
  const id = 'bostOfflineStatus';
  function render() {
    let node = document.getElementById(id);
    if (!node) {
      node = document.createElement('div');
      node.id = id;
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      Object.assign(node.style, {
        position: 'fixed', bottom: '10px', left: '10px', zIndex: '99999',
        padding: '7px 11px', borderRadius: '18px', font: '12px sans-serif',
        boxShadow: '0 2px 9px #0002', display: 'none'
      });
      document.body.appendChild(node);
    }
    if (!navigator.onLine) {
      node.textContent = 'حالت آفلاین؛ اطلاعات ذخیره‌شده نمایش داده می‌شود';
      node.style.background = '#fff0d8'; node.style.color = '#754300'; node.style.display = 'block';
    } else {
      node.textContent = 'اتصال اینترنت برقرار است';
      node.style.background = '#e4f6e9'; node.style.color = '#14532d';
      node.style.display = sessionStorage.getItem('bostShowOnlineOnce') === '1' ? 'block' : 'none';
      if (node.style.display === 'block') setTimeout(() => { node.style.display = 'none'; sessionStorage.removeItem('bostShowOnlineOnce'); }, 2600);
    }
  }
  window.addEventListener('offline', render);
  window.addEventListener('online', () => { sessionStorage.setItem('bostShowOnlineOnce', '1'); render(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render, { once: true }); else render();
})();
