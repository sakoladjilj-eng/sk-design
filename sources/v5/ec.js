/* ================= Eurocode 2 : moteur à part (EN 1990, EN 1991-1-1, EN 1992-1-1, EN 1997-1, valeurs recommandées) =================
   Rien n'est partagé avec les calculs GB : matériaux, coefficients, barres et vérifications sont ceux de l'Eurocode.
   Unités : longueurs mm, sections mm², efforts kN et kN·m, contraintes N/mm². */
const EBET={'C20/25':20,'C25/30':25,'C30/37':30,'C35/45':35,'C40/50':40,'C45/55':45,'C50/60':50},EACI={B500A:500,B500B:500,B500C:500,B450C:450,B400B:400};
/* catégorie d'usage : nom, qk (EN 1991-1-1 tableaux 6.2 à 6.8), ψ2 (EN 1990 tableau A1.1) */
const ECAT=[['A','Logement',2,.3],['B','Bureaux',3,.3],['C1','Salle avec tables, école',3,.6],['C2','Salle avec sièges fixes',4,.6],['C3','Musée, hall, accès public',5,.6],['C5','Foule, salle de concert',5,.6],['D1','Boutique',4,.6],['D2','Grand magasin',5,.6],['E1','Stockage, bibliothèque',7.5,.8],['F','Parking, voitures',2.5,.6],['H','Toit, entretien seulement',1,0]],ecat=k=>ECAT.find(x=>x[0]===k);
/* classe d'exposition : enrobage nominal des dalles et des poutres (S4, + 10 mm de tolérance), fissures (tableau 7.1N) */
const EEXP={XC1:['XC1 · intérieur sec',25,.4],XC3:['XC2 / XC3 · intérieur humide, extérieur abrité',35,.3],XC4:['XC4 · extérieur exposé à la pluie',40,.3]};
const EPH=2,EFI=[8,10,12,14,16,20,25,32],epi=d=>Math.PI*d*d/4;
function eDer(I,DEF){const D=Object.assign({},DEF,I);D.fck=EBET[D.beton]||25;D.fyk=EACI[D.acier]||500;D.fcm=D.fck+8;D.fctm=.3*Math.pow(D.fck,2/3);D.Ecm=22e3*Math.pow(D.fcm/10,.3);D.aac=+D.aac||1;D.fcd=D.aac*D.fck/1.5;D.fyd=D.fyk/1.15;D.Es=2e5;D.fctd=.7*D.fctm/1.5;
  const x=EEXP[D.expo]||EEXP.XC1;D.cn=x[1];D.cB=x[1];D.wlim=x[2];D.ae=D.Es*(1+EPH)/D.Ecm;return D;}
/* ---------- flexion simple, section rectangulaire ou en T ; x/d ≤ 0,45 (§5.6.3), sans acier comprimé ---------- */
const EMU=.36*(1-.18);
function eFlex(D,M,b,d,bw,hf){M=Math.abs(M)*1e6;const Mf=bw&&b>bw?b*hf*D.fcd*(d-hf/2):Infinity;let o;
  if(M<=Mf){const mu=M/(b*d*d*D.fcd),a=1-Math.sqrt(Math.max(0,1-2*mu));o={mu,x:a*d/.8,z:d*(1-a/2),ok:mu<=EMU+1e-9};o.As=M/(D.fyd*o.z);}
  else{const M2=M-(b-bw)*hf*D.fcd*(d-hf/2),mu=M2/(bw*d*d*D.fcd),a=1-Math.sqrt(Math.max(0,1-2*mu));o={mu,x:a*d/.8,ok:mu<=EMU+1e-9,te:1};o.As=((b-bw)*hf*D.fcd+bw*a*d*D.fcd)/D.fyd;o.z=M/(D.fyd*o.As);}
  return o;}
const eMin=(D,b,d)=>Math.max(.26*D.fctm/D.fyk,.0013)*b*d;
/* contrainte de l'acier, section fissurée, à long terme (Ec,eff = Ecm / 3) */
function eSig(D,M,As,b,d,bw,hf){if(!(As>0))return{s:0,x:0};const n=D.ae*As;let x=(-n+Math.sqrt(n*n+2*b*n*d))/b;if(bw&&b>bw&&x>hf){const B=(b-bw)*hf+n,C=(b-bw)*hf*hf/2+n*d;x=(-B+Math.sqrt(B*B+2*bw*C))/bw;}
  const I=bw&&b>bw&&x>hf?b*x**3/3-(b-bw)*(x-hf)**3/3+n*(d-x)**2:b*x**3/3+n*(d-x)**2;return{s:D.ae*Math.abs(M)*1e6*(d-x)/I,x};}
/* ouverture calculée des fissures (§7.3.4) */
function eWk(D,s,x,As,fi,b,h,d,c){const hc=Math.min(2.5*(h-d),(h-x)/3,h/2),rp=As/(b*hc),k=5*(c+fi/2),sr=3.4*c+.425*.8*.5*fi/rp,e=Math.max((s-.4*D.fctm/rp*(1+D.Es/D.Ecm*rp))/D.Es,.6*s/D.Es);return{w:sr*e,sr,rp,e,k};}
/* effort tranchant : béton seul (§6.2.2), bielles et cadres (§6.2.3) */
const eKd=d=>Math.min(2,1+Math.sqrt(200/d)),eVm=(D,d)=>.035*Math.pow(eKd(d),1.5)*Math.sqrt(D.fck),eVc=(D,d,r)=>Math.max(.12*eKd(d)*Math.cbrt(100*Math.min(.02,r)*D.fck),eVm(D,d));
function eShear(D,Vf,Vd,b,h,d,Asl){const z=.9*d,nu=.6*(1-D.fck/250),mx=c=>b*z*nu*D.fcd/(c+1/c)/1e3,VRc=eVc(D,d,Asl/(b*d))*b*d/1e3;let ct=2.5;if(Vf>mx(2.5)){const s=Vf*1e3/(.5*b*z*nu*D.fcd);ct=s<1?1/Math.tan(.5*Math.asin(s)):1;ct=Math.max(1,Math.min(2.5,ct));}
  const As=1e6*Vd/(z*D.fyd*ct),Am=.08*Math.sqrt(D.fck)/D.fyk*b*1000;return{Vf,Vd,z,ct,nu,VRm:mx(ct),VRc,As,Am,req:Math.max(As,Am),smax:Math.min(.75*d,400),okB:Vf<=mx(1)+1e-6,h};}
/* rapport portée / hauteur utile (§7.4.2), limité pour ne pas avoir à calculer la flèche ; plafonné à 35 K par prudence quand il y a très peu d'acier */
function eLd(D,K,r,Ar,Ap,T,l){const r0=Math.sqrt(D.fck)/1e3,q=r0/Math.max(r,1e-5),w=Math.sqrt(D.fck);const a=Math.min(35,r<=r0?11+1.5*w*q+3.2*w*Math.pow(q-1,1.5):11+1.5*w*q),f1=T?.8:1,f2=l>7?7/l:1,f3=Math.min(1.5,500/D.fyk*Ap/Math.max(1,Ar));return{lim:K*a*f1*f2*f3,K,a,f1,f2,f3,r0};}
/* ancrage (§8.4) : fbd, longueur de base pour une contrainte donnée */
const eFb=(D,haut,fi)=>2.25*(haut?.7:1)*(fi>32?(132-fi)/100:1)*D.fctd,eLb=(D,fi,s,haut)=>fi/4*s/eFb(D,haut,fi);
/* ---------- poutre continue : équation des trois moments, charges w (kN/m) et P (kN) par travée ---------- */
/* morceau de charge répartie [a, b, q] : trois forces, exact pour les moments sur appui */
const eU3=U=>U.flatMap(([a,b,q])=>[[.5-Math.sqrt(.15),5/18],[.5,8/18],[.5+Math.sqrt(.15),5/18]].map(([u,w])=>[a+u*(b-a),q*(b-a)*w])),gK=(G,i)=>G.K?G.K[i]:G;
function eTrois(L,W){const n=L.length,A=[],B=[];const fe=(w,l,g)=>w.w*l**3/4+(w.U?w.P.concat(eU3(w.U)):w.P).reduce((a,[x,p])=>{const u=g?x:l-x;return a+p*u*(l*l-u*u)/l;},0);for(let i=1;i<n;i++){const r=new Array(n-1).fill(0);if(i>1)r[i-2]=L[i-1];r[i-1]=2*(L[i-1]+L[i]);if(i<n-1)r[i]=L[i];A.push(r);B.push(-fe(W[i-1],L[i-1],1)-fe(W[i],L[i],0));}
  for(let i=0;i<n-1;i++){for(let k=i+1;k<Math.min(n-1,i+2);k++){const q=A[k][i]/A[i][i];for(let j=i;j<n-1;j++)A[k][j]-=q*A[i][j];B[k]-=q*B[i];}}const X=new Array(n-1).fill(0);for(let i=n-2;i>=0;i--){let s=B[i];for(let j=i+1;j<n-1;j++)s-=A[i][j]*X[j];X[i]=s/A[i][i];}return[0,...X,0];}
const eMx=(l,W,a,b,x)=>{let m=W.w*x*(l-x)/2,v=W.w*(l/2-x);for(const[u,p]of W.P){m+=x<=u?p*(l-u)*x/l:p*u*(l-x)/l;v+=x<u-1e-9?p*(l-u)/l:-p*u/l;}if(W.U)for(const[u,z,q]of W.U){const T=q*(z-u),c=(u+z)/2,R=T*(l-c)/l,y=Math.max(0,Math.min(x,z)-u);m+=R*x-(x>z?T*(x-c):q*y*y/2);v+=R-q*y;}return[m+a+(b-a)*x/l,v+(b-a)/l];};
/* dispositions de Q (§5.1.3) : une travée sur deux, puis deux travées voisines ; partout pour comparer */
function ePat(n){const a=i=>[...Array(n).keys()].map(j=>j%2===i?1:0),L=[[...Array(n)].map(()=>1)];if(n>1){L.push(a(0),a(1));for(let i=0;i<n-1;i++)L.push([...Array(n).keys()].map(j=>j===i||j===i+1?1:0));}return L;}
/* enveloppe : G et Q donnés pour une travée (toutes chargées pareil) ; ap : largeur d'appui (m) */
function eEnv(L,G,Q,gG,gQ,ap,N){N=N||40;const n=L.length,T=L.map(l=>({l,x:[],Mx:[],Mn:[],Vx:[],Vn:[]})),S=[...Array(n+1)].map(()=>({M:0,Mf:0,V:0,R:0}));T.forEach(z=>{for(let i=0;i<=N;i++){z.x.push(z.l*i/N);z.Mx.push(-1e9);z.Mn.push(1e9);z.Vx.push(-1e9);z.Vn.push(1e9);}});
  for(const p of ePat(n)){const W=L.map((l,i)=>{const A=gK(G,i),B=gK(Q,i),o={w:gG*A.w+gQ*B.w*p[i],P:A.P.map(([x,g],k)=>[x,gG*g+gQ*B.P[k][1]*p[i]])};if(A.U)o.U=A.U.map(([a,b,g],k)=>[a,b,gG*g+gQ*B.U[k][2]*p[i]]);return o;}),X=eTrois(L,W),R=new Array(n+1).fill(0);
    T.forEach((z,i)=>{const e=x=>eMx(z.l,W[i],X[i],X[i+1],x);for(let k=0;k<=N;k++){const[m,v]=e(z.x[k]);z.Mx[k]=Math.max(z.Mx[k],m);z.Mn[k]=Math.min(z.Mn[k],m);z.Vx[k]=Math.max(z.Vx[k],v);z.Vn[k]=Math.min(z.Vn[k],v);}
      for(const[x]of W[i].P){const m=e(x)[0];if(!(m<=z.Mp)){z.Mp=m;z.xp=x;}}
      const a=e(1e-9),b=e(z.l-1e-9),fa=e(ap/2),fb=e(z.l-ap/2);R[i]+=a[1];R[i+1]-=b[1];S[i].M=Math.min(S[i].M,X[i]);S[i+1].M=Math.min(S[i+1].M,X[i+1]);if(i)S[i].Mf=Math.min(S[i].Mf,fa[0]);if(i<n-1)S[i+1].Mf=Math.min(S[i+1].Mf,fb[0]);S[i].V=Math.max(S[i].V,Math.abs(fa[1]));S[i+1].V=Math.max(S[i+1].V,Math.abs(fb[1]));});R.forEach((r,i)=>S[i].R=Math.max(S[i].R,r));}
  /* au moins 65 % du moment d'encastrement de la portée libre (§5.3.2.2) */
  S.forEach((s,i)=>{if(!i||i===n)return;let m=0;if(G.K)for(const j of[i-1,i]){const e=L[j]-ap,A=G.K[j],B=gK(Q,j);if(e<.05)continue;const F=A.P.map(([x,g],k)=>[x,gG*g+gQ*B.P[k][1]]).concat(A.U?eU3(A.U.map(([a,b,g],k)=>[a,b,gG*g+gQ*B.U[k][2]])):[]);m=Math.max(m,(gG*A.w+gQ*B.w)*e*e/12+F.reduce((a,[x,p])=>{const u=Math.max(0,Math.min(e,x-ap/2)),w=e-u;return a+(j===i?p*u*w*w:p*u*u*w)/e/e;},0));}else for(const l of[L[i-1],L[i]]){const e=l-ap;m=Math.max(m,(gG*G.w+gQ*Q.w)*e*e/12+G.P.reduce((a,[x,g],k)=>{const u=Math.max(0,x-ap/2),w=Math.max(0,e-u);return a+(gG*g+gQ*Q.P[k][1])*u*w*w/e/e;},0));}s.M65=.65*m;s.Md=Math.max(-s.Mf,s.M65);});
  T.forEach((z,i)=>{const k=z.Mx.reduce((a,v,j)=>v>z.Mx[a]?j:a,0);z.M=z.Mx[k];z.xM=z.x[k];if(z.Mp>z.M+1e-9){z.M=z.Mp;z.xM=z.xp;}z.bord=i===0||i===n-1;});return{T,S,n,ap};}
/* la plus défavorable de plusieurs files qui ont les mêmes travées */
function eMax(A){if(A.length<2)return A[0];const o=A[0],hi=(a,b)=>a.map((v,k)=>Math.max(v,b[k])),lo=(a,b)=>a.map((v,k)=>Math.min(v,b[k]));for(const E of A.slice(1)){E.T.forEach((z,i)=>{const y=o.T[i];for(const k of['Mx','Vx'])y[k]=hi(y[k],z[k]);for(const k of['Mn','Vn'])y[k]=lo(y[k],z[k]);if(z.M>y.M){y.M=z.M;y.xM=z.xM;}});E.S.forEach((z,i)=>{const y=o.S[i];for(const k of['M','Mf'])y[k]=Math.min(y[k],z[k]);for(const k of['V','R','M65','Md'])if(z[k]!=null)y[k]=Math.max(y[k],z[k]);});}return o;}
const eVat=(E,x0)=>Math.max(...E.T.flatMap(z=>[Math.abs(eInt(z.Vx,x0/z.l)),Math.abs(eInt(z.Vn,x0/z.l)),Math.abs(eInt(z.Vx,1-x0/z.l)),Math.abs(eInt(z.Vn,1-x0/z.l))]));
const eInt=(A,u)=>{const n=A.length-1,v=Math.max(0,Math.min(n,u*n)),i=Math.min(n-1,Math.floor(v));return A[i]+(A[i+1]-A[i])*(v-i);};
/* ---------- choix des barres ---------- */
const eJeu=fi=>Math.max(fi,25),eLrg=(n,fi,c,fw)=>2*(c+fw)+n*fi+(n-1)*eJeu(fi);
/* barres de poutre possibles, de la plus légère à la plus lourde ; deux lits seulement si un seul ne suffit pas */
function eBarP(D,As,b,fw,ok){const C=[];for(const fi of[12,14,16,20,25,32])for(let n=2;n<=12;n++){const A=n*epi(fi);if(A<As-1e-6||A>Math.max(2.2*As,460))continue;const m=[...Array(n+1).keys()].filter(q=>q>0&&eLrg(q,fi,D.cn,fw)<=b).pop()||0;if(m<2)continue;const li=Math.ceil(n/m);if(li>2)continue;const u=li>1?Math.ceil(n/2):n;C.push({n,fi,A,li,m:u,txt:`${n}Φ${fi}`+(li>1?` (2 lits : ${u} + ${n-u})`:'')});}
  C.sort((x,y)=>x.li-y.li||x.A-y.A);for(const c of C)if(!ok||ok(c))return c;return C[0]&&ok?Object.assign({ko:1},C[0]):null;}
/* barres de dalle ou de semelle : Φ@pas */
function eBarD(As,smax,F,P,ok){const C=[];for(const fi of F)for(const s of P)if(s<=smax+1e-6){const A=epi(fi)*1000/s;if(A>=As-1e-6)C.push({fi,s,A,txt:`Φ${fi}@${s}`});}C.sort((x,y)=>x.A-y.A||y.s-x.s);for(const c of C)if(!ok||ok(c))return c;return C[0]?Object.assign({ko:1},C[0]):null;}
const EPD=[250,200,175,150,125,100];
/* ---------- une section fléchie de poutre : barres, hauteur utile, fissures ---------- */
function ePou(D,k,M,Mq,b,bw,h,hf,haut){const fw=8,c=D.cn,o={k,M,Mq,b,bw,h,hf,haut,un:'mm²',um:'kN·m',fw};const dd=(fi,li)=>h-c-fw-fi/2-(li>1?(fi+eJeu(fi))/2:0);let d=dd(16,1),B=null,fx,Am;
  for(let i=0;i<6;i++){fx=eFlex(D,M,b,d,bw,hf);Am=eMin(D,bw,d);if(!fx.ok)break;const wk=q=>{const dq=dd(q.fi,q.li),s=eSig(D,Mq,q.A,b,dq,bw,hf);return eWk(D,s.s,s.x,q.A,q.fi,bw,h,dq,c+fw).w<=D.wlim+1e-9;};const N=eBarP(D,Math.max(fx.As,Am),bw,fw,wk);if(!N)break;const d2=dd(N.fi,N.li);B=N;if(Math.abs(d2-d)<.5)break;d=Math.min(d,d2);if(i>3)break;}
  Object.assign(o,{d,mu:fx.mu,x:fx.x,z:fx.z,As:fx.As,Amin:Am,As_ret:Math.max(fx.As,Am),okXi:fx.ok,ok:fx.ok&&!!B,prop:B&&fx.ok?B.txt:'—',Apr:B&&fx.ok?B.A:0,Amax:.04*bw*h});return o;}
/* après « mes barres » : contrainte et fissures avec les barres posées */
function eServ(D,o,c){const g=groupes(o.prop),p=lirePas(o.prop),fi=g.length?Math.max(...g.map(x=>x.d)):p?p.d:0;if(!o.Apr||!fi)return o;const s=eSig(D,o.Mq,o.Apr,o.b,o.d,o.bw,o.hf),w=eWk(D,s.s,s.x,o.Apr,fi,o.bw||o.b,o.h,o.d,c);Object.assign(o,{fi,sg:s.s,xs:s.x,wk:w.w,sr:w.sr});return o;}
/* bande de dalle de 1 m */
function eDal(D,k,M,Mq,h,F){const o={k,M,Mq,b:1000,h,un:'mm²/m',um:'kN·m/m',smax:Math.min(3*h,250)};let d=h-D.cn-5,B=null,fx,Am;for(let i=0;i<5;i++){fx=eFlex(D,M,1000,d);Am=eMin(D,1000,d);if(!fx.ok)break;B=eBarD(Math.max(fx.As,Am),o.smax,F||[8,10,12,14,16],EPD,q=>{const dq=h-D.cn-q.fi/2,s=eSig(D,Mq,q.A,1000,dq);return eWk(D,s.s,s.x,q.A,q.fi,1000,h,dq,D.cn).w<=D.wlim+1e-9;});if(!B)break;const d2=h-D.cn-B.fi/2;if(Math.abs(d2-d)<.3)break;d=Math.min(d,d2);}
  return Object.assign(o,{d,mu:fx.mu,x:fx.x,z:fx.z,As:fx.As,Amin:Am,As_ret:Math.max(fx.As,Am),okXi:fx.ok,ok:fx.ok&&!!B,prop:B&&fx.ok?B.txt:'—',Apr:B&&fx.ok?B.A:0});}
/* cadres : Φ@pas près des appuis / pas au milieu ; aire par mètre */
function eCad(D,sh,b,h,ln,Vx){const nb=b>=400?4:2,o=Object.assign({un:'mm²/m',As_ret:sh.req,Amin:sh.Am,As:sh.As,nb,ln,b},sh);let best=null;const need=x=>Math.max(sh.Am,1e6*Vx(x)/(sh.z*D.fyd*sh.ct));for(const fi of[8,10,12])for(const s of[300,250,200,175,150,125,100,75]){if(s>sh.smax)continue;const A=nb*epi(fi)*1000/s;if(A<sh.req-1e-6)continue;let s2=s;for(const q of[300,250,200,175,150,125,100])if(q>s&&q<=sh.smax&&nb*epi(fi)*1000/q>=Math.max(sh.Am,need(ln/4))-1e-6){s2=q;break;}const w=epi(fi)*(.5/s+.5/s2);if(!best||w<best.w-1e-9)best={fi,s,s2,A,w};break;}
  if(best){o.prop=`Φ${best.fi}@${best.s}`+(best.s2>best.s?`/${best.s2}`:'');o.Apr=best.A;}else{o.prop='—';o.Apr=0;}o.ok=!!best;o.need2=Math.max(sh.Am,need(ln/4));return o;}
const eCz=(txt,ln)=>{const z=lireZ(txt);if(!z)return null;const n1=z.s2>z.s1?Math.ceil(ln/4/z.s1):0;return{txt,z:n1?{n1,s2:z.s2,d:z.d}:null};};
/* ---------- poteau : flexion composée, barres sur le pourtour ---------- */
const eCol=(n)=>{const m=n/4+1,P=[];for(let q=0;q<m;q++){const u=-1+2*q/(m-1);P.push([u,-1],[u,1]);if(q>0&&q<m-1)P.push([-1,u],[1,u]);}return P;};
function eNM(D,a,n,fi,N){const A=epi(fi),e=D.cn+8+fi/2,Y=eCol(n).map(p=>a/2+p[1]*(a/2-e)),R=x=>{const et=x<=a?.0035:.002*x/(x-(1-.002/.0035)*a),y=Math.min(a,.8*x);let Nc=D.fcd*a*y,M=Nc*(a/2-y/2);for(const v of Y){const s=Math.max(-D.fyd,Math.min(D.fyd,D.Es*et*(x-v)/x)),F=A*(s-(v<y&&s>0?D.fcd:0));Nc+=F;M+=F*(a/2-v);}return[Nc/1e3,M/1e6];};
  const mx=R(1e6*a)[0];if(N>=mx)return{N0:mx,M:0};let u=1e-3*a,v=1e4*a;for(let i=0;i<70;i++){const m=Math.sqrt(u*v);if(R(m)[0]<N)u=m;else v=m;}return{N0:mx,M:Math.max(0,R((u+v)/2)[1])};}
function ePot(D,N,Nqp,a,l0){const o={N,a,l0,un:'mm²'},Ac=a*a,i=a/Math.sqrt(12),la=l0/i,n=N*1e3/(Ac*D.fcd),e0=Math.max(a/30,20),ei=l0/400,lim=20*.7*1.1*.7/Math.sqrt(n);Object.assign(o,{la,lim,n,ei,e0,elan:la>lim});const C=[];for(const q of[4,8,12,16])for(const fi of[12,14,16,20,25,32]){const jeu=(a-2*(D.cn+8)-fi)/(q/4)-fi;if(q>4&&jeu<60||q===4&&a>400)continue;C.push([q,fi,q*epi(fi)]);}{const p=x=>x[2]*(x[1]>20?1.5:1);C.sort((x,y)=>p(x)-p(y)||x[0]-y[0]);}

  o.Amin=Math.max(.1*N*1e3/D.fyd,.002*Ac);o.Amax=.04*Ac;o.essai=(q,fi)=>{const A=q*epi(fi),w=A*D.fyd/(Ac*D.fcd),d=a-D.cn-8-fi/2;let e2=0,Kr=0,Kp=0;if(la>lim){Kr=Math.min(1,Math.max(0,(1+w-n)/(1+w-.4)));const be=.35+D.fck/200-la/150;Kp=Math.max(1,1+be*EPH*Nqp/N);e2=Kr*Kp*D.fyd/(D.Es*.45*d)*l0*l0/10;}const M=N*Math.max(ei+e2,e0)/1e3,r=eNM(D,a,q,fi,N);return{A,w,e2,Kr,Kp,M,MR:r.M,N0:r.N0,d,u:r.M>0?M/r.M:N/r.N0+1,ok:r.M>=M-1e-9&&A>=o.Amin-1e-6&&A<=o.Amax+1e-6};};
  if(D.xl&&D.xl.po){const e0=o.essai;o.essai=(q,fi)=>lt7Pot(D,o,q,fi,e0(q,fi));}
  o.L=C;for(const[q,fi]of C){const r=o.essai(q,fi);if(r.ok){Object.assign(o,{prop:`${q}Φ${fi}`,nb:q,fi,Apr:r.A,r,ok:true});break;}}if(!o.prop)Object.assign(o,{prop:'—',nb:0,fi:0,Apr:0,ok:false,r:C.length?o.essai(...C[C.length-1]):null});o.As_ret=o.Amin;return o;}
const eCadP=(fi,a)=>{const f0=Math.max(6,fi/4),d=f0<=8?8:10,s=Math.floor(Math.min(20*fi,a,400)/25)*25;return{d,s,s1:Math.max(50,Math.floor(.6*s/25)*25)};};
/* ---------- semelle isolée ----------
   Sol : pression sous la surface réduite A′ (EN 1997-1 annexe D), limite de calcul qRd de l'étude de sol.
   Béton : moments au nu, tranchant à d du nu, poinçonnement à toutes les distances jusqu'à 2d (§6.4.4). */
function eSem(D,F,l,b,h){const o={l,b,h,F},A=l*b/1e6,df=D.df/1000,Gf=A*(25*h/1000+18*Math.max(0,df-h/1000)),V=D.gG*(F.G+Gf)+D.gQ*F.Q,Md=D.gQ*F.M,e=Md/V,Lp=l/1000-2*e,Ap=Math.max(1e-3,Lp*b/1000),q=V/Ap,Vk=F.G+F.Q+Gf,ek=F.M/Vk;
  Object.assign(o,{A,Gf,V,Md,e,Ap,q,Vk,ek,us:Lp>0?q/D.qRd:9,ue:ek/(l/6000)});const N=D.gG*F.G+D.gQ*F.Q,p=N/A,dp=6*Md/(b*l*l/1e9);Object.assign(o,{N,p,pM:p+dp,pm:p-dp});return o;}
function eSemB(D,o){const{l,b,h,F,p,pM,pm,N,Md}=o,c=50;const cy=F.c;let fi=16;o.sens={};for(let it=0;it<3;it++){for(const x of[true,false]){const L=x?l:b,w=x?b:l,a1=(L-cy)/2,d=h-c-fi/2-(x===(l>=b)?0:fi),pe=x?pM:p,pn=x?pM-(pM-pm)*a1/L:p,M=(a1/1000)**2*w/1000*(pn/2+(pe-pn)/3),fx=eFlex(D,M,w,d),As=fx.As/w*1000,Am=eMin(D,1000,d),smax=Math.min(2*h,250),u={x,L,w,a1,d,pe,pn,M,mu:fx.mu,z:fx.z,As,Amin:Am,As_ret:Math.max(As,Am),okXi:fx.ok,un:'mm²/m',um:'kN·m',b:w,h0:d,smax,s:{M}},B=eBarD(u.As_ret,smax,[12,14,16,20,25],EPD);u.prop=B?B.txt:'—';u.Apr=B?B.A:0;u.fi=B?B.fi:0;u.ok=!!B&&fx.ok;o.sens[x?'x':'y']=u;}/* semelle carrée et centrée : les mêmes barres dans les deux sens */if(l===b&&!(Md>1e-9)){const X=o.sens.x,Y=o.sens.y,Z=Y.As_ret>X.As_ret?Y:X;for(const u of[X,Y]){u.prop=Z.prop;u.Apr=Z.Apr;u.fi=Z.fi;}}const f2=Math.max(o.sens.x.fi,o.sens.y.fi)||16;if(f2===fi)break;fi=f2;}
  return eSemP(D,o);}
/* tranchant et poinçonnement, avec les barres posées */
function eSemP(D,o){const{l,b,h,F,p,N,Md}=o,c1=F.c,X=o.sens.x,Y=o.sens.y,d=(X.d+Y.d)/2,r=Math.min(.02,Math.sqrt(X.Apr/1000/X.d*Y.Apr/1000/Y.d)),v0=eVc(D,d,r);o.d=d;o.ro=r;o.vRc=v0;
  for(const u of[X,Y]){const q=Math.max(0,u.a1-u.d),pn=u.pe-(u.pe-u.pn)*q/u.a1;u.V=(u.pe+pn)/2*u.w*q/1e6;u.VR=eVc(D,u.d,u.Apr/1000/u.d)*u.w*u.d/1e3;u.uv=u.VR>0?u.V/u.VR:9;}
  o.po=null;const lim=Math.min(2*d,(l-c1)/2,(b-c1)/2),n=24;for(let i=1;i<=n;i++){const a=lim*i/n;if(a<.25*d)continue;const U=4*c1+2*Math.PI*a,Ai=c1*c1+4*c1*a+Math.PI*a*a,Vr=Math.max(0,N-p*Ai/1e6),W=1.5*c1*c1+2*c1*a+4*a*a+Math.PI*a*c1,be=Vr>0?1+.6*Md*1e3/Vr*U/W:1,v=be*Vr*1e3/(U*d),R=v0*2*d/a,k=v/R;if(!o.po||k>o.po.u)o.po={a,U,Ai,Vr,W,be,v,R,u:k};}
  if(!o.po)o.po={a:0,U:4*c1,Ai:0,Vr:0,W:1,be:1,v:0,R:v0,u:0};const be0=1+.6*Md*1e3/N*4*c1/(1.5*c1*c1);o.v0={v:be0*N*1e3/(4*c1*d),R:.4*.6*(1-D.fck/250)*D.fcd,be:be0};o.v0.u=o.v0.v/o.v0.R;
  /* bout des barres (§9.8.2.2) : ancrage droit à h/2 du bord, sinon crochets */
  for(const u of[X,Y]){const x=h/2,R=u.pe*x*u.w/1e6,ze=u.a1+.15*c1-x/2,zi=.9*u.d,Fs=R*ze/zi,s=Fs*1e3/(u.Apr*u.w/1000);u.anc={x,R,Fs,s,lb:eLb(D,u.fi,s),dis:x-50};u.cro=u.anc.lb>u.anc.dis?Math.min(h-150,Math.max(150,Math.ceil(15*u.fi/50)*50)):0;}
  /* pression locale sous le poteau (§6.7) */
  const c2=Math.min(3*c1,c1+h,l,b);o.loc={R:D.fcd*c1*c1*Math.min(3,c2/c1)/1e3,N,c2};o.loc.u=N/o.loc.R;return o;}
/* attentes : ancrage en compression dans la semelle, recouvrement au-dessus */
function eAtt(D,h,nb,fi,taux){const s=D.fyd*Math.min(1,Math.max(.6,taux)),lr=eLb(D,fi,s),lb=Math.max(lr,10*fi,100,.6*eLb(D,fi,s)),hv=h-50-2*16,rec=Math.ceil(Math.max(1.5*eLb(D,fi,D.fyd),15*fi,200)/50)*50;return{n:nb,d:fi,s,lb,hv,dr:true,mn:lb,ok:hv>=lb-1e-6,pied:Math.max(150,Math.ceil(12*fi/10)*10),rec,nc:Math.max(2,Math.ceil((h-100)/300)+1)};}
/* cherche la plus petite semelle qui passe : surface, puis hauteur */
function eSemDim(D,F,fx,at){let h=fx.h||400,l=0,b=0,o=null;const m=F.M>1e-6;for(let it=0;it<4;it++){const h1=h;let best=null;if(!fx.df)D.df=Math.max(1500,xCeil(h+200,100));if(fx.l&&fx.b)best=[fx.l,fx.b];else for(const r of m&&!fx.cr?[1,1.2,1.4,1.6]:[1])for(let q=Math.max(800,xCeil(F.c+300,100));q<=9000;q+=100){const B=fx.b||q,L=fx.l||xCeil(q*r,100);if(L>9000)break;const s=eSem(D,F,L,B,h);if(s.us<=1+1e-9&&s.ue<=1+1e-9){if(!best||L*B<best[0]*best[1]-1)best=[L,B];break;}}
    const trop=!best;[l,b]=best||[9000,9000];if(fx.h){o=eSemB(D,eSem(D,F,l,b,h));o.trop=trop;break;}for(h=300;h<=2500;h+=50){o=eSemB(D,eSem(D,F,l,b,h));const A=at(h);if(o.po.u<=1&&o.v0.u<=1&&o.sens.x.uv<=1&&o.sens.y.uv<=1&&o.sens.x.ok&&o.sens.y.ok&&o.loc.u<=1&&A.ok)break;}o.trop=trop;if(h===h1)break;}
  return o;}
