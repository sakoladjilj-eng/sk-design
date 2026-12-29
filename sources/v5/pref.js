/* ================= Affichage et unités : police, taille du texte, unités des données ================= */
/* Les valeurs restent stockées dans leurs unités de base (mm, m, kN…) : seuls l’affichage et la saisie changent, le calcul ne bouge pas. */
const PFONTS=[['times','Times New Roman','"Times New Roman",Times,"Liberation Serif",Tinos,serif','"Times New Roman",Times,"Noto Serif SC","Songti SC",SimSun,serif'],
  ['arial','Arial','Arial,"Liberation Sans",Arimo,Helvetica,sans-serif','Arial,"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif'],
  ['calibri','Calibri','Calibri,Carlito,"Segoe UI",Arial,sans-serif','Calibri,Carlito,"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif'],
  ['georgia','Georgia','Georgia,"Gelasio","Times New Roman",serif','Georgia,"Noto Serif SC","Songti SC",SimSun,serif'],
  ['verdana','Verdana','Verdana,"DejaVu Sans",sans-serif','Verdana,"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif'],
  ['plex','IBM Plex Sans','"IBM Plex Sans","Noto Sans SC",system-ui,sans-serif','"IBM Plex Sans","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif']];
const PSIZES=[0.9,1,1.1,1.2,1.35,1.5];
const PREF={font:'times',autre:'',fz:1,len:'mm',frc:'kN',th:'auto',vu:false};
function prefLoad(){try{const s=JSON.parse(localStorage.getItem('skd_pref')||'null');if(s)Object.assign(PREF,s);}catch(e){}}
function prefSave(){try{localStorage.setItem('skd_pref',JSON.stringify(PREF));}catch(e){}}
const prefCss=s=>String(s||'').replace(/[^\p{L}\p{N} \-_.]/gu,'').trim();
function prefFont(){const a=prefCss(PREF.autre);if(PREF.font==='autre'&&a){const q=`"${a}"`;return pf16([q+',"Times New Roman",serif',q+',"Noto Sans SC",sans-serif']);}const F=PFONTS.find(x=>x[0]===PREF.font)||PFONTS[0];return pf16([F[2],F[3]]);}
/* police des fichiers Word : nom latin, nom chinois */
function prefDocFont(){if(PREF.font==='autre'&&prefCss(PREF.autre))return[prefCss(PREF.autre),'SimSun'];const F=PFONTS.find(x=>x[0]===PREF.font)||PFONTS[0];return F[0]==='plex'?['Calibri','Microsoft YaHei']:[F[1],/serif$/.test(F[3])&&!/sans-serif$/.test(F[3])?'SimSun':'Microsoft YaHei'];}
function prefApply(){const r=document.documentElement.style,[a,z]=prefFont();r.setProperty('--ff',a);r.setProperty('--ffz',z);r.setProperty('--ffm',PREF.font==='plex'?'"IBM Plex Mono",ui-monospace,monospace':a);r.setProperty('--fz',String(PREF.fz||1));}
/* agrandir / rétrécir tout l'écran : le corps de la page est agrandi (zoom), et la mise en page se décide sur la largeur qui reste */
const ZMS=[.7,.8,.9,1,1.1,1.25,1.4,1.6,1.8,2];let ZMQ=null,ZMOK=null;
const zmV=()=>ZMOK?(PREF.zm||1):1,effW=()=>innerWidth/zmV(),effH=()=>innerHeight/zmV();
/* le navigateur donne-t-il des positions à l'écran justes après agrandissement ? sinon le réglage n'est pas proposé */
function zmTest(){if(ZMOK!==null)return ZMOK;const d=document.createElement('div');d.style.cssText='position:absolute;left:0;top:0;width:100px;height:1px;zoom:1;visibility:hidden';const i=document.createElement('div');i.style.cssText='width:100px;height:1px;zoom:2';d.appendChild(i);document.documentElement.appendChild(d);const w=i.getBoundingClientRect().width;d.remove();return ZMOK=Math.abs(w-200)<1;}
/* place dans l'en-tête : le bouton du bâtiment prend la sienne d'abord */
const zmLarge=()=>{const r=document.getElementById('rb12');return r&&!r.hidden?1500:1240;};
const zmListe=()=>ZMS.filter(z=>z<=1||innerWidth/z>=900);
function zmApply(){const ok=zmTest()&&innerWidth>860,L=zmListe();if(PREF.zm&&!L.includes(PREF.zm))PREF.zm=L.slice().reverse().find(z=>z<=PREF.zm)||1;const z=ok?PREF.zm||1:1;document.documentElement.style.setProperty('--zm',String(z));
  /* les seuils d'écran suivent */
  if(!ZMQ){ZMQ=[];const lire=R=>{for(const r of R){if(r.media&&/width/.test(r.media.mediaText))ZMQ.push([r.media,r.media.mediaText]);if(r.cssRules)lire(r.cssRules);}};for(const s of document.styleSheets){if(s.href)continue;try{lire(s.cssRules);}catch(e){}}}
  ZMQ.forEach(([m,x])=>{const y=z===1?x:x.replace(/(\d+(?:\.\d+)?)px/g,(q,n)=>(n*z).toFixed(1)+'px');if(m.mediaText!==y)m.mediaText=y;});
  document.querySelectorAll('.zm12').forEach(g=>{g.hidden=!ok||g.id==='zm1'&&effW()<zmLarge();g.setAttribute('aria-label',t('Agrandir ou rétrécir l’affichage'));g.querySelectorAll('[data-zm]').forEach(b=>{const k=+b.dataset.zm;if(!k){b.textContent=Math.round(z*100)+' %';b.title=t('Revenir à 100 %');}else{b.title=t(k>0?'Agrandir':'Rétrécir');b.setAttribute('aria-label',b.title);b.disabled=k>0?z>=L[L.length-1]:z<=L[0];}});});
  const l=document.getElementById('zl12');if(l){l.hidden=!ok;l.querySelector('span').textContent=t('Affichage');}}
function zmVa(k){const L=zmListe(),z=PREF.zm||1,i=L.indexOf(z);PREF.zm=k?L[Math.max(0,Math.min(L.length-1,i+k))]:1;prefSave();zmApply();if(V3.r){V3.r.setPixelRatio(Math.min(devicePixelRatio*zmV(),2));}prefRefresh();toast(t('Affichage : {0} %',Math.round(zmV()*100))+(effW()<zmLarge()?' · '+t('réglage dans le menu ⋯'):''));}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-zm]');if(b&&b.closest('.zm12'))zmVa(+b.dataset.zm);});
{let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;zmApply();}});}
/* thème : 'auto' suit l’appareil ; un aperçu de document déjà affiché est refait */
function prefTheme(v){if(v){PREF.th=v;prefSave();}const d=window.__TH(PREF.th);const b=document.getElementById('thb');if(b){const l=t(d?'Thème clair':'Thème sombre');b.title=l;b.setAttribute('aria-label',l);}
  const g=document.getElementById('th9');if(g){const l=t('Thème');g.setAttribute('aria-label',l);g.querySelector('span').textContent=l;g.querySelectorAll('[data-th]').forEach(x=>{x.textContent=t({auto:'Auto',light:'Clair',dark:'Sombre'}[x.dataset.th]);x.setAttribute('aria-pressed',String(x.dataset.th===PREF.th));});g.querySelector('[data-th=auto]').title=t('Comme l’appareil');}return d;}
/* ---------- unités ---------- */
const ULEN={mm:1,cm:10,m:1000};
/* base : unité de stockage du champ ; renvoie l’unité affichée et le facteur (affiché = stocké × k) */
function uB(base){if(base==='mm'||base==='m'){const mm=base==='m'?1000:1;return{u:PREF.len,k:mm/ULEN[PREF.len]};}
  const m=/^kN(\/m[²³]?)?$/.exec(base||'');if(m&&PREF.frc==='N')return{u:'N'+(m[1]||''),k:1000};return{u:base||'',k:1};}
const uNum=x=>String(+(+x).toFixed(6));
const uDisp=(v,base)=>{const b=uB(base);return Number.isFinite(+v)?uNum(v*b.k):v;};
const uLab=base=>uB(base).u;
function uParse(s,base){const v=parseFloat(String(s).replace(',','.'));if(!Number.isFinite(v))return NaN;const b=uB(base);return +(v/b.k).toFixed(4);}
/* attributs d’un champ numérique converti : valeur, pas, bornes */
function uAttr(base,val,a,b,step){const k=uB(base).k;return` data-ub="${base}" value="${esc(uDisp(val,base))}" step="${step&&step!=='any'?uNum(step*k):'any'}"${a!==undefined?` min="${uNum(a*k)}"`:''}${b!==undefined?` max="${uNum(b*k)}"`:''}`;}
/* valeur saisie dans un champ, ramenée à l’unité de stockage */
const uIn=el=>el&&el.dataset&&el.dataset.ub?uParse(el.value,el.dataset.ub):el.value;
/* liste de longueurs (trame libre), stockée en mm : affichage et lecture dans l’unité choisie ; en m ou cm, une seule virgule dans un nombre est décimale */
const uLstD=a=>a.map(v=>uDisp(v,'mm')).join(' ');
function uLst(txt){const k=uB('mm').k,dec=k!==1;return String(txt||'').trim().split(/[\s;]+/).filter(Boolean).flatMap(s=>dec&&(s.match(/,/g)||[]).length===1?[s.replace(',','.')]:s.split(',').filter(Boolean)).map(s=>/^[+]?(\d+\.?\d*|\.\d+)$/.test(s)?+(parseFloat(s)/k).toFixed(4):NaN);}
/* ---------- fenêtre Affichage et unités ---------- */
function prefHTML(first){const[f0]=prefFont(),seg=(k,L)=>`<div class="pfs">${L.map(([v,l])=>`<button data-pf="${k}" data-v="${v}" aria-pressed="${String(PREF[k])===String(v)}">${esc(l)}</button>`).join('')}</div>`;
  return`<div class="pfc" role="dialog" aria-modal="true" aria-labelledby="pfh"><div class="pfhd"><h2 id="pfh">${t(first?'Avant de commencer':'Affichage et unités')}</h2>${first?'':`<button class="ib" data-pfx aria-label="${esc(t('Fermer'))}">✕</button>`}</div>
  <p class="mut stx">${t(first?'Choisis la police, la taille du texte et les unités de saisie. Tu pourras les changer à tout moment avec le bouton Aa en haut.':'Tu peux changer ces réglages à tout moment. Ils s’appliquent aux deux modèles.')}</p>
  <h3>${t('Police')}</h3><div class="pfs pff">${PFONTS.map(([k,n,c])=>`<button data-pf="font" data-v="${k}" aria-pressed="${PREF.font===k}" style="font-family:${esc(c)}">${esc(n)}</button>`).join('')}<button data-pf="font" data-v="autre" aria-pressed="${PREF.font==='autre'}">${t('Autre police')}</button></div>
  ${PREF.font==='autre'?`<label class="pfa">${t('Nom de la police installée sur ton appareil')}<input data-pfa value="${esc(PREF.autre)}" placeholder="Cambria, Garamond…" spellcheck="false"></label>`:''}
  <h3>${t('Taille du texte')}</h3>${seg('fz',PSIZES.map(s=>[s,Math.round(s*100)+' %']))}
  <p class="pfx" style="font-family:${esc(f0)};font-size:${15*(PREF.fz||1)}px">${t('Aperçu : la dalle LB1 a une épaisseur de 150 mm.')}</p>
  <h3>${t('Unités des données')}</h3><p class="mut stx">${t('Les valeurs que tu tapes : portées, sections, épaisseurs, charges.')}</p>
  <div class="pfr"><span>${t('Longueurs')}</span>${seg('len',[['mm','mm'],['cm','cm'],['m','m']])}</div>
  <div class="pfr"><span>${t('Forces')}</span>${seg('frc',[['kN','kN · kN/m²'],['N','N · N/m²']])}</div>
  <p class="mut stx">${t('Les résultats restent en mm, kN et kN·m, comme dans les notes de calcul.')}</p>
  <div class="pff2"><button class="go" data-pfx>${t(first?'Commencer':'Fermer')}</button></div></div>`;}
let PFFIRST=false;
function prefOpen(first){PFFIRST=!!first;let d=$('#pfd');if(!d){d=document.createElement('div');d.id='pfd';d.className='pfd';document.body.appendChild(d);d.addEventListener('click',prefClick);d.addEventListener('input',prefInput);}
  d.innerHTML=prefHTML(PFFIRST);d.hidden=false;document.body.classList.add('pfo');}
function prefClose(){const d=$('#pfd');if(d)d.hidden=true;document.body.classList.remove('pfo');PREF.vu=true;prefSave();prefRefresh();}
function prefRefresh(){try{if(typeof HOMEV!=='undefined'&&HOMEV)showHome(HOMEV);else if(typeof XON!=='undefined'&&XON)xRender();else if(typeof M3!=='undefined'&&M3.on)m3Render();else if(typeof M2!=='undefined'&&M2.on)m2Render();else if(typeof renderAll==='function')renderAll();}catch(e){}}
function prefClick(e){const d=$('#pfd');if(e.target===d&&!PFFIRST){prefClose();return;}if(e.target.closest('[data-pfx]')){prefClose();return;}
  const b=e.target.closest('[data-pf]');if(!b)return;const k=b.dataset.pf,v=b.dataset.v;const old=PREF[k];PREF[k]=k==='fz'?+v:v;prefApply();prefSave();d.innerHTML=prefHTML(PFFIRST);
  if((k==='len'||k==='frc')&&old!==PREF[k])prefRefresh();
  const a=d.querySelector('[data-pfa]');if(a&&k==='font')a.focus();}
function prefInput(e){const a=e.target.closest('[data-pfa]');if(!a)return;PREF.autre=a.value;prefApply();prefSave();const x=$('#pfd .pfx');if(x)x.style.fontFamily=prefFont()[0];}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!PFFIRST){const d=$('#pfd');if(d&&!d.hidden)prefClose();}});
prefLoad();prefApply();try{zmApply();}catch(e){}
