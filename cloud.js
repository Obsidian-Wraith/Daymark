const CK=KEY+'-cloud';
let cfg={url:'',anon:'',script:'',secret:'',last:''};
try{cfg={...cfg,...JSON.parse(localStorage.getItem(CK))}}catch(e){}
if(!cfg.secret)cfg.secret=[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join('');
const keep=()=>localStorage.setItem(CK,JSON.stringify(cfg));keep();
const hasData=()=>['tasks','sets','food','money','goals','vision','routine'].some(k=>D[k].length);
const sbReady=()=>/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.url)&&cfg.anon;
const gReady=()=>cfg.script.startsWith('https://script.google.com/macros/s/');
async function sb(query,opt={}){const r=await fetch(cfg.url+'/rest/v1/backups'+query,{...opt,headers:{apikey:cfg.anon,...(cfg.anon.startsWith('ey')&&{Authorization:'Bearer '+cfg.anon}),'x-backup-key':cfg.secret,'Content-Type':'application/json',...opt.headers}});if(!r.ok)throw Error('Supabase '+r.status);return opt.method?null:r.json()}
let busy=false;
async function backup(manual){if(busy||locked||!hasData()||(!manual&&cfg.last==today()))return;
if(!sbReady()&&!gReady()){if(manual)alert('Add your Google or Supabase details first.');return}
busy=true;const fail=[];
if(gReady())try{const r=await fetch(cfg.script,{method:'POST',body:JSON.stringify({key:cfg.secret,date:today(),data:D})});if(await r.text()!='ok')throw 0}catch(e){fail.push('Google Drive')}
if(sbReady())try{await sb('?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:1,data:D,updated_at:new Date().toISOString()})})}catch(e){fail.push('Supabase')}
busy=false;if(!fail.length){cfg.last=today();keep()}
if(manual)alert(fail.length?'Backup failed: '+fail.join(', '):'Backed up.');draw()}
async function cloudRestore(){if(!sbReady())return alert('Add your Supabase details first.');try{const r=await sb('?select=data');if(!r.length)return alert('No Supabase backup yet.');restore(r[0].data)}catch(e){alert('Restore failed. Check the URL, key and secret.')}}
const cloudBox=()=>box('Daily backup',`<small>Last full backup: ${esc(cfg.last||'never')}</small><form data-f="cloud">${inp('script','Google script URL','url',`value="${esc(cfg.script)}"`)}${inp('url','Supabase URL','url',`value="${esc(cfg.url)}"`)}${inp('anon','Supabase anon key','text',`value="${esc(cfg.anon)}"`)}${inp('secret','Secret key','text',`required minlength="24" value="${esc(cfg.secret)}"`)}<button>Save</button></form><p><button data-act="backup">Back up now</button> <button data-act="restore">Restore from Supabase</button></p>`);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)backup()});
