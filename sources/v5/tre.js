/* ================= trémies : ouvertures dans la dalle (escalier, ascenseur, gaine), Modèles 1 et 2 =================
   Règles chinoises (GB 50010 ; trémie BD de l'atlas 22G101-1) :
   · côté < 300 mm : les barres de la dalle contournent le trou ;
   · 300 à 1000 mm : de chaque côté du trou, en bas et en haut, au moins 2Φ12 et au moins la moitié des barres coupées, prolongées de la ;
   · plus de 1000 mm : des poutres de bord entourent le trou. Elles portent la dalle voisine (lignes à 45° au Modèle 2, bande au Modèle 1),
     le mur ou le garde-corps et l'escalier, et s'appuient sur les poutres du plancher.
   Modèle 2 : les poutres KL et les poteaux reprennent les charges exactes du panneau percé. Modèle 1 : les L1 et KL1 voisines reçoivent des barres en plus. */
const TRTY={e:['Escalier',5000,2600,1],a:['Ascenseur',2000,2000,8],g:['Gaine',600,600,0]},TRG=7;/* TRG : poids moyen d'un escalier, kN/m² en plan */
const trQ=D=>D.ecT?(D.cat==='E1'?3:(ecat(D.cat)||[0,0,3])[2]):D.usg==='log'||D.usg==='elo'?2:3.5;
/* géométrie : position dans le panneau, côtés posés sur une poutre du plancher, classe du trou */
function trGeo(D,m){const o=[],bv=m===1?D.b_pp:D.b_y,bh=m===1?D.b_sec:D.b_x,big={};
  (D.tre||[]).forEach((T,n)=>{const i=+T.i,j=+T.j;if(!(i>=0&&i<D.nx&&j>=0&&j<D.ny&&T.a>0&&T.b>0))return;if(m===2&&!m2Has(D,i,j))return;const lx=D.lx[i],ly=D.ly[j],a=Math.min(+T.a,lx),b=Math.min(+T.b,ly);
    let x0=Math.max(0,Math.min(lx-a,+T.x||0)),y0=Math.max(0,Math.min(ly-b,+T.y||0)),x1=x0+a,y1=y0+b;const c=Math.max(a,b),cl=c<300?0:c<=1000?1:2,on={},tv=bv/2+60,th=bh/2+60;
    const L=m===1?[...Array(D.n_sec+1)].map((_,k)=>k*ly/D.n_sec):[0,ly];
    if(x0<=tv){x0=0;on.g=1;}if(lx-x1<=tv){x1=lx;on.d=1;}for(const v of L){if(Math.abs(y0-v)<=th){y0=v;on.b=1;}if(Math.abs(y1-v)<=th){y1=v;on.h=1;}}
    const g={n,T,m,i,j,lx,ly,x0,x1,y0,y1,a:x1-x0,b:y1-y0,cl,on,bv,bh,X:D.X[i],Y:D.Y[j],ty:TRTY[T.ty]?T.ty:'g',nom:`BD${n+1}`,L,w:Number.isFinite(+T.w)?+T.w:0,B:[],lig:[]};
    g.c={x0:D.X[i]+(on.g?bv/2:x0),x1:D.X[i]+(on.d?lx-bv/2:x1),y0:D.Y[j]+y0+(on.b?bh/2:0),y1:D.Y[j]+y1-(on.h?bh/2:0)};
    if(cl===2){const k=i+'_'+j;if(big[k])g.err='Deux grandes trémies dans le même panneau : réunis-les, ou mets-en une dans un autre panneau.';big[k]=1;}
    o.push(g);});return o;}
/* ---------- poutre sur deux appuis : charges caractéristiques g et q, longueurs en m, kN ----------
   uni : [a, b, g, q] réparties en kN/m ; sh : [a, L, c, g, q] dalle à 45° en kN/m² ; pts : [x, g, q] */
function trIso(L,B,D){const n=240,dx=L/n,wg=new Float64Array(n),wq=new Float64Array(n);
  for(const[a,b,g,q]of B.uni)for(let k=0;k<n;k++){const r=(Math.min(b,(k+1)*dx)-Math.max(a,k*dx))/dx;if(r>1e-9){wg[k]+=g*r;wq[k]+=q*r;}}
  for(const[a,l,c,g,q]of B.sh){if(!(l>1e-6&&c>1e-6))continue;const F=forme2(l,c,1);for(let k=0;k<n;k++){const x=(k+.5)*dx-a;if(x>0&&x<l){const v=F.fn(x);wg[k]+=g*v;wq[k]+=q*v;}}}
  const calc=(w,pi)=>{let T=0,S=0;for(let k=0;k<n;k++){T+=w[k]*dx;S+=w[k]*dx*(k+.5)*dx;}for(const p of B.pts){T+=p[pi];S+=p[pi]*p[0];}const RB=S/L,RA=T-RB,M=new Float64Array(n+1),V=new Float64Array(n+1);let v=RA,m=0;V[0]=RA;
      for(let k=0;k<n;k++){const x=(k+1)*dx;let vp=v-w[k]*dx,dm=(v+vp)/2*dx;for(const p of B.pts)if(p[0]>k*dx+1e-9&&p[0]<=x+1e-9){vp-=p[pi];dm-=p[pi]*(x-p[0]);}m+=dm;v=vp;M[k+1]=m;V[k+1]=v;}return{RA,RB,M,V,T};};
  const G=calc(wg,1),Q=calc(wq,2),M=G.M.map((v,k)=>D.gG*v+D.gQ*Q.M[k]);let km=0;M.forEach((v,k)=>{if(v>M[km])km=k;});const ra=[G.RA,Q.RA],rb=[G.RB,Q.RB],d=r=>D.gG*r[0]+D.gQ*r[1];
  return{L,ra,rb,VA:d(ra),VB:d(rb),V:Math.max(d(ra),d(rb)),M:M[km],Mx:M,xm:km*dx,Mg:G.M[km],Mq:Q.M[km],W:D.gG*G.T+D.gQ*Q.T};}
/* deux barres (ou plus) d'une section au moins égale à As */
function trBar(As,dm){for(const n of[2,3,4])for(const d of STD_D)if(d>=(dm||12)&&d<=25&&n*area(d)>=As-1e-6)return{n,d,A:n*area(d),txt:`${n}Φ${d}`};return{n:4,d:25,A:4*area(25),txt:'4Φ25'};}
/* barres du bas : 2Φ12 ou 2Φ14 suffisent pour une petite poutre, sinon le choix habituel des poutres */
const trCh=(As,b)=>As<=2*area(14)+1e-6?trBar(As):choixPoutre(As,b,false);
/* section d'une poutre de bord : flexion, effort tranchant, flèche et fissures ; la hauteur monte par pas de 50 mm */
function trDes(D,B,hmax){if(D.ecT)return trDesE(D,B,hmax);const r=B.r,L=r.L*1000,hd=D.h_dalle,h0=Math.max(300,Math.ceil(L/15/50)*50,Math.ceil((hd+150)/50)*50),top=Math.max(h0,hmax);let der=null;
  for(let h=Math.min(h0,top);h<=top;h+=50)for(const b of h<500?[200]:[250,300]){const hh=h-40-D.dCb,f=flexion(r.M,b,hh,D);if(!f.ok)continue;const e=etriers(r.V,b,hh,D,h);if(!Number.isFinite(e.Vcs)||r.V>e.lim)continue;
    const I=b*h**3/12,wel=5/48*r.M*(r.L)**2/(D.Ec*1e3*I*1e-12)*1000;for(let k=1;k<1.9;k+=.15){const As=Math.max(f.As,rhoMin(D)*b*h)*k,ch=trCh(As,b);if(!ch)break;
      const s=m2SgCore({part:'tr',nom:B.nom,b,h,bf:b,hf:0,As:ch.A,h0:hh,Md:Math.max(r.M,1e-3),fy:D.fy,prop:ch.txt,wel,l0:L,gk:Math.max(r.Mg,1e-3),qk:r.Mq,lu:9,gov:'',sec:''},D),fo=s.fser<=s.flim+1e-9,wo=!(s.wq>D.wlim+1e-9);
      const o={b,h,h0:hh,As0:f.As,As,xi:f.xi,prop:ch.txt,Apr:ch.A,sup:trBar(Math.max(f.As/4,226)).txt,e,fser:s.fser,flim:s.flim,wq:s.wq,ok:fo&&wo};if(o.ok)return Object.assign(B,o);if(!der||s.fser/s.flim<der.fser/der.flim)der=o;if(!wo)continue;break;}}
  return Object.assign(B,der||{b:200,h:top,h0:top-40-D.dCb,As0:NaN,As:NaN,prop:'—',Apr:NaN,sup:'2Φ12',e:etriers(r.V,200,top-40-D.dCb,D,top),ok:false});}
/* étriers en plus dans la poutre qui porte, de chaque côté de l'appui (GB 50010 §9.2.11) */
function trSus(F,D,d){const n=Math.max(2,Math.ceil(F*1e3/(2*2*area(d||8)*(D.fyv||D.fyd))));return{n,d:d||8,F};}
/* noms : mêmes section, barres et longueur = même nom */
function trNoms(TR,k0){let k=k0;const S={};for(const o of TR)for(const B of o.B){const s=[B.b,B.h,B.prop,B.sup,B.e.txt,Math.round(B.r.L*100)].join('|');B.nom=S[s]||(S[s]=`L${++k}`);}return TR;}
/* charges d'escalier : portées par les deux petits côtés (kN/m), g et q */
const trEsc=(D,o)=>{if(o.ty!=='e')return[0,0];const L=Math.max(o.a,o.b)/2000;return[TRG*L,trQ(D)*L];};
/* ---------- Modèle 2 : cadre de poutres dans le panneau ; rend les charges déposées sur chacun des quatre bords ---------- */
function trCadre2(D,o,g,q){const K=v=>v/1000,ux=o.a>=o.b,Lu=K(ux?o.lx:o.ly),Lv=K(ux?o.ly:o.lx),u0=K(ux?o.x0:o.y0),u1=K(ux?o.x1:o.y1),v0=K(ux?o.y0:o.x0),v1=K(ux?o.y1:o.x1),
    U0=ux?o.on.g:o.on.b,U1=ux?o.on.d:o.on.h,V0=ux?o.on.b:o.on.g,V1=ux?o.on.h:o.on.d,vv=v1-v0,uu=u1-u0,[eg,eq]=trEsc(D,o),own=D.gamma_ba*.2*.25,hm=Math.min(D.h_x,D.h_y);
  const E=()=>({uni:[],sh:[],pts:[]}),F={u0:E(),u1:E(),v0:E(),v1:E()},hd=D.h_dalle;
  const poutre=(dir,at,s0,L,B)=>{B.r=trIso(L,B,D);trDes(D,B,hm);const w=D.gamma_ba*B.b/1000*(B.h-hd)/1000;if(w>own+1e-6){B.uni[0][2]=w;B.r=trIso(L,B,D);trDes(D,B,hm);}const x=dir==='u';Object.assign(B,{dir:x===ux?'x':'y',at:at*1000,s0:s0*1000});o.B.push(B);return B;};
  /* chevêtres : petits côtés, entre les poutres longues ou la file */
  const chev=(at,c)=>poutre('v',at,v0,vv,{role:'petit côté',uni:[[0,vv,own,0],[0,vv,o.w+eg,eq]],sh:c>0?[[0,vv,c,g,q]]:[],pts:[]});
  const H0=U0?null:chev(u0,u0),H1=U1?null:chev(u1,Lu-u1),bouts=(k)=>[H0&&[u0,H0.r[k][0],H0.r[k][1]],H1&&[u1,H1.r[k][0],H1.r[k][1]]].filter(Boolean);
  /* grandes poutres : d'une file à l'autre */
  const lon=(at,c,k)=>poutre('u',at,0,Lu,{role:'grand côté',uni:[[0,Lu,own,0],[u0,u1,o.w,0]],sh:[[0,Lu,c,g,q],[0,u0,vv,g,q],[u1,Lu-u1,vv,g,q]],pts:bouts(k)});
  const T0=V0?null:lon(v0,v0,'ra'),T1=V1?null:lon(v1,Lv-v1,'rb');
  for(const[V,T,k,c]of[['v0',V0,'ra',v0],['v1',V1,'rb',Lv-v1]]){if(!T){F[V].sh.push([0,Lu,c,g,q]);continue;}F[V].sh.push([0,u0,vv,g,q],[u1,Lu-u1,vv,g,q]);F[V].uni.push([u0,u1,o.w,0]);F[V].pts.push(...bouts(k));}
  for(const[U,on,r,c]of[['u0',U0,'ra',u0],['u1',U1,'rb',Lu-u1]]){if(!V0)F[U].sh.push([0,v0,Lu,g,q]);if(!V1)F[U].sh.push([v1,Lv-v1,Lu,g,q]);if(on)F[U].uni.push([v0,v1,o.w+eg,eq]);else F[U].sh.push([v0,vv,c,g,q]);if(T0)F[U].pts.push([v0,...T0.r[r]]);if(T1)F[U].pts.push([v1,...T1.r[r]]);}
  o.E=ux?{g:F.u0,d:F.u1,b:F.v0,h:F.v1}:{b:F.u0,h:F.u1,g:F.v0,d:F.v1};
  /* étriers en plus là où une poutre s'appuie */
  for(const B of o.B)B.sus=[trSus(B.r.VA,D),trSus(B.r.VB,D)];
  /* morceaux de dalle autour du trou : chacun est un petit panneau, continu du côté des files */
  o.P=[];const pc=(w,l,cw,cl,nm,dirw)=>{if(w<.25||l<.25)return;o.P.push({w,l,cw,cl,nm,dirw});},ex=o.p.E,eU0=ux?ex.g:ex.b,eU1=ux?ex.d:ex.h,eV0=ux?ex.b:ex.g,eV1=ux?ex.h:ex.d,dv=ux?'y':'x';
  if(!V0)pc(v0,Lu,eV0?1:0,(eU0?1:0)+(eU1?1:0),'le long',dv);if(!V1)pc(Lv-v1,Lu,eV1?1:0,(eU0?1:0)+(eU1?1:0),'le long',dv);
  const cV=(V0&&eV0?1:0)+(V1&&eV1?1:0);if(!U0)pc(u0,vv,eU0?1:0,cV,'au bout',ux?'x':'y');if(!U1)pc(Lu-u1,vv,eU1?1:0,cV,'au bout',ux?'x':'y');return o;}
/* moments d'un morceau de dalle w × l (w : distance entre une file et la poutre de bord) */
function trDal(D,P,g,q){const G=D.gG*g,Q=D.gQ*q,ls=Math.min(P.w,P.l),ll=Math.max(P.w,P.l),r=ll/ls,cs=P.w<=P.l;const un={0:.125,1:9/128,2:1/24},key=`${cs?P.cw:P.cl}-${cs?P.cl:P.cw}`,l2=ls*ls;
  let Ms,Ml;if(r>2){Ms=(un[cs?P.cw:P.cl]*(G+Q/2)+.125*Q/2)*l2;Ml=.2*Ms;}else{const c=coef2(key,r),c0=coef2('0-0',r),nu=D.nu==null?.2:D.nu;Ms=((c.mxmax+nu*c.mymax)*(G+Q/2)+(c0.mxmax+nu*c0.mymax)*Q/2)*l2;Ml=((c.mymax+nu*c.mxmax)*(G+Q/2)+(c0.mymax+nu*c0.mxmax)*Q/2)*l2;}
  return{Mw:cs?Ms:Ml,Mn:cs?Ml:Ms,r,cs};}
/* Modèle 2, avant le calcul des poutres : les panneaux percés portent leurs charges réelles sur leurs quatre bords */
function trPan2(D,S){const TR=trGeo(D,2);for(const o of TR){const p=S.at(o.i,o.j);o.p=p;if(o.cl<2||o.err)continue;trCadre2(D,o,p.g,p.q);p.trE=o.E;}trNoms(TR,0);S.TR=TR;return TR;}
/* groupes de charge d'un bord de panneau percé, pour la poutre KL ; une charge concentrée est étalée sur un douzième de travée, sans changer ni sa valeur ni sa place */
function trBord(E,L,c,D){const w=L/24,mk=(k)=>{const P=E.pts.map(p=>[Math.max(w,Math.min(L-w,p[0])),p[k-1]]),fn=x=>{let v=0;for(const u of E.uni)if(x>=u[0]&&x<=u[1])v+=u[k];for(const s of E.sh)if(s[1]>1e-6&&s[2]>1e-6){const y=x-s[0];if(y>0&&y<s[1])v+=s[k+1]*forme2(s[1],s[2],1).fn(y);}for(const[x0,f]of P)v+=f/w*Math.max(0,1-Math.abs(x-x0)/w);return v;};
    let ml=0,mr=0,mx=0;const n=240,dx=L/n;for(let i=0;i<n;i++){const x=(i+.5)*dx,v=fn(x);mx=Math.max(mx,v);ml+=v*dx*x*(L-x)**2/L/L;mr+=v*dx*x*x*(L-x)/L/L;}return{p:mx,a:0,tri:false,al:0,eq:6*(ml+mr)/L/L,fn,tr:1};};
  return[{c,F:mk(2),G:D.gG,Q:0,tr:1},{c,F:mk(3),G:0,Q:D.gQ,tr:1}];}
/* barres ajoutées d'un trou de 300 à 1000 mm : de chaque côté, en bas et en haut ; Ax, Ay : sections posées par mètre */
function trAdd(D,o,Ax,Ay){const un=(A,l,L)=>{const cut=A*l/1000,b=trBar(Math.max(cut/2,226)),la=Math.max(200,Math.ceil((D.ecT?eLb(D,b.d,D.fyd):laDe(b.d,D,D.acier_dalle).la)/10)*10);return Object.assign(b,{cut,la,L:L+2*la});};o.ax=un(Ax,o.b,o.a);o.ay=un(Ay,o.a,o.b);return o;}
/* Modèle 2, à la fin du calcul : barres ajoutées, morceaux de dalle, vérifications */
function trFin2(R2){const{D,S}=R2;if(!S.TR)return;R2.TR=S.TR;for(const o of S.TR){const T=S.T.find(x=>x.key===o.p.tk),bx=o.p.sx?T.s:T.l,by=o.p.sx?T.l:T.s;o.bx=bx;o.by=by;if(o.cl===1)trAdd(D,o,bx.Apr,by.Apr);
    if(o.cl===2&&!o.err)o.P=o.P.map(P=>{const M=trDal(D,P,o.p.g,o.p.q),q=(dir,M0)=>{const b=dir==='x'?bx:by,fx=flexion(M0,1000,b.h0,D,D.fy_dalle),As=Math.max(fx.As||0,S.Asmin),plus=As>b.Apr+1e-6?choixDalle(As-b.Apr>0?As:0):null;return{dir,M:M0,As,Apr:b.Apr,pose:b.prop,ok:fx.ok&&As<=b.Apr+1e-6,plus};},w=P.dirw,n=w==='x'?'y':'x';return Object.assign(P,M,{V:[q(w,M.Mw),q(n,M.Mn)]});});}}
/* ---------- Modèle 1 : cadre entre les L1 voisines ; les L1 coupées s'arrêtent sur les petits côtés ---------- */
function trM1(R){const D=R.D,S=R.sec,TR=trGeo(D,1),K=v=>v/1000,own=D.gamma_ba*.2*.25,hd=D.h_dalle;for(const o of TR){if(o.cl<2||o.err)continue;
    const ns=D.n_sec,s=o.ly/ns,Lx=K(o.lx),g=R.dalle.g0+(R.chg&&R.chg.ge?R.chg.ge(o.i,o.j):0),q=R.chg?R.chg.qk(o.i,o.j):D.q_k,x0=K(o.x0),x1=K(o.x1),a=x1-x0,long=o.a>=o.b,[eg,eq]=trEsc(D,o),k0=Math.max(0,Math.min(ns-1,Math.floor(o.y0/s+1e-6))),k1=Math.min(ns,Math.max(k0+1,Math.ceil(o.y1/s-1e-6))),y=v=>K(v-k0*s),Lh=K((k1-k0)*s),cut=[];
    for(let k=k0+1;k<k1;k++)cut.push(k);Object.assign(o,{k0,k1,cut,s,j0:o.j*ns});
    const poutre=(dir,at,s0,L,B,hm)=>{B.r=trIso(L,B,D);trDes(D,B,hm);const w=D.gamma_ba*B.b/1000*(B.h-hd)/1000;if(w>own+1e-6){B.uni[0][2]=w;B.r=trIso(L,B,D);trDes(D,B,hm);}Object.assign(B,{dir,at,s0});o.B.push(B);return B;};
    /* bords le long de x, entre la file de L1 et le trou : portés par les petits côtés ou par la KL1 */
    const bord=(yy,w)=>poutre('x',yy,o.x0,a,{role:long?'grand côté':'petit côté',uni:[[0,a,own,0],[0,a,g*w/2,q*w/2],[0,a,o.w+(long?0:eg),long?0:eq]],sh:[],pts:[]},D.h_sec);
    const w0=y(o.y0),w1=Lh-y(o.y1),E0=o.on.b?null:bord(o.y0,w0),E1=o.on.h?null:bord(o.y1,w1);
    /* chevêtres le long de y, d'une L1 à l'autre : bouts des L1 coupées, bords, mur et escalier */
    const chev=(at,d,k)=>poutre('y',at,k0*s,Lh,{role:long?'petit côté':'grand côté',uni:[[0,Lh,own,0],[y(o.y0),y(o.y1),o.w+(long?eg:0),long?eq:0]],sh:[],pts:[...cut.map(c=>[y(c*s),S.g*d/2,S.qk*d/2]),...(E0?[[y(o.y0),...E0.r[k]]]:[]),...(E1?[[y(o.y1),...E1.r[k]]]:[])]},D.h_sec);
    const H0=o.on.g?null:chev(o.x0,x0,'ra'),H1=o.on.d?null:chev(o.x1,Lx-x1,'rb');for(const B of o.B)B.sus=[trSus(B.r.VA,D),trSus(B.r.VB,D)];
    /* effet sur les deux L1 voisines et sur les KL1 : poutre isostatique, avec et sans le trou */
    const max=A=>A.reduce((m,v)=>v>m?v:m,0),lin=[[k0,E0?w0/2:0,!E0,'ra'],[k1,E1?w1/2:0,!E1,'rb']],pose1=[];o.eff=[];
    for(const[k,w,bd,e]of lin){const sd=K(s)/2,B={uni:[[0,Lx,S.g,S.qk],[x0,x1,g*(w-sd),q*(w-sd)]],sh:[],pts:[...(H0?[[x0,...H0.r[e]]]:[]),...(H1?[[x1,...H1.r[e]]]:[])]};if(bd)B.uni.push([x0,x1,o.w+(long?0:eg),long?0:eq]);
      const r=trIso(Lx,B,D),r0=trIso(Lx,{uni:[[0,Lx,S.g,S.qk]],sh:[],pts:[]},D),dM=Math.max(0,max(r.Mx)-max(r0.Mx)),dV=Math.max(0,r.V-r0.V);pose1.push([k,r,r0]);
      const nm=o.i===0||o.i===D.nx-1?'1':D.nx>=5?'2,3':'2',row=S.rows.find(z=>z.section===nm)||S.rows[1],f=flexion(row.M+dM,row.b,row.h0,D),dA=Math.max(0,Math.max(f.As,rhoMin(D)*S.b*S.h)-row.As_ret),V0=max(S.shear.map(z=>z.V)),V=V0+dV,et=etriers(V,S.b,row.h0,D,S.h);
      o.eff.push({el:'L1',ln:o.j0+k,dM,dV,M:row.M+dM,plus:dM>.5&&dA>1?trBar(dA).txt:'',Vb:V,et:dV>.5?et.txt:'',ok:f.ok&&V<=et.lim&&Number.isFinite(et.Vcs)});}
    for(const[ii,on,gd]of[[o.i,o.on.g,0],[o.i+1,o.on.d,1]]){const P=[],P0=[];for(let k=1;k<ns;k++){const v=[S.g*Lx/2,S.qk*Lx/2];P0.push([K(k*s),...v]);const z=pose1.find(x=>x[0]===k);if(z)P.push([K(k*s),...(gd?z[1].rb:z[1].ra)]);else if(cut.includes(k)){const d=gd?Lx-x1:x0;if(!on)P.push([K(k*s),S.g*d/2,S.qk*d/2]);}else P.push([K(k*s),...v]);}
      const U=on?[[K(o.y0),K(o.y1),o.w+(long?eg:0),long?eq:0]]:[];if(on)for(const[E,yy]of[[E0,o.y0],[E1,o.y1]])if(E)P.push([K(yy),...(gd?E.r.rb:E.r.ra)]);
      const Ly=K(o.ly),r=trIso(Ly,{uni:U,sh:[],pts:P},D),r0=trIso(Ly,{uni:[],sh:[],pts:P0},D),dM=Math.max(0,max(r.Mx.map((v,z)=>v-r0.Mx[z]))),dV=Math.max(0,r.VA-r0.VA,r.VB-r0.VB),pp=R.pp,row=pp.rows.find(z=>/^Travée/.test(z.section)&&(o.j===0||o.j===D.ny-1?/rive/:/M\+/).test(z.section))||pp.rows[0],f=flexion(row.M+dM,row.b,row.h0,D),dA=Math.max(0,Math.max(f.As,rhoMin(D)*pp.b*pp.h)-row.As_ret),V=max(pp.shear.map(z=>z.V))+dV,et=etriers(V,pp.b,row.h0,D,pp.h);
      if(dM>.5||dV>.5)o.eff.push({el:'KL1',ln:ii,dM,dV,M:row.M+dM,plus:dA>1?trBar(dA).txt:'',Vb:V,et:dV>.5?et.txt:'',ok:f.ok&&V<=et.lim&&Number.isFinite(et.Vcs)});}
    /* la dalle s'arrête au trou : les travées voisines deviennent des travées de rive, avec un peu plus de barres sur la largeur du trou */
    const Rw=(n,bn)=>R.dalle.rows.find(z=>z.section===n&&z.bande===bn),bn=o.i===0||o.i===D.nx-1?'rive':'centrale',nb=R.dalle.nb,mid=nb>=5?'2,3':'2';o.dal=[];
    for(const[j,dir]of[[o.j0+k0-1,-1],[o.j0+k1,1]]){if(j<1||j>nb-2)continue;const A1=(Rw('1',bn)||{}).As_ret,A2=(Rw(mid,bn)||{}).As_ret,dA=Math.max(0,A1-A2)*a;if(dA>1){const n=Math.ceil(dA/area(8));o.dal.push({j,dir,n,d:8});}}
    /* l'escalier pèse plus que la dalle qu'il remplace : le portique et les poteaux le portent */
    const Wn=o.B.reduce((z,B)=>z+D.gamma_ba*B.b*(B.h-hd)*B.r.L/1e6,0)+2*o.w*(a+K(o.b))+2*eg*K(Math.min(o.a,o.b))-g*a*K(o.b);o.ge=Math.max(0,Wn)/(Lx*K(o.ly));}
  trNoms(TR,1);R.TR=TR;R.trg=(i,j)=>TR.reduce((z,o)=>z+(o.i===i&&o.j===j&&o.ge||0),0);
  /* petits trous : barres proposées de la dalle ; elles suivent ensuite les barres posées */
  const Q={};for(const r of R.dalle.rows)Q[`dalle:${r.section}:${r.bande}`]=r.prop;trPose1(R,Q);
  R.pre.push(...trChk(TR,D).map(c=>({get lab(){return c.lab();},v:c.ok?1:0,ok:c.ok,get txt(){return c.val+(c.ok||!c.msg?'':' · '+t(c.msg));},tr:1})));return TR;}
/* ---------- vérifications, communes aux deux modèles ---------- */
function trChk(TR,D){const L=[],add=(lab,ok,val,msg)=>L.push({grp:'Trémies',lab,ok,val,msg:msg||''});
  for(const o of TR){if(o.err){add(()=>`${o.nom} · ${t(TRTY[o.ty][0])}`,false,`${f(o.a,0)} × ${f(o.b,0)} mm`,o.err);continue;}
    if(o.cl===0)add(()=>t('{0} : moins de 300 mm, les barres contournent le trou',o.nom),true,`${f(o.a,0)} × ${f(o.b,0)} mm`);
    if(o.cl===1)for(const[x,c]of[['x',o.ax],['y',o.ay]])if(c)add(()=>t('{0} : barres ajoutées en {1}, de chaque côté : {2}',o.nom,x,c.txt),c.A>=c.cut/2-1e-6,`${f(c.A,0)} ≥ ${f(Math.max(c.cut/2,226),0)} mm²`);
    if(o.cl===2){const vu=new Set();for(const B of o.B){if(vu.has(B.nom))continue;vu.add(B.nom);const ms='Rapproche la trémie d’une poutre, ou réduis-la.';add(()=>`${o.nom} · ${B.nom} ${B.b} × ${B.h} : ${tx(B.prop)}`,B.Apr>=B.As-1e-6,`M = ${f(B.r.M,1)} kN·m · As = ${f(B.As,0)} ≤ ${f(B.Apr,0)} mm²`,B.Apr>=B.As-1e-6?'':ms);
        add(()=>`${o.nom} · ${B.nom} : ${t('Effort tranchant : {0}',B.e.txt)}`,B.r.V<=B.e.lim&&B.e.Vcs>=B.r.V-1e-6,`V = ${f(B.r.V,1)} ≤ Vcs = ${f(B.e.Vcs,1)} kN`,B.e.Vcs>=B.r.V-1e-6?'':ms);if(Number.isFinite(B.fser)){add(()=>`${o.nom} · ${B.nom} : ${t('Flèche à long terme (GB 50010 §7.2)')}`,B.fser<=B.flim+1e-9,`f = ${f(B.fser,1)} ${B.fser<=B.flim+1e-9?'≤':'>'} ${f(B.flim,1)} mm`,B.fser<=B.flim+1e-9?'':ms);
          if(Number.isFinite(B.wq))add(()=>`${o.nom} · ${B.nom} : ${t('Ouverture des fissures (GB 50010 §7.1.2)')}`,B.wq<=D.wlim+1e-9,`wmax = ${f(B.wq,2)} ${B.wq<=D.wlim+1e-9?'≤':'>'} ${f(D.wlim,2)} mm`,B.wq<=D.wlim+1e-9?'':ms);}}
      for(const e of o.eff||[])add(()=>`${o.nom} · ${e.el==='L1'?t('L1 voisine'):t('KL1 voisine')}${e.plus?` : + ${e.plus}`:''}`,e.ok,`M = ${f(e.M,1)} kN·m · V = ${f(e.Vb,1)} kN`,e.ok?'':'Rapproche la trémie d’une poutre, ou réduis-la.');
      for(const P of(o.P||[]).filter(P=>P.V))for(const v of P.V)add(()=>t('{0} : dalle à côté du trou, barres en {1}',o.nom,v.dir)+(v.plus?` : + Φ${v.plus[0]}@${v.plus[1]}`:''),v.ok||!!v.plus,`As = ${f(v.As,0)} ${v.ok?'≤':'>'} ${f(v.Apr,0)} mm²/m`);}}
  return L;}
TRH.m1=trM1;
