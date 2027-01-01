/* Owner-only, read-only view of one user's app. */
(async () => {
'use strict';
const $=id=>document.getElementById(id);
const id=new URLSearchParams(location.search).get('id');
const parse=(v,d)=>{try{return JSON.parse(v)??d;}catch(_){return d;}};
const day=v=>{const d=new Date(v);return v&&!isNaN(d)?d.toLocaleDateString('fa-AF'):'—';};
const lines=(...a)=>a.filter(Boolean).join('\n');
try{
 const db=window.supabase.createClient(window.BOST_SUPABASE_URL,window.BOST_SUPABASE_ANON_KEY);
 const {data,error}=await db.rpc('owner_get_user_app',{target:id});
 if(error)throw error;
 const p=data.profile;if(!p)throw new Error('کاربر پیدا نشد');
 const local=data.app?.data||{};
 const records=parse(local.bostRecords,[]);
 const service=s=>{
  const raw=String(s.description||''),mark='[[BOST_SERVICES_V1]]';
  const text=raw.startsWith(mark)?parse(raw.slice(mark.length),[]).map(i=>`${i.description}: ${i.amount??'—'} افغانی`).join('\n'):raw;
  return lines(`${s.service_title_snapshot||'خدمت'} · ${day(s.created_at)}`,text,`مجموع: ${s.amount??0} افغانی`);
 };
 const sections=[
  ['🚘','موترها',parse(local.bostVehicles,[]).map(v=>lines([v.make,v.color,v.year].filter(Boolean).join(' · '),`کیلومتر فعلی: ${v.km||'—'}`))],
  ['🛢️','مبلن',parse(local.bostOilLog,[]).map(o=>lines(`تاریخ: ${day(o.when)}`,`کیلومتر فعلی: ${o.currentKm??'—'}`,`کیلومتر آینده: ${o.futureKm??'—'}`))],
  ['💰','مصارف موتر',records.filter(r=>r.type==='expenses').map(r=>lines(`${day(r.date)} · ${r.amount||0} افغانی`,r.note))],
  ['🔔','یادآوری‌ها',parse(local.bostScheduledNotifications,[]).map(n=>lines(n.title,day(n.when),n.note))],
  ['🛠️','سوابق تعمیرات',data.services.map(service).concat(records.filter(r=>r.type==='history').map(r=>lines(`ثبت خود کاربر · ${day(r.date)}`,r.note)))],
  ['📣','شکایات',data.complaints.map(c=>lines(c.title,c.description,day(c.created_at)))],
  ['👥','دعوت دوستان',[`امتیاز: ${data.points}`,...data.referrals.map(r=>lines(r.full_name,r.phone))]],
  ['🎡','گردونه شانس',data.wheel.map(w=>lines(`دوره: ${w.period_key}`,`تعداد چرخش: ${w.spins_used}`))],
  ['👤','پروفایل',[lines(p.full_name,`آیدی: ${p.customer_code??'—'}`,`تلفن: ${p.phone||'—'}`,`ایمیل: ${p.email||'—'}`)]]
 ];
 $('name').textContent=p.full_name||'بدون نام';
 $('msg').textContent=data.app?`آخرین همگام‌سازی موبایل کاربر: ${day(data.app.updated_at)}`:'اطلاعات موبایل این کاربر هنوز همگام نشده؛ باید یک بار اپ جدید را با حساب خود و انترنت باز کند.';
 for(const [icon,title,items] of sections){
  const b=document.createElement('button'),s=document.createElement('span');b.type='button';s.textContent=icon;b.append(s,title);
  b.onclick=()=>{
   $('tiles').hidden=true;$('page').hidden=false;$('title').textContent=title;
   $('body').replaceChildren(...(items.length?items:['چیزی ثبت نشده است.']).map(t=>{const d=document.createElement('div');d.className='card';d.textContent=t;return d;}));
  };
  $('tiles').append(b);
 }
 $('back').onclick=()=>{$('page').hidden=true;$('tiles').hidden=false;};
}catch(e){console.error(e);$('msg').textContent='صفحه کاربر بارگذاری نشد: '+e.message;}
})();
