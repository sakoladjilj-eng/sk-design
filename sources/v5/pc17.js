/* ================= Modèles 17 et 18 : poutre précontrainte par post-tension (后张法有粘结预应力), calcul =================
   Partie commune : sections, tracé du câble, frottement et recul à l'ancrage, place des gaines et des plaques.
   Modèle 17 : GB 50010 chapitre 10, §7.1, §7.2, §6.2, §6.3, §6.6. Modèle 18 (pc18.js) : Eurocode 2 §5.10. Rien n'est mélangé.
   Poutre sur deux appuis ; longueurs en mm, efforts en kN et kN·m, contraintes en N/mm² ; x compté depuis le bout de la poutre, y depuis le dessus. */
const PCT={A:140,d:15.2,fptk:1860,fpy:1320,Ep:1.95e5,kg:1.101};/* toron φs15.2, 1860 */
const PCG={3:50,4:55,5:55,6:70,7:70,8:80,9:80,12:90},PCS=[3,4,5,6,7,8,9,12];/* diamètre intérieur de la gaine selon le nombre de torons */
const PCA0={3:140,4:160,5:180,6:200,7:200,8:220,9:230,12:270};/* côté courant d'une plaque d'ancrage */
const PCSEC={T:'En T : la dalle est coulée avec la poutre',R:'Rectangulaire : la dalle est posée dessus'},PCTR={p:'Courbe : en haut aux bouts, en bas au milieu',d:'Droit, en bas'},PCTD={a:'Le logiciel choisit',1:'D’un seul bout',2:'Des deux bouts'};
const DEF17={v:1,L:18000,ent:4000,hd:120,sec:'T',trace:'p',q_k:3.5,e_revet:30,e_enduit:15,beton:'C40',acier:'HRB400',acier_etr:'HRB400',env:'1',psiq:.5,tens:'a',scon:.75,acr:6,kap:.0015,mu:.25,fcp:80,nu:.2,gamma_ba:25,gamma_mortier:20,gamma_enduit:17,gG:1.3,gQ:1.3};
const M17LIM={L:[8000,30000],ent:[1000,10000],hd:[80,300],h:[400,2600],b:[250,1000],q_k:[0,25],e_revet:[0,100],e_enduit:[0,40],scon:[.4,.75],acr:[1,10],kap:[0,.01],mu:[0,.6],fcp:[75,100],gG:[1,2],gQ:[1,2]};
const M17DIM={h:'Hauteur de la poutre',b:'Largeur de la poutre'};
const pcTor=x=>{const m=/(\d+)\s*[x×*X]\s*(\d+)/.exec(String(x||''));return m?{n:+m[1],s:+m[2]}:null;},pcNom=(z,e)=>`${z.n}×${z.s}${e?'T':'φs'}15.2`;
EVL.tor=(o,x)=>{const z=pcTor(x);if(!z)return{bad:'format attendu : 2×7'};if(z.n<1||z.n>4||!PCG[z.s])return{bad:'1 à 4 câbles de 3, 4, 5, 6, 7, 8, 9 ou 12 torons'};const A=z.n*z.s*PCT.A,ok=A>=o.As_ret-1e-6;return{txt:pcNom(z,o.ec),A,ok,msg:ok?'':'pas assez de torons'};};
ECN.tor=o=>{const C=[];for(let n=1;n<5;n++)for(const s of PCS)C.push([pcNom({n,s},o&&o.ec),n*s*PCT.A]);return C;};
/* section : rectangle b × h et aile bf × hf ; M = [[y, aire]] : trous (aire négative) et acier (aire en équivalent béton) */
function pcSec(D,M){const w=(D.bf-D.b)*D.hf,P=[[D.h/2,D.b*D.h,D.b*D.h**3/12],[D.hf/2,w,(D.bf-D.b)*D.hf**3/12],...M.map(([y,a])=>[y,a,0])];let A=0,S=0;for(const[y,a]of P){A+=a;S+=a*y;}const yt=S/A;let I=0;for(const[y,a,i]of P)I+=i+a*(y-yt)**2;return{A,I,yt,yb:D.h-yt,Wt:I/yt,Wb:I/(D.h-yt)};}
/* place des gaines au milieu et aux bouts ; cb, cs : béton sous la gaine et sur le côté */
function pcLay(D,z,a){const di=PCG[z.s],de=di+7,G=pcSec(D,[]),ho=Math.max(50,D.esp?de:1.5*de),vt=Math.max(50,de),cu=D.esp?Math.max(D.cdp,de+10,D.cB+60):D.cu,cg=D.esp?Math.max(D.cdp,de+10):D.cg,two=z.n>1&&2*cg+2*de+ho<=D.b+1e-6,nr=two?Math.ceil(z.n/2):z.n,o={n:z.n,s:z.s,di,de,two,nr,Ap:z.n*z.s*PCT.A,cu,cg};
  /* aux bouts : les ancrages les uns au-dessus des autres, centrés sur le centre de la section */
  const pk=a||PCA0[z.s],free=z.n>1?(D.h-100-pk)/(z.n-1):0,sa=z.n>1?Math.min(D.b,Math.floor(free/10)*10):0,H2=(z.n-1)*sa/2+pk/2+50;o.pk=pk;o.sa=sa;o.ancOk=2*H2<=D.h+1e-6&&(z.n<2||sa>=pk+20)&&pk<=D.b-40;
  const dr=D.trace==='d',yl=D.h-cu-de/2,y0=dr?D.h-H2:Math.max(H2,Math.min(D.h-H2,G.yt));o.ye=[...Array(z.n)].map((_,i)=>y0+(i-(z.n-1)/2)*sa).reverse();
  o.ym=dr?o.ye.slice():[...Array(z.n)].map((_,i)=>yl-Math.floor(two?i/2:i)*(de+vt));o.um=[...Array(z.n)].map((_,i)=>two&&!dr?(i===z.n-1&&i%2===0?0:(i%2?1:-1)*(de+ho)/2):0);
  const m=L=>L.reduce((a,b)=>a+b,0)/L.length;o.ype=m(o.ye);o.ypm=m(o.ym);o.f=o.ypm-o.ype;o.y=x=>o.ype+o.f*(1-(2*x/D.Lc-1)**2);o.yi=(i,x)=>o.ye[i]+(o.ym[i]-o.ye[i])*(1-(2*x/D.Lc-1)**2);o.pen=x=>8*o.f/D.Lc**2*(D.Lc/2-x);
  /* rayon de la gaine la plus courbée (m) */
  const fm=Math.max(...o.ye.map((y,i)=>Math.abs(o.ym[i]-y)));o.rc=o.f>1?D.Lc**2/(8*o.f)/1000:0;o.rmin=fm>1?D.Lc**2/(8*fm)/1000:0;o.place=two||D.b>=2*cg+de;return o;}
/* tension le long du câble : frottement puis recul de l'ancrage ; rate : perte relative par mètre ; x et Lc en mm */
function pcTen(D,c,T){const Ll=(T.deux?D.Lc/2:D.Lc)/1000,m=T.sig*T.rate,lf=m>0?Math.sqrt(T.a*T.E/1000/m):Infinity,dr=!(c.rc>0),cst=T.a*T.E/1000/Ll;const d=x=>{x/=1000;const L=D.Lc/1000;return T.deux?Math.min(x,L-x):x;};
  return{Ll,m,lf,fr:x=>T.sig*(1-Math.exp(-T.rate*d(x))),re:x=>{const u=d(x);if(dr)return cst;return lf<=Ll?Math.max(0,2*m*(lf-u)):cst-m*Ll+2*m*(Ll-u);}};}
/* flèche d'une poutre sur deux appuis (mm) ; M(x) en kN·m, x en mm depuis l'appui ; EI en N·mm² */
function pcArc(M,L,EI){const N=40,dx=L/N,y=[0];let th=0,a0=M(0);for(let i=1;i<=N;i++){const a1=M(i*dx),a=(a0+a1)/2*1e6/EI*dx;y.push(y[i-1]+th*dx+a*dx/2);th+=a;a0=a1;}const c=y[N]/N;return y.map((v,i)=>c*i-v);}
/* barres ordinaires du bas, sur un seul lit sous les gaines */
function pcBar(As,b){let p=null;for(const d of[16,18,20,22,25,28])for(let n=b>=350?4:3;n<=10;n++){const A=n*area(d);if(A<As-1e-6)continue;if(largeurLit(n,d,false,28)<=b&&(!p||A<p.A-1e-6))p={txt:`${n}Φ${d}`,A};break;}return p;}
/* dimensions et charges, communes aux deux codes ; D a déjà les matériaux et l'enrobage D.cB */
function pcDim(I,D,h0,b0){const man=xOb(I.man),set=(k,v)=>{D[k]=man[k]&&Number.isFinite(+I[k])?+I[k]:v;};D.h_dalle=+D.hd;D.hf0=+D.hd;D.T=D.sec!=='R';set('h',Math.max(h0||0,xCeil(D.L/17,50)));set('b',Math.max(b0||0,350,xCeil(D.h/3.2,50)));D.ab=300;D.cp=400;D.Lc=D.L+2*D.ab;
  D.bf=D.T?Math.max(D.b,Math.min(D.L/3,D.ent,D.b+12*D.hd)):D.b;D.hf=D.T?+D.hd:0;D.sl={p:D.gamma_ba*D.hd/1000*D.ent/1000,w:D.gamma_ba*D.b/1000*(D.h-(D.T?D.hd:0))/1000};D.gs=D.sl.p+D.sl.w;return D;}
/* ================= Modèle 17, GB 50010 ================= */
const PCFCK={C30:20.1,C35:23.4,C40:26.8,C45:29.6,C50:32.4},PCNIV={'1':3,'2a':3,'2b':2,'3a':1,'3b':1};
function d17Dim(I,h0,b0){const D=derive(Object.assign({},DEF17,I,{acier_dalle:I.acier||DEF17.acier}));D.niv=PCNIV[D.env];D.wp=D.niv===3?(D.env==='2a'?.1:.2):0;/* gaine : 50 mm dessous et 40 mm sur le côté ; 60 et 50 mm si la poutre peut se fissurer (§10.3.7) */
  D.cu=Math.max(D.niv===3?60:50,D.cB+60);D.cg=D.niv===3?50:40;D.as=45+D.dCb;pcDim(I,D,h0,b0);const e=D.ent/1000;D.gr=D.gamma_mortier*D.eR*e;D.ge=D.gamma_enduit*D.eE*e;D.gk=D.gs+D.gr+D.ge;D.qk=+D.q_k*e;D.p=D.gG*D.gk+D.gQ*D.qk;const k=(D.L/1000)**2/8;D.Mg=D.gs*k;D.Mk=(D.gk+D.qk)*k;D.Mq=(D.gk+D.psiq*D.qk)*k;D.M=D.p*k;D.kM=k;
  D.sc=D.scon*PCT.fptk;D.ftk=FTK[D.beton];D.fck=PCFCK[D.beton];const g=parseInt(String(D.beton).slice(1),10),u=g*D.fcp/100,K=Object.keys(PCFCK).map(z=>+z.slice(1)),li=(T,v)=>{const q=Math.max(20,Math.min(50,v)),a=[20,25,30,35,40,45,50];let i=0;while(i<5&&a[i+1]<q)i++;const r=(q-a[i])/5;return T[i]*(1-r)+T[i+1]*r;};
  D.fcu1=u;D.fck1=li([13.4,16.7,20.1,23.4,26.8,29.6,32.4],u);D.ftk1=li([1.54,1.78,2.01,2.2,2.39,2.51,2.64],u);D.fc1=li([9.6,11.9,14.3,16.7,19.1,21.1,23.1],u);D.deux=D.tens==='2'||D.tens==='a'&&D.trace!=='d'&&D.Lc>20000;D.Amin=rhoMin(D)*D.b*D.h;D.fyb=D.fy;return D;}
/* acier ordinaire du bas pour tenir M avec Ap ; et moment résistant */
function d17Mu(D,c,As){const F=PCT.fpy*c.Ap+D.fy*As,Tf=D.alpha1*D.fc*D.bf*D.hf,rect=!D.hf||F<=Tf+1e-6,x=rect?F/(D.alpha1*D.fc*D.bf):(F-D.alpha1*D.fc*(D.bf-D.b)*D.hf)/(D.alpha1*D.fc*D.b),C2=rect?0:D.alpha1*D.fc*(D.bf-D.b)*D.hf,C1=F-C2;return{x,rect,F,Mu:(PCT.fpy*c.Ap*c.ypm+D.fy*As*(D.h-D.as)-C1*x/2-C2*D.hf/2)/1e6};}
function d17As(D,c){if(d17Mu(D,c,0).Mu>=D.M)return 0;let a=0,b=30000;if(d17Mu(D,c,b).Mu<D.M)return NaN;for(let i=0;i<50;i++){const m=(a+b)/2;if(d17Mu(D,c,m).Mu>=D.M)b=m;else a=m;}return b;}
/* tout l'état de service pour un câble et un acier donnés */
function d17Etat(D,c,As,bars){const E={c,As},ap=Math.PI*c.de*c.de/4,aS=D.Es/D.Ec,aP=PCT.Ep/D.Ec,ys=D.h-D.as,xm=D.Lc/2,Ap=c.Ap;E.aS=aS;E.aP=aP;
  const rate=D.kap+(c.rc>0?D.mu/c.rc:0),T=E.T=pcTen(D,c,{sig:D.sc,rate,a:D.acr,E:PCT.Ep,deux:D.deux});E.rate=rate;
  /* une section à l'abscisse x : pertes, contraintes au temps de la mise en tension (1) et à long terme (2) */
  const sect=x=>{const H=c.ye.map((_,i)=>[c.yi(i,x),-ap]),n=pcSec(D,[...H,[ys,(aS-1)*As]]),z=pcSec(D,[...H,[ys,(aS-1)*As],[c.y(x),aP*Ap]]),yp=c.y(x),e=yp-n.yt,es=ys-n.yt,l2=T.fr(x),l1=T.re(x),s1=D.sc-l1-l2,N1=s1*Ap,sp=N1/n.A+N1*e*e/n.I,r=D.sc/PCT.fptk,l4=r<=.5?0:(r<=.7?.125*(r-.5):.2*(r-.575))*D.sc,rho=(Ap+As)/n.A,l5=Math.max(0,(55+300*Math.max(0,sp)/D.fcu1)/(1+15*rho)),som=l1+l2+l4+l5,tot=Math.max(80,som),s2=D.sc-tot,N2=s2*Ap-l5*As,e2=(s2*Ap*e-l5*As*es)/N2;
    return{x,n,z,yp,e,es,l1,l2,l4,l5,som,tot,s1,s2,N1,N2,e2,sp,rho,b1:N1/n.A+N1*e*n.yb/n.I,t1:N1/n.A-N1*e*n.yt/n.I,b2:N2/n.A+N2*e2*n.yb/n.I,t2:N2/n.A-N2*e2*n.yt/n.I,p2:N2/n.A+N2*e2*e/n.I};};
  E.sect=sect;const m=E.m=sect(xm),d=E.d=sect(D.ab),z=m.z;E.sp0=m.s2+aP*m.p2;E.Np0=E.sp0*Ap-m.l5*As;E.ep0=(E.sp0*Ap*(c.ypm-z.yt)-m.l5*As*(ys-z.yt))/E.Np0;
  /* mise en tension : poids de la poutre et de la dalle seulement */
  const st=(q,M)=>({ct:-q.t1-M*1e6*q.n.yt/q.n.I,cb:q.b1-M*1e6*q.n.yb/q.n.I});E.st={m:st(m,D.Mg),d:st(d,0)};E.st.cc=Math.max(E.st.m.cb,E.st.d.cb,-E.st.m.ct,-E.st.d.ct);
  /* fissures */
  E.gam=(.7+120/Math.max(400,Math.min(1600,D.h)))*(D.hf?1.5:1.55);E.sck=D.Mk*1e6/z.Wb;E.scq=D.Mq*1e6/z.Wb;E.spc=m.b2;E.Mcr=(E.spc+E.gam*D.ftk)*z.Wb/1e6;E.dec=E.spc*z.Wb/1e6;
  const yst=(Ap*c.ypm+As*ys)/(Ap+As),h0=yst,gf=D.hf?(D.bf-D.b)*Math.min(D.hf,.2*h0)/(D.b*h0):0,rte=Math.max(.01,(Ap+As)/(.5*D.b*D.h)),g=bars&&bars.length?bars:[{n:4,d:20}],nd=c.n*Math.sqrt(c.s)*PCT.d,deq=(c.n*c.s*PCT.d**2+g.reduce((a,q)=>a+q.n*q.d*q.d,0))/(.5*nd+g.reduce((a,q)=>a+q.n*q.d,0));E.h0=h0;E.gf=gf;E.rte=rte;E.deq=deq;E.ep=yst-z.yt-E.ep0;
  E.wf=M=>{const e=E.ep+M*1e6/E.Np0,zz=(.87-.12*(1-gf)*(h0/e)**2)*h0,ss=(M*1e6-E.Np0*(zz-E.ep))/((Ap+As)*zz),psi=ss>0?Math.max(.2,Math.min(1,1.1-.65*D.ftk/(rte*ss))):.2;return{e,z:zz,ss,psi,w:ss>0&&M>E.dec?1.5*psi*ss/D.Es*(1.9*Math.max(20,D.cB)+.08*deq/rte):0};};
  if(D.niv===3)E.w=E.wf(D.Mk);
  /* flèche : rigidité à court puis à long terme, moins deux fois la cambrure (§7.2.2, §7.2.3, §7.2.6) */
  const EI=D.Ec*z.I,rho=(Ap+As)/(D.b*h0),om=(1+.21/(aP*rho))*(1+.45*gf)-.7;E.EI=EI;E.rhoB=rho;E.om=om;E.kcr=Math.min(1,E.Mcr/D.Mk);E.Bsf=M=>{const k=Math.min(1,E.Mcr/M);return .85*EI/(M<=E.Mcr?1:k+(1-k)*om);};E.Bs=D.niv===3?E.Bsf(D.Mk):.85*EI;E.B=D.Mk/(D.Mq+D.Mk)*E.Bs;const lo=M=>x=>M*4*x/D.L*(1-x/D.L);
  E.wk=Math.max(...pcArc(lo(D.Mk),D.L,E.B));E.wpx=pcArc(x=>m.N2*(c.y(x+D.ab)-m.n.yt+(m.e2-m.e))/1e6,D.L,EI);E.fp=E.wpx[20];E.cam=2*E.fp;E.fl=E.wk-E.cam;const[lim,tx0]=sgFlim(D.L);E.flim=lim;E.flTx=tx0;
  const we=E.we=pcArc(lo(D.M),D.L,EI);E.wel=we[20];
  E.cr=D.niv===1?E.sck-E.spc<=1e-6:D.niv===2?E.sck-E.spc<=D.ftk+1e-6:E.w.w<=D.wp+1e-9&&(D.env!=='2a'||E.scq-E.spc<=D.ftk+1e-6);
  E.stOk=E.st.m.ct<=D.ftk1+1e-6&&E.st.d.ct<=1.2*D.ftk1+1e-6&&E.st.cc<=.8*D.fck1+1e-6;E.flOk=E.fl<=E.flim+1e-9;return E;}
/* plaque d'ancrage : la plus petite qui passe (§6.6.1) ; spirale derrière (§6.6.3) */
function d17Anc(D,z){const Fl=1.3*D.sc*z.s*PCT.A/1e3,de=PCG[z.s]+7,ho=Math.PI*de*de/4;let r=null;for(let a=PCA0[z.s];a<=Math.min(D.b-60,500);a+=10){const c=pcLay(D,z,a),e=Math.min(D.b,z.n>1?c.sa:1e9,2*Math.min(...c.ye),2*(D.h-Math.max(...c.ye))),B=Math.min(3*a,e),Al=a*a,Ab=B*B,bl=Math.sqrt(Ab/Al),Aln=Al-ho,F1=1.35*bl*D.fc1*Aln/1e3;r={a,c,Fl,B,Al,Ab,bl,Aln,F1,ho,ok:F1>=Fl-1e-6&&c.ancOk};if(r.ok)break;}
  const S=r,ds=Math.min(S.a+20,D.b-2*D.cB-20,z.n>1?S.c.sa-30:1e9);S.dc=ds;S.Acor=Math.PI*ds*ds/4;S.bc=S.Acor>1.25*S.Al?Math.sqrt(Math.min(S.Acor,S.Ab)/S.Al):1;S.al=D.fc1>23.1?.95:1;S.ev=q=>{const rv=4*area(q.d)/(ds*q.s);return{rv,F:.9*(S.bl*D.fc1+2*S.al*rv*S.bc*D.fyv)*S.Aln/1e3};};S.lg=Math.max(4*50,xCeil(S.a*.9,10));return S;}
const pcSp=x=>{const m=/Φ?\s*(\d+)\s*@\s*(\d+)/.exec(String(x||''));return m&&{d:+m[1],s:+m[2]};};
EVL.spi=(o,x)=>{const z=pcSp(x);if(!z)return{bad:'format attendu : Φ12@50'};const F=o.ev(z).F,pb=[];if(F<o.As_ret-1e-6)pb.push('section insuffisante');if(z.s<30||z.s>80)pb.push('pas de 30 à 80 mm');if(z.d<8)pb.push('diamètre < 8 mm');return{txt:`Φ${z.d}@${z.s}`,A:F,ok:!pb.length,msg:pb.join(', ')};};
ECN.spi=()=>{const C=[];for(const d of[8,10,12,14,16])for(const s of[60,50,40])C.push([`Φ${d}@${s}`,area(d)/s]);return C;};
/* câble choisi : le moins de torons qui garde la poutre dans ses limites */
const pcOrd=(()=>{const L=[];for(let n=1;n<5;n++)for(const s of PCS)L.push({n,s,c:n*s+(n===1?1.5:n>2?.6*(n-2):0)});return L.sort((a,b)=>a.c-b.c);})();
function d17Un(D,z,Pi){const A=d17Anc(D,z),c=A.c;let As=Math.max(D.Amin,2*area(16)),req=0,b=null,fx=0;const r=d17As(D,c);if(!Number.isFinite(r))return{A,c,ko:1,nAs:1e9};const mx=d17Mu(D,c,r);req=Math.max(r,D.Amin);let p=pcBar(req,D.b),E=null;
  /* le moment de rupture dépasse toujours le moment de fissuration (§10.1.17) */
  for(let i=0;i<8;i++){const g=Pi?groupes(Pi):p?groupes(p.txt):[],A1=Pi?g.reduce((a,q)=>a+q.n*area(q.d),0):p?p.A:req;E=d17Etat(D,c,A1,g);E.As1=A1;const mu=d17Mu(D,c,A1);E.mu=mu;if(Pi||mu.Mu>=E.Mcr-1e-6||!p)break;req=A1+20;fx=1;p=pcBar(req,D.b);}
  const sp=E.sp0,h0=(PCT.fpy*c.Ap*c.ypm+D.fy*E.As1*(D.h-D.as))/(PCT.fpy*c.Ap+D.fy*E.As1),xb=Math.min(D.beta1/(1+.002/D.ecu+(PCT.fpy-sp)/(PCT.Ep*D.ecu)),D.beta1/(1+D.fy/(D.Es*D.ecu)));return{A,c,E,r,req,p,fx,h0,xb,x0:mx,xi:E.mu.x/h0,ok:E.cr&&E.stOk&&E.flOk&&A.ok&&!!p&&E.mu.x/h0<=xb+1e-9&&c.place};}
function calcul17(I,P){P=P||{};const fx=eMan(I),cho=D=>{for(const z of pcOrd){const U=d17Un(D,z);if(U.ok)return[z,U];}return null;};let D=d17Dim(I),q=cho(D);for(let i=0;!q&&i<14&&!fx('h')&&D.h+50<=D.L/11;i++){D=d17Dim(I,D.h+50);q=cho(D);}
  if(!q){/* rien ne passe : le câble qui s'en approche le plus */D=d17Dim(I);let b=null;for(const z of pcOrd){const U=d17Un(D,z);if(U.ko)continue;const s=Math.max(0,U.E.fl/U.E.flim-1)+(U.E.cr?0:1)+(U.E.stOk?0:1)+(U.A.ok?0:2)+(U.p?0:1+U.req/5000)+(U.xi>U.xb?1:0);if(!b||s<b[2]-1e-9)b=[z,U,s];}q=b||[{n:2,s:7},d17Un(D,{n:2,s:7})];}
  return d17Res(D,q[0],q[1],P);}
function d17Res(D,z0,U0,P){const R={D,P,pbad:{},lines:[],cel:[]};R.line=(k,ty,el,lab,o)=>{o=xPose(R,k,ty,o);R.lines.push({k,ty,el,lab,o});return o;};
  const pz=pcTor(P['ca:cab']),zc=pz&&pz.n>=1&&pz.n<5&&PCG[pz.s]?pz:z0,Pi=P['fl:inf']&&groupes(P['fl:inf']).length?P['fl:inf']:null;let U=zc===z0&&!Pi?U0:d17Un(D,zc,Pi);if(U.ko&&!U.E){U=Object.assign({},U,{E:d17Etat(D,U.c,8000,[{n:8,d:36}]),p:null,req:9999,r:9999,h0:D.h-D.as,xb:.4,xi:9});U.E.mu=d17Mu(D,U.c,8000);U.E.As1=8000;}
  R.U=U;const c=R.c=U.c,E=R.E=U.E;
  /* section de câble demandée : la même disposition, avec juste ce qu'il faut */
  const need=(()=>{const q=(Ap)=>{const e=d17Etat(D,Object.assign({},c,{Ap}),Math.max(D.Amin,E.As1),groupes(Pi||(U.p?U.p.txt:'4Φ20')));return e.cr&&e.flOk&&Number.isFinite(d17As(D,Object.assign({},c,{Ap})));};if(!q(c.Ap))return c.Ap*1.01;let a=0,b=c.Ap;for(let i=0;i<14;i++){const m=(a+b)/2;if(q(m))b=m;else a=m;}return b;})();
  R.cab=R.line('ca:cab','tor','ca',()=>t('Câbles de précontrainte'),{M:0,As:need,Amin:0,As_ret:Math.min(need,zc===z0?z0.n*z0.s*PCT.A:need),okXi:true,ok:true,prop:pcNom(z0),Apr:z0.n*z0.s*PCT.A,un:'mm²'});
  const inf=R.line('fl:inf','flex','fl',()=>t('Barres ordinaires du bas'),{M:D.M,b:D.bf,bw:D.b,h:D.h,hf:D.hf,h0:D.h-D.as,As:U.r,Amin:D.Amin,As_ret:U.req,okXi:U.xi<=U.xb+1e-9,xi:U.xi,ok:!!U.p&&U.xi<=U.xb+1e-9,prop:U.p?U.p.txt:'—',Apr:U.p?U.p.A:0,fy:D.fy,un:'mm²',um:'kN·m'});R.inf=inf;
  const at=Math.max(.0015*D.b*D.h,.25*inf.As_ret);R.sup=R.line('fl:sup','flex','fl',()=>t('Barres du haut'),xConsB(D,{},at,D.b,()=>t('0,15 % de la section, un quart des barres du bas')));
  /* effort tranchant : le câble relevé porte sa part */
  const x0=D.ab+D.cp/2,Lh=D.L/2-D.cp/2,V0=D.p*Lh/1000,sl=c.pen(x0),Vb=.8*PCT.fpy*c.Ap*Math.sin(Math.atan(sl))/1e3,Np=Math.min(E.Np0,.3*D.fc*E.m.z.A),Vp=D.niv===3?0:.05*Math.max(0,Np)/1e3;R.V={V0,Vb,Vp,sl,Np,Lh,x0};const net=x=>Math.max(0,(V0-Vb)*(1-x/Lh)-Vp),sh=xEtr(D,net(0),Lh,[net],D.b,D.h,D.hf);R.sh=R.line('et:sh','etr','et',()=>t('Étriers'),sh);R.Vt=V0;
  /* contraintes principales, seulement si la poutre ne doit pas se fissurer (§7.1.6) */
  if(D.niv<3){const q=E.sect(x0),s=q.z,VK=(D.gk+D.qk)*Lh/1e3,Ve=Math.max(0,VK*1e3-q.s2*c.Ap*Math.sin(Math.atan(sl))),L=[];for(const[y,lab]of[[s.yt,'au centre'],...(D.hf?[[D.hf,'sous la dalle']]:[])]){const a=D.h-y,S=y<=D.hf+1e-6?D.bf*y*(s.yt-y/2):D.b*a*(s.yb-a/2),tau=Ve*Math.abs(S)/(s.I*D.b),sx=q.N2/q.n.A+q.N2*q.e2*(y-q.n.yt)/q.n.I,k=Math.sqrt(sx*sx/4+tau*tau);L.push({lab,y,S,tau,sx,tp:k-sx/2,cp:k+sx/2});}R.pr={L,VK,Ve,lt:(D.niv===1?.85:.95)*D.ftk,lc:.6*D.fck};}
  /* ancrages */
  const A=R.A=U.A,sp=(()=>{let b=null;for(const d of[8,10,12,14,16])for(const s of[60,50,40]){const e=A.ev({d,s});if(e.F>=A.Fl-1e-6&&A.dc>0){const w=area(d)/s;if(!b||w<b.w)b={w,d,s,F:e.F};}}return b;})();R.spi=R.line('an:spi','spi','an',()=>t('Spirale derrière chaque ancrage'),{M:0,As:A.Fl,Amin:0,As_ret:A.Fl,ev:A.ev,okXi:true,ok:!!sp,prop:sp?`Φ${sp.d}@${sp.s}`:'—',Apr:sp?sp.F:0,un:'kN'});
  {const m=E.m,se=E.seu=(()=>{const M=D.M,wl=()=>{if(D.niv<3)return null;let a=E.dec/M,b=E.mu.Mu/M;if(E.wf(b*M).w<D.wp)return null;for(let i=0;i<40;i++){const q=(a+b)/2;if(E.wf(q*M).w>=D.wp)b=q;else a=q;}return Math.max(b,E.Mcr/M);};return{d:E.dec/M,c:E.Mcr/M,w:wl(),u:E.mu.Mu/M};})();
    R.sig0=D.sc;R.sigf=m.s2;R.LS=[['σl1','Recul à l’ancrage',m.l1],['σl2','Frottement dans la gaine',m.l2],['σl4','Relaxation de l’acier',m.l4],['σl5','Retrait et fluage du béton',m.l5],['','Minimum du code',m.tot-m.som]];R.te=x=>{const fr=D.sc-E.T.fr(x);return{fr,re:fr-E.T.re(x),fin:E.sect(x).s2};};
    const kt=D.Mk*1e6/m.z.Wt;R.sc3=[['Le câble',m.t2,m.b2],['Les charges',kt,-E.sck],['Les deux',m.t2+kt,m.b2-E.sck]];R.fle={cam:E.cam,net:E.fl,lim:E.flim};R.we=E.we;R.wel=E.wel;R.wpx=E.wpx;R.Mu0=D.M;R.V.V1=D.p*D.L/2000;R.fiT=D.niv===3?`${f(E.w.w,2)} mm`:`${f(E.sck-E.spc,2)} N/mm²`;
    R.seu=[[0,'Le bas se décomprime',se.d,()=>t('Avant ce point, tout le béton est serré : aucune fissure possible.')],[1,'Première fissure',se.c,()=>t('M = Mcr = {0} kN·m.',f(E.Mcr,0))],...(D.niv===3?[[2,'Limite des fissures',se.w,()=>t('Les fissures atteignent {0} mm.',f(D.wp,1))]]:[]),[4,'Rupture',se.u,()=>t('M = Mu = {0} kN·m.',f(E.mu.Mu,0))]];}
  R.peau=m5Peau(D.b,D.h,D.hf,D.h-D.as);pcFin(R);d17Chk(R);return R;}
/* éléments, cellules, emprise : communs aux deux codes */
function pcFin(R){const D=R.D,c=R.c;R.Y3=(D.T?Math.max(D.ent,D.b):Math.max(D.b,1200))/1000;R.X3=D.Lc/1000;R.z1=.3;R.z0=-D.h/1000-1.6;R.sgOf=()=>null;R.sgIds=[];
  R.cel.push({id:'ca',tab:'pertes',fam:'ca',nm:()=>t('Câble et pertes'),sub:()=>t('{0} câble(s) de {1} torons, gaine de {2} mm',c.n,c.s,c.di),note:()=>t('Gaine : trous d’évent tous les 12 m au plus, et au point haut et bas. Coulis injecté après la mise en tension.')});
  R.cel.push({id:'fl',tab:'flex',fam:'po',nm:()=>t('Flexion et fissures'),sub:()=>t('au milieu de la poutre, {0} × {1} mm',f(D.b,0),f(D.h,0))});R.cel.push({id:'et',tab:'tran',fam:'po',nm:()=>t('Effort tranchant'),sub:()=>t('au nu de l’appui')});R.cel.push({id:'an',tab:'ancr',fam:'an',nm:()=>t('Ancrages'),sub:()=>t('{0} plaque(s) à chaque bout de la poutre',c.n),note:()=>t('Plaque de {0} × {0} mm, spirale de {1} mm de diamètre sur {2} mm.',R.A.a,f(R.A.dc,0),R.A.lg)});
  R.els=[{id:'po',fam:'po',cel:'fl',nm:()=>t('Poutre')},...c.ye.map((_,i)=>({id:'c'+i,fam:'ca',cel:'ca',i,nm:()=>t('Câble {0}',i+1)})),{id:'a0',fam:'an',cel:'an',g:0,nm:()=>t('Ancrages, bout gauche')},{id:'a1',fam:'an',cel:'an',g:1,nm:()=>t('Ancrages, bout droit')}];}
/* place au-dessus des barres du bas, et géométrie : mêmes contrôles dans les deux codes, avec leurs articles */
function pcChkG(R,add,a){const D=R.D,c=R.c,n=(R.inf.prop.match(/2 lits/)?2:1),dm=Math.max(0,...groupes(R.inf.prop).map(g=>g.d)),cl=c.cu-(D.cB+10+dm*n+(n-1)*25);add('ca','gz',()=>t('Gaines : béton autour et vide entre elles')+a.gz,c.place&&cl>=Math.max(20,dm*.8)-1e-6||D.trace==='d'&&c.place,`${f(c.cg,0)} / ${f(c.cu,0)} mm`,{geo:1,msg:c.place?(cl>=20?'':'Mettre les barres du bas sur un seul lit.'):'Élargir la poutre.'});
  if(c.rc>0)add('ca','rc',()=>t('Rayon de courbure du câble')+a.rc,c.rmin>=4-1e-9,`${f(c.rmin,1)} ${c.rmin>=4?'≥':'<'} ${f(4,0)} m`,{geo:1,msg:c.rmin>=4?'':'Diminuer la hauteur de la poutre.'});}
function d17Chk(R){const D=R.D,E=R.E,c=R.c,U=R.U,A=R.A,add=xChk(R),cp=(a,b,u,d)=>`${f(a,d||0)} ${a<=b+1e-6?'≤':'>'} ${f(b,d||0)} ${u}`,o=(k,a,b,m,x)=>Object.assign({geo:1,u:a/b,msg:a<=b+1e-6?'':m},x||{});
  add('ca','sc',()=>t('Tension au vérin : entre 0,4 et 0,75 fptk (GB 50010 §10.1.3)'),D.scon>=.4-1e-9&&D.scon<=.75+1e-9,`σcon = ${f(D.scon,2)} × ${PCT.fptk} = ${f(D.sc,0)} N/mm²`);
  {const l=R.cab,k=R.lines.find(z=>z.k==='ca:cab');add('ca','ca:cab',k.lab,!!l.Apr&&l.Apr>=l.As_ret-1e-6&&(!l.mine||l.pok),`${tx(l.prop)} = ${f(l.Apr,0)} ${l.Apr>=l.As_ret-1e-6?'≥':'<'} ${f(l.As_ret,0)} mm²`,{k:'ca:cab',msg:'Plus de torons, ou une poutre plus haute.'});}
  pcChkG(R,add,{gz:' (GB 50010 §10.3.7)',rc:' (GB 50010 §10.3.8)'});
  add('ca','t1',()=>t('Mise en tension : le haut au milieu ne se fend pas (GB 50010 §10.1.11)'),E.st.m.ct<=D.ftk1+1e-6,`σct = ${cp(E.st.m.ct,D.ftk1,'N/mm²',2)}`,o(0,E.st.m.ct,D.ftk1,'Moins de torons, ou une poutre plus haute.'));
  add('ca','t2',()=>t('Mise en tension : le haut aux bouts (GB 50010 §10.1.11)'),E.st.d.ct<=1.2*D.ftk1+1e-6,`σct = ${cp(E.st.d.ct,1.2*D.ftk1,'N/mm²',2)}`,o(0,E.st.d.ct,1.2*D.ftk1,'Moins de torons, ou une poutre plus haute.'));
  add('ca','t3',()=>t('Mise en tension : le béton n’est pas trop comprimé (GB 50010 §10.1.11)'),E.st.cc<=.8*D.fck1+1e-6,`σcc = ${cp(E.st.cc,.8*D.fck1,'N/mm²',2)}`,o(0,E.st.cc,.8*D.fck1,'Attendre un béton plus dur avant de tirer, ou moins de torons.'));
  add('fl','h',()=>t('Hauteur de la poutre : portée / 20 au moins'),D.h>=D.L/20-1e-6,`h = ${f(D.h,0)} ${D.h>=D.L/20-1e-6?'≥':'<'} ${f(D.L/20,0)} mm`,{geo:1,msg:D.h>=D.L/20-1e-6?'':'Augmenter la hauteur de la poutre.'});
  for(const l of R.lines)if(l.el==='fl'||l.el==='et')xChkB(add,R,l.el,l.o,l.lab);
  add('fl','mu',()=>t('Moment résistant (GB 50010 §6.2.10)'),E.mu.Mu>=D.M-1e-3*D.M,`M = ${cp(D.M,E.mu.Mu,'kN·m')}`,o(0,D.M,E.mu.Mu*(1+1e-3),'Plus d’acier ou une poutre plus haute.'));
  add('fl','mc',()=>t('La poutre prévient avant de casser : Mu ≥ Mcr (GB 50010 §10.1.17)'),E.mu.Mu>=E.Mcr-1e-6,`Mu = ${f(E.mu.Mu,0)} ${E.mu.Mu>=E.Mcr-1e-6?'≥':'<'} ${f(E.Mcr,0)} kN·m`,o(0,E.Mcr,E.mu.Mu,'Ajouter des barres ordinaires en bas.'));
  if(D.niv===1)add('fl','f1',()=>t('Aucune traction en bas, niveau 一 (GB 50010 §7.1.1)'),E.cr,`σck − σpc = ${cp(E.sck-E.spc,0,'N/mm²',2)}`,{geo:1,u:E.sck/E.spc,msg:E.cr?'':'Plus de torons, ou une poutre plus haute.'});
  else if(D.niv===2)add('fl','f2',()=>t('Traction en bas sous ftk, niveau 二 (GB 50010 §7.1.1)'),E.cr,`σck − σpc = ${cp(E.sck-E.spc,D.ftk,'N/mm²',2)}`,{geo:1,u:E.sck/(E.spc+D.ftk),msg:E.cr?'':'Plus de torons, ou une poutre plus haute.'});
  else{const k=E.w.w<=D.wp+1e-9;add('fl','f3',()=>t('Ouverture des fissures, niveau 三 (GB 50010 §7.1.2)'),k,`wmax = ${cp(E.w.w,D.wp,'mm',2)}`,{geo:1,u:E.w.w/D.wp,msg:k?'':'Plus de torons ou plus de barres ordinaires.'});if(D.env==='2a'){const q=E.scq-E.spc<=D.ftk+1e-6;add('fl','f4',()=>t('Traction en bas sous G + ψq Q, classe 二a (GB 50010 §7.1.1)'),q,`σcq − σpc = ${cp(E.scq-E.spc,D.ftk,'N/mm²',2)}`,{geo:1,u:E.scq/(E.spc+D.ftk),msg:q?'':'Plus de torons, ou une poutre plus haute.'});}}
  add('fl','fl',()=>t('Flèche à long terme, cambrure déduite (GB 50010 §7.2)'),E.flOk,`f = ${f(E.wk,1)} − ${f(E.cam,1)} = ${f(E.fl,1)} ${E.flOk?'≤':'>'} ${E.flTx} = ${f(E.flim,1)} mm`,{geo:1,u:Math.max(0,E.fl/E.flim),msg:E.flOk?'':'Augmenter la hauteur de la poutre.'});
  const lim=R.sh.lim,Vn=Math.max(R.V.V0,0);add('et','vl',()=>t('Section assez grande pour l’effort tranchant (GB 50010 §6.3.1)'),Vn<=lim+1e-6,`V = ${cp(Vn,lim,'kN')}`,o(0,Vn,lim,'Agrandir la section de la poutre.'));
  if(R.pr)for(const q of R.pr.L){const k=q.tp<=R.pr.lt+1e-6&&q.cp<=R.pr.lc+1e-6;add('et','pr'+q.lab,()=>`${t('Contraintes principales')}, ${t(q.lab)} (GB 50010 §7.1.6)`,k,`σtp = ${cp(q.tp,R.pr.lt,'N/mm²',2)}`,{geo:1,u:Math.max(q.tp/R.pr.lt,q.cp/R.pr.lc),msg:k?'':'Élargir la poutre.'});}
  add('an','ap',()=>t('Plaque d’ancrage : le béton tient dessous (GB 50010 §6.6.1)'),A.F1>=A.Fl-1e-6,`Fl = ${cp(A.Fl,A.F1,'kN')}`,o(0,A.Fl,A.F1,'Élargir la poutre, ou attendre un béton plus dur avant de tirer.'));
  add('an','ae',()=>t('Les plaques tiennent dans la hauteur de la poutre'),c.ancOk,`${c.n} × ${f(A.a,0)} mm`,{geo:1,msg:c.ancOk?'':'Des câbles moins nombreux, ou une poutre plus haute.'});
  {const s=R.spi,k=!!s.Apr&&s.Apr>=s.As_ret-1e-6&&(!s.mine||s.pok);add('an','an:spi',()=>t('Spirale derrière chaque ancrage (GB 50010 §6.6.3)'),k,`Fl = ${f(s.As_ret,0)} ${k?'≤':'>'} ${f(s.Apr,0)} kN`,{k:'an:spi',u:s.Apr?s.As_ret/s.Apr:9,msg:k?'':'Une spirale plus forte.'});}}
