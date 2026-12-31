/* ================= séisme fort à l'Eurocode : ossature ductile, classe DCM (EN 1998-1 §4.4.2.3, §4.4.2.6, §5.2 à §5.6) =================
   Au-dessus de ag S = 0,1 g, le bâtiment dissipe l'énergie en pliant au bout des poutres et au pied des poteaux et des murs.
   q réduit le séisme ; en échange, chaque pièce est dessinée pour plier avant de casser. */
const dcmE=(T,agS)=>T.cl==='M'||T.cl!=='L'&&agS>.1+1e-9;
const kCl=D=>/C$/.test(D.acier)?1:1.5;
/* combinaisons de barres des poteaux ductiles : au moins 8 barres (§5.4.3.2.2) */
const BAD=(()=>{const C=[];for(const q of[8,12,16,20,24])for(const fi of[12,14,16,20,25,32])C.push([q,fi,q*epi(fi)]);const p=x=>x[2]*(x[1]>25?1.5:1)*(1+.012*x[0]);return C.sort((x,y)=>p(x)-p(y)||x[0]-y[0]);})();
/* coefficient de comportement q (§5.2.2.2) : le plus petit des deux sens */
function qDuc(W){const n=W.n,gen=W.gen,G=W.g17,D=W.dir,nb=d=>d==='x'?W.nx:W.ny,o={d:{}};
  /* régulier en élévation (§4.2.3.3) : pas de retrait, pas d'étage plus souple de 30 % que celui du dessus */
  let kr=1,rs='';if(W.E.some(x=>x.cols.length<W.E[0].cols.length||x.A<W.E[0].A-1e-6)){kr=.8;rs='retrait';}
  if(W.ag>0)for(const d of['x','y'])for(let j=0;j<n-1&&kr===1;j++){const K=i=>D[d].E.V[i]/D[d].E.d[i];if(K(j)<.7*K(j+1)){kr=.8;rs='souple';}}
  for(const d of['x','y']){const E=D[d].E,pw=gen&&D[d].mw?E.Vw[0]/Math.max(1e-9,E.Vw[0]+E.Vc[0]):0,tor=gen&&W.murs.length&&G.rt>1,v=n===1?1.1:nb(d)<2?1.2:1.3;let q0=3,ku=1,kw=1,ty='po';
    if(tor)ty='to',q0=2;else if(pw>.65)ty='mu';else if(pw>.5)ty='mm',ku=1.2;else ty=pw>.35?'pm':'po',ku=v;
    /* plan irrégulier : moyenne avec 1 (§5.2.2.2 (6)) ; pris ainsi dès que le bâtiment sort de la trame simple */
    if(gen)ku=(1+ku)/2;
    if(pw>.5||tor){const L=W.murs.filter(w=>w.d===d),a0=L.length?L.length*W.Ht/L.reduce((s,w)=>s+w.L+W.c[0]/1000,0):2;kw=Math.max(.5,Math.min(1,(1+a0)/3));}
    o.d[d]={pw,ty,q0,ku,kw,qb:q0*ku*kr,q:Math.max(1.5,q0*ku*kw*kr)};}
  o.kr=kr;o.rs=rs;const z=o.d.x.q<=o.d.y.q?o.d.x:o.d.y;o.ref=o.d.x.q<=o.d.y.q?'x':'y';o.q=Math.round(z.q*100)/100;
  /* ductilité de courbure demandée (§5.2.3.4) ; × 1,5 avec un acier de classe B */
  const qb=Math.max(o.d.x.qb,o.d.y.qb),T1=gen?Math.max(D.x.T1,D.y.T1):W.se.T1,TC=W.S0[2];o.qb=qb;o.cl=kCl(W.D);o.T1=T1;o.TC=TC;o.pw={x:o.d.x.pw,y:o.d.y.pw};o.muF=r=>o.cl*Math.max(1,T1>=TC?2*qb*r-1:1+2*(qb*r-1)*TC/T1);o.mu=o.muF(1);return o;}
/* ---------- poutres ---------- */
const barD=t=>groupes(t).reduce((a,g)=>Math.max(a,g.d),0);
/* barres de diamètre limité, deux lits au plus */
function eBarQ(D,As,b,dmx){const C=[];for(const fi of[12,14,16,20,25,32]){if(fi>dmx+1e-6)continue;for(let n=2;n<=16;n++){const A=n*epi(fi);if(A<As-1e-6||A>Math.max(2*As,460))continue;let m=0;for(let q=1;q<=n;q++)if(eLrg(q,fi,D.cn,8)<=b)m=q;if(m<2)continue;const li=Math.ceil(n/m);if(li>2)continue;const u=li>1?Math.ceil(n/2):n;C.push({n,fi,A,li,txt:`${n}Φ${fi}`+(li>1?` (2 lits : ${u} + ${n-u})`:'')});}}
  C.sort((x,y)=>x.A*(1+.06*(x.li-1)+.012*x.n)-y.A*(1+.06*(y.li-1)+.012*y.n));return C[0]||null;}
/* moment résistant : A tendu, A2 comprimé, largeur b (kN·m) */
function mrBE(D,A,A2,b,h){const d=h-D.cn-18,d2=D.cn+18,F=A*D.fyd,Fs=Math.min(F,A2*D.fyd),Fc=F-Fs;return(Fc*(d-Fc/(b*D.fcd)/2)+Fs*(d-d2))/1e6;}
const NT_E=(f0,s)=>f0?s==='I'?'intérieur':'rive':s==='I'?'rive':'coin';
function pouD(W,a){const{d,f:f0,j,B,un,z,c,h1,I,Ed,Bb,ge,D,x}=a,b=B.b,hc=c*1000,R=x.R,du=W.du,rmin=.5*D.fctm/D.fyk*b*h1,dl=.0018*D.fcd/(du.mu*D.fyd/D.Es*D.fyd)*b*h1,k0=7.5*D.fctm/D.fyd;
  /* barres de la dalle qui aident la poutre (§5.4.3.1.1 (3)) */
  const da=R.da,ds=x.m===7?(d==='y'?da.ap:da.rep):(d==='x'?da.sx:da.sy)||da.bo,asl=ds?ds.Apr||0:0,cote=f0?2:1,sl=k=>Math.max(0,hc+k*B.hf*cote-b)/1000*asl,sI=sl(4),sE=sl(2);
  /* effort normal réduit le plus petit du poteau au-dessus (§5.6.2.2) */
  const nu=s=>{if(j===W.n-1)return 0;const t0=NT_E(f0,s),c2=W.c[j+1];let N=1e9;for(const q of W.E[j+1].cols)if(W.tb17(q)===t0)N=Math.min(N,W.som17(q.i,q.k,j+1).Ge);return N<1e9?.7*N*1e3/(c2*c2*D.fcd):0;},nI=nu('I'),nE=nu('E');
  const pick=(A0,cu,dmx)=>{if(cu.A>=A0-1&&cu.d<=dmx+1e-6)return{A:cu.A,d:cu.d,p:null};const N=Math.max(A0,cu.d>dmx?cu.r||0:0),p=eBarQ(D,N,b,dmx);if(p)return{A:p.A,d:p.fi,p};const q=eBarQ(D,N,b,32);return{A:q?q.A:N,d:q?q.fi:32,p:q,dia:!!q,ko:!q};};
  const o=B.o,cS=o.sup?{A:B.sup,d:barD(o.sup.prop),r:o.sup.As_ret}:{A:0,d:0},cE={A:B.bd,d:barD(o.bd.prop),r:o.bd.As_ret},cB={A:B.inf,d:Math.max(barD(o.rv.prop),o.it?barD(o.it.prop):0),r:Math.max(o.rv.As_ret,o.it?o.it.As_ret:0)};
  let A2=Math.max(Bb.A,rmin,.5*Math.max(un?0:I.A,Ed.A)),tI=null,tE=null,tB=null,dmI=0,dmE=0,nB=0;
  for(let i=0;i<4;i++){const r=A2/(A2+dl);dmI=k0*(1+.8*nI)/(1+.5*r)*hc;dmE=k0*(1+.8*nE)*hc;tI=un?null:pick(Math.max(I.A,rmin),cS,dmI);tE=pick(Math.max(Ed.A,rmin),cE,dmE);const At=Math.max(tI?tI.A:0,tE.A);nB=Math.max(Bb.A,rmin,.5*At,(tI?tI.A+sI:0)-dl,tE.A+sE-dl);tB=pick(nB,cB,un?dmE:Math.min(dmI,dmE));if(Math.abs(tB.A-A2)<1)break;A2=tB.A;}
  const mp=tB.A*D.fyd*(h1-.03*B.h)/1e6,mI=tI?mrBE(D,tI.A+sI,tB.A,b,B.h):0,mE=mrBE(D,tE.A+sE,tB.A,b,B.h);
  /* effort tranchant : les deux bouts plient en même temps, γRd = 1 (§5.4.2.2) */
  let Vc=0,gc=ge[0];for(const g of ge){const v=g.v+((g.a||un?mE:Math.max(mI,g.z?mE:0))+mp)/g.ln,w=g.v+(Math.max(g.a?mE:mI,g.z?mE:mI)+mp)/g.ln,q=Math.max(v,w);if(q>Vc){Vc=q;gc=g;}}
  const V=Math.max(z.V,Vc),q0=Vc>=z.V?gc.q:a.ld.q,ln=Vc>=z.V?gc.ln:a.ld.ln,vl=V-q0*ln/2,sh=eShear(D,V,V-q0*h1/1000,b,B.h,h1,Math.max(tI?tI.A:0,tE.A)),nb=b>=400?4:2,dL=Math.min(...[tI,tE,tB].filter(Boolean).map(t=>t.d||12)),Vx=y=>vl+q0*Math.max(0,ln/2-y);
  /* cadres : zones critiques d'une hauteur de poutre à chaque bout (§5.4.3.1.2 (6)) */
  let cd=null;for(const p of[8,10,12]){const s1=Math.min(B.h/4,24*p,225,8*dL);for(const s of[225,200,175,150,125,100,75,60])if(s<=s1+1e-6&&nb*epi(p)*1000/s>=sh.req-1e-6){let s2=s;for(const q of[300,250,200,175,150,125,100])if(q>s&&q<=sh.smax&&nb*epi(p)*1000/q>=Math.max(sh.Am,1e6*Vx(B.h/1000)/(sh.z*D.fyd*sh.ct))-1e-6){s2=q;break;}cd={fi:p,s,s2,s1,nb,prop:`Φ${p}@${s}${s2>s?'/'+s2:''}`,ok:true};break;}if(cd)break;}
  const T3=[tI,tE,tB].filter(Boolean);
  return{d,f:f0,j,B,un,z,duc:1,req:I.A,reqE:Ed.A,reqB:nB,V,Vc,VRm:sh.VRm,sh,cd,pI:tI&&tI.p,pE:tE.p,pB:tB.p,tI,tE,tB,sI,sE,rmin,dl,dmI,dmE,nI,nE,mI,mE,mp,S:{I:mI+mp,E:Math.max(mE,mp)},gc,dia:T3.some(t=>t.dia),ko:!I.ok&&!un||!Ed.ok||!Bb.ok||!sh.okB||!cd||T3.some(t=>t.ko),xi:0,lxi:1};}
/* somme des moments résistants des poutres à un nœud, pour un type de poteau (§4.4.2.3) */
function sMbE(W,j,t0){let o={M:0,all:0};for(const p of W.pou){if(p.j!==j)continue;const L=t0==='coin'?p.f===0?['E']:[]:t0==='rive'?p.f?['E']:p.un?['E']:['I']:p.f?p.un?['E']:['I']:[];for(const e of L){const m=p.S[e];if(m>o.all)o.all=m;if(W.du.pw[p.d]<=.5&&m>o.M)o={M:m,all:Math.max(o.all,m),p,e};}}return o;}
/* ---------- poteaux ---------- */
const lcrE=(c,hn)=>hn/c<3?hn:Math.max(c,hn/6,450);
/* cadres d'un poteau ductile : zones critiques, confinement au pied (§5.4.3.2.2) ; 100 mm au plus sur le recouvrement (§5.6.3) */
const alcE=(b0,k,s)=>Math.max(0,1-2/(3*(k-1)))*Math.max(0,1-s/2/b0)**2;
function cadD(W,D,a,arm,V,base,nud){const n=arm.nb/4+1,sp=(a-2*(D.cn+8)-arm.d)/(n-1),k=sp>100?n:Math.ceil((n-1)/2)+1,d=a-D.cn-8-arm.d/2,sh=eShear(D,V,V,a,a,d,arm.As/2),R=(p,q)=>k*epi(p)/q*sh.z*D.fyd*sh.ct/1e3,es=D.fyd/D.Es,b=eCadP(arm.d,a);let o=null,w=null;
  for(const G of[[100,90,80,75],[70,60,50]])for(const p of[8,10,12]){if(o)break;const b0=a-2*D.cn-p,s1=Math.min(b0/2,175,8*arm.d,100);if(p<arm.d/4)continue;for(const s of G){if(s>s1+1e-6)continue;const om=2*k*epi(p)/(b0*s)*D.fyd/D.fcd,al=alcE(b0,k,s),need=base?Math.max(.08,(30*W.du.mu*nud*es*a/b0-.035)/al):0;if(R(p,s)<V-1e-6&&V>sh.VRc||om<need-1e-9)continue;w={p,s,om,al,need,b0};break;}if(w)o={p,s:w.s};}
  const ok=!!o&&sh.okB;o=o||{p:12,s:50};const c=[b.s,200,175,150,125,100,75].find(q=>q<=b.s&&(V<=sh.VRc||R(o.p,q)>=V-1e-6))||o.s,s2=Math.max(o.s,c);
  return{duc:1,p:o.p,s:o.s,s2,k,V,VR:Math.min(sh.VRm,Math.max(sh.VRc,R(o.p,o.s))),VRc:sh.VRc,VRm:sh.VRm,ok,w,base,txt:s2>o.s?`Φ${o.p}@${o.s}/${s2}`:`Φ${o.p}@${o.s}`};}
/* moment résistant d'un poteau pour l'effort normal N */
const mrcE=(D,c,a,N)=>nmE(D,c,a.nb,a.d)(N);
/* deuxième passage, quand toutes les barres sont connues : nœuds et effort tranchant de capacité (§5.4.2.3) */
function capE(W,mal){const D=W.D,n=W.n;for(const t0 of W.typ){const S=[];for(let j=0;j<n;j++)S[j]=sMbE(W,j,t0);
    for(let j=0;j<n;j++){const o=W.pot[j].t[t0];if(o.j!==j)continue;const a=o.arm;if(!a||!o.dc){o.cad=o.cad||{txt:'—',ok:false,p:0,s:0,s2:0,k:0,V:o.V,VR:0};mal.add(j);continue;}
      const N=[o.dc.N0,(o.dc.N0+o.dc.N1)/2,o.dc.N1],mx=(q,c)=>Math.max(...N.map(v=>mrcE(W.E[j].D,c,q,v))),mn=(q,c,z)=>Math.min(mrcE(W.E[j].D,c,q,z.N0),mrcE(W.E[j].D,c,q,z.N1)),up=j<n-1&&W.pot[j+1].t[t0]!==o&&W.pot[j+1].t[t0].arm&&W.pot[j+1].t[t0].dc?W.pot[j+1].t[t0]:null,c=W.c[j],Mm=mx(a,c),dn=j?W.pot[j-1].t[t0]:null;
      o.dc.mc=mn(a,c,o.dc);o.dc.Mx=Mm;o.dc.S=S[j];if(j<n-1&&S[j].M>0){const mu=up?mn(up.arm,W.c[j+1],up.dc):0;o.dc.r=(o.dc.mc+mu)/S[j].M;o.dc.mu=mu;}
      const kt=Math.min(1,S[j].all/Math.max(1e-6,o.dc.mc+(up?mn(up.arm,W.c[j+1],up.dc):0))),kb=j&&dn&&dn.arm&&dn.dc?Math.min(1,S[j-1].all/Math.max(1e-6,o.dc.mc+mn(dn.arm,W.c[j-1],dn.dc))):1,Vc=1.1*Mm*(kt+kb)/(o.l0/1000);
      o.dc.Vc=Vc;o.dc.kt=kt;o.dc.kb=kb;o.V0=o.V;o.V=Math.max(o.V0,Vc);o.cad=cadD(W,W.E[j].D,c,a,o.V,j===0,o.dc.nu);if(!o.cad.ok)mal.add(j);}}}
/* ce que le poteau doit respecter en plus : effort normal réduit, moment minimal aux nœuds */
function dcE(W,j,t0,K,mN){const c=W.c[j],D=W.E[j].D,E=K.filter(k=>k.k==='e'&&!mN.has(k.q.i+'_'+k.q.k));if(!E.length)return{N0:0,N1:0,nu:0,M:0};const N0=Math.min(...E.map(k=>k.N)),N1=Math.max(...E.map(k=>k.N)),A=j<W.n-1?sMbE(W,j,t0).M:0,B=j?sMbE(W,j-1,t0).M:0;return{N0,N1,nu:Math.max(0,N1)*1e3/(c*c*D.fcd),M:.65*Math.max(A,B)};}
/* ---------- murs (§5.4.2.4 et §5.4.3.4) ---------- */
/* hauteur critique au pied */
function hcrE(W,w){const lw=w.L+W.c[0]/1000,hs=W.h[0]-W.E[0].hd/1000;return Math.min(Math.max(lw,W.Ht/6),2*lw,(W.n<=6?1:2)*hs);}
/* moment et effort tranchant du séisme, avec les enveloppes de la norme ; vl et ml : valeurs du calcul au niveau j */
function envE(W,w,j,ml,vl,fM,fV,al){const H=W.zf[W.n-1],z=j?W.zf[j-1]:0,lw=w.L+W.c[0]/1000,M=Math.max(ml,fM(0)*Math.min(1,1-(z-al/1000)/H));let V=1.5*vl;if(H/lw>2&&z>H/3){let i=0;while(i<W.n-1&&W.zf[i]<H/3)i++;const V3=1.5*fV(i),Vt=.75*fV(0);V=Math.max(V,V3+(Vt-V3)*(z-H/3)/(2*H/3));}return{M,V};}
/* zone de bout confinée : longueur lc depuis le bord du mur */
function zonE(W,m,b){const D=W.E[m.j].D,c=m.c,t=m.t,lw=m.hw,es=D.fyd/D.Es,ov=m.ve.A/1000/t*D.fyd/D.fcd,nu=m.nu,b0=c-2*D.cn-8,xu=(nu+ov)*lw*c/b0,l=Math.max(.15*lw,1.5*t),q=m.R&&m.R.k.k==='e'?Math.min(1,m.R.q):1,mu=W.du.muF(q),conf=nu>.15,w=conf?Math.max(.08,30*mu*(nu+ov)*es*c/b0-.035):.08,e=.0035+.1*w,lc=Math.max(l,conf?xu*(1-.0035/e):0),lb=Math.max(0,Math.min(Math.ceil((lc-c)/50)*50,Math.floor((lw-2*c)/2/50)*50));void b;
  const nz=lb?Math.ceil(lb/200):0;let dz=12;while(nz&&2*nz*epi(dz)<.005*lb*t&&dz<25)dz=dz===16?20:dz===20?25:dz+2;return{lc,lb,nz,dz,Az:2*nz*epi(dz),conf,xu,ov,mu,w,nu};}
/* ---------- semelles : la fondation reste plus forte que ce qui est dessus (§4.4.2.6) ---------- */
function capSem(W,K,arm){if(!W.dcm||!arm)return K;const D=W.D,c=W.c[0],gR=W.q>3?1.2:1;return K.map(k=>{if(k.k!=='e'||!(k.Ml>0))return k;const O=Math.max(1,mrcE(D,c,arm,k.N)/Math.max(1e-6,k.M1)),a=Math.min(W.q,gR*O),s=k.sg||1;return Object.assign({},k,{M1:k.M1+(a-1)*k.Ml,N:k.N+s*(a-1)*(k.dN||0),aS:a,Om:O});});}
/* longrines entre les semelles (EN 1998-5 §5.4.1.2, EN 1998-1 §5.8.2) */
function lgrE(W){if(!W.dcm||W.T.site==='A')return null;const D=W.D,h=W.n<=3?400:500,b=250,k={B:.3,C:.4,D:.6,E:.6}[W.T.site]||.3,a=W.ag*W.S0[0],N=Math.max(...W.e.cols.map(c=>W.som17(c.i,c.k,0).Ge)),F=k*a*N,d=h-50,A=Math.max(.004*b*d,F*1e3/D.fyd/2);const p=eBarQ(D,A,b,25);return p?{b,h,k,a,N,F,A,p}:null;}
/* choix des barres d'un poteau ductile (§5.4.3.2) : 1 % au moins, une barre au milieu de chaque côté, νd ≤ 0,65, MRc assez grand aux nœuds */
function potD(D,a,l0,K,X){if(X.nu>.65+1e-9)return null;const Ac=a*a,Nx=K.reduce((s,c)=>Math.max(s,c.N),0),mn=Math.max(.1*Nx*1e3/D.fyd,.01*Ac);
  for(const[q,fi,A]of BAD){const L=a-2*(D.cn+8)-fi,jeu=L/(q/4)-fi;if(jeu<60||L/(q/4)>200||A<mn-1e-6||A>.03*Ac)continue;if(X.M>0){const m=nmE(D,a,q,fi);if(Math.min(m(X.N0),m(X.N1))<X.M-1e-6)continue;}const v=potE1(D,a,l0,q,fi,K,1);if(v.q>1+1e-9)continue;return{nb:q,d:fi,As:A,k:q/4+1,rm:mn/Ac,Amin:mn,txt:`${q}Φ${fi}`,v};}return null;}
/* vérifications propres à la classe DCM */
function chkDuc(W,add,cp){const D=W.D,A=[];for(const r of W.pot)for(const t0 of W.typ){const o=r.t[t0];if(o.j===r.j&&o.arm&&o.dc)A.push({r,o,t0});}const lb=a=>`${t(NT12[a.t0])} · ${t('niveau {0}',a.r.j+1)}`;
  const J=A.filter(a=>a.o.dc.r!=null);if(J.length){const w=J.reduce((a,x)=>x.o.dc.r<a.o.dc.r?x:a);add('pot',()=>t('Poteaux plus forts que les poutres (EN 1998-1 §4.4.2.3)'),w.o.dc.r>=1.3-1e-3,`${lb(w)} · ΣMRc / ΣMRb = ${f(w.o.dc.r,2)} ${w.o.dc.r>=1.3-1e-3?'≥':'<'} ${f(1.3,1)}`,'Agrandir les poteaux.',1.3/w.o.dc.r);}
  if(A.length){const w=A.reduce((a,x)=>x.o.dc.nu>a.o.dc.nu?x:a);add('pot',()=>t('Poteaux pas trop écrasés sous séisme (EN 1998-1 §5.4.3.2.1)'),w.o.dc.nu<=.65+1e-9,`${lb(w)} · νd = ${cp(w.o.dc.nu,.65,'',2)}`,'Agrandir les poteaux.',w.o.dc.nu/.65);}
  const B=W.pou.filter(p=>p.duc&&p.cd);if(B.length){const w=B.reduce((a,p)=>p.V/p.VRm>a.V/a.VRm?p:a);add('lat',()=>t('Effort tranchant des poutres, les deux bouts pliés (EN 1998-1 §5.4.2.2)'),B.every(p=>p.sh.okB),`V = ${cp(w.V,w.VRm,'kN')}`,'Augmenter la hauteur des poutres.',w.V/w.VRm);}
  add('lat',()=>t('Acier de classe B ou C (EN 1998-1 §5.3.2)'),!/A$/.test(D.acier),D.acier,'L’acier de classe A casse trop vite : prendre B500B ou B500C.',/A$/.test(D.acier)?2:0);
  const M=(W.mur||[]);if(M.length){const m=M.reduce((a,x)=>x.nu>a.nu?x:a);add('mur',()=>t('Murs pas trop écrasés sous séisme (EN 1998-1 §5.4.3.4.1)'),m.nu<=.4+1e-9,`${m.w.nm} · νd = ${cp(m.nu,.4,'',2)}`,'Épaissir le mur.',m.nu/.4);const Z=(W.b17||[]).flatMap(q=>[...q.values()]).filter(b=>b.zo);if(Z.length)add('mur',()=>t('Bouts des murs assez serrés au pied (EN 1998-1 §5.4.3.4.2)'),Z.every(b=>!b.cd.ko),'✓','Épaissir le mur ou agrandir les poteaux du bout.',Z.some(b=>b.cd.ko)?2:0);}}
