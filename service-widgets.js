(()=>{
'use strict';
const cfg={url:window.BOST_SUPABASE_URL,key:window.BOST_SUPABASE_ANON_KEY};
const root=document.getElementById('serviceWidgetsPage');
if(!root||!cfg.url||!cfg.key||!window.supabase?.createClient)return;
const params=new URLSearchParams(location.search);
const listMode=params.get('feature')==='services';
const widgetId=params.get('widget');
if(!listMode&&!widgetId)return;
const db=window.supabase.createClient(cfg.url,cfg.key);
const content=document.getElementById('serviceWidgetsContent');
const heading=document.getElementById('serviceWidgetsHeading');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.body.classList.add('service-widgets-mode');
root.hidden=false;
document.querySelectorAll('main > :not(#serviceWidgetsPage)').forEach(el=>el.hidden=true);
async function render(){
 content.textContent='در حال بارگذاری...';
 try{
  if(widgetId){
   const {data,error}=await db.from('service_widgets').select('id,title,description,image_url').eq('id',widgetId).maybeSingle();
   if(error)throw error;
   if(!data){content.textContent='این ویجت پیدا نشد یا حذف شده است.';return;}
   heading.textContent=data.title;
   content.className='service-widget-detail';
   content.innerHTML=`<img src="${esc(data.image_url)}" alt="${esc(data.title)}" loading="lazy" decoding="async"><h2>${esc(data.title)}</h2><div class="service-widget-description">${esc(data.description).replace(/\n/g,'<br>')}</div>`;
  }else{
   heading.textContent='خدمات ما';
   const {data,error}=await db.from('service_widgets').select('id,title,description,image_url').order('created_at',{ascending:false});
   if(error)throw error;
   content.className='service-widgets-grid';
   if(!data?.length){content.textContent='هنوز خدمتی اضافه نشده است.';return;}
   content.innerHTML=data.map(w=>`<a class="service-widget-card" href="?widget=${encodeURIComponent(w.id)}"><img src="${esc(w.image_url)}" alt="${esc(w.title)}" loading="lazy" decoding="async"><strong>${esc(w.title)}</strong><span>${esc(w.description.slice(0,120))}${w.description.length>120?'…':''}</span><small>مشاهده توضیحات ←</small></a>`).join('');
  }
 }catch(e){content.textContent='خطا در بارگذاری ویجت‌ها: '+(e.message||e);}
}
render();
})();