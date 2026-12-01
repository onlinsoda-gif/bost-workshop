(()=>{
'use strict';
const $=id=>document.getElementById(id);
const W={
 fa:{back:'‹ بازگشت',title:'پروفایل',name:'نام',phone:'شماره تلفن',email:'آدرس ایمیل',home:'صفحه اصلی',logout:'خروج از حساب',user:'مشتری ورکشاپ',admin:'مدیر ورکشاپ',loading:'در حال بارگذاری...',login:'برای دیدن پروفایل ابتدا وارد حساب خود شوید.',loginLink:'رفتن به صفحه ورود',none:'ثبت نشده',error:'پروفایل بارگذاری نشد: '},
 ps:{back:'‹ بیرته',title:'پروفایل',name:'نوم',phone:'د تلیفون شمېره',email:'د بریښنالیک پته',home:'اصلي پاڼه',logout:'له حسابه وتل',user:'د ورکشاپ پیرودونکی',admin:'د ورکشاپ مدیر',loading:'بارېږي...',login:'د پروفایل د لیدو لپاره لومړی خپل حساب ته ننوځئ.',loginLink:'د ننوتلو پاڼې ته تلل',none:'نه دی ثبت',error:'پروفایل ونه بارېد: '},
 en:{back:'‹ Back',title:'Profile',name:'Name',phone:'Phone number',email:'Email address',home:'Home',logout:'Sign out',user:'Workshop customer',admin:'Workshop admin',loading:'Loading...',login:'Please sign in first to see your profile.',loginLink:'Go to sign in',none:'Not set',error:'Could not load profile: '}
};
let lang=localStorage.getItem('bostPreferredLanguage')||localStorage.getItem('bostAuthLanguage')||'fa';
if(!W[lang])lang='fa';
let user=null,profile=null,failed='';
const db=(window.supabase&&window.BOST_SUPABASE_URL&&window.BOST_SUPABASE_ANON_KEY)?window.supabase.createClient(window.BOST_SUPABASE_URL,window.BOST_SUPABASE_ANON_KEY):null;
function render(){
 const w=W[lang];
 document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';
 document.title=w.title+' | BOST WORKSHOP';$('pfLanguage').value=lang;
 $('backLink').textContent=w.back;$('homeBtn').textContent=w.home;$('logoutBtn').textContent=w.logout;
 $('lName').textContent=w.name;$('lPhone').textContent=w.phone;$('lEmail').textContent=w.email;
 const msg=$('pfMsg'),card=$('pfCard');
 if(failed){msg.textContent=w.error+failed;msg.hidden=false;card.hidden=true;return;}
 if(!db||!user){
  msg.innerHTML='';msg.append(w.login+' ');
  const a=document.createElement('a');a.href='index.html';a.textContent=w.loginLink;msg.append(a);
  msg.hidden=false;card.hidden=true;$('logoutBtn').hidden=true;$('pfName').textContent=w.title;$('avatar').textContent='👤';$('pfRole').textContent='';return;
 }
 const meta=user.user_metadata||{};
 const name=String(profile?.full_name||meta.full_name||meta.name||'').trim();
 const phone=String(profile?.phone||meta.phone||'').trim();
 $('pfName').textContent=name||w.none;$('avatar').textContent=name?Array.from(name)[0]:'?';
 $('pfRole').textContent=profile?.role==='admin'?w.admin:w.user;
 $('vName').textContent=name||w.none;$('vPhone').textContent=phone||w.none;$('vEmail').textContent=user.email||w.none;
 msg.hidden=true;card.hidden=false;$('logoutBtn').hidden=false;
}
$('pfLanguage').addEventListener('change',e=>{lang=e.target.value;localStorage.setItem('bostPreferredLanguage',lang);localStorage.setItem('bostAuthLanguage',lang);render();});
$('logoutBtn').addEventListener('click',async()=>{try{await db.auth.signOut();}catch(e){}location.href='index.html';});
async function init(){
 $('pfMsg').textContent=W[lang].loading;$('pfMsg').hidden=false;
 if(db){
  try{
   const {data:{session}}=await db.auth.getSession();
   user=session?.user||null;
   if(user){const {data}=await db.from('profiles').select('full_name,phone,role').eq('id',user.id).maybeSingle();profile=data||null;}
  }catch(err){failed=err&&err.message?err.message:String(err);}
 }
 render();
}
render();init();
})();
