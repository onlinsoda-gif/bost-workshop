/* Owner-only page: search, edit and delete user accounts. */
(() => {
'use strict';
const message=document.getElementById('message');
const say=(text,ok=false)=>{message.textContent=text;message.style.color=ok?'#16834a':'#c0392b';};
const url=window.BOST_SUPABASE_URL,key=window.BOST_SUPABASE_ANON_KEY;
if(!url||!key||!window.supabase?.createClient){say('اتصال برقرار نشد. اینترنت را بررسی و صفحه را تازه کنید.');return;}
// The admin's own session, used only to check access.
const adminClient=window.supabase.createClient(url,key);
const digits=v=>String(v||'').replace(/[۰-۹٠-٩]/g,c=>String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(c)%10)).replace(/\D/g,'');
const search=document.getElementById('userSearch'),list=document.getElementById('userList'),listMessage=document.getElementById('listMessage');
let users=[];
const norm=v=>String(v??'').toLowerCase().replace(/[۰-۹٠-٩]/g,c=>String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(c)%10)).replace(/ي/g,'ی').replace(/ك/g,'ک').trim();
const tell=(text,ok=false)=>{listMessage.textContent=text;listMessage.style.color=ok?'#16834a':'#c0392b';};
const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const btn=(text,cls,action)=>{const b=make('button',text,cls);b.type='button';b.addEventListener('click',action);return b;};
async function loadUsers(){
 const {data,error}=await adminClient.rpc('owner_list_registered_users');
 if(error)return tell('لیست کاربران بارگذاری نشد: '+error.message);
 users=data||[];render();
}
function render(){
 const q=norm(search.value);
 const found=users.filter(u=>!q||[u.full_name,u.customer_code,u.id,u.phone,u.email].some(v=>norm(v).includes(q)));
 list.replaceChildren();
 if(!found.length)list.append(make('p','کاربری پیدا نشد.'));
 found.forEach(u=>list.append(card(u)));
}
function card(u){
 const box=make('div',null,'card'),actions=make('div',null,'actions');
 box.append(make('strong',`${u.customer_code??'—'} · ${u.full_name||'بدون نام'}`),make('small','تلفن: '+(u.phone||'ثبت نشده')),make('small','ایمیل: '+(u.email||'ثبت نشده')),make('small','آیدی: '+u.id),actions);
 actions.append(btn('ویرایش','plain',()=>box.replaceWith(editor(u))));
 actions.append(btn('صفحه کاربر','',()=>{location.href='admin-user-view.html?id='+encodeURIComponent(u.id);}));
 // The manager account cannot be deleted.
 if(u.role!=='admin')actions.append(btn('حذف','danger',e=>remove(u,e.target)));
 return box;
}
function editor(u){
 const box=make('div',null,'card'),inputs={},actions=make('div',null,'actions');
 for(const [k,title,type] of [['full_name','نام کامل','text'],['phone','تلفن','tel'],['email','ایمیل','email']]){
  const label=make('label',title),input=make('input');input.type=type;input.value=u[k]||'';if(k!=='full_name')input.className='ltr';
  inputs[k]=input;label.append(input);box.append(label);
 }
 const save=btn('ذخیره','',async()=>{
  const full_name=inputs.full_name.value.trim(),phone=digits(inputs.phone.value),email=inputs.email.value.trim().toLowerCase();
  if(full_name.length<2)return tell('نام کامل را وارد کنید.');
  if(phone.length!==10)return tell('شماره تلفن باید دقیقاً ۱۰ رقم باشد.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return tell('ایمیل درست وارد کنید.');
  save.disabled=true;
  const {error}=await adminClient.rpc('owner_update_user',{target_user_id:u.id,new_name:full_name,new_phone:phone,new_email:email});
  if(error){save.disabled=false;return tell('ویرایش ناموفق بود: '+error.message);}
  tell('ویرایش ذخیره شد.',true);await loadUsers();
 });
 actions.append(save,btn('لغو','plain',()=>box.replaceWith(card(u))));box.append(actions);
 return box;
}
async function remove(u,button){
 if(!confirm(`حساب «${u.full_name||u.email}» و تمام سوابق خدمات آن برای همیشه حذف شود؟`))return;
 button.disabled=true;
 const {error}=await adminClient.rpc('owner_delete_user',{target_user_id:u.id});
 if(error){button.disabled=false;return tell('حذف ناموفق بود: '+error.message);}
 tell('کاربر حذف شد.',true);await loadUsers();
}
search.addEventListener('input',render);
(async()=>{
 try{
  const {data,error}=await adminClient.rpc('is_workshop_owner');
  if(error||data!==true)throw error||new Error('not owner');
  say('');await loadUsers();
 }catch(e){console.error(e);say('فقط مدیر اصلی می‌تواند کاربران را ویرایش کند. ابتدا وارد حساب مدیر شوید.');}
})();
})();
