/* ================= seuils de comportement d’un élément : fissuration, état critique (limite de service, plastification), état ultime (rupture) =================
   Charge exprimée en fraction λ de la charge de calcul (1,3G + 1,3Q) : λ = 1 est la charge de la note.
   Flèche à long terme, béton fissuré : GB 50010-2010 §7.2 (Bs, θ = 2) ; flèche limite : tableau 3.4.3. Repères seulement, hors des vérifications de la note. */
const FTK={C20:1.54,C25:1.78,C30:2.01,C35:2.20,C40:2.39,C45:2.51,C50:2.64};
let SGC=null;
function sgFlim(l0){return l0<7000?[l0/200,'l0/200']:l0<=9000?[l0/250,'l0/250']:[l0/300,'l0/300'];}
function sgGross(b,h,bf,hf){if(!hf||bf<=b)return{I:b*h**3/12,yc:h/2};const A1=bf*hf,A2=b*(h-hf),yc=(A1*hf/2+A2*(hf+h)/2)/(A1+A2);
  return{I:bf*hf**3/12+A1*(yc-hf/2)**2+b*(h-hf)**3/12+A2*((hf+h)/2-yc)**2,yc};}
function sgMu(As,b,h0,D,fy,Asp,asp){Asp=Asp||0;asp=asp||40;let x=(fy*As-fy*Asp)/(D.alpha1*D.fc*b);const xb=xiB(D)*h0;if(x>xb)x=xb;
  if(Asp&&x<2*asp)return fy*As*(h0-asp)/1e6;return(D.alpha1*D.fc*b*x*(h0-x/2)+fy*Asp*(h0-asp))/1e6;}
const sgEv=k=>(EV[k]&&EV[k].v)||{};
/* diamètre équivalent des barres tendues, depuis « 3Φ22 + 2Φ20 » ou « Φ10@150 » */
function sgDeq(txt){const m=[...String(txt||'').matchAll(/(\d+)?\s*Φ\s*(\d+)/g)];if(!m.length)return 16;let a=0,b=0;for(const x of m){const n=+(x[1]||1),d=+x[2];a+=n*d*d;b+=n*d;}return b?a/b:16;}
const SGW=0.3;/* ouverture limite des fissures, mm : GB 50010 tableau 3.4.5, environnement 一, béton armé ; D.wlim suit la classe choisie */
const ENVOPT={'1':'一 · intérieur sec (logements, bureaux, classes)','2a':'二a · intérieur humide ; extérieur hors régions froides','2b':'二b · alternance sec et humide ; extérieur en régions froides','3a':'三a · sels de déverglaçage ; vent marin','3b':'三b · sols salins ; bord de mer'};
const PSIOPT={'0':'0 · toit non accessible','0.3':'0,3 · sièges fixes, danse, couloirs très fréquentés','0.4':'0,4 · logements, hôtels','0.5':'0,5 · bureaux, classes, commerces','0.6':'0,6 · parkings','0.7':'0,7 · cuisines de restaurant','0.8':'0,8 · archives, stockage, locaux techniques'};
const envTxt=D=>t('La classe fixe l’enrobage minimal (tableau 8.2.1) et l’ouverture limite des fissures (tableau 3.4.5) : ici {0} mm dans la dalle, {1} mm dans les poutres et poteaux, fissures ≤ {2} mm. ψq sert à la flèche et aux fissures sous la charge de longue durée G + ψq Q.',D.cS,D.cB,f(D.wlim,1))+(D.ela?' '+t('Classe 三a ou 三b : la redistribution plastique est interdite (GB 50010 §5.4.2). La dalle et ses poutres sont donc calculées en élastique, avec des moments d’appui plus forts.'):'');
const ENVNOM=k=>(ENVOPT[k]||ENVOPT['1']).split(' · ')[0];
/* état critique et état ultime : ouverture des fissures (GB 50010 §7.1.2), plastification de l’acier tendu, rupture */
function sgFin(s,o){if(!s||!o||!(o.As>0)||!(o.Md>0))return s;const D=o.D,ftk=FTK[D.beton]||1.4*D.ft,Es=D.Es,rte=Math.max(0.01,o.As/(0.5*o.b*o.h)),cs=Math.max(20,Math.min(65,o.h-o.h0-o.deq/2)),WL=o.D.wlim||SGW;
  const w=l=>{if(l<=0)return 0;const ss=l*o.Md*1e6/(0.87*o.h0*o.As),psi=Math.max(0.2,Math.min(1,1.1-0.65*ftk/(rte*ss)));return 1.9*psi*ss/Es*(1.9*cs+0.08*o.deq/rte);};
  let lw=null;if(w(3)>=WL){let a=0,b=3;for(let i=0;i<50;i++){const m=(a+b)/2;if(w(m)>=WL)b=m;else a=m;}lw=Math.max(b,s.lcr||0);}
  const My=0.87*o.h0*o.As*o.fy/1e6,ly=Math.min(My/o.Md,s.lu);
  const lf=s.lf!=null&&s.lf<s.lu?s.lf:null,lw2=lw!=null&&lw<s.lu?lw:null,ls=lf==null?lw2:lw2==null?lf:Math.min(lf,lw2),sv=ls==null?'':ls===lf?'f':'w';
  const crit=ls!=null&&ls<ly?ls:ly,cv=ls!=null&&ls<ly?sv:'y';
  return Object.assign(s,{wlim:WL,fyv:o.fy,wfn:w,lw:lw2,wq:w(s.lq),cs,deq:o.deq,My,ly:ly<s.lu-1e-9?ly:null,ls,sv,crit:crit<s.lu-1e-9?crit:null,cv});}
/* un type d’élément : dalle, ps, pp */
function sgElem(part){const D=R.D,C2=R.C,hd=D.h_dalle,Ec=D.Ec,Es=D.Es,ftk=FTK[D.beton]||1.4*D.ft,th=2,aE=Es/Ec;let c;
  if(part==='dalle'){const s=D.Ly/D.n_sec/1000,d=R.dalle;c={b:1000,h:hd,bf:1000,hf:0,fy:D.fy_dalle,rows:d.rows,shear:[],gk:d.g,qk:D.q_k,nom:t('Dalle LB1'),
      wel:EI=>Math.max(...(D.irr?femL(D.ss.map(v=>v/1000),8,EI,null,new Array(d.nb).fill(d.q)):fem(d.nb,s,8,EI,null,new Array(d.nb).fill(d.q))).w),h0:r=>d.h0,b0:()=>1000};}
  else if(part==='ps'){const S=R.sec,Lx=D.Lx/1000;c={b:D.b_sec,h:D.h_sec,bf:S.bfm,hf:hd,fy:D.fy,rows:S.rows,shear:S.shear,gk:S.g,qk:S.qk,nom:t('Poutres L1'),
      wel:EI=>Math.max(...(D.irr?femL(D.lx.map(v=>v/1000),12,EI,null,new Array(D.nx).fill(S.q)):fem(D.nx,Lx,12,EI,null,new Array(D.nx).fill(S.q))).w),h0:r=>sgEv(r.k).h0||(r.fin&&r.fin.h0)||r.h0,b0:r=>r.b};}
  else{const P0=R.pp,Ly=D.Ly/1000,nsP=D.n_sec*4,nb=C2.nb;c={b:D.b_pp,h:D.h_pp,bf:P0.bf,hf:hd,fy:D.fy,rows:P0.rows,shear:P0.shear,gk:P0.Gk,qk:P0.Qk,nom:t('Poutres KL1'),
      wel:EI=>{const P=new Array(D.ny*nsP+1).fill(0);for(let j=1;j<nb;j++)if(j%D.n_sec)P[j*4]=P0.G+P0.Q;return Math.max(...(D.irr?femL(D.ly.map(v=>v/1000),nsP,EI,P,null):fem(D.ny,Ly,nsP,EI,P,null)).w);},h0:r=>sgEv(r.k).h0||r.h0,b0:r=>r.b};}
  const G=sgGross(c.b,c.h,c.bf,c.hf),EcI=Ec*G.I,wel=c.wel(Ec*1e3*G.I*1e-12)*1000;
  const pos=c.rows.filter(r=>r.M>0),sp=pos.reduce((m,r)=>!m||r.M>m.M?r:m,null);if(!sp||!(wel>0))return null;
  const As=sgEv(sp.k).A||sp.As_ret,h0=c.h0(sp),Md=sp.M,l0=sp.l0||(part==='pp'?R.pp.l0:D.Lx);
  const Mcr=(c.hf?1.50:1.55)*ftk*G.I/(c.h-G.yc)/1e6,lcr=Mcr/Md;
  const rho=As/(c.b*h0),gf=c.hf?(c.bf-c.b)*Math.min(c.hf,0.2*h0)/(c.b*h0):0,rte=Math.max(0.01,As/(0.5*c.b*c.h)),Bun=0.85*EcI;
  const B=M=>{if(M<=Mcr)return Bun/th;const ss=M*1e6/(0.87*h0*As),psi=Math.max(0.2,Math.min(1,1.1-0.65*ftk/(rte*ss)));return Math.min(Bun,Es*As*h0*h0/(1.15*psi+0.2+6*aE*rho/(1+3.5*gf)))/th;};
  const fl=l=>l<=0?0:wel*l*EcI/B(l*Md);
  const[flim,flTxt]=sgFlim(l0);
  /* rupture : la section la plus sollicitée atteint sa résistance (flexion Mu, ou tranchant Vcs) */
  let lu=Infinity,gov='';for(const r of c.rows){if(!(Math.abs(r.M)>1e-9))continue;const A1=sgEv(r.k).A||r.As_ret,cp=r.fin&&r.fin.comp,Mu=sgMu(A1,c.b0(r),c.h0(r),D,c.fy,cp?cp.Asp:0,40),l=Mu/Math.abs(r.M);
    if(l<lu){lu=l;gov=t('flexion, section {0}',tx(r.section)+(r.bande?' · '+t(r.bande==='rive'?'bande de rive':'bande centrale'):''));}}
  for(const e of c.shear){const V=Math.abs(e.V),Vcs=sgEv(e.k).Vcs||e.Vcs;if(V>0&&Vcs>0&&Vcs/V<lu){lu=Vcs/V;gov=t('effort tranchant, appui {0}',tx(e.nom));}}
  let lf=null;for(let l=0.01;l<=3.0001;l+=0.01)if(fl(l)>=flim){const a=l-0.01,fa=fl(a),fb=fl(l);lf=Math.min(l,Math.max(a,a+0.01*(flim-fa)/Math.max(1e-9,fb-fa),lcr>a&&lcr<=l?lcr:0));break;}
  const den=D.gG*c.gk+D.gQ*c.qk,psi=psiQ(D.psiq),lser=(c.gk+c.qk)/den,lperm=c.gk/den,lq=(c.gk+psi*c.qk)/den;
  return sgFin({part,nom:c.nom,l0,flim,flTxt,Mcr,Md,lcr,lu,gov,lf,lser,lperm,lq,psi,fser:fl(lq),fl,As,h0,sec:sp.section,sk:sp.k},{D,b:c.b,h:c.h,As,h0,Md,fy:c.fy,deq:sgDeq(pose[sp.k]||sp.prop)});}
function sgPot(){const v=sgEv('pot:L'),P=R.pot;let lu=Infinity;if(v.Nu>0)lu=v.Nu/P.Nmax;for(const x of v.fc||[])if(x.q>0)lu=Math.min(lu,1/x.q);
  return{part:'po',nom:t('Poteaux KZ1'),lu,gov:t('compression du poteau le plus chargé'),lcr:null,lf:null};}
function seuils(part){if(!SGC||SGC.R!==R||SGC.EV!==EV||SGC.n!==EVN||SGC.psi!==R.D.psiq)SGC={R,EV,n:EVN,psi:R.D.psiq,m:{}};if(!(part in SGC.m)){try{SGC.m[part]=part==='po'?sgPot():sgElem(part);}catch(e){SGC.m[part]=null;}}return SGC.m[part];}
/* état atteint sous λ */
function sgEtat(s,l){if(l>=s.lu-1e-9)return 4;if(s.ly!=null&&l>=s.ly)return 3;if(s.ls!=null&&l>=s.ls)return 2;if(s.lf!=null&&s.ls==null&&l>=s.lf)return 2;if(s.lcr!=null&&l>=s.lcr)return 1;return 0;}
const SGE=['Béton non fissuré : l’élément travaille sans dommage','Fissures fines : normal pour le béton armé, l’acier reprend la traction','État critique, limite de service dépassée : flèche ou fissures trop grandes si cette charge reste, il faut réparer ou renforcer','État critique, plastification : l’acier tendu atteint sa limite élastique, les déformations deviennent permanentes','État ultime : rupture, l’élément est détruit'];
const SGCOL=['#2f7d4f','#3f8f5f','#c07a12','#d4531c','#b3261e'];
const sgPct=l=>Number.isFinite(l)?f(l*100,0)+' %':'—';
/* λ actuel : la charge affichée (niveau choisi × curseur) en fraction de la charge de calcul */
function sgLcur(s,lf){const k=SIMO.niveau==='elu'?1:SIMO.niveau==='car'?s.lser:s.lperm;return(lf==null?load:lf)*(k||1);}
/* courbe charge → flèche, avec les seuils */
let SGCUR=null;
function sgSVG(s){if(!s||!s.fl)return'';SGCUR=s;const W=400,H=226,ml=40,mr=12,mt=14,mb=52,xm=Math.min(3,Math.max(1.25,s.lu*1.12)),fu=s.fl(Math.min(s.lu,xm)),ym=Math.max(s.flim*1.25,fu*1.08);
  const X=l=>ml+(W-ml-mr)*l/xm,Y=w=>mt+(H-mt-mb)*(1-w/ym),y0=Y(0),z=[];
  const zone=(a,b,c)=>{if(a!=null&&b>a)z.push(`<rect x="${X(a).toFixed(1)}" y="${mt}" width="${(X(Math.min(b,xm))-X(a)).toFixed(1)}" height="${(y0-mt).toFixed(1)}" fill="${c}" fill-opacity=".13"/>`);};
  const lr=Math.min(s.lu,xm),ls=s.ls??null,ly=s.ly??null;zone(0,s.lcr,SGCOL[0]);zone(s.lcr,ls??ly??lr,SGCOL[1]);if(ls!=null)zone(ls,ly??lr,SGCOL[2]);if(ly!=null)zone(ly,lr,SGCOL[3]);zone(lr,xm,SGCOL[4]);
  const n=120,pts=[...Array(n+1)].map((_,i)=>{const l=lr*i/n;return`${i?'L':'M'}${X(l).toFixed(1)},${Y(s.fl(l)).toFixed(1)}`;}).join('');
  const V=[[s.lcr,t('fissuration'),SGCOL[1]],[ls,s.sv==='w'&&s.ec?t('fissures {0} mm',f(s.wlim,1)):t(s.sv==='w'?'fissures 0,3 mm':'limite de service'),SGCOL[2]],[ly,t('plastification'),SGCOL[3]],[s.lq,t('quasi permanente'),'#555'],[1,t('charge de la note'),'#555'],[s.lu,t('ultime'),SGCOL[4]]].filter(v=>v[0]!=null&&v[0]>0&&v[0]<=xm).sort((p,q)=>p[0]-q[0]);
  const vl=V.map(([l,txt,c],i)=>`<path d="M${X(l).toFixed(1)},${mt}V${y0}" stroke="${c}" stroke-dasharray="3 3" stroke-width="1.2"/><text x="${X(l).toFixed(1)}" y="${y0+12+(i%3)*11}" text-anchor="middle" class="lg" fill="${c}">${esc(txt)}</text>`).join('');
  const ticks=[0,.5,1,1.5,2,2.5,3].filter(l=>l<=xm).map(l=>`<text x="${X(l).toFixed(1)}" y="${H-3}" text-anchor="middle" class="lg">${f(l*100,0)}</text>`).join('');
  const yt=[0,.5,1].map(k=>`<text x="${ml-4}" y="${(Y(ym*k)+3).toFixed(1)}" text-anchor="end" class="lg">${f(ym*k,0)}</text>`).join('');
  const lc=sgLcurAny(s),mk=`<circle id="sgMk" cx="${X(Math.min(lc,lr)).toFixed(1)}" cy="${Y(s.fl(Math.min(lc,lr))).toFixed(1)}" r="4.5" fill="#fff" stroke="#111" stroke-width="1.6"/>`;
  return`<svg class="sgc" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('Flèche selon la charge'))}" data-xm="${xm}" data-ym="${ym}">${z.join('')}
    <path d="M${ml},${mt}V${y0}H${W-mr}" class="ax" fill="none"/>${yt}${ticks}<text x="${ml+4}" y="${mt+9}" class="lg">mm</text>
    <path d="M${ml},${Y(s.flim).toFixed(1)}H${W-mr}" stroke="${SGCOL[2]}" stroke-width="1.4" stroke-dasharray="6 3"/><text x="${W-mr-2}" y="${(Y(s.flim)-4).toFixed(1)}" text-anchor="end" class="lg" fill="${SGCOL[2]}">${esc(t('flèche limite {0} = {1} mm',s.flTxt,f(s.flim,1)))}</text>
    ${vl}<path d="${pts}" fill="none" stroke="#14202b" stroke-width="2"/>${s.lu<=xm?`<path d="M${X(lr)-5},${Y(fu)-5}l10,10m0,-10l-10,10" stroke="${SGCOL[4]}" stroke-width="2.2"/>`:''}${mk}</svg>
    <p class="mut stx">${t(s.ec?'En abscisse : la charge, en % de la charge de calcul 1,35 G + 1,5 Q (100 % = la charge de la note). En ordonnée : la flèche à long terme de la travée la plus chargée, béton fissuré, si cette charge reste appliquée.':'En abscisse : la charge, en % de la charge de calcul 1,3G + 1,3Q (100 % = la charge de la note). En ordonnée : la flèche à long terme de la travée la plus chargée, béton fissuré, si cette charge reste appliquée.')}</p>`;}
/* λ affiché, pour le modèle ouvert */
const sgLcurAny=s=>typeof XON!=='undefined'&&XON?XM.V.load:typeof M3!=='undefined'&&M3.on?M3V.load:typeof M2!=='undefined'&&M2.on?M2V.load:sgLcur(s);
function sgMove(lc){const sv=document.querySelector('svg.sgc'),mk=$('#sgMk'),s=SGCUR;if(!sv||!mk||!s||!s.fl)return;const xm=+sv.dataset.xm,ym=+sv.dataset.ym,W=400,H=226,ml=40,mr=12,mt=14,mb=52,l=Math.max(0,Math.min(lc,s.lu,xm));
  mk.setAttribute('cx',(ml+(W-ml-mr)*l/xm).toFixed(1));mk.setAttribute('cy',(mt+(H-mt-mb)*(1-s.fl(l)/ym)).toFixed(1));}
/* état critique et état ultime : deux chiffres à retenir */
function sgCritTxt(s){if(s.ec&&s.cv!=='y')return s.cv==='w'?t('les fissures atteignent {0} mm (tableau 7.1N)',f(s.wlim,1)):t('la flèche atteint {0} = {1} mm (§7.4.1)',s.flTxt,f(s.flim,1));return s.cv==='y'?t('l’acier tendu atteint sa limite élastique (plastification) : M = {0} kN·m',f(s.My,1)):s.cv==='w'?t('les fissures atteignent {0} mm (GB 50010 tableau 3.4.5)',f(SGW,1)):t('la flèche atteint {0} = {1} mm (GB 50010 tableau 3.4.3)',s.flTxt,f(s.flim,1));}
function sgDeux(s){return`<div class="sg2"><div style="--c:${SGCOL[2]}"><span>${t('État critique')}</span><b>${s.crit!=null?sgPct(s.crit):'—'}</b><small>${esc(s.crit!=null?sgCritTxt(s):t('aucun seuil de service avant la rupture'))}</small></div><div style="--c:${SGCOL[4]}"><span>${t('État ultime')}</span><b>${sgPct(s.lu)}</b><small>${esc(t('rupture : {0}',s.gov))}</small></div></div>`;}
/* détail d’un élément : deux chiffres, courbe, liste des seuils, vérifications sous charge quasi permanente */
function sgDetail(s){if(!s)return'';if(s.ec)return eSgDetail(s);if(s.part==='po'||!s.fl)return`<div class="sg2"><div style="--c:${SGCOL[2]}"><span>${t('État critique')}</span><b>—</b><small>${esc(t('poteau comprimé : pas de fissure de flexion ni de flèche à suivre'))}</small></div><div style="--c:${SGCOL[4]}"><span>${t('État ultime')}</span><b>${sgPct(s.lu)}</b><small>${esc(s.gov)}</small></div></div><p class="mut stx">${t('Un poteau comprimé ne se juge pas à sa flèche : son seuil est l’écrasement, quand N atteint Nu.')}</p>`;
  const okf=s.fser!=null&&s.fser<=s.flim,okw=s.wq!=null&&s.wq<=SGW;
  return sgDeux(s)+sgSVG(s)+sgListe([
      [SGCOL[1],t('Fissuration'),sgPct(s.lcr),esc(t('M = Mcr = {0} kN·m en travée : le béton tendu se fissure. C’est normal.',f(s.Mcr,1)))],
      [SGCOL[2],t('Limite de service'),s.ls!=null?sgPct(s.ls):'—',esc(s.ls!=null?(s.sv==='w'?t('Les fissures atteignent {0} mm, la limite de GB 50010 (tableau 3.4.5) : au-delà, il faut réparer.',f(SGW,1)):t('La flèche atteint {0} = {1} mm : au-delà, il faut réparer ou renforcer.',s.flTxt,f(s.flim,1))):t('Flèche et fissures restent sous leurs limites jusqu’à la rupture.'))],
      [SGCOL[3],t('Plastification'),s.ly!=null?sgPct(s.ly):'—',esc(t('L’acier tendu atteint fy = {0} MPa (σs = M / 0,87 h0 As) : les déformations deviennent permanentes.',f(s.fyv||0,0)))],
      [SGCOL[4],t('Ultime (rupture)'),sgPct(s.lu),esc(t('Destruction : la résistance de calcul est atteinte ({0}).',s.gov))]])
    +`<p class="${okf?'ok':'ko'} stx">${okf?'✓ ':'! '}${esc(t('Vérification GB 50010 §3.4.3 : sous la charge quasi permanente G + ψq Q ({0} de la charge de calcul), flèche à long terme {1} mm pour une limite de {2} mm.',sgPct(s.lq),f(s.fser,1),f(s.flim,1)))}</p>`
    +`<p class="${okw?'ok':'ko'} stx">${okw?'✓ ':'! '}${esc(t('Vérification GB 50010 §7.1.2 : sous la même charge, ouverture des fissures {0} mm pour une limite de {1} mm (Φéq = {2} mm, enrobage cs = {3} mm).',f(s.wq,2),f(SGW,1),f(s.deq,0),f(s.cs,0)))}</p>`+sgPsi();}
const SGNOTE=()=>{if(typeof XON!=='undefined'&&XON&&XM.ec)return eSgNote();const D=typeof XON!=='undefined'&&XON&&XM.R?XM.R.D:typeof M3!=='undefined'&&M3.on&&M3.R?M3.R.D:typeof M2!=='undefined'&&M2.on&&M2.R?M2.R.D:R.D;return`<p class="mut stx">${t('Flèche à long terme, béton fissuré, selon GB 50010 §7.2 (rigidité Bs, θ = 2) ; flèche limite selon le tableau 3.4.3 ; ouverture des fissures selon §7.1.2, limite {0} mm en classe {1} (tableau 3.4.5). Plastification : contrainte de l’acier tendu égale à fy. La rupture est atteinte quand la section la plus sollicitée arrive à sa résistance de calcul : la marge réelle est un peu plus grande. La flèche et les fissures sous G + ψq Q comptent dans les vérifications ; les autres seuils sont des repères.',f(D.wlim||SGW,1),ENVNOM(D.env))}</p>`;};
const SGINTRO=()=>`<p class="mut stx">${t('Quand on charge un élément de plus en plus, il passe par ces seuils. La fissuration est normale. L’état critique arrive quand l’élément atteint sa limite de service (flèche ou fissures trop grandes) ou quand l’acier commence à se plastifier : l’élément tient, mais il faut le réparer ou le renforcer. L’état ultime est la rupture. Chaque seuil est donné en % de la charge de calcul.')}</p>`;
/* tableau de tous les éléments */
function sgTable(S){return lignes([[t('Élément')],[t('Fissuration'),1],[t('Critique'),1],[t('Ultime'),1]],S.map(s=>[esc(s.nom),s.lcr!=null?sgPct(s.lcr):'—',s.crit!=null?sgPct(s.crit):'—',sgPct(s.lu)]))+`<p class="mut stx">${t('— : seuil non atteint avant la rupture, ou sans objet.')}</p>`;}
/* bloc du panneau Déformée */
let SGP='dalle';
function sgBloc(part){if(part==='plancher'){const K=['dalle','ps','pp','po'],S=K.map(seuils).filter(Boolean);if(!S.length)return'';if(!K.includes(SGP)||!seuils(SGP))SGP='dalle';const s=seuils(SGP),lc=sgLcur(s),e=sgEtat(s,lc);
    return`<h3>${t('Seuils de chaque élément')}</h3>`+SGINTRO()+sgTable(S)+`<h3>${t('Seuils : {0}',s.nom)}</h3><div class="m2bl">${K.filter(k=>seuils(k)).map(k=>`<button class="lnk" data-sgp="${k}" aria-pressed="${SGP===k}">${esc(seuils(k).nom)}</button>`).join('')}</div>`
      +`<p class="sgs" id="sgSt" style="--c:${SGCOL[e]}"><b>${t('À la charge affichée ({0})',sgPct(lc))}</b> ${esc(t(SGE[e]))}</p>`+sgDetail(s)+SGNOTE();}
  const s=seuils(part);if(!s)return'';const lc=sgLcur(s),e=sgEtat(s,lc);
  return`<h3>${t('Seuils : {0}',s.nom)}</h3>`+SGINTRO()+`<p class="sgs" id="sgSt" style="--c:${SGCOL[e]}"><b>${t('À la charge affichée ({0})',sgPct(lc))}</b> ${esc(t(SGE[e]))}</p>`+sgDetail(s)+SGNOTE();}
function sgListe(L){return`<div class="sgl">${L.map(([c,n,p,d])=>`<div><span class="sgd" style="--c:${c}"></span><b>${n}</b><b class="sgv">${p}</b><p>${d}</p></div>`).join('')}</div>`;}
function sgPsi(){const v=typeof XON!=='undefined'&&XON&&XM.PSI?String(+XM.I.psiq||0):String(psiQ(typeof XON!=='undefined'&&XON?XM.I.psiq:typeof M3!=='undefined'&&M3.on?M3.I.psiq:typeof M2!=='undefined'&&M2.on?M2.I.psiq:I.psiq));return`<label class="sgp">${t('ψq, coefficient quasi permanent de Q (GB 50009)')} <select data-sel="psiq">${(typeof XON!=='undefined'&&XON&&XM.PSI?Object.entries(XM.PSI):Object.entries(PSIOPT)).map(([k,l])=>`<option value="${k}"${v===k?' selected':''}>${esc(t(l))}</option>`).join('')}</select></label>`;}
/* animation : au-delà de la charge de la note, jusqu’à la rupture */
function sgPhase(lc){const s=seuils(PART==='plancher'?SGP:PART),ph=$('#phase');if(!s||!ph)return;const e=sgEtat(s,lc);
  ph.textContent=s.fl?t('{0} % de la charge de calcul · flèche {1} mm (limite {2} mm) · {3}',f(lc*100,0),f(s.fl(Math.min(lc,s.lu)),1),f(s.flim,1),t(SGE[e])):t('{0} % de la charge de calcul · {1}',f(lc*100,0),t(SGE[e]));
  ph.style.background=SGCOL[e];ph.style.color='#fff';sgMove(lc);const st=$('#sgSt');if(st){st.style.setProperty('--c',SGCOL[e]);st.innerHTML=`<b>${esc(t('À la charge affichée ({0})',sgPct(lc)))}</b> ${esc(t(SGE[e]))}`;}}
function sgReset(){const ph=$('#phase');if(ph){ph.style.background='';ph.style.color='';}}
/* ===== états limites de service comptés dans les vérifications (GB 50010 §7.2 flèche, §7.1.2 fissures), sous G + ψq Q ===== */
let ELSC=null;
function elsListe(){if(ELSC&&ELSC.R===R&&ELSC.n===EVN)return ELSC.L;const L=[];
  for(const g of['dalle','ps','pp']){let s=null;try{s=seuils(g);}catch(e){}if(!s||!(s.fser>=0)||!(s.flim>0))continue;const wl=s.wlim||R.D.wlim||SGW;
    L.push({k:`els:${g}:f`,g,ty:'f',ok:s.fser<=s.flim+1e-9,s,v:s.fser,lim:s.flim,u:s.fser/s.flim});
    if(Number.isFinite(s.wq))L.push({k:`els:${g}:w`,g,ty:'w',ok:s.wq<=wl+1e-9,s,v:s.wq,lim:wl,u:s.wq/wl});}
  ELSC={R,n:EVN,L};return L;}
const elsKo=g=>elsListe().filter(x=>!x.ok&&(!g||x.g===g));
const elsNom=x=>t(x.ty==='f'?'Flèche à long terme (GB 50010 §7.2)':'Ouverture des fissures (GB 50010 §7.1.2)');
const elsVal=x=>x.ty==='f'?`f = ${f(x.v,1)} mm ${x.ok?'≤':'>'} ${x.s.flTxt} = ${f(x.lim,1)} mm`:`wmax = ${f(x.v,2)} mm ${x.ok?'≤':'>'} wlim = ${f(x.lim,2)} mm`;
const elsCharge=x=>t('sous G + ψq Q, ψq = {0} ; section {1}',f(x.s.psi,1),tx(x.s.sec||''));
/* détail du calcul, comme les autres vérifications */
function elsDetail(x){const s=x.s,D=R.D,Mq=s.lq*s.Md,ss=Mq*1e6/(0.87*s.h0*s.As);
  if(x.ty==='f')return[[t('Moment quasi permanent'),'Mq = (gk + ψq qk) / (1,3 gk + 1,3 qk) × M',`${f(Mq,1)} kN·m`],[t('Fissuration'),'Mcr = γ ftk W0',`${f(s.Mcr,1)} kN·m${Mq>s.Mcr?' < Mq':' ≥ Mq'}`],
    [t('Rigidité à long terme'),'B = Bs / θ, θ = 2 ; Bs = Es As h0² / (1,15ψ + 0,2 + 6αE ρ / (1 + 3,5γ′f))',t('{0} : béton {1}',s.lq>=s.lcr?t('fissuré'):t('non fissuré'),D.beton)],[t('Flèche'),`f ${x.ok?'≤':'>'} ${s.flTxt}`,`${f(s.fser,1)} / ${f(s.flim,1)} mm`]];
  return[[t('Contrainte de l’acier'),'σsq = Mq / (0,87 h0 As)',`${f(ss,0)} MPa`],[t('Enrobage'),'cs',`${f(s.cs,0)} mm`],[t('Diamètre équivalent'),'deq',`${f(s.deq,1)} mm`],
    ['wmax','1,9 ψ σsq / Es × (1,9 cs + 0,08 deq / ρte)',`${f(s.wq,2)} mm`],[t('Limite'),t('classe {0}, tableau 3.4.5',ENVNOM(D.env)),`${f(x.lim,2)} mm`]];}
function elsBloc(g){const L=elsListe().filter(x=>x.g===g);if(!L.length)return'';
  return`<h3>${t('États limites de service')}</h3><p class="mut stx">${esc(elsCharge(L[0]))} · ${t('classe d’environnement {0}',ENVNOM(R.D.env))}</p>${L.map(x=>`<div class="els ${x.ok?'eok':'eko'}"><div class="elh"><b>${esc(elsNom(x))}</b><i class="pill ${x.ok?'ok':'ko'}">${x.ok?t('Conforme'):t('À revoir')}</i><span>${esc(elsVal(x))}</span></div>${lignes([[t('Grandeur')],[t('Formule')],[t('Valeur'),1]],elsDetail(x).map(r=>[esc(r[0]),esc(dc(r[1])),esc(r[2])]))}</div>`).join('')}`;}
/* solutions vérifiées : agrandir la section (même armatures proposées ailleurs), recalcul complet puis flèche et fissures */
function elsAvec(R2,P2,g){const sv=[R,EV,pose,SGC,ELSC,EVN];try{R=R2;pose=P2;EV={};C2E(R2).forEach(c=>{const v=verifier2(c,P2[c.k],R2,P2);EV[c.k]={c,v,u:util(c,v)};});SGC=null;ELSC=null;EVN=-1;
    const L=elsListe().filter(x=>x.g===g);return L.length&&L.every(x=>x.ok);}catch(e){return false;}finally{[R,EV,pose,SGC,ELSC,EVN]=sv;}}
const C2E=R2=>listeVerifs2(R2);
function elsSols(x){const out=[],D=R.D;for(const[k,dv]of(GEO_B[x.g]||[])){for(let n=1;n<=(x.g==='dalle'?6:4);n++){const v=I[k]+n*dv,I2=JSON.parse(JSON.stringify(I));I2[k]=v;
      const gd=Object.keys(PREDIM).find(q=>PREDIM[q].includes(k));if(gd)I2.lk=Object.assign({},I.lk,{[gd]:false});predim(I2);
      try{const R2=calculComplet(I2),C2=listeVerifs2(R2),P2=Object.assign({},pose);C2.forEach(c=>{if(grpOf(c)===x.g||!(c.k in P2))P2[c.k]=c.prop;});
        if(!elsAvec(R2,P2,x.g))continue;const bad=C2.filter(c=>!verifier2(c,P2[c.k],R2,P2).ok);
        out.push({kind:'geo',g:x.g,k,v,lab:t('Agrandir la section : {0} passe de {1} à {2} mm, puis poser les armatures proposées',nomI(k),I[k],v),okG:true,keys:bad.map(c=>c.k),reste:bad.length+R2.pre.filter(p=>!p.ok).length,dkg:metreCalc(R2,P2).tot-metreCalc(R,pose).tot});break;}catch(e){}}
    if(out.length)break;}
  return out;}
const elsPourquoi=x=>x.ty==='f'?t('Sous la charge de longue durée, le béton fissuré flue et la flèche augmente. Au-delà de la limite, cloisons et revêtements se fissurent. La rigidité monte vite avec la hauteur h, un peu avec l’acier tendu.')
  :t('Des fissures trop ouvertes laissent entrer l’eau et l’air jusqu’aux barres, qui rouillent. Des barres plus fines et plus nombreuses, ou plus d’acier tendu, ferment les fissures.');
