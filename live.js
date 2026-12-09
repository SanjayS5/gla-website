/* GLA live content: loads everything the admin panel manages from Supabase,
   puts it into the page, then starts the page's own scripts.
   If Supabase can't be reached, the built-in content stays. */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const para=v=>esc(v).replace(/\n+/g,'<br>');

/* Nepali (B.S.) date for any day. Month lengths 2082–2099 B.S.; 1 Baisakh 2082 = 14 April 2025 */
const BSM={2082:[31,31,32,31,31,31,30,29,30,29,30,30],2083:[31,31,32,31,31,31,30,29,30,29,30,30],2084:[31,31,32,31,31,30,30,30,29,30,30,30],2085:[31,32,31,32,30,31,30,30,29,30,30,30],2086:[30,32,31,32,31,30,30,30,29,30,30,30],2087:[31,31,32,31,31,31,30,29,30,30,30,30],2088:[30,31,32,32,30,31,30,30,29,30,30,30],2089:[30,32,31,32,31,30,30,30,29,30,30,30],2090:[30,32,31,32,31,30,30,30,29,30,30,30],2091:[31,31,32,31,31,31,30,30,29,30,30,30],2092:[30,31,32,32,31,30,30,30,29,30,30,30],2093:[30,32,31,32,31,30,30,30,29,30,30,30],2094:[31,31,32,31,31,30,30,30,29,30,30,30],2095:[31,31,32,31,31,31,30,29,30,30,30,30],2096:[30,31,32,32,31,30,30,29,30,29,30,30],2097:[31,32,31,32,31,30,30,30,29,30,30,30],2098:[31,31,32,31,31,31,29,30,29,30,29,31],2099:[31,31,32,31,31,31,30,29,29,30,30,30]};
const MEN=['Baisakh','Jestha','Asar','Shrawan','Bhadra','Asoj','Kartik','Mangsir','Poush','Magh','Falgun','Chaitra'];
const MNE=['बैशाख','जेठ','असार','साउन','भदौ','असोज','कात्तिक','मंसिर','पुस','माघ','फागुन','चैत'];
const ndg=n=>String(n).replace(/\d/g,d=>'०१२३४५६७८९'[d]);
const toBS=iso=>{const [Y,M,D]=String(iso).slice(0,10).split('-').map(Number);let n=Math.round((Date.UTC(Y,M-1,D)-Date.UTC(2025,3,14))/864e5),y=2082,m=0;if(isNaN(n)||n<0)return null;
 while(BSM[y]){if(n<BSM[y][m])return{y,m,d:n+1};n-=BSM[y][m];if(++m>11){m=0;y++}}return null};
window.GLA_toBS=toBS;
const todayISO=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kathmandu'}).format(new Date());

/* Old-site photos (gla.edu.np/...) moved: try the old server, then hide the picture */
document.addEventListener('error',e=>{const im=e.target;if(!(im instanceof HTMLImageElement))return;
 if(/^https?:\/\/(www\.)?gla\.edu\.np\//.test(im.src)&&!im.dataset.tried){im.dataset.tried=1;im.src=im.src.replace(/^https?:\/\/(www\.)?gla\.edu\.np\//,'https://mail.gla.edu.np/');return}
 const fig=im.closest('#gal figure');if(fig){fig.remove();return}im.style.display='none'},true);

/* Set English text and, if given, Nepali text on an element */
const put=(el,en,ne,html)=>{if(!el||en==null||en==='')return;if(html)el.innerHTML=en;else el.textContent=en;el.dataset.en=el.innerHTML;
 if(ne){el.dataset.ne=html?ne:esc(ne)}else delete el.dataset.ne};
const tr=(en,ne)=>ne?` data-ne="${esc(ne)}"`:'';

const CSS=`
.lteam{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px}
.lteam figure{margin:0;background:#fff;border:1px solid var(--line);border-radius:18px;overflow:hidden;text-align:center;box-shadow:0 8px 22px rgba(10,26,74,.06)}
.lteam img{width:100%;aspect-ratio:1;object-fit:cover;background:var(--off)}
.lteam figcaption{padding:12px}.lteam b{display:block;color:var(--navy)}.lteam span{font-size:14px;color:var(--mut)}
.csec .ph img{width:100%;height:100%;object-fit:cover;border-radius:18px}
.csec .ph{aspect-ratio:4/3;border-radius:18px;overflow:hidden;box-shadow:var(--sh)}
.csec.left .two>div:first-child{order:2}
.mwm h3{color:#fff;font-size:22px;margin:0 0 6px}.mwm small{color:var(--gold2);font-weight:600}
.evnone{color:var(--mut);font-size:15px}
.fbsend{display:flex;gap:10px;align-items:center;margin-top:10px;flex-wrap:wrap}.fbsend input{flex:1;min-width:160px}
.fbmsg{font-size:14.5px;margin:8px 0 0}`;

async function load(){
 const C=window.GLA_CONFIG;if(!C||!C.url||!window.supabase)return null;
 const db=supabase.createClient(C.url,C.anonKey);window.GLA_DB=db;
 const q=(t,o,asc=true)=>db.from(t).select('*').order(o,{ascending:asc});
 const names=['settings','slides','notices','events','facilities','campus','achievements','news','gallery','memories','alerts','sections','team'];
 const res=await Promise.all([db.from('settings').select('*'),q('slides','sort'),q('notices','date',false),q('events','date'),q('facilities','sort'),db.from('campus').select('*'),q('achievements','sort'),q('news','sort'),q('gallery','sort'),q('memories','date',false),q('alerts','created_at',false),q('sections','sort'),q('team','sort')]);
 if(res[0].error)return null; // not connected at all
 const D={};names.forEach((n,i)=>D[n]=res[i].error?null:res[i].data);return D;
}

function render(D){
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
 const S={};(D.settings||[]).forEach(r=>{if(r.value!=null&&String(r.value).trim()!=='')S[r.key]=String(r.value).trim()});
 const today=todayISO();

 /* Emergency announcement */
 const al=(D.alerts||[]).find(a=>a.active!=='No'&&a.message&&(!a.expires||a.expires>=today));
 if(al){const d=document.createElement('div');d.className='alert';d.id='alert';d.setAttribute('role','region');d.setAttribute('aria-label','Announcement');
  d.innerHTML=`<div class="wrap"><b data-ne="सूचना">Notice</b><span${tr(0,al.message_ne)}>${esc(al.message)}</span>${al.link?`<a href="${esc(al.link)}" style="color:#fff;font-weight:700">More →</a>`:''}<button aria-label="Close announcement">×</button></div>`;
  d.querySelector('button').onclick=()=>d.remove();const tb=$('.topbar');tb?tb.before(d):document.body.prepend(d)}

 /* Hero */
 put($('.hero .kicker'),S.hero_kicker,S.hero_kicker_ne);
 if(S.hero_title||S.hero_highlight){const h=$('#h1');h.innerHTML=`${esc(S.hero_title||'')} ${S.hero_highlight?`<em>${esc(S.hero_highlight)}</em>`:''}`.trim();h.dataset.en=h.innerHTML;
  if(S.hero_title_ne||S.hero_highlight_ne)h.dataset.ne=`${esc(S.hero_title_ne||'')} ${S.hero_highlight_ne?`<em>${esc(S.hero_highlight_ne)}</em>`:''}`.trim();else delete h.dataset.ne}
 put($('.hero .htext > p'),S.tagline,S.tagline_ne);
 const sl=(D.slides||[]).filter(s=>s.image);
 if(sl.length){$$('.hero .slide').forEach(s=>s.remove());const hero=$('.hero');
  hero.prepend(...sl.map((s,i)=>{const d=document.createElement('div');d.className='slide'+(i?'':' on');d.innerHTML=`<img src="${esc(s.image)}" alt="${esc(s.caption||'Gokarneshwor Light Academy')}"${i?' loading="lazy"':''}>`;return d}));
  const dots=$('#dots');if(sl.length>1){dots.innerHTML=sl.map((s,i)=>`<button class="${i?'':'on'}" aria-label="Photo ${i+1}"></button>`).join('');dots.hidden=false}}
 const nts=(D.notices||[]).filter(n=>n.title);
 if(nts.length){const gc=$$('.hcards a.gc b')[0];if(gc)put(gc,nts[0].title,nts[0].title_ne)}

 /* Numbers */
 const stat=(i,v)=>{const b=$$('.stats b')[i];if(!b||!v)return;b.dataset.n=String(v).replace(/\D/g,'');b.textContent=v+(b.dataset.s||'')};
 stat(0,S.stat_est);stat(1,S.stat_students);stat(2,S.stat_staff);

 /* About */
 const ab=$('#about');
 put(ab.querySelector('h2'),S.about_title,S.about_title_ne);
 const aps=ab.querySelectorAll('.rv > p');put(aps[0],S.about_story,S.about_story_ne);put(aps[1],S.about_teach,S.about_teach_ne);
 if(S.values_list){const vs=S.values_list.split(',').map(x=>x.trim()).filter(Boolean);ab.querySelector('.values').innerHTML=vs.map(v=>`<span>${esc(v)}</span>`).join('');window.GLA_VAL=vs.concat(S.motto?[S.motto]:[])}
 const vm=ab.querySelectorAll('.vm p');put(vm[0],S.history,S.history_ne);put(vm[1],S.vision,S.vision_ne);put(vm[2],S.mission,S.mission_ne);
 if(S.about_photo){const im=ab.querySelector('.frame img');if(im)im.src=S.about_photo}
 if(S.stat_est){const sb=ab.querySelector('.seal b');if(sb)sb.textContent=S.stat_est}

 /* Principal */
 const pr=$('#principal');
 if(S.principal_photo){const ph=pr.querySelector('.ph');ph.innerHTML=`<img src="${esc(S.principal_photo)}" alt="${esc(S.principal_name||'Principal')}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">`}
 put(pr.querySelector('h2'),S.principal_title,S.principal_title_ne);
 put(pr.querySelector('blockquote'),S.principal_msg1,S.principal_msg1_ne);
 const pm=[S.principal_msg2,S.principal_msg3].filter(Boolean),pmn=[S.principal_msg2_ne,S.principal_msg3_ne].filter(Boolean);
 if(pm.length){const p=pr.querySelector('.rv > p');put(p,pm.map(esc).join('<br><br>'),pmn.length?pmn.map(esc).join('<br><br>'):'',true)}
 put(pr.querySelector('.sig b'),S.principal_name);

 /* Notice board */
 const CAT={exam:['Examination','परीक्षा'],gen:['General','सामान्य'],adm:['Admission','भर्ना']};
 const catOf=c=>{c=String(c||'').toLowerCase();return c.startsWith('exam')?'exam':c.startsWith('adm')?'adm':'gen'};
 if(nts.length){const board=$('#board'),none=$('#noadm');
  board.innerHTML=nts.map(n=>{const c=catOf(n.category),b=n.date?toBS(n.date):null;
   const when=n.date?new Date(n.date+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})+(b?` · ${b.d} ${MEN[b.m]} ${b.y}`:''):'';
   return `<div class="nt" data-c="${c}" data-body="${esc(n.body||'')}" data-file="${esc(n.file_url||'')}"><span class="cat c-${c}"${tr(0,CAT[c][1])}>${CAT[c][0]}</span><div><h4${tr(0,n.title_ne)}>${esc(n.title)}</h4><small>${esc(when)}</small></div>${n.file_url?`<a href="${esc(n.file_url)}" target="_blank" rel="noopener">${/\.pdf($|\?)/i.test(n.file_url)?'PDF':'Open'} →</a>`:'<a href="#notices">Read →</a>'}</div>`}).join('');
  if(none)board.append(none);if(none)none.classList.toggle('hide',nts.some(n=>catOf(n.category)==='adm'))}

 /* Upcoming events (real ones only, from today on) */
 {const cal=$('#notices .cal'),evs=(D.events||[]).filter(e=>e.title&&(!e.date||e.date>=today)).slice(0,5);
  cal.querySelectorAll('.ev,p').forEach(x=>x.remove());
  cal.insertAdjacentHTML('beforeend',evs.length?evs.map(e=>{const b=e.date?toBS(e.date):null;
   return `<div class="ev"><time><b>${b?String(b.d).padStart(2,'0'):'–'}</b><span${b?tr(0,MNE[b.m]):''}>${b?MEN[b.m]:''}</span></time><div><h4${tr(0,e.title_ne)}>${esc(e.title)}</h4><p>${esc(e.place||'')}</p></div></div>`}).join(''):'<p class="evnone" data-ne="नयाँ कार्यक्रम चाँडै यहाँ देखिनेछन्।">New events will appear here soon.</p>')}

 /* Facilities and school map */
 const fac=(D.facilities||[]).filter(f=>f.title&&String(f.category||'').toLowerCase()!=='festival');
 if(fac.length)window.GLA_FAC=fac.map(f=>[f.icon||'⭐',f.title,f.body||'',f.image||'']);
 if(D.campus&&D.campus.length){window.GLA_ZN={};D.campus.forEach(z=>{if(z.key)window.GLA_ZN[z.key]=[z.title||'',z.body||'',z.image||'']})}

 /* Achievements */
 const ach=(D.achievements||[]).filter(a=>a.title);
 if(ach.length)$('#achieve .tl').innerHTML=ach.map(a=>`<div class="ach rv"><span class="yr">${esc(a.year||'')}</span><h3${tr(0,a.title_ne)}>${esc(a.title)}</h3><p>${esc(a.body||'')}</p></div>`).join('');

 /* News */
 const nw=(D.news||[]).filter(n=>n.title);
 if(nw.length)$('#news .news').innerHTML=nw.map(n=>`<article class="nw rv tilt"><span class="tag">${esc([n.icon,n.tag].filter(Boolean).join(' ')||'News')}</span><h3${tr(0,n.title_ne)}>${esc(n.title)}</h3><p>${esc(n.body||'')}</p>${n.link?`<a href="${esc(n.link)}" target="_blank" rel="noopener" style="font-weight:600">Read more →</a>`:''}</article>`).join('');

 /* Gallery */
 const ga=(D.gallery||[]).filter(g=>g.image);
 if(ga.length)$('#gal').innerHTML=ga.map(g=>`<figure class="ph"><img src="${esc(g.image)}" alt="${esc(g.caption||'School photo')}" loading="lazy"><figcaption>${esc(g.caption||'')}</figcaption></figure>`).join('');

 /* Memory Wall: a memory from this date in past years, otherwise a featured one */
 const mw=$('#memory .mw');
 if(mw){mw.querySelectorAll('.sample').forEach(x=>x.closest('p').remove());
  const md=today.slice(5),ms=(D.memories||[]).filter(m=>m.title||m.image);
  const m=ms.find(x=>x.date&&x.date.slice(5)===md&&x.date<today)||ms.find(x=>x.featured==='Yes')||ms[0];
  if(m){if(m.image)mw.querySelector('.ph img').src=m.image;const y=m.date?m.date.slice(0,4):'';const t=mw.querySelector('.t > p');
   const box=document.createElement('div');box.className='mwm';box.innerHTML=`<small>${m.date&&m.date.slice(5)===md?'On this day in '+esc(y):'Featured memory'+(y?' · '+esc(y):'')}</small><h3>${esc(m.title||'')}</h3><p>${para(m.body||'')}</p>`;
   t.replaceWith(box)}}

 /* Custom sections (after the gallery) and team */
 let after=$('#life');
 (D.sections||[]).filter(s=>s.heading).forEach(s=>{const id='s'+s.id,sec=document.createElement('section');sec.className='band csec'+(s.image_side==='Left'?' left':'');sec.id=id;
  sec.innerHTML=`<div class="wrap ${s.image?'two':''}"><div class="rv"><h2${tr(0,s.heading_ne)}>${esc(s.heading)}</h2><p${tr(0,s.body_ne?para(s.body_ne):'')}>${para(s.body||'')}</p></div>${s.image?`<div class="ph rv"><img src="${esc(s.image)}" alt="${esc(s.heading)}" loading="lazy"></div>`:''}</div>`;
  if(s.body_ne)sec.querySelector('p').dataset.ne=para(s.body_ne);
  after.after(sec);after=sec;
  if(s.in_menu==='Yes'){const li=document.createElement('li');li.innerHTML=`<a href="#${id}"${tr(0,s.heading_ne)}>${esc(s.heading)}</a>`;const m=$('.menu');const last=m.lastElementChild;m.insertBefore(li,last)}});
 const tm=(D.team||[]).filter(t=>t.name&&t.show_on_home!=='No');
 if(tm.length){const sec=document.createElement('section');sec.className='band';sec.id='team';
  sec.innerHTML=`<div class="wrap"><div class="kicker" data-ne="हाम्रो टोली">Our team</div><h2 data-ne="हाम्रा शिक्षक तथा कर्मचारी">Our teachers and staff</h2><div class="lteam">${tm.map(t=>`<figure class="rv">${t.image?`<img src="${esc(t.image)}" alt="${esc(t.name)}" loading="lazy">`:''}<figcaption><b>${esc(t.name)}</b><span>${esc(t.role||'')}</span></figcaption></figure>`).join('')}</div></div>`;
  after.after(sec)}

 /* Contact details everywhere */
 if(S.phone){const tel=S.phone.replace(/[^\d+]/g,'');$$('a[href^="tel:"]').forEach(a=>{a.href='tel:'+tel;if(/\d{2}-?\d{5,}/.test(a.textContent))a.innerHTML=a.innerHTML.replace(/\d[\d\- ]{6,}\d/,esc(S.phone))})}
 if(S.email){$$('a[href^="mailto:"]').forEach(a=>{a.href='mailto:'+S.email;if(a.textContent.includes('@'))a.innerHTML=a.innerHTML.replace(/[\w.+-]+@[\w.-]+/,esc(S.email))})}
 if(S.address){const ad=$$('#contact .ci span')[0];if(ad){const b=ad.querySelector('b');ad.innerHTML='';ad.append(b,document.createTextNode(S.address))}}
 $$('footer a').forEach(a=>{if(/facebook/i.test(a.textContent)&&S.facebook)a.href=S.facebook;if(/youtube/i.test(a.textContent)&&S.youtube)a.href=S.youtube});

 /* Sections the admin chose to hide */
 (S.hidden_sections||'').split(',').map(x=>x.trim()).filter(Boolean).forEach(id=>{const s=document.getElementById(id);if(s&&s.tagName==='SECTION'){s.hidden=true;s.style.display='none'}
  $$(`a[href="#${id}"]`).forEach(a=>{const li=a.closest('.menu li, .sub li');if(li&&a.closest('.menu'))li.remove()})});

 /* "Sample" labels are not needed once the site is live */
 $$('.sample').forEach(x=>x.remove());
}

/* Feedback form: sends to the private admin inbox */
function wireFeedback(){const fb=$('#contact .fb');if(!fb||!window.GLA_DB)return;const ta=fb.querySelector('textarea');
 const row=document.createElement('div');row.className='fbsend';row.innerHTML='<input id="fbc" placeholder="Name or phone (optional)" aria-label="Name or phone, optional"><button class="btn gold" id="fbs" type="button" data-ne="पठाउनुहोस्">Send</button>';
 ta.after(row);const msg=document.createElement('p');msg.className='fbmsg';msg.setAttribute('role','status');row.after(msg);
 row.querySelector('#fbs').onclick=async()=>{const t=ta.value.trim();if(!t){ta.focus();return}const b=row.querySelector('#fbs');b.disabled=true;
  const cat=(fb.querySelector('#fbo .on')||{}).textContent||'';
  const {error}=await window.GLA_DB.from('feedback').insert({category:cat,message:t,contact:$('#fbc').value.trim()});b.disabled=false;
  if(error){msg.textContent='Sorry, it could not be sent. Please call the school.';return}ta.value='';$('#fbc').value='';msg.textContent='Thank you! Your feedback has reached the school.'}}

/* Start the page's own scripts after the content is in place */
function start(){$$('script[type="text/x-gla"]').forEach(old=>{const s=document.createElement('script');s.textContent=old.textContent;old.replaceWith(s)});
 const ld=$('#loader');if(ld)setTimeout(()=>ld.classList.add('done'),200)}

let done=false;const go=D=>{if(done)return;done=true;try{if(D)render(D)}catch(e){console.error('GLA live content',e)}start();try{if(D)wireFeedback()}catch(e){}};
const ready=new Promise(r=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',r):r());
setTimeout(()=>ready.then(()=>go(null)),5000);
load().then(D=>ready.then(()=>go(D)),()=>ready.then(()=>go(null)));
})();
