(()=>{'use strict';
const $=id=>document.getElementById(id);
const msg=(s)=>{const el=$('refMessage');el.textContent=s;el.hidden=!s;};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let customers=[],filter='all',qr=null,refLink='';
const fa=n=>Number(n||0).toLocaleString('fa-IR');
function render(){
 const list=customers.filter(c=>filter==='all'||(filter==='used'?c.service_used:!c.service_used));
 $('refList').innerHTML=list.length?list.map(c=>`<article class="ref-person ${c.service_used?'used':'unused'}"><div class="ref-person-head"><span class="ref-person-name">${esc(c.full_name||'بدون نام')}</span><span class="ref-person-status">${c.service_used?'استفاده کرده':'هنوز استفاده نکرده'}</span></div><div class="ref-person-phone">${esc(c.phone||'شماره ثبت نشده')}</div><div class="ref-person-points">${c.service_used?'۱۰ امتیاز برای شما':'هنوز امتیاز خدمات ثبت نشده'}</div></article>`).join(''):'<p class="ref-empty">در این بخش هنوز مشتری‌ای ثبت نشده است.</p>';
 $('listHeading').textContent=filter==='used'?'مشتریان استفاده‌کننده از خدمات':filter==='unused'?'مشتریان هنوز استفاده‌نکرده':'فهرست مشتریان دعوت‌شده';
 document.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',b.dataset.filter===filter));
}
async function init(){
 if(!window.supabase||!window.BOST_SUPABASE_URL||!window.BOST_SUPABASE_ANON_KEY){msg('اتصال به سامانه در دسترس نیست.');return;}
 const client=window.supabase.createClient(window.BOST_SUPABASE_URL,window.BOST_SUPABASE_ANON_KEY);
 const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user){msg('برای مشاهده لینک دعوت و فهرست مشتریان، ابتدا وارد حساب خود شوید.');$('refList').innerHTML='<p class="ref-empty"><a href="auth.html">ورود به حساب کاربری</a></p>';return;}
 const {data,error}=await client.rpc('get_my_referrals');
 if(error){console.error(error);msg('اطلاعات دعوت بارگذاری نشد. ابتدا فایل‌های SQL راه‌اندازی دعوت را در Supabase اجرا کنید.');return;}
 const result=data||{};
 customers=Array.isArray(result.customers)?result.customers:[];
 const code=result.referral_code;
 if(!code){msg('کد دعوت برای حساب شما ساخته نشده است.');return;}
 refLink=new URL('index.html?ref='+encodeURIComponent(code),window.location.href).href;
 $('refUrl').textContent=refLink;
 $('totalCount').textContent=fa(customers.length);
 const used=customers.filter(c=>c.service_used).length;
 $('usedCount').textContent=fa(used);
 $('unusedCount').textContent=fa(customers.length-used);
 const totalPoints=Number(result.points_total||0);
 $('usedPoints').textContent=fa(totalPoints)+' امتیاز کل';
 if(window.QRCode){$('refQr').innerHTML='';qr=new QRCode($('refQr'),{text:refLink,width:180,height:180,colorDark:'#102a49',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.H});}
 render();
}
$('copyRef').addEventListener('click',async()=>{if(!refLink)return;try{await navigator.clipboard.writeText(refLink);msg('لینک اختصاصی کپی شد.');}catch(e){window.prompt('لینک دعوت را کپی کنید:',refLink);}});
$('shareRef').addEventListener('click',async()=>{if(!refLink)return;try{if(navigator.share)await navigator.share({title:'دعوت از دوستان - بست ورکشاپ',text:'با لینک اختصاصی من وارد بست ورکشاپ شوید.',url:refLink});else{await navigator.clipboard.writeText(refLink);msg('لینک دعوت کپی شد.');}}catch(e){if(e.name!=='AbortError')msg('اشتراک‌گذاری انجام نشد.');}});
$('downloadQr').addEventListener('click',()=>{const el=$('refQr').querySelector('canvas')||$('refQr').querySelector('img');if(!el){msg('QR هنوز آماده نشده است.');return;}const a=document.createElement('a');a.href=el.tagName==='CANVAS'?el.toDataURL('image/png'):el.src;a.download='bost-workshop-referral-qr.png';a.click();});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;render();}));
init().catch(e=>{console.error(e);msg('خطا در بارگذاری اطلاعات دعوت.');});
})();