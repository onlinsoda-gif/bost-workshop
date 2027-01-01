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
'تغییرات با موفقیت ذخیره شد.':['بدلونونه خوندي شول.','Changes saved successfully.'],
'خدمت بدون عنوان':['بې سرلیکه خدمت','Untitled service'],
'نوع خدمات را انتخاب کنید':['د خدمت ډول وټاکئ','Select service type'],
'نوع خدمات':['د خدمت ډول','Service type'],
'← بازگشت':['← شاته','← Back'],
'نام خدمت':['د خدمت نوم','Service name'],
'ثبت خدمت':['خدمت ثبت کړئ','Add service'],
'انصراف':['لغوه','Cancel'],
'هنوز خدمتی ثبت نشده است. نام خدمت را بنویسید و «ثبت خدمت» را بزنید.':['تر اوسه خدمت نه دی ثبت شوی. د خدمت نوم ولیکئ او «خدمت ثبت کړئ» ووهئ.','No services yet. Enter a name and tap “Add service”.'],
'ویرایش':['سمون','Edit'],
'حذف':['ړنګول','Delete'],
'ذخیره تغییر':['بدلون خوندي کړئ','Save change'],
'اجازه این کار را ندارید.':['تاسو د دې کار اجازه نه لرئ.','You do not have permission.'],
'نام خدمت را بنویسید.':['د خدمت نوم ولیکئ.','Enter the service name.'],
'این خدمت قبلاً ثبت شده است.':['دا خدمت مخکې ثبت شوی دی.','This service already exists.'],
'مدیریت خدمات':['د خدمتونو مدیریت','Manage services'],
'توضیحات خدمت':['د خدمت تشریح','Service description'],
'مبلغ':['مبلغ','Amount'],
'افزودن خدمت':['خدمت زیات کړئ','Add service row'],
'در حال بارگذاری سوابق خدمات...':['د خدمتونو سوابق بارېږي...','Loading service history...'],
'هنوز خدمتی برای این مشتری ثبت نشده است.':['د دې پېرودونکي لپاره خدمت نه دی ثبت شوی.','No services recorded for this customer yet.'],
'بدون توضیحات':['بې تشریحه','No description'],
'مجموع':['ټولټال','Total'],
'خدمت قبلی':['پخوانی خدمت','Previous service'],
'خدمت حذف شد.':['خدمت ړنګ شو.','Service deleted.'],
'شناسه حساب مشتری پیدا نشد؛ امکان ثبت خدمات وجود ندارد.':['د پېرودونکي حساب پېژند ونه موندل شو؛ خدمت نه شي ثبتېدای.','Customer account ID not found; services cannot be recorded.'],
'پرونده مشتری':['د پېرودونکي دوسیه','Customer file'],
'ثبت خدمات مشتری':['د پېرودونکي د خدمتونو ثبت','Record customer services'],
'ابتدا توضیحات خدمت و مبلغ همین ردیف را کامل کنید؛ سپس + را بزنید.':['لومړی د دې کتار تشریح او مبلغ بشپړ کړئ؛ بیا + ووهئ.','Complete this row\'s description and amount, then tap +.'],
'ثبت خدمات':['خدمتونه ثبت کړئ','Save services'],
'سوابق خدمات ثبت‌شده':['د ثبت شویو خدمتونو سوابق','Service history'],
'حداقل یک خدمت وارد کنید.':['لږ تر لږه یو خدمت ولیکئ.','Enter at least one service.'],
'لطفاً نوع خدمات را انتخاب کنید.':['مهرباني وکړئ د خدمت ډول وټاکئ.','Please select a service type.'],
'توضیحات خدمت و مبلغ را در تمام ردیف‌ها کامل کنید.':['په ټولو کتارونو کې تشریح او مبلغ بشپړ کړئ.','Complete the description and amount in every row.'],
'خدمت با موفقیت ویرایش شد.':['خدمت په بریالیتوب سم شو.','Service updated.'],
'تمام خدمات در یک رکورد ثبت شدند و مبلغ‌ها با هم جمع شدند.':['ټول خدمتونه په یوه ریکارډ کې ثبت او مبلغونه جمع شول.','All services saved in one record and amounts totalled.'],
'نام ثبت نشده':['نوم نه دی ثبت شوی','Name not recorded']
};
const PREFIX={'حذف ناموفق بود: ':['ړنګول ناکام شول: ','Delete failed: '],'بارگذاری خدمات ناموفق بود: ':['خدمتونه بار نه شول: ','Could not load services: '],'ثبت ناموفق بود: ':['ثبت ناکام شو: ','Save failed: '],'حذف خدمت ناموفق بود: ':['د خدمت ړنګول ناکام شول: ','Could not delete service: '],'ثبت خدمات ناموفق بود: ':['د خدمتونو ثبت ناکام شو: ','Could not save services: '],'خطا در بارگذاری اطلاعات خدمات: ':['د خدمتونو په بارولو کې تېروتنه: ','Error loading services: '],'بارگذاری پرونده مشتری ناموفق بود: ':['د پېرودونکي دوسیه بار نه شوه: ','Could not load customer file: ']};
const MONTHS={'حمل':['وری','Hamal'],'ثور':['غويی','Sawr'],'جوزا':['غبرګولی','Jawza'],'سرطان':['چنګاښ','Saratan'],'اسد':['زمری','Asad'],'سنبله':['وږی','Sunbula'],'میزان':['تله','Mizan'],'عقرب':['لړم','Aqrab'],'قوس':['لیندۍ','Qaws'],'جدی':['مرغومی','Jadi'],'دلو':['سلواغه','Dalwa'],'حوت':['کب','Hoot']};
const LANGS={ps:0,en:1};
const read=()=>{try{return localStorage.getItem('bostPreferredLanguage')||'fa';}catch(_){return 'fa';}};
let lang=read();
const latin=s=>s.replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/٬/g,',').replace(/٫/g,'.');
function translate(source){
 const i=LANGS[lang];if(i===undefined)return source;
 const text=source.trim();if(!text)return source;
 const word=v=>W[v]?W[v][i]:v, num=v=>lang==='en'?latin(v):v;
 let out=null,m;
 const prefix=Object.keys(PREFIX).find(p=>text.startsWith(p.trim()));
 if(W[text])out=W[text][i];
 else if(prefix){const rest=text.slice(prefix.trim().length).trim();out=PREFIX[prefix][i]+word(rest);}
 else if(m=text.match(/^([۰-۹]+) (\S+) ([۰-۹٬،,]+)، ساعت ([۰-۹:]+)$/))out=num(m[1])+' '+(MONTHS[m[2]]?.[i]||m[2])+' '+num(m[3]).replace(/[٬،,]/g,'')+[('، ساعت '),', '][i]+num(m[4]);
 else if(m=text.match(/^ویرایش ثبت شماره (\S+)$/))out=['د ثبت سمون شمېره ','Update record #'][i]+m[1];
 else if(m=text.match(/^ثبت شماره (\S+) حذف شود؟$/))out=i?'Delete record #'+m[1]+'?':m[1]+' شمېره ثبت ړنګ شي؟';
 else if(m=text.match(/^ثبت شماره (\S+)\s*·\s*(.+)$/))out=['ثبت شمېره ','Record #'][i]+m[1]+' · '+word(m[2]);
 else if(m=text.match(/^خدمت «(.+)» حذف شود؟$/))out=i?'Delete service “'+m[1]+'”?':'د «'+m[1]+'» خدمت ړنګ شي؟';
 else if(m=text.match(/^شناسه کاربر : (.+)$/))out=['د کارن پېژند: ','User ID: '][i]+word(m[1]);
 else if(m=text.match(/^ایمیل : (.+)$/))out=['ایمیل: ','Email: '][i]+word(m[1]);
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
window.bostTranslate=translate;
const style=document.createElement('style');
style.textContent='html[dir=ltr] #adminCustomerDetailPage,html[dir=ltr] #adminCustomerDetailPage *,html[dir=ltr] .bost-tr-page,html[dir=ltr] .bost-tr-page *{direction:ltr!important;text-align:start!important}';
document.head.append(style);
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
