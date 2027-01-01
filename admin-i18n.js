/* ترجمه فهرست مدیریت و صفحه «کاربران و کارمندان» بر اساس زبان اپلیکیشن (fa / ps / en). */
(()=>{
'use strict';
// متن فارسی: [پښتو, English]
const W={
'← بازگشت به صفحه اصلی':['← اصلي پاڼې ته ستنېدل','← Back to home'],
'در حال آماده‌سازی پنل مدیریت...':['د مدیریت پینل چمتو کېږي...','Preparing admin panel...'],
'مدیریت ورکشاپ':['د ورکشاپ مدیریت','Workshop management'],
'پنل مدیر اصلی':['د اصلي مدیر پینل','Owner panel'],
'تازه‌سازی':['تازه کول','Refresh'],
'← بازگشت به فهرست مدیریت':['← د مدیریت لېست ته ستنېدل','← Back to admin menu'],
'ویرایش کاربران':['د کارنانو سمول','Edit users'],'نقش‌ها':['رولونه','Roles'],'دسترسی‌ها':['لاسرسي','Access'],
'ثبت کارمند':['د کارکوونکي ثبت','Add staff'],'تنظیمات':['تنظیمات','Settings'],'گزارش‌ها':['راپورونه','Reports'],
'مالی':['مالي','Finance'],'تقویم':['جنتري','Calendar'],'خدمات':['خدمتونه','Services'],'موترها':['موټرونه','Vehicles'],
'اطلاعات':['معلومات','Information'],'کاربران':['کارنان','Users'],'پی‌گیری':['تعقیب','Follow-up'],
'امنیت':['امنیت','Security'],'تأیید کاربران':['د کارنانو تایید','Verify users'],'گردونه شانس':['د بخت څرخ','Lucky wheel'],
'ثبت جایزه‌ها':['د جایزو ثبت','Rewards'],'نکته‌های موتر':['د موټر ټکي','Vehicle tips'],'شکایات':['شکایتونه','Complaints'],
'اخبار و فعالیت‌ها':['خبرونه او فعالیتونه','News & activities'],
'کاربران و کارمندان':['کارنان او کارکوونکي','Users & staff'],
'زمان راجستر':['د راجستر وخت','Registration time'],
'بالاترین مبلغ':['تر ټولو لوړ مبلغ','Highest amount'],'کمترین مبلغ':['تر ټولو ټیټ مبلغ','Lowest amount'],
'+ افزودن کاربر جدید':['+ نوی کارن','+ Add new user'],
'تمام کاربران':['ټول کارنان','All users'],'مشتریان':['پېرودونکي','Customers'],'کارمندان':['کارکوونکي','Staff'],
'جست‌وجوی نام، آیدی، تلفن یا ایمیل':['نوم، آی‌ډي، تلیفون یا ایمیل ولټوئ','Search name, ID, phone or email'],
'دسته‌ها':['کټګورۍ','Categories'],'فیلتر دسته‌بندی‌ها':['د کټګوریو فلټر','Category filter'],
'از تاریخ':['له نېټې','From date'],'تا تاریخ':['تر نېټې','To date'],'پاک کردن':['پاکول','Clear'],
'برای تغییر بین مشتری و کارمند، دکمه کنار مجموع را بزنید.':['د کارن، پېرودونکي او کارکوونکي ترمنځ د بدلون لپاره د ټولټال تر څنګ تڼۍ ووهئ.','Tap the button beside the total to switch between user, customer and staff.'],
'مشتری':['پېرودونکی','Customer'],'کارمند':['کارکوونکی','Staff'],'کاربر':['کارن','User'],
'مدیر سایت':['د وېبپاڼې مدیر','Site admin'],'ثبت نشده':['ثبت شوی نه دی','Not recorded'],'نامشخص':['نامعلوم','Unknown'],
'در حال بارگذاری...':['بارېږي...','Loading...'],'موردی پیدا نشد.':['څه ونه موندل شول.','No records found.'],
'تغییرات با موفقیت ذخیره شد.':['بدلونونه خوندي شول.','Changes saved successfully.']
};
const LANGS={ps:0,en:1};
const read=()=>{try{return localStorage.getItem('bostPreferredLanguage')||'fa';}catch(_){return 'fa';}};
let lang=read();
const latin=s=>s.replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/٬/g,',').replace(/٫/g,'.');
function translate(source){
 const i=LANGS[lang];if(i===undefined)return source;
 const text=source.trim();if(!text)return source;
 const word=v=>W[v]?W[v][i]:v, num=v=>lang==='en'?latin(v):v;
 let out=null,m;
 if(W[text])out=W[text][i];
 else if(m=text.match(/^(.*) \(([۰-۹٬]+) ثبت\)$/))out=m[1]+' ('+num(m[2])+' '+['ثبت','records'][i]+')';
 else if(m=text.match(/^مجموع: (.+)$/))out=['ټولټال: ','Total: '][i]+num(m[1]);
 else if(m=text.match(/^تلفن: (.+) · (.+)$/))out=['تلیفون: ','Phone: '][i]+word(m[1])+' · '+word(m[2]);
 else if(m=text.match(/^ایمیل: (.+)$/))out=['ایمیل: ','Email: '][i]+word(m[1]);
 else if(m=text.match(/^ثبت‌نام: (.+)$/))out=['ثبت نېټه: ','Joined: '][i]+num(m[1]);
 else if(m=text.match(/^آخرین مراجعه: (.+)$/))out=['وروستۍ مراجعه: ','Last visit: '][i]+num(word(m[1]));
 else if(m=text.match(/^([۰-۹٬]+) روز$/))out=num(m[1])+' '+['ورځې','days'][i];
 return out===null?source:source.replace(text,()=>out);
}
// متن اصلی فارسی نگه داشته می‌شود تا برگشت به دری درست کار کند.
const seen=new WeakMap();
function apply(node,key,value,write){
 let store=seen.get(node);if(!store){store={};seen.set(node,store);}
 let item=store[key];
 if(!item||item.out!==value)item=store[key]={src:value,out:value};
 const out=translate(item.src);item.out=out;
 if(out!==value)write(out);
}
function element(el){for(const a of ['placeholder','aria-label','title'])if(el.hasAttribute(a))apply(el,a,el.getAttribute(a),v=>el.setAttribute(a,v));}
function walk(root){
 if(root.nodeType===3){if(!root.parentElement?.closest('script,style,textarea'))apply(root,'text',root.nodeValue,v=>{root.nodeValue=v;});return;}
 if(root.nodeType!==1||root.matches('script,style'))return;
 element(root);root.childNodes.forEach(walk);
}
function direction(){
 document.documentElement.lang=lang==='fa'?'fa':lang;
 document.documentElement.dir=lang==='en'?'ltr':'rtl';
}
function refresh(){lang=read();direction();walk(document.body);}
new MutationObserver(list=>{for(const m of list){
 if(m.type==='childList')m.addedNodes.forEach(walk);
 else if(m.type==='characterData')walk(m.target);
 else element(m.target);
}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title']});
window.addEventListener('storage',e=>{if(e.key==='bostPreferredLanguage')refresh();});
window.addEventListener('pageshow',refresh);
document.addEventListener('bost-language-change',()=>setTimeout(refresh,0));
refresh();
})();
