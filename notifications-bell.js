/* Header bell: shows workshop news + the user's due reminders, with an unread badge. */
(function(){
 const bell=document.getElementById('notificationBell');
 if(!bell)return;
 const badge=bell.querySelector('.notification-badge');
 const SEEN_KEY='bostNotifSeenAt';
 const T={
  fa:{title:'اعلان‌ها',news:'اخبار ورکشاپ',mine:'یادآوری‌های من',empty:'اعلان جدیدی نیست',all:'همه اخبار',manage:'مدیریت یادآوری‌ها',close:'بستن'},
  ps:{title:'خبرتیاوې',news:'د ورکشاپ خبرونه',mine:'زما یادونې',empty:'نوې خبرتیا نشته',all:'ټول خبرونه',manage:'د یادونو مدیریت',close:'بند'},
  en:{title:'Notifications',news:'Workshop news',mine:'My reminders',empty:'No new notifications',all:'All news',manage:'Manage reminders',close:'Close'}
 };
 const L=()=>T[document.documentElement.lang]||T.fa;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=d=>typeof solarDateFromDate==='function'?solarDateFromDate(d,true):d.toLocaleString();
 const db=(window.supabase?.createClient&&window.BOST_SUPABASE_URL&&window.BOST_SUPABASE_ANON_KEY)?window.supabase.createClient(window.BOST_SUPABASE_URL,window.BOST_SUPABASE_ANON_KEY):null;
 let posts=[];
 const seenAt=()=>Number(localStorage.getItem(SEEN_KEY)||0);
 const reminders=()=>{try{return JSON.parse(localStorage.getItem('bostScheduledNotifications')||'[]').filter(r=>r.fired).sort((a,b)=>new Date(b.when)-new Date(a.when));}catch(e){return[];}};
 function unreadCount(){const s=seenAt();return posts.filter(p=>new Date(p.created_at).getTime()>s).length+reminders().filter(r=>new Date(r.when).getTime()>s).length;}
 function updateBadge(){if(badge)badge.style.display=unreadCount()?'block':'none';}
 async function load(){
  if(!db)return;
  const {data,error}=await db.from('workshop_posts').select('id,title,created_at').order('created_at',{ascending:false}).limit(10);
  if(!error){posts=data||[];updateBadge();}
 }
 function close(){document.getElementById('bellBackdrop')?.remove();}
 function open(){
  close();const l=L(),s=seenAt(),r=reminders();
  const item=(t,d,isNew,href)=>`<${href?'a href="'+href+'"':'div'} class="bell-item${isNew?' bell-new':''}"><strong>${esc(t)}</strong><small>${esc(fmt(new Date(d)))}</small></${href?'a':'div'}>`;
  const mine=r.map(x=>item(x.title,x.when,new Date(x.when).getTime()>s)).join('');
  const news=posts.map(p=>item(p.title,p.created_at,new Date(p.created_at).getTime()>s,'posts.html')).join('');
  const el=document.createElement('div');el.id='bellBackdrop';el.className='bell-backdrop';
  el.innerHTML=`<section class="bell-panel" role="dialog" aria-label="${l.title}"><header><h3>🔔 ${l.title}</h3><button type="button" class="bell-close" aria-label="${l.close}">×</button></header>
   ${mine?`<h4>${l.mine}</h4>${mine}`:''}${news?`<h4>${l.news}</h4>${news}`:''}${(mine||news)?'':`<p class="muted">${l.empty}</p>`}
   <footer><a href="posts.html">${l.all}</a><button type="button" class="bell-manage">${l.manage}</button></footer></section>`;
  document.body.appendChild(el);
  el.addEventListener('click',e=>{
   if(e.target===el||e.target.closest('.bell-close'))close();
   else if(e.target.closest('.bell-manage')){close();if(typeof showPanel==='function')showPanel('reminders');}
  });
  localStorage.setItem(SEEN_KEY,String(Date.now()));updateBadge();
 }
 bell.addEventListener('click',open);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 load();setInterval(load,60000);setInterval(updateBadge,15000);
})();
