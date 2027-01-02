/* ================= Modèle 2 : plancher à dalles portant dans deux sens (cours §11.3, GB 50010) =================
   Dalles : méthode élastique par tableaux (coefficients pour ν = 0, puis correction ν = 0,2) ;
   travées : damier g + q/2 (bords intérieurs encastrés) et ±q/2 (quatre bords appuyés) ; appuis : g + q partout, moyenne des deux dalles voisines.
   Poutres sur toutes les files : charges en triangle ou en trapèze (lignes à 45°) ; moments sur appui avec la charge uniforme équivalente
   (5p/8 ou (1 − 2α² + α³)p), moments en travée avec la charge réelle ; dispositions de Q par travée (enveloppe). Poteaux : compression centrée. */
const DEF2={model:2,nx:4,ny:3,Lx:6000,Ly:7500,h_dalle:150,b_x:250,h_x:550,b_y:300,h_y:650,poteau:500,H:4.2,n_niv:1,l0c:1.0,
  beton:'C30',acier:'HRB400',acier_etr:'HPB300',acier_dalle:'HRB400',env:'1',psiq:0.5,q_k:5,gamma_ba:25,gamma_mortier:20,gamma_enduit:17,e_revet:30,e_enduit:15,gG:1.3,gQ:1.3,nu:0.2};
const M2LIM={nx:[1,8],ny:[1,8],Lx:[2000,9000],Ly:[2000,9000],h_dalle:[80,300],b_x:[150,600],h_x:[250,1500],b_y:[150,600],h_y:[250,1500],poteau:[250,1000],H:[2.5,8],n_niv:[1,30],q_k:[0,50],e_revet:[0,100],e_enduit:[0,40]};
/* coefficient du tableau : clé = (bords longs encastrés)-(bords courts encastrés), r = l long / l court */
function coef2(key,r){const T=TAB2S.T[key],R=TAB2S.r;r=Math.max(1,Math.min(2,r));let i=Math.min(R.length-2,Math.floor((r-1)/0.05+1e-9));const u=(r-R[i])/(R[i+1]-R[i]);
  const o={};TAB2S.cols.forEach((c,k)=>o[c]=T[i][k]*(1-u)+T[i+1][k]*u);return o;}
/* panneau (i, j) : bords gauche/droite (x constant) et bas/haut (y constant) ; un bord intérieur est continu donc encastré */
/* trame : portées travée par travée (trame libre) ; sans liste, toutes les travées valent Lx et Ly */
function m2Grid(D){const fl=(arr,n,L,lim)=>Array.isArray(arr)&&arr.length===n&&arr.every(v=>Number.isFinite(+v)&&+v>=lim[0]&&+v<=lim[1])?arr.map(Number):new Array(n).fill(L);
  D.lx=fl(D.Lxs,D.nx,D.Lx,M2LIM.Lx);D.ly=fl(D.Lys,D.ny,D.Ly,M2LIM.Ly);D.irr=D.lx.some(v=>v!==D.lx[0])||D.ly.some(v=>v!==D.ly[0]);
  D.Lx=Math.max(...D.lx);D.Ly=Math.max(...D.ly);const cum=a=>a.reduce((o,v)=>(o.push(o[o.length-1]+v),o),[0]);D.X=cum(D.lx);D.Y=cum(D.ly);
  /* cases enlevées (bâtiment en L, en U, avec une cour) et poteaux reculés */
  const v={};let nv=0;for(const c of Array.isArray(D.vid)?D.vid:[]){const i=+c[0],j=+c[1];if(i>=0&&i<D.nx&&j>=0&&j<D.ny&&!v[i+'_'+j]){v[i+'_'+j]=1;nv++;}}D.vd=nv&&nv<D.nx*D.ny?v:null;D.nv=D.vd?nv:0;
  D.dc=null;for(const c of Array.isArray(D.dec)?D.dec:[]){const m=m2DecMax(D,+c.i,+c.j,c.d),w=Math.round(+c.v);if(!m||!w)continue;(D.dc=D.dc||{})[c.i+'_'+c.j]={d:c.d,v:Math.max(-m[0],Math.min(m[1],w))};}return D;}
const m2Has=(D,i,j)=>i>=0&&j>=0&&i<D.nx&&j<D.ny&&!(D.vd&&D.vd[i+'_'+j]);
/* un poteau glisse le long d'une poutre qui continue des deux côtés : au plus la moitié de la travée voisine ; rend [en arrière, en avant] en mm */
function m2DecMax(D,i,j,d){if(d==='x'){if(!((m2Has(D,i-1,j)||m2Has(D,i-1,j-1))&&(m2Has(D,i,j)||m2Has(D,i,j-1))))return null;return[D.lx[i-1]/2,D.lx[i]/2];}
  if(d==='y'){if(!((m2Has(D,i,j-1)||m2Has(D,i-1,j-1))&&(m2Has(D,i,j)||m2Has(D,i-1,j))))return null;return[D.ly[j-1]/2,D.ly[j]/2];}return null;}
/* morceaux continus d'une file : une travée existe si une dalle la touche */
function m2Runs(D,dir,k){const n=dir==='x'?D.nx:D.ny,o=[];let r=null;for(let t=0;t<n;t++){const c=dir==='x'?(m2Has(D,t,k-1)?1:0)+(m2Has(D,t,k)?1:0):(m2Has(D,k-1,t)?1:0)+(m2Has(D,k,t)?1:0);if(!c){r=null;continue;}if(!r){r={t0:t,n:0,cot:2,r:o.length};o.push(r);}r.n++;r.cot=Math.min(r.cot,c);}return o;}
function panneau2(D,i,j){const a=D.lx[i],b=D.ly[j],sx=a<=b,ls=Math.min(a,b),ll=Math.max(a,b),r=ll/ls;
  const E={g:m2Has(D,i-1,j),d:m2Has(D,i+1,j),b:m2Has(D,i,j-1),h:m2Has(D,i,j+1)};const nV=(E.g?1:0)+(E.d?1:0),nH=(E.b?1:0)+(E.h?1:0);
  /* bords longs : parallèles au grand côté ; si le petit côté est en x, les bords longs sont les bords x constant (gauche, droite) */
  const nL=sx?nV:nH,nC=sx?nH:nV,key=`${nL}-${nC}`;
  const typ=(nV+nH)===4?'intérieur':(nV+nH)===2&&(nV===1&&nH===1)?'angle':'rive';
  return{i,j,a,b,sx,ls,ll,r,E,key,typ};}
/* charges particulières : un panneau (i, j) avec sa propre qk, un équipement (g en plus, kN/m²) sur un panneau, une cloison (g linéaire, kN/m) sur une file de poutres.
   Chaque panneau garde ses charges ; les panneaux chargés forment leurs propres types LB, les poutres et les poteaux prennent les charges exactes. */
function m2ChP(D){const ok=(i,j)=>i>=0&&i<D.nx&&j>=0&&j<D.ny,P=(D.chP||[]).filter(p=>ok(p.i,p.j)&&p.q>=0),E=(D.equ||[]).filter(e=>ok(e.i,e.j)&&e.g>0),
  C=(D.cloi||[]).filter(c=>c.w>0&&c.k>=0&&(c.d==='x'?c.k<=D.ny:c.d==='y'&&c.k<=D.nx));
  const qk=(i,j)=>{const p=P.find(o=>o.i===i&&o.j===j);return p?p.q:D.q_k;},ge=(i,j)=>E.filter(e=>e.i===i&&e.j===j).reduce((a,e)=>a+e.g,0),w=(d,k)=>C.filter(c=>c.d===d&&c.k===k).reduce((a,c)=>a+c.w,0);
  return{P,E,C,qk,ge,w,actif:P.length+E.length+C.length>0};}
function dalle2(D){const hd=D.h_dalle,g0=D.gamma_ba*hd/1000,gR=D.gamma_mortier*D.eR,gE=D.gamma_enduit*D.eE,g=g0+gR+gE,q=D.q_k,G=D.gG*g,Q=D.gQ*q,nu=D.nu;
  const h0s=hd-20-D.dCs,h0l=hd-30-D.dCs,rmin=rhoMin(D,true,D.fy_dalle),Asmin=rmin*1000*hd,P=[];
  for(let j=0;j<D.ny;j++)for(let i=0;i<D.nx;i++)if(m2Has(D,i,j))P.push(panneau2(D,i,j));const PI={};for(const p of P)PI[p.i+'_'+p.j]=p;
  const CP=m2ChP(D),nq=x=>+x.toFixed(2);
  for(const p of P){const ge=CP.ge(p.i,p.j),qk=CP.qk(p.i,p.j);p.ge=ge;p.g=ge?g+ge:g;p.q=qk;p.G=ge?D.gG*p.g:G;p.Q=qk===q?Q:D.gQ*qk;p.spec=ge>0||qk!==q;
    p.tk=p.key+(D.irr?`~${p.a}x${p.b}`:'')+(ge?`~g${nq(ge)}`:'')+(qk!==q?`~q${nq(qk)}`:'');}
  const ss=r=>coef2('0-0',r);
  /* moments de chaque panneau, kN·m/m ; s = sens court, l = sens long */
  for(const p of P){const c=coef2(p.key,p.r),c0=ss(p.r),l2=(p.ls/1000)**2;
    const pG=p.G,pQ=p.Q,Ms=((c.mxmax+nu*c.mymax)*(pG+pQ/2)+(c0.mxmax+nu*c0.mymax)*pQ/2)*l2,Ml=((c.mymax+nu*c.mxmax)*(pG+pQ/2)+(c0.mymax+nu*c0.mxmax)*pQ/2)*l2;
    p.c=c;p.c0=c0;p.Ms=Ms;p.Ml=Ml;p.Mps=c.mxp*(pG+pQ)*l2;p.Mpl=c.myp*(pG+pQ)*l2;}
  /* moments sur appui : chaque bord intérieur, moyenne des deux panneaux voisins (cours) */
  const at=(i,j)=>PI[i+'_'+j],Mbord=(p,cote)=>{const vert=cote==='g'||cote==='d';/* bord x constant : flexion en x */return(vert===p.sx)?p.Mps:p.Mpl;};
  const A=[];for(const p of P){const{i,j}=p;
    if(p.E.d){const q2=at(i+1,j),m1=Mbord(p,'d'),m2=Mbord(q2,'g');A.push({k:`v${i+1}_${j}`,dir:'x',i:i+1,j,m1,m2,M:(m1+m2)/2,diff:Math.abs(m1-m2)>1e-9,ext:Math.max(p.ls,q2.ls)/4});}
    if(p.E.h){const q2=at(i,j+1),m1=Mbord(p,'h'),m2=Mbord(q2,'b');A.push({k:`h${i}_${j+1}`,dir:'y',i,j:j+1,m1,m2,M:(m1+m2)/2,diff:Math.abs(m1-m2)>1e-9,ext:Math.max(p.ls,q2.ls)/4});}}
  /* ferraillage : par type de panneau (même clé et même ratio) */
  const fer=(M,h0)=>{const f=M?flexion(Math.abs(M),1000,h0,D,D.fy_dalle):{As:0,ok:true,xi:0,alpha_s:0};const As=Math.max(f.As||0,Asmin),ch=choixDalle(As);return Object.assign({},f,{h0,M,As_ret:As,prop:ch?`Φ${ch[0]}@${ch[1]}`:'—',Apr:ch?ch[2]:NaN});};
  const types={};for(const p of P){const k=p.tk;(types[k]=types[k]||{key:k,ck:p.key,typ:p.typ,spec:p.spec,nb:0,p,list:[]}).nb++;types[k].list.push([p.i,p.j]);}
  const T=Object.values(types).sort((x,y)=>x.key.localeCompare(y.key));
  for(const t of T){const p=t.p;t.s=fer(p.Ms,h0s);t.l=fer(p.Ml,h0l);}
  /* appuis : on retient le plus grand moment de chaque direction de flexion */
  const ap=dir=>{const L=A.filter(a=>a.dir===dir);if(!L.length)return null;const m=L.reduce((x,y)=>Math.abs(y.M)>Math.abs(x.M)?y:x);return Object.assign({nb:L.length,ex:m},fer(m.M,hd-20-D.dCs));};
  const appuis={x:ap('x'),y:ap('y')};
  /* bords de rive : barres du haut constructives, au moins Φ8@200 et le tiers des barres de travée de la même direction, sur l0/4 depuis le nu de la poutre (GB 50010 §9.1.6) */
  const riv=[];for(const p of P){const T0=types[p.tk],ln=Math.ceil(p.ls/4/10)*10;for(const[c,d,i,j,sg]of[['g','x',p.i,p.j,1],['d','x',p.i+1,p.j,-1],['b','y',p.i,p.j,1],['h','y',p.i,p.j+1,-1]]){if(p.E[c])continue;const bas=(d==='x')===p.sx?T0.s:T0.l,ch=choixDalle(Math.max(5*area(8),(bas.Apr||0)/3)-1e-6);if(ch)riv.push({p,c,dir:d,i,j,sg,ln,b:d==='x'?D.b_y:D.b_x,len:(d==='x'?p.b-D.b_x:p.a-D.b_y),prop:`Φ${ch[0]}@${ch[1]}`,Apr:ch[2],min:Math.max(5*area(8),(bas.Apr||0)/3)});}}
  /* chaque appui de la dalle, un par un : ses propres chapeaux */
  for(const a of A)a.fe=fer(a.M,hd-20-D.dCs);
  return{at,g0,gR,gE,g,q,G,Q,CP,h:hd,h0s,h0l,rmin,Asmin,P,A,T,appuis,riv,smax:hd<=150?200:Math.min(1.5*hd,250),
    hmin:Math.max(80,...P.map(p=>p.ls/40)),ratio:Math.max(...P.map(p=>p.ll/p.ls)),rmin:Math.min(...P.map(p=>p.ll/p.ls))};}
/* ---------- poutres ---------- */
/* charge réelle d’une travée de longueur L venant d’un panneau voisin de côté perpendiculaire c : triangle si L ≤ c, sinon trapèze ; pic p = w c/2 (ou w L/2) */
function forme2(L,c,w){const a=Math.min(L,c)/2,p=w*a;/* a : longueur de la rampe (ligne à 45°) */
  const tri=L<=c+1e-9,al=a/L,eq=tri?5*p/8:(1-2*al*al+al*al*al)*p;return{p,a,tri,al,eq,fn:x=>p*Math.min(1,x/a,(L-x)/a)};}
/* poutre continue aux éléments finis, travées de longueurs différentes (trame libre) ; travées égales : fem() */
function femV(Ls,nsub,EI,P,uni){if(Ls.every(l=>l===Ls[0])){const r=fem(Ls.length,Ls[0],nsub,EI,P,uni);r.xn=r.w.map((_,i)=>i*r.le);return r;}
  const nsp=Ls.length,ne=nsp*nsub,nn=ne+1,nd=2*nn,K=Array.from({length:nd},()=>new Array(nd).fill(0)),F=new Array(nd).fill(0),Fe=[],Ke=[],xn=[0];
  for(let e=0;e<ne;e++){const le=Ls[Math.floor(e/nsub)]/nsub,a=EI/le**3,k=[[12,6*le,-12,6*le],[6*le,4*le*le,-6*le,2*le*le],[-12,-6*le,12,-6*le],[6*le,2*le*le,-6*le,4*le*le]].map(r=>r.map(v=>v*a));
    const w=uni?uni[Math.floor(e/nsub)]||0:0,fe=[-w*le/2,-w*le*le/12,-w*le/2,w*le*le/12];Fe.push(fe);Ke.push(k);xn.push(xn[e]+le);
    for(let i=0;i<4;i++){F[2*e+i]+=fe[i];for(let j=0;j<4;j++)K[2*e+i][2*e+j]+=k[i][j];}}
  if(P)P.forEach((p,i)=>{F[2*i]-=p||0;});
  const fix=new Set();for(let j=0;j<=nsp;j++)fix.add(2*j*nsub);const lib=[...Array(nd).keys()].filter(d=>!fix.has(d));
  const x=solve(lib.map(r=>lib.map(c=>K[r][c])),lib.map(r=>F[r]));const u=new Array(nd).fill(0);lib.forEach((d,i)=>u[d]=x[i]);
  const M=new Array(nn).fill(0),V=new Array(ne).fill(0);
  for(let e=0;e<ne;e++){const ue=[u[2*e],u[2*e+1],u[2*e+2],u[2*e+3]],f=Ke[e].map((r,i)=>r.reduce((s,v,j)=>s+v*ue[j],0)-Fe[e][i]);M[e]=-f[1];M[e+1]=f[3];V[e]=f[0];}
  return{w:u.filter((_,i)=>i%2===0).map(v=>-v),M,V,le:null,xn};}
/* trois moments : appuis de rive articulés, travées égales, EI constant ; w[k] charge uniforme de la travée k ; renvoie M aux appuis (négatif) */
/* trame libre : travées de longueurs différentes (équation des trois moments générale) ; travées égales : la formule ci-dessous */
function troisMomentsV(Ls,w){const n=Ls.length;if(n<2)return[0,0];if(Ls.every(l=>l===Ls[0]))return troisMoments(n,Ls[0],w);const m=n-1,A=Array.from({length:m},()=>new Array(m).fill(0)),b=new Array(m).fill(0);
  for(let i=0;i<m;i++){const a=Ls[i],c=Ls[i+1];A[i][i]=2*(a+c);if(i>0)A[i][i-1]=a;if(i<m-1)A[i][i+1]=c;b[i]=-(w[i]*a**3+w[i+1]*c**3)/4;}
  return[0,...solve(A,b),0];}
function troisMoments(n,L,w){if(n<2)return[0,0];const m=n-1,A=Array.from({length:m},()=>new Array(m).fill(0)),b=new Array(m).fill(0);
  for(let i=0;i<m;i++){A[i][i]=4*L;if(i>0)A[i][i-1]=L;if(i<m-1)A[i][i+1]=L;b[i]=-(w[i]+w[i+1])*L**3/4;}
  return[0,...solve(A,b),0];}
/* une file de poutres : dir 'x' (le long de x, travées Lx) à la ligne k ; côtés : panneaux de part et d’autre */
function poutre2(D,S,dir,k,ru,cr){const{t0,n}=ru,Lb=(dir==='x'?D.lx:D.ly).slice(t0,t0+n).map(v=>v/1000),cu0=a=>a.reduce((o,v)=>(o.push(o[o.length-1]+v),o),[0]),
  dcs=D.dc?[...Array(n+1)].map((_,s)=>{const q=D.dc[dir==='x'?`${t0+s}_${k}`:`${k}_${t0+s}`];return q&&q.d===dir?q.v/1000:0;}):null,dcl=!!dcs&&dcs.some(v=>v),bx=cu0(Lb),sup=dcl?bx.map((v,s)=>v+dcs[s]):bx,Ls=dcl?Lb.map((_,t)=>sup[t+1]-sup[t]):Lb,L=Math.max(...Ls),cc=(dir==='x'?D.ly:D.lx).map(v=>v/1000),nside=dir==='x'?D.ny:D.nx,
  b=dir==='x'?D.b_x:D.b_y,h=dir==='x'?D.h_x:D.h_y,hd=D.h_dalle,cotes=ru.cot,c=cc[Math.min(k,nside-1)];
  const own=D.gamma_ba*b/1000*(h-hd)/1000+D.gamma_enduit*D.eE*(h-hd)/1000*2,wc=S.CP?S.CP.w(dir,k):0;
  /* panneaux de part et d’autre de chaque travée t : chacun avec ses charges (charges particulières) et son côté perpendiculaire c (trame libre) */
  const pan=t1=>{const o=[],t=t1+t0,ad=(p,c,e)=>{if(p)o.push([p,c,e]);};if(dir==='x'){ad(S.at(t,k-1),cc[k-1],'h');ad(S.at(t,k),cc[k],'b');}else{ad(S.at(k-1,t),cc[k-1],'d');ad(S.at(k,t),cc[k],'g');}return o;};
  /* groupes de panneaux de même côté c : un triangle ou un trapèze par groupe */
  const grp0=[...Array(n)].map((_,t)=>{const g=[],ouv=[];for(const[p,cs,ed]of pan(t)){if(p.trE){ouv.push(...trBord(p.trE[ed],Lb[t],cs,D));continue;}let o=g.find(x=>x.c===cs);if(!o){o={c:cs,F:forme2(Lb[t],cs,1),G:0,Q:0};g.push(o);}o.G+=p.G;o.Q+=p.Q;}return g.concat(ouv);}),grp=dcl?m2Glisse(grp0,bx,sup,dcs,cr):grp0,aG=dcl?grp.map(g=>g.reduce((a,o)=>a+o.dl*o.G,0)):null,aQ=dcl?grp.map(g=>g.reduce((a,o)=>a+o.dl*o.Q,0)):null;
  const Gs=grp.map(g=>g.reduce((a,o)=>a+o.G,0)),Qs=grp.map(g=>g.reduce((a,o)=>a+o.Q,0)),gw=D.gG*(wc?own+wc:own),F=grp[0][0]?grp[0][0].F:forme2(Ls[0],c,1);
  const gGt=grp.map(g=>gw+g.reduce((a,o)=>a+o.F.eq*o.G,0)),qQt=grp.map(g=>g.reduce((a,o)=>a+o.F.eq*o.Q,0)),gG=Math.max(...gGt),qQ=Math.max(...qQt);/* charges équivalentes par travée */
  const self={Ls,gGt,qQt,aG,aQ},N=Math.max(1,n),pats=N<=10?1<<N:0;
  const loadsReel=(t,x,on)=>gw+grp[t].reduce((a,o)=>a+o.F.fn(x)*(o.G+(on?o.Q:0)),0);
  /* moment isostatique de la charge réelle, intégré numériquement */
  const ni=120,M0=(t,on)=>{const L=Ls[t],xs=[...Array(ni+1)].map((_,q)=>L*q/ni),w=xs.map(x=>loadsReel(t,x,on));let RA=0;for(let q=0;q<ni;q++){const xm=(xs[q]+xs[q+1])/2,wm=(w[q]+w[q+1])/2;RA+=wm*(L-xm)/L*(L/ni);}
    const Mx=[],Vx=[];for(let q=0;q<=ni;q++){let m=RA*xs[q],v=RA;for(let t=0;t<q;t++){const xm=(xs[t]+xs[t+1])/2,wm=(w[t]+w[t+1])/2;m-=wm*(L/ni)*(xs[q]-xm);v-=wm*(L/ni);}Mx.push(m);Vx.push(v);}return{xs,Mx,Vx};};
  const m0c={},m0=t=>{const ky=Ls[t]+'|'+grp[t].map(o=>o.c+':'+o.G+':'+o.Q).join(',');return m0c[ky]||(m0c[ky]={on:M0(t,true),off:M0(t,false)});};
  const env={Mmax:new Array(n).fill(-Infinity),Mmin:new Array(n+1).fill(0),Vmax:new Array(n).fill(0),Vg:new Array(n+1).fill(0),Vd:new Array(n+1).fill(0),cas:{},Vp:[...Array(n)].map(()=>new Array(ni+1).fill(0)),Vn:[...Array(n)].map(()=>new Array(ni+1).fill(0)),Mlo:[...Array(n)].map(()=>new Array(ni+1).fill(Infinity)),xs:m0(0).on.xs,xst:[...Array(n)].map((_,t)=>m0(t).on.xs)};
  const tot=pats||1;for(let m=0;m<tot;m++){const on=[...Array(n)].map((_,t)=>pats?!!(m>>t&1):true),Ms=m2TM(self,on);
    for(let t=0;t<n;t++){const L=Ls[t],z=on[t]?m0(t).on:m0(t).off,Ml=Ms[t],Mr=Ms[t+1];let mx=-Infinity;
      const lo=env.Mlo[t];for(let q=0;q<z.xs.length;q++){const x=z.xs[q],M=z.Mx[q]+Ml*(1-x/L)+Mr*x/L;if(M>mx)mx=M;if(M<lo[q])lo[q]=M;}
      if(mx>env.Mmax[t]){env.Mmax[t]=mx;env.cas['M'+t]=on.slice();}
      const VA=z.Vx[0]+(Mr-Ml)/L,VB=z.Vx[z.Vx.length-1]+(Mr-Ml)/L;/* VB négatif */
      {const vp=env.Vp[t],vn=env.Vn[t],dv=(Mr-Ml)/L;for(let q=0;q<z.Vx.length;q++){const v=z.Vx[q]+dv;if(v>vp[q])vp[q]=v;if(-v>vn[q])vn[q]=-v;}}
      if(VA>env.Vd[t]){env.Vd[t]=VA;}if(-VB>env.Vg[t+1]){env.Vg[t+1]=-VB;}env.Vmax[t]=Math.max(env.Vmax[t],VA,-VB);}
    for(let s=0;s<=n;s++)if(Ms[s]<env.Mmin[s]){env.Mmin[s]=Ms[s];env.cas['A'+s]=on.slice();}}
  const x00=(dir==='x'?D.X:D.Y)[t0]/1000,X0=sup.map(v=>v+x00);
  /* réactions réelles sur chaque appui (moments d'appui et vraies charges), G et Q partout */
  const rea=s=>{const f1=on=>{const Ms=m2TM(self,new Array(n).fill(on)),z=t=>on?m0(t).on:m0(t).off;let R=0;if(s>0){const v=z(s-1).Vx;R-=v[v.length-1]+(Ms[s]-Ms[s-1])/Ls[s-1];}if(s<n)R+=z(s).Vx[0]+(Ms[s+1]-Ms[s])/Ls[s];return R;},g=f1(false);return{G:g,Q:f1(true)-g};};
  return{id:dir+k+(ru.r?'_'+(ru.r+1):''),t0,rr:ru.r,dcl,dcs,aG,aQ,rea,dir,k,n,L,Ls,X0,c,b,h,cotes,own,wc,F,grp,gG,qQ,gGt,qQt,Gs,Qs,irr:Ls.some(v=>v!==Ls[0])||grp.some(g=>g.length>1),spec:wc>0||[...Array(n).keys()].some(t=>pan(t).some(([p])=>p.spec||p.trE)),env,rive:ru.cot<2};}
/* moments sur appuis, on[t] = 1 si la travée t porte Q ; charges qui ne sont pas symétriques dans la travée : bout gauche et bout droit séparés */
function m2TM(p,on){const w=p.gGt.map((g,t)=>g+(on[t]?p.qQt[t]:0));if(!p.aG)return troisMomentsV(p.Ls,w);const Ls=p.Ls,n=Ls.length;if(n<2)return[0,0];const d=p.aG.map((g,t)=>g+(on[t]?p.aQ[t]:0)),m=n-1,A=Array.from({length:m},()=>new Array(m).fill(0)),b=new Array(m).fill(0);
  for(let i=0;i<m;i++){const a=Ls[i],c=Ls[i+1];A[i][i]=2*(a+c);if(i>0)A[i][i-1]=a;if(i<m-1)A[i][i+1]=c;b[i]=-((w[i]-d[i])*a**3+(w[i+1]+d[i+1])*c**3)/4;}return[0,...solve(A,b),0];}
/* poteau reculé : la dalle ne bouge pas, les travées de la poutre changent ; la poutre qui croise la file ne tombe plus sur le poteau, elle pèse sur la poutre.
   Charges de chaque nouvelle travée : la vraie forme, et la réaction de la poutre qui croise, étalée sur une petite longueur */
function m2Glisse(g0,bx,sup,dcs,cr){const n=g0.length;return g0.map((_,t)=>{const xa=sup[t],L=sup[t+1]-xa,pts=[];for(const s of[t,t+1]){if(!dcs[s]||!cr)continue;const x=bx[s]-xa;if(x>1e-9&&x<L-1e-9)pts.push([x,cr(s)]);}
    const cs=Math.min(...g0[t].map(o=>o.c)),mk=k=>{const fn=x=>{const u=xa+x;let q=0;while(q<n-1&&u>=bx[q+1])q++;let v=0;const z=Math.max(0,Math.min(bx[q+1]-bx[q],u-bx[q]));for(const o of g0[q])if(o[k])v+=o.F.fn(z)*o[k];for(const[x0,R]of pts){const w=Math.min(L/24,x0,L-x0);v+=R[k]/w*Math.max(0,1-Math.abs(x-x0)/w);}return v;};
      let ml=0,mr=0,mx=0;const N=960,dx=L/N;for(let i=0;i<N;i++){const x=(i+.5)*dx,v=fn(x);mx=Math.max(mx,v);ml+=v*dx*x*(L-x)**2/L/L;mr+=v*dx*x*x*(L-x)/L/L;}
      return{c:cs,F:{p:mx,a:0,tri:false,al:0,eq:6*(ml+mr)/L/L,fn,tr:1},G:k==='G'?1:0,Q:k==='Q'?1:0,dl:2*(ml-mr)/L/L,tr:1};};return[mk('G'),mk('Q')];});}
/* étriers en deux zones (GB 50010 §6.3.2) : V le long de la travée (enveloppe des cas de charge), x en mm depuis l’appui */
const m2Vf=(arr,L,inv)=>x=>{const n=arr.length-1,u=Math.max(0,Math.min(n,(inv?L-x:x)/L*n)),i=Math.min(n-1,Math.floor(u)),r=u-i;return Math.max(0,arr[i]*(1-r)+arr[i+1]*r);};
/* s1 au V de l’appui ; s2 plus large au milieu ; même longueur de zone serrée aux deux bouts (la plus longue) */
function m2EtrGrp(e,d,fs,Lh){const s1=[200,150,100].find(s=>etrOk(e,d,s,e.V));if(!s1)return null;let o={d,s1,s2:null,xc:Lh,c:Lh/s1};
  for(const s2 of[150,200])if(s2>s1){let xc=0;for(const f of fs)xc=Math.max(xc,zoneEtr(Object.assign({},e,{Vx:f,Lh}),d,s1,s2).xc);if(xc>=Lh)continue;const c=xc/s1+(Lh-xc)/s2;if(c<o.c-1e-9)o={d,s1,s2,xc,c};}return o;}
function m2EtrFin(e,o,fs,Lh){const{d,s1,s2,xc}=o;e.fs=fs;e.txt=s2?`Φ${d}@${s1}/${s2}`:`Φ${d}@${s1}`;e.Asv_s=2*area(d)/s1;e.Vcs=etrVcs(e,d,s1);e.Lh=Lh;
  e.z=s2?{d,s1,s2,xc,full:false,n1:xc>=50?Math.floor((xc-50)/s1)+1:0,Vxc:Math.max(...fs.map(f=>f(Math.min(xc,Lh)))),Vcs2:etrVcs(e,d,s2),Lh}:null;return e;}
/* texte 22G101 : n étriers serrés à chaque bout */
function m2EtrLab(sh){const z=sh&&sh.z;return z?`${z.n1}Φ${z.d}@${z.s1}/${z.s2}`:(sh?sh.txt:'—');}
/* plusieurs groupes (travées) avec un seul diamètre : celui qui demande le moins d’acier */
function m2EtrDesign(G,D,b,h){const h0=h-40-D.dCb,E=G.map(g=>Object.assign(etrBase(g.V,b,h0,D,h),{Lh:g.Lh}));let best=null;
  for(const d of[6,8,10,12]){let c=0;const os=[];for(let i=0;i<G.length;i++){const o=m2EtrGrp(E[i],d,G[i].fs,G[i].Lh);if(!o){c=Infinity;break;}os.push(o);c+=d*d*o.c;}if(c<(best?best.c:Infinity))best={c,os};}
  return G.map((g,i)=>best?m2EtrFin(E[i],best.os[i],g.fs,g.Lh):Object.assign(etriers(g.V,b,h0,D,h),{Lh:g.Lh,fs:g.fs}));}
/* ferraillage d’un type de poutre (enveloppe de ses files) */
function ferPoutre2(D,list,nom){const p0=list[0],b=p0.b,h=p0.h,hd=D.h_dalle,n=p0.n,L=p0.L*1000,Lmin=Math.min(...p0.Ls)*1000,h0t=h-40-D.dCb,h0a=h-(p0.dir==='x'?65:40)-D.dCb;/* barres sup. des poutres x sous celles des poutres y */
  const mx=(f,i)=>Math.max(...list.map(l=>f(l,i)));
  const cmin=Math.min(...list.flatMap(l=>l.grp.flatMap(g=>g.map(o=>o.c))))*1000;let bf=Math.min(Lmin/3,b+(cmin-b));if(hd/h0t>=0.1)bf=Math.min(bf,b+12*hd);if(p0.rive)bf=Math.min(bf,b+(cmin-b)/2,b+6*hd);
  const MT1=D.alpha1*D.fc*bf*hd*(h0t-hd/2)/1e6,secs=[];
  const Mt=i=>mx((l,t)=>l.env.Mmax[t],i),Ma=i=>Math.max(...list.map(l=>-l.env.Mmin[i])),Va=i=>Math.max(...list.map(l=>Math.max(l.env.Vg[i],l.env.Vd[i])));
  /* les deux bouts : la travée de rive et le premier appui intérieur les plus sollicités (charges particulières, trame libre) */
  const tR=n>1&&Mt(n-1)>Mt(0)+1e-9?n-1:0;secs.push(['Travée de rive',Mt(tR),false]);
  if(n>=2){const s1=n>2&&Ma(n-1)>Ma(1)+1e-9?n-1:1,V0=Va(s1),Mnu=Math.max(0,Ma(s1)-V0*D.poteau/1000/2);secs.push(['Premier appui intérieur (nu)',-Mnu,true,{Mc:Ma(s1),V0,s:s1}]);}
  if(n>=3){let m=-Infinity;for(let t=1;t<n-1;t++)m=Math.max(m,Mt(t));secs.push(['Travée intermédiaire',m,false]);}
  if(n>=4){let m=0,iv=2;for(let s=2;s<=n-2;s++)if(Ma(s)>m){m=Ma(s);iv=s;}const Mnu=Math.max(0,m-Va(iv)*D.poteau/1000/2);secs.push(['Appui intermédiaire (nu)',-Mnu,true,{Mc:m,V0:Va(iv),s:iv}]);}
  const rows=secs.map(([sn,M,ap,ex])=>{const hh=ap?h0a:h0t,bb=ap?b:bf;let f=flexion(M,bb,hh,D);const As=Math.max(f.As||0,rhoMin(D)*b*h),ch=choixPoutre(As,b,ap);
    return Object.assign({section:sn,M,b:bb,h0:hh,As_ret:As,prop:ch?ch.txt:'—',Apr:ch?ch.A:NaN,ap},f,ex||{});});
  const Vm=Math.max(...[...Array(n+1).keys()].map(Va)),Lh=(L-D.poteau)/2,fs=list.flatMap(l=>[...Array(n).keys()].flatMap(t=>[m2Vf(l.env.Vp[t],l.Ls[t]*1000),m2Vf(l.env.Vn[t],l.Ls[t]*1000,true)])),sh=m2EtrDesign([{V:Vm,Lh,fs}],D,b,h)[0];
  return{nom,dir:p0.dir,b,h,n,L,Ls:p0.Ls.map(v=>v*1000),bf,MT1,rows,V:Vm,sh,nb:list.length,list};}
/* 1 : les poteaux reçoivent les vraies réactions des poutres (triangle et trapèze) ; 0 : celles de la charge uniforme équivalente en moment, plus fortes de 25 % pour un triangle (avant la version 45) */
const M2RE=1;
function calcul2(I,P){P=P||{};const D=m2Grid(derive(I)),S=dalle2(D),pbad={};m2PoseS(S,P,pbad);if(D.tre&&D.tre.length)trPan2(D,S);const{PX,PY,lig}=m2Lignes2(D,S);
  /* un type = même position (rive ou intérieure) et mêmes travées */
  const grp=(L,dir)=>{const o=[];for(const rv of[true,false]){const G=[];for(const p of L.filter(p=>p.rive===rv)){const s=p.Ls.join();let g=G.find(x=>x.s===s);if(!g)G.push(g={s,l:[]});g.l.push(p);}G.forEach((g,i)=>o.push(ferPoutre2(D,g.l,`KL${dir} ${rv?'de rive':'intérieure'}${i?' '+(i+1):''}`)));}return o;};
  const B=[...grp(PX,'x'),...grp(PY,'y')];m2PoseB(B,P,pbad);
  /* poteaux : réactions des poutres sous g + q partout */
  const reac=(p,s)=>{if(p.dcl||M2RE){const r=p.rea(s);return r.G+r.Q;}const Ls=p.Ls,n=p.n,w=p.gGt.map((g,t)=>g+p.qQt[t]),Ms=troisMomentsV(Ls,w);let R=0;if(s>0)R+=w[s-1]*Ls[s-1]/2+(Ms[s]-Ms[s-1])/Ls[s-1];if(s<n)R+=w[s]*Ls[s]/2+(Ms[s]-Ms[s+1])/Ls[s];return R;};
  const c=D.poteau,pp=D.gG*D.gamma_ba*(c/1000)**2*D.H,cols=[];
  for(let j=0;j<=D.ny;j++)for(let i=0;i<=D.nx;i++){const nc=[[i-1,j-1],[i,j-1],[i-1,j],[i,j]].filter(c=>m2Has(D,c[0],c[1])).length;if(!nc)continue;const a=lig('x',i,j),b=lig('y',i,j),dc=D.dc&&D.dc[i+'_'+j],N1=(dc&&dc.d==='y'?0:reac(a.p,a.s))+(dc&&dc.d==='x'?0:reac(b.p,b.s))+pp;cols.push({i,j,x:D.X[i]+(dc&&dc.d==='x'?dc.v:0),y:D.Y[j]+(dc&&dc.d==='y'?dc.v:0),dc:dc||null,lx:a,ly:b,t:nc===1?'coin':nc<4?'rive':'intérieur',N1,N:N1*D.n_niv});}
  const Nmax=Math.max(...cols.map(x=>x.N)),A=c*c,l0=D.l0c*D.H*1000,phi=phiDe(l0/c),rmin=rhoMinPot(D.fy),Asreq=Math.max(0,(Nmax*1e3/(0.9*phi)-D.fc*A)/D.fy),Asret=Math.max(Asreq,rmin*A);
  m2Noeuds(D,cols);const fcOk=(L,As,k,d)=>L.every(q=>m2PotFC(D,q,As,k*area(d),d).q<=1+1e-9);
  let prop=null;for(const nbar of[4,8,12,16])for(const d of[12,14,16,18,20,22,25,28,32]){const As=nbar*area(d),k=nbar/4+1,spc=(c-2*(20+8+d/2))/(k-1);if(As>=Asret&&spc<=300&&spc-d>=50&&k*area(d)/A>=0.002-1e-9&&(!prop||As<prop.As)&&fcOk(cols,As,k,d))prop={nbar,d,As};}
  const Nu=prop?0.9*phi*(D.fc*A+D.fy*prop.As)/1e3:NaN;
  const pot={cols,Nmax,A,l0,phi,rmin,Asreq,Asret,prop:prop?`${prop.nbar}Φ${prop.d}`:'—',Apr:prop?prop.As:NaN,pn:prop?prop.nbar:0,pd:prop?prop.d:0,Nu,pp,
    rows:['coin','rive','intérieur'].map(t=>{const L=cols.filter(x=>x.t===t);return L.length?Object.assign({t,nb:L.length},L.reduce((a,b)=>b.N>a.N?b:a)):null;}).filter(Boolean)};
  m2PoseP(pot,P,D,pbad);m2PotFCf(D,pot);const R2={D,S,PX,PY,lig,B,pot,P,pbad};trFin2(R2);R2.checks=checks2(R2);R2.det=detail2(R2);return R2;}
/* toutes les files, morceau par morceau ; lig(dir, i, j) : la poutre qui passe au nœud (i, j) et son numéro d'appui */
function m2Lignes2(D,S){const M={x:[],y:[]},mk=(dir,k,ru)=>poutre2(D,S,dir,k,ru,s=>{const i=dir==='x'?ru.t0+s:k,j=dir==='x'?k:ru.t0+s,z=lig(dir==='x'?'y':'x',i,j);return z?z.p.rea(z.s):{G:0,Q:0};});
  const lig=(dir,i,j)=>{const k=dir==='x'?j:i,s=dir==='x'?i:j,p=M[dir].find(p=>p.k===k&&s>=p.t0&&s<=p.t0+p.n);return p?{p,s:s-p.t0}:null;};
  const dcl=(dir,k,ru)=>[...Array(ru.n+1).keys()].some(s=>{const q=D.dc[dir==='x'?`${ru.t0+s}_${k}`:`${k}_${ru.t0+s}`];return q&&q.d===dir;}),R=[];
  for(const[dir,n]of[['x',D.ny],['y',D.nx]])for(let k=0;k<=n;k++)for(const ru of m2Runs(D,dir,k))R.push([dir,k,ru]);
  if(D.dc){const d0=D.dc;D.dc=null;for(const r of R)M[r[0]].push(poutre2(D,S,...r));D.dc=d0;/* les poutres dont un poteau a reculé : deux passages, trois si elles se croisent */
    const Z=R.map((r,q)=>[r,q]).filter(([r])=>dcl(...r));for(let u=0;u<(Z.length>1?4:1);u++)for(const[r]of Z){const p=mk(...r),A=M[r[0]];A[A.findIndex(x=>x.id===p.id)]=p;}}
  else for(const r of R)M[r[0]].push(poutre2(D,S,...r));
  return{PX:M.x,PY:M.y,lig};}
/* ---------- élément par élément : chaque file de poutres (travée par travée, appui par appui), chaque poteau, chaque panneau ----------
   même méthode que les types : flexion de chaque section, étriers de chaque travée ; les éléments au ferraillage identique reçoivent le même nom */
function filePoutre2(D,p){const b=p.b,h=p.h,hd=D.h_dalle,n=p.n,L=p.L*1000,h0t=h-40-D.dCb,h0a=h-(p.dir==='x'?65:40)-D.dCb;
  const bfT=t=>{const Lt=p.Ls[t]*1000,c=Math.min(...p.grp[t].map(o=>o.c))*1000;let bf=Math.min(Lt/3,b+(c-b));if(hd/h0t>=0.1)bf=Math.min(bf,b+12*hd);if(p.rive)bf=Math.min(bf,b+(c-b)/2,b+6*hd);return bf;},bf=Math.min(...[...Array(n).keys()].map(bfT));
  const sec=(M,ap,t)=>{const hh=ap?h0a:h0t,bb=ap?b:t==null?bf:bfT(t),f=flexion(M,bb,hh,D),As=Math.max(f.As||0,rhoMin(D)*b*h),ch=choixPoutre(As,b,ap);return Object.assign({M,b:bb,h0:hh,As_ret:As,prop:ch?ch.txt:'—',Apr:ch?ch.A:NaN,ap},f);};
  const EG=[...Array(n).keys()].map(t=>{const Lt=p.Ls[t]*1000;return{V:Math.max(p.env.Vd[t],p.env.Vg[t+1]),Lh:(Lt-D.poteau)/2,fs:[m2Vf(p.env.Vp[t],Lt),m2Vf(p.env.Vn[t],Lt,true)]};}),SH=m2EtrDesign(EG,D,b,h);
  const tr=[],ap=[];for(let t=0;t<n;t++){const V=EG[t].V,sh=SH[t];tr.push(Object.assign(sec(p.env.Mmax[t],false,t),{t,V,sh}));}
  for(let s=1;s<n;s++){const V0=Math.max(p.env.Vg[s],p.env.Vd[s]),Mnu=Math.max(0,-p.env.Mmin[s]-V0*D.poteau/1000/2);ap.push(Object.assign(sec(-Mnu,true),{s,Mc:p.env.Mmin[s]}));}
  const sig=[p.dir,b,h,n,...(D.vd||D.dc?[p.Ls.join()]:[]),...tr.map(x=>x.prop+'/'+m2EtrLab(x.sh)),...ap.map(x=>x.prop)].join('|');
  return{p,id:p.id,t0:p.t0,dir:p.dir,k:p.k,axe:(p.dir==='x'?'ABCDEFGHIJK'[p.k]:String(p.k+1))+(p.rr?`.${p.rr+1}`:''),b,h,n,L,Ls:p.Ls.map(v=>v*1000),X0:p.X0.map(v=>v*1000),bf,tr,ap,sig,rive:p.rive};}
function poteauDet2(D,pot){const c=D.poteau,A=c*c,phi=pot.phi,rmin=pot.rmin;
  return pot.cols.map(q=>{const Asreq=Math.max(0,(q.N*1e3/(0.9*phi)-D.fc*A)/D.fy),Asret=Math.max(Asreq,rmin*A);let pr=null;
    if(pot.mine){const Nu=0.9*phi*(D.fc*A+D.fy*pot.Apr)/1e3,fc=m2PotFC(D,q,pot.Apr,(pot.pn/4+1)*area(pot.pd),pot.pd);return Object.assign({},q,{pos:'ABCDEFGHIJK'[q.j]+(q.i+1),Asreq,Asret,prop:pot.prop,Apr:pot.Apr,Nu,fc,mine:1,ok:pot.prules&&pot.Apr>=Asret-1e-6&&Nu>=q.N&&fc.q<=1+1e-9});}
    for(const nbar of[4,8,12,16])for(const d of[12,14,16,18,20,22,25,28,32]){const As=nbar*area(d),k=nbar/4+1,spc=(c-2*(20+8+d/2))/(k-1);if(As>=Asret&&spc<=300&&spc-d>=50&&k*area(d)/A>=0.002-1e-9&&(!pr||As<pr.As)&&m2PotFC(D,q,As,k*area(d),d).q<=1+1e-9)pr={nbar,d,As};}
    const Nu=pr?0.9*phi*(D.fc*A+D.fy*pr.As)/1e3:NaN,fc=pr?m2PotFC(D,q,pr.As,(pr.nbar/4+1)*area(pr.d),pr.d):null;return Object.assign({},q,{pos:'ABCDEFGHIJK'[q.j]+(q.i+1),Asreq,Asret,prop:pr?`${pr.nbar}Φ${pr.d}`:'—',Apr:pr?pr.As:NaN,Nu,fc,ok:pr&&Nu>=q.N});});}
function detail2(R2){const{D,S,PX,PY,pot}=R2;
  const rv=(p,c)=>{const r=S.riv.find(x=>x.p===p&&x.c===c);return r?{riv:1,dir:r.dir,fe:{prop:r.prop,Apr:r.Apr}}:null;};
  /* poutres : une fiche par file, puis regroupement des files identiques sous un même nom KL */
  const files=[...PX,...PY].map(p=>m2PoseF(filePoutre2(D,p),R2)),KL=[];
  for(const f of files){let g=KL.find(x=>x.sig===f.sig);if(!g){g={sig:f.sig,dir:f.dir,files:[],f};KL.push(g);}g.files.push(f);}
  KL.sort((a,b)=>(a.dir>b.dir?1:a.dir<b.dir?-1:0)||(a.f.rive===b.f.rive?a.f.k-b.f.k:a.f.rive?-1:1));KL.forEach((g,i)=>{g.nom='KL'+(i+1);g.files.forEach(f=>f.nom=g.nom);
    const tp=R2.B.find(b=>b.list.includes(g.f.p));g.type=tp?tp.nom:'';});
  /* poteaux */
  const P=poteauDet2(D,pot),KZ=[];const ord={coin:0,rive:1,'intérieur':2};
  for(const q of P){const sg=q.t+'|'+q.prop;let g=KZ.find(x=>x.sig===sg);if(!g){g={sig:sg,t:q.t,prop:q.prop,cols:[]};KZ.push(g);}g.cols.push(q);}
  KZ.sort((a,b)=>ord[a.t]-ord[b.t]||(a.prop<b.prop?-1:1));KZ.forEach((g,i)=>{g.nom='KZ'+(i+1);g.cols.forEach(q=>q.nom=g.nom);g.Nmax=Math.max(...g.cols.map(q=>q.N));g.q=g.cols.reduce((a,b)=>b.N>a.N?b:a);});
  /* dalles : chaque panneau, avec ses quatre bords */
  const at=(dir,i,j)=>S.A.find(a=>a.dir===dir&&a.i===i&&a.j===j)||null;
  const LB=S.P.map(p=>{const ti=S.T.findIndex(x=>x.key===p.tk),T=S.T[ti];
    return{p,nom:`LB${ti+1}`,ti,pos:`${'ABCDEFGHIJK'[p.j]}–${'ABCDEFGHIJK'[p.j+1]} / ${p.i+1}–${p.i+2}`,bx:p.sx?T.s:T.l,by:p.sx?T.l:T.s,
      bords:{g:at('x',p.i,p.j)||rv(p,'g'),d:at('x',p.i+1,p.j)||rv(p,'d'),b:at('y',p.i,p.j)||rv(p,'b'),h:at('y',p.i,p.j+1)||rv(p,'h')}};});
  return{files,KL,P,KZ,LB};}
/* liste des vérifications du Modèle 2 ; k = clé de « mes barres » de la ligne */
function checks2(R2){const{D,S,B,pot}=R2,L=[],add=(grp,lab,ok,val,msg,k)=>L.push({grp,lab,ok,val,msg:msg||'',k}),pm=o=>o&&o.pmsg?()=>tx(o.pmsg):'';
  add('Dalle',()=>t('Dalle à deux sens : l long / l court ≤ 2'),S.ratio<=2+1e-9,`${f(S.ratio,2)}`,S.ratio>3?'Au-delà de 3, la dalle porte dans un sens : c’est le Modèle 1.':S.ratio>2?'Entre 2 et 3, GB 50010 §9.1.1 conseille encore le calcul à deux sens.':'');
  add('Dalle',()=>t('Épaisseur h ≥ max(80 mm, l/40)'),D.h_dalle>=S.hmin-1e-9,`${D.h_dalle} ≥ ${f(S.hmin,0)} mm`);
  S.T.forEach((tp,i)=>{for(const[sd,x,c]of[['sens court',tp.s,'s'],['sens long',tp.l,'l']])add('Dalle',()=>t('{0}, travée {1} : {2}',`LB${i+1}`,t(sd),x.prop),x.ok!==false&&x.Apr>=x.As_ret-1e-6&&x.pok!==false,`As = ${f(x.As_ret,0)} ≤ ${f(x.Apr,0)} mm²/m`,pm(x),`lb:${tp.key}:${c}`);});
  for(const d of['x','y']){const a=S.appuis[d];if(a)add('Dalle',()=>t(d==='x'?'Appuis, flexion en x : {0}':'Appuis, flexion en y : {0}',a.prop),a.ok!==false&&a.Apr>=a.As_ret-1e-6&&a.pok!==false,`As = ${f(a.As_ret,0)} ≤ ${f(a.Apr,0)} mm²/m`,pm(a),`ap:${d}`);}
  for(const b of B){for(const r of b.rows)add(b.nom,()=>`${t(r.section)} : ${tx(r.prop)}`,r.ok!==false&&r.Apr>=r.As_ret-1e-6&&r.pok!==false,`M = ${f(r.M,1)} kN·m · As = ${f(r.As_ret,0)} ≤ ${f(r.Apr,0)} mm²`,pm(r),`kl:${b.nom}:${r.section}`);
    add(b.nom,()=>b.sh.z?t('Effort tranchant : {0}, serrés sur {1} mm depuis le nu',b.sh.txt,f(b.sh.z.xc,0)):t('Effort tranchant : {0}',b.sh.txt),b.sh.V<=b.sh.lim&&Number.isFinite(b.sh.Vcs)&&b.sh.Vcs>=b.sh.V-1e-6&&(!b.sh.z||b.sh.z.Vcs2>=b.sh.z.Vxc-1e-6)&&b.sh.pok!==false,`V = ${f(b.sh.V,1)} ≤ Vcs = ${f(b.sh.Vcs,1)} kN`+(b.sh.z?` · Φ${b.sh.z.d}@${b.sh.z.s2} : V = ${f(b.sh.z.Vxc,1)} ≤ Vcs = ${f(b.sh.z.Vcs2,1)} kN`:''),pm(b.sh),`kl:${b.nom}:V`);
    ck16(D,b,add);
    const mt=Math.max(...b.rows.filter(r=>!r.ap).map(r=>r.M));add(b.nom,()=>t('Travée en T de 1re catégorie'),b.MT1>=mt,`${f(b.MT1,1)} ≥ ${f(mt,1)} kN·m`);}
  add('Poteaux',()=>t('Compression centrée : {0}',pot.prop),pot.Nu>=pot.Nmax&&pot.pok!==false,`N = ${f(pot.Nmax,0)} ≤ Nu = ${f(pot.Nu,0)} kN`,pm(pot),'kz');
  if(pot.fw)add('Poteaux',()=>t('Flexion composée : {0}',pot.prop),pot.qfc<=1+1e-9&&pot.pok!==false,`${m2Lt2(pot.fw.j)}${pot.fw.i+1} · N = ${f(pot.fw.N,0)} ≤ Nu = ${f(pot.fw.Nu,0)} kN (${f(pot.qfc*100,0)} %)`,pm(pot),'kz');
  if(R2.TR)L.push(...trChk(R2.TR,D));return L;}
/* ---------- mes barres : les barres tapées remplacent la proposition du logiciel partout (plan, 3D, éléments, fiches)
   et sont vérifiées tout de suite, avec les mêmes règles que le choix du logiciel ; un texte illisible est ignoré et signalé ---------- */
const m2SecT=(t,n)=>t===0||t===n-1?'Travée de rive':'Travée intermédiaire',m2SecA=(s,n)=>s===1||s===n-1?'Premier appui intérieur (nu)':'Appui intermédiaire (nu)';
function m2VPas(x,txt,smax){const p=lirePas(txt);if(!p)return{bad:'format attendu : Φ8@200'};const A=area(p.d)*1000/p.s,pb=[];
  if(p.s>smax)pb.push(`espacement > ${smax}`);if(p.s<70)pb.push('espacement < 70');else if(!PAS_OK.includes(p.s))pb.push('espacement retenu : 100, 150 ou 200 mm');
  if(x.ok===false)pb.push('ξ > ξb : section trop faible');if(A<x.As_ret-1e-6)pb.unshift('section insuffisante');return{txt:`Φ${p.d}@${p.s}`,A,ok:!pb.length,msg:pb.join(', ')};}
function m2VFlex(r,txt,b){const g=groupes(txt);if(!g.length)return{bad:'format attendu : 3Φ22 + 2Φ20'};const A=g.reduce((a,x)=>a+x.n*area(x.d),0),L=lits(txt,b,r.ap),nb=L.reduce((a,l)=>a+l.length,0),pb=[];
  if(nb<2)pb.push('au moins 2 barres');if(L.some(l=>l.length&&largeurLit(l.length,Math.max(...l),r.ap,28)>b))pb.push(`barres trop serrées pour b = ${b} (2 lits au plus)`);
  if(r.ok===false)pb.push('ξ > ξb : section trop faible');if(A<r.As_ret-1e-6)pb.unshift('section insuffisante');
  let tx=g.map(x=>`${x.n}Φ${x.d}`).join(' + ');if(L[1]&&L[1].length)tx+=` (2 lits : ${L[0].length} + ${L[1].length})`;return{txt:tx,A,ok:!pb.length,msg:pb.join(', ')};}
function m2VEtr(sh,txt){const z0=lireZ(txt);if(!z0)return{bad:'format attendu : Φ8@200 ou Φ8@100/200'};const{d,s1,s2}=z0,e=Object.assign({},sh,{z:null,info:null}),pb=[];delete e.sw;delete e.mine;delete e.pok;delete e.pmsg;
  if(e.V>e.lim)pb.push('section béton trop faible');if(etrVcs(e,d,s1)<e.V-1e-6)pb.push('Vcs < V');if(2*area(d)/s1/e.b<e.rmin-1e-12)pb.push('ρsv < min');
  const sm=etrSmax(e.hr||e.h0+40,e.V>e.Vc);if(s1>sm)pb.push(`s > ${sm}`);else if(!PAS_OK.includes(s1))pb.push('espacement retenu : 100, 150 ou 200 mm');if(d<e.dmin)pb.push(`Φ < ${e.dmin}`);
  let o={d,s1,s2:null,xc:e.Lh};
  if(s2&&s2!==s1){if(!PAS_OK.includes(s2))pb.push('espacement retenu : 100, 150 ou 200 mm');else if(s2<s1)pb.push('l’espacement du milieu doit être plus grand que celui de l’appui');
    else if(e.fs&&e.fs.length&&e.Lh>0){let xc=0;for(const fn of e.fs)xc=Math.max(xc,zoneEtr(Object.assign({},e,{Vx:fn}),d,s1,s2).xc);
      if(xc<=0&&etrOk(e,d,s2,e.V)){o={d,s1:s2,s2:null,xc:e.Lh};e.info=['Φ{0}@{1} suffit dès l’appui',d,s2];}else if(xc<e.Lh)o={d,s1,s2,xc:Math.max(50,xc)};else e.info=['Φ{0}@{1} sur toute la demi-portée',d,s1];}}
  m2EtrFin(e,o,e.fs||[],e.Lh);if(e.z&&e.z.Vcs2<e.z.Vxc-1e-6&&!pb.includes('Vcs < V'))pb.push('Vcs < V');return{sh:e,txt:e.txt,A:e.Asv_s,ok:!pb.length,msg:pb.join(', ')};}
function m2VPot(pot,txt,D){const g=groupes(txt);if(!g.length)return{bad:'format attendu : 8Φ20'};const c=D.poteau,n=g.reduce((a,x)=>a+x.n,0),d=Math.max(...g.map(x=>x.d)),A=g.reduce((a,x)=>a+x.n*area(x.d),0),pb=[];
  if(g.length>1&&g.some(x=>x.d!==d))pb.push('un seul diamètre pour les barres du poteau');
  if(n<4||n%4)pb.push('4, 8, 12 ou 16 barres, réparties sur les quatre faces');else{const k=n/4+1,spc=(c-2*(20+8+d/2))/(k-1);if(spc>300)pb.push('écartement des barres > 300 mm');if(spc-d<50)pb.push('barres trop serrées : moins de 50 mm entre elles');if(k*area(d)/pot.A<0.002-1e-9)pb.push('ρ par face < 0,2 %');}
  if(d<12)pb.push('Φ < 12');const rok=!pb.length,Nu=0.9*pot.phi*(D.fc*pot.A+D.fy*A)/1e3;if(A<pot.Asret-1e-6)pb.unshift('section insuffisante');if(Nu<pot.Nmax)pb.push('Nu < N');
  if(n>=4&&!(n%4)&&pot.cols&&pot.cols.some(q=>m2PotFC(D,q,A,(n/4+1)*area(d),d).q>1+1e-9))pb.push('flexion composée : N > Nu');
  return{txt:`${n}Φ${d}`,A,Nu,rok,ok:!pb.length,msg:pb.join(', '),n,d};}
function m2Mine(o,v){o.sw={prop:o.prop,Apr:o.Apr};o.prop=v.txt;o.Apr=v.A;o.mine=1;o.pok=v.ok;o.pmsg=v.msg;return o;}
function m2MineSh(sh,v){return Object.assign(v.sh,{sw:{txt:sh.txt,lab:m2EtrLab(sh)},mine:1,pok:v.ok,pmsg:v.msg});}
function m2PoseS(S,P,bad){for(const T of S.T)for(const c of['s','l']){const k=`lb:${T.key}:${c}`;if(!P[k])continue;const v=m2VPas(T[c],P[k],S.smax);if(v.bad)bad[k]=v.bad;else m2Mine(T[c],v);}
  for(const d of['x','y']){const k=`ap:${d}`,a=S.appuis[d];if(!a||!P[k])continue;const v=m2VPas(a,P[k],S.smax);if(v.bad){bad[k]=v.bad;continue;}m2Mine(a,v);for(const x of S.A)if(x.dir===d&&x.fe)m2Mine(x.fe,m2VPas(x.fe,P[k],S.smax));}}
function m2PoseB(B,P,bad){for(const b of B){for(const r of b.rows){const k=`kl:${b.nom}:${r.section}`;if(!P[k])continue;const v=m2VFlex(r,P[k],b.b);if(v.bad)bad[k]=v.bad;else m2Mine(r,v);}
  const k=`kl:${b.nom}:V`;if(P[k]){const v=m2VEtr(b.sh,P[k]);if(v.bad)bad[k]=v.bad;else b.sh=m2MineSh(b.sh,v);}}}
function m2PoseP(pot,P,D,bad){if(!P.kz)return;const v=m2VPot(pot,P.kz,D);if(v.bad){bad.kz=v.bad;return;}pot.sw={prop:pot.prop,Apr:pot.Apr,Nu:pot.Nu,pn:pot.pn,pd:pot.pd};pot.prop=v.txt;pot.Apr=v.A;pot.Nu=v.Nu;pot.pn=v.n;pot.pd=v.d;pot.mine=1;pot.pok=v.ok;pot.prules=v.rok;pot.pmsg=v.msg;}
/* une file de poutres reçoit les barres posées sur son type, section par section (travée de rive, premier appui…), vérifiées avec ses propres efforts */
function m2PoseF(fl,R2){const P=R2.P||{},tp=R2.B.find(b=>b.list.includes(fl.p));if(!tp)return fl;const n=fl.n,kV=`kl:${tp.nom}:V`;let ch=false;
  for(const r of fl.tr){const k=`kl:${tp.nom}:${m2SecT(r.t,n)}`;if(P[k]){const v=m2VFlex(r,P[k],fl.b);if(!v.bad){m2Mine(r,v);ch=true;}}
    if(P[kV]){const v=m2VEtr(r.sh,P[kV]);if(!v.bad){r.sh=m2MineSh(r.sh,v);ch=true;}}}
  for(const a of fl.ap){const k=`kl:${tp.nom}:${m2SecA(a.s,n)}`;if(P[k]){const v=m2VFlex(a,P[k],fl.b);if(!v.bad){m2Mine(a,v);ch=true;}}}
  if(ch)fl.sig=[fl.dir,fl.b,fl.h,n,...(R2.D.vd||R2.D.dc?[fl.p.Ls.join()]:[]),...fl.tr.map(x=>x.prop+'/'+m2EtrLab(x.sh)),...fl.ap.map(x=>x.prop)].join('|');return fl;}
/* ---------- épure d'arrêt des chapeaux d'un type de poutre KL (GB 50010 §9.2.3), sur l'enveloppe des moments négatifs de ses files ----------
   le 2e lit est arrêté le premier, puis le 1er lit ; les 2Φ12 continues restent. Longueur requise depuis le nu, comparée à ln/3 (1er lit) et ln/4 (2e lit) de 22G101 ;
   la longueur retenue est la plus grande des deux */
function m2Epure(R2,B){const D=R2.D,hc=D.poteau,n=B.n,b=B.b,out=[],Af=2*area(12);if(n<2)return out;
  const muB=(A,h0)=>{let x=D.fy*A/(D.alpha1*D.fc*b);x=Math.min(x,xiB(D)*h0);return D.fy*A*(h0-x/2)/1e6;};
  for(const r of B.rows.filter(x=>x.ap)){const s=r.s!=null?r.s:r.section==='Premier appui intérieur (nu)'?1:(()=>{let m=0,iv=2;for(let q=2;q<=n-2;q++){const v=Math.max(...B.list.map(l=>-l.env.Mmin[q]));if(v>m){m=v;iv=q;}}return iv;})();
    const L=lits(r.prop,b,true).filter(l=>l.length),Al=L.map(l=>l.reduce((a,d)=>a+area(d),0)),h0=r.h0,Vc=0.7*D.ft*b*h0/1e3;
    const ln=Math.max(B.Ls[s-1],B.Ls[s])-hc;/* 22G101 : sur appui intérieur, la plus grande des deux portées libres voisines */
    for(const sd of[-1,1]){const t=sd<0?s-1:s,Lm=B.Ls[t],Mn=u=>{/* u : distance depuis l'axe de l'appui, mm */const xl=sd<0?Lm-u:u;let m=0;for(const l of B.list){const xs=l.env.xst[t],lo=l.env.Mlo[t],q=Math.max(0,Math.min(xs.length-2,Math.floor(xl/1000/(xs[1]-xs[0])))),w=(xl/1000-xs[q])/(xs[1]-xs[0]);m=Math.max(m,-(lo[q]*(1-w)+lo[q+1]*w));}return Math.max(0,m);};
      const V=Math.max(...B.list.map(l=>sd<0?l.env.Vg[s]:l.env.Vd[s])),xf=hc/2,pt=Mu=>{if(Mn(Lm/2)>Mu)return Infinity;for(let q=0;q<=1000;q++){const u=Lm/2-(Lm/2-xf)*q/1000;if(Mn(u)>Mu+1e-9)return u-xf;}return 0;};
      let A=Af+Al.reduce((a,v)=>a+v,0);const lays=[];
      for(const li of L.map((_,i)=>i).reverse()){const Aw=A,Ao=A-Al[li],Muw=muB(Aw,h0),Muo=muB(Ao,h0),d=Math.max(...L[li]),{la}=laDe(d,D),dnn=pt(Muo),fu=pt(Muw),dfu=Number.isFinite(fu)?fu:0;
        const calc=cs=>cs===1?Math.max(dnn+20*d,dfu+1.2*la):cs===2?Math.max(dnn+Math.max(h0,20*d),dfu+1.2*la+h0):Math.max(dnn+Math.max(1.3*h0,20*d),dfu+1.2*la+1.7*h0);
        let cas=V>Vc?2:1,Lr=calc(cas);if(Number.isFinite(Lr)&&Mn(xf+Lr)>1e-6){cas=3;Lr=calc(3);}
        const L22=li?ln/4:ln/3;lays.push({li,n:L[li].length,d,Muw,Muo,dnn,dfu,la,cas,Lr,L22,Lret:Number.isFinite(Lr)?Math.max(L22,Math.ceil(Lr/50)*50):Infinity,V,Vc,h0});A=Ao;}
      out.push({sec:r.section,s,sd,Mn,lays,Af,Muf:muB(Af,h0),ln,Lm});}}
  return out;}
/* longueurs retenues des chapeaux d'un appui de file (depuis le nu, gauche et droite), lit par lit : épure du type, ou ln/3 et ln/4 */
function m2ArrFile(R2,fl,a){const B=R2.B.find(b=>b.list.includes(fl.p)),ln=Math.max(fl.Ls[a.s-1]||0,fl.Ls[a.s]||0)-R2.D.poteau,def=li=>li?ln/4:ln/3;if(!B)return li=>[def(li),def(li)];
  const E=B._ep||(B._ep=m2Epure(R2,B)),sec=m2SecA(a.s,fl.n),e0=E.find(x=>x.sec===sec),mir=sec==='Premier appui intérieur (nu)'&&!!e0&&a.s!==e0.s;
  const get=(sd,li)=>{const e=E.find(x=>x.sec===sec&&x.sd===sd),l=e&&e.lays.find(y=>y.li===li);return l&&Number.isFinite(l.Lret)?l.Lret:def(li);};
  return li=>mir?[get(1,li),get(-1,li)]:[get(-1,li),get(1,li)];}

/* ---------- poteaux en flexion composée (GB 50010 §6.2.3–6.2.4, §6.2.17, §6.2.21) ----------
   Au nœud, les poutres de part et d’autre ne s’équilibrent pas : ΔM = Mg − Md, moments d’encastrement parfait des deux travées (q l²/12 avec la charge équivalente),
   Q d’un seul côté pour le plus grand écart. Le nœud partage ΔM selon la raideur 4EI/l des barres qui s’y rencontrent : poutres avec la dalle, I = 2 I0
   (1,5 I0 en rive) ; poteau sous le plancher, pied encastré ; poteau au-dessus (s’il y a plusieurs niveaux) compté à 0,9 (méthode des étages).
   Le poteau sous le plancher reçoit μ ΔM en tête et la moitié en pied ; e0 = M / N, puis 2e ordre, ea et flexion déviée comme au Modèle 1. */
function m2Noeuds(D,cols){const c=D.poteau,kc=4*(c**4/12)/(D.H*1000),ka=D.n_niv>1?0.9*kc:0,kb=(p,t)=>4*((p.rive?1.5:2)*p.b*p.h**3/12)/(p.Ls[t]*1000);
  const nd=(p,s)=>{const n=p.n,fem=(t,q)=>t<0||t>=n?0:(p.gGt[t]+(q?p.qQt[t]:0))*p.Ls[t]*p.Ls[t]/12,a=[fem(s-1,true),fem(s,false)],b=[fem(s-1,false),fem(s,true)],
      g=Math.abs(a[0]-a[1])>=Math.abs(b[0]-b[1])?a:b,dM=Math.abs(g[0]-g[1]),nb=(s>0?1:0)+(s<n?1:0),kB=kb(p,Math.min(s,n-1)),kS=(s>0?kb(p,s-1):0)+(s<n?kb(p,s):0),Sk=(p.irr?kS:nb*kB)+kc+ka,mu=kc/Sk,Mt=mu*dM;
    return{Mg:g[0],Md:g[1],dM,nb,kB,kc,ka,mu,Mt,Mb:Mt/2};};
  for(const q of cols){q.mx=nd(q.lx.p,q.lx.s);q.my=nd(q.ly.p,q.ly.s);}}
function m2PotFC(D,q,As,As1,d){const c=D.poteau,as=28+d/2,Nu0=(D.fc*c*c+D.fy*As)/1e3,N=q.N,dy=excDir(N,q.mx.Mt,q.mx.Mb,c,as,D),dz=excDir(N,q.my.Mt,q.my.Mb,c,as,D);
  const Nux=nuExc(c,as,As1,dy.ei,D),Nuy=nuExc(c,as,As1,dz.ei,D),Nu=1/(1/Nux+1/Nuy-1/Nu0);return{N,dy,dz,Nux,Nuy,Nu0,Nu,q:N/Nu,as};}
/* le poteau le plus sollicité de chaque type, avec le ferraillage retenu (ou « mes barres ») */
function m2PotFCf(D,pot){if(!pot.pn){pot.fc=[];pot.qfc=Infinity;pot.fw=null;return;}const k=pot.pn/4+1,W={};
  for(const q of pot.cols){const r=Object.assign({t:q.t,i:q.i,j:q.j,mx:q.mx,my:q.my},m2PotFC(D,q,pot.Apr,k*area(pot.pd),pot.pd));if(!W[q.t]||r.q>W[q.t].q)W[q.t]=r;}
  pot.fc=['coin','rive','intérieur'].map(x=>W[x]).filter(Boolean);pot.fw=pot.fc.reduce((a,b)=>!a||b.q>a.q?b:a,null);pot.qfc=pot.fw?pot.fw.q:0;}
const m2Lt2=k=>'ABCDEFGHIJK'[k];
