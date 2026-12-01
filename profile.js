(()=>{
'use strict';
const $=id=>document.getElementById(id);
const W={
 fa:{back:'‹ بازگشت',title:'پروفایل',name:'نام',phone:'شماره تلفن',phoneF:'شماره تلفن (۱۰ رقم)',email:'آدرس ایمیل',home:'صفحه اصلی',logout:'خروج از حساب',user:'مشتری ورکشاپ',admin:'مدیر ورکشاپ',loading:'در حال بارگذاری...',login:'برای دیدن پروفایل ابتدا وارد حساب خود شوید.',loginLink:'رفتن به صفحه ورود',none:'ثبت نشده',error:'پروفایل بارگذاری نشد: ',edit:'ویرایش پروفایل',save:'ذخیره مشخصات',saving:'در حال ذخیره...',cancel:'انصراف',photo:'تغییر عکس',removePhoto:'حذف عکس',saved:'مشخصات ذخیره شد.',emailSent:'مشخصات ذخیره شد. برای تغییر ایمیل، لینک تأیید به ایمیل جدید فرستاده شد؛ بعد از تأیید تغییر می‌کند.',nameErr:'نام را درست وارد کنید.',phoneErr:'شماره تلفن باید دقیقاً ۱۰ رقم باشد.',emailErr:'لطفاً یک ایمیل معتبر وارد کنید.',photoErr:'این فایل عکس معتبر نیست.',dup:'این شماره یا ایمیل قبلاً ثبت شده است.',fail:'ذخیره نشد: '},
 ps:{back:'‹ بیرته',title:'پروفایل',name:'نوم',phone:'د تلیفون شمېره',phoneF:'د تلیفون شمېره (۱۰ عدده)',email:'د بریښنالیک پته',home:'اصلي پاڼه',logout:'له حسابه وتل',user:'د ورکشاپ پیرودونکی',admin:'د ورکشاپ مدیر',loading:'بارېږي...',login:'د پروفایل د لیدو لپاره لومړی خپل حساب ته ننوځئ.',loginLink:'د ننوتلو پاڼې ته تلل',none:'نه دی ثبت',error:'پروفایل ونه بارېد: ',edit:'پروفایل سمول',save:'مشخصات خوندي کړئ',saving:'خوندي کېږي...',cancel:'لغوه',photo:'انځور بدلول',removePhoto:'انځور لرې کول',saved:'مشخصات خوندي شول.',emailSent:'مشخصات خوندي شول. د بریښنالیک د بدلولو لپاره نوي بریښنالیک ته د تایید لینک واستول شو.',nameErr:'نوم سم ولیکئ.',phoneErr:'د تلیفون شمېره باید دقیقا ۱۰ عدده وي.',emailErr:'مهرباني وکړئ سم بریښنالیک ولیکئ.',photoErr:'دا د انځور معتبر فایل نه دی.',dup:'دا شمېره یا بریښنالیک مخکې ثبت شوی.',fail:'خوندي نه شو: '},
 en:{back:'‹ Back',title:'Profile',name:'Name',phone:'Phone number',phoneF:'Phone number (10 digits)',email:'Email address',home:'Home',logout:'Sign out',user:'Workshop customer',admin:'Workshop admin',loading:'Loading...',login:'Please sign in first to see your profile.',loginLink:'Go to sign in',none:'Not set',error:'Could not load profile: ',edit:'Edit profile',save:'Save details',saving:'Saving...',cancel:'Cancel',photo:'Change photo',removePhoto:'Remove photo',saved:'Details saved.',emailSent:'Details saved. A confirmation link was sent to the new email; it changes after you confirm.',nameErr:'Please enter a valid name.',phoneErr:'The phone number must be exactly 10 digits.',emailErr:'Please enter a valid email.',photoErr:'That file is not a valid image.',dup:'That phone number or email is already registered.',fail:'Could not save: '}
};
let lang=localStorage.getItem('bostPreferredLanguage')||localStorage.getItem('bostAuthLanguage')||'fa';
if(!W[lang])lang='fa';
let user=null,profile=null,failed='',editing=false,photo=null,note='',noteErr=false,saving=false;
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
 set('backLink',w.back);set('homeBtn',w.home);set('logoutBtn',w.logout);set('editBtn',w.edit);set('cancelBtn',w.cancel);set('photoBtn',w.photo);set('photoRemove',w.removePhoto);
 set('saveBtn',saving?w.saving:w.save);set('lName',w.name);set('lPhone',w.phone);set('lEmail',w.email);set('fName',w.name);set('fPhone',w.phoneF);set('fEmail',w.email);
 const msg=$('pfMsg'),card=$('pfCard'),form=$('pfForm');
 if(failed){say(w.error+failed,true);card.hidden=true;form.hidden=true;return;}
 if(!db||!user){
  msg.textContent='';msg.classList.remove('err');msg.append(w.login+' ');
  const a=document.createElement('a');a.href='index.html';a.textContent=w.loginLink;msg.append(a);
  msg.hidden=false;card.hidden=true;form.hidden=true;$('logoutBtn').hidden=true;$('editBtn').hidden=true;set('pfName',w.title);$('avatar').textContent='👤';set('pfRole','');return;
 }
 const c=cur();
 set('pfName',c.name||w.none);set('pfRole',profile?.role==='admin'?w.admin:w.user);
 setAvatar(editing?photo:c.photo,c.name);
 set('vName',c.name||w.none);set('vPhone',c.phone||w.none);set('vEmail',user.email||w.none);
 card.hidden=editing;form.hidden=!editing;$('editBtn').hidden=editing;$('homeBtn').hidden=editing;$('logoutBtn').hidden=editing;
 $('saveBtn').disabled=saving;$('cancelBtn').disabled=saving;
 if(!msg.hidden&&note){msg.textContent=note;}else msg.hidden=true;
}
function startEdit(){
 const c=cur();editing=true;photo=c.photo;say('');
 $('inName').value=c.name;$('inPhone').value=c.phone;$('inEmail').value=user.email||'';
 render();
}
function readPhoto(file){return new Promise((res,rej)=>{
 if(!file||!/^image\//.test(file.type))return rej(new Error('type'));
 const fr=new FileReader();
 fr.onload=()=>{const img=new Image();
  img.onload=()=>{const s=256,c=document.createElement('canvas');c.width=c.height=s;const m=Math.min(img.width,img.height);c.getContext('2d').drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,s,s);res(c.toDataURL('image/jpeg',0.82));};
  img.onerror=()=>rej(new Error('img'));img.src=fr.result;};
 fr.onerror=()=>rej(new Error('read'));fr.readAsDataURL(file);});}
$('photoInput').addEventListener('change',async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{photo=await readPhoto(f);say('');setAvatar(photo,$('inName').value.trim());}catch(err){say(W[lang].photoErr,true);}
});
$('photoRemove').addEventListener('click',()=>{photo=null;setAvatar(null,$('inName').value.trim());});
$('editBtn').addEventListener('click',startEdit);
$('cancelBtn').addEventListener('click',()=>{editing=false;say('');render();});
$('pfForm').addEventListener('submit',async e=>{
 e.preventDefault();
 if(saving)return; // one save at a time, so a second tap cannot send the same data twice
 const w=W[lang],c=cur();
 const name=$('inName').value.trim(),phone=ascii($('inPhone').value).replace(/\D/g,''),email=$('inEmail').value.trim().toLowerCase();
 if(name.length<2)return say(w.nameErr,true);
 if(phone.length!==10)return say(w.phoneErr,true);
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return say(w.emailErr,true);
 saving=true;say('');render();
 try{
  let emailChanged=false;
  if(name!==c.name||phone!==c.phone){const {error}=await db.auth.updateUser({data:{full_name:name,phone}});if(error)throw error;}
  const {error:rpcError}=await db.rpc('update_my_profile',{p_full_name:name,p_phone:phone,p_photo:photo});
  if(rpcError)throw rpcError;
  if(email!==(user.email||'').toLowerCase()){const {error}=await db.auth.updateUser({email});if(error)throw error;emailChanged=true;}
  const {data:{user:u}}=await db.auth.getUser();if(u)user=u;
  profile={...(profile||{}),full_name:name,phone,photo_data_url:photo};
  editing=false;saving=false;say(emailChanged?w.emailSent:w.saved,false);render();
 }catch(err){
  saving=false;const t=String(err&&err.message?err.message:err);
  say(/duplicate|already|unique|registered/i.test(t)?w.dup:w.fail+t,true);render();
 }
});
$('pfLanguage').addEventListener('change',e=>{lang=e.target.value;localStorage.setItem('bostPreferredLanguage',lang);localStorage.setItem('bostAuthLanguage',lang);render();});
$('logoutBtn').addEventListener('click',async()=>{try{await db.auth.signOut();}catch(e){}location.href='index.html';});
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
 say('');render();
}
render();init();
})();
