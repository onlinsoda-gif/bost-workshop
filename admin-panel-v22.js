(()=>{
'use strict';
const cfg={url:window.BOST_SUPABASE_URL,key:window.BOST_SUPABASE_ANON_KEY};
if(!cfg.url||!cfg.key||!window.supabase?.createClient)return;
const db=window.supabase.createClient(cfg.url,cfg.key);
const $=id=>document.getElementById(id);
const words={
fa:{dashboard:'داشبورد',usersTab:'کاربران و کارمندان',rolesTab:'نقش‌ها',permsTab:'سطح دسترسی',auditTab:'تاریخچه فعالیت',users:'کاربران',roles:'نقش‌ها',permissions:'مجوزها',welcome:'خوش آمدید، مدیر اصلی',intro:'از این بخش حساب‌های ثبت‌شده را به نقش‌های کاری وصل کنید و مجوز هر نقش را تنظیم نمایید.',search:'جست‌وجوی نام یا شماره تلفن',loading:'در حال بارگذاری...',none:'موردی پیدا نشد.',save:'ذخیره',assign:'ثبت نقش',remove:'بدون نقش',createRole:'ایجاد نقش',roleCode:'کد انگلیسی، مانند store_manager',roleTitle:'نام نقش، مانند مسئول گدام',roleDescription:'توضیح کوتاه',existingRoles:'نقش‌های موجود',selectRole:'انتخاب نقش',savePerms:'ذخیره مجوزها',noRole:'لطفاً ابتدا یک نقش انتخاب کنید.',success:'تغییرات با موفقیت ذخیره شد.',failed:'خطا: ',staffNotice:'حساب کارمند باید ابتدا از طریق ثبت‌نام سایت ساخته شده باشد.',baseAdmin:'مدیر سایت',baseUser:'کاربر',ownerRole:'مدیر اصلی (قابل واگذاری نیست)',noAudit:'هنوز فعالیتی ثبت نشده است.',refresh:'تازه‌سازی',wheelPrize:'نام جایزه',wheelPrizePlaceholder:'نام جایزه را وارد کنید',wheelSave:'ذخیره ویرایش',wheelDelete:'حذف',wheelAdd:'＋ افزودن جایزه',wheelSaving:'در حال ذخیره...',wheelAdding:'در حال ثبت...',wheelRequired:'نام جایزه را وارد کنید.',wheelPrizeNumber:'جایزه',complaintUser:'نام کاربر',complaintPhone:'شماره تلفن',complaintNoName:'ثبت نشده',complaintNoPhone:'ثبت نشده' },
ps:{dashboard:'کورپاڼه',usersTab:'کارنان او کارکوونکي',rolesTab:'رولونه',permsTab:'د لاسرسي کچه',auditTab:'د فعالیتونو تاریخچه',users:'کارنان',roles:'رولونه',permissions:'اجازې',welcome:'ښه راغلاست، اصلي مدیر',intro:'ثبت شوي حسابونه کاري رولونو ته وتړئ او د هر رول اجازې تنظیم کړئ.',search:'د نوم یا ټیلیفون له مخې لټون',loading:'بارېږي...',none:'څه ونه موندل شول.',save:'خوندي کول',assign:'رول ثبتول',remove:'بې رول',createRole:'نوی رول جوړول',roleCode:'انګلیسي کوډ',roleTitle:'د رول نوم',roleDescription:'لنډ تشریح',existingRoles:'شته رولونه',selectRole:'رول وټاکئ',savePerms:'اجازې خوندي کړئ',noRole:'لومړی رول وټاکئ.',success:'بدلونونه خوندي شول.',failed:'تېروتنه: ',staffNotice:'کارکوونکی باید لومړی د وېبپاڼې له لارې حساب جوړ کړي.',baseAdmin:'د وېبپاڼې مدیر',baseUser:'کارن',ownerRole:'اصلي مالک (نه سپارل کېږي)',noAudit:'تر اوسه فعالیت نشته.',refresh:'تازه کول',wheelPrize:'د جایزې نوم',wheelPrizePlaceholder:'د جایزې نوم ولیکئ',wheelSave:'بدلونونه خوندي کړئ',wheelDelete:'ړنګول',wheelAdd:'＋ جایزه زیاتول',wheelSaving:'خوندي کېږي...',wheelAdding:'ثبت کېږي...',wheelRequired:'د جایزې نوم ولیکئ.',wheelPrizeNumber:'جایزه',complaintUser:'د کارن نوم',complaintPhone:'د ټیلیفون شمېره',complaintNoName:'نه دی ثبت شوی',complaintNoPhone:'نه دی ثبت شوی' },
en:{dashboard:'Dashboard',usersTab:'Users & staff',rolesTab:'Roles',permsTab:'Permissions',auditTab:'Activity log',users:'Users',roles:'Roles',permissions:'Permissions',welcome:'Welcome, owner',intro:'Assign registered accounts to staff roles and configure each role permissions.',search:'Search name or phone',loading:'Loading...',none:'No records found.',save:'Save',assign:'Assign role',remove:'No role',createRole:'Create role',roleCode:'Code, e.g. store_manager',roleTitle:'Role title',roleDescription:'Short description',existingRoles:'Existing roles',selectRole:'Select role',savePerms:'Save permissions',noRole:'Select a role first.',success:'Changes saved successfully.',failed:'Error: ',staffNotice:'A staff account must first be registered through the website.',baseAdmin:'Site admin',baseUser:'User',ownerRole:'Owner (cannot be assigned)',noAudit:'No activity recorded yet.',refresh:'Refresh',wheelPrize:'Prize name',wheelPrizePlaceholder:'Enter prize name',wheelSave:'Save changes',wheelDelete:'Delete',wheelAdd:'＋ Add prize',wheelSaving:'Saving...',wheelAdding:'Adding...',wheelRequired:'Enter a prize name.',wheelPrizeNumber:'Prize',complaintUser:'User name',complaintPhone:'Phone number',complaintNoName:'Not provided',complaintNoPhone:'Not provided' }
};
let lang=localStorage.getItem('bostPreferredLanguage')||'fa';
const t=k=>(words[lang]||words.fa)[k]||words.fa[k]||k;
let currentUserId='',profiles=[],roles=[],permissions=[],activeRoleId='';
let initialized=false;
function msg(s,bad=false){const el=$('adminMessage');if(el){el.textContent=s;el.className='admin-message '+(bad?'is-error':'is-ok');}}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function setTab(name){
 document.querySelectorAll('[data-admin-tab]').forEach(b=>b.classList.toggle('active',b.dataset.adminTab===name));
 ['dashboard','directory','users','roles','permissions','audit','services','wheel','complaints'].forEach(k=>{const el=$('admin'+(k==='dashboard'?'Dashboard':k==='directory'?'DirectoryView':k==='users'?'UsersView':k==='roles'?'RolesView':k==='permissions'?'PermissionsView':k==='services'?'ServicesView':k==='wheel'?'WheelView':k==='complaints'?'ComplaintsView':'AuditView'));if(el)el.hidden=k!==name;});
 const home=$('adminModulesHome'),back=$('adminModulesBack');
 if(home)home.hidden=name!=='modules';
 if(back)back.hidden=name==='modules';
 const tabs=document.querySelector('.admin-tabs');if(tabs)tabs.hidden=true;
}
function openAdminModule(name){
 const available=['users','roles','permissions','audit','services','wheel','complaints'];
 if(name==='notifications'){window.location.href='admin-notifications.html';return;}
 if(available.includes(name)){setTab(name);if(name==='audit')loadAudit();if(name==='wheel'){loadWheelAdmin();loadWheelWinners();}if(name==='complaints')loadAdminComplaints();return;}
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
   db.from('profiles').select('id,phone,full_name,role,created_at').order('created_at',{ascending:false}).limit(500),
   db.from('workshop_roles').select('id,code,title,description,is_system,is_active').order('created_at'),
   db.from('workshop_permissions').select('id,code,module,action,title').order('module').order('code')
  ]);
  if(p.error)throw p.error;if(r.error)throw r.error;if(per.error)throw per.error;
  profiles=p.data||[];roles=r.data||[];permissions=per.data||[];
  $('adminStatUsers').textContent=profiles.length;
  $('adminStatRoles').textContent=roles.length;
  $('adminStatPermissions').textContent=permissions.length;
  renderUsers();renderRoles();renderPermissionRoleSelect();renderPermissions();
  msg(t('success'));
 }catch(e){msg(t('failed')+(e.message||e),true);}
}
function renderUsers(){
 const box=$('adminUsers');if(!box)return;
 const q=($('adminSearch')?.value||'').trim().toLowerCase();
 const list=profiles.filter(u=>(u.full_name||'').toLowerCase().includes(q)||(u.phone||'').includes(q));
 if(!list.length){box.textContent=t('none');return;}
 box.replaceChildren();
 Promise.all(list.map(async u=>{
  const {data}=await db.from('workshop_user_roles').select('role_id').eq('user_id',u.id);
  const assigned=(data||[]).map(x=>x.role_id);
  const row=document.createElement('div');row.className='admin-user-row';
  const info=document.createElement('div');info.className='admin-user-info';
  const name=document.createElement('strong');name.textContent=u.full_name||'—';
  const detail=document.createElement('small');detail.textContent=(u.phone||'—')+' · '+(u.role==='admin'?t('baseAdmin'):t('baseUser'));
  info.append(name,detail);
  const controls=document.createElement('div');controls.className='admin-user-controls';
  const select=document.createElement('select');select.setAttribute('aria-label',t('assign'));
  const no=document.createElement('option');no.value='';no.textContent=t('remove');select.append(no);
  roles.filter(r=>r.code!=='owner'&&r.is_active).forEach(r=>{const o=document.createElement('option');o.value=r.id;o.textContent=r.title;select.append(o);});
  select.value=assigned[0]||'';
  const save=document.createElement('button');save.type='button';save.className='outline';save.textContent=t('assign');
  save.addEventListener('click',async()=>{
   save.disabled=true;
   try{
    const del=await db.from('workshop_user_roles').delete().eq('user_id',u.id);if(del.error)throw del.error;
    if(select.value){const ins=await db.from('workshop_user_roles').insert({user_id:u.id,role_id:select.value,assigned_by:currentUserId});if(ins.error)throw ins.error;}
    msg(t('success'));save.disabled=false;
   }catch(e){save.disabled=false;msg(t('failed')+e.message,true);}
  });
  controls.append(select,save);row.append(info,controls);box.append(row);
 }));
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
function updateWheelFormLanguage(){
 const form=$('adminWheelPrizeForm');if(!form)return;
 const input=form.querySelector('input[name="name"]'),button=form.querySelector('button[type="submit"]');
 if(input){input.placeholder=t('wheelPrizePlaceholder');input.setAttribute('aria-label',t('wheelPrize'));}
 if(button)button.textContent=t('wheelAdd');
}

async function loadWheelAdmin(){
 const box=$('adminWheelPrizes');if(!box)return;box.textContent=t('loading');
 try{
  const {data,error}=await db.from('wheel_config').select('*').eq('id',true).single();
  if(error)throw error;if(!data)throw new Error('تنظیمات گردونه در پایگاه داده پیدا نشد.');
  wheelConfig=data;box.replaceChildren();
  (data.prizes||[]).forEach((prize,index)=>{
   const row=document.createElement('div');row.className='admin-user-row';row.style.cssText='display:grid;grid-template-columns:1fr;gap:8px;padding:12px 0;border-bottom:1px solid #e5e7eb';
   const heading=document.createElement('strong');heading.textContent=`${t('wheelPrizeNumber')} ${index+1}`;row.append(heading);
   const input=document.createElement('input');input.type='text';input.maxLength=40;
   input.value=typeof prize==='string'?prize:(prize?.[lang]||'');
   input.placeholder=t('wheelPrizePlaceholder');input.setAttribute('aria-label',t('wheelPrize'));row.append(input);
   const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
   const save=document.createElement('button');save.type='button';save.className='primary';save.textContent=t('wheelSave');
   save.addEventListener('click',async()=>{
    const value=input.value.trim();
    if(!value){msg(t('wheelRequired'),true);return;}
    const updated=prize&&typeof prize==='object'?{...prize}:{fa:'',ps:'',en:''};
    updated[lang]=value;
    const next=[...(wheelConfig.prizes||[])];next[index]=updated;save.disabled=true;save.textContent=t('wheelSaving');
    try{await saveWheelPrizes(next);msg('جایزه با موفقیت ویرایش و ثبت شد.');await loadWheelAdmin();}
    catch(err){msg('ذخیره جایزه انجام نشد: '+err.message,true);save.disabled=false;save.textContent=t('wheelSave');}
   });
   const del=document.createElement('button');del.type='button';del.className='outline';del.textContent=t('wheelDelete');del.disabled=(data.prizes||[]).length<=2;
   del.addEventListener('click',async()=>{
    if(!confirm('این جایزه حذف شود؟'))return;
    const next=[...(wheelConfig.prizes||[])];next.splice(index,1);del.disabled=true;
    try{await saveWheelPrizes(next);await loadWheelAdmin();msg('جایزه حذف شد.');}
    catch(err){msg('حذف جایزه انجام نشد: '+err.message,true);del.disabled=false;}
   });
   actions.append(save,del);row.append(actions);box.append(row);
  });
  $('wheelPeriod').value=data.period||'daily';$('wheelSpinLimit').value=data.spins_per_period??1;$('wheelEnabled').checked=!!data.enabled;
 }catch(e){box.textContent='خطا در بارگذاری تنظیمات گردونه: '+(e.message||e)+' — فایل supabase/wheel-management.sql و دسترسی مدیر را بررسی کنید.';msg('بارگذاری تنظیمات گردونه ناموفق بود: '+e.message,true);}
}
async function saveWheelPrizes(prizes){
 const {data,error}=await db.from('wheel_config').update({prizes,updated_at:new Date().toISOString(),updated_by:currentUserId}).eq('id',true).select('id,prizes').single();
 if(error)throw error;if(!data)throw new Error('هیچ ردیفی ذخیره نشد؛ مجوز مدیر یا وجود ردیف تنظیمات را بررسی کنید.');
 wheelConfig={...wheelConfig,prizes:data.prizes};return data;
}
async function addWheelPrize(e){
 e.preventDefault();if(!wheelConfig){msg('ابتدا تنظیمات گردونه را بارگذاری کنید.',true);return;}
 const form=e.currentTarget,f=new FormData(form);
 const prize={fa:'',ps:'',en:''};prize[lang]=String(f.get('name')||'').trim();
 if(!prize[lang]){msg(t('wheelRequired'),true);return;}
 if(wheelConfig.prizes.length>=16){msg('حداکثر ۱۶ جایزه مجاز است.',true);return;}
 const submit=form.querySelector('button[type="submit"]');if(submit){submit.disabled=true;submit.textContent=t('wheelAdding');}
 try{await saveWheelPrizes([...(wheelConfig.prizes||[]),prize]);form.reset();await loadWheelAdmin();msg('جایزه جدید با موفقیت ثبت شد و در فهرست نمایش داده می‌شود.');}
 catch(err){msg('ثبت جایزه انجام نشد: '+err.message,true);}
 finally{if(submit){submit.disabled=false;submit.textContent=t('wheelAdd');}}
}
async function saveWheelSettings(){
 const limit=Number($('wheelSpinLimit').value);if(!Number.isInteger(limit)||limit<0||limit>100){msg('تعداد دفعات باید بین صفر تا ۱۰۰ باشد.',true);return;}
 const button=$('adminWheelSave');button.disabled=true;button.textContent='در حال ذخیره...';
 try{
  const {data,error}=await db.from('wheel_config').update({period:$('wheelPeriod').value,spins_per_period:limit,enabled:$('wheelEnabled').checked,updated_at:new Date().toISOString(),updated_by:currentUserId}).eq('id',true).select('id,period,spins_per_period,enabled').single();
  if(error)throw error;if(!data)throw new Error('هیچ ردیفی ذخیره نشد؛ مجوز مدیر را بررسی کنید.');
  wheelConfig={...wheelConfig,...data};msg('تنظیمات گردونه با موفقیت ذخیره شد.');
 }catch(e){msg('ذخیره تنظیمات ناموفق بود: '+e.message,true);}
 finally{button.disabled=false;button.textContent='ذخیره تنظیمات گردونه';}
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
  item.style.cssText='display:grid;grid-template-columns:1fr;gap:5px;padding:12px;margin:8px 0;border:1px solid #e5e7eb;border-radius:12px';
  const title=document.createElement('strong');title.textContent=`${index+1}. ${row.full_name||'کاربر بدون نام ثبت‌شده'} — ${winnerPrizeLabel(row.prize)}`;
  const detail=document.createElement('small');detail.textContent=`${row.phone||'بدون شماره تلفن'} · ${new Date(row.created_at).toLocaleString(lang==='en'?'en-US':lang==='ps'?'ps-AF':'fa-IR')} · ${row.period_key||''}`;
  item.append(title,detail);box.append(item);
 });
}
async function loadWheelWinners(){
 const box=$('wheelWinnersList'),status=$('wheelWinnerStatus');if(!box)return;
 box.textContent=t('loading');if(status)status.textContent='';
 try{
  const {data,error}=await db.from('wheel_winners').select('id,user_id,prize,period_key,spins_used,created_at').order('created_at',{ascending:false}).limit(500);
  if(error)throw error;
  const rows=data||[],ids=[...new Set(rows.map(r=>r.user_id).filter(Boolean))];
  let profileMap=new Map();
  if(ids.length){
   const profilesResult=await db.from('profiles').select('id,full_name,phone').in('id',ids);
   if(profilesResult.error)throw profilesResult.error;
   profileMap=new Map((profilesResult.data||[]).map(p=>[p.id,p]));
  }
  wheelWinnersCache=rows.map(r=>({...r,...(profileMap.get(r.user_id)||{})}));
  if(status)status.textContent=`${wheelWinnersCache.length} سابقه دریافت شد.`;
  renderWheelWinners();
 }catch(error){
  box.textContent='بارگذاری تاریخچه برندگان ناموفق بود: '+(error.message||error)+' — فایل supabase/wheel-management.sql را در SQL Editor اجرا کنید.';
  if(status)status.textContent='';
 }
}

async function loadAudit(){
 const box=$('adminAudit');box.textContent=t('loading');
 const {data,error}=await db.from('workshop_audit_logs').select('id,actor_id,action,module,target_type,target_id,created_at').order('created_at',{ascending:false}).limit(100);
 if(error){box.textContent=t('failed')+error.message;return;}
 if(!data?.length){box.textContent=t('noAudit');return;}
 box.replaceChildren();data.forEach(a=>{
  const row=document.createElement('div');row.className='admin-audit-row';
  const strong=document.createElement('strong');strong.textContent=a.action+' · '+a.module;
  const small=document.createElement('small');small.textContent=new Date(a.created_at).toLocaleString()+' · '+(a.actor_id||'');
  row.append(strong,small);box.append(row);
 });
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

let directoryMode='all';
let directoryProfiles=[];
function openUserDirectory(mode){
 directoryMode=mode==='customers'?'customers':'all';
 const title=$('adminDirectoryTitle'),description=$('adminDirectoryDescription'),search=$('adminDirectorySearch');
 if(title)title.textContent=directoryMode==='customers'?'مشتریان':'همه کاربران';
 if(description)description.textContent=directoryMode==='customers'
  ?'فهرست حساب‌های مشتریان ثبت‌نام‌شده همراه نام و شماره تلفن.'
  :'فهرست تمام حساب‌های ثبت‌نام‌شده همراه نام و شماره تلفن.';
 if(search)search.value='';
 setTab('directory');
 loadUserDirectory();
}
async function loadUserDirectory(){
 const box=$('adminDirectoryList'),status=$('adminDirectoryStatus');
 if(box)box.replaceChildren();
 if(status)status.textContent='در حال بارگذاری کاربران...';
 try{
  await verifyOwner();
  const all=[];
  const pageSize=1000;
  for(let from=0;;from+=pageSize){
   const {data,error}=await db.from('profiles')
    .select('id,full_name,phone,role,created_at')
    .order('created_at',{ascending:false})
    .range(from,from+pageSize-1);
   if(error)throw error;
   all.push(...(data||[]));
   if(!data||data.length<pageSize)break;
  }
  directoryProfiles=directoryMode==='customers'?all.filter(p=>p.role==='user'):all;
  renderUserDirectory();
 }catch(error){
  if(status)status.textContent='بارگذاری فهرست ناموفق بود: '+(error.message||error);
 }
}
function renderUserDirectory(){
 const box=$('adminDirectoryList'),status=$('adminDirectoryStatus');
 if(!box)return;
 const q=($('adminDirectorySearch')?.value||'').trim().toLowerCase();
 const list=directoryProfiles.filter(p=>(p.full_name||'').toLowerCase().includes(q)||(p.phone||'').toLowerCase().includes(q));
 box.replaceChildren();
 if(status)status.textContent=`${list.length} نفر نمایش داده می‌شود.`;
 if(!list.length){box.textContent='کاربری پیدا نشد.';return;}
 const fragment=document.createDocumentFragment();
 list.forEach((p,index)=>{
  const row=document.createElement('article');row.className='admin-directory-row';
  const number=document.createElement('span');number.className='admin-directory-number';number.textContent=String(index+1);
  const info=document.createElement('div');info.className='admin-directory-info';
  const name=document.createElement('strong');name.textContent=p.full_name||'نام ثبت نشده';
  const phone=document.createElement('a');phone.className='admin-directory-phone';phone.dir='ltr';phone.textContent=p.phone||'شماره ثبت نشده';
  if(p.phone)phone.href='tel:'+String(p.phone).replace(/[^\d+]/g,'');
  info.append(name,phone);
  const type=document.createElement('small');type.className='admin-directory-role';type.textContent=p.role==='admin'?'مدیر':'مشتری';
  row.append(number,info,type);fragment.append(row);
 });
 box.append(fragment);
}
function bind(){
 document.querySelectorAll('[data-admin-tab]').forEach(b=>b.addEventListener('click',()=>{setTab(b.dataset.adminTab);if(b.dataset.adminTab==='audit')loadAudit();if(b.dataset.adminTab==='wheel'){loadWheelAdmin();loadWheelWinners();}if(b.dataset.adminTab==='complaints')loadAdminComplaints();}));
 document.querySelectorAll('[data-admin-open]').forEach(b=>b.addEventListener('click',()=>openAdminModule(b.dataset.adminOpen)));
 document.querySelectorAll('[data-admin-user-list]').forEach(b=>b.addEventListener('click',()=>openUserDirectory(b.dataset.adminUserList)));
 $('adminDirectorySearch')?.addEventListener('input',renderUserDirectory);
 $('adminDirectoryRefresh')?.addEventListener('click',loadUserDirectory);
 $('adminModulesBack')?.addEventListener('click',()=>setTab('modules'));
 $('adminRefresh')?.addEventListener('click',refreshAll);
 $('adminSearch')?.addEventListener('input',renderUsers);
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
 document.addEventListener('bost-language-change',e=>{if(e.detail?.language&&words[e.detail.language]){lang=e.detail.language;updateWheelFormLanguage();if(wheelConfig)loadWheelAdmin();if(wheelWinnersCache.length)renderWheelWinners();}});
}
async function startAdmin(userId){
 if(!userId)return;
 currentUserId=userId;
 if(!initialized){bind();initialized=true;}
 const panel=$('adminPanel');
 if(panel){panel.hidden=false;panel.classList.add('open');}
 const menuItem=document.querySelector('[data-action="admin"]');
 if(menuItem)menuItem.hidden=false;
 setTab('modules');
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