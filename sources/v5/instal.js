/* ================= installer SK DESIGN : son icône sur l'écran, sa fenêtre, et l'ouverture sans internet =================
   Seulement sur la page en ligne (repère <meta name="skv">). Le fichier téléchargé et la page intégrée n'ont pas ce réglage. */
const SKV=(document.querySelector('meta[name=skv]')||{}).content||'',INA={ev:null,ok:!!SKV&&/^https?:$/.test(location.protocol),fait:false,neuf:null};
const insApp=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: window-controls-overlay)').matches||navigator.standalone===true;
const insIOS=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const insDispo=()=>INA.ok&&!INA.fait&&!insApp();
addEventListener('beforeinstallprompt',e=>{if(!INA.ok)return;e.preventDefault();INA.ev=e;insMaj();});
addEventListener('appinstalled',()=>{INA.ev=null;INA.fait=true;insMaj();fenX('ins13');toast(t('SK DESIGN est installé : ouvre-le par son icône.'));});
function insMaj(){const b=$('#ins9');if(!b)return;b.hidden=!insDispo();b.title=t('Installer SK DESIGN');b.setAttribute('aria-label',b.title);b.querySelector('span').textContent=b.title;document.querySelectorAll('.in13').forEach(x=>{x.hidden=!insDispo()||!!PREF.ins;});}
/* bandeau discret en bas de l'accueil, qui se ferme pour de bon */
const insBande=()=>INA.ok?`<div class="in13"${insDispo()&&!PREF.ins?'':' hidden'}><img src="icone-192.png" alt="" width="44" height="44"><p><b>${t('Installer SK DESIGN')}</b><span>${t('Son icône sur ton écran, et il s’ouvre même sans internet.')}</span></p><button class="go" data-ins="1">${t('Installer')}</button><button class="x13" data-ins="non" aria-label="${esc(t('Ne plus proposer'))}" title="${esc(t('Ne plus proposer'))}">×</button></div>`:'';
function insPas(){const u=navigator.userAgent,P='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>';
  if(/MicroMessenger|QQ\//.test(u))return[[t('Touche ⋯ en haut à droite, puis « Ouvrir dans le navigateur ».'),t('Dans le navigateur, reviens ici et touche Installer.')],''];
  if(insIOS())return[[`${t('Touche Partager')} ${P}`,t('Choisis « Sur l’écran d’accueil ».'),t('Touche « Ajouter ».')],t('Sur iPhone et iPad, l’icône ouvre une page à part : tes projets de Safari n’y sont pas encore. Passe-les avec « Tout garder dans un fichier », puis « Ouvrir un fichier ».')];
  if(/Android/.test(u))return[[t('Ouvre le menu ⋮ du navigateur.'),t('Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».')],''];
  if(/Macintosh/.test(u)&&/Safari/.test(u)&&!/Chrome|Chromium|Edg/.test(u))return[[t('Ouvre le menu Fichier de Safari.'),t('Choisis « Ajouter au Dock ».')],''];
  if(/Firefox/.test(u))return[[t('Firefox ne sait pas installer une page. Ouvre ce lien dans Chrome ou Edge, puis reviens ici.')],''];
  return[[t('Regarde à droite de la barre d’adresse : une petite icône d’écran avec une flèche.'),t('Clique dessus, puis « Installer ».')],''];}
async function insVa(){if(INA.ev){const e=INA.ev;INA.ev=null;try{e.prompt();const r=await e.userChoice;if(r&&r.outcome==='accepted')INA.fait=true;}catch(x){}insMaj();return;}
  const[L,n]=insPas();fen11('ins13',t('Installer SK DESIGN'),`<ol class="ol13">${L.map(x=>`<li>${x}</li>`).join('')}</ol>${n?`<p class="nt11">${n}</p>`:''}<p class="mut stx">${t('Rien d’autre n’est installé sur ton appareil. Pour l’enlever, supprime l’icône.')}</p>`,'en0');}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ins]');if(!b)return;if(b.dataset.ins==='non'){PREF.ins=1;prefSave();insMaj();return;}if(b.dataset.ins==='maj'){if(INA.neuf){b.disabled=true;INA.neuf.postMessage('va');}return;}mn9(false);insVa();});
/* une page gardée sur l'appareil : elle s'ouvre tout de suite et sans réseau ; une nouvelle version attend un clic */
function insNeuf(w){INA.neuf=w;let d=$('#mj13');if(!d){d=document.createElement('div');d.id='mj13';d.className='mj13';d.setAttribute('role','status');document.body.appendChild(d);}
  d.innerHTML=`<span>${t('Une nouvelle version est prête.')}</span><button data-ins="maj">${t('Mettre à jour')}</button><button class="x13" aria-label="${esc(t('Plus tard'))}" title="${esc(t('Plus tard'))}">×</button>`;d.hidden=false;d.querySelector('.x13').onclick=()=>{d.hidden=true;};}
if(INA.ok&&'serviceWorker'in navigator&&(isSecureContext||location.hostname==='localhost'))addEventListener('load',()=>setTimeout(async()=>{try{
  const avait=!!navigator.serviceWorker.controller,r=await navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'});let recharge=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(INA.neuf&&!recharge){recharge=true;try{prjGarde();}catch(e){}location.reload();}});
  const suit=w=>{if(!w)return;const f=()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)insNeuf(w);};f();w.addEventListener('statechange',f);};
  if(avait)suit(r.waiting);suit(r.installing);r.addEventListener('updatefound',()=>suit(r.installing));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{});});}catch(e){}},1500));
