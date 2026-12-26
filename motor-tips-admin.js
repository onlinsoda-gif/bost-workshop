(()=>{
 'use strict';
 const KEY='bostMotorTipsBilingualV1';
 const words={
  fa:{title:'مدیریت نکته‌های موتر',sub:'نکته‌ها را به فارسی و پشتو ثبت و مدیریت کنید.',add:'افزودن نکته جدید',edit:'ویرایش',del:'حذف',save:'ذخیره نکته',cancel:'لغو',icon:'آیکون / ایموجی',faTitle:'عنوان فارسی',faDesc:'توضیحات فارسی',psTitle:'عنوان پشتو',psDesc:'توضیحات پشتو',search:'جستجوی نکته‌ها...',empty:'هنوز نکته‌ای ثبت نشده است.',confirm:'این نکته حذف شود؟',saved:'نکته با موفقیت ذخیره شد.',deleted:'نکته حذف شد.',required:'عنوان و توضیحات هر دو زبان را کامل کنید.',close:'بستن',count:'تعداد نکته‌ها'},
  ps:{title:'د موټر د لارښوونو مدیریت',sub:'لارښوونې په پښتو او فارسي ژبو ثبت او سمبال کړئ.',add:'نوې لارښوونه',edit:'سمون',del:'ړنګول',save:'لارښوونه خوندي کړئ',cancel:'لغوه',icon:'نښه / ایموجي',faTitle:'فارسي سرلیک',faDesc:'فارسي تشریح',psTitle:'پښتو سرلیک',psDesc:'پښتو تشریح',search:'لارښوونې ولټوئ...',empty:'تر اوسه لارښوونه نشته.',confirm:'دا لارښوونه ړنګه شي؟',saved:'لارښوونه خوندي شوه.',deleted:'لارښوونه ړنګه شوه.',required:'د دواړو ژبو سرلیک او تشریح بشپړ کړئ.',close:'بندول',count:'د لارښوونو شمېر'},
  en:{title:'Motor Tips Management',sub:'Create and manage tips in Persian and Pashto.',add:'Add new tip',edit:'Edit',del:'Delete',save:'Save tip',cancel:'Cancel',icon:'Icon / emoji',faTitle:'Persian title',faDesc:'Persian description',psTitle:'Pashto title',psDesc:'Pashto description',search:'Search tips...',empty:'No tips have been added yet.',confirm:'Delete this tip?',saved:'Tip saved successfully.',deleted:'Tip deleted.',required:'Complete the title and description in both languages.',close:'Close',count:'Total tips'}
 };
 const language=()=>localStorage.getItem('bostPreferredLanguage')||document.documentElement.lang||'fa';
 const tr=k=>(words[language()]||words.fa)[k]||words.fa[k]||k;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const defaults=[
  ['🛢️','روغن موتور','روغن را مطابق توصیه سازنده و وضعیت موتر به‌موقع بررسی و تعویض کنید.','د انجن تېل','د جوړونکي د سپارښتنې له مخې د انجن تېل پر وخت وګورئ او بدل یې کړئ.'],
  ['🛞','تایرها','فشار باد، ساییدگی و ترک تایرها را مرتب بررسی کنید؛ باد تایر سرد دقیق‌تر است.','ټایرونه','د ټایرونو هوا، زړېدل او چاودېدل په منظم ډول وګورئ؛ هوا یې په سړو ټایرونو کې وازمویئ.'],
  ['🛑','ترمزها','در صورت صدای غیرعادی، لرزش یا کاهش قدرت ترمز، موتر را برای بررسی ببرید.','بریکونه','که غیرعادي غږ، رېږدېدل یا د بریک کمزوري وي، موټر د کتنې لپاره یوسئ.'],
  ['🌡️','حرارت موتور','اگر درجه حرارت بالا رفت، در جای امن توقف کنید و درِ رادیاتور داغ را باز نکنید.','د انجن تودوخه','که تودوخه لوړه شي، په خوندي ځای کې ودرېږئ او د ګرم رېډېټر سر مه خلاصوئ.'],
  ['🔋','باتری','قطب‌های باتری را پاک و محکم نگه دارید و روشن‌شدن دشوار موتر را جدی بگیرید.','بیټرۍ','د بیټرۍ سرونه پاک او کلک وساتئ؛ د موټر په سخت چالانېدو پام وکړئ.'],
  ['🌬️','فیلتر هوا','فیلتر هوای موتور را بررسی و در صورت کثیفی زیاد تعویض کنید تا موتور بهتر نفس بکشد.','د هوا فلټر','د انجن د هوا فلټر وګورئ او که ډېر چټل وي بدل یې کړئ.'],
  ['💧','آب و مایع خنک‌کننده','سطح مایع خنک‌کننده را فقط هنگام سرد بودن موتور بررسی کنید و نشتی را نادیده نگیرید.','د یخولو مایع','د یخولو مایع کچه یوازې د انجن د سړېدو پر مهال وګورئ او د لیکېدو ستونزه جدي ونیسئ.'],
  ['⚙️','روغن گیربکس','سطح و زمان تعویض روغن گیربکس را مطابق دفترچه موتر بررسی کنید؛ تعویض دنده سخت را پیگیری کنید.','د ګیربکس تېل','د ګیربکس د تېلو کچه او د بدلولو وخت د موټر د لارښود له مخې وګورئ.'],
  ['🔧','تسمه‌ها و شلنگ‌ها','تسمه‌ها و شلنگ‌ها را از نظر ترک، پوسیدگی، شل‌شدن و نشتی بررسی کنید.','کمربندونه او نلۍ','کمربندونه او نلۍ د چاودېدو، زړېدو، خلاصېدو او لیکېدو له پلوه وګورئ.'],
  ['✨','شمع‌های موتور','اگر موتور بد کار می‌کند یا مصرف تیل بالا رفته، شمع‌ها را نزد متخصص بررسی کنید.','د انجن سپارک پلګونه','که انجن ناسم کار کوي یا د تېلو مصرف ډېر وي، سپارک پلګونه متخصص ته وښایئ.'],
  ['⛽','فیلتر تیل','فیلتر تیل را در سرویس‌های دوره‌ای طبق توصیه سازنده تعویض کنید تا آلودگی وارد سیستم سوخت نشود.','د تېلو فلټر','د جوړونکي د سپارښتنې له مخې د سرویس پر مهال د تېلو فلټر بدل کړئ.'],
  ['🚘','فرمان و سیستم تعلیق','صدای تق‌تق، لرزش فرمان یا کشیده‌شدن موتر به یک سمت را زود بررسی کنید.','سټیرنګ او تعلیق','د ټک ټک غږ، د سټیرنګ رېږدېدل یا یوه خوا ته د موټر کش کېدل ژر وڅېړئ.']
 ];
 const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(Array.isArray(v))return v;}catch(e){}return defaults.map((x,i)=>({id:'tip-'+(i+1),icon:x[0],titleFa:x[1],descFa:x[2],titlePs:x[3],descPs:x[4]}));};
 const write=items=>localStorage.setItem(KEY,JSON.stringify(items));
 let editing=null,search='';
 function ensureStyle(){if(document.getElementById('motorTipsAdminStyle'))return;const s=document.createElement('style');s.id='motorTipsAdminStyle';s.textContent=`#motorTipsAdmin{position:fixed;inset:0;z-index:100000;background:#f3f6fb;overflow:auto;padding:18px 14px 40px;color:#173b60;font-family:inherit}#motorTipsAdmin .mta-wrap{max-width:850px;margin:0 auto;background:#fff;border:1px solid #e1e7ef;border-radius:22px;padding:18px;box-shadow:0 8px 28px #173b6010}#motorTipsAdmin .mta-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}#motorTipsAdmin h2{margin:0;font-size:23px}#motorTipsAdmin p{color:#788392;line-height:1.8}#motorTipsAdmin button{font:inherit;cursor:pointer;border:0;border-radius:10px;padding:10px 14px}#motorTipsAdmin .mta-primary{background:#f28c18;color:white;font-weight:700}#motorTipsAdmin .mta-soft{background:#eef3f9;color:#173b60}#motorTipsAdmin .mta-danger{background:#fff0f0;color:#bd3434}#motorTipsAdmin input,#motorTipsAdmin textarea{box-sizing:border-box;width:100%;border:1px solid #dce4ed;border-radius:11px;padding:11px;background:#fff;font:inherit;color:#1d2b3c;margin-top:6px}#motorTipsAdmin textarea{min-height:82px;resize:vertical;line-height:1.8}#motorTipsAdmin label{display:block;font-size:13px;font-weight:700;margin:10px 0;color:#294866}#motorTipsAdmin .mta-form{border:1px solid #e1e8f0;border-radius:15px;padding:14px;margin:15px 0;background:#fbfcfe}#motorTipsAdmin .mta-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}#motorTipsAdmin .mta-list{display:grid;gap:10px;margin-top:14px}#motorTipsAdmin .mta-item{display:flex;align-items:flex-start;gap:12px;border:1px solid #e3e9f0;border-radius:14px;padding:13px;background:#fff}#motorTipsAdmin .mta-icon{width:44px;height:44px;flex:0 0 44px;border-radius:13px;background:#fff3e3;display:grid;place-items:center;font-size:24px}#motorTipsAdmin .mta-copy{flex:1;min-width:0}#motorTipsAdmin .mta-copy strong{display:block;margin-bottom:5px}#motorTipsAdmin .mta-copy small{display:block;color:#778393;line-height:1.7;overflow-wrap:anywhere}#motorTipsAdmin .mta-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}#motorTipsAdmin .mta-count{font-size:13px;color:#778393;margin:14px 0}#motorTipsAdmin .mta-lang{color:#d47a0c;font-size:12px;font-weight:800;margin-top:8px}@media(max-width:560px){#motorTipsAdmin{padding:10px 8px 28px}#motorTipsAdmin .mta-wrap{padding:13px;border-radius:16px}#motorTipsAdmin .mta-grid{grid-template-columns:1fr}#motorTipsAdmin .mta-item{gap:8px;padding:10px}#motorTipsAdmin h2{font-size:20px}}`;document.head.appendChild(s);}
 function open(){ensureStyle();editing=null;render();}
 function close(){document.getElementById('motorTipsAdmin')?.remove();}
 function render(){let root=document.getElementById('motorTipsAdmin');if(!root){root=document.createElement('section');root.id='motorTipsAdmin';root.dir='rtl';document.body.appendChild(root);}const items=read().filter(x=>[x.titleFa,x.titlePs,x.descFa,x.descPs].join(' ').toLowerCase().includes(search.toLowerCase()));const current=editing?read().find(x=>x.id===editing):null;
 root.innerHTML=`<div class="mta-wrap"><div class="mta-head"><div><h2>💡 ${tr('title')}</h2><p>${tr('sub')}</p></div><button class="mta-soft" data-mta-close>✕ ${tr('close')}</button></div>
 <button class="mta-primary" data-mta-add>＋ ${tr('add')}</button>
 ${current||editing==='new'?`<form class="mta-form" id="mtaForm"><div class="mta-grid"><label>${tr('icon')}<input name="icon" maxlength="8" value="${esc(current?.icon||'💡')}"></label><label>${tr('faTitle')}<input name="titleFa" maxlength="90" required value="${esc(current?.titleFa||'')}"></label></div><label>${tr('faDesc')}<textarea name="descFa" maxlength="600" required>${esc(current?.descFa||'')}</textarea></label><div class="mta-lang">پښتو / Pashto</div><label>${tr('psTitle')}<input name="titlePs" maxlength="90" required value="${esc(current?.titlePs||'')}"></label><label>${tr('psDesc')}<textarea name="descPs" maxlength="600" required>${esc(current?.descPs||'')}</textarea></label><div class="mta-actions"><button class="mta-primary" type="submit">${tr('save')}</button><button class="mta-soft" type="button" data-mta-cancel>${tr('cancel')}</button></div></form>`:''}
 <input id="mtaSearch" placeholder="${tr('search')}" value="${esc(search)}"><div class="mta-count">${tr('count')}: ${read().length}</div><div class="mta-list">${items.length?items.map(x=>{const n=read().findIndex(y=>y.id===x.id)+1;return `<article class="mta-item"><span class="mta-icon">${esc(x.icon||'💡')}</span><div class="mta-copy"><strong>${n}. ${esc(x.titleFa||'')}</strong><small>${esc(x.descFa||'')}</small><div class="mta-lang">${esc(x.titlePs||'')}</div><small>${esc(x.descPs||'')}</small><div class="mta-actions"><button class="mta-soft" data-mta-edit="${esc(x.id)}">✎ ${tr('edit')}</button><button class="mta-danger" data-mta-delete="${esc(x.id)}">⌫ ${tr('del')}</button></div></div></article>`}).join(''):`<p>${tr('empty')}</p>`}</div></div>`;
 root.querySelector('[data-mta-close]').onclick=close;root.querySelector('[data-mta-add]').onclick=()=>{editing='new';render();};root.querySelector('[data-mta-cancel]')?.addEventListener('click',()=>{editing=null;render();});root.querySelector('#mtaSearch').addEventListener('input',e=>{search=e.target.value;const pos=e.target.selectionStart;render();const next=root.querySelector('#mtaSearch');next.focus();next.setSelectionRange(pos,pos);});
 root.querySelectorAll('[data-mta-edit]').forEach(b=>b.onclick=()=>{editing=b.dataset.mtaEdit;render();root.querySelector('#mtaForm')?.scrollIntoView({block:'start'});});root.querySelectorAll('[data-mta-delete]').forEach(b=>b.onclick=()=>{if(!confirm(tr('confirm')))return;write(read().filter(x=>x.id!==b.dataset.mtaDelete));render();});
 root.querySelector('#mtaForm')?.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget),item={id:current?.id||'tip-'+Date.now(),icon:String(f.get('icon')||'💡').trim(),titleFa:String(f.get('titleFa')||'').trim(),descFa:String(f.get('descFa')||'').trim(),titlePs:String(f.get('titlePs')||'').trim(),descPs:String(f.get('descPs')||'').trim()};if(!item.titleFa||!item.descFa||!item.titlePs||!item.descPs){alert(tr('required'));return;}const all=read(),at=all.findIndex(x=>x.id===item.id);if(at>=0)all[at]=item;else all.push(item);write(all);editing=null;render();alert(tr('saved'));});
 }
 function replaceTile(){
  const labels=[...document.querySelectorAll('body *')].filter(el=>{
   if(el.closest('#motorTipsAdmin')||el.children.length)return false;
   return /^(اسناد|documents|files)$/i.test((el.textContent||'').replace(/\s+/g,' ').trim());
  });
  labels.forEach(label=>{
   let card=label;
   const clean=el=>(el.textContent||'').replace(/[^\p{L}]/gu,''),own=clean(label);
   while(card.parentElement&&card.parentElement!==document.body&&!card.matches('button,a,[role="button"]')&&clean(card.parentElement)===own)card=card.parentElement;
   if(card.closest('#motorTipsAdmin'))return;
   card.dataset.motorTipsAdmin='1';
   card.setAttribute('aria-label','نکته‌های موتر');
   if(!card.matches('button,a,[role="button"]')){card.setAttribute('role','button');card.setAttribute('tabindex','0');}
   const icon=card.querySelector('.admin-module-icon,.admin-card-icon,.module-icon,.icon')||[...card.querySelectorAll('*')].find(el=>!el.children.length&&el.textContent.trim()==='📄');
   if(icon)icon.textContent='💡';
   label.textContent='نکته‌های موتر';
  });
 }
 function activateTile(e){
  const tile=e.target.closest('[data-motor-tips-admin="1"]');
  if(!tile)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();open();
 }
 document.addEventListener('click',activateTile,true);
 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('[data-motor-tips-admin="1"]'))activateTile(e);},true);
 const observer=new MutationObserver(replaceTile);observer.observe(document.documentElement,{childList:true,subtree:true});replaceTile();
 document.addEventListener('bost-language-change',()=>{if(document.getElementById('motorTipsAdmin'))render();});
})();
