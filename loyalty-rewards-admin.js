(()=>{
'use strict';
const $=id=>document.getElementById(id);
const form=$('rewardForm'),status=$('rewardStatus'),list=$('rewardsList'),fileInput=$('rewardImage'),preview=$('rewardPreview');
const hasConfig=window.supabase?.createClient&&window.BOST_SUPABASE_URL&&window.BOST_SUPABASE_ANON_KEY;
const db=hasConfig?window.supabase.createClient(window.BOST_SUPABASE_URL,window.BOST_SUPABASE_ANON_KEY):null;
let currentImageUrl='',currentImagePath='',selectedFile=null;
const bucket='loyalty-reward-images';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function say(message,error=false){status.textContent=message;status.classList.toggle('error',error);}
function resetForm(nextSortOrder=1){
 form.reset();form.elements.id.value='';form.elements.is_active.checked=true;form.elements.sort_order.value=String(nextSortOrder);
 currentImageUrl='';currentImagePath='';selectedFile=null;fileInput.value='';
 preview.removeAttribute('src');$('rewardSubmit').textContent='ذخیره جایزه';say('');
}
function readSortOrder(){
 const value=String(form.elements.sort_order.value??'').trim();
 const parsed=Number(value);
 if(!Number.isSafeInteger(parsed)||parsed<1)throw new Error('شماره ترتیب نمایش باید عدد صحیح بزرگ‌تر از صفر باشد.');
 return parsed;
}
async function ownerCheck(){
 if(!db)throw new Error('تنظیمات اتصال به Supabase پیدا نشد.');
 const {data:{session},error:sessionError}=await db.auth.getSession();
 if(sessionError)throw sessionError;
 if(!session)throw new Error('برای مدیریت جایزه‌ها ابتدا وارد حساب مدیر شوید.');
 const {data,error}=await db.rpc('is_workshop_owner');
 if(error)throw error;
 if(data!==true)throw new Error('فقط مدیر اصلی اجازه مدیریت جایزه‌ها را دارد.');
}
// The manager-entered sort_order is stored as-is. Do not renumber records after saving.
async function loadRewards(){
 list.textContent='در حال بارگذاری جایزه‌ها...';
 try{
  await ownerCheck();
  const {data,error}=await db.from('loyalty_rewards').select('id,title_fa,title_ps,points_required,image_url,image_path,is_active,sort_order').order('sort_order',{ascending:true}).order('points_required',{ascending:true});
  if(error)throw error;
  if(!data?.length){list.textContent='هنوز جایزه‌ای ثبت نشده است.';if(!form.elements.id.value)form.elements.sort_order.value='1';return data||[];}
  if(!form.elements.id.value)form.elements.sort_order.value=String(Math.max(0,...data.map(x=>Number(x.sort_order)||0))+1);
  list.innerHTML=data.map((item,index)=>`<article class="ra-item">
   <span class="ra-order" aria-label="ترتیب نمایش">${(Number.isInteger(Number(item.sort_order))?Number(item.sort_order):'—').toLocaleString('fa-IR')}</span>
   ${item.image_url?`<img src="${esc(item.image_url)}" alt="">`:'<div class="ra-preview"></div>'}
   <div><strong>${esc(item.title_fa)}</strong><small>${esc(item.title_ps)} · ${Number(item.points_required).toLocaleString('fa-IR')} امتیاز</small><span class="ra-state ${item.is_active?'':'off'}">${item.is_active?'نمایش برای کاربران':'مخفی از کاربران'}</span></div>
   <div class="ra-item-actions"><button type="button" class="ra-edit" data-edit="${esc(item.id)}">ویرایش</button><button type="button" class="ra-delete" data-delete="${esc(item.id)}">حذف</button></div>
  </article>`).join('');
  list.querySelectorAll('[data-edit]').forEach(button=>button.addEventListener('click',()=>editReward(data.find(x=>x.id===button.dataset.edit))));
  list.querySelectorAll('[data-delete]').forEach(button=>button.addEventListener('click',()=>deleteReward(data.find(x=>x.id===button.dataset.delete))));
  return data;
 }catch(error){list.textContent='بارگذاری ناموفق بود: '+(error.message||error);return null;}
}
function editReward(item){
 if(!item)return;
 form.elements.id.value=item.id;form.elements.title_fa.value=item.title_fa||'';
 form.elements.title_ps.value=item.title_ps||'';form.elements.points_required.value=item.points_required??'';
 // Show the exact value stored in Supabase; never silently replace 0 or another value with 1.
 form.elements.sort_order.value=String(item.sort_order??1);
 form.elements.is_active.checked=!!item.is_active;
 currentImageUrl=item.image_url||'';currentImagePath=item.image_path||'';selectedFile=null;
 fileInput.value='';if(currentImageUrl)preview.src=currentImageUrl;else preview.removeAttribute('src');
 $('rewardSubmit').textContent='ذخیره ویرایش';say('جایزه برای ویرایش در فرم قرار گرفت.');
 window.scrollTo({top:0,behavior:'smooth'});
}
async function uploadImage(){
 if(!selectedFile)return {image_url:currentImageUrl,image_path:currentImagePath};
 const ext=(selectedFile.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
 const path=`${Date.now()}-${crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)}.${ext}`;
 const {error}=await db.storage.from(bucket).upload(path,selectedFile,{cacheControl:'3600',upsert:false,contentType:selectedFile.type});
 if(error)throw error;
 const {data}=db.storage.from(bucket).getPublicUrl(path);
 return {image_url:data.publicUrl,image_path:path};
}
form.addEventListener('submit',async event=>{
 event.preventDefault();
 const submit=$('rewardSubmit');submit.disabled=true;
 try{
  await ownerCheck();
  const points=Number(form.elements.points_required.value);
  if(!Number.isInteger(points)||points<1)throw new Error('امتیاز لازم باید یک عدد صحیح بزرگ‌تر از صفر باشد.');
  const sortOrder=readSortOrder();
  const image=await uploadImage();
  const payload={title_fa:form.elements.title_fa.value.trim(),title_ps:form.elements.title_ps.value.trim(),points_required:points,sort_order:sortOrder,image_url:image.image_url||null,image_path:image.image_path||null,is_active:form.elements.is_active.checked};
  if(!payload.title_fa||!payload.title_ps)throw new Error('عنوان جایزه را به هر دو زبان وارد کنید.');
  const id=form.elements.id.value;
  const result=id
   ?await db.from('loyalty_rewards').update({...payload,updated_at:new Date().toISOString()}).eq('id',id).select('id,sort_order').single()
   :await db.from('loyalty_rewards').insert(payload).select('id,sort_order').single();
  if(result.error)throw result.error;
  if(!result.data)throw new Error('رکورد جایزه پس از ذخیره از Supabase برنگشت؛ احتمالاً دسترسی ویرایش یا شناسه رکورد مشکل دارد.');
  const {data:verified,error:verifyError}=await db.from('loyalty_rewards').select('id,sort_order').eq('id',result.data.id).single();
  if(verifyError)throw verifyError;
  if(Number(verified.sort_order)!==sortOrder)throw new Error(`شماره ترتیب در دیتابیس ${verified.sort_order} است، اما شما ${sortOrder} وارد کردید. مقدار ذخیره‌شده با مقدار فرم یکسان نیست.`);
  // Keep the saved record selected so the exact number remains visible after reload.
  form.elements.id.value=result.data.id;
  $('rewardSubmit').textContent='ذخیره ویرایش';
  say(`${id?'ویرایش جایزه ذخیره شد':'جایزه ثبت شد'}؛ شماره ترتیب ذخیره‌شده: ${sortOrder}`);
  await loadRewards();
 }catch(error){say('ذخیره انجام نشد: '+(error.message||error),true);}
 finally{submit.disabled=false;}
});
async function deleteReward(item){
 if(!item||!confirm(`جایزه «${item.title_fa}» حذف شود؟`))return;
 try{
  await ownerCheck();
  const {error}=await db.from('loyalty_rewards').delete().eq('id',item.id);
  if(error)throw error;
  if(item.image_path)await db.storage.from(bucket).remove([item.image_path]);
  say('جایزه حذف شد.');await loadRewards();
 }catch(error){say('حذف انجام نشد: '+(error.message||error),true);}
}
fileInput.addEventListener('change',()=>{
 selectedFile=fileInput.files?.[0]||null;
 if(!selectedFile)return;
 if(!['image/jpeg','image/png','image/webp'].includes(selectedFile.type)){selectedFile=null;fileInput.value='';say('فقط عکس JPG، PNG یا WEBP پذیرفته می‌شود.',true);return;}
 if(selectedFile.size>5*1024*1024){selectedFile=null;fileInput.value='';say('حجم عکس نباید بیشتر از ۵ مگابایت باشد.',true);return;}
 preview.src=URL.createObjectURL(selectedFile);say('');
});
$('rewardReset').addEventListener('click',async()=>{resetForm();await loadRewards();});
loadRewards();
})();