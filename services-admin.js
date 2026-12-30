(()=>{
'use strict';
const cfg={url:window.BOST_SUPABASE_URL,key:window.BOST_SUPABASE_ANON_KEY};
const $=id=>document.getElementById(id);
if(!cfg.url||!cfg.key||!window.supabase?.createClient){const n=$('adminMessage');if(n){n.textContent='اتصال Supabase آماده نیست؛ تنظیمات Supabase را بررسی کنید.';n.className='admin-message is-error';}return;}
const db=window.supabase.createClient(cfg.url,cfg.key),form=$('serviceAdminForm'),list=$('adminServicesList');
if(!form||!list){const n=$('adminMessage');if(n){n.textContent='فرم مدیریت خدمات پیدا نشد.';n.className='admin-message is-error';}return;}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function status(message,bad=false){const el=$('adminMessage');if(el){el.textContent=message;el.className='admin-message '+(bad?'is-error':'is-ok');}}
async function ownerCheck(){const {data:{session},error}=await db.auth.getSession();if(error)throw error;if(!session)throw new Error('ابتدا وارد حساب مدیر شوید.');const {data,error:ownerError}=await db.rpc('is_workshop_owner');if(ownerError)throw ownerError;if(data!==true)throw new Error('فقط مدیر اصلی اجازه مدیریت خدمات را دارد.');}
async function fetchServices(){list.textContent='در حال بارگذاری خدمات...';await ownerCheck();const {data,error}=await db.from('workshop_services').select('*').order('sort_order').order('created_at',{ascending:false});if(error)throw error;render(data||[]);}
function render(items){list.replaceChildren();if(!items.length){list.textContent='هنوز خدمتی ثبت نشده است.';return;}items.forEach(item=>{const card=document.createElement('article');card.className='admin-service-row';const image=item.image_url?`<img src="${esc(item.image_url)}" alt="" loading="lazy" decoding="async">`:'';const title=item.title||item.title_fa||item.title_ps||item.title_en||'';const description=item.description||item.description_fa||item.description_ps||item.description_en||'';card.innerHTML=`${image}<div class="admin-service-info"><strong>${esc(title)}</strong>${description?`<small>${esc(description)}</small>`:''}<small>${item.is_published?'منتشرشده':'پیش‌نویس'} · ترتیب: ${Number(item.sort_order)||0}</small></div><div class="admin-service-actions"><button type="button" data-edit="${esc(item.id)}">ویرایش</button><button type="button" data-delete="${esc(item.id)}">حذف</button></div>`;list.append(card);});}
async function uploadImage(file){if(!file)return '';if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('فرمت عکس باید JPG، PNG یا WebP باشد.');if(file.size>5*1024*1024)throw new Error('حجم عکس نباید بیشتر از ۵ مگابایت باشد.');const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';const path=`${Date.now()}-${crypto.randomUUID()}.${ext}`;const {error}=await db.storage.from('service-images').upload(path,file,{cacheControl:'3600',upsert:false,contentType:file.type});if(error)throw error;return db.storage.from('service-images').getPublicUrl(path).data.publicUrl;}
form.addEventListener('submit',async e=>{e.preventDefault();const button=form.querySelector('[type="submit"]');button.disabled=true;try{await ownerCheck();const f=new FormData(form),id=String(f.get('id')||'');const values={title:String(f.get('title')||'').trim(),description:String(f.get('description')||'').trim(),sort_order:Number(f.get('sort_order')||0),is_published:form.elements.is_published.checked,updated_at:new Date().toISOString()};if(!values.title)throw new Error('عنوان خدمت را وارد کنید.');const {data:{session}}=await db.auth.getSession();if(!session?.access_token)throw new Error('ابتدا وارد حساب مدیر شوید.');
// هنگام ویرایش، ترجمه‌های دستی پشتو از دیتابیس خوانده و حفظ می‌شوند.
let existingTranslations=null;
if(id){
 const {data:existing,error:existingError}=await db.from('workshop_services').select('title_ps,description_ps').eq('id',id).single();
 if(existingError)throw existingError;
 existingTranslations=existing;
}
let translationResult=null,translationWarning='';
try{
 const translated=await fetch('/api/translate',{method:'POST',headers:{'content-type':'application/json','authorization':'Bearer '+session.access_token},body:JSON.stringify({title:values.title,description:values.description})});
 const payload=await translated.json();
 if(!translated.ok)throw new Error(payload.error||'ترجمه خودکار انجام نشد.');
 translationResult=payload.translations;
 for(const language of ['fa','ps','en']){if(!translationResult?.[language]?.title)throw new Error('ترجمه عنوان کامل نیست.');}
}catch(translationError){
 translationWarning=' ترجمه خودکار در دسترس نبود؛ خدمت با فرهنگ لغت داخلی ذخیره شد.';
}
for(const language of ['fa','ps','en']){
 const t=translationResult?.[language];
 if(language==='ps' && existingTranslations?.title_ps?.trim()){
  values.title_ps=existingTranslations.title_ps;
 }else{
  values['title_'+language]=t?.title||(window.translateWorkshopServiceText?window.translateWorkshopServiceText(values.title,language):values.title);
 }
 if(language==='ps' && existingTranslations?.description_ps?.trim()){
  values.description_ps=existingTranslations.description_ps;
 }else{
  values['description_'+language]=t?.description??(window.translateWorkshopServiceText?window.translateWorkshopServiceText(values.description,language):values.description);
 }
}
const file=form.elements.image.files[0];if(file)values.image_url=await uploadImage(file);const result=id?await db.from('workshop_services').update(values).eq('id',id):await db.from('workshop_services').insert(values);if(result.error)throw result.error;form.reset();form.elements.id.value='';form.elements.sort_order.value='0';form.elements.is_published.checked=true;status(translationWarning?'خدمت ذخیره شد.'+translationWarning:(id?'خدمت ذخیره شد؛ ترجمه‌های دستی پشتو حفظ شدند.':'خدمت با ترجمه فارسی، پشتو و انگلیسی با موفقیت ذخیره شد.'));await fetchServices();}catch(err){status('خطا: '+(err.message||err),true);}finally{button.disabled=false;}});
list.addEventListener('click',async e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');try{await ownerCheck();if(edit){const {data,error}=await db.from('workshop_services').select('*').eq('id',edit.dataset.edit).single();if(error)throw error;form.elements.id.value=data.id;form.elements.title.value=data.title||data.title_fa||data.title_ps||data.title_en||'';form.elements.description.value=data.description||data.description_fa||data.description_ps||data.description_en||'';form.elements.sort_order.value=data.sort_order??0;form.elements.is_published.checked=!!data.is_published;form.elements.image.value='';form.scrollIntoView({behavior:'smooth',block:'start'});}else if(del){if(!confirm('این خدمت حذف شود؟'))return;const {error}=await db.from('workshop_services').delete().eq('id',del.dataset.delete);if(error)throw error;status('خدمت حذف شد.');await fetchServices();}}catch(err){status('خطا: '+(err.message||err),true);}});
$('serviceFormReset')?.addEventListener('click',()=>{form.reset();form.elements.id.value='';form.elements.sort_order.value='0';form.elements.is_published.checked=true;});
document.querySelectorAll('[data-admin-tab="services"]').forEach(button=>button.addEventListener('click',async()=>{try{await fetchServices();}catch(err){status('خطا: '+(err.message||err),true);}}));
})();
