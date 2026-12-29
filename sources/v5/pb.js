/* ================= fiche problème : où, constat, pourquoi, plusieurs solutions vérifiées, l'utilisateur choisit ================= */
/* les solutions sont toutes recalculées avant d'être montrées : vérification de la section, acier du plancher, points restant à revoir */
const PB_PAS=['dalle','etr','potT','tor'];
function pbCands(c){const out=[];
  if(PB_PAS.includes(c.type)){for(const d of(c.type==='dalle'?[8,10,12]:[6,8,10,12]))for(const s of[200,150,100])out.push(`Φ${d}@${s}`);}
  else if(c.type==='pot'){for(const d of[12,14,16,18,20,22,25])for(const n of[4,8,12])out.push(`${n}Φ${d}`);}
  else for(const d of DIAM_B)for(const n of[2,3,4,5,6])out.push(`${n}Φ${d}`);
  return out;}
const pbNb=s=>groupes(s).reduce((a,g)=>a+g.n,0);
function pbSols(c){return bilMemo('pb'+c.k,()=>{const m0=metreCalc(R,pose).tot,cur=pose[c.k]||'',pas=PB_PAS.includes(c.type),q0=pas?lirePas(cur):groupes(cur)[0],ok=[];
  const essai=tx=>{const s=bilEssai(c,tx,'',m0);if(!s)return null;const P2=Object.assign({},pose,{[c.k]:tx});s.u=util(c,verifier2(c,tx,R,P2));return s;};
  for(const tx of pbCands(c)){const s=essai(tx);if(s)ok.push(s);}
  const byKg=ok.slice().sort((a,b)=>a.dkg-b.dkg),out=[],add=(s,titre,lab)=>{if(!s)return;const o=out.find(o=>o.kind==='bar'&&nrmT(o.txt)===nrmT(s.txt));if(o){if(titre!==t('Autre possibilité'))o.titre+=' · '+titre;return;}out.push(Object.assign({},s,{titre,lab}));};
  if(c.prop&&c.prop!=='—'){const tx=c.prop.replace(/\s*\(.*\)\s*$/,'');add(essai(tx),t('Le choix du logiciel'),t('Celle que le calcul retient : diamètres courants, espacements de 100, 150 ou 200 mm.'));}
  add(byKg[0],t('La plus légère'),t('Le moins d’acier qui passe la vérification.'));
  if(q0){const same=byKg.find(s=>{const q=pas?lirePas(s.txt):groupes(s.txt)[0];return q&&q.d===q0.d;});
    add(same,t('Garder le diamètre Φ{0}',q0.d),pas?t('Tu gardes tes Φ{0} et tu resserres l’espacement.',q0.d):t('Tu gardes tes Φ{0} et tu ajoutes des barres.',q0.d));}
  if(pas){const w=ok.slice().sort((a,b)=>lirePas(b.txt).s-lirePas(a.txt).s||a.dkg-b.dkg)[0];add(w,t('Espacement le plus large'),t('Moins de barres à poser : un diamètre plus gros, plus espacé.'));}
  else{const w=ok.slice().sort((a,b)=>pbNb(a.txt)-pbNb(b.txt)||a.dkg-b.dkg)[0];add(w,t('Moins de barres'),t('Moins de barres, plus grosses : plus simple à placer et à bétonner.'));}
  for(const s of byKg){if(out.length>=3)break;const q=pas?lirePas(s.txt):groupes(s.txt)[0];add(s,t('Autre possibilité'),pas?t('Une autre combinaison qui passe : Φ{0} tous les {1} mm.',q.d,q.s):t('Une autre combinaison qui passe : {0} barres de Φ{1}.',pbNb(s.txt),q.d));}
  if(['flex','etr','tor','pot','potT','dalle'].includes(c.type)){const gs=bilMemo('geo'+grpOf(c),()=>bilGeo(grpOf(c)));if(gs)out.push(Object.assign(gs,{titre:t('Agrandir la section'),lab:t('Les armatures ne suffisent pas toutes seules ou tu préfères plus de béton : {0} passe de {1} à {2} mm, tout le calcul est relancé et les armatures proposées sont posées.',nomI(gs.k),I[gs.k],gs.v)}));}
  const pr=`${nomK(c)}${cur?' ('+cur+')':''}`;for(const s of out)s.prob=pr;
  for(const s of out)if(!s.keys&&s.kind==='bar'){const P2=Object.assign({},pose,{[s.k]:s.txt});s.keys=C.filter(x=>!verifier2(x,P2[x.k],R,P2).ok).map(x=>x.k);}
  return out.slice(0,5);});}
const PB_EL={dalle:'LB1',ps:'L1',pp:'KL1',pot:'KZ1'},pbNom=k=>`${PB_EL[k.split(':')[0]]||''} · ${EV[k]?nomK(EV[k].c):k}`;
/* où se trouve le problème, en mots */
function pbOu(c){const g=grpOf(c),D=R.D,nb=D.ny*D.n_sec;
  if(c.type==='tor')return g==='ps'?t('Les deux poutres L1 de rive, le long des files {0} et {1}.','A',LET[D.ny]):t('Les deux poutres KL1 de rive, files {0} et {1}.',1,D.nx+1);
  if(g==='pot'){const cr=R.pot.A0.colR,m=cr.reduce((a,r)=>r.N>a.N?r:a,cr[0]);return t('Le poteau le plus chargé, axe {0}{1} ; les poteaux ont tous le même ferraillage.',m.i+1,LET[m.k]);}
  return{dalle:t('La dalle, bande de 1 m : même ferraillage partout où cette section se répète.'),ps:t('Les {0} poutres secondaires L1 : mêmes armatures sur toutes les files.',nb+1),pp:t('Les {0} poutres principales KL1 : mêmes armatures sur toutes les files.',D.nx+1)}[g]||'';}
function pbSolHTML(s){const why=esc(t('Fiche problème, solution « {0} » : {1}',(s.titre||'').split(' · ')[0],s.prob||''));const csq=[`${s.dkg>=0?'+':'−'}${f(Math.abs(s.dkg),0)} ${t('kg d’acier sur le plancher')}`];
  if(Number.isFinite(s.u))csq.push(t('taux {0} %',f(s.u*100,0)));
  const cur=new Set(kos().map(e=>e.c.k)),rest=(s.keys||[]).filter(k=>k!==s.k||s.kind!=='bar'),old=rest.filter(k=>cur.has(k)),neu=rest.filter(k=>!cur.has(k));
  const liste=L=>L.length<=2?L.map(pbNom).join(', '):t('{0} points ({1})',L.length,Object.entries(L.reduce((o,k)=>{const e=PB_EL[k.split(':')[0]]||'';o[e]=(o[e]||0)+1;return o;},{})).map(([e,n])=>`${e} ${n}`).join(', '));
  const apres=!rest.length&&!s.reste?t('après : plus aucun point à revoir'):[old.length?t('reste à revoir ailleurs : {0}',liste(old)):'',neu.length?t('crée un nouveau problème : {0}',liste(neu)):''].filter(Boolean).join(' · ')||t('après : {0} point(s) à revoir',s.reste);
  const btn=s.kind==='bar'?`<button class="go" data-bfix="${esc(s.k)}" data-txt="${esc(s.txt)}" data-why="${why}">${t('Choisir')}</button>`:s.kind==='act'?`<button class="go" data-a="${s.act}" data-v="${esc(s.v)}">${t('Choisir')}</button>`:`<button class="go" data-bgeo="${esc(s.k)}" data-v="${s.v}" data-g="${s.g}" data-why="${why}">${t('Choisir')}</button>`;
  return`<div class="pbo${neu.length?' neu':''}"><div class="pbt"><span>${esc(s.titre||'')}</span><b>${s.kind==='bar'?esc(s.txt):s.kind==='geo'?esc(`${nomI(s.k)} = ${s.v} mm`):esc(s.titre)}</b></div><p>${esc(s.lab||'')}</p><p class="dk">${esc(csq.join(' · '))}</p><p class="ap">${esc(apres)}</p>${s.kind==='bar'?`<p class="cm"><button class="lnk${(PBCMP[s.k]||[]).includes(s.txt)?' on':''}" data-pbcmp="${esc(s.k)}" data-txt="${esc(s.txt)}">${(PBCMP[s.k]||[]).includes(s.txt)?t('Retirer de la comparaison'):t('Comparer la coupe')}</button></p>`:''}${btn}</div>`;}
function pbFiche(e,i,n){const c=e.c,u=e.u,sols=pbSols(c);
  return`<div class="pbf" id="pb-${esc(c.k)}"><div class="pbh"><span class="pill ko">${t('Problème {0} sur {1}',i+1,n)}</span>${Number.isFinite(u)&&u>1?`<span class="pill ko">${t('taux {0} %',f(u*100,0))}</span>`:''}</div><b class="pbn">${esc(nomK(c))}</b>
  <dl><dt>${t('Où')}</dt><dd>${esc(pbOu(c))} <button class="lnk" data-pbmk="${esc(c.k)}">${t('Voir sur le plan')}</button></dd>
  <dt>${t('Constat')}</dt><dd>${t('Posé : {0}',`<b>${esc(pose[c.k]||'—')}</b>`)} · ${esc(requis(c,e.v))}${e.v.msg?` · <span class="kot">${esc(tx(e.v.msg))}</span>`:''}</dd>
  <dt>${t('Pourquoi')}</dt><dd>${esc(bilCause(c,e.v))}</dd></dl>
  <h5>${t('Solutions vérifiées : à toi de choisir')}</h5>${sols.length?`<div class="pbs">${sols.map(pbSolHTML).join('')}</div>`:`<p class="nt">${t('Aucune solution automatique : tape toi-même une armature dans la liste plus bas.')}</p>`}
  <div class="pbcmp" data-k="${esc(c.k)}"></div><p class="nt">${t('Chaque solution a été recalculée avant d’être proposée. Après ton choix, « Annuler » (en haut) revient en arrière.')}</p></div>`;}
/* toutes les fiches d'un élément : problèmes, puis dispositions à surveiller */
function pbHTML(g){const ko=kos(g),dw=bilDispo().filter(x=>x.lvl==='warn'&&x.g===g);if(!ko.length&&!dw.length)return'';
  return(ko.length?`<h3 class="pbt3">${t('À corriger dans cet élément')}</h3>${ko.map((e,i)=>pbFiche(e,i,ko.length)).join('')}`:'')+
    (dw.length?`<h3 class="pbt3">${t('À surveiller dans cet élément')}</h3>${dw.map(x=>bilCard('bwn',esc(x.titre),`<span class="pill wn">!</span>`,esc(x.constat),esc(x.pourquoi),bilMemo('dsol'+x.id,()=>bilDispoSols(x)),null,x.ref)).join('')}`:'')+
    `<h3>${t('Toutes les vérifications de l’élément')}</h3>`;}
function pbPremier(){const e=kos()[0];if(e)goCheck(grpOf(e.c),e.c.k);else goStep('bilan');}
function pbVoir(k){const g=grpOf(EV[k].c);FOC[g]=k;HOV=null;if(VIEW==='plan'){renderPlan();const v=$('#view');if(v&&effW()<=860)v.scrollIntoView({behavior:'smooth',block:'center'});}
  document.querySelectorAll('#view .mk').forEach(m=>m.classList.toggle('flash',m.dataset.k===k));}
/* recommandation 4 : la fiche s'ouvre à côté du cercle rouge, sans changer de page */
let PBPOP=null;
function pbPop(k,x,y){const e=EV[k];if(!e||e.v.ok){pbPopClose();return;}const ko=kos(),i=ko.findIndex(q=>q.c.k===k);PBPOP={k,x,y};
  let el=$('#pbpop');if(!el){el=document.createElement('div');el.id='pbpop';el.setAttribute('role','dialog');document.body.appendChild(el);el.addEventListener('click',pbPopClick);}
  el.innerHTML=`<div class="pph"><b>${esc(t(NOMEL[grpOf(e.c)]))}</b><button class="ppx" data-ppx="1" aria-label="${esc(t('Fermer'))}">✕</button></div>${pbFiche(e,Math.max(0,i),ko.length)}<div class="acts"><button data-bopen="${esc(k)}">${t('Ouvrir dans le ferraillage')} →</button></div>`;
  el.hidden=false;const mob=effW()<=860;el.classList.toggle('sheet',mob);
  if(!mob){const w=Math.min(440,effW()-24);el.style.width=w+'px';const h=el.offsetHeight;x/=zmV();y/=zmV();let L=x+18;if(L+w>effW()-12)L=Math.max(12,x-18-w);el.style.left=L+'px';el.style.top=Math.max(12,Math.min(effH()-h-12,y-60))+'px';}
  else{el.style.left='';el.style.top='';el.style.width='';}
  drawPbCoupes(el);}
function pbPopClose(){const el=$('#pbpop');if(el)el.hidden=true;PBPOP=null;}
function pbPopRefresh(){if(PBPOP)pbPop(PBPOP.k,PBPOP.x,PBPOP.y);}
function pbPopClick(e){const b=e.target;
  if(b.closest('[data-ppx]')){pbPopClose();return;}
  const fx=b.closest('[data-bfix]');if(fx){bilFix(fx);pbPopRefresh();return;}
  const gb=b.closest('[data-bgeo]');if(gb){bilGeoFix(gb);pbPopRefresh();return;}
  const ac=b.closest('[data-a]');if(ac&&ACT[ac.dataset.a]){ACT[ac.dataset.a](ac);pbPopRefresh();return;}
  const op=b.closest('[data-bopen]');if(op){const k=op.dataset.bopen;pbPopClose();goCheck(grpOf(EV[k].c),k);return;}
  const pm=b.closest('[data-pbmk]');if(pm){pbVoir(pm.dataset.pbmk);return;}
  const cp=b.closest('[data-pbcmp]');if(cp){pbCmpToggle(cp);return;}}
/* recommandation 3 : coupe avant / après, et deux solutions côte à côte */
const PBCMP={};
function pbCmpToggle(b){const k=b.dataset.pbcmp,tx=b.dataset.txt,L=(PBCMP[k]||[]).slice(),j=L.indexOf(tx);if(j>=0)L.splice(j,1);else{L.push(tx);if(L.length>2)L.shift();}PBCMP[k]=L;
  const root=b.closest('#pbpop')||$('#insp');root.querySelectorAll(`[data-pbcmp="${CSS.escape(k)}"]`).forEach(x=>{const on=L.includes(x.dataset.txt);x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);x.textContent=on?t('Retirer de la comparaison'):t('Comparer la coupe');});drawPbCoupes(root);}
function coupeAvec(k,tx,w,H){const old=pose[k];pose[k]=tx;try{return coupeSVG(w,k,H,true);}finally{pose[k]=old;}}
function drawPbCoupes(root){(root||document).querySelectorAll('.pbcmp').forEach(z=>{const k=z.dataset.k,L=PBCMP[k]||[];if(!EV[k]){z.innerHTML='';return;}
  const cols=[[t('Actuel'),pose[k],null],...L.map(tx=>{const s=pbSols(EV[k].c).find(o=>o.kind==='bar'&&o.txt===tx);return[s?s.titre.split(' · ')[0]:t('Solution'),tx,s];})];
  if(cols.length<2){z.innerHTML=`<p class="nt">${t('Clique « Comparer la coupe » sur une ou deux solutions pour voir la section avant et après.')}</p>`;return;}
  const W=Math.max(150,Math.floor(((z.clientWidth||360)-12*(cols.length-1))/cols.length));
  z.innerHTML=`<div class="pbcg" style="grid-template-columns:repeat(${cols.length},1fr)">${cols.map(([h,tx,s])=>`<figure><figcaption><span>${esc(h)}</span><b>${esc(tx||'—')}</b></figcaption><svg width="100%" height="230" viewBox="0 0 ${W} 230">${coupeAvec(k,tx,W,230)}</svg><small>${s?`${s.dkg>=0?'+':'−'}${f(Math.abs(s.dkg),0)} kg · ${t('taux {0} %',f(s.u*100,0))}`:EV[k].v.ok?'':`${t('taux {0} %',f(EV[k].u*100,0))} ✗`}</small></figure>`).join('')}</div>`;});}
/* recommandation 6 : contrôle des données à la saisie, l'alerte s'affiche sous le champ dès la modification */
const PRE_CH=[[/^Dalle : h/,['Ly','n_sec']],[/^PS : (h\/l|b =)/,['Lx']],[/^PP : (h\/l|b =)/,['Ly']],[/plastique dalle/,['Ly','n_sec','ny']],[/plastique PS/,['Lx','nx']],[/qk\/gk/,['q_k']],[/portées voisines des L1/,['Lxs']],[/portées voisines des KL1/,['Lys']]];
function alertesSaisie(){const D=R.D,A={},add=(ks,m)=>ks.forEach(k=>(A[k]=A[k]||[]).push(m));
  for(const p of R.pre)if(!p.ok){const r=PRE_CH.find(([re])=>re.test(p.lab));if(r)add(r[1],`${tx(p.lab)} : ${tx(p.txt)}`);}
  const r=(D.irr?Math.min(...D.lx):D.Lx)/(D.Ly/D.n_sec);if(r<3)add(D.irr?['Lxs','Lys','n_sec']:['Lx','Ly','n_sec'],t('Dalle portant dans un seul sens : il faut l2/l1 ≥ 3 (GB 50010 §9.1.1), ici {0}. En dessous, la dalle porte dans les deux sens et le calcul en bande de 1 m ne vaut plus.',f(r,2)));
  if(/HRB(400|500)/.test(D.acier+D.acier_dalle)&&D.beton==='C20')add(['beton','acier'],t('Avec des aciers HRB400 ou HRB500, le béton doit être au moins C25 (GB 50010 §4.1.2).'));
  return A;}
let ALS={};
const alHTML=k=>al6(k); /* chaque alerte une seule fois, sous le premier champ concerné */
/* recommandation 5 : journal de tes choix (ce qui a changé, pourquoi, effet sur les points à revoir) ; il suit Annuler / Rétablir */
let JWHY=null,JPEND=null;
function jrMark(s){JPEND={old:s,why:JWHY,n0:kos().length};JWHY=null;}
function jrFlush(){if(!JPEND)return;const{old,why,n0}=JPEND;JPEND=null;let o;try{o=JSON.parse(old);}catch(e){return;}
  const fm=v=>v==null?'—':typeof v==='object'?t('modifié'):String(v),q=[],skip=new Set(['jr','lk']);
  for(const k of new Set([...Object.keys(o.I),...Object.keys(I)]))if(!skip.has(k)&&JSON.stringify(o.I[k])!==JSON.stringify(I[k]))q.push(`${nomI(k)} : ${fm(o.I[k])} → ${fm(I[k])}`);
  const qi=q.length;for(const k of new Set([...Object.keys(o.pose),...Object.keys(pose)]))if(o.pose[k]!==pose[k]&&EV[k])q.push(`${PB_EL[grpOf(EV[k].c)]||''} · ${nomK(EV[k].c)} : ${o.pose[k]||'—'} → ${pose[k]||'—'}`);
  if(!q.length)return;const d=new Date(),h=`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  I.jr=[{h,q:q.length>5?[...q.slice(0,4),t('et {0} autre(s) changement(s)',q.length-4)]:q,p:why||(qi&&qi===q.length?t('Donnée modifiée'):!qi?t('Armature modifiée'):t('Donnée et armatures modifiées')),a:n0,b:kos().length,m:''},...(I.jr||[])].slice(0,60);save();}
function jrHTML(){const J=I.jr||[];if(!J.length)return`<p class="nt">${t('Rien pour l’instant : chaque modification que tu fais s’inscrira ici, avec sa raison.')}</p>`;
  return`<ol class="jr">${J.map((e,i)=>`<li><div class="jh"><time>${esc(e.h)}</time><span class="${e.b>e.a?'ko':e.b<e.a?'ok':''}">${t('points à revoir : {0} → {1}',e.a,e.b)}</span></div><ul>${e.q.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="jp">${esc(e.p)}</p><input type="text" data-jn="${i}" value="${esc(e.m||'')}" placeholder="${esc(t('Ta raison (facultatif)'))}" aria-label="${esc(t('Ta raison (facultatif)'))}"></li>`).join('')}</ol>`;}
