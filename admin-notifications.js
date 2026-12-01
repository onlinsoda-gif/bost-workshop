(()=>{
'use strict';
const $=id=>document.getElementById(id);
const db=(window.supabase?.createClient&&window.BOST_SUPABASE_URL&&window.BOST_SUPABASE_ANON_KEY)?window.supabase.createClient(window.BOST_SUPABASE_URL,window.BOST_SUPABASE_ANON_KEY):null;
const LANGS=[['fa','فارسی'],['ps','پښتو'],['en','English']];
const FIELDS=['title_fa','body_fa','title_ps','body_ps','title_en','body_en'];
let userId='',items=[],editingId=null;
const msg=(s,bad)=>{const m=$('anMsg');m.textContent=s;m.className=bad?'err':'ok';};
const fmt=v=>{const d=new Date(v);return typeof solarDateFromDate==='function'?solarDateFromDate(d,true):d.toLocaleString('fa-AF');};
function solar(v){ // Solar Hijri date+time via Intl (no dependency on app.js)
 try{return new Intl.DateTimeFormat('fa-AF-u-ca-persian',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kabul'}).format(new Date(v));}catch(e){return new Date(v).toLocaleString();}
}
function render(){
 const box=$('anList');
 if(!items.length){box.textContent='هنوز اعلانی ارسال نشده است.';return;}
 box.replaceChildren();
 items.forEach(a=>{
  const el=document.createElement('article');el.className='an-item';
  const small=document.createElement('small');small.textContent='تاریخ نشر: '+solar(a.created_at);el.append(small);
  LANGS.forEach(([k,name])=>{
   if(!a['title_'+k]&&!a['body_'+k])return;
   const r=document.createElement('div');r.className='an-row';
   const b=document.createElement('b');b.textContent=name+': ';
   r.append(b,document.createTextNode(a['title_'+k]+(a['body_'+k]?' — '+a['body_'+k]:'')));
   el.append(r);
  });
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
 FIELDS.forEach(k=>f.elements[k].value=a[k]||'');
 $('anFormTitle').textContent='ویرایش اعلان';$('anSave').textContent='ذخیرهٔ تغییرات';$('anCancel').hidden=false;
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
async function submit(e){
 e.preventDefault();
 const f=e.currentTarget,row={};
 FIELDS.forEach(k=>row[k]=String(f.elements[k].value||'').trim());
 if(!row.title_fa&&!row.title_ps&&!row.title_en){msg('حداقل یک عنوان وارد کنید.',true);return;}
 const btn=$('anSave');btn.disabled=true;
 try{
  const q=editingId?db.from('app_announcements').update(row).eq('id',editingId):db.from('app_announcements').insert({...row,created_by:userId});
  const {error}=await q;if(error)throw error;
  msg(editingId?'تغییرات ذخیره شد.':'اعلان ارسال شد و در زنگولهٔ کاربران نمایش داده می‌شود.');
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
