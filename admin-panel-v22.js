(()=>{
'use strict';
const cfg={url:window.BOST_SUPABASE_URL,key:window.BOST_SUPABASE_ANON_KEY};
if(!cfg.url||!cfg.key||!window.supabase?.createClient)return;
const db=window.supabase.createClient(cfg.url,cfg.key);
const $=id=>document.getElementById(id);
const words={
fa:{dashboard:'داشبورد',usersTab:'کاربران و کارمندان',rolesTab:'نقش‌ها',permsTab:'سطح دسترسی',users:'کاربران',roles:'نقش‌ها',permissions:'مجوزها',welcome:'خوش آمدید، مدیر اصلی',intro:'از این بخش حساب‌های ثبت‌شده را به نقش‌های کاری وصل کنید و مجوز هر نقش را تنظیم نمایید.',search:'جست‌وجوی نام یا شماره تلفن',loading:'در حال بارگذاری...',none:'موردی پیدا نشد.',save:'ذخیره',assign:'ثبت نقش',remove:'بدون نقش',createRole:'ایجاد نقش',roleCode:'کد انگلیسی، مانند store_manager',roleTitle:'نام نقش، مانند مسئول گدام',roleDescription:'توضیح کوتاه',existingRoles:'نقش‌های موجود',selectRole:'انتخاب نقش',savePerms:'ذخیره مجوزها',noRole:'لطفاً ابتدا یک نقش انتخاب کنید.',success:'تغییرات با موفقیت ذخیره شد.',failed:'خطا: ',staffNotice:'حساب کارمند باید ابتدا از طریق ثبت‌نام سایت ساخته شده باشد.',baseAdmin:'مدیر سایت',baseUser:'کاربر',ownerRole:'مدیر اصلی (قابل واگذاری نیست)',refresh:'تازه‌سازی',wheelPrize:'نام جایزه',wheelPrizePlaceholder:'نام جایزه را وارد کنید',wheelSave:'ذخیره ویرایش',wheelDelete:'حذف',wheelAdd:'＋ افزودن جایزه',wheelSaving:'در حال ذخیره...',wheelAdding:'در حال ثبت...',wheelRequired:'نام جایزه را وارد کنید.',wheelPrizeNumber:'جایزه',complaintUser:'نام کاربر',complaintPhone:'شماره تلفن',complaintNoName:'ثبت نشده',complaintNoPhone:'ثبت نشده' },
ps:{dashboard:'کورپاڼه',usersTab:'کارنان او کارکوونکي',rolesTab:'رولونه',permsTab:'د لاسرسي کچه',users:'کارنان',roles:'رولونه',permissions:'اجازې',welcome:'ښه راغلاست، اصلي مدیر',intro:'ثبت شوي حسابونه کاري رولونو ته وتړئ او د هر رول اجازې تنظیم کړئ.',search:'د نوم یا ټیلیفون له مخې لټون',loading:'بارېږي...',none:'څه ونه موندل شول.',save:'خوندي کول',assign:'رول ثبتول',remove:'بې رول',createRole:'نوی رول جوړول',roleCode:'انګلیسي کوډ',roleTitle:'د رول نوم',roleDescription:'لنډ تشریح',existingRoles:'شته رولونه',selectRole:'رول وټاکئ',savePerms:'اجازې خوندي کړئ',noRole:'لومړی رول وټاکئ.',success:'بدلونونه خوندي شول.',failed:'تېروتنه: ',staffNotice:'کارکوونکی باید لومړی د وېبپاڼې له لارې حساب جوړ کړي.',baseAdmin:'د وېبپاڼې مدیر',baseUser:'کارن',ownerRole:'اصلي مالک (نه سپارل کېږي)',refresh:'تازه کول',wheelPrize:'د جایزې نوم',wheelPrizePlaceholder:'د جایزې نوم ولیکئ',wheelSave:'بدلونونه خوندي کړئ',wheelDelete:'ړنګول',wheelAdd:'＋ جایزه زیاتول',wheelSaving:'خوندي کېږي...',wheelAdding:'ثبت کېږي...',wheelRequired:'د جایزې نوم ولیکئ.',wheelPrizeNumber:'جایزه',complaintUser:'د کارن نوم',complaintPhone:'د ټیلیفون شمېره',complaintNoName:'نه دی ثبت شوی',complaintNoPhone:'نه دی ثبت شوی' },
en:{dashboard:'Dashboard',usersTab:'Users & staff',rolesTab:'Roles',permsTab:'Permissions',users:'Users',roles:'Roles',permissions:'Permissions',welcome:'Welcome, owner',intro:'Assign registered accounts to staff roles and configure each role permissions.',search:'Search name or phone',loading:'Loading...',none:'No records found.',save:'Save',assign:'Assign role',remove:'No role',createRole:'Create role',roleCode:'Code, e.g. store_manager',roleTitle:'Role title',roleDescription:'Short description',existingRoles:'Existing roles',selectRole:'Select role',savePerms:'Save permissions',noRole:'Select a role first.',success:'Changes saved successfully.',failed:'Error: ',staffNotice:'A staff account must first be registered through the website.',baseAdmin:'Site admin',baseUser:'User',ownerRole:'Owner (cannot be assigned)',refresh:'Refresh',wheelPrize:'Prize name',wheelPrizePlaceholder:'Enter prize name',wheelSave:'Save changes',wheelDelete:'Delete',wheelAdd:'＋ Add prize',wheelSaving:'Saving...',wheelAdding:'Adding...',wheelRequired:'Enter a prize name.',wheelPrizeNumber:'Prize',complaintUser:'User name',complaintPhone:'Phone number',complaintNoName:'Not provided',complaintNoPhone:'Not provided' }
};
let lang=localStorage.getItem('bostPreferredLanguage')||'fa';
const t=k=>(words[lang]||words.fa)[k]||words.fa[k]||k;
let currentUserId='',profiles=[],roles=[],permissions=[],activeRoleId='',userListFilter='all',staffIds=new Set();
let serviceTotalSortActive=true;
let joinSortActive=false;
function updateJoinSortButton(){
 const button=$('adminJoinSort');if(!button)return;
 button.textContent={fa:'زمان راجستر',ps:'د راجستر وخت',en:'Registration time'}[lang]||'زمان راجستر';
 button.setAttribute('aria-pressed',joinSortActive?'true':'false');
 button.style.background=joinSortActive?'#16834a':'#8a94a3';
}
let serviceTotalsError='';
let initialized=false;
let activeSegments=new Set();
let customerCategories=[];
let customerLastVisits=new Map();
let followupFilter='potential';
let followupLogsCache=[];
function msg(s,bad=false){const el=$('adminMessage');if(el){el.textContent=s;el.className='admin-message '+(bad?'is-error':'is-ok');}}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function setTab(name){
 document.querySelectorAll('[data-admin-tab]').forEach(b=>b.classList.toggle('active',b.dataset.adminTab===name));
 ['dashboard','users','roles','permissions','services','wheel','complaints','followups'].forEach(k=>{const el=$('admin'+(k==='dashboard'?'Dashboard':k==='users'?'UsersView':k==='roles'?'RolesView':k==='permissions'?'PermissionsView':k==='services'?'ServicesView':k==='wheel'?'WheelView':k==='complaints'?'ComplaintsView':k==='followups'?'FollowupsView':null));if(el)el.hidden=k!==name;});
 if(name==='users'){const view=$('adminUsersView');if(view)view.hidden=false;}
 const home=$('adminModulesHome'),back=$('adminModulesBack');
 if(home)home.hidden=name!=='modules';
 if(back)back.hidden=name==='modules';
 const tabs=document.querySelector('.admin-tabs');if(tabs)tabs.hidden=true;
}
function openAdminModule(name){
 if(name==='rewards'){window.location.href='loyalty-rewards-admin.html';return;}
 const available=['users','roles','permissions','services','wheel','complaints','followups'];
 if(name==='posts'){window.location.href='posts.html';return;}
 if(name==='adduser'){window.location.href='admin-add-user.html';return;}
 if(name==='editusers'){window.location.href='admin-edit-users.html';return;}
 if(available.includes(name)){setTab(name);if(name==='services'){const servicesTab=document.querySelector('[data-admin-tab="services"]');if(servicesTab)servicesTab.click();}if(name==='wheel'){loadWheelAdmin();loadWheelWinners();}if(name==='complaints')loadAdminComplaints();if(name==='followups')loadCustomerFollowups();return;}
 msg('این بخش در نسخه بعدی فعال می‌شود.');
}
async function verifyOwner(){
 const {data,error}=await db.rpc('is_workshop_owner');
 if(error)throw error;
 if(data!==true)throw new Error('Owner verification failed');
}
async function refreshAll(){
 msg(t('loading'));
 try{
  await verifyOwner();
  const [p,r,per]=await Promise.all([
   db.rpc('owner_list_registered_users'),
   db.from('workshop_roles').select('id,code,title,description,is_system,is_active').order('created_at'),
   db.from('workshop_permissions').select('id,code,module,action,title').order('module').order('code')
  ]);
  if(p.error)throw p.error;if(r.error)throw r.error;if(per.error)throw per.error;
  await loadStaffIds();
   profiles=(p.data||[]).map(u=>({...u,id:u.id||u.user_id}));roles=r.data||[];permissions=per.data||[];
  // Read service totals through an owner-only SECURITY DEFINER RPC.
  // Direct table reads are blocked by customer-only RLS policies for the owner UI.
  const serviceTotalsResult=await db.rpc('owner_customer_service_totals');
  const serviceTotals=new Map();
  serviceTotalsError='';
  if(serviceTotalsResult.error){
   console.error('Could not load customer service totals:',serviceTotalsResult.error.message);
   serviceTotalsError='مجموع خدمات بارگذاری نشد. فایل supabase/customer-service-totals.sql را در Supabase اجرا کنید: '+serviceTotalsResult.error.message;
  }else{
   (serviceTotalsResult.data||[]).forEach(record=>{
    const customerId=record.customer_id;
    if(!customerId)return;
    serviceTotals.set(String(customerId),Number(record.service_total)||0);
   });
  }
  profiles.forEach(u=>{u.service_total=serviceTotals.get(String(u.id))||0;});
  const visitsResult=await db.rpc('owner_customer_last_visits');
  customerLastVisits=new Map();
  if(visitsResult.error){console.warn('Customer last visits unavailable:',visitsResult.error.message);}
  else (visitsResult.data||[]).forEach(r=>{if(r.customer_id&&r.last_visit_at)customerLastVisits.set(String(r.customer_id),r.last_visit_at);});
  profiles.forEach(u=>{u.last_visit_at=customerLastVisits.get(String(u.id))||u.last_visit_at||null;});
  // Number of service records per customer. null = could not be loaded.
  const countsResult=await db.rpc('owner_customer_service_counts');
  if(countsResult.error){
   serviceTotalsError='تعداد ثبت‌ها بارگذاری نشد. فایل supabase/customer-service-counts.sql را در Supabase اجرا کنید: '+countsResult.error.message;
   profiles.forEach(u=>{u.service_count=null;});
  }else{
   const counts=new Map((countsResult.data||[]).map(r=>[String(r.customer_id),Number(r.record_count)||0]));
   profiles.forEach(u=>{u.service_count=counts.get(String(u.id))||0;});
  }
  await loadCustomerCategories();
  $('adminStatUsers').textContent=profiles.filter(u=>!u.is_customer&&u.role==='user').length;
  if($('adminStatCustomers'))$('adminStatCustomers').textContent=profiles.filter(u=>!!u.is_customer).length;
  $('adminStatRoles').textContent=roles.length;
  $('adminStatPermissions').textContent=permissions.length;
  renderSegmentFilters();renderUsers();renderRoles();renderPermissionRoleSelect();renderPermissions();
  if(serviceTotalsError)msg(serviceTotalsError,true);else msg(t('success'));
 }catch(e){msg(t('failed')+(e.message||e),true);}
}
function categoryLabel(c){return c.title||c.name||c.code;}
function customerDateTime(value){
 if(!value)return 'ثبت نشده';
 const d=new Date(value);if(Number.isNaN(d.getTime()))return 'ثبت نشده';
 try{
  const dateParts=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(d);
  const part=k=>dateParts.find(x=>x.type===k)?.value||'';
  const months=['حمل','ثور','جوزا','سرطان','اسد','سنبله','میزان','عقرب','قوس','جدی','دلو','حوت'];
  const month=months[Number(part('month'))-1]||part('month');
  const year=new Intl.NumberFormat('fa-AF').format(Number(part('year')));
  const day=new Intl.NumberFormat('fa-AF').format(Number(part('day')));
  const time=new Intl.DateTimeFormat('fa-AF',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d);
  return `${day} ${month} ${year}، ساعت ${time}`;
 }catch(_){return d.toLocaleString('fa-AF');}
}
let customerServiceCatalog=[];
let activeCustomerDetail=null;
function serviceTitle(item){return item.title_fa||item.title||item.title_ps||item.title_en||'خدمت بدون عنوان';}
async function loadCustomerServiceCatalog(){
 const {data,error}=await db.from('service_types').select('id,title').order('created_at');
 if(error)throw error;customerServiceCatalog=data||[];
}
function fillServiceTypeSelect(select){
 const current=select.value;
 select.replaceChildren(new Option('نوع خدمات را انتخاب کنید',''),...customerServiceCatalog.map(item=>new Option(serviceTitle(item),item.id)));
 select.value=customerServiceCatalog.some(item=>item.id===current)?current:'';
}
function openServiceTypes(onChange){
 const page=document.createElement('section');page.className='bost-tr-page';page.style.cssText='position:fixed;inset:0;z-index:100000;background:#f4f6f9;overflow-y:auto;padding:18px 16px 32px;direction:rtl;';
 const el=(tag,text,css)=>{const node=document.createElement(tag);if(text)node.textContent=text;node.style.cssText=css||'';if(tag==='button')node.type='button';return node;};
 const button=(text,css)=>el('button',text,'padding:10px 14px;border:1px solid #cbd5df;border-radius:10px;background:#fff;color:#173b5d;font:inherit;'+(css||''));
 const back=button('← بازگشت');back.onclick=()=>page.remove();
 const form=el('form','','display:flex;gap:8px;margin:14px 0;flex-wrap:wrap;');
 const input=el('input','','flex:1;min-width:0;padding:12px;border:1px solid #d9e0e6;border-radius:10px;font:inherit;');input.maxLength=100;input.placeholder='نام خدمت';input.setAttribute('aria-label','نام خدمت');
 const submit=button('ثبت خدمت','background:#f28c13;color:#fff;border:0;font-weight:700;');submit.type='submit';
 const cancel=button('انصراف');cancel.hidden=true;
 const status=el('p','','margin:0 0 10px;color:#a33;');status.setAttribute('role','status');
 const list=el('div');let editingId=null;
 const reset=()=>{editingId=null;input.value='';submit.textContent='ثبت خدمت';cancel.hidden=true;};
 cancel.onclick=reset;
 const render=()=>{
  list.replaceChildren();
  if(!customerServiceCatalog.length)list.append(el('p','هنوز خدمتی ثبت نشده است. نام خدمت را بنویسید و «ثبت خدمت» را بزنید.','color:#526273;'));
  customerServiceCatalog.forEach(item=>{
   const line=el('div','','display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #e0e5e9;border-radius:12px;padding:10px 12px;margin-bottom:8px;');
   const edit=button('ویرایش'),del=button('حذف','color:#a33;border-color:#e5b0b0;');
   edit.onclick=()=>{editingId=item.id;input.value=item.title;submit.textContent='ذخیره تغییر';cancel.hidden=false;input.focus();};
   del.onclick=async()=>{
    const question=`خدمت «${item.title}» حذف شود؟`;if(!confirm(window.bostTranslate?.(question)||question))return;
    del.disabled=true;
    const {data,error}=await db.from('service_types').delete().eq('id',item.id).select('id');
    if(error||!data?.length){del.disabled=false;status.textContent='حذف ناموفق بود: '+(error?.message||'اجازه این کار را ندارید.');return;}
    if(editingId===item.id)reset();await refresh();
   };
   line.append(el('span',item.title,'flex:1;min-width:0;overflow-wrap:anywhere;'),edit,del);list.append(line);
  });
 };
 const refresh=async()=>{
  try{await loadCustomerServiceCatalog();status.textContent='';render();onChange();}
  catch(e){status.textContent='بارگذاری خدمات ناموفق بود: '+e.message;}
 };
 form.onsubmit=async event=>{
  event.preventDefault();const title=input.value.trim();if(!title){status.textContent='نام خدمت را بنویسید.';return;}
  submit.disabled=true;
  const query=editingId?db.from('service_types').update({title}).eq('id',editingId):db.from('service_types').insert({title});
  const {data,error}=await query.select('id');submit.disabled=false;
  if(error||!data?.length){status.textContent=error?.code==='23505'?'این خدمت قبلاً ثبت شده است.':'ثبت ناموفق بود: '+(error?.message||'اجازه این کار را ندارید.');return;}
  reset();await refresh();
 };
 form.append(input,submit,cancel);page.append(back,el('h2','مدیریت خدمات','color:#173b5d;font-size:21px;'),form,status,list);document.body.append(page);
 render();refresh();
}
function customerServiceRow(record=null,onAdd=()=>{}){
 const row=document.createElement('div');row.className='bost-customer-service-draft';row.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) calc(8ch + 20px) 38px;gap:8px;padding:14px 0;border-bottom:1px solid #e8edf1;align-items:center;';
 const description=document.createElement('textarea');description.placeholder='توضیحات خدمت';description.rows=1;description.style.cssText='grid-column:1/2;width:100%;min-width:0;height:42px;min-height:42px;max-height:42px;box-sizing:border-box;padding:8px 10px;border:1px solid #d9e0e6;border-radius:10px;font:inherit;resize:vertical;';
 const amount=document.createElement('input');amount.type='number';amount.min='0';amount.step='0.01';amount.inputMode='decimal';amount.placeholder='مبلغ';amount.style.cssText='width:100%;height:42px;min-width:0;box-sizing:border-box;padding:6px 4px;border:1px solid #d9e0e6;border-radius:10px;font:inherit;text-align:center;';
 const add=document.createElement('button');add.type='button';add.textContent='+';add.title='افزودن خدمت';add.setAttribute('aria-label','افزودن خدمت');add.style.cssText='width:38px;height:38px;min-width:38px;min-height:38px;padding:0;border:1px solid #d5dde5;border-radius:10px;background:#f7f9fb;color:#173b5d;font-size:25px;line-height:34px;cursor:pointer;';add.addEventListener('click',()=>onAdd(row));
 if(record){description.value=record.description||'';amount.value=record.amount??'';row.dataset.recordId=record.id;}
 row.append(description,amount,add);return row;
}
async function loadCustomerServiceRecords(userId,host){
 host.textContent='در حال بارگذاری سوابق خدمات...';
 const {data,error}=await db.from('customer_service_records').select('*').eq('customer_id',userId).order('created_at',{ascending:false});
 if(error)throw error;host.replaceChildren();
 if(!data?.length){const empty=document.createElement('p');empty.textContent='هنوز خدمتی برای این مشتری ثبت نشده است.';empty.style.cssText='color:#74808c;text-align:center;padding:14px;';host.append(empty);return;}
 data.forEach(record=>{
  const card=document.createElement('article');card.style.cssText='background:#fff;border:1px solid #e0e5e9;border-radius:13px;padding:14px;margin:10px 0;';
  const title=document.createElement('div');title.style.cssText='display:flex;justify-content:flex-start;align-items:center;gap:8px;color:#173b5d;margin-bottom:8px;';
  const serviceName=document.createElement('strong');serviceName.textContent=`ثبت شماره ${record.customer_record_no??record.record_no} · ${record.service_title_snapshot||'خدمت'}`;serviceName.style.cssText='min-width:0;';
  title.append(serviceName);
  const date=document.createElement('small');date.textContent=customerDateTime(record.created_at);date.style.cssText='display:block;color:#f28c13;margin-bottom:10px;font-weight:700;';
  const invoiceItems=document.createElement('div');invoiceItems.style.cssText='display:flex;flex-direction:column;gap:8px;margin:8px 0 12px;';
  let serviceItems=[];const storedDescription=String(record.description||'');
  if(storedDescription.startsWith('[[BOST_SERVICES_V1]]')){try{const parsed=JSON.parse(storedDescription.slice('[[BOST_SERVICES_V1]]'.length));if(Array.isArray(parsed))serviceItems=parsed.filter(item=>item&&typeof item.description==='string');}catch(_){serviceItems=[];}}
  if(!serviceItems.length){
   const legacyLines=storedDescription.split(/\r?\n/).map(value=>value.trim()).filter(Boolean);
   serviceItems=legacyLines.length?legacyLines.map(description=>({description,amount:null})):[{description:'بدون توضیحات',amount:null}];
  }
  serviceItems.forEach(item=>{
   const line=document.createElement('div');line.style.cssText='display:flex;direction:rtl;justify-content:space-between;align-items:flex-start;gap:12px;padding:8px 0;border-bottom:1px dashed #e5e9ed;';
   const itemDescription=document.createElement('span');itemDescription.textContent=item.description;itemDescription.style.cssText='flex:1;min-width:0;white-space:pre-wrap;color:#34495e;text-align:right;';
   const itemAmount=document.createElement('strong');itemAmount.textContent=item.amount===null?'—':new Intl.NumberFormat('fa-AF').format(Number(item.amount)||0);itemAmount.style.cssText='flex:0 0 auto;color:#f28c13;white-space:nowrap;font-weight:700;text-align:left;';
   line.append(itemDescription,itemAmount);invoiceItems.append(line);
  });
  const totalRow=document.createElement('div');totalRow.style.cssText='display:flex;direction:rtl;justify-content:flex-start;align-items:center;gap:10px;margin-top:10px;padding:10px 0;border-top:2px solid #e8edf1;';
  const totalLabel=document.createElement('strong');totalLabel.textContent='مجموع';
  const totalAmount=document.createElement('strong');totalAmount.textContent=new Intl.NumberFormat('fa-AF').format(Number(record.amount)||0);totalAmount.style.cssText='color:#f28c13;font-size:16px;white-space:nowrap;';
  totalRow.append(totalLabel,totalAmount);
  const buttons=document.createElement('div');buttons.style.cssText='display:flex;direction:rtl;align-items:center;gap:8px;margin-top:8px;padding-top:10px;border-top:1px solid #e8edf1;flex-wrap:wrap;';
  const edit=document.createElement('button');edit.type='button';edit.textContent='ویرایش';edit.style.cssText='padding:8px 14px;border:1px solid #cbd5df;border-radius:9px;background:#f7f9fb;font:inherit;';
  const del=document.createElement('button');del.type='button';del.textContent='حذف';del.style.cssText='padding:8px 14px;border:1px solid #e5b0b0;border-radius:9px;background:#fff7f7;color:#a33;font:inherit;';
  edit.addEventListener('click',()=>{
   const form=host.parentElement.querySelector('.bost-customer-service-form');
   const targetRows=form.querySelector('.bost-customer-service-rows');let editableItems=[];const stored=String(record.description||'');
   if(stored.startsWith('[[BOST_SERVICES_V1]]')){try{const parsed=JSON.parse(stored.slice('[[BOST_SERVICES_V1]]'.length));if(Array.isArray(parsed))editableItems=parsed;}catch(_){}}
   if(!editableItems.length){
    const legacyLines=stored.split(/\r?\n/).map(value=>value.trim()).filter(Boolean);
    if(legacyLines.length>1)editableItems=legacyLines.map(description=>({description,amount:''}));
    else editableItems=[{description:legacyLines[0]||stored,amount:record.amount}];
   }
   targetRows.replaceChildren();
   editableItems.forEach((item,index)=>{const row=customerServiceRow(index===0?record:null,()=>form.__appendCustomerServiceRow?.());row.querySelector('textarea').value=item.description||'';row.querySelector('input').value=item.amount??'';targetRows.append(row);});
   const categorySelect=form.querySelector('.bost-customer-service-category');if(categorySelect){const id=record.service_catalog_id||'';if(id&&![...categorySelect.options].some(o=>o.value===id))categorySelect.append(new Option(record.service_title_snapshot||'خدمت قبلی',id));categorySelect.value=id;}
   const save=form.querySelector('.bost-customer-service-save');save.textContent=`ویرایش ثبت شماره ${record.customer_record_no??record.record_no}`;save.dataset.editing='1';
   form.scrollIntoView({behavior:'smooth',block:'start'});
  });
  del.addEventListener('click',async()=>{
   const question=`ثبت شماره ${record.customer_record_no??record.record_no} حذف شود؟`;if(!confirm(window.bostTranslate?.(question)||question))return;
   del.disabled=true;const {error}=await db.from('customer_service_records').delete().eq('id',record.id).eq('customer_id',userId);
   if(error){del.disabled=false;msg('حذف خدمت ناموفق بود: '+error.message,true);return;}
   msg('خدمت حذف شد.');await loadCustomerServiceRecords(userId,host);
  });
  buttons.append(edit,del);card.append(title,date,invoiceItems,totalRow,buttons);host.append(card);
 });
}
async function openCustomerDetail(u){
 if(!u?.id){msg('شناسه حساب مشتری پیدا نشد؛ امکان ثبت خدمات وجود ندارد.',true);return;}
 let panel=document.getElementById('adminCustomerDetailPage');
 if(!panel){panel=document.createElement('section');panel.id='adminCustomerDetailPage';panel.style.cssText='position:fixed;inset:0;z-index:99999;background:#f4f6f9;overflow-y:auto;padding:18px 16px 32px;direction:rtl;';document.body.append(panel);}
 panel.replaceChildren();panel.hidden=false;activeCustomerDetail=u;
 const head=document.createElement('header');head.style.cssText='display:flex;align-items:center;gap:12px;margin:4px 0 22px;';
 const back=document.createElement('button');back.type='button';back.textContent='← بازگشت';back.style.cssText='border:0;border-radius:12px;background:#fff;padding:12px 16px;color:#173b5d;font:inherit;cursor:pointer;';back.addEventListener('click',()=>{panel.hidden=true;});
 const title=document.createElement('h2');title.textContent='پرونده مشتری';title.style.cssText='margin:0;font-size:21px;color:#173b5d;';head.append(back,title);
 const card=document.createElement('div');card.style.cssText='position:sticky;top:0;z-index:20;background:#fff;border:1px solid #e0e5e9;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 5px 14px rgba(20,40,60,.06);';
 const name=document.createElement('h3');name.textContent=(u.customer_code==null?'—':String(u.customer_code))+'  ·  '+(u.full_name||'نام ثبت نشده')+'  ·  '+(u.phone||'شماره ثبت نشده');name.style.cssText='margin:0 0 12px;color:#173b5d;font-size:20px;';card.append(name);
 [['ایمیل',u.email||'ثبت نشده'],['شناسه کاربر',u.id||'ثبت نشده']].forEach(([label,value])=>{const line=document.createElement('div');line.style.cssText='padding:8px 0;border-bottom:1px solid #edf0f2;';const val=document.createElement('span');val.textContent=label+' : '+String(value);val.style.cssText='display:block;color:#526273;overflow-wrap:anywhere;';line.append(val);card.append(line);});
 const form=document.createElement('section');form.className='bost-customer-service-form';form.style.cssText='background:#fff;border:1px solid #e0e5e9;border-radius:18px;padding:18px;margin-bottom:18px;';
 const formHead=document.createElement('div');formHead.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px;';
 const formTitle=document.createElement('h3');formTitle.textContent='ثبت خدمات مشتری';formTitle.style.cssText='margin:0;color:#173b5d;';
 const now=document.createElement('p');now.textContent=customerDateTime(new Date().toISOString());now.style.cssText='color:#f28c13;margin:0;font-size:13px;font-weight:700;';formHead.append(formTitle,now);
 const categorySelect=document.createElement('select');categorySelect.className='bost-customer-service-category';categorySelect.style.cssText='width:100%;padding:12px;margin:0 0 2px;border:1px solid #d9e0e6;border-radius:10px;background:#fff;font:inherit;';categorySelect.setAttribute('aria-label','نوع خدمات');const categoryEmpty=document.createElement('option');categoryEmpty.value='';categoryEmpty.textContent='نوع خدمات را انتخاب کنید';categorySelect.append(categoryEmpty);customerServiceCatalog.forEach(item=>{const option=document.createElement('option');option.value=item.id;option.textContent=serviceTitle(item);categorySelect.append(option);});
 const rows=document.createElement('div');rows.className='bost-customer-service-rows';form.__appendCustomerServiceRow=()=>rows.append(customerServiceRow(null,(current)=>{const description=current?.querySelector('textarea')?.value.trim();const amount=current?.querySelector('input')?.value.trim();if(!description||!amount||!Number.isFinite(Number(amount))||Number(amount)<0){msg('ابتدا توضیحات خدمت و مبلغ همین ردیف را کامل کنید؛ سپس + را بزنید.',true);return;}form.__appendCustomerServiceRow();}));form.__appendCustomerServiceRow();
 const save=document.createElement('button');save.type='button';save.className='bost-customer-service-save';save.textContent='ثبت خدمات';save.style.cssText='display:block;width:100%;margin-top:14px;padding:13px;border:0;border-radius:11px;background:#f28c13;color:#fff;font:inherit;font-weight:700;';
 const historyTitle=document.createElement('h3');historyTitle.textContent='سوابق خدمات ثبت‌شده';historyTitle.style.cssText='margin:20px 0 10px;color:#173b5d;';
 const history=document.createElement('div');history.className='bost-customer-service-history';
 save.addEventListener('click',async()=>{
  const draftRows=[...rows.querySelectorAll('.bost-customer-service-draft')];
  if(!draftRows.length){msg('حداقل یک خدمت وارد کنید.',true);return;}
  const editing=save.dataset.editing==='1';
  save.disabled=true;
  try{
   const categoryId=categorySelect.value;const catalog=customerServiceCatalog.find(x=>x.id===categoryId)||(categoryId?{title:categorySelect.selectedOptions[0].textContent}:null);if(!catalog)throw new Error('لطفاً نوع خدمات را انتخاب کنید.');
   const serviceItems=[];let totalAmount=0;
   for(const row of draftRows){const description=row.querySelector('textarea').value.trim(),rawAmount=row.querySelector('input').value.trim();
    if(!description||!rawAmount||!Number.isFinite(Number(rawAmount))||Number(rawAmount)<0)throw new Error('توضیحات خدمت و مبلغ را در تمام ردیف‌ها کامل کنید.');
    serviceItems.push({description,amount:Number(rawAmount)});totalAmount+=Number(rawAmount);
   }
   const payload={customer_id:u.id,service_catalog_id:categoryId,service_title_snapshot:serviceTitle(catalog),description:'[[BOST_SERVICES_V1]]'+JSON.stringify(serviceItems),amount:totalAmount};
   const recordId=draftRows[0].dataset.recordId;
   const result=recordId?await db.from('customer_service_records').update(payload).eq('id',recordId).eq('customer_id',u.id):await db.from('customer_service_records').insert(payload);
   if(result.error)throw result.error;
   rows.replaceChildren();categorySelect.value='';form.__appendCustomerServiceRow();delete save.dataset.editing;save.textContent='ثبت خدمات';msg(editing?'خدمت با موفقیت ویرایش شد.':'تمام خدمات در یک رکورد ثبت شدند و مبلغ‌ها با هم جمع شدند.');await loadCustomerServiceRecords(u.id,history);
  }catch(e){msg('ثبت خدمات ناموفق بود: '+(e.message||e),true);}finally{save.disabled=false;}
 });
 const typeRow=document.createElement('div');typeRow.style.cssText='display:flex;gap:8px;align-items:stretch;';
 const addType=document.createElement('button');addType.type='button';addType.textContent='+';addType.setAttribute('aria-label','مدیریت خدمات');addType.style.cssText='flex:0 0 46px;border:1px solid #d9e0e6;border-radius:10px;background:#f7f9fb;font:inherit;font-size:24px;font-weight:700;';
 addType.addEventListener('click',()=>openServiceTypes(()=>fillServiceTypeSelect(categorySelect)));
 categorySelect.style.flex='1';categorySelect.style.minWidth='0';categorySelect.style.margin='0';typeRow.append(categorySelect,addType);
 form.append(formHead,typeRow,rows,save);panel.append(head,card,form,historyTitle,history);
 try{await loadCustomerServiceCatalog();categorySelect.replaceChildren(categoryEmpty);customerServiceCatalog.forEach(item=>{const option=document.createElement('option');option.value=item.id;option.textContent=serviceTitle(item);categorySelect.append(option);});rows.replaceChildren();form.__appendCustomerServiceRow();await loadCustomerServiceRecords(u.id,history);}
 catch(e){history.textContent='خطا در بارگذاری اطلاعات خدمات: '+e.message;msg('بارگذاری پرونده مشتری ناموفق بود: '+e.message,true);}
}
async function loadCustomerCategories(){
 const {data,error}=await db.rpc('owner_list_customer_categories');
 if(error)throw error;
 customerCategories=data||[];
}
function renderSegmentFilters(){
 const host=$('adminCustomerSegments');if(!host)return;
 // Only clicks outside the complete dropdown close it. Interactions inside
 // (checkboxes, edit/delete controls and their prompts) leave it open.
 if(!document.documentElement.dataset.categoryDropdownOutsideClose){
  document.documentElement.dataset.categoryDropdownOutsideClose='1';
  document.addEventListener('click',event=>{
   if(event.target.closest('.admin-category-dropdown'))return;
   document.querySelectorAll('.admin-category-dropdown-panel:not([hidden])').forEach(panel=>{
    panel.hidden=true;
    const toggle=panel.parentElement?.querySelector('.admin-category-dropdown-toggle');
    if(toggle)toggle.setAttribute('aria-expanded','false');
   });
  });
 }
 host.replaceChildren();
 const dropdown=document.createElement('div');dropdown.className='admin-category-dropdown';
 const toggle=document.createElement('button');toggle.type='button';
 toggle.className='admin-category-dropdown-toggle';toggle.setAttribute('aria-expanded','false');
 const toggleText=document.createElement('span');
 const updateToggle=()=>{
  const selectedCount=activeSegments.size;
  toggleText.textContent=selectedCount?`دسته‌ها (${selectedCount.toLocaleString('fa-AF')})`:'دسته‌ها';
 };
 updateToggle();toggle.append(toggleText);
 const panel=document.createElement('div');panel.className='admin-category-dropdown-panel';panel.hidden=true;
 toggle.addEventListener('click',event=>{
  event.stopPropagation();
  panel.hidden=!panel.hidden;
  toggle.setAttribute('aria-expanded',String(!panel.hidden));
 });
 // Add-category control lives inside the dropdown, above the ordinary-users filter.
 const addRow=document.createElement('div');addRow.className='admin-category-add-row';
 const addButton=document.createElement('button');addButton.type='button';
 addButton.className='admin-category-add-toggle';addButton.textContent='＋';
 addButton.setAttribute('aria-label','افزودن دسته‌بندی جدید');
 const addForm=document.createElement('form');addForm.className='admin-category-add-form';addForm.hidden=true;
 const addInput=document.createElement('input');addInput.id='adminNewCategoryName';addInput.type='text';
 addInput.maxLength=60;addInput.placeholder='نام دسته‌بندی جدید';addInput.setAttribute('aria-label','نام دسته‌بندی جدید');
 const addSubmit=document.createElement('button');addSubmit.type='submit';addSubmit.textContent='افزودن';
 addForm.append(addInput,addSubmit);addRow.append(addButton,addForm);panel.append(addRow);
 addButton.addEventListener('click',event=>{
  event.preventDefault();event.stopPropagation();
  addForm.hidden=!addForm.hidden;
  if(!addForm.hidden)addInput.focus();
 });
 addForm.addEventListener('click',event=>event.stopPropagation());
 addForm.addEventListener('submit',async event=>{
  event.preventDefault();event.stopPropagation();
  const created=await createCustomerCategory(event);
  if(created){
   addForm.hidden=true;
   addInput.value='';
  }
 });
 const addFilter=(value,label,category=null)=>{
  const item=document.createElement('div');item.className='admin-category-dropdown-item';
  const choice=document.createElement('label');choice.className='admin-category-choice';
  const cb=document.createElement('input');cb.type='checkbox';cb.checked=activeSegments.has(value);
  cb.addEventListener('change',()=>{
   if(cb.checked)activeSegments.add(value);else activeSegments.delete(value);
   updateToggle();renderUsers();
  });
  const span=document.createElement('span');span.textContent=label;
  choice.append(cb,span);item.append(choice);
  if(category){
   const actions=document.createElement('div');actions.className='admin-category-actions';
   const edit=document.createElement('button');edit.type='button';edit.className='admin-category-edit';edit.textContent='ویرایش';
   edit.addEventListener('click',async event=>{
    event.preventDefault();event.stopPropagation();
    const next=window.prompt('نام جدید دسته‌بندی را وارد کنید:',categoryLabel(category));
    if(next===null)return;
    const title=next.trim();
    if(!title){msg('نام دسته‌بندی نمی‌تواند خالی باشد.',true);return;}
    try{
     const {error}=await db.rpc('owner_update_customer_category',{category_code:category.code,category_title:title});
     if(error)throw error;
     await loadCustomerCategories();renderSegmentFilters();renderUsers();
     const currentPanel=$('adminCustomerSegments')?.querySelector('.admin-category-dropdown-panel');
     if(currentPanel){currentPanel.hidden=false;currentPanel.parentElement?.querySelector('.admin-category-dropdown-toggle')?.setAttribute('aria-expanded','true');}
     msg('نام دسته‌بندی ویرایش شد.');
    }catch(err){msg('ویرایش دسته‌بندی ناموفق بود: '+err.message,true);}
   });
   const del=document.createElement('button');del.type='button';del.className='admin-category-delete';del.textContent='حذف';
   del.addEventListener('click',async event=>{
    event.preventDefault();event.stopPropagation();
    if(!window.confirm(`آیا از حذف دسته‌بندی «${categoryLabel(category)}» مطمئن هستید؟`))return;
    try{
     const {error}=await db.rpc('owner_delete_customer_category',{category_code:category.code});
     if(error)throw error;
     activeSegments.delete(category.code);
     await loadCustomerCategories();renderSegmentFilters();renderUsers();
     const currentPanel=$('adminCustomerSegments')?.querySelector('.admin-category-dropdown-panel');
     if(currentPanel){currentPanel.hidden=false;currentPanel.parentElement?.querySelector('.admin-category-dropdown-toggle')?.setAttribute('aria-expanded','true');}
     msg('دسته‌بندی حذف شد.');
    }catch(err){msg('حذف دسته‌بندی ناموفق بود: '+err.message,true);}
   });
   actions.append(edit,del);item.append(actions);
  }
  panel.append(item);
 };
 addFilter('ordinary','کاربران عادی');
 customerCategories.forEach(c=>addFilter(c.code,categoryLabel(c),c));
 dropdown.append(toggle,panel);host.append(dropdown);
 const categorySelect=$('adminCategoryFilter');
 if(categorySelect){
  const old=categorySelect.value;categorySelect.replaceChildren();
  const all=document.createElement('option');all.value='';all.textContent='همه دسته‌بندی‌ها';categorySelect.append(all);
  customerCategories.forEach(c=>{const o=document.createElement('option');o.value=c.code;o.textContent=categoryLabel(c);categorySelect.append(o);});
  if([...categorySelect.options].some(o=>o.value===old))categorySelect.value=old;
 }
}
function setupAdminSearchSuggestions(){
 const input=$('adminSearch');
 if(!input||input.dataset.suggestionsReady==='1')return;
 input.dataset.suggestionsReady='1';
 const wrap=document.createElement('div');
 wrap.className='admin-search-autocomplete';
 wrap.style.cssText='position:relative;width:100%;z-index:30;';
 input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
 const menu=document.createElement('div');
 menu.className='admin-search-suggestions';
 menu.hidden=true;
 menu.style.cssText='position:absolute;top:calc(100% + 5px);right:0;left:0;max-height:300px;overflow-y:auto;background:#fff;border:1px solid #d8e0e7;border-radius:13px;box-shadow:0 8px 24px rgba(20,40,60,.16);z-index:1000;';
 wrap.appendChild(menu);
 const norm=v=>String(v??'').toLocaleLowerCase().replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
 const addMatch=(parent,value,query)=>{
  const raw=String(value??'');const q=String(query??'');
  if(!q){parent.append(document.createTextNode(raw));return;}
  const hay=norm(raw),needle=norm(q);let from=0,index=hay.indexOf(needle);
  if(index<0){parent.append(document.createTextNode(raw));return;}
  // Preserve the original displayed text while highlighting each matching occurrence.
  while(index>=0){
   parent.append(document.createTextNode(raw.slice(from,index)));
   const mark=document.createElement('mark');mark.textContent=raw.slice(index,index+q.length);
   mark.style.cssText='background:#ff9a1f;color:#172536;border-radius:4px;padding:0 2px;font-weight:800;';parent.append(mark);
   from=index+q.length;index=hay.indexOf(needle,from);
  }
  parent.append(document.createTextNode(raw.slice(from)));
 };
 const close=()=>{menu.hidden=true;menu.replaceChildren();};
 const update=()=>{
  const q=input.value.trim();menu.replaceChildren();
  if(!q){close();return;}
  const nq=norm(q);
  const matches=profiles.filter(u=>[u.full_name,u.phone,u.email,u.id].some(v=>norm(v).includes(nq))).slice(0,10);
  if(!matches.length){close();return;}
  matches.forEach(u=>{
   const item=document.createElement('button');item.type='button';
   item.style.cssText='display:block;width:100%;text-align:right;padding:11px 14px;border:0;border-bottom:1px solid #edf0f2;background:#fff;color:#1d2935;cursor:pointer;font:inherit;';
   const name=document.createElement('strong');name.style.cssText='display:block;font-size:14px;';addMatch(name,u.full_name||'نام ثبت نشده',q);
   const detail=document.createElement('small');detail.style.cssText='display:block;margin-top:4px;color:#687582;font-size:12px;direction:rtl;';
   const fields=[];
   if(u.phone)fields.push('تلفن: '+u.phone);
   if(u.id)fields.push('آیدی: '+u.id);
   if(u.email)fields.push('ایمیل: '+u.email);
   addMatch(detail,fields.join(' · '),q);
   item.append(name,detail);
   item.addEventListener('mouseenter',()=>item.style.background='#fff6e9');
   item.addEventListener('mouseleave',()=>item.style.background='#fff');
   item.addEventListener('click',()=>{input.value=u.full_name||u.phone||u.email||u.id||q;close();renderUsers();input.focus();});
   menu.appendChild(item);
  });
  menu.hidden=false;
 };
 input.addEventListener('input',update);
 input.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 input.addEventListener('blur',()=>setTimeout(close,180));
 input.addEventListener('focus',update);
}

function updateServiceTotalSortButton(){
 updateJoinSortButton();
 const button=$('adminServiceTotalSort');if(!button)return;
 const on=serviceTotalSortActive;
 const labels={fa:on?'بالاترین مبلغ':'کمترین مبلغ',ps:on?'تر ټولو لوړ مبلغ':'تر ټولو ټیټ مبلغ',en:on?'Highest amount':'Lowest amount'};
 button.textContent=labels[lang]||labels.fa;
 button.setAttribute('aria-pressed',on?'true':'false');
 button.style.background=on?'#d97706':'#fff';
 button.style.borderColor=on?'#d97706':'#cbd5df';
 button.style.color=on?'#fff':'#526273';
}
let usersRenderRun=0;
const dayFormat=(v,locale)=>new Intl.DateTimeFormat(locale,{timeZone:'Asia/Kabul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(v));
function tickClock(){const el=$('adminNow');if(el)el.textContent=dayFormat(Date.now(),'fa-IR-u-ca-persian')+' '+new Intl.DateTimeFormat('fa-IR',{timeZone:'Asia/Kabul',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());}
tickClock();setInterval(tickClock,1000);
function inDateRange(u){
 const from=$('adminFromDate')?.value,to=$('adminToDate')?.value;
 if(!from&&!to)return true;
 if(!u.created_at)return false;
 const d=dayFormat(u.created_at,'en-CA');
 return (!from||d>=from)&&(!to||d<=to);
}
function clearDateFilter(){for(const id of ['adminFromDate','adminToDate']){const input=$(id);if(!input)continue;input.value='';const shown=input.parentNode.querySelector('.sh-date-display');if(shown)shown.value='';}}
async function loadStaffIds(){
  const {data,error}=await db.from('workshop_user_roles').select('user_id');
  if(error){console.warn('Could not load staff list:',error.message);return;}
  staffIds=new Set((data||[]).map(x=>x.user_id));
 }
 async function setUserType(u,type){
  const check=r=>{if(r.error)throw r.error;return r.data;};
  if(type==='staff'){
   if(!staffIds.has(u.id)){
    let role=roles.find(r=>r.code==='staff');
    if(!role){role=check(await db.from('workshop_roles').insert({code:'staff',title:'کارمند'}).select('id,code,title,description,is_system,is_active').single());roles.push(role);}
    check(await db.from('workshop_user_roles').insert({user_id:u.id,role_id:role.id,assigned_by:currentUserId}));
    staffIds.add(u.id);
   }
   check(await db.rpc('owner_set_customer_status',{target_user_id:u.id,customer_status:false}));
   u.is_customer=false;
  }else{
   const isCustomer=type==='customer';
   check(await db.rpc('owner_set_customer_status',{target_user_id:u.id,customer_status:isCustomer}));
   u.is_customer=isCustomer;
   check(await db.from('workshop_user_roles').delete().eq('user_id',u.id));
   staffIds.delete(u.id);
  }
  $('adminStatUsers').textContent=profiles.filter(x=>!x.is_customer&&x.role==='user').length;
  if($('adminStatCustomers'))$('adminStatCustomers').textContent=profiles.filter(x=>!!x.is_customer).length;
 }
 async function renderUsers(){
 const box=$('adminUsers');if(!box)return;
 const run=++usersRenderRun;
 // تعداد زیر دکمه‌ها: همیشه مجموع کل، بدون تأثیر جستجو و فیلتر
 const tabCounts={all:profiles.length,customers:profiles.filter(u=>!!u.is_customer).length,staff:profiles.filter(u=>staffIds.has(u.id)&&u.role!=='admin').length};
 document.querySelectorAll('[data-user-list-mode]').forEach(b=>{b.dataset.count=tabCounts[b.dataset.userListMode];});
 const q=($('adminSearch')?.value||'').trim().toLowerCase();
 const chosenCategory=$('adminCategoryFilter')?.value||'';
 const list=profiles.filter(u=>{
  const segs=Array.isArray(u.customer_segments)?u.customer_segments:[];
  const base=userListFilter==='staff'?(staffIds.has(u.id)&&u.role!=='admin'):userListFilter==='customers'?!!u.is_customer:userListFilter==='all'?true:(!u.is_customer&&u.role==='user');
  const categoryMatch=(!activeSegments.size||[...activeSegments].some(code=>code==='ordinary'?(!u.is_customer&&u.role==='user'):segs.includes(code)))&&(!chosenCategory||segs.includes(chosenCategory));
  return base&&categoryMatch&&inDateRange(u)&&((u.full_name||'').toLowerCase().includes(q)||(u.phone||'').includes(q)||(u.email||'').toLowerCase().includes(q)||(u.id||'').toLowerCase().includes(q));
 });
 // On: highest to lowest. Off: lowest to highest.
 list.sort((a,b)=>{const diff=(Number(a.service_total)||0)-(Number(b.service_total)||0);return serviceTotalSortActive?-diff:diff;});
 // زمان راجستر روشن: آخرین (تازه‌ترین) ثبت‌نام اول؛ بدون تاریخ در آخر
 if(joinSortActive){
  const joinedTime=u=>{const time=Date.parse(u.created_at||'');return Number.isNaN(time)?-Infinity:time;};
  list.sort((a,b)=>{const x=joinedTime(a),y=joinedTime(b);return x===y?0:y>x?1:-1;});
 }
 if(!list.length){box.textContent=t('none');return;}
 const next=document.createDocumentFragment();
 for(const u of list){
  const row=document.createElement('div');row.className='admin-user-row';row.style.cursor='pointer';row.setAttribute('role','button');row.setAttribute('tabindex','0');
  row.addEventListener('click',e=>{if(e.target.closest('button,input,select,label,a'))return;openCustomerDetail(u);});
  row.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target===row){e.preventDefault();openCustomerDetail(u);}});
  const info=document.createElement('div');info.className='admin-user-info';
  const nameLine=document.createElement('div');nameLine.style.cssText='display:flex;flex-wrap:wrap;justify-content:flex-start;align-items:stretch;gap:8px;width:100%;';
  const name=document.createElement('strong');name.textContent=(u.customer_code==null?'—':String(u.customer_code))+' · '+(u.full_name||'—')+(u.service_count==null?'':' ('+new Intl.NumberFormat('fa-AF').format(u.service_count)+' ثبت)');name.style.cssText='display:block;min-width:0;flex:0 0 100%;';
  const serviceTotal=document.createElement('span');serviceTotal.textContent='مجموع: '+new Intl.NumberFormat('fa-AF',{maximumFractionDigits:2}).format(Number(u.service_total)||0);
  serviceTotal.style.cssText='display:inline-block;flex:0 0 auto;color:#d97706;font-size:13px;font-weight:800;white-space:nowrap;background:#fff7e8;border:1px solid #f5d7a6;border-radius:9px;padding:5px 8px;';
  nameLine.append(name,serviceTotal);
   if(u.role!=='admin'){
    const now=staffIds.has(u.id)?'staff':u.is_customer?'customer':'user';
    const type=document.createElement('button');type.type='button';
    const paint=v=>{const c=v==='staff'?'#111':v==='customer'?'#16834a':'#64748b';type.textContent=v==='staff'?'کارمند':v==='customer'?'مشتری':'کاربر';
     type.style.cssText='flex:0 0 auto;width:auto;min-width:54px;min-height:0;margin:0;padding:3px 8px;border:0;border-radius:8px;font:inherit;font-size:13px;font-weight:700;color:#fff;background:'+c+';';};
    paint(now);type.setAttribute('aria-label','تغییر نوع کاربر');
    type.addEventListener('click',async()=>{
     // ترتیب: کاربر ← مشتری ← کارمند ← کاربر
     const next=now==='user'?'customer':now==='customer'?'staff':'user';
     type.disabled=true;
     try{
      if(now==='staff'){
       // Ask only when a specific job role (with its permissions) would be removed.
       const {data,error}=await db.from('workshop_user_roles').select('role_id').eq('user_id',u.id);
       if(error)throw error;
       const custom=(data||[]).some(x=>roles.find(r=>r.id===x.role_id)?.code!=='staff');
       if(custom&&!confirm('نقش کاری این شخص حذف شود و به کاربر عادی تبدیل شود؟')){type.disabled=false;return;}
      }
      await setUserType(u,next);paint(next);msg('ذخیره شد.');
     }catch(e){msg('ذخیره ناموفق بود: '+e.message,true);}
     renderUsers();
    });
    nameLine.append(type);
   }
  const detail=document.createElement('small');detail.textContent='تلفن: '+(u.phone||'ثبت نشده')+' · '+(u.role==='admin'?t('baseAdmin'):t('baseUser'));
  const email=document.createElement('small');email.textContent='ایمیل: '+(u.email||'ثبت نشده');email.style.display='block';email.style.direction='ltr';email.style.textAlign='right';
  const meta=document.createElement('small');meta.className='admin-user-meta';meta.textContent='ثبت‌نام: '+(u.created_at?dayFormat(u.created_at,'fa-IR-u-ca-persian'):'—');
  // تاریخ ثبت‌نام در کادر سبز
  const dateBox=document.createElement('span');dateBox.textContent=meta.textContent;dateBox.dir='rtl';
  dateBox.style.cssText='display:inline-block;white-space:nowrap;unicode-bidi:isolate;color:#16834a;background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:3px 8px;font-weight:800;';
  meta.replaceChildren(dateBox);
  const joined=new Date(u.created_at||NaN);
  if(!Number.isNaN(joined.getTime())){
   const days=Math.max(0,Math.round((new Date().setHours(0,0,0,0)-new Date(joined).setHours(0,0,0,0))/86400000));
   const elapsed=document.createElement('span');
   elapsed.textContent=new Intl.NumberFormat('fa-AF').format(days)+' روز';
   elapsed.dir='rtl';
   meta.style.cssText='display:flex;direction:rtl;flex-wrap:wrap;align-items:center;gap:8px;';
   elapsed.style.cssText='display:inline-block;width:auto;white-space:nowrap;unicode-bidi:isolate;color:#dc2626;background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:3px 8px;font-weight:800;';
   meta.prepend(elapsed);
  }
  // آخرین مراجعه بر اساس ثبت ریکارد خدمات (کادر آبی) و مدت سپری‌شده از آن (سرخ کمرنگ)
  meta.style.cssText='display:flex;direction:rtl;flex-wrap:wrap;align-items:center;gap:8px;';
  const chip=(text,colors)=>{const el=document.createElement('span');el.textContent=text;el.dir='rtl';el.style.cssText='display:inline-block;white-space:nowrap;unicode-bidi:isolate;border-radius:8px;padding:3px 8px;font-weight:800;'+colors;return el;};
  const visitValue=customerLastVisits.get(String(u.id));
  const visit=new Date(visitValue||NaN);
  const hasVisit=!Number.isNaN(visit.getTime());
  meta.append(chip('آخرین مراجعه: '+(hasVisit?dayFormat(visitValue,'fa-IR-u-ca-persian'):(Number(u.service_count)>0?'نامشخص':'ثبت نشده')),'color:#1d4ed8;background:#eff6ff;border:1px solid #93c5fd;'));
  if(hasVisit){
   const visitDays=Math.max(0,Math.round((new Date().setHours(0,0,0,0)-new Date(visit).setHours(0,0,0,0))/86400000));
   meta.append(chip(new Intl.NumberFormat('fa-AF').format(visitDays)+' روز','color:#f87171;background:#fff7f7;border:1px solid #fecaca;'));
  }
  info.append(nameLine,detail,email,meta);
  row.append(info);next.append(row);
 }
 if(run===usersRenderRun)box.replaceChildren(next);
}
function followupDays(value){if(!value)return null;const d=new Date(value);if(Number.isNaN(d.getTime()))return null;return Math.max(0,Math.floor((Date.now()-d.getTime())/86400000));}
function followupDate(value){return value?customerDateTime(value):'ثبت نشده';}
function followupEscape(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function followupKind(u){if(u.service_count===null||u.service_count===undefined)return 'unknown';const count=Number(u.service_count)||0;const last=u.last_visit_at||null;const days=followupDays(last);if(count===0){const joined=followupDays(u.created_at);return joined!==null&&joined>=30?'potential':'other';}if(days===null)return 'unknown';return days>=30?'inactive':'active';}
function renderCustomerFollowups(){
 const host=$('adminFollowupList');if(!host)return;
 const q=($('adminFollowupSearch')?.value||'').trim().toLocaleLowerCase();
 const eligible=profiles.filter(u=>u.role!=='admin'&&!staffIds.has(u.id));
 const counts={potential:0,inactive:0,top:eligible.filter(u=>(Number(u.service_total)||0)>0).length,active:0};
 eligible.forEach(u=>{const k=followupKind(u);if(k in counts)counts[k]++;});
 const summary=$('adminFollowupSummary');if(summary){summary.replaceChildren();[['potential','مشتریان بالقوه'],['inactive','مشتریان غیرفعال'],['top','مشتریان برتر'],['active','مشتریان فعال']].forEach(([key,label])=>{const item=document.createElement('article');const small=document.createElement('span');small.textContent=label;const strong=document.createElement('strong');strong.textContent=new Intl.NumberFormat('fa-AF').format(counts[key]);item.append(small,strong);summary.append(item);});}
 let list=eligible.filter(u=>{if(followupFilter==='top')return (Number(u.service_total)||0)>0;return followupKind(u)===followupFilter;});
 if(q)list=list.filter(u=>[u.full_name,u.phone,u.email,u.customer_code,u.id].some(v=>String(v||'').toLocaleLowerCase().includes(q)));
 list.sort((a,b)=>followupFilter==='top'?(Number(b.service_total)||0)-(Number(a.service_total)||0):followupFilter==='potential'?followupDays(b.created_at)-followupDays(a.created_at):followupFilter==='inactive'?(followupDays(b.last_visit_at)||0)-(followupDays(a.last_visit_at)||0):followupDays(a.last_visit_at)-followupDays(b.last_visit_at));
 host.replaceChildren();
 if(!list.length){const empty=document.createElement('p');empty.textContent='در این دسته موردی پیدا نشد.';empty.style.cssText='padding:20px;text-align:center;color:#718096;background:#fff;border-radius:14px;';host.append(empty);return;}
 list.forEach(u=>{
  const card=document.createElement('article');card.style.cssText='background:#fff;border:1px solid #dfe7ef;border-radius:14px;padding:14px;margin:10px 0;';
  const head=document.createElement('div');head.style.cssText='display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;';
  const name=document.createElement('strong');name.textContent=(u.full_name||'نام ثبت نشده')+' · '+(u.phone||'شماره ثبت نشده');
  const amount=document.createElement('span');amount.textContent='مجموع خدمات: '+new Intl.NumberFormat('fa-AF').format(Number(u.service_total)||0);amount.style.cssText='color:#16834a;font-weight:800;';head.append(name,amount);card.append(head);
  const meta=document.createElement('p');meta.style.cssText='margin:9px 0;color:#586777;font-size:13px;line-height:1.9;';
  const joined=followupDays(u.created_at);const lastDays=followupDays(u.last_visit_at);
  meta.textContent='ثبت‌نام: '+followupDate(u.created_at)+(joined===null?'':' · عضویت: '+new Intl.NumberFormat('fa-AF').format(joined)+' روز')+' · آخرین مراجعه: '+followupDate(u.last_visit_at)+(lastDays===null?'':' · عدم مراجعه: '+new Intl.NumberFormat('fa-AF').format(lastDays)+' روز')+' · تعداد خدمات: '+new Intl.NumberFormat('fa-AF').format(Number(u.service_count)||0);
  card.append(meta);
  const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap;';
  const call=document.createElement('a');call.href=u.phone?'tel:'+String(u.phone).replace(/[^+\d]/g,''):'#';call.textContent='تماس';call.style.cssText='padding:8px 13px;border-radius:9px;background:#e8f3ff;color:#1762a2;text-decoration:none;font-weight:700;';
  const log=document.createElement('button');log.type='button';log.textContent='ثبت نتیجه تماس';log.style.cssText='padding:8px 13px;border:0;border-radius:9px;background:#16834a;color:#fff;font:inherit;font-weight:700;cursor:pointer;';
  const history=document.createElement('button');history.type='button';history.textContent='تاریخچه تماس';history.style.cssText='padding:8px 13px;border:1px solid #d7e0e8;border-radius:9px;background:#fff;color:#34495e;font:inherit;cursor:pointer;';
  log.addEventListener('click',()=>openFollowupForm(u,card));history.addEventListener('click',()=>loadFollowupHistory(u,card));actions.append(call,log,history);card.append(actions);host.append(card);
 });
}
function openFollowupForm(u,card){
 card.querySelector('.bost-followup-form')?.remove();const form=document.createElement('form');form.className='bost-followup-form';form.style.cssText='display:grid;gap:9px;margin-top:13px;padding:13px;background:#f7fafc;border-radius:12px;';
 const status=document.createElement('select');status.required=true;status.style.cssText='width:100%;padding:10px;border:1px solid #d7e0e8;border-radius:9px;font:inherit;';[['answered','تماس پاسخ داده شد'],['unanswered','پاسخ نداد'],['busy','مشغول بود'],['unavailable','شماره خاموش یا در دسترس نبود']].forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;status.append(o);});
 const outcome=document.createElement('select');outcome.required=true;outcome.style.cssText=status.style.cssText;[['interested','علاقه‌مند به خدمات'],['later','مراجعه در آینده'],['appointment','وقت مراجعه تعیین شد'],['declined','فعلاً تمایلی ندارد'],['no_conversation','صحبتی انجام نشد'],['other','سایر موارد']].forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;outcome.append(o);});
 const notes=document.createElement('textarea');notes.placeholder='توضیحات و نتیجه صحبت با مشتری';notes.rows=3;notes.maxLength=2000;notes.style.cssText='width:100%;box-sizing:border-box;padding:10px;border:1px solid #d7e0e8;border-radius:9px;font:inherit;';
 const next=document.createElement('input');next.type='date';next.setAttribute('aria-label','تاریخ پی‌گیری بعدی');next.style.cssText='width:100%;padding:10px;border:1px solid #d7e0e8;border-radius:9px;font:inherit;';
 const save=document.createElement('button');save.type='submit';save.textContent='ذخیره تماس';save.style.cssText='padding:11px;border:0;border-radius:9px;background:#16834a;color:#fff;font:inherit;font-weight:700;';
 form.append(status,outcome,notes,next,save);form.addEventListener('submit',async e=>{e.preventDefault();save.disabled=true;try{const payload={customer_id:u.id,contact_status:status.value,outcome:outcome.value,notes:notes.value.trim(),next_followup_at:next.value?new Date(next.value+'T12:00:00+04:30').toISOString():null,created_by:currentUserId};const {error}=await db.from('customer_followup_logs').insert(payload);if(error)throw error;msg('نتیجه تماس با موفقیت ثبت شد.');form.remove();await loadFollowupHistory(u,card);}catch(err){msg('ثبت تماس ناموفق بود: '+err.message,true);}finally{save.disabled=false;}});card.append(form);
}
async function loadFollowupHistory(u,card){
 let host=card.querySelector('.bost-followup-history');if(!host){host=document.createElement('div');host.className='bost-followup-history';host.style.cssText='margin-top:12px;padding:12px;background:#f8fafc;border-radius:10px;';card.append(host);}host.textContent='در حال بارگذاری تاریخچه تماس‌ها...';
 try{const {data,error}=await db.from('customer_followup_logs').select('contacted_at,contact_status,outcome,notes,next_followup_at,created_by').eq('customer_id',u.id).order('contacted_at',{ascending:false}).limit(30);if(error)throw error;host.replaceChildren();if(!data?.length){host.textContent='هنوز تماسی ثبت نشده است.';return;}data.forEach(r=>{const item=document.createElement('div');item.style.cssText='padding:9px 0;border-bottom:1px solid #e4eaf0;';const title=document.createElement('strong');title.textContent=followupDate(r.contacted_at)+' · '+({answered:'پاسخ داده شد',unanswered:'پاسخ نداد',busy:'مشغول بود',unavailable:'در دسترس نبود'}[r.contact_status]||r.contact_status)+' · '+({interested:'علاقه‌مند',later:'مراجعه در آینده',appointment:'وقت تعیین شد',declined:'تمایل ندارد',no_conversation:'صحبتی انجام نشد',other:'سایر'}[r.outcome]||r.outcome);item.append(title);if(r.notes){const p=document.createElement('p');p.textContent=r.notes;p.style.cssText='margin:5px 0;white-space:pre-wrap;';item.append(p);}if(r.next_followup_at){const p=document.createElement('small');p.textContent='پی‌گیری بعدی: '+followupDate(r.next_followup_at);item.append(p);}host.append(item);});}catch(err){host.textContent='خطا در دریافت تاریخچه: '+err.message;}
}
async function loadCustomerFollowups(){const status=$('adminFollowupStatus');if(status)status.textContent='در حال بارگذاری اطلاعات مشتریان و تماس‌ها...';try{await refreshAll();const {error}=await db.from('customer_followup_logs').select('id',{count:'exact',head:true});if(error)throw error;if(status)status.textContent=(serviceTotalsError?serviceTotalsError+' · ':'')+'آستانه دسته‌بندی: ۳۰ روز. آخرین مراجعه بر اساس آخرین سابقه خدمت ثبت‌شده محاسبه می‌شود.';renderCustomerFollowups();}catch(err){if(status)status.textContent='برای فعال‌سازی پی‌گیری، فایل supabase/customer-followups-setup.sql را در SQL Editor اجرا کنید. جزئیات: '+err.message;renderCustomerFollowups();}}
async function createCustomerCategory(e){
 e?.preventDefault();
 const input=$('adminNewCategoryName');const title=(input?.value||'').trim();
 if(!title){msg('نام دسته‌بندی را وارد کنید.',true);return false;}
 const code='category_'+Date.now().toString(36);
 try{
  const {error}=await db.rpc('owner_create_customer_category',{category_code:code,category_title:title});
  if(error)throw error;
  await loadCustomerCategories();
  renderSegmentFilters();
  renderUsers();
  // Keep the dropdown open after adding so the new category is immediately visible.
  const currentHost=$('adminCustomerSegments');
  const currentPanel=currentHost?.querySelector('.admin-category-dropdown-panel');
  const currentToggle=currentHost?.querySelector('.admin-category-dropdown-toggle');
  if(currentPanel)currentPanel.hidden=false;
  if(currentToggle)currentToggle.setAttribute('aria-expanded','true');
  msg('دسته‌بندی جدید اضافه شد.');
  return true;
 }catch(err){msg('افزودن دسته‌بندی ناموفق بود: '+err.message,true);return false;}
}
function renderRoles(){
 const box=$('adminRoles');if(!box)return;box.replaceChildren();
 roles.forEach(r=>{
  const row=document.createElement('div');row.className='admin-role-row';
  const info=document.createElement('div');info.innerHTML='<strong>'+esc(r.title)+'</strong><small>'+esc(r.code)+(r.is_system?' · system':'')+'</small>';
  const status=document.createElement('span');status.className='admin-role-status';status.textContent=r.is_active?'فعال':'غیرفعال';
  row.append(info,status);box.append(row);
 });
}
function renderPermissionRoleSelect(){
 const select=$('adminPermissionRole');if(!select)return;
 const old=select.value;select.replaceChildren();
 roles.filter(r=>r.code!=='owner'&&r.is_active).forEach(r=>{const o=document.createElement('option');o.value=r.id;o.textContent=r.title;select.append(o);});
 if([...select.options].some(o=>o.value===old))select.value=old;
 activeRoleId=select.value||'';
}
async function renderPermissions(){
 const box=$('adminPermissionList'),select=$('adminPermissionRole');if(!box||!select)return;
 activeRoleId=select.value;box.textContent=t('loading');
 if(!activeRoleId){box.textContent=t('noRole');return;}
 const {data,error}=await db.from('workshop_role_permissions').select('permission_id').eq('role_id',activeRoleId);
 if(error){box.textContent=t('failed')+error.message;return;}
 const granted=new Set((data||[]).map(x=>x.permission_id));
 box.replaceChildren();
 const groups={};permissions.forEach(p=>(groups[p.module]??=[]).push(p));
 Object.entries(groups).forEach(([module,items])=>{
  const group=document.createElement('fieldset');group.className='admin-permission-group';
  const legend=document.createElement('legend');legend.textContent=module;group.append(legend);
  items.forEach(p=>{
   const label=document.createElement('label');label.className='admin-permission-item';
   const input=document.createElement('input');input.type='checkbox';input.value=p.id;input.checked=granted.has(p.id);
   const span=document.createElement('span');span.textContent=p.title+' ('+p.code+')';
   label.append(input,span);group.append(label);
  });
  box.append(group);
 });
}
async function createRole(e){
 e.preventDefault();const f=new FormData(e.currentTarget);
 const code=String(f.get('code')||'').trim(),title=String(f.get('title')||'').trim(),description=String(f.get('description')||'').trim();
 if(!/^[a-z][a-z0-9_]{1,49}$/.test(code)||!title){msg('کد یا نام نقش معتبر نیست.',true);return;}
 const {error}=await db.from('workshop_roles').insert({code,title,description,is_system:false,created_by:currentUserId});
 if(error){msg(t('failed')+error.message,true);return;}
 e.currentTarget.reset();await refreshAll();msg(t('success'));
}
async function savePermissions(){
 if(!activeRoleId){msg(t('noRole'),true);return;}
 const ids=[...$('adminPermissionList').querySelectorAll('input[type=checkbox]:checked')].map(x=>x.value);
 const del=await db.from('workshop_role_permissions').delete().eq('role_id',activeRoleId);
 if(del.error){msg(t('failed')+del.error.message,true);return;}
 if(ids.length){
  const rows=ids.map(permission_id=>({role_id:activeRoleId,permission_id,granted_by:currentUserId}));
  const ins=await db.from('workshop_role_permissions').insert(rows);
  if(ins.error){msg(t('failed')+ins.error.message,true);return;}
 }
 msg(t('success'));
}

let wheelConfig=null;
const wheelPalette=['#e3484d','#f2a51a','#2ca476','#3f63df','#914ec4','#16a394','#e17c32','#4b8ba8'];
function wheelPrizeObject(prize,index){
 const p=prize&&typeof prize==='object'?{...prize}:{fa:String(prize??''),ps:'',en:''};
 p.chance=Math.max(1,Number(p.chance)||10);
 p.color=/^#[0-9a-f]{6}$/i.test(p.color||'')?p.color:wheelPalette[index%wheelPalette.length];
 return p;
}
function wheelPrizeName(prize){return typeof prize==='string'?prize:(prize?.[lang]||prize?.fa||prize?.en||prize?.ps||'');}
function wheelPercentages(prizes){
 const total=prizes.reduce((sum,p)=>sum+Math.max(1,Number(p.chance)||1),0)||1;
 return prizes.map(p=>(Math.max(1,Number(p.chance)||1)/total)*100);
}
function drawAdminWheelPreview(prizes){
 const canvas=$('adminWheelPreview');if(!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const c=canvas.width/2,r=c-8,n=prizes.length;ctx.clearRect(0,0,canvas.width,canvas.height);
 if(!n)return;
 const step=Math.PI*2/n;
 prizes.forEach((p,i)=>{
  const start=-Math.PI/2+i*step,end=start+step;
  ctx.beginPath();ctx.moveTo(c,c);ctx.arc(c,c,r,start,end);ctx.closePath();
  ctx.fillStyle=p.color||wheelPalette[i%wheelPalette.length];ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.stroke();
  ctx.save();ctx.translate(c,c);ctx.rotate(start+step/2);ctx.textAlign='right';ctx.textBaseline='middle';
  ctx.font=`bold ${Math.min(25,Math.max(13,220/n))}px Tahoma,Arial`;
  const hex=String(p.color||wheelPalette[i%wheelPalette.length]).replace('#','');
  const rr=parseInt(hex.slice(0,2),16)||0,gg=parseInt(hex.slice(2,4),16)||0,bb=parseInt(hex.slice(4,6),16)||0;
  const luminance=(0.2126*rr+0.7152*gg+0.0722*bb)/255;
  const darkText=luminance>0.58;
  ctx.fillStyle=darkText?'#111111':'#ffffff';ctx.strokeStyle=darkText?'rgba(255,255,255,.96)':'rgba(0,0,0,.88)';
  ctx.lineWidth=Math.max(3,Math.min(5,ctx.font.match(/\d+/)?.[0]*0.18||4));ctx.lineJoin='round';ctx.shadowColor='rgba(0,0,0,.28)';ctx.shadowBlur=2;
  let name=wheelPrizeName(p);while(ctx.measureText(name).width>r*.7&&name.length>4)name=name.slice(0,-2)+'…';
  ctx.strokeText(name,r-22,0);ctx.fillText(name,r-22,0);ctx.restore();
 });
 ctx.beginPath();ctx.arc(c,c,24,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#d8dee5';ctx.lineWidth=4;ctx.stroke();
 ctx.beginPath();ctx.arc(c,c,8,0,Math.PI*2);ctx.fillStyle='#334155';ctx.fill();
}
function updateWheelFormLanguage(){
 const form=$('adminWheelPrizeForm');if(!form)return;
 const input=form.querySelector('input[name="name"]'),button=form.querySelector('button[type="submit"]');
 if(input){input.placeholder=t('wheelPrizePlaceholder');input.setAttribute('aria-label',t('wheelPrize'));}
 if(button)button.textContent='＋ افزودن عنوان جدید';
}
function makeWheelPrizeRow(prize,index,box,allPrizes){
 const row=document.createElement('div');row.className='wheel-prize-row';row.dataset.originalIndex=String(index);
 const fa=document.createElement('input');fa.type='text';fa.maxLength=40;fa.value=prize.fa||'';fa.placeholder='نام به دری';fa.setAttribute('aria-label','نام به دری');
 const ps=document.createElement('input');ps.type='text';ps.maxLength=40;ps.value=prize.ps||'';ps.placeholder='نوم په پښتو';ps.setAttribute('aria-label','نوم په پښتو');
 const chance=document.createElement('input');chance.type='number';chance.min='1';chance.max='100000';chance.value=prize.chance;chance.className='wheel-chance';chance.setAttribute('aria-label','میزان شانس');
 const color=document.createElement('input');color.type='color';color.className='wheel-color';color.value=prize.color||wheelPalette[index%wheelPalette.length];color.setAttribute('aria-label','رنگ جایزه');
 const delWrap=document.createElement('div');delWrap.className='wheel-delete-wrap';
 const del=document.createElement('button');del.type='button';del.className='wheel-delete';del.textContent='×';del.setAttribute('aria-label','حذف عنوان');del.disabled=allPrizes.length<=2;
 const percent=document.createElement('strong');percent.className='wheel-percent';
 delWrap.append(del,percent);
 const update=()=>{const values=readWheelPrizeRows(),parts=wheelPercentages(values);box.querySelectorAll('.wheel-percent').forEach((el,i)=>el.textContent=(parts[i]||0).toFixed(1).replace(/\.0$/,'')+'٪');drawAdminWheelPreview(values);};
 [fa,ps,chance,color].forEach(el=>el.addEventListener('input',update));
 del.addEventListener('click',()=>{if(!confirm('این عنوان حذف شود؟'))return;row.remove();update();});
 row.append(delWrap,color,fa,ps,chance);box.append(row);
}
async function loadWheelAdmin(){
 const box=$('adminWheelPrizes');if(!box)return;box.textContent=t('loading');
 try{
  const {data,error}=await db.from('wheel_config').select('*').eq('id',true).single();
  if(error)throw error;if(!data)throw new Error('تنظیمات گردونه در پایگاه داده پیدا نشد.');
  wheelConfig=data;const prizes=(data.prizes||[]).map(wheelPrizeObject);box.replaceChildren();
  prizes.forEach((prize,index)=>makeWheelPrizeRow(prize,index,box,prizes));
  const percentages=wheelPercentages(prizes);box.querySelectorAll('.wheel-percent').forEach((el,i)=>el.textContent=percentages[i].toFixed(1).replace(/\.0$/,'')+'٪');
  $('wheelTitle').value=data['title_'+lang]||data.title||'گردونه شانس';
  $('wheelDescription').value=data['description_'+lang]||data.description||'گردونه را بچرخانید و جایزه بگیرید';
  $('wheelSpinLimit').value=data.spins_per_period??1;$('wheelMinPurchase').value=data.min_purchase_amount??0;$('wheelEnabled').checked=!!data.enabled;
  drawAdminWheelPreview(prizes);
 }catch(e){box.textContent='خطا در بارگذاری تنظیمات گردونه: '+(e.message||e)+' — فایل supabase/wheel-management.sql را بررسی کنید.';msg('بارگذاری تنظیمات گردونه ناموفق بود: '+e.message,true);}
}
function readWheelPrizeRows(){
 const box=$('adminWheelPrizes');
 return Array.from(box?.querySelectorAll('.wheel-prize-row')||[]).map(row=>{
  const fa=row.querySelector('input[aria-label="نام به دری"]'),ps=row.querySelector('input[aria-label="نوم په پښتو"]'),chance=row.querySelector('input[type=number]'),color=row.querySelector('input[type=color]');
  const oldIndex=Number(row.dataset.originalIndex),old=Number.isInteger(oldIndex)&&oldIndex>=0?(wheelConfig?.prizes||[])[oldIndex]||{}:{};
  return {...old,fa:fa?.value.trim()||'',ps:ps?.value.trim()||'',en:old.en||'',chance:Number(chance?.value),color:color?.value||'#f2a51a'};
 });
}
async function saveWheelPrizes(prizes){
 const {data,error}=await db.from('wheel_config').update({prizes,updated_at:new Date().toISOString(),updated_by:currentUserId}).eq('id',true).select('id,prizes').single();
 if(error)throw error;if(!data)throw new Error('هیچ ردیفی ذخیره نشد؛ مجوز مدیر را بررسی کنید.');
 wheelConfig={...wheelConfig,prizes:data.prizes};return data;
}
async function addWheelPrize(e){
 e.preventDefault();if(!wheelConfig){msg('ابتدا تنظیمات گردونه را بارگذاری کنید.',true);return;}
 const form=e.currentTarget,f=new FormData(form),fa=String(f.get('fa')||'').trim(),ps=String(f.get('ps')||'').trim(),chance=Number(f.get('chance')),color=String(f.get('color')||wheelPalette[wheelConfig.prizes.length%wheelPalette.length]);
 if(!fa&&!ps||!Number.isInteger(chance)||chance<1||chance>100000){msg('نام دری یا پشتو و میزان شانس معتبر وارد کنید.',true);return;}
 if(wheelConfig.prizes.length>=16){msg('حداکثر ۱۶ جایزه مجاز است.',true);return;}
 const prize={fa,ps,en:'',chance,color};const box=$('adminWheelPrizes');
 const all=[...readWheelPrizeRows(),prize];makeWheelPrizeRow(prize,-1,box,all);form.reset();
 const values=readWheelPrizeRows(),parts=wheelPercentages(values);box.querySelectorAll('.wheel-percent').forEach((el,i)=>el.textContent=parts[i].toFixed(1).replace(/\.0$/,'')+'٪');drawAdminWheelPreview(values);
 msg('عنوان اضافه شد؛ برای ثبت نهایی «ذخیره تنظیمات» را بزنید.');
}
async function saveWheelSettings(){
 const limit=Number($('wheelSpinLimit').value),minimum=Number($('wheelMinPurchase').value);
 if(!Number.isInteger(limit)||limit<0||limit>100){msg('تعداد دفعات باید بین صفر تا ۱۰۰ باشد.',true);return;}
 if(!Number.isFinite(minimum)||minimum<0){msg('حداقل مبلغ خرید معتبر نیست.',true);return;}
 const button=$('adminWheelSave');button.disabled=true;button.textContent='در حال ذخیره...';
 try{
  const prizes=readWheelPrizeRows();
  if(prizes.length<2)throw new Error('حداقل دو جایزه باید در گردونه باقی بماند.');
  if(prizes.length>16)throw new Error('حداکثر ۱۶ جایزه مجاز است.');
  for(const p of prizes){if((!p.fa&&!p.ps)||!Number.isInteger(p.chance)||p.chance<1||p.chance>100000)throw new Error('نام دری یا پشتو و میزان شانس همه عنوان‌ها را بررسی کنید.');}
  await saveWheelPrizes(prizes);
  const title=$('wheelTitle').value.trim()||'گردونه شانس',description=$('wheelDescription').value.trim();
  const payload={['title_'+lang]:title,['description_'+lang]:description,title,description,period:'daily',spins_per_period:limit,min_purchase_amount:minimum,enabled:$('wheelEnabled').checked,updated_at:new Date().toISOString(),updated_by:currentUserId};
  const {data,error}=await db.from('wheel_config').update(payload).eq('id',true).select('*').single();
  if(error)throw error;if(!data)throw new Error('هیچ ردیفی ذخیره نشد؛ مجوز مدیر را بررسی کنید.');
  wheelConfig={...wheelConfig,...data};
  const status=$('wheelAdminStatus');if(status)status.textContent='تنظیمات با موفقیت ذخیره شد.';
  msg('تنظیمات گردونه با موفقیت ذخیره شد.');
 }catch(e){msg('ذخیره تنظیمات ناموفق بود: '+e.message,true);}
 finally{button.disabled=false;button.textContent='ذخیره تنظیمات';}
}


let wheelWinnersCache=[];
function winnerPrizeLabel(prize){
 if(prize&&typeof prize==='object')return prize[lang]||prize.fa||prize.en||prize.ps||'';
 return String(prize??'');
}
function renderWheelWinners(){
 const box=$('wheelWinnersList');if(!box)return;
 const q=String($('wheelWinnerSearch')?.value||'').trim().toLocaleLowerCase();
 const rows=wheelWinnersCache.filter(row=>[row.full_name,row.phone,row.user_id,winnerPrizeLabel(row.prize)].some(v=>String(v||'').toLocaleLowerCase().includes(q)));
 box.replaceChildren();
 if(!rows.length){box.textContent=wheelWinnersCache.length?'موردی با این جست‌وجو پیدا نشد.':'هنوز برنده‌ای ثبت نشده است.';return;}
 rows.forEach((row,index)=>{
  const item=document.createElement('article');item.className='admin-user-row';
  item.style.cssText='display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;padding:12px;margin:8px 0;border:1px solid #e5e7eb;border-radius:12px';
  const content=document.createElement('div');
  content.style.cssText='display:grid;grid-template-columns:1fr;gap:5px;min-width:0';
  const serial=wheelWinnersCache.length-wheelWinnersCache.findIndex(saved=>String(saved.id)===String(row.id));
  const title=document.createElement('strong');title.textContent=`${serial}. ${row.full_name||'کاربر بدون نام ثبت‌شده'} — ${winnerPrizeLabel(row.prize)}`;
  const detail=document.createElement('small');detail.textContent=`${row.phone||'بدون شماره تلفن'} · ${new Date(row.created_at).toLocaleString(lang==='en'?'en-US':lang==='ps'?'ps-AF':'fa-IR')} · ${row.period_key||''}`;
  const del=document.createElement('button');
  del.type='button';del.className='outline';del.textContent='حذف';
  del.style.cssText='background:#dc2626;color:#fff;border:0;border-radius:8px;padding:9px 14px;min-width:58px;cursor:pointer;align-self:center';
  del.addEventListener('click',()=>deleteWheelWinner(row,del));
  content.append(title,detail);item.append(content,del);box.append(item);
 });
}

async function deleteWheelWinner(row,button){
 if(!row||row.id===undefined||row.id===null)return;
 if(!confirm(`آیا مطمئن هستید که سابقه برنده «${row.full_name||'بدون نام'}» حذف شود؟ این عمل برگشت‌پذیر نیست.`))return;
 const oldText=button.textContent;
 button.disabled=true;button.textContent='در حال حذف...';
 try{
  const {error}=await db.rpc('owner_delete_wheel_winner',{p_winner_id:row.id});
  if(error)throw error;
  wheelWinnersCache=wheelWinnersCache.filter(item=>String(item.id)!==String(row.id));
  const status=$('wheelWinnerStatus');
  if(status)status.textContent='سابقه موردنظر حذف شد.';
  renderWheelWinners();
 }catch(error){
  alert('حذف سابقه ناموفق بود: '+(error.message||error)+' — فایل supabase/wheel-winners-owner-delete.sql را در SQL Editor اجرا کنید.');
  button.disabled=false;button.textContent=oldText;
 }
}
async function loadWheelWinners(){
 const box=$('wheelWinnersList'),status=$('wheelWinnerStatus');if(!box)return;
 box.textContent=t('loading');if(status)status.textContent='';
 try{
  // The owner-only RPC joins wheel winners to both profiles and auth.users.
  // This also recovers names/phone numbers when profile fields are blank.
  const {data,error}=await db.rpc('owner_list_wheel_winners');
  if(error)throw error;
  wheelWinnersCache=(Array.isArray(data)?data:[]).map(row=>({
   ...row,
   full_name:String(row.full_name||'').trim(),
   phone:String(row.phone||'').trim()
  }));
  if(status)status.textContent=`${wheelWinnersCache.length} سابقه دریافت شد.`;
  renderWheelWinners();
 }catch(error){
  box.textContent='بارگذاری تاریخچه برندگان ناموفق بود: '+(error.message||error)+' — فایل supabase/wheel-winners-owner-list.sql را در SQL Editor اجرا کنید.';
  if(status)status.textContent='';
 }
}

let adminComplaintsCache=[];
function renderAdminComplaints(){
 const box=$('adminComplaintsList');if(!box)return;
 const from=$('complaintDateFrom')?.value||'',to=$('complaintDateTo')?.value||'',status=$('complaintStatusFilter')?.value||'all';
 const rows=adminComplaintsCache.filter(c=>{
  const day=String(c.created_at||'').slice(0,10);
  return (!from||day>=from)&&(!to||day<=to)&&(status==='all'||c.status===status);
 });
 if(!rows.length){box.innerHTML='<p class="complaint-empty">برای این فیلتر شکایتی پیدا نشد.</p>';return;}
 box.innerHTML=rows.map(c=>`<article class="admin-complaint-item">
  <div class="admin-complaint-head"><strong>${esc(c.title)}</strong><span class="complaint-status ${c.status==='reviewed'?'is-sent':''}">${c.status==='reviewed'?'بررسی‌شده':c.status==='submitted'?'جدید':'پیش‌نویس'}</span></div>
  <p>${esc(c.description)}</p>
  <div class="admin-complaint-user"><div><span class="admin-complaint-user-icon">👤</span><span><small>${t('complaintUser')}</small><strong>${esc(c.profile?.full_name||t('complaintNoName'))}</strong></span></div><div><span class="admin-complaint-user-icon">📞</span><span><small>${t('complaintPhone')}</small><strong dir="ltr">${esc(c.profile?.phone||t('complaintNoPhone'))}</strong></span></div></div>
  <small>تاریخ ثبت: ${new Date(c.created_at).toLocaleString()} </small>
  ${c.status!=='reviewed'?`<button type="button" class="primary" data-complaint-reviewed="${esc(c.id)}">علامت‌گذاری به‌عنوان بررسی‌شده</button>`:''}
 </article>`).join('');
}
async function loadAdminComplaints(){
 const box=$('adminComplaintsList'),status=$('adminComplaintsStatus');
 if(box)box.textContent='در حال بارگذاری شکایات...';
 try{
  const {data,error}=await db.from('workshop_complaints').select('id,user_id,title,description,status,created_at,submitted_at').order('created_at',{ascending:false}).limit(1000);
  if(error)throw error;
  const userIds=[...new Set((data||[]).map(c=>c.user_id).filter(Boolean))];
  let profileMap=new Map();
  if(userIds.length){
   const profilesResult=await db.from('profiles').select('id,full_name,phone').in('id',userIds);
   if(profilesResult.error)console.warn('Complaint profile lookup failed:',profilesResult.error.message);
   else profileMap=new Map((profilesResult.data||[]).map(p=>[p.id,p]));
  }
  adminComplaintsCache=(data||[]).map(c=>({...c,profile:profileMap.get(c.user_id)||null}));
  if(status)status.textContent=`${adminComplaintsCache.length} شکایت دریافت شد.`;
  renderAdminComplaints();
 }catch(error){
  if(box)box.textContent='بارگذاری شکایات ناموفق بود: '+(error.message||error)+' — فایل supabase/complaints.sql را در SQL Editor اجرا کنید.';
  if(status)status.textContent='';
 }
}
async function markComplaintReviewed(id){
 try{
  const {error}=await db.from('workshop_complaints').update({status:'reviewed',updated_at:new Date().toISOString()}).eq('id',id);
  if(error)throw error;
  msg('وضعیت شکایت به بررسی‌شده تغییر کرد.');
  await loadAdminComplaints();
 }catch(error){msg('تغییر وضعیت شکایت ناموفق بود: '+(error.message||error),true);}
}

function bind(){
 document.querySelectorAll('[data-admin-tab]').forEach(b=>b.addEventListener('click',()=>{setTab(b.dataset.adminTab);if(b.dataset.adminTab==='wheel'){loadWheelAdmin();loadWheelWinners();}if(b.dataset.adminTab==='complaints')loadAdminComplaints();}));
 document.querySelectorAll('[data-admin-open]').forEach(b=>b.addEventListener('click',()=>openAdminModule(b.dataset.adminOpen)));
 $('adminModulesBack')?.addEventListener('click',()=>setTab('modules'));
 $('adminRefresh')?.addEventListener('click',refreshAll);
 $('adminFollowupSearch')?.addEventListener('input',renderCustomerFollowups);
 document.querySelectorAll('[data-followup-filter]').forEach(b=>b.addEventListener('click',()=>{followupFilter=b.dataset.followupFilter;document.querySelectorAll('[data-followup-filter]').forEach(x=>x.classList.toggle('active',x===b));renderCustomerFollowups();}));
 setupAdminSearchSuggestions();
 $('adminSearch')?.addEventListener('input',renderUsers);
 $('adminCategoryFilter')?.addEventListener('change',renderUsers);
 $('adminJoinSort')?.addEventListener('click',()=>{
  joinSortActive=!joinSortActive;
  updateJoinSortButton();
  renderUsers();
 });
 $('adminServiceTotalSort')?.addEventListener('click',()=>{
  // اگر زمان راجستر روشن باشد، خاموش می‌شود تا مرتب‌سازی مبلغ دیده شود
  joinSortActive=false;
  serviceTotalSortActive=!serviceTotalSortActive;
  updateServiceTotalSortButton();
  renderUsers();
 });
 updateServiceTotalSortButton();
 document.querySelectorAll('[data-user-list-mode]').forEach(b=>b.addEventListener('click',()=>{
  userListFilter=b.dataset.userListMode;
  document.querySelectorAll('[data-user-list-mode]').forEach(x=>x.classList.toggle('active',x===b));
  renderUsers();
 }));
   for(const id of ['adminFromDate','adminToDate'])$(id)?.addEventListener('change',()=>{
   const input=$(id),shown=input.parentNode.querySelector('.sh-date-display');
   if(shown)shown.value=input.value?dayFormat(input.value+'T12:00:00Z','fa-IR-u-ca-persian'):'';
   renderUsers();
  });
  $('adminClearDates')?.addEventListener('click',()=>{clearDateFilter();renderUsers();});
  document.querySelector('[data-user-list-mode="all"]')?.addEventListener('click',()=>{clearDateFilter();renderUsers();});
$('adminRoleForm')?.addEventListener('submit',createRole);
 $('adminPermissionRole')?.addEventListener('change',renderPermissions);
 $('adminSavePermissions')?.addEventListener('click',savePermissions);
 $('adminWheelPrizeForm')?.addEventListener('submit',addWheelPrize);updateWheelFormLanguage();
 $('adminWheelSave')?.addEventListener('click',saveWheelSettings);
 $('wheelWinnerRefresh')?.addEventListener('click',loadWheelWinners);
 $('wheelWinnerSearch')?.addEventListener('input',renderWheelWinners);
  $('complaintAdminRefresh')?.addEventListener('click',loadAdminComplaints);
  ['complaintDateFrom','complaintDateTo','complaintStatusFilter'].forEach(id=>$(id)?.addEventListener('change',renderAdminComplaints));
  $('adminComplaintsList')?.addEventListener('click',e=>{const b=e.target.closest('[data-complaint-reviewed]');if(b)markComplaintReviewed(b.dataset.complaintReviewed);});
 document.addEventListener('bost-language-change',e=>{if(e.detail?.language&&words[e.detail.language]){lang=e.detail.language;updateWheelFormLanguage();updateServiceTotalSortButton();if(wheelConfig)loadWheelAdmin();if(wheelWinnersCache.length)renderWheelWinners();}});
}
async function startAdmin(userId){
 if(!userId)return;
 currentUserId=userId;
 if(!initialized){bind();initialized=true;}
 const panel=$('adminPanel');
 if(panel){panel.hidden=false;panel.classList.add('open');}
 const menuItem=document.querySelector('[data-action="admin"]');
 if(menuItem)menuItem.hidden=false;
 // برگشت از صفحه «افزودن کاربر جدید» مستقیم صفحه کاربران را باز می‌کند
 setTab(new URLSearchParams(location.search).get('module')==='users'?'users':'modules');
 await refreshAll();
}
window.addEventListener('bost-owner-ready',e=>startAdmin(e.detail?.userId));
async function bootStandaloneAdmin(){
 if(!$('adminPanel'))return;
 const status=$('adminAccessStatus');
 try{
  if(status)status.textContent='در حال بررسی دسترسی مدیر...';
  const {data:{session},error:sessionError}=await db.auth.getSession();
  if(sessionError)throw sessionError;
  if(!session){if(status)status.textContent='برای دیدن پنل، ابتدا از صفحه اصلی وارد حساب مدیر شوید.';return;}
  const {data:profile,error:profileError}=await db.from('profiles').select('role').eq('id',session.user.id).maybeSingle();
  if(profileError)throw profileError;
  if(profile?.role!=='admin')throw new Error('این حساب دسترسی مدیر ندارد.');
  await verifyOwner();
  if(status)status.textContent='';
  await startAdmin(session.user.id);
 }catch(error){
  if(status)status.textContent='دسترسی مجاز نیست: '+(error.message||error);
  const panel=$('adminPanel');if(panel)panel.hidden=true;
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootStandaloneAdmin,{once:true});
else bootStandaloneAdmin();
})();