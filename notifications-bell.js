/* Header bell: shows admin announcements (in the active language) + the user's due reminders, with an unread badge. */
(function(){
 const bell=document.getElementById('notificationBell');
 if(!bell)return;
 const badge=bell.querySelector('.notification-badge');
 const SEEN_KEY='bostNotifSeenAt';
 const T={
  fa:{title:'اعلان‌ها',news:'اعلان‌های ورکشاپ',mine:'یادآوری‌های من',empty:'اعلان جدیدی نیست',manage:'مدیریت یادآوری‌ها',close:'بستن'},
  ps:{title:'خبرتیاوې',news:'د ورکشاپ خبرتیاوې',mine:'زما یادونې',empty:'نوې خبرتیا نشته',manage:'د یادونو مدیریت',close:'بند'},
  en:{title:'Notifications',news:'Workshop announcements',mine:'My reminders',empty:'No new notifications',manage:'Manage reminders',close:'Close'}
 };
 const L=()=>T[document.documentElement.lang]||T.fa;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=d=>typeof solarDateFromDate==='function'?solarDateFromDate(d,true):d.toLocaleString();
 const db=(window.supabase?.createClient&&window.BOST_SUPABASE_URL&&window.BOST_SUPABASE_ANON_KEY)?window.supabase.createClient(window.BOST_SUPABASE_URL,window.BOST_SUPABASE_ANON_KEY):null;
 let posts=[];
 const pick=(a,k)=>{const lg=document.documentElement.lang;return a[k+'_'+lg]||a[k+'_fa']||a[k+'_en']||a[k+'_ps']||'';};
 const seenAt=()=>Number(localStorage.getItem(SEEN_KEY)||0);
 const reminders=()=>{try{return JSON.parse(localStorage.getItem('bostScheduledNotifications')||'[]').filter(r=>r.fired).sort((a,b)=>new Date(b.when)-new Date(a.when));}catch(e){return[];}};
 function unreadCount(){const s=seenAt();return posts.filter(p=>new Date(p.created_at).getTime()>s).length+reminders().filter(r=>new Date(r.when).getTime()>s).length;}
 function updateBadge(){if(!badge)return;const n=unreadCount();badge.textContent=n>99?'99+':String(n);badge.style.display=n?'flex':'none';}
 async function load(){
  if(!db)return;
  const {data,error}=await db.from('app_announcements').select('*').order('created_at',{ascending:false}).limit(20);
  if(!error){posts=data||[];updateBadge();}
 }
 function close(){document.getElementById('bellBackdrop')?.remove();}
 function open(){
  close();const l=L(),s=seenAt(),r=reminders();
  const item=(t,d,isNew,body,url)=>`<div class="bell-item${isNew?' bell-new':''}">${url?`<a class="bell-item-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(t)}</strong></a>`:`<strong>${esc(t)}</strong>`}${body?`<span class="bell-body">${esc(body)}</span>`:''}<small>${esc(fmt(new Date(d)))}</small></div>`;
  const mine=r.map(x=>item(x.title,x.when,new Date(x.when).getTime()>s)).join('');
  const news=posts.map(p=>item(pick(p,'title'),p.created_at,new Date(p.created_at).getTime()>s,pick(p,'body'),p.facebook_url||'')).join('');
  const el=document.createElement('div');el.id='bellBackdrop';el.className='bell-backdrop';
  el.innerHTML=`<section class="bell-panel" role="dialog" aria-label="${l.title}"><header><h3>🔔 ${l.title}</h3><button type="button" class="bell-close" aria-label="${l.close}">×</button></header>
   ${mine?`<h4>${l.mine}</h4>${mine}`:''}${news?`<h4>${l.news}</h4>${news}`:''}${(mine||news)?'':`<p class="muted">${l.empty}</p>`}
   <footer><button type="button" class="bell-manage">${l.manage}</button></footer></section>`;
  document.body.appendChild(el);
  el.addEventListener('click',e=>{
   if(e.target===el||e.target.closest('.bell-close'))close();
   else if(e.target.closest('.bell-manage')){close();if(typeof showPanel==='function')showPanel('reminders');}
  });
  localStorage.setItem(SEEN_KEY,String(Date.now()));updateBadge();
 }
 bell.addEventListener('click',open);
 document.addEventListener('bost-language-change',()=>{if(document.getElementById('bellBackdrop'))open();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 load();setInterval(load,60000);setInterval(updateBadge,15000);
})();
