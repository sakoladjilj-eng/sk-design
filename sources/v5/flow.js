/* ================= démarche : barre de tâches et étapes ================= */
const STEPS=[['donnees','grid','Données'],['bilan','bil','Résultats'],['dalle','slab','Dalle LB1'],['ps','beam','Poutre L1'],['pp','beam2','Poutre KL1'],['pot','col','Poteau KZ1'],['pf','plan','Plan 平法'],['3d','cube','3D'],['eff','mom','Efforts'],['def','wave','Déformée'],['fiche','down','Télécharger'],['tab','tab','Toutes les vérifications'],['iso','iso','Élément isolé']];
const M1FLOW=STEPS.slice(0,11).map(x=>x[0]);
let STEP='donnees',PART='ps';
const stepIdx=s=>STEPS.findIndex(x=>x[0]===s);
function goStep(s){if(stepIdx(s)<0)return;pbPopClose();if(INS&&INS.g!==s)INS=null;if(HOMEV){HOMEV=null;document.body.classList.remove('hm');$('#home').hidden=true;}if(s!==STEP)CHG=null;STEP=s;LASTPH[phaseOf(s)]=s;
  if(s==='donnees'||s==='bilan'){SEL='projet';VIEW='plan';}else if(s==='tab'){SEL='projet';VIEW='tab';}else if(s==='dalle'||s==='ps'||s==='pp'||s==='pot'){SEL=s;VIEW='plan';}else VIEW=s;
  if(s==='3d'&&Z3==='el')Z3='tout';
  renderAll();const i=$('#insp');if(i)i.scrollTop=0;if(effW()<=860)window.scrollTo(0,0);}
/* navigation en trois niveaux : la phase (Modèle, Calcul, Production), l'élément de la phase, puis ses étapes une à une */
const PHASES=[['Données',['donnees']],['Résultats',['bilan','tab']],['Calcul',['dalle','ps','pp','pot']],['Plans',['pf']],['3D',['3d','eff','def','iso']],['Télécharger',['fiche']]];
const LASTPH={};
const phaseOf=s=>Math.max(0,PHASES.findIndex(p=>p[1].includes(s)));
function stepsHTML(){const b=bilNb();return t6HTML('ph',phaseOf(STEP),kos().length+elsKo().length,b.warn);}
function goPhase(j){const ks=PHASES[j][1];goStep(LASTPH[j]&&ks.includes(LASTPH[j])?LASTPH[j]:ks[0]);}
/* ouvre une vérification : la page de l'élément, « Mettre mes barres » dépliée sur cette ligne */
function goCheck(g,k){FOC[g]=k;OP.mes=true;if(STEP===g){renderInsp();if(VIEW==='plan')renderPlan();}else goStep(g);const x=document.querySelector(`#insp .ck[data-ck="${CSS.escape(k)}"]`);if(x)x.scrollIntoView({block:'center'});}
const nav1=()=>{const s=STEP==='tab'?'bilan':STEP==='iso'?'3d':STEP,i=M1FLOW.indexOf(s),nm=k=>k&&[k,t(STEPS[stepIdx(k)][2])];return[nm(M1FLOW[i-1]),nm(M1FLOW[i+1])];};
function navHTML(){const[p,n]=nav1();return`<div class="snav">${p?`<button data-step="${p[0]}">← ${esc(p[1])}</button>`:'<span></span>'}${n?`<button class="go" data-step="${n[0]}">${STEP==='donnees'?t('Voir les résultats'):esc(n[1])} →</button>`:''}</div>`;}
const sect=(n,id,title,body)=>`<section class="pst" id="sx-${id}"><h2><span>${n}</span>${t(title)}</h2>${body}</section>`;
function pnav(L){return`<nav class="pnav">${L.map(([id,l],i)=>`<button data-sx="${id}"><span>${i+1}</span>${t(l)}</button>`).join('')}</nav>`;}
/* ---- élément : la démarche du cours, dans l’ordre ---- */
function inspElem(g){const D=R.D,L=checksOf(g);if(!FOC[g]||!EV[FOC[g]])FOC[g]=(L.find(c=>!EV[c.k].v.ok)||umax(L)||L[0]).k;
  const d=R.dalle,s=R.sec,p=R.pp;
  const sub={dalle:t(D.ela?'Bande de 1 m continue sur {0} travées, appuyée sur les poutres secondaires · calcul élastique':'Bande de 1 m continue sur {0} travées, appuyée sur les poutres secondaires · redistribution plastique',d.nb),ps:t(D.ela?'Continues sur {0} travées, appuyées sur les poutres principales · calcul élastique':'Continues sur {0} travées, appuyées sur les poutres principales · redistribution plastique',D.nx),
    pp:t('Continues sur {0} travées, appuyées sur les poteaux · calcul élastique, {1}',D.ny,p.table?t('tableau E.1'):t('méthode des déplacements'))+(D.irr?' · '+t('trame libre'):'')}[g];
  const pre=R.pre.filter(x=>PRE[g]&&PRE[g].test(x.lab));
  const ch=chainHTML(true,g);
  const facts={dalle:[[t('Charge de calcul q'),f(d.q,2),'kN/m'],[t('Portée de calcul l0'),f(d.l0m,0),'mm'],[t('Moment max |M|'),f(Math.max(...d.rows.map(r=>Math.abs(r.M))),2),'kN·m']],
    ps:[[t('Charge de calcul q'),f(s.q,1),'kN/m'],[t('Portée l0'),f(s.l0m,0),'mm'],[t('V max'),f(Math.max(...s.shear.map(e=>e.V)),1),'kN']],
    pp:[[t('Charges concentrées'),`${f(p.G,0)} + ${f(p.Q,0)}`,'kN'],[t('M1 max (travée de rive)'),f(p.E.M1max[0],0),'kN·m'],[t('MB au nu de l’appui'),f(p.MBnu,0),'kN·m']]}[g];
  const sch=g==='dalle'?'<svg data-d="schDalle" width="100%" height="300"></svg>':g==='ps'?'<svg data-d="schPS" width="100%" height="300"></svg>':'<svg data-d="schPP" width="100%" height="120"></svg>';
  const l0txt={dalle:(D.ela?t('Portée de calcul : entre axes en travée, portée nette sur appui (calcul élastique, GB 50010 §5.2.4).'):t('Portée de calcul : l0 = ln pour les travées intermédiaires ; travée de rive selon l’appui de rive (redistribution plastique).')),ps:t('Portées de calcul l0 : rive {0} mm, intermédiaire {1} mm ; portée nette ln = {2} mm.',f(s.l0r,0),f(s.l0m,0),f(s.ln,0)),pp:t('Portée de calcul l0 = {0} mm (entre axes des poteaux, calcul élastique).',f(p.l0,0))}[g];
  const grp=g==='dalle'?[['Armatures par mètre de largeur',L]]:[['Flexion',L.filter(c=>c.type==='flex')],['Effort tranchant',L.filter(c=>c.type==='etr')],['Suspension',L.filter(c=>c.type==='sus')],['Torsion de la poutre de rive',L.filter(c=>c.type==='tor')],['Dispositions constructives',L.filter(c=>c.type==='mont')]];
  const pf=pfBloc(g);
  const S=[['pre','Prédimensionnement'],['chg','Charges'],['sch','Schéma de calcul'],['eff','Moments et efforts'],...(g==='pp'?[['epu','Épure des matériaux']]:[]),['fer','Ferraillage'],['cor','Corriger mon calcul']];const nF=g==='pp'?6:5;
  return`<div class="ih"><div><h1>${t({dalle:'Dimensionnement de la dalle LB1',ps:'Dimensionnement des poutres secondaires L1',pp:'Dimensionnement des poutres principales KL1'}[g])}</h1><p class="sub">${sub}</p></div>${pillEl(g)}</div>${pnav(S)}${chgHTML()}
  ${sect(1,'pre','Prédimensionnement',predimHTML([g])+`<div class="rl">${pre.map(x=>`<div class="${x.ok?'ok':'wn'}"><i>${x.ok?'✓':'!'}</i><span>${esc(tx(x.lab))}</span><b>${esc(tx(x.txt))}</b></div>`).join('')}</div>`)}
  ${sect(2,'chg','Charges',ch+`<div class="facts">${facts.map(x=>fact(...x)).join('')}</div>`+chgNote(g))}
  ${sect(3,'sch','Schéma de calcul',`<p class="mut stx">${esc(l0txt)}</p>${sch}${g!=='pp'?`<p class="mut stx hvh">${t('Survole le diagramme pour lire la valeur en tout point.')}</p>`:''}`)}
  ${sect(4,'eff','Moments et efforts',(g!=='dalle'?`<div class="acts"><button data-step="eff" data-efset="${g}">${t('Voir M et V sur toutes les poutres, en 3D')} →</button></div>`:'')+detail(g)+(g==='ps'?`<h3>${t('Effort tranchant le long de la L1')}</h3><svg data-d="vPS" width="100%" height="200"></svg><p class="mut stx hvh">${t('Survole le diagramme pour lire la valeur en tout point.')}</p>`:'')+xcHTML(g)+torHTML(g)+(g==='pp'?`<div class="envw">${envCasHTML()}</div><svg data-d="envV" width="100%" height="200"></svg>`:''))}
  ${g==='pp'?sect(5,'epu','Épure des matériaux',epuHTML()):''}
  ${sect(nF,'fer','Ferraillage',`${pbHTML(g)}<div id="isay">${conseil(g)}</div>${grp.filter(x=>x[1].length).map(([h,l])=>`<h3>${t(h)}</h3>${l.map(c=>rowH(c,g)).join('')}`).join('')}${elsBloc(g)}
    <p class="mut" style="font-size:12.5px;margin:6px 0 0">${t('Tapez vos armatures, par exemple 3Φ22 + 2Φ20 ou Φ10@150 ; « fi » s’écrit Φ automatiquement.')}</p>
    <div class="acts"><button class="go" data-a="proposer">${t('Proposer des armatures conformes')}</button><button data-a="leger">${t('Plus léger')}</button><button data-a="note">${t('Armatures de la note')}</button></div>
    <div id="fichew">${ficheHTML()}</div>
    <h3 id="cph">${t('Coupe')} · ${esc(nomK(EV[FOC[g]].c))}</h3><div class="coupe"><svg id="cp" width="100%" height="290"></svg></div>
    ${pf.length?`<h3>${t('Notation 平法')}</h3><div class="pf" title="平法">${esc(pf.join('\n'))}</div>`:''}`)}
  ${sect(nF+1,'cor','Corriger mon calcul',`<div id="corw">${corHTML()}</div>`)}`;}
/* ---- déformée de chaque partie ---- */
const PARTS=[['dalle','Dalle LB1'],['ps','Poutres L1'],['pp','Poutres KL1'],['po','Poteaux KZ1'],['plancher','Plancher entier']];
const segPB=()=>`<h4>${t('Béton')}</h4>${segB('pb',PB.beton,[['opaque','Opaque'],['transparent','Transparent'],['masque','Masqué']])}`;
function inspDef(){if(!A)A=analyser(R,R.C,SIMO);const cb=['ps','pp','dalle'].includes(PART)?courbe(PART):null;let po='';
  if(PART==='po'){const[i,k]=REP.pot||[1,1],c=(A.colR||[]).find(x=>x.i===i&&x.k===k)||(A.colR||[])[0];if(c)po=`<h3>${t('Poteau KZ1, axe {0}{1}',i+1,'ABCDEFGH'[k])}</h3><div class="facts">${fact(t('Effort normal N'),f(Math.abs(c.N),0),'kN')}${fact(t('Raccourcissement'),f(Math.abs(c.dz)*1000,2),'mm')}${fact(t('Déplacement en tête'),f(c.dh*1000,2),'mm')}</div>`;}
  return`<div class="ih"><div><h1>${t('Déformée')}</h1><p class="sub">${t('Choisis un élément : sa déformée s’affiche en 3D, isolée, avec la flèche de chaque travée.')}</p></div></div>
  ${sg6('part',PART,PARTS)}<div class="acts"><button class="go" data-tool="play">▶ ${t(PART==='plancher'?'Construire puis charger':'Voir le processus')}</button></div>
  <h3>${t('Flèche maximale de chaque partie')}</h3><div class="facts" id="rd">${[['Dalle, avec les L1',A.wmax],['Poutre KL1',A.wPP],['Poutre L1',A.wPS]].map(([l,w])=>`<div><span>${t(l)}</span><b>${f(w*1000,1)}<small>mm</small></b></div>`).join('')}</div>
  <p class="mut stx">${t('Ces flèches sont élastiques, sections non fissurées : elles montrent la forme de la déformée. Les seuils plus bas utilisent la flèche à long terme, béton fissuré.')}</p>
  ${po}${cb?`<h3>${esc(cb.titre)}</h3>${lignes([[t('Travée')],[t('Flèche max'),1],[t('à x =')+' (m)',1]],cb.spans.map((sp,i)=>[i+1,f(sp.w*1000,2)+' mm',f(sp.x,2)]))}`:''}${sgBloc(PART)}`;}
/* courbe de déformée d’une partie : abscisse en m, flèche en m (vers le bas positive) */
function courbe(part){const D=R.D,C2=R.C,nb=C2.nb,s=C2.s,Lx=C2.Lx,Ly=s*D.n_sec;let L,sup,fn,titre,loads=[];
  if(part==='ps'){const j=Math.max(1,Math.min(nb-1,REP.ps||1));sup=[...Array(C2.nx+1)].map((_,i)=>C2.xp(i));L=sup[C2.nx];fn=x=>-A.ps(j,x)[2];titre=t('Poutre L1, file {0} : déformée le long de la poutre',j+1);}
  else if(part==='pp'){const i=Math.max(1,Math.min(D.nx-1,REP.pp||1));sup=[...Array(D.ny+1)].map((_,k)=>C2.yp(k));L=sup[D.ny];fn=y=>-A.pp(i,y)[2];loads=[...Array(nb+1)].map((_,j)=>C2.ys(j)).filter(y=>!sup.some(z=>Math.abs(z-y)<1e-6));titre=t('Poutre KL1, file {0} : déformée le long de la poutre',i+1);}
  else{const x=C2.lxi(0)/2;sup=[...Array(nb+1)].map((_,j)=>C2.ys(j));L=sup[nb];fn=y=>{const j=C2.irr?segIdx(C2.YS,y,nb):Math.max(0,Math.min(nb-1,Math.floor(y/s))),u=C2.irr?Math.max(0,Math.min(1,(y-C2.ys(j))/C2.ssj(j))):Math.max(0,Math.min(1,y/s-j));return-A.slab(x,y)[2]+(1-u)*A.ps(j,x)[2]+u*A.ps(j+1,x)[2];};titre=t('Dalle LB1 : bande de 1 m, flèche propre entre les L1');}
  const n=Math.max(120,(sup.length-1)*30),pts=[...Array(n+1)].map((_,k)=>{const x=L*k/n;return[x,fn(x)];});
  const spans=sup.slice(1).map((b,k)=>{const a=sup[k];let w=-Infinity,xm=a;for(const[x,v]of pts)if(x>=a-1e-9&&x<=b+1e-9&&v>w){w=v;xm=x;}return{a,b,w,x:xm};});
  return{L,sup,pts,spans,titre,loads,part};}
let CURV=null;
function renderCurve(){const v=$('#view');v.className='view';if(!A)A=analyser(R,R.C,SIMO);const cb=courbe(PART);CURV=cb;
  v.innerHTML=`<div class="ov tl"><div class="chip" id="phase"></div></div><svg id="cv" width="100%" height="100%"></svg>`;drawCurve(load);}
function drawCurve(l){const sv=$('#cv'),cb=CURV;if(!sv||!cb)return;const W=sv.clientWidth||800,H=sv.clientHeight||500,m=48,sx=(W-2*m)/cb.L,y0=H*0.36;
  const wmax=Math.max(1e-9,...cb.pts.map(p=>p[1])),tgt=(AMPS/100)*0.6*H,amp=tgt/(wmax*sx),X=x=>m+x*sx,Y=w=>y0+w*l*amp*sx;
  const ax=`M${X(0)},${y0}H${X(cb.L)}`,path=cb.pts.map(([x,w],i)=>`${i?'L':'M'}${X(x).toFixed(1)},${Y(w).toFixed(1)}`).join(''),fill=path+`L${X(cb.L)},${y0}L${X(0)},${y0}Z`;
  const disp=k=>{if(cb.part==='ps')return true;const R2=R.D,bay=Math.floor(k/(cb.part==='pp'?1:R2.n_sec));return SIMO.disp==='all'?true:SIMO.disp==='imp'?bay%2===0:SIMO.disp==='pair'?bay%2===1:SIMO.disp==='12'?bay<2:false;};
  const arrows=[];cb.spans.forEach((sp,k)=>{const q=disp(k);const nA=Math.max(3,Math.round((sp.b-sp.a)*sx/34));for(let i=0;i<=nA;i++){const x=X(sp.a+(sp.b-sp.a)*i/nA);arrows.push(`<path d="M${x},${y0-58}V${y0-12}" class="ar${q?'':' g'}"/><path d="M${x-4},${y0-19}L${x},${y0-11}L${x+4},${y0-19}" class="ar${q?'':' g'}"/>`);}
    arrows.push(`<path d="M${X(sp.a)},${y0-58}H${X(sp.b)}" class="ar${q?'':' g'}"/>`);});
  const sups=cb.sup.map(x=>`<path d="M${X(x)},${y0+4}l-9,15h18z" class="sup"/>`).join('');
  const pl=(cb.loads||[]).map(y=>`<path d="M${X(y)},${y0-70}V${y0-10}" class="pl"/><path d="M${X(y)-5},${y0-18}L${X(y)},${y0-9}L${X(y)+5},${y0-18}" class="pl"/>`).join('');
  const lab=cb.spans.map(sp=>`<g><circle cx="${X(sp.x)}" cy="${Y(sp.w)}" r="4" class="mx"/><text x="${X(sp.x)}" y="${Y(sp.w)+20}" text-anchor="middle" class="tk">${f(sp.w*l*1000,1)} mm</text></g>`).join('');
  const dims=cb.spans.map(sp=>`<text x="${(X(sp.a)+X(sp.b))/2}" y="${H-14}" text-anchor="middle">${f((sp.b-sp.a)*1000,0)}</text><path d="M${X(sp.a)},${H-30}V${H-22}M${X(sp.b)},${H-30}V${H-22}M${X(sp.a)},${H-26}H${X(sp.b)}" class="dm"/>`).join('');
  sv.innerHTML=`${arrows.join('')}${pl}<path d="${ax}" class="ax0"/><path d="${fill}" class="wf"/><path d="${path}" class="wl"/>${sups}${lab}${dims}`;
  const ph=$('#phase');if(ph)ph.textContent=t('{0} · déformée sous {1}, amplifiée × {2}',cb.titre,t(NIV[SIMO.niveau]),Math.round(amp));
  const e=$('#vAmp');if(e)e.textContent='× '+Math.round(amp);}
function playCurve(){const t0=performance.now();const st=tm=>{const e=Math.min(1,(tm-t0)/1800);drawCurve(load*e);if(e<1&&VIEW==='def'&&PART!=='plancher')requestAnimationFrame(st);};requestAnimationFrame(st);}
/* ================= déformée 3D d’un élément isolé : cage, coulage, mise en charge ================= */
const P3={grp:null,ghost:null,bars:null,st:[],sel:[],amp:1,wm:1,key:null},PB={beton:'opaque'};
let PN='all';
function partInfo(part){const D=R.D,nb=R.dalle.nb,hd=D.h_dalle/1000,H=D.H,all=PN==='all';
  const colOf=el=>{const m=/^po(\d+)_(\d+)$/.exec(el);return m?R.C.cols.find(c=>c.i===+m[1]&&c.kk===+m[2]):null;},colFn=e=>(x,y,z)=>A.col(e,Math.max(0,Math.min(1,(z+hd+H)/H)));
  if(part==='ps'){const j=Math.max(1,Math.min(nb-1,REP.ps||1));return all?{elOk:el=>/^ps\d+$/.test(el),fnEl:el=>{const k=+el.slice(2);return(x,y,z)=>A.ps(k,x);},sel:u=>u.kind==='ps',all,dir:[-.6,.42,.8],vert:true,L:V3.X,nom:t('Toutes les poutres L1 ({0})',nb+1)}
      :{elOk:el=>el==='ps'+j,fnEl:()=>(x,y,z)=>A.ps(j,x),sel:u=>u.kind==='ps'&&u.j===j,L:V3.X,dir:[-.62,.2,.78],vert:true,nom:t('Poutre L1, file {0}',j+1)};}
  if(part==='pp'){const i=Math.max(1,Math.min(D.nx-1,REP.pp||1));return all?{elOk:el=>/^pp\d+$/.test(el),fnEl:el=>{const k=+el.slice(2);return(x,y,z)=>A.pp(k,y);},sel:u=>u.kind==='pp',all,dir:[-.6,.42,.8],vert:true,L:V3.Y,nom:t('Toutes les poutres KL1 ({0})',D.nx+1)}
      :{elOk:el=>el==='pp'+i,fnEl:()=>(x,y,z)=>A.pp(i,y),sel:u=>u.kind==='pp'&&u.i===i,L:V3.Y,dir:[.78,.2,.62],vert:true,nom:t('Poutre KL1, file {0}',i+1)};}
  if(part==='po'){const[i,k]=REP.pot||[1,1],e=R.C.cols.find(c=>c.i===i&&c.kk===k)||R.C.cols[0];return all?{elOk:el=>/^po\d+_\d+$/.test(el),fnEl:el=>colFn(colOf(el)),sel:u=>u.kind==='po',all,dir:[-.6,.3,.8],vert:false,L:H,nom:t('Tous les poteaux ({0})',R.C.cols.length)}
      :{elOk:el=>el===`po${e.i}_${e.kk}`,fnEl:()=>colFn(e),sel:u=>u.kind==='po'&&u.e===e,L:H,dir:[-.75,.25,.75],vert:false,nom:t('Poteau KZ1, axe {0}{1}',e.i+1,'ABCDEFGH'[e.kk])};}
  const Lx=m1lx(D,0)/1000,Ly=m1ly(D,0)/1000;return{elOk:el=>el==='dalle',fnEl:()=>(x,y,z)=>A.slab(x,y),sel:u=>u.kind==='slab',L:Math.max(V3.X,V3.Y),dir:[-.55,.75,.85],vert:true,rg:[0,Lx,0,Ly],nom:t('Dalle LB1')};}
function clearPart(){if(P3.grp){V3.root.remove(P3.grp);P3.grp=null;}P3.key=null;}
function partBuild(){const P=partInfo(PART),D=R.D;clearPart();V3.mode='part';V3.anim=null;if(V3.ferGrp){V3.root.remove(V3.ferGrp);V3.ferGrp=null;}V3.barKey=null;if(V3.simGrp)V3.simGrp.visible=false;
  if(!P3.mats){P3.mats={opq:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),tr:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,transparent:true,opacity:.22,depthWrite:false}),
    gh:new THREE.LineBasicMaterial({color:0x8fa3b5,transparent:true,opacity:.55})};}
  computeW(A);P3.sel=V3.mem.filter(m=>P.sel(m.userData));
  for(const m of V3.mem){const s=P3.sel.includes(m);m.visible=true;m.material=s?P3.mats.opq:V3.mats.ctx;if(!s){const p=m.geometry.attributes.position;p.array.set(m.userData.base);p.needsUpdate=true;m.geometry.computeVertexNormals();}}
  const grp=new THREE.Group();P3.grp=grp;V3.root.add(grp);
  /* contour non déformé de l’élément */
  for(const m of P3.sel){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.userData.base,3));if(m.geometry.index)g.setIndex(m.geometry.index.clone());grp.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,20),P3.mats.gh));}
  /* flèche max de l’élément et amplification */
  let wm=1e-9;for(const m of P3.sel){const d=m.userData.d;for(let i=0;i<d.length;i+=3){const v=P.vert?Math.abs(d[i+1]):Math.hypot(d[i],d[i+1],d[i+2]);if(v>wm)wm=v;}}P3.wm=wm;P3.P=P;
  /* barres : segments subdivisés, déplacés avec l’élément */
  const F=ferraillage(R,pose),rg=P.rg,inR=p=>!rg||(p[0]>=rg[0]-1e-6&&p[0]<=rg[1]+1e-6&&p[1]>=rg[2]-1e-6&&p[1]<=rg[3]+1e-6);
  const segs=[],step=P.all?.45:P.elOk('dalle')?.45:.3;for(const b of F.B){if(!P.elOk(b.el)||(b.el==='dalle'&&b.c==='drep'))continue;const fb=P.fnEl(b.el);for(let k=0;k<b.p.length-1;k++){const p=b.p[k],q=b.p[k+1];if(rg&&!(inR(p)&&inR(q)))continue;const L=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),n=Math.max(1,Math.ceil(L/step));
    for(let s=0;s<n;s++){const a=p.map((v,i)=>v+(q[i]-v)*s/n),c=p.map((v,i)=>v+(q[i]-v)*(s+1)/n);segs.push([a,c,b,fb]);}}}
  const w3=(p,fn)=>{const d=fn(p[0],p[1],p[2]);return new THREE.Vector3(d[0],d[2],-d[1]);};
  const cyl=new THREE.CylinderGeometry(1,1,1,6,1),bm=new THREE.InstancedMesh(cyl,new THREE.MeshStandardMaterial({roughness:.5,metalness:.3}),Math.max(1,segs.length)),col=new THREE.Color();
  P3.bars=segs.map(([a,c,b,fb],i)=>{bm.setColorAt(i,col.set(COUL[b.c]));return{A:T3(...a),B:T3(...c),dA:w3(a,fb),dB:w3(c,fb),r:b.d/2000*1.25};});bm.count=segs.length;if(bm.instanceColor)bm.instanceColor.needsUpdate=true;grp.add(bm);P3.bm=bm;
  const shp={pp:cadreGeo(D.b_pp/1000-.05,D.h_pp/1000-.05,.01,'xy'),ps:cadreGeo(D.b_sec/1000-.05,D.h_sec/1000-.05,.01,'zy'),po:cadreGeo(D.poteau/1000-.05,D.poteau/1000-.05,.01,'xz')};
  const SL=F.S.filter(x=>P.elOk(x.el));P3.st=null;if(SL.length){const k=SL[0].sh,sm=new THREE.InstancedMesh(shp[k],new THREE.MeshStandardMaterial({color:COUL.etr,roughness:.6}),SL.length);
    P3.st={m:sm,L:SL.map(x=>{const p=[x.x/1000,x.y/1000,x.z/1000];return{P:T3(...p),d:w3(p,P.fnEl(x.el))};})};grp.add(sm);}
  /* cadrage */
  const bx=new THREE.Box3();P3.sel.forEach(m=>{m.geometry.computeBoundingBox();bx.union(m.geometry.boundingBox);});if(rg){bx.min.x=Math.max(bx.min.x,T3(rg[0],0,0).x-1);bx.max.x=Math.min(bx.max.x,T3(rg[1],0,0).x+1);}
  const c=bx.getCenter(new THREE.Vector3()),vw=$('#view'),asp=vw&&vw.clientHeight?vw.clientWidth/vw.clientHeight:1.5,vf=V3.c.fov*Math.PI/360,hf=Math.atan(Math.tan(vf)*asp);
  const dist=P.all?Math.max(V3.X/2/Math.tan(hf),V3.Y/2/Math.tan(vf))*(PART==='po'?1.35:1.32):PART==='po'?(R.D.H/2)/Math.tan(vf)*1.9:PART==='dalle'?Math.max(V3.X/2/Math.tan(hf),V3.Y/2/Math.tan(vf))*1.05:(P.L/2)/Math.tan(hf)*0.9;V3.ctl.target.copy(c);V3.c.position.copy(c.clone().add(new THREE.Vector3(...P.dir).normalize().multiplyScalar(dist)));
  P3.amp=1;partAmp();partMat();P3.key=PART+geoKey()+JSON.stringify(pose)+JSON.stringify(SIMO);}
function partAmp(){const P=P3.P;if(!P)return;const tgt=(AMPS/45)*(PART==='po'?0.06*P.L:PART==='dalle'?0.025*P.L:0.035*P.L);P3.amp=tgt/P3.wm;const e=$('#vAmp');if(e)e.textContent='× '+Math.round(P3.amp);}
function partMat(){if(!P3.mats)return;const op=PB.beton==='opaque';for(const m of P3.sel){m.material=op?P3.mats.opq:P3.mats.tr;m.visible=PB.beton!=='masque';}if(P3.bm)P3.bm.visible=!op;if(P3.st)P3.st.m.visible=!op;}
function partDeform(lf,phase){const P=P3.P;if(!P)return;const a=P3.amp*lf,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0);
  for(const m of P3.sel){const u=m.userData,b=u.base,p=m.geometry.attributes.position.array,c=m.geometry.attributes.color.array,n=b.length/3;
    for(let i=0;i<n;i++){for(let q=0;q<3;q++)p[3*i+q]=b[3*i+q]+a*u.d[3*i+q];const v=P.vert?-u.d[3*i+1]:Math.hypot(u.d[3*i],u.d[3*i+1],u.d[3*i+2]);const k=cmap(lf*v/P3.wm);c[3*i]=k[0];c[3*i+1]=k[1];c[3*i+2]=k[2];}
    m.geometry.attributes.position.needsUpdate=true;m.geometry.attributes.color.needsUpdate=true;m.geometry.computeVertexNormals();}
  const bm=P3.bm;if(bm){const s=new THREE.Vector3();P3.bars.forEach((o,i)=>{const A1=o.A.clone().addScaledVector(o.dA,a),B1=o.B.clone().addScaledVector(o.dB,a),d=B1.clone().sub(A1),L=d.length();Q.setFromUnitVectors(up,d.normalize());
    M.compose(A1.add(B1).multiplyScalar(.5),Q,s.set(o.r,L,o.r));bm.setMatrixAt(i,M);});bm.instanceMatrix.needsUpdate=true;}
  if(P3.st){const sm=P3.st.m;P3.st.L.forEach((o,i)=>{M.makeTranslation(o.P.x+a*o.d.x,o.P.y+a*o.d.y,o.P.z+a*o.d.z);sm.setMatrixAt(i,M);});sm.instanceMatrix.needsUpdate=true;}
  const ph=$('#phase');if(ph&&phase!==false){ph.textContent=partTxt(lf);sgReset();const sg=seuils(PART);if(sg)sgMove(sgLcur(sg,lf));}}
function partTxt(lf){const P=P3.P;if(PART==='po')return t('{0} · déplacement {1} mm sous {2} ({3} %), déformée amplifiée × {4}',P.nom,f(P3.wm*lf*1000,2),t(NIV[SIMO.niveau]),Math.round(lf*100),Math.round(P3.amp));return t('{0} · flèche {1} mm sous {2} ({3} %), déformée amplifiée × {4}',P.nom,f(P3.wm*lf*1000,2),t(NIV[SIMO.niveau]),Math.round(lf*100),Math.round(P3.amp));}
function renderPart(){clearEff();const v=$('#view');v.className='view dark'+(panOpen()?' pano':'');if(!A)A=analyser(R,R.C,SIMO);
  v.innerHTML=barre3D(true)+panneau(true)+`<div class="ov bl"><div class="leg3">${legDef()}</div></div>`;if(!start3D(v))return;partBuild();fitCam();if(VW!=='iso')setVue(VW);partDeform(load);}
const legDef=()=>`<span><i style="background:linear-gradient(90deg,#dfe7ee,#f2c14e,#d2452f,#5c0f1f);width:60px"></i>${t('flèche : nulle → maximale')}</span>`;
function playPart(){const t0=performance.now(),op0=PB.beton;const ph=()=>$('#phase');const sg=seuils(PART),lmax=sg?Math.min(3,sg.lu):0,T4=sg?Math.max(2.5,4*(lmax-sgLcur(sg,load))):0;
  V3.anim=tm=>{const e=(tm-t0)/1000,p=ph();if(!p||V3.mode!=='part'){V3.anim=null;return;}
    if(e<1.4){for(const m of P3.sel)m.visible=false;if(P3.bm)P3.bm.visible=true;if(P3.st)P3.st.m.visible=true;partDeform(0,false);p.textContent=t('Processus : cage d’armatures');}
    else if(e<3){const k=(e-1.4)/1.6;for(const m of P3.sel){m.visible=true;m.material=P3.mats.tr;}P3.mats.tr.opacity=.08+.5*k;p.textContent=t('Processus : coulage du béton');}
    else if(e<7.5){if(e<3.1){P3.mats.tr.opacity=.22;partMat();}const l=Math.min(1,(e-3)/4.5)*load;partDeform(l,false);if(sg)sgPhase(sgLcur(sg,l));else p.textContent=t('Processus : mise en charge')+' · '+partTxt(l);}
    else if(sg&&e<7.5+T4){const k=sgLcur(sg,1)||1,l0=sgLcur(sg,load),u=(e-7.5)/T4,lc=l0+(lmax-l0)*u;partDeform(lc/k,false);sgPhase(lc);}
    else{V3.anim=null;P3.mats.tr.opacity=.22;partMat();if(sg){const k=sgLcur(sg,1)||1;partDeform(lmax/k,false);sgPhase(lmax);}else partDeform(load);}};}
