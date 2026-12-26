(()=>{
'use strict';
const cfg={url:window.BOST_SUPABASE_URL,key:window.BOST_SUPABASE_ANON_KEY};
const $=id=>document.getElementById(id);
const words={
fa:{back:'بازگشت به صفحه اصلی',title:'اخبار و فعالیت‌های ورکشاپ',subtitle:'آخرین خبرها، خدمات و فعالیت‌های بست ورکشاپ',compose:'انتشار پست جدید',dariFields:'متن دری',pashtoFields:'متن پشتو',titleFaLabel:'عنوان پست به دری',bodyFaLabel:'توضیحات پست به دری',titlePsLabel:'سرلیک په پښتو',bodyPsLabel:'تشریحات په پښتو',titleFaHint:'عنوان خبر یا فعالیت به دری',bodyFaHint:'توضیحات خبر یا فعالیت را به دری بنویسید...',titlePsHint:'د خبر یا فعالیت سرلیک په پښتو',bodyPsHint:'د خبر یا فعالیت په اړه په پښتو ولیکئ...',imageLabel:'لینک عکس (اختیاری)',facebookLabel:'لینک پست فیسبوک (اختیاری)',titleHint:'عنوان خبر یا فعالیت',bodyHint:'درباره فعالیت ورکشاپ بنویسید...',publish:'انتشار پست',list:'تازه‌ترین فعالیت‌ها',loading:'در حال بارگذاری...',empty:'هنوز پستی منتشر نشده است.',login:'برای انتشار پست باید با حساب مدیر وارد شوید.',success:'پست با موفقیت منتشر شد.',failed:'خطا: ',delete:'حذف پست',edit:'ویرایش پست',cancelEdit:'لغو ویرایش',editing:'ویرایش پست',update:'ذخیره تغییرات',editSuccess:'تغییرات پست با موفقیت ذخیره شد.',confirm:'آیا این پست حذف شود؟',date:'تاریخ انتشار',config:'اتصال پایگاه داده تنظیم نشده است.',translating:'در حال ترجمه خبر به سه زبان...',translationFailed:'خبر ذخیره شد، اما ترجمه خودکار انجام نشد. عنوان اصلی نمایش داده می‌شود.',translateOld:'ترجمه خبرهای قبلی',translatingOld:'در حال ترجمه خبرهای قبلی...',oldDone:'ترجمه خبرهای قبلی تکمیل شد.',oldNone:'همه خبرها ترجمه دارند.'},
ps:{back:'بېرته اصلي پاڼې ته',title:'د ورکشاپ خبرونه او فعالیتونه',subtitle:'د بست ورکشاپ وروستي خبرونه، خدمتونه او فعالیتونه',compose:'نوی پوسټ خپرول',dariFields:'دري متن',pashtoFields:'پښتو متن',titleFaLabel:'د پوسټ سرلیک په دري',bodyFaLabel:'د پوسټ تشریحات په دري',titlePsLabel:'د پوسټ سرلیک په پښتو',bodyPsLabel:'د پوسټ تشریحات په پښتو',titleFaHint:'د خبر یا فعالیت سرلیک په دري',bodyFaHint:'د خبر یا فعالیت تشریحات په دري ولیکئ...',titlePsHint:'د خبر یا فعالیت سرلیک په پښتو',bodyPsHint:'د خبر یا فعالیت په اړه په پښتو ولیکئ...',imageLabel:'د انځور لینک (اختیاري)',facebookLabel:'د فېسبوک پوسټ لینک (اختیاري)',titleHint:'د خبر یا فعالیت سرلیک',bodyHint:'د ورکشاپ د فعالیت په اړه ولیکئ...',publish:'پوسټ خپرول',list:'وروستي فعالیتونه',loading:'بارېږي...',empty:'تر اوسه کوم پوسټ نه دی خپور شوی.',login:'د پوسټ خپرولو لپاره د مدیر حساب ته ننوځئ.',success:'پوسټ په بریالیتوب خپور شو.',failed:'تېروتنه: ',delete:'پوسټ ړنګول',edit:'پوسټ سمول',cancelEdit:'سمون لغوه کول',editing:'د پوسټ سمون',update:'بدلونونه خوندي کول',editSuccess:'د پوسټ بدلونونه په بریالیتوب خوندي شول.',confirm:'دا پوسټ ړنګ شي؟',date:'د خپرېدو نېټه',config:'د ډیټابېس اړیکه نه ده برابره شوې.',translating:'خبر په درې ژبو ژباړل کېږي...',translationFailed:'خبر خوندي شو، خو اتومات ژباړه ترسره نه شوه.',translateOld:'د پخوانیو خبرونو ژباړه',translatingOld:'پخواني خبرونه ژباړل کېږي...',oldDone:'د پخوانیو خبرونو ژباړه بشپړه شوه.',oldNone:'ټول خبرونه ژباړل شوي دي.'},
en:{back:'Back to home',title:'Workshop News & Activities',subtitle:'Latest news, services and activities from BOST WORKSHOP',compose:'Publish a new post',dariFields:'Dari text',pashtoFields:'Pashto text',titleFaLabel:'Post title in Dari',bodyFaLabel:'Post description in Dari',titlePsLabel:'Post title in Pashto',bodyPsLabel:'Post description in Pashto',titleFaHint:'News or activity title in Dari',bodyFaHint:'Write the news or activity description in Dari...',titlePsHint:'د خبر سرلیک په پښتو',bodyPsHint:'د خبر یا فعالیت تشریح په پښتو ولیکئ...',imageLabel:'Image URL (optional)',facebookLabel:'Facebook post link (optional)',titleHint:'News or activity title',bodyHint:'Write about the workshop activity...',publish:'Publish post',list:'Latest activities',loading:'Loading...',empty:'No posts have been published yet.',login:'Sign in with the workshop admin account to publish posts.',success:'Post published successfully.',failed:'Error: ',delete:'Delete post',edit:'Edit post',cancelEdit:'Cancel editing',editing:'Edit post',update:'Save changes',editSuccess:'Post updated successfully.',confirm:'Delete this post?',date:'Published',config:'Database connection is not configured.',translating:'Translating news into three languages...',translationFailed:'News saved, but automatic translation failed.',translateOld:'Translate older news',translatingOld:'Translating older news...',oldDone:'Older news translations are complete.',oldNone:'All news posts already have translations.'}
};
let lang=localStorage.getItem('bostPreferredLanguage')||'fa';if(!words[lang])lang='fa';
const t=k=>words[lang][k]||words.fa[k]||k;
function applyLanguage(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';$('postsLanguage').value=lang;
 for(const [id,key] of Object.entries({backText:'back',pageTitle:'title',pageSubtitle:'subtitle',composeTitle:'compose',dariPostFieldsTitle:'dariFields',pashtoPostFieldsTitle:'pashtoFields',postTitleFaLabel:'titleFaLabel',postBodyFaLabel:'bodyFaLabel',postTitlePsLabel:'titlePsLabel',postBodyPsLabel:'bodyPsLabel',postImageLabel:'imageLabel',postFacebookLabel:'facebookLabel',publishButton:'publish',listTitle:'list',loadingText:'loading'}))$(id).textContent=t(key);
 $('postForm').elements.title_fa.placeholder=t('titleFaHint');$('postForm').elements.body_fa.placeholder=t('bodyFaHint');$('postForm').elements.title_ps.placeholder=t('titlePsHint');$('postForm').elements.body_ps.placeholder=t('bodyPsHint');$('cancelEditButton').textContent=t('cancelEdit');
}
function dateText(value){const d=new Date(value);if(Number.isNaN(d.getTime()))return '';if(window.BostJalaliCalendar)return window.BostJalaliCalendar.format(d);try{return new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{timeZone:'Asia/Kabul',year:'numeric',month:'numeric',day:'numeric'}).format(d)}catch{return ''}}
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function localized(post,field){
 const translated=post.translations?.[lang]?.[field];
 if(translated)return translated;
 return post[field]||'';
}
if(!cfg.url||!cfg.key||!window.supabase?.createClient){$('postsList').innerHTML=`<p class="posts-empty">${t('config')}</p>`;return;}
const db=window.supabase.createClient(cfg.url,cfg.key);
async function checkAdmin(){try{const {data:{session}}=await db.auth.getSession();if(!session)return false;const {data,error}=await db.rpc('is_workshop_admin');if(error)throw error;return data===true;}catch(e){console.warn(e);return false;}}
async function loadPosts(){
 $('postsList').innerHTML=`<p class="posts-empty">${t('loading')}</p>`;
 const {data,error}=await db.from('workshop_posts').select('id,title,body,image_url,facebook_url,created_at,source_language,translations').order('created_at',{ascending:false}).limit(100);
 if(error){$('postsList').innerHTML=`<p class="posts-empty">${t('failed')}${safe(error.message)}</p>`;return;}
 const rows=data||[];$('postsCount').textContent=rows.length;
 if(!rows.length){$('postsList').innerHTML=`<p class="posts-empty">${t('empty')}</p>`;return;}
 $('postsList').innerHTML=rows.map(p=>{
  const title=localized(p,'title'),body=localized(p,'body');
  return `<article class="post-card"><h3>${safe(title)}</h3>${p.image_url?`<img src="${safe(p.image_url)}" alt="${safe(title)}" loading="lazy" onerror="this.hidden=true">`:''}<p>${safe(body)}</p><div class="post-meta">${t('date')}: ${safe(dateText(p.created_at))}</div>${isAdmin?`<div class="post-card-actions"><button class="post-edit" type="button" data-edit-post="${safe(p.id)}">${t('edit')}</button><button class="post-delete" type="button" data-delete-post="${safe(p.id)}">${t('delete')}</button></div>`:''}</article>`;
 }).join('');
}
let isAdmin=false;
$('postsLanguage').addEventListener('change',e=>{
 lang=e.target.value;localStorage.setItem('bostPreferredLanguage',lang);localStorage.setItem('bostAuthLanguage',lang);
 applyLanguage();document.dispatchEvent(new CustomEvent('bost-language-change',{detail:{language:lang}}));loadPosts();
});
document.addEventListener('bost-language-change',e=>{
 if(e.detail?.language&&words[e.detail.language]&&e.detail.language!==lang){lang=e.detail.language;applyLanguage();loadPosts();}
});
let publishing=false;
async function makeTranslations(title,body,source,session){
 const sourceLanguage=['fa','ps','en'].includes(source)?source:'fa';
 const response=await fetch('/api/translate',{method:'POST',headers:{'content-type':'application/json','authorization':'Bearer '+session.access_token},body:JSON.stringify({title,description:body,source_language:sourceLanguage})});
 const payload=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(payload.error||'Translation service failed');
 const result={};
 for(const language of ['fa','ps','en']){
  const entry=payload.translations?.[language];
  if(!entry?.title)throw new Error('Translation title missing: '+language);
  result[language]={title:entry.title,body:entry.description??(language===source?body:'')};
 }
 return result;
}

$('translateOldPostsButton').addEventListener('click',async()=>{
 const btn=$('translateOldPostsButton');
 if(!isAdmin||btn.disabled)return;
 btn.disabled=true;const original=btn.textContent;btn.textContent=t('translatingOld');
 try{
  const {data:{session}}=await db.auth.getSession();
  const {data,error}=await db.from('workshop_posts').select('id,title,body,source_language,translations').order('created_at',{ascending:false}).limit(100);
  if(error)throw error;
  const pending=(data||[]).filter(post=>!['fa','ps','en'].every(k=>String(post.translations?.[k]?.title||'').trim() && typeof post.translations?.[k]?.body==='string'));
  if(!pending.length){$('postMessage').textContent=t('oldNone');return;}
  let completed=0;
  for(const post of pending){
   const translations=await makeTranslations(post.title,post.body,post.source_language||'fa',session);
   const {error:updateError}=await db.from('workshop_posts').update({translations}).eq('id',post.id);
   if(updateError)throw updateError;
   completed++;
   btn.textContent=`${completed}/${pending.length}`;
  }
  $('postMessage').textContent=t('oldDone');$('postMessage').classList.remove('error');await loadPosts();
 }catch(err){$('postMessage').textContent=t('failed')+(err.message||err);$('postMessage').classList.add('error');}
 finally{btn.disabled=false;btn.textContent=original;}
});
let editingPostId=null;let editingSourceLanguage='fa';
function resetPostEditor(){
 editingPostId=null;editingSourceLanguage=lang;$('postForm').reset();$('composeTitle').textContent=t('compose');$('publishButton').textContent=t('publish');$('cancelEditButton').hidden=true;
}
$('cancelEditButton').addEventListener('click',resetPostEditor);

$('postForm').addEventListener('submit',async e=>{
 e.preventDefault();
 const form=e.currentTarget,msg=$('postMessage');
 if(publishing)return;
 if(!isAdmin){msg.textContent=t('login');msg.classList.add('error');return;}
 const fd=new FormData(form),
  title_fa=String(fd.get('title_fa')||'').trim(),
  body_fa=String(fd.get('body_fa')||'').trim(),
  title_ps=String(fd.get('title_ps')||'').trim(),
  body_ps=String(fd.get('body_ps')||'').trim(),
  title=title_fa,body=body_fa;
 const image_url=String(fd.get('image_url')||'').trim()||null;
  const facebook_url=String(fd.get('facebook_url')||'').trim()||null;
  if(facebook_url){try{const u=new URL(facebook_url);if(u.protocol!=='https:'||!/(^|\.)facebook\.com$|(^|\.)fb\.watch$/i.test(u.hostname)){throw new Error('لینک باید از فیسبوک و با https باشد.');}}catch(err){msg.textContent=err.message||'لینک فیسبوک معتبر نیست.';msg.classList.add('error');return;}}
 if(!title_fa||!body_fa||!title_ps||!body_ps){msg.textContent=lang==='ps'?'مهرباني وکړئ دري او پښتو ټولې برخې ډکې کړئ.':'لطفاً هر چهار فیلد دری و پشتو را تکمیل کنید.';msg.classList.add('error');return;}
 const btn=$('publishButton');publishing=true;btn.disabled=true;msg.textContent=t('translating');msg.classList.remove('error');
 try{
  const {data:{session}}=await db.auth.getSession();
  if(!session?.access_token)throw new Error(t('login'));
  const translations={
   fa:{title:title_fa,body:body_fa},
   ps:{title:title_ps,body:body_ps},
   en:{title:title_fa,body:body_fa}
  };
  const row={title,body,image_url,facebook_url,source_language:'fa',translations};
  const postQuery=editingPostId?db.from('workshop_posts').update(row).eq('id',editingPostId):db.from('workshop_posts').insert(row);
  const {error:postError}=await postQuery;
  if(postError)throw postError;
  const wasEditing=!!editingPostId;

  let notifyMessage='';
  if(!wasEditing){
  // Add a matching in-app announcement while retaining all older announcements.
  const tr=translations,localized={};
  for(const language of ['fa','ps','en']){
   localized[language]={
    title:String(tr[language]?.title||title).slice(0,140),
    body:String(tr[language]?.body||body).slice(0,1000)
   };
  }
  const announcementRow={
   title_fa:localized.fa.title,title_ps:localized.ps.title,title_en:localized.en.title,
   body_fa:localized.fa.body,body_ps:localized.ps.body,body_en:localized.en.body,
   facebook_url,created_by:session.user.id
  };
  const {error:announcementError}=await db.from('app_announcements').insert(announcementRow);
  if(announcementError){
   console.warn('Announcement insert failed:',announcementError);
   notifyMessage=' پست منتشر شد؛ اعلان داخلی ثبت نشد. فایل SQL مربوط به لینک فیسبوک را در Supabase اجرا کنید.';
  }else{
   try{
    const pushResponse=await fetch('/api/push/send',{
     method:'POST',
     headers:{'content-type':'application/json','authorization':'Bearer '+session.access_token},
     body:JSON.stringify({
      title,body:body.slice(0,450),url:facebook_url||'/posts.html',
      translations:Object.fromEntries(['fa','ps','en'].map(k=>[k,{title:localized[k].title,body:localized[k].body.slice(0,450)}])),
      tag:'bost-workshop-post-'+Date.now()
     })
    });
    const pushResult=await pushResponse.json().catch(()=>({}));
    if(!pushResponse.ok)notifyMessage=' پست و اعلان داخلی ثبت شد؛ ارسال موبایلی انجام نشد: '+(pushResult.error||pushResponse.status);
    else notifyMessage=` اعلان موبایلی: ${pushResult.sent||0} موفق از ${pushResult.total||0} دستگاه.`;
   }catch(pushError){notifyMessage=' پست و اعلان داخلی ثبت شد؛ اتصال ارسال اعلان برقرار نشد.';}
  }
  }
  resetPostEditor();
  msg.textContent=(wasEditing?t('editSuccess'):t('success'))+notifyMessage;
  msg.classList.toggle('error',!!announcementError);
  await loadPosts();
 }catch(err){msg.textContent=t('failed')+(err&&err.message?err.message:err);msg.classList.add('error');}
 finally{publishing=false;btn.disabled=false;}
});
document.addEventListener('click',async e=>{
 const edit=e.target.closest('[data-edit-post]');
 if(edit&&isAdmin){
  const {data,error}=await db.from('workshop_posts').select('id,title,body,image_url,facebook_url,source_language,translations').eq('id',edit.dataset.editPost).single();
  if(error){alert(t('failed')+error.message);return;}
  editingPostId=data.id;editingSourceLanguage=['fa','ps','en'].includes(data.source_language)?data.source_language:'fa';
  const f=$('postForm').elements,trs=data.translations||{};
  f.title_fa.value=trs.fa?.title||data.title||'';f.body_fa.value=trs.fa?.body||data.body||'';
  f.title_ps.value=trs.ps?.title||'';f.body_ps.value=trs.ps?.body||'';
  f.image_url.value=data.image_url||'';f.facebook_url.value=data.facebook_url||'';
  $('composeTitle').textContent=t('editing');$('publishButton').textContent=t('update');$('cancelEditButton').hidden=false;
  $('postCompose').scrollIntoView({behavior:'smooth',block:'start'});return;
 }
 const b=e.target.closest('[data-delete-post]');if(!b||!isAdmin)return;
 if(!confirm(t('confirm')))return;b.disabled=true;
 const {error}=await db.from('workshop_posts').delete().eq('id',b.dataset.deletePost);
 if(error){alert(t('failed')+error.message);b.disabled=false;return;}await loadPosts();
});
(async()=>{applyLanguage();isAdmin=await checkAdmin();if(isAdmin){$('postCompose').hidden=false;$('translateOldPostsButton').hidden=false;}else if(!(await db.auth.getSession()).data.session){$('postCompose').hidden=true;}await loadPosts();})();
})();
