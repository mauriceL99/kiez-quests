'use strict';
{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem('kq_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('kq_'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('kq_'+k)}catch(e){}}};
const ic=(n,c='')=>`<svg class="ic ${c}"><use href="#i-${n}"/></svg>`;
const km=(a,b)=>{const R=6371,t=Math.PI/180,dl=(b.lat-a.lat)*t,dn=(b.lng-a.lng)*t;const h=Math.sin(dl/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
const fmtKm=d=>d<1?Math.round(d*1000/10)*10+' m':d.toFixed(1).replace('.',',')+' km';
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=window.navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;

/* ---------- Konstanten ---------- */
const ICONS=['coffee','food','bottle','shirt','box','home','flower','gift','bag','recycle','star'];
const TPL=[['coffee','Bring mir Kaffee','Iced Americano bitte. Ich bin so müde.',2],['food','Döner-Mission','Einmal mit alles und scharf.',2],['bottle','Späti-Run','Club-Mate und was Süßes.',1],['shirt','Reinigung abholen','Bitteeeee',2],['box','Paket abholen','Liegt in der Packstation.',2],['home','Möbel aufbauen','Die Wohnung richtet sich nicht von allein ein.',4],['flower','Blumen besorgen','Überrasch mich.',3],['gift','Ich will ein Geschenk','Jetzt SOFORT.',3],['bag','Einkauf erledigen','Liste schicke ich dir gleich.',2],['recycle','Pfand wegbringen','Die Tüten stehen im Flur.',1],['star','Eigene Quest','',2]];
const COLORS=['#f5a3c7','#4fe3c1','#ffcf4a','#7fb8ff'];
const LEVELS=[[0,'Kiez-Neuling'],[8,'Späti-Stammgast'],[20,'Ringbahn-Profi'],[40,'Kiez-Legende'],[75,'Held:in von Berlin'],[120,'Endgegner der Herzen']];
const STAT={open:'Neu',accepted:'Unterwegs',done:'Prüfen',confirmed:'Erfüllt',declined:'Abgelehnt'};
const BERLIN={lat:52.507,lng:13.405};

/* ---------- Zustand ---------- */
const sb=supabase.createClient(KQ.url,KQ.key,{auth:{persistSession:false,autoRefreshToken:false}});
let code=LS.get('code',null),me=LS.get('pid',null);
const S={players:{},quests:{}};
let ready=false,tab=LS.get('tab','mine'),sel=null,pick=null,draft=null,busy=false,pos=null,lastLocSent=null,channel=null,loadSeq=0;
let firstLoad=!LS.get('init_'+code,false);
let notified=new Set(LS.get('notified',[]));const shown=new Set();const arrived=new Set();

const meP=()=>S.players[me]||null;
const nick=id=>S.players[id]?.nick||'Jemand';
const color=id=>{const c=S.players[id]?.color;return COLORS.includes(c)?c:COLORS[0]};
const letter=id=>(nick(id).trim()[0]||'?').toUpperCase();
const others=()=>Object.values(S.players).filter(p=>p.id!==me);
const qs=()=>Object.values(S.quests);
const earned=id=>qs().filter(q=>q.to_id===id&&q.status==='confirmed').reduce((a,q)=>a+(+q.hearts||0),0);
const level=h=>{let i=0;LEVELS.forEach((l,j)=>{if(h>=l[0])i=j});return{i,name:LEVELS[i][1],next:LEVELS[i+1]?.[0]??null,cur:LEVELS[i][0]}};
const safeIcon=k=>ICONS.includes(k)?k:'star';
const num=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v||0)));
const ts=v=>v?Date.parse(v):0;
const validPlace=p=>p&&isFinite(+p.lat)&&isFinite(+p.lng);
const fmtCode=c=>String(c||'').replace(/(.{4})(?=.)/g,'$1-');

/* ---------- Backend ---------- */
async function rpc(fn,args){const{data,error}=await sb.rpc(fn,args);if(error)throw error;return data}
function errMsg(e){const m=(e&&(e.message||e.details))||'';
 if(m.includes('crew_not_found'))return'Diesen Code gibt es nicht. Prüf die Schreibweise.';
 if(m.includes('player_not_found'))return'Dein Spieler wurde nicht gefunden. Melde dich neu an.';
 if(m.includes('action_not_allowed'))return'Das geht gerade nicht mehr, der Stand hat sich geändert.';
 if(m.includes('crew_full'))return'Die Crew ist voll.';
 if(m.includes('image_invalid'))return'Das Foto ist zu groß. Versuch ein anderes.';
 if(!navigator.onLine)return'Keine Verbindung. Versuch es gleich nochmal.';
 return'Hat nicht geklappt. Versuch es nochmal.'}
async function act(fn){if(busy)return;busy=true;try{await fn()}catch(e){console.warn(e);toast(errMsg(e));if(String(e?.message).includes('action_not_allowed'))load()}finally{busy=false;render()}}
async function load(){if(!code)return;const seq=++loadSeq;
 try{const d=await rpc('kq_state',{p_code:code});if(seq!==loadSeq)return;
  const P={};(d.players||[]).forEach(p=>P[p.id]=p);S.players=P;
  const Q={};(d.quests||[]).forEach(q=>Q[q.id]=q);S.quests=Q;
  ready=true;afterData()}
 catch(e){console.warn(e);const m=String(e?.message||'');if(m.includes('crew_not_found')){logout();toast('Crew nicht gefunden. Gib den Code neu ein.')}else if(!ready){$('#view').innerHTML='<div class="empty"><b>Verbindung hakt</b>Die Daten kommen gerade nicht durch. Es wird weiter versucht.</div>'}}}
function sync(){load();try{channel&&channel.send({type:'broadcast',event:'sync',payload:{}})}catch(e){}}
async function connect(){if(channel)try{sb.removeChannel(channel)}catch(e){}
 const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('kq:'+code)))).slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('');
 channel=sb.channel('kq-'+h,{config:{broadcast:{self:false}}});channel.on('broadcast',{event:'sync'},()=>load()).subscribe()}

/* ---------- UI-Helfer ---------- */
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3400)}
function openSheet(h,lock){$('#sheet').innerHTML=h;$('#sheetbg').classList.add('on');$('#sheetbg').dataset.lock=lock?'1':''}
function closeSheet(){$('#sheetbg').classList.remove('on')}
const sheetOpen=()=>$('#sheetbg').classList.contains('on');
function rel(t){const d=(Date.now()-t)/6e4;if(d<1)return'gerade eben';if(d<60)return'vor '+Math.round(d)+' Min';if(d<1440)return'vor '+Math.round(d/60)+' Std';return new Date(t).toLocaleDateString('de-DE',{day:'numeric',month:'short'})}
function dl(t){const m=(t-Date.now())/6e4;if(m<0)return['Frist abgelaufen',1];if(m<60)return['noch '+Math.max(1,Math.round(m))+' Min',m<20];if(m<1440)return['noch '+Math.round(m/60)+' Std',0];return['bis '+new Date(t).toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'}),0]}
function route(p){if(!validPlace(p))return'';const n=p.name?'&q='+encodeURIComponent(p.name):'';return`https://maps.apple.com/?daddr=${+p.lat},${+p.lng}${n}&dirflg=w`}
function distTxt(q){const p=q.place;if(!validPlace(p))return'';if(pos)return fmtKm(km(pos,p))+' entfernt';const b=meP()?.base;if(validPlace(b))return fmtKm(km(b,p))+' von deiner Basis';return''}

/* ---------- Karte ---------- */
let gta=LS.get('gta',true);let poiLayers=[];
const map=new maplibregl.Map({container:'map',style:KQ.style,center:[BERLIN.lng,BERLIN.lat],zoom:13,attributionControl:{compact:true},pitchWithRotate:false,dragRotate:false});
map.touchZoomRotate.disableRotation();
function restyle(){const st=map.getStyle();if(!st)return;poiLayers=st.layers.filter(l=>l['source-layer']==='poi'&&l.type==='symbol').map(l=>l.id);
 if(!gta)return;
 const set=(id,p,v)=>{try{map.setPaintProperty(id,p,v)}catch(e){}};
 for(const l of st.layers){const id=l.id,sl=l['source-layer']||'';
  if(l.type==='background')set(id,'background-color','#c6cef0');
  else if(l.type==='fill'){
   if(sl==='water'||/water/.test(id))set(id,'fill-color','#8fd0ee');
   else if(sl==='park'||/park|grass|wood|forest|scrub|wetland|cemetery|pitch|garden|meadow/.test(id))set(id,'fill-color','#8ccf8c');
   else if(sl==='building'||/building/.test(id)){set(id,'fill-color','#8d9bd6');set(id,'fill-outline-color','#7684c8')}
   else if(sl==='landuse'||sl==='landcover')set(id,'fill-color','#bcc6ee');
   else if(/aeroway/.test(id))set(id,'fill-color','#b3bde8')}
  else if(l.type==='fill-extrusion')set(id,'fill-extrusion-color','#8d9bd6');
  else if(l.type==='line'){
   if(sl==='waterway'||/water|river|canal|stream/.test(id))set(id,'line-color','#8fd0ee');
   else if(sl==='transportation'||/road|highway|street|bridge|tunnel|path|motorway|trunk|primary|secondary|tertiary|minor|service|link/.test(id)){
    if(/rail|transit/.test(id))set(id,'line-color','#5a63a8');
    else set(id,'line-color',/casing|outline/.test(id)?'#a7b2e6':'#f4f6ff')}
   else if(sl==='boundary')set(id,'line-color','#6b74b8')}
  else if(l.type==='symbol'&&(sl==='place'||sl==='transportation_name'||sl==='water_name')){set(id,'text-color','#232857');set(id,'text-halo-color','#d6dcf6')}
 }}
map.on('style.load',()=>{restyle();renderMarkers()});
map.on('styledata',()=>{if(!poiLayers.length){const st=map.getStyle();if(st)poiLayers=st.layers.filter(l=>l['source-layer']==='poi'&&l.type==='symbol').map(l=>l.id)}});
$('#styleBtn').onclick=()=>{gta=!gta;LS.set('gta',gta);map.setStyle(KQ.style);toast(gta?'Spielkarten-Look':'Normale Karte')};
map.on('mouseenter',()=>{});
map.on('mousemove',e=>{if(!poiLayers.length)return;const f=map.queryRenderedFeatures(e.point,{layers:poiLayers});map.getCanvas().style.cursor=pick?'crosshair':f.length?'pointer':''});
map.on('click',async e=>{
 const f=poiLayers.length?map.queryRenderedFeatures([[e.point.x-12,e.point.y-12],[e.point.x+12,e.point.y+12]],{layers:poiLayers}).find(x=>x.properties&&x.properties.name):null;
 if(pick){const cb=pick.cb;stopPick();let place;
  if(f){const [lng,lat]=f.geometry.coordinates;place={name:f.properties.name,addr:'',lat:+lat.toFixed(6),lng:+lng.toFixed(6),kind:f.properties.class||f.properties.subclass||''}}
  else place={name:'Markierter Ort',addr:'',lat:+e.lngLat.lat.toFixed(6),lng:+e.lngLat.lng.toFixed(6)};
  cb(place);reverse(place).then(()=>cb(place,true));return}
 if(f){poiPopup(f);return}
 if(sel){sel=null;render()}});
function poiPopup(f){const [lng,lat]=f.geometry.coordinates,p=f.properties;const place={name:p.name,addr:'',lat:+lat.toFixed(6),lng:+lng.toFixed(6),kind:p.class||p.subclass||''};
 const el=document.createElement('div');el.className='pp';el.innerHTML=`<b>${esc(p.name)}</b><small>${esc(kindDe(p.subclass||p.class))}</small><button class="btn pri" style="width:100%">Quest hier erstellen</button>`;
 const pop=new maplibregl.Popup({offset:12,maxWidth:'260px'}).setLngLat([lng,lat]).setDOMContent(el).addTo(map);
 el.querySelector('button').onclick=()=>{pop.remove();startNew({place});reverse(place).then(()=>{if(draft&&draft.place===place)render()})}}
const KIND={cafe:'Café',restaurant:'Restaurant',fast_food:'Imbiss',bar:'Bar',pub:'Kneipe',supermarket:'Supermarkt',convenience:'Späti / Kiosk',bakery:'Bäckerei',pharmacy:'Apotheke',chemist:'Drogerie',clothes:'Kleidung',dry_cleaning:'Reinigung',laundry:'Wäscherei',florist:'Blumenladen',kiosk:'Kiosk',post_office:'Post',parcel_locker:'Packstation',shop:'Laden',grocery:'Lebensmittel',beverages:'Getränke',hairdresser:'Friseur',ice_cream:'Eisdiele',park:'Park',furniture:'Möbel',hardware:'Baumarkt',doityourself:'Baumarkt',books:'Bücher',electronics:'Elektronik',station:'Bahnhof',platform:'Bahnsteig',stop_position:'Haltestelle',bus_stop:'Bushaltestelle',primary:'Straße',secondary:'Straße',tertiary:'Straße',residential:'Straße',living_street:'Straße',pedestrian:'Fußgängerzone',house:'Adresse',department_store:'Kaufhaus',mall:'Einkaufszentrum',variety_store:'Kramladen',alcohol:'Getränke',butcher:'Fleischerei',greengrocer:'Obst & Gemüse',deli:'Feinkost',shoes:'Schuhe',cosmetics:'Kosmetik',mobile_phone:'Handyladen',optician:'Optiker',gift:'Geschenke',toys:'Spielzeug',pet:'Tierbedarf',bicycle:'Fahrradladen',fuel:'Tankstelle',atm:'Geldautomat',bank:'Bank',cinema:'Kino',theatre:'Theater',nightclub:'Club',biergarten:'Biergarten'};
const kindDe=k=>KIND[k]||(k?String(k).replace(/_/g,' '):'Ort');
async function reverse(place){try{const r=await fetch(`https://photon.komoot.io/reverse?lat=${place.lat}&lon=${place.lng}&lang=de&limit=1`);const j=await r.json();const p=j.features?.[0]?.properties;if(!p)return;const st=[p.street,p.housenumber].filter(Boolean).join(' ');place.addr=[st,p.district||p.locality||p.city].filter(Boolean).join(', ');if(place.name==='Markierter Ort'&&(p.name||st))place.name=p.name||st}catch(e){}}

const markers=new Map();
function mkEl(cls,html){const el=document.createElement('div');el.className=cls;el.innerHTML=html;return el}
function setMarker(key,lnglat,make,update,anchor='bottom'){let m=markers.get(key);if(!m){const el=make();m=new maplibregl.Marker({element:el,anchor}).setLngLat(lnglat).addTo(map);markers.set(key,m)}else m.setLngLat(lnglat);update&&update(m.getElement());m._keep=true}
function pinColor(q){return q.status==='accepted'?'#4fe3c1':q.status==='done'?'#ffcf4a':'#ff5fa2'}
function renderMarkers(){markers.forEach(m=>m._keep=false);
 active().filter(q=>validPlace(q.place)).forEach(q=>setMarker('q'+q.id,[+q.place.lng,+q.place.lat],()=>{const el=mkEl('mk','<div class="b"></div><i class="d"></i>');el.addEventListener('click',ev=>{ev.stopPropagation();select(q.id,false)});return el},el=>{el.style.setProperty('--c',pinColor(q));el.classList.toggle('on',q.id===sel);const k=safeIcon(q.icon);if(el.dataset.k!==k){el.dataset.k=k;el.querySelector('.b').innerHTML=ic(k)}}));
 const b=meP()?.base;if(validPlace(b))setMarker('base',[b.lng,b.lat],()=>mkEl('basemk',ic('home')),null,'center');
 others().filter(p=>p.share_loc&&validPlace(p.loc)&&Date.now()-(+p.loc.at||0)<36e5).forEach(p=>setMarker('p'+p.id,[p.loc.lng,p.loc.lat],()=>mkEl('blip',''),el=>{el.style.background=color(p.id);el.textContent=letter(p.id);el.title=nick(p.id)+' · '+rel(+p.loc.at)},'center'));
 if(pos)setMarker('me',[pos.lng,pos.lat],()=>mkEl('me',''),null,'center');
 markers.forEach((m,k)=>{if(!m._keep){m.remove();markers.delete(k)}})}
function startPick(txt,cb){pick={cb};$('#picktxt').textContent=txt;$('#pick').classList.add('on');$('#mapcard').classList.remove('on');document.querySelector('.mapwrap').scrollIntoView({behavior:'smooth',block:'start'})}
function stopPick(){pick=null;$('#pick').classList.remove('on');renderMapcard()}
$('#pickx').onclick=stopPick;

/* ---------- Standort ---------- */
let watchId=null;
function startGeo(fly){if(!('geolocation' in navigator)){toast('Standort wird hier nicht unterstützt.');return}
 if(watchId!==null){if(pos&&fly)map.flyTo({center:[pos.lng,pos.lat],zoom:Math.max(map.getZoom(),15)});return}
 watchId=navigator.geolocation.watchPosition(p=>{const first=!pos;pos={lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy};LS.set('geo',true);$('#locate').classList.add('on');
  if(first&&fly)map.flyTo({center:[pos.lng,pos.lat],zoom:15});renderMarkers();shareLoc();checkArrival();if(first&&ready)render()},
  e=>{watchId=null;$('#locate').classList.remove('on');if(e.code===1){LS.set('geo',false);toast('Standort ist blockiert. Erlaube ihn in den iPhone-Einstellungen für Safari.')}},{enableHighAccuracy:true,maximumAge:15000,timeout:20000})}
$('#locate').onclick=()=>startGeo(true);
function shareLoc(){const p=meP();if(!p||!p.share_loc||!pos||!code)return;const now=Date.now();
 if(lastLocSent&&now-lastLocSent.t<60000&&km(lastLocSent,pos)<0.15)return;lastLocSent={...pos,t:now};
 rpc('kq_player_update',{p_code:code,p_player:me,p_patch:{loc:{lat:+pos.lat.toFixed(5),lng:+pos.lng.toFixed(5),at:now}}}).catch(()=>{})}
function checkArrival(){if(!pos)return;qs().filter(q=>q.to_id===me&&q.status==='accepted'&&validPlace(q.place)).forEach(q=>{if(!arrived.has(q.id)&&km(pos,q.place)<0.08){arrived.add(q.id);banner('Ziel erreicht',q.title,'Erledigen und Beweisfoto schicken',q.id)}})}

/* ---------- Quests ---------- */
function active(){return qs().filter(q=>['open','accepted','done'].includes(q.status))}
const sortQ=(a,b)=>(b.urg||0)-(a.urg||0)||ts(b.created_at)-ts(a.created_at);
function card(q,full){
 const from=q.from_id,toMe=q.to_id===me,self=q.from_id===q.to_id,st=STAT[q.status]?q.status:'open',id=esc(q.id);
 let m='';
 if(validPlace(q.place)){m+=`<span>${ic('pin')}${esc(q.place.name||'Ort')}${q.place.addr?' · '+esc(q.place.addr):''}</span>`}
 const dt=distTxt(q);if(dt)m+=`<span>${esc(dt)}</span>`;
 if(q.urg>0)m+=`<span class="stars">${'★'.repeat(num(q.urg,0,3))}</span>`;
 if(q.deadline&&['open','accepted'].includes(st)){const[t,l]=dl(ts(q.deadline));m+=`<span class="${l?'late':''}">${ic('clock')}${t}</span>`}
 m+=`<span class="chip ${st}">${STAT[st]}</span>`;
 m+=`<span>${toMe?(self?'an dich selbst':'von '+esc(nick(from))):'an '+esc(nick(q.to_id))} · ${rel(ts(q.created_at))}</span>`;
 if(q.redo&&st==='accepted')m+=`<span class="late">Nachbessern verlangt</span>`;
 let a='';
 if(full){const r=route(q.place);const rt=r&&['open','accepted'].includes(st)?`<a class="btn" href="${esc(r)}" target="_blank" rel="noopener">${ic('route')}Route</a>`:'';
  if(toMe&&st==='open')a=`<button class="btn pri" data-act="accept" data-id="${id}">${ic('check')}Annehmen</button><button class="btn" data-act="decline" data-id="${id}">Ablehnen</button>${rt}`;
  else if(toMe&&st==='accepted')a=`<button class="btn pri" data-act="done" data-id="${id}">${ic('cam')}Erledigt melden</button>${rt}`;
  else if(toMe&&st==='done'&&!self)a=`<span class="note">Beweis ist raus. Warte auf Bestätigung von ${esc(nick(from))}.</span>`;
  if(from===me&&st==='done')a=`<button class="btn ok" data-act="confirm" data-id="${id}">${ic('heart')}Bestätigen +${num(q.hearts,1,5)}</button><button class="btn" data-act="redo" data-id="${id}">Nachbessern</button>`;
  if(from===me&&!toMe&&['open','accepted'].includes(st))a+=`${rt}<button class="btn ghost" data-act="withdraw" data-id="${id}">Zurückziehen</button>`;
  if(self&&['open','accepted'].includes(st))a+=`<button class="btn ghost" data-act="withdraw" data-id="${id}">Löschen</button>`;
 }
 const pr=full&&['done','confirmed'].includes(st)&&(q.has_proof||q.proof_note)?`<div class="proof" data-proof="${id}">${q.has_proof?'<span class="note">Beweisfoto lädt …</span>':''}${q.proof_note?`<div>„${esc(q.proof_note)}“</div>`:''}</div>`:'';
 const apT=from===me?(toMe?'Test-Quest an dich selbst':'Belohnung für '+esc(nick(q.to_id))):esc(nick(from))+' wird das zu schätzen wissen';
 return`<article class="qc st-${st}${full&&q.id===sel?' sel':''}"${full?` id="qc-${id}"`:''} data-pick="${id}">${full&&st==='open'&&toMe?'<span class="tag">Neue Quest</span>':''}
 <div class="qh"><span class="lt" style="background:${color(from)}">${esc(letter(from))}</span><h3>${esc(q.title)}</h3>${ic(safeIcon(q.icon))}</div>
 <p class="ap">${ic('heart')}${apT} <b>+${num(q.hearts,1,5)}</b></p>
 ${q.note?`<p class="nt">${esc(q.note)}</p>`:''}
 ${full?`<div class="meta">${m}</div>`:''}${pr}${a?`<div class="acts">${a}</div>`:''}</article>`}
const proofCache={};
async function fillProofs(){for(const el of document.querySelectorAll('#view [data-proof]')){const id=el.dataset.proof;if(el.dataset.done)continue;el.dataset.done='1';if(!S.quests[id]?.has_proof)continue;
 try{const img=proofCache[id]||await rpc('kq_proof',{p_code:code,p_id:id});const sp=el.querySelector('.note');
  if(typeof img==='string'&&img.startsWith('data:image/')){proofCache[id]=img;const i=new Image();i.src=img;i.alt='Beweisfoto';sp?sp.replaceWith(i):el.prepend(i)}else if(sp)sp.textContent='Kein Foto gefunden.'}catch(e){}}}

/* ---------- Render ---------- */
function render(){
 const p=meP(),h=p?earned(me):0,L=level(h);
 $('#hearts').textContent=h;$('#lvl').textContent=p?L.name:'';
 const nOpen=qs().filter(q=>q.to_id===me&&q.status==='open').length,nCheck=qs().filter(q=>q.from_id===me&&q.to_id!==me&&q.status==='done').length;
 document.title=(nOpen+nCheck?`(${nOpen+nCheck}) `:'')+'Kiez Quests';
 try{if(navigator.setAppBadge){nOpen+nCheck?navigator.setAppBadge(nOpen+nCheck):navigator.clearAppBadge()}}catch(e){}
 const T=[['mine','Für mich',nOpen],['sent','Gesendet',nCheck],['new','+ Quest',0],['me','Profil',0]];
 $('#tabs').innerHTML=T.map(([k,l,n])=>`<button role="tab" class="${k==='new'?'new':''}" aria-selected="${tab===k}" data-tab="${k}">${l}${n?`<span class="cnt">${n}</span>`:''}</button>`).join('');
 renderMarkers();renderMapcard();
 if(!ready||!p)return;
 const v=$('#view');
 if(tab==='mine'){const l=qs().filter(q=>q.to_id===me&&['open','accepted','done'].includes(q.status)).sort(sortQ);
  v.innerHTML=`<h2 class="h2">Deine Quests</h2>`+(l.length?`<div class="list">${l.map(q=>card(q,1)).join('')}</div>`:`<div class="empty"><b>Alles ruhig im Kiez</b>Keine offenen Quests. Genieß es, solange es hält.</div>`);
  l.forEach(q=>{if(q.status==='open')markSeen(q.id+':open')})}
 else if(tab==='sent'){const l=qs().filter(q=>q.from_id===me&&q.to_id!==me&&['open','accepted','done'].includes(q.status)).sort((a,b)=>(b.status==='done')-(a.status==='done')||sortQ(a,b));
  v.innerHTML=`<h2 class="h2">Von dir verschickt</h2>`+(l.length?`<div class="list">${l.map(q=>card(q,1)).join('')}</div>`:`<div class="empty"><b>Noch keine Missionen</b>Tipp auf „+ Quest“ oder direkt auf einen Laden auf der Karte.</div>`)}
 else if(tab==='new')v.innerHTML=formHTML();
 else v.innerHTML=profileHTML();
 fillProofs()}
function renderMapcard(){const mc=$('#mapcard'),q=sel&&S.quests[sel];if(!q||!validPlace(q.place)||pick){mc.classList.remove('on');return}
 mc.innerHTML=`<button class="x" data-act="unsel" aria-label="Schließen">${ic('x')}</button>`+card(q,0);mc.classList.add('on')}
function select(id,fromList){const q=S.quests[id];if(!q)return;sel=id;
 const t=q.to_id===me&&['open','accepted','done'].includes(q.status)?'mine':q.from_id===me&&['open','accepted','done'].includes(q.status)?'sent':tab;
 if(t!==tab){tab=t;LS.set('tab',tab)}
 render();
 if(validPlace(q.place)&&fromList)map.flyTo({center:[+q.place.lng,+q.place.lat],zoom:Math.max(map.getZoom(),15.5)});
 const el=document.getElementById('qc-'+id);if(el&&!fromList)el.scrollIntoView({behavior:'smooth',block:'nearest'});
 if(fromList&&validPlace(q.place))document.querySelector('.mapwrap').scrollIntoView({behavior:'smooth',block:'start'})}

/* ---------- Neue Quest ---------- */
function newDraft(){const o=others();return{icon:'coffee',title:'Bring mir Kaffee',note:'Iced Americano bitte. Ich bin so müde.',hearts:2,urg:0,dlk:'',place:null,to:o[0]?.id||me,q:'',res:[]}}
function startNew(over){draft={...newDraft(),...(over||{})};tab='new';LS.set('tab',tab);sel=null;render();$('#panel').scrollTop=0}
function dlVal(k){const n=new Date();if(k==='1h')return Date.now()+36e5;if(k==='3h')return Date.now()+3*36e5;if(k==='eve'){const d=new Date(n);d.setHours(22,0,0,0);if(d<n)d.setDate(d.getDate()+1);return d.getTime()}if(k==='tom'){const d=new Date(n);d.setDate(d.getDate()+1);d.setHours(20,0,0,0);return d.getTime()}return null}
function resHTML(){return draft.res.length?`<div class="res">${draft.res.map((r,i)=>`<button data-res="${i}"><b>${esc(r.name)}</b><small>${esc([r.kind?kindDe(r.kind):'',r.addr].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>`:''}
function formHTML(){if(!draft)draft=newDraft();const d=draft,o=others();
 const rec=o.map(p=>`<button class="pill" data-to="${esc(p.id)}" aria-pressed="${d.to===p.id}">${esc(p.nick)}</button>`).join('')+`<button class="pill" data-to="${esc(me)}" aria-pressed="${d.to===me}">Mich selbst (Test)</button>`;
 return`<h2 class="h2">Neue Quest</h2><p class="sub">Vorlage wählen, Laden suchen oder direkt auf der Karte auf einen Laden tippen.</p>
 <div class="f">
 <div class="tpl">${TPL.map(([k,t])=>`<button data-tpl="${k}" aria-pressed="${d.icon===k}">${ic(k)}${t}</button>`).join('')}</div>
 <div><label for="ft">Titel</label><input class="in" id="ft" data-f="title" maxlength="40" value="${esc(d.title)}"></div>
 <div><label for="fn">Nachricht</label><textarea class="in" id="fn" data-f="note" maxlength="160" placeholder="Was genau? Wie dringend?">${esc(d.note)}</textarea></div>
 <div><span class="lab">Ort</span>
  ${d.place?`<div class="placebox">${ic('pin')}<div><b>${esc(d.place.name)}</b><small>${esc([d.place.kind?kindDe(d.place.kind):'',d.place.addr].filter(Boolean).join(' · '))}</small></div><button class="pill" data-act="clearplace">Entfernen</button></div>`:''}
  <div class="search" style="margin-top:8px">${ic('search')}<input class="in" id="fs" placeholder="Laden oder Adresse, z. B. Rossmann" value="${esc(d.q)}" autocomplete="off" enterkeyhint="search"></div>
  <div id="fres">${resHTML()}</div>
  <div class="acts" style="margin-top:8px"><button class="btn" data-act="pickplace">${ic('pin')}Auf der Karte wählen</button>${pos?`<button class="btn" data-act="hereplace">${ic('loc')}Mein Standort</button>`:''}</div></div>
 <div><span class="lab">Belohnung</span><div class="row hrow">${[1,2,3,4,5].map(i=>`<button data-h="${i}" class="${i<=d.hearts?'on':''}" aria-label="${i} Herzen">${ic('heart')}</button>`).join('')}</div></div>
 <div><span class="lab">Dringlichkeit</span><div class="row srow">${[1,2,3].map(i=>`<button data-u="${i}" class="${i<=d.urg?'on':''}" aria-label="Dringlichkeit ${i}">${ic('star')}</button>`).join('')}</div></div>
 <div><span class="lab">Frist</span><div class="row">${[['','Keine'],['1h','1 Stunde'],['3h','3 Stunden'],['eve','Heute 22 Uhr'],['tom','Morgen Abend']].map(([k,l])=>`<button class="pill" data-dl="${k}" aria-pressed="${d.dlk===k}">${l}</button>`).join('')}</div></div>
 <div><span class="lab">Empfänger</span><div class="row">${rec}</div>${o.length?'':'<p class="note">Lade zuerst deinen Partner ein (Profil → Einladen).</p>'}</div>
 <button class="btn pri" data-act="send" style="min-height:52px;font-size:18px">Quest verschicken</button>
 </div>`}
let st_;function search(q){clearTimeout(st_);draft.q=q;if(q.trim().length<2){draft.res=[];$('#fres').innerHTML='';return}
 st_=setTimeout(async()=>{const c=pos||{lat:map.getCenter().lat,lng:map.getCenter().lng};
  try{const r=await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=${c.lat}&lon=${c.lng}&limit=7&lang=de&bbox=13.05,52.33,13.80,52.69`);const j=await r.json();
   if(draft.q!==q)return;const ql=q.toLowerCase(),seen=new Set(),loc=[];try{for(const f of map.querySourceFeatures('openmaptiles',{sourceLayer:'poi'})){const n=f.properties&&f.properties.name;if(!n||!n.toLowerCase().includes(ql))continue;const [lng,lat]=f.geometry.coordinates;const key=n+lat.toFixed(4)+lng.toFixed(4);if(seen.has(key))continue;seen.add(key);loc.push({name:n,addr:'in der Nähe',kind:f.properties.subclass||f.properties.class||'',lat:+lat.toFixed(6),lng:+lng.toFixed(6),d:km(c,{lat,lng})})}}catch(e){}loc.sort((a,b)=>a.d-b.d);
   draft.res=loc.slice(0,4).map(x=>({...x,addr:fmtKm(x.d)+' entfernt'})).concat((j.features||[]).map(f=>{const p=f.properties,[lng,lat]=f.geometry.coordinates,stt=[p.street,p.housenumber].filter(Boolean).join(' ');return{name:p.name||stt||p.district||'Ort',addr:[p.name?stt:'',p.district||p.locality||p.city].filter(Boolean).join(', '),kind:p.osm_value&&p.osm_value!=='yes'?p.osm_value:'',lat:+lat.toFixed(6),lng:+lng.toFixed(6)}})).slice(0,9);
   const el=$('#fres');if(el)el.innerHTML=resHTML()||'<p class="note">Nichts gefunden. Versuch es mit Straße oder Kiez.</p>'}catch(e){const el=$('#fres');if(el)el.innerHTML='<p class="note">Suche gerade nicht erreichbar.</p>'}},350)}
function sendQuest(){act(async()=>{const d=draft;const title=d.title.trim().slice(0,40);if(!title){toast('Gib der Quest einen Titel.');return}
 const to=S.players[d.to]?d.to:me;const dv=dlVal(d.dlk);
 const place=d.place?{name:String(d.place.name).slice(0,80),addr:String(d.place.addr||'').slice(0,120),kind:String(d.place.kind||'').slice(0,40),lat:d.place.lat,lng:d.place.lng}:null;
 const id=await rpc('kq_quest_create',{p_code:code,p_from:me,p_q:{to_id:to,title,note:d.note.trim().slice(0,160),icon:safeIcon(d.icon),hearts:num(d.hearts,1,5),urg:num(d.urg,0,3),deadline:dv?new Date(dv).toISOString():null,place}});
 draft=null;notified.add(id+':open');saveNotified();
 tab=to===me?'mine':'sent';LS.set('tab',tab);sel=place?id:null;sync();
 toast(to===me?'Test-Quest an dich selbst verschickt.':'Quest an '+nick(to)+' verschickt.');
 if(place)map.flyTo({center:[place.lng,place.lat],zoom:Math.max(map.getZoom(),15)})})}

/* ---------- Profil ---------- */
function inviteLink(){return location.origin+location.pathname+'#join='+code}
function pushState(){if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return isIOS&&!standalone?'ios-browser':'unsupported';return Notification.permission}
function profileHTML(){const p=meP();const all=[p,...others()];
 const pcs=all.map(x=>{const h=earned(x.id),L=level(h),pct=L.next?Math.round((h-L.cur)/(L.next-L.cur)*100):100;const done=qs().filter(q=>q.to_id===x.id&&q.status==='confirmed').length;
  return`<div class="pc"><span class="lt" style="background:${color(x.id)}">${esc(letter(x.id))}</span><h4>${esc(x.nick)}</h4><p>${x.id===me?'Du · ':''}${L.name}</p><div class="big">${ic('heart')}${h}</div><div class="bar"><i style="width:${pct}%"></i></div><p>${done} ${done===1?'Quest':'Quests'} erfüllt${L.next?` · noch ${L.next-h} bis „${LEVELS[L.i+1][1]}“`:''}</p>${x.id!==me?`<div class="acts"><button class="btn" data-act="poke" data-id="${esc(x.id)}">${ic('bell')}Anstupsen</button></div>`:''}</div>`}).join('');
 const ps=pushState();
 const pushBox=ps==='granted'?`<p>Mitteilungen sind an. Du bekommst Bescheid bei neuen Quests, Beweisen und Bestätigungen.</p><div class="acts"><button class="btn" data-act="push">Auf diesem Gerät erneuern</button></div>`
  :ps==='ios-browser'?`<p>Auf dem iPhone gehen Mitteilungen nur, wenn Kiez Quests auf dem Home-Bildschirm liegt: in Safari unten auf Teilen tippen, dann „Zum Home-Bildschirm“. Danach die App von dort öffnen und hier „Mitteilungen aktivieren“ tippen.</p>`
  :ps==='denied'?`<p>Mitteilungen sind blockiert. Schalte sie in den iPhone-Einstellungen → Mitteilungen → Kiez Quests wieder ein.</p>`
  :ps==='unsupported'?`<p>Dieser Browser kann keine Mitteilungen empfangen.</p>`
  :`<p>Lass dich benachrichtigen, wenn eine Quest reinkommt oder ein Beweis eingereicht wird.</p><div class="acts"><button class="btn pri" data-act="push">${ic('bell')}Mitteilungen aktivieren</button></div>`;
 const arch=qs().filter(q=>['confirmed','declined'].includes(q.status)&&(q.from_id===me||q.to_id===me)).sort((a,b)=>ts(b.confirmed_at||b.declined_at||b.created_at)-ts(a.confirmed_at||a.declined_at||a.created_at)).slice(0,40);
 return`<h2 class="h2">Crew</h2><div class="players">${pcs}</div>
 <div class="box"><span class="lab">Einladen</span><p>${others().length?'Neues Gerät oder neues Crew-Mitglied? ':''}Schick diesen Link. Wer ihn öffnet, wählt seinen Namen und ist dabei.</p><div class="code">${esc(fmtCode(code))}</div><div class="acts"><button class="btn pri" data-act="share">Einladung teilen</button><button class="btn" data-act="copycode">Code kopieren</button></div></div>
 <div class="box"><span class="lab">Mitteilungen</span>${pushBox}</div>
 <div class="box"><span class="lab">Standort</span>
  <div class="tog"><span>Live-Standort für die Crew sichtbar</span><input type="checkbox" id="shareloc" ${p.share_loc?'checked':''} aria-label="Live-Standort teilen"></div>
  <p class="note" style="margin:0">Nur solange die App offen ist. Ausschalten löscht deinen letzten Standort sofort.</p>
  <p>${validPlace(p.base)?'Deine Basis ist gesetzt. Ohne GPS wird die Entfernung ab dort berechnet.':'Setz dein Zuhause als Basis. Ohne GPS wird die Entfernung ab dort berechnet.'}</p>
  <div class="acts"><button class="btn" data-act="pickbase">${ic('home')}Basis auf Karte wählen</button>${pos?`<button class="btn" data-act="herebase">${ic('loc')}Hier ist meine Basis</button>`:''}</div></div>
 <div class="box"><label for="nn">Dein Spielername</label><input class="in" id="nn" maxlength="16" value="${esc(p.nick)}"><div class="sw" style="margin-top:10px">${COLORS.map(c=>`<button data-col="${c}" style="background:${c}" aria-label="Farbe" aria-pressed="${color(me)===c}"></button>`).join('')}</div><div class="acts"><button class="btn" data-act="savenick">Speichern</button></div></div>
 <h2 class="h2" style="margin-top:22px">Archiv</h2>
 ${arch.length?`<div class="box" style="margin-top:0">${arch.map(q=>`<div class="mini"><span class="lt" style="background:${color(q.from_id)}">${esc(letter(q.from_id))}</span><div><b>${esc(q.title)}</b><small>${q.status==='confirmed'?'Erfüllt +'+num(q.hearts,1,5)+' Herzen':'Abgelehnt'} · ${q.to_id===me?'für dich':'für '+esc(nick(q.to_id))}</small></div>${q.from_id===me?`<button data-act="again" data-id="${esc(q.id)}">Nochmal</button>`:''}<button data-act="remove" data-id="${esc(q.id)}" aria-label="Löschen">${ic('x')}</button></div>`).join('')}</div>`:'<div class="empty">Erfüllte und abgelehnte Quests landen hier.</div>'}
 <div class="acts" style="margin-top:22px"><button class="btn ghost" data-act="logout">Auf diesem Gerät abmelden</button></div>
 <p class="note">Karte © OpenStreetMap-Mitwirkende, OpenFreeMap. Suche: Photon by Komoot.</p>`}
async function enablePush(){try{
 const perm=await Notification.requestPermission();if(perm!=='granted'){toast('Mitteilungen wurden nicht erlaubt.');return}
 const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(KQ.vapid)});
 await rpc('kq_push_save',{p_code:code,p_player:me,p_sub:sub.toJSON()});toast('Mitteilungen sind an.')}catch(e){console.warn(e);toast('Mitteilungen gingen nicht: '+(e.message||e))}}
function b64(s){const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))}

/* ---------- Beweis ---------- */
let proofImg='';
function proofSheet(id){const q=S.quests[id];proofImg='';
 openSheet(`<h2 class="h2">Mission erledigt?</h2><p class="sub" style="margin-top:0">${esc(q.title)}. Schick ${q.from_id===me?'dir':esc(nick(q.from_id))} einen Beweis.</p>
 <div class="f"><label class="drop" id="drop"><span>${ic('cam')}<br>Foto aufnehmen oder wählen</span><input type="file" accept="image/*" id="pfile"></label>
 <div><label for="pnote">Kommentar (optional)</label><input class="in" id="pnote" maxlength="120" placeholder="Iced Americano ist da."></div>
 <button class="btn pri" data-act="sendproof" data-id="${esc(id)}" style="min-height:52px">Beweis abschicken</button><button class="btn ghost" data-act="close">Abbrechen</button></div>`)}
async function compress(file){let src;try{src=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){const url=URL.createObjectURL(file);src=new Image();await new Promise((r,j)=>{src.onload=r;src.onerror=j;src.src=url})}
 const W=src.width||src.naturalWidth,H=src.height||src.naturalHeight;let max=1100,q=.78,out='';
 for(let i=0;i<7;i++){const s=Math.min(1,max/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.round(W*s);c.height=Math.round(H*s);c.getContext('2d').drawImage(src,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',q);if(out.length<300000)break;max*=.8;q=Math.max(.5,q-.06)}
 return out.length<390000?out:''}

/* ---------- Feier & Banner ---------- */
function celebrate(title,sub){const o=$('#over');o.innerHTML=`<div><h2>${esc(title)}</h2><p>${sub}</p></div>`;o.classList.add('on');clearTimeout(o._t);o._t=setTimeout(()=>o.classList.remove('on'),3800)}
$('#over').onclick=()=>$('#over').classList.remove('on');
function chime(){try{const C=window.AudioContext||window.webkitAudioContext;const c=new C();[523,659,784,1046].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,c.currentTime+i*.11);g.gain.exponentialRampToValueAtTime(.18,c.currentTime+i*.11+.02);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+i*.11+.35);o.connect(g).connect(c.destination);o.start(c.currentTime+i*.11);o.stop(c.currentTime+i*.11+.4)})}catch(e){}}
const bq=[];let bOn=false;
function banner(small,title,txt,id){bq.push({small,title,txt,id});if(!bOn)nextBanner()}
function nextBanner(){const b=bq.shift(),el=$('#banner');if(!b){bOn=false;el.classList.remove('on');return}bOn=true;el.innerHTML=`<small>${esc(b.small)}</small><strong>${esc(b.title)}</strong>${b.txt?`<p>${esc(b.txt)}</p>`:''}`;el.dataset.id=b.id||'';el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(nextBanner,4500)}
$('#banner').onclick=()=>{const id=$('#banner').dataset.id;nextBanner();if(id)select(id,true)};
function markSeen(k){if(notified.has(k))return;notified.add(k);saveNotified()}
function saveNotified(){LS.set('notified',[...notified].slice(-500))}
function notify(){const list=qs();
 if(firstLoad){list.forEach(q=>{if(!(q.to_id===me&&q.status==='open'))notified.add(q.id+':'+q.status)});firstLoad=false;LS.set('init_'+code,true);saveNotified()}
 list.forEach(q=>{const k=q.id+':'+q.status;if(notified.has(k)||shown.has(k)||q.from_id===q.to_id)return;shown.add(k);
  if(q.to_id===me&&q.status==='open'){banner('Neue Quest von '+nick(q.from_id),q.title,q.note,q.id);return}
  if(q.from_id===me&&q.status==='accepted')banner(nick(q.to_id)+' ist unterwegs','Quest angenommen',q.title,q.id);
  else if(q.from_id===me&&q.status==='done')banner('Beweis eingereicht',q.title,'Tippen zum Prüfen',q.id);
  else if(q.from_id===me&&q.status==='declined')banner(nick(q.to_id)+' hat abgelehnt',q.title,'',q.id);
  else if(q.to_id===me&&q.status==='confirmed')celebrate('Mission erfüllt',`${ic('heart')} +${num(q.hearts,1,5)} Herzen · ${esc(q.title)}`);
  else if(q.to_id===me&&q.status==='accepted'&&q.redo)banner('Nachbessern',q.title,nick(q.from_id)+' will noch was',q.id);
  else return;
  notified.add(k)});saveNotified()}
function afterData(){if(!S.players[me]){if(!sheetOpen())whoSheet();render();return}notify();render();checkArrival();
 const qid=new URLSearchParams(location.search).get('q');if(qid&&S.quests[qid]){history.replaceState(null,'',location.pathname);select(qid,true)}}

/* ---------- Onboarding ---------- */
function colorRow(sel){return`<div class="sw" id="jc">${COLORS.map((c,i)=>`<button type="button" data-jc="${c}" style="background:${c}" aria-label="Farbe ${i+1}" aria-pressed="${c===sel}"></button>`).join('')}</div>`}
function bindColors(){$('#jc').onclick=e=>{const b=e.target.closest('[data-jc]');if(!b)return;$('#jc').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))}}
const pickedColor=()=>$('#jc [aria-pressed=true]')?.dataset.jc||COLORS[0];
function startSheet(prefill){openSheet(`<div class="hero"><b>K</b></div><h2 class="h2" style="text-align:center">Kiez Quests</h2><p class="sub" style="text-align:center;margin-top:0">Schickt euch gegenseitig Missionen durch Berlin. Erledigen, Beweisfoto schicken, Herzen kassieren.</p>
 <div class="f"><div><label for="jcode">Du hast einen Einladungscode?</label><input class="in" id="jcode" placeholder="XXXX-XXXX-XXXX" autocapitalize="characters" autocomplete="off" value="${esc(prefill||'')}"></div>
 <button class="btn pri" data-act="usecode" style="min-height:50px">Crew beitreten</button>
 <p class="note" style="text-align:center">oder</p>
 <div><label for="jn">Neue Crew gründen: dein Spielername</label><input class="in" id="jn" maxlength="16" placeholder="z. B. Maurice"></div>
 <div><span class="lab">Deine Farbe</span>${colorRow(COLORS[1])}</div>
 <button class="btn" data-act="create" style="min-height:50px">Neue Crew gründen</button></div>`,1);bindColors()}
function whoSheet(){const ps=Object.values(S.players);
 openSheet(`<h2 class="h2">Wer bist du?</h2><p class="sub" style="margin-top:0">Crew ${esc(fmtCode(code))}${ps.length?'. Schon dabei? Dann tipp auf deinen Namen.':''}</p>
 <div class="f">${ps.length?`<div class="row">${ps.map(p=>`<button class="pill" data-iam="${esc(p.id)}" style="border-color:${COLORS.includes(p.color)?p.color:COLORS[0]}">Ich bin ${esc(p.nick)}</button>`).join('')}</div><p class="note">oder neu dazukommen:</p>`:''}
 <div><label for="jn">Dein Spielername</label><input class="in" id="jn" maxlength="16" placeholder="z. B. Luise"></div>
 <div><span class="lab">Deine Farbe</span>${colorRow(ps.length?COLORS[0]:COLORS[1])}</div>
 <button class="btn pri" data-act="join" style="min-height:52px;font-size:18px">Los geht's</button>
 <button class="btn ghost" data-act="logout">Anderen Code eingeben</button></div>`,1);bindColors()}
function inviteSheet(){const txt=`Ich hab Quests für dich. Tritt meiner Crew bei Kiez Quests bei: ${inviteLink()} (Code ${fmtCode(code)})`;
 openSheet(`<h2 class="h2">Crew steht</h2><p class="sub" style="margin-top:0">Schick deinem Partner die Einladung. Wer den Link öffnet, ist in eurer Crew.</p>
 <div class="box" style="margin-top:0"><div class="code">${esc(fmtCode(code))}</div><p id="invtxt" style="word-break:break-all">${esc(txt)}</p></div>
 <div class="acts"><button class="btn pri" data-act="share">Einladung teilen</button><button class="btn" data-act="copyinv">Kopieren</button></div>
 <p class="note">Tipp für euch beide: In Safari auf Teilen → „Zum Home-Bildschirm“. Dann läuft Kiez Quests wie eine App, mit Mitteilungen. Beim ersten Öffnen dort einfach „Ich bin …“ antippen.</p>
 <div class="acts"><button class="btn ghost" data-act="close">Weiter zur Karte</button></div>`)}
function setSession(c,p){code=c;me=p;LS.set('code',c);LS.set('pid',p);firstLoad=!LS.get('init_'+c,false);connect()}
function logout(){LS.del('code');LS.del('pid');code=null;me=null;ready=false;S.players={};S.quests={};render();startSheet()}

/* ---------- Events ---------- */
document.addEventListener('click',async e=>{
 const t=e.target.closest('button,[data-pick]');if(!t||t.closest('.maplibregl-popup'))return;
 const d=t.dataset;
 if(d.tab){tab=d.tab;LS.set('tab',tab);sel=null;if(tab==='new'&&!draft)draft=newDraft();render();$('#panel').scrollTop=0;return}
 if(d.tpl){const x=TPL.find(r=>r[0]===d.tpl);draft.icon=x[0];draft.title=x[0]==='star'?'':x[1];draft.note=x[2];draft.hearts=x[3];render();if(x[0]==='star')$('#ft')?.focus();return}
 if(d.res){const r=draft.res[+d.res];draft.place=r;draft.res=[];draft.q='';render();map.flyTo({center:[r.lng,r.lat],zoom:16});return}
 if(d.h){draft.hearts=+d.h;render();return}
 if(d.u){draft.urg=draft.urg===+d.u?0:+d.u;render();return}
 if(d.dl!==undefined&&t.classList.contains('pill')){draft.dlk=d.dl;render();return}
 if(d.to){draft.to=d.to;render();return}
 if(d.col){act(async()=>{await rpc('kq_player_update',{p_code:code,p_player:me,p_patch:{color:d.col}});sync()});return}
 if(d.iam){setSession(code,d.iam);closeSheet();toast('Willkommen zurück, '+nick(d.iam)+'!');render();return}
 const id=d.id,q=id&&S.quests[id];
 switch(d.act){
  case'close':closeSheet();return;
  case'unsel':sel=null;render();return;
  case'share':{const txt=`Ich hab Quests für dich. Tritt meiner Crew bei Kiez Quests bei: ${inviteLink()}`;
   if(navigator.share){navigator.share({title:'Kiez Quests',text:txt}).catch(()=>{})}else{navigator.clipboard.writeText(txt).then(()=>toast('Einladung kopiert.'),()=>toast('Kopieren ging nicht.'))}return}
  case'copyinv':navigator.clipboard.writeText($('#invtxt').textContent).then(()=>toast('Kopiert.'),()=>toast('Kopieren ging nicht.'));return;
  case'copycode':navigator.clipboard.writeText(fmtCode(code)).then(()=>toast('Code kopiert.'),()=>{});return;
  case'usecode':{const c=$('#jcode').value.replace(/[^A-Za-z0-9]/g,'').toUpperCase();if(c.length<8){toast('Der Code hat 12 Zeichen.');return}
   act(async()=>{const st=await rpc('kq_state',{p_code:c});code=c;LS.set('code',c);me=null;LS.del('pid');firstLoad=!LS.get('init_'+c,false);S.players={};(st.players||[]).forEach(p=>S.players[p.id]=p);S.quests={};(st.quests||[]).forEach(q=>S.quests[q.id]=q);ready=true;connect();whoSheet()});return}
  case'create':{const n=$('#jn').value.trim();if(!n){toast('Wie heißt du?');$('#jn').focus();return}
   act(async()=>{const r=await rpc('kq_create_crew',{p_nick:n,p_color:pickedColor()});setSession(r.code,r.player_id);await load();closeSheet();inviteSheet()});return}
  case'join':{const n=$('#jn').value.trim();if(!n){toast('Wie heißt du?');$('#jn').focus();return}
   act(async()=>{const r=await rpc('kq_join',{p_code:code,p_nick:n,p_color:pickedColor()});setSession(code,r.player_id);closeSheet();await load();sync();toast('Willkommen in der Crew, '+n+'!');if(!pos&&LS.get('geo',null)!==false)startGeo(false)});return}
  case'logout':logout();return;
  case'pickplace':startPick('Tippe auf einen Laden oder Ort',(place,upd)=>{if(!draft)return;draft.place=place;if(tab==='new')render()});return;
  case'hereplace':if(pos){draft.place={name:'Mein Standort',addr:'',lat:+pos.lat.toFixed(6),lng:+pos.lng.toFixed(6)};reverse(draft.place).then(()=>render());render()}return;
  case'clearplace':draft.place=null;render();return;
  case'pickbase':startPick('Tippe auf dein Zuhause',(place,upd)=>{if(!upd)act(async()=>{await rpc('kq_player_update',{p_code:code,p_player:me,p_patch:{base:{lat:place.lat,lng:place.lng}}});await load();toast('Basis gesetzt.')})});return;
  case'herebase':act(async()=>{await rpc('kq_player_update',{p_code:code,p_player:me,p_patch:{base:{lat:+pos.lat.toFixed(5),lng:+pos.lng.toFixed(5)}}});await load();toast('Basis gesetzt.')});return;
  case'savenick':{const n=$('#nn').value.trim().slice(0,16);if(!n){toast('Name fehlt.');return}act(async()=>{await rpc('kq_player_update',{p_code:code,p_player:me,p_patch:{nick:n}});sync();toast('Gespeichert.')});return}
  case'push':enablePush();return;
  case'poke':act(async()=>{await rpc('kq_poke',{p_code:code,p_actor:me,p_target:id});toast(nick(id)+' wurde angestupst (falls Mitteilungen an sind).')});return;
  case'send':sendQuest();return;
  case'accept':act(async()=>{await rpc('kq_quest_act',{p_code:code,p_actor:me,p_id:id,p_action:'accept'});sync();if(validPlace(q.place)&&!pos)startGeo(false)});return;
  case'decline':act(async()=>{await rpc('kq_quest_act',{p_code:code,p_actor:me,p_id:id,p_action:'decline'});sync()});return;
  case'done':proofSheet(id);return;
  case'sendproof':{const note=$('#pnote').value.trim().slice(0,120);act(async()=>{await rpc('kq_quest_act',{p_code:code,p_actor:me,p_id:id,p_action:'done',p_note:note,p_img:proofImg||null});closeSheet();sync();toast(q.from_id===me?'Erledigt. Jetzt unter „Für mich“ bestätigen.':'Beweis verschickt.')});return}
  case'confirm':act(async()=>{await rpc('kq_quest_act',{p_code:code,p_actor:me,p_id:id,p_action:'confirm'});notified.add(id+':confirmed');saveNotified();sel=null;chime();celebrate(q.to_id===me?'Mission erfüllt':'Mission bestätigt',`${ic('heart')} +${num(q.hearts,1,5)} für ${esc(nick(q.to_id))}`);sync()});return;
  case'redo':act(async()=>{await rpc('kq_quest_act',{p_code:code,p_actor:me,p_id:id,p_action:'redo'});sync()});return;
  case'withdraw':if(t.dataset.sure){act(async()=>{await rpc('kq_quest_act',{p_code:code,p_actor:me,p_id:id,p_action:'withdraw'});sel=null;sync();toast('Quest zurückgezogen.')})}else{t.dataset.sure='1';t.textContent='Wirklich?'}return;
  case'remove':if(t.dataset.sure){act(async()=>{await rpc('kq_quest_act',{p_code:code,p_actor:me,p_id:id,p_action:'remove'});sync()})}else{t.dataset.sure='1';t.textContent='Löschen?'}return;
  case'again':startNew({icon:safeIcon(q.icon),title:q.title,note:q.note||'',hearts:num(q.hearts,1,5),urg:num(q.urg,0,3),place:validPlace(q.place)?q.place:null,to:q.to_id});return;
 }
 if(d.pick&&!e.target.closest('a,button'))select(d.pick,true)});
document.addEventListener('input',e=>{const f=e.target.dataset.f;if(f&&draft)draft[f]=e.target.value;if(e.target.id==='fs'&&draft)search(e.target.value)});
document.addEventListener('change',async e=>{
 if(e.target.id==='shareloc'){const on=e.target.checked;act(async()=>{await rpc('kq_player_update',{p_code:code,p_player:me,p_patch:{share_loc:on}});if(on){lastLocSent=null;startGeo(false)}await load();if(on)shareLoc();sync()});return}
 if(e.target.id!=='pfile')return;const f=e.target.files[0];if(!f)return;const dp=$('#drop');dp.querySelector('span')&&(dp.querySelector('span').textContent='Bild wird verkleinert …');
 try{proofImg=await compress(f);if(!proofImg)throw 0;dp.innerHTML=`<img alt="Vorschau" src="${proofImg}"><input type="file" accept="image/*" id="pfile">`}catch(_){proofImg='';dp.innerHTML=`<span>Das Bild ging nicht. Versuch ein anderes.</span><input type="file" accept="image/*" id="pfile">`}});
$('#sheetbg').addEventListener('click',e=>{if(e.target.id==='sheetbg'&&!e.currentTarget.dataset.lock)closeSheet()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&code)load()});
window.addEventListener('online',()=>code&&load());
setInterval(()=>{if(!document.hidden&&code)load()},20000);
setInterval(()=>{if(ready&&!sheetOpen()&&['mine','sent'].includes(tab)&&qs().some(q=>q.deadline))render()},30000);
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(e=>console.warn(e));
 navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='kq-sync')load();if(e.data?.type==='kq-open'){const u=new URL(e.data.url);const id=u.searchParams.get('q');load().then(()=>id&&select(id,true))}})}

/* ---------- Start ---------- */
(function boot(){
 const m=location.hash.match(/join=([A-Za-z0-9-]+)/);
 if(m){const c=m[1].replace(/-/g,'').toUpperCase();history.replaceState(null,'',location.pathname+location.search);
  if(c!==code){code=c;me=null;LS.set('code',c);LS.del('pid');firstLoad=!LS.get('init_'+c,false)}}
 render();
 if(!code){startSheet();return}
 connect();load();
 if(LS.get('geo',null)===true)startGeo(false);
})();
}
