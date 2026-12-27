(()=>{
'use strict';
const $=id=>document.getElementById(id);
const W={
 fa:{back:'‹ بازگشت',title:'پروفایل',name:'نام',phone:'شماره تلفن',phoneF:'شماره تلفن (۱۰ رقم)',email:'آدرس ایمیل',home:'صفحه اصلی',logout:'خروج از حساب',user:'مشتری ورکشاپ',admin:'مدیر ورکشاپ',loading:'در حال بارگذاری...',login:'برای دیدن پروفایل ابتدا وارد حساب خود شوید.',loginLink:'رفتن به صفحه ورود',none:'ثبت نشده',error:'پروفایل بارگذاری نشد: ',edit:'ویرایش پروفایل',editShort:'ویرایش',save:'ذخیره مشخصات',saving:'در حال ذخیره...',cancel:'انصراف',photo:'تغییر عکس',removePhoto:'حذف عکس',saved:'مشخصات ذخیره شد.',emailSent:'مشخصات ذخیره شد. برای تغییر ایمیل، لینک تأیید به ایمیل جدید فرستاده شد؛ بعد از تأیید تغییر می‌کند.',nameErr:'نام را درست وارد کنید.',phoneErr:'شماره تلفن باید دقیقاً ۱۰ رقم باشد.',emailErr:'لطفاً یک ایمیل معتبر وارد کنید.',photoErr:'این فایل عکس معتبر نیست.',dup:'این شماره یا ایمیل قبلاً ثبت شده است.',fail:'ذخیره نشد: '},
 ps:{back:'‹ بیرته',title:'پروفایل',name:'نوم',phone:'د تلیفون شمېره',phoneF:'د تلیفون شمېره (۱۰ عدده)',email:'د بریښنالیک پته',home:'اصلي پاڼه',logout:'له حسابه وتل',user:'د ورکشاپ پیرودونکی',admin:'د ورکشاپ مدیر',loading:'بارېږي...',login:'د پروفایل د لیدو لپاره لومړی خپل حساب ته ننوځئ.',loginLink:'د ننوتلو پاڼې ته تلل',none:'نه دی ثبت',error:'پروفایل ونه بارېد: ',edit:'پروفایل سمول',editShort:'سمول',save:'مشخصات خوندي کړئ',saving:'خوندي کېږي...',cancel:'لغوه',photo:'انځور بدلول',removePhoto:'انځور لرې کول',saved:'مشخصات خوندي شول.',emailSent:'مشخصات خوندي شول. د بریښنالیک د بدلولو لپاره نوي بریښنالیک ته د تایید لینک واستول شو.',nameErr:'نوم سم ولیکئ.',phoneErr:'د تلیفون شمېره باید دقیقا ۱۰ عدده وي.',emailErr:'مهرباني وکړئ سم بریښنالیک ولیکئ.',photoErr:'دا د انځور معتبر فایل نه دی.',dup:'دا شمېره یا بریښنالیک مخکې ثبت شوی.',fail:'خوندي نه شو: '},
 en:{back:'‹ Back',title:'Profile',name:'Name',phone:'Phone number',phoneF:'Phone number (10 digits)',email:'Email address',home:'Home',logout:'Sign out',user:'Workshop customer',admin:'Workshop admin',loading:'Loading...',login:'Please sign in first to see your profile.',loginLink:'Go to sign in',none:'Not set',error:'Could not load profile: ',edit:'Edit profile',editShort:'Edit',save:'Save details',saving:'Saving...',cancel:'Cancel',photo:'Change photo',removePhoto:'Remove photo',saved:'Details saved.',emailSent:'Details saved. A confirmation link was sent to the new email; it changes after you confirm.',nameErr:'Please enter a valid name.',phoneErr:'The phone number must be exactly 10 digits.',emailErr:'Please enter a valid email.',photoErr:'That file is not a valid image.',dup:'That phone number or email is already registered.',fail:'Could not save: '}
};
let lang=localStorage.getItem('bostPreferredLanguage')||localStorage.getItem('bostAuthLanguage')||'fa';
if(!W[lang])lang='fa';
let user=null,profile=null,failed='',photo=null,photoDirty=false,note='',noteErr=false,saving=false;
const editing={name:false,phone:false,email:false};
const anyEdit=()=>photoDirty||editing.name||editing.phone||editing.email;
const db=(window.supabase&&window.BOST_SUPABASE_URL&&window.BOST_SUPABASE_ANON_KEY)?window.supabase.createClient(window.BOST_SUPABASE_URL,window.BOST_SUPABASE_ANON_KEY):null;
const ascii=v=>String(v||'').replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632);
const cur=()=>{const m=user?.user_metadata||{};return{name:String(profile?.full_name||m.full_name||m.name||'').trim(),phone:String(profile?.phone||m.phone||'').trim(),photo:profile?.photo_data_url||null};};
function setAvatar(src,name){
 const a=$('avatar');a.textContent='';
 if(src&&String(src).startsWith('data:image/')){const i=document.createElement('img');i.className='pf-img';i.alt='';i.src=src;a.append(i);}
 else a.textContent=name?Array.from(name)[0]:'?';
}
function say(text,isErr){note=text;noteErr=!!isErr;const m=$('pfMsg');m.textContent=text;m.classList.toggle('err',!!isErr);m.hidden=!text;}
function render(){
 const w=W[lang];
 document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';
 document.title=w.title+' | BOST WORKSHOP';$('pfLanguage').value=lang;
 const set=(id,t)=>{$(id).textContent=t;};
 set('backLink',w.back);set('homeBtn',w.home);set('logoutBtn',w.logout);set('saveBtn',saving?w.saving:w.save);
 set('lName',w.name);set('lPhone',w.phone);set('lEmail',w.email);
 $('photoPen').setAttribute('aria-label',w.photo);document.querySelectorAll('.pf-pen').forEach(b=>b.setAttribute('aria-label',w.editShort));
 const msg=$('pfMsg'),card=$('pfCard');
 if(failed){say(w.error+failed,true);card.hidden=true;return;}
 if(!db||!user){
  msg.textContent='';msg.classList.remove('err');msg.append(w.login+' ');
  const a=document.createElement('a');a.href='index.html';a.textContent=w.loginLink;msg.append(a);
  msg.hidden=false;card.hidden=true;$('logoutBtn').hidden=true;$('saveBtn').hidden=true;$('photoPen').hidden=true;set('pfName',w.title);$('avatar').textContent='👤';set('pfRole','');return;
 }
 const c=cur();
 set('pfName',c.name||w.none);set('pfRole',profile?.role==='admin'?w.admin:w.user);
 setAvatar(photoDirty?photo:c.photo,c.name);
 set('vName',c.name||w.none);set('vPhone',c.phone||w.none);set('vEmail',user.email||w.none);
 for(const [f,K] of [['name','Name'],['phone','Phone'],['email','Email']]){
  $('v'+K).hidden=editing[f];$('in'+K).hidden=!editing[f];
  const pen=document.querySelector('[data-pen="'+f+'"]');pen.setAttribute('aria-pressed',editing[f]?'true':'false');
 }
 card.hidden=false;$('photoPen').hidden=false;$('logoutBtn').hidden=false;
 $('saveBtn').hidden=!anyEdit();$('saveBtn').disabled=saving;
 if(!msg.hidden&&note){msg.textContent=note;}else msg.hidden=true;
}
function togglePen(f){
 if(saving||!user)return;
 const K={name:'Name',phone:'Phone',email:'Email'}[f],c=cur();
 editing[f]=!editing[f];say('');
 if(editing[f]){$('in'+K).value=f==='name'?c.name:f==='phone'?c.phone:(user.email||'');}
 render();
 if(editing[f])$('in'+K).focus();
}
document.querySelectorAll('[data-pen]').forEach(b=>b.addEventListener('click',()=>togglePen(b.dataset.pen)));
function readPhoto(file){return new Promise((res,rej)=>{
 if(!file||!/^image\//.test(file.type))return rej(new Error('type'));
 const fr=new FileReader();
 fr.onload=()=>{const img=new Image();
  img.onload=()=>{const s=256,c=document.createElement('canvas');c.width=c.height=s;const m=Math.min(img.width,img.height);c.getContext('2d').drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,s,s);res(c.toDataURL('image/jpeg',0.82));};
  img.onerror=()=>rej(new Error('img'));img.src=fr.result;};
 fr.onerror=()=>rej(new Error('read'));fr.readAsDataURL(file);});}
$('photoInput').addEventListener('change',async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{photo=await readPhoto(f);photoDirty=true;say('');render();}catch(err){say(W[lang].photoErr,true);}
});
$('photoPen').addEventListener('click',()=>{if(!saving)$('photoInput').click();});
$('saveBtn').addEventListener('click',async()=>{
 if(saving)return; // one save at a time, so a second tap cannot send the same data twice
 const w=W[lang],c=cur();
 const name=editing.name?$('inName').value.trim():c.name;
 const phone=editing.phone?ascii($('inPhone').value).replace(/\D/g,''):ascii(c.phone).replace(/\D/g,'');
 const email=editing.email?$('inEmail').value.trim().toLowerCase():(user.email||'').toLowerCase();
 if(name.length<2)return say(w.nameErr,true);
 if(phone.length!==10)return say(w.phoneErr,true);
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return say(w.emailErr,true);
 const photoOut=photoDirty?photo:c.photo;
 saving=true;say('');render();
 try{
  let emailChanged=false;
  if(name!==c.name||phone!==c.phone){const {error}=await db.auth.updateUser({data:{full_name:name,phone}});if(error)throw error;}
  const {error:rpcError}=await db.rpc('update_my_profile',{p_full_name:name,p_phone:phone,p_photo:photoOut});
  if(rpcError)throw rpcError;
  if(email!==(user.email||'').toLowerCase()){const {error}=await db.auth.updateUser({email});if(error)throw error;emailChanged=true;}
  const {data:{user:u}}=await db.auth.getUser();if(u)user=u;
  profile={...(profile||{}),full_name:name,phone,photo_data_url:photoOut};
  editing.name=editing.phone=editing.email=false;photoDirty=false;saving=false;say(emailChanged?w.emailSent:w.saved,false);render();
 }catch(err){
  saving=false;const t=String(err&&err.message?err.message:err);
  say(/duplicate|already|unique|registered/i.test(t)?w.dup:w.fail+t,true);render();
 }
});
$('pfLanguage').addEventListener('change',e=>{lang=e.target.value;localStorage.setItem('bostPreferredLanguage',lang);localStorage.setItem('bostAuthLanguage',lang);render();});
$('logoutBtn').addEventListener('click',async()=>{try{await db.auth.signOut();}catch(e){}location.href='index.html';});
// Referral dashboard: the database owns attribution and reward eligibility.
let referralRows=[], referralFilter='all', referralLink='';
const faNum=n=>String(n??0).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
function renderReferralList(){
 const host=$('referralList'); if(!host)return; host.replaceChildren();
 const rows=referralRows.filter(r=>referralFilter==='all'||(referralFilter==='used'?r.service_used:!r.service_used));
 $('refListTitle').textContent=referralFilter==='used'?'مشتریان استفاده‌کننده از خدمات':referralFilter==='unused'?'مشتریان هنوز استفاده‌نکرده':'فهرست مشتریان دعوت‌شده';
 if(!rows.length){const empty=document.createElement('p');empty.className='referral-empty';empty.textContent='موردی برای نمایش وجود ندارد.';host.append(empty);return;}
 rows.forEach(r=>{const card=document.createElement('article');card.className='referral-person '+(r.service_used?'used':'unused');const head=document.createElement('div');head.className='referral-person-head';const name=document.createElement('strong');name.textContent=r.full_name||'بدون نام';const status=document.createElement('span');status.className='status';status.textContent=r.service_used?'استفاده کرده':'استفاده نکرده';head.append(name,status);const phone=document.createElement('div');phone.className='phone';phone.dir='ltr';phone.textContent=r.phone||'شماره ثبت نشده';card.append(head,phone);host.append(card);});
}
async function loadReferralDashboard(){
 const panel=$('referralPanel'); if(!panel||!db||!user)return;
 try{
  const {data,error}=await db.rpc('get_my_referrals'); if(error)throw error;
  const result=data||{}; referralRows=Array.isArray(result.customers)?result.customers:[];
  const code=result.referral_code||profile?.referral_code;
  if(!code)throw new Error('کد دعوت برای حساب شما ساخته نشده است.');
  referralLink=new URL('index.html?ref='+encodeURIComponent(code),location.href).href;
  $('referralUrl').textContent=referralLink;
  $('refTotal').textContent=faNum(referralRows.length);
  const used=referralRows.filter(x=>x.service_used).length;
  $('refUsed').textContent=faNum(used);$('refUnused').textContent=faNum(referralRows.length-used);$('refUsedPoints').textContent=faNum(used*10)+' امتیاز مراجعه';$('refPoints').textContent=faNum(result.points_total||0);
  $('referralQr').replaceChildren();
  if(window.QRCode)new QRCode($('referralQr'),{text:referralLink,width:180,height:180,colorDark:'#102a49',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.H});
  else $('referralQr').textContent='برای ساخت QR اتصال اینترنت لازم است.';
  panel.hidden=false;renderReferralList();
 }catch(err){console.warn('Referral dashboard:',err);panel.hidden=false;$('referralList').textContent='اطلاعات دعوت‌ها بارگذاری نشد. ابتدا فایل SQL معرفی مشتری را در Supabase اجرا کنید.';}
}
document.querySelectorAll('[data-ref-filter]').forEach(b=>b.addEventListener('click',()=>{referralFilter=b.dataset.refFilter;renderReferralList();}));
$('copyReferral')?.addEventListener('click',async()=>{if(!referralLink)return;try{await navigator.clipboard.writeText(referralLink);$('copyReferral').textContent='کپی شد';}catch(e){prompt('لینک دعوت را کپی کنید:',referralLink);}});
$('shareReferral')?.addEventListener('click',async()=>{if(!referralLink)return;const data={title:'دعوت به بست ورکشاپ',text:'با لینک اختصاصی من به بست ورکشاپ بپیوندید:',url:referralLink};if(navigator.share){try{await navigator.share(data);}catch(e){}}else{try{await navigator.clipboard.writeText(referralLink);alert('لینک دعوت کپی شد.');}catch(e){prompt('لینک دعوت:',referralLink);}}});
$('downloadReferralQr')?.addEventListener('click',()=>{const q=$('referralQr'),img=q?.querySelector('img'),canvas=q?.querySelector('canvas');const src=img?.src||(canvas?.toDataURL?canvas.toDataURL('image/png'):null);if(!src){alert('QR هنوز آماده نیست.');return;}const a=document.createElement('a');a.href=src;a.download='bost-workshop-referral-qr.png';a.click();});

async function init(){
 say(W[lang].loading);
 if(db){
  try{
   const {data:{session}}=await db.auth.getSession();
   user=session?.user||null;
   if(user){
    let r=await db.from('profiles').select('full_name,phone,role,photo_data_url').eq('id',user.id).maybeSingle();
    if(r.error)r=await db.from('profiles').select('full_name,phone,role').eq('id',user.id).maybeSingle();
    profile=r.data||null;
   }
  }catch(err){failed=err&&err.message?err.message:String(err);}
 }
 say('');render();if(user)await loadReferralDashboard();
}
render();init();
})();
