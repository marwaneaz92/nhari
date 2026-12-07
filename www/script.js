const $=s=>document.querySelector(s),K='nharna';
const dk=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const DAYS=['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'];
const CATS={study:['📚','دراسة','#6c8cff'],sport:['🏃','رياضة','#3ecf8e'],quran:['🕌','قرآن','#a77bff'],work:['💼','عمل','#ff9f43'],personal:['💖','شخصي','#ff6b9d'],other:['✨','أخرى','#4dc9e6']};
const PR={high:'عالية',mid:'متوسطة',low:'منخفضة'};
const SOUNDS={default:['افتراضي'],bell:['جرس','bell.wav'],chime:['نغمة','chime.wav'],alarm:['منبه','alarm.wav']};
const MSG=['استمر، أنت رائع! 🌟','خطوة صغيرة كل يوم تصنع فرقاً 💪','نظّم وقتك تنجح في يومك ✨','لا تؤجل عمل اليوم إلى الغد 🚀'];
let S;try{S=JSON.parse(localStorage[K])}catch(e){}
S=S||{tasks:[],goals:[],set:{dark:false,remind:true,sound:'default'}};
let tab='home',vd=dk(new Date()),fired={};
const save=()=>{try{localStorage[K]=JSON.stringify(S)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LN=()=>window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.LocalNotifications;
const occurs=(t,ds)=>{if(ds===t.date)return 1;const a=new Date(t.date+'T00:00'),d=new Date(ds+'T00:00');if(d<a)return 0;
 return t.rec==='daily'||(t.rec==='weekly'&&a.getDay()===d.getDay())||(t.rec==='custom'&&t.days.includes(d.getDay()))};
const tasksOn=ds=>S.tasks.filter(t=>occurs(t,ds)).sort((a,b)=>a.time.localeCompare(b.time));
const done=(t,ds)=>!!(t.done&&t.done[ds]);
const dates=()=>S.tasks.flatMap(t=>Object.keys(t.done||{}).filter(k=>t.done[k]));
const total=()=>dates().length,xp=()=>total()*10;
const pct=ds=>{const L=tasksOn(ds);return L.length?Math.round(L.filter(t=>done(t,ds)).length/L.length*100):0};
const full=ds=>{const L=tasksOn(ds);return L.length&&L.every(t=>done(t,ds))};
function streak(){let d=new Date(),n=0;if(!full(dk(d)))d.setDate(d.getDate()-1);while(full(dk(d))){n++;d.setDate(d.getDate()-1)}return n}
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return dk(d)};
const item=(t,ds)=>{const c=CATS[t.cat];return `<div class="card task ${done(t,ds)?'done':''}" style="--c:${c[2]}"><button class="chk" data-a="tog" data-i="${t.id}" data-d="${ds}">${done(t,ds)?'✓':''}</button><div class="ic">${c[0]}</div><div class="tb"><b>${esc(t.title)}</b><small>${t.time} · ${c[1]} · <i class="p ${t.pr}">${PR[t.pr]}</i>${t.rec!=='none'?' · 🔁':''}${t.remind?' · 🔔':''}</small>${t.desc?`<small>${esc(t.desc)}</small>`:''}</div><button data-a="edit" data-i="${t.id}">✏️</button><button data-a="del" data-i="${t.id}">🗑️</button></div>`};
const empty='<p class="empty">لا توجد مهام. اضغط ＋ لإضافة مهمة 🌈</p>';
function home(){const ds=dk(new Date()),L=tasksOn(ds),n=L.filter(t=>done(t,ds)).length,p=pct(ds);
 return `<h1>صباح الخير، كيفاش غادي يكون نهارك؟</h1><p class="sub">${new Date().toLocaleDateString('ar-MA',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
 <div class="card hero"><div class="big">${p}%</div><div>${n} / ${L.length} مهام مكتملة</div><div class="bar"><i data-w="${p}%"></i></div><small>${MSG[new Date().getDate()%MSG.length]}</small></div>
 <div class="row"><span>⭐ ${xp()} XP</span><span>🔥 ${streak()} يوم</span></div><h2>مهام اليوم</h2>${L.map(t=>item(t,ds)).join('')||empty}`}
function tasks(){const L=tasksOn(vd);return `<h1>المهام</h1><label>اختر اليوم<input type="date" value="${vd}" data-v="1"></label><h2>${L.length} مهمة</h2>${L.map(t=>item(t,vd)).join('')||empty}`}
function stats(){const wk=[...Array(7)].map((_,i)=>ago(6-i)),now=new Date();let mt=0,md=0;
 for(let i=1;i<=now.getDate();i++){const ds=dk(new Date(now.getFullYear(),now.getMonth(),i)),L=tasksOn(ds);mt+=L.length;md+=L.filter(t=>done(t,ds)).length}
 const mp=mt?Math.round(md/mt*100):0,wp=Math.round(wk.reduce((a,d)=>a+pct(d),0)/7),all=dates(),s=streak(),lv=Math.floor(xp()/100)+1;
 const cnt=(n)=>all.filter(d=>d>=ago(n-1)).length,mo=all.filter(d=>d.slice(0,7)===dk(now).slice(0,7)).length;
 const B=[['🌱','أول مهمة',total()>=1],['🔟','10 مهام',total()>=10],['💎','100 مهمة',total()>=100],['🔥','سلسلة 3 أيام',s>=3],['👑','سلسلة 7 أيام',s>=7],['⭐','500 XP',xp()>=500]];
 return `<h1>الإحصائيات</h1><div class="grid" style="margin-top:14px"><div class="card st">اليوم<b>${pct(dk(now))}%</b></div><div class="card st">الأسبوع<b>${wp}%</b></div><div class="card st">الشهر<b>${mp}%</b></div><div class="card st">المنجزة<b>${total()}</b></div><div class="card st">🔥 السلسلة<b>${s}</b></div><div class="card st">المستوى ${lv}<b>${xp()} XP</b></div></div>
 <h2>تقدم الأسبوع</h2><div class="card wk">${wk.map(d=>`<div>${pct(d)}%<i data-h="${pct(d)}%"></i>${DAYS[new Date(d+'T00:00').getDay()]}</div>`).join('')}</div>
 <h2>🎯 الأهداف</h2>${S.goals.map((g,i)=>{const c=g.type==='week'?cnt(7):mo,p=Math.min(100,Math.round(c/g.target*100));return `<div class="card"><div class="set"><b>${esc(g.title)}</b><button data-a="dg" data-i="${i}" style="border:0;background:none">🗑️</button></div><small>${g.type==='week'?'أسبوعي':'شهري'} · ${c}/${g.target}${p>=100?' 🎉 تم!':''}</small><div class="bar" style="background:var(--bg2)"><i data-w="${p}%" style="background:var(--g)"></i></div></div>`}).join('')||'<p class="empty">لا توجد أهداف بعد</p>'}
 <button class="btn" data-a="ag">＋ هدف جديد</button><h2>🏅 الأوسمة</h2><div class="bd">${B.map(b=>`<span class="${b[2]?'':'off'}">${b[0]} ${b[1]}</span>`).join('')}</div>`}
function settings(){const n=!!LN(),S_=S.set;return `<h1>الإعدادات</h1><div class="card set"><span>🌙 الوضع الداكن</span><input type="checkbox" data-s="dark" ${S_.dark?'checked':''}></div>
 <div class="card set"><span>🔔 تفعيل التذكيرات</span><input type="checkbox" data-s="remind" ${S_.remind?'checked':''}></div>
 <div class="card set"><span>🎵 نغمة الإشعار</span><select data-s="sound">${Object.entries(SOUNDS).map(([k,v])=>`<option value="${k}" ${S_.sound===k?'selected':''}>${v[0]}</option>`).join('')}</select></div>
 <div class="card"><b>${n?'✅ إشعارات أندرويد الأصلية مفعّلة':'⚠️ وضع المتصفح'}</b><p class="sub">${n?'التذكيرات تصل حتى والتطبيق مغلق.':'إشعارات أندرويد الأصلية تعمل فقط بعد تثبيت APK عبر Capacitor. في المتصفح تظهر التنبيهات داخل التطبيق فقط وهو مفتوح.'}</p><button class="btn" data-a="perm">طلب إذن الإشعارات</button><button class="btn ghost" data-a="test">إشعار تجريبي</button></div>
 <button class="btn red" data-a="reset">🗑️ مسح كل البيانات</button>`}
function R(){document.documentElement.dataset.theme=S.set.dark?'dark':'light';document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 $('#app').innerHTML={home,tasks,stats,settings}[tab]();requestAnimationFrame(()=>requestAnimationFrame(()=>{document.querySelectorAll('[data-w]').forEach(e=>e.style.width=e.dataset.w);document.querySelectorAll('[data-h]').forEach(e=>e.style.height=e.dataset.h)}))}
let tt;function toast(m,t){const e=$('#toast');e.innerHTML=esc(m)+(t?`<br>${[5,10,15].map(x=>`<button data-a="snz" data-i="${t.id}" data-m="${x}">غفوة ${x} د</button>`).join('')}`:'');e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),t?12000:2500)}
const commit=()=>{save();R();sync()};
function openForm(t){const f=$('#f');f.reset();$('#ft').textContent=t?'تعديل المهمة':'مهمة جديدة';
 f.id.value=t?t.id:'';const o=t||{title:'',desc:'',cat:'study',pr:'mid',rec:'none',days:[],remind:true,date:dk(new Date()),time:new Date(Date.now()+36e5).toTimeString().slice(0,5)};
 ['title','desc','cat','pr','rec','date','time'].forEach(k=>f[k].value=o[k]);f.remind.checked=o.remind;
 $('.dy').innerHTML=DAYS.map((d,i)=>`<label><input type="checkbox" value="${i}" ${o.days.includes(i)?'checked':''}>${d}</label>`).join('');
 $('.dy').hidden=o.rec!=='custom';$('#dlg').showModal()}
$('#f').rec.onchange=e=>$('.dy').hidden=e.target.value!=='custom';
$('#cx').onclick=()=>$('#dlg').close();$('#gx').onclick=()=>$('#gd').close();
$('#f').onsubmit=e=>{e.preventDefault();const f=e.target,days=[...f.querySelectorAll('.dy input:checked')].map(x=>+x.value);
 const o={title:f.title.value.trim(),desc:f.desc.value.trim(),cat:f.cat.value,pr:f.pr.value,rec:f.rec.value,days:f.rec.value==='custom'?days:[],date:f.date.value,time:f.time.value,remind:f.remind.checked};
 if(!o.title)return;if(o.rec==='custom'&&!days.length)return toast('اختر يوماً واحداً على الأقل');
 const t=S.tasks.find(x=>x.id===f.id.value);if(t)Object.assign(t,o);else S.tasks.push({id:Date.now().toString(36),n:Math.floor(Math.random()*9e5)+1,done:{},...o});
 $('#dlg').close();toast('تم الحفظ ✅');commit()};
$('#gf').onsubmit=e=>{e.preventDefault();const f=e.target;S.goals.push({title:f.title.value.trim(),type:f.type.value,target:+f.target.value});f.reset();$('#gd').close();commit()};
document.addEventListener('click',e=>{const n=e.target.closest('nav [data-t]');if(n){tab=n.dataset.t;return R()}
 const b=e.target.closest('[data-a]');if(!b)return;const{a,i,d,m}=b.dataset,t=S.tasks.find(x=>x.id===i);
 if(a==='add')return openForm();if(a==='edit')return openForm(t);if(a==='ag')return $('#gd').showModal();
 if(a==='tog'){t.done=t.done||{};t.done[d]=!t.done[d];if(t.done[d])toast('+10 XP 🎉 '+MSG[Math.floor(Math.random()*MSG.length)])}
 else if(a==='del'){if(!confirm('حذف هذه المهمة؟'))return;S.tasks=S.tasks.filter(x=>x!==t)}
 else if(a==='dg')S.goals.splice(+i,1);
 else if(a==='snz')return snooze(t,+m);
 else if(a==='perm')return initN().then(()=>{if(!LN()&&'Notification'in window)Notification.requestPermission();toast('تم طلب الإذن')});
 else if(a==='test')return notifyNow({title:'🔔 نحرنا',body:'هذا إشعار تجريبي'});
 else if(a==='reset'){if(!confirm('سيتم حذف كل البيانات. متأكد؟'))return;S={tasks:[],goals:[],set:S.set}}
 commit()});
document.addEventListener('change',e=>{const s=e.target.dataset.s;if(s){S.set[s]=e.target.type==='checkbox'?e.target.checked:e.target.value;commit()}else if(e.target.dataset.v){vd=e.target.value||vd;R()}});
// ---- Notifications ----
async function initN(){const n=LN();if(!n)return;try{await n.requestPermissions();
 for(const[k,v]of Object.entries(SOUNDS))await n.createChannel({id:'nharna_'+k,name:'نحرنا - '+v[0],importance:5,vibration:true,...(v[1]?{sound:v[1]}:{})});
 await n.registerActionTypes({types:[{id:'SNOOZE',actions:[5,10,15].map(x=>({id:'s'+x,title:'غفوة '+x+' د'}))}]});
 n.addListener('localNotificationActionPerformed',e=>{const x=+String(e.actionId).slice(1),t=S.tasks.find(k=>k.id===(e.notification.extra||{}).tid);if(x&&t)snooze(t,x)})}catch(err){console.warn(err)}}
async function sync(){const n=LN();if(!n)return;try{const p=await n.getPending();if(p.notifications.length)await n.cancel({notifications:p.notifications.map(x=>({id:x.id}))});
 if(!S.set.remind)return;const L=[],ch='nharna_'+S.set.sound;
 for(const t of S.tasks){if(!t.remind)continue;const at=new Date(t.date+'T'+t.time),[h,mi]=t.time.split(':').map(Number);
  const b={title:'⏰ '+t.title,body:t.desc||CATS[t.cat][1],channelId:ch,actionTypeId:'SNOOZE',extra:{tid:t.id}};
  if(t.rec==='none'){if(at>new Date())L.push({...b,id:t.n*10,schedule:{at,allowWhileIdle:true}})}
  else if(t.rec==='daily')L.push({...b,id:t.n*10,schedule:{at,every:'day',allowWhileIdle:true}});
  else if(t.rec==='weekly')L.push({...b,id:t.n*10,schedule:{at,every:'week',allowWhileIdle:true}});
  else t.days.forEach((w,i)=>L.push({...b,id:t.n*10+i,schedule:{on:{weekday:w+1,hour:h,minute:mi},allowWhileIdle:true}}))}
 if(L.length)await n.schedule({notifications:L})}catch(err){console.warn(err)}}
function notifyNow(o,t){const n=LN();if(n)n.schedule({notifications:[{...o,id:Date.now()%2e9,channelId:'nharna_'+S.set.sound,schedule:{at:new Date(Date.now()+1500)}}]}).catch(()=>{});
 else{toast(o.title+' — '+o.body,t);if('Notification'in window&&Notification.permission==='granted')new Notification(o.title,{body:o.body})}}
function snooze(t,m){const n=LN();toast('تم التأجيل '+m+' دقائق ⏳');
 if(n)n.schedule({notifications:[{id:Date.now()%2e9,title:'⏰ '+t.title,body:'تذكير مؤجل',channelId:'nharna_'+S.set.sound,actionTypeId:'SNOOZE',extra:{tid:t.id},schedule:{at:new Date(Date.now()+m*6e4),allowWhileIdle:true}}]}).catch(()=>{});
 else setTimeout(()=>notifyNow({title:'⏰ '+t.title,body:'تذكير مؤجل'},t),m*6e4)}
setInterval(()=>{if(!S.set.remind)return;const now=new Date(),ds=dk(now),hm=now.toTimeString().slice(0,5);
 tasksOn(ds).forEach(t=>{const k=t.id+ds+t.time;if(t.remind&&t.time===hm&&!done(t,ds)&&!fired[k]){fired[k]=1;if(!LN())notifyNow({title:'⏰ '+t.title,body:t.desc||CATS[t.cat][1]},t)}})},15000);
R();initN().then(sync);
