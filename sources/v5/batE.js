/* ================= le bâtiment entier à l'Eurocode : EN 1990, EN 1991-1-1, EN 1991-1-4, EN 1992-1-1, EN 1997-1, EN 1998-1 =================
   Les étages sont des planchers des Modèles 7 et 10. Rien ne vient des normes chinoises : seules la page et les écritures d'équilibre du portique sont communes.
   Les poteaux et les poutres reprennent le vent et le séisme, seuls. Ductilité basse (DCL), q = 1,5. */
const DEFTE={H1:0,vb:24,ter:'III',ag:.05,site:'B',spc:'1',sol:'arg',qRd:200,df:1500,bs:'C25/30',red:0,cs:0},ecB=b=>!!(b&&b.nrm==='ec');
const DIME={7:['hs','b_sec','h_sec','b_pp','h_pp'],10:['hs','b_x','h_x','b_y','h_y']},SYNE={7:['nx','ny','Lx','Ly','n_sec','H','beton','acier','expo','aac','gG','gQ','kl0'],10:['nx','ny','Lx','Ly','Lxs','Lys','fo','H','beton','acier','expo','aac','gG','gQ','kl0']};
/* ψ0 selon la catégorie (EN 1990 tableau A1.1) */
const psi0E=c=>c==='E1'?1:c==='H'?0:.7;
/* réactions d'une poutre continue : charge répartie et forces de chaque travée */
function reaE(L,W){const X=eTrois(L,W),R=new Array(L.length+1).fill(0);L.forEach((l,i)=>{let a=W[i].w*l/2,b=a;for(const[x,p]of W[i].P){a+=p*(l-x)/l;b+=p*x/l;}const d=(X[i+1]-X[i])/l;R[i]+=a+d;R[i+1]+=b-d;});return R;}
/* ---------- un étage : trame, charge de chaque poteau, poutres des files ---------- */
function etgE(p){const m=p.mod,z=mod11(donnees11(p),m),k=p.id+'|'+h11(JSON.stringify(z)),M0=memT.get(p.id);if(M0&&M0.k===k)return M0.v;let v=null;
  try{const R=m===7?calcul7(Object.assign({},DEF7,z.I||{},{lat:'',n_niv:1}),z.pose||{}):calcul10(Object.assign({},DEF10,z.I||{},{n_niv:1}),z.pose||{}),D=R.D,cum=a=>a.reduce((o,x)=>(o.push(o[o.length-1]+x),o),[0]);
    if(!(m===10&&D.vid&&D.vid.length)){const Ec=D.Ecm*1e3;v={m,ec:1,D,R,hd:D.hs,H:D.H*1000,c0:D.poteau};
      const fam=(o,f,nm)=>({o,nm,b:o.b,h:o.h,hf:o.hf,sup:o.sup.Apr,bd:o.bd.Apr,inf:Math.min(o.rv.Apr,o.it?o.it.Apr:1e9),etr:o.etr,EI:Ec*lt7I(o.b,o.h,f,o.hf)});
      if(m===7){Object.assign(v,{X:cum(Array(D.nx).fill(+D.Lx)),Y:cum(Array(D.ny).fill(+D.Ly)),bx:D.b_sec,hx:D.h_sec,by:D.b_pp,hy:D.h_pp});const ns=D.n_sec,n=D.ny*ns,s=D.Ly/ns/1000,LD=Array(n).fill(s),LS=Array(D.nx).fill(D.Lx/1000),LP=Array(D.ny).fill(D.Ly/1000),u=reaE(LD,LD.map(()=>({w:1,P:[]}))),rs=reaE(LS,LS.map(()=>({w:1,P:[]}))),oS=25*D.b_sec*(D.h_sec-D.hs)/1e6,oP=25*D.b_pp*(D.h_pp-D.hs)/1e6;
        v.ss=[...Array(n+1).keys()].map(i=>i*s*1000);const col=(w,ws,wp)=>rs.map(r=>{const P=u.map(a=>r*(a*w+ws)),W=LP.map((_,k)=>({w:wp,P:[...Array(ns-1).keys()].map(q=>[(q+1)*s,P[k*ns+q+1]])})),Z=reaE(LP,W);return{Z:Z.map((a,k)=>a+P[k*ns]),W};}),CG=col(R.da.g,oS,oP),CQ=col(+D.q_k,0,0);
        v.cols=[];for(let k=0;k<=D.ny;k++)for(let i=0;i<=D.nx;i++){const a=i===0||i===D.nx,b=k===0||k===D.ny;v.cols.push({i,k,t:a&&b?'coin':a||b?'rive':'intérieur',G:CG[i].Z[k],Q:CQ[i].Z[k]});}
        const eq=(z,l)=>z.w+z.P.reduce((s,[x,p])=>s+p*x*(l-x)/l*6/(l*l),0),li=(i,C)=>C[i].W.map((z,k)=>eq(z,LP[k])),mx=(A,n)=>[...Array(n).keys()].map(q=>Math.max(...A.map(a=>a[q]))),be=o=>o.b+(o.b1-o.b)/2,ki=[...Array(D.ny-1).keys()].map(k=>u[(k+1)*ns]),ii=[...Array(D.nx-1).keys()].map(i=>i+1);
        const F=(o,f,nm,g,q)=>Object.assign(fam(o,f?o.b1:be(o),nm),{g,q}),um=ki.length?Math.max(...ki):0;
        v.F={x:[F(R.ps,0,'Poutre secondaire',LS.map(()=>u[0]*R.da.g+oS),LS.map(()=>u[0]*D.q_k)),ki.length?F(R.ps,1,'Poutre secondaire',LS.map(()=>um*R.da.g+oS),LS.map(()=>um*D.q_k)):null],y:[F(R.pp,0,'Poutre principale',li(0,CG),li(0,CQ)),ii.length?F(R.pp,1,'Poutre principale',mx(ii.map(i=>li(i,CG)),D.ny),mx(ii.map(i=>li(i,CQ)),D.ny)):null]};}
      else{Object.assign(v,{X:Array.from(D.X),Y:Array.from(D.Y),bx:D.b_x,hx:D.h_x,by:D.b_y,hy:D.h_y});v.cols=R.cols.map(c=>({i:c.i,k:c.j,t:c.t==='int'?'intérieur':c.t,G:c.G,Q:c.Q}));v.F={};
        for(const d of['x','y']){const mx=d==='x'?D.ny:D.nx,n=d==='x'?D.nx:D.ny;v.F[d]=[0,1].map(f=>{const L=R.F0.filter(l=>l.dir===d&&(l.k===0||l.k===mx)===!f);if(!L.length)return null;const o=R[L[0].ty],w=fn=>[...Array(n).keys()].map(q=>Math.max(...L.map(l=>fn(l.sp[q]))));return Object.assign(fam(o,o.b1,d==='x'?(f?'Poutre en longueur, intérieure':'Poutre en longueur, de rive'):(f?'Poutre en largeur, intérieure':'Poutre en largeur, de rive')),{g:w(s=>s.w+eq10(s.F)*D.g),q:w(s=>eq10(s.F)*D.q_k)});});}}
      v.nx=v.X.length-1;v.ny=v.Y.length-1;v.LX=v.X[v.nx]/1000;v.LY=v.Y[v.ny]/1000;v.A=v.LX*v.LY;v.G=v.cols.reduce((a,c)=>a+c.G,0);v.Q=v.cols.reduce((a,c)=>a+c.Q,0);v.gk=v.G/v.A;v.q0=v.Q/v.A;v.p0=psi0E(D.cat);v.p2=+D.psi2;v.f1=0;v.f0=0;
      v.Bx=v.F.x[1]||v.F.x[0];v.By=v.F.y[1]||v.F.y[0];}
  }catch(e){v=null;}
  memT.set(p.id,{k,v});return v;}
/* ---------- poteau : effort normal et moments dans les deux sens (§5.8.8 et §5.8.9) ---------- */
/* courbe N-M d'une section carrée, calculée une fois */
const memNM=new Map();
function nmE(D,a,q,fi){const K=[D.beton,D.acier,D.cn,D.aac,a,q,fi].join();let z=memNM.get(K);if(z)return z;const A=epi(fi),e=D.cn+8+fi/2,Y=eCol(q).map(p=>a/2+p[1]*(a/2-e)),P=[];for(let i=0;i<=90;i++){const x=.02*a*Math.pow(5e3,i/90),et=x<=a?.0035:.002*x/(x-(1-.002/.0035)*a),y=Math.min(a,.8*x);let N=D.fcd*a*y,M=N*(a/2-y/2);for(const v of Y){const s=Math.max(-D.fyd,Math.min(D.fyd,D.Es*et*(x-v)/x)),F=A*(s-(v<y&&s>0?D.fcd:0));N+=F;M+=F*(a/2-v);}P.push([N/1e3,Math.max(0,M/1e6)]);}
  const n0=P[P.length-1][0];z=N=>{if(N>=n0)return 0;if(N<=P[0][0])return P[0][1];let a=0,b=P.length-1;while(b-a>1){const m=a+b>>1;if(P[m][0]<=N)a=m;else b=m;}const d=P[b][0]-P[a][0];return d>1e-9?P[a][1]+(P[b][1]-P[a][1])*(N-P[a][0])/d:P[b][1];};memNM.set(K,z);return z;}
const BAE=(()=>{const C=[];for(const q of[4,8,12,16])for(const fi of[12,14,16,20,25,32])C.push([q,fi,q*epi(fi)]);const p=x=>x[2]*(x[1]>20?1.5:1);return C.sort((x,y)=>p(x)-p(y)||x[0]-y[0]);})();
function potE1(D,a,l0,q,fi,K,stop){const Ac=a*a,A=q*epi(fi),NR=(Ac*D.fcd+A*D.fyd)/1e3,nm=nmE(D,a,q,fi),la=l0/(a/Math.sqrt(12)),om=A*D.fyd/(Ac*D.fcd),d=a-D.cn-8-fi/2,e0=Math.max(a/30,20),bf=Math.max(1,1+(.35+D.fck/200-la/150)*EPH*.7),k0=bf*D.fyd/(D.Es*.45*d)*l0*l0/10;let w=null;
  for(let i=0;i<K.length;i++){const c=K[i],N=Math.max(0,c.N),m=nm(c.N),n=Math.max(1e-6,N*1e3/(Ac*D.fcd));let e2=0;if(la>10.78/Math.sqrt(n))e2=k0*Math.min(1,Math.max(0,(1+om-n)/(1+om-.4)));const M1=Math.max(c.M1+N*e2/1e3,N*e0/1e3),nr=N/NR,ex=nr<=.1?1:nr<=.7?1+.5*(nr-.1)/.6:Math.min(2,1.5+.5*(nr-.7)/.3),u=m>1e-6?Math.pow(Math.pow(M1/m,ex)+Math.pow(c.M2/m,ex),1/ex):9;if(!w||u>w.q)w={q:u,s:c,N,M1,M2:c.M2,m,ex,e2,la,NR,e0,Nu:NR};if(stop&&u>1+1e-9){if(i){K.splice(i,1);K.unshift(c);}break;}}return w;}
function potE(D,a,l0,K){const Ac=a*a,Nx=K.reduce((s,c)=>Math.max(s,c.N),0),mn=Math.max(.1*Nx*1e3/D.fyd,.002*Ac);for(const[q,fi,A]of BAE){const jeu=(a-2*(D.cn+8)-fi)/(q/4)-fi;if(q>4&&jeu<60||q===4&&a>400||A<mn-1e-6||A>.02*Ac)continue;const v=potE1(D,a,l0,q,fi,K,1);if(v.q>1+1e-9)continue;return{nb:q,d:fi,As:A,k:q/4+1,rm:mn/Ac,Amin:mn,txt:`${q}Φ${fi}`,v};}return null;}
/* cadres : écartement de la norme (§9.5.3), serrés à 0,6 près des nœuds, puis effort tranchant (§6.2.3) */
function cadE(D,a,arm,V){const b=eCadP(arm.d,a),n=arm.nb/4+1,sp=(a-2*(D.cn+8)-arm.d)/(n-1),k=sp>150?n:n>4?3:2,d=a-D.cn-8-arm.d/2,s=eShear(D,V,V,a,a,d,arm.As/2),R=(p,q)=>k*epi(p)/q*s.z*D.fyd*s.ct/1e3;let o=null;
  for(const p of[b.d,10,12])for(const q of[b.s1,150,125,100,75])if(!o&&q<=b.s1&&(V<=s.VRc+1e-6||R(p,q)>=V-1e-6))o={p,s:q};o=o||{p:12,s:75};const c=V<=s.VRc?b.s:[b.s,200,175,150,125,100,75].find(q=>q<=b.s&&R(o.p,q)>=V-1e-6)||o.s,VR=Math.max(s.VRc,R(o.p,o.s)),ok=s.okB&&V<=VR+1e-6;return{p:o.p,s:o.s,s2:Math.max(o.s,c),k,V,VR,VRc:s.VRc,VRm:s.VRm,ok,txt:Math.max(o.s,c)>o.s?`Φ${o.p}@${o.s}/${Math.max(o.s,c)}`:`Φ${o.p}@${o.s}`};}
/* ---------- vent : pression à chaque plancher (EN 1991-1-4 §4 et §7.2.2) ---------- */
function ventE(W,d){const T=W.T,e=W.e,n=W.n,B=d==='x'?e.LY:e.LX,pr=d==='x'?e.LX:e.LY,H=W.Ht,hd=H/pr,cD=lt7Ip(hd,[[.25,.7],[1,.8]]),cE=lt7Ip(hd,[[.25,.3],[1,.5],[5,.7]]),co=lt7Ip(hd,[[1,.85],[5,1]]),D={vb:+T.vb,ter:T.ter},q0=lt7Qp(D,H);
  /* hauteur de référence devant : une bande de hauteur b en bas, une en haut, des tranches entre les deux */
  const zr=z=>H<=B?H:z<=B?B:z>H-B?H:z,L=W.z.map((z,j)=>{const lo=j?(W.z[j-1]+z)/2:z/2,hi=j<n-1?(z+W.z[j+1])/2:z,q=lt7Qp(D,zr(hi)),hh=hi-lo;return{z,zr:zr(hi),qp:q.qp,wk:(q.qp*cD+q0.qp*cE)*co,B,hh,F:(q.qp*cD+q0.qp*cE)*co*B*hh};});return{L,F:L.map(x=>x.F),cD,cE,co,hd,B,q0};}
/* ---------- tout le calcul ---------- */
function tourE(b){const T=Object.assign({},DEFTE,b.T||{}),P=partsT(b);if(!P||!P.N.length)return null;const key=JSON.stringify(['ec',T,P.N.map(([p])=>[p.id,memT.get(p.id).k])]),M0=memT.get('B'+b.id);if(M0&&M0.k===key)return M0.v;
  let hf=500,df=+T.df,W=null;for(let i=0;i<4;i++){W=tourE1(Object.assign({},T,{df}),P,hf);const h=Math.max(...W.sem.map(s=>s.R.D.h)),q=Math.max(+T.df,h+200);if(Math.abs(h-hf)<1&&q===df)break;hf=h;df=q;}
  memT.set('B'+b.id,{k:key,v:W});return W;}
const LCB=['g','w','m','e'];
function tourE1(T,P,hf){const E=P.N.map(x=>x[1]),n=E.length,e=E[0],D=e.D,nx=e.nx,ny=e.ny,W={ec:1,T,P,n,e,D,nx,ny,X:e.X,Y:e.Y,E,ko:[],murs:[],gen:false,orph:[],gr:0,gw:0,tb17:c=>c.t,dl:200};
  const Hs=E.map((x,j)=>j===0&&+T.H1>0?+T.H1*1000:x.H),ex=Math.max(0,T.df-hf),h=Hs.map((v,j)=>(v+(j?0:ex))/1000);W.Hs=Hs;W.h=h;W.ex=ex;W.z=[];Hs.reduce((a,v,j)=>W.z[j]=a+v/1000,0);W.Ht=W.z[n-1];
  const zf=[];h.reduce((a,v,j)=>zf[j]=a+v,0);W.zf=zf;const ag=Math.max(0,+T.ag||0),vb=Math.max(0,+T.vb||0);W.ag=ag;W.vb=vb;W.vil=ag>0||vb>0?{ec:1}:null;
  const typ=W.typ=['coin','rive','intérieur'].filter(t0=>e.cols.some(c=>c.t===t0)),chef=W.chef={},iC=(x,i,k)=>(x.cm||(x.cm=new Map(x.cols.map(c=>[c.i+'_'+c.k,c])))).get(i+'_'+k);
  typ.forEach(t0=>{const s=q=>E.reduce((m,x)=>{const z=iC(x,q.i,q.k);return m+D.gG*z.G+D.gQ*z.Q;},0);chef[t0]=e.cols.filter(c=>c.t===t0).reduce((a,c)=>s(c)>s(a)?c:a);});
  /* réduction des charges d'exploitation avec le nombre d'étages (EN 1991-1-1 §6.3.1.2) : catégories A à D */
  const p0a=/^[ABCD]/.test(e.D.cat)?e.p0:1,alQ=W.alQ=m=>+T.red&&m>2?(2+(m-2)*p0a)/m:1;W.ps=E.map((x,j)=>x.p2*(j===n-1?1:.8));
  const Lx=e.X.slice(1).map((v,i)=>(v-e.X[i])/1000),Ly=e.Y.slice(1).map((v,i)=>(v-e.Y[i])/1000),fix=Array.isArray(T.cs)?T.cs:[],nc=e.cols.length,sc=[...Array(n).keys()],Ec=D.Ecm*1e3;
  let cs=sc.map(j=>Math.max(250,e50(Math.max(E[j].by,E[j].bx)-1)));const bord=()=>{for(let j=n-2;j>=0;j--)if(!(+fix[j]>0))cs[j]=Math.max(cs[j],cs[j+1]);};bord();fix.forEach((v,j)=>{if(+v>0&&j<n)cs[j]=+v;});
  const pc=j=>25*(cs[j]/1000)**2*h[j],som=W.som17=(i,k,j)=>{let Gk=0,Qk=0,Q0=0,Q2=0,Ge=0,nq=0;for(let l=n-1;l>=j;l--){const z=iC(E[l],i,k);Gk+=z.G+pc(l);Qk+=z.Q;Q0+=z.Q*E[l].p0;Q2+=z.Q*E[l].p2;nq++;}Ge=Gk+Q2;return{Gk,Qk,Q0,Q2,Ge,nq};};
  /* imperfection : le bâtiment un peu penché (§5.2) */
  const alh=Math.max(2/3,Math.min(1,2/Math.sqrt(W.Ht))),th0=W.th0=1/200*alh*Math.sqrt(.5*(1+1/nc)),S0=W.S0=(LSPC[T.spc]||LSPC[1])[T.site]||LSPC[1].B;W.vt={};if(vb>0)for(const d of['x','y'])W.vt[d]=ventE(W,d);
  /* files : une de rive, une intérieure. Positions de poteau utiles, par symétrie si les travées sont égales */
  const uni=L=>L.every(v=>Math.abs(v-L[0])<1e-6),half=(m,u)=>[...Array(u?Math.floor(m/2)+1:m+1).keys()],Pt={};{const ux=uni(Lx),uy=uni(Ly);typ.forEach(t0=>Pt[t0]=[]);for(const i of half(nx,ux))for(const k of half(ny,uy)){const c=iC(e,i,k);if(c)Pt[c.t].push(c);}}
  const Z=Array(n).fill(0),run=(S,F,q)=>ossature(S,F,q);
  let ph=W.vil?0:1,cg=null,it=0,ok=false;W.dmal=new Set();
  for(;it<70;it++){W.c=cs.slice();const pj=sc.map(j=>nc*(pc(j)/2+(j<n-1?pc(j+1)/2:0))),Gt=E.map((x,j)=>x.G+pj[j]),G2=W.Gj=E.map((x,j)=>Gt[j]+W.ps[j]*x.Q),som2=A=>{const o=[];let s=0;for(let j=n-1;j>=0;j--)o[j]=s+=A[j];return o;},PG=som2(E.map((x,j)=>x.G+nc*pc(j))),PQ=som2(E.map(x=>x.Q)),P0=som2(E.map(x=>x.Q*x.p0)),P2=som2(E.map(x=>x.Q*x.p2));
    /* séisme : forces latérales équivalentes (§4.3.3.2) */
    const T1=.075*Math.pow(W.Ht,.75),sd=ag>0?lt7Sd(S0,ag,T1):0,lam=T1<=2*S0[2]&&n>2?.85:1,mt=G2.reduce((a,v)=>a+v,0)/9.81,Fb=sd*mt*lam,sz=G2.reduce((a,v,j)=>a+v*zf[j],0),Fe=G2.map((v,j)=>Fb*v*zf[j]/sz);W.se={T1,sd,lam,mt,Fb,F:Fe,agS:ag*S0[0],reg:T1<=Math.min(4*S0[2],2)};W.dir={};
    for(const d of['x','y']){const x=d==='x',L=x?Lx:Ly,nf=(x?ny:nx)+1,S={n,h,L,EIc:cs.map(v=>Ec*(v/1000)**4/12),EIb:E.map(q=>{const a=q.F[d][0].EI,b=q.F[d][1];return[a,b?b.EI:a];}),mu:[2,nf-2]},qv=(kg,kq,pat,f0)=>E.map(q=>[0,1].map(f=>{const z=q.F[d][f]||q.F[d][0];return z.g.map((g,i)=>kg*g+(pat==null||i%2===pat?kq*(f0?q[f0]:1)*z.q[i]:0));})),pts=L.length>1?[null,0,1]:[null];
      const o=W.dir[d]={S,d,L,V:{},vt:W.vt[d]?W.vt[d].L:null,Fw:W.vt[d]?W.vt[d].F:Z.slice(),F:Fe};
      o.V.g=pts.map(p=>run(S,Z,qv(D.gG,D.gQ,p)));if(ph){o.V.w=vb>0?pts.map(p=>run(S,Z,qv(D.gG,D.gQ,p,'p0'))):null;o.V.m=[run(S,Z,qv(1,0,null))];o.V.e=ag>0?[run(S,Z,qv(1,1,null,'p2'))]:null;}
      o.W=run(S,vb>0?o.Fw:Fe.some(v=>v>0)?Fe:Z.map(()=>1));o.E=ag>0?run(S,Fe):Object.assign({},o.W,{V:Z.slice()});
      const im=(kg,kq,A)=>run(S,sc.map(j=>th0*(kg*(PG[j]-(j<n-1?PG[j+1]:0))+kq*(A[j]-(j<n-1?A[j+1]:0)))));o.I={g:im(D.gG,D.gQ,PQ),w:im(D.gG,D.gQ,P0),m:im(1,0,PQ)};
      /* second ordre d'ensemble : θ = P Δ / (V h), raideurs divisées par deux (béton fissuré) */
      const teta=(O,V,Pj)=>Math.max(...sc.map(j=>V[j]>0?Pj[j]*2*O.d[j]/(V[j]*h[j]):0)),mj=q=>q<=.1?1:1/(1-Math.min(.6,q));o.thj=sc.map(j=>(D.gG*PG[j]+D.gQ*PQ[j])*2*o.W.d[j]/(o.W.V[j]*h[j]));
      o.thW=teta(o.W,o.W.V,PG.map((v,j)=>D.gG*v+D.gQ*PQ[j]));o.kW=mj(o.thW);o.dV=vb>0?o.W.d.map((v,j)=>2*v/h[j]):Z.slice();o.top=vb>0?2*o.W.u[n-1]:0;
      if(ag>0){o.dr=o.E.d.map(v=>LQ*2*v);o.dE=o.dr.map((v,j)=>.5*v/h[j]);o.thE=LQ*teta(o.E,o.E.V,PG.map((v,j)=>v+P2[j]));o.kE=mj(o.thE);}else{o.dE=Z.slice();o.thE=0;o.kE=1;}
      o.tq=1.3;}
    /* rotation d'ensemble : excentricité de 5 %, planchers rigides ; jamais moins que la règle simple 1 + 0,6 x / L */
    if(ag>0){const r=rot20(W);W.rot=r;W.dir.x.tq=Math.max(1.3,r.x);W.dir.y.tq=Math.max(1.3,r.y);}
    const mal=new Set(),sg=v=>Math.abs(v),cb=ph?LCB.filter(k=>(k!=='w'&&k!=='m'||vb>0)&&(k!=='e'||ag>0)):['g'];
    /* effort latéral d'une grandeur : file f, rang c */
    const lat=W.lat=(d,k,get,f)=>{const o=W.dir[d];if(k==='e')return o.kE*(f?1:o.tq)*sg(get(o.E));return o.kW*((vb>0?(k==='g'?.6:1)*D.gQ*sg(get(o.W)):0)+sg(get(o.I[k])));};
    W.pot=[];for(let j=0;j<n;j++){const x=E[j],c=cs[j],row={j,c,t:{}},l0=(+D.kl0||1)*(h[j]*1000-Math.max(x.hx,x.hy));
      for(const t0 of typ){const K=[];let Vm=0;for(const q of Pt[t0]){const s=som(q.i,q.k,j),NN={g:D.gG*s.Gk+D.gQ*alQ(s.nq)*s.Qk,w:D.gG*s.Gk+D.gQ*s.Q0,m:s.Gk,e:s.Ge},fr={x:q.k===0||q.k===ny?0:1,y:q.i===0||q.i===nx?0:1},rg={x:q.i,y:q.k};
          const mv=(d,k,a)=>Math.max(...W.dir[d].V[k].map(O=>sg(O.col[j][fr[d]][rg[d]][a]))),ml=(d,k,a)=>lat(d,k,O=>O.col[j][fr[d]][rg[d]][a],fr[d]);
          for(const k of cb)for(const d of['x','y']){const z=d==='x'?'y':'x',dN=ph?lat(d,k,O=>O.N[j][fr[d]][rg[d]],fr[d])+(k==='e'?.3*lat(z,k,O=>O.N[j][fr[z]][rg[z]],fr[z]):0):0;Vm=Math.max(Vm,mv(d,k,'V')+(ph?ml(d,k,'V'):0));
            for(const a of['Mt','Mb']){const Ml=ph?ml(d,k,a):0,M1=mv(d,k,a)+Ml,M2=mv(z,k,a)+(k==='e'?.3*ml(z,k,a):0),b={d,k,j,e:a,q,M1,M2,Ml,kg:k==='g'||k==='w'?D.gG:1};K.push(Object.assign({N:NN[k]+dN},b));if(k!=='g'&&k!=='w')K.push(Object.assign({N:NN[k]-dN},b));}}}
        const q=chef[t0],s=som(q.i,q.k,j),al=alQ(s.nq),o={t:t0,Gk:s.Gk,Qk:s.Qk,Q0:s.Q0,Q2:s.Q2,Ge:s.Ge,al,N:D.gG*s.Gk+D.gQ*al*s.Qk,z:iC(x,q.i,q.k),nm:q,l0,V:Vm};o.nk=K.length;o.cas=j===0?K.filter(k=>k.e==='Mb'):null;o.arm=potE(x.D,c,l0,K);if(o.arm){o.arm.v=potE1(x.D,c,l0,o.arm.nb,o.arm.d,K);o.cad=cadE(x.D,c,o.arm,Vm);}else o.cad={txt:'—',ok:false,p:0,s:0,s2:0,k:0,V:Vm,VR:0};
        if(!o.arm||!o.cad.ok)mal.add(j);row.t[t0]=o;}
      W.pot.push(row);}
    if(ph)for(const d of['x','y']){const o=W.dir[d];sc.forEach(j=>{const a=o.thj[j]>.2+1e-9,b=o.dE[j]>.005+1e-9,c=ag>0&&(PG[j]+P2[j])*2*o.E.d[j]*LQ/(o.E.V[j]*h[j])>.2+1e-9;if(a||b||c){W.dmal.add(d);mal.add(j);if(j)mal.add(j-1);}});}
    if(!mal.size){if(!ph){ph=1;cg=cs.slice();W.dmal.clear();continue;}ok=true;break;}
    let ch=0;for(const j of mal)if(!(+fix[j]>0)&&cs[j]<(cg?Math.min(1200,cg[j]+300):1200)){cs[j]+=50;ch=1;}if(ch)W.dmal.clear();bord();if(!ch){if(!ph){ph=1;cg=cs.slice();continue;}break;}}
  W.ok=ok;W.it=it;semE(W);pouE(W);chkE(W);return W;}
/* ---------- semelles : une par type de poteau, le Modèle 8 sous les charges verticales, puis tous les cas du pied ---------- */
function semE(W){const{T,typ}=W;W.sem=typ.map(t0=>{const o=W.pot[0].t[t0],D=W.D,c=W.c[0],K=o.cas,mf=K.reduce((a,k)=>Math.max(a,k.M1),0),a=o.arm||{nb:8,d:20},I=Object.assign({},DEF8,{N_g:Math.round(o.Gk),N_q:Math.round(o.Qk*o.al),M_k:+(mf/D.gQ).toFixed(1),c,bar:`${a.nb}Φ${a.d}`,beton:T.bs,acier:D.acier,expo:D.expo,qRd:+T.qRd,df:+T.df,aac:D.aac,gG:D.gG,gQ:D.gQ});let l=Math.max(800,Math.floor(Math.sqrt(o.N/T.qRd)*10)*100),R=null,z=null;
    for(;;){Object.assign(I,{l,b:l,man:{l:1,b:1,df:1}});R=calcul8(I,{});z=K.map(k=>Object.assign({k},lt7Sem(R.D,l,R.D.h,R.D.df,{N:k.N,M:k.M1,kg:k.kg})));if(l>=9000||R.F.o.us<=1+1e-9&&R.F.o.ue<=1+1e-9&&z.every(s=>s.q<=T.qRd+1e-6&&s.re<=1/3+1e-9))break;const q=Math.max(R.F.o.us,...z.map(s=>s.q/T.qRd));l=Math.min(9000,l+(q>1.5?300:100));}
    for(const k of['x','y','at','st','so'])R[k]=R.F[k];const wq=z.reduce((a,s)=>s.q>a.q?s:a),we=z.reduce((a,s)=>s.re>a.re?s:a);return{t:t0,I:Object.assign({},I),R,nb:W.e.cols.filter(y=>y.t===t0).length,wq,we,ok:R.checks.every(k=>k.ok)&&wq.q<=T.qRd+1e-6&&we.re<=1/3+1e-9};});
  const mn=Math.min(...W.X.slice(1).map((v,i)=>v-W.X[i]),...W.Y.slice(1).map((v,i)=>v-W.Y[i])),mx=Math.max(...W.sem.map(s=>s.R.D.l));W.serre=mx>mn-200?[mx,mn]:null;}
/* ---------- poutres des files : charges verticales et poussée ensemble ---------- */
function apE(D,M,b,d,A2){if(!(M>0))return{A:0,ok:true};const q=eFlex(D,M,b,d);if(q.ok)return{A:Math.max(q.As,eMin(D,b,d)),ok:true};const M2=A2*D.fyd*(d-D.cn-18)/1e6,r=eFlex(D,Math.max(.01,M-M2),b,d);return{A:r.As+A2,ok:r.ok};}
function pouE(W){W.pou=[];if(!W.vil)return;const n=W.n,cb=LCB.filter(k=>k!=='g'&&W.dir.x.V[k]).concat('g');
  for(const d of['y','x'])for(const f of[1,0])for(let j=0;j<n;j++){const x=W.E[j],B=x.F[d][f],o=W.dir[d],D=x.D;if(!B)continue;const L=o.L,c=W.c[j]/1000,z={I:0,E:0,bI:0,bE:0,V:0,kI:'',kE:'',kV:''};let ld=null;
    L.forEach((l,i)=>{const fc=1-c/l;for(const k of cb){const kg=k==='g'||k==='w'?D.gG:1,kq=k==='g'?D.gQ:k==='w'?D.gQ*x.p0:k==='e'?x.p2:0,q=kg*B.g[i]+kq*B.q[i],nu=m=>Math.max(.65*m,m-q*l*c/4),ml=W.lat(d,k,O=>O.bm[j][f][i].Ml,f)*fc,mr=W.lat(d,k,O=>O.bm[j][f][i].Mr,f)*fc;let vg=0;
          for(const[s,la,bout]of[['Ml',ml,i===0],['Mr',mr,i===L.length-1]]){const g=o.V[k].reduce((a,O)=>Math.max(a,(s==='Ml'?-1:1)*O.bm[j][f][i][s]),0),g0=Math.max(0,(s==='Ml'?-1:1)*(o.V.m||o.V.g)[0].bm[j][f][i][s]),t0=nu(g)+la,b0=k==='g'?0:la-Math.max(0,g0-B.g[i]*l*c/4),A=bout?'E':'I';if(t0>z[A]){z[A]=t0;z['k'+A]=k;}z['b'+A]=Math.max(z['b'+A],b0);}
          for(const O of o.V[k])vg=Math.max(vg,Math.abs(O.bm[j][f][i].V));const V=q*(l-c)/2+vg+(ml+mr)/(l-c);if(V>z.V){z.V=V;z.kV=k;ld={q,vl:vg+(ml+mr)/(l-c),ln:l-c};}}});
    const h1=B.h-D.cn-8-10,I=apE(D,z.I,B.b,h1,B.inf),Ed=apE(D,z.E,B.b,h1,B.inf),bM=Math.max(z.bI,z.bE),Bb=bM>0?apE(D,bM,B.b,h1,0):{A:0,ok:true},un=L.length===1,sh=eShear(D,z.V,z.V-ld.q*h1/1000,B.b,B.h,h1,Math.max(B.sup,I.A)),cd=eCad(D,sh,B.b,B.h,ld.ln*1000,y=>ld.vl+ld.q*Math.max(0,ld.ln/2-y/1000)),bar=A=>{const q=eBarP(D,A,B.b,8);return q?{txt:q.txt,A:q.A}:null;},nI=!un&&I.A>B.sup+1,nE=Ed.A>B.bd+1,nB=Bb.A>B.inf+1,pI=nI?bar(I.A):null,pE=nE?bar(Ed.A):null,pB=nB?bar(Bb.A):null,cad=!B.etr.Apr||cd.As_ret>B.etr.Apr+1e-6;
    W.pou.push({d,f,j,B,un,z,req:I.A,reqE:Ed.A,reqB:Bb.A,V:z.V,VRm:sh.VRm,sh,cd:cad?cd:null,pI,pE,pB,ko:!I.ok&&!un||!Ed.ok||!Bb.ok||!sh.okB||!cd.ok||nI&&!pI||nE&&!pE||nB&&!pB,xi:0,lxi:1});}}
/* ---------- vérifications du bâtiment ---------- */
function chkE(W){const L=W.chk=[],add=(g,lab,ok,val,msg,u)=>L.push({g,lab,ok:!!ok,val,msg:ok?'':msg||'',u}),{n,T}=W,cp=(a,b,u,d)=>`${f(a,d||0)} ${a<=b+1e-9?'≤':'>'} ${f(b,d||0)}${u?' '+u:''}`,D2=['x','y'].map(d=>W.dir[d]);
  for(const t0 of W.typ){let w=null;W.pot.forEach(r=>{const o=r.t[t0],q=o.arm?o.arm.v.q:9;if(!w||q>w.q)w={q,r,o};});add('pot',()=>t(NT12[t0]),W.pot.every(r=>r.t[t0].arm),w.o.arm?`${f(w.q*100,0)} % · ${t('niveau {0}',w.r.j+1)}`:t('niveau {0}',w.r.j+1),'Section trop petite : augmente la taille du poteau, ou laisse le logiciel la choisir.',w.q);}
  {const c=W.pot.flatMap(r=>W.typ.map(t0=>r.t[t0].cad)).filter(x=>x&&x.VR>0),z=c.reduce((a,x)=>!a||x.V/x.VR>a.V/a.VR?x:a,null);if(z)add('pot',()=>t('Effort tranchant des poteaux (EN 1992-1-1 §6.2)'),c.every(x=>x.ok),`V = ${cp(z.V,z.VR,'kN')}`,'Agrandir les poteaux.',z.V/z.VR);}
  for(const s of W.sem){const q=s.R.checks.find(k=>!k.ok);add('sem',()=>`${t('Semelle')} · ${t(NT12[s.t])}`,s.ok,m6T(s.R),q?q.msg||'Agrandir la semelle.':'Agrandir la semelle.',Math.max(s.R.F.o.us,s.wq.q/T.qRd));}
  {const s=W.sem.reduce((a,x)=>x.wq.q>a.wq.q?x:a);add('sem',()=>t('Sol sous les semelles, tous les cas (EN 1997-1 §6.5.2)'),s.wq.q<=T.qRd+1e-6,s.wq.q>1e8?t('la semelle bascule'):`q = ${cp(s.wq.q,+T.qRd,'kPa')}`,'Agrandir la semelle.',s.wq.q/T.qRd);const r=W.sem.reduce((a,x)=>x.we.re>a.we.re?x:a);add('sem',()=>t('La charge reste dans le tiers central élargi (EN 1997-1 §6.5.4)'),r.we.re<=1/3+1e-9,`e / l = ${cp(r.we.re,1/3,'',2)}`,'Agrandir la semelle.',r.we.re*3);}
  add('sem',()=>t('Les semelles ne se touchent pas'),!W.serre,W.serre?`${f(W.serre[0]/1000,1)} m > ${f((W.serre[1]-200)/1000,1)} m`:`${f(Math.max(...W.sem.map(s=>s.R.D.l))/1000,1)} m`,'Les semelles se touchent : le sol est trop faible, il faut un radier ou des pieux.');
  const gr='Le bâtiment est trop souple : agrandir les poteaux ou les poutres.',th=Math.max(...D2.map(o=>Math.max(o.thW,o.thE)));add('lat',()=>t('Le bâtiment ne se dérobe pas sous son poids'),th<=.2+1e-9,`θ = ${cp(th,.2,'',3)}`,gr,th/.2);
  if(W.ag>0){const dn=Math.max(...D2.flatMap(o=>o.dE));add('lat',()=>t('Glissement d’un étage pendant un séisme (EN 1998-1 §4.4.3.2)'),dn<=.005+1e-9,`${f(dn*100,2)} ${dn<=.005+1e-9?'≤':'>'} ${f(.5,2)} %`,gr,dn/.005);
    add('lat',()=>t('Zone de faible sismicité (EN 1998-1 §3.2.1)'),W.se.agS<=.1+1e-9,`ag S = ${cp(W.se.agS,.1,'g',3)}`,'Ici le séisme est trop fort pour ce calcul simple (classe DCL). Il faut une ossature ductile (classe DCM), avec des règles de ferraillage en plus, que ce modèle ne traite pas.',W.se.agS/.1);
    add('lat',()=>t('Méthode des forces latérales permise (EN 1998-1 §4.3.3.2)'),W.se.reg,`T1 = ${cp(W.se.T1,Math.min(4*W.S0[2],2),'s',2)}`,'Bâtiment trop haut pour cette méthode : il faut une analyse modale.',W.se.T1/Math.min(4*W.S0[2],2));}
  if(W.vil){const k=W.pou.filter(x=>x.ko);add('lat',()=>t('Poutres assez hautes pour le vent et le séisme'),!k.length,k.length?`${t(k[0].B.nm)} · ${t('niveau {0}',k[0].j+1)}`:'✓','Augmenter la hauteur des poutres.');}
  W.nko=L.filter(c=>!c.ok).length;}
