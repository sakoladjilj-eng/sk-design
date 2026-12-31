/* ================= version simple : six onglets, barre d'outils de la vue, recherche, pages repliées ================= */
const T6=['Données','Résultats','Calcul','Plans','3D','Télécharger'],T6K=['don','res','cal','pla','tri','tel'];
/* une icône par onglet : au téléphone, les onglets passent en bas de l'écran */
const IC9=['<path d="M4 6h16M4 12h16M4 18h10"/>','<path d="M4 12l5 5L20 6"/>','<path d="M5 4h14v16H5zM8 8h8M8 13h2M14 13h2M8 17h2M14 17h2"/>','<path d="M4 4h16v16H4zM4 12h16M12 4v16"/>','<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 12l8-4.500M12 12v9M12 12L4 7.500"/>','<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'];
const modAct=()=>XON||(M3.on?3:M2.on?2:1);
/* ---------- volets : leur état ouvert ou fermé est gardé quand la page se redessine ---------- */
const OP={};
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.op)OP[d.dataset.op]=d.open;},true);
const opA=id=>`data-op="${id}"${OP[id]?' open':''}`;
const f6=(id,titre,sub,corps,cls)=>`<details class="f6${cls?' '+cls:''}" ${opA(id)}><summary><b>${titre}</b>${sub?`<span>${sub}</span>`:''}</summary><div class="b6">${corps}</div></details>`;
const l6=(id,n,titre,sub,val,corps,etat)=>`<details class="l6" ${opA(id)}><summary><i class="n">${n}</i><span class="tx"><b>${titre}</b><small>${sub}</small></span><span class="v ${etat||''}">${etat==='ok'?'✓ ':etat==='ko'?'! ':''}${val}</span></summary><div class="b6">${corps}</div></details>`;
const b6=(id,titre,corps,sub)=>`<details class="f6 bt6" ${opA(id)}><summary><b>${titre}</b>${sub?`<span>${sub}</span>`:''}</summary><div class="b6">${corps}</div></details>`;
/* ---------- textes longs : une phrase, la suite derrière un « ? » ---------- */
function cut6(el){if(!el)return;el.querySelectorAll('.ih .sub,p.mut.stx,p.nt,.say>div').forEach(p=>{if(p.dataset.c6||p.children.length||p.closest('.b6 .cor'))return;p.dataset.c6=1;const s=p.textContent.trim(),m=/^([\s\S]*?(?:[.!?](?=\s)|[。！？]))\s*([\s\S]+)$/.exec(s);if(!m||s.length<(LANG==='zh'?45:110))return;
  p.textContent=m[1]+' ';const b=document.createElement('button');b.type='button';b.className='q6';b.textContent='?';b.setAttribute('aria-label',t('En savoir plus'));b.setAttribute('aria-expanded','false');const r=document.createElement('span');r.hidden=true;r.textContent=' '+m[2];p.append(b,r);});fit6(el);}
/* un tableau plus large que la page passe à la ligne au lieu d'être coupé */
const fit6=el=>{if(el)el.querySelectorAll('.scroll').forEach(e=>{if(e.clientWidth&&e.scrollWidth>e.clientWidth+1){e.classList.add('w6');if(e.scrollWidth>e.clientWidth+1)e.classList.add('w7');}});};
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.open&&d.closest&&d.closest('#insp')){cut6(d);fit6(d);}},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.q6');if(!b)return;e.preventDefault();e.stopPropagation();const r=b.nextElementSibling;r.hidden=!r.hidden;b.setAttribute('aria-expanded',String(!r.hidden));},true);
/* ---------- onglets et choix du haut de la vue ---------- */
function t6HTML(attr,cur,ko,wn){return`<div class="phr">${T6.map((l,j)=>`<button class="phb" data-${attr}="${j}" aria-current="${j===cur}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC9[j]}</svg><span class="tx"><b>${esc(t(l))}</b></span>${j===1?`<i class="st6 ${ko?'ko':wn?'wn':'ok'}" title="${esc(ko?t('{0} à revoir',ko):wn?t('{0} à surveiller',wn):t('Conforme'))}">${ko?ko:wn?'!':'✓'}</i>`:''}</button>`).join('')}</div>`;}
const sg6=(attr,cur,L)=>`<div class="seg s6 pk6" role="group">${L.map(([k,l])=>`<button data-${attr}="${esc(k)}" aria-pressed="${k===cur}">${esc(t(l))}</button>`).join('')}</div>`;
const p6=(attr,cur,L)=>`<div class="seg s6" role="group">${L.map(([k,l])=>`<button data-${attr}="${esc(k)}" aria-pressed="${k===cur}">${esc(t(l))}</button>`).join('')}</div>`;
const V6=[['fer','Barres'],['beton','Béton'],['eff','Efforts'],['def','Déformée']];
/* ce que montre la barre au-dessus du dessin : le choix de l'onglet, ou son titre */
function views6(j,attr,cur,L,aff,titre){document.body.dataset.t6=T6K[j];$('#views').innerHTML=j===4?p6('v6',cur==='3d'||cur==='iso'?aff:cur,modAct()>3&&!XM.FLOW.includes('eff')?V6.slice(0,2):V6):L.length>1?p6(attr,cur,L):`<span class="sttl">${esc(titre)}</span>`;$('#fsb').hidden=j===4||j===0;}
function v6Go(k){const m=modAct(),c=k==='beton',d3=k==='fer'||c;if(m>3){if(d3){XM.T.aff=k;XM.T.b3=c?'opaque':'moitie';}xGo(d3?'3d':k);return;}
  if(m===3){if(d3){M3T.aff=k;M3T.b3=c?'opaque':'moitie';}m3Go(d3?'3d':k);}
  else if(m===2){if(d3){M2T.aff=k;M2T.b3=c?'opaque':'moitie';}M2.tab=d3?'3d':k;m2Render();m2Save();}
  else{if(d3)BATI=c;goStep(d3?'3d':k);}}
/* ---------- barre d'outils de la vue 3D : une icône et son nom, chaque outil ouvre ses réglages ---------- */
let TP=null;
const TBI={vue:'<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',iso:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',cut:'<path d="M4 5h16v14H4zM12 3v18"/><path d="M15 9l2-2M15 13l4-4M15 17l4-4"/>',lay:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 16.5 9 5 9-5"/>',chg:'<path d="M4 4h16M6 4v8M12 4v8M18 4v8"/><path d="m4 10 2 2.500 2-2.500M10 10l2 2.500 2-2.500M16 10l2 2.500 2-2.500M3 17h18"/>',fs:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',fsx:'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',rc:'<path d="M20 12a8 8 0 1 1-2.500-5.800"/><path d="M20 3v4.500h-4.500"/><circle cx="12" cy="12" r="1.500"/>'};
const tbIc=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${TBI[k]}</svg>`;
const TBL=[['vue','Vue'],['iso','Isoler'],['cut','Couper'],['lay','Calques'],['chg','Charges']];
const vueG=(L,cur)=>`<h4>${t('Vue')}</h4>${segM2c('vw',cur,L)}`,VISO=[['iso','3/4'],['face','Face'],['dessus','Dessus'],['dessous','Dessous'],['bout','En bout']],BETO=[['transparent','Transparent'],['opaque','Opaque'],['masque','Masqué']];
function tb3Src(){const m=modAct(),k=m>3?XM.tab:m===3?M3.tab:m===2?M2.tab:STEP;if(!['3d','iso','eff','def'].includes(k))return null;return m>3?xTb(k):m===3?m3Tb(k):m===2?m2Tb(k):m1Tb(k);}
function tb3Grp(html){const d=document.createElement('div');d.innerHTML=html;d.querySelectorAll('[data-m3tool],[data-m2tool],[data-tool="reset"]').forEach(x=>x.remove());const G={},C={vue:['Vue'],iso:['Élément','Partie','Un seul élément'],cut:['Coupe en long (le long de x)','Coupe en travers (le long de y)'],lay:['Béton','Calques','Dalle','Affichage']};let cur=null;
  for(const n of[...d.childNodes]){if(n.nodeName==='H4'){const h=n.firstChild?n.firstChild.textContent.trim():'';cur=Object.keys(C).find(k=>C[k].some(x=>t(x)===h))||'chg';}if(cur&&n.outerHTML)G[cur]=(G[cur]||'')+n.outerHTML;}return G;}
function tb3Render(){const b=$('#tb3'),p=$('#tp3'),src=HOMEV?null:tb3Src();document.body.classList.toggle('t3d',src!=null);document.body.classList.toggle('t3i',src!=null&&(XON?XM.tab:M3.on?M3.tab:M2.on?M2.tab:STEP)==='iso');
  if(src==null){b.hidden=p.hidden=true;b.innerHTML=p.innerHTML='';TP=null;return;}
  const G=tb3Grp(src.html);if(TP&&!G[TP])TP=null;b.hidden=false;
  b.innerHTML=TBL.filter(([k])=>G[k]).map(([k,l])=>`<button data-tb="${k}" aria-pressed="${TP===k}"${(k==='cut'&&(CUT<100||CUTY<100))||(k==='iso'&&src.iso)?' class="on"':''}>${tbIc(k)}<span>${esc(t(l))}</span></button>`).join('')
    +`<button data-tb="fs">${tbIc(FULL?'fsx':'fs')}<span>${esc(t(FULL?'Quitter':'Plein écran'))}</span></button><button data-tb="rc">${tbIc('rc')}<span>${esc(t('Recentrer'))}</span></button>`;
  p.hidden=!TP;p.innerHTML=TP?`<div class="tph"><b>${esc(t(TBL.find(x=>x[0]===TP)[1]))}</b><button data-tb="x" aria-label="${esc(t('Fermer'))}">×</button></div><div class="pan">${G[TP]}</div>`:'';}
/* ---------- en-tête commun ---------- */
const LGN={fr:'FR',en:'EN',zh:'中文'};
function head6(){il11();vis13();const S=(q,l)=>{const b=$(q);if(!b)return;b.title=t(l);b.setAttribute('aria-label',t(l));const s=b.querySelector('span');if(s)s.textContent=t(l);},m=MOD6.find(x=>x[0]===modAct());
  {const bb=HOMEV==='bat'?batCur():null;$('#bn9').textContent=bb?bb.nom:HOMEV?'SK DESIGN':projNom();$('#sl').textContent=bb?t('Bâtiment'):HOMEV||!m?'':t(m[1]);}{const b=HOMEV?null:batDe(prjCur()),r=$('#rb12');r.hidden=!b;if(b){r.dataset.bop=b.id;r.querySelector('span').textContent=b.nom;r.title=t('Retour au bâtiment « {0} »',b.nom);}}S('#env9','Envoyer');
  S('#undo','Annuler');S('#redo','Rétablir');S('#afb','Affichage et unités');S('#gdb','Guide d’utilisation');S('#mn9b','Menu');S('#pzb','Présenter');S('#pzm','Présenter');prefTheme();zmApply();S('#q9b','Chercher');$('#brand').title=t('Accueil');$('#lgc').textContent=LGN[LANG]+' ▾';$('#lgc').setAttribute('aria-label',t('Langue'));
  document.querySelectorAll('.top [data-lg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lg===LANG));const q=$('#q6');q.placeholder=t('Chercher : flèche, mes barres, note…');q.setAttribute('aria-label',t('Chercher'));$('#fsb').textContent=t(FULL?'Quitter le plein écran':'Plein écran');}
/* la recherche s'ouvre avec la loupe ou Ctrl+K ; le menu « ⋯ » range ce qui sert moins souvent */
function q9Open(on){const s=$('#srch');s.hidden=!on;$('#q9b').setAttribute('aria-expanded',String(on));if(on)$('#q6').focus();else{$('#q6').value='';q6Close();}}
function th9(v){const d=document.documentElement.classList.contains('dk');if(prefTheme(v)!==d&&document.querySelector('.fpf'))prefRefresh();}
document.addEventListener('click',e=>{const b=e.target.closest('[data-th]');if(b)th9(b.dataset.th);else if(e.target.closest('#thb'))th9(document.documentElement.classList.contains('dk')?'light':'dark');});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(PREF.th==='auto')th9();});
const mn9=on=>{$('#mn9l').hidden=!on;$('#mn9b').setAttribute('aria-expanded',String(on));};
document.addEventListener('click',e=>{const g=q=>e.target.closest(q);if(g('#q9b')){q9Open($('#srch').hidden);return;}if(!g('#srch')&&!$('#srch').hidden)q9Open(false);if(g('#mn9b')){mn9($('#mn9l').hidden);return;}if(!g('#mn9l')||g('#mn9l button:not([data-th],[data-zm])'))mn9(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#mn9l').hidden){mn9(false);$('#mn9b').focus();}});
document.addEventListener('click',e=>{if(!e.target.closest('#lang')){$('#lgm').hidden=true;$('#lgc').setAttribute('aria-expanded','false');}else if(e.target.closest('[data-lg]'))setTimeout(()=>{$('#lgm').hidden=true;},0);if(!e.target.closest('#srch'))q6Close();});
/* ---------- recherche : taper un mot ouvre le bon écran ---------- */
let Q6=[],Q6I=0;
const nq=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ');
const modPrj=()=>{const p=prjCur();return p&&p.mod||1;};
const q6Mod=()=>HOMEV?modPrj():modAct();
/* sort de l'accueil vers le modèle voulu, puis lance l'action */
function q6In(m,fn){if(HOMEV||modAct()!==m){if(m>3)xOpen(m);else if(m===3)m3Open();else if(m===2)m2Open();else{if(M3.on||M2.on||XON)showHome('home');showHome(null);}}fn();}
const step6=(m,k)=>q6In(m,()=>m>3?xGo(k):m===3?m3Go(k):m===2?(M2.tab=k,m2Render(),m2Save()):goStep(k));
const ph6=(m,j)=>(m>3?XD[m].PH:m===3?M3PH:m===2?M2PH:PHASES)[j][1][0];
function champ6(m,k){step6(m,'donnees');const at=m>3?'data-xi':m===3?'data-m3i':m===2?'data-m2i':'data-i';if(m===1)m1Ch6(k);let i=document.querySelector(`#insp [${at}="${k}"]`);if(!i)return;for(let d=i.closest('details');d;d=d.parentElement.closest('details'))d.open=true;i=document.querySelector(`#insp [${at}="${k}"]`);const l=i.closest('label')||i;l.scrollIntoView({block:'center'});i.focus();l.classList.add('ici');setTimeout(()=>l.classList.remove('ici'),2200);}
function ouvre6(id){OP[id]=true;const d=document.querySelector(`#insp [data-op="${id}"]`);if(d){d.open=true;d.scrollIntoView({block:'start',behavior:'smooth'});}}
function q6List(){const m=q6Mod(),L=[],add=(g,l,k,go)=>L.push({g,l,s:nq(l),k:nq(l+' '+k),go}),A=t('Onglet'),O=t('Outil'),E=t('Élément'),D=t('Données'),H=t('Aide');
  T6.forEach((l,j)=>add(A,t(l),t(['saisir dimensions portées charges matériaux','bilan conforme vérifications tableau problème','formule moment acier étapes','ferraillage dessin 平法','vue barres béton volume','note fiche pdf word imprimer'][j]),()=>step6(m,ph6(m,j))));
  add(O,t('Barres en 3D'),t('armatures cage acier'),()=>q6In(m,()=>v6Go('fer')));add(O,t('Béton en 3D'),t('volume structure'),()=>q6In(m,()=>v6Go('beton')));
  if(m<4||XD[m].FLOW.includes('eff')){add(O,t('Efforts'),t('moment tranchant normal M V N diagramme mise en charge'),()=>q6In(m,()=>v6Go('eff')));add(O,t('Déformée'),t('flèche fissures seuil rupture déplacement'),()=>q6In(m,()=>v6Go('def')));}
  add(O,t('Note de calcul'),t('pdf word télécharger imprimer rapport'),()=>q6In(m,()=>{if(m>3)XM.fic=`m${m}note`;else if(m===3)M3FICHE='m3note';else if(m===2)M2FICHE='m2note';step6(m,ph6(m,5));}));add(O,t('Fiche de ferraillage'),t('pdf word télécharger imprimer plan'),()=>q6In(m,()=>{if(m>3)XM.fic=`m${m}fer`;else if(m===3)M3FICHE='m3fer';else if(m===2)M2FICHE='m2fer';step6(m,ph6(m,5));}));
  add(O,t('Nomenclature'),t('poids masse longueur acier tableur csv quantité'),()=>step6(m,m===1?'pf':'nom'));if(m>1)add(O,t('Éléments un par un'),t('dessin détail élévation coupe'),()=>step6(m,'elem'));
  add(O,t('Mettre mes barres'),t('choisir changer armatures proposer remplacer'),()=>{step6(m,ph6(m,2));ouvre6(m===1?'l4':'mes');});add(O,t('Vérifier mon calcul à la main'),t('corriger erreur comparer valeur'),()=>{step6(m,ph6(m,2));ouvre6('cor');});
  add(O,t('M’entraîner (mode exercice)'),t('exercice apprendre devoir'),()=>{step6(m,ph6(m,2));exo6(m);});
  for(const[k,l,kw]of[['iso','Isoler un élément','montrer seul'],['cut','Couper la vue','coupe section'],['lay','Calques','transparence béton afficher cacher barres'],['vue','Changer de vue','dessus face côté']])add(O,t(l),t(kw),()=>q6In(m,()=>{v6Go('fer');TP=k;tb3Render();}));
  add(O,t('Présenter'),t('présentation, plein écran, pages'),()=>q6In(m,pzOuvrir));add(O,t('Envoyer ou garder le projet'),t('lien code QR fichier partager sauvegarder'),()=>envOuvrir());add(O,t('Visite guidée'),t('aide démarrer découvrir bulles'),()=>q6In(m,visGo));if(insDispo())add(O,t('Installer SK DESIGN'),t('application icône hors ligne sans internet'),insVa);add(O,t('Plein écran'),t('agrandir'),()=>q6In(m,()=>setFull(true)));add(O,t('Affichage et unités'),t('police taille du texte mm cm m kN'),()=>prefOpen(false));add(O,t('Thème sombre'),t('thème clair nuit noir couleur affichage'),()=>$('#thb').click());
  if(!HOMEV){add(O,t('Annuler'),t('retour erreur'),()=>$('#undo').click());add(O,t('Rétablir'),'',()=>$('#redo').click());}
  (m>3?xWith(m,()=>XM.R.cel.map(c=>[c.nm(),()=>q6In(m,()=>xVoir(c.id))])):m===3?m3TousL().map(x=>[x.lab(),()=>q6In(3,()=>m3Voir(x.k))]):m===2?m2Q6():m1Q6()).forEach(([l,go])=>add(E,l,t('calcul moment barres'),go));
  champs6(m).forEach(([k,l])=>add(D,l,'',()=>champ6(m,k)));
  add(t('Accueil'),t('Mes projets'),t('ouvrir reprendre'),()=>showHome('home'));add(t('Accueil'),t('Décalquer un plan'),t('photo image pdf axes trame'),()=>cqOuvrir());add(t('Accueil'),t('Nouveau projet'),t('créer commencer'),()=>{showHome('home');npOuvrir();});add(t('Accueil'),t('Nouveau bâtiment'),t('plusieurs parties dossier'),()=>{showHome('home');npOuvrir();NP.et=2;npHTML();});PRJ.bats.forEach(b=>add(t('Accueil'),b.nom,t('bâtiment'),()=>showBat(b.id)));add(t('Accueil'),t('Ouvrir le projet exemple'),t('exemple démonstration'),()=>{showHome('home');prjExemple();});
  MOD6.forEach(([n,l])=>add(t('Accueil'),n===7||n===8?t(l):`${t('Modèle {0}',n)} · ${t(l)}`,t('dalle poutre poteau mur balcon escalier marche caisson'),()=>ouvreMod(n)));
  GUIDE.filter(g=>g[0]!=='#').forEach(g=>add(H,t(g[1]),'',()=>{showHome('guide');const x=document.getElementById('g-'+g[0]);if(x)x.scrollIntoView({block:'start'});}));return L;}
/* champs de la page Données, lus dans la page elle-même */
function champs6(m){try{if(m===1)return m1Champs();const d=document.createElement('div');d.innerHTML=m>3?xWith(m,()=>XM.donnees()):m===3?m3Donnees():m2Donnees();const at=m>3?'xi':m===3?'m3i':'m2i',V=new Set(),o=[];d.querySelectorAll('label').forEach(l=>{const i=l.querySelector(`[data-${at}]`),s=l.querySelector('span');if(!i||!s||V.has(i.dataset[at]))return;V.add(i.dataset[at]);const c=s.cloneNode(true);c.querySelectorAll('small').forEach(x=>x.remove());o.push([i.dataset[at],c.textContent.trim()]);});return o;}catch(e){return[];}}
function q6Run(v){const W=nq(v).split(/\s+/).filter(Boolean);if(!W.length)return[];const R0=q6List().map(o=>{if(!W.every(w=>o.k.includes(w)))return null;let n=0;if(o.s.startsWith(W[0]))n+=4;if(W.every(w=>o.s.includes(w)))n+=3;if(o.g===t('Aide'))n-=6;if(o.k.split(/[^\p{L}\d]+/u).includes(W[0])&&o.g===t('Outil'))n+=3;return[n,o];}).filter(Boolean);return R0.sort((a,b)=>b[0]-a[0]).slice(0,8).map(x=>x[1]);}
function q6Show(){const v=$('#q6').value,b=$('#srl');if(!v.trim()){q6Close();return;}Q6=q6Run(v);Q6I=Math.min(Q6I,Math.max(0,Q6.length-1));b.hidden=false;b.innerHTML=Q6.length?Q6.map((o,i)=>`<button data-qi="${i}" aria-selected="${i===Q6I}"><b>${esc(o.l)}</b><small>${esc(o.g)}</small></button>`).join(''):`<p>${t('Rien trouvé. Essaie : flèche, barres, moment, note, unités.')}</p>`;}
function q6Close(){const b=$('#srl');if(b){b.hidden=true;b.innerHTML='';}Q6I=0;}
function q6Do(i){const o=Q6[i];if(!o)return;q9Open(false);o.go();}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(HOMEV==='intro')return;q9Open(true);}});
/* mode exercice depuis la recherche */
function exo6(m){if(m>3){if(!XM.ex){XM.ex=true;xRender();xSave();}}else if(m===3){if(!M3.ex){M3.ex=true;m3Render();m3Save();}}else if(m===2){if(!M2.ex){M2.ex=true;m2Render();m2Save();}}else exo1On();}
/* ---------- accueil ---------- */
const MOD6=[[1,'Plancher à poutres secondaires','Des poutres rapprochées. La dalle porte dans un seul sens.'],[2,'Plancher à grands panneaux','Une poutre entre tous les poteaux. La dalle porte dans les deux sens.'],[3,'Dalle sur murs ou poutres','Pas de poteau à calculer. Balcon possible.'],[4,'Escalier','La volée, le palier et les poutres qui les portent.'],[5,'Plancher à caissons','Une grande salle sans poteau au milieu.'],[6,'Semelle sous un poteau','Le béton sous terre qui porte le poteau.'],[7,'Plancher complet, Eurocode 2','Dalle, poutres, poteau et semelle, calculés d’un coup.'],[8,'Semelle, Eurocode 2','La charge du poteau et le sol suffisent.'],[9,'Autres fondations','Semelle filante, sous deux poteaux, radier ou pieux : le logiciel conseille le bon type.']];
/* deux familles de normes, jamais mélangées : les six modèles chinois, les deux modèles Eurocode */
const MODG=[...MOD6.slice(0,6),...MOD6.slice(8)],MODE=MOD6.slice(6,8);let NRM='gb';try{if(localStorage.getItem('skd_norme')==='ec')NRM='ec';}catch(e){}
const nrmL=()=>NRM==='ec'?MODE:MODG,nrmSeg=()=>`<div class="nr15"><span>${t('Avec quelle norme ?')}</span><div class="seg s6" role="group">${[['gb','Normes chinoises (GB)'],['ec','Eurocode 2']].map(([k,l])=>`<button data-nrm="${k}" aria-pressed="${NRM===k}">${esc(t(l))}</button>`).join('')}</div></div>`,
  ecCartes=a=>MODE.map(([n,l,d])=>`<button data-${a}="${n}"><span class="i1"><img src="${IMG10[n]}" alt=""></span><b>${esc(t(l))}</b><small>${esc(t(d))}</small></button>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nrm],[data-ecn]');if(!b)return;if(b.dataset.ecn){prjNouveau(+b.dataset.ecn,'');return;}NRM=b.dataset.nrm;try{localStorage.setItem('skd_norme',NRM);}catch(x){}if(b.closest('#npd'))npHTML();else homeRender();const q=document.querySelector(`${b.closest('#npd')||document.querySelector('#npd')?'#npd ':''}[data-nrm="${NRM}"]`);if(q)q.focus({preventScroll:true});});
/* ---------- page d'ouverture : le logiciel en une phrase, les normes, « Commencer » ---------- */
const NOR9=[['GB 50010-2010','Calcul du béton armé : sections, barres, flèche, fissures'],['GB 55001-2021','Charges d’exploitation selon l’usage'],['GB 50009-2012','Vent, et charges de longue durée'],['GB 50007-2011','Semelles, semelles filantes et radiers'],['JGJ 94-2008','Pieux et chapeaux de pieux'],['GB/T 50011-2010','Séisme : forces, poteaux et poutres'],['GB 55008-2021','Épaisseurs minimales des dalles'],['GB 50352-2019','Marches et paliers des escaliers'],['22G101','Plan de ferraillage 平法']];
/* l'animation d'ouverture ne se joue qu'une fois par visite */
let AN10=true;
function introHTML(){if(AN10)setTimeout(()=>{AN10=false;},1800);const p=prjCur(),rp=p&&!p.neuf&&(p.mod||p.nx);return`<div class="in0" style="--hero:url(${HERO9})${AN10?`;--herob:url(${HEROB})`:''}"><header><span class="logo"><svg viewBox="0 0 24 24"><path d="M3 5h18v14H3z"/><path d="M9 5v14M15 5v14M3 12h18"/></svg></span><b>SK DESIGN</b><div class="ls9">${[['fr','Français'],['en','English'],['zh','中文']].map(([k,l])=>`<button data-lg="${k}" lang="${k==='zh'?'zh-CN':k}" aria-pressed="${LANG===k}">${l}</button>`).join('')}</div></header>
  <div class="mi9"><div class="tx9"><h1>${t('Le béton armé, calculé et expliqué')}</h1><p>${t('Bâtiments, planchers, escaliers et semelles : tu entres les dimensions et les charges, SK DESIGN choisit les barres, vérifie tout et dessine les plans.')}</p><div class="bt9"><button class="am9" data-hhome="1">${t('Commencer')}</button>${rp?`<button class="rp9" data-hres="1">${esc(t('Reprendre « {0} »',projNom(p)))}</button>`:''}</div></div><div class="im9${AN10?' an10':''}" role="img" aria-label="${esc(t('Barres d’un plancher en 3D'))}"></div></div>
  <section class="no9"><h2>${t('Les normes appliquées')}</h2><ul>${NOR9.map(([c,l])=>`<li><b>${c}</b><span>${esc(t(l))}</span></li>`).join('')}</ul><p>${t('Les normes chinoises en vigueur, et rien d’autre.')}</p><p><b>${t('Ou l’Eurocode 2, au choix.')}</b> ${t('EN 1990, EN 1991-1-1, EN 1992-1-1 et EN 1997-1, dans des calculs séparés : les deux ne se mélangent jamais.')}</p></section></div>`;}
/* ---------- données : trois groupes ---------- */
const g9=(ti,ch,plus)=>`<section class="gr9"><h2>${t(ti)}</h2><div class="m2g r6">${ch}</div>${plus||''}</section>`;
const bk9=(ko,h)=>`<div class="bk9${ko?' ko':''}">${h}</div>`;
/* ---------- télécharger : deux documents, un bouton par format, aucune fenêtre ---------- */
let TL9=null;const tlg9=()=>TL9||LANG;
function tel9(F,cur,attr){const lg=tlg9();return`<div class="ih"><div><h1>${t('Télécharger')}</h1><p class="sub">${t('Un clic et le document se télécharge, avec tes dernières valeurs.')}</p></div></div><div class="tl9"><div class="lg9"><span>${t('Langue du document')}</span><div class="seg s6" role="group">${FLGS.map(([k,n])=>`<button data-tl9="${k}" lang="${k==='zh'?'zh-CN':k}" aria-pressed="${lg===k}">${n}</button>`).join('')}</div></div>${gdHTML(attr==='bdoc'?'bat':cur)}
  ${F.map(([k,l,d])=>`<article class="dc9${cur===k?' on':''}"><button data-${attr}="${k}" aria-pressed="${cur===k}"><b>${t(l)}</b><span>${t(d)}</span></button><div class="ac9">${['pdf','docx',...(k==='fer'||/^m\dfer$/.test(k)||k==='batf'?['csv']:[])].map((x,i)=>`<button${i?'':' class="go"'} data-dl9="${k}|${x}">${ic('down')} ${x==='csv'?t('Tableur'):t(FFMT[x][0])}</button>`).join('')}</div></article>`).join('')}${[7,8].includes(modAct())&&attr!=='bdoc'?ppBloc():caBloc()+ppBloc()+exBloc()}<p id="tm9" role="status"></p>${attr==='bdoc'?'':`<button class="en12" data-env="1">${ic('send')}<span><b>${t('Envoyer ou garder le projet')}</b><small>${t('Un lien, un code QR ou un fichier : le projet se rouvre en 3D.')}</small></span></button>`}</div>`;}
async function dl9(k,fmt){if(FBUSY)return;const D=FDL={k,lg:tlg9(),fmt,st:'vue',msg:'',bad:false},z=()=>document.querySelector('.tl9');
  const e=z();if(e)e.classList.add('busy');else toast(t('Préparation du document…'));say9(t('Préparation du document…'));
  try{await fDlgSave();}finally{const e2=z();if(e2)e2.classList.remove('busy');if(FDL===D){say9(D.msg,D.st==='fait'?'ok':D.bad?'ko':'');if(!e2&&D.msg&&D.st!=='fait')toast(D.msg);FDL=null;}}}
function say9(m,c){const p=$('#tm9');if(p){p.textContent=m;p.className=c||'';}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-dl9]');if(b){const[k,x]=b.dataset.dl9.split('|');dl9(k,x);return;}
  const l=e.target.closest&&e.target.closest('[data-tl9]');if(l&&!FBUSY){TL9=l.dataset.tl9===LANG?null:l.dataset.tl9;renderAll();}});
/* aperçu : un message pendant la préparation, puis la fiche dans la langue choisie */
function ap9(v,k,ok){v.className='view fichev';v.innerHTML=`<div class="pr9" role="status">${t('Préparation…')}</div>`;setTimeout(()=>{if(!ok()||!v.querySelector('.pr9'))return;let doc='';try{doc=fLang(tlg9(),()=>ficheDoc(k));}catch(e){v.innerHTML=`<p class="mut" style="padding:20px">${esc(t('L’aperçu n’a pas pu être préparé'))} : ${esc(e.message)}</p>`;return;}
  const fr=document.createElement('iframe');fr.className='fpf';fr.title=t('Aperçu de la fiche');fr.setAttribute('sandbox','');fr.classList.add('at9');fr.onload=()=>{fr.classList.remove('at9');const w=v.querySelector('.pr9');if(w)w.remove();};fr.srcdoc=document.documentElement.classList.contains('dk')?doc.replace('</head>','<style>img{filter:invert(1) hue-rotate(180deg)}</style></head>'):doc;v.appendChild(fr);},40);}
/* ---------- 3D : tant que rien n'est choisi, le dessin prend toute la largeur ---------- */
const col9=h=>`<details class="cl9" data-op="cou"${OP.cou?' open':''}><summary><i></i>${t('Couleurs')}</summary>${h}</details>`;
const LEG9=[['Barres du bas',['inf','dinf']],['Barres du haut',['sup','sup2','dsup']],['Barres de répartition',['drep']],['Étriers et cadres',['etr','epg']],['Barres de poteau',['pot']],['Barres de construction',['mont']],['Armatures de peau',['peau']],['Barres de suspension',['sus']]];
/* Modèles 2 à 5 : les couleurs des barres vraiment affichées */
function leg9(grp){const z=V3.slot;if(!z)return;const o=z.querySelector('.cl9');if(o)o.remove();if(!grp)return;const H=new Set();grp.traverse(m=>{if(m.visible&&m.material&&m.material.color)H.add('#'+m.material.color.getHexString());});
  const L=LEG9.map(([l,K])=>[l,K.map(k=>COUL[k]).filter(c=>H.has(c))]).filter(x=>x[1].length);if(L.length)z.insertAdjacentHTML('beforeend',col9(`<div class="leg3">${L.map(([l,C])=>`<span>${C.map(c=>`<i style="background:${c}"></i>`).join('')}${t(l)}</span>`).join('')}</div>`));}
function p9(){document.body.classList.toggle('do10',!HOMEV&&modAct()===1&&STEP==='donnees');if(V3.sol){const k=modAct();V3.sol.visible=(k>3?XM.tab:k===3?M3.tab:k===2?M2.tab:STEP)!=='iso';}if(HOMEV&&HOMEV!=='intro')AN10=false;document.body.classList.toggle('i9',HOMEV==='intro');const m=modAct(),k=m>3?XM.tab:m===3?M3.tab:m===2?M2.tab:STEP,seul=!HOMEV&&k==='3d'&&!(m>3?XM.T.z.startsWith('e:')&&xEl3(XM.T.z.slice(2)):m===3?M3T.z.startsWith('e:'):m===2?M2T.z.startsWith('e:'):BATI?INS:M1ZG[Z3]);document.body.classList.toggle('p9',!!seul);}
function ouvreMod(n){if(n>3)xOpen(n,'donnees');else if(n===3)m3Open('donnees');else if(n===2)m2Open('donnees');else{if(M2.on||M3.on||XON)showHome('home');HOMEV=null;document.body.classList.remove('hm');$('#home').hidden=true;goStep('donnees');}modNote(n);}
/* le projet retient le dernier modèle ouvert et un court résumé */
let PRET=false;
function modNote(n){const p=prjCur();if(!p||!PRET)return;let s='';if(n>3&&XD[n]&&XD[n].R){const R0=XD[n].R;s=Object.assign({m:n,ko:R0.checks.filter(c=>!c.ok).length},XD[n].r6(R0));}else if(n===3&&M3.R){const R0=M3.R;s={m:3,n:R0.n,L:Math.max(...R0.lx),b:R0.lc.some(x=>x>0),ko:R0.checks.filter(c=>!c.ok).length};}else if(n===2&&M2.R){const D=M2.R.D;s={m:2,nx:D.nx,ny:D.ny,X:D.X[D.nx],Y:D.Y[D.ny],ko:M2.R.checks.filter(c=>!c.ok).length};}
  const o=JSON.stringify(s);if(p.mod===n&&(!s||p.r6===o))return;p.mod=n;delete p.neuf;if(s)p.r6=o;else delete p.r6;p.maj=Date.now();prjSave();}
function prjRes(p){let r=null;try{r=p.r6?JSON.parse(p.r6):null;}catch(e){}const m=p.mod||1;let s='',ko=0;
  if(m>3){if(r&&XD[m]){s=XD[m].r6T(r);ko=r.ko;}}else if(m===3&&r){s=t('{0} travées de {1} m',r.n,f(r.L/1000,2))+(r.b?' · '+t('avec balcon'):'');ko=r.ko;}else if(m===2&&r){s=`${f(r.X/1000,1)} × ${f(r.Y/1000,1)} m · ${r.nx} × ${r.ny} ${t('travées')}`;ko=r.ko;}
  else if(p.nx){s=`${f((p.X||p.nx*p.Lx)/1000,1)} × ${f((p.Y||p.ny*p.Ly)/1000,1)} m · ${p.nx} × ${p.ny} ${t('travées')}`;ko=p.ko;}return p.neuf?[0,t('Choisis en haut ce que tu veux calculer.'),0]:[m,s,ko];}
function prjRep(){const p=prjCur(),m=p&&p.mod||1;if(m>3)xOpen(m);else if(m===3)m3Open();else if(m===2)m2Open();else showHome(null);}
/* ---------- écouteurs, posés au démarrage ---------- */
function init6(){new MutationObserver(p9).observe($('#insp'),{childList:true});$('#views').addEventListener('click',e=>{const b=e.target.closest('[data-v6]');if(b)v6Go(b.dataset.v6);});
  for(const q of['#tb3','#tp3'])$(q).addEventListener('click',e=>{const b=e.target.closest('[data-tb]');if(!b)return;const k=b.dataset.tb;
  if(k==='fs'){setFull(!FULL);return;}if(k==='rc'){CUT=100;CUTY=100;const m=modAct();if(m>3)xReset();else if(m===3)m3Reset();else if(m===2)m2Reset();else m1Reset();tb3Render();return;}
  TP=k==='x'||TP===k?null:k;tb3Render();});
  $('#lgc').onclick=()=>{const m=$('#lgm');m.hidden=!m.hidden;$('#lgc').setAttribute('aria-expanded',String(!m.hidden));};
  $('#q6').addEventListener('input',()=>{Q6I=0;q6Show();});$('#q6').addEventListener('focus',q6Show);
  $('#q6').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(Q6.length){Q6I=(Q6I+(e.key==='ArrowDown'?1:-1)+Q6.length)%Q6.length;q6Show();}}else if(e.key==='Enter'){e.preventDefault();q6Do(Q6I);}else if(e.key==='Escape'){e.stopPropagation();q9Open(false);$('#q9b').focus();}});
  $('#rb12').onclick=e=>showBat(e.currentTarget.dataset.bop);
  $('#srl').addEventListener('click',e=>{const b=e.target.closest('[data-qi]');if(b)q6Do(+b.dataset.qi);});}
