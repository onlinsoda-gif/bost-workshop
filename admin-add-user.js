/* Owner-only page: create a new user account without signing the admin out. */
(() => {
'use strict';
const form=document.getElementById('addUserForm'),message=document.getElementById('message'),button=document.getElementById('submitButton');
const say=(text,ok=false)=>{message.textContent=text;message.style.color=ok?'#16834a':'#c0392b';};
const url=window.BOST_SUPABASE_URL,key=window.BOST_SUPABASE_ANON_KEY;
if(!url||!key||!window.supabase?.createClient){say('اتصال برقرار نشد. اینترنت را بررسی و صفحه را تازه کنید.');return;}
// The admin's own session, used only to check access.
const adminClient=window.supabase.createClient(url,key);
// A separate client that never stores a session, so signUp cannot replace the admin's login.
const signupClient=window.supabase.createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'bost-admin-add-user'}});
const digits=v=>String(v||'').replace(/[۰-۹٠-٩]/g,c=>String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(c)%10)).replace(/\D/g,'');
document.getElementById('showPassword').addEventListener('change',e=>{for(const n of ['password','confirm'])form.elements[n].type=e.target.checked?'text':'password';});
(async()=>{
 try{
  const {data,error}=await adminClient.rpc('is_workshop_owner');
  if(error||data!==true)throw error||new Error('not owner');
  button.disabled=false;say('');
  await loadUsers();
 }catch(e){console.error(e);document.getElementById('count').textContent='برای دیدن کاربران، با حساب مدیر وارد شوید.';form.hidden=false;say('فقط مدیر اصلی می‌تواند کاربر اضافه کند. ابتدا وارد حساب مدیر شوید.');}
})();
const $=id=>document.getElementById(id);
let users=[],tab='all';
const norm=v=>String(v??'').toLowerCase().replace(/[۰-۹٠-٩]/g,c=>String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(c)%10)).replace(/ي/g,'ی').replace(/ك/g,'ک').trim();
const kabulDay=v=>v?new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kabul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(v)):'';
const numberDate=v=>v?new Intl.DateTimeFormat('fa-IR-u-ca-persian',{timeZone:'Asia/Kabul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(v)):'—';
function tick(){$('now').textContent=numberDate(Date.now())+'\n'+new Intl.DateTimeFormat('fa-IR',{timeZone:'Asia/Kabul',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date());}
tick();setInterval(tick,1000);
// The calendar writes the month name; show the chosen date in numbers instead.
for(const id of ['fromDate','toDate'])$(id).addEventListener('change',()=>{
 const shown=$(id).parentNode.querySelector('.sh-date-display');
 if(shown)shown.value=$(id).value?numberDate($(id).value+'T12:00:00Z'):'';
});
function clearDates(){
 for(const id of ['fromDate','toDate']){$(id).value='';const shown=$(id).parentNode.querySelector('.sh-date-display');if(shown)shown.value='';}
}
function render(){
 const q=norm($('search').value),from=$('fromDate').value,to=$('toDate').value;
 const found=users.filter(u=>{
  const d=kabulDay(u.created_at);
  return (tab==='all'||u.is_customer)&&(!from||d>=from)&&(!to||(d&&d<=to))&&(!q||[u.full_name,u.customer_code,u.id,u.phone,u.email].some(v=>norm(v).includes(q)));
 });
 $('count').textContent=found.length?`تعداد: ${found.length}`:'کاربری پیدا نشد.';
 $('list').replaceChildren(...found.map(u=>{
  const card=document.createElement('div');card.className='card';
  card.textContent=`${u.customer_code??'—'} · ${u.full_name||'بدون نام'}\nتلفن: ${u.phone||'ثبت نشده'}\nایمیل: ${u.email||'ثبت نشده'}\nثبت: ${numberDate(u.created_at)}`;
  return card;
 }));
}
async function loadUsers(){
 const {data,error}=await adminClient.rpc('owner_list_registered_users');
 if(error){$('count').textContent='لیست کاربران بارگذاری نشد: '+error.message;return;}
 users=data||[];render();
}
for(const id of ['search','fromDate','toDate'])$(id).addEventListener('input',render);
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{
 tab=b.dataset.tab;
 // This tab always starts with every registered user.
 if(tab==='all'){$('search').value='';clearDates();}
 document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));render();
}));
// با دکمه «افزودن کاربر جدید» از صفحه کاربران، فقط فورم نمایش داده می‌شود.
if(new URLSearchParams(location.search).get('add')==='1'){
 document.body.classList.add('add-only');document.querySelector('main>a').href='admin.html?module=users';form.hidden=false;document.title='افزودن کاربر جدید | BOST WORKSHOP';
}
$('clearDates').addEventListener('click',()=>{clearDates();render();});
form.addEventListener('submit',async e=>{
 e.preventDefault();
 const full_name=form.elements.fullName.value.trim(),phone=digits(form.elements.phone.value),email=form.elements.email.value.trim().toLowerCase(),password=form.elements.password.value;
 if(full_name.length<2)return say('نام کامل را وارد کنید.');
 if(phone.length!==10)return say('شماره تلفن باید دقیقاً ۱۰ رقم باشد.');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return say('ایمیل درست وارد کنید.');
 if(password.length<8)return say('رمز عبور باید حداقل ۸ حرف باشد.');
 if(password!==form.elements.confirm.value)return say('تکرار رمز عبور یکسان نیست.');
 button.disabled=true;say('در حال ثبت...');
 try{
  const existing=await adminClient.rpc('owner_list_registered_users');
  if(existing.error)throw existing.error;
  const same=(existing.data||[]).find(u=>digits(u.phone)===phone);
  if(same)throw new Error(`این شماره تلفن قبلاً برای «${same.full_name||same.email}» ثبت شده است.`);
  const {data,error}=await signupClient.auth.signUp({email,password,options:{data:{full_name,phone,preferred_language:'fa'}}});
  if(error)throw error;
  // With email confirmation on, Supabase returns an empty identity list for an existing email.
  if(data?.user?.identities&&!data.user.identities.length)throw new Error('این ایمیل قبلاً ثبت شده است.');
  await loadUsers();
  form.reset();for(const n of ['password','confirm'])form.elements[n].type='password';
  say(data?.session?`کاربر «${full_name}» ثبت شد.`:`کاربر «${full_name}» ثبت شد. باید ایمیل خود را تأیید کند.`,true);
 }catch(err){say('ثبت ناموفق بود: '+(err.message||err));}
 finally{button.disabled=false;}
});
})();
