/* ================= recommandations 1 et 2 : mode exercice et « corriger mon calcul » à chaque étape ================= */
/* chaque étape a ses grandeurs : tu tapes ta valeur, « Vérifier » compare avec le logiciel et dit où chercher l'erreur ;
   en mode exercice, le reste de l'étape reste flou tant que tu n'as pas vérifié */
let EXO={},EXOK={},EXM=false;
function exoQ(g,sub){const d=R.dalle,s=R.sec,p=R.pp,D=R.D,Q=[],add=(id,lab,u,val,form)=>{if(Number.isFinite(val))Q.push({id,lab,u,val,form});};
  const rowM=(L,f0)=>L.forEach(r=>add('M'+r.section,t('M en {0}',r.section),'kN·m',r.M,f0));
  if(g==='dalle'){if(sub==='chg'){add('gk',t('Charge permanente gk'),'kN/m²',d.g,t('gk = revêtement + dalle + enduit (épaisseur × poids volumique)'));add('q',t('Charge de calcul q'),'kN/m',d.q,t('q = {0} gk + {1} qk, sur une bande de 1 m',f(D.gG,1),f(D.gQ,1)));}
    if(sub==='sch'){add('l0r',t('Portée de calcul l0, travée de rive'),'mm',d.l0r,t(D.ela?'l0 = portée entre axes (calcul élastique)':'l0 de rive selon l’appui de rive (dalle)'));add('l0m',t('Portée de calcul l0, travée intermédiaire'),'mm',d.l0m,t(D.ela?'l0 = portée entre axes (calcul élastique)':'l0 = ln, portée nette entre nus des poutres secondaires'));}
    if(sub==='eff')rowM(d.rows.filter(r=>r.bande==='rive'),t(D.ela?'M = αm q l0², αm de l’enveloppe élastique':'M = αm q l0² (αm : −1/16, 1/14, −1/11, 1/16, −1/14…)'));}
  if(g==='ps'){if(sub==='chg'){add('g',t('Charge permanente g'),'kN/m',s.g,t('g = gk de la dalle × espacement + poids propre de la nervure (+ enduit)'));add('qk',t('Charge d’exploitation qk'),'kN/m',s.qk,t('qk = qk × espacement des poutres secondaires'));add('q',t('Charge de calcul q'),'kN/m',s.q,t('q = {0} g + {1} qk',f(D.gG,1),f(D.gQ,1)));}
    if(sub==='sch'){add('l0r',t('Portée de calcul l0, travée de rive'),'mm',s.l0r,t(D.ela?'l0 = portée entre axes (calcul élastique)':'l0 de rive = min(ln + a/2, 1,025 ln), ou ln si les portées diffèrent de moins de 10 %'));add('l0m',t('Portée de calcul l0, travée intermédiaire'),'mm',s.l0m,t(D.ela?'l0 = portée entre axes (calcul élastique)':'l0 = ln, portée nette entre nus des poutres principales'));}
    if(sub==='eff'){rowM(s.rows,t(D.ela?'M = αm q l0², αm de l’enveloppe élastique':'M = αm q l0² (αm : −1/24, 1/14, −1/11, 1/16, −1/14)'));s.shear.forEach(e=>add('V'+e.nom,t('V en {0}',tx(e.nom)),'kN',e.V,t('V = αv q ln (αv : {0}, {1}, {2})',...s.cv.map(x=>f(x,2)))));}}
  if(g==='pp'){if(sub==='chg'){add('Gk',t('Charge concentrée permanente Gk'),'kN',p.Gk,t('Gk = g de la L1 × portée de la L1 + poids propre de la KL1 sur un intervalle'));add('Qk',t('Charge concentrée d’exploitation Qk'),'kN',p.Qk,t('Qk = qk de la L1 × portée de la L1'));add('G',t('G de calcul'),'kN',p.G,t('G = {0} Gk',f(D.gG,1)));add('Q',t('Q de calcul'),'kN',p.Q,t('Q = {0} Qk',f(D.gQ,1)));}
    if(sub==='sch')add('l0',t('Portée de calcul l0'),'mm',p.l0,t('l0 = entraxe des poteaux (calcul élastique)'));
    if(sub==='eff'){const E=p.E,M=(k,l,fm)=>E[k]&&add(k,l,k[0]==='V'?'kN':'kN·m',E[k][0],fm);const fm=t('Tableau E.1 : M = k1 G l0 + k2 Q l0, cas de Q le plus défavorable');
      M('M1max',t('M1 max (travée de rive)'),fm);M('MBmin',t('MB min (axe de l’appui)'),fm);M('M2max',t('M2 max'),fm);M('M2min',t('M2 min'),fm);M('VAmax',t('VA max'),t('V = k3 G + k4 Q'));M('VBgmin',t('VB gauche'),t('V = k3 G + k4 Q'));
      add('MBnu',t('MB au nu de l’appui'),'kN·m',-Math.abs(p.MBnu),t('MB au nu = MB − V0 b/2'));}}
  if(g==='pot'){const v=EV['pot:L']&&EV['pot:L'].v;
    if(sub==='dc')add('N',t('N de calcul du poteau le plus chargé'),'kN',R.pot.Nmax,t('N = somme des réactions des KL1 sur tous les niveaux portés, {0}G + {1}Q',f(D.gG,1),f(D.gQ,1)));
    if(sub==='cen'){add('phi',t('Coefficient φ'),'',R.pot.phi,t('φ selon l0/b (GB 50010 tableau 6.2.15), l0 = {0} mm',f(R.pot.l0,0)));if(v)add('Nu',t('Nu, résistance en compression centrée'),'kN',v.Nu,t('Nu = 0,9 φ (fc A + fy′ As′)'));}}
  return Q;}
const exoK=(g,sub)=>`${g}:${sub}`;
function exoDiag(u,ref,form,unit){if(u*ref<0){const d=exoDiag(-u,ref,form,unit);return d[0]==='ko'?d:['wn',t('Juste en valeur absolue. Sur appui, le moment est négatif (fibre supérieure tendue).')];}
  return exoDiag0(u,ref,form,unit);}
function exoDiag0(u,ref,form,unit){const e=ref?Math.abs(u-ref)/Math.abs(ref):Math.abs(u),r=ref?u/ref:0,near=(x,y,tol=0.02)=>Math.abs(x-y)<=tol*Math.abs(y);
  if(e<=0.01)return['ok',t('Juste')];
  if(e<=0.03)return['wn',t('Écart de {0} % : sans doute un arrondi.',f(e*100,1))];
  if(near(Math.abs(r),1/1.3)||near(Math.abs(r),1.3))return['ko',t('Écart d’un facteur 1,3 : vérifie les coefficients γG et γQ (oubliés ou mis deux fois).')];
  if(near(Math.abs(r),1000,0.05)||near(Math.abs(r),0.001,0.05)||near(Math.abs(r),1e6,0.05)||near(Math.abs(r),1e-6,0.05))return['ko',t('Écart d’un facteur 1000 : vérifie les unités (mm et m, N et kN).')];
  if(unit==='kN·m'&&(near(Math.abs(r),1.1,0.04)||near(Math.abs(r),0.9,0.04)))return['ko',t('Écart d’environ 10 % : vérifie la portée l0 (élevée au carré) ou le coefficient αm.')];
  return['ko',t('Écart de {0} %. Revois : {1}',f(e*100,1),form)];}
function exoHTML(g,sub){const Q=exoQ(g,sub);if(!Q.length)return'';const key=exoK(g,sub),done=EXOK[key],V=EXO[key]||{};
  const rows=Q.map(q=>{const has=V[q.id]!==undefined&&V[q.id]!=='',u=has?parseFloat(String(V[q.id]).replace(',','.')):NaN,dg=done&&Number.isFinite(u)?exoDiag(u,q.val,q.form,q.u):null;
    return`<div class="exr${dg?' '+dg[0]:''}"><label for="ex_${esc(q.id)}">${esc(q.lab)}${q.u?` <small>(${esc(q.u)})</small>`:''}</label><input id="ex_${esc(q.id)}" type="text" inputmode="decimal" data-exo="${esc(key)}|${esc(q.id)}" value="${esc(V[q.id]??'')}" placeholder="${esc(t('ta valeur'))}">
      ${done?`<span class="exl">${t('logiciel')} <b>${f(q.val,Math.abs(q.val)>=100?1:3)}</b></span>${dg?`<p class="exd">${dg[0]==='ok'?'✓':'!'} ${esc(dg[1])}</p>`:`<p class="exd mut">${t('Pas de valeur tapée.')}</p>`}`:''}</div>`;}).join('');
  const nOk=done?Q.filter(q=>{const u=parseFloat(String((V||{})[q.id]??'').replace(',','.'));return Number.isFinite(u)&&exoDiag(u,q.val,q.form,q.u)[0]!=='ko';}).length:0;
  return`<div class="exo"><div class="exh"><b>${t({chg:'Charges',sch:'Portée de calcul',eff:'Moments et efforts',dc:'Descente de charges',cen:'Compression centrée'}[sub])}</b>${done?`<span class="pill ${nOk===Q.length?'ok':'wn'}">${t('{0} / {1} justes',nOk,Q.length)}</span>`:''}</div>
    <div class="exg">${rows}</div>
    <div class="acts"><button class="go" data-exv="${esc(key)}">${t('Vérifier')}</button>${done||Object.keys(V).length?`<button data-exr="${esc(key)}">${t('Recommencer')}</button>`:''}</div></div>`;}
function exoSet(el){const[key,id]=el.dataset.exo.split('|');(EXO[key]=EXO[key]||{})[id]=el.value;save();}
function exoVerif(key){document.querySelectorAll(`#insp [data-exo^="${CSS.escape(key)}|"]`).forEach(exoSet);EXOK[key]=true;save();renderInsp();const x=$('#insp .exo');if(x)x.scrollIntoView({block:'nearest'});}
function exoReset(key){delete EXO[key];delete EXOK[key];save();renderInsp();}
function exoToggle(){EXM=!EXM;save();renderInsp();toast(EXM?t('Mode exercice : chaque étape attend ta réponse avant de montrer la sienne'):t('Mode exercice arrêté'));}
