(()=>{'use strict';
const $=id=>document.getElementById(id);let db=null,isOwner=false,customers=[],config=null,selected=null;
function status(message,bad=false){const el=$('pageStatus');el.textContent=message;el.className='status '+(bad?'error':'ok');}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function prizeLabel(p){return p&&typeof p==='object'?(p.fa||p.ps||p.en||'جایزه بدون نام'):String(p??'');}
async function loadPending(){
 const host=$('pendingList');host.textContent='در حال بارگذاری...';
 const {data,error}=await db.rpc('wheel_admin_list_pending_services');if(error)throw error;
 host.replaceChildren();if(!data?.length){host.textContent='ثبت خدماتی در انتظار تأیید نیست.';return;}
 data.forEach(row=>{const el=document.createElement('article');el.className='item';
  const info=document.createElement('div');info.innerHTML=`<strong>${esc(row.customer_name||'مشتری بدون نام')}</strong><div class="muted">${esc(row.phone||'بدون شماره')} · ${esc(row.service_title||'خدمت')} · مبلغ: ${esc(row.amount??'—')}</div><div class="muted">ثبت: ${new Date(row.service_created_at).toLocaleString('fa-IR')}</div>`;
  const actions=document.createElement('div');actions.className='actions';const approve=document.createElement('button');approve.className='primary';approve.textContent='تأیید و ایجاد شانس';const reject=document.createElement('button');reject.className='danger';reject.textContent='رد ثبت خدمات';
  approve.onclick=async()=>{approve.disabled=true;try{const {error}=await db.rpc('wheel_admin_review_service',{p_approval_id:row.approval_id,p_approve:true,p_reason:null});if(error)throw error;status('ثبت خدمات تأیید شد و شانس جدید ایجاد شد.');await loadPending();if(isOwner)await loadCustomers();}catch(e){status('تأیید ناموفق بود: '+e.message,true);approve.disabled=false;}};
  reject.onclick=async()=>{const reason=prompt('دلیل رد ثبت خدمات را بنویسید:');if(!reason?.trim())return;reject.disabled=true;try{const {error}=await db.rpc('wheel_admin_review_service',{p_approval_id:row.approval_id,p_approve:false,p_reason:reason.trim()});if(error)throw error;status('ثبت خدمات رد شد.');await loadPending();}catch(e){status('رد ثبت ناموفق بود: '+e.message,true);reject.disabled=false;}};
  actions.append(approve,reject);el.append(info,actions);host.append(el);
 });
}
async function loadRecentSpins(){
 const host=$('spinHistory');const {data,error}=await db.rpc('wheel_admin_recent_spins');if(error)throw error;host.replaceChildren();
 if(!data?.length){host.textContent='هنوز چرخشی ثبت نشده است.';return;}
 data.forEach(row=>{const el=document.createElement('article');el.className='item';const head=document.createElement('div');head.innerHTML=`<strong>${esc(row.customer_name||'بدون نام')} · ${esc(row.phone||'بدون شماره')}</strong><div class="muted">جایزه: ${esc(prizeLabel(row.prize))} · ${new Date(row.spun_at).toLocaleString('fa-IR')}</div>`;const controls=document.createElement('div');controls.className='actions';const select=document.createElement('select');(config.prizes||[]).forEach((prize,i)=>select.add(new Option(prizeLabel(prize),String(i))));select.value=String(row.prize_index);const amend=document.createElement('button');amend.className='danger';amend.textContent='ثبت اصلاحیه';amend.onclick=async()=>{const reason=prompt('دلیل اصلاح نتیجه را بنویسید:');if(!reason?.trim())return;amend.disabled=true;try{const {error}=await db.rpc('wheel_admin_amend_result',{p_spin_id:row.spin_id,p_prize_index:Number(select.value),p_reason:reason.trim()});if(error)throw error;status('اصلاحیه ثبت شد و در تاریخچه مدیریتی باقی ماند.');await loadRecentSpins();await loadCustomers();}catch(e){status('اصلاح نتیجه ناموفق بود: '+e.message,true);amend.disabled=false;}};controls.append(select,amend);el.append(head,controls);host.append(el);});
}
async function loadCustomers(){
 const {data,error}=await db.rpc('wheel_admin_customer_report');if(error)throw error;customers=data||[];
 const select=$('customerSelect');select.replaceChildren(new Option('انتخاب مشتری',''));
 customers.forEach(c=>select.add(new Option(`${c.customer_name||'بدون نام'} — ${c.phone||'بدون شماره'}`,c.customer_id)));
 const host=$('customerReport');host.replaceChildren();
 if(!customers.length){host.textContent='مشتری‌ای پیدا نشد.';return;}
 customers.forEach(c=>{const el=document.createElement('div');el.className='item';const active=c.active_chance_id?`شانس فعال: ${c.active_prize_assigned?prizeLabel(c.active_prize):'هنوز جایزه تعیین نشده'}`:'شانس فعال ندارد';el.innerHTML=`<strong>${esc(c.customer_name||'بدون نام')} · ${esc(c.phone||'بدون شماره')}</strong><div class="muted">تعداد شانس‌ها: ${Number(c.total_chances)||0} · جوایز دریافت‌شده: ${Number(c.total_prizes)||0}</div><div class="muted">${esc(active)}</div>`;host.append(el);});
}
async function loadConfig(){const {data,error}=await db.from('wheel_config').select('prizes,enabled').eq('id',true).single();if(error)throw error;config=data;const select=$('prizeSelect');select.replaceChildren(new Option('انتخاب جایزه',''));(data.prizes||[]).forEach((p,i)=>select.add(new Option(prizeLabel(p),String(i))));}
function updateSelected(){selected=customers.find(c=>c.customer_id===$('customerSelect').value)||null;const has=!!selected?.active_chance_id;$('selectedChance').textContent=!selected?'شانس فعال انتخاب نشده است.':!has?'این مشتری شانس فعال ندارد.':selected.active_prize_assigned?`جایزه فعلی: ${prizeLabel(selected.active_prize)}`:'شانس فعال دارد؛ هنوز جایزه تعیین نشده است.';$('assignPrize').disabled=!has||!$('prizeSelect').value;$('cancelPrize').disabled=!has||!selected.active_prize_assigned;$('revokeChance').disabled=!has;}
async function reload(){await Promise.all([loadPending(),isOwner?loadCustomers():Promise.resolve()]);}
async function init(){try{
 if(!window.BOST_SUPABASE_URL||!window.BOST_SUPABASE_ANON_KEY)throw new Error('تنظیمات اتصال Supabase پیدا نشد.');
 db=window.supabase.createClient(window.BOST_SUPABASE_URL,window.BOST_SUPABASE_ANON_KEY);
 const {data:{session},error}=await db.auth.getSession();if(error)throw error;if(!session)throw new Error('ابتدا وارد حساب کاربری مدیر شوید.');
 const own=await db.rpc('is_workshop_owner');if(own.error)throw own.error;isOwner=own.data===true;
 if(!isOwner){const {data:allowed,error:permError}=await db.rpc('has_workshop_permission',{p_code:'wheel.approve_services'});if(permError)throw permError;if(!allowed)throw new Error('این حساب مجوز تأیید ثبت خدمات گردونه را ندارد.');}
 $('approvalSection').classList.remove('hidden');if(isOwner){$('ownerSection').classList.remove('hidden');await loadConfig();}
 await reload();if(isOwner)await loadRecentSpins();status(isOwner?'دسترسی مدیر اصلی تأیید شد.':'دسترسی مدیر فرعی برای تأیید خدمات تأیید شد.');
 }catch(e){status(e.message||String(e),true);}}
$('customerSelect').addEventListener('change',updateSelected);$('prizeSelect').addEventListener('change',updateSelected);
$('assignPrize').addEventListener('click',async()=>{if(!selected||!$('prizeSelect').value)return;const b=$('assignPrize');b.disabled=true;try{const {error}=await db.rpc('wheel_admin_assign_prize',{p_chance_id:selected.active_chance_id,p_prize_index:Number($('prizeSelect').value)});if(error)throw error;status('جایزه اختصاصی با موفقیت تعیین شد.');await loadCustomers();updateSelected();}catch(e){status('تعیین جایزه ناموفق بود: '+e.message,true);updateSelected();}});
$('cancelPrize').addEventListener('click',async()=>{if(!selected)return;const reason=prompt('دلیل لغو جایزه را بنویسید:');if(!reason?.trim())return;try{const {error}=await db.rpc('wheel_admin_cancel_prize',{p_chance_id:selected.active_chance_id,p_reason:reason.trim()});if(error)throw error;status('جایزه لغو شد؛ شانس همچنان فعال است.');await loadCustomers();updateSelected();}catch(e){status('لغو جایزه ناموفق بود: '+e.message,true);}});
$('revokeChance').addEventListener('click',async()=>{if(!selected)return;const reason=prompt('دلیل ابطال شانس را بنویسید:');if(!reason?.trim())return;try{const {error}=await db.rpc('wheel_admin_revoke_chance',{p_chance_id:selected.active_chance_id,p_reason:reason.trim()});if(error)throw error;status('شانس باطل شد و سابقه آن حفظ شد.');await loadCustomers();updateSelected();}catch(e){status('ابطال شانس ناموفق بود: '+e.message,true);}});
init();
})();
