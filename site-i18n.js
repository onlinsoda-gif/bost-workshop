/* BOST WORKSHOP — shared site-wide language layer.
   Works with the existing fa / ps / en selectors and keeps the saved choice
   while navigating between pages. User-entered data is not machine-translated. */
(() => {
  'use strict';
  const LANGS = ['fa','ps','en'];
  const STRINGS = {
    '← بازگشت به صفحه اصلی':['← بېرته اصلي پاڼې ته','← Back to home'],
    '→ بازگشت به صفحه اصلی':['→ بېرته اصلي پاڼې ته','→ Back to home'],
    'بازگشت به صفحه اصلی':['اصلي پاڼې ته بېرته ستنېدل','Back to home'],
    '← بازگشت به مدیریت':['← مدیریت ته بېرته ستنېدل','← Back to management'],
    'مدیریت ورکشاپ':['د ورکشاپ مدیریت','Workshop management'],
    'مدیریت اعلان‌ها':['د خبرتیاوو مدیریت','Announcement management'],
    'در حال آماده‌سازی پنل مدیریت...':['د مدیریت پینل چمتو کېږي...','Preparing the admin panel...'],
    'در حال بررسی دسترسی...':['د لاسرسي د کتلو په حال کې...','Checking access...'],
    'در حال بررسی دسترسی مدیر...':['د مدیر د لاسرسي د کتلو په حال کې...','Checking administrator access...'],
    'پنل مدیر اصلی':['د اصلي مدیر پینل','Main administrator panel'],
    'داشبورد':['ډشبورډ','Dashboard'],
    'کاربران و کارمندان':['کارنان او کارکوونکي','Users & staff'],
    'کاربران':['کارنان','Users'],
    'نقش‌ها':['رولونه','Roles'],
    'مجوزها':['اجازې','Permissions'],
    'سطح دسترسی':['د لاسرسي کچه','Access control'],
    'تاریخچه فعالیت':['د فعالیتونو تاریخچه','Activity history'],
    'خدمات ما':['زموږ خدمتونه','Our services'],
    'مدیریت اعلان‌ها':['د خبرتیاوو مدیریت','Manage announcements'],
    'خوش آمدید، مدیر اصلی':['ښه راغلاست، اصلي مدیر','Welcome, main administrator'],
    'از این بخش می‌توانید حساب‌های ثبت‌شده را به نقش‌های کاری وصل کنید و مجوز هر نقش را تنظیم نمایید.':['له دې برخې څخه ثبت شوي حسابونه کاري رولونو ته تړلی او د هر رول اجازې تنظیمولی شئ.','Use this section to assign registered accounts to roles and configure each role’s permissions.'],
    'ایجاد حساب کارمند و مدیریت داده‌های تعمیرگاه در گام‌های بعدی به این پنل اضافه می‌شود. فعلاً حساب کارمند باید ابتدا از طریق ثبت‌نام سایت ساخته شده باشد.':['د کارکوونکي حساب جوړول او د ورکشاپ د معلوماتو مدیریت به وروسته دې پینل ته ورزیات شي. اوس باید د کارکوونکي حساب لومړی د وېبپاڼې له لارې جوړ شي.','Staff account creation and workshop data management will be added to this panel later. For now, staff accounts must first be created through website registration.'],
    'جست‌وجوی نام یا شماره تلفن':['د نوم یا ټیلیفون شمېره ولټوئ','Search name or phone number'],
    'در حال بارگذاری...':['بارېږي...','Loading...'],
    'ساخت نقش جدید':['نوی رول جوړول','Create a new role'],
    'کد انگلیسی، مانند store_manager':['انګلیسي کوډ، لکه store_manager','English code, e.g. store_manager'],
    'نام نقش، مانند مسئول گدام':['د رول نوم، لکه د ګدام مسؤل','Role name, e.g. Store Manager'],
    'توضیح کوتاه':['لنډه تشریح','Short description'],
    'ایجاد نقش':['رول جوړول','Create role'],
    'نقش‌های موجود':['شته رولونه','Existing roles'],
    'تنظیم مجوزهای نقش':['د رول اجازې تنظیمول','Configure role permissions'],
    'انتخاب نقش':['رول وټاکئ','Select a role'],
    'ذخیره مجوزها':['اجازې خوندي کړئ','Save permissions'],
    'خدمات ثبت‌شده':['ثبت شوي خدمتونه','Saved services'],
    'عنوان خدمت':['د خدمت سرلیک','Service title'],
    'توضیحات خدمت':['د خدمت تشریح','Service description'],
    'نمایش برای کاربران':['کارونکو ته ښکاره کول','Visible to users'],
    'ذخیره خدمت':['خدمت خوندي کول','Save service'],
    'پاک‌کردن فرم':['فورمه پاکول','Clear form'],
    'برای هر خدمت فقط یک عنوان و یک توضیح وارد کنید. عبارت‌های موجود در فرهنگ لغت داخلی با تغییر زبان ترجمه می‌شوند؛ واژه‌های ناشناخته بدون تغییر می‌مانند. عکس اختیاری است.':['د هر خدمت لپاره یو سرلیک او یوه تشریح ولیکئ. د داخلي قاموس عبارتونه د ژبې په بدلېدو ژباړل کېږي؛ ناپېژندل شوې کلمې نه بدلېږي. انځور اختیاري دی.','Enter one title and description for each service. Phrases in the built-in dictionary change with the selected language; unknown words remain unchanged. Image is optional.'],
    'ارسال اعلان جدید':['نوې خبرتیا لېږل','Send a new announcement'],
    'عنوان':['سرلیک','Title'],
    'متن':['متن','Text'],
    'ارسال اعلان':['خبرتیا لېږل','Send announcement'],
    'لغو':['لغوه','Cancel'],
    'همهٔ اعلان‌ها':['ټولې خبرتیاوې','All announcements'],
    'در حال بارگذاری...':['بارېږي...','Loading...'],
    'دسترسی مجاز نیست: ':['لاسرسی اجازه نه لري: ','Access denied: '],
    'حذف':['ړنګول','Delete'],
    'گردونه شانس':['د بخت څرخ','Lucky wheel'],
    '🎁 گردونه شانس':['🎁 د بخت څرخ','🎁 Lucky wheel'],
    '🎁 گردونهٔ شانس':['🎁 د بخت څرخ','🎁 Lucky wheel'],
    '🎁 گردونه شانس':['🎁 د بخت څرخ','🎁 Lucky wheel'],
    'گزینه‌ها یا جایزه‌های خود را وارد کنید، سپس گردونه را بچرخانید!':['خپل انتخابونه یا جایزې ولیکئ، بیا څرخ وڅرخوئ!','Enter your options or prizes, then spin the wheel!'],
    '🎡 چرخاندن گردونه':['🎡 څرخ تاوول','🎡 Spin the wheel'],
    'نتیجه قرعه‌کشی':['د قرعې پایله','Draw result'],
    'منتظر شروع هستیم!':['د پیل په تمه...','Waiting to start!'],
    '⚙️ تنظیم گزینه‌های گردونه':['⚙️ د څرخ د انتخابونو تنظیم','⚙️ Configure wheel options'],
    'نام جایزه یا گزینه جدید':['د جایزې یا نوي انتخاب نوم','Prize or new option name'],
    '＋ افزودن':['＋ زیاتول','＋ Add'],
    'بازنشانی نمونه':['بیا تنظیمول','Reset sample'],
    'حذف همه':['ټول ړنګول','Clear all'],
    'هر گزینه شانس مساوی دارد. برای چرخاندن، حداقل دو گزینه لازم است. حداکثر ۱۶ گزینه می‌توان افزود.':['هر انتخاب مساوي چانس لري. د څرخولو لپاره لږ تر لږه دوه انتخابونه اړین دي. تر ۱۶ پورې انتخابونه زیاتولی شئ.','Every option has an equal chance. At least two options are required to spin. You can add up to 16 options.'],
    'گزینه اضافه کنید':['انتخابونه زیات کړئ','Add options'],
    'حداکثر ۱۶ گزینه مجاز است':['تر ۱۶ ډېر انتخابونه نه شي کېدای','A maximum of 16 options is allowed'],
    'گزینه‌ها را اضافه کنید':['انتخابونه زیات کړئ','Add options'],
    '🎯 گردونه در حال چرخش است...':['🎯 څرخ تاوېږي...','🎯 The wheel is spinning...'],
    'برنده شدی: ':['تاسو وګټله: ','You won: '],
    'جایزه اول':['لومړۍ جایزه','First prize'],
    'جایزه دوم':['دویمه جایزه','Second prize'],
    'جایزه سوم':['درېیمه جایزه','Third prize'],
    'جایزه چهارم':['څلورمه جایزه','Fourth prize'],
    'یک هدیه':['یوه ډالۍ','A gift'],
    'شانس دوباره':['بیا هڅه وکړئ','Try again'],
    'جایزه ویژه':['ځانګړې جایزه','Special prize'],
    'متأسفانه هیچ':['له بده مرغه هېڅ نه','Sorry, no prize'],
    'هنوز اعلانی ارسال نشده است.':['تر اوسه کومه خبرتیا نه ده لېږل شوې.','No announcements have been sent yet.'],
    'ویرایش':['سمول','Edit'],
    'ویرایش اعلان':['خبرتیا سمول','Edit announcement'],
    'این اعلان حذف شود؟':['دا خبرتیا ړنګه شي؟','Delete this announcement?'],
    'اعلان حذف شد.':['خبرتیا ړنګه شوه.','Announcement deleted.'],
    'در حال ترجمه و ارسال...':['ژباړه او لېږل روان دي...','Translating and sending...'],
    'ارسال شد، اما ترجمهٔ برخی زبان‌ها انجام نشد.':['ولېږل شوه، خو د ځینو ژبو ژباړه بشپړه نه شوه.','Sent, but some language translations failed.'],
    'اعلان ارسال شد.':['خبرتیا ولېږل شوه.','Announcement sent.'],
    'تنظیمات Supabase موجود نیست.':['د Supabase تنظیمات نشته.','Supabase configuration is missing.'],
    'ابتدا از صفحهٔ اصلی با حساب مدیر وارد شوید.':['لومړی د اصلي پاڼې له لارې د مدیر حساب ته ننوځئ.','Please sign in as an administrator from the home page first.'],
    'این حساب دسترسی مدیر ندارد.':['دا حساب د مدیر اجازه نه لري.','This account does not have administrator access.'],
    'عنوان اعلان':['د خبرتیا سرلیک','Announcement title'],
    'متن اعلان':['د خبرتیا متن','Announcement text'],
    'بازگشت':['بېرته','Back'],
    'پروفایل':['پروفایل','Profile'],
    'صفحه اصلی':['اصلي پاڼه','Home'],
    'ثبت موتر':['موټر ثبتول','Register vehicle'],
    'مصارف موتر':['د موټر لګښتونه','Vehicle expenses'],
    'سوابق تعمیرات':['د ترمیم تاریخچه','Repair history'],
    'گردونه شانس':['د بخت څرخ','Lucky wheel'],
    'اخبار و فعالیت‌های ورکشاپ':['د ورکشاپ خبرونه او فعالیتونه','Workshop news & activities'],
    'دری':['دري','Dari'],
    'پښتو':['پښتو','Pashto'],
    'English':['English','English']
  };
  const reverse = new Map();
  for (const [fa, pair] of Object.entries(STRINGS)) {
    reverse.set(pair[0], fa); reverse.set(pair[1], fa);
  }
  const originals = new WeakMap();
  const attrOriginals = new WeakMap();
  let current = localStorage.getItem('bostPreferredLanguage') || localStorage.getItem('bostAuthLanguage') || 'fa';
  if (!LANGS.includes(current)) current = 'fa';
  const translate = (source, lang) => {
    const p = STRINGS[source];
    return !p || lang === 'fa' ? source : p[lang === 'ps' ? 0 : 1];
  };
  function applyText(node, lang) {
    if (!node || node.nodeType !== 3) return;
    const raw = node.nodeValue;
    if (!raw || !raw.trim()) return;
    let base = originals.get(node);
    if (base === undefined) {
      base = reverse.get(raw.trim()) || raw;
      originals.set(node, base);
    } else if (raw !== translate(base, current) && raw !== base) {
      base = reverse.get(raw.trim()) || raw;
      originals.set(node, base);
    }
    const lead = base.match(/^\s*/)?.[0] || '';
    const trail = base.match(/\s*$/)?.[0] || '';
    const key = base.trim();
    if (STRINGS[key]) {
      const translated = lead + translate(key, lang) + trail;
      // Do not write an unchanged value: this file observes characterData.
      // Re-writing the same text from inside its own MutationObserver can
      // repeatedly enqueue records and freeze the entire page.
      if (node.nodeValue !== translated) node.nodeValue = translated;
    }
  }
  function applyAttrs(el, lang) {
    for (const a of ['placeholder','title','aria-label']) {
      if (!el.hasAttribute?.(a)) continue;
      let map = attrOriginals.get(el); if (!map) { map = {}; attrOriginals.set(el,map); }
      const raw = el.getAttribute(a);
      let base = map[a];
      if (base === undefined) { base = reverse.get(raw) || raw; map[a] = base; }
      else if (raw !== translate(base,current) && raw !== base) { base = reverse.get(raw) || raw; map[a] = base; }
      if (STRINGS[base]) el.setAttribute(a,translate(base,lang));
    }
  }
  function walk(root, lang) {
    if (!root) return;
    if (root.nodeType === 3) { applyText(root,lang); return; }
    if (root.nodeType === 1) {
      if (/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION)$/i.test(root.tagName)) {
        if (root.tagName === 'INPUT' || root.tagName === 'TEXTAREA') applyAttrs(root,lang);
        return;
      }
      applyAttrs(root,lang);
    }
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    let n; while((n=w.nextNode())) applyText(n,lang);
    if(root.querySelectorAll) root.querySelectorAll('input,textarea,button,a,[title],[aria-label]').forEach(el=>applyAttrs(el,lang));
  }
  function sync(lang, persist=true, broadcastPage=false) {
    if (!LANGS.includes(lang)) lang='fa';
    current=lang;
    if(persist){localStorage.setItem('bostPreferredLanguage',lang);localStorage.setItem('bostAuthLanguage',lang);}
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==='en'?'ltr':'rtl';
    document.querySelectorAll('#postsLanguage,#pfLanguage,#authLanguage,[data-site-language]').forEach(s=>{if(s.value!==lang)s.value=lang;});
    walk(document.body,lang);
    document.dispatchEvent(new CustomEvent('bost-site-language-change',{detail:{language:lang}}));
    if (broadcastPage) document.dispatchEvent(new CustomEvent('bost-language-change',{detail:{language:lang,fromSiteLayer:true}}));
  }
  function addSelector() {
    const existing = document.querySelector('#languageTrigger,#postsLanguage,#pfLanguage,#authLanguage');
    if(existing) return;
    const wrap=document.createElement('label'); wrap.className='bost-global-language';
    wrap.innerHTML='<span class="bost-global-language-label">زبان / Language</span><select data-site-language aria-label="زبان"><option value="fa">دری</option><option value="ps">پښتو</option><option value="en">English</option></select>';
    document.body.appendChild(wrap);
    wrap.querySelector('select').addEventListener('change',e=>sync(e.target.value,true,true));
  }
  document.addEventListener('change',e=>{
    if(e.target.matches('#postsLanguage,#pfLanguage,#authLanguage')) {
      const l=e.target.value; current=l;
      localStorage.setItem('bostPreferredLanguage',l);localStorage.setItem('bostAuthLanguage',l);
      document.documentElement.lang=l;document.documentElement.dir=l==='en'?'ltr':'rtl';
      walk(document.body,l);
    }
  });
  document.addEventListener('bost-language-change',e=>{if(e.detail?.language&&!e.detail?.fromSiteLayer)sync(e.detail.language);});
  document.addEventListener('bost-site-language-change',e=>{});
  const obs=new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='childList') r.addedNodes.forEach(n=>walk(n,current));
      else if(r.type==='characterData') applyText(r.target,current);
    }
  });
  document.addEventListener('DOMContentLoaded',()=>{
    addSelector(); sync(current,false);
    obs.observe(document.body,{subtree:true,childList:true,characterData:true});
  },{once:true});
  if(document.readyState!=='loading'){addSelector();sync(current,false);obs.observe(document.body,{subtree:true,childList:true,characterData:true});}
  const css=document.createElement('style');
  css.textContent='.bost-global-language{position:fixed;z-index:9999;top:10px;left:10px;display:flex;align-items:center;gap:6px;padding:6px 8px;border:1px solid #d8e0e9;border-radius:12px;background:#fff;box-shadow:0 2px 10px #0002;color:#12345b;font:12px Tahoma,Arial,sans-serif}.bost-global-language select{border:0;background:transparent;color:inherit;font:700 12px Tahoma,Arial,sans-serif;max-width:105px}.bost-global-language-label{white-space:nowrap}@media(max-width:480px){.bost-global-language-label{display:none}}';
  document.head.appendChild(css);
})();
