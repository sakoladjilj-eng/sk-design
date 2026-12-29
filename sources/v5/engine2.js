/*ENGINE2*/
/* ---------- portique 3D : poutres principales, poutres secondaires, poteaux encastrés en pied ---------- */
function rect(b,h){const a=Math.min(b,h),c=Math.max(b,h);return{A:b*h*1e-6,Iy:b*h**3/12*1e-12,Iz:h*b**3/12*1e-12,J:(1/3-0.21*a/c*(1-(a/c)**4/12))*a**3*c*1e-12};}
function kLocal(L,E,G,s,tf){const k=[...Array(12)].map(()=>new Float64Array(12)),EA=E*s.A/L,GJ=G*s.J*tf/L,y=E*s.Iy,z=E*s.Iz,L2=L*L,L3=L2*L;
  const set=(i,j,v)=>{k[i][j]=v;k[j][i]=v;};
  set(0,0,EA);set(0,6,-EA);set(6,6,EA);set(3,3,GJ);set(3,9,-GJ);set(9,9,GJ);
  set(1,1,12*z/L3);set(1,5,6*z/L2);set(1,7,-12*z/L3);set(1,11,6*z/L2);set(5,5,4*z/L);set(5,7,-6*z/L2);set(5,11,2*z/L);set(7,7,12*z/L3);set(7,11,-6*z/L2);set(11,11,4*z/L);
  set(2,2,12*y/L3);set(2,4,-6*y/L2);set(2,8,-12*y/L3);set(2,10,-6*y/L2);set(4,4,4*y/L);set(4,8,6*y/L2);set(4,10,2*y/L);set(8,8,12*y/L3);set(8,10,6*y/L2);set(10,10,4*y/L);return k;}
const toLoc=(lam,v)=>lam.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
const toGlob=(lam,v)=>[0,1,2].map(c=>lam[0][c]*v[0]+lam[1][c]*v[1]+lam[2][c]*v[2]);
/* trame libre : indice de la travée qui contient v (P = abscisses des appuis, n travées), comme Math.floor(v/L) */
function segIdx(P,v,n){let i=0;while(i<n-1&&v>=P[i+1]-1e-9)i++;return i;}
function cadre(R){const D=R.D,nx=D.nx,nb=R.dalle.nb,Lx=D.Lx/1000,s=D.Ly/D.n_sec/1000,H=D.H,E=D.Ec*1e3,G=0.4*E,tf=0.1;
  const id=(i,j)=>j*(nx+1)+i,nN=(nx+1)*(nb+1),n=6*nN,bw=6*(nx+2)+6;
  const sPS=rect(D.b_sec,D.h_sec),sPP=rect(D.b_pp,D.h_pp),sPo=rect(D.poteau,D.poteau);
  sPS.Iy=inertieT(D.b_sec,D.h_sec,R.sec.bfm,D.h_dalle)*1e-12;sPP.Iy=inertieT(D.b_pp,D.h_pp,R.pp.bf,D.h_dalle)*1e-12;
  const EX=[[1,0,0],[0,1,0],[0,0,1]],EY=[[0,1,0],[-1,0,0],[0,0,1]],EZ=[[0,0,1],[0,1,0],[-1,0,0]],el=[];
  const irr=!!D.irr,X=irr?D.X.map(v=>v/1000):null,YS=irr?D.YS.map(v=>v/1000):null,ss=irr?D.ss.map(v=>v/1000):null;
  for(let j=0;j<=nb;j++)for(let i=0;i<nx;i++)el.push({t:'ps',j,i,a:id(i,j),b:id(i+1,j),L:irr?D.lx[i]/1000:Lx,lam:EX,s:sPS,x0:irr?X[i]:i*Lx});
  for(let i=0;i<=nx;i++)for(let j=0;j<nb;j++)el.push({t:'pp',i,j,a:id(i,j),b:id(i,j+1),L:irr?ss[j]:s,lam:EY,s:sPP,y0:irr?YS[j]:j*s});
  const cols=[];for(let i=0;i<=nx;i++)for(let k=0;k<=D.ny;k++){const e={t:'po',i,kk:k,a:-1,b:id(i,k*D.n_sec),L:H,lam:EZ,s:sPo};el.push(e);cols.push(e);}
  const K=[...Array(n)].map(()=>new Float64Array(n));
  for(const e of el){e.k=kLocal(e.L,E,G,e.s,e.t==='po'?1:tf);const dof=[];for(const nd of[e.a,e.b])for(let c=0;c<6;c++)dof.push(nd<0?-1:6*nd+c);e.dof=dof;
    const T=(v,o)=>toGlob(e.lam,v.slice(o,o+3));
    // kG = Tt k T, construit colonne par colonne
    const kg=[...Array(12)].map(()=>new Float64Array(12));
    for(let c=0;c<12;c++){const u=new Array(12).fill(0);const blk=Math.floor(c/3),cc=c%3;const ul=e.lam.map(r=>r[cc]);for(let q=0;q<3;q++)u[blk*3+q]=ul[q];
      const f=e.k.map(r=>r.reduce((a,v,j)=>a+v*u[j],0));for(let b=0;b<4;b++){const g=T(f,3*b);for(let q=0;q<3;q++)kg[3*b+q][c]=g[q];}}
    for(let r=0;r<12;r++){if(dof[r]<0)continue;for(let c=0;c<12;c++)if(dof[c]>=0)K[dof[r]][dof[c]]+=kg[r][c];}}
  // Cholesky en bande
  const Lc=[...Array(n)].map(()=>new Float64Array(n));
  for(let i=0;i<n;i++)for(let j=Math.max(0,i-bw);j<=i;j++){let v=K[i][j];for(let k=Math.max(0,i-bw);k<j;k++)v-=Lc[i][k]*Lc[j][k];
    if(i===j){if(v<=0)throw new Error('structure instable');Lc[i][i]=Math.sqrt(v);}else Lc[i][j]=v/Lc[j][j];}
  const solveF=F=>{const y=new Float64Array(n);for(let i=0;i<n;i++){let v=F[i];for(let k=Math.max(0,i-bw);k<i;k++)v-=Lc[i][k]*y[k];y[i]=v/Lc[i][i];}
    const x=new Float64Array(n);for(let i=n-1;i>=0;i--){let v=y[i];for(let k=i+1;k<=Math.min(n-1,i+bw);k++)v-=Lc[k][i]*x[k];x[i]=v/Lc[i][i];}return x;};
  /* positions (m) : file i de KL1, file k de poteaux, ligne j de L1 ; trame régulière : formules d'origine */
  const Ly=D.Ly/1000,Yk=irr?D.Y.map(v=>v/1000):null,xp=i=>irr?X[i]:i*Lx,yp=k=>irr?Yk[k]:k*Ly,ys=j=>irr?YS[j]:j*s,lxi=i=>irr?D.lx[i]/1000:Lx,ssj=j=>irr?ss[j]:s;
  return{el,cols,id,nx,nb,Lx,s,H,E,solveF,n,sPS,sPP,sPo,irr,X,YS,ss,xp,yp,ys,lxi,ssj};}
/* charges : g, q par travée de PP chargée ou non ; renvoie le champ de déplacements */
function analyser(R,C,opt){const D=R.D,{el,nb,s}=C,[fg,fq]=opt.niveau==='elu'?[D.gG,D.gQ]:opt.niveau==='car'?[1,1]:[1,0];
  const chg=t=>opt.disp==='all'?1:opt.disp==='imp'?(t%2===0?1:0):opt.disp==='pair'?(t%2===1?1:0):opt.disp==='12'?(t<2?1:0):0,bay=j=>chg(Math.floor(j/D.n_sec));
  const hd=D.h_dalle/1000,ePP=D.gamma_ba*D.b_pp/1000*(D.h_pp-D.h_dalle)/1000+D.gamma_enduit*D.eE*(D.h_pp-D.h_dalle)/1000*2;
  const CP=R.chg||chargesPart(D),ns=D.n_sec,sj=jj=>C.irr?C.ss[jj]:s,qps=(j,i)=>{let g=fg*(R.sec.gown+CP.w('ps',j)),q=0;for(const jj of[j-1,j])if(jj>=0&&jj<nb){g+=fg*(R.dalle.g0??R.dalle.g)*sj(jj)/2+fg*((CP.ge?CP.ge(i,Math.floor(jj/ns)):0)+(R.trg?R.trg(i,Math.floor(jj/ns)):0))*sj(jj)/2;q+=fq*CP.qk(i,Math.floor(jj/ns))*sj(jj)/2*bay(jj);}return g+q;};
  const qline=[...Array(nb+1)].map((_,j)=>Math.max(...[...Array(D.nx)].map((_,i)=>qps(j,i))));
  const F=new Float64Array(C.n);
  for(const e of el){e.q=e.t==='ps'?qps(e.j,e.i):e.t==='pp'?fg*(ePP+CP.w('pp',e.i)):0;const p=-e.q,L=e.L;e.f=new Array(12).fill(0);
    if(p){e.f[2]=p*L/2;e.f[4]=-p*L*L/12;e.f[8]=p*L/2;e.f[10]=p*L*L/12;for(let b=0;b<4;b++){const g=toGlob(e.lam,e.f.slice(3*b,3*b+3));for(let q=0;q<3;q++){const d=e.dof[3*b+q];if(d>=0)F[d]+=g[q];}}}}
  const u=C.solveF(F);
  for(const e of el){const ug=e.dof.map(d=>d<0?0:u[d]);e.ul=[];for(let b=0;b<4;b++)e.ul.push(...toLoc(e.lam,ug.slice(3*b,3*b+3)));
    e.fe=e.k.map((r,i)=>r.reduce((a,v,j)=>a+v*e.ul[j],0)-e.f[i]);}
  const disp=(e,xi)=>{const L=e.L,U=e.ul,N1=1-3*xi*xi+2*xi**3,N2=L*(xi-2*xi*xi+xi**3),N3=3*xi*xi-2*xi**3,N4=L*(-xi*xi+xi**3),x=xi*L;
    const ua=(1-xi)*U[0]+xi*U[6],v=N1*U[1]+N2*U[5]+N3*U[7]+N4*U[11],w=N1*U[2]-N2*U[4]+N3*U[8]-N4*U[10]-(e.q||0)*x*x*(L-x)**2/(24*C.E*e.s.Iy);return toGlob(e.lam,[ua,v,w]);};
  const psE=[],ppE=[];for(const e of el){if(e.t==='ps')(psE[e.j]=psE[e.j]||[])[e.i]=e;if(e.t==='pp')(ppE[e.i]=ppE[e.i]||[])[e.j]=e;}
  /* trame libre : travée et position relative le long d'une file (P = abscisses des appuis) */
  const loc=(P,v,n)=>{let i=0;while(i<n-1&&v>P[i+1])i++;return[i,Math.max(0,Math.min(1,(v-P[i])/(P[i+1]-P[i])))];};
  const ps=(j,x)=>{if(C.irr){const[i,t]=loc(C.X,x,C.nx);return disp(psE[j][i],t);}const i=Math.max(0,Math.min(C.nx-1,Math.floor(x/C.Lx)));return disp(psE[j][i],Math.max(0,Math.min(1,x/C.Lx-i)));};
  const pp=(i,y)=>{if(C.irr){const[j,t]=loc(C.YS,y,nb);return disp(ppE[i][j],t);}const j=Math.max(0,Math.min(nb-1,Math.floor(y/s)));return disp(ppE[i][j],Math.max(0,Math.min(1,y/s-j)));};
  const col=(e,zf)=>disp(e,zf);
  const dal=(C.irr?(...a)=>femL(C.ss,...a.slice(2)):fem)(nb,s,8,C.E*hd**3/12,null,[...Array(nb)].map((_,j)=>fg*((R.dalle.g0??R.dalle.g)+(CP.ge?Math.max(...[...Array(D.nx)].map((_,i)=>CP.ge(i,Math.floor(j/ns)))):0))+fq*Math.max(...[...Array(D.nx)].map((_,i)=>CP.qk(i,Math.floor(j/ns))))*bay(j)));
  const lin=(a,st,v)=>{const i=Math.max(0,Math.min(a.length-2,Math.floor(v/st))),t=v/st-i;return a[i]*(1-t)+a[i+1]*t;};
  const slab=(x,y)=>{const[j,t]=C.irr?loc(C.YS,y,nb):[Math.max(0,Math.min(nb-1,Math.floor(y/s))),0],tt=C.irr?t:Math.max(0,Math.min(1,y/s-j)),a=ps(j,x),b=ps(j+1,x),w=C.irr?linX(dal.xn,dal.w,y):lin(dal.w,dal.le,y);return[a[0]*(1-tt)+b[0]*tt,a[1]*(1-tt)+b[1]*tt,a[2]*(1-tt)+b[2]*tt-w];};
  let wmax=0,at=[0,0];const X=C.irr?C.X[C.nx]:C.nx*C.Lx,Y=C.irr?C.YS[nb]:nb*s;for(let x=0;x<=X+1e-9;x+=C.Lx/20)for(let y=0;y<=Y+1e-9;y+=s/8){const w=-slab(x,y)[2];if(w>wmax){wmax=w;at=[x,y];}}
  const maxOn=(arr,f)=>Math.max(...arr.map(f));
  const wPP=maxOn(ppE.flat(),e=>Math.max(...[.25,.5,.75].map(t=>-disp(e,t)[2])));
  const wPS=maxOn(psE.flat(),e=>Math.max(...[.25,.5,.75].map(t=>-disp(e,t)[2])));
  const colR=C.cols.map(e=>{const top=disp(e,1);return{i:e.i,k:e.kk,N:e.fe[0],dh:Math.hypot(top[0],top[1]),dz:-top[2],Mt:Math.hypot(e.fe[10],e.fe[11]),Mb:Math.hypot(e.fe[4],e.fe[5]),Myt:e.fe[10],Mzt:e.fe[11],Myb:e.fe[4],Mzb:e.fe[5]};});
  return{ps,pp,col,slab,disp,wmax,at,wPP,wPS,wSl:Math.max(...dal.w),colR,qline,fg,fq,psE,ppE};}
/* ---------- descente de charges (recommandation 4) : G et Q au pied de chaque poteau, portique 3D, Q partout ---------- */
function descente(R){const D=R.D,C=R.C,AG=analyser(R,C,{niveau:'g',disp:'all'}),appG=C.el.reduce((a,e)=>a+(e.q||0)*e.L,0),Gf=AG.colR.map(r=>r.N);
  const AC=analyser(R,C,{niveau:'car',disp:'all'}),appC=C.el.reduce((a,e)=>a+(e.q||0)*e.L,0),n=D.n_niv,Gc=D.gamma_ba*(D.poteau/1000)**2*D.H;
  const typ=r=>{const bx=r.i===0||r.i===D.nx,by=r.k===0||r.k===D.ny;return bx&&by?'coin':bx||by?'rive':'intérieur';};
  const rows=AC.colR.map((r,j)=>{const G1=Gf[j]+Gc,Q1=r.N-Gf[j];return{i:r.i,k:r.k,t:typ(r),Gf:Gf[j],Gc,Q1,G:n*G1,Q:n*Q1,N:n*(D.gG*G1+D.gQ*Q1)};});
  const sum=k=>rows.reduce((a,r)=>a+r[k],0),S={G:sum('G'),Q:sum('Q'),N:sum('N'),Gf:sum('Gf'),Q1:sum('Q1')};
  return{rows,S,n,Gc,appG,appQ:appC-appG,ecG:(S.Gf-appG)/appG,ecQ:(S.Q1-(appC-appG))/(appC-appG)};}
/* ---------- poteaux (complément : compression centrée, un ou plusieurs niveaux identiques) ---------- */
const PHI=[[8,1],[10,.98],[12,.95],[14,.92],[16,.87],[18,.81],[20,.75],[22,.70],[24,.65],[26,.60],[28,.56],[30,.52],[32,.48],[34,.44],[36,.40],[38,.36],[40,.32]];
function phiDe(r){if(r<=8)return 1;for(let i=1;i<PHI.length;i++)if(r<=PHI[i][0]){const[a,pa]=PHI[i-1],[b,pb]=PHI[i];return pa+(pb-pa)*(r-a)/(b-a);}return .3;}
const rhoMinPot=fy=>fy>=435?0.005:fy>=360?0.0055:0.006;
function poteaux(R,C){const D=R.D,A0=analyser(R,C,{niveau:'elu',disp:'all'}),c=D.poteau,A=c*c,pp=D.gG*D.gamma_ba*(c/1000)**2*D.H;
  const typ=r=>{const bx=r.i===0||r.i===D.nx,by=r.k===0||r.k===D.ny;return bx&&by?'coin':bx||by?'rive':'intérieur';};
  const rows=['coin','rive','intérieur'].map(t=>{const L=A0.colR.filter(r=>typ(r)===t);if(!L.length)return null;const m=L.reduce((a,b)=>b.N>a.N?b:a);
    return{t,nb:L.length,Nf:m.N,N:D.n_niv*(m.N+pp),M:Math.max(...L.map(r=>Math.max(r.Mt,r.Mb)))};}).filter(Boolean);
  const Nmax=Math.max(...rows.map(r=>r.N)),l0=D.l0c*D.H*1000,phi=phiDe(l0/c),rmin=rhoMinPot(D.fy);
  const Asreq=Math.max(0,(Nmax*1e3/(0.9*phi)-D.fc*A)/D.fy),Asret=Math.max(Asreq,rmin*A);
  let prop=null;for(const nbar of[4,8,12,16])for(const d of[12,14,16,18,20,22,25,28,32]){const As=nbar*area(d),k=nbar/4+1,sp=(c-2*(20+8+d/2))/(k-1);
    if(As>=Asret&&sp<=300&&sp-d>=50&&k*area(d)/A>=0.002&&(!prop||As<prop.As)&&Math.max(0,...potFC({D,pot:{A0,pp}},As,k*area(d),d).map(x=>x.q))<=1)prop={nbar,d,As};}
  const dT=Math.max(8,Math.ceil((prop?prop.d:12)/4)),sT=Math.floor(Math.min(400,c,15*(prop?prop.d:12),200)/50)*50;
  return{rows,Nmax,l0,phi,rmin,A,Asreq,Asret,prop:prop?`${prop.nbar}Φ${prop.d}`:'—',propT:`Φ${dT}@${sT}`,c,pp,A0};}
function verifPot(txt,P,R){const t=String(txt||'').replace(/\([^)]*\)/g,''),m=/(\d+)\s*(?:Φ|φ|ϕ|Ø|ø|phi|HA|T)\s*(\d+)/i.exec(t);if(!m)return{ok:false,A:NaN,msg:'format attendu : 8Φ16'};
  const n=+m[1],d=+m[2],As=lireBarres(t),c=P.c,A=P.A,rho=As/A,k=Math.max(2,n/4+1),sp=(c-2*(28+d/2))/(k-1),Ac=rho>0.03?A-As:A,Nu=0.9*P.phi*(R.D.fc*Ac+R.D.fy*As)/1e3,pb=[];
  if(Nu<P.Nmax)pb.push('Nu < N');if(rho<P.rmin)pb.push(`ρ < ${f2(P.rmin*100)} %`);if(rho>0.05)pb.push('ρ > 5 %');if(d<12)pb.push('Φ < 12');if(sp>300)pb.push('espacement > 300');if(sp-d<50)pb.push('espacement libre < 50');
  if(n%4)pb.push('nombre de barres non symétrique');const kf=n/4+1;if(kf*area(d)/A<0.002-1e-9)pb.push('ρ par face < 0,2 %');
  const fc=P.A0?potFC(R,As,kf*area(d),d):[],qfc=fc.length?Math.max(...fc.map(x=>x.q)):0;if(qfc>1+1e-9)pb.push('flexion composée : N > Nu');
  return{ok:!pb.length,A:As,Nu,rho,msg:pb.join(', '),d,n,fc,qfc};}
function verifPotT(txt,P,dL){const p=lirePas(txt);if(!p)return{ok:false,A:NaN,msg:'format attendu : Φ8@200'};const pb=[],sm=Math.min(400,P.c,15*dL);
  if(p.d<Math.max(6,dL/4))pb.push(`Φ < ${Math.max(6,dL/4)}`);if(p.s>sm)pb.push(`s > ${sm}`);else if(![100,150,200].includes(p.s))pb.push('espacement retenu : 100, 150 ou 200 mm');return{ok:!pb.length,A:2*area(p.d)/p.s,msg:pb.join(', ')};}

/* ---------- remarque 4 : poteaux en flexion composée (moments du portique 3D, GB 50010 §6.2.3–6.2.4, §6.2.17, §6.2.21) ---------- */
function nuExc(c,as,As,ei,D){const b=c,h=c,h0=h-as,fc=D.fc,fy=D.fy,a1=D.alpha1,b1=D.beta1,xb=xiB(D),e=ei+h/2-as,Nu0=(fc*b*h+2*fy*As)/1e3;
  const sig=x=>{const xi=x/h0;if(xi<=xb)return fy;return Math.max(-fy,Math.min(fy,fy*(xi-b1)/(xb-b1)));};
  const N2=x=>(a1*fc*b*x*(h0-x/2)+fy*As*(h0-as))/e,g=x=>a1*fc*b*x+fy*As-sig(x)*As-N2(x);
  let lo=2*as,hi=h;if(g(lo)>0){const ep=ei-h/2+as;return Math.min(Nu0,ep>0?fy*As*(h0-as)/ep/1e3:Nu0);}
  if(g(hi)<0)return Math.min(Nu0,N2(hi)/1e3);for(let k=0;k<60;k++){const m=(lo+hi)/2;if(g(m)<0)lo=m;else hi=m;}return Math.min(Nu0,N2((lo+hi)/2)/1e3);}
function excDir(N,Mt,Mb,c,as,D){const M2=Math.max(Math.abs(Mt),Math.abs(Mb)),M1=Math.min(Math.abs(Mt),Math.abs(Mb)),h0=c-as,ea=Math.max(20,c/30),lc=D.H*1000,i=c/Math.sqrt(12),r=M2>1e-9?M1/M2:1;
  const sans=r<=0.9&&N*1e3/(D.fc*c*c)<=0.9&&lc/i<=34-12*r;let Cm=1,eta=1;
  if(!sans){Cm=Math.max(0.7,0.7+0.3*r);const zc=Math.min(1,0.5*D.fc*c*c/(N*1e3));eta=1+(lc/c)**2*zc/(1300*(M2*1e3/N+ea)/h0);}
  const M=Math.max(1,Cm*eta)*M2,e0=M*1e3/N;return{M1,M2,Cm,eta,sans,M,e0,ea,ei:e0+ea};}
function potFC(R,As,As1,d){const D=R.D,c=D.poteau,as=28+d/2,P=R.pot,typ=r=>{const bx=r.i===0||r.i===D.nx,by=r.k===0||r.k===D.ny;return bx&&by?'coin':bx||by?'rive':'intérieur';};
  const Nu0=(D.fc*c*c+D.fy*As)/1e3,out={};
  for(const r of P.A0.colR){const N=D.n_niv*(r.N+P.pp),dy=excDir(N,r.Myt,r.Myb,c,as,D),dz=excDir(N,r.Mzt,r.Mzb,c,as,D);
    const Nux=nuExc(c,as,As1,dy.ei,D),Nuy=nuExc(c,as,As1,dz.ei,D),Nu=1/(1/Nux+1/Nuy-1/Nu0),t=typ(r),q=N/Nu;
    if(!out[t]||q>out[t].q)out[t]={t,i:r.i,k:r.k,N,dy,dz,Nux,Nuy,Nu0,Nu,q,as};}
  return['coin','rive','intérieur'].map(t=>out[t]).filter(Boolean);}

/* ---------- remarque 6 : torsion des poutres de rive (GB 50010 §6.4) ----------
   Le moment d'encastrement de rive pris par le cours (dalle : αm = −1/16 ; L1 : −1/24) doit être repris en torsion par la poutre de rive :
   L1 de rive : couple réparti m = |M_A dalle| (kN·m/m) ; KL1 de rive : couple concentré |M_A L1| à chaque L1. Poutre encastrée en torsion aux appuis. */
function torSec(b,h,hf,T,V,D){const as=40,h0=h-as,Wt=b*b*(3*h-b)/6,fc=D.fc,ft=D.ft,fyv=D.fyv,hw=h0-hf,r=hw/b,bc=r<=4?0.25:r>=6?0.20:0.25-(r-4)*0.025;
  const tau=V*1e3/(b*h0),lim=tau+T*1e6/(0.8*Wt),limOk=lim<=bc*D.beta_c*fc+1e-9,cons=tau+T*1e6/Wt<=0.7*ft;
  const bcor=b-2*30,hcor=h-2*30,Acor=bcor*hcor,ucor=2*(bcor+hcor),zeta=1.2;
  let bt=1.5/(1+0.5*V*1e3*Wt/(Math.max(T,1e-9)*1e6*b*h0));bt=Math.max(0.5,Math.min(1,bt));
  const ast1=Math.max(0,(T*1e6-0.35*bt*ft*Wt)/(1.2*Math.sqrt(zeta)*fyv*Acor)),asv=Math.max(0,(V*1e3-(1.5-bt)*0.7*ft*b*h0)/(fyv*h0));
  const leg=cons?0:ast1+asv/2,rmin=0.28*ft/fyv,Astl=cons?0:Math.max(zeta*fyv*ast1*ucor/D.fy,0.6*Math.sqrt(T*1e3/(V*b))*ft/D.fy*b*h);
  return{b,h,h0,hf,Wt,tau,lim,limMax:bc*fc,limOk,cons,bcor,hcor,Acor,ucor,zeta,bt,ast1,asv,leg,rmin,Astl,T,V};}
function torsionRive(R,A0){const D=R.D,k=D.k_tor,ns=D.n_sec,o={};if(D.rives!=='monolithe')return null;
  const Vmax=L=>Math.max(...L.filter(Boolean).map(e=>Math.max(Math.abs(e.fe[2]),Math.abs(e.fe[2]-(e.q||0)*e.L))));
  const mA=Math.abs(R.dalle.rows.find(r=>r.section==='A'&&r.bande==='rive').M),TA=Math.abs(R.sec.rows.find(r=>r.section==='A').M);
  const Tps=k*mA*D.Lx/1000/2,Tpp=k*TA*(ns-1)/2;
  o.ps=Object.assign(torSec(D.b_sec,D.h_sec,D.h_dalle,Tps,Vmax(A0.psE[0]),D),{src:mA,L:D.Lx});
  o.pp=Object.assign(torSec(D.b_pp,D.h_pp,D.h_dalle,Tpp,Vmax(A0.ppE[0]),D),{src:TA,n:ns-1});
  for(const g of['ps','pp']){const x=o[g];let p=null;if(x.cons)p='—';else for(const d of[8,10,12])for(const s of[200,150,100]){const A1=area(d)/s;if(!p&&A1>=x.leg&&2*area(d)/(x.b*s)>=x.rmin&&d>=(x.h>800?8:6))p=`Φ${d}@${s}`;}x.prop=p||'Φ12@100';}
  return o;}
function verifTor(txt,x){if(x.cons)return{ok:x.limOk,A:NaN,req:0,msg:x.limOk?'':'section trop faible en torsion'};const p=lirePas(txt);if(!p)return{ok:false,A:NaN,msg:'format attendu : Φ10@150'};
  const A1=area(p.d)/p.s,pb=[];if(A1<x.leg-1e-9)pb.push('Ast1/s insuffisant');if(2*area(p.d)/(x.b*p.s)<x.rmin)pb.push('ρsv < 0,28 ft/fyv');if(!x.limOk)pb.push('section trop faible en torsion');
  return{ok:!pb.length,A:A1,req:x.leg,msg:pb.join(', ')};}
const f2=x=>x.toFixed(2).replace('.',',');
/* ---------- disposition des armatures (pour la 3D et les coupes) ---------- */
/* étriers d'une zone : sur une poutre de rive, on garde le plus dense de l'effort tranchant et de la torsion (remarque 6) */
const densEtr=t=>{const p=lirePas(t);return p?p.d*p.d/p.s:0;};
function etrTxt(R,pose,key,rive){const t=pose[key],g=key.split(':')[0];if(!rive||!R.tor||R.tor[g].cons)return t;const tt=pose[g+':T'],z=lireZ(t),p=lirePas(tt);if(!p||!z)return densEtr(tt)>densEtr(t)+1e-9?tt:t;
  const dn=(d,s)=>d*d/s;if(dn(p.d,p.s)>dn(z.d,z.s1)+1e-9)return tt;if(!z.s2||z.s2<=z.s1||dn(p.d,p.s)<=dn(z.d,z.s2)+1e-9)return t;return p.d===z.d&&p.s>z.s1?`Φ${z.d}@${z.s1}/${p.s}`:`Φ${z.d}@${z.s1}`;}
/* étriers d'une demi-travée posés depuis l’appui : zone serrée (s1) sur la longueur calculée, puis zone courante (s2) ; o = distance au premier étrier (50 mm du nu) */
function etrPlace(R,pose,key,rive,len,cote){const g=key.split(':')[0],tx=etrTxt(R,pose,key,rive),k=tx===pose[key]?key:g+':T',z=lireZ(tx),out=[];if(!z)return out;
  const two=z.s2&&z.s2>z.s1,Z=two&&etrZone(R,key,tx),xc=two?(Z?Z.xc:len+50):0;
  const n1=two?(xc>=50?Math.floor((xc-50)/z.s1)+1:0):Infinity,lim=s=>cote?len-s/2:len;
  const l0=`${tx} · étriers à double membre`,l1=`Φ${z.d}@${z.s1} · zone serrée près de l’appui, ${xc} mm depuis le nu · étriers à double membre`,l2=`Φ${z.d}@${z.s2} · zone courante · étriers à double membre`;
  let o=0,i=0;for(;i<n1&&o<=lim(z.s1);i++,o+=z.s1)out.push({o,d:z.d,k,lab:two?l1:l0});
  if(two){o=n1>0?(n1-1)*z.s1+z.s2:0;for(;o<=lim(z.s2);o+=z.s2)out.push({o,d:z.d,k,lab:l2});}return out;}
function groupes(t){t=String(t||'').replace(/\([^)]*\)/g,'');const g=[],re=/(\d+)\s*(?:Φ|φ|ϕ|Ø|ø|phi|HA|T)\s*(\d+)/gi;let m;while((m=re.exec(t)))g.push({n:+m[1],d:+m[2]});return g;}
function lits(t,b,haut){const g=groupes(t);if(!g.length)return[];const L1=[],L2=[];const fit=arr=>{if(!arr.length)return true;const n=arr.length,d=Math.max(...arr);return largeurLit(n,d,haut,28)<=b;};
  g.forEach((gr,ix)=>{const bars=Array(gr.n).fill(gr.d);if(ix===0){let k=gr.n;while(k>2&&!fit(bars.slice(0,k)))k--;L1.push(...bars.slice(0,k));L2.push(...bars.slice(k));}
    else if(!L2.length&&fit(L1.concat(bars)))L1.push(...bars);else L2.push(...bars);});
  return L2.length?[L1,L2]:[L1];}
function posLit(L,b){const n=L.length,dm=Math.max(...L);if(n===1)return[0];const w=b-2*(28+dm/2);return L.map((_,i)=>-w/2+w*i/(n-1));}
/* données de la note (la longueur des barres du commerce ne change pas le calcul) */
const memeNote=D=>Object.keys(DEF).every(k=>k==='l_com'||k==='arrKL1'||DEF[k]===D[k])&&!(D.chP&&D.chP.length)&&!(D.cloi&&D.cloi.length)&&!(D.equ&&D.equ.length)&&!(D.tre&&D.tre.length);
/* ---------- épure des matériaux de la KL1 (recommandation 1) ----------
   Moments résistants des chapeaux sur appui, lit par lit, contre l'enveloppe des moments négatifs (calcul élastique).
   Barres filantes supérieures comptées comme base. Arrêt d'un lit selon GB 50010 §9.2.3 :
   1) V ≤ 0,7 ft b h0 : ≥ 20d au-delà du point où le lit n'est plus nécessaire, ≥ 1,2 la depuis le point où il est pleinement utilisé ;
   2) V > 0,7 ft b h0 : ≥ max(h0, 20d) et ≥ 1,2 la + h0 ;
   3) si le point d'arrêt reste dans la zone de moment négatif : ≥ max(1,3 h0, 20d) et ≥ 1,2 la + 1,7 h0.
   la = ζa lab, lab = α fy / ft d, ζa = 1,1 pour Φ > 25 (§8.3.1, §8.3.2). */
function laDe(d,D,acier){const al=(acier||D.acier)==='HPB300'?0.16:0.14,lab=al*D.fy/D.ft*d;return{lab,la:Math.max(200,(d>25?1.1:1)*lab),za:d>25?1.1:1};}
function muSup(A,h0,D){const b=D.b_pp;let x=D.fy*A/(D.alpha1*D.fc*b);x=Math.min(x,xiB(D)*h0);return D.fy*A*(h0-x/2)/1e6;}
function epurePP(R,pose){const D=R.D,P=R.pp,env=P.env,l=D.Ly,ny=D.ny,ns=D.n_sec,c=D.poteau,h=D.h_pp,b=D.b_pp;
  const row=P.rows.find(r=>r.section==='Appui B (nu)'),rowF=P.rows.find(r=>r.section==='Travée interm. (M−)'),h0s=row?row.h0:h-90,h01=h-60,h0f=rowF?rowF.h0:h-40;
  const xs=env.x.map(v=>v*1000),mnA=env.Mmin.map(v=>v[0]),mxA=env.Mmax.map(v=>v[0]),Mn=x=>{if(D.irr)return Math.max(0,-linX(xs,mnA,x));const st=l/ns,i=Math.max(0,Math.min(xs.length-2,Math.floor(x/st))),u=(x-i*st)/st;const m=env.Mmin[i][0]*(1-u)+env.Mmin[i+1][0]*u;return Math.max(0,-m);};
  const txt=pose['pp:Appui B (nu)'],fil=pose['pp:Travée interm. (M−)']||'2Φ14',Af=lireBarres(fil),dF=Math.max(0,...groupes(fil).map(g=>g.d));
  const L=lits(txt,b,true),Al=L.map(lit=>lit.reduce((a,d)=>a+area(d),0));
  const ordre=L.map((_,i)=>i).reverse();/* le 2e lit est arrêté le premier */
  const sup=[];
  for(let k=1;k<ny;k++)for(const sd of[-1,1]){const sp=sd<0?k-1:k,ls=D.irr?D.ly[sp]:l,xB=D.irr?D.Y[k]:k*l,xf=xB+sd*c/2,xm=xB+sd*ls/2,ie=sd<0?k*ns-1:k*ns;
    const V=Math.max(Math.abs(env.Vmin[ie][0]),Math.abs(env.Vmax[ie][0])),Vc=0.7*D.ft*b*h0s/1e3;
    const pt=Mu=>{/* depuis le milieu de travée vers l'appui : premier point où Mneg dépasse Mu */
      if(Mn(xm)>Mu)return{d:Infinity};for(let q=0;q<=2000;q++){const x=xm-sd*(ls/2-c/2)*q/2000;if(Mn(x)>Mu+1e-9)return{d:Math.abs(x-xf)};}return{d:0};};
    let A=Af+Al.reduce((a,v)=>a+v,0);const lays=[];
    for(const li of ordre){const Aw=A,Ao=A-Al[li],Muw=muSup(Aw,L.length>1&&li===1?h0s:h01,D),Muo=muSup(Ao,Ao<=Af+1e-6?h0f:h01,D);
      const d=Math.max(...L[li]),{la,lab,za}=laDe(d,D),nn=pt(Muo),fu=pt(Muw),dfu=Number.isFinite(fu.d)?fu.d:0;
      let cas=V>Vc?2:1,Lr;const calc=cs=>cs===1?Math.max(nn.d+20*d,dfu+1.2*la):cs===2?Math.max(nn.d+Math.max(h0s,20*d),dfu+1.2*la+h0s):Math.max(nn.d+Math.max(1.3*h0s,20*d),dfu+1.2*la+1.7*h0s);
      Lr=calc(cas);if(Number.isFinite(Lr)&&Mn(xf+sd*Lr)>1e-6){cas=3;Lr=calc(3);}
      const la0=Math.max(200,lab),Lr0=cas===1?Math.max(nn.d+20*d,dfu+1.2*la0):cas===2?Math.max(nn.d+Math.max(h0s,20*d),dfu+1.2*la0+h0s):Math.max(nn.d+Math.max(1.3*h0s,20*d),dfu+1.2*la0+1.7*h0s);
      lays.push({li,n:L[li].length,d,A:Al[li],Muw,Muo,dnn:nn.d,dfu,la,lab,za,cas,Lr,Lr0,V,Vc,h0:h0s});A=Ao;}
    sup.push({k,sd,sp,xf,lays,end:sp===0||sp===ny-1});}
  return{sup,Mn,Mpos:x=>{if(D.irr)return Math.max(0,linX(xs,mxA,x));const st=l/ns,i=Math.max(0,Math.min(xs.length-2,Math.floor(x/st))),u=(x-i*st)/st;return Math.max(0,env.Mmax[i][0]*(1-u)+env.Mmax[i+1][0]*u);},Af,fil,dF,txt,L,Muf:muSup(Af,h0f,D),h0s,h01,h0f,
    get:(k,sd,li)=>{const S=sup.find(o=>o.k===k&&o.sd===sd);return S&&S.lays.find(o=>o.li===li);}};}
function arrets(R,pose){const D=R.D,lnP=D.Ly-D.poteau,lnS=D.Lx-D.b_pp,up=v=>Math.ceil(v/100)*100;
  const note=memeNote(D)&&D.arrKL1!=='epure'&&(!pose||(pose['pp:Appui B (nu)']===POSE_NOTE['pp:Appui B (nu)']&&pose['pp:Travée interm. (M−)']===POSE_NOTE['pp:Travée interm. (M−)']));
  let E=null;const ep=()=>E||(E=pose?epurePP(R,pose):null);
  /* longueur depuis le nu du chapeau de KL1 : appui k, côté sd (−1 gauche, +1 droite), lit li (0 = 1er) */
  const ppL=(k,sd,li)=>{if(note){if(li)return 2300;const sp=sd<0?k-1:k;return sp===0||sp===D.ny-1?3200:3500;}
    const x=ep()&&ep().get(k,sd,li);return x&&Number.isFinite(x.Lr)?Math.ceil(x.Lr/50)*50:up(lnP/3+20*28);};
  return{note,ppL,epure:ep,pp1g:ppL(1,-1,0),pp1d:ppL(1,1,0),pp2:ppL(1,-1,1),ps1:lnS/3,ps2:d=>lnS/5+20*d};}
/* armatures de peau (腰筋) dès que hw ≥ 450 : [barres par face, diamètre] ; épingles Φ6 si b ≤ 350, Φ8 au-delà, à deux fois l'espacement courant des étriers, une rangée sur deux décalée (16G101-1 p. 29 et 90 ; GB 50010 §9.2.13) */
function peau1(D,b,h){const hw=h-40-D.h_dalle;return hw>=450?[Math.ceil(hw/200)-1,12]:null;}
const ep1=(b,s)=>({d:b<=350?6:8,s});
function epi1(txt,b,y0,y1,q,fn){const z=lireZ(txt);if(!z)return;const e=ep1(b,2*(z.s2||z.s1)),c=1.9*e.d+Math.max(10*e.d,75);for(let v=y0+50+(q%2?0:e.s/2);v<=y1-50+1e-6;v+=e.s)fn(v,c,e);}
/* KL1, barres du bas sur un poteau intérieur : longueur depuis le nu, max(la ; 0,5 hc + 5d) (16G101-1 p. 84) */
const ai1=(D,d)=>Math.ceil(Math.max(laDe(d,D).la,.5*D.poteau+5*d)/10)*10;
function ferraillage(R,pose){const D=R.D,B=[],S=[],nx=D.nx,ny=D.ny,ns=D.n_sec,nb=R.dalle.nb,Lx=D.Lx,Ly=D.Ly,s=Ly/ns,hd=D.h_dalle,a=arrets(R,pose);
  const bar=(pts,d,c,lab,el,k)=>B.push({p:pts.map(q=>q.map(v=>v/1000)),d,c,lab,el,k});
  /* poutres principales (axes x = i·Lx, le long de y) */
  const bp=D.b_pp,hp=D.h_pp,cp=D.poteau,ppKey=t=>t===0||t===ny-1?'pp:Travée de rive':'pp:Travée interm. (M+)';
  for(let i=0;i<=nx;i++){const x=m1X(D,i),el='pp'+i,Y=m1Y(D,ny);
    for(let t=0;t<ny;t++){const L=lits(pose[ppKey(t)],bp,false);L.forEach((lit,li)=>{const z=-hp+28+lit[0]/2+li*(lit[0]+25);posLit(lit,bp).forEach((o,bi)=>{const d=lit[bi];
      const y0=t===0?-cp/2+40:m1Y(D,t)+cp/2-ai1(D,d),y1=t===ny-1?Y+cp/2-40:m1Y(D,t+1)-cp/2+ai1(D,d),pts=[[x+o,y0,z],[x+o,y1,z]];if(t===0)pts.unshift([x+o,y0,z+15*d]);if(t===ny-1)pts.push([x+o,y1,z+15*d]);
      bar(pts,d,'inf',`${pose[ppKey(t)]} · barres inférieures, travée ${t+1}`,el,ppKey(t));});});}
    const fil=pose['pp:Travée interm. (M−)']||'2Φ14';
    lits(fil,bp,true).forEach((lit,li)=>posLit(lit,bp).forEach((o,bi)=>{const d=lit[bi],z=-50-d/2-li*(lit[0]+30),ya=-cp/2+40,yb=Y+cp/2-40;bar([[x+o,ya,z-15*d],[x+o,ya,z],[x+o,yb,z],[x+o,yb,z-15*d]],d,'mont',`${fil} · filantes supérieures`,el,'pp:Travée interm. (M−)');}));
    for(let k=1;k<ny;k++){const L=lits(pose['pp:Appui B (nu)'],bp,true),yB=m1Y(D,k);L.forEach((lit,li)=>{const z=-50-lit[0]/2-li*(lit[0]+30);posLit(lit,bp).forEach((o,bi)=>{const d=lit[bi];
      const g=a.ppL(k,-1,li),dr=a.ppL(k,1,li);bar([[x+o,yB-cp/2-g,z],[x+o,yB+cp/2+dr,z]],d,li?'sup2':'sup',`${pose['pp:Appui B (nu)']} · chapeaux appui ${'ABCDEF'[k]}, ${li+1}${li?'e':'er'} lit, ${g} / ${dr} mm depuis le nu`,el,'pp:Appui B (nu)');});});}
    if(peau1(D,bp,hp)){const nf=peau1(D,bp,hp)[0],e=bp/2-D.cB;for(let q=1;q<=nf;q++){const z=-hd-(hp-40-hd)*q/(nf+1);for(const o of[-bp/2+30,bp/2-30])bar([[x+o,-cp/2+40,z],[x+o,Y+cp/2-40,z]],12,'peau',`G${2*nf}Φ12 · armatures de peau`,el,'pp:peau');
      for(let t=0;t<ny;t++)epi1(pose[t===0||t===ny-1?'pp:V:A':'pp:V:B droite'],bp,m1Y(D,t)+cp/2,m1Y(D,t+1)-cp/2,q,(v,c,p)=>bar([[x-e,v,z-c],[x-e,v,z],[x+e,v,z],[x+e,v,z-c]],p.d,'epg',`Φ${p.d}@${p.s} · épingles des armatures de peau`,el,'pp:peau'));}}
    groupes(pose['pp:sus']).slice(0,1).forEach(g=>{for(let j=1;j<nb;j++){if(j%ns===0)continue;const y=m1S(D,j),hb=hp-60,dx=hb/Math.tan(R.pp.al*Math.PI/180),w=D.b_sec/2+50,top=-40,bot=-hp+40;
      posLit(Array(g.n).fill(g.d),bp-80).forEach(o=>bar([[x+o,y-w-dx-20*g.d,top],[x+o,y-w-dx,top],[x+o,y-w,bot],[x+o,y+w,bot],[x+o,y+w+dx,top],[x+o,y+w+dx+20*g.d,top]],g.d,'sus',`${pose['pp:sus']} · barres de suspension sous la poutre secondaire`,el,'pp:sus'));}});
    for(let t=0;t<ny;t++){const y0=m1Y(D,t)+cp/2+50,y1=m1Y(D,t+1)-cp/2-50,m=(y0+y1)/2;
      const zone=(ya,len,dir,key)=>etrPlace(R,pose,key,i===0||i===nx,len,dir<0).forEach(q=>S.push({sh:'pp',x,y:ya+dir*q.o,z:-hp/2,d:q.d,el,k:q.k,lab:q.lab}));
      zone(y0,m-y0,1,t===0?'pp:V:A':'pp:V:B droite');zone(y1,y1-m,-1,t===ny-1?'pp:V:A':'pp:V:B gauche');}}
  /* poutres secondaires (y = j·s, le long de x) */
  const bs=D.b_sec,hs=D.h_sec,psb=t=>t===0||t===nx-1?'ps:1':(nx>=5?'ps:2,3':'ps:2'),psa=k=>k===0||k===nx?'ps:A':(k===1||k===nx-1)?'ps:B':'ps:C';
  for(let j=0;j<=nb;j++){const y=m1S(D,j),el='ps'+j,X=m1X(D,nx);
    for(let t=0;t<nx;t++){const L=lits(pose[psb(t)],bs,false);L.forEach((lit,li)=>{const z=-hs+28+lit[0]/2+li*(lit[0]+25);posLit(lit,bs).forEach((o,bi)=>{const d=lit[bi];
      const ex=Math.max(150,12*d-bp/2),x0=t===0?-bp/2+30:m1X(D,t)-ex,x1=t===nx-1?X+bp/2-30:m1X(D,t+1)+ex,pts=[[x0,y+o,z],[x1,y+o,z]];if(t===0)pts.unshift([x0,y+o,z+12*d]);if(t===nx-1)pts.push([x1,y+o,z+12*d]);
      bar(pts,d,'inf',`${pose[psb(t)]} · barres inférieures, travée ${t+1}`,el,psb(t));});});}
    for(let k=0;k<=nx;k++){const xk=m1X(D,k),key=psa(k),L=lits(pose[key],bs,true);L.forEach((lit,li)=>{const z=-25-lit[0]/2-li*(lit[0]+30);posLit(lit,bs).forEach((o,bi)=>{const d=lit[bi],l=li?a.ps2(d):a.ps1;
      const xa=k===0?-bp/2+30:xk-bp/2-l,xb=k===nx?X+bp/2-30:xk+bp/2+l,pts=[[xa,y+o,z],[xb,y+o,z]];if(k===0)pts.unshift([xa,y+o,z-15*d]);if(k===nx)pts.push([xb,y+o,z-15*d]);
      bar(pts,d,li?'sup2':'sup',`${pose[key]} · chapeaux appui ${key.slice(3)}, ${li+1}${li?'e':'er'} lit, ${Math.round(l)} mm depuis le nu`,el,key);});});}
    {const mt=pose['ps:mont']||'2Φ12',Lm=lits(mt,bs,true);/* toutes les barres de montage, réparties sur la largeur (lits comme les chapeaux) */
    Lm.forEach((lit,li)=>posLit(lit,bs).forEach((o,bi)=>{const z=-25-lit[0]/2-li*(lit[0]+30);bar([[-bp/2+30,y+o,z],[X+bp/2-30,y+o,z]],lit[bi],'mont',`${mt} · armatures de montage`,el,'ps:mont');}));}
    if(peau1(D,bs,hs)){const nf=peau1(D,bs,hs)[0],e=bs/2-D.cB;for(let q=1;q<=nf;q++){const z=-hd-(hs-40-hd)*q/(nf+1);for(const o of[-bs/2+30,bs/2-30])bar([[-bp/2+30,y+o,z],[X+bp/2-30,y+o,z]],12,'peau',`G${2*nf}Φ12 · armatures de peau`,el,'ps:peau');
      for(let t=0;t<nx;t++)epi1(pose[t===0||t===nx-1?'ps:V:A':'ps:V:B droite, C'],bs,m1X(D,t)+bp/2,m1X(D,t+1)-bp/2,q,(v,c,p)=>bar([[v,y-e,z-c],[v,y-e,z],[v,y+e,z],[v,y+e,z-c]],p.d,'epg',`Φ${p.d}@${p.s} · épingles des armatures de peau`,el,'ps:peau'));}}
    for(let t=0;t<nx;t++){const x0=m1X(D,t)+bp/2+50,x1=m1X(D,t+1)-bp/2-50,m=(x0+x1)/2;
      const zone=(xa,len,dir,key)=>etrPlace(R,pose,key,j===0||j===nb,len,dir<0).forEach(q=>S.push({sh:'ps',x:xa+dir*q.o,y,z:-hs/2,d:q.d,el,k:q.k,lab:q.lab}));
      zone(x0,m-x0,1,t===0?'ps:V:A':'ps:V:B droite, C');zone(x1,x1-m,-1,t===nx-1?'ps:V:A':t===0?'ps:V:B gauche':'ps:V:B droite, C');}}
  /* poteaux */
  const cP=D.poteau,gp=groupes(pose['pot:L'])[0],pt=lirePas(pose['pot:T']);
  for(let i=0;i<=nx;i++)for(let k=0;k<=ny;k++){const x=m1X(D,i),y=m1Y(D,k),el=`po${i}_${k}`;
    if(gp){const kk=Math.max(2,gp.n/4+1),w=cP-2*(28+gp.d/2),P=[];for(let q=0;q<kk;q++){const u=-w/2+w*q/(kk-1);P.push([u,-w/2],[u,w/2]);if(q>0&&q<kk-1)P.push([-w/2,u],[w/2,u]);}
      P.forEach(([u,v])=>bar([[x+u,y+v,-hd-D.H*1000],[x+u,y+v,-40]],gp.d,'pot',`${pose['pot:L']} · armatures longitudinales du poteau`,el,'pot:L'));}
    if(pt)for(let z=-hd-D.H*1000+50;z<-hp-20;z+=pt.s)S.push({sh:'po',x,y,z,d:pt.d,el,k:'pot:T',lab:`${pose['pot:T']} · cadres du poteau`});}
  /* dalle */
  const sec=j=>j===0||j===nb-1?'1':(nb>=5?'2,3':'2'),band=t=>t===0||t===nx-1?'rive':'centrale',sup=j=>j===0||j===nb?'A':(j===1||j===nb-1)?'B':'C',l0=R.dalle.l0m,ch=(R.sec.qg<=3?l0/4:l0/3);
  for(let t=0;t<nx;t++){const xa=m1X(D,t)+bp/2+100,xb=m1X(D,t+1)-bp/2-100;
    for(let j=0;j<nb;j++){const key=`dalle:${sec(j)}:${band(t)}`,p=lirePas(pose[key]);if(!p)continue;const z=-hd+15+p.d/2;
      for(let x=xa;x<=xb;x+=p.s)bar([[x,m1S(D,j)-bs/4,z],[x,m1S(D,j+1)+bs/4,z]],p.d,'dinf',`${pose[key]} · dalle, barres porteuses inférieures (section ${sec(j)}, bande ${band(t)})`,'dalle',key);
      for(let yy=m1S(D,j)+bs/2+100;yy<m1S(D,j+1)-bs/2;yy+=200)bar([[xa,yy,z+p.d/2+4],[xb,yy,z+p.d/2+4]],8,'drep','Φ8@200 · dalle, armatures de répartition','dalle');}
    for(let j=0;j<=nb;j++){const key=`dalle:${sup(j)}:${band(t)}`,p=lirePas(pose[key]);if(!p)continue;const z=-15-p.d/2,y=m1S(D,j),ya=j===0?-bs/2+25:y-bs/2-ch,yb=j===nb?m1S(D,nb)+bs/2-25:y+bs/2+ch,ra=j===0?15*p.d:hd-40,rb=j===nb?15*p.d:hd-40;/* rive : jusqu'au bord opposé, puis 15d (16G101-1 p. 40 et 43) */
      for(let x=xa;x<=xb;x+=p.s)bar([[x,ya,z-ra],[x,ya,z],[x,yb,z],[x,yb,z-rb]],p.d,'dsup',`${pose[key]} · dalle, chapeaux sur appui ${sup(j)} (bande ${band(t)}), ${Math.round(ch)} mm depuis le nu`,'dalle',key);}}
  const F={B,S,a};return TRH.fer1&&R.TR&&R.TR.length?TRH.fer1(R,pose,F):F;}
function calculComplet(I){const R=calcul(I);if(TRH.m1&&R.D.tre&&R.D.tre.length)TRH.m1(R);R.C=cadre(R);R.pot=poteaux(R,R.C);R.tor=torsionRive(R,R.pot.A0);return R;}
function listeVerifs2(R){const L=listeVerifs(R);L.push({k:'pot:L',type:'pot',grp:'Poteaux',lab:'Compression du poteau le plus chargé',req:R.pot.Asret,prop:R.pot.prop},{k:'pot:T',type:'potT',grp:'Poteaux',lab:'Cadres du poteau',prop:R.pot.propT});
  if(R.tor)for(const g of['ps','pp'])L.push({k:g+':T',type:'tor',grp:g==='ps'?'Poutre secondaire':'Poutre principale',lab:'Torsion de la poutre de rive',req:R.tor[g].leg,prop:R.tor[g].prop});return L;}
function verifMont(c,txt,R,pose){const A=lireBarres(txt);if(isNaN(A))return{ok:false,A,msg:'format attendu : 2Φ12'};const G=groupes(txt),n=G.reduce((a,g)=>a+g.n,0),d=Math.min(...G.map(g=>g.d));
  const dmin=c.req,pb=[];if(d<dmin)pb.push(`Φ < ${dmin} mm`);if(n<2)pb.push('au moins 2 barres');
  return{ok:!pb.length,A,req:dmin,d,n,uu:Math.max(dmin/d,2/Math.max(n,1)),msg:pb.join(', ')};}
function verifier2(c,txt,R,pose){if(c.type==='mont')return verifMont(c,txt,R,pose);if(c.type==='pot')return verifPot(txt,R.pot,R);if(c.type==='tor')return verifTor(txt,R.tor[c.k.split(':')[0]]);if(c.type==='potT'){const g=groupes(pose['pot:L'])[0];return verifPotT(txt,R.pot,g?g.d:12);}return verifier(c,txt,R);}
/*END ENGINE2*/
if(typeof module!=='undefined')module.exports={epurePP,laDe,memeNote,descente,etrTxt,etrPlace,calculComplet,listeVerifs2,verifier2,cadre,analyser,poteaux,verifPot,verifPotT,ferraillage,lits,groupes,posLit,arrets,phiDe};
