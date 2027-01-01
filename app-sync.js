/* Copies this device's app data to the signed-in user's row (upload only). */
(() => {
'use strict';
if(!window.supabase?.createClient||!window.BOST_SUPABASE_URL)return;
const db=window.supabase.createClient(window.BOST_SUPABASE_URL,window.BOST_SUPABASE_ANON_KEY);
const KEYS=['bostVehicles','bostOilLog','bostRecords','bostScheduledNotifications','bostOil'];
let last='',busy=false;
async function push(){
 if(busy||!navigator.onLine)return;busy=true;
 try{
  const {data:{session}}=await db.auth.getSession();const id=session?.user?.id;if(!id)return;
  // Data on a shared phone belongs to the first account that used it.
  const owner=localStorage.getItem('bostDataOwner');
  if(owner&&owner!==id)return;
  localStorage.setItem('bostDataOwner',id);
  const data={};KEYS.forEach(k=>{const v=localStorage.getItem(k);if(v!=null)data[k]=v;});
  const snap=id+JSON.stringify(data);
  if(snap===last||!Object.keys(data).length)return;
  const {error}=await db.from('user_app_data').upsert({user_id:id,data,updated_at:new Date().toISOString()});
  if(!error)last=snap;
 }catch(e){console.warn('App data sync:',e);}finally{busy=false;}
}
setTimeout(push,3000);setInterval(push,30000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)push();});
})();
