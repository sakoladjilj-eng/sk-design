/* ================= Modèles 21 et 22 : halle en acier, partie commune =================
   Fermes trapézoïdales en doubles cornières sur poteaux encastrés, pannes, contreventements.
   Ici : géométrie, profilés (calculés à partir de leurs dimensions), efforts par la méthode des déplacements, nœuds et soudures.
   Les règles sont ailleurs : ac21.js pour les normes chinoises (GB 50017), ac22.js pour l'Eurocode 3. Rien n'est mélangé. */
const ACE=206000;
/* ---------- 1. profilés : tout est calculé à partir des dimensions, en mm ---------- */
/* cornière à ailes égales : r congé, r1 arrondi des bouts */
function acCor(b,t,r,r1){const c=1-Math.PI/4,A=[[b*t,b/2,t/2,b*b*b*t/12,b*t*t*t/12],[t*(b-t),t/2,t+(b-t)/2,t*t*t*(b-t)/12,t*Math.pow(b-t,3)/12],[c*r*r,t+.2234*r,t+.2234*r,.00755*r**4,.00755*r**4],[-c*r1*r1,b-.2234*r1,t-.2234*r1,0,0],[-c*r1*r1,t-.2234*r1,b-.2234*r1,0,0]];
  const S=A.reduce((s,a)=>s+a[0],0),z=A.reduce((s,a)=>s+a[0]*a[2],0)/S,I=A.reduce((s,a)=>s+a[4]+a[0]*a[2]*a[2],0)-S*z*z,P=A.reduce((s,a)=>s+a[0]*a[1]*a[2],0)-S*z*z;
  return{ty:'L',b,t,r,r1,A:S,z,I,i:Math.sqrt(I/S),iv:Math.sqrt((I-Math.abs(P))/S),iu:Math.sqrt((I+Math.abs(P))/S),It:(2*b-t)*t**3/3,kg:S*7.85e-3,nom:`L${b}×${t}`};}
/* deux cornières dos à dos, écartées de a (le gousset) : x dans le plan de la ferme, y hors du plan */
function ac2L(q,a){const A=2*q.A,Iy=2*(q.I+q.A*Math.pow(q.z+a/2,2));return{ty:'2L',q,a,b:q.b,t:q.t,A,ix:q.i,iy:Math.sqrt(Iy/A),I:2*q.I,Iy,z:q.z,It:2*q.It,kg:2*q.kg,nom:`2L${q.b}×${q.t}`};}
/* profilé en H ou en I laminé */
function acHp(nom,h,b,tw,tf,r){const c=4-Math.PI,hi=h-2*tf,A=2*b*tf+hi*tw+c*r*r,Ix=(b*h**3-(b-tw)*hi**3)/12+.03*r**4+.2146*r*r*Math.pow(hi-.4468*r,2),Iy=(2*tf*b**3+hi*tw**3)/12+.03*r**4+.2146*r*r*Math.pow(tw+.4468*r,2);
  const d1=((tf+r)**2+(r+.25*tw)*tw)/(2*r+tf),al=-.042+.2204*tw/tf+.1355*r/tf-.0865*r*tw/tf/tf-.0725*tw*tw/tf/tf,It=2/3*b*tf**3+hi*tw**3/3+2*al*d1**4,Wpx=tw*h*h/4+(b-tw)*(h-tf)*tf+c/2*r*r*hi+(3*Math.PI-10)/3*r**3,Wpy=b*b*tf/2+hi/4*tw*tw+r**3*(10/3-Math.PI)+(2-Math.PI/2)*tw*r*r;
  return{ty:'H',nom,h,b,tw,tf,r,A,I:Ix,Iy,Wx:Ix/(h/2),Wy:Iy/(b/2),ix:Math.sqrt(Ix/A),iy:Math.sqrt(Iy/A),It,Iw:Iy*Math.pow(h-tf,2)/4,Wpx,Wpy,Av:Math.max(A-2*b*tf+(tw+2*r)*tf,hi*tw),kg:A*7.85e-3};}
const acTb=(d,t)=>{const A=Math.PI*(d-t)*t,I=Math.PI*(d**4-(d-2*t)**4)/64;return{ty:'O',nom:`Ø${d}×${String(t).replace('.',',')}`,d,t,A,I,i:Math.sqrt(I/A),kg:A*7.85e-3};};
const acLs=(T,fr1)=>T.flatMap(([b,r,...E])=>E.map(t=>acCor(b,t,r,fr1(t,r)))).sort((a,b)=>a.A-b.A);
/* GB/T 706 : cornières ; GB/T 11263 : profilés H laminés (HW larges, HM moyens, HN étroits) */
const ACGB={L:acLs([[45,5,4,5],[50,5.5,4,5,6],[56,6,5,8],[63,7,5,6,8],[70,8,5,6,7,8],[75,9,6,7,8,10],[80,9,6,7,8,10],[90,10,6,7,8,10,12],[100,12,7,8,10,12,14,16],[110,12,8,10,12,14],[125,14,8,10,12,14],[140,14,10,12,14,16],[160,16,10,12,14,16],[180,16,12,14,16,18],[200,18,14,16,18,20,24]],t=>t/3),
  H:[['HW100×100',100,100,6,8,8],['HW125×125',125,125,6.5,9,8],['HW150×150',150,150,7,10,8],['HW175×175',175,175,7.5,11,13],['HW200×200',200,200,8,12,13],['HW250×250',250,250,9,14,13],['HW300×300',300,300,10,15,13],['HW350×350',350,350,12,19,13],['HW400×400',400,400,13,21,22],['HM150×100',148,100,6,9,8],['HM200×150',194,150,6,9,8],['HM250×175',244,175,7,11,13],['HM300×200',294,200,8,12,13],['HM350×250',340,250,9,14,13],['HM400×300',390,300,10,16,13],['HM450×300',440,300,11,18,13],['HM500×300',488,300,11,18,13],['HM600×300',588,300,12,20,13],['HN200×100',200,100,5.5,8,8],['HN250×125',250,125,6,9,8],['HN300×150',300,150,6.5,9,13],['HN350×175',350,175,7,11,13],['HN400×200',400,200,8,13,13],['HN450×200',450,200,9,14,13],['HN500×200',500,200,10,16,13],['HN600×200',600,200,11,17,13],['HN700×300',700,300,13,24,18],['HN800×300',800,300,14,26,18],['HN900×300',900,300,16,28,18]].map(a=>acHp(...a)).sort((a,b)=>a.kg-b.kg),
  P:[['HN100×50',100,50,5,7,8],['HN125×60',125,60,6,8,8],['HN150×75',150,75,5,7,8],['HN175×90',175,90,5,8,8],['HN200×100',200,100,5.5,8,8],['HN250×125',250,125,6,9,8],['HN300×150',300,150,6.5,9,13],['HN350×175',350,175,7,11,13],['HN400×200',400,200,8,13,13]].map(a=>acHp(...a)).sort((a,b)=>a.kg-b.kg)};
/* EN 10056-1 : cornières ; HEA, HEB et IPE */
const ACEC={L:acLs([[50,7,5,6],[60,8,5,6,8],[70,9,6,7],[75,9,6,8],[80,10,8,10],[90,11,7,8,9,10],[100,12,8,10,12],[120,13,10,12],[130,14,12],[150,16,12,15,18],[180,18,16,18],[200,18,16,18,20,24]],(t,r)=>r/2),
  H:[[100,96,5,8,12],[120,114,5,8,12],[140,133,5.5,8.5,12],[160,152,6,9,15],[180,171,6,9.5,15],[200,190,6.5,10,18],[220,210,7,11,18],[240,230,7.5,12,21],[260,250,7.5,12.5,24],[280,270,8,13,24],[300,290,8.5,14,27],[320,310,9,15.5,27],[340,330,9.5,16.5,27],[360,350,10,17.5,27],[400,390,11,19,27],[450,440,11.5,21,27],[500,490,12,23,27],[550,540,12.5,24,27],[600,590,13,25,27]].map(([n,h,w,t,r])=>acHp('HEA '+n,h,Math.min(300,n),w,t,r)).concat([[100,6,10,12],[120,6.5,11,12],[140,7,12,12],[160,8,13,15],[180,8.5,14,15],[200,9,15,18],[220,9.5,16,18],[240,10,17,21],[260,10,17.5,24],[280,10.5,18,24],[300,11,19,27],[320,11.5,20.5,27],[340,12,21.5,27],[360,12.5,22.5,27],[400,13.5,24,27],[450,14,26,27],[500,14.5,28,27],[550,15,29,27],[600,15.5,30,27]].map(([n,w,t,r])=>acHp('HEB '+n,n,Math.min(300,n),w,t,r))),
  P:[[80,46,3.8,5.2,5],[100,55,4.1,5.7,7],[120,64,4.4,6.3,7],[140,73,4.7,6.9,7],[160,82,5,7.4,9],[180,91,5.3,8,9],[200,100,5.6,8.5,12],[220,110,5.9,9.2,12],[240,120,6.2,9.8,15],[270,135,6.6,10.2,15],[300,150,7.1,10.7,15],[330,160,7.5,11.5,18],[360,170,8,12.7,18],[400,180,8.6,13.5,21],[450,190,9.4,14.6,21],[500,200,10.2,16,21],[550,210,11.1,17.2,24],[600,220,12,19,24]].map(([h,b,w,t,r])=>acHp('IPE '+h,h,b,w,t,r))};
ACEC.H=ACEC.H.concat(ACEC.P.filter(p=>p.h>=200)).sort((a,b)=>a.kg-b.kg);
const ACTU=[[60,3],[76,3.5],[89,4],[102,4],[114,4],[127,4],[140,4.5],[159,5],[180,5],[203,6]].map(a=>acTb(...a));
const acCa=ec=>ec?ACEC:ACGB;
/* le texte tapé par l'utilisateur devient un profilé du catalogue */
function acLit(ec,ty,x,a){const s=String(x||'').toUpperCase().replace(/[*X]/g,'×').replace(/\s+/g,'').replace(/^2?∟/,'L').replace(/^2L/,'L').replace(/^[ΦØ]/,'Ø').replace(',','.'),C=acCa(ec),n=p=>p.nom.toUpperCase().replace(/\s+/g,'').replace(/^2L/,'L').replace(',','.');
  const L=ty==='ac2'?C.L:ty==='acL'?C.L:ty==='acH'?C.H:ty==='acI'?C.P:ACTU,p=L.find(p=>n(p)===s);return p?ty==='ac2'?ac2L(p,a):p:null;}
/* ---------- 2. géométrie de la halle, en m ---------- */
function acGeoH(D){const L=D.L,ip=D.pente/100,n=4*Math.ceil(L/12.2-1e-9),p=L/n,h0=D.h0,y=i=>h0+ip*p*Math.min(i,n-i),N=[],B=[],bn=(i,j,g,o)=>{const a=N[i],b=N[j];B.push(Object.assign({i,j,g,l:Math.hypot(b.x-a.x,b.y-a.y),no:B.length},o||{}));};
  for(let i=0;i<=n;i++)N.push({k:'t',i,x:i*p,y:y(i)});const bas={};for(let i=0;i<=n;i+=2){bas[i]=N.length;N.push({k:'b',i,x:i*p,y:0});}
  for(let i=0;i<n;i++)bn(i,i+1,'ms');for(let i=0;i<n;i+=2)bn(bas[i],bas[i+2],'mi');
  for(let i=1;i<n;i+=2){const g=i<n/2,a=g?i-1:i+1,b=g?i+1:i-1;bn(bas[a],i,i===1||i===n-1?'de':'di',{s:1});bn(i,bas[b],'di',{s:-1});}
  for(let i=0;i<=n;i+=2)bn(bas[i],i,'mo');
  return{L,ip,n,p,h0,hm:y(n/2),N,B,bas,pr:p*Math.hypot(1,ip),al:Math.atan(ip),W:D.nb*D.e};}
/* ---------- 3. ferme : barres articulées, appuis sur les poteaux (ressorts horizontaux) ---------- */
function acSolve(G,Ar,ks,E=ACE){const nd=G.N.length,n=2*nd,K=Array.from({length:n},()=>new Float64Array(n)),fx=[G.bas[0],G.bas[G.n]];
  for(const b of G.B){const a=G.N[b.i],c=G.N[b.j],x=(c.x-a.x)/b.l,y=(c.y-a.y)/b.l,k=E*1e-3*Ar(b.g)/b.l,d=[2*b.i,2*b.i+1,2*b.j,2*b.j+1],v=[-x,-y,x,y];for(let r=0;r<4;r++)for(let s=0;s<4;s++)K[d[r]][d[s]]+=k*v[r]*v[s];}
  for(const i of fx)K[2*i][2*i]+=ks;const bl=fx.map(i=>2*i+1),li=[...Array(n).keys()].filter(i=>!bl.includes(i)),m=li.length,A=li.map(i=>Float64Array.from(li,j=>K[i][j]));
  /* décomposition de Cholesky, une fois pour tous les cas */
  const C=A.map(r=>Float64Array.from(r));for(let j=0;j<m;j++){let s=C[j][j];for(let k=0;k<j;k++)s-=C[j][k]**2;if(!(s>1e-9))return null;const q=Math.sqrt(s);C[j][j]=q;for(let i=j+1;i<m;i++){let z=C[i][j];for(let k=0;k<j;k++)z-=C[i][k]*C[j][k];C[i][j]=z/q;}}
  return F=>{const z=new Float64Array(m),u=new Float64Array(n);for(let i=0;i<m;i++){let s=F[li[i]];for(let k=0;k<i;k++)s-=C[i][k]*z[k];z[i]=s/C[i][i];}for(let i=m-1;i>=0;i--){let s=z[i];for(let k=i+1;k<m;k++)s-=C[k][i]*z[k];z[i]=s/C[i][i];}li.forEach((i,k)=>u[i]=z[k]);
    const N=G.B.map(b=>{const a=G.N[b.i],c=G.N[b.j],x=(c.x-a.x)/b.l,y=(c.y-a.y)/b.l;return E*1e-3*Ar(b.g)/b.l*(x*(u[2*b.j]-u[2*b.i])+y*(u[2*b.j+1]-u[2*b.i+1]));}),Rv=bl.map((r,q)=>{let s=-F[r];G.B.forEach((b,k)=>{const a=G.N[b.i],c=G.N[b.j],y=(c.y-a.y)/b.l;if(b.i===fx[q])s-=N[k]*y;if(b.j===fx[q])s+=N[k]*y;});return s;});
    return{N,u,Rv,dx:fx.map(i=>u[2*i])};};}
/* forces aux nœuds : g(i) charge par m² de plan vers le bas au nœud haut i ; w poussée sur les deux versants, vers le haut */
function acCas(G,e,q){const F=new Float64Array(2*G.N.length);for(let i=0;i<=G.n;i++){const s=(i&&i<G.n?1:.5)*G.p*e;if(q.g)F[2*i+1]-=q.g*s;if(q.s){const c=q.s,m=G.n/2;F[2*i+1]-=s*(i===m?(c[0]+c[1])/2:i<m?c[0]:c[1]);}if(q.w){const m=G.n/2,c=q.w;/* perpendiculaire au toit */const P=(i===m?(c[0]+c[1])/2:i<m?c[0]:c[1])*s;F[2*i+1]+=P;F[2*i]+=P*G.ip*(i===m?0:i<m?-1:1);}}
  if(q.f)F[2*G.bas[0]]-=q.f*G.L*e/2,F[2*G.bas[G.n]]-=0;if(q.H)for(const[i,v]of q.H)F[2*i]+=v;if(q.P)for(const[i,v]of q.P)F[2*i+1]-=v;return F;}
/* ---------- 4. familles de barres de la ferme ---------- */
const ACF={ms:'Membrure haute',mi:'Membrure basse',de:'Diagonales de rive',di:'Diagonales',mo:'Montants'},ACG=Object.keys(ACF);
/* points tenus de la membrure basse hors du plan : tous les k intervalles bas */
function acTenu(G,k){const m=G.n/2,T=[0];for(let i=m;i>0;i-=k)T.push(i);for(let i=m;i<G.n;i+=k)T.push(i);T.push(G.n);return[...new Set(T)].sort((a,b)=>a-b);}
/* le plus grand de chaque taux, et la barre ou le cas qui le donne */
const acMx=(M,o,K)=>{for(const k of K)if(o[k]!=null&&(!M[k]||o[k]>M[k][0]))M[k]=[o[k],o];return M;};
const acTnk=G=>{const m=G.n/2,o=[m];for(const k of[4,2])if(k<m&&!o.includes(k))o.push(k);return o;};
/* efforts extrêmes de chaque barre, sur toutes les combinaisons de la ferme */
function acEnv(G,Cb,key){return G.B.map((b,k)=>{let t=0,c=0,kt='',kc='';for(const C of Cb){const N=C[key||'r'].N[k];if(N>t){t=N;kt=C.k;}if(N<c){c=N;kc=C.k;}}return{t,c,kt,kc};});}
/* ---------- 5. nœuds : soudures, recul des barres, gousset ---------- */
/* W(N, q) : règle de la norme, rend {h1, l1, h2, l2} : talon puis bout d'aile, longueurs arrondies à 10 mm */
function acNoeud(R,no){const G=R.G,n=G.N[no],ht=n.k==='t',V=[],J=20;const P=g=>R.pr[g];for(const b of G.B){if(b.i!==no&&b.j!==no)continue;const o=G.N[b.i===no?b.j:b.i],ux=(o.x-n.x)/b.l,uy=(o.y-n.y)/b.l,E=R.env[b.no];V.push({b,g:b.g,q:P(b.g),ux,uy,N:Math.max(E.t,-E.c),E});}
  const ch=V.filter(v=>v.g==='ms'||v.g==='mi'),am=V.filter(v=>v.g!=='ms'&&v.g!=='mi').sort((a,b)=>(b.g==='mo')-(a.g==='mo')),cq=ch[0].q,zc=cq.z,bc=cq.b,ix=ch.length?ch.reduce((s,c)=>s+(c.ux>0?c.uy/c.ux:0)+(c.ux<0?c.uy/c.ux:0),0)/ch.length:0;
  /* côté de l'âme : pour la membrure haute le talon est en haut, pour la basse il est en bas */
  const sg=ht?-1:1,ed=(x,y)=>{/* distance au bord intérieur de la membrure, positive côté treillis */let d=1e9;for(const c of ch){const nx=-c.uy*(c.ux>0?1:-1)*sg,ny=Math.abs(c.ux)*sg,s=x*c.ux+y*c.uy;if(s<-1&&ch.length>1)continue;d=Math.min(d,x*nx+y*ny-(bc-zc));}return d;};
  for(const v of am){const q=v.q,up=v.ux===0?[v.uy>0?-1:1,0]:[-v.uy*Math.sign(v.ux),Math.abs(v.ux)];/* talon en haut */v.h=up;v.a1=q.z;v.a2=q.b-q.z;v.w=R.W(Math.max(v.N,0),q,R.tg);
    const pt=(d,s)=>[d*v.ux+s*up[0],d*v.uy+s*up[1]];v.pt=pt;let d=0;const ok=d=>{for(const s of[v.a1,-v.a2]){const[x,y]=pt(d,s);if(ed(x,y)<J)return false;for(const o of am){if(o===v||o.d==null)continue;const a=x*o.ux+y*o.uy,t=x*o.h[0]+y*o.h[1];if(a>o.d-J&&t<o.a1+J&&t>-o.a2-J)return false;}}
      for(const o of am){if(o===v||o.d==null)continue;for(const s of[o.a1,-o.a2]){const[x,y]=o.pt(o.d,s),a=x*v.ux+y*v.uy,t=x*v.h[0]+y*v.h[1];if(a>d-J&&t<v.a1+J&&t>-v.a2-J)return false;}}return true;};while(!ok(d)&&d<900)d+=5;v.d=d;}
  /* gousset : enveloppe convexe des bouts soudés et de la membrure */
  const Q=[],mg=15;for(const v of am){Q.push(v.pt(v.d+v.w.l1,v.a1+mg),v.pt(v.d+v.w.l2,-v.a2-mg),v.pt(v.d,v.a1+mg),v.pt(v.d,-v.a2-mg));}
  const xs=Q.map(p=>p[0]),x0=Math.min(-60,...xs),x1=Math.max(60,...xs),yc=(x,d)=>{const c=ch.length>1?ch.find(c=>x<0?c.ux<0:c.ux>0):ch[0];return x*c.uy/c.ux-sg*d;},top=ht?zc-10:zc+12;
  const H=[...Q,[x0,yc(x0,top)],[x1,yc(x1,top)],...(ch.length>1?[[0,yc(0,top)]]:[])],po=acHull(H),lo=x1-x0;
  const Ns=ch.map(c=>c.N),dN=ch.length>1?Math.max(...R.Cb.map(C=>Math.abs(C.r.N[ch[0].b.no]-C.r.N[ch[1].b.no]))):0,Pn=ht?Math.max(...R.Cb.map(C=>Math.abs(C.Pn(n.i)))):0;
  return{no,n,ht,ch,am,x0,x1,po,lo,dN,Pn,bc,zc,t:R.tg,w:Math.ceil((Math.max(...po.map(p=>p[0]))-Math.min(...po.map(p=>p[0])))/10)*10,h:Math.ceil((Math.max(...po.map(p=>p[1]))-Math.min(...po.map(p=>p[1])))/10)*10,ar:acAire(po),nom:(ht?'H':'B')+n.i};}
function acHull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),f=L=>{const H=[];for(const p of L){while(H.length>1&&c(H[H.length-2],H[H.length-1],p)<=0)H.pop();H.push(p);}H.pop();return H;};return f(P).concat(f(P.slice().reverse()));}
const acAire=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1];},0))/2;
/* ---------- 6. moteur commun : K = règles de la norme ---------- */
const ACLIM={L:[9,42],e:[4,9],nb:[2,24],H:[3.5,16],pente:[0,40],h0:[.8,4],g_t:[.1,4],g_s:[0,2],g_m:[0,2],q_t:[0,3],sn:[0,6],w0:[.2,1.5],vb:[16,50],psiq:[0,1],gG:[1,1.6],gQ:[1,1.7],gW:[1,1.7],hr:[0,6]};
const ACDEF={v:1,L:24,e:6,nb:8,H:8,pente:10,h0:0,g_t:.3,g_s:.15,g_m:.25,tk:0,tb:0,man:{}};
const acH0=D=>Math.ceil(Math.max(D.L/18,D.L/8-D.pente/100*D.L/2)*10-1e-6)/10;
const acAtt=(K,D)=>{const C=K.cas(D);return C;};
function acCalc(I,P0,K){const D=Object.assign({},K.DEF,I);for(const k in ACLIM)if(k in D&&k!=='h0'){const v=+D[k],[a,b]=ACLIM[k];D[k]=Number.isFinite(v)?Math.max(a,Math.min(b,v)):K.DEF[k];}D.nb=Math.round(D.nb);D.L=Math.round(D.L*100)/100;const h0a=acH0(D);D.h0=I.man&&I.man.h0&&+I.h0>0?Math.max(.8,Math.min(4,+I.h0)):h0a;
  const R={D,ec:!!K.ec,P:P0||{},pbad:{},K,lines:[],cel:[],els:[]},G=R.G=acGeoH(D),ec=K.ec,Cat=acCa(ec),M=K.mat(D);R.M=M;R.nF=D.nb+1;
  /* profilés imposés par l'utilisateur */
  const TY={ms:'ac2',mi:'ac2',de:'ac2',di:'ac2',mo:'ac2',po:'acH',pa:'acI',cv:'acL',ct:'acL',ti:'acO'},tg=()=>R.tg||10,mine=k=>{const x=R.P[k];if(!x)return null;const p=acLit(ec,TY[k],x,tg());if(!p){R.pbad[k]=K.fmt[TY[k]];return null;}return p;};
  const LD=R.LD=K.ch(D,G),pr=R.pr={},au=R.au={},dt=R.dt={};R.tg=10;
  for(const g of ACG)pr[g]=ac2L(Cat.L.find(q=>q.b>=70),10);pr.po=Cat.H.find(h=>h.ix>120)||Cat.H[Cat.H.length-1];
  /* pannes : elles ne dépendent que du toit */
  const ch=(k,L,ve)=>{const m=mine(k);let a=null,z=null;for(const q of L){const v=ve(q);if(v.u<=1+1e-9){a=q;z=v;break;}}if(!a){a=L[L.length-1];z=ve(a);}au[k]=a;pr[k]=m||a;dt[k]=m?ve(m):z;dt[k].mine=!!m;return pr[k];};
  ch('pa',Cat.P,q=>K.panne(R,q));
  let gF=.12;R.it=0;
  const faire=kt=>{R.T=acTenu(G,kt);R.kt=kt;
    for(let it=0;it<5;it++){R.it++;R.gp=pr.pa.kg*9.81e-3/G.pr;R.gF=gF;R.ks=3*K.E*1e-9*pr.po.I/Math.pow(D.H,3);const S=acSolve(G,g=>pr[g].A,R.ks,K.E);if(!S){R.inst=1;return;}
      R.S=S;K.comb(R,S);R.env=acEnv(G,R.Cb);R.tg=K.tg(R);
      let bouge=0;for(const g of ACG){const a=pr[g].nom,La=Cat.L.filter(q=>q.b>=(g==='mo'?50:g==='di'?56:63)).map(q=>ac2L(q,R.tg));ch(g,La,q=>K.barre(R,g,q));if(pr[g].nom!==a)bouge=1;}
      const a=pr.po.nom;ch('po',Cat.H.filter(h=>h.h>=140),q=>K.poteau(R,q));if(pr.po.nom!==a)bouge=1;const kg=G.B.reduce((s,b)=>s+pr[b.g].kg*b.l,0)*1.06,g2=kg*9.81e-3/(D.L*D.e);if(Math.abs(g2-gF)<.0015&&!bouge&&it)break;gF=g2;}
    R.kgF=G.B.reduce((s,b)=>s+pr[b.g].kg*b.l,0);};
  /* lignes de tenue du bas : le moins possible, tant que l'acier n'augmente pas */
  const O=acTnk(G);let best=null;if(D.tk&&O.includes(+D.tk))faire(+D.tk);else for(const k of O){faire(k);if(R.inst)break;const ko=ACG.some(g=>dt[g].u>1+1e-9),li=(acTenu(G,k).length-2)*D.nb*D.e*8.4/R.nF,t=R.kgF+li+(ko?1e6:0);if(!best||t<best.t-1)best={t,k};}if(best&&!R.inst&&R.kt!==best.k)faire(best.k);
  if(R.inst)return R;
  ch('ti',ACTU,q=>K.tube(R,q));ch('cv',Cat.L,q=>K.tirant(R,q,'cv'));ch('ct',Cat.L,q=>K.tirant(R,q,'ct'));
  R.W=K.soud(R);R.nd=[];for(let i=0;i<=G.n/2;i++){R.nd.push(acNoeud(R,i));if(i%2===0)R.nd.push(acNoeud(R,G.bas[i]));}R.nd.sort((a,b)=>b.ht-a.ht||a.n.i-b.n.i);
  R.pied=K.pied(R);acRac(R);acListe(R);acFin(R);return R;}
/* raccords des membrures : deux demi-fermes assemblées au milieu, barres de 12 m au plus ; cornières de même taille soudées, à pleine résistance */
function acRac(R){const ns=2*Math.ceil(R.D.L/2/12.1)-1;R.rac={};for(const g of['ms','mi']){const q=R.pr[g],F=R.K.Npl(R,q),w=R.K.ras(R,F,q);R.rac[g]={n:ns,F,h:w.h,lw:w.lw,L:Math.ceil((2*(w.lw+2*w.h)+(g==='ms'?50:20))/10)*10};}}
/* vérifications : chaque profilé, la flèche, les soudures, les goussets, le pied */
function acFin(R){const{D,G,K}=R,add=xChk(R),pc=u=>`${f(u*100,0)} %`,P=(el,id,lab,u,val,o)=>add(el,id,lab,u<=1+1e-9,val,o);
  for(const l of R.lines){const d=R.dt[l.k];for(const[i,lab,u,val]of K.lst(R,l.k,d))P(l.k,l.k+'_'+i,()=>t(lab),u,val?val():pc(u),{k:l.k,msg:'Prends un profilé plus grand, ou rapproche les fermes.'});}
  R.fl=Math.max(...G.N.map((n,i)=>-R.serv.u[2*i+1]))*1e3;R.flq=Math.max(...G.N.map((n,i)=>-R.servQ.u[2*i+1]))*1e3;const[a,b]=K.fla;R.fm=D.L*1e3/a;R.fmq=b?D.L*1e3/b:0;P('fl','fl',()=>t('Flèche de la ferme'),R.fl/R.fm,`${f(R.fl,1)} ≤ ${f(R.fm,0)} mm`,{msg:'Augmente la hauteur de la ferme.'});if(b)P('fl','flq',()=>t('Flèche sous la neige seule'),R.flq/R.fmq,`${f(R.flq,1)} ≤ ${f(R.fmq,0)} mm`,{msg:'Augmente la hauteur de la ferme.'});
  for(const n of R.nd){const s=n.v=K.noeud(R,n);P('n'+n.no,'n'+n.no+'s',()=>t('Soudures des barres'),s.us,s.us>1?pc(s.us):t('longueurs suffisantes'),{msg:'Une barre trop chargée pour sa soudure : prends une cornière plus épaisse.'});P('n'+n.no,'n'+n.no+'g',()=>t('Gousset'),s.ug,`${f(s.sg,0)} ≤ ${f(s.fg,0)} N/mm²`,{msg:'Gousset trop mince.'});P('n'+n.no,'n'+n.no+'m',()=>t('Soudure de la membrure'),s.um,`${f(s.tm,0)} ≤ ${f(s.fm,0)} N/mm²`,{msg:'Gousset trop court.'});}
  const q=R.pied;P('pi','pib',()=>t('Béton sous la platine'),q.uc,K.pib(q),{msg:'Platine trop petite.'});P('pi','pit',()=>t('Tiges d’ancrage'),q.ut,`${f(q.T,0)} kN, ${pc(q.ut)}`,{msg:'Ajoute des tiges.'});P('pi','pip',()=>t('Épaisseur de la platine'),q.up,`${q.t} mm, ${pc(q.up)}`,{msg:'Platine trop mince.'});}
/* ---------- 7. éléments, lignes de profilés, quantités ---------- */
function acListe(R){const D=R.D,G=R.G,ec=R.ec,pr=R.pr,TY={ms:'ac2',mi:'ac2',de:'ac2',di:'ac2',mo:'ac2',po:'acH',pa:'acI',cv:'acL',ct:'acL',ti:'acO'},C=(id,tab,fam,nm,sub)=>R.cel.push({id,tab,fam,nm:()=>t(nm),sub:()=>sub?sub():''});
  C('ch','charges','ch','Charges',()=>t('ce que porte une ferme, tous les {0} m',f(D.e,2)));
  for(const g of ACG)C(g,'ferme','fe',ACF[g],()=>`${G.B.filter(b=>b.g===g).length} × ${pr[g].nom}`);C('fl','ferme','fe','Flèche de la ferme',()=>t('sous les charges de service'));
  C('po','poteaux','po','Poteaux',()=>`${2*R.nF} × ${pr.po.nom}`);C('pi','poteaux','po','Pied de poteau',()=>t('platine et tiges d’ancrage'));
  C('pa','toit','to','Pannes',()=>`${acNpa(R)*D.nb} × ${pr.pa.nom}`);C('cv','toit','st','Croix de toiture',()=>pr.cv.nom);C('ct','toit','st','Croix de façade',()=>pr.ct.nom);C('ti','toit','st','Tubes de liaison',()=>pr.ti.nom);
  for(const n of R.nd)R.cel.push({id:'n'+n.no,tab:'noeuds',fam:'nd',nm:()=>acNdN(R,n),sub:()=>t('gousset de {0} mm',n.t)});
  const lg={ms:'Membrure haute',mi:'Membrure basse',de:'Diagonales de rive',di:'Diagonales',mo:'Montants',po:'Poteaux',pa:'Pannes',cv:'Croix de toiture',ct:'Croix de façade',ti:'Tubes de liaison'};
  for(const k in lg){const d=R.dt[k],p=pr[k],o={key:k,ty:TY[k],prop:p.nom,Apr:p.A,As_ret:d.u*p.A,un:'mm²',ok:d.u<=1+1e-9,pok:d.u<=1+1e-9,u:d.u,ver:x=>{const q=acLit(ec,TY[k],x,R.tg);return q?Object.assign({q},R.K.ver(R,k,q)):null;},M:0,eff:d.eff,mine:d.mine?1:0};if(d.mine)o.sw={prop:R.au[k].nom};R.lines.push({k,el:k,ty:TY[k],o,lab:()=>t(lg[k])});}
  R.els=R.lines.map(l=>({id:l.k,cel:l.k,fam:R.cel.find(c=>c.id===l.k).fam,nm:l.lab})).concat([{id:'pi',cel:'pi',fam:'po',nm:()=>t('Pied de poteau')}],R.nd.map(n=>({id:'n'+n.no,cel:'n'+n.no,fam:'nd',nm:()=>acNdN(R,n)})));
  R.X3=D.L;R.Y3=G.W;R.z0=0;R.wm3=Math.max(1e-6,...[...Array(G.N.length).keys()].map(i=>Math.hypot(R.serv.u[2*i],R.serv.u[2*i+1])));R.sgIds=[];R.sgOf=()=>null;}
/* deux pannes au faîtage, une de chaque côté */
const acNpa=R=>R.G.n+2;
const acNdN=(R,n)=>{const G=R.G,i=n.n.i;return n.ht?i===0?t('Nœud haut sur le poteau'):i===G.n/2?t('Faîtage'):t('Nœud haut {0}',i):i===0?t('Appui sur le poteau'):i===G.n/2?t('Nœud bas du milieu'):t('Nœud bas {0}',i);};
/* quantités : [famille, rôle, profil, longueur mm, nombre par élément, nombre d'éléments, kg/m] */
function acQte(R){if(R._q)return R._q;const D=R.D,G=R.G,pr=R.pr,Q=[],nf=R.nF,ad=(fam,cel,c,d,L,n,ne,km,o)=>{if(n>0&&L>0)Q.push(Object.assign({fam,cel,c,d,L:Math.round(L),n,ne,km,kg:km*Math.round(L)/1000*n*ne},o||{}));},rec=(b,no)=>{const s=G.N[no].i>G.n/2,i=s?G.n-G.N[no].i:G.N[no].i,N=R.nd.find(x=>x.n.k===G.N[no].k&&x.n.i===i);if(!N)return 30;const v=N.am.find(v=>Math.abs(Math.abs(v.b.l)-b.l)<1e-6&&v.g===b.g&&(G.N[v.b.i].i+G.N[v.b.j].i===(s?2*G.n-G.N[b.i].i-G.N[b.j].i:G.N[b.i].i+G.N[b.j].i)));return v?v.d:30;};
  for(const g of['ms','mi'])ad('fe',g,g,pr[g].nom,(g==='ms'?G.L*Math.hypot(1,G.ip):G.L)/2*1000-10,2,nf,pr[g].kg,{dem:1});
  const M=new Map();for(const b of G.B){if(b.g==='ms'||b.g==='mi')continue;const L=Math.round((b.l*1000-rec(b,b.i)-rec(b,b.j))/5)*5,k=b.g+'|'+L;M.set(k,(M.get(k)||0)+1);b.Lc=L;}for(const[k,n]of[...M].sort((a,b)=>ACG.indexOf(a[0].split('|')[0])-ACG.indexOf(b[0].split('|')[0])||+a[0].split('|')[1]-+b[0].split('|')[1])){const[g,L]=k.split('|');ad('fe',g,g,pr[g].nom,+L,n,nf,pr[g].kg);}
  /* goussets, fourrures, raccords */
  for(const n of R.nd){const k=n.n.i===G.n/2?1:2;ad('fe','n'+n.no,'go',`−${n.t}`,n.w,k,nf,n.ar*n.t*7.85e-6/(n.w/1000),{pl:`${n.w} × ${n.h} × ${n.t}`,tl:1});}
  const fo=acFour(R);for(const g of ACG){const n=fo[g];if(n.n)ad('fe',g,'fo',`−${R.tg}`,pr[g].b+20,n.n,nf,60*R.tg*7.85e-3,{pl:`60 × ${pr[g].b+20} × ${R.tg}`,tl:1});}
  for(const[g,r]of Object.entries(R.rac||{}))ad('fe',g,'ra',pr[g].q.nom,r.L,2*r.n,nf,pr[g].q.kg);
  ad('po','po','po',pr.po.nom,D.H*1000-R.pied.t-20,2,nf,pr.po.kg);const q=R.pied;ad('po','pi','pl',`−${q.t}`,q.L,2,nf,q.B*q.t*7.85e-3,{pl:`${q.L} × ${q.B} × ${q.t}`,tl:1});ad('po','pi','rd',`−${q.tr}`,q.hr,8,nf,q.br*q.tr*7.85e-3*.75,{pl:`${q.br} × ${q.hr} × ${q.tr}`,tl:1});ad('po','pi','an',`M${q.d}`,q.la,2*q.nb*2,nf,Math.PI*q.d*q.d/4*7.85e-3);ad('po','po','pt','−20',pr.po.h+20,2,nf,(pr.po.b+20)*20*7.85e-3,{pl:`${pr.po.h+20} × ${pr.po.b+20} × 20`,tl:1});
  ad('to','pa','pa',pr.pa.nom,D.e*1000-10,acNpa(R),D.nb,pr.pa.kg);if(R.dt.pa.nl)ad('to','pa','li','Ø12',G.pr*1000+60,R.dt.pa.nl*(G.n),D.nb,.888);
  const s=acStab(R);ad('st','cv','cv',pr.cv.nom,s.lcv*1000-200,s.ncv,1,pr.cv.kg);ad('st','ct','ct',pr.ct.nom,s.lct*1000-200,s.nct,1,pr.ct.kg);ad('st','ti','ti',pr.ti.nom,D.e*1000-60,s.nti,1,pr.ti.kg);if(s.nvv)ad('st','cv','vv',pr.cv.nom,s.lvv*1000-150,s.nvv,1,pr.cv.kg);
  return R._q=Q;}
/* fourrures entre les deux cornières : écart au plus kc·i comprimé, kt·i tendu, sur le rayon de la norme */
function acFour(R){const o={};for(const g of ACG){const q=R.pr[g].q;let n=0;for(const b of R.G.B){if(b.g!==g)continue;const c=R.env[b.no].c<-.5,[e,mi]=R.K.four(q,c);n+=Math.max(c?mi:1,Math.ceil(b.l*1000/e)-1);}const c=R.G.B.some(b=>b.g===g&&R.env[b.no].c<-.5);o[g]={n,e:R.K.four(q,c)[0]};}return o;}
/* stabilités : croix de toiture dans les travées de bout et tous les 60 m au plus, croix de façade dans les mêmes travées */
function acStab(R){const D=R.D,G=R.G,nx=D.nb<=3?1:2+Math.max(0,Math.ceil(G.W/60)-1),nl=Math.max(1,Math.ceil(D.H/(1.35*D.e))),pn=G.n/2,lc=Math.hypot(2*G.pr,D.e),tb=D.nb<=3?[Math.floor((D.nb-1)/2)]:[...new Set([...Array(nx).keys()].map(i=>Math.round(i*(D.nb-1)/(nx-1))))],T=acTenu(G,R.kt);
  return{nx:tb.length,tb,nl,lcv:lc,ncv:2*pn*tb.length,lct:Math.hypot(D.H/nl,D.e),nct:2*nl*2*tb.length,nti:T.length*D.nb+3*D.nb+(nl-1)*2*D.nb,lvv:Math.hypot(D.e/2,G.h0),nvv:2*3*tb.length};}
