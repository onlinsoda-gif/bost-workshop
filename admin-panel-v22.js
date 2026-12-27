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
let currentUserId='',profiles=[],roles=[],permissions=[],activeRoleId='',userListFilter='all';
let initialized=false;
function msg(s,bad=false){const el=$('adminMessage');if(el){el.textContent=s;el.className='admin-message '+(bad?'is-error':'is-ok');}}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function setTab(name){
 document.querySelectorAll('[data-admin-tab]').forEach(b=>b.classList.toggle('active',b.dataset.adminTab===name));
 ['dashboard','users','roles','permissions','services','wheel','loyaltyRewards','complaints'].forEach(k=>{const el=$('admin'+(k==='dashboard'?'Dashboard':k==='users'?'UsersView':k==='roles'?'RolesView':k==='permissions'?'PermissionsView':k==='services'?'ServicesView':k==='wheel'?'WheelView':k==='loyaltyRewards'?'LoyaltyRewardsView':k==='complaints'?'ComplaintsView':null));if(el)el.hidden=k!==name;});
 if(name==='users'){const choice=$('adminUsersChoice'),view=$('adminUsersView');if(choice)choice.hidden=false;if(view)view.hidden=true;}
 const home=$('adminModulesHome'),back=$('adminModulesBack');
 if(home)home.hidden=name!=='modules';
 if(back)back.hidden=name==='modules';
 const tabs=document.querySelector('.admin-tabs');if(tabs)tabs.hidden=true;
}
function openAdminModule(name){
 const available=['users','roles','permissions','services','wheel','loyaltyRewards','complaints'];
 if(name==='posts'){window.location.href='posts.html';return;}
 if(available.includes(name)){setTab(name);if(name==='services'){const servicesTab=document.querySelector('[data-admin-tab="services"]');if(servicesTab)servicesTab.click();}if(name==='wheel'){loadWheelAdmin();loadWheelWinners();}if(name==='loyaltyRewards')loadLoyaltyRewards();if(name==='complaints')loadAdminComplaints();return;}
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
  profiles=(p.data||[]).map(u=>({...u,id:u.id||u.user_id}));roles=r.data||[];permissions=per.data||[];
  $('adminStatUsers').textContent=profiles.filter(u=>!u.is_customer&&u.role==='user').length;
  if($('adminStatCustomers'))$('adminStatCustomers').textContent=profiles.filter(u=>!!u.is_customer).length;
  $('adminStatRoles').textContent=roles.length;
  $('adminStatPermissions').textContent=permissions.length;
  renderUsers();renderRoles();renderPermissionRoleSelect();renderPermissions();
  msg(t('success'));
 }catch(e){msg(t('failed')+(e.message||e),true);}
}
function renderUsers(){
 const box=$('adminUsers');if(!box)return;
 const q=($('adminSearch')?.value||'').trim().toLowerCase();
 const list=profiles.filter(u=>(userListFilter==='customers'?!!u.is_customer:(!u.is_customer&&u.role==='user'))&&((u.full_name||'').toLowerCase().includes(q)||(u.phone||'').includes(q)||(u.email||'').toLowerCase().includes(q)));
 if(!list.length){box.textContent=t('none');return;}
 box.replaceChildren();
 Promise.all(list.map(async u=>{
  const {data}=await db.from('workshop_user_roles').select('role_id').eq('user_id',u.id);
  const assigned=(data||[]).map(x=>x.role_id);
  const row=document.createElement('div');row.className='admin-user-row';
  const info=document.createElement('div');info.className='admin-user-info';
  const name=document.createElement('strong');name.textContent=u.full_name||'—';
  const detail=document.createElement('small');detail.textContent='تلفن: '+(u.phone||'ثبت نشده')+' · '+(u.role==='admin'?t('baseAdmin'):t('baseUser'));
  const email=document.createElement('small');email.textContent='ایمیل: '+(u.email||'ثبت نشده');email.style.display='block';email.style.direction='ltr';email.style.textAlign='right';
  info.append(name,detail,email);
  const controls=document.createElement('div');controls.className='admin-user-controls';
  const customerLabel=document.createElement('label');customerLabel.className='admin-customer-check';
  const customerCheck=document.createElement('input');customerCheck.type='checkbox';customerCheck.checked=!!u.is_customer;
  const customerText=document.createElement('span');customerText.textContent='مشتری واقعی';
  customerCheck.setAttribute('aria-label','تأیید مشتری واقعی');
  customerCheck.addEventListener('change',async()=>{
   customerCheck.disabled=true;
   try{
    const {error}=await db.rpc('owner_set_customer_status',{target_user_id:u.id,customer_status:customerCheck.checked});
    if(error)throw error;
    u.is_customer=customerCheck.checked;
    if($('adminStatUsers'))$('adminStatUsers').textContent=profiles.filter(x=>!x.is_customer&&x.role==='user').length;
    if($('adminStatCustomers'))$('adminStatCustomers').textContent=profiles.filter(x=>!!x.is_customer).length;
    msg(customerCheck.checked?'این کاربر به مشتری واقعی منتقل شد.':'این شخص به فهرست کاربران عادی برگشت.');
    renderUsers();
   }catch(e){customerCheck.checked=!customerCheck.checked;customerCheck.disabled=false;msg('تغییر وضعیت مشتری ناموفق بود: '+e.message,true);}
  });
  customerLabel.append(customerCheck,customerText);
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
  controls.append(customerLabel,select,save);row.append(info,controls);box.append(row);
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


let loyaltyRewardsCache=[];
const loyaltyBucket='loyalty-reward-images';
async function loadLoyaltyRewards(){
 const box=$('loyaltyRewardsAdminList');if(!box)return;box.textContent='در حال بارگذاری...';
 try{
  const {data,error}=await db.from('loyalty_rewards').select('*').order('sort_order').order('points_required');
  if(error)throw error;loyaltyRewardsCache=data||[];box.replaceChildren();
  if(!loyaltyRewardsCache.length){box.textContent='هنوز جایزه‌ای ثبت نشده است.';return;}
  loyaltyRewardsCache.forEach((r,i)=>{
   const card=document.createElement('article');card.className='admin-user-row';card.style.cssText='display:grid;grid-template-columns:72px 1fr;gap:12px;align-items:center;padding:12px;margin:10px 0;border:1px solid #e1e7ed;border-radius:14px';
   if(r.image_url){const img=document.createElement('img');img.src=r.image_url;img.alt=r.title_fa;img.style.cssText='width:68px;height:68px;object-fit:contain;border-radius:10px;background:#f7f8fa';card.append(img);}else{const ph=document.createElement('div');ph.textContent='🎁';ph.style.cssText='width:68px;height:68px;display:grid;place-items:center;background:#f7f8fa;border-radius:10px;font-size:28px';card.append(ph);}
   const info=document.createElement('div');const title=document.createElement('strong');title.textContent=`${i+1}. ${r.title_fa}`;const ps=document.createElement('div');ps.textContent=r.title_ps;const pts=document.createElement('small');pts.textContent=`هدف: ${Number(r.points_required).toLocaleString()} امتیاز · ${r.is_active?'فعال':'پنهان'}`;info.append(title,ps,pts);
   const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin-top:8px';
   const edit=document.createElement('button');edit.type='button';edit.className='outline';edit.textContent='ویرایش';edit.addEventListener('click',()=>fillLoyaltyRewardForm(r));
   const del=document.createElement('button');del.type='button';del.className='outline';del.textContent='حذف';del.addEventListener('click',()=>deleteLoyaltyReward(r));actions.append(edit,del);info.append(actions);card.append(info);box.append(card);
  });
 }catch(e){box.textContent='بارگذاری جوایز ناموفق بود: '+(e.message||e)+' — فایل supabase/loyalty-rewards-admin.sql را اجرا کنید.';}
}
function fillLoyaltyRewardForm(r){const f=$('loyaltyRewardForm');if(!f)return;f.elements.id.value=r.id;f.elements.title_fa.value=r.title_fa||'';f.elements.title_ps.value=r.title_ps||'';f.elements.points_required.value=r.points_required||'';f.elements.is_active.checked=!!r.is_active;const preview=$('loyaltyRewardPreview');if(r.image_url){preview.src=r.image_url;preview.hidden=false;}else preview.hidden=true;f.scrollIntoView({behavior:'smooth',block:'start'});}
function resetLoyaltyRewardForm(){const f=$('loyaltyRewardForm');if(!f)return;f.reset();f.elements.id.value='';const p=$('loyaltyRewardPreview');p.hidden=true;p.removeAttribute('src');}
async function saveLoyaltyReward(e){
 e.preventDefault();const f=e.currentTarget,fd=new FormData(f),id=String(fd.get('id')||''),old=loyaltyRewardsCache.find(x=>x.id===id);const points=Number(fd.get('points_required'));
 if(!fd.get('title_fa')||!fd.get('title_ps')||!Number.isInteger(points)||points<1){msg('عنوان هر دو زبان و امتیاز معتبر را وارد کنید.',true);return;}
 const button=f.querySelector('button[type="submit"]');button.disabled=true;
 try{
  let image_url=old?.image_url||null,image_path=old?.image_path||null;const file=f.elements.image.files?.[0];
  if(file){if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('فقط عکس JPG، PNG یا WEBP مجاز است.');if(file.size>5*1024*1024)throw new Error('حجم عکس باید کمتر از ۵ مگابایت باشد.');const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';const path=`${crypto.randomUUID()}.${ext}`;const up=await db.storage.from(loyaltyBucket).upload(path,file,{upsert:true,contentType:file.type});if(up.error)throw up.error;image_path=path;image_url=db.storage.from(loyaltyBucket).getPublicUrl(path).data.publicUrl;}
  const payload={title_fa:String(fd.get('title_fa')).trim(),title_ps:String(fd.get('title_ps')).trim(),points_required:points,image_url,image_path,is_active:f.elements.is_active.checked,updated_at:new Date().toISOString()};
  let result;if(id)result=await db.from('loyalty_rewards').update(payload).eq('id',id);else result=await db.from('loyalty_rewards').insert({...payload,sort_order:loyaltyRewardsCache.length});if(result.error)throw result.error;
  if(file&&old?.image_path&&old.image_path!==image_path)await db.storage.from(loyaltyBucket).remove([old.image_path]);resetLoyaltyRewardForm();await loadLoyaltyRewards();msg(id?'جایزه ویرایش شد.':'جایزه جدید ثبت شد.');
 }catch(err){msg('ذخیره جایزه انجام نشد: '+(err.message||err),true);}finally{button.disabled=false;}
}
async function deleteLoyaltyReward(r){if(!confirm(`جایزه «${r.title_fa}» حذف شود؟`))return;try{const {error}=await db.from('loyalty_rewards').delete().eq('id',r.id);if(error)throw error;if(r.image_path)await db.storage.from(loyaltyBucket).remove([r.image_path]);await loadLoyaltyRewards();msg('جایزه حذف شد.');}catch(e){msg('حذف جایزه ناموفق بود: '+e.message,true);}}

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
 document.querySelectorAll('[data-admin-tab]').forEach(b=>b.addEventListener('click',()=>{setTab(b.dataset.adminTab);if(b.dataset.adminTab==='wheel'){loadWheelAdmin();loadWheelWinners();}if(b.dataset.adminTab==='loyaltyRewards')loadLoyaltyRewards();if(b.dataset.adminTab==='complaints')loadAdminComplaints();}));
 document.querySelectorAll('[data-admin-open]').forEach(b=>b.addEventListener('click',()=>openAdminModule(b.dataset.adminOpen)));
 document.querySelectorAll('[data-admin-user-filter]').forEach(b=>b.addEventListener('click',()=>{
  userListFilter=b.dataset.adminUserFilter;
  const choice=$('adminUsersChoice'),view=$('adminUsersView');
  if(choice)choice.hidden=true;
  if(view)view.hidden=false;
  const heading=$('adminUsersHeading');
  if(heading)heading.textContent=userListFilter==='customers'?'مشتریان':'کاربران';
  const search=$('adminSearch');if(search)search.value='';
  renderUsers();
 }));
 $('adminUsersChoiceBack')?.addEventListener('click',()=>{
  const choice=$('adminUsersChoice'),view=$('adminUsersView');
  if(choice)choice.hidden=false;
  if(view)view.hidden=true;
 });
 $('adminModulesBack')?.addEventListener('click',()=>setTab('modules'));
 $('adminRefresh')?.addEventListener('click',refreshAll);
 $('adminSearch')?.addEventListener('input',renderUsers);
 $('adminRoleForm')?.addEventListener('submit',createRole);
 $('adminPermissionRole')?.addEventListener('change',renderPermissions);
 $('adminSavePermissions')?.addEventListener('click',savePermissions);
 $('adminWheelPrizeForm')?.addEventListener('submit',addWheelPrize);updateWheelFormLanguage();
 $('loyaltyRewardForm')?.addEventListener('submit',saveLoyaltyReward);$('loyaltyRewardReset')?.addEventListener('click',resetLoyaltyRewardForm);$('loyaltyRewardForm')?.elements.image?.addEventListener('change',e=>{const f=e.target.files?.[0],p=$('loyaltyRewardPreview');if(!f){p.hidden=true;return;}p.src=URL.createObjectURL(f);p.hidden=false;});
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