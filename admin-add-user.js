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
 }catch(e){console.error(e);say('فقط مدیر اصلی می‌تواند کاربر اضافه کند. ابتدا وارد حساب مدیر شوید.');}
})();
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
  form.reset();for(const n of ['password','confirm'])form.elements[n].type='password';
  say(data?.session?`کاربر «${full_name}» ثبت شد.`:`کاربر «${full_name}» ثبت شد. باید ایمیل خود را تأیید کند.`,true);
 }catch(err){say('ثبت ناموفق بود: '+(err.message||err));}
 finally{button.disabled=false;}
});
})();
