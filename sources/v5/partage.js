/* ================= envoyer et garder un projet : un lien, un code QR, un fichier =================
   Le projet voyage dans l'adresse, après le « # » : cette partie n'est jamais envoyée à un serveur.
   Seules les données utiles partent (nom du projet, dimensions, charges, barres). Les noms de la page de garde restent sur l'appareil. */
const LIEN11='https://sakoladjilj-eng.github.io/sk-design/nouveau/';
const enLigne11=()=>/^https?:$/.test(location.protocol)&&/\/sk-design\/nouveau\/(index\.html)?$/.test(location.pathname);
const lien0=()=>enLigne11()?location.origin+location.pathname.replace(/index\.html$/,''):LIEN11;
/* ---------- une fenêtre : fond, titre, fermeture, clavier ---------- */
function fen11(id,titre,corps,cls,prec){let d=$('#'+id);if(!d){d=document.createElement('div');d.id=id;d.className='pfd';document.body.appendChild(d);
    d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-fx]'))fenX(id);});
    d.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();fenX(id);return;}if(e.key!=='Tab')return;const L=[...d.querySelectorAll('button:not(:disabled),input,select,summary')].filter(x=>x.offsetParent),a=document.activeElement;if(e.shiftKey&&a===L[0]){e.preventDefault();L[L.length-1].focus();}else if(!e.shiftKey&&a===L[L.length-1]){e.preventDefault();L[0].focus();}});}
  if(d.hidden!==false||!d.foc)d.foc=document.activeElement;
  d.innerHTML=`<div class="pfc${cls?' '+cls:''}" role="dialog" aria-modal="true" aria-labelledby="${id}h"><div class="pfhd">${prec?`<button class="ib" data-fp="1" aria-label="${esc(t('Retour'))}">←</button>`:''}<h2 id="${id}h">${titre}</h2><button class="ib" data-fx="1" aria-label="${esc(t('Fermer'))}">✕</button></div>${corps}</div>`;
  d.hidden=false;document.body.classList.add('pfo');return d;}
function fenX(id){const d=$('#'+id);if(!d||d.hidden)return;d.hidden=true;document.body.classList.remove('pfo');const b=d.foc;d.foc=null;if(b&&b.isConnected)b.focus({preventScroll:true});}
/* ---------- écrire : ce qui diffère des valeurs de départ, puis la compression du navigateur ---------- */
const defs11=m=>m===1?DEF:m===2?DEF2:m===3?DEF3:XD[m].DEF,lims11=m=>m===1?{nx:[3,8],ny:[2,5],n_sec:[2,4],n_niv:[1,30],Lx:[1000,20000],Ly:[1000,20000]}:m===2?M2LIM:m===3?M3LIM:XD[m].LIM;
/* ordre des barres du Modèle 1 dans un lien : ne jamais changer cette liste, seulement ajouter à la fin */
const PK11=['ps:mont','dalle:A:rive','dalle:1:rive','dalle:B:rive','dalle:2,3:rive','dalle:C:rive','dalle:A:centrale','dalle:1:centrale','dalle:B:centrale','dalle:2,3:centrale','dalle:C:centrale','ps:A','ps:1','ps:B','ps:2,3','ps:C','ps:V:A','ps:V:B gauche','ps:V:B droite, C','pp:Travée de rive','pp:Appui B (nu)','pp:Travée interm. (M+)','pp:Travée interm. (M−)','pp:V:A','pp:V:B gauche','pp:V:B droite','pp:sus','ps:T','pp:T','pot:L','pot:T','dalle:2:rive','dalle:2:centrale','ps:2'];
const autres11={usg:1,Lxs:1,Lys:1,Ls:1,qs:1,gs:1,chP:1,cloi:1,equ:1,lk:1,asOv:1,man:1,tre:1,vid:1,dec:1};
const cleOk=(m,k)=>Object.prototype.hasOwnProperty.call(defs11(m),k)||Object.prototype.hasOwnProperty.call(lims11(m),k)||autres11[k]===1;
/* les données enregistrées d'un projet, celles à l'écran pour le projet ouvert */
function donnees11(p){let o=null;try{o=JSON.parse(p.id===PRJ.cur&&!BLOT?prjSnap():localStorage.getItem(PPRE+p.id)||'null');}catch(e){}return o||{};}
const mod11=(o,m)=>m===1?{I:o.I,pose:o.pose}:{I:(o['m'+m]||{}).I,pose:(o['m'+m]||{}).pose};
function ecrit11(p){const m=p.mod||1,{I:J,pose:P}=mod11(donnees11(p),m),D0=defs11(m),d={};for(const k in J||{})if(cleOk(m,k)&&J[k]!=null&&!eg10(J[k],D0[k]))d[k]=J[k];
  let q=0;if(P){q={};if(m===1){const a=PK11.map(k=>P[k]||'');while(a.length&&!a[a.length-1])a.pop();q.a=a;for(const k in P)if(!PK11.includes(k)&&P[k])(q.o=q.o||{})[k]=P[k];}else if(Object.keys(P).length)q.o=P;else q=0;}
  return p.rl?[projNom(p),m,p.nb>1?p.nb:1,d,q,p.rl]:[projNom(p),m,p.nb>1?p.nb:1,d,q];}
/* c : { p } un projet, { b } un bâtiment */
const paquet11=c=>c.b?Object.assign({v:1,b:c.b.nom,...(c.b.nrm==='ec'?{n:'ec'}:{}),p:batParts(c.b.id).map(ecrit11)},c.b.T?{T:(L=>ordMap20(c.b.T,v=>L.findIndex(p=>p.id===v)))(batParts(c.b.id))}:{}):{v:1,p:[ecrit11(c.p)]};
/* réglages du bâtiment entier : chaque valeur est contrôlée */
const TN13={H1:[0,9],w0:[0,2],fak:[40,3000],df:[600,8000],eb:[0,4],ed:[0,5],red:[0,1]},TS13={vil:()=>['',...VIL12.map(v=>v[0])],ter:()=>Object.keys(TER12),si:()=>Object.keys(TG12[1]),sol:()=>SOL6.map(s=>s[0]),bs:()=>['C25','C30','C35','C40']};
/* murs, noyaux et leur épaisseur, dans un lien ou un fichier */
function litMur(o,r){const en=v=>Number.isInteger(v)&&v>=0&&v<=20;if(Array.isArray(o.wal)){const L=o.wal.slice(0,200).filter(w=>w&&['x','y'].includes(w.d)&&en(w.k)&&en(w.s)).map(w=>({d:w.d,k:w.k,s:w.s}));if(L.length)r.wal=L;}if(Array.isArray(o.noy)){const L=o.noy.slice(0,20).filter(c=>c&&en(c.i)&&en(c.j)).map(c=>({i:c.i,j:c.j,o:'bhgd'.includes(c.o)&&c.o?c.o[0]:'b'}));if(L.length)r.noy=L;}if([160,200,250,300,350,400,450,500].includes(+o.tw))r.tw=+o.tw;}
function litT(o){if(!o||typeof o!=='object'||Array.isArray(o))return null;const r=Object.assign({},DEFT);delete r.nb;for(const k in TN13){const v=o[k],[a,b]=TN13[k];if(typeof v==='number'&&v>=a&&v<=b)r[k]=v;}for(const k in TS13)if(TS13[k]().includes(o[k]))r[k]=o[k];if(Array.isArray(o.cs)&&o.cs.length<=30)r.cs=o.cs.map(v=>typeof v==='number'&&v>=250&&v<=1200?Math.round(v/50)*50:0);hsLit(o,r);
  litMur(o,r);if(Array.isArray(o.ord)&&o.ord.length<=60&&o.ord.every(v=>Number.isInteger(v)&&v>=0&&v<60))r.ord=o.ord.slice();return r;}
const b64u=a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const u64b=s=>{const b=atob(s.replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;};
async function flux11(a,S,max){const r=new Blob([a]).stream().pipeThrough(S).getReader(),L=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>max){r.cancel();throw new Error('trop long');}L.push(value);}const o=new Uint8Array(n);let i=0;for(const x of L){o.set(x,i);i+=x.length;}return o;}
async function lien11(c){const a=new TextEncoder().encode(JSON.stringify(paquet11(c)));let s='';try{if(window.CompressionStream)s='z'+b64u(await flux11(a,new CompressionStream('deflate-raw'),1e6));}catch(e){}return lien0()+'#p='+(s||'j'+b64u(a));}
/* ---------- lire : rien n'entre sans être vérifié, valeur par valeur ---------- */
const RXC=/^[\p{L}\p{N} @×+\-−–·.,:;()/%=²³°’_*Φφ]*$/u,INT11=new Set(['__proto__','constructor','prototype']);
const nom11=s=>String(s==null?'':s).replace(/'/g,'’').replace(/[<>"`&\\\u0000-\u001f\u007f\u2028\u2029]/g,'').trim().slice(0,60);
function propre11(v,n){if(typeof v==='number'){if(!Number.isFinite(v)||Math.abs(v)>1e6)throw new Error('nombre');return v;}if(typeof v==='boolean')return v;if(typeof v==='string'){if(v.length>80||!RXC.test(v))throw new Error('texte');return v;}
  if(n>3||v==null||typeof v!=='object')throw new Error('forme');if(Array.isArray(v)){if(v.length>60)throw new Error('liste');return v.map(x=>propre11(x,n+1));}
  const K=Object.keys(v),o={};if(K.length>80)throw new Error('objet');for(const k of K){if(INT11.has(k)||k.length>80||!RXC.test(k))throw new Error('clé');o[k]=propre11(v[k],n+1);}return o;}
const LST11={beton:()=>BETON,acier:()=>ACIER,acier_etr:()=>ACIER,acier_dalle:()=>ACIER,env:()=>ENVOPT},a11=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function lit11(z){if(!Array.isArray(z))throw new Error('partie');const m=z[1];if(!(m>=1&&m<=3||XD[m]))throw new Error('modèle');const D0=defs11(m),L=lims11(m),d=propre11(z[3]||{},0),J={};
  for(const k in d){if(!cleOk(m,k))continue;const v=d[k];if(mB(m)===19&&(k==='nd'||k==='ba')){const n=k==='nd'?6:8;if(!Array.isArray(v)||v.length>(n===6?40:60)||!v.every(a=>Array.isArray(a)&&a.length>=2&&a.length<=n&&a.every(x=>typeof x==='number'&&Math.abs(x)<=5e3)))throw new Error(k);J[k]=v;continue;}if(mB(m)===19&&k==='pre'&&v&&!a11(LBP,v))throw new Error(k);if(a11(D0,k)&&typeof v!==typeof D0[k]&&!(k==='env'||k==='l_com'))throw new Error(k);if(typeof v==='number'&&(v<0||(m===1&&!v&&k!=='psiq')||a11(L,k)&&(v<L[k][0]-1e-9||v>L[k][1]+1e-9)||v>1e5))throw new Error(k);if(mB(m)===21){if(!ac11Ok(m,k,v))throw new Error(k);}else if(mEc(m)){const z={beton:EBET,acier:EACI,expo:EEXP}[k];if(z&&!a11(z,v)||k==='cat'&&!ecat(v)||k==='bar'&&!/^(4|8|12|16|20|24)Φ(12|14|16|20|25|32)$/.test(v)||m===10&&k==='fo'&&!['','L','U','T','O'].includes(v)||m===14&&TT14[k]&&!TT14[k]().includes(v)||m===16&&k==='dal'&&!['0','1'].includes(v))throw new Error(k);}else if(m===9&&({ty:TY9.map(x=>x[0]),tp:Object.keys(PI9),mt:['ba','br'],bout:SOL6.map(x=>x[0]),sol:SOL6.map(x=>x[0])}[k]||[v]).indexOf(v)<0)throw new Error(k);else if(mB(m)===17&&({sec:['T','R'],trace:['p','d'],tens:['a','1','2']}[k]||[v]).indexOf(v)<0||m===18&&k==='beton'&&!PCBE.includes(v)||m===17&&k==='beton'&&!['C40','C45','C50'].includes(v)||m===15&&k==='dal'&&!['0','1'].includes(v)||LST11[k]&&!a11(LST11[k](),v))throw new Error(k);
    if(/^L[xy]?s$/.test(k)&&!(Array.isArray(v)&&v.length<=14&&v.every(x=>typeof x==='number'&&x>=500&&x<=20000)))throw new Error(k);if(/^[qg]s$/.test(k)&&mB(m)!==9&&!(m===11&&Array.isArray(v)&&v.length<=8&&v.every(x=>typeof x==='number'&&x>=0&&x<=30)))throw new Error(k);if(m===11&&/^(rive|inter)$/.test(k)&&!a11(M11APP,v))throw new Error(k);if(m===12&&({type:Object.keys(M4TY),loin:Object.keys(M4LO)}[k]||[v]).indexOf(v)<0)throw new Error(k);J[k]=v;}
  let P=null;if(z[4]&&typeof z[4]==='object'){const q=propre11(z[4],0);P={};(Array.isArray(q.a)?q.a:[]).forEach((x,i)=>{if(x&&typeof x==='string'&&PK11[i])P[PK11[i]]=x;});if(q.o)for(const k in q.o)if(typeof q.o[k]==='string')P[k]=q.o[k];}
  const nb=Number.isInteger(z[2])?Math.max(1,Math.min(60,z[2])):1;return{nom:nom11(z[0]),mod:m,nb,rl:['cour','toit','esc','niv'].includes(z[5])?z[5]:'',I:Object.assign({},D0,J),pose:P};}
function verif11(o){if(!o||typeof o!=='object'||o.v!==1||!Array.isArray(o.p)||(!o.p.length&&!o.b)||o.p.length>60)throw new Error('format');return{b:o.b!=null?nom11(o.b)||t('Bâtiment'):'',n:o.n==='ec'?'ec':'',T:o.n==='ec'?litTE(o.T):litT(o.T),p:o.p.map(lit11)};}
async function lire11(h){h=h.split('~')[0];const m=/^#?p=([zj])([\w-]{4,60000})$/.exec(h);if(!m)throw new Error('lien');let a=u64b(m[2]);if(m[1]==='z')a=await flux11(a,new DecompressionStream('deflate-raw'),6e5);return verif11(JSON.parse(new TextDecoder().decode(a)));}
/* ---------- ranger ce qui arrive : toujours en plus, jamais à la place ---------- */
function range11(L,rx){prjGarde();const B=[],S=[];for(const o of L){let b=null;if(o.b){b={id:'b'+prjId().slice(1),nom:o.b,maj:Date.now()};if(o.n==='ec')b.nrm='ec';if(rx)b.rx=rx;if(o.T)b.T=o.T;PRJ.bats.push(b);B.push(b);}
    o.p.forEach((q,i)=>{const p={id:prjId()+i,nom:q.nom||t('Projet {0}',PRJ.list.length+1),maj:Date.now()-i,mod:q.mod};if(b){p.bat=b.id;if(q.nb>1)p.nb=q.nb;if(q.rl)p.rl=q.rl;}else if(rx)p.rx=rx;const x={I:q.I,pose:q.pose||(q.mod===1?POSE_NOTE:{})};
      try{localStorage.setItem(PPRE+p.id,JSON.stringify(q.mod===1?Object.assign({ez:1},x):{ez:1,['m'+q.mod]:x}));}catch(e){}PRJ.list.push(p);S.push(p);(o.ids=o.ids||[]).push(p.id);});if(b&&b.T)b.T=ordMap20(b.T,v=>o.ids[v]);}
  prjSave();return{B,S};}
const h11=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36);};
/* un projet reçu s'ouvre sur sa vue en 3D ; un bâtiment reçu, sur sa page */
function ouvre11(p){const o=donnees11(p);if(p.id!==PRJ.cur){prjGarde();PRJ.cur=p.id;prjSave();prjApply(o);}if(!HOMEV)showHome('home');step6(p.mod||1,'3d');v6Go('fer');}
async function rxHash(){if(/^#k=/.test(location.hash)){clHash(location.hash);return;}const[h,re]=location.hash.split('~');if(!/^#p=/.test(h))return;const bar=()=>{if(re)setTimeout(()=>{let r='';try{r=decodeURIComponent(re);}catch(e){}if(/^[\w.-]{2,24}$/.test(r))caBarre(r);},500);};try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
  let o;try{o=await lire11(h);}catch(e){toast(t(e instanceof ReferenceError?'Ce navigateur est trop ancien pour ouvrir ce lien.':'Ce lien est incomplet ou abîmé : demande un nouveau lien.'));return;}
  VIS11=false;const rx=h11(h),b0=PRJ.bats.find(b=>b.rx===rx),p0=PRJ.list.find(p=>p.rx===rx);if(b0){showBat(b0.id);if(re)bar();else toast(t('Ce bâtiment est déjà dans tes projets.'));return;}if(p0){ouvre11(p0);if(re)bar();else toast(t('Ce projet est déjà dans tes projets.'));return;}
  const r=range11([o],rx);if(r.B.length)showBat(r.B[0].id);else ouvre11(r.S[0]);toast(t(r.B.length?'Bâtiment reçu, ajouté à tes projets : {0}':'Projet reçu, ajouté à tes projets : {0}',r.B.length?r.B[0].nom:projNom(r.S[0])));bar();}
addEventListener('hashchange',()=>{if(/^#[pk]=/.test(location.hash))rxHash();});
/* ---------- le fichier ---------- */
async function enreg11(filename,data){let dl=null;try{dl=window.claude&&claude.use?await claude.use('downloads'):null;}catch(e){}if(!dl)dl={save:fDlNav};
  try{await dl.save({filename,data});toast(t('Fichier enregistré : {0}',filename));return true;}catch(e){const c=e&&e.code;toast(c==='declined'?t('Téléchargement annulé.'):t('Le téléchargement n’a pas abouti ({0}).',c||e.message||'?'));return false;}}
const nomF11=s=>`SK DESIGN - ${s}`.replace(/[\\/:*?"<>|]/g,'-');
function garder11(c){const L=c?[paquet11(c)]:[...PRJ.bats.map(b=>paquet11({b})),...PRJ.list.filter(p=>!p.bat&&(p.mod||p.nx||p.nom)).map(p=>paquet11({p}))];
  return enreg11(nomF11(c?(c.b?c.b.nom:projNom(c.p)):t('Mes projets'))+'.json',JSON.stringify({app:'SK DESIGN',v:1,date:new Date().toISOString().slice(0,10),projets:L}));}
function ouvrirF11(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.style.display='none';document.body.appendChild(i);i.onchange=async()=>{const x=i.files[0];i.remove();if(x)await lireF11(x);};i.addEventListener('cancel',()=>i.remove());i.click();}
async function lireF11(x){try{if(x.size>4e6)throw new Error('taille');const o=JSON.parse(await x.text());if(!o||o.app!=='SK DESIGN'||!Array.isArray(o.projets)||!o.projets.length||o.projets.length>200)throw new Error('format');const L=o.projets.map(verif11);fenX('en11');const r=range11(L);
    if(r.B.length===1&&L.length===1)showBat(r.B[0].id);else if(r.S.length===1&&L.length===1)ouvre11(r.S[0]);else{showHome('home');homeRender();}toast(t(L.length>1?'{0} projets ajoutés':'Projet ajouté',L.length));}
  catch(e){toast(t('Ce fichier n’est pas un projet SK DESIGN.'));}}
/* ---------- la fenêtre « Envoyer » ---------- */
const EN={c:null,u:'',n:0};
function qr11(u,px){for(const l of['M','L'])try{const q=QRL(0,l);q.addData(u);q.make();const n=q.getModuleCount();let s='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x)){let w=1;while(x+w<n&&q.isDark(y,x+w))w++;s+=`M${x+4} ${y+4}h${w}v1h-${w}z`;x+=w;}
    if(l==='M'&&n>97)continue;return{n:n+8,svg:`<svg viewBox="0 0 ${n+8} ${n+8}"${px?` width="${px}" height="${px}"`:''} shape-rendering="crispEdges" role="img" aria-label="${esc(t('Code QR du projet'))}"><path fill="#fff" d="M0 0h${n+8}v${n+8}H0z"/><path fill="#10202a" d="${s}"/></svg>`};}catch(e){}return null;}
function envOuvrir(c){if(!c){const p=prjCur();c=HOMEV==='bat'&&batCur()?{b:batCur()}:{p};}EN.c=c;EN.u='';const p=c.p,b=c.b||(p&&p.bat?PRJ.bats.find(x=>x.id===p.bat):null);
  const d=fen11('en11',t('Envoyer'),`${b?`<div class="seg s6" role="group"><button data-ec="p" aria-pressed="${!c.b}"${p||c.p0?'':' hidden'}>${t('Cette partie')}</button><button data-ec="b" aria-pressed="${!!c.b}">${t('Tout le bâtiment')}</button></div>`:''}
  <p class="ti11"><b>${esc(c.b?c.b.nom:projNom(p))}</b></p><p class="nt11">${t('Celui qui ouvre ce lien retrouve le projet en 3D, avec tes dimensions et tes barres. Il travaille sur sa copie : ton projet ne change pas.')}</p>
  <div class="lk11"><input id="en11u" readonly aria-label="${esc(t('Lien du projet'))}" value="${esc(t('Préparation…'))}"><button class="go" data-ek="copie">${t('Copier')}</button>${navigator.share?`<button data-ek="part">${t('Partager')}</button>`:''}</div>
  <div class="qr11"><div id="en11q"></div><div><b>${t('Avec un téléphone')}</b><p>${t('Scanne ce code : le projet s’ouvre directement.')}</p><button data-ek="qr">${ic('down')} ${t('Enregistrer le code')}</button></div></div>
  <h3>${t('Garder dans un fichier')}</h3><p class="nt11">${t('Un fichier se rouvre sur un autre ordinateur, même sans connexion.')}</p><div class="acts"><button data-ek="f1">${ic('down')} ${t(c.b?'Ce bâtiment':'Ce projet')}</button><button data-ek="f2">${ic('down')} ${t('Tous mes projets')}</button><button data-ek="fo">${t('Ouvrir un fichier')}</button></div>
  <p class="mut stx">${t('Les noms de la page de garde ne partent ni dans le lien, ni dans le fichier.')}</p>`,'en0');
  if(!d.dataset.ok){d.dataset.ok='1';d.addEventListener('click',envClic);}const x=d.querySelector('[data-ek=copie]');if(x)x.focus({preventScroll:true});
  const n=++EN.n;lien11(c).then(u=>{if(n!==EN.n||d.hidden)return;EN.u=u;const i=$('#en11u'),z=$('#en11q'),q=u.length<2300?qr11(u):null;if(i)i.value=u;if(z)z.innerHTML=q?q.svg:`<p>${t('Trop de données pour un code : envoie le lien ou le fichier.')}</p>`;const e=d.querySelector('[data-ek=qr]');if(e)e.hidden=!q;});}
async function envClic(e){const s=e.target.closest('[data-ec]');if(s){const c=EN.c,b=c.b||PRJ.bats.find(x=>x.id===c.p.bat),p=c.p||c.p0;envOuvrir(s.dataset.ec==='b'?{b,p0:p}:{p});return;}
  const b=e.target.closest('[data-ek]');if(!b)return;const k=b.dataset.ek,c=EN.c,nm=c.b?c.b.nom:projNom(c.p);
  if(k==='f1'){garder11(c);return;}if(k==='f2'){garder11(null);return;}if(k==='fo'){ouvrirF11();return;}if(!EN.u)return;
  if(k==='copie'){let ok=false;try{await navigator.clipboard.writeText(EN.u);ok=true;}catch(x){const i=$('#en11u');i.focus();i.select();try{ok=document.execCommand('copy');}catch(y){}}b.textContent=t(ok?'Copié':'Copie-le à la main');setTimeout(()=>{if(b.isConnected)b.textContent=t('Copier');},2200);}
  else if(k==='part'){try{await navigator.share({title:'SK DESIGN · '+nm,url:EN.u});}catch(x){}}
  else if(k==='qr'){const q=qr11(EN.u);if(!q)return;const S=Math.max(6,Math.ceil(900/q.n)),cv=document.createElement('canvas');cv.width=cv.height=q.n*S;const x=cv.getContext('2d'),im=new Image();im.onload=()=>{x.imageSmoothingEnabled=false;x.drawImage(im,0,0,cv.width,cv.height);cv.toBlob(bl=>enreg11(nomF11(nm)+' - QR.png',bl),'image/png');};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(q.svg.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${cv.width}" height="${cv.width}" `));}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-env]');if(!b)return;const v=b.dataset.env;mn9(false);if(v==='f'){ouvrirF11();return;}if(v==='t'){garder11(null);return;}envOuvrir(v&&v!=='1'?(v[0]==='b'?{b:PRJ.bats.find(x=>x.id===v)}:{p:PRJ.list.find(x=>x.id===v)}):null);});
/* ---------- code QR sur la page de garde : préparé avant le document ---------- */
const QG={k:'',svg:''};
async function qrGarde(k){QG.svg='';if(!PG.qr||!PG.st)return;const b=/^bat/.test(k||'');try{const u=await lien11(b?{b:batCur()}:{p:prjCur()}),q=u.length<1900?qr11(u):null;if(q)QG.svg=q.svg;}catch(e){}}
const qrG=()=>PG.qr&&QG.svg?`<div class="qrg">${QG.svg}<small>${esc(t('Scanner pour ouvrir le projet en 3D'))}</small></div>`:'';
