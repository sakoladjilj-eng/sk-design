/* ================= La preuve : le même projet recalculé par une seconde méthode, et des exemples publiés =================
   Rien de ce qui suit n'appelle les fonctions du calcul principal pour trouver ses propres résultats :
   poutres : le calcul utilise l'équation des trois moments ; ici, la répartition des moments nœud par nœud (Hardy Cross) sur la charge réelle ;
   dalles à deux sens : le calcul lit un tableau ; ici, l'équation de la plaque mince résolue point par point sur une grille ;
   sections : le calcul prend le bloc rectangulaire ; ici, la section est coupée en tranches minces avec la vraie courbe du béton ;
   poteaux : même découpage en tranches, avec chaque barre à sa place. */
const PV={tab:'pro',c:null,k:null};
/* ---------- matériaux ---------- */
const pvEC=D=>/^B\d/.test(D.acier||'');
function pvLaw(D,fy){return pvEC(D)?{f:D.fcd,e0:.002,eu:.0035,fy:D.fyd,Es:2e5}:{f:D.fc,e0:.002,eu:.0033,fy:fy||D.fy,Es:2e5};}
const pvSc=(L,e)=>e<=0?0:e<L.e0?L.f*(1-(1-e/L.e0)**2):L.f,pvSs=(L,e)=>Math.max(-L.fy,Math.min(L.fy,e*L.Es));
/* efforts d'une section pour un axe neutre x (compression en haut) ; w(y) : largeur ; T : barres [y depuis le haut, aire] */
function pvSec(L,h,w,T,x){let N=0,M=0;const n=300,H=Math.min(h,x),dy=H/n;for(let i=0;i<n;i++){const y=(i+.5)*dy,s=pvSc(L,L.eu*(1-y/x))*w(y)*dy;N+=s;M+=s*(h/2-y);}
  for(const[y,A]of T){const e=L.eu*(1-y/x),s=(pvSs(L,e)-(e>0?pvSc(L,e):0))*A;N+=s;M+=s*(h/2-y);}return{N,M};}
/* moment résistant en flexion simple ; T en traction seulement si comprimées non données */
function pvMu(L,b,h,bf,hf,T){const w=y=>bf&&y<hf?bf:b;let lo=.5,hi=h;for(let k=0;k<60;k++){const m=(lo+hi)/2;if(pvSec(L,h,w,T,m).N<0)lo=m;else hi=m;}return pvSec(L,h,w,T,(lo+hi)/2).M/1e6;}
/* effort normal résistant à l'excentricité ei */
function pvNu(L,b,h,T,ei){const w=()=>b;let lo=1,hi=6*h;const g=x=>{const r=pvSec(L,h,w,T,x);return r.N<=0?1:r.M-r.N*ei;};for(let k=0;k<70;k++){const m=(lo+hi)/2;if(g(m)>0)lo=m;else hi=m;}return pvSec(L,h,w,T,(lo+hi)/2).N/1e3;}
/* barres d'un poteau carré : k par face, chacune à sa place */
function pvPot(c,n,d,as){const k=n/4+1,A=Math.PI*d*d/4,T=[];for(let i=0;i<k;i++)T.push([as+(c-2*as)*i/(k-1),A*(i===0||i===k-1?k:2)]);return T;}
/* ---------- poutre continue : Hardy Cross, charge quelconque w(t, x) en kN/m, charges concentrées P(t) = [[x, P]…] ---------- */
function pvCross(Ls,w,P){const n=Ls.length,N=400,F=Ls.map((L,t)=>{let a=0,b=0,R=0,W=0;const h=L/N;for(let i=0;i<N;i++){const x=(i+.5)*h,q=w(t,x)*h;a+=q*x*(L-x)**2/L/L;b+=q*x*x*(L-x)/L/L;R+=q*(L-x)/L;W+=q;}for(const[x,p]of P?P(t):[]){a+=p*x*(L-x)**2/L/L;b+=p*x*x*(L-x)/L/L;R+=p*(L-x)/L;W+=p;}return{a:-a,b,R,W};});
  /* moments de bout, positifs dans le sens des aiguilles ; on libère chaque nœud tour à tour */
  for(let it=0;it<400;it++){let e=0;for(let s=0;s<=n;s++){const u=(s>0?F[s-1].b:0)+(s<n?F[s].a:0),k1=s>0?1/Ls[s-1]:0,k2=s<n?1/Ls[s]:0,d=-u;e=Math.max(e,Math.abs(u));if(s>0){const m=d*k1/(k1+k2);F[s-1].b+=m;F[s-1].a+=m/2;}if(s<n){const m=d*k2/(k1+k2);F[s].a+=m;F[s].b+=m/2;}}if(e<1e-9)break;}
  const S=[...Array(n+1)].map((_,s)=>s===0?F[0].a:-F[s-1].b),R=new Array(n+1).fill(0),T=F.map((f0,t)=>{const L=Ls[t],Ma=t?-F[t-1].b:0,Mb=t<n-1?-f0.b:0,V=f0.R+(Mb-Ma)/L;R[t]+=V;R[t+1]+=f0.W-V;let m=Ma,v=V,mx=Ma;const h=L/N,p=(P?P(t):[]).slice().sort((a,b)=>a[0]-b[0]);for(let i=0;i<N;i++){const x0=i*h,q=w(t,x0+h/2)*h;let vv=v;for(const[x,pp]of p)if(x>=x0&&x<x0+h){m+=v*(x-x0);mx=Math.max(mx,m);v-=pp;m+=v*(x0+h-x);vv=null;}if(vv!==null)m+=v*h;m-=q*h/2;v-=q;mx=Math.max(mx,m);}return{Va:V,Vb:f0.W-V,mx};});S[0]=0;S[n]=0;return{S,T,R};}
/* toutes les dispositions de Q, une travée chargée ou non */
function pvEnv(Ls,w,P){const n=Ls.length,o={S:new Array(n+1).fill(0),M:new Array(n).fill(0),V:0,R:new Array(n+1).fill(0)};for(let m=0;m<1<<n;m++){const on=t=>m>>t&1,r=pvCross(Ls,(t,x)=>w(t,x,on(t)),P&&(t=>P(t,on(t))));r.S.forEach((v,i)=>{o.S[i]=Math.min(o.S[i],v);});r.T.forEach((v,i)=>{o.M[i]=Math.max(o.M[i],v.mx);o.V=Math.max(o.V,v.Va,v.Vb);});}return o;}
/* ---------- plaque mince, bords appuyés ou encastrés, ν = 0 ; petit côté 1 en x, grand côté r en y ; coefficients de q·ls² ---------- */
function pvPlq(nL,nC,r,n){const m=Math.max(4,Math.round(n*r)),nx=n-1,ny=m-1,h=1/n,k=r/m,N=nx*ny,B=2*nx,W=2*B+1,A=new Float64Array(N*W),b=new Float64Array(N).fill(1),a=1/h**4,c=1/k**4,e=2/(h*h*k*k),id=(i,j)=>j*nx+i;
  const sg={g:nL>0?1:-1,d:nL>1?1:-1,b:nC>0?1:-1,h:nC>1?1:-1};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=id(i,j),add=(u,v,z)=>{let s=1;if(u===-1||u===nx||v===-1||v===ny)return;if(u===-2){u=0;s=sg.g;}else if(u===nx+1){u=nx-1;s=sg.d;}if(v===-2){v=0;s*=sg.b;}else if(v===ny+1){v=ny-1;s*=sg.h;}A[p*W+id(u,v)-p+B]+=z*s;};
    add(i,j,6*a+6*c+4*e);for(const q of[-1,1]){add(i+q,j,-4*a-2*e);add(i,j+q,-4*c-2*e);add(i+2*q,j,a);add(i,j+2*q,c);for(const z of[-1,1])add(i+q,j+z,e);}}
  for(let p=0;p<N;p++){const d=A[p*W+B];for(let q=p+1;q<=Math.min(N-1,p+B);q++){const f0=A[q*W+p-q+B]/d;if(!f0)continue;for(let c0=p;c0<=Math.min(N-1,p+B);c0++)A[q*W+c0-q+B]-=f0*A[p*W+c0-p+B];b[q]-=f0*b[p];}}
  const w=new Float64Array(N);for(let p=N-1;p>=0;p--){let s=b[p];for(let q=p+1;q<=Math.min(N-1,p+B);q++)s-=A[p*W+q-p+B]*w[q];w[p]=s/A[p*W+B];}
  const g=(i,j)=>i<0||j<0||i>=nx||j>=ny?0:w[id(i,j)],o={mx:0,my:0,px:0,py:0};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){o.mx=Math.max(o.mx,-(g(i+1,j)-2*g(i,j)+g(i-1,j))/h/h);o.my=Math.max(o.my,-(g(i,j+1)-2*g(i,j)+g(i,j-1))/k/k);}
  if(nL)for(let j=0;j<ny;j++)o.px=Math.max(o.px,2*g(0,j)/h/h);if(nC)for(let i=0;i<nx;i++)o.py=Math.max(o.py,2*g(i,0)/k/k);return o;}
const PVQ={};
function pvPl(nL,nC,r){const q=[nL,nC,r.toFixed(4)].join();if(PVQ[q])return PVQ[q];const a=pvPlq(nL,nC,r,12),b=pvPlq(nL,nC,r,24),o={};for(const k in a)o[k]=b[k]+(b[k]-a[k])/3;return PVQ[q]=o;}
/* ---------- lignes ---------- */
/* ty : 'e' effort (la seconde méthode ne doit pas trouver plus), 'r' résistance (elle ne doit pas trouver moins), 'b' bilan */
function pvL(lab,u,a,b,ty,how,dg){const e=b?(a-b)/Math.abs(b):0,tol=.03,ok=ty==='b'?Math.abs(e)<=tol:ty==='e'?e>=-tol:e<=tol;return{lab,u,a,b,ty,how,dg:dg==null?1:dg,e,ok,sur:ok&&Math.abs(e)>tol};}
const pvBar=x=>{const g=groupes(x);return g.reduce((a,o)=>a+o.n*area(o.d),0);};
/* flexion : section du logiciel et section en tranches, avec les barres posées */
function pvFlx(D,lab,A,b,h0,h,bf,hf,fy){let a;if(!(A>0)||!(h0>0))return null;const L=pvLaw(D,fy);if(pvEC(D)){const B=bf||b;let y=A*D.fyd/(B*D.fcd);if(bf&&y>hf){const A2=(bf-b)*hf*D.fcd;y=(A*D.fyd-A2)/(b*D.fcd);a=(A2*(h0-hf/2)+b*y*D.fcd*(h0-y/2))/1e6;}else a=A*D.fyd*(h0-y/2)/1e6;}else a=sgMu(A,bf||b,h0,D,fy||D.fy);
  return pvL(lab,'kN·m',a,pvMu(L,b,h,bf,hf,[[h0,A]]),'r','tr');}
function pvProjet(m){const L=[],P=x=>x&&L.push(x);if(mB(m)===21)return dxHors(m,XD[m].R,()=>acPv());
  if(m===1){const D=R.D,p=R.pp,s=R.sec,d=R.dalle,reg=!D.irr&&!(R.chg&&R.chg.actif);
    if(reg){const l=D.Ly/1000,Ls=new Array(D.ny).fill(l),pk=on=>[...Array(D.n_sec-1)].map((_,k)=>[l*(k+1)/D.n_sec,p.G+(on?p.Q:0)]),e=pvEnv(Ls,()=>0,(t,on)=>pk(on)),mb=Math.abs(p.E.MBmin[0]);
      P(pvL(t('KL1 : moment en travée de rive'),'kN·m',p.E.M1max[0],e.M[0],'e','cr'));P(pvL(t('KL1 : moment sur le premier appui'),'kN·m',mb,-e.S[1],'e','cr'));}
    if(!D.ela){const eq=(X,lab,q,k)=>{const c=n=>Math.abs((X.rows.find(r=>r.section===n)||{}).coef||0),r=X.rows.find(r=>r.section==='1');if(!r)return;P(pvL(lab,'kN·m',(c('1')+(c('A')+c('B'))/2)*q*(r.l0/1000)**2,q*(r.l0/1000)**2/8,'e','eq'));};eq(d,t('Dalle : équilibre de la travée de rive'),d.q);eq(s,t('L1 : équilibre de la travée de rive'),s.q);}
    const big=X=>X.rows.filter(r=>pose[r.k]).reduce((a,r)=>!a||Math.abs(r.M)>Math.abs(a.M)?r:a,null),dr=big(d),A1=x=>{const q=lirePas(x);return q?area(q.d)*1000/q.s:0;};
    if(dr)P(pvFlx(D,`${t('Dalle')} : ${t('moment résistant, {0}',tx(pose[dr.k]))}`,A1(pose[dr.k]),1000,d.h0,d.h,0,0,D.fy_dalle));
    for(const[X,nm,h]of[[s,'L1',D.h_sec],[p,'KL1',D.h_pp]])for(const g of[1,-1]){const r=X.rows.filter(r=>r.M*g>0&&pose[r.k]).reduce((a,r)=>!a||Math.abs(r.M)>Math.abs(a.M)?r:a,null),bw=nm==='L1'?D.b_sec:D.b_pp;if(!r)continue;const A=pvBar(pose[r.k]);P(pvFlx(D,`${nm}, ${t(g>0?'en travée':'sur appui')} : ${t('moment résistant, {0}',tx(pose[r.k]))}`,A,bw,r.h0,h,g>0?r.b:0,D.h_dalle));}
    const ev=EV['pot:L'],fc=ev&&ev.v.fc,g=groupes(pose['pot:L']||'')[0];if(fc&&fc.length&&g&&groupes(pose['pot:L']).length===1){const x=fc.reduce((a,b)=>b.q>a.q?b:a);P(pvL(t('Poteau : N résistant avec e = {0} mm',f(x.dy.ei,0)),'kN',x.Nux,pvNu(pvLaw(D),D.poteau,D.poteau,pvPot(D.poteau,nb16(pose['pot:L']),g.d,x.as),x.dy.ei),'r','tr',0));}
    P(pvPhi(D,R.pot));}
  if(m===2){const R2=M2.R,D=R2.D,S=R2.S;
    {let s=0,W=0;for(const c of R2.pot.cols)s+=c.N1;for(const p of S.P)W+=(p.G+p.Q)*p.a*p.b/1e6;for(const b of[...R2.PX,...R2.PY])W+=D.gG*(b.own+(b.wc||0))*b.Ls.reduce((a,v)=>a+v,0);W+=R2.pot.pp*R2.pot.cols.length;const T=!(R2.TR||[]).length;if(T)P(pvL(t('Bilan : charges du plancher et réactions des poteaux'),'kN',s,W,'e','bi',0));}
    const T0=S.T.filter(x=>!x.p.trE).reduce((a,x)=>!a||x.p.Ms>a.p.Ms?x:a,null);if(T0){const p=T0.p,[nL,nC]=p.key.split('-').map(Number),c=pvPl(nL,nC,Math.min(2,p.r)),c0=pvPl(0,0,Math.min(2,p.r)),l2=(p.ls/1000)**2,nu=D.nu,i=S.T.indexOf(T0)+1;
      P(pvL(t('Dalle LB{0} : moment en travée, sens court',i),'kN·m/m',p.Ms,((c.mx+nu*c.my)*(p.G+p.Q/2)+(c0.mx+nu*c0.my)*p.Q/2)*l2,'e','pl',2));P(pvL(t('Dalle LB{0} : moment en travée, sens long',i),'kN·m/m',p.Ml,((c.my+nu*c.mx)*(p.G+p.Q/2)+(c0.my+nu*c0.mx)*p.Q/2)*l2,'e','pl',2));if(nL)P(pvL(t('Dalle LB{0} : moment sur appui',i),'kN·m/m',Math.abs(p.Mps),c.px*(p.G+p.Q)*l2,'e','pl',2));
      P(pvFlx(D,`LB${i} : ${t('moment résistant, {0}',T0.s.prop)}`,T0.s.Apr,1000,T0.s.h0,D.h_dalle,0,0,D.fy_dalle));}
    for(const B of R2.B){const b=B.list.reduce((a,x)=>x.gG+x.qQ>a.gG+a.qQ?x:a);if(b.n>6)continue;const w=(t,x,on)=>b.grp[t].reduce((a,o)=>a+(o.F.a&&o.c?Math.min(x,b.Ls[t]-x,o.c/2):o.F.fn(x))*(o.G+(on?o.Q:0)),D.gG*(b.own+(b.wc||0))),e=pvEnv(b.Ls,w),nm=m2BN(B.nom),mm=Math.max(...b.env.Mmax),ms=Math.max(...b.env.Mmin.map(v=>-v));
      P(pvL(`${nm} : ${t('moment en travée')}`,'kN·m',mm,Math.max(...e.M),'e','cr'));if(b.n>1)P(pvL(`${nm} : ${t('moment sur appui')}`,'kN·m',ms,Math.max(...e.S.map(v=>-v)),'e','cr'));P(pvL(`${nm} : ${t('effort tranchant')}`,'kN',Math.max(...b.env.Vmax),e.V,'e','cr'));
      for(const g of[0,1]){const r=B.rows.filter(r=>!!r.ap===!!g).reduce((a,r)=>!a||Math.abs(r.M)>Math.abs(a.M)?r:a,null);if(r)P(pvFlx(D,`${nm}, ${t(g?'sur appui':'en travée')} : ${t('moment résistant, {0}',tx(r.prop))}`,r.Apr,B.b,r.h0,B.h,g?0:r.b,D.h_dalle));}}
    const q=R2.pot,x=q.fw;if(x&&q.pn)P(pvL(t('Poteau : N résistant avec e = {0} mm',f(x.dy.ei,0)),'kN',x.Nux,pvNu(pvLaw(D),D.poteau,D.poteau,pvPot(D.poteau,q.pn,q.pd,x.as),x.dy.ei),'r','tr',0));P(pvPhi(D,q));}
  if(m===3){const X=M3.R,D=X.D;if(!X.ela&&X.T.length>1&&!X.irr){const T=X.T[0],a=X.S[0],b=X.S[1];if(T.src==='coef'||Number.isFinite(T.c))P(pvL(t('Dalle : équilibre de la travée de rive'),'kN·m/m',Math.abs(T.M)+(Math.abs(a.bal?0:a.M||0)+Math.abs(b.M||0))/2,T.p*(T.l0/1000)**2/8,'e','eq',2));}
    for(const[A,k]of[[X.T,'en travée'],[X.S,'sur appui']]){const r=A.filter(x=>Math.abs(x.M)>1e-6&&x.Apr).reduce((a,x)=>!a||Math.abs(x.M)>Math.abs(a.M)?x:a,null);if(r)P(pvFlx(D,`${t('Dalle')}, ${t(k)} : ${t('moment résistant, {0}',r.prop)}`,r.Apr,1000,r.h0,X.h,0,0,D.fy_dalle));}}
  if(m>3){const X=XM.R,D=X.D,S=new Set();for(const l of X.lines||[]){const o=l.o;if(!o||!(o.Apr>0)||!(Math.abs(o.M)>1e-6))continue;const ds=/@/.test(o.prop||''),h0=o.h0||o.d;if(!(h0>0))continue;const k=[o.prop,h0,o.b].join();if(S.has(k))continue;S.add(k);const lab=typeof l.lab==='function'?l.lab():t(l.lab||''),el=X.cel.find(c=>c.id===l.el),b=ds?1000:(o.bw||o.b),bf=!ds&&o.bw&&o.b>o.bw?o.b:!ds&&o.bT&&!o.ap&&o.bT>o.b?o.bT:0,h=o.h||h0+30,hf=o.hf||D.hf||D.h_dalle||0;
      const r=pvFlx(D,`${el?el.nm()+' : ':''}${t('moment résistant, {0}',tx(o.prop))}`,o.Apr,b,h0,h,bf,hf,ds&&D.fy_dalle);P(r);if(L.length>9)break;}
    if(m===7){const E=(X0,nm)=>{const n=X0.L.length;if(n>6)return;/* chaque file avec ses vraies charges, puis la plus défavorable */const un=Z=>{const w=(t,x,on)=>1.35*gK(Z.G,t).w+(on?1.5*gK(Z.Q,t).w:0),p=(t,on)=>{const q=gK(Z.Q,t).P;return gK(Z.G,t).P.map(([x,g],k)=>[x,1.35*g+(on&&q[k]?1.5*q[k][1]:0)]);};return pvEnv(X0.L,w,p);},e=[X0,...(X0.Z||[])].map(un).reduce((a,b)=>({S:a.S.map((v,i)=>Math.min(v,b.S[i])),M:a.M.map((v,i)=>Math.max(v,b.M[i]))})),mm=Math.max(...X0.E.T.map(z=>z.M)),ms=Math.max(...X0.E.S.map(z=>-z.M));L.unshift(pvL(`${nm} : ${t('moment en travée')}`,'kN·m',mm,Math.max(...e.M),'e','cr'),pvL(`${nm} : ${t('moment sur appui')}`,'kN·m',ms,Math.max(...e.S.map(v=>-v)),'e','cr'));};E(X.pp,t('Poutre principale'));E(X.ps,t('Poutre secondaire'));}
    /* plancher à grands panneaux : la dalle en plaque mince, chaque file de poutres avec ses vrais trapèzes ; une file dont le poteau a glissé n'est pas comparée ici */
    if(m===10){const Z=[],O=X.da,T0=O.T.filter(x=>!(X.TR||[]).some(o=>x.list.some(p=>p.i===o.i&&p.j===o.j))).reduce((a,x)=>!a||x.p.u.s>a.p.u.s?x:a,null);
      if(T0){const p=T0.p,[nL,nC]=p.key.split('-').map(Number),r=Math.min(2,p.r),c=pvPl(nL,nC,r),c0=pvPl(0,0,r),l2=(p.ls/1000)**2,nu=.2,G=D.gG*p.g0,Q=D.gQ*p.q0,nm=nT10(T0);
        Z.push(pvL(`${nm} : ${t('moment en travée, sens court')}`,'kN·m/m',p.u.s,((c.mx+nu*c.my)*(G+Q/2)+(c0.mx+nu*c0.my)*Q/2)*l2,'e','pl',2),pvL(`${nm} : ${t('moment en travée, sens long')}`,'kN·m/m',p.u.l,((c.my+nu*c.mx)*(G+Q/2)+(c0.my+nu*c0.mx)*Q/2)*l2,'e','pl',2));if(nL)Z.push(pvL(`${nm} : ${t('moment sur appui')}`,'kN·m/m',p.u.ps,c.px*(G+Q)*l2,'e','pl',2));}
      for(const k of X.bm){const o=X[k],F=X.F0.filter(l=>l.ty===k);if(!o||!F.length||F.some(l=>l.sp.length>6||l.sp.some(s=>s.K)))continue;const V=new Map();for(const l of F){const q=JSON.stringify(l.sp.map(s=>[s.l,s.w,s.F,s.Fq]));if(!V.has(q))V.set(q,l.sp);}
        const tz=(F,s,x)=>F.reduce((a,z)=>a+z.p*Math.min(1,x/z.a,(s.l-x)/z.a),0),e=[...V.values()].map(S=>pvEnv(S.map(s=>s.l),(j,x,on)=>{const s=S[j];return D.gG*(s.w+D.g*tz(s.F,s,x))+(on?D.gQ*D.q_k*tz(s.Fq||s.F,s,x):0);})),nm=t(M10B[k]);
        Z.push(pvL(`${nm} : ${t('moment en travée')}`,'kN·m',Math.max(...o.E9.flatMap(E=>E.T.map(z=>z.M))),Math.max(...e.flatMap(r=>r.M)),'e','cr'));if(F.some(l=>l.sp.length>1))Z.push(pvL(`${nm} : ${t('moment sur appui')}`,'kN·m',Math.max(...o.E9.flatMap(E=>E.S.map(z=>-z.M))),Math.max(...e.flatMap(r=>r.S.map(v=>-v))),'e','cr'));}
      L.unshift(...Z);}
    if(m===6||m===8){const F=m===6?X:X.F;}}
  return L.filter(Boolean);}
/* flambement : le tableau du code, et la formule approchée 1 / (1 + 0,002 (l0/b − 8)²) */
function pvPhi(D,P){const r=P.l0/D.poteau;return r>4&&r<20?pvL(t('Poteau : coefficient de flambement φ'),'',P.phi,r<=8?1:1/(1+.002*(r-8)**2),'b','ph',3):null;}
const PVH={cr:'moments répartis nœud par nœud, charge réelle, toutes les positions de Q',tr:'section coupée en 300 tranches, vraie courbe du béton',pl:'équation de la plaque mince, résolue sur une grille',eq:'équilibre : appuis et travée portent au moins q l² / 8',bi:'somme de toutes les charges',ph:'formule approchée du flambement',as:'méthode des sections : la ferme coupée en deux, à la main',ab:'total des charges, partagé entre les deux appuis',av:'travaux virtuels, barre par barre',aw:'équilibre de toute la halle poussée par le vent'};
/* ---------- exemples publiés ---------- */
const PVS={st:['Exemple de vérification GB 50017-2017 de Bentley, STAAD.Pro','https://docs.bentley.com/LiveContent/web/STAAD.Pro%20Help-v20/en/GUID-3715A531-FD68-4218-9C46-FFA9C89FCF13.html'],ks:['Manuel de l’examen chinois des ingénieurs structure, 2014 (2014全国一、二级注册结构工程师专业考试教程)','https://m.origin.qq.com/read/1025614805/21'],ex:['Corrigé d’exercices de béton armé, chapitre 3 (混凝土第3章习题解答)','https://max.book118.com/html/2017/0429/103213256.shtm'],jr:['Commission européenne, JRC, Eurocode 2 : exemples calculés','https://law.resource.org/pub/eu/eurocode/guidance/1110_WS_EC2.pdf']};
const pvD=(b,a,o)=>derive(Object.assign({},DEF,{beton:b,acier:a},o||{}));
/* [source, numéro, sujet, données, unité, valeur publiée, fonction qui rejoue avec le logiciel, décimales] */
const PVX=[
['ex','3.1','Poutre rectangulaire, acier tendu','250 × 500 · C30 · HRB400 · M = 260 kN·m','mm²',2015.47,()=>flexion(260,250,460,pvD('C30','HRB400')).As,0],
['ks','2.3-3','Dalle simple, acier par mètre','h = 120 · C30 · HPB300 · 4,2 m · g 3,6 · q 2','mm²/m',600,()=>flexion((1.2*3.6+1.4*2)*4.2**2/8,1000,100,pvD('C30','HPB300')).As,0],
['ks','2.3-6','Poutre avec barres en haut, moment maximal','250 × 600 · C30 · HRB400 · 2Φ16 en haut','kN·m',506,()=>{const D=pvD('C30','HRB400'),x=xiB(D)*560;return sgMu(D.fc*250*x/D.fy+402,250,560,D,D.fy,402,40);},0],
['ks','2.4-1','Poteau, coefficient de flambement','400 × 400 · H = 5,1 m · l0 = 1,25 H','',.87,()=>phiDe(1.25*5100/400),3],
['ks','2.4-3','Poteau excentré, excentricité ei','300 × 400 · C30 · N = 300 kN · M = 189 kN·m · 5 m','mm',692,()=>pvExc(300,189,300,400,40,5,'C30'),1],
['ks','2.4-5','Poteau excentré, excentricité ei','400 × 600 · C30 · N = 500 kN · M = 298 kN·m · 6,5 m','mm',663.7,()=>pvExc(500,298,400,600,40,6.5,'C30'),1],
['ks','2.4-9','Poteau, hors du plan, N résistant','250 × 550 · C30 · φ = 0,81 · 4Φ22 et 2Φ14','kN',1913,()=>{const D=pvD('C30','HRB400');return .9*phiDe(18)*(D.fc*250*550+D.fy*(1520+308))/1e3;},0],
['ks','2.6-1','Cisaillement, limite de la section','200 × 460 · C20','kN',220.8,()=>etrBase(205.2,200,460,pvD('C20','HRB400',{acier_etr:'HPB300',h_dalle:0}),500).lim,1],
['ks','2.6-1','Cisaillement, part du béton','200 × 460 · C20','kN',70.84,()=>etrBase(205.2,200,460,pvD('C20','HRB400',{acier_etr:'HPB300',h_dalle:0}),500).Vc,2],
['ks','2.6-3','Cisaillement, limite de la section','250 × 640 · C30','kN',572,()=>etrBase(343.75,250,640,pvD('C30','HRB400',{h_dalle:0}),700).lim,1],
['ks','2.6-4','Cisaillement avec étriers Φ6@120','250 × 360 · C20 · HPB300','kN',115.146,()=>{const e=etrBase(114.15,250,360,pvD('C20','HRB400',{acier_etr:'HPB300',h_dalle:0}),400);return etrVcs(e,6,120);},2],
['ks','2.6-1','Cisaillement avec étriers Φ8@130','200 × 460 · C20 · HPB300','kN',167,()=>{const e=etrBase(205.2,200,460,pvD('C20','HRB400',{acier_etr:'HPB300',h_dalle:0}),500);return etrVcs(e,8,130);},1],
['ks','2.7-1','Torsion, module Wt','500 × 500','cm³',41666.667,()=>torSec(500,500,100,50,153,pvD('C25','HRB400')).Wt/1e3,0],
['ks','2.7-2','Torsion, module Wt de l’âme','250 × 500','cm³',13020.833,()=>torSec(250,500,100,15,80,pvD('C30','HRB400')).Wt/1e3,0],
['ks','2.7-3','Torsion, module Wt de l’âme','300 × 500','cm³',18000,()=>torSec(300,500,80,20,80,pvD('C20','HRB400')).Wt/1e3,0],
['ks','2.6-6','Poteau au cisaillement, limite','300 × 360 · C30','kN',386.1,()=>etrBase(170,300,360,pvD('C30','HRB400',{h_dalle:0}),400).lim,1],
['ks','2.8-1','Poinçonnement, effort','6 × 6 m · poteau 450 · h0 = 180 · 28,2 kN/m²','kN',996.7,()=>28.2*(36-(.45+2*.18)**2),1],
['ks','2.8-1','Poinçonnement, résistance du béton','poteau 450 · h0 = 180 · C25','kN',403.25,()=>.7*pvD('C25','HRB400').ft*4*(450+180)*180/1e3,2],
['ks','2.8-2','Poinçonnement, effort','5,5 × 5,5 m · poteau 400 · h0 = 135 · 25 kN/m²','kN',745.03,()=>25*(5.5**2-(.4+2*.135)**2),1],
['ks','2.8-2','Poinçonnement près d’une ouverture','poteau 400 · h0 = 135 · C30 · um − 242','kN',256.5,()=>.7*pvD('C30','HRB400').ft*(4*(400+135)-242)*135/1e3,1],
['jr','3.2','Poutre en T, acier en travée','C25/30 · B500 · M = 89,3 kN·m · d = 372 · beff = 2611','mm²',556,()=>eFlex(eDer({beton:'C25/30',acier:'B500B'},{}),89.3,2611,372,250,180).As,0],
['jr','3.2','Poutre, acier sur appui','C25/30 · B500 · M = 132,9 kN·m · 250 × 372','mm²',947,()=>eFlex(eDer({beton:'C25/30',acier:'B500B'},{}),132.9,250,372).As,0],
['jr','3.2','Cisaillement, béton seul','250 × 372 · C25/30 · ρ = 0,61 %','kN',47.9,()=>pvJr().VRc,1],
['jr','3.2','Cisaillement, bielles de béton','250 × 372 · C25/30','kN',259.8,()=>pvJr().VRm,1],
['jr','3.2','Cisaillement, cadres par mètre','V = 115,52 kN · B500','mm²/m',317,()=>pvJr().As,0],
['jr','3.4','Poinçonnement, périmètre à 2d','poteau 500 × 500 · d = 164','mm',4061,()=>4*500+4*Math.PI*164,0],
['jr','3.4','Poinçonnement, contrainte de calcul','V = 705 kN · β = 1,15 · d = 164','N/mm²',1.22,()=>1.15*705e3/(4*500+4*Math.PI*164)/164,2],
['jr','3.4','Poinçonnement, résistance du béton','C25/30 · d = 164 · ρ = 0,83 %','N/mm²',.66,()=>eVc(eDer({beton:'C25/30',acier:'B500B'},{}),164,.0083),2],
['st','32','Double cornière, élancement avec torsion','2L100×7 · λy = 72,57','',79.42,()=>gbLyz(72.57,ac2L(ACGB.L.find(q=>q.nom==='L100×7'),14)),2],
['st','32','Double cornière, coefficient φ dans le plan','Q235 · λx = 97,33','',.572,()=>gbPhi(97.33,'Q235','b'),3],
['st','32','Double cornière, coefficient φ avec torsion','Q235 · λyz = 79,42','',.692,()=>gbPhi(79.42,'Q235','b'),3],
['st','32','Double cornière comprimée, part utilisée','N = 416,2 kN · L = 3005 mm · Q235','',1.23,()=>{const q=ac2L(ACGB.L.find(q=>q.nom==='L100×7'),14);return 416200/(gbPhi(3005/q.ix,'Q235','b')*q.A*215);},2]];
const pvJr=()=>eShear(eDer({beton:'C25/30',acier:'B500B',expo:'XC1'},{}),115.52,115.52,250,400,372,.0061*250*372);
/* excentricité de calcul d'un poteau rectangulaire (GB 50010 §6.2.3, §6.2.4), M1 = M2 */
function pvExc(N,M,b,h,a,lc,bt){const D=pvD(bt,'HRB400'),ea=Math.max(20,h/30),z=Math.min(1,.5*D.fc*b*h/(N*1e3)),e=1+(lc*1000/h)**2*z/(1300*(M*1e3/N+ea)/(h-a));return e*M*1e3/N+ea;}
/* ---------- page ---------- */
const pvSg=e=>Math.abs(e)<.0005?`${f(0,1)} %`:`${e>=0?'+':'−'} ${f(Math.abs(e)*100,1)} %`;
function pvTab(L){return lignes([[t('Valeur')],[t('Logiciel'),1],[t('Seconde méthode'),1],[t('Écart'),1]],L.map(r=>[`${esc(r.lab)}<br><small class="mut">${esc(t(PVH[r.how]))}</small>`,`${f(r.a,r.dg)} ${esc(r.u)}`,`${f(r.b,r.dg)}`,`<span class="${r.ok?'ok':'ko'}">${r.ok?'✓':'!'} ${pvSg(r.e)}</span>${r.sur?`<br><small class="mut">${t('côté sûr')}</small>`:''}`]));}
const pvRes=L=>{const k=L.filter(r=>!r.ok).length,mx=Math.max(0,...L.filter(r=>r.ok&&!r.sur).map(r=>Math.abs(r.e)));return`<p class="pvr ${k?'ko':'ok'}"><b>${k?t('{0} valeur(s) à regarder sur {1}',k,L.length):t('{0} valeurs recalculées, {0} confirmées',L.length)}</b><span>${k?t('L’écart dépasse 3 % du côté défavorable.'):`${t('Plus grand écart : {0} %.',f(mx*100,1))}${L.some(r=>r.sur)?` ${t('Quand l’écart est plus grand, le logiciel est du côté sûr.')}`:''}`}</span></p>`;};
function pvPro(){const L=PV.c||(PV.c=pvProjet(PV.m));return L.length?pvRes(L)+pvTab(L)+`<p class="mut stx">${t('La seconde méthode est écrite à part et ne reprend aucun résultat de la première. Un écart de moins de 3 % vient des arrondis et des tableaux.')}</p>`:`<p class="mut">${t('Rien à comparer pour ce projet.')}</p>`;}
function pvExo(){if(!PV.x)return`<p class="stx">${t('{0} résultats déjà publiés dans des manuels et des guides. Le logiciel les refait, avec les données d’origine.',PVX.length)}</p><div class="acts"><button class="go" data-pv="ex">${t('Refaire les {0} exemples',PVX.length)}</button></div>`;
  const L=PV.x,k=L.filter(r=>Math.abs(r.e)>.03).length;return`<p class="pvr ${k?'ko':'ok'}"><b>${t('{0} résultats sur {1} retrouvés à 3 % près',L.length-k,L.length)}</b><span>${t('Plus grand écart : {0} %.',f(Math.max(...L.map(r=>Math.abs(r.e)))*100,1))}</span></p>${lignes([[t('Exemple')],[t('Publié'),1],[t('Logiciel'),1],[t('Écart'),1]],L.map(({x,v,e})=>[`<b>${esc(t(x[2]))}</b><br><small class="mut">${esc(dc6(t(x[3])))} · ${t('exemple')} ${x[1]}</small>`,`${f(x[5],x[7])} ${x[4]}`,f(v,x[7]),`<span class="${Math.abs(e)<=.03?'ok':'ko'}">${Math.abs(e)<=.03?'✓':'!'} ${pvSg(e)}</span>`]))}<h4>${t('Sources')}</h4><ul class="stx">${Object.values(PVS).map(([n,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t(n))}</a></li>`).join('')}</ul><p class="mut stx">${t('Les exemples chinois plus anciens utilisent 1,2 G + 1,4 Q : seules leurs charges changent, les formules de résistance sont les mêmes.')}</p>`;}
function pvOuvre(m){PV.m=m||modAct();PV.c=null;PV.tab='pro';pvMontre();}
function pvMontre(){fen11('pv16',t('La preuve'),`<div class="seg s6" role="group">${[['pro',t('Ce projet')],['ex',t('Exemples publiés')]].map(([k,l])=>`<button data-pv="t:${k}" aria-pressed="${PV.tab===k}">${l}</button>`).join('')}</div><div class="pvb">${PV.tab==='pro'?pvPro():pvExo()}</div>`,'large');}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pv]');if(!b)return;const a=b.dataset.pv;if(a==='o'){pvOuvre();return;}if(a.startsWith('t:')){PV.tab=a.slice(2);pvMontre();return;}
  if(a==='ex'){PV.x=PVX.map(x=>{const v=x[6]();return{x,v,e:(v-x[5])/x[5]};});pvMontre();}});
/* dans la note de calcul */
function pvDoc(m){let L=[];try{L=pvProjet(m);}catch(e){}return L.length?`<section class="fpart"><h2 class="fh2">${esc(t('Contre-vérification par une seconde méthode'))}</h2>${pvRes(L)}${pvTab(L)}</section>`:'';}
Object.assign(TR,{
"La preuve":["The proof","验证"],"Ce projet":["This project","本项目"],"Exemples publiés":["Published examples","已发表算例"],
"Valeur":["Value","数值"],"Logiciel":["Software","软件"],"Seconde méthode":["Second method","第二种方法"],"Écart":["Difference","偏差"],"côté sûr":["safe side","偏于安全"],
"{0} valeur(s) à regarder sur {1}":["{0} value(s) to look at out of {1}","{1} 项中有 {0} 项需查看"],
"{0} valeurs recalculées, {0} confirmées":["{0} values recalculated, {0} confirmed","重新计算 {0} 项，全部吻合"],
"L’écart dépasse 3 % du côté défavorable.":["The difference exceeds 3 % on the unsafe side.","偏差超过 3%，且偏于不安全。"],
"Plus grand écart : {0} %.":["Largest difference: {0} %.","最大偏差：{0}%。"],
"Quand l’écart est plus grand, le logiciel est du côté sûr.":["Where the difference is larger, the software is on the safe side.","偏差较大处，软件结果偏于安全。"],
"La seconde méthode est écrite à part et ne reprend aucun résultat de la première. Un écart de moins de 3 % vient des arrondis et des tableaux.":["The second method is written separately and reuses no result of the first. A difference under 3 % comes from rounding and tables.","第二种方法独立编写，不采用第一种方法的结果。小于 3% 的偏差来自取整和查表。"],
"Rien à comparer pour ce projet.":["Nothing to compare for this project.","本项目没有可比较的数值。"],
"{0} résultats déjà publiés dans des manuels et des guides. Le logiciel les refait, avec les données d’origine.":["{0} results already published in books and guides. The software redoes them with the original data.","书籍和指南中已发表的 {0} 个结果，软件用原始数据重新计算。"],
"Refaire les {0} exemples":["Redo the {0} examples","重算 {0} 个算例"],
"{0} résultats sur {1} retrouvés à 3 % près":["{0} results out of {1} found within 3 %","{1} 个结果中有 {0} 个偏差在 3% 以内"],
"Exemple":["Example","算例"],"exemple":["example","例"],"Publié":["Published","原文"],"Sources":["Sources","来源"],
"Les exemples chinois plus anciens utilisent 1,2 G + 1,4 Q : seules leurs charges changent, les formules de résistance sont les mêmes.":["Older Chinese examples use 1.2 G + 1.4 Q: only their loads change, the resistance formulas are the same.","较早的中国算例采用 1.2G + 1.4Q：仅荷载组合不同，承载力公式相同。"],
"Contre-vérification par une seconde méthode":["Cross-check by a second method","第二种方法校核"],
"Manuel de l’examen chinois des ingénieurs structure, 2014 (2014全国一、二级注册结构工程师专业考试教程)":["Chinese structural engineer exam manual, 2014 (2014全国一、二级注册结构工程师专业考试教程)","2014全国一、二级注册结构工程师专业考试教程"],
"Corrigé d’exercices de béton armé, chapitre 3 (混凝土第3章习题解答)":["Solved reinforced concrete exercises, chapter 3 (混凝土第3章习题解答)","混凝土第3章习题解答"],
"Commission européenne, JRC, Eurocode 2 : exemples calculés":["European Commission, JRC, Eurocode 2: worked examples","欧盟委员会 JRC，欧洲规范 2 算例"],
"moments répartis nœud par nœud, charge réelle, toutes les positions de Q":["moments distributed joint by joint, real load, all positions of Q","力矩分配法，实际荷载，活荷载全部布置"],
"section coupée en 300 tranches, vraie courbe du béton":["section cut in 300 strips, real concrete curve","截面分 300 条带，混凝土真实应力应变曲线"],
"équation de la plaque mince, résolue sur une grille":["thin plate equation, solved on a grid","薄板方程，差分网格求解"],
"équilibre : appuis et travée portent au moins q l² / 8":["balance: supports and span carry at least q l² / 8","平衡：支座与跨中弯矩之和不小于 ql²/8"],
"somme de toutes les charges":["sum of all the loads","全部荷载之和"],"formule approchée du flambement":["approximate buckling formula","稳定系数近似公式"],
"KL1 : moment en travée de rive":["KL1: end span moment","KL1：边跨弯矩"],"KL1 : moment sur le premier appui":["KL1: moment at the first support","KL1：第一内支座弯矩"],
"Dalle : équilibre de la travée de rive":["Slab: end span balance","板：边跨平衡"],"L1 : équilibre de la travée de rive":["L1: end span balance","L1：边跨平衡"],
"moment résistant, {0}":["moment capacity, {0}","受弯承载力，{0}"],
"Poteau : N résistant avec e = {0} mm":["Column: N capacity with e = {0} mm","柱：e = {0} mm 时的轴向承载力"],"Poteau : coefficient de flambement φ":["Column: buckling factor φ","柱：稳定系数 φ"],
"Bilan : charges du plancher et réactions des poteaux":["Balance: floor loads and column reactions","平衡：楼面荷载与柱反力"],
"Dalle LB{0} : moment en travée, sens court":["Slab LB{0}: span moment, short way","板 LB{0}：短向跨中弯矩"],"Dalle LB{0} : moment en travée, sens long":["Slab LB{0}: span moment, long way","板 LB{0}：长向跨中弯矩"],"Dalle LB{0} : moment sur appui":["Slab LB{0}: support moment","板 LB{0}：支座弯矩"],
"moment en travée":["span moment","跨中弯矩"],"moment sur appui":["support moment","支座弯矩"],"effort tranchant":["shear","剪力"],
"Poutre rectangulaire, acier tendu":["Rectangular beam, tension steel","矩形梁，受拉钢筋"],"Dalle simple, acier par mètre":["Simple slab, steel per metre","简支板，每米配筋"],"Poutre avec barres en haut, moment maximal":["Beam with top bars, maximum moment","双筋梁，最大弯矩"],
"Poteau, coefficient de flambement":["Column, buckling factor","柱，稳定系数"],"Poteau excentré, excentricité ei":["Eccentric column, eccentricity ei","偏心受压柱，偏心距 ei"],"Poteau, hors du plan, N résistant":["Column, out of plane, N capacity","柱，平面外承载力"],
"Cisaillement, limite de la section":["Shear, section limit","受剪，截面限制"],"Cisaillement, part du béton":["Shear, concrete part","受剪，混凝土项"],"Cisaillement avec étriers Φ6@120":["Shear with Φ6@120 stirrups","受剪，箍筋 Φ6@120"],"Cisaillement avec étriers Φ8@130":["Shear with Φ8@130 stirrups","受剪，箍筋 Φ8@130"],
"Torsion, module Wt":["Torsion, modulus Wt","受扭，塑性抵抗矩 Wt"],"Torsion, module Wt de l’âme":["Torsion, web modulus Wt","受扭，腹板 Wt"],"Poteau au cisaillement, limite":["Column shear, limit","柱受剪，截面限制"],
"Poinçonnement, effort":["Punching, force","冲切，荷载"],"Poinçonnement, résistance du béton":["Punching, concrete resistance","冲切，混凝土承载力"],"Poinçonnement près d’une ouverture":["Punching near an opening","冲切，邻近洞口"],
"Poutre en T, acier en travée":["T-beam, span steel","T形梁，跨中钢筋"],"Poutre, acier sur appui":["Beam, support steel","梁，支座钢筋"],"Cisaillement, béton seul":["Shear, concrete alone","受剪，仅混凝土"],"Cisaillement, bielles de béton":["Shear, concrete struts","受剪，混凝土压杆"],"Cisaillement, cadres par mètre":["Shear, links per metre","受剪，每米箍筋"],
"Poinçonnement, périmètre à 2d":["Punching, perimeter at 2d","冲切，2d 处周长"],"Poinçonnement, contrainte de calcul":["Punching, design stress","冲切，设计应力"],
"250 × 600 · C30 · HRB400 · 2Φ16 en haut":["250 × 600 · C30 · HRB400 · 2Φ16 at the top","250 × 600 · C30 · HRB400 · 上部 2Φ16"],"6 × 6 m · poteau 450 · h0 = 180 · 28,2 kN/m²":["6 × 6 m · column 450 · h0 = 180 · 28,2 kN/m²","6 × 6 m · 柱 450 · h0 = 180 · 28,2 kN/m²"],"poteau 450 · h0 = 180 · C25":["column 450 · h0 = 180 · C25","柱 450 · h0 = 180 · C25"],"5,5 × 5,5 m · poteau 400 · h0 = 135 · 25 kN/m²":["5,5 × 5,5 m · column 400 · h0 = 135 · 25 kN/m²","5,5 × 5,5 m · 柱 400 · h0 = 135 · 25 kN/m²"],"poteau 400 · h0 = 135 · C30 · um − 242":["column 400 · h0 = 135 · C30 · um − 242","柱 400 · h0 = 135 · C30 · um − 242"],"poteau 500 × 500 · d = 164":["column 500 × 500 · d = 164","柱 500 × 500 · d = 164"]});
