(()=>{
'use strict';
const gate=document.getElementById('authGate'); if(!gate) return;
const ownerOnlyMenuItem=document.querySelector('[data-action="admin"]');
if(ownerOnlyMenuItem) ownerOnlyMenuItem.hidden=true;
const cfg={url:window.BOST_SUPABASE_URL,key:window.BOST_SUPABASE_ANON_KEY};
// Preserve the inviter's Supabase Auth user ID when a visitor opens an invitation link.
const referralParam=new URLSearchParams(window.location.search).get('ref');
const UUID_RE=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
if(referralParam && UUID_RE.test(referralParam)) localStorage.setItem('bostReferralUserId',referralParam.toLowerCase());
const pendingReferrerId=()=>{const value=localStorage.getItem('bostReferralUserId')||'';return UUID_RE.test(value)?value:null;};
const T={
fa:{hello:'سلام:',welcomeGreeting:'خوش آمدی',helloUser:'سلام کاربر',phoneShort:'تلیفون',language:'تغییر زبان',welcome:'موترت را بهتر نگهداری کن',contactUs:'تماس با ما',forgotPassword:'رمز را فراموش کرده‌اید؟',registerTitle:'ثبت‌نام کاربر',registerIntro:'نام، شماره تلفن، ایمیل و رمز عبور خود را وارد کنید.',loginTitle:'ورود به بست ورکشاپ',loginIntro:'با شماره موبایل یا ایمیل و رمز عبور وارد شوید.',nameLabel:'نام شخص',namePlaceholder:'نام و تخلص',phoneLabel:'شماره تلیفون',phonePlaceholder:'شماره تلیفون (۱۰ رقم)',emailLabel:'ایمیل',emailPlaceholder:'name@example.com',referralLabel:'کد معرف (اختیاری)',referralPlaceholder:'کد معرف',savedPhone:'شماره تلفن ثبت‌شده',passwordLabel:'رمز عبور (حداقل ۸ نویسه)',passwordPlaceholder:'حداقل ۸ نویسه',confirmPasswordLabel:'تکرار رمز عبور',confirmPasswordPlaceholder:'رمز را دوباره وارد کنید',passwordMismatch:'رمزها یکسان نیستند.',loginPasswordLabel:'رمز عبور',loginIdentifierLabel:'شماره موبایل یا ایمیل',loginIdentifierPlaceholder:'شماره موبایل یا ایمیل ثبت‌شده',existingAccountButton:'حساب دارید؟ ورود',registerButton:'ثبت‌نام',loginButton:'ورود به سایت',newRegisterButton:'ثبت‌نام کاربر جدید',note:'حساب‌ها در Supabase ثبت می‌شوند. شماره تلفن در پروفایل شما نگهداری می‌شود.',nameError:'نام را درست وارد کنید.',phoneError:'شماره تلیفون باید دقیقاً ۱۰ رقم باشد.',passwordError:'رمز باید حداقل ۸ نویسه داشته باشد.',loginError:'ورود انجام نشد. شماره موبایل یا ایمیل و رمز را بررسی کنید.',success:'ثبت‌نام موفق بود. اکنون می‌توانید وارد سایت شوید.',confirmStillOn:'حساب ساخته شد، اما تأیید ایمیل هنوز در Supabase فعال است. گزینه Confirm email را خاموش کنید.',emailError:'لطفاً یک ایمیل معتبر وارد کنید.',sendResetButton:'ارسال لینک بازیابی',backToLogin:'بازگشت به ورود',recoveryTitle:'بازیابی رمز عبور',recoveryIntro:'ایمیل حساب خود را وارد کنید تا لینک بازیابی برایتان ارسال شود.',resetSent:'اگر این ایمیل در سیستم ثبت باشد، لینک بازیابی ارسال می‌شود.',newPasswordTitle:'تنظیم رمز جدید',newPasswordLabel:'رمز عبور جدید',saveNewPassword:'ذخیره رمز جدید',passwordUpdated:'رمز عبور با موفقیت تغییر کرد.'},
ps:{hello:'سلام:',welcomeGreeting:'ښه راغلاست',helloUser:'سلام کارن',phoneShort:'ټیلیفون',language:'د ژبې بدلول',welcome:'خپل موټر ښه وساتئ',contactUs:'موږ سره اړیکه',forgotPassword:'پټنوم مو هېر شوی؟',registerTitle:'د کارن نوم‌لیکنه',registerIntro:'خپل نوم، د ټیلیفون شمېره، برېښنالیک او پټنوم ولیکئ.',loginTitle:'بست ورکشاپ ته ننوتل',loginIntro:'د موبایل شمېرې یا برېښنالیک او پټنوم له لارې ننوځئ.',nameLabel:'بشپړ نوم',namePlaceholder:'بشپړ نوم',phoneLabel:'د ټیلیفون شمېره',phonePlaceholder:'۱۰ شمېرې',emailLabel:'برېښنالیک',emailPlaceholder:'name@example.com',referralLabel:'د معرفي کوډ (اختیاري)',referralPlaceholder:'د معرفي کوډ',savedPhone:'ثبت شوې شمېره',passwordLabel:'پټنوم (لږ تر لږه ۸ توري)',passwordPlaceholder:'لږ تر لږه ۸ توري',confirmPasswordLabel:'پټنوم بیا ولیکئ',confirmPasswordPlaceholder:'پټنوم بیا ولیکئ',passwordMismatch:'پټنومونه برابر نه دي.',loginPasswordLabel:'پټنوم',loginIdentifierLabel:'د موبایل شمېره یا برېښنالیک',loginIdentifierPlaceholder:'ثبت شوې شمېره یا برېښنالیک',existingAccountButton:'حساب لرئ؟ ننوتل',registerButton:'ثبت‌نام',loginButton:'ننوتل',newRegisterButton:'نوی حساب',note:'حسابونه په Supabase کې ساتل کېږي او د ټیلیفون شمېره په پروفایل کې خوندي کېږي.',nameError:'سم نوم ولیکئ.',phoneError:'شمېره باید ۱۰ عددونه وي.',passwordError:'پټنوم لږ تر لږه ۸ توري وي.',loginError:'ننوتل ناکام شول؛ د موبایل شمېره یا برېښنالیک او پټنوم وګورئ.',success:'نوم‌لیکنه بریالۍ شوه. اوس کولای شئ ننوځئ.',confirmStillOn:'حساب جوړ شو، خو د ایمیل تایید لا هم په Supabase کې فعال دی. Confirm email بند کړئ.',emailError:'سم برېښنالیک ولیکئ.',sendResetButton:'د بیا تنظیم لینک ولېږئ',backToLogin:'ننوتلو ته ستنېدل',recoveryTitle:'د پټنوم بیا تنظیم',recoveryIntro:'د خپل حساب برېښنالیک ولیکئ.',resetSent:'که دا برېښنالیک ثبت وي، د بیا تنظیم لینک به واستول شي.',newPasswordTitle:'نوی پټنوم',newPasswordLabel:'نوی پټنوم',saveNewPassword:'نوی پټنوم خوندي کړئ',passwordUpdated:'پټنوم بدل شو.'},
en:{hello:'Hello,',welcomeGreeting:'welcome',helloUser:'Hello user',phoneShort:'Phone',language:'Language',welcome:'Take better care of your car',contactUs:'Contact us',forgotPassword:'Forgot password?',registerTitle:'Create account',registerIntro:'Enter your name, phone number, email and password.',loginTitle:'Sign in to Bost Workshop',loginIntro:'Sign in with your phone number or email and password.',nameLabel:'Full name',namePlaceholder:'Full name',phoneLabel:'Phone number',phonePlaceholder:'10-digit phone number',emailLabel:'Email',emailPlaceholder:'name@example.com',referralLabel:'Referral code (optional)',referralPlaceholder:'Referral code',savedPhone:'Registered phone number',passwordLabel:'Password (at least 8 characters)',passwordPlaceholder:'At least 8 characters',confirmPasswordLabel:'Confirm password',confirmPasswordPlaceholder:'Enter password again',passwordMismatch:'Passwords do not match.',loginPasswordLabel:'Password',loginIdentifierLabel:'Phone number or email',loginIdentifierPlaceholder:'Registered phone number or email',existingAccountButton:'Already have an account? Sign in',registerButton:'Create account',loginButton:'Sign in',newRegisterButton:'Create account',note:'Accounts are stored in Supabase. Your phone number is kept in your profile.',nameError:'Enter your name.',phoneError:'Phone number must contain exactly 10 digits.',passwordError:'Password must be at least 8 characters.',loginError:'Sign-in failed. Check your phone number or email and password.',success:'Registration successful. You can now sign in.',confirmStillOn:'The account was created, but email confirmation is still enabled in Supabase. Turn Confirm email off.',emailError:'Enter a valid email address.',sendResetButton:'Send recovery link',backToLogin:'Back to sign in',recoveryTitle:'Reset password',recoveryIntro:'Enter your account email to receive a recovery link.',resetSent:'If the email is registered, a recovery link has been sent.',newPasswordTitle:'Set a new password',newPasswordLabel:'New password',saveNewPassword:'Save new password',passwordUpdated:'Password updated successfully.'}
};
let lang=localStorage.getItem('bostPreferredLanguage')||localStorage.getItem('bostAuthLanguage')||'fa';if(!['fa','ps','en'].includes(lang))lang='fa';
const $=id=>document.getElementById(id),registerForm=$('registerForm'),loginForm=$('loginForm'),recoveryForm=$('recoveryForm'),newPasswordForm=$('newPasswordForm'),message=$('authMessage');
const tr=k=>(T[lang]||T.fa)[k]||T.fa[k]||k;
const setMessage=(s,bad=true)=>{message.textContent=s;message.style.color=bad?'#c0392b':'#16834a'};
const client=(()=>{if(!cfg.url||!cfg.key||!window.supabase?.createClient){setMessage('تنظیمات Supabase کامل نیست. فایل supabase-config.js را بررسی کنید.');return null;}return window.supabase.createClient(cfg.url,cfg.key);})();
let greetingUserName='',greetingUserPhone='',activeUserId=null;
async function savePreferredLanguage(language){if(!activeUserId||!client||!['fa','ps','en'].includes(language))return;try{const {error}=await client.rpc('set_my_preferred_language',{language});if(error)console.warn('Could not save preferred language:',error.message);}catch(err){console.warn('Could not save preferred language:',err);}}
function renderUserGreeting(){
 const greeting=$('userGreeting'),nameEl=$('greetingName'),phoneEl=$('greetingPhone');
 if(!greeting||!nameEl||!phoneEl||(!greetingUserName&&!greetingUserPhone))return;
 nameEl.textContent=greetingUserName?`${tr('hello')} ${greetingUserName} ${tr('welcomeGreeting')}`:tr('helloUser');
 phoneEl.textContent=greetingUserPhone?`${tr('phoneShort')}: ${greetingUserPhone}`:'';
 greeting.classList.remove('hidden');
}
document.addEventListener('bost-language-change',e=>{const next=e.detail?.language;if(next&&T[next]){lang=next;localStorage.setItem('bostPreferredLanguage',next);localStorage.setItem('bostAuthLanguage',next);if($('authLanguage'))$('authLanguage').value=next;savePreferredLanguage(next);}renderUserGreeting();});
function asciiDigits(v){return String(v||'').replace(/[۰-۹٠-٩]/g,ch=>String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(ch)%10));}
function phoneValue(v){const d=asciiDigits(v).replace(/\D/g,'');return d.length===10?d:null;}
function setLang(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';
 $('authLanguageLabel').textContent=tr('language');
 document.querySelectorAll('[data-auth]').forEach(e=>e.textContent=tr(e.dataset.auth));
 const set=(form,field,key)=>{const el=form?.querySelector(`[name="${field}"]`);if(el&&T[lang][key])el.placeholder=tr(key);};
 set(registerForm,'fullName','namePlaceholder');set(registerForm,'phone','phonePlaceholder');set(registerForm,'email','emailPlaceholder');set(loginForm,'identifier','loginIdentifierPlaceholder');
 
}
function hideForms(){[registerForm,loginForm,recoveryForm,newPasswordForm].forEach(f=>f.hidden=true);}
function showLogin(){gate.hidden=false;hideForms();$('authTitle').textContent=tr('loginTitle');$('authIntro').textContent=tr('loginIntro');loginForm.hidden=false;message.textContent='';}
function showRegister(){gate.hidden=false;hideForms();$('authTitle').textContent=tr('registerTitle');$('authIntro').textContent=tr('registerIntro');registerForm.hidden=false;message.textContent='';}
function showRecovery(){gate.hidden=false;hideForms();$('authTitle').textContent=tr('recoveryTitle');$('authIntro').textContent=tr('recoveryIntro');recoveryForm.hidden=false;message.textContent='';}
function showNewPassword(){gate.hidden=false;hideForms();$('authTitle').textContent=tr('newPasswordTitle');$('authIntro').textContent='';newPasswordForm.hidden=false;message.textContent='';}
async function afterLogin(user){
  if(ownerOnlyMenuItem) ownerOnlyMenuItem.hidden=true;
  gate.remove();
  let profile=null;
  try{
    const {data}=await client.from('profiles').select('role,full_name,phone,preferred_language').eq('id',user.id).maybeSingle();
    profile=data||null;
  }catch(err){console.warn('Could not load user profile:',err);}
  const metadata=user.user_metadata||{};
  activeUserId=user.id;
  const savedLanguage=profile?.preferred_language||metadata.preferred_language||lang;
  lang=['fa','ps','en'].includes(savedLanguage)?savedLanguage:'fa';
  localStorage.setItem('bostPreferredLanguage',lang);localStorage.setItem('bostAuthLanguage',lang);
  if($('authLanguage'))$('authLanguage').value=lang;
  if(typeof window.setBostLanguage==='function')window.setBostLanguage(lang);
  else document.dispatchEvent(new CustomEvent('bost-language-change',{detail:{language:lang}}));
  if(!profile?.preferred_language)await savePreferredLanguage(lang);
  greetingUserName=String(profile?.full_name||metadata.full_name||metadata.name||'').trim();
  greetingUserPhone=String(profile?.phone||metadata.phone||'').trim();
  renderUserGreeting();
  if(profile?.role==='admin'){
    try{
      const {data:isOwner,error:ownerError}=await client.rpc('is_workshop_owner');
      if(!ownerError&&isOwner===true){
        const adminPanel=$('adminPanel');
        if(adminPanel)adminPanel.hidden=false;
        const adminMenuItem=document.querySelector('[data-action="admin"]');
        if(adminMenuItem)adminMenuItem.hidden=false;
        window.dispatchEvent(new CustomEvent('bost-owner-ready',{detail:{userId:user.id}}));
      }else{
        console.warn('This admin account is not the configured workshop owner.');
      }
    }catch(ownerCheckError){console.warn('Could not verify workshop owner:',ownerCheckError);}
  }
}
// Restore the same signed-in account after refresh, browser back/forward, or app resume.
// The marker is only a hint for choosing the sign-in screen; the real session is always
// validated by Supabase and no authentication token is stored by this code.
let handledUserId=null, authHandlingPromise=null;
async function handleAuthenticatedUser(user){
 if(!user?.id)return;
 if(handledUserId===user.id&&!gate.isConnected)return;
 if(authHandlingPromise)return authHandlingPromise;
 authHandlingPromise=(async()=>{
  await afterLogin(user);
  handledUserId=user.id;
  localStorage.setItem('bostHasSignedInBefore','1');
 })();
 try{await authHandlingPromise;}finally{authHandlingPromise=null;}
}
// Password visibility controls: the eye button sits on the left of each password field.
document.querySelectorAll('[data-password-toggle]').forEach(btn=>btn.addEventListener('click',()=>{
 const input=btn.parentElement.querySelector('input');if(!input)return;
 const reveal=input.type==='password';input.type=reveal?'text':'password';btn.setAttribute('aria-pressed',String(reveal));
 btn.setAttribute('aria-label',reveal?'پنهان‌کردن رمز عبور':'نمایش رمز عبور');
}));
// Accept Persian, Arabic and Western numerals, but store exactly ten digits.
const phoneInput=registerForm.querySelector('[name="phone"]');
phoneInput.addEventListener('input',()=>{
 const normalized=asciiDigits(phoneInput.value).replace(/\D/g,'').slice(0,10);
 phoneInput.value=normalized;
 if(normalized.length>0&&normalized.length<10)setMessage(`${tr('phoneError')} (${normalized.length}/10)`);
 else if(normalized.length===10)setMessage('',false);
 else setMessage('');
});
phoneInput.addEventListener('blur',()=>{if(phoneInput.value&&phoneInput.value.length!==10)setMessage(tr('phoneError'));});

registerForm.addEventListener('submit',async e=>{
 e.preventDefault();if(!client)return;setMessage('');
 const f=new FormData(registerForm),name=String(f.get('fullName')||'').trim(),phone=phoneValue(f.get('phone')),email=String(f.get('email')||'').trim().toLowerCase(),password=String(f.get('password')||'');
 if(name.length<2)return setMessage(tr('nameError'));if(!phone)return setMessage(tr('phoneError'));if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return setMessage(tr('emailError'));if(password.length<8)return setMessage(tr('passwordError'));if(password!==String(f.get('confirmPassword')||''))return setMessage(tr('passwordMismatch'));
 try{
  const signupMetadata={full_name:name,phone,preferred_language:lang};
  const referrerId=pendingReferrerId();
  if(referrerId)signupMetadata.referrer_id=referrerId;
  const {data,error}=await client.auth.signUp({email,password,options:{data:signupMetadata}});
  if(error)throw error;
  // The inviter ID has already been attached to this new account's metadata.
  if(data?.user) localStorage.removeItem('bostReferralUserId');
  if(data.session){setMessage(tr('success'),false);await handleAuthenticatedUser(data.user);}
  else setMessage(tr('confirmStillOn')); 
 }catch(err){setMessage(err.message||tr('loginError'));}
});
loginForm.addEventListener('submit',async e=>{
 e.preventDefault();if(!client)return;setMessage('');
 const f=new FormData(loginForm),identifier=String(f.get('identifier')||'').trim(),password=String(f.get('password')||'');
 if(password.length<1)return setMessage(tr('loginError'));
 try{
  if(identifier.includes('@')){
   const email=identifier.toLowerCase();
   const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;
   await handleAuthenticatedUser(data.user);
  }else{
   const phone=phoneValue(identifier);if(!phone)return setMessage(tr('phoneError'));
   const {data,error}=await client.functions.invoke('login-by-phone',{body:{phone,password}});
   if(error)throw error;
   if(data?.error)throw new Error(data.error);
   if(!data?.session||!data?.user)throw new Error(tr('loginError'));
   const {error:setError}=await client.auth.setSession(data.session);if(setError)throw setError;
   await handleAuthenticatedUser(data.user);
  }
 }catch(err){setMessage(err.message||tr('loginError'));}
});
recoveryForm.addEventListener('submit',async e=>{
 e.preventDefault();if(!client)return;setMessage('');
 const email=String(new FormData(recoveryForm).get('email')||'').trim().toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return setMessage(tr('emailError'));
 try{const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(error)throw error;setMessage(tr('resetSent'),false);}catch(err){setMessage(err.message||tr('loginError'));}
});
newPasswordForm.addEventListener('submit',async e=>{
 e.preventDefault();if(!client)return;setMessage('');
 const f=new FormData(newPasswordForm),password=String(f.get('password')||'');
 if(password.length<8)return setMessage(tr('passwordError'));if(password!==String(f.get('confirmPassword')||''))return setMessage(tr('passwordMismatch'));
 try{const {error}=await client.auth.updateUser({password});if(error)throw error;setMessage(tr('passwordUpdated'),false);await client.auth.signOut();localStorage.removeItem('bostHasSignedInBefore');showLogin();}catch(err){setMessage(err.message||tr('loginError'));}
});
$('showRegister').addEventListener('click',()=>{registerForm.reset();showRegister();});
$('showLogin').addEventListener('click',showLogin);
$('forgotPassword').addEventListener('click',e=>{e.preventDefault();showRecovery();});
$('backToLogin').addEventListener('click',showLogin);
$('authLanguage').value=lang;$('authLanguage').addEventListener('change',e=>{lang=e.target.value;localStorage.setItem('bostPreferredLanguage',lang);localStorage.setItem('bostAuthLanguage',lang);setLang();savePreferredLanguage(lang);});
document.addEventListener('click',async e=>{const logout=e.target.closest('[data-action="logout"]');if(logout&&client){e.preventDefault();await client.auth.signOut();localStorage.removeItem('bostHasSignedInBefore');location.reload();}});
(async()=>{
 // Keep the auth overlay hidden until Supabase has had time to restore its session.
 setLang();
 if(!client){showRegister();return;}
 client.auth.onAuthStateChange((event,session)=>{
  if(event==='PASSWORD_RECOVERY'){showNewPassword();return;}
  if((event==='INITIAL_SESSION'||event==='SIGNED_IN'||event==='TOKEN_REFRESHED')&&session?.user){
   // Do not await Supabase work inside its auth callback.
   setTimeout(()=>handleAuthenticatedUser(session.user).catch(err=>console.warn('Could not apply auth session:',err)),0);
  }
 });
 try{
  let session=null,lastError=null;
  // Some mobile WebViews finish loading persisted storage just after the page script starts.
  for(let attempt=0;attempt<4;attempt++){
   const {data,error}=await client.auth.getSession();
   if(error){lastError=error;}else if(data?.session){session=data.session;break;}
   if(attempt<3)await new Promise(resolve=>setTimeout(resolve,250));
  }
  if(session)await handleAuthenticatedUser(session.user);
  else if(location.hash.includes('type=recovery'))showNewPassword();
  else if(localStorage.getItem('bostHasSignedInBefore')==='1')showLogin();
  else showRegister();
  if(lastError&&!session){
   console.warn('Could not restore Supabase session:',lastError);
   setMessage('بررسی وضعیت ورود انجام نشد. اتصال اینترنت را بررسی کرده و دوباره تلاش کنید.');
  }
 }catch(err){
  console.warn('Could not restore Supabase session:',err);
  showLogin();
  setMessage('بررسی وضعیت ورود ناموفق بود. اتصال اینترنت را بررسی کرده و دوباره تلاش کنید.');
 }
})();
})();