const KEY='daymark',TABS=['Status','Workout','Diet','Money','Goals','Vision'];
const blank=()=>({tasks:[],sets:[],food:[],money:[],goals:[],vision:[],routine:[],target:{kcal:0,protein:0,budget:0},plan:['Rest','Push: chest, shoulders, triceps','Pull: back, biceps','Legs and core','Push','Pull','Legs']});
let D=blank(),tab='Status',locked=false;
try{const s=localStorage.getItem(KEY);if(s)D={...D,...JSON.parse(s)}}catch(e){locked=true;alert('Saved data could not be read, so nothing will be overwritten.')}
const save=()=>{if(locked)return false;try{localStorage.setItem(KEY,JSON.stringify(D));return true}catch(e){alert('Storage is full. The last change was not saved. Remove a vision image.');return false}};
const today=()=>new Date().toLocaleDateString('en-CA');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sum=(a,k)=>a.reduce((t,x)=>t+(+x[k]||0),0);
const box=(h,b)=>`<section><h2>${h}</h2>${b}</section>`;
const inp=(n,p,t='text',x='required')=>`<input name="${n}" placeholder="${p}" aria-label="${p}" type="${t}" ${t=='number'?'step="any" min="0"':''} ${x}>`;
const form=(id,f,b='Add')=>`<form data-f="${id}">${f}<button>${b}</button></form>`;
const rows=(k,list,fn)=>list.map(x=>`<div class="r"><span>${fn(x)}</span><button class="x" data-del="${k}" data-id="${x.id}" aria-label="Delete">✕</button></div>`).join('')||'<small>Nothing yet. Add your first entry above.</small>';
const bar=(l,v,max,u)=>`<p>${l}: <b>${Math.round(v)}</b>${max?' of '+(+max):''} ${u}</p>${max?`<progress max="${+max}" value="${v}"></progress>`:''}`;
/* approximate values per portion */
const FOODS=[['1 egg',72,6.3],['Paneer 100 g',265,18],['Cooked dal 150 g',174,13.5],['1 roti',127,3.6],['Cooked rice 150 g',195,4],['Cooked chickpeas 100 g',164,8.9],['Oats 40 g',156,5],['1 banana',105,1.3],['Peanut butter 1 tbsp',94,4]];
function game(){const days={};D.sets.forEach(x=>days[x.date]=(days[x.date]||0)+1);
const p={};D.food.forEach(x=>p[x.date]=(p[x.date]||0)+(+x.protein||0));
const str=Object.values(days).reduce((t,n)=>t+Math.min(n,20),0),vit=D.target.protein?Object.values(p).filter(v=>v>=D.target.protein).length:0,dis=D.tasks.filter(x=>x.done).length;
const xp=str*10+vit*50+dis*15,level=Math.floor(Math.sqrt(xp/100))+1,base=100*(level-1)**2;
const rank=['E','D','C','B','A','S'][[5,10,18,28,40].filter(l=>level>=l).length];
const on=t=>{const k=t.toLocaleDateString('en-CA');return days[k]||p[k]||D.plan[t.getDay()]=='Rest'};
let streak=0;const t=new Date();if(!on(t))t.setDate(t.getDate()-1);while(streak<999&&on(t)&&Object.keys({...days,...p}).some(k=>k<=t.toLocaleDateString('en-CA'))){streak++;t.setDate(t.getDate()-1)}
return{str,vit,dis,xp,level,rank,streak,into:xp-base,need:100*level**2-base}}
const V={
Status(){const d=today(),g=game(),f=D.food.filter(x=>x.date==d);
const q=(n,v,max)=>`<div class="r"><span>${n}</span><b>${v>=max?'Cleared':Math.round(v)+' / '+max}</b></div><progress max="${max}" value="${v}"></progress>`;
return box('Hunter status',`<div class="r"><span class="rank" aria-label="Rank">${g.rank}</span><span>Level <b>${g.level}</b><br><small>${g.xp} XP, ${g.streak} day streak</small></span></div><progress max="${g.need}" value="${g.into}"></progress><small>${g.need-g.into} XP to next level</small><div class="r"><span>Strength ${g.str}</span><span>Vitality ${g.vit}</span><span>Discipline ${g.dis}</span></div>`)
+box('Daily quests',(D.plan[new Date().getDay()]=='Rest'?'<p>Rest day. Recovery is today’s training.</p>':q('Training sets',D.sets.filter(x=>x.date==d).length,12))+(D.target.protein?q('Protein (g)',sum(f,'protein'),D.target.protein):'<small>Set a protein target in Diet to unlock the protein quest.</small>'))+box('Calendar reminder',form('remind',inp('name','Reminder, e.g. Gym')+inp('at','Start','datetime-local')+'<select name="rep" aria-label="Repeat"><option value="DAILY">Every day</option><option value="WEEKLY">Every week</option><option value="">Once</option></select>','Open in Google Calendar')+'<small>Press Save in Google Calendar to create it.</small>')+box('Plan for today',form('tasks',inp('name','Task'))+rows('tasks',D.tasks,x=>`<label><input type="checkbox" data-done="${x.id}" ${x.done?'checked':''}> ${esc(x.name)}</label>`))
+box('At a glance',`<p>Training: ${esc(D.plan[new Date().getDay()])}</p><p>Sets logged: ${D.sets.filter(x=>x.date==d).length}</p>`+bar('Protein',sum(f,'protein'),D.target.protein,'g'))
+cloudBox()+box('Your data',`<small>Saved on this device. You can also download a copy.</small><p><button data-act="export">Download backup</button></p><label>Restore backup <input type="file" accept=".json" data-file="import"></label>`)},
Workout(){const best={};D.sets.forEach(s=>best[s.name]=Math.max(best[s.name]||0,+s.kg));
const w=new Date().getDay();return box('My exercises for today',`<form data-f="routine">${inp('name','Exercise, sets × reps')}<input name="img" type="file" accept="image/*" aria-label="Workout image"><input name="day" type="hidden" value="${w}"><button>Add</button></form>`+rows('routine',D.routine.filter(x=>x.day==w),x=>`${esc(x.name)}${String(x.img).startsWith('data:image/')?`<img src="${esc(x.img)}" alt="">`:''}`))+box('Today: '+esc(D.plan[w]),form('plan',inp('day','Change today’s plan'),'Save'))
+box('Log a set',form('sets',inp('name','Exercise')+inp('kg','Weight (kg)','number')+inp('reps','Reps','number'))+rows('sets',D.sets.slice(-30).reverse(),x=>`${esc(x.name)}: ${+x.kg} kg × ${+x.reps} <small>${esc(x.date)}</small>`))
+box('Personal bests',Object.entries(best).map(([n,k])=>`<div class="r"><span>${esc(n)}</span><b>${k} kg</b></div>`).join('')||'<small>Log a set to see your bests.</small>')},
Diet(){const f=D.food.filter(x=>x.date==today());return box('Today',bar('Calories',sum(f,'kcal'),D.target.kcal,'kcal')+bar('Protein',sum(f,'protein'),D.target.protein,'g'))
+box('Quick add (vegetarian and egg)',`<select data-quick aria-label="Food"><option value="">Choose a food</option>${FOODS.map((x,i)=>`<option value="${i}">${x[0]} (~${x[1]} kcal, ${x[2]} g protein)</option>`).join('')}</select><p><small>Estimates. Recipes and brands vary.</small></p>`)
+box('Food log',form('food',inp('name','Food')+inp('kcal','Calories','number')+inp('protein','Protein (g)','number'))+rows('food',f,x=>`${esc(x.name)} <small>${+x.kcal} kcal, ${+x.protein} g</small>`))
+box('Daily targets',form('target',inp('kcal','Calories','number')+inp('protein','Protein (g)','number'),'Save'))},
Money(){const m=today().slice(0,7),l=D.money.filter(x=>x.date.startsWith(m)),inc=sum(l.filter(x=>x.type=='Income'),'amount'),out=sum(l.filter(x=>x.type=='Expense'),'amount');
return box('This month',`<p>Income ₹${inc}, spent ₹${out}, left ₹${inc-out}</p>`+bar('Spent against budget',out,D.target.budget,'₹')+form('budget',inp('budget','Monthly budget (₹)','number'),'Save'))
+box('Transactions',form('money',`<select name="type" aria-label="Type"><option>Expense</option><option>Income</option></select>`+inp('name','What for')+inp('amount','Amount (₹)','number'))+rows('money',l.slice().reverse(),x=>`${esc(x.name)} <small>${esc(x.type)} ₹${+x.amount}</small>`))},
Goals(){return box('Goals',form('goals',inp('name','Goal')+inp('due','Due date','date'))+rows('goals',D.goals,x=>`${esc(x.name)} <small>by ${esc(x.due)}, ${+x.pct||0}%</small><br><input type="range" step="5" value="${+x.pct||0}" data-pct="${x.id}" aria-label="Progress">`))},
Vision(){return box('Add to your board',`<form data-f="vision">${inp('name','Caption')}<input name="img" type="file" accept="image/*" aria-label="Image"><button>Add</button></form>`)
+D.vision.map(x=>`<section>${String(x.img).startsWith('data:image/')?`<img src="${esc(x.img)}" alt="">`:''}<div class="r"><b>${esc(x.name)}</b><button class="x" data-del="vision" data-id="${x.id}">✕</button></div></section>`).join('')}};
function draw(){m.innerHTML=`<h1>${tab}</h1>`+V[tab]();n.innerHTML=TABS.map(t=>`<button data-tab="${t}" ${t==tab?'aria-current="page"':''}>${t}</button>`).join('')}
const add=(k,o)=>{D[k].push({...o,id:Date.now(),date:today()});if(!save())D[k].pop();draw()};
const shrink=async f=>{const b=await createImageBitmap(f),s=Math.min(1,800/b.width),c=document.createElement('canvas');c.width=b.width*s;c.height=b.height*s;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.75)};
document.onsubmit=async e=>{e.preventDefault();const k=e.target.dataset.f,o=Object.fromEntries(new FormData(e.target));
if(k=='remind')return remind(o);
if(k=='cloud'){for(const p in o)cfg[p]=o[p].trim().replace(/\/+$/,'');cfg.last='';keep();draw();return backup(true)}
if(k=='plan')D.plan[new Date().getDay()]=o.day;
else if(k=='target'||k=='budget')for(const p in o)D.target[p]=+o[p];
else{if(k=='vision'||k=='routine'){try{o.img=o.img.size?await shrink(o.img):''}catch(x){return alert('That image could not be opened. Try a JPG or PNG.')}}return add(k,o)}
save();draw()};
document.onclick=e=>{const d=e.target.dataset;if(d.tab){tab=d.tab;draw()}
if(d.del&&confirm('Delete this entry?')){D[d.del]=D[d.del].filter(x=>x.id!=d.id);save();draw()}
if(d.act=='backup')backup(true);if(d.act=='restore')cloudRestore();
if(d.act=='export'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download=`daymark-${today()}.json`;a.click()}};
document.onchange=async e=>{const t=e.target,d=t.dataset;
if('quick'in d&&t.value){const [name,kcal,protein]=FOODS[t.value];return add('food',{name,kcal,protein})}
if(d.done){D.tasks.find(x=>x.id==d.done).done=t.checked;save()}
if(d.pct){D.goals.find(x=>x.id==d.pct).pct=+t.value;save();draw()}
if(d.file){try{const j=JSON.parse(await t.files[0].text());restore(j)}catch(x){alert('That file is not a Daymark backup.')}}};
function restore(j){if(!['tasks','sets','food','money','goals','vision','plan'].every(k=>Array.isArray(j[k])))throw 0;if(confirm('Replace all data on this device with this backup?')){D={...blank(),...j};locked=false;save();draw()}}
function remind(o){const p=n=>String(n).padStart(2,'0'),f=d=>`${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`,a=new Date(o.at),q=new URLSearchParams({action:'TEMPLATE',text:o.name,dates:f(a)+'/'+f(new Date(+a+18e5)),ctz:Intl.DateTimeFormat().resolvedOptions().timeZone});if(o.rep)q.set('recur','RRULE:FREQ='+o.rep);window.open('https://calendar.google.com/calendar/render?'+q,'_blank','noopener')}
addEventListener('load',()=>{draw();backup()});if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
