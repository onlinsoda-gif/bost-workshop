(()=>{
'use strict';
const cfg={url:window.BOST_SUPABASE_URL,key:window.BOST_SUPABASE_ANON_KEY};
const $=id=>document.getElementById(id);
const words={
fa:{back:'بازگشت به صفحه اصلی',title:'اخبار و فعالیت‌های ورکشاپ',subtitle:'آخرین خبرها، خدمات و فعالیت‌های بست ورکشاپ',compose:'انتشار پست جدید',titleLabel:'عنوان پست',bodyLabel:'متن پست',imageLabel:'لینک عکس (اختیاری)',titleHint:'عنوان خبر یا فعالیت',bodyHint:'درباره فعالیت ورکشاپ بنویسید...',publish:'انتشار پست',list:'تازه‌ترین فعالیت‌ها',loading:'در حال بارگذاری...',empty:'هنوز پستی منتشر نشده است.',login:'برای انتشار پست باید با حساب مدیر وارد شوید.',success:'پست با موفقیت منتشر شد و ترجمه‌ها ذخیره شد.',publishedOnly:'پست منتشر شد، اما ترجمه خودکار انجام نشد؛ مدیر می‌تواند بعداً دوباره تلاش کند. ',failed:'خطا: ',delete:'حذف پست',confirm:'آیا این پست حذف شود؟',date:'تاریخ انتشار',config:'اتصال پایگاه داده تنظیم نشده است.',translateOld:'ترجمه پست‌های قدیمی',translating:'در حال ترجمه پست‌ها...',translated:'ترجمه پست‌های قدیمی تکمیل شد.',translationFailed:'ترجمه خودکار انجام نشد. تنظیمات سرویس ترجمه را بررسی کنید: '},
ps:{back:'بېرته اصلي پاڼې ته',title:'د ورکشاپ خبرونه او فعالیتونه',subtitle:'د بست ورکشاپ وروستي خبرونه، خدمتونه او فعالیتونه',compose:'نوی پوسټ خپرول',titleLabel:'د پوسټ سرلیک',bodyLabel:'د پوسټ متن',imageLabel:'د انځور لینک (اختیاري)',titleHint:'د خبر یا فعالیت سرلیک',bodyHint:'د ورکشاپ د فعالیت په اړه ولیکئ...',publish:'پوسټ خپرول',list:'وروستي فعالیتونه',loading:'بارېږي...',empty:'تر اوسه کوم پوسټ نه دی خپور شوی.',login:'د پوسټ خپرولو لپاره د مدیر حساب ته ننوځئ.',success:'پوسټ په بریالیتوب خپور شو.',failed:'تېروتنه: ',delete:'پوسټ ړنګول',confirm:'دا پوسټ ړنګ شي؟',date:'د خپرېدو نېټه',config:'د ډیټابېس اړیکه نه ده برابره شوې.',translateOld:'د زړو پوسټونو ژباړه',translating:'پوسټونه ژباړل کېږي...',translated:'د زړو پوسټونو ژباړه بشپړه شوه.',translationFailed:'اتومات ژباړه ناکامه شوه: '},
en:{back:'Back to home',title:'Workshop News & Activities',subtitle:'Latest news, services and activities from BOST WORKSHOP',compose:'Publish a new post',titleLabel:'Post title',bodyLabel:'Post text',imageLabel:'Image URL (optional)',titleHint:'News or activity title',bodyHint:'Write about the workshop activity...',publish:'Publish post',list:'Latest activities',loading:'Loading...',empty:'No posts have been published yet.',login:'Sign in with the workshop admin account to publish posts.',success:'Post published and translations saved.',publishedOnly:'Post published, but automatic translation failed. An administrator can retry later. ',failed:'Error: ',delete:'Delete post',confirm:'Delete this post?',date:'Published',config:'Database connection is not configured.',translateOld:'Translate old posts',translating:'Translating posts...',translated:'Translation of old posts is complete.',translationFailed:'Automatic translation failed. Check translation service settings: '}
};
let lang=localStorage.getItem('bostPreferredLanguage')||'fa';if(!words[lang])lang='fa';
const t=k=>words[lang][k]||words.fa[k]||k;
function applyLanguage(){document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';$('postsLanguage').value=lang;for(const [id,key] of Object.entries({backText:'back',pageTitle:'title',pageSubtitle:'subtitle',composeTitle:'compose',postTitleLabel:'titleLabel',postBodyLabel:'bodyLabel',postImageLabel:'imageLabel',publishButton:'publish',listTitle:'list',loadingText:'loading'}))$(id).textContent=t(key);$('postForm').elements.title.placeholder=t('titleHint');$('postForm').elements.body.placeholder=t('bodyHint');}
function dateText(value){const d=new Date(value);if(Number.isNaN(d.getTime()))return '';try{return new Intl.DateTimeFormat(lang==='en'?'en-US':lang==='ps'?'ps-AF':'fa-AF',{year:'numeric',month:'long',day:'numeric'}).format(d)}catch{return d.toLocaleDateString()}}
if(!cfg.url||!cfg.key||!window.supabase?.createClient){$('postsList').innerHTML=`<p class="posts-empty">${t('config')}</p>`;return;}
const db=window.supabase.createClient(cfg.url,cfg.key);
async function checkAdmin(){try{const {data:{session}}=await db.auth.getSession();if(!session)return false;const {data,error}=await db.rpc('is_workshop_admin');if(error)throw error;return data===true;}catch(e){console.warn(e);return false;}}
function safe(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function loadPosts(){ $('postsList').innerHTML=`<p class="posts-empty">${t('loading')}</p>`;const {data,error}=await db.from('workshop_posts').select('id,title,body,translations,image_url,created_at').order('created_at',{ascending:false}).limit(100);if(error){$('postsList').innerHTML=`<p class="posts-empty">${t('failed')}${safe(error.message)}</p>`;return;}const rows=data||[];$('postsCount').textContent=rows.length;if(!rows.length){$('postsList').innerHTML=`<p class="posts-empty">${t('empty')}</p>`;return;}$('postsList').innerHTML=rows.map(p=>{const localized=p.translations?.[lang]||{};const title=localized.title||p.title;const body=localized.body||p.body;return `<article class="post-card"><h3>${safe(title)}</h3>${p.image_url?`<img src="${safe(p.image_url)}" alt="${safe(title)}" loading="lazy" onerror="this.hidden=true">`:''}<p>${safe(body)}</p><div class="post-meta">${t('date')}: ${safe(dateText(p.created_at))}</div>${isAdmin?`<button class="post-delete" type="button" data-delete-post="${safe(p.id)}">${t('delete')}</button>`:''}</article>`;}).join('');}
let isAdmin=false;
$('translateOldPosts').addEventListener('click',async()=>{
 if(!isAdmin)return;
 const b=$('translateOldPosts'),m=$('translationMessage');b.disabled=true;m.textContent=t('translating');
 try{
  const {data,error}=await db.functions.invoke('translate-workshop-posts',{body:{action:'backfill'}});
  if(error)throw error;
  m.textContent=t('translated')+(data?.translated_count!==undefined?' ('+data.translated_count+')':'');
  await loadPosts();
 }catch(err){m.textContent=t('translationFailed')+(err.message||err);}
 finally{b.disabled=false;}
});
$('postsLanguage').addEventListener('change',e=>{lang=e.target.value;localStorage.setItem('bostPreferredLanguage',lang);applyLanguage();loadPosts();});
document.addEventListener('bost-site-language-change',e=>{
 const next=e.detail?.language;
 if(next&&words[next]&&next!==lang){lang=next;localStorage.setItem('bostPreferredLanguage',lang);applyLanguage();loadPosts();}
});
let publishing=false;
$('postForm').addEventListener('submit',async e=>{
 e.preventDefault();
 const form=e.currentTarget; // currentTarget becomes null after an await, so keep the form now
 const msg=$('postMessage');
 if(publishing)return; // ignore repeated taps while a post is being saved
 if(!isAdmin){msg.textContent=t('login');msg.classList.add('error');return;}
 const fd=new FormData(form);
 const row={title:String(fd.get('title')||'').trim(),body:String(fd.get('body')||'').trim(),image_url:String(fd.get('image_url')||'').trim()||null,source_language:lang};
 if(!row.title||!row.body)return;
 const btn=$('publishButton');
 publishing=true;btn.disabled=true;msg.textContent='';
 try{
  const {data:savedPost,error}=await db.from('workshop_posts').insert(row).select('id').single();
  if(error){msg.textContent=t('failed')+error.message;msg.classList.add('error');return;}
  form.reset(); // keep the original post even if translation service is temporarily unavailable
  msg.textContent=t('translating');
  msg.classList.remove('error');
  const translated=await db.functions.invoke('translate-workshop-posts',{body:{action:'translate_post',post_id:savedPost.id}});
  if(translated.error){
   msg.textContent=t('publishedOnly')+(translated.error.message||'');
   msg.classList.add('error');
  }else{
   msg.textContent=t('success');
  }
  await loadPosts();
 }catch(err){
  msg.textContent=t('failed')+(err&&err.message?err.message:err);msg.classList.add('error');
 }finally{
  publishing=false;btn.disabled=false;
 }
});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-delete-post]');if(!b||!isAdmin)return;if(!confirm(t('confirm')))return;b.disabled=true;const {error}=await db.from('workshop_posts').delete().eq('id',b.dataset.deletePost);if(error){alert(t('failed')+error.message);b.disabled=false;return;}await loadPosts();});
(async()=>{applyLanguage();isAdmin=await checkAdmin();if(isAdmin){$('postCompose').hidden=false;$('translateOldPosts').hidden=false;$('translateOldPosts').textContent=t('translateOld');}else if(!(await db.auth.getSession()).data.session){$('postCompose').hidden=true;}await loadPosts();})();
})();
