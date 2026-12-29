/* ================= Bilan : ce qui ne va pas, pourquoi, et comment le corriger ================= */
/* trois familles : à revoir (une vérification échoue), à surveiller (une disposition constructive du cours n'est pas tenue),
   à alléger (armatures nettement plus lourdes que nécessaire). Chaque solution est vérifiée avant d'être proposée. */
const labB=(d,D)=>0.14*D.fy/D.ft*d; /* longueur d'ancrage de base, GB 50010 §8.3.1 : barres HA, α = 0,14 */
const dmaxB=t=>{const g=groupes(t);return g.length?Math.max(...g.map(x=>x.d)):0;};
const DIAM_B=[12,14,16,18,20,22,25,28,32];
let BILC={};
const bilMemo=(nm,fn)=>{const s=snap();if(!BILC[nm]||BILC[nm].s!==s)BILC[nm]={s,v:fn()};return BILC[nm].v;};
const koAvec=P2=>C.filter(x=>!verifier2(x,P2[x.k],R,P2).ok).length+R.pre.filter(p=>!p.ok).length;
/* une solution d'armatures : on la vérifie, on chiffre l'acier et ce qu'il reste à revoir après elle */
function bilEssai(c,txt,lab,m0){if(!txt||txt==='—'||nrmT(txt)===nrmT(pose[c.k]))return null;const P2=Object.assign({},pose,{[c.k]:txt});
  if(!verifier2(c,txt,R,P2).ok)return null;return{kind:'bar',k:c.k,txt,lab,dkg:metreCalc(R,P2).tot-m0,reste:koAvec(P2)};}
/* agrandir la section quand aucune armature ne suffit (béton trop faible) */
const GEO_B={ps:[['h_sec',50],['b_sec',50]],pp:[['h_pp',50],['b_pp',50]],pot:[['poteau',50]],dalle:[['h_dalle',10]]};
/* essai d'une dimension : on recalcule tout, on pose les armatures proposées de l'élément touché, on compte ce qui reste à revoir */
function bilGeoEval(k,v,g){const I2=JSON.parse(JSON.stringify(I));I2[k]=v;const gd=Object.keys(PREDIM).find(q=>PREDIM[q].includes(k));if(gd)I2.lk=Object.assign({},I.lk,{[gd]:false});predim(I2);
  try{const R2=calculComplet(I2),C2=listeVerifs2(R2),P2=Object.assign({},pose);C2.forEach(x=>{if(grpOf(x)===g||!(x.k in P2))P2[x.k]=x.prop;});
    const bad=C2.filter(x=>!verifier2(x,P2[x.k],R2,P2).ok);return{okG:!bad.some(x=>grpOf(x)===g),keys:bad.map(x=>x.k),reste:bad.length+R2.pre.filter(p=>!p.ok).length,dkg:metreCalc(R2,P2).tot-metreCalc(R,pose).tot};}catch(e){return null;}}
function bilGeo(g){for(const[k,dv]of GEO_B[g]||[])for(let n=1;n<=4;n++){const v=I[k]+n*dv,r=bilGeoEval(k,v,g);
    if(r&&r.okG)return Object.assign({kind:'geo',g,k,v,lab:t('Agrandir la section : {0} passe de {1} à {2} mm, puis poser les armatures proposées',nomI(k),I[k],v)},r);}
  return null;}
function bilSols(c){const m0=metreCalc(R,pose).tot,out=[],add=s=>{if(s&&!out.some(o=>o.kind==='bar'&&nrmT(o.txt)===nrmT(s.txt)))out.push(s);};
  add(bilEssai(c,c.prop,t('Armatures proposées par le calcul'),m0));
  if(['flex','dalle','etr'].includes(c.type)){try{add(bilEssai(c,optimiser(R,[c])[c.k],t('La plus légère qui passe'),m0));}catch(e){}}
  if(!out.length){const g=bilGeo(grpOf(c));if(g)out.push(g);}return out;}
/* pourquoi ça ne passe pas : la cause en clair, avec les nombres du calcul */
function bilCause(c,v){const m=v.msg?tx(v.msg):'',k=c.k,P=pose[k]||'—',beton=/section béton trop faible|section trop faible/.test(v.msg||'');
  if(beton)return t('La section de béton elle-même est trop petite pour cet effort : aucune armature ne peut compenser, il faut l’agrandir.');
  switch(c.type){
    case'flex':case'dalle':return t('{0} ; {1}. Les barres posées ({2}) donnent {3}.',effort(c),requis(c,v),P,obtenu(c,v))+(m?' '+t('Règle non tenue : {0}.',m):'');
    case'etr':return t('L’effort tranchant {0} doit être repris par le béton et les étriers ; avec {1}, Vcs = {2} kN.',effort(c).replace(/^V = /,''),P,f(v.Vcs,1))+(v.z?' '+t('Étriers en deux zones')+' : '+zoneTxt(v.z)+'.':'')+(m?' '+t('Règle non tenue : {0}.',m):'');
    case'mont':return t('Les barres d’érection (架立筋) tiennent les étriers entre les chapeaux, recouvertes de 150 mm (16G101-1 p. 89). Règle constructive seule : au moins 2 barres, Φ ≥ {0} mm pour cette portée (GB 50010 §9.2.6). Posé : {1}.',f(v.req,0),P);
    case'sus':return t('Chaque L1 apporte F = {0} kN à la KL1 : les barres de suspension doivent la remonter, As ≥ F / (2 fy sin α) = {1} mm².',f(R.pp.F,1),f(c.req,0));
    case'pot':return t('Le poteau le plus sollicité reçoit N = {0} kN ; avec {1}, Nu = {2} kN.',f(R.pot.Nmax,0),P,f(v.Nu,0))+(v.qfc>1?' '+t('En flexion composée, N / Nu = {0} %.',f(v.qfc*100,0)):'')+(m?' '+t('Règle non tenue : {0}.',m):'');
    case'potT':return t('Règle des cadres de poteau : Φ ≥ max(6, d/4) et s ≤ min(400, b, 15d).')+(m?' '+t('Règle non tenue : {0}.',m):'');
    case'tor':{const x=R.tor[k.split(':')[0]];return t('La poutre de rive reçoit un couple T = {0} kN·m en plus de V = {1} kN : chaque brin d’étrier doit porter Ast1/s + Asv/2s = {2} mm²/mm.',f(x.T,1),f(x.V,1),f(x.leg,3))+(Number.isFinite(v.A)?' '+t('{0} donne {1} mm²/mm.',P,f(v.A,3)):'')+(m?' '+t('Règle non tenue : {0}.',m):'');}}
  return m;}
/* dispositions constructives du cours qui ne sont pas des vérifications de résistance */
function bilDispo(){return bilMemo('dispo',()=>{const D=R.D,L=[],ceil50=v=>Math.ceil(v/50)*50;
  /* 1. chapeaux de rive de la L1 ancrés dans la KL1 : 0,6 lab + crochet 15d (cours : « respecter la » ; GB 50010 §8.3.3) */
  {const d=dmaxB(pose['ps:A']),av=D.b_pp-30,need=0.6*labB(d,D);if(d)L.push({id:'ancA',g:'ps',k:'ps:A',lvl:need>av+1e-9?'warn':'ok',titre:t('Ancrage des chapeaux de rive de la L1 dans la KL1'),
    constat:t('Φ{0} : il faut 0,6 lab = {1} mm à l’horizontale (plus un crochet de 15d), la KL1 de {2} mm n’en offre que {3}.',d,f(need,0),D.b_pp,f(av,0)),
    pourquoi:t('La rive est coulée avec la poutre : le chapeau reprend un vrai moment (αm = −1/24) et doit donc être ancré pour travailler à pleine résistance. lab = 0,14 fy / ft × d = {0} d.',f(labB(1,D),1)),
    av,coef:0.6,ref:t('GB 50010 §8.3.1 et §8.3.3 (poutre secondaire, appui de rive)')});}
  /* 2. barres de la KL1 ancrées dans les poteaux de rive : 0,4 lab + 15d (GB 50010 §9.3.4) */
  for(const[k,lab]of[['pp:Travée interm. (M−)',t('Barres supérieures continues de la KL1 au poteau de rive')],['pp:Travée de rive',t('Barres inférieures de la KL1 au poteau de rive')]]){const d=dmaxB(pose[k]),av=D.poteau-40,need=0.4*labB(d,D);
    if(d)L.push({id:'anc'+k,g:'pp',k,lvl:need>av+1e-9?'warn':'ok',titre:lab,constat:t('Φ{0} : il faut 0,4 lab = {1} mm à l’horizontale (plus 15d), le poteau de {2} mm en offre {3}.',d,f(need,0),D.poteau,f(av,0)),
      pourquoi:t('Au nœud de rive, la barre doit aller jusqu’au fond du poteau puis se retourner ; si le poteau est trop étroit pour le diamètre, l’ancrage glisse avant que la barre n’atteigne fy.'),av,coef:0.4,ref:'GB 50010 §9.3.4'});}
  /* 3. arrêt des chapeaux de la L1 : au plus 50 % de As arrêtés à ln/5 + 20d (cours, poutre secondaire) */
  for(const k of['ps:B','ps:C']){if(!(k in pose)||(k==='ps:C'&&D.nx<4))continue;const Ls=lits(pose[k],D.b_sec,true);if(Ls.length<2||!Ls[1].length)continue;
    const A2=Ls[1].reduce((a,d)=>a+area(d),0),At=Ls.flat().reduce((a,d)=>a+area(d),0),sh=A2/At,ln=D.Lx-D.b_pp;
    L.push({id:'arr'+k,g:'ps',k,lvl:sh>0.5+1e-9?'warn':'ok',titre:t('Arrêt des chapeaux de la L1, appui {0}',k.slice(3)),constat:t('Le 2e lit ({0}) porte {1} % de As et s’arrête à ln/5 + 20d ; le 1er lit va jusqu’à ln/3 = {2} mm.',Ls[1].length+'Φ'+Ls[1][0],f(sh*100,0),f(ln/3,0)),
      pourquoi:t('La règle arrête au plus 50 % de As à ln/5 + 20d ; le reste va au moins jusqu’à ln/3, puis les barres d’érection prennent le relais (16G101-1 p. 89). Au-delà de 50 %, la partie arrêtée tôt laisse l’appui sous-armé là où le moment négatif est encore fort.'),share:sh,ref:t('Règle forfaitaire d’arrêt des barres d’appui (poutre secondaire)')});}
  /* 4. barres plus longues que les barres du commerce : recouvrements à prévoir */
  {const N=nomC(),lg=N.L.filter(g=>g.lap);if(lg.length){L.push({id:'lap',g:null,lvl:'info',titre:t('Recouvrements des barres longues'),
    constat:lg.map(g=>`${t({ps:'L1',pp:'KL1',dalle:'LB1',pot:'KZ1'}[g.f])} · ${t('rep.')} ${g.no} · Φ${g.d} · ${f(g.L/1000,1)} m → ${lapTxt(g.lap)}`).join(' ; '),
    pourquoi:t('Les barres du commerce font {0} m : ces barres continues sont faites de plusieurs morceaux. Les recouvrements sont comptés dans la nomenclature (+{1} kg) : ll = ζl la ≥ 300 mm, ζl = 1,2 / 1,4 / 1,6 selon la part des barres recouvertes dans une même zone de 1,3 ll. Recouvrements décalés d’une barre à l’autre, au plus un par barre et par travée, au tiers central de la travée pour les barres supérieures.',D.l_com||12,f(N.lap,0)),ref:'GB 50010 §8.4.2 – §8.4.4 ; 22G101-1'});}}
  /* 5. épure des matériaux de la KL1 (recommandation 1) : longueurs posées contre longueurs requises */
  {const a=arrets(R,pose),E=a.epure();if(E&&E.sup.length){const bad=[],n=E.sup.reduce((q,S)=>q+S.lays.length,0);
    for(const S of E.sup)for(const o of S.lays){const Lp=a.ppL(S.k,S.sd,o.li);if(!(Number.isFinite(o.Lr)&&Lp+1>=o.Lr))bad.push({S,o,Lp});}
    const nomS=({S,o})=>t('appui {0} côté {1}, {2}',LET[S.k],S.end?t('travée de rive'):t('travée intermédiaire'),o.li?t('2e lit'):t('1er lit'));
    if(bad.length){const z=bad.find(x=>x.o.za>1&&Number.isFinite(x.o.Lr0)&&x.Lp+1>=x.o.Lr0),o=bad[0].o;
      L.push({id:'epure',g:'pp',k:'pp:Appui B (nu)',lvl:'warn',note:a.note,titre:t('Arrêt des chapeaux de la KL1 (épure des matériaux)'),
        constat:bad.map(x=>`${nomS(x)} : ${t('posé {0} mm, requis {1} mm',f(x.Lp,0),Number.isFinite(x.o.Lr)?f(x.o.Lr,0):'∞')}`).join(' ; '),
        pourquoi:t('Un lit arrêté trop tôt laisse l’appui sous-armé là où le moment négatif est encore fort. Ici la règle qui gouverne est {0} depuis le point où le lit est pleinement utilisé, avec la = ζa lab = {1} mm (Φ{2}).',o.cas===3?'1,2 la + 1,7 h0':o.cas===2?'1,2 la + h0':'1,2 la',f(o.la,0),o.d)+
          (z?' '+t('Avec ζa = 1 (la = lab), on trouverait {0} mm : la note a sans doute pris la = lab. GB 50010 §8.3.2 demande ζa = 1,1 pour les barres de plus de 25 mm.',f(z.o.Lr0,0)):''),
        ref:t('GB 50010 §9.2.3 et §8.3.2 (poutre principale, épure des matériaux)')});}
    else L.push({id:'epure',g:'pp',lvl:'ok',titre:t('Arrêt des chapeaux de la KL1 (épure des matériaux)'),constat:t('Les {0} longueurs d’arrêt posées couvrent l’épure.',n)});}}
  return L;});}
/* solutions des dispositions : diamètre plus petit qui passe toujours, ou élément d'appui plus large */
function bilDispoSols(x){const D=R.D,m0=metreCalc(R,pose).tot,out=[];
  if(x.id==='ancA'||x.id.startsWith('ancpp')){const c=C.find(q=>q.k===x.k),dm=x.av/(x.coef*labB(1,D));if(c){let best=null;
      for(const d of DIAM_B.filter(d=>d<=dm))for(let n=2;n<=6;n++){const s=bilEssai(c,`${n}Φ${d}`,'',m0);if(s&&(!best||s.dkg<best.dkg-1e-6))best=s;}
      if(best){best.lab=t('Barres plus fines, qui tiennent dans l’appui et passent toujours la vérification');out.push(best);}}
    const need=x.coef*labB(dmaxB(pose[x.k]),D),k=x.id==='ancA'?'b_pp':'poteau',v=Math.ceil((need+(x.id==='ancA'?30:40))/50)*50;
    const gg=x.id==='ancA'?'pp':'pot',r=bilGeoEval(k,v,gg);if(r)out.push(Object.assign({kind:'geo',g:gg,k,v,lab:t('Élargir l’appui : {0} passe de {1} à {2} mm, puis poser les armatures proposées',nomI(k),D[k],v)},r));}
  if(x.id==='epure'&&x.note){try{const J=Object.assign({},I,{arrKL1:'epure'}),R2=calculComplet(J);out.push({kind:'act',act:'arrkl1',v:'epure',titre:t('Longueurs de l’épure'),lab:t('Poser les longueurs d’arrêt calculées par l’épure, au multiple de 50 mm supérieur'),dkg:metreCalc(R2,pose).tot-m0,reste:koAvec(pose)});}catch(e){}}
  if(x.id.startsWith('arr')){const c=C.find(q=>q.k===x.k);if(c){let best=null;
      for(const d1 of DIAM_B)for(let n1=2;n1<=5;n1++)for(const d2 of DIAM_B.filter(d=>d<=d1))for(let n2=1;n2<=n1;n2++){const s0=`${n1}Φ${d1} + ${n2}Φ${d2}`,Ls=lits(s0,D.b_sec,true);if(Ls.length<2||!Ls[1].length)continue;
        const A2=Ls[1].reduce((a,d)=>a+area(d),0),At=Ls.flat().reduce((a,d)=>a+area(d),0);if(A2/At>0.5)continue;const s=bilEssai(c,s0,'',m0);if(s&&(!best||s.dkg<best.dkg-1e-6))best=s;}
      if(best){best.lab=t('Mettre les grosses barres au 1er lit, pour que le 2e lit porte au plus 50 % de As');out.push(best);}}}
  return out;}
/* armatures nettement plus lourdes que nécessaire */
function bilEco(){return bilMemo('eco',()=>{const m0=metreCalc(R,pose).tot,L=[];
  for(const c of C){const e=EV[c.k];if(!e.v.ok||!['flex','dalle','etr'].includes(c.type)||!(e.u<0.8))continue;let o=null;try{o=optimiser(R,[c])[c.k];}catch(x){}
    const s=bilEssai(c,o,t('La plus légère qui passe'),m0);if(s&&s.dkg<-5&&s.reste<=bilNb().ko)L.push(Object.assign(s,{c,u:e.u}));}
  return L.sort((a,b)=>a.dkg-b.dkg);});}
function bilNb(){return{ko:kos().length+elsKo().length+R.pre.filter(p=>!p.ok).length,warn:bilDispo().filter(x=>x.lvl==='warn').length};}

/* ---------- affichage ---------- */
const bilSolHTML=s=>{const d=`${s.dkg>=0?'+':'−'}${f(Math.abs(s.dkg),0)} kg · ${s.reste?t('après : {0} point(s) à revoir',s.reste):t('après : plus aucun point à revoir')}`;
  return`<div class="bso"><div><b>${s.kind==='bar'?esc(s.txt):s.kind==='act'?esc(s.titre):esc(`${nomI(s.k)} = ${s.v}`)}</b><small>${esc(s.lab)}</small><small class="dk">${esc(d)}</small></div>${s.kind==='act'?`<button class="go" data-a="${s.act}" data-v="${esc(s.v)}">${t('Appliquer')}</button>`:s.kind==='bar'?`<button class="go" data-bfix="${esc(s.k)}" data-txt="${esc(s.txt)}">${t('Remplacer')}</button>`:`<button data-bgeo="${esc(s.k)}" data-v="${s.v}" data-g="${s.g}">${t('Appliquer')}</button>`}</div>`;};
function bilCard(cls,titre,badge,constat,pourquoi,sols,open,ref){
  return`<div class="bc ${cls}"><div class="bh"><b>${titre}</b>${badge}</div><dl><dt>${t('Constat')}</dt><dd>${constat}</dd><dt>${t('Pourquoi')}</dt><dd>${pourquoi}</dd>${ref?`<dt>${t('Source')}</dt><dd class="rf">${esc(ref)}</dd>`:''}</dl>
  ${sols!==null?`<div class="bsol"><h5>${t('Solutions')}</h5>${sols.length?sols.map(bilSolHTML).join(''):`<p class="nt">${t('Aucune solution automatique : ouvrez le calcul pour choisir vous-même.')}</p>`}</div>`:''}${open?`<button class="lnk" data-bopen="${esc(open)}">${t('Ouvrir le calcul')} →</button>`:''}</div>`;}
/* poser une solution */
function bilFix(b){const k=b.dataset.bfix,txt=b.dataset.txt;if(!k||!EV[k])return;delete PBCMP[k];JWHY=b.dataset.why||t('Solution du bilan : {0}',nomK(EV[k].c));pushHist();pose[k]=txt;C.forEach(evalOne);renderAll();toast(t('{0} posé : {1} (Annuler pour revenir)',nomK(EV[k].c),txt));}
function bilGeoFix(b){const k=b.dataset.bgeo,v=+b.dataset.v,g=b.dataset.g;const old=snap();JWHY=b.dataset.why||t('Section agrandie pour {0}',t(NOMEL[g]));pushHist(old);I[k]=v;const gd=Object.keys(PREDIM).find(q=>PREDIM[q].includes(k));if(gd)I.lk=Object.assign({},I.lk,{[gd]:false});predim(I);
  try{recompute();checksOf(g).forEach(c=>{if(c.prop&&c.prop!=='—')pose[c.k]=c.prop;});C.forEach(evalOne);}catch(e){HIST.pop();const o=JSON.parse(old);I=o.I;pose=o.pose;recompute();toast(t('Calcul impossible avec ces données')+' : '+e.message);}
  renderAll();toast(t('{0} = {1} mm (Annuler pour revenir)',nomI(k),v));}
