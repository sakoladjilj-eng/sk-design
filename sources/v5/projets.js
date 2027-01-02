/* ================= plusieurs projets nommés, enregistrés dans ce navigateur ================= */
const PKEY='skdesign_projets',PPRE='skdesign_p_';
let PRJ=null,PRJED=null,PRJDEL=null;
function prjLoad(){try{PRJ=JSON.parse(localStorage.getItem(PKEY));}catch(e){PRJ=null;}
  if(!PRJ||!Array.isArray(PRJ.list)||!PRJ.list.length)PRJ={cur:'p1',list:[{id:'p1',nom:'',maj:Date.now()}]};
  PRJ.list=PRJ.list.filter(p=>p&&typeof p.id==='string');if(!PRJ.list.length)PRJ.list=[{id:'p1',nom:'',maj:Date.now()}];if(!PRJ.list.some(p=>p.id===PRJ.cur))PRJ.cur=PRJ.list[0].id;
  PRJ.bats=(Array.isArray(PRJ.bats)?PRJ.bats:[]).filter(b=>b&&typeof b.id==='string');PRJ.list.forEach(p=>{if(p.bat&&!PRJ.bats.some(b=>b.id===p.bat))delete p.bat;});}
function prjSave(){try{localStorage.setItem(PKEY,JSON.stringify(PRJ));}catch(e){}}
const prjCur=()=>PRJ&&PRJ.list.find(p=>p.id===PRJ.cur);
function projNom(p){p=p||prjCur();return p&&p.nom?p.nom:t(p&&p.ex?'Projet exemple':'Mon projet');}
/* résumé tenu à jour à chaque enregistrement, pour la liste de l'accueil */
function prjTouch(){const p=prjCur();if(!p||!R)return;const D=R.D,ko=kos().length,s=[D.nx,D.ny,m1X(D,D.nx),m1Y(D,D.ny),ko].join();if(p.s===s)return;p.s=s;p.nx=D.nx;p.ny=D.ny;p.Lx=D.Lx;p.Ly=D.Ly;p.X=m1X(D,D.nx);p.Y=m1Y(D,D.ny);p.ko=ko;p.maj=Date.now();prjSave();}
const prjSnap=()=>{if(!M2.I)m2Load();if(!M3.I)m3Load();return JSON.stringify({ez:1,I,pose,mine:MINE,exo:{v:EXO,ok:EXOK,m:EXM},m2:{I:M2.I,pose:M2.pose,mine:M2.mine,foc:M2.foc,ex:M2.ex},m3:{I:M3.I,pose:M3.pose,mine:M3.mine,foc:M3.foc,ex:M3.ex},...xPrjSnap()});};
function prjGarde(){try{localStorage.setItem(PPRE+PRJ.cur,prjSnap());}catch(e){}}
function prjApply(o){I=Object.assign({},DEF,o&&o.I||{});pose=Object.assign({},o&&o.pose?o.pose:POSE_NOTE);MINE=o&&o.mine&&typeof o.mine==='object'?o.mine:{};
  EXO=o&&o.exo&&o.exo.v||{};EXOK=o&&o.exo&&o.exo.ok||{};EXM=!!(o&&o.exo&&o.exo.m);HIST=[];FUT=[];JPEND=null;JWHY=null;INS=null;for(const k in FOC)delete FOC[k];
  try{recompute();}catch(e){I=Object.assign({},DEF);pose=Object.assign({},POSE_NOTE);recompute();}try{if(!(o&&o.ez))etrMigre();}catch(e){}prjTouch();
  const m=o&&o.m2&&typeof o.m2==='object'?o.m2:{},ob=x=>x&&typeof x==='object'?x:{};M2.I=Object.assign({},DEF2,m.I||{});M2.pose=ob(m.pose);M2.mine=ob(m.mine);M2.foc=ob(m.foc);M2.ex=!!m.ex;M2.pick=null;M2H=[];M2F=[];try{m2Calc();}catch(e){M2.I=Object.assign({},DEF2);M2.pose={};m2Calc();}m2Save();const z=ob(o&&o.m3);M3.I=Object.assign({},DEF3,z.I||{});M3.pose=ob(z.pose);M3.mine=ob(z.mine);M3.foc=ob(z.foc);M3.ex=!!z.ex;M3.pick=null;M3H=[];M3F=[];try{m3Calc();}catch(e){M3.I=Object.assign({},DEF3);M3.pose={};m3Calc();}m3Save();xPrjApply(o);}
function prjOuvrir(id,rester){const p=PRJ.list.find(x=>x.id===id);if(!p)return;
  if(id!==PRJ.cur){if(!HOMEV&&!rester)showHome('home');prjGarde();let o=null;try{o=JSON.parse(localStorage.getItem(PPRE+id));}catch(e){}PRJ.cur=id;prjSave();prjApply(o);toast(t('Projet ouvert : {0}',projNom(p)));}
  if(rester){renderAll();return;}prjRep();}
const prjId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
/* le projet n'est créé qu'une fois son type choisi ; il s'ouvre aussitôt sur ses données */
function prjNouveau(mod,nom,bat){if(!HOMEV)showHome('home');prjGarde();/* un projet de départ jamais rempli laisse sa place */const p0=prjCur(),vide=p0&&!p0.mod&&!p0.nom&&!p0.ex&&!p0.bat&&JSON.stringify(I)===JSON.stringify(Object.assign({},DEF));if(vide)PRJ.list=PRJ.list.filter(q=>q!==p0);const p={id:prjId(),nom:nom11(nom)||t('Projet {0}',PRJ.list.length+1),maj:Date.now(),neuf:1};if(bat)p.bat=bat;PRJ.list.push(p);PRJ.cur=p.id;prjSave();prjApply(null);PRJED=null;renderAll();ouvreMod(mod);toast(t('Projet créé avec des valeurs d’exemple : remplace-les par les tiennes.'));}
/* fenêtre « Nouveau projet » : un projet simple ou un bâtiment, puis le nom et le type (déjà connu si on part d'une carte de l'accueil) */
const NP={mod:0,bat:null,et:0,nb:{},o:null};
function npOuvrir(mod,bat){NP.mod=mod||0;NP.bat=bat||null;NP.et=bat||mod?1:0;NP.nb=mod?{[mod]:1}:{};npHTML();}
function npFermer(){fenX('npd');}
const npNom=()=>{const i=$('#npn');return i?i.value:'';};
function npHTML(){const m=NP.mod,M=m&&MOD6[m-1],ici=M&&!NP.bat&&!prjCur().neuf&&!prjCur().bat&&aDon10(m),nom=v=>`<label class="npl">${t(NP.et>1?'Nom du bâtiment':NP.bat?'Nom de la partie':'Nom du projet')}<input id="npn" maxlength="60" autocomplete="off" value="${esc(v)}"></label>`,op=(k,im,l,d)=>`<button data-npe="${k}"><span class="i${im.length}">${im.map(n=>`<img src="${IMG10[n]}" alt="">`).join('')}</span><b>${esc(t(l))}</b><small>${esc(t(d))}</small></button>`;let h='',ti='Nouveau projet';
  if(NP.et===0){ti='Que veux-tu faire ?';h=`${M?`<p class="nt11">${t('Tu as choisi : {0}.',`<b>${esc(t(M[1]))}</b>`)}</p>`:''}${M?'':nrmSeg()}<div class="np0">${op(1,[m||1],'Un projet simple','Un seul calcul : un plancher, une dalle, un escalier ou une semelle.')+(M?'':op('s',[NRM==='ec'?20:19],'Dessiner une structure','Une poutre, un portique, un arc : tu poses les barres et les charges, les efforts et l’acier suivent ton geste.')+op('a',[NRM==='ec'?22:21],'Une halle en acier','Une grande salle sous des fermes : donne la largeur et la longueur, chaque barre trouve son profilé.'))+op(2,['b'],'Un bâtiment','Tous les étages, les poteaux, les semelles, le vent et le séisme. Quelques questions, et tout se calcule.')}</div>${M||NRM==='ec'?'':`<button class="mx9 cqb" data-cqx="1">${ic('plan')}<span><b>${t('Décalquer un plan')}</b><small>${t('une photo ou un PDF : tu poses les axes, les portées se remplissent')}</small></span><em>${t('Ouvrir')}</em></button>`}${M?'':diCase()}`;}
  else if(NP.et===2){ti='Nouveau bâtiment';h=nom(NP.nom||t('Bâtiment {0}',PRJ.bats.length+1))+nrmSeg()+npBat();}
  else if(NP.et===3){ti='Nouveau bâtiment';const n=nrmL().reduce((a,x)=>a+(NP.nb[x[0]]||0),0);h=nom(NP.nom||t('Bâtiment {0}',PRJ.bats.length+1))+`<h3>${t('Que contient-il ?')}</h3><div class="np2">${nrmL().map(([k,l])=>{l=mNe(l,k);const q=NP.nb[k]||0;return`<div class="${q?'on':''}"><img src="${IMG10[k]}" alt=""><b>${esc(t(l))}</b><span class="st12" role="group" aria-label="${esc(t(l))}"><button data-npq="${k}|-1" aria-label="${esc(t('Une de moins'))}"${q?'':' disabled'}>−</button><b>${q}</b><button data-npq="${k}|1" aria-label="${esc(t('Une de plus'))}"${q>8?' disabled':''}>+</button></span></div>`;}).join('')}</div><div class="acts"><button class="go" data-npb="1"${n?'':' disabled'}>${t('Créer le bâtiment')}</button></div><p class="mut stx">${t('Tu pourras ajouter ou retirer des parties à tout moment.')}</p>`;}
  else{const S=NP.bat?PRJ.list.filter(p=>!p.bat&&(p.mod||p.nx)&&!p.ex&&!!mEc(p.mod)===ecB(PRJ.bats.find(b=>b.id===NP.bat))):[];if(NP.bat)ti='Ajouter une partie';h=nom(NP.bat?t('Partie {0}',batParts(NP.bat).length+1):t('Projet {0}',PRJ.list.length+1))+(M?`<div class="npu"><img src="${IMG10[m]}" alt=""><div><b>${esc(t(M[1]))}</b><small>${esc(t(M[2]))}</small></div></div><div class="acts"><button class="go" data-np="${m}">${t('Créer le projet')}</button>${ici?`<button data-npi="1">${esc(t('Ouvrir celui de « {0} »',projNom()))}</button>`:''}</div>`:`<h3>${t('Que veux-tu dimensionner ?')}</h3>${NP.bat?'':nrmSeg()}<div class="npg">${(NP.bat?ecB(PRJ.bats.find(b=>b.id===NP.bat))?MODE:MODG:nrmL()).map(([n,l,k])=>`<button data-np="${n}"><img src="${IMG10[n]}" alt=""><span><b>${esc(mNe(l,n))}</b><small>${esc(t(k))}</small></span></button>`).join('')}</div>`)
    +(S.length?`<h3>${t('Ou un projet déjà fait')}</h3><div class="np3">${S.slice(0,12).map(p=>`<button data-npr="${esc(p.id)}"><b>${esc(projNom(p))}</b><small>${esc(t(MOD6[(p.mod||1)-1][1]))}</small></button>`).join('')}</div>`:'')+`<p class="mut stx">${t('Le projet s’ouvre avec des valeurs d’exemple. Tu les remplaces par les tiennes dans Données.')}</p>`;}
  const d=fen11('npd',t(ti),h,'np10',NP.et&&!NP.bat);if(!d.dataset.ok){d.dataset.ok='1';d.addEventListener('click',npClic);}const b=d.querySelector(NP.et===2?'#npn':'.pfc [data-npe],.pfc [data-np],.pfc [data-npq$="|1"]');if(b)b.focus({preventScroll:true});}
function npClic(e){const g=q=>e.target.closest(q);let b;
  if(g('[data-fp]')){NP.et=NP.et===3?2:0;if(!NP.et){NP.nom='';NP.mod=0;}npHTML();return;}
  if((b=g('[data-npe]'))){if(NP.et===2){nqLire();NP.nom=npNom();}if(b.dataset.npe==='s'||b.dataset.npe==='a'){NP.mod=b.dataset.npe==='a'?(NRM==='ec'?22:21):NRM==='ec'?20:19;NP.nb={};NP.et=1;npHTML();return;}NP.et=+b.dataset.npe;npHTML();return;}
  if((b=g('[data-nqn]'))){const o=nqLire();NP.nom=npNom();o.nb=Math.max(1,Math.min(30,o.nb+ +b.dataset.nqn));npHTML();const q=document.querySelector(`[data-nqn="${b.dataset.nqn}"]`);if(q&&!q.disabled)q.focus({preventScroll:true});return;}
  if((b=g('[data-nqm]'))){const o=nqLire();NP.nom=npNom();o.mod=+b.dataset.nqm;nqLim(o);npHTML();return;}
  if((b=g('[data-npc]'))){const o=nqLim(nqLire()),n=npNom();b.disabled=true;b.textContent=t('Calcul de tous les étages…');const tp=b.dataset.npc==='tp';setTimeout(()=>{npFermer();NP.nom='';NP.o=null;batCreer(n,o);if(tp)setTimeout(tpOuvrir,60);},40);return;}
  if((b=g('[data-npq]'))){const[k,d]=b.dataset.npq.split('|');NP.nom=npNom();NP.nb[k]=Math.max(0,Math.min(9,(NP.nb[k]||0)+ +d));npHTML();const q=document.querySelector(`[data-npq="${k}|${d}"]`);if(q&&!q.disabled)q.focus({preventScroll:true});return;}
  if(g('[data-npb]')){const n=npNom(),L=nrmL().map(x=>[x[0],NP.nb[x[0]]||0]).filter(x=>x[1]);npFermer();NP.nom='';batNouveau(n,L);return;}
  if((b=g('[data-npr]'))){const p=PRJ.list.find(x=>x.id===b.dataset.npr);npFermer();if(p){p.bat=NP.bat;prjSave();showBat(NP.bat);}return;}
  if(g('[data-npi]')){const n=NP.mod;npFermer();ouvreMod(n);return;}
  if((b=g('[data-np]'))){const n=npNom();npFermer();prjNouveau(+b.dataset.np,n,NP.bat);}}
function prjCopie(src,o){let data=null;try{data=localStorage.getItem(PPRE+src.id);}catch(e){}const p=Object.assign({},src,{maj:Date.now()},o);delete p.ex;delete p.rx;if(o&&o.bat===null)delete p.bat;PRJ.list.push(p);try{if(data)localStorage.setItem(PPRE+p.id,data);}catch(e){}return p;}
function prjDupliquer(id){const src=PRJ.list.find(x=>x.id===id);if(!src)return;prjGarde();prjCopie(src,{id:prjId(),nom:t('{0} (copie)',projNom(src))});prjSave();homeRender();toast(t('Projet dupliqué'));}
function prjExemple(){let p=PRJ.list.find(x=>x.ex);if(!p){prjGarde();p={id:prjId(),nom:'',ex:true,maj:Date.now()};PRJ.list.push(p);PRJ.cur=p.id;prjSave();prjApply(null);showHome(null);toast(t('Projet exemple ouvert'));return;}prjOuvrir(p.id);}
function prjRenommer(id,nom){const p=PRJ.list.find(x=>x.id===id);PRJED=null;if(p){nom=String(nom||'').trim().slice(0,60);if(nom)p.nom=nom;prjSave();}renderHead();homeRender();}
function prjSupprimer(id){if(PRJ.list.length<2){if(!prjCur().bat)return;PRJ.list.push({id:prjId(),nom:'',maj:Date.now()});}const i=PRJ.list.findIndex(x=>x.id===id);if(i<0)return;const nm=projNom(PRJ.list[i]);
  if(id===PRJ.cur){const o2=PRJ.list[i?i-1:1];let o=null;try{o=JSON.parse(localStorage.getItem(PPRE+o2.id));}catch(e){}PRJ.cur=o2.id;prjApply(o);}
  PRJ.list.splice(i,1);try{localStorage.removeItem(PPRE+id);localStorage.removeItem(avCle(id));}catch(e){}PRJDEL=null;prjSave();renderAll();toast(t('Projet supprimé : {0}',nm));}
function prjDate(ms){try{return new Date(ms).toLocaleDateString(LOC[LANG],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});}catch(e){return'';}}
function prjListe(){const L=PRJ.list.filter(p=>!p.bat).sort((a,b)=>(b.id===PRJ.cur)-(a.id===PRJ.cur)||(b.maj||0)-(a.maj||0));
  return batListe()+L.map(p=>{const cur=p.id===PRJ.cur,[m,res,ko]=prjRes(p),I6=esc(p.id),ed=PRJED===p.id;
    const nm=ed?`<input class="prn" data-prn="${I6}" value="${esc(projNom(p))}" maxlength="60" aria-label="${esc(t('Nom du projet'))}">`:`<button class="op9" data-pro="${I6}">${esc(projNom(p))}</button>`;
    const act=PRJDEL===p.id?`<div class="del9"><button class="ko" data-prx="${I6}">${t('Confirmer la suppression')}</button><button data-prdn="1">${t('Garder')}</button></div>`
      :`<details class="mor6"><summary aria-label="${esc(t('Plus d’actions'))}" title="${esc(t('Plus d’actions'))}">⋯</summary><div><button data-pre="${I6}">${ic('pen')} ${t('Renommer')}</button><button data-prc="${I6}">${ic('copy')} ${t('Dupliquer')}</button><button data-env="${I6}">${ic('send')} ${t('Envoyer')}</button>${PRJ.list.length>1?`<button data-prd="${I6}">${ic('trash')} ${t('Supprimer')}</button>`:''}</div></details>`;
    return`<div class="prj${cur?' cur':''}"><img class="pi10" src="${IMG10[m||1]||IMG10[1]}" alt=""><div class="prt">${nm}<span>${esc(res)}</span>${p.maj?`<small>${t('modifié le {0}',prjDate(p.maj))}</small>`:''}</div>${res&&m?`<b class="pet ${ko?'ko':'ok'}">${ko?`! ${t('{0} à revoir',ko)}`:`✓ ${t('Conforme')}`}</b>`:''}${act}</div>`;}).join('');}
function prjClick(e){if(batClic(e))return true;const b=e.target;let x;
  if((x=b.closest('[data-pro]'))){prjOuvrir(x.dataset.pro);return true;}
  if((x=b.closest('[data-pre]'))){PRJED=x.dataset.pre;PRJDEL=null;homeRender();const i=document.querySelector('#home .prn');if(i){i.focus();i.select();}return true;}
  if((x=b.closest('[data-prc]'))){prjDupliquer(x.dataset.prc);return true;}
  if((x=b.closest('[data-prd]'))){PRJDEL=x.dataset.prd;PRJED=null;homeRender();return true;}
  if((x=b.closest('[data-prx]'))){prjSupprimer(x.dataset.prx);return true;}
  if(b.closest('[data-prdn]')){PRJDEL=null;homeRender();return true;}
  if(b.closest('[data-prnew]')){npOuvrir();return true;}
  if((x=b.closest('[data-npm]'))){npOuvrir(+x.dataset.npm);return true;}
  if(b.closest('[data-prex]')){prjExemple();return true;}
  return!!b.closest('.prn');}
document.addEventListener('keydown',e=>{const i=e.target.closest&&e.target.closest('.prn');if(!i)return;if(e.key==='Enter'){e.preventDefault();prjRenommer(i.dataset.prn,i.value);}if(e.key==='Escape'){e.stopPropagation();PRJED=null;homeRender();}},true);
document.addEventListener('focusout',e=>{const i=e.target.closest&&e.target.closest('.prn');if(i&&PRJED===i.dataset.prn)prjRenommer(i.dataset.prn,i.value);});
prjLoad();
