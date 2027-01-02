/* ================= le bâtiment entier : étages empilés, poteaux, vent, séisme, semelles =================
   Chaque plancher garde son propre calcul. Ici on additionne : les charges descendent de la terrasse au sol, puis le vent et le séisme poussent de côté.
   GB 50009-2012 §8 et GB 55001-2021 §4.6 (vent), GB/T 50011-2010 et GB 55002-2021 (séisme), GB 50010 (poteaux), GB 50007 (semelles). */
/* villes : [nom, intensité, αmax sous séisme fréquent, groupe, w0 (kN/m², 50 ans)] ; GB/T 50011 annexe A et GB 50009 tableau E.5 */
const VIL12=[['beijing','北京 Pékin',8,.16,2,.45],['tianjin','天津 Tianjin',8,.16,2,.5],['shanghai','上海 Shanghai',7,.08,2,.55],['chongqing','重庆 Chongqing',6,.04,1,.4],['shijiazhuang','石家庄 Shijiazhuang',7,.08,2,.35],['taiyuan','太原 Taiyuan',8,.16,2,.4],['hohhot','呼和浩特 Hohhot',8,.16,2,.55],['shenyang','沈阳 Shenyang',7,.08,1,.55],['dalian','大连 Dalian',7,.08,2,.65],['changchun','长春 Changchun',7,.08,1,.65],['harbin','哈尔滨 Harbin',7,.08,1,.55],
  ['nanjing','南京 Nankin',7,.08,1,.4],['wuxi','无锡 Wuxi',7,.08,1,.45],['hangzhou','杭州 Hangzhou',7,.08,1,.45],['ningbo','宁波 Ningbo',7,.08,1,.5],['hefei','合肥 Hefei',7,.08,1,.35],['fuzhou','福州 Fuzhou',7,.08,3,.7],['xiamen','厦门 Xiamen',7,.12,3,.8],['nanchang','南昌 Nanchang',6,.04,1,.45],['jinan','济南 Jinan',6,.04,3,.45],['qingdao','青岛 Qingdao',7,.08,2,.6],['zhengzhou','郑州 Zhengzhou',7,.12,2,.45],['wuhan','武汉 Wuhan',6,.04,1,.35],['changsha','长沙 Changsha',6,.04,1,.35],
  ['guangzhou','广州 Canton',7,.08,1,.5],['shenzhen','深圳 Shenzhen',7,.08,1,.75],['nanning','南宁 Nanning',7,.08,1,.35],['haikou','海口 Haikou',8,.24,2,.75],['sanya','三亚 Sanya',6,.04,1,.85],['chengdu','成都 Chengdu',7,.08,3,.3],['guiyang','贵阳 Guiyang',6,.04,1,.3],['kunming','昆明 Kunming',8,.16,3,.3],['lhassa','拉萨 Lhassa',8,.16,3,.3],['xian','西安 Xi’an',8,.16,2,.35],['lanzhou','兰州 Lanzhou',8,.16,3,.3],['xining','西宁 Xining',7,.08,3,.35],['yinchuan','银川 Yinchuan',8,.16,2,.65],['urumqi','乌鲁木齐 Urumqi',8,.16,2,.6]];
/* Tg (s) selon le groupe et la classe de site (GB/T 50011 tableau 5.1.4-2) */
const TG12={1:{I0:.2,I1:.25,II:.35,III:.45,IV:.65},2:{I0:.25,I1:.3,II:.4,III:.55,IV:.75},3:{I0:.3,I1:.35,II:.45,III:.65,IV:.9}};
/* rugosité du terrain : [coefficient, exposant, plancher] (GB 50009 §8.2.1) */
const TER12={A:[1.284,.24,1.09],B:[1,.3,1],C:[.544,.44,.65],D:[.262,.6,.51]};
const DEFT={nb:5,H1:0,vil:'',w0:0,ter:'C',si:'II',sol:'arg',fak:180,eb:.3,ed:1.6,df:1800,bs:'C30',gt:1.5,red:0,cs:0};
/* ---------- un étage vu par le bâtiment : trame, poutres, charges de chaque poteau (valeurs caractéristiques) ---------- */
const memT=new Map();
/* Hx : hauteur de l'étage en mm, quand elle n'est pas celle du plancher (hauteur.js) */
function etgDe(p,Hx){const m=p.mod||1;if(m===7||m===10)return etgE(p);if(platM(m))return etgP(p);if(m!==1&&m!==2)return null;const z=mod11(donnees11(p),m),k=p.id+'|'+h11(JSON.stringify(z));if(Hx)z.I=Object.assign({},z.I||{},{H:Hx/1000});else if(memT.has(p.id)&&memT.get(p.id).k===k)return memT.get(p.id).v;let v=null;
  try{if(m===1){const R1=calculComplet(Object.assign({},DEF,z.I||{})),D=R1.D,dc=descente(R1),A0=R1.pot.A0,P=z.pose||{},ns=D.n_sec,ty=k=>k===0||k===D.ny;
      v={m,D,R:R1,X:[...Array(D.nx+1).keys()].map(i=>m1X(D,i)),Y:[...Array(D.ny+1).keys()].map(k=>m1Y(D,k)),hd:D.h_dalle,bx:D.b_sec,hx:D.h_sec,by:D.b_pp,hy:D.h_pp,c0:D.poteau,H:D.H*1000,
        cols:dc.rows.map((r,j)=>{const q=A0.colR[j];return{i:r.i,k:r.k,t:r.t,G:r.Gf,Q:r.Q1,mx:[Math.abs(q.Myt),Math.abs(q.Myb)],my:[Math.abs(q.Mzt),Math.abs(q.Mzb)]};})};
      const rw=R1.pp.rows.find(r=>r.section==='Appui B (nu)'),t1=R1.pp.rows.find(r=>r.section==='Travée de rive'),rx=R1.sec.rows.find(r=>r.section==='B'),fil=P['pp:Travée interm. (M−)']||'2Φ14';
      v.By={nm:'KL1',b:D.b_pp,h:D.h_pp,Mg:Math.abs(rw.M),h0:rw.h0,sup:lireBarres(P['pp:Appui B (nu)']||rw.prop)+lireBarres(fil),fil:lireBarres(fil),inf:lireBarres(P['pp:Travée de rive']||t1.prop),as:h=>h-40};
      v.Bx={nm:'L1',b:D.b_sec,h:D.h_sec,Mg:rx?Math.abs(rx.M):0,h0:rx?rx.h0:D.h_sec-40,sup:lireBarres(P['ps:B']||(rx&&rx.prop)||''),fil:lireBarres(P['ps:mont']||'2Φ12'),inf:lireBarres(P['ps:1']||'')};
      const g0=dc.S.Gf,q0=dc.S.Q1,w=analyser(R1,R1.C,{niveau:'g',disp:'all'}).wmax*1000;v.G=g0;v.Q=q0;v.fd=w;}
    else{const J=Object.assign({},DEF2,z.I||{}),P=z.pose||{},R2=calcul2(J,P),D=R2.D,k1=calcul2(Object.assign({},J,{gG:1,gQ:1e-9}),{}).pot.cols,k2=calcul2(Object.assign({},J,{gG:1,gQ:1}),{}).pot.cols,gc=D.gamma_ba*(D.poteau/1000)**2*D.H;
      const cum=a=>a.reduce((o,x)=>(o.push(o[o.length-1]+x),o),[0]);v={m,D,R:R2,X:cum(R2.PY.length?D.lx:[D.Lx]),Y:cum(D.ly),hd:D.h_dalle,bx:D.b_x,hx:D.h_x,by:D.b_y,hy:D.h_y,c0:D.poteau,H:D.H*1000,
        cols:R2.pot.cols.map((q,n)=>({i:q.i,k:q.j,t:q.t,G:k1[n].N1-gc,Q:k2[n].N1-k1[n].N1,mx:[q.mx.Mt,q.mx.Mb],my:[q.my.Mt,q.my.Mb]}))};
      const bm=d=>{const L=R2.B.filter(b=>b.dir===d),B=L.reduce((a,b)=>{const s=q=>Math.max(0,...q.rows.filter(r=>r.ap).map(r=>Math.abs(r.M)));return s(b)>s(a)?b:a;}),s=B.rows.filter(r=>r.ap).reduce((a,r)=>Math.abs(r.M)>Math.abs(a?a.M:0)?r:a,null),n=B.rows.filter(r=>!r.ap)[0];return{nm:B.nom,b:B.b,h:B.h,Mg:s?Math.abs(s.M):0,h0:s?s.h0:B.h-40,sup:s?s.Apr:2*area(14),fil:2*area(14),inf:n?n.Apr:0};};v.Bx=bm('x');v.By=bm('y');
      v.G=v.cols.reduce((a,c)=>a+c.G,0);v.Q=v.cols.reduce((a,c)=>a+c.Q,0);
      /* flèche élastique sous les charges permanentes : panneau de dalle et poutre qui le porte */
      const wg=L=>Math.max(0,...L.map(s=>s&&s.wel?s.wel*s.gk/(D.gG*s.gk+D.gQ*s.qk):0));v.fd=m2Hors(R2,()=>wg(R2.B.map(b=>m2SgKL(R2,b.nom)))+wg(R2.S.T.map((_,i)=>m2SgLB(R2,i))));}
    v.nx=v.X.length-1;v.ny=v.Y.length-1;v.LX=v.X[v.nx]/1000;v.LY=v.Y[v.ny]/1000;v.A=v.m===2&&D0vd(v)?v.R.S.P.reduce((a,p)=>a+p.a*p.b,0)/1e6:v.LX*v.LY;v.gk=v.G/v.A;v.q0=v.Q/v.A;
    /* première fréquence verticale : f1 = 18 / √Δ, Δ sous les charges permanentes et 0,5 kN/m² de présence (JGJ/T 441-2019) */
    v.f1=v.fd>0?18/Math.sqrt(v.fd*(v.gk+.5)/v.gk):0;v.f0=['log','san','cui'].includes(D0us(z.I))?5:['bur','reu','cob'].includes(D0us(z.I))?4:3;
  }catch(e){v=null;}
  if(!Hx)memT.set(p.id,{k,v});return v;}
const D0vd=v=>!!v.D.vd,D0us=J=>J&&J.usg||'';
/* un calcul du Modèle 2 hors du projet ouvert : ses fonctions lisent M2.R */
function m2Hors(R2,fn){const a=M2.R,K=['wk','W','sgk','sgc','fsk','fsegs'],z=K.map(k=>M2V[k]);M2.R=R2;M2V.wk=M2V.sgk=M2V.fsk=null;try{return fn();}finally{M2.R=a;K.forEach((k,i)=>{M2V[k]=z[i];});}}
/* ---------- portique : rotation des nœuds et glissement de chaque étage (méthode des déplacements) ----------
   Deux familles de files (rive, intérieure) liées par les planchers, rigides dans leur plan. Poutres avec la dalle : I × 1,5 en rive, × 2 à l'intérieur. */
const qC=(v,c)=>Array.isArray(v)?v[c]:v;/* une charge par file, ou une par travée */
function ossature(S,F,qv){/* S : { n, h[m], EIc[], L[] portées, EIb:[rive, int], mu:[2, N−2] } ; F : force à chaque plancher (kN) ; qv[j][f] : charge verticale répartie sur les poutres (kN/m) */
  const n=S.n,q=S.L.length+1,T=[0,1].filter(f=>S.mu[f]>0),nt=T.length,w=nt*q+1,N=n*w,bw=2*w,K=[...Array(N)].map(()=>new Float64Array(bw)),B=new Float64Array(N),id=(j,f,c)=>j*w+f*q+c,ds=j=>j*w+w-1,add=(a,b,v)=>{if(a>b)[a,b]=[b,a];K[a][b-a]+=v;};
  for(let j=0;j<n;j++){const h=S.h[j],k=S.EIc[j]/h;for(let f=0;f<nt;f++){const m=S.mu[T[f]];for(let c=0;c<q;c++){const a=id(j,f,c);add(a,a,4*k*m);add(a,ds(j),-6*k/h*m);add(ds(j),ds(j),12*k/h/h*m);if(j){const b=id(j-1,f,c);add(b,b,4*k*m);add(b,a,2*k*m);add(b,ds(j),-6*k/h*m);}}
      for(let c=0;c<q-1;c++){const kb=S.EIb[j][T[f]]/S.L[c],a=id(j,f,c),b=id(j,f,c+1);add(a,a,4*kb*m);add(b,b,4*kb*m);add(a,b,2*kb*m);if(qv){const q0=qC(qv[j][T[f]],c)*S.L[c]**2/12*m;B[a]+=q0;B[b]-=q0;}}}
    let V=0;for(let i=j;i<n;i++)V+=F[i];B[ds(j)]=V;}
  /* LDLᵀ en bande */
  for(let i=0;i<N;i++){const p=K[i][0];for(let r=1;r<bw&&i+r<N;r++){const v=K[i][r];if(!v)continue;const c=v/p;for(let s=r;s<bw&&i+s<N;s++)K[i+r][s-r]-=c*K[i][s];B[i+r]-=c*B[i];}}
  for(let i=N-1;i>=0;i--){let v=B[i];for(let r=1;r<bw&&i+r<N;r++)v-=K[i][r]*B[i+r];B[i]=v/K[i][0];}
  const R={d:[],u:[],V:[],col:[],bm:[],N:[]};let u=0;
  for(let j=0;j<n;j++){R.d.push(B[ds(j)]);u+=B[ds(j)];R.u.push(u);let V=0;for(let i=j;i<n;i++)V+=F[i];R.V.push(V);}
  for(let j=0;j<n;j++){const h=S.h[j],k=S.EIc[j]/h,D=R.d[j],Cf=[],Bf=[];for(const F0 of[0,1]){const f=T.indexOf(F0);if(f<0){Cf.push(null);Bf.push(null);continue;}const C=[],L=[];for(let c=0;c<q;c++){const tt=B[id(j,f,c)],tb=j?B[id(j-1,f,c)]:0,Mb=k*(4*tb+2*tt-6*D/h),Mt=k*(2*tb+4*tt-6*D/h);C.push({Mt:-Mt,Mb:-Mb,V:-(Mt+Mb)/h});}
      for(let c=0;c<q-1;c++){const kb=S.EIb[j][F0]/S.L[c],a=B[id(j,f,c)],b=B[id(j,f,c+1)],q0=qv?qC(qv[j][F0],c)*S.L[c]**2/12:0,Ml=kb*(4*a+2*b)-q0,Mr=kb*(2*a+4*b)+q0;L.push({Ml,Mr,V:(Ml+Mr)/S.L[c]});}Cf.push(C);Bf.push(L);}R.col.push(Cf);R.bm.push(Bf);}
  /* effort normal : somme des tranchants des poutres au-dessus */
  for(let j=0;j<n;j++)R.N.push([0,1].map(f=>R.bm[j][f]?[...Array(q).keys()].map(c=>{let s=0;for(let i=j;i<n;i++){const L=R.bm[i][f];s+=(c?L[c-1].V:0)-(c<q-1?L[c].V:0);}return s;}):null));
  return R;}
/* barres longitudinales et cadres d'un poteau, selon le degré parasismique (0 : sans séisme) */
const RHO12={0:null,1:[1,1.1],2:[.8,.9],3:[.7,.8],4:[.6,.7]},MU12={1:.65,2:.75,3:.85,4:.9},LV12={1:[.1,.11,.13,.15,.17,.2,.23],2:[.08,.09,.11,.13,.15,.17,.19,.22,.24],3:[.06,.07,.09,.11,.13,.15,.17,.2,.22]},ETC=[0,1.7,1.5,1.3,1.2],ETV=[1,1.5,1.3,1.2,1.1],ETB=[1,1.3,1.2,1.1,1];
const lamV=(gr,mu)=>{const L=LV12[Math.min(3,gr)],x=Math.max(0,(mu-.3)/.1),i=Math.min(L.length-1,Math.floor(x+1e-9));return i>=L.length-1?L[L.length-1]:L[i]+(L[i+1]-L[i])*(x-i);};
/* degré parasismique d'une ossature en portiques (GB 55002 tableau, bâtiment courant 丙类) */
const degre=(I,H)=>I<6?0:I===6?(H<=24?4:3):I===7?(H<=24?3:2):I===8?(H<=24?2:1):1;
/* choix possibles pour un côté donné, du moins cher au plus cher : le moins d'acier, avec une préférence pour peu de barres (moins de cadres, pose plus rapide) */
const memA=new Map();
function potChx(c,rm,rmax,sm,gr){const K=[c,rm.toFixed(5),rmax,sm,gr?1:0].join();if(memA.has(K))return memA.get(K);const A=c*c,L=[];
  for(const nb of[4,8,12,16,20,24,28])for(const d of gr?[14,16,18,20,22,25,28,32]:[12,14,16,18,20,22,25,28,32]){const As=nb*area(d),k=nb/4+1,sp=(c-2*(28+d/2))/(k-1);if(As<rm*A||As>rmax*A||sp>sm||sp-d<50||k*area(d)/A<.002)continue;L.push({nb,d,As,k,rm,txt:`${nb}Φ${d}`,cout:As*(1+.02*(nb-4))});}
  L.sort((a,b)=>a.cout-b.cout);memA.set(K,L);return L;}
function potArm(c,cas,D,gr,t0,rmax){const rm=Math.max(rhoMinPot(D.fy),gr?(RHO12[gr][t0==='coin'?1:0]+(D.fy===360?.05:0))/100:0),L=cas.slice();for(const x of potChx(c,rm,rmax,gr&&c>400?200:300,gr)){const k=L.findIndex(s=>potQ(s,c,D,x)>1+1e-9);if(k>=0){L.unshift(L.splice(k,1)[0]);continue;}return Object.assign({},x,{v:potVer(c,cas,D,x.As,x.k*area(x.d),x.d)});}return null;}
/* taux d'utilisation d'un seul cas de charge */
const potQ=(s,c,D,x)=>potVer(c,[s],D,x.As,x.k*area(x.d),x.d).q;
function potVer(c,cas,D,As,As1,d){const as=28+d/2,Nu0=(D.fc*c*c+D.fy*As)/1e3;let w=null;for(const s of cas){const N=Math.max(1,s.N),Dh=Object.assign({},D,{H:s.h}),r=c/Math.sqrt(12),ph=phiDe(D.l0c*s.h*1000/c),gr=s.g||1;let Nu,q;
    if(s.t<=1e-9){Nu=.9*ph*(D.fc*c*c+D.fy*As)/1e3;}
    else{const dy=excDir(N,s.Mx,s.Mx*s.kx,c,as,Dh),dz=excDir(N,s.My,s.My*s.ky,c,as,Dh),Nx=nuExc(c,as,As1,dy.ei,D),Ny=nuExc(c,as,As1,dz.ei,D);Nu=Math.min(1/(1/Nx+1/Ny-1/Nu0),Nu0);s._=[dy,dz,Nx,Ny];}
    void r;q=gr*N/Nu;if(!w||q>w.q)w={q,s,Nu,Nu0,N};}return w;}
function potCad(c,D,gr,nb,d,mu,V,N,hn,base){const k=Math.min(4,nb/4+1),bc=c-2*28,h0=c-40,Lv=Math.max(1,Math.min(3,hn/2/h0)),fc=Math.max(16.7,D.fc),Np=Math.min(N*1e3,.3*D.fc*c*c),g=gr?.85:1,lim=(gr?(Lv>2?.2:.15):.25)*D.fc*c*h0/g/1e3,Vc=((gr?1.05:1.75)/(Lv+1)*D.ft*c*h0+(gr?.056:.07)*Np)/1e3;
  const rv=gr?Math.max({1:.8,2:.6,3:.4,4:.4}[gr]/100,lamV(gr,mu)*fc/D.fyv):0,s1=gr===1?Math.min(6*d,100):gr===2?Math.min(8*d,100):gr?(base?Math.min(8*d,100):Math.min(8*d,150)):0,dm=Math.max(gr===1?10:gr===2?8:gr===3?8:gr===4&&base?8:6,d/4);
  for(const p of[6,8,10,12,14])for(const s of gr?[150,125,100,90,80]:[200,150,100]){if(p<dm-1e-9||gr&&s>s1+1e-9||!gr&&s>Math.min(15*d,400,c))continue;const rr=2*k*area(p)/(bc*s),VR=(Vc+D.fyv*k*area(p)/s*h0/1e3)/g;if(rr<rv-1e-12||VR<V-1e-6)continue;const s2=gr?Math.min(200,Math.floor(Math.min(2*s,(gr<=2?10:15)*d)/50)*50):s;
    const VR2=(Vc+D.fyv*k*area(p)/s2*h0/1e3)/g;if(VR2<V-1e-6&&gr&&s2>s)return{p,s,s2:s,k,rr,rv,V,VR,lim,mu,txt:`Φ${p}@${s}`,ok:V<=lim+1e-9,Lv};return{p,s,s2,k,rr,rv,V,VR,lim,mu,txt:s2>s?`Φ${p}@${s}/${s2}`:`Φ${p}@${s}`,ok:V<=lim+1e-9,Lv};}
  return{txt:'—',ok:false,V,lim,mu,rv,k,VR:0,p:0,s:0,s2:0,rr:0,Lv};}
/* ---------- le bâtiment : tout le calcul ---------- */
const partsT=b=>{const L=batParts(b.id).map(p=>[p,etgDe(p)]).filter(x=>x[1]);if(!L.length)return null;const c=L.find(x=>x[0].rl==='cour')||L[0],k=v=>v.X.join()+'|'+v.Y.join(),same=L.filter(x=>k(x[1])===k(c[1])),toit=same.find(x=>x[0].rl==='toit'),N=[];for(const x of same)if(x!==toit)for(let i=0;i<nb11(x[0]);i++)N.push(x);{const o=ordN20(b.T&&b.T.ord,N);if(o!==N)N.splice(0,N.length,...o);}if(toit)N.push(toit);return{N,autres:L.filter(x=>!same.includes(x)),toit:!!toit};};
function tour(b){if(ecB(b))return tourE(b);const T=Object.assign({},DEFT,b.T||{}),P=partsT(b);if(!P||!P.N.length)return null;const n=P.N.length,key=JSON.stringify([LANG,T,P.N.map(([p])=>[p.id,memT.get(p.id).k])]);if(memT.get('B'+b.id)&&memT.get('B'+b.id).k===key)return memT.get('B'+b.id).v;
  htNiv(T,P);let hf=700,W=null;for(let i=0;i<3;i++){W=tourUn(T,P,n,hf);const h=Math.max(...W.sem.map(s=>s.R.D.h));if(Math.abs(h-hf)<1)break;hf=h;}
  memT.set('B'+b.id,{k:key,v:W});return W;}
function tourUn(T,P,n,hf){const E0=P.N.map(x=>x[1]),e=E0[0],D=e.D,vil=VIL12.find(v=>v[0]===T.vil),nx=e.nx,ny=e.ny,W={T,P,n,e,vil,D,nx,ny,X:e.X,Y:e.Y,E:E0,ko:[]};
  /* murs, bâtiment en L ou en retrait : calcul général (voile.js) */
  W.murs=mursDe(T,e);W.plat=E0.some(x=>x.plat);if(E0[n-1].plat)E0[n-1]=platHaut(E0[n-1]);W.gen=!!(W.murs.length||W.plat||E0.some(x=>x.D.vd));const dg=W.plat?degP:deg17;W.orph=W.gen?[...new Set(E0.flatMap((x,j)=>j?x.cols.filter(c=>!col17(E0[j-1],c.i,c.k)).map(c=>b3Nom(c)):[]))]:[];const tb=W.tb17=c=>{const z=col17(e,c.i,c.k);return z?z.t:c.t;};
  /* hauteurs : le premier niveau descend jusqu'à la semelle */
  const Hs=E0.map((x,j)=>htN(T,j,x.H)),ex=Math.max(0,T.df-hf),h=Hs.map((v,j)=>(v+(j===0?ex:0))/1000);W.Hs=Hs;W.h=h;W.ex=ex;W.z=[];Hs.reduce((a,v,j)=>W.z[j]=a+v/1000,0);W.Ht=W.z[n-1];
  /* force par type de poteau : le plus chargé de chaque type */
  const typ=['coin','rive','intérieur'].filter(t=>e.cols.some(c=>c.t===t)),chef={};typ.forEach(t=>{chef[t]=e.cols.filter(c=>c.t===t).reduce((a,c)=>{const s=q=>E0.reduce((m,x)=>{const z=x.cols.find(y=>y.i===q.i&&y.k===q.k);return z?m+z.G+z.Q:m;},0);return s(c)>s(a)?c:a;});});W.typ=typ;W.chef=chef;
  const alQ=m=>+T.red?(m<=1?1:m<=3?.85:m<=5?.7:m<=8?.65:m<=20?.6:.55):1;W.alQ=alQ;
  let gr=W.gr=vil?degre(vil[2],W.Ht):0;if(vil&&W.murs.length){[gr,W.gw]=dg(vil[2],W.Ht,0);W.gr=gr;}else W.gw=0;W.tw=E0.map((x,j)=>+T.tw>0?+T.tw:200);const cmin=gr&&gr<4&&n>2?400:300,Ec=D.Ec*1e3,gb=25;let cs=[...Array(n)].map((_,j)=>Math.max(cmin,E0[j].c0));for(let j=n-2;j>=0;j--)cs[j]=Math.max(cs[j],cs[j+1]);const fix=Array.isArray(T.cs)?T.cs:[];fix.forEach((v,j)=>{if(+v>0&&j<n)cs[j]=+v;});
  const Lx=e.X.slice(1).map((v,i)=>(v-e.X[i])/1000),Ly=e.Y.slice(1).map((v,i)=>(v-e.Y[i])/1000),psE=x=>['bib','ray'].includes(D0us(x.D))?.8:.5,pMur=j=>W.murs.reduce((a,w)=>a+(w.L-cs[j]/1000)*W.tw[j]/1000*h[j]*gb,0);
  /* ce qui descend sur un poteau, avec la moitié du poids des murs qu'il borde */
  const som=W.som17=(i,k,j)=>{let Gk=0,Qk=0,Ge=0,nq=0;for(let l=n-1;l>=j;l--){const z=col17(E0[l],i,k);if(!z)continue;const tt=P.toit&&l===n-1;let pc=gb*(cs[l]/1000)**2*h[l];for(const w of W.murs){const v=w.d==='x'?w.k===k&&(i===w.a||i===w.b):w.k===i&&(k===w.a||k===w.b);if(v)pc+=(w.L-cs[l]/1000)*W.tw[l]/1000*h[l]*gb/2;}Gk+=z.G+pc;Qk+=z.Q;Ge+=z.G+pc+(tt?0:psE(E0[l])*z.Q);nq++;}return{Gk,Qk,Ge,nq};};
  /* poids de chaque plancher sous séisme : G, la moitié des poteaux de part et d'autre, une part de Q (rien sur la terrasse) */
  const poids=c=>E0.map((x,j)=>x.G+x.cols.length*gb*(c[j]/1000)**2*h[j]/2+(j<n-1?x.cols.length*gb*(c[j+1]/1000)**2*h[j+1]/2:0)+(P.toit&&j===n-1?0:psE(x)*x.Q)+(W.murs.length?pMur(j)/2+(j<n-1?pMur(j+1)/2:0):0));
  const os=(c,dir)=>{const x=dir==='x';return{n,h,L:x?Lx:Ly,EIc:c.map(v=>Ec*(v/1000)**4/12),EIb:E0.map(q=>{const b=x?q.bx:q.by,H=x?q.hx:q.hy,I0=b*H**3/12*1e-12;return[1.5*Ec*I0,2*Ec*I0];}),mu:[2,(x?ny:nx)-1]};};
  const am=vil?vil[3]:0,Tg=vil?TG12[vil[4]][T.si]:0,w0=vil?Math.max(.3,+T.w0>0?+T.w0:vil[5]):0,tr=TER12[T.ter]||TER12.C;W.am=am;W.Tg=Tg;W.w0=w0;
  const alp=t1=>{const r=t1<=.1?.45+(1-.45)*t1/.1:t1<=Tg?1:t1<=5*Tg?Math.pow(Tg/t1,.9):Math.pow(.2,.9)-.02*(t1-5*Tg);return am*Math.max(.2,r);},lmin=vil?{.04:.008,.08:.016,.12:.024,.16:.032,.24:.048,.32:.064}[am]:0;
  /* force du vent sur chaque plancher */
  const vent=dir=>{const Hd=W.Ht/(dir==='x'?e.LX:e.LY);return E0.map((x,j)=>{const B=dir==='x'?x.LY:x.LX;const mz=Math.max(tr[2],tr[0]*Math.pow(W.z[j]/10,2*tr[1]/2)),hh=(Hs[j]+(j<n-1?Hs[j+1]:0))/2000,wk=1.2*1.3*mz*w0;return{mz,wk,B,hh,F:wk*B*hh,Hd};});};
  /* d'abord les charges verticales seules ; ensuite le vent et le séisme peuvent ajouter 200 mm au plus : au-delà, ce sont les poutres qui sont trop souples */
  let it=0,ok=false,ph=vil?0:1,cg=null;W.dmal=new Set();
  for(;it<60;it++){W.c=cs.slice();const G=W.Gj=poids(cs),Gt=G.reduce((a,v)=>a+v,0);W.dir={};
    if(vil&&W.gen){const R=lat17(W,cs,G,alp,lmin,vent,j=>P.toit&&j===n-1?0:psE(E0[j]));W.g17=R;W.dir={x:R.x,y:R.y};if(W.murs.length){W.rf=Math.max(R.x.rf,R.y.rf);[gr,W.gw]=dg(vil[2],W.Ht,W.rf);W.gr=gr;}}
    else if(vil)for(const dir of['x','y']){const S=os(cs,dir),U=ossature(S,G),uT=U.u[n-1],T1=1.7*.7*Math.sqrt(uT),a1=alp(T1),Geq=(n>1?.85:1)*Gt,FE=a1*Geq,zf=[];h.reduce((a,v,j)=>zf[j]=a+v,0);const dn=T1>1.4*Tg?Tg<=.35?.08*T1+.07:Tg<=.55?.08*T1+.01:.08*T1-.02:0,Sg=G.reduce((a,v,j)=>a+v*zf[j],0);let F=G.map((v,j)=>v*zf[j]/Sg*FE*(1-dn));F[n-1]+=dn*FE;
      /* effort tranchant minimal à chaque étage */
      let k=1;for(let j=0;j<n;j++){let V=0,Q=0;for(let i=j;i<n;i++){V+=F[i];Q+=G[i];}k=Math.max(k,lmin*Q/V);}F=F.map(v=>v*k);const E=ossature(S,F),vt=vent(dir),Fw=vt.map(v=>v.F),V=ossature(S,Fw);
      W.dir[dir]={S,uT,T1,a1,Geq,FE,dn,F,k,E,vt,Fw,V,dE:E.d.map((d,j)=>d/h[j]),dV:V.d.map((d,j)=>d/h[j]),tq:dir==='x'?(e.LX>=e.LY?1.05:1.15):(e.LX>=e.LY?1.15:1.05)};}
    /* poteaux */
    W.pot=[];const mal=new Set();
    for(let j=0;j<n;j++){const x=E0[j],c=cs[j],Dj=Object.assign({},x.D),row={j,c,t:{}};
      for(const t0 of typ){let q=chef[t0];if(W.gen){const L=x.cols.filter(c=>tb(c)===t0);if(!L.length){row.t[t0]=row.t[typ.find(z=>row.t[z])]||W.pot[j-1].t[t0];continue;}if(!col17(x,q.i,q.k))q=L.reduce((a,c)=>som(c.i,c.k,j).Gk>som(a.i,a.k,j).Gk?c:a);}let Gk=0,Qk=0,Ge=0,nq=0;if(W.gen)({Gk,Qk,Ge,nq}=som(q.i,q.k,j));else for(let i=n-1;i>=j;i--){const z=E0[i].cols.find(y=>y.i===q.i&&y.k===q.k),pc=gb*(cs[i]/1000)**2*h[i],tt=P.toit&&i===n-1;Gk+=z.G+pc;Qk+=z.Q;Ge+=z.G+pc+(tt?0:psE(E0[i])*z.Q);nq++;}
        const al=alQ(nq),z=x.cols.find(y=>y.i===q.i&&y.k===q.k),N=Dj.gG*Gk+Dj.gQ*Qk*al,rGE=(x.gk+(P.toit&&j===n-1?0:psE(x)*x.q0))/(Dj.gG*x.gk+Dj.gQ*x.q0),cas=[{n:'N',t:0,N,h:h[j],Mx:0,My:0,kx:1,ky:1},{n:'N + M',t:1,N,h:h[j],Mx:z.mx[0],My:z.my[0],kx:z.mx[1]/(z.mx[0]||1),ky:z.my[1]/(z.my[0]||1)}],o={t:t0,Gk,Qk,Ge,al,N,z,cas,nm:q};
        o.mu=N*1e3/(x.D.fc*c*c);
        if(vil){const hn=h[j]-(Math.max(x.hx,x.hy))/1000;let Vmx=0,muE=0;const Q0=[q,z,Gk,Qk,Ge];
          for(const qc of W.gen?cand17(W,t0,j,q):[q])for(const dir of['x','y']){let[q,z,Gk,Qk,Ge]=Q0;if(qc!==q){q=qc;z=col17(x,q.i,q.k);({Gk,Qk,Ge}=som(q.i,q.k,j));}const w=W.dir[dir],xd=dir==='x',f=W.gen?(xd?q.k:q.i):xd?(q.k===0||q.k===ny?0:1):(q.i===0||q.i===nx?0:1),pc=xd?q.i:q.k,tq=f===0?w.tq:1,Ce=w.E.col[j][f][pc],Ne=Math.abs(w.E.N[j][f][pc])*tq,Cv=w.V.col[j][f][pc],Nv=Math.abs(w.V.N[j][f][pc]),mg=xd?z.mx:z.my,ma=xd?z.my:z.mx;
            const Mt=1.3*mg[0]*rGE+1.4*Math.abs(Ce.Mt)*tq,Mb=1.3*mg[1]*rGE+1.4*Math.abs(Ce.Mb)*tq,ang=t0==='coin'?1.1:1,Nh=1.3*Ge+1.4*Ne,Nb=Ge-1.4*Ne,mu=Nh*1e3/(x.D.fc*c*c),top=j===n-1,low=mu<.15,et=(top||low?1:ETC[gr]),eb=j===0?ETC[gr]:low?1:ETC[gr],M1=Mt*et*ang,M2=Mb*eb*ang,Ma=1.3*ma[0]*rGE,M=Math.max(M1,M2),kk=Math.min(M1,M2)/M,gR=mu<.15?.75:.8;muE=Math.max(muE,mu);
            for(const Nn of[Nh,Nb])cas.push({n:'E'+dir,se:1,t:1,g:gR,N:Nn,h:h[j],Mx:xd?M:Ma,My:xd?Ma:M,kx:xd?kk:.5,ky:xd?.5:kk});
            Vmx=Math.max(Vmx,ETV[gr]*(M1+M2)/hn*1);
            const Wt=Math.abs(Cv.Mt),Wb=Math.abs(Cv.Mb);for(const[fQ,fW]of[[1,.9],[.7,1.5]]){const Nn=Dj.gG*Gk+fQ*Dj.gQ*Qk*al+fW*Nv,M0=Math.max(mg[0]*(Dj.gG*x.gk+fQ*Dj.gQ*x.q0)/(Dj.gG*x.gk+Dj.gQ*x.q0)+fW*Wt,mg[1]+fW*Wb);cas.push({n:'W'+dir,t:1,N:Nn,h:h[j],Mx:xd?M0:ma[0],My:xd?ma[0]:M0,kx:.8,ky:.8});}
            const l1={Mt,Mb,M1,M2,Ne,Nh,Nb,mu,Mv:Math.max(Wt,Wb),Nv,Ve:Math.abs(Ce.V)*tq,Vv:Math.abs(Cv.V),Me:[Math.abs(Ce.Mt)*tq,Math.abs(Ce.Mb)*tq],et,eb,ang,Nf:W.gen?Math.abs(w.E.Nf[j][f][pc]):Ne,Nfv:W.gen?Math.abs(w.V.Nf[j][f][pc]):Nv},l0=(o.lat=o.lat||{})[dir];if(l0){for(const k of['Mv','Nv','Ve','Vv','Ne','Nf','Nfv'])l0[k]=Math.max(l0[k],l1[k]);l0.Me=l0.Me.map((v,i)=>Math.max(v,l1.Me[i]));}else o.lat[dir]=l1;}
          o.mu=muE;o.V=Vmx;}
        else{o.V=Math.max(z.mx[0]+z.mx[1],z.my[0]+z.my[1])/h[j];}
        o.arm=potArm(c,cas.slice(0,2),x.D,gr,t0,.0125+1e-9)&&(ph?potArm(c,cas,x.D,gr,t0,gr?.025:.0125+1e-9):1);if(!ph){if(!o.arm||gr&&o.N*1e3/(x.D.fc*c*c)>MU12[gr])mal.add(j);row.t[t0]=o;continue;}
        if(!o.arm&&vil){const A=.02*c*c,w=potVer(c,cas,x.D,A,A/4,25);if(w&&w.s.n.length>1&&/[xy]$/.test(w.s.n))W.dmal.add(w.s.n.slice(-1));}const lm=gr?MU12[gr]:1.05;o.lmu=lm;o.okmu=!gr||o.mu<=lm+1e-9;
        if(o.arm){o.cad=potCad(c,x.D,gr,o.arm.nb,o.arm.d,o.mu,o.V,o.Ge||o.Gk,h[j]-Math.max(x.hx,x.hy)/1000>0?(h[j]*1000-Math.max(x.hx,x.hy)):h[j]*1000,j===0);}
        if(!o.arm||!o.okmu||!o.cad.ok||o.cad.txt==='—')mal.add(j);row.t[t0]=o;}
      W.pot.push(row);}
    if(vil&&ph&&W.murs.length){W.mur=[];const bad=new Set();for(const w of W.murs)for(let j=0;j<n;j++){const m=mur17Un(W,w,j);W.mur.push(m);if(!m.ok.V||!m.ok.N||!m.ok.e)bad.add(j);if(ph&&!m.ok.M)mal.add(j);}if(bad.size&&!(+T.tw>0)){let c=0;for(const j of bad)if(W.tw[j]<500){W.tw[j]+=50;c=1;}for(let i=n-2;i>=0;i--)W.tw[i]=Math.max(W.tw[i],W.tw[i+1]);if(c){W.dmal.clear();continue;}}}
    /* glissement entre étages : h/550, ou h/800 avec des murs (GB/T 50011 tableau 5.5.1) */
    const dl=W.dl=W.murs.length?800:550;if(vil&&ph)for(const d of['x','y'])W.dir[d].dE.forEach((v,j)=>{if(Math.max(W.dir[d].dE[j],W.dir[d].dV[j])>1/dl+1e-9){W.dmal.add(d);mal.add(j);if(j)mal.add(j-1);}});
    if(!mal.size){if(!ph){ph=1;cg=cs.slice();W.dmal.clear();continue;}ok=true;break;}let ch=0;for(const j of mal)if(!(+fix[j]>0)&&cs[j]<(cg?Math.min(1200,cg[j]+300):1200)){cs[j]+=50;ch=1;}if(ch)W.dmal.clear();for(let j=n-2;j>=0;j--)if(!(+fix[j]>0))cs[j]=Math.max(cs[j],cs[j+1]);if(!ch){if(!ph){ph=1;cg=cs.slice();continue;}break;}}
  W.ok=ok;W.it=it;bouts17(W);tourSem(W);tourPou(W);tourChk(W);return W;}
/* ---------- semelles : une par type de poteau ---------- */
function tourSem(W){const{T,typ,chef,n,D}=W;W.exo=W.Ht<24&&n<=8;W.sem=typ.map(t0=>{const o=W.pot[0].t[t0],z=o.z,x=W.E[0],g=D.gG,q=D.gQ,al=o.al,F=g*o.Gk+q*o.Qk*al,Mb=Math.max(z.mx[1],z.my[1]),kM=(x.gk+x.q0)/(g*x.gk+q*x.q0),dg=z.mx[1]>=z.my[1]?'x':'y',cas=[{nm:'Charges verticales',Fk:o.Gk+o.Qk*al,Mk:Mb*kM,Vk:Mb*1.5*kM/W.h[0],F,M:Mb,V:Mb*1.5/W.h[0],d:dg}];
    if(o.lat)for(const d of['x','y']){const l=o.lat[d],mg=(d==='x'?z.mx:z.my)[1],cv=W.dir[d].V.col[0];void cv;const Vw=l.Vv;cas.push({nm:'Vent',Fk:o.Gk+.7*o.Qk*al+l.Nfv,Mk:mg*kM+l.Mv,Vk:Vw+mg*1.5*kM/W.h[0],F:g*o.Gk+.7*q*o.Qk*al+1.5*l.Nfv,M:mg+1.5*l.Mv,V:1.5*Vw+mg*1.5/W.h[0],d});
        if(!W.exo){const r=(x.gk+.5*x.q0)/(g*x.gk+q*x.q0);cas.push({nm:'Séisme',se:1,Fk:o.Ge+l.Nf,Mk:mg*r+l.Me[1],Vk:l.Ve,F:1.3*o.Ge+1.4*l.Nf,M:1.3*mg*r+1.4*l.Me[1],V:1.4*l.Ve,d},{nm:'Séisme',se:1,Fk:o.Ge-l.Nf,Mk:mg*r+l.Me[1],Vk:l.Ve,F:o.Ge-1.4*l.Nf,M:1.3*mg*r+1.4*l.Me[1],V:1.4*l.Ve,d});}}
    const c=W.c[0],I=Object.assign({},DEF6,{bc:c,hc:c,bar:o.arm?o.arm.txt:'8Φ20',bp:D.beton,sol:T.sol,fak:+T.fak,eb:+T.eb,ed:+T.ed,df:+T.df,beton:T.bs,acier:D.acier,gG:g,gQ:q,gr:W.gr,cas,N_g:Math.round(o.Gk),N_q:Math.round(o.Qk*al)}),R=calcul6(I,{});return{t:t0,I,R,nb:W.e.cols.filter(y=>y.t===t0).length,ok:R.checks.every(k=>k.ok)};});
  const mn=Math.min(...W.X.slice(1).map((v,i)=>v-W.X[i]),...W.Y.slice(1).map((v,i)=>v-W.Y[i])),mx=Math.max(...W.sem.map(s=>s.R.D.l));W.serre=mx>mn-200?[mx,mn]:null;}
/* ---------- poutres avec le séisme et le vent : acier du haut et du bas sur les appuis ---------- */
/* acier du haut nécessaire sur un appui, barres du bas comptées comme comprimées (GB 50010 §6.2.10 et §11.3.1) */
function apPou(M,b,h0,A2,D){if(!(M>0))return{A:0,xi:0};const z=h0-40,q=flexion(M,b,h0,D),lim=q.ok!==false&&Number.isFinite(q.As);if(lim&&q.xi<=80/h0)return{A:q.As,xi:q.xi};const M2=D.fy*A2*z/1e6;if(M<=M2)return{A:M*1e6/(D.fy*z),xi:0};const r=flexion(M-M2,b,h0,D);if(r.ok===false||!Number.isFinite(r.As))return{A:NaN,xi:9};if(r.xi*h0<80)return{A:M*1e6/(D.fy*z),xi:80/h0};return{A:A2+r.As,xi:r.xi};}
function tourPou(W){W.pou=[];if(!W.vil)return;const{n,gr,E}=W,U17={},V17={};if(W.gen)for(const l of W.g17.L){const q=(j,w)=>w*tribP(E[j],l.d)/2;U17[l.d+l.k]=l.eff(null,(j,P)=>q(j,P.ct)*(E[j].gk+(W.P.toit&&j===n-1?0:.5*E[j].q0)));V17[l.d+l.k]=l.eff(null,(j,P)=>q(j,P.ct)*(E[j].D.gG*E[j].gk+.7*E[j].D.gQ*E[j].q0));}
  for(const d of['y','x']){const w=W.dir[d],L=W.gen?(d==='x'?W.X:W.Y).slice(1):w.S.L,ql=E.map((x,j)=>{const Q=W.P.toit&&j===n-1?0:.5*x.q0,Ls=tribP(x,d),g=x.gk;return[Ls/2,Ls].map(l=>[(g+Q)*l,(x.D.gG*x.gk+.7*x.D.gQ*x.q0)*l]);});
    const GE=W.gen?null:ossature(w.S,E.map(()=>0),ql.map(v=>v.map(z=>z[0]))),GW=W.gen?null:ossature(w.S,E.map(()=>0),ql.map(v=>v.map(z=>z[1])));
    for(let j=0;j<n;j++){if(E[j].plat)continue;const x=E[j],B=d==='x'?x.Bx:x.By,D=x.D,c=W.c[j]/1000,h1=B.h-65,z={I:{M:0,b:0,w:0,E:0},E:{M:0,b:0,w:0,E:0}};let Vb=0;
      if(W.gen)pou17z(W,d,j,c,z,U17,V17,ql,v=>{Vb=Math.max(Vb,v);});else for(const f of[0,1]){const e=w.E.bm[j][f],g=GE.bm[j][f],gw=GW.bm[j][f],v=w.V.bm[j][f];if(!e)continue;const tq=f?1:w.tq,q0=ql[j][f][0];
        e.forEach((s,i)=>{const l=L[i],nuG=m=>Math.max(0,Math.abs(m)-q0*l/2*c/2),nuE=m=>Math.max(0,(Math.abs(m)-Math.abs(s.V)*c/2)*tq);
          for(const[m,mg,mw,mv,bout]of[[s.Ml,g[i].Ml,gw[i].Ml,v[i].Ml,i===0],[s.Mr,g[i].Mr,gw[i].Mr,v[i].Mr,i===e.length-1]]){const k=z[bout?'E':'I'];k.M=Math.max(k.M,1.3*nuG(mg)+1.4*nuE(m));k.b=Math.max(k.b,1.4*nuE(m)-nuG(mg));k.w=Math.max(k.w,nuG(mw)+1.5*Math.abs(mv));k.E=Math.max(k.E,nuE(m));}
          Vb=Math.max(Vb,ETB[gr]*1.4*(nuE(s.Ml)+nuE(s.Mr))/(l-c)+1.3*q0*(l-c)/2);});}
      const g=.75,rm=gr?Math.max({1:.4,2:.3,3:.25,4:.25}[gr]/100,{1:.8,2:.65,3:.55,4:.55}[gr]*D.ft/D.fy)*B.b*B.h:.002*B.b*B.h,A2=Math.min(B.inf||0,.5*(B.sup||0)||0),un=L.length===1;
      const S=un?{A:0,xi:0}:apPou(g*z.I.M,B.b,h1,B.inf,D),Sw=un?{A:0}:apPou(z.I.w,B.b,h1,B.inf,D),R0=apPou(g*z.E.M,B.b,h1,B.inf,D),Rw=apPou(z.E.w,B.b,h1,B.inf,D);void A2;
      const req=un?0:Math.max(S.A,Sw.A,rm),reqE=Math.max(R0.A,Rw.A,rm),top=Math.max(B.sup,req||0,reqE||0),reqB=Math.max(...['I','E'].map(k=>g*Math.max(0,z[k].b)*1e6/(D.fy*(h1-40))),gr?(gr===1?.5:.3)*Math.max(req||0,reqE||0):0);
      const s1=gr===1?Math.min(6*20,B.h/4,100):gr===2?Math.min(8*16,B.h/4,100):Math.min(8*16,B.h/4,150),s0=Math.floor(s1/25)*25,h0=B.h-65,Vl=(gr?.2:.25)*D.fc*B.b*h0/.85/1e3,Vc=(gr?.42:.7)*D.ft*B.b*h0/1e3;let cd=null;
      for(const p of[6,8,10,12])for(const nb of B.b>=350?[4]:[2,4])for(const s0_ of[s0,100].filter((v,i,a)=>v<=s0&&a.indexOf(v)===i)){if(cd||p<({1:10,2:8,3:8,4:6}[gr]||6))continue;if((Vc+D.fyv*nb*area(p)/s0_*h0/1e3)/.85>=Vb)cd={p,nb,s:s0_};}
      W.pou.push({d,j,B,un,z,Vb,Vl,cd,lc:gr===1?Math.max(2*B.h,500):Math.max(1.5*B.h,500),req,reqE,reqB,sup:B.sup,fil:B.fil,inf:B.inf,xi:Math.max(S.xi||0,R0.xi||0),lxi:gr===1?.25:gr&&gr<4?.35:.518,ko:!Number.isFinite(req)||!Number.isFinite(reqE)||Vb>Vl||!cd,pI:!un&&req>B.sup*1.0001?xPoCh(req,B.b,true):null,pE:reqE>B.fil*1.0001?xPoCh(reqE,B.b,true):null,pB:reqB>B.inf*1.0001?xPoCh(reqB,B.b,false):null});}}
  platSuite(W,U17,V17);}
/* largeur de plancher portée par une poutre dans l'axe des poteaux : L1 et KL1, ou panneaux qui portent dans les deux sens */
function tribP(x,d){const a=e2(x.X),b=e2(x.Y);if(x.plat)return d==='x'?b:a;if(x.m===1)return d==='y'?a:b/x.D.n_sec;const s=d==='x'?a:b,o=d==='x'?b:a;if(s<=o)return.625*s;const q=o/(2*s);return(1-2*q*q+q**3)*o;}
const e2=X=>Math.max(...X.slice(1).map((v,i)=>v-X[i]))/1000;
/* ---------- vérifications du bâtiment ---------- */
function tourChk(W){const L=W.chk=[],add=(g,lab,ok,val,msg,u)=>L.push({g,lab,ok:!!ok,val,msg:ok?'':msg||'',u}),{n,gr,vil}=W;
  for(const t0 of W.typ){let w=null;W.pot.forEach(r=>{const o=r.t[t0],q=o.arm?o.arm.v.q:9;if(!w||q>w.q)w={q,r,o};});add('pot',()=>t(NT12[t0]),W.pot.every(r=>r.t[t0].arm),w.o.arm?`${f(w.q*100,0)} % · ${t('niveau {0}',w.r.j+1)}`:t('niveau {0}',w.r.j+1),'Section trop petite : augmente la taille du poteau, ou laisse le logiciel la choisir.',w.q);}
  if(gr){let w=null;W.pot.forEach(r=>W.typ.forEach(t0=>{const o=r.t[t0];if(!w||o.mu/o.lmu>w.mu/w.lmu)w=o;}));add('pot',()=>t('Compression sous séisme : N / (fc A) (GB/T 50011 §6.3.6)'),w.mu<=w.lmu+1e-9,`${f(w.mu,2)} ${w.mu<=w.lmu+1e-9?'≤':'>'} ${f(w.lmu,2)}`,'Agrandir les poteaux du bas.',w.mu/w.lmu);
    const c=W.pot.flatMap(r=>W.typ.map(t0=>r.t[t0].cad)).filter(Boolean),z=c.reduce((a,x)=>x.V/x.lim>a.V/a.lim?x:a,c[0]);if(z)add('pot',()=>t('Effort tranchant des poteaux (GB 50010 §11.4)'),c.every(x=>x.ok&&x.txt!=='—'),`V = ${f(z.V,0)} ≤ ${f(z.lim,0)} kN`,'Agrandir les poteaux.',z.V/z.lim);}
  for(const s of W.sem)add('sem',()=>`${t('Semelle')} · ${t(NT12[s.t])}`,s.ok,m6T(s.R),(s.R.checks.find(k=>!k.ok)||{}).msg,s.R.so.q);
  add('sem',()=>t('Les semelles ne se touchent pas'),!W.serre,W.serre?`${f(W.serre[0]/1000,1)} m > ${f((W.serre[1]-200)/1000,1)} m`:`${f(Math.max(...W.sem.map(s=>s.R.D.l))/1000,1)} m`,'Les semelles se touchent : le sol est trop faible, il faut un radier ou des pieux.');
  if(vil){for(const[k,l]of[['dE','Glissement entre étages, séisme (GB/T 50011 §5.5.1)'],['dV','Glissement entre étages, vent (JGJ 3 §3.7.3)']]){const m=Math.max(...['x','y'].flatMap(d=>W.dir[d][k])),q=W.dl;add('lat',()=>t(l),m<=1/q+1e-9,`1/${f(Math.min(99999,1/m),0)} ${m<=1/q+1e-9?'≤':'>'} 1/${q}`,W.murs.length?'Le bâtiment bouge trop : ajouter un mur, ou allonger ceux qui existent.':'Le bâtiment bouge trop : agrandir les poteaux ou les poutres, ou ajouter des murs.',m*q);}
    const mr=W.murs.length&&W.dir.x.mw&&W.dir.y.mw&&W.rf<=.5,hl=(W.plat?{6:80,7:70,8:W.am>.2?40:55,9:0}:mr?{6:130,7:120,8:W.am>.2?80:100,9:50}:{6:60,7:50,8:W.am>.2?35:40,9:24})[vil[2]];add('lat',()=>t(W.plat?'Hauteur permise pour un plancher sans poutres et des murs (GB/T 50011 §6.1.1)':mr?'Hauteur permise pour des poteaux et des murs (GB/T 50011 §6.1.1)':'Hauteur permise pour des portiques (GB/T 50011 §6.1.1)'),W.Ht<=hl+1e-9,`${f(W.Ht,1)} ${W.Ht<=hl?'≤':'>'} ${hl} m`,'Trop haut pour des poteaux et des poutres seuls : il faut des voiles en béton.',W.Ht/hl);
    if(W.gen)chk17(W,add);else add('lat',()=>t('Méthode de calcul : H ≤ 40 m (GB/T 50011 §5.1.2)'),W.Ht<=40,`${f(W.Ht,1)} ${W.Ht<=40?'≤':'>'} 40 m`,'Au-delà de 40 m, le séisme demande une analyse modale : ce calcul ne donne qu’un ordre de grandeur.',W.Ht/40);
    platChk(W,add);const k=W.pou.filter(x=>x.ko||x.xi>x.lxi+1e-9);if(W.pou.length||!W.plat)add('lat',()=>t('Poutres assez hautes pour le séisme (GB/T 50011 §6.3.3)'),!k.length,k.length?`${k[0].B.nm} · ${t('niveau {0}',k[0].j+1)}`:'✓','Augmenter la hauteur des poutres.');}
  htChk(W,add);const V=W.E.filter((x,i,a)=>x.f1>0&&a.indexOf(x)===i);if(V.length){const v=V.reduce((a,x)=>x.f1/x.f0<a.f1/a.f0?x:a);add('vib',()=>t('Vibration du plancher (GB 50010 §3.4.6)'),v.f1>=v.f0-1e-9,`f1 = ${f(v.f1,1)} ${v.f1>=v.f0?'≥':'<'} ${f(v.f0,0)} Hz`,'Le plancher vibre quand on marche : augmenter la hauteur des poutres.',v.f0/v.f1);}
  W.nko=L.filter(c=>!c.ok).length;}
const NT12={coin:'Poteau d’angle','rive':'Poteau de rive','intérieur':'Poteau intérieur'};
/* quantités du bâtiment : poteaux de chaque étage et semelles, à la place des poteaux d'un seul étage.
   Barres d'un poteau : hauteur de l'étage et un recouvrement de 1,4 la (une barre sur deux) ; un cadre et ses épingles à chaque espacement. */
function tourQte(W){const Q={pot:{kg:0,V:0,D:{}},sem:{kg:0,V:0,D:{}}};/* mêmes formules, longueurs et cadres selon la norme du bâtiment */if(W.mur&&W.mur.length)Q.mur=qte17(W);if(W.dcm)Q.pou=qtPouE(W);const put=(q,d,kg,y)=>{q.kg+=kg;q.D[y+d]=(q.D[y+d]||0)+kg;};
  W.pot.forEach((r,j)=>W.typ.forEach(t0=>{const o=r.t[t0],x=W.E[j],D=x.D,m=nPot17(W,j,t0),h=W.h[j]*1000,c=r.c;Q.pot.V+=m*(c/1000)**2*(h-x.hd)/1000;if(!o.arm)return;
    const a=o.arm,cB=D.cB||D.cn||20;put(Q.pot,a.d,kgm(a.d)*(h+rc50(a.d,D))/1000*a.nb*m,sy16('l',D));if(!o.cad.p)return;const{p,s,s2,k}=o.cad,ns=nCad(W,j,c,s,s2,a.d,D),cr=2*cro16(p);put(Q.pot,p,kgm(p)*(4*(c-2*cB)+cr+2*Math.max(0,k-2)*(c-2*cB+cr))/1000*ns*m,sy16('e',D));}));
  W.sem.forEach(s=>{const m=s.nb;Q.sem.V+=m*(W.ec?XD[8].vol(s.R):m6Vol(s.R)).V;xWith6(s.R).forEach(g=>put(Q.sem,g.d,g.kg*m,sy16(cn16(6,g),s.R.D)));});for(const m of W.semM||[]){Q.sem.V+=sfV(m);barSF(W,m,(z,r,ro,c,d,L,n)=>put(Q.sem,d,kgm(d)*L/1000*n,sy16('l',W.D)));}return Q;}
/* cadres serrés près des nœuds : max(c, hn/6, 500), et hn/3 au pied du bâtiment (GB 50010 §11.4.12) */
const zSer=(W,j,c)=>{const x=W.E[j],hn=W.h[j]*1000-Math.max(x.hx,x.hy);return{hn,lt:Math.max(c,hn/6,500),lb:j===0?Math.max(c,hn/3,500):Math.max(c,hn/6,500)};};
/* dans la zone de recouvrement, cadres à min(100 ; 5d) au plus (16G101-1 p. 60) */
function nCad(W,j,c,s,s2,db,D){if(W.ec)return nCadE(W,j,c,s,s2,db,D);const h=W.h[j]*1000,q=(H,s)=>{const sr=Math.min(100,5*db),z=db>25||s<=sr?0:Math.min(H,2.3*rc50(db,D));return Math.ceil((H-z)/s)+Math.ceil(z/sr);};if(s2===s)return q(h-50,s)+1;const z=zSer(W,j,c),d=Math.min(h,z.lt+z.lb+(h-z.hn));return Math.ceil(d/s)+q(h-d,s2);}
/* barres d'une semelle calculée hors du projet ouvert */
function xWith6(R){if(R.ec)return xWithE(R);const L=[];m6Nom(R,(cel,ne,c,d,seg,n,ex)=>{seg=seg.map(r10);const l=seg.reduce((a,x)=>a+x,0);if(n>0&&l>0)L.push(Object.assign({cel,ne,c,d,seg,L:l,n,kg:kgm(d)*l/1000*n*ne},ex||{}));});return L;}
