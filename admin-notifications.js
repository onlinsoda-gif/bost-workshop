(()=>{
'use strict';
const $=id=>document.getElementById(id);
const db=(window.supabase?.createClient&&window.BOST_SUPABASE_URL&&window.BOST_SUPABASE_ANON_KEY)?window.supabase.createClient(window.BOST_SUPABASE_URL,window.BOST_SUPABASE_ANON_KEY):null;
let userId='',items=[],editingId=null;
const msg=(s,bad)=>{const m=$('anMsg');m.textContent=s;m.className=bad?'err':'ok';};
function solar(v){ // numeric Solar Hijri date: YYYY/MM/DD HH:mm
 try{const p={};new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Kabul'}).formatToParts(new Date(v)).forEach(x=>p[x.type]=x.value);
  const z=n=>String(n).padStart(2,'0'),hh=p.hour==='24'?'00':p.hour;
  return p.year+'/'+z(p.month)+'/'+z(p.day)+' '+hh+':'+p.minute;}catch(e){return new Date(v).toLocaleString();}
}
const srcLang=()=>{const l=localStorage.getItem('bostPreferredLanguage');return ['fa','ps','en'].includes(l)?l:'fa';};
function render(){
 const box=$('anList');
 if(!items.length){box.textContent='هنوز اعلانی ارسال نشده است.';return;}
 box.replaceChildren();
 items.forEach(a=>{
  const el=document.createElement('article');el.className='an-item';
  const small=document.createElement('small');small.textContent=solar(a.created_at);el.append(small);
  const k=['fa','ps','en'].find(k=>a['title_'+k])||'fa';
  const r=document.createElement('div');r.className='an-row';
  const b=document.createElement('b');b.textContent=a['title_'+k];r.append(b);
  if(a['body_'+k])r.append(document.createElement('br'),document.createTextNode(a['body_'+k]));
  el.append(r);
  const act=document.createElement('div');act.className='an-actions';
  const ed=document.createElement('button');ed.type='button';ed.className='outline';ed.textContent='ویرایش';
  ed.addEventListener('click',()=>startEdit(a));
  const del=document.createElement('button');del.type='button';del.className='an-del';del.textContent='حذف';
  del.addEventListener('click',()=>remove(a.id,del));
  act.append(ed,del);el.append(act);box.append(el);
 });
}
async function load(){
 const {data,error}=await db.from('app_announcements').select('*').order('created_at',{ascending:false}).limit(200);
 if(error){$('anList').textContent='خطا: '+error.message+' — آیا فایل supabase/announcements.sql اجرا شده است؟';return;}
 items=data||[];render();
}
function startEdit(a){
 editingId=a.id;const f=$('anForm');
 const l=['fa','ps','en'].find(k=>a['title_'+k])||'fa';
 f.elements.title.value=a['title_'+l]||'';f.elements.body.value=a['body_'+l]||'';
 $('anFormTitle').textContent='ویرایش اعلان';$('anSave').textContent='ذخیره';$('anCancel').hidden=false;
 window.scrollTo({top:0,behavior:'smooth'});
}
function resetForm(){editingId=null;$('anForm').reset();$('anFormTitle').textContent='ارسال اعلان جدید';$('anSave').textContent='ارسال اعلان';$('anCancel').hidden=true;}
async function remove(id,btn){
 if(!confirm('این اعلان حذف شود؟'))return;
 btn.disabled=true;
 const {error}=await db.from('app_announcements').delete().eq('id',id);
 if(error){btn.disabled=false;msg('خطا: '+error.message,true);return;}
 if(editingId===id)resetForm();
 msg('اعلان حذف شد.');await load();
}
async function tr(text,from,to){
 if(!text||from===to)return text;
 const r=await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(text)+'&langpair='+from+'|'+to);
 const d=await r.json();
 const out=d?.responseData?.translatedText;
 if(!out||d.responseStatus!==200)throw new Error('translate');
 return out;
}
async function submit(e){
 e.preventDefault();
 const f=e.currentTarget,src=srcLang();
 const title=f.elements.title.value.trim(),body=f.elements.body.value.trim(),targetUserId=(f.elements.target_user_id?.value||'').trim();
 if(!title)return;
 const btn=$('anSave');btn.disabled=true;msg('در حال ترجمه و ارسال...');
 const row={};
 ['fa','ps','en'].forEach(k=>{row['title_'+k]='';row['body_'+k]='';});
 row['title_'+src]=title;row['body_'+src]=body;
 let failed=false;
 for(const k of ['fa','ps','en'].filter(k=>k!==src)){
  try{row['title_'+k]=await tr(title,src,k);row['body_'+k]=body?await tr(body,src,k):'';}
  catch(err){failed=true;}
 }
 try{
  const isNew=!editingId;
  const q=editingId?db.from('app_announcements').update(row).eq('id',editingId):db.from('app_announcements').insert({...row,created_by:userId});
  const {error}=await q;if(error)throw error;
  let pushNote='';
  if(isNew){
   const {data:{session}}=await db.auth.getSession();
   const pushResponse=await fetch('/api/push/send',{method:'POST',headers:{'content-type':'application/json','authorization':'Bearer '+session.access_token},body:JSON.stringify({title:row['title_'+src]||title,body:row['body_'+src]||body,target_user_id:targetUserId||null,url:'/index.html',translations:{fa:{title:row.title_fa,body:row.body_fa},ps:{title:row.title_ps,body:row.body_ps},en:{title:row.title_en,body:row.body_en}}})});
   const pushResult=await pushResponse.json().catch(()=>({}));
   if(!pushResponse.ok) pushNote=' اعلان داخلی ثبت شد، اما ارسال موبایلی انجام نشد: '+(pushResult.error||pushResponse.status);
   else { pushNote=` اعلان موبایلی: ${pushResult.sent} موفق، ${pushResult.failed} ناموفق از ${pushResult.total} دستگاه.`; if(pushResult.warnings?.length) pushNote+=' هشدار: '+pushResult.warnings.join(' | '); }
   const emailResponse=await fetch('/api/email/send',{method:'POST',headers:{'content-type':'application/json','authorization':'Bearer '+session.access_token},body:JSON.stringify({title:row['title_'+src]||title,body:row['body_'+src]||body,target_user_id:targetUserId||null,translations:{fa:{title:row.title_fa,body:row.body_fa},ps:{title:row.title_ps,body:row.body_ps},en:{title:row.title_en,body:row.body_en}}})});
   const emailResult=await emailResponse.json().catch(()=>({}));
   if(!emailResponse.ok) pushNote+=' ایمیل ارسال نشد: '+(emailResult.error||emailResponse.status);
   else pushNote+=` ایمیل: ${emailResult.sent} موفق، ${emailResult.failed} ناموفق از ${emailResult.total} گیرنده.`;
  }
  msg((failed?'ثبت شد، اما ترجمهٔ برخی زبان‌ها انجام نشد.':'اعلان ثبت شد.')+pushNote,failed||pushNote.includes('انجام نشد')||pushNote.includes('ارسال نشد'));
  resetForm();await load();
 }catch(err){msg('خطا: '+(err.message||err),true);}
 finally{btn.disabled=false;}
}
async function boot(){
 const st=$('anStatus');
 if(!db){st.textContent='تنظیمات Supabase موجود نیست.';return;}
 try{
  const {data:{session}}=await db.auth.getSession();
  if(!session){st.textContent='ابتدا از صفحهٔ اصلی با حساب مدیر وارد شوید.';return;}
  const {data,error}=await db.rpc('is_workshop_admin');
  if(error)throw error;
  if(data!==true)throw new Error('این حساب دسترسی مدیر ندارد.');
  userId=session.user.id;st.hidden=true;$('anMain').hidden=false;
  $('anForm').addEventListener('submit',submit);$('anCancel').addEventListener('click',resetForm);
  await load();
 }catch(e){st.textContent='دسترسی مجاز نیست: '+(e.message||e);}
}
boot();
})();
