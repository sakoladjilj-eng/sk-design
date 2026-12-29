/*ENGINE*/
const BETON={C20:[9.6,1.10,2.55e4],C25:[11.9,1.27,2.80e4],C30:[14.3,1.43,3.00e4],C35:[16.7,1.57,3.15e4],C40:[19.1,1.71,3.25e4],C45:[21.1,1.80,3.35e4],C50:[23.1,1.89,3.45e4]};
const ACIER={HPB300:270,HRB335:300,HRB400:360,HRB500:435};
const DEF={q_k:10,Lx:7500,nx:5,Ly:8100,ny:3,n_sec:3,poteau:400,H:4.5,
  beton:'C40',acier:'HRB400',acier_etr:'HPB300',acier_dalle:'HRB400',env:'1',psiq:0.5,
  gamma_ba:25,gamma_mortier:20,gamma_enduit:17,e_revet:30,e_enduit:15,
  gG:1.3,gQ:1.3,h_dalle:100,b_sec:200,h_sec:500,b_pp:350,h_pp:850,rives:'monolithe',n_niv:1,l0c:1.0,
  k_sec:15,rb_sec:2.5,k_pp:10,rb_pp:2.5,hmin_dalle:100,beta_max:25,tol_xc:10,k_tor:0.4,l_com:12,arrKL1:'note'};
/* prédimensionnement du cours : la portée L donne h, puis h donne b (sections « liées ») */
const PREDIM={dalle:['h_dalle'],ps:['h_sec','b_sec'],pp:['h_pp','b_pp']};
const PDK={k_sec:[12,18,1],k_pp:[8,14,1],rb_sec:[2,3,0.1],rb_pp:[2,3,0.1],hmin_dalle:[80,200,10],beta_max:[0,40,1],tol_xc:[0,50,1],k_tor:[0.4,1,0.1]};
const upTo=(v,s)=>Math.ceil(v/s-1e-9)*s;
function predimVals(I){const hs=upTo(I.Lx/I.k_sec,50),hp=upTo(I.Ly/I.k_pp,50);
  return{h_dalle:Math.max(upTo(I.Ly/I.n_sec/30,10),I.hmin_dalle,80),h_sec:hs,b_sec:upTo(hs/I.rb_sec,50),h_pp:hp,b_pp:upTo(hp/I.rb_pp,50)};}
const lie=(I,g)=>!(I.lk&&I.lk[g]===false);
function predim(I){const v=predimVals(I);for(const g in PREDIM)if(lie(I,g))PREDIM[g].forEach(k=>I[k]=v[k]);return I;}

const STD_D=[6,8,10,12,14,16,18,20,22,25,28,32];
const area=d=>Math.PI*d*d/4;
function derive(I){const c=BETON[I.beton];return Object.assign({},I,{fc:c[0],ft:c[1],Ec:c[2],fy:ACIER[I.acier],fyv:ACIER[I.acier_etr],fy_dalle:ACIER[I.acier_dalle],
  alpha1:1,beta1:0.8,beta_c:1,Es:2e5,ecu:0.0033,eR:I.e_revet/1000,eE:I.e_enduit/1000},envD(I));}
/* classe d’environnement (GB 50010 tableaux 3.5.2, 8.2.1 et 3.4.5) : enrobage minimal (dalle, poutre et poteau) et ouverture limite des fissures.
   Classe 一 = valeurs du cours (h0 = h − 20 dans la dalle, as = 40 dans les poutres) ; les autres classes ajoutent dCs ou dCb à as. +5 mm si béton ≤ C25 (tableau 8.2.1, note 2). */
const ENVC={'1':[15,20,0.3],'2a':[20,25,0.2],'2b':[25,35,0.2],'3a':[30,40,0.2],'3b':[40,50,0.2]};
function envD(I){const k=ENVC[I.env]?I.env:'1',e=ENVC[k],g=parseInt(String(I.beton||'').replace(/\D/g,''),10)||30,a=g<=25?5:0;return{env:k,cS:e[0]+a,cB:e[1]+a,dCs:e[0]-15+a,dCb:e[1]-20+a,wlim:e[2],psiq:psiQ(I.psiq),ela:k==='3a'||k==='3b'};}
/* ψq : 0 est une valeur permise (toit non accessible) ; sans valeur, 0,5 */
const psiQ=v=>v===''||v==null||!Number.isFinite(+v)?0.5:+v;
const TRH={};/* trémies : fonctions branchées par le module des ouvertures */
const xiB=D=>D.beta1/(1+D.fy/(D.Es*D.ecu));
function flexion(M,b,h0,D,fy){fy=fy||D.fy;const as=Math.abs(M)*1e6/(D.alpha1*D.fc*b*h0*h0);
  if(as>=0.5)return{alpha_s:as,xi:NaN,As:NaN,ok:false};
  const xi=1-Math.sqrt(1-2*as);return{alpha_s:as,xi,As:D.alpha1*D.fc*b*h0*xi/fy,ok:xi<=xiB(D)};}
function rhoMin(D,dalle,fy){fy=fy||D.fy;const r=0.45*D.ft/fy;return(dalle&&fy>=400-1e-9)?Math.max(0.0015,r):Math.max(0.002,r);}
function choixDalle(As){let b=null;for(const d of[8,10,12])for(const s of[200,150,100]){const A=area(d)*1000/s;if(A>=As&&(!b||A<b[2]))b=[d,s,A];}return b;}
function largeurLit(n,d,haut,c){const e=haut?Math.max(30,1.5*d):Math.max(25,d);return n*d+(n-1)*e+2*c;}
function choixPoutre(As,b,haut,c=28,maxl=2){const L=STD_D.slice(5),S=[];
  for(const d1 of L)for(let n1=2;n1<7;n1++)for(const d2 of[null,...L.filter(d=>d<=d1)])for(const n2 of(d2===null?[0]:[2,3,4])){
    const A=n1*area(d1)+n2*(d2?area(d2):0);if(A<As||A>1.35*As+200)continue;
    if(largeurLit(n1,d1,haut,c)>b)continue;let lits;
    if(n2&&largeurLit(n1+n2,Math.max(d1,d2),haut,c)<=b)lits=1;else if(n2){if(largeurLit(n2,d2,haut,c)>b)continue;lits=2;}else lits=1;
    if(lits>maxl)continue;S.push({A,lits,n1,d1,n2,d2});}
  S.sort((a,b)=>a.lits-b.lits||a.A-b.A);
  const minA=l=>l.reduce((m,x)=>x.A<m.A?x:m,l[0]);
  const best=l=>{if(!l.length)return null;const am=Math.min(...l.map(x=>x.A));const mono=l.filter(x=>x.n2===0&&x.A<=1.10*am);return mono.length?minA(mono):minA(l);};
  const p=best(S.filter(s=>s.lits===1))||best(S);if(!p)return null;
  let t=(p.n2&&p.d2===p.d1)?`${p.n1+p.n2}Φ${p.d1}`:`${p.n1}Φ${p.d1}`+(p.n2?` + ${p.n2}Φ${p.d2}`:'');
  if(p.lits===2)t+=` (2 lits : ${p.n1} + ${p.n2})`;return{txt:t,A:p.A,lits:p.lits,d1:p.d1};}
function etrBase(V,b,h0,D,hr){V=Math.abs(V);const Vc=0.7*D.ft*b*h0/1e3,hw=h0-D.h_dalle,rw=hw/b,kw=rw<=4?0.25:rw>=6?0.20:0.25-(rw-4)*0.025;
  const lim=kw*D.beta_c*D.fc*b*h0/1e3;
  const asv=Math.max(0,(V-Vc)*1e3/(D.fyv*h0)),rmin=0.24*D.ft/D.fyv,h=hr||h0+40;
  const tab=V>Vc?[[300,150],[500,200],[800,250],[1e9,300]]:[[300,200],[500,300],[800,350],[1e9,400]];
  return{V,Vc,lim,asv,rmin,smax:tab.find(t=>h<=t[0])[1],dmin:h<=800?6:8,b,h0,fyv:D.fyv,hr:h};}
function etriers(V,b,h0,D,hr){const e=etrBase(V,b,h0,D,hr),c=[];
  for(const d of[6,8,10,12]){if(d<e.dmin)continue;for(const s of[200,150,100]){if(s>e.smax)continue;const A=2*area(d)/s;if(A>=e.asv&&A/b>=e.rmin){c.push([d,s,A]);break;}}}
  let p=c.filter(x=>x[1]>=150);if(!p.length)p=c;p.sort((x,y)=>x[0]-y[0]||y[1]-x[1]);const ch=p[0];
  e.txt=ch?`Φ${ch[0]}@${ch[1]}`:'—';e.Asv_s=ch?ch[2]:NaN;e.Vcs=ch?e.Vc+D.fyv*ch[2]*h0/1e3:NaN;return e;}
/* ---------- étriers en deux zones : serrés près de l’appui (V au nu), plus espacés au milieu, vérifiés avec V à l’endroit où l’espacement change (GB 50010 §6.3.2) ---------- */
function lireZ(t){const m=/(?:Φ|φ|ϕ|Ø|ø|phi|HA|T)?\s*(\d+)\s*@\s*(\d+)(?:\s*\/\s*(\d+))?/i.exec(String(t||''));return m?{d:+m[1],s1:+m[2],s2:m[3]?+m[3]:null}:null;}
function etrSmax(h,fort){const tab=fort?[[300,150],[500,200],[800,250],[1e9,300]]:[[300,200],[500,300],[800,350],[1e9,400]];return tab.find(t=>h<=t[0])[1];}
const etrVcs=(e,d,s)=>e.Vc+e.fyv*2*area(d)/s*e.h0/1e3;
function etrOk(e,d,s,V){const A=2*area(d)/s;return V<=e.lim+1e-9&&etrVcs(e,d,s)>=V-1e-6&&A/e.b>=e.rmin-1e-12&&s<=etrSmax(e.hr||e.h0+40,V>e.Vc)&&d>=e.dmin;}
/* zone serrée : du nu de l’appui jusqu’à xc (mm, arrondi à 50), là où V(x) passe sous ce que reprennent les étriers espacés ; n1 étriers serrés, le premier à 50 mm du nu */
function zoneEtr(e,d,s1,s2){const Lh=e.Lh||0,V=e.Vx||(()=>e.V);let last=-1;for(let x=0;x<=Lh;x+=10)if(!etrOk(e,d,s2,V(x)))last=x;
  const xc=last<0?0:Math.min(Lh,Math.ceil((last+10)/50)*50);return{d,s1,s2,xc,full:xc>=Lh,n1:xc>=50?Math.floor((xc-50)/s1)+1:0,Vxc:V(Math.min(xc,Lh)),Vcs2:etrVcs(e,d,s2),Lh};}
/* positions des étriers sur une demi-travée, depuis le premier étrier (50 mm du nu) : n1 serrés à s1, puis s2 ; cote = côté du milieu laissé libre d’un demi-espacement */
function etrOffs(len,s1,s2,n1,cote){const out=[],lim=s=>cote?len-s/2:len;let o=0;if(!s2||s2<=s1){for(;o<=lim(s1);o+=s1)out.push([o,s1]);return out;}
  for(let i=0;i<n1&&o<=lim(s1);i++,o+=s1)out.push([o,s1]);for(o=n1>0?(n1-1)*s1+s2:0;o<=lim(s2);o+=s2)out.push([o,s2]);return out;}
/* zones d’un texte « Φd@s1/s2 » posé sur l’appui key (null si un seul espacement) */
function etrZone(R,key,t){const z=lireZ(t);if(!z||!z.s2||z.s2<=z.s1)return null;const g=String(key).split(':')[0],L=g==='pp'?R.pp&&R.pp.shear:g==='ps'?R.sec&&R.sec.shear:null,e=L&&L.find(x=>x.k===key);return e?zoneEtr(e,z.d,z.s1,z.s2):null;}
/* proposition : un seul diamètre par poutre ; à chaque appui, l’espacement serré (V au nu) et l’espacement courant qui demandent le moins d’acier */
function etrPropose(L){let best=null;
  for(const d of[6,8,10,12]){let cost=0;const out=[];
    for(const e of L){const s1=[200,150,100].find(s=>etrOk(e,d,s,e.V));if(!s1){cost=Infinity;break;}const Lh=e.Lh||1000;let o={txt:`Φ${d}@${s1}`,c:Lh/s1};
      for(const s2 of[150,200])if(s2>s1&&e.Lh){const z=zoneEtr(e,d,s1,s2);if(z.full)continue;const c=z.xc/s1+(Lh-z.xc)/s2;if(c<o.c-1e-9)o={txt:`Φ${d}@${s1}/${s2}`,c};}
      cost+=d*d*o.c*(e.w||1);out.push(o);}
    if(cost<(best?best.cost:Infinity))best={cost,out};}
  if(best)L.forEach((e,i)=>{const z=lireZ(best.out[i].txt);e.txt=best.out[i].txt;e.Asv_s=2*area(z.d)/z.s1;e.Vcs=etrVcs(e,z.d,z.s1);if(z.s2)e.z=zoneEtr(e,z.d,z.s1,z.s2);});return L;}
function sectionsPl(n,cA){const L=[['A',cA,'r'],['1',cA?1/14:1/11,'r'],['B',-1/11,'max']];
  if(n===3)L.push(['2',1/16,'m']);else L.push([n>=5?'2,3':'2',1/16,'m'],['C',-1/14,'m']);return L;}

/* milieux 三a et 三b : la redistribution plastique est interdite (GB 50010 §5.4.2). Mêmes sections, mais coefficients de l'enveloppe élastique
   d'une poutre continue à travées égales (Q travée par travée, extrémités libres de tourner) ; rg = part de G dans la charge de calcul.
   Le moment de rive cA reste, pour les chapeaux de rive et la torsion. */
function coefEla(n,rg){const NI=40,m=n-1,Ms=w=>{const M=new Array(n+1).fill(0);if(m<1)return M;const A=Array.from({length:m},()=>new Array(m).fill(0)),b=new Array(m).fill(0);
    for(let i=1;i<n;i++){const r=i-1;A[r][r]=4;b[r]=-(w[i-1]+w[i])/4;if(r)A[r][r-1]=1;if(r<m-1)A[r][r+1]=1;}const x=solve(A,b);for(let i=1;i<n;i++)M[i]=x[i-1];return M;};
  const cas=[...Array(n+1)].map((_,c)=>{const w=[...Array(n)].map((__,k)=>c?(k===c-1?1-rg:0):rg);return{w,M:Ms(w),fx:!c};}),env=(g,s)=>cas.reduce((a,c)=>{const v=g(c);return a+(c.fx?v:s>0?Math.max(0,v):Math.min(0,v));},0);
  const tr=k=>{let b=0;for(let i=1;i<NI;i++){const x=i/NI;b=Math.max(b,env(c=>c.w[k]*x*(1-x)/2+c.M[k]*(1-x)+c.M[k+1]*x,1));}return b;},ap=j=>env(c=>c.M[j],-1),vg=k=>env(c=>c.w[k]/2+c.M[k+1]-c.M[k],1),vd=k=>-env(c=>-c.w[k]/2+c.M[k+1]-c.M[k],-1);
  const T=[...Array(n)].map((_,k)=>tr(k)),S=[...Array(n+1)].map((_,j)=>ap(j)),mx=a=>a.length?Math.max(...a):null,mn=a=>a.length?Math.min(...a):null;
  return{t1:Math.max(T[0],T[n-1]),B:n>1?Math.min(S[1],S[n-1]):0,t2:mx(T.slice(1,-1)),C:mn(S.slice(2,-2)),VA:vg(0),VBg:vd(0),VBd:n>2?mx([...Array(n)].map((_,k)=>k).slice(1,-1).map(vg)):vd(0)};}
/* sections de la dalle ou de la L1, avec les coefficients du calcul retenu */
function sectionsM(D,n,cA,rg){const L=sectionsPl(n,cA);if(!D.ela)return L;const e=coefEla(n,rg);return L.map(([s,c,w])=>[s,s==='A'?c:s==='1'?e.t1:s==='B'?e.B:s==='C'?(e.C==null?e.B:e.C):(e.t2==null?e.t1:e.t2),w]);}

/* ---- poutre continue : méthode des déplacements ---- */
function solve(A,b){const n=b.length;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;
  [A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];if(!f)continue;for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i];}}
  const x=new Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/A[i][i];}return x;}
function fem(nsp,L,nsub,EI,P,uni){ // P[nœud] kN vers le bas ; uni[travée] kN/m vers le bas ; renvoie w (m, vers le bas), M aux nœuds, V par élément
  const le=L/nsub,ne=nsp*nsub,nn=ne+1,nd=2*nn,a=EI/le**3;
  const k=[[12,6*le,-12,6*le],[6*le,4*le*le,-6*le,2*le*le],[-12,-6*le,12,-6*le],[6*le,2*le*le,-6*le,4*le*le]].map(r=>r.map(v=>v*a));
  const K=Array.from({length:nd},()=>new Array(nd).fill(0)),F=new Array(nd).fill(0),Fe=[];
  for(let e=0;e<ne;e++){const w=uni?uni[Math.floor(e/nsub)]||0:0,fe=[-w*le/2,-w*le*le/12,-w*le/2,w*le*le/12];Fe.push(fe);
    for(let i=0;i<4;i++){F[2*e+i]+=fe[i];for(let j=0;j<4;j++)K[2*e+i][2*e+j]+=k[i][j];}}
  if(P)P.forEach((p,i)=>{F[2*i]-=p||0;});
  const fix=new Set();for(let j=0;j<=nsp;j++)fix.add(2*j*nsub);const lib=[...Array(nd).keys()].filter(d=>!fix.has(d));
  const x=solve(lib.map(r=>lib.map(c=>K[r][c])),lib.map(r=>F[r]));const u=new Array(nd).fill(0);lib.forEach((d,i)=>u[d]=x[i]);
  const M=new Array(nn).fill(0),V=new Array(ne).fill(0);
  for(let e=0;e<ne;e++){const ue=[u[2*e],u[2*e+1],u[2*e+2],u[2*e+3]],f=k.map((r,i)=>r.reduce((s,v,j)=>s+v*ue[j],0)-Fe[e][i]);M[e]=-f[1];M[e+1]=f[3];V[e]=f[0];}
  return{w:u.filter((_,i)=>i%2===0).map(v=>-v),M,V,le};}
/* trame libre : poutre continue à travées inégales Ls (m), nsub éléments par travée ; revient à fem si les travées sont égales ; xn = abscisse des nœuds (m) */
function femL(Ls,nsub,EI,P,uni){if(Ls.every(v=>v===Ls[0])){const r=fem(Ls.length,Ls[0],nsub,EI,P,uni);r.xn=r.w.map((_,i)=>i*r.le);return r;}
  const nsp=Ls.length,ne=nsp*nsub,nn=ne+1,nd=2*nn,K=Array.from({length:nd},()=>new Array(nd).fill(0)),F=new Array(nd).fill(0),Fe=[],ks=[],xn=[0];
  for(let e=0;e<ne;e++){const le=Ls[Math.floor(e/nsub)]/nsub,a=EI/le**3,k=[[12,6*le,-12,6*le],[6*le,4*le*le,-6*le,2*le*le],[-12,-6*le,12,-6*le],[6*le,2*le*le,-6*le,4*le*le]].map(r=>r.map(v=>v*a));ks.push(k);xn.push(xn[e]+le);
    const w=uni?uni[Math.floor(e/nsub)]||0:0,fe=[-w*le/2,-w*le*le/12,-w*le/2,w*le*le/12];Fe.push(fe);for(let i=0;i<4;i++){F[2*e+i]+=fe[i];for(let j=0;j<4;j++)K[2*e+i][2*e+j]+=k[i][j];}}
  if(P)P.forEach((p,i)=>{F[2*i]-=p||0;});
  const fix=new Set();for(let j=0;j<=nsp;j++)fix.add(2*j*nsub);const lib=[...Array(nd).keys()].filter(d=>!fix.has(d));
  const x=solve(lib.map(r=>lib.map(c=>K[r][c])),lib.map(r=>F[r]));const u=new Array(nd).fill(0);lib.forEach((d,i)=>u[d]=x[i]);
  const M=new Array(nn).fill(0),V=new Array(ne).fill(0);
  for(let e=0;e<ne;e++){const k=ks[e],ue=[u[2*e],u[2*e+1],u[2*e+2],u[2*e+3]],f=k.map((r,i)=>r.reduce((s,v,j)=>s+v*ue[j],0)-Fe[e][i]);M[e]=-f[1];M[e+1]=f[3];V[e]=f[0];}
  return{w:u.filter((_,i)=>i%2===0).map(v=>-v),M,V,le:Ls[0]/nsub,xn};}
/* interpolation linéaire sur des nœuds d'abscisses xn */
function linX(xn,a,v){let i=0;while(i<xn.length-2&&v>xn[i+1])i++;const t=(v-xn[i])/(xn[i+1]-xn[i]);return a[i]*(1-t)+a[i+1]*t;}
function enveloppePP(G,Q,l,ny,ns,Ls){const P=m=>{const a=new Array(ny*ns+1).fill(0);for(let t=0;t<ny;t++)for(let k=1;k<ns;k++)a[t*ns+k]=G+Q*m[t];return a;};
  const irr=Ls&&Ls.some(v=>v!==Ls[0]);
  const combos={};for(let c=0;c<(1<<ny);c++){const m=[...Array(ny)].map((_,t)=>(c>>t)&1);
    const nom='G'+(c?'+Q('+m.map((v,i)=>v?i+1:0).filter(Boolean).join(',')+')':'');combos[nom]=irr?femL(Ls,ns,1,P(m),null):fem(ny,l,ns,1,P(m),null);}
  const C=Object.entries(combos),nn=ny*ns+1,ne=ny*ns;
  const ext=(arr,i,f)=>{let best=null;for(const[n,c]of C){const v=c[arr][i];if(best===null||f(v,best[0]))best=[v,n];}return best;};
  return{x:irr?C[0][1].xn:[...Array(nn)].map((_,i)=>i*l/ns),irr,combos,
    Mmax:[...Array(nn)].map((_,i)=>ext('M',i,(a,b)=>a>b)),Mmin:[...Array(nn)].map((_,i)=>ext('M',i,(a,b)=>a<b)),
    Vmax:[...Array(ne)].map((_,i)=>ext('V',i,(a,b)=>a>b)),Vmin:[...Array(ne)].map((_,i)=>ext('V',i,(a,b)=>a<b))};}
function inertieT(b,h,bf,hf){const A1=bf*hf,A2=b*(h-hf),y1=hf/2,y2=hf+(h-hf)/2,yc=(A1*y1+A2*y2)/(A1+A2);
  return bf*hf**3/12+A1*(yc-y1)**2+b*(h-hf)**3/12+A2*(y2-yc)**2;}

/* recommandation 6 : charges particulières. Panneau = travée entre poteaux (i le long de x, t le long de y) avec sa propre qk ;
   cloison = charge permanente linéaire sur une file de L1 (n = 0…nb) ou de KL1 (n = 0…nx), sur toute sa longueur.
   Le calcul du cours dimensionne chaque type d'élément pour le plus chargé ; le portique 3D prend les charges exactes. */
function chargesPart(D){const nb=D.ny*D.n_sec,P=(D.chP||[]).filter(p=>p.i>=0&&p.i<D.nx&&p.t>=0&&p.t<D.ny&&p.q>=0),C=(D.cloi||[]).filter(c=>c.w>0&&c.n>=0&&(c.l==='ps'?c.n<=nb:c.n<=D.nx)),E=(D.equ||[]).filter(e=>e.i>=0&&e.i<D.nx&&e.t>=0&&e.t<D.ny&&e.g>0);
  const ge=(i,t)=>E.filter(e=>e.i===i&&e.t===t).reduce((a,e)=>a+e.g,0);let geMax=0;for(const e of E)geMax=Math.max(geMax,ge(e.i,e.t));
  const qk=(i,t)=>{const p=P.find(o=>o.i===i&&o.t===t);return p?p.q:D.q_k;},w=(l,n)=>C.filter(c=>c.l===l&&c.n===n).reduce((a,c)=>a+c.w,0);
  let wps=0,wpp=0;for(let n=0;n<=nb;n++)wps=Math.max(wps,w('ps',n));for(let n=0;n<=D.nx;n++)wpp=Math.max(wpp,w('pp',n));
  return{P,C,E,qk,w,ge,geMax,qkMax:Math.max(D.q_k,...P.map(p=>p.q)),wps,wpp,actif:P.length>0||C.length>0||E.length>0};}
/* trame libre (Modèle 1) : portées des L1 travée par travée (lx, le long de x) et des KL1 (ly, le long de y) ; Lx et Ly deviennent la plus grande.
   Méthode du livre : portées voisines proches (écart ≤ 10 %), chaque travée de rive ou intermédiaire calculée avec la plus grande portée de son groupe. */
function m1Grid(D){const fl=(a,n,L)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isFinite(+v)&&+v>0)?a.map(Number):new Array(n).fill(L);
  D.lx=fl(D.Lxs,D.nx,D.Lx);D.ly=fl(D.Lys,D.ny,D.Ly);D.irr=D.lx.some(v=>v!==D.lx[0])||D.ly.some(v=>v!==D.ly[0]);D.Lx=Math.max(...D.lx);D.Ly=Math.max(...D.ly);
  const cum=a=>a.reduce((o,v)=>(o.push(o[o.length-1]+v),o),[0]);D.X=cum(D.lx);D.Y=cum(D.ly);D.YS=[];D.ss=[];
  for(let k=0;k<D.ny;k++)for(let m=0;m<D.n_sec;m++){D.YS.push(D.Y[k]+m*D.ly[k]/D.n_sec);D.ss.push(D.ly[k]/D.n_sec);}D.YS.push(D.Y[D.ny]);return D;}
/* positions (mm) : file i de KL1, file k de poteaux, ligne j de L1 ; portées : travée i de L1, travée k de KL1, travée j de dalle. Trame régulière : formules d'origine. */
const m1X=(D,i)=>D.irr?D.X[i]:i*D.Lx,m1Y=(D,k)=>D.irr?D.Y[k]:k*D.Ly,m1S=(D,j)=>D.irr?D.YS[j]:j*(D.Ly/D.n_sec);
const m1lx=(D,i)=>D.irr?D.lx[i]:D.Lx,m1ly=(D,k)=>D.irr?D.ly[k]:D.Ly,m1s=(D,j)=>D.irr?D.ss[j]:D.Ly/D.n_sec;
/* écart maximal entre deux portées voisines (rapport à la plus petite) */
const m1Ec=a=>a.length<2?0:Math.max(...a.slice(1).map((v,i)=>Math.abs(v-a[i])/Math.min(v,a[i])));
function calcul(I){const D=m1Grid(derive(I)),R={D,xi_b:xiB(D)},CP=chargesPart(D);R.chg=CP;
  const s=D.Ly/D.n_sec,hd=D.h_dalle,nb=D.ny*D.n_sec,sR=D.irr?Math.max(D.ly[0],D.ly[D.ny-1])/D.n_sec:s;
  /* DALLE */
  const g0=D.gamma_mortier*D.eR+D.gamma_ba*hd/1000+D.gamma_enduit*D.eE,g=g0+CP.geMax,q=D.gG*g+D.gQ*CP.qkMax;
  const ln_mid=s-D.b_sec;let ln_rive,l0r,cA;
  if(D.rives==='monolithe'){ln_rive=sR-D.b_sec/2-D.b_pp/2;l0r=ln_rive;cA=-1/16;}else{ln_rive=sR-D.b_sec/2-120;l0r=ln_rive+hd/2;cA=0;}
  let l0m=ln_mid;const l0a=D.irr?sR-D.b_sec:l0m,ecart=(l0r-l0a)/l0a,h0=hd-20-D.dCs;if(Math.abs(ecart)<0.10)l0r=l0m=Math.max(l0r,l0m);const l0s=Math.max(l0r,l0m);
  /* en élastique : portée entre axes en travée, portée nette sur appui (moment au nu de l'appui, GB 50010 §5.2.4) */
  if(D.ela){l0m=s;l0r=D.rives==='monolithe'?sR:ln_rive+D.b_sec/2+hd/2;}
  const rmin=rhoMin(D,true,D.fy_dalle),Asmin=rmin*1000*hd,rows=[];
  for(const[nom,c,w]of sectionsM(D,nb,cA,D.gG*g/q)){const l=D.ela&&c<0?l0s:w==='r'?l0r:w==='m'?l0m:Math.max(l0r,l0m),M=c*q*(l/1000)**2;
    for(const bande of['rive','centrale']){const red=!D.ela&&bande==='centrale'&&(nom.startsWith('2')||nom==='C');const Mb=M*(red?0.8:1);
      const f=c===0?{alpha_s:0,xi:0,As:0,ok:true}:flexion(Mb,1000,h0,D,D.fy_dalle);const Asd=Math.max(f.As,Asmin),ch=choixDalle(Asd);
      rows.push(Object.assign({k:`dalle:${nom}:${bande}`,section:nom,bande,coef:c,l0:l,M:Mb,red,As_ret:Asd,prop:ch?`Φ${ch[0]}@${ch[1]}`:'—'},f));}}
  R.dalle={g,g0,q,h:hd,h0,s,ln_mid,ln_rive,l0r,l0m,ecart,rmin,Asmin,rows,nb,smax:hd<=150?200:Math.min(1.5*hd,250)};
  /* POUTRE SECONDAIRE */
  {const xlim=D.ela?xiB(D):0.35,b=D.b_sec,h=D.h_sec;const own=D.gamma_ba*b/1000*(h-hd)/1000+D.gamma_enduit*D.eE*(h-hd)/1000*2,gs=g*s/1000+own+CP.wps,qk=CP.qkMax*s/1000,qs=D.gG*gs+D.gQ*qk;
    const LxR=D.irr?Math.max(D.lx[0],D.lx[D.nx-1]):D.Lx,LxM=D.irr&&D.nx>2?Math.max(...D.lx.slice(1,-1)):D.Lx,sf=D.irr?Math.min(...D.ss):s;
    const lnm=LxM-D.b_pp,lnr=D.irr?LxR-D.b_pp:lnm,l0rc=Math.min(lnr+D.b_pp/2,1.025*lnr),l0mn=lnm,ec=(l0rc-l0mn)/l0mn,l0rn=Math.abs(ec)<0.1?(D.irr?Math.max(l0mn,lnr):l0mn):l0rc,l0m=D.ela?LxM:l0mn,l0r=D.ela?(D.irr?LxR:LxM):l0rn,h0=h-40-D.dCb;
    let bfr=Math.min(l0r/3,sf),bfm=Math.min(l0m/3,sf);if(hd/h0<0.1){bfr=Math.min(bfr,b+12*hd);bfm=Math.min(bfm,b+12*hd);}
    const MT1=D.alpha1*D.fc*Math.min(bfr,bfm)*hd*(h0-hd/2)/1e6,rows=[];
    for(const[nom,c,w]of sectionsM(D,D.nx,-1/24,D.gG*gs/qs)){const l=D.ela&&c<0?Math.max(l0rn,l0mn):w==='r'?l0r:w==='m'?l0m:Math.max(l0r,l0m),bb=c<0?b:(w==='r'?bfr:bfm),M=c*qs*(l/1000)**2;
      const f=flexion(M,bb,h0,D),Asd=Math.max(f.As,rhoMin(D)*b*h);const ch=choixPoutre(Asd,b,M<0,28,1)||choixPoutre(Asd,b,M<0);
      rows.push(Object.assign({k:`ps:${nom}`,section:nom,coef:c,l0:l,M,b:bb,h0,As_ret:Asd,prop:ch?ch.txt:'—',lits:ch?ch.lits:1,d1:ch?ch.d1:0,plast:M<0&&!D.ela},f));}
    // appui sur 2 lits : vérification avec aciers comprimés (démarche de la note)
    let comp=null;const rB=rows.find(r=>r.section==='B'),r1=rows.find(r=>r.section==='1');
    if(rB&&rB.lits===2){const hh=h-65-D.dCb,f2=flexion(rB.M,b,hh,D);if(f2.xi>xlim){const Asp=2*area(r1.d1),Mu1=D.fy*Asp*(hh-40-D.dCb)/1e6,as=(Math.abs(rB.M)-Mu1)*1e6/(D.alpha1*D.fc*b*hh*hh),xi=1-Math.sqrt(1-2*as);
      comp={h0:hh,xi0:f2.xi,d:r1.d1,Asp,Mu1,as,xi,xmin:80/hh,As:D.alpha1*D.fc*b*xi*hh/D.fy+Asp};}}
    rows.forEach((r,i)=>{const ov=D.asOv&&D.asOv[r.k],as=ov||(r.lits===2?65:40);r.sit={as,lits:as>=60?2:1,auto:!ov,as1:40,h01:r.h0,As1:r.As_ret,xi1:r.xi};
      if(as===40){r.fin={h0:r.h0,xi:r.xi,As:r.As,As_ret:r.As_ret,ok:r.ok,comp:null};return;}
      const hh=h-as-D.dCb,f2=flexion(r.M,r.b,hh,D);let cp=null;const rl=rows[i-1]||r1;
      if(r.M<0&&f2.xi>xlim&&rl&&rl.d1){const Asp=2*area(rl.d1),Mu1=D.fy*Asp*(hh-40-D.dCb)/1e6,a2=(Math.abs(r.M)-Mu1)*1e6/(D.alpha1*D.fc*b*hh*hh),xi=1-Math.sqrt(1-2*a2);
        cp={h0:hh,xi0:f2.xi,d:rl.d1,Asp,Mu1,as:a2,xi,xmin:80/hh,As:D.alpha1*D.fc*b*xi*hh/D.fy+Asp};}
      r.fin={h0:hh,xi:cp?cp.xi:f2.xi,xi0:f2.xi,As:cp?cp.As:f2.As,As_ret:Math.max(cp?cp.As:f2.As,rhoMin(D)*b*h),ok:cp?cp.xi<=xlim:f2.ok,comp:cp};});
    comp=rB&&rB.fin.comp?rB.fin.comp:null;
    const ev=D.ela?coefEla(D.nx,D.gG*gs/qs):null,cv=ev?[Math.max(.45,ev.VA),Math.max(.6,ev.VBg),Math.max(.55,ev.VBd||0)]:[.45,.6,.55],VA=cv[0]*qs*lnr/1000,VBg=cv[1]*qs*lnr/1000,VBd=cv[2]*qs*lnm/1000;
    const sh=[['A',VA],['B gauche',VBg],['B droite, C',VBd]].map(([n,V])=>Object.assign({k:`ps:V:${n}`,nom:n},etriers(V,b,h0,D,h)));
    {const qQ=D.gQ*qk;sh.forEach(e=>{const ln=e.nom==='B droite, C'?lnm:lnr;e.Lh=ln/2;e.Vx=x=>Math.max(qQ*ln/8000,e.V-qs*x/1000);e.w=e.nom==='B droite, C'?Math.max(1,2*D.nx-4):2;});etrPropose(sh);}
    R.sec={b,h,h0,g:gs,gown:own,wps:CP.wps,qk,q:qs,l0r,l0m,ec,l0rc,ln:lnm,lnr,bfr,bfm,MT1,rows,cv,shear:sh,comp,qg:qk/gs,rmin:rhoMin(D)};}
  /* POUTRE PRINCIPALE */
  {const b=D.b_pp,h=D.h_pp,a=s,S=R.sec,LxT=D.irr?Math.max(...D.lx.slice(1).map((v,i)=>(v+D.lx[i])/2)):D.Lx;
    const Gk=S.g*LxT/1000+D.gamma_ba*b/1000*(h-hd)/1000*a/1000+D.gamma_enduit*D.eE*(h-hd)/1000*a/1000*2+CP.wpp*a/1000,Qk=CP.qkMax*LxT/1000*a/1000;
    const G=D.gG*Gk,Q=D.gQ*Qk,l0=D.Ly,lm=l0/1000;
    const env=enveloppePP(G,Q,lm,D.ny,D.n_sec,D.irr?D.ly.map(v=>v/1000):null);const table=D.ny===3&&D.n_sec===3;let E,cas=null;
    if(table){const K={1:[0.244,-0.267,-0.267,0.067,0.733,-1.267,1.000],2:[0.289,-0.133,-0.133,-0.133,0.866,-1.134,0],3:[-0.044,-0.133,-0.133,0.200,-0.133,-0.133,1.000],4:[0.229,-0.311,-0.089,0.170,0.689,-1.311,1.222]};
      /* trame libre (livre, écart ≤ 10 %) : moments en travée avec la portée de la travée, moments sur appui avec la moyenne des deux portées voisines */
      const ly=D.irr?D.ly.map(v=>v/1000):[lm,lm,lm],l1=Math.max(ly[0],ly[2]),l2=ly[1],lB=Math.max((ly[0]+ly[1])/2,(ly[1]+ly[2])/2);
      cas={};for(const kk in K){const c=K[kk],F=kk==1?G:Q;cas[kk]=D.irr?{K:c,M1:c[0]*F*l1,MB:c[1]*F*lB,MC:c[2]*F*lB,M2:c[3]*F*l2,VA:c[4]*F,VBg:c[5]*F,VBd:c[6]*F}:{K:c,M1:c[0]*F*lm,MB:c[1]*F*lm,MC:c[2]*F*lm,M2:c[3]*F*lm,VA:c[4]*F,VBg:c[5]*F,VBd:c[6]*F};}
      if(D.irr)cas.l={l1,l2,lB};
      const comb=(key,mx)=>{let best=null;for(const kk of[2,3,4]){const v=cas[1][key]+cas[kk][key];if(!best||(mx?v>best[0]:v<best[0]))best=[v,'①+'+'②③④'[kk-2]];}return best;};
      E={M1max:comb('M1',1),M1min:comb('M1',0),M2max:comb('M2',1),M2min:comb('M2',0),MBmin:comb('MB',0),VAmax:comb('VA',1),VBgmin:comb('VBg',0),VBdmax:comb('VBd',1)};}
    const envE=()=>{const ns=D.n_sec,pick=(arr,idx,mx)=>idx.map(i=>arr[i]).reduce((m,v)=>!m||(mx?v[0]>m[0]:v[0]<m[0])?v:m,null);
      const sp=t=>[...Array(ns-1)].map((_,k)=>t*ns+k+1),inter=[];for(let t=1;t<D.ny-1;t++)inter.push(...sp(t));const sup=[...Array(D.ny-1)].map((_,j)=>(j+1)*ns);
      const sp0=D.irr?[...sp(0),...sp(D.ny-1)]:sp(0),ne=D.ny*ns,vR=env.Vmin[ne-1],VA=D.irr&&-vR[0]>env.Vmax[0][0]?[-vR[0],vR[1]]:env.Vmax[0];
      const X={M1max:pick(env.Mmax,sp0,1),M1min:pick(env.Mmin,sp0,0),MBmin:pick(env.Mmin,sup,0),VAmax:VA,
        VBgmin:pick(env.Vmin,sup.map(i=>i-1),0),VBdmax:pick(env.Vmax,sup,1)};
      if(inter.length){X.M2max=pick(env.Mmax,inter,1);X.M2min=pick(env.Mmin,inter,0);}return X;};
    /* trame libre avec le tableau : on garde aussi le calcul élastique exact à travées inégales quand il est plus défavorable */
    if(table&&D.irr){const X=envE();for(const k in X)if(E[k]&&X[k]&&(/max$/.test(k)?X[k][0]>E[k][0]+1e-9:X[k][0]<E[k][0]-1e-9))E[k]=X[k];}
    if(!table)E=envE();
    const V0=G+Q,MBnu=Math.abs(E.MBmin[0])-V0*D.poteau/1000/2,h0t=h-40-D.dCb,h0t2=h-65-D.dCb,h0B=h-90-D.dCb;
    let bf=D.irr?Math.min(Math.min(...D.ly)/3,b+(Math.min(...D.lx)-b)):Math.min(l0/3,b+(D.Lx-b));if(hd/h0t<0.1)bf=Math.min(bf,b+12*hd);
    const MT1=D.alpha1*D.fc*bf*hd*(h0t-hd/2)/1e6,rows=[];
    const secs=[['Travée de rive',E.M1max[0],bf,false]];secs.push(['Appui B (nu)',-MBnu,b,true]);
    if(E.M2max){secs.push(['Travée interm. (M+)',E.M2max[0],bf,false]);if(E.M2min[0]<0)secs.push(['Travée interm. (M−)',E.M2min[0],b,true]);}
    for(const[nom,M,bb,haut]of secs){const ap=nom.startsWith('Appui'),k=`pp:${nom}`;let hh=ap?h0B:h0t;let f=flexion(M,bb,hh,D);let ch=choixPoutre(Math.max(f.As,rhoMin(D)*b*h),b,haut);
      if(ch&&ch.lits===2&&!ap){hh=h0t2;f=flexion(M,bb,hh,D);ch=choixPoutre(Math.max(f.As,rhoMin(D)*b*h),b,haut);}
      const ov=D.asOv&&D.asOv[k];if(ov&&ov!==h-hh-D.dCb){hh=h-ov-D.dCb;f=flexion(M,bb,hh,D);ch=choixPoutre(Math.max(f.As,rhoMin(D)*b*h),b,haut);}
      const as=h-hh-D.dCb,Ar=Math.max(f.As,rhoMin(D)*b*h);
      rows.push(Object.assign({k,section:nom,M,b:bb,h0:hh,As_ret:Ar,prop:ch?ch.txt:'—',sit:{as,lits:ap?(as>=90?2:1):(as>=60?2:1),auto:!ov,sous:ap},fin:{h0:hh,xi:f.xi,As:f.As,As_ret:Ar,ok:f.ok,comp:null}},f));}
    const sh=[['A',E.VAmax[0],h0t],['B gauche',E.VBgmin[0],h0B],['B droite',E.VBdmax[0],h0B]].map(([n,V,hh])=>Object.assign({k:`pp:V:${n}`,nom:n},etriers(V,b,hh,D,h)));
    {const ns=D.n_sec,a=l0/ns,c=D.poteau;sh.forEach(e=>{const[i0,dir,arr]=e.nom==='A'?[0,1,'Vmax']:e.nom==='B gauche'?[ns-1,-1,'Vmin']:[ns,1,'Vmax'];
      e.Lh=l0/2-c/2;e.Vx=x=>{const k=Math.floor((x+c/2)/a);if(k<=0)return Math.abs(e.V);const v=env[arr][i0+dir*k];return v?Math.abs(v[0]):Math.abs(e.V);};
      if(D.irr){/* trame libre : chaque côté d'appui du même type, avec la portée de sa travée ; on garde le plus grand effort */
        const N=D.ny*ns,L=e.nom==='A'?[[0,1,'Vmax',0],[N-1,-1,'Vmin',D.ny-1]]:e.nom==='B gauche'?[[ns-1,-1,'Vmin',0],[(D.ny-1)*ns,1,'Vmax',D.ny-1]]:[[ns,1,'Vmax',1]];
        if(e.nom==='B droite')for(let t=1;t<D.ny-1;t++)L.push([t*ns,1,'Vmax',t],[(t+1)*ns-1,-1,'Vmin',t]);
        e.Vx=x=>{let m=0;for(const[j0,dr,ar,t]of L){const k=Math.floor((x+c/2)/(D.ly[t]/ns));if(k<=0)return Math.abs(e.V);const v=env[ar][j0+dr*Math.min(k,ns-1)];m=Math.max(m,v?Math.abs(v[0]):0);}return m;};}
      e.w=e.nom==='B droite'?Math.max(1,2*D.ny-4):2;});etrPropose(sh);}
    const F=D.gG*S.g*LxT/1000+D.gQ*S.qk*LxT/1000,al=h<=800?45:60,Asb=F*1e3/(2*D.fy*Math.sin(al*Math.PI/180));
    let sus=null;for(const d of[14,16,18,20,22,25])if(2*area(d)>=Asb){sus=d;break;}
    R.pp={b,h,Gk,Qk,G,Q,l0,LxT,table,cas,E,env,V0,MBnu,bf,MT1,h0t,h0B,rows,shear:sh,F,al,Asb,sus:sus?`2Φ${sus}`:'—',a};}
  /* prédimensionnement */
  const P=R.pre=[];const rng=(lab,v,lo,hi,txt)=>P.push({lab,v,ok:v>=lo-1e-9&&v<=hi+1e-9,txt});
  rng('Dalle : h ≥ l/30 et ≥ 80 mm',hd,Math.max(s/30,80),1e9,`h = ${hd} ; l/30 = ${(s/30).toFixed(1)}`);
  rng('PS : h/l non inférieur à 1/18 ~ 1/12',D.h_sec,D.Lx/18,1e9,`h = ${D.h_sec} ; l/18 = ${(D.Lx/18).toFixed(0)} ; l/12 = ${(D.Lx/12).toFixed(0)}`);
  rng('PS : b = h/3 à h/2',D.b_sec,D.h_sec/3,D.h_sec/2,`${D.b_sec} dans [${(D.h_sec/3).toFixed(0)} ; ${(D.h_sec/2).toFixed(0)}]`);
  rng('PP : h/l non inférieur à 1/14 ~ 1/10',D.h_pp,D.Ly/14,1e9,`h = ${D.h_pp} ; l/14 = ${(D.Ly/14).toFixed(0)} ; l/10 = ${(D.Ly/10).toFixed(0)}`);
  rng('PP : b = h/3 à h/2',D.b_pp,D.h_pp/3,D.h_pp/2,`${D.b_pp} dans [${(D.h_pp/3).toFixed(0)} ; ${(D.h_pp/2).toFixed(0)}]`);
  rng(D.ela?'Coefficients à travées égales, dalle : écart des portées < 10 %':'Méthode plastique dalle : écart des portées < 10 %',Math.abs(R.dalle.ecart)*100,0,10,`${(R.dalle.ecart*100).toFixed(1)} %`);
  rng(D.ela?'Coefficients à travées égales, PS : écart des portées < 10 %':'Méthode plastique PS : écart des portées < 10 %',Math.abs(R.sec.ec)*100,0,10,`${(R.sec.ec*100).toFixed(1)} %`);
  if(D.irr){rng('Trame libre : portées voisines des L1, écart ≤ 10 %',m1Ec(D.lx)*100,0,10,`${(m1Ec(D.lx)*100).toFixed(1)} %`);
    rng('Trame libre : portées voisines des KL1, écart ≤ 10 %',m1Ec(D.ly)*100,0,10,`${(m1Ec(D.ly)*100).toFixed(1)} %`);}
  rng('Arrêt forfaitaire des barres PS : qk/gk ≤ 3',R.sec.qg,0,3,`${R.sec.qg.toFixed(2)}`);
  rng('PS en travée : T de 1re catégorie',R.sec.MT1,Math.max(...R.sec.rows.map(r=>r.M)),1e12,`${R.sec.MT1.toFixed(1)} kN·m ≥ M travée`);
  {const d=R.dalle,ln=Math.max(d.ln_rive||0,d.ln_mid||0,d.l0r,d.l0m),Vd=(D.ela?Math.max(.6,coefEla(nb,D.gG*g/q).VBg):0.6)*d.q*ln/1000,bh=Math.pow(800/Math.max(800,d.h0),0.25),Vr=0.7*bh*D.ft*1000*d.h0/1000;
   rng('Dalle : V ≤ 0,7 βh ft b h0 (sans étriers)',Vr-Vd,0,1e9,`V = ${Vd.toFixed(1)} ≤ ${Vr.toFixed(1)} kN`);
   const Amax=Math.max(...d.rows.map(r=>r.As_ret)),Ar=area(8)*1000/200;rng('Dalle : répartition Φ8@200 ≥ 15 % As et ≥ 0,15 % bh',Ar,Math.max(0.15*Amax,0.0015*1000*hd),1e9,`${Ar.toFixed(0)} ≥ ${Math.max(0.15*Amax,0.0015*1000*hd).toFixed(0)} mm²/m`);}
  for(const[nm,bb,hh]of[['PS',D.b_sec,D.h_sec],['PP',D.b_pp,D.h_pp]]){const hw=hh-40-hd;if(hw<450)continue;const nf=Math.ceil(hw/200)-1,Af=nf*area(12),Amin=0.001*bb*hw,sp=hw/(nf+1);
    P.push({lab:`${nm} : armatures de peau (hw ≥ 450) ≥ 0,1 % b·hw par face, s ≤ 200`,v:Af,ok:Af>=Amin-1e-9&&sp<=200,txt:`${nf}Φ12 = ${Af.toFixed(0)} ≥ ${Amin.toFixed(0)} mm² ; s = ${sp.toFixed(0)}`});}
  rng('PP en travée : T de 1re catégorie',R.pp.MT1,Math.max(...R.pp.rows.map(r=>r.M)),1e12,`${R.pp.MT1.toFixed(1)} kN·m ≥ M travée`);
  return R;}

/* armatures posées : lecture et vérification */
function lireBarres(t){t=String(t||'').replace(/\([^)]*\)/g,'');let A=0,n=0;const re=/(\d+)\s*(?:Φ|φ|ϕ|Ø|ø|phi|HA|T)\s*(\d+)/gi;let m;
  while((m=re.exec(t))){A+=+m[1]*area(+m[2]);n++;}return n?A:NaN;}
function lirePas(t){const m=/(?:Φ|φ|ϕ|Ø|ø|phi|HA|T)?\s*(\d+)\s*@\s*(\d+)/i.exec(String(t||''));return m?{d:+m[1],s:+m[2]}:null;}
const PAS_OK=[100,150,200];
function lignesBarres(c,R){const pp=c.k.startsWith('pp:'),r=(pp?R.pp.rows:R.sec.rows).find(x=>x.k===c.k);return{pp,r,bw:pp?R.D.b_pp:R.D.b_sec,h:pp?R.D.h_pp:R.D.h_sec};}
function verifier(c,txt,R){const D=R.D;
  if(c.type==='dalle'){const p=lirePas(txt);if(!p)return{ok:false,A:NaN,msg:'format attendu : Φ8@200'};const A=area(p.d)*1000/p.s,sm=R.dalle.smax,r=R.dalle.rows.find(x=>x.k===c.k);
    const pb=[];if(A<c.req-1e-6)pb.push('section insuffisante');if(p.s>sm)pb.push(`espacement > ${sm}`);if(p.s<70)pb.push('espacement < 70');else if(!PAS_OK.includes(p.s))pb.push('espacement retenu : 100, 150 ou 200 mm');
    if(r&&!R.D.ela&&r.coef<0&&r.xi>0.35)pb.push('ξ > 0,35 à la rotule plastique');else if(r&&R.D.ela&&!r.ok)pb.push('ξ > ξb : section trop faible');return{ok:!pb.length,A,msg:pb.join(', ')};}
  if(c.type==='flex'){const A=lireBarres(txt);if(isNaN(A))return{ok:false,A,msg:'format attendu : 3Φ22 + 2Φ20'};const{r,bw,h,pp}=lignesBarres(c,R),pb=[];let req=c.req,nl=null;
    if(r){const F=r.fin,haut=r.M<0,L=lits(txt,bw,haut),nb=L.reduce((a,l)=>a+l.length,0);nl=L.filter(l=>l.length).length;req=F.As_ret;
      if(nb<2)pb.push('au moins 2 barres');
      if(L.some(l=>l.length&&largeurLit(l.length,Math.max(...l),haut,28)>bw))pb.push(`barres trop serrées pour b = ${bw} (2 lits au plus)`);
      else if(nl>r.sit.lits)pb.push(pp&&r.sit.sous?'barres sur deux lits : prendre la situation « deux lits » (as = 90)':'barres sur deux lits : prendre la situation « deux lits » (as = 65)');
      if(F.comp){if(F.comp.xi>(R.D.ela?xiB(R.D):0.35))pb.push(R.D.ela?'ξ > ξb : section trop faible':'ξ > 0,35 même avec aciers comprimés');}
      else if(!pp&&r.plast&&F.xi>0.35)pb.push('ξ > 0,35 à la rotule plastique : agrandir la section');else if(!F.ok)pb.push('ξ > ξb : section trop faible');
      if(A<req-1e-6)pb.unshift('section insuffisante');return{ok:!pb.length,A,req,msg:pb.join(', '),h0:F.h0,lits:nl,xi:F.xi,h};}
    if(A<req-1e-6)pb.unshift('section insuffisante');return{ok:!pb.length,A,req,msg:pb.join(', ')};}
  if(c.type==='sus'){const A=lireBarres(txt);if(isNaN(A))return{ok:false,A,msg:'format attendu : 2Φ20'};return{ok:A>=c.req-1e-6,A,msg:A<c.req?'section insuffisante':''};}
  if(c.type==='etr'){const e=c.e,z0=lireZ(txt),p=z0?{d:z0.d,s:z0.s1}:null;if(!p)return{ok:false,A:NaN,msg:'format attendu : Φ8@200 ou Φ8@100/200'};const A=2*area(p.d)/p.s,Vcs=e.Vc+e.fyv*A*e.h0/1e3;
    const pb=[];if(e.V>e.lim)pb.push('section béton trop faible');if(Vcs<e.V-1e-6)pb.push('Vcs < V');if(A/e.b<e.rmin)pb.push('ρsv < min');if(p.s>e.smax)pb.push(`s > ${e.smax}`);else if(!PAS_OK.includes(p.s))pb.push('espacement retenu : 100, 150 ou 200 mm');if(p.d<e.dmin)pb.push(`Φ < ${e.dmin}`);
    let z=null;if(z0.s2){if(!PAS_OK.includes(z0.s2))pb.push('espacement retenu : 100, 150 ou 200 mm');else if(z0.s2<=z0.s1)pb.push('l’espacement du milieu doit être plus grand que celui de l’appui');else z=zoneEtr(e,p.d,z0.s1,z0.s2);}
    return{ok:!pb.length,A,Vcs,rho:A/e.b,msg:pb.join(', '),z};}}
function listeVerifs(R){const L=[];
  R.dalle.rows.forEach(r=>L.push({k:r.k,type:'dalle',grp:'Dalle',lab:`${r.section} · bande ${r.bande}`,req:r.As_ret,prop:r.prop}));
  R.sec.rows.forEach(r=>L.push({k:r.k,type:'flex',grp:'Poutre secondaire',lab:`Flexion ${r.section}`,req:r.fin.As_ret,prop:r.prop}));
  R.sec.shear.forEach(e=>L.push({k:e.k,type:'etr',grp:'Poutre secondaire',lab:`Effort tranchant ${e.nom}`,e,prop:e.txt}));
  R.pp.rows.forEach(r=>L.push({k:r.k,type:'flex',grp:'Poutre principale',lab:`Flexion ${r.section}`,req:r.fin.As_ret,prop:r.prop}));
  R.pp.shear.forEach(e=>L.push({k:e.k,type:'etr',grp:'Poutre principale',lab:`Effort tranchant ${e.nom}`,e,prop:e.txt}));
  L.push({k:'pp:sus',type:'sus',grp:'Poutre principale',lab:'Barres de suspension',req:R.pp.Asb,prop:R.pp.sus});
  for(const c of L)if(c.type==='flex'&&c.prop&&c.prop!=='—'&&!verifier(c,c.prop,R).ok){const{r,bw}=lignesBarres(c,R);if(!r)continue;const v=verifier(c,c.prop,R);const ch=choixPoutre(Math.max(v.req||c.req,c.req)+1,bw,r.M<0);if(ch)c.prop=ch.txt;}
  /* barres d'érection (架立筋) de la L1 : règle constructive seule (16G101-1 p. 89 ; GB 50010 §9.2.6) : au moins 2 barres, Φ ≥ 8 / 10 / 12 mm selon la portée < 4 m, 4 à 6 m, > 6 m */
  {const Lm=Math.max(...(R.D.lx||[R.D.Lx])),dmin=Lm<4000?8:Lm<=6000?10:12;
   L.splice(L.findIndex(c=>c.k.startsWith('ps:V')),0,{k:'ps:mont',type:'mont',grp:'Poutre secondaire',lab:'Barres d’érection',req:dmin,prop:`2Φ${Math.max(12,dmin)}`});}
  return L;}
/* armatures posées dans la note de calcul */
const POSE_NOTE={'ps:mont':'2Φ12','dalle:A:rive':'Φ8@200','dalle:1:rive':'Φ8@150','dalle:B:rive':'Φ10@200','dalle:2,3:rive':'Φ8@200','dalle:C:rive':'Φ8@150',
  'dalle:A:centrale':'Φ8@200','dalle:1:centrale':'Φ10@200','dalle:B:centrale':'Φ10@200','dalle:2,3:centrale':'Φ8@200','dalle:C:centrale':'Φ8@200',
  'ps:A':'2Φ22','ps:1':'3Φ22','ps:B':'2Φ22 + 3Φ20','ps:2,3':'2Φ25','ps:C':'2Φ32','ps:V:A':'Φ8@200','ps:V:B gauche':'Φ10@150','ps:V:B droite, C':'Φ10@200',
  'pp:Travée de rive':'5Φ28','pp:Appui B (nu)':'6Φ28','pp:Travée interm. (M+)':'3Φ28','pp:Travée interm. (M−)':'2Φ22',
  'pp:V:A':'Φ8@150','pp:V:B gauche':'Φ10@150','pp:V:B droite':'Φ10@150','pp:sus':'2Φ20','ps:T':'Φ8@200','pp:T':'Φ8@150'};
/* valeurs publiées dans la note, pour comparaison */
function comparaison(R){const p=R.pp,E=p.E,S=R.sec,d=R.dalle,f=n=>S.rows.find(r=>r.section===n);
  return[['Dalle : charge de calcul q (kN/m)',d.q,17.361],['Dalle : M appui B (kN·m)',d.rows.find(r=>r.section==='B').M,-9.86],
   ['PS : charge de calcul q (kN/m)',S.q,49.741],['PS : M appui B (kN·m)',f('B').M,-231.17],['PS : M travée 1 (kN·m)',f('1').M,181.64],['PS : V appui B gauche (kN)',S.shear[1].V,213.39],
   ['PS : As appui B (mm²)',f('B').As,1688],['PP : G de calcul (kN)',p.G,134.19],['PP : Q de calcul (kN)',p.Q,263.25],['PP : M1 max (kN·m)',E.M1max[0],881.45],
   ['PP : MB min (kN·m)',E.MBmin[0],-953.36],['PP : MB au nu (kN·m)',p.MBnu,873.87],['PP : M2 max (kN·m)',E.M2max?E.M2max[0]:NaN,499.29],
   ['PP : V B gauche (kN)',E.VBgmin[0],-515.13],['PP : As appui B (mm²)',p.rows[1].As,3672],['PP : charge F d’une PS (kN)',p.F,373.1],['PP : Asb suspension (mm²)',p.Asb,598]];}

/* simulation de la déformée (élastique linéaire, sections brutes) */
function simuler(R,opt){const D=R.D,nb=R.dalle.nb,s=D.Ly/D.n_sec/1000,Lx=D.Lx/1000,Ly=D.Ly/1000,Ec=D.Ec*1e3;
  const[fg,fq]=opt.niveau==='elu'?[D.gG,D.gQ]:opt.niveau==='car'?[1,1]:[1,0];
  const chg=t=>opt.disp==='all'?1:opt.disp==='imp'?(t%2===0?1:0):opt.disp==='pair'?(t%2===1?1:0):opt.disp==='12'?(t<2?1:0):0;
  const hd=D.h_dalle/1000,bay=j=>chg(Math.floor(j/D.n_sec));
  // dalle : bande de 1 m continue sur les poutres secondaires
  const nsD=8,EId=Ec*1*hd**3/12,dal=fem(nb,s,nsD,EId,null,[...Array(nb)].map((_,j)=>fg*R.dalle.g+fq*D.q_k*bay(j)));
  // poutres secondaires : forme sous charge unitaire, appuis sur les poutres principales
  const nsS=12,EIs=Ec*inertieT(D.b_sec,D.h_sec,R.sec.bfm,D.h_dalle)*1e-12,ps1=fem(D.nx,Lx,nsS,EIs,null,new Array(D.nx).fill(1));
  const qline=[...Array(nb+1)].map((_,j)=>{let g=fg*R.sec.gown,q=0;for(const jj of[j-1,j])if(jj>=0&&jj<nb){g+=fg*R.dalle.g*s/2;q+=fq*D.q_k*s/2*bay(jj);}return g+q;});
  // poutres principales : charges concentrées des poutres secondaires
  const nsP=D.n_sec*4,EIp=Ec*inertieT(D.b_pp,D.h_pp,R.pp.bf,D.h_dalle)*1e-12,P=new Array(D.ny*nsP+1).fill(0);
  for(let j=1;j<nb;j++)if(j%D.n_sec)P[j*4]=fg*R.pp.Gk+fq*R.pp.Qk*bay(j);
  const pp1=fem(D.ny,Ly,nsP,EIp,P,null);
  const lin=(arr,step,v)=>{const i=Math.max(0,Math.min(arr.length-2,Math.floor(v/step))),t=v/step-i;return arr[i]*(1-t)+arr[i+1]*t;};
  const tpp=i=>(i===0||i===D.nx)?0.5:1,wPP=(i,y)=>tpp(i)*lin(pp1.w,pp1.le,y);
  const wPS=(j,x)=>{const k=Math.max(0,Math.min(D.nx-1,Math.floor(x/Lx))),t=x/Lx-k,yj=j*s;return lin(ps1.w,ps1.le,x)*qline[j]+(1-t)*wPP(k,yj)+t*wPP(k+1,yj);};
  const wSl=y=>lin(dal.w,dal.le,y);
  const field=(x,y)=>{const j=Math.max(0,Math.min(nb-1,Math.floor(y/s))),t=y/s-j;return(1-t)*wPS(j,x)+t*wPS(j+1,x)+wSl(y);};
  let wmax=0,at=[0,0];for(let x=0;x<=D.nx*Lx+1e-9;x+=Lx/24)for(let y=0;y<=D.ny*Ly+1e-9;y+=s/8){const w=field(x,y);if(w>wmax){wmax=w;at=[x,y];}}
  const mx=a=>Math.max(...a);
  return{field,wPP,wPS,wSl,wmax,at,dalle:mx(dal.w),ps:mx(ps1.w)*mx(qline),pp:mx(pp1.w),EIp,EIs,EId};}
/*END ENGINE*/
if(typeof module!=='undefined')module.exports={calcul,DEF,simuler,listeVerifs,verifier,POSE_NOTE,comparaison};
