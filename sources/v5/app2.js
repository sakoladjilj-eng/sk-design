/* ================= Vérif-Plancher 2 : le plan au centre ================= */
const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LOC={fr:'fr-FR',en:'en-GB',zh:'zh-CN'};
const f=(x,d=2)=>Number.isFinite(x)?x.toLocaleString(LOC[LANG],{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const frac=c=>({'-0.0625':'−1/16','0.0714':'1/14','-0.0909':'−1/11','0.0625':'1/16','-0.0714':'−1/14','0.0909':'1/11','-0.0417':'−1/24','0.0000':'0'})[c.toFixed(4)]||f(c,4);
const nrm=s=>String(s||'').replace(/\([^)]*\)/g,'').replace(/\s/g,'');
const ICO={swap:'<path d="M3 5h7v14H3zM14 5h7v14h-7zM5 9h3M5 12h3M16 9h3M16 12h3M16 15h3"/>',cam:'<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.4"/>',cube:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15v5M16.5 17.5h5"/>',grid:'<path d="M3 5h18v14H3z"/><path d="M9 5v14M15 5v14M3 12h18"/>',slab:'<path d="M3 15 9 8h12l-6 7z"/><path d="M3 15v2h12v-2M15 17l6-7v-2"/>',
  beam:'<path d="M3 9h18v4H3z"/><path d="M6 13v6M18 13v6"/>',beam2:'<path d="M3 7h18v6H3z"/><path d="M5 13v7M19 13v7"/>',col:'<path d="M8 3h8v18H8z"/><path d="M8 7h8M8 11h8M8 15h8"/>',
  cube:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',mom:'<path d="M3 12h18"/><path d="M4 12c2.5-7 5.5-7 8 0s5.5 7 8 0"/>',wave:'<path d="M3 8h18"/><path d="M3 8c3 7 15 7 18 0"/><path d="M3 8v9M21 8v9"/>',
  bil:'<path d="M7 4h10v17H7z"/><path d="M10 4V3h4v1M10 10l1.5 1.5L14 9M10 16h4"/>',plan:'<path d="M4 4h16v16H4z"/><path d="M4 9h16M9 9v11M13 13h4M13 16h3"/>',ok:'<path d="m5 12 4 4 10-10"/>',warn:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',idea:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'};
ICO.ask='<circle cx="12" cy="12" r="9"/><path d="M9.300 9.300a2.700 2.700 0 1 1 3.900 2.500c-.8.4-1.200.9-1.200 1.800M12 16.600v.1"/>';ICO.voix='<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>';ICO.pause='<path d="M8 5v14M16 5v14"/>';ICO.down='<path d="M12 4v11M7 10l5 5 5-5M5 19h14"/>';ICO.trash='<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>';ICO.pen='<path d="M4 20l4-1 11-11-3-3L5 16z"/>';ICO.copy='<path d="M8 8h11v12H8z"/><path d="M5 16V4h11"/>';ICO.tab='<path d="M3 5h18v14H3z"/><path d="M3 10h18M3 14.5h18M9 5v14"/>';ICO.iso='<path d="M3 8l6-3 6 3v7l-6 3-6-3z"/><path d="M3 8l6 3 6-3M9 11v7"/><circle cx="18" cy="16" r="3"/><path d="M20.2 18.2L22 20"/>';
ICO.stack='<path d="M12 3.5v7M9 7.500l3 3 3-3M4 13h16v3H4zM6.500 16v4.500M17.500 16v4.500"/>';ICO.send='<path d="M21 3 3 10.5l7 3 3 7z"/><path d="m10 13.500 11-10.500"/>';ICO.dos='<path d="M3 6h7l2 2.500h9V19H3z"/>';
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;

/* ---------- état ---------- */
let I,pose,R,C,EV={},A=null,HIST=[],FUT=[];
let SEL='projet',VIEW='plan',HOV=null,Z3='el',B3='moitie',load=1;
const REP={ps:1,pp:1,pot:[1,1]},FOC={};
const KEY='verifplancher4';
/* étriers en deux zones (5.6) : les étriers de la note, encore jamais modifiés, prennent la proposition serrée près des appuis */
let EZ0=false;
function etrMigre(){let n=0;for(const c of listeVerifs(R))if(c.type==='etr'&&pose[c.k]===POSE_NOTE[c.k]&&c.prop&&c.prop!==pose[c.k]){pose[c.k]=c.prop;n++;}if(n)recompute();return n;}
function charger(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY));}catch(e){}EZ0=!!(o&&o.ez);
  I=Object.assign({},DEF,o&&o.I||{});if(o&&o.I&&!('k_sec' in o.I)){const v=predimVals(I);I.lk={};for(const g in PREDIM)I.lk[g]=PREDIM[g].every(k=>I[k]===v[k]);}pose=Object.assign({},o&&o.pose?o.pose:POSE_NOTE);
  if(o){if(o.mine&&typeof o.mine==='object')MINE=o.mine;if(o.exo&&typeof o.exo==='object'){EXO=o.exo.v||{};EXOK=o.exo.ok||{};EXM=!!o.exo.m;}if(o.lang)LANG=o.lang;if(o.sel)SEL=o.sel;if(o.view)VIEW=o.view;if(o.step&&stepIdx(o.step)>=0)STEP=o.step;if(o.part)PART=o.part;if(o.pn)PN=o.pn;if(o.pfs&&PFSH.some(x=>x[0]===o.pfs))PFS=o.pfs;if(o.ef){if(EFM.some(x=>x[0]===o.ef.m))EF.mode=o.ef.m;if(EFS.some(x=>x[0]===o.ef.s))EF.set=o.ef.s;if(o.ef.c>=10&&o.ef.c<=150)EF.sc=o.ef.c;}}}
const save=()=>{prjTouch();try{localStorage.setItem(KEY,JSON.stringify({ez:1,I,pose,lang:LANG,sel:SEL,view:VIEW,mine:MINE,exo:{v:EXO,ok:EXOK,m:EXM},step:STEP,part:PART,pn:PN,pfs:PFS,ef:{m:EF.mode,s:EF.set,c:EF.sc}}));}catch(e){}};
const snap=()=>JSON.stringify({I,pose});
function pushHist(s){jrMark(s||snap());HIST.push(s||snap());if(HIST.length>80)HIST.shift();FUT=[];}
function restore(s){const o=JSON.parse(s);I=o.I;pose=o.pose;recompute();renderAll();}
const same=()=>Object.keys(DEF).every(k=>k==='l_com'||k==='arrKL1'||DEF[k]===I[k])&&!(I.chP&&I.chP.length)&&!(I.cloi&&I.cloi.length)&&!(I.equ&&I.equ.length)&&!(I.tre&&I.tre.length);
function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),3200);}

/* ---------- calcul ---------- */
function util(c,v){if(c.type==='mont')return v.uu!=null?v.uu:NaN;if(c.type==='etr')return c.e.V/v.Vcs;if(c.type==='pot')return Math.max(R.pot.Nmax/v.Nu,v.qfc||0);if(c.type==='potT')return NaN;return(v.req||c.req)/v.A;}
let EVN=0;/* compteur de réévaluation : les seuils et la flèche suivent chaque changement d’armature */
function evalOne(c){EVN++;const v=verifier2(c,pose[c.k],R,pose);EV[c.k]={c,v,u:util(c,v)};return EV[c.k];}
function recompute(){R=calculComplet(I);C=listeVerifs2(R);C.forEach(c=>{if(!(c.k in pose))pose[c.k]=c.prop;});if(!pose['pot:L']||pose['pot:L']==='—')pose['pot:L']=R.pot.prop;if(!pose['pot:T'])pose['pot:T']=R.pot.propT;EV={};C.forEach(evalOne);A=null;save();}
const grpOf=c=>c.k.split(':')[0];
const checksOf=g=>C.filter(c=>grpOf(c)===g);
const kos=g=>Object.values(EV).filter(e=>!e.v.ok&&(!g||grpOf(e.c)===g));
const umax=L=>L.reduce((b,c)=>{const u=EV[c.k].u;return Number.isFinite(u)&&(!b||u>EV[b.k].u)?c:b;},null);
const PRE={dalle:/^Dalle|dalle/,ps:/^PS/,pp:/^PP/,pot:/^Poteau/};

/* ---------- noms en langage courant ---------- */
const ELS=[['projet','grid','Projet'],['dalle','slab','Dalle LB1'],['ps','beam','Poutres L1'],['pp','beam2','Poutres KL1'],['pot','col','Poteaux KZ1']];
const NOMEL={projet:'Données du projet',dalle:'Dalle LB1',ps:'Poutres secondaires L1',pp:'Poutres principales KL1',pot:'Poteaux KZ1'};
function nomSec(s){if(/^[A-Z]$/.test(s))return t('Appui {0}',s);if(s.includes(','))return t('Travées {0}',s.split(',').join(t(' et ')));return t('Travée {0}',s);}
function nomK(c){const p=c.k.split(':');
  if(p[0]==='dalle')return`${nomSec(p[1])} · ${t(p[2]==='rive'?'bande de rive':'bande centrale')}`;
  if(p[0]==='pot')return t(p[1]==='L'?'Barres longitudinales':'Cadres');
  if(p[1]==='T')return t('Étriers de la poutre de rive (torsion)');if(p[1]==='sus')return t('Barres de suspension sous chaque L1');if(p[1]==='mont')return t('Barres d’érection (架立筋), règle constructive');
  if(p[1]==='V'){const s=p.slice(2).join(':');return({A:t('Appui A'),'B gauche':t('Appui B, côté gauche'),'B droite':t('Appui B, côté droit'),'B droite, C':t('Appui B côté droit, appuis C')})[s]||tx(s);}
  if(p[0]==='pp')return({'Travée de rive':t('Travée de rive A–B'),'Appui B (nu)':t('Appui B, au nu du poteau'),'Travée interm. (M+)':t('Travée intermédiaire, moment positif'),'Travée interm. (M−)':t('Travée intermédiaire, moment négatif')})[p[1]]||tx(p[1]);
  return nomSec(p[1]);}
function effort(c){const r=c.k.startsWith('dalle')?R.dalle.rows.find(x=>x.k===c.k):c.k.startsWith('ps:')&&c.type==='flex'?R.sec.rows.find(x=>x.k===c.k):c.type==='flex'?R.pp.rows.find(x=>x.k===c.k):null;
  if(r)return`M = ${f(r.M,1)} kN·m`;if(c.type==='etr')return`V = ${f(c.e.V,1)} kN`;if(c.type==='sus')return`F = ${f(R.pp.F,1)} kN`;if(c.type==='pot')return`N = ${f(R.pot.Nmax,0)} kN`;if(c.type==='tor'){const x=R.tor[c.k.split(':')[0]];return`T = ${f(x.T,1)} kN·m · V = ${f(x.V,1)} kN`;}return'';}
function requis(c,v){const q=v&&Number.isFinite(v.req)?v.req:c.req;if(c.type==='dalle')return t('requis {0}',`${f(q,0)} mm²/m`);if(c.type==='flex'||c.type==='sus')return t('requis {0}',`${f(q,0)} mm²`);if(c.type==='mont')return t('requis {0}',t('2 barres, Φ ≥ {0} mm',f(q,0)));
  if(c.type==='etr')return c.e.asv?t('requis {0}',`Asv/s ${f(c.e.asv,3)}`):t('étriers minimaux (constructif)');if(c.type==='pot')return t('requis {0}',`${f(c.req,0)} mm²`);if(c.type==='tor'){const x=R.tor[c.k.split(':')[0]];return x.cons?t('torsion faible : étriers minimaux (constructif)'):t('requis {0}',`Ast1/s + Asv/2s = ${f(x.leg,3)} mm²/mm`);}return t('Φ ≥ max(6, d/4) ; s ≤ min(400, b, 15d)');}
/* étriers en deux zones (GB 50010 §6.3.2) : zone serrée près de l’appui, puis zone courante vérifiée là où l’espacement change */
function zoneTxt(z){if(!z)return'';if(z.n1===0)return t('Φ{0}@{1} suffit dès l’appui',z.d,z.s2);if(z.full)return t('Φ{0}@{1} sur toute la demi-portée',z.d,z.s1);
  return t('Φ{0}@{1} sur {2} mm depuis le nu ({3} étriers), puis Φ{0}@{4} : Vcs = {5} kN ≥ V = {6} kN',z.d,z.s1,z.xc,z.n1,z.s2,f(z.Vcs2,1),f(z.Vxc,1));}
function obtenu(c,v){if(c.type==='dalle')return`${f(v.A,0)} mm²/m`;if(c.type==='mont')return Number.isFinite(v.d)?`${v.n}Φ${v.d}`:'';if(c.type==='flex'||c.type==='sus')return`${f(v.A,0)} mm²`;if(c.type==='etr')return`Vcs = ${f(v.Vcs,1)} kN`+(v.z?' · '+zoneTxt(v.z):'');if(c.type==='tor')return Number.isFinite(v.A)?`As1/s = ${f(v.A,3)} mm²/mm`:'';if(c.type==='pot')return`Nu = ${f(v.Nu,0)} kN`+(v.qfc?` · ${t('flexion composée')} N/Nu = ${f(v.qfc*100,0)} %`:'');return'';}

/* ---------- en-tête et cartes ---------- */
function renderHead(){jrFlush();document.documentElement.lang=LANG==='zh'?'zh-CN':LANG;head6(HOMEV?'':`${t('Modèle {0}',1)} · ${projNom()}`);$('#undo').disabled=!HIST.length;$('#redo').disabled=!FUT.length;
  $('#steps').innerHTML=stepsHTML();const j=phaseOf(STEP),L=PHASES[j][1].filter(k=>k!=='tab'&&k!=='iso');
  views6(j,'step',STEP,L.map(k=>[k,STEPS[stepIdx(k)][2]]),BATI?'beton':'fer',t(j===5?'Aperçu du document':STEP==='tab'?'Toutes les vérifications':VIEW==='pf'?'Plan 平法 · notation 22G101':'Plan du plancher'));
  $('#hint').textContent=t(VIEW==='plan'?(STEP==='donnees'?'Clique une cote soulignée pour la modifier':'Clique un élément du dessin pour voir son calcul'):VIEW==='pf'?'Clique une annotation pour voir sa vérification':VIEW==='tab'?'Clic sur un en-tête souligné : trier · clic sur une ligne : ouvrir l’élément':VIEW==='fiche'?'':VIEW==='eff'?'Glisser : tourner · survol : lire M, V, N · clic : choisir l’élément':'Glisser : tourner · molette : zoom');}
function renderCards(){$('#cards').innerHTML='';return;const D=R.D,X=D.nx*D.Lx/1000,Y=D.ny*D.Ly/1000,nb=D.ny*D.n_sec;
  const sub={projet:`${f(X,1)} × ${f(Y,1)} m · ${D.beton}`,dalle:`h = ${D.h_dalle} mm`,ps:`${D.b_sec} × ${D.h_sec} · ${t('{0} poutres',nb+1)}`,pp:`${D.b_pp} × ${D.h_pp} · ${t('{0} poutres',D.nx+1)}`,pot:`${D.poteau} × ${D.poteau} · ${t('{0} poteaux',(D.nx+1)*(D.ny+1))}`};
  $('#cards').innerHTML=ELS.map(([g,i,l])=>{let st;
    if(g==='projet'){const ok=R.pre.filter(p=>p.ok).length;st=`<div class="u"><div class="bar"><i style="width:${ok/R.pre.length*100}%;background:var(--${ok<R.pre.length?'warn':'ok'})"></i></div><span>${t('{0} / {1} règles',ok,R.pre.length)}</span></div>`;}
    else{const L=checksOf(g),ko=kos(g).length,m=umax(L),u=m?EV[m.k].u:0;st=`<div class="u"><div class="bar${ko?' ko':''}"><i style="width:${Math.min(1,u)*100}%"></i></div><span>${ko?`<b class="ko">${t('{0} à revoir',ko)}</b>`:`${f(u*100,0)} %`}</span></div>`;}
    const bad=g==='projet'?R.pre.some(p=>!p.ok)?'wn':'':kos(g).length?'ko':'';
    return`<button class="card" data-g="${g}" aria-pressed="${SEL===g}"><div class="t">${ic(i)}<span>${t(l)}</span><i class="dot ${bad}"></i></div><div class="s">${esc(sub[g])}</div>${st}</button>`;}).join('');}

/* ---------- plan interactif ---------- */
let PL=null;
function posK(k){const D=R.D,p=k.split(':'),nb=D.ny*D.n_sec,X=i=>m1X(D,i),Y=i=>m1Y(D,i),S=j=>m1S(D,j),lx=i=>m1lx(D,i),ly=i=>m1ly(D,i),s0=m1s(D,0);
  if(p[0]==='dalle'){const yy={A:0,'1':.45*s0,B:S(1),C:S(2)}[p[1]];return[p[2]==='rive'?.5*lx(0):X(1)+.5*lx(1),yy!=null?yy:S(1)+.5*m1s(D,1)];}
  if(p[0]==='ps'){const y0=S(Math.min(REP.ps,nb));if(p[1]==='mont')return[X(2)+.5*lx(2),y0];if(p[1]==='V'){const v={A:.07*lx(0),'B gauche':X(1)-.07*lx(0)}[p.slice(2).join(':')];return[v!=null?v:X(1)+.07*lx(1),y0];}const xx={A:0,'1':.45*lx(0),B:X(1),C:X(2)}[p[1]];return[xx!=null?xx:X(1)+.5*lx(1),y0];}
  if(p[0]==='pp'){const x0=X(Math.min(REP.pp,D.nx));if(p[1]==='V'){const v={A:.07*ly(0),'B gauche':Y(1)-.07*ly(0)}[p.slice(2).join(':')];return[x0,v!=null?v:Y(1)+.07*ly(1)];}if(p[1]==='sus')return[x0,S(1)];const yy={'Travée de rive':.45*ly(0),'Appui B (nu)':Y(1)}[p[1]];return[x0,yy!=null?yy:Y(1)+.5*ly(1)];}
  return[X(REP.pot[0]),Y(REP.pot[1])];}
const PFX={pp:'KL1',ps:'L1',pot:'KZ1',dalle:'LB1'};
function pfBloc(g){const L=pfGen(R,pose).split('\n'),o=[];let on=false;for(const l of L){if(!/^\s/.test(l))on=l.startsWith(PFX[g]+(g==='dalle'?' ':''))||l.startsWith(PFX[g]+'(')||l.startsWith(PFX[g]+' ');if(on&&l.trim())o.push(l.replace(/\s+$/,''));}return o;}
function planSVG(w,h){const D=R.D,X=m1X(D,D.nx),Y=m1Y(D,D.ny),s=D.Ly/D.n_sec,nb=D.ny*D.n_sec,sm=w<600;
  const pl=sm?40:70,pr=sm?62:96,pt=sm?46:62,pb=sm?36:46,sc=Math.min((w-pl-pr)/X,(h-pt-pb)/Y),ox=pl+(w-pl-pr-X*sc)/2,oy=pt+(h-pt-pb-Y*sc)/2;
  const x=v=>ox+v*sc,y=v=>oy+(Y-v)*sc;PL={x,y,sc};
  const K10=g=>kos(g).filter(e=>e.c.type!=='tor').length+elsKo(g).length,riv=g=>!K10(g)&&kos(g).length,cls=g=>`e ${g}${kos(g).length||elsKo(g).length?riv(g)?' riv':' bad':''}${niv10(g)}${SEL===g?' on':''}`,bd=(g,b)=>b&&riv(g)?' class="bad"':'';
  const wps=Math.max(3,D.b_sec*sc),wpp=Math.max(5,D.b_pp*sc),wc=Math.max(12,D.poteau*sc*1.4);
  let o=`<rect x="0" y="0" width="${w}" height="${h}" fill="transparent" data-bg="1"/>`;
  for(let i=0;i<=D.nx;i++)o+=`<line class="ax" x1="${x(m1X(D,i))}" x2="${x(m1X(D,i))}" y1="${y(Y)-16}" y2="${y(0)+16}"/>`;
  for(let k=0;k<=D.ny;k++)o+=`<line class="ax" x1="${x(0)-16}" x2="${x(X)+16}" y1="${y(m1Y(D,k))}" y2="${y(m1Y(D,k))}"/>`;
  o+=`<g class="${cls('dalle')}" data-el="dalle"><rect class="s" x="${x(0)}" y="${y(Y)}" width="${X*sc}" height="${Y*sc}"/></g>`+`<defs><pattern id="hchg" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="var(--bd2)" stroke-width="1.2" opacity=".35"/></pattern></defs>`+planChg(x,y,sc);
  o+=`<g class="${cls('ps')}" data-el="ps">${[...Array(nb+1)].map((_,j)=>{const yy=y(m1S(D,j)),r=SEL==='ps'&&REP.ps===j;return`<g data-n="${j}"${bd('ps',j===0||j===nb)}><line class="s" x1="${x(0)}" x2="${x(X)}" y1="${yy}" y2="${yy}" stroke-width="${r?wps*1.9+2:wps}"/><line class="h" x1="${x(0)}" x2="${x(X)}" y1="${yy}" y2="${yy}"/></g>`;}).join('')}</g>`;
  o+=`<g class="${cls('pp')}" data-el="pp">${[...Array(D.nx+1)].map((_,i)=>{const xx=x(m1X(D,i)),r=SEL==='pp'&&REP.pp===i;return`<g data-n="${i}"${bd('pp',i===0||i===D.nx)}><line class="s" x1="${xx}" x2="${xx}" y1="${y(0)}" y2="${y(Y)}" stroke-width="${r?wpp*1.6+2:wpp}"/><line class="h" x1="${xx}" x2="${xx}" y1="${y(0)}" y2="${y(Y)}"/></g>`;}).join('')}</g>`;
  o+=`<g class="${cls('pot')}" data-el="pot">`;for(let i=0;i<=D.nx;i++)for(let k=0;k<=D.ny;k++){const r=SEL==='pot'&&REP.pot[0]===i&&REP.pot[1]===k,ww=r?wc*1.35:wc;o+=`<g data-n="${i}_${k}"><rect class="s" x="${x(m1X(D,i))-ww/2}" y="${y(m1Y(D,k))-ww/2}" width="${ww}" height="${ww}" rx="1.5"/></g>`;}o+='</g>';
  o+=planClo(x,y)+trSvg(R.TR,x,y,sc,{fs:sm?9.5:11.5,nu:1});
  /* repères d'axes */
  for(let i=0;i<=D.nx;i++)o+=`<g class="bub"><circle cx="${x(m1X(D,i))}" cy="${y(0)+(sm?24:30)}" r="${sm?9:11}"/><text x="${x(m1X(D,i))}" y="${y(0)+(sm?28:34.5)}" text-anchor="middle">${i+1}</text></g>`;
  for(let k=0;k<=D.ny;k++)o+=`<g class="bub"><circle cx="${x(0)-(sm?24:32)}" cy="${y(m1Y(D,k))}" r="${sm?9:11}"/><text x="${x(0)-(sm?24:32)}" y="${y(m1Y(D,k))+4.5}" text-anchor="middle">${LET[k]}</text></g>`;
  /* cotes modifiables */
  const yd=y(Y)-(sm?22:30),xd=x(X)+(sm?20:30);let d='<g class="dim">';
  for(let i=0;i<D.nx;i++){const a=x(m1X(D,i)),b=x(m1X(D,i+1));d+=`<line x1="${a}" x2="${b}" y1="${yd}" y2="${yd}"/><line x1="${a}" x2="${a}" y1="${yd-5}" y2="${yd+5}"/>`;if(!sm||i===0||D.irr)d+=`<text class="ed" data-edit="Lx" data-ix="${i}" x="${(a+b)/2}" y="${yd-7}" text-anchor="middle">${f(m1lx(D,i),0)}</text>`;}
  d+=`<line x1="${x(X)}" x2="${x(X)}" y1="${yd-5}" y2="${yd+5}"/>`;
  for(let k=0;k<D.ny;k++){const a=y(m1Y(D,k)),b=y(m1Y(D,k+1));d+=`<line x1="${xd}" x2="${xd}" y1="${a}" y2="${b}"/><line x1="${xd-5}" x2="${xd+5}" y1="${a}" y2="${a}"/>`;
    d+=`<text class="ed" data-edit="Ly" data-ix="${k}" x="${xd+7}" y="${(a+b)/2-2}" text-anchor="start">${f(m1ly(D,k),0)}</text>`;if(!sm)d+=`<text class="ed" data-edit="n_sec" x="${xd+7}" y="${(a+b)/2+15}" text-anchor="start" style="font-weight:500;font-size:11.5px">${D.n_sec} × ${f(m1ly(D,k)/D.n_sec,0)}</text>`;}
  d+=`<line x1="${xd-5}" x2="${xd+5}" y1="${y(Y)}" y2="${y(Y)}"/></g>`;o+=d;
  /* étiquette de l'élément choisi */
  const lab=(tx0,x0,y0,anc)=>{const wl=tx0.length*7.4+14,xl=anc==='end'?x0-wl:anc==='middle'?x0-wl/2:x0;return`<g class="lab"><rect x="${xl}" y="${y0-11}" width="${wl}" height="22" rx="5"/><text x="${xl+wl/2}" y="${y0+4}" text-anchor="middle">${esc(tx0)}</text></g>`;};
  if(SEL!=='projet'){const t0=(pfBloc(SEL)[0]||'').split(/\s+/).slice(0,2).join(' ');
    if(SEL==='pp'){const i=REP.pp,xx=x(m1X(D,i));o+=lab(t0,i===D.nx?xx-wpp-6:xx+wpp+6,y(Y*.62),i===D.nx?'end':'start');}
    else if(SEL==='ps'){const yy=y(m1S(D,REP.ps));o+=lab(t0,x(m1X(D,D.nx>3?3:2)+m1lx(D,D.nx>3?3:2)/2),REP.ps===nb?yy+wps+16:yy-wps-14,'middle');}
    else if(SEL==='dalle')o+=lab(t0,x(m1lx(D,0)*.5),y(m1s(D,0)*.5),'middle');
    else o+=lab(t0,x(m1X(D,REP.pot[0]))+wc,y(m1Y(D,REP.pot[1]))-wc,'start');}
  o+='<g id="mks"></g>';return o;}
function markers(){setTimeout(il11,0);const g=$('#mks');if(!g||!PL)return;const L=new Set();
  if(SEL==='projet')kos().forEach(e=>L.add(e.c.k));else{checksOf(SEL).forEach(c=>{if(!EV[c.k].v.ok)L.add(c.k);});if(FOC[SEL])L.add(FOC[SEL]);}if(HOV)L.add(HOV);
  g.innerHTML=[...L].map(k=>{const e=EV[k];if(!e)return'';const[px,py]=posK(k),cx=PL.x(px),cy=PL.y(py),bad=!e.v.ok,hot=k===HOV||(SEL!=='projet'&&k===FOC[SEL]);
    const lb=bad?'!':Number.isFinite(e.u)?f(e.u*100,0)+' %':'OK';
    return`<g class="mk${bad?' bad':''}${hot?' hot':''}" data-k="${esc(k)}"><circle class="o" cx="${cx}" cy="${cy}" r="10"/><circle class="i" cx="${cx}" cy="${cy}" r="3.5"/>${hot||bad?`<text x="${cx+13}" y="${cy-(k.startsWith('dalle')&&cy>PL.y(0)-30?26:9)}">${esc(lb)}</text>`:''}</g>`;}).join('');}
function renderPlan(){const v=$('#view');if(VIEW!=='plan')return;const w=v.clientWidth||800,h=v.clientHeight||500;
  v.className='view';v.innerHTML=`<svg class="pl${SEL!=='projet'?' has':''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t('Plan du plancher'))}">${planSVG(w,h)}</svg>${leg10()}`;markers();}
function tipHTML(g,n){const D=R.D,s=D.Ly/D.n_sec;let a,b='';
  if(g==='pot'){const[i,k]=n.split('_').map(Number),r=R.pot.A0&&R.pot.A0.colR.find(q=>q.i===i&&q.k===k);a=t('Poteau KZ1 {0}',`${LET[k]}${i+1}`);if(r)b=t('N = {0} kN',f(D.n_niv*r.N+D.n_niv*R.pot.pp,0));}
  else if(g==='pp'){a=t('Poutre principale KL1, file {0}',+n+1);b=`${D.b_pp} × ${D.h_pp} mm`;}
  else if(g==='ps'){const j=+n,k=Math.floor(j/D.n_sec);a=j%D.n_sec===0?t('Poutre secondaire L1, file {0}',LET[k]):t('Poutre secondaire L1, entre {0} et {1}',LET[k],LET[k+1]);b=`${D.b_sec} × ${D.h_sec} mm · ${t('espacement {0} m',f((D.irr?m1s(D,Math.min(j,D.ny*D.n_sec-1)):s)/1000,2))}`;}
  else{a=t('Dalle LB1');b=`h = ${D.h_dalle} mm`;}
  const L=checksOf(g),ko=kos(g).length,m=umax(L);
  return`<b>${esc(a)}</b>${esc(b)}<br>${ko?`<span style="color:#ff9b9f">${t('{0} point(s) à revoir',ko)}</span>`:t('Conforme · taux max {0} %',m?f(EV[m.k].u*100,0):'—')}`;}

/* ---------- vue 3D et déformée ---------- */
const sel3D=()=>Z3==='el'?{projet:'noeud',dalle:'dalle',ps:'psT',pp:'ppT',pot:'poT'}[SEL]:Z3;
function free3D(){demiSet(false);if(RO2){RO2.disconnect();RO2=null;}if(V3.c&&V3.c.clearViewOffset)V3.c.clearViewOffset();if(V3.r){if(V3.r.domElement.parentNode)V3.r.domElement.remove();V3.r.clippingPlanes=[];}V3.slot=null;V3.anim=null;}
function start3D(v){if(!ensure3D()){v.innerHTML=`<p style="color:#fff;padding:20px">${t('La vue 3D n’a pas pu démarrer sur cet appareil.')}</p>`;return false;}attach3D(v);if(V3.geoKey!==geoKey())buildStructure();watchCam();return true;}
let LAY=['long','etr','pot','dalle'],CUT=100,VW='iso',PAN=null,SIMO={niveau:'elu',disp:'all',psiq:'0.5'},AMPS=45;
const VUES=[['iso','3/4',[-0.6,0.5,0.75]],['dessus','Dessus',[0,1,0.0002]],['dessous','Dessous',[0,-1,0.0002]],['face','Face',[0,0.1,1]],['cote','Côté',[1,0.1,0]],['isob','3/4 dessous',[-0.6,-0.5,0.75]]];
function setVue(k){let d=(VUES.find(x=>x[0]===k)||[])[2];if(!d||!V3.c)return;if(V3.demi&&/^iso/.test(k)){d=demiDir().toArray();if(k==='isob')d[1]=-.5;}VW=k;const tg=V3.ctl.target;let dist=V3.c.position.distanceTo(tg),dir=new THREE.Vector3(...d);
  if((k==='face'||k==='cote')&&V3.mode==='fer'&&V3.ferGrp&&Z3!=='tout'){const bx=new THREE.Box3();(V3.ferInfo&&V3.ferInfo.segs||[]).forEach(([p,q,o])=>{if(o&&o.el==='dalle'&&Z3!=='dalle')return;bx.expandByPoint(T3(...p));bx.expandByPoint(T3(...q));});if(!bx.isEmpty()){const sz=bx.getSize(new THREE.Vector3()),lx=sz.x>=sz.z,fc=k==='face';
    dir=(fc===lx)?new THREE.Vector3(0,.08,1):new THREE.Vector3(1,.08,0);bx.getCenter(tg);const lh=fc?Math.max(sz.x,sz.z):Math.min(sz.x,sz.z),lv=sz.y,vf=V3.c.fov*Math.PI/360,hf=Math.atan(Math.tan(vf)*V3.c.aspect*(V3.c.view&&V3.c.view.enabled?V3.c.view.width/V3.c.view.fullWidth:1));
    dist=Math.max(lh/2/Math.tan(hf),lv/2/Math.tan(vf),.8)*1.35+(fc?Math.min(sz.x,sz.z):Math.max(sz.x,sz.z))/2;}}
  V3.c.position.copy(dir.normalize().multiplyScalar(dist).add(tg));V3.ctl.update();
  document.querySelectorAll('[data-vw]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vw===k));}
/* coupes dans les deux sens, avec la face coupée pleine (béton) où les aciers apparaissent en section */
let CUTY=100;
function capClear(){if(V3.caps){for(const c of V3.caps){c.cap.parent&&c.cap.parent.remove(c.cap);c.st.forEach(m=>m.parent&&m.parent.remove(m));}}V3.caps=null;}
function capSync(){if(!V3.caps)return;const P=V3.r?V3.r.clippingPlanes:[],m2=V3.mode==='m2'||V3.mode==='m3'||V3.mode==='mx',tr=(V3.mode==='mx'?(XM.tab==='iso'?XM.IS.b3:XM.T.b3):V3.mode==='m3'?(M3.tab==='iso'?M3IS.b3:M3T.b3):m2?(M2.tab==='iso'?M2I.b3:M2T.b3):B3).replace('moitie','transparent')==='transparent'&&V3.mode!=='sim'&&V3.mode!=='part',ctx=m=>m2?m.material.opacity<0.1:m.material===(V3.mats&&V3.mats.ctx);
  if(V3.capBK!==V3.barKey||!V3.capBox){V3.capBK=V3.barKey;const bx=new THREE.Box3();for(const m of V3.mem){if(!m.visible||ctx(m))continue;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();bx.union(m.geometry.boundingBox);}
    if(bx.isEmpty())for(const m of V3.mem){if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();bx.union(m.geometry.boundingBox);}V3.capBox=bx.expandByScalar(0.05);}
  for(const c of V3.caps){const on=P.includes(c.pl);if(on&&V3.c){const tg=V3.ctl?V3.ctl.target[c.ax]:0,dd=V3.ctl?V3.c.position.distanceTo(V3.ctl.target)*0.6:1e9,lo=Math.max(V3.capBox.min[c.ax],tg-dd),hi=Math.min(V3.capBox.max[c.ax],tg+dd),sg=V3.c.position[c.ax]>(lo+hi)/2?1:-1,far=sg>0?lo:hi,near=sg>0?hi:lo,c0=far+(near-far)*c.s/100;
      c.pl.normal.set(c.ax==='x'?-sg:0,0,c.ax==='z'?-sg:0);c.pl.constant=sg*c0;c.cap.position[c.ax]=c0-sg*0.004;}c.cap.visible=on;c.cap.material.opacity=tr?.55:1;c.cap.material.transparent=tr;
    c.st.forEach(m=>{const pm=m.parent&&m.parent.material;m.visible=on&&!!pm&&(!pm.transparent||pm.opacity>=0.15);});}}
function setCut(){if(!V3.r)return;demiCoupe();capClear();const P=[];
  if(CUT<100)P.push(['x',new THREE.Plane(new THREE.Vector3(-1,0,0),0),CUT]);
  if(CUTY<100)P.push(['y',new THREE.Plane(new THREE.Vector3(0,0,-1),0),CUTY]);V3.capBox=null;
  V3.r.clippingPlanes=P.map(p=>p[1]);if(!P.length||!V3.mem||!V3.root)return;
  const S=THREE,big=2*Math.max(V3.X,V3.Y)+20;V3.caps=[];
  P.forEach(([ax,pl,sv],i)=>{const sm=op=>new S.MeshBasicMaterial({side:op==='b'?S.BackSide:S.FrontSide,colorWrite:false,depthWrite:false,depthTest:false,stencilWrite:true,stencilFunc:S.AlwaysStencilFunc,
      stencilFail:op==='b'?S.IncrementWrapStencilOp:S.DecrementWrapStencilOp,stencilZFail:op==='b'?S.IncrementWrapStencilOp:S.DecrementWrapStencilOp,stencilZPass:op==='b'?S.IncrementWrapStencilOp:S.DecrementWrapStencilOp});
    const mb=sm('b'),mf=sm('f'),st=[];
    for(const m of V3.mem){for(const mt of[mb,mf]){const k=new S.Mesh(m.geometry,mt);k.renderOrder=10+i*3;k.raycast=()=>{};m.add(k);st.push(k);}}
    const g=new S.PlaneGeometry(big,big);if(ax==='x')g.rotateY(Math.PI/2);
    const cm=new S.MeshStandardMaterial({color:0xe3cfa2,emissive:0x2a2010,roughness:.9,side:S.DoubleSide,stencilWrite:true,stencilRef:0,stencilFunc:S.NotEqualStencilFunc,stencilFail:S.ReplaceStencilOp,stencilZFail:S.ReplaceStencilOp,stencilZPass:S.ReplaceStencilOp,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
    const cap=new S.Mesh(g,cm);cap.renderOrder=11+i*3;cap.raycast=()=>{};cap.onAfterRender=r=>r.clearStencil();V3.s.add(cap);V3.caps.push({pl,cap,st,ax:ax==='x'?'x':'z',s:sv});});
  capSync();}
const panOpen=()=>false;
const segB=(attr,cur,L)=>`<div class="seg col">${L.map(([k,l])=>`<button data-${attr}="${k}" aria-pressed="${cur===k}">${t(l)}</button>`).join('')}</div>`;
function barre3D(def){return`<div class="ov tl">${def?'<div class="chip" id="phase"></div>':''}<div class="chip" id="hov"></div></div>`;}
function panneau(def,aside){if(!aside&&!panOpen())return'';const vues=`<h4>${t('Vue')}</h4>${segB('vw',VW,VUES.map(([k,l])=>[k,l]))}`,cut=`<h4>${t('Coupe en long (le long de x)')} <b id="vCut">${CUT>=100?t('aucune coupe'):CUT+' %'}</b></h4><input type="range" min="0" max="100" value="${CUT}" data-rg="cut" aria-label="${esc(t('Coupe en long (le long de x)'))}"><h4>${t('Coupe en travers (le long de y)')} <b id="vCutY">${CUTY>=100?t('aucune coupe'):CUTY+' %'}</b></h4><input type="range" min="0" max="100" value="${CUTY}" data-rg="cuty" aria-label="${esc(t('Coupe en travers (le long de y)'))}">`;
  const aff=`<h4>${t('Affichage')}</h4>${segB('bati',BATI?'1':'0',[['0','Cages d’armatures'],['1','Bâti en béton']])}`;
  if(!def&&BATI)return`<div class="pan">${aff}${vues}<h4>${t('Dalle')}</h4>${segB('bd',BDAL,[['transparente','Transparente'],['opaque','Opaque']])}${cut}<button class="tbtn wide" data-tool="reset">${t('Recentrer')}</button></div>`;
  if(!def)return`<div class="pan">${aff}<h4>${t('Élément')}</h4>${segB('z',Z3,[['tout','Plancher entier'],['noeud','Nœud B2'],['dalle','Dalle LB1'],['psT','Toutes les poutres L1'],['ps1','Une poutre L1'],['ppT','Toutes les poutres KL1'],['pp1','Une poutre KL1'],['poT','Tous les poteaux'],['po1_1','Un poteau KZ1']])}
    ${vues}<h4>${t('Béton')}</h4>${segB('b',bet10(B3,sel3D()==='tout'),BET10(sel3D()==='tout'))}
    <h4>${t('Calques')}</h4><div class="chk">${[['long','Barres des poutres'],['etr','Étriers et cadres'],['pot','Barres des poteaux'],['dalle','Aciers de la dalle']].map(([k,l])=>`<label><input type="checkbox" data-ly="${k}"${LAY.includes(k)?' checked':''}>${t(l)}</label>`).join('')}</div>
    ${cut}<button class="tbtn wide" data-tool="reset">${t('Recentrer')}</button></div>`;
  return`<div class="pan"><h4>${t('Partie')}</h4>${segB('part',PART,PARTS)}${['ps','pp','po'].includes(PART)?segB('pn',PN,[['all','Toutes'],['one','Une seule (détail)']]):''}${PART!=='plancher'?segPB():''}${vues}<h4>${t('Charges')}</h4><select data-sel="niveau">${Object.entries(NIV).map(([k,l])=>`<option value="${k}"${SIMO.niveau===k?' selected':''}>${t(l)}</option>`).join('')}</select>
    <h4>${t('Disposition de Q')}</h4><select data-sel="disp">${[['all','Q partout'],['imp','Q travées 1, 3… (cas ②)'],['pair','Q travées 2, 4… (cas ③)'],['12','Q travées 1 et 2 (cas ④)'],['none','Sans Q']].map(([k,l])=>`<option value="${k}"${SIMO.disp===k?' selected':''}>${t(l)}</option>`).join('')}</select>
    <h4>${t('Charge appliquée')} <b id="vLoad">${Math.round(load*100)} %</b></h4><input type="range" min="0" max="100" value="${Math.round(load*100)}" data-rg="load" aria-label="${esc(t('Charge appliquée'))}">
    <h4>${t('Amplification de la déformée')} <b id="vAmp"></b></h4><input type="range" min="0" max="100" value="${AMPS}" data-rg="amp" aria-label="${esc(t('Amplification de la déformée'))}">
    ${cut}<button class="tbtn wide" data-tool="play">▶ ${t(PART==='plancher'?'Construire puis charger':'Voir le processus')}</button></div>`;}
const NIV={elu:'charges de calcul (1,3G + 1,3Q)',car:'charges caractéristiques (G + Q)',g:'charges permanentes G'};
function render3D(){clearPart();clearEff();const v=$('#view');v.className='view dark'+(panOpen()?' pano':'');
  v.innerHTML=barre3D(false)+panneau(false)+`<div class="ov bl">${col9('<div class="leg3" id="leg3"></div>')}</div>`;
  if(start3D(v)){upd3D(true);setCut();}}
function offCam(){const v=$('#view');if(!V3.c||!v||!v.clientHeight)return;const w=v.clientWidth,h=v.clientHeight,pw=(panOpen()&&w>860)?270:0;if(pw){V3.c.aspect=(w+pw)/h;V3.c.setViewOffset(w+pw,h,pw,0,w,h);}else{V3.c.clearViewOffset();V3.c.aspect=w/h;}V3.c.updateProjectionMatrix();}
let RO2=null;function watchCam(){if(RO2)RO2.disconnect();const v=$('#view');if(!v||!window.ResizeObserver)return;RO2=new ResizeObserver(()=>offCam());RO2.observe(v);offCam();}
function fitCam(){const v=$('#view'),a=v.clientWidth/Math.max(1,v.clientHeight);if(a<1.3){const k=Math.pow(1.3/a,.85);V3.c.position.sub(V3.ctl.target).multiplyScalar(k).add(V3.ctl.target);}}
function upd3D(keepVue){if(BATI){batiMode();return;}const k0=V3.barKey,b=ferMode(sel3D(),B3,LAY);if(V3.barKey!==k0){if(sel3D()==='tout')cam10(V3.demi?demiDir():new THREE.Vector3(-.6,.42,.8));else fitCam();if(VW!=='iso'&&keepVue)setVue(VW);else VW='iso';document.querySelectorAll('[data-vw]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.vw===VW));}demiBtn();
  const cnt={};b.segs.forEach(s=>cnt[s[2].c]=(cnt[s[2].c]||0)+1);const ne=b.st.reduce((a,m)=>a+m.count,0);
  const lg=$('#leg3');if(lg)lg.innerHTML=Object.keys(COUL).filter(k=>cnt[k]||(k==='etr'&&ne)).map(k=>`<span><i style="background:${COUL[k]}"></i>${t(NOMC[k])}</span>`).join('');}
function simCalc(){A=analyser(R,R.C,SIMO);const rd=$('#rd');if(rd)rd.innerHTML=[['Dalle',A.wmax],['Poutre KL1',A.wPP],['Poutre L1',A.wPS]].map(([l,w])=>`<div><b>${f(w*1000,1)} mm</b><span>${t(l)}</span></div>`).join('');}
function applyAmp(){V3.amp=Math.max(1,(AMPS/100)**1.5*.12*Math.max(V3.X,V3.Y)/Math.max(A.wmax,1e-6));const e=$('#vAmp');if(e)e.textContent='× '+Math.round(V3.amp);}
const finDef=()=>t('Déformée sous {0}, amplifiée × {1}',t(NIV[SIMO.niveau]),Math.round(V3.amp));
function renderDef(){clearPart();clearEff();const v=$('#view');v.className='view dark'+(panOpen()?' pano':'');
  v.innerHTML=barre3D(true)+panneau(true)+`<div class="simbar">${panOpen()||!FULL?'':`<button data-tool="play">▶ ${t('Construire puis charger')}</button><label>${t('Charge')} <input type="range" min="0" max="100" value="${Math.round(load*100)}" data-rg="load" aria-label="${esc(t('Charge'))}"> <b id="vLoad">${Math.round(load*100)} %</b></label>`}${FULL?'<div class="rd" id="rd"></div>':''}</div>`;
  simCalc();if(!start3D(v))return;
  if(V3.simKey!==JSON.stringify(pose)+geoKey()){if(V3.simGrp)V3.root.remove(V3.simGrp);V3.simGrp=null;V3.simKey=JSON.stringify(pose)+geoKey();}
  simMode();if(V3.simGrp)V3.simGrp.visible=true;cam10(new THREE.Vector3(-.6,.42,.8));if(VW!=='iso')setVue(VW);computeW(A);applyAmp();deform(load,V3.amp);setCut();$('#phase').textContent=finDef();}
function playSim(){if(VIEW!=='def'||!A)return;const t0=performance.now();V3.anim=tm=>{const e=(tm-t0)/1000;const ph=$('#phase');if(!ph){V3.anim=null;return;}
  if(e<6.4){setPhase(e);deform(0,V3.amp);ph.textContent=t('Construction : {0}',t(e<1?'cages des poteaux':e<1.8?'coulage des poteaux':e<2.8?'cages des poutres':e<3.8?'coulage des poutres':e<5?'aciers de la dalle':'coulage de la dalle'));}
  else if(e<9.4){setPhase(99);const l=Math.min(1,(e-6.4)/3)*load;deform(l,V3.amp);ph.textContent=t('Mise en charge : {0} %',Math.round(l*100));}
  else{V3.anim=null;deform(load,V3.amp);ph.textContent=finDef();}};}
let FULL=false;
function setFull(on){FULL=on;PAN=null;document.body.classList.toggle('fs',on);const de=document.documentElement;
  try{if(on&&de.requestFullscreen&&!document.fullscreenElement)de.requestFullscreen().catch(()=>{});else if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});}catch(e){}
  if(XON){xRender();return;}if(typeof M3!=='undefined'&&M3.on){m3Render();return;}if(typeof M2!=='undefined'&&M2.on){m2Render();return;}
  renderHead();renderView();renderInsp();tb3Render();}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&FULL)setFull(false);});
function tools3(e){if(batiTools(e))return;const g=e.target.closest('[data-vw],[data-z],[data-b],[data-tool],[data-part],[data-pb],[data-pn],[data-em],[data-es]');if(!g)return;const d=g.dataset;
  if(d.em){EF.mode=d.em;renderView();renderInsp();save();return;}
  if(d.es){EF.set=d.es;EF.pick=null;renderView();renderInsp();save();return;}
  if(d.pn){PN=d.pn;renderView();renderInsp();save();return;}
  if(d.pb){PB.beton=d.pb;document.querySelectorAll('[data-pb]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.pb===PB.beton));V3.anim=null;partMat();partDeform(load);return;}
  if(d.part){PART=d.part;renderHead();renderView();renderInsp();save();return;}
  if(d.vw){setVue(d.vw);return;}
  if(d.z){Z3=d.z;g.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===g));upd3D(true);return;}
  if(d.b){B3=d.b;if(B3==='moitie')CUT=CUTY=100;g.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===g));V3.barKey=null;upd3D(true);return;}
  if(d.tool==='pan'){PAN=!panOpen();renderView();return;}
  if(d.tool==='full'){setFull(!FULL);return;}
  if(d.tool==='reset'){V3.barKey=null;VW='iso';upd3D(false);return;}
  if(d.tool==='play'){if(V3.mode==='eff')playEff();else if(V3.mode==='part')playPart();else playSim();}}
/* Déformée du plancher : marqueur et état de l’élément choisi suivent la charge */
function sgSync(){if(VIEW!=='def'||PART!=='plancher'||!SGCUR)return;const lc=sgLcur(SGCUR),e=sgEtat(SGCUR,lc);sgMove(lc);const st=$('#sgSt');if(st){st.style.setProperty('--c',SGCOL[e]);st.innerHTML=`<b>${esc(t('À la charge affichée ({0})',sgPct(lc)))}</b> ${esc(t(SGE[e]))}`;}}
function rgIn(e){const r=e.target.dataset.rg;if(!r)return;const v=+e.target.value;const cv=VIEW==='def'&&V3.mode==='part';
  if(VIEW==='eff'){if(r==='load'){load=v/100;document.querySelectorAll('#vLoad').forEach(x=>x.textContent=v+' %');V3.anim=null;if(V3.mode==='eff')efBuild();efPanel();}
    else if(r==='efs'){EF.sc=v;document.querySelectorAll('#vEfs').forEach(x=>x.textContent='× '+f(v/50,1));if(V3.mode==='eff')efApply(load);save();}return;}
  if(r==='cut'){CUT=v;$('#vCut').textContent=v>=100?t('aucune coupe'):v+' %';setCut();}
  if(r==='cuty'){CUTY=v;$('#vCutY').textContent=v>=100?t('aucune coupe'):v+' %';setCut();}
  if(r==='load'){load=v/100;$('#vLoad').textContent=v+' %';if(cv){V3.anim=null;partDeform(load);return;}if(!V3.anim&&A)deform(load,V3.amp);sgSync();}
  if(r==='amp'){AMPS=v;if(cv){V3.anim=null;partAmp();partDeform(load);return;}applyAmp();if(!V3.anim)deform(load,V3.amp);$('#phase').textContent=finDef();}}
function selCh(e){const ly=e.target.dataset.ly,sl=e.target.dataset.sel;
  if(sl==='psiq'){setI('psiq',e.target.value);return;}
  if(sl&&VIEW==='eff'){SIMO[sl]=e.target.value;simCalc();renderView();renderInsp();save();return;}
  if(ly){LAY=[...document.querySelectorAll('[data-ly]:checked')].map(x=>x.dataset.ly);upd3D(true);}
  if(sl){SIMO[sl]=e.target.value;simCalc();if(V3.mode==='part'&&VIEW==='def'){renderPart();renderInsp();save();return;}computeW(A);applyAmp();deform(load,V3.amp);$('#phase').textContent=finDef();if(STEP==='def')renderInsp();}}
$('#view').addEventListener('input',rgIn);$('#view').addEventListener('change',selCh);
function renderView(){free3D();$('#tip').hidden=true;const v=$('#view');if(effW()<=860&&!FULL){const D=R.D;v.style.height=VIEW==='plan'||VIEW==='pf'?Math.round(Math.min(480,Math.max(260,(v.clientWidth||360)*m1Y(D,D.ny)/m1X(D,D.nx)+110)))+'px':'440px';}else v.style.height='';if(VIEW==='plan')renderPlan();else if(VIEW==='pf')renderPf();else if(VIEW==='3d')render3D();else if(VIEW==='eff')renderEff();else if(VIEW==='tab')renderTab();else if(VIEW==='fiche')renderFiche();else if(VIEW==='iso')renderIso();else if(PART!=='plancher')renderPart();else renderDef();document.body.classList.toggle('tabw',VIEW==='tab');insRender();}

/* ---------- inspecteur ---------- */
const lignes=(h,rows)=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th${x[1]?' class="n"':''}>${x[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td${h[i]&&h[i][1]?' class="n"':''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const fact=(l,v,u)=>`<div><span>${l}</span><b>${v}<small>${u||''}</small></b></div>`;
const say=(txt,bad)=>`<div class="say${bad?' bad':''}">${ic(bad?'warn':'idea')}<div>${txt}</div></div>`;
const num=(k,lab,u,a,b)=>`<label>${lab}<input type="number" inputmode="decimal" data-i="${k}"${uAttr(u,I[k],a,b,a!==undefined?1:'any')}>${u?`<span>${uLab(u)}</span>`:''}</label>`;
const pctTxt=e=>Number.isFinite(e.u)?f(e.u*100,0)+' %':(e.v.ok?'OK':t('NON'));
function rowH(c,g){const e=EV[c.k],pr=nrm(pose[c.k])!==nrm(c.prop);
  return`<div class="ck${e.v.ok?'':' bad'}${FOC[g]===c.k?' foc':''}" data-ck="${esc(c.k)}"><div class="l1"><b>${esc(nomK(c))}</b><span class="e">${effort(c)}</span></div>
  <div class="l2"><input data-k="${esc(c.k)}" value="${esc(pose[c.k]||'')}" aria-label="${esc(t('Armatures posées')+' · '+nomK(c))}" spellcheck="false" autocomplete="off"><div class="bar${e.v.ok?'':' ko'}"><i style="width:${Number.isFinite(e.u)?Math.min(1,e.u)*100:100}%"></i></div><span class="pc ${e.v.ok?'ok':'ko'}">${pctTxt(e)}</span></div>
  <div class="l3">${l3(c,e,pr)}</div></div>`;}
function l3(c,e,pr){return`<span>${requis(c,e.v)}${obtenu(c,e.v)?' · '+t('obtenu {0}',obtenu(c,e.v)):''}</span>${!e.v.ok&&e.v.msg?`<span class="ko">${esc(tx(e.v.msg))}</span>`:''}${pr?`<span>· ${t('proposé : {0}',esc(tx(c.prop)))}</span><button data-use="${esc(c.k)}">${t('Poser')}</button>`:''}`;}
function updRow(k){const el=document.querySelector(`.ck[data-ck="${CSS.escape(k)}"]`);if(!el)return;const e=EV[k],c=e.c;
  el.classList.toggle('bad',!e.v.ok);const b=el.querySelector('.bar');b.classList.toggle('ko',!e.v.ok);b.firstChild.style.width=(Number.isFinite(e.u)?Math.min(1,e.u)*100:100)+'%';
  const p=el.querySelector('.pc');p.textContent=pctTxt(e);p.className='pc '+(e.v.ok?'ok':'ko');el.querySelector('.l3').innerHTML=l3(c,e,nrm(pose[k])!==nrm(c.prop));}
function conseil(g){const L=checksOf(g),ko=L.filter(c=>!EV[c.k].v.ok),m=umax(L),rp=R.pre.filter(p=>PRE[g]&&PRE[g].test(p.lab)&&!p.ok);let s='';
  const dur=ko.filter(c=>!verifier2(c,c.prop,R,Object.assign({},pose,Object.fromEntries(L.map(x=>[x.k,x.prop])))).ok);
  if(dur.length)s=say(t('La section est trop petite pour {0} : même les armatures proposées ne passent pas. Augmentez b ou h.',dur.map(c=>'<b>'+esc(nomK(c))+'</b>').join(', ')),true);
  else if(ko.length)s=say(t('{0} vérification(s) à revoir : {1}. « Proposer des armatures conformes » les corrige en un clic.',ko.length,ko.map(c=>'<b>'+esc(nomK(c))+'</b>').join(', ')),true);
  else s=say(m?t('Tout est conforme. La section la plus sollicitée est « {0} » : {1} % de sa capacité.',esc(nomK(m)),f(EV[m.k].u*100,0)):t('Tout est conforme.'));
  return s+rp.map(p=>say(t('Règle de prédimensionnement à revoir : {0} ({1}).',esc(tx(p.lab)),esc(tx(p.txt))),true)).join('');}
const pillEl=g=>{const ko=kos(g).length;return`<span class="pill ${ko?'ko':'ok'}" id="ipill">${ko?t('{0} à revoir',ko):t('Conforme')}</span>`;};
function detail(g){const D=R.D;
  if(g==='dalle'){const d=R.dalle;return`<p class="mut">αs = M / (α1 fc b h0²) ; ξ = 1 − √(1 − 2αs) ; As = α1 fc b ξ h0 / fy ; h0 = ${d.h0} mm ; b = 1 000 mm.</p>`+
    lignes([[t('Section')],[t('Bande')],['αm'],['M',1],['ξ',1],['As',1]],d.rows.map(r=>[r.section,t(r.bande),frac(r.coef),f(r.M,2),f(r.xi,3),f(r.As_ret,0)]))+`<p class="mut">${t('Armatures de répartition : Φ8@200 en partie inférieure, Φ8@250 sous les chapeaux (≥ 15 % de As et ≥ 0,15 % bh).')}</p>`;}
  if(g==='ps'){const s=R.sec,c=s.comp;return lignes([[t('Section')],['αm'],['M',1],['b',1],['h0',1],['ξ',1],['As',1]],s.rows.map(r=>[r.section,frac(r.coef),f(r.M,1),f(r.b,0),f(r.h0,0),f(r.xi,3),f(r.As_ret,0)]))+
    lignes([[t('Appui')],['V (kN)',1],[dc('0,7ftbh0'),1],[t('Asv/s requis'),1]],s.shear.map(e=>[tx(e.nom),f(e.V,1),f(e.Vc,1),e.asv?f(e.asv,3):t('constructif')]))+
    (c?`<p class="mut">${t('Avec h0 = {0} mm, ξ = {1} dépasse 0,35. On prolonge 2Φ{2} inférieurs dans l’appui (As′ = {3} mm²) : Mu1 = {4} kN·m, ξ = {5}',c.h0,f(c.xi0,3),c.d,f(c.Asp,0),f(c.Mu1,1),f(c.xi,4)).replace(/0[,.]35/,R.D.ela?'ξb':'$&')}.</p>`:'');}
  if(g==='pp'){const p=R.pp;return lignes([[t('Grandeur')],[t('Combinaison')],[t('Valeur'),1]],[['M1 max',p.E.M1max],['MB min',p.E.MBmin],['M2 max',p.E.M2max],['M2 min',p.E.M2min],['VA max',p.E.VAmax],[t('VB gauche'),p.E.VBgmin],[t('VB droite'),p.E.VBdmax]].filter(x=>x[1]).map(([l,v])=>[l,v[1],f(v[0],1)]))+(R.D.irr?`<p class="mut stx">${t('Trame libre : moments en travée avec la portée de la travée, moments sur appui avec la moyenne des deux portées voisines (écart ≤ 10 %). Le calcul exact à travées inégales est fait aussi : on garde le plus défavorable.')}</p>`:'')+
    lignes([[t('Section')],['M',1],['b',1],['h0',1],['ξ',1],['As',1]],p.rows.map(r=>[tx(r.section),f(r.M,1),f(r.b,0),r.h0,f(r.xi,3),f(r.As_ret,0)]))+`<p class="mut">${t('Suspension')} : F = ${f(p.F,1)} kN, α = ${p.al}°, As ≥ ${f(p.Asb,0)} mm².</p>`;}
  const Pt=R.pot,TY={coin:'coin',rive:'rive','intérieur':'intérieur'};return lignes([[t('Type')],[t('Nombre'),1],[t('N de calcul (kN)'),1]],Pt.rows.map(r=>[t(TY[r.t]),r.nb,f(r.N,0)]))+`<p class="mut">Nu = ${dc('0,9 φ (fc A + fy′ As′)')} ; l0 = ${f(Pt.l0,0)} mm ; ρmin = ${f(Pt.rmin*100,2)} %.</p>`;}
const CH=[['Trame',[['Lx','Portée des poutres secondaires','mm'],['nx','Travées de poutre secondaire','',3,8],['Ly','Portée des poutres principales','mm'],['ny','Travées de poutre principale','',2,5],['n_sec','Intervalles de PS par travée de PP','',2,4],['H','Hauteur d’étage','m']]],
  ['Charges',[['q_k','Charge d’exploitation qk','kN/m²'],['e_revet','Revêtement granito','mm'],['e_enduit','Enduit en sous-face','mm']]],
  ['Matériaux',[['beton','Béton',BETON],['acier','Aciers longitudinaux',ACIER],['acier_dalle','Aciers de la dalle',ACIER],['acier_etr','Étriers et cadres',ACIER],['l_com','Longueur des barres du commerce',{9:'9 m',12:'12 m'}]]],
  ['Durabilité et service',[['env','Classe d’environnement (GB 50010 tableau 3.5.2)',ENVOPT],['psiq','ψq, coefficient quasi permanent de Q (GB 50009)',PSIOPT]]]];
const CHA=[['gamma_ba','Poids volumique béton armé','kN/m³'],['gamma_mortier','Poids volumique revêtement','kN/m³'],['gamma_enduit','Poids volumique enduit','kN/m³'],['gG','Coefficient γG',''],['gQ','Coefficient γQ',''],['rives','Rive de la dalle',{monolithe:'Coulée avec la poutre',mur:'Appui sur mur'}]];
const fld=([k,lab,u,a,b])=>`<label for="i_${k}">${t(lab)}${typeof u==='string'&&u?` (${uLab(u)})`:''}</label>`+(u&&typeof u==='object'?`<select id="i_${k}" data-i="${k}">${Object.keys(u).map(v=>`<option value="${v}"${String(I[k])===v?' selected':''}>${typeof u[v]==='string'?esc(t(u[v])):v}</option>`).join('')}</select>`
  :`<input id="i_${k}" data-i="${k}" type="number" inputmode="decimal"${uAttr(typeof u==='string'?u:'',I[k],a,b,a!==undefined?1:'any')}>`)+alHTML(k);
/* trame libre : portées travée par travée (texte, unité choisie, stockage en mm) */
const m1Lst=d=>{const D=R.D,a=d==='x'?D.lx:D.ly,k=d==='x'?'Lxs':'Lys',eg=a.every(v=>v===a[0]);return`<label class="fll" for="i_${k}">${t(d==='x'?'Portées des poutres secondaires, travée par travée':'Portées des poutres principales, travée par travée')} (${uLab('mm')})</label><input class="fll" id="i_${k}" data-il="${k}" type="text" inputmode="decimal" spellcheck="false" autocomplete="off" value="${eg?'':esc(uLstD(a))}" placeholder="${esc(uLstD(a))}">`+alHTML(k);};
/* ---------- prédimensionnement lié à la portée ---------- */
function predimHTML(gs){const v=predimVals(I),f0=x=>f(x,0),inp=k=>k==='hmin_dalle'?`<input class="pdk" type="number" inputmode="decimal" data-i="${k}"${uAttr('mm',I[k],PDK[k][0],PDK[k][1],PDK[k][2])}> ${uLab('mm')}`:`<input class="pdk" type="number" inputmode="decimal" data-i="${k}" value="${esc(I[k])}" step="${PDK[k][2]}" min="${PDK[k][0]}" max="${PDK[k][1]}">`;
  const s=I.Ly/I.n_sec,rows={
    dalle:[[t('Dalle LB1')+' · h',t('règle : h ≥ l/30 et ≥ 80 mm'),`h ≥ l/30 ${t('et')} h ≥ ${inp('hmin_dalle')}`,`l = ${f0(s)} ; ${f0(s)} / 30 = ${f(s/30,1)}`,'h_dalle',v.h_dalle]],
    ps:[[t('Poutre L1')+' · h',t('courant : L/18 ~ L/12'),`h = L / ${inp('k_sec')}`,`${f0(I.Lx)} / ${I.k_sec} = ${f(I.Lx/I.k_sec,0)}`,'h_sec',v.h_sec],
        [t('Poutre L1')+' · b',t('courant : h/3 ~ h/2'),`b = h / ${inp('rb_sec')}`,`${f0(v.h_sec)} / ${f(I.rb_sec,1)} = ${f(v.h_sec/I.rb_sec,0)}`,'b_sec',v.b_sec]],
    pp:[[t('Poutre KL1')+' · h',t('courant : L/14 ~ L/10'),`h = L / ${inp('k_pp')}`,`${f0(I.Ly)} / ${I.k_pp} = ${f(I.Ly/I.k_pp,0)}`,'h_pp',v.h_pp],
        [t('Poutre KL1')+' · b',t('courant : h/3 ~ h/2'),`b = h / ${inp('rb_pp')}`,`${f0(v.h_pp)} / ${f(I.rb_pp,1)} = ${f(v.h_pp/I.rb_pp,0)}`,'b_pp',v.b_pp]]};
  return`<div class="pdt">${gs.map(g=>{const L=lie(I,g);return`<div class="pdg ${L?'li':'im'}"><div class="pdh"><span>${L?'🔗 '+t('Liée à la portée'):t('Imposée')}</span>${L?'':`<button data-a="relier" data-g="${g}">${t('Relier à la portée')}</button>`}</div>`+
    rows[g].map(([n,c,fo,ca,k,val])=>`<div class="pdr"><div><b>${n}</b><small>${c}</small></div><div><span class="fo">${fo}</span><span class="ca">${ca}</span></div><em>${t('arrondi')} → ${f0(val)} mm · ${t('retenu')} <input class="pdk pdv${I[k]!==val?' df':''}" type="number" inputmode="decimal" data-i="${k}"${uAttr('mm',I[k],undefined,undefined,10)}> ${uLab('mm')}</em></div>`).join('')+'</div>';}).join('')}</div>
  <p class="mut stx">${t('Les sections suivent la portée : change Lx, Ly ou le nombre d’intervalles, et h puis b se recalculent (arrondis au multiple de 50 mm supérieur, 10 mm pour la dalle). Si tu tapes h ou b toi-même, la section devient imposée.')}</p>`;}
function inspProjet(){ALS=alertesSaisie();AL6=new Set();const D=R.D,s=D.Ly/D.n_sec,n=C.length,ko=kos(),m=umax(C),mt=metreCalc(R,pose),rok=R.pre.every(p=>p.ok),grp=h=>CH.find(x=>x[0]===h)[1];
  const msg=ko.length?say(t('{0} vérification(s) à revoir sur {1}. Elles sont marquées en rouge sur le plan : cliquez-les pour les corriger.',ko.length,n),true)
    :say(t('Le plancher est conforme : {0} vérifications sur {0}. Section la plus sollicitée : {1}, {2} ({3} %).',n,esc(t(NOMEL[grpOf(m)])),esc(nomK(m)),f(EV[m.k].u*100,0)));
  return`<div class="ih"><div><h1>${t('Données du projet')}</h1><p class="sub">${t('Chaque modification relance tout le calcul.')}</p></div>${rok?`<span class="pill ok">${t('Règles respectées')}</span>`:`<span class="pill wn">${t('Règles à revoir')}</span>`}</div>
  ${pnav([['geo','Géométrie'],['chg','Charges'],['mat','Matériaux'],['pre','Prédimensionnement'],['res','Synthèse du projet']])}${chgHTML()}
  ${sect(1,'geo','Géométrie',`<p class="sent">${t('Plancher de <b>{0} × {1} m</b> : {2} travées de {3} m dans un sens, {4} travées de {5} m dans l’autre. La dalle de {6} mm porte sur des poutres secondaires espacées de {7} m, elles-mêmes portées par les poutres principales et les poteaux.',f(m1X(D,D.nx)/1000,1),f(m1Y(D,D.ny)/1000,1),D.nx,f(D.Lx/1000,1),D.ny,f(D.Ly/1000,1),D.h_dalle,f(s/1000,2))}</p>${D.irr?`<p class="mut stx">${t('Trame libre : portées des L1 {0} m ; portées des KL1 {1} m. Chaque groupe de travées (rive, intermédiaire) est calculé avec sa plus grande portée : il faut un écart d’au plus 10 % entre portées voisines.',D.lx.map(v=>f(v/1000,2)).join(' · '),D.ly.map(v=>f(v/1000,2)).join(' · '))}</p>`:''}
  <div class="hzn"><b>${t('Mention spéciale : charges verticales seulement.')}</b> ${t('Le logiciel dimensionne le plancher sous G et Q. Les actions horizontales (vent, séisme) sont gardées de côté pour une étape suivante : elles toucheraient tout le projet (portique, poteaux, combinaisons), on ne les mélange pas.')}</div>
  <h3>${t('Trame')}</h3><div class="fl">${grp('Trame').map(fld).join('')}${m1Lst('x')}${m1Lst('y')}</div><p class="mut stx">${t('Trame libre : tape la portée de chaque travée, séparées par des espaces (par exemple 7200 7500 7500 7500 7200). Une seule valeur, ou un champ vide : toutes les travées sont égales. Au plus 10 % d’écart entre portées voisines.')}</p>`)}
  ${sect(2,'chg','Charges',`<div class="fl">${grp('Charges').map(fld).join('')}</div>${chpHTML()}${chainHTML(true)}`)}
  ${sect(3,'mat','Matériaux',`<div class="fl">${grp('Matériaux').map(fld).join('')}</div><h3>${t('Durabilité et service')}</h3><div class="fl">${grp('Durabilité et service').map(fld).join('')}</div><p class="mut stx">${envTxt(D)}</p><details><summary>${t('Hypothèses avancées')}</summary><div class="fl" style="margin-bottom:12px">${CHA.map(fld).join('')}</div></details>`)}
  ${sect(4,'pre','Prédimensionnement',predimHTML(['dalle','ps','pp'])+`<h3>${t('Règles de conception')}</h3><div class="chips">${R.pre.map(p=>`<span class="${p.ok?'':'wn'}">${p.ok?'✓':'!'} ${esc(tx(p.lab))} · ${esc(tx(p.txt))}</span>`).join('')}</div>`)}
  ${sect(5,'res','Synthèse du projet',`${msg}${ko.length?`<div class="pbl">${ko.map(e=>`<button data-bopen="${esc(e.c.k)}"><span>${esc(t(NOMEL[grpOf(e.c)]))}</span><b>${esc(nomK(e.c))}</b><i>${t('Voir la fiche et les solutions')} →</i></button>`).join('')}</div><div class="acts" style="margin:4px 0 0"><button data-a="tout">${t('Proposer des armatures conformes partout')}</button></div>`:''}<div class="facts">${fact(t('Acier posé'),f(mt.tot/1000,2),'t')}${fact(t('Ratio'),f(mt.ratio,1),'kg/m²')}${fact(t('Béton'),f(volumeBeton(R).tot,1),'m³')}</div>
  ${(()=>{const w=xcWarn();return w.length?say(t('Contrôle par le portique 3D : {0} section(s) à expliquer ({1}). Détail dans la section 4 de la L1 et de la KL1.',w.length,w.map(x=>(x.g==='ps'?'L1':'KL1')+' · '+esc(tx(x.sec))).join(', ')),true):'';})()}
  ${same()?`<details><summary>${t('Contrôle avec la note de calcul')}</summary>${lignes([[t('Grandeur')],[t('Logiciel'),1],[t('Note'),1],[t('Écart'),1]],comparaison(R).map(([l,a,b])=>{const e=Math.abs(a-b)/Math.abs(b)*100;return[esc(tx(l)),f(a,2),f(b,2),`<span class="${e<0.1?'ok':'wn'}">${f(Math.round(e*100)/100||0,2)} %</span>`];}))}</details>`:''}
  ${varHTML()}
  <h3>${t('Journal de tes choix')}</h3>${jrHTML()}
  <div class="acts" style="margin-top:16px"><button data-a="note0">${t('Revenir aux données et armatures de la note')}</button></div>`)}`;}
function renderInsp(){setTimeout(il11,0);const el=$('#insp');el.innerHTML=(STEP==='bilan'?m1Res():STEP==='tab'?inspTab():STEP==='fiche'?inspFiche():STEP==='iso'?inspIso():STEP==='pf'?inspPf():STEP==='3d'?m1Insp3D():STEP==='eff'?inspEff():STEP==='def'?inspDef():SEL==='projet'?m1Donnees():m1Etape(SEL))+navHTML();cut6(el);drawPbCoupes(el);
  el.querySelectorAll('svg[data-d]').forEach(s=>{const fn=DRAW[s.dataset.d];if(fn)s.innerHTML=fn(s.clientWidth||360,s);});drawCoupe();corUpd();if(STEP==='def'){const e=$('#vAmp');if(e)e.textContent='× '+Math.round(V3.mode==='part'?P3.amp:V3.amp||1);}}
function corRef(){const fw=$('#fichew');if(fw)fw.innerHTML=ficheHTML();const w=$('#corw');if(w){w.innerHTML=corHTML();corUpd();}}
function drawCoupe(){const s=$('#cp');if(!s||SEL==='projet')return;const k=FOC[SEL];s.innerHTML=coupeSVG(s.clientWidth||360,k,290,true);const h=$('#cph');if(h)h.textContent=`${t('Coupe')} · ${nomK(EV[k].c)}`;}
function renderAll(){if(XON&&!HOMEV){xRender();save();return;}if(M3.on&&!HOMEV){m3Render();save();return;}if(M2.on&&!HOMEV){m2Render();save();return;}if(!HOMEV)modNote(1);renderHead();renderCards();renderView();renderInsp();save();tb3Render();if(HOMEV)homeRender();}
function select(g,n){if(g==='ps'&&n!=null)REP.ps=+n;if(g==='pp'&&n!=null)REP.pp=+n;HOV=null;const st=g==='projet'?'donnees':g;if(st!==STEP){goStep(st);return;}
  renderCards();if(VIEW==='plan')renderPlan();else if(VIEW==='3d'&&Z3==='el')upd3D();renderInsp();save();}

/* ---------- interactions ---------- */
function setI(k,v){if(typeof DEF[k]==='number'){v=parseFloat(String(v).replace(',','.'));if(!(v>0||(k==='psiq'&&v===0)))return false;const g=[...CH.flatMap(x=>x[1]),...CHA].find(x=>x[0]===k)||(k==='n_niv'?[k,'','',1,30]:null);if(g&&g[3]!==undefined)v=Math.round(Math.min(g[4],Math.max(g[3],v)));const r=PDK[k];if(r)v=Math.round(Math.min(r[1],Math.max(r[0],v))/r[2])*r[2];v=+v.toFixed(3);}
  if(I[k]===v)return false;const old=snap();pushHist(old);const K0=cles(),A0=alertesSaisie();I[k]=v;m1LstSync(k);
  const gd=Object.keys(PREDIM).find(g=>PREDIM[g].includes(k));if(gd)I.lk=Object.assign({},I.lk,{[gd]:false});const gk={k_sec:'ps',rb_sec:'ps',k_pp:'pp',rb_pp:'pp',hmin_dalle:'dalle'}[k];if(gk)I.lk=Object.assign({},I.lk,{[gk]:true});predim(I);
  try{recompute();}catch(e){HIST.pop();const o=JSON.parse(old);I=o.I;pose=o.pose;recompute();toast(t('Calcul impossible avec ces données')+' : '+e.message);}
  diffCles(K0,cles(),nomI(k));renderAll();{const A1=alertesSaisie(),m=(A1[k]||[]).find(x=>!(A0[k]||[]).includes(x))||Object.values(A1).flat().find(x=>!Object.values(A0).flat().includes(x));if(m)toast(t('Attention : {0}',m));}return true;}
/* trame libre : Lx ou Ly tapé = toutes les travées égales ; nx ou ny changé = liste raccourcie ou prolongée */
function m1LstSync(k){for(const[n,L,l]of[['nx','Lx','Lxs'],['ny','Ly','Lys']]){if(k===L)delete I[l];if(k===n&&Array.isArray(I[l])){const a=I[l].slice(0,I[n]);while(a.length<I[n])a.push(a[a.length-1]||I[L]);if(a.every(x=>x===a[0])){I[L]=a[0];delete I[l];}else{I[l]=a;I[L]=Math.max(...a);}}}}
/* saisie d'une liste de portées (texte ou tableau en mm) */
function setL(k,txt){const x=k==='Lxs',nk=x?'nx':'ny',Lk=x?'Lx':'Ly',g=CH[0][1].find(z=>z[0]===nk),v=(Array.isArray(txt)?txt:uLst(txt)).map(z=>Math.round(z));
  if(v.some(z=>!(z>0))){toast(t('Valeur invalide'));renderInsp();return false;}
  if(v.length>1&&(v.length<g[3]||v.length>g[4])){toast(t('Il faut entre {0} et {1} travées.',g[3],g[4]));renderInsp();return false;}
  const nv={};if(!v.length)nv[k]=undefined;else if(v.length===1||v.every(z=>z===v[0])){nv[Lk]=v[0];nv[k]=undefined;if(v.length>1)nv[nk]=v.length;}else{nv[k]=v;nv[Lk]=Math.max(...v);nv[nk]=v.length;}
  if(Object.keys(nv).every(q=>JSON.stringify(nv[q])===JSON.stringify(I[q])))return false;
  const old=snap();pushHist(old);const K0=cles(),A0=alertesSaisie();for(const q in nv){if(nv[q]===undefined)delete I[q];else I[q]=nv[q];}predim(I);
  try{recompute();}catch(e){HIST.pop();const o=JSON.parse(old);I=o.I;pose=o.pose;recompute();toast(t('Calcul impossible avec ces données')+' : '+e.message);}
  diffCles(K0,cles(),nomI(k));renderAll();{const A1=alertesSaisie(),m=(A1[k]||[]).find(z=>!(A0[k]||[]).includes(z))||Object.values(A1).flat().find(z=>!Object.values(A0).flat().includes(z));if(m)toast(t('Attention : {0}',m));}return true;}
function setAs(k,v){const old=snap();pushHist(old);const K0=cles(),o=Object.assign({},I.asOv||{});if(v==='auto')delete o[k];else o[k]=+v;I.asOv=o;
  try{recompute();}catch(e){HIST.pop();const q=JSON.parse(old);I=q.I;pose=q.pose;recompute();toast(t('Calcul impossible avec ces données')+' : '+e.message);}
  FOC[grpOf({k})]=k;diffCles(K0,cles(),'as · '+nomK(EV[k].c));renderAll();const fw=$('#fichew');if(fw)fw.scrollIntoView({block:'start'});}
function nomI(k){const g=[...CH.flatMap(x=>x[1]),...CHA].find(x=>x[0]===k);return g?t(g[1]):{b_sec:'b (L1)',h_sec:'h (L1)',b_pp:'b (KL1)',h_pp:'h (KL1)',h_dalle:t('Épaisseur')+' (LB1)',Lxs:t('Portées des poutres secondaires, travée par travée'),Lys:t('Portées des poutres principales, travée par travée'),poteau:t('Côté')+' (KZ1)',n_niv:t('Niveaux portés'),arrKL1:t('Arrêts des chapeaux de la KL1'),l0c:'l0',k_sec:'L/h (L1)',rb_sec:'h/b (L1)',k_pp:'L/h (KL1)',rb_pp:'h/b (KL1)',hmin_dalle:t('Épaisseur minimale')+' (LB1)'}[k]||k;}
$('.top .tools').onclick=e=>{const b=e.target.closest('[data-lg]');if(!b)return;LANG=b.dataset.lg;phC.clear();memT.clear();renderAll();};
$('#undo').onclick=()=>{if(XON){xUndo();return;}if(M3.on){m3Undo();return;}if(typeof M2!=='undefined'&&M2.on){m2Undo();return;}if(!HIST.length)return;FUT.push(snap());restore(HIST.pop());toast(t('Modification annulée'));};
$('#redo').onclick=()=>{if(XON){xRedo();return;}if(M3.on){m3Redo();return;}if(typeof M2!=='undefined'&&M2.on){m2Redo();return;}if(!FUT.length)return;HIST.push(snap());restore(FUT.pop());};
$('#steps').onclick=e=>{const ph=e.target.closest('[data-ph]');if(ph){goPhase(+ph.dataset.ph);return;}const b=e.target.closest('[data-step]');if(b){goStep(b.dataset.step);return;}const n=e.target.closest('[data-sn]');if(n){const s=STEPS[stepIdx(STEP)+(+n.dataset.sn)];if(s)goStep(s[0]);}};
$('#views').onclick=e=>{const b=e.target.closest('[data-step]');if(b)goStep(b.dataset.step);};
$('#tp3').addEventListener('click',e=>{if(M2.on||M3.on||XON)return;if(STEP==='iso'?isoClick(e):tools3(e)||true)tb3Render();});$('#tp3').addEventListener('input',e=>{if(!M2.on&&!M3.on&&!XON)rgIn(e);});$('#tp3').addEventListener('change',e=>{if(!M2.on&&!M3.on&&!XON)selCh(e);});
$('#fsb').onclick=()=>setFull(!FULL);
$('#cards').onclick=e=>{const b=e.target.closest('[data-g]');if(b)select(b.dataset.g);};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.target.closest('input,select')){const k=e.key.toLowerCase();if(k==='z'&&!e.shiftKey){e.preventDefault();$('#undo').click();}else if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();$('#redo').click();}}
  if(e.key==='Escape'&&PBPOP){pbPopClose();return;}
  if(e.key==='Escape'&&INS&&!FULL){insClose();return;}
  if(e.key==='Escape'&&FULL){setFull(false);return;}
});
/* plan : clic, survol, cotes */
$('#view').addEventListener('click',e=>{if(M2.on||M3.on||XON)return;if(VIEW==='pf'){pfClick(e);return;}if(VIEW==='tab'){tabClick(e);return;}if(VIEW==='iso'){isoClick(e);return;}if(VIEW!=='plan'){tools3(e);return;}
  if(VIEW!=='plan')return;const ed=e.target.closest('text.ed');if(ed){editDim(ed);return;}
  const mk=e.target.closest('.mk.bad');if(mk){pbPop(mk.dataset.k,e.clientX,e.clientY);return;}pbPopClose();
  const g=e.target.closest('.e');if(!g){insClose();return;}const n=e.target.closest('[data-n]');if(g.dataset.el==='pot'&&n)REP.pot=n.dataset.n.split('_').map(Number);INS={g:g.dataset.el,n:n?n.dataset.n:''};select(g.dataset.el,n&&g.dataset.el!=='pot'?n.dataset.n:null);});
$('#view').addEventListener('pointermove',e=>{if(VIEW==='pf')return;const tip=$('#tip');if(VIEW!=='plan'||e.pointerType==='touch'){tip.hidden=true;return;}const g=e.target.closest('.e');
  if(!g||e.target.closest('text')){tip.hidden=true;return;}const n=e.target.closest('[data-n]');tip.innerHTML=tipHTML(g.dataset.el,n?n.dataset.n:'');tip.hidden=false;
  const zz=zmV(),cx=e.clientX/zz,cy=e.clientY/zz,x=Math.min(effW()-tip.offsetWidth-8,cx+14),y=cy+18+tip.offsetHeight>effH()?cy-tip.offsetHeight-12:cy+18;tip.style.left=x+'px';tip.style.top=y+'px';});
$('#view').addEventListener('pointerleave',()=>{$('#tip').hidden=true;});
function editDim(el){const k=el.dataset.edit,v=$('#view'),r=el.getBoundingClientRect(),b=v.getBoundingClientRect(),inp=document.createElement('input'),D=R.D,ix=el.dataset.ix!=null&&D.irr&&k!=='n_sec'?+el.dataset.ix:null,arr=ix==null?null:(k==='Lx'?D.lx:D.ly).slice();
  inp.className='dimin';inp.type='number';inp.inputMode='decimal';inp.value=k==='n_sec'?I[k]:uDisp(arr?arr[ix]:I[k],'mm');if(k!=='n_sec')inp.dataset.ub='mm';inp.setAttribute('aria-label',t({Lx:'Portée des poutres secondaires',Ly:'Portée des poutres principales',n_sec:'Intervalles de PS par travée de PP'}[k]));
  if(k==='n_sec'){inp.min=2;inp.max=4;inp.step=1;}
  {const q=zmV();inp.style.left=Math.max(4,Math.min(b.width/q-90,(r.left-b.left+r.width/2)/q-43))+'px';inp.style.top=((r.top-b.top+r.height/2)/q-16)+'px';}v.appendChild(inp);inp.focus();inp.select();let done=false;
  const fin=ok=>{if(done)return;done=true;const val=uIn(inp);inp.remove();if(arr){if(ok&&val>0){arr[ix]=+val;if(setL(k+'s',arr))return;}renderPlan();return;}if(ok&&!setI(k,val))renderPlan();};
  inp.onkeydown=e=>{if(e.key==='Enter')fin(true);if(e.key==='Escape')fin(false);};inp.onblur=()=>fin(true);}
/* inspecteur : armatures et données */
let pend=null;
$('#insp').addEventListener('focusin',e=>{if(e.target.dataset.k){pend=snap();const k=e.target.dataset.k;if(FOC[SEL]!==k){FOC[SEL]=k;document.querySelectorAll('.ck').forEach(x=>x.classList.toggle('foc',x.dataset.ck===k));drawCoupe();corRef();markers();}}});
$('#insp').addEventListener('input',e=>{if(e.target.dataset.rg){rgIn(e);return;}const ci=e.target.dataset.cor;if(ci){const kk=corK();const m=MINE[kk]||(MINE[kk]={});const v=pNum(e.target.value);if(v==null)delete m[ci];else m[ci]=v;corUpd();save();return;}const k=e.target.dataset.k;if(!k||!EV[k])return;const el=e.target,v=el.value.replace(/phi|fi/gi,'Φ');if(v!==el.value){const q=el.selectionStart-(el.value.length-v.length);el.value=v;el.setSelectionRange(q,q);}pose[k]=v;evalOne(EV[k].c);if(k==='pot:L'&&EV['pot:T']){evalOne(EV['pot:T'].c);updRow('pot:T');}if(/^ps:[^V]/.test(k)&&k!=='ps:mont'&&EV['ps:mont']){evalOne(EV['ps:mont'].c);updRow('ps:mont');}
  updRow(k);ficheRef();renderHead();renderCards();if(VIEW==='plan')renderPlan();drawCoupe();$('#ipill').outerHTML=pillEl(SEL);$('#isay').innerHTML=conseil(SEL);const pf=$('#insp .pf');if(pf)pf.textContent=pfBloc(SEL).join('\n');save();});
$('#insp').addEventListener('change',e=>{if(M2.on||M3.on||XON)return;if(e.target.dataset.ly||e.target.dataset.sel){selCh(e);return;}if(e.target.dataset.as){setAs(e.target.dataset.as,e.target.value);return;}if(e.target.dataset.k){if(pend&&pend!==snap()){pushHist(pend);renderHead();if(VIEW==='plan')renderPlan();else renderView();}pend=null;return;}
  if(e.target.dataset.exo){exoSet(e.target);return;}
  if(e.target.dataset.il){setL(e.target.dataset.il,e.target.value);return;}
  if(e.target.dataset.jn!=null){const J=I.jr||[],j=J[+e.target.dataset.jn];if(j){j.m=e.target.value;save();}return;}
  const k=e.target.dataset.i;if(!k)return;if(!setI(k,uIn(e.target)))e.target.value=e.target.dataset.ub?uDisp(I[k],e.target.dataset.ub):I[k];else{const n=document.querySelector(`#insp [data-i="${k}"]`);if(n)n.focus();}});
$('#insp').addEventListener('click',e=>{if(M2.on||M3.on||XON)return;if(m1Click(e))return;const sgp=e.target.closest('[data-sgp]');if(sgp){SGP=sgp.dataset.sgp;renderInsp();save();return;}if(STEP==='3d'&&batiTools(e))return;if(STEP==='iso'&&isoClick(e))return;if(STEP==='tab'&&tabClick(e))return;if(STEP==='fiche'&&ficheClick(e))return;const ev=e.target.closest('[data-envc]');if(ev){envCasSet(ev.dataset.envc);return;}const og=e.target.closest('[data-ori]');if(og){const k=og.dataset.ori,g=k.split(':')[0];goCheck(g,k);return;}const stp=e.target.closest('[data-step]');if(stp){if(stp.dataset.efset){EF.set=stp.dataset.efset;EF.pick=null;if(EF.mode==='chg'||EF.mode==='N')EF.mode='M';}goStep(stp.dataset.step);return;}
  const dp=e.target.closest('[data-disp]');if(dp){SIMO.disp=dp.dataset.disp;simCalc();renderView();renderInsp();save();return;}const xv=e.target.closest('[data-exv]');if(xv){exoVerif(xv.dataset.exv);return;}const xr=e.target.closest('[data-exr]');if(xr){exoReset(xr.dataset.exr);return;}const xm=e.target.closest('[data-exm]');if(xm){exoToggle();return;}const pm=e.target.closest('[data-pbmk]');if(pm){pbVoir(pm.dataset.pbmk);return;}const cpb=e.target.closest('[data-pbcmp]');if(cpb){pbCmpToggle(cpb);return;}
  if((STEP==='3d'||STEP==='def'||STEP==='eff')&&e.target.closest('[data-vw],[data-z],[data-b],[data-tool],[data-part],[data-pb],[data-pn],[data-em],[data-es]')){tools3(e);return;}const go=e.target.closest('[data-go]');if(go){if(go.dataset.go!==SEL)select(go.dataset.go);return;}const u=e.target.closest('[data-use]');if(u){const k=u.dataset.use;pushHist();pose[k]=EV[k].c.prop;C.forEach(evalOne);FOC[SEL]=k;renderAll();return;}
  const bf=e.target.closest('[data-bfix]');if(bf){bilFix(bf);return;}const bg=e.target.closest('[data-bgeo]');if(bg){bilGeoFix(bg);return;}const bo=e.target.closest('[data-bopen]');if(bo&&EV[bo.dataset.bopen]){const k=bo.dataset.bopen,g=grpOf(EV[k].c);goCheck(g,k);return;}
  const nf=e.target.closest('[data-nomf]');if(nf){NOMF=nf.dataset.nomf;renderInsp();return;}const vb=e.target.closest('[data-var]');if(vb){varAct(vb);return;}
  const nk=e.target.closest('[data-nk]');if(nk&&EV[nk.dataset.nk]){const k=nk.dataset.nk,g=grpOf(EV[k].c);goCheck(g,k);return;}
  const a=e.target.closest('[data-a]');if(a){ACT[a.dataset.a](a);return;}
  const ck=e.target.closest('.ck');if(ck&&!e.target.closest('input')){const k=ck.dataset.ck;FOC[SEL]=k;document.querySelectorAll('.ck').forEach(x=>x.classList.toggle('foc',x===ck));drawCoupe();corRef();markers();}});
$('#insp').addEventListener('mouseover',e=>{const ck=e.target.closest('.ck'),k=ck?ck.dataset.ck:null;if(k!==HOV){HOV=k;markers();}});
$('#insp').addEventListener('mouseleave',()=>{if(HOV){HOV=null;markers();}});
const ACT={
  chpAdd:b=>chpAdd(b),chpRm:b=>chpRm(b),
  arrkl1(b){if(setI('arrKL1',b.dataset.v))toast(b.dataset.v==='epure'?t('Longueurs de l’épure posées (Annuler pour revenir)'):t('Longueurs de la note posées'));},
  proposer(){const L=checksOf(SEL);JWHY=t('Armatures conformes proposées pour {0}',t(NOMEL[SEL]));pushHist();L.forEach(c=>pose[c.k]=c.prop);C.forEach(evalOne);renderAll();toast(t('Armatures conformes posées (Annuler pour revenir)'));},
  leger(){const L=checksOf(SEL),o=optimiser(R,C),P2=Object.assign({},pose);L.forEach(c=>P2[c.k]=o[c.k]);
    if(!L.every(c=>verifier2(c,P2[c.k],R,P2).ok)){toast(t('Pas de solution plus légère qui reste conforme'));return;}
    const grp={dalle:'dalle',ps:'ps',pp:'pp',pot:'po'}[SEL],m0=metreCalc(R,pose).byE[grp],m1=metreCalc(R,P2).byE[grp],dk=m0-m1;
    if(dk<0.5){toast(t('Les armatures posées sont déjà les plus légères possibles.'));return;}
    JWHY=t('Armatures allégées : la plus légère qui reste conforme');pushHist();pose=P2;C.forEach(evalOne);renderAll();toast(t('Armatures plus légères posées : {0} kg d’acier en moins (Annuler pour revenir).',f(dk,0)));},
  note(){const L=checksOf(SEL).filter(c=>POSE_NOTE[c.k]);if(!L.length){toast(t('La note de calcul ne donne pas d’armatures pour cet élément.'));return;}JWHY=t('Retour aux armatures de la note');pushHist();L.forEach(c=>pose[c.k]=POSE_NOTE[c.k]);C.forEach(evalOne);renderAll();toast(t('Armatures de la note posées'));},
  sol(){SOL=!SOL;corRef();},corClear(){delete MINE[corK()];corRef();save();},
  tout(){JWHY=t('Armatures conformes posées partout (proposition du logiciel)');pushHist();C.forEach(c=>pose[c.k]=c.prop);C.forEach(evalOne);renderAll();toast(t('Armatures conformes posées (Annuler pour revenir)'));},
  relier(a){const g=a.dataset.g;if(lie(I,g))return;const old=snap();pushHist(old);const K0=cles();I.lk=Object.assign({},I.lk,{[g]:true});predim(I);
    try{recompute();}catch(e){HIST.pop();const o=JSON.parse(old);I=o.I;pose=o.pose;recompute();toast(t('Calcul impossible avec ces données')+' : '+e.message);}
    diffCles(K0,cles(),t('Relier à la portée')+' · '+t(NOMEL[g]));renderAll();},
  note0(){pushHist();I=Object.assign({},DEF);pose=Object.assign({},POSE_NOTE);recompute();renderAll();toast(t('Données et armatures de la note chargées'));}};
let rsz=0;new ResizeObserver(()=>{cancelAnimationFrame(rsz);rsz=requestAnimationFrame(()=>{if(M2.on||M3.on||XON)return;if(VIEW==='plan'&&!document.querySelector('.dimin'))renderPlan();else if(VIEW==='pf'){PFZ=null;renderPf();}else if($('#cv'))drawCurve(load);});}).observe($('#view'));
/* ---------- démarrage ---------- */
init6();charger();
try{recompute();}catch(e){I=Object.assign({},DEF);pose=Object.assign({},POSE_NOTE);recompute();}
try{if(!EZ0)etrMigre();}catch(e){}
if(STEP==='donnees'||STEP==='bilan'){SEL='projet';VIEW='plan';}else if(['dalle','ps','pp'].includes(STEP)){SEL=STEP;VIEW='plan';}else VIEW=STEP;
renderAll();
$('#home').addEventListener('click',homeClick);$('#brand').onclick=()=>showHome('home');$('#brand').onkeydown=e=>{if(e.key==='Enter')showHome('home');};$('#afb').onclick=()=>prefOpen(false);$('#gdb').onclick=()=>showHome('guide');
m2Load();m3Load();for(const n in XD)xLoad(+n);const X0=Object.keys(XD).find(n=>XD[n].on);if(X0)xOpen(+X0);else if(M3.on){M2.on=false;m3Open();}else if(M2.on)m2Open();showHome('intro');PRET=true;rxHash();
