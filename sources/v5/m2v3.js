/* ================= Modèle 2 : vues 3D (béton, armatures, efforts, déformée) et seuils ================= */
const M2V={mode:'beton',load:1,amp:60,part:'pp',eff:'M',grp:null,def:null,sel:null};
/* --- poutres : moments et efforts le long d’une file, toutes travées chargées (charge réelle et moments d’appui) --- */
function m2Ligne(p,lf){const n=p.n,Ms=m2TM(p,new Array(p.n).fill(1)),ni=48,out=[];
  const own=R2own(p),fn=(t,x)=>own+p.grp[t].reduce((a,o)=>a+o.F.fn(x)*(o.G+o.Q),0);
  for(let t=0;t<n;t++){const L=p.Ls[t];let RA=0;const xs=[...Array(ni+1)].map((_,q)=>L*q/ni),ws=xs.map(x=>fn(t,x));for(let q=0;q<ni;q++){const xm=(xs[q]+xs[q+1])/2;RA+=(ws[q]+ws[q+1])/2*(L-xm)/L*(L/ni);}
    let m0=0,v0=RA;const pts=[];for(let q=0;q<=ni;q++){if(q){const xm=(xs[q-1]+xs[q])/2,wm=(ws[q-1]+ws[q])/2;m0=RA*xs[q];let mm=0,vv=0;for(let u=0;u<q;u++){const xu=(xs[u]+xs[u+1])/2,wu=(ws[u]+ws[u+1])/2;mm+=wu*(L/ni)*(xs[q]-xu);vv+=wu*(L/ni);}m0-=mm;v0=RA-vv;}
      const x=xs[q],M=m0+Ms[t]*(1-x/L)+Ms[t+1]*x/L,V=v0+(Ms[t+1]-Ms[t])/L;pts.push([p.X0[t]+x,M*lf,V*lf]);}
    out.push(pts);}
  return out;}
const R2own=p=>M2.R.D.gG*(p.wc?p.own+p.wc:p.own);
/* --- flèche élastique d’une file de poutres (sections brutes en T), charge de calcul --- */
function m2Wfile(p){const D=M2.R.D,hd=D.h_dalle,bf=Math.min(Math.min(...p.Ls)*1000/3,p.b+12*hd*(p.cotes)),EI=D.Ec*1e3*inertieT(p.b,p.h,bf,hd)*1e-12;
  const r=femV(p.Ls,12,EI,null,p.gGt.map((g,t)=>g+p.qQt[t]));return{w:r.w,le:r.le,xn:r.xn,EI};}
function m2W(){const R2=M2.R,D=R2.D,S=R2.S;if(M2V.wk===R2)return M2V.W;
  const W0=new Map([...R2.PX,...R2.PY].map(p=>[p,Object.assign(m2Wfile(p),{x0:p.X0[0]})])),WX=R2.PX.map(p=>W0.get(p)),WY=R2.PY.map(p=>W0.get(p)),Dp=D.Ec*1e3*(D.h_dalle/1000)**3/12;
  const lin=(o,v)=>{v-=o.x0;if(o.le){const i=Math.max(0,Math.min(o.w.length-2,Math.floor(v/o.le))),u=v/o.le-i;return o.w[i]*(1-u)+o.w[i+1]*u;}
    const xn=o.xn;let i=0;while(i<xn.length-2&&xn[i+1]<v)i++;const u=Math.max(0,Math.min(1,(v-xn[i])/(xn[i+1]-xn[i])));return o.w[i]*(1-u)+o.w[i+1]*u;};
  const XX=D.X.map(v=>v/1000),YY=D.Y.map(v=>v/1000),idx=(A,v)=>{let i=0;while(i<A.length-2&&A[i+1]<=v)i++;return i;};
  const wPan=p=>p.c.f*(p.G+p.Q)*(p.ls/1000)**4/Dp;
  const lg=(d,i,j)=>{const z=R2.lig(d,i,j);return z?W0.get(z.p):null;},bord=D.vd?(x,y)=>{/* bord d'une case enlevée : la case voisine */const e=1e-6;for(const[a,b]of[[0,0],[-e,0],[0,-e],[-e,-e]]){const i=idx(XX,x+a),j=idx(YY,y+b);if(S.at(i,j)&&(a||b||true))return[i,j];}return null;}:null;
  const field=(x,y)=>{let i=idx(XX,x),j=idx(YY,y);if(bord){const z=bord(x,y);if(!z)return 0;[i,j]=z;}const u=Math.max(0,Math.min(1,(x-XX[i])/(XX[i+1]-XX[i]))),v=Math.max(0,Math.min(1,(y-YY[j])/(YY[j+1]-YY[j]))),p=S.at(i,j);
    return(1-v)*lin(lg('x',i,j),x)+v*lin(lg('x',i,j+1),x)+(1-u)*lin(lg('y',i,j),y)+u*lin(lg('y',i+1,j),y)+wPan(p)*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);};
  M2V.wk=R2;M2V.W={of:p=>W0.get(p),WX,WY,field,lin,wPan,Dp,XX,YY};return M2V.W;}
/* --- seuils (mêmes règles que le Modèle 1 : GB 50010 §7.2 et tableau 3.4.3) --- */
function m2SgCore(o,D0){const D=D0||M2.R.D,ftk=FTK[D.beton]||1.4*D.ft,Es=D.Es,Ec=D.Ec,aE=Es/Ec,th=2,G=sgGross(o.b,o.h,o.bf,o.hf),EcI=Ec*G.I;
  const Mcr=(o.hf?1.50:1.55)*ftk*G.I/(o.h-G.yc)/1e6,rho=o.As/(o.b*o.h0),gf=o.hf?(o.bf-o.b)*Math.min(o.hf,0.2*o.h0)/(o.b*o.h0):0,rte=Math.max(0.01,o.As/(0.5*o.b*o.h)),Bun=0.85*EcI;
  const B=M=>{if(M<=Mcr)return Bun/th;const ss=M*1e6/(0.87*o.h0*o.As),psi=Math.max(0.2,Math.min(1,1.1-0.65*ftk/(rte*ss)));return Math.min(Bun,Es*o.As*o.h0*o.h0/(1.15*psi+0.2+6*aE*rho/(1+3.5*gf)))/th;};
  const fl=l=>l<=0?0:o.wel*l*EcI/B(l*o.Md),[flim,flTxt]=o.lim||sgFlim(o.l0),lcr=Mcr/o.Md;
  let lf=null;for(let l=0.01;l<=3.0001;l+=0.01)if(fl(l)>=flim){const a=l-0.01,fa=fl(a),fb=fl(l);lf=Math.min(l,Math.max(a,a+0.01*(flim-fa)/Math.max(1e-9,fb-fa),lcr>a&&lcr<=l?lcr:0));break;}
  const den=D.gG*o.gk+D.gQ*o.qk,psi=psiQ(D.psiq),lq=(o.gk+psi*o.qk)/den;
  return sgFin(Object.assign({},o,{Mcr,lcr,flim,flTxt,lf,fl,lser:(o.gk+o.qk)/den,lperm:o.gk/den,lq,psi,fser:fl(lq)}),{D,b:o.b,h:o.h,As:o.As,h0:o.h0,Md:o.Md,fy:o.fy,deq:sgDeq(o.prop)});}
function m2Seuils(part){const R2=M2.R,D=R2.D,S=R2.S,key=part+'|'+D.psiq;if(M2V.sgk!==R2)M2V.sgc={},M2V.sgk=R2;if(M2V.sgc[key])return M2V.sgc[key];let s=null;
  if(part==='dalle'){/* panneau le plus défavorable : le plus grand moment de travée dans le sens court */
    const T=S.T.reduce((a,b)=>b.p.Ms>a.p.Ms?b:a);s=m2SgLB(R2,S.T.indexOf(T));}
  else if(part==='po'){const P=R2.pot;s={part,nom:t('Poteaux KZ'),lu:P.Nu/P.Nmax,gov:t('compression du poteau le plus chargé'),lcr:null,lf:null};}
  else s=m2SgKL(R2,part);
  M2V.sgc[key]=s;return s;}
/* une dalle type LBi, sur un calcul R2 quelconque (sert aussi aux solutions) */
function m2SgLB(R2,i){const D=R2.D,S=R2.S,T=S.T[i],p=T.p,hd=D.h_dalle,wel=p.c.f*(p.G+p.Q)*(p.ls/1000)**4/(D.Ec*1e3*(hd/1000)**3/12)*1000;
    let lu=Infinity,gov='';const tst=(M,A,h0,lab)=>{if(!(Math.abs(M)>1e-9))return;const l=sgMu(A,1000,h0,D,D.fy_dalle)/Math.abs(M);if(l<lu){lu=l;gov=lab;}};
    S.T.forEach((x,i)=>{tst(x.p.Ms,x.s.Apr,x.s.h0,t('flexion, {0} sens court',`LB${i+1}`));tst(x.p.Ml,x.l.Apr,x.l.h0,t('flexion, {0} sens long',`LB${i+1}`));});
    for(const d of['x','y']){const a=S.appuis[d];if(a)tst(a.M,a.Apr,a.h0,t('flexion, appuis de la dalle'));}
    return m2SgCore({part:'dalle',nom:`${t('Dalles LB')} · LB${i+1}`,b:1000,h:hd,bf:1000,hf:0,As:T.s.Apr,h0:T.s.h0,Md:p.Ms,fy:D.fy_dalle,prop:T.s.prop,wel,l0:p.ls,gk:p.g,qk:p.q,lu,gov,sec:t('travée, sens court')},D);}
function m2SgKL(R2,part){const D=R2.D;{const B=R2.B.find(b=>b.nom===part)||R2.B[0],hd=D.h_dalle,sp=B.rows.filter(r=>!r.ap).reduce((a,b)=>b.M>a.M?b:a),Wl=B.list.map(p=>[p,m2Wfile(p).w]),w=Math.max(...Wl.map(([,a])=>Math.max(...a)))*1000;
    /* trame libre : la flèche maximale et sa propre travée */
    let l0w=B.L;if(B.list.some(p=>p.Ls.some(v=>v!==p.Ls[0]))){let wm=-1;for(const[p,a]of Wl)a.forEach((v,i)=>{if(v>wm){wm=v;l0w=p.Ls[Math.min(p.n-1,Math.floor(i/12))]*1000;}});}
    let lu=Infinity,gov='';for(const r of B.rows){const l=sgMu(r.Apr,r.b,r.h0,D,D.fy)/Math.abs(r.M);if(l<lu){lu=l;gov=t('flexion, section {0}',t(r.section));}}
    if(B.sh.Vcs/B.V<lu){lu=B.sh.Vcs/B.V;gov=t('effort tranchant, appui {0}',t('le plus chargé'));}
    const l0=B.list.reduce((a,b)=>b.gG+b.qQ>a.gG+a.qQ?b:a);return m2SgCore({part,nom:m2BN(B.nom),b:B.b,h:B.h,bf:B.bf,hf:hd,As:sp.Apr,h0:sp.h0,Md:sp.M,fy:D.fy,prop:sp.prop,wel:w,l0:l0w,gk:D.gG?(l0.gG/D.gG):0,qk:D.gQ?(l0.qQ/D.gQ):0,lu,gov,sec:sp.section},D);}}
/* flèche et fissures dans les vérifications du Modèle 2 (GB 50010 §7.2 et §7.1.2), avec une solution vérifiée pour les dalles */
function m2ElsH(R2,i){const key=R2.S.T[i].key,wl=R2.D.wlim;for(let h=R2.D.h_dalle+10;h<=Math.min(300,R2.D.h_dalle+80);h+=10){try{const R3=calcul2(Object.assign({},M2.I,{h_dalle:h}),R2.P),j=Math.max(0,R3.S.T.findIndex(x=>x.key===key)),s=m2SgLB(R3,j);if(s&&s.fser<=s.flim+1e-9&&!(s.wq>wl+1e-9))return h;}catch(e){}}return null;}
function m2Els(R2,nosol){const D=R2.D,wl=D.wlim,L=R2.checks,add=(grp,lab,ok,val,msg,ty,s)=>L.push({grp,lab,ok,val,msg:msg||'',els:ty,s});
  R2.S.T.forEach((T,i)=>{let s=null;try{s=m2SgLB(R2,i);}catch(e){}if(!s||!(s.flim>0))return;const nm=`LB${i+1}`,fo=s.fser<=s.flim+1e-9,wo=!(s.wq>wl+1e-9);let sol='';
    if((!fo||!wo)&&!nosol){const h=m2ElsH(R2,i);sol=h?()=>t('Solution vérifiée : dalle de {0} mm (Données).',h):()=>t('Épaissir la dalle ou ajouter de l’acier dans le sens court.');}
    add('Dalle',()=>t('{0} : flèche à long terme (GB 50010 §7.2)',nm),fo,`f = ${f(s.fser,1)} ${fo?'≤':'>'} ${s.flTxt} = ${f(s.flim,1)} mm`,fo?'':sol,'f',s);
    if(Number.isFinite(s.wq))add('Dalle',()=>t('{0} : ouverture des fissures (GB 50010 §7.1.2)',nm),wo,`wmax = ${f(s.wq,2)} ${wo?'≤':'>'} ${f(wl,2)} mm`,wo?'':sol,'w',s);});
  for(const b of R2.B){let s=null;try{s=m2SgKL(R2,b.nom);}catch(e){}if(!s||!(s.flim>0))continue;const fo=s.fser<=s.flim+1e-9,wo=!(s.wq>wl+1e-9);
    add(b.nom,()=>t('Flèche à long terme (GB 50010 §7.2)'),fo,`f = ${f(s.fser,1)} ${fo?'≤':'>'} ${s.flTxt} = ${f(s.flim,1)} mm`,fo?'':'Augmenter la hauteur de la poutre, ou l’acier tendu en travée.','f',s);
    if(Number.isFinite(s.wq))add(b.nom,()=>t('Ouverture des fissures (GB 50010 §7.1.2)'),wo,`wmax = ${f(s.wq,2)} ${wo?'≤':'>'} ${f(wl,2)} mm`,wo?'':'Des barres plus fines et plus nombreuses, ou plus d’acier tendu.','w',s);}
  return R2;}
/* ---------- scène 3D ---------- */
function m2Mat(c,op){return new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:0,transparent:op<1,opacity:op,vertexColors:false,side:THREE.DoubleSide,depthWrite:op>=1});}
function m2Box(x0,x1,y0,y1,z0,z1,mat,seg,info){const g=new THREE.BoxGeometry(Math.abs(x1-x0),Math.abs(z1-z0),Math.abs(y1-y0),seg[0],seg[2],seg[1]);const m=new THREE.Mesh(g,mat);
  const c=T3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.position.copy(c);m.userData=Object.assign({base:Float32Array.from(g.attributes.position.array),c:[(x0+x1)/2,(y0+y1)/2]},info||{});return m;}
function m2Build(mode){const R2=M2.R,D=R2.D,S=R2.S,XX=D.X.map(v=>v/1000),YY=D.Y.map(v=>v/1000),X=XX[D.nx],Y=YY[D.ny],hd=D.h_dalle/1000,H=D.H;V3.X=X;V3.Y=Y;
  if(typeof capClear==='function')capClear();if(V3.r)V3.r.clippingPlanes=[];
  if(V3.root)V3.s.remove(V3.root);V3.root=new THREE.Group();V3.s.add(V3.root);V3.geoKey='m2';V3.mem=[];V3.ferGrp=null;V3.simGrp=null;V3.mode='m2';M2V.fer=null;M2V.bmode=mode;demiSet(false);
  const G=V3.root,mem=[],vc=mode==='def'||mode==='eff',mat0=vc?null:m2Mat('#999',1),HT=trTrous(R2.TR);
  for(const p of S.P){const mat=vc?new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide}):mat0;
    for(const[x0,x1,y0,y1]of trRects(XX[p.i],XX[p.i+1],YY[p.j],YY[p.j+1],HT)){const m=m2Box(x0,x1,y0,y1,-hd,0,mat,[vc?16:1,vc?16:1,1],{k:'lb',p,el:`p:${p.i}_${p.j}`});G.add(m);mem.push(m);}}
  if(!vc)for(const o of R2.TR||[])if(!o.err)for(const B of o.B){const r=trRect(o,B),m=m2Box(r.x0/1000,r.x1/1000,r.y0/1000,r.y1/1000,-B.h/1000,-hd+.001,mat0,[1,1,1],{k:'tr',o,B,el:'t:'+o.n});G.add(m);mem.push(m);}
  for(const[L,dir]of[[R2.PX,'x'],[R2.PY,'y']])for(const p of L){const b=(dir==='x'?D.b_x:D.b_y)/1000,h=(dir==='x'?D.h_x:D.h_y)/1000,B=R2.B.find(q=>q.list.includes(p));
    const mat=vc?new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}):mat0,info={k:'kl',p,B,el:`f:${p.id}`};
    const m=dir==='x'?m2Box(p.X0[0],p.X0[p.n],YY[p.k]-b/2,YY[p.k]+b/2,-h,-hd+0.001,mat,[vc?p.n*12:1,1,vc?4:1],info):m2Box(XX[p.k]-b/2,XX[p.k]+b/2,p.X0[0],p.X0[p.n],-h,-hd+0.001,mat,[1,vc?p.n*12:1,vc?4:1],info);G.add(m);mem.push(m);}
  const c=D.poteau/1000;for(const q of R2.pot.cols){const m=m2Box(q.x/1000-c/2,q.x/1000+c/2,q.y/1000-c/2,q.y/1000+c/2,-H,-Math.max(D.h_x,D.h_y)/1000,vc?m2Mat('#6d7882',1):mat0,[1,1,1],{k:'kz',q,el:`c:${q.i}_${q.j}`});G.add(m);mem.push(m);}
  V3.mem=mem;sol10(XX.map((x,i)=>[String(i+1),x]),YY.map((y,j)=>[m2Lt(j),y]),-H);
  if(mode==='eff')m2EffBuild(G);
  if(mode==='def'){M2V.def=mem;m2Deform(M2V.load);}
  if(mode==='beton'||mode==='fer'||mode==='iso'){m2Apply3D(true);return;}
  m2Cam();}
function m2Cam(){if(V3.demi){cam10(demiDir());return;}cam10(new THREE.Vector3(-.62,.52,.78));}
/* barres : cylindres instanciés ; chaque type de poutre a son ferraillage */
function m2FerSegs(){const R2=M2.R;if(M2V.fsk===R2)return M2V.fsegs;const D=R2.D,S=R2.S,hd=D.h_dalle/1000,XX=D.X.map(v=>v/1000),YY=D.Y.map(v=>v/1000),segs=[],cov=0.02;let EL='',LY='';
  const add=(a,b,d,col)=>segs.push([a,b,d,col,EL,LY]);
  const bars=txt=>{const m=[...String(txt).matchAll(/(\d+)Φ(\d+)/g)].map(x=>[+x[1],+x[2]]);return m.length?m:[[2,16]];};
  /* dalle : barres inférieures dans chaque panneau, chapeaux sur les appuis */
  LY='dalle';S.P.forEach(p=>{EL=`p:${p.i}_${p.j}`;const tp=S.T.find(x=>x.key===p.tk),x0=XX[p.i],x1=XX[p.i+1],y0=YY[p.j],y1=YY[p.j+1],bx=p.sx?tp.s:tp.l,by=p.sx?tp.l:tp.s,pb=lirePas(bx.prop),pc=lirePas(by.prop);
    if(pb)for(let y=y0+0.1;y<y1-0.05;y+=pb.s/1000)add([x0+0.05,y,-hd+cov],[x1-0.05,y,-hd+cov],pb.d,COUL.dinf);
    if(pc)for(let x=x0+0.1;x<x1-0.05;x+=pc.s/1000)add([x,y0+0.05,-hd+cov+0.01],[x,y1-0.05,-hd+cov+0.01],pc.d,COUL.drep);});
  for(const a of S.A){const ps=a.fe&&lirePas(a.fe.prop);if(!ps)continue;EL=`s:${a.dir}:${a.i}:${a.j}`;const ext=a.ext/1000;
    if(a.dir==='x'){const x=XX[a.i];for(let y=YY[a.j]+0.1;y<YY[a.j+1]-0.05;y+=ps.s/1000)add([x-ext,y,-cov],[x+ext,y,-cov],ps.d,COUL.dsup);}
    else{const y=YY[a.j];for(let x=XX[a.i]+0.1;x<XX[a.i+1]-0.05;x+=ps.s/1000)add([x,y-ext,-cov],[x,y+ext,-cov],ps.d,COUL.dsup);}}
  for(const r of S.riv){const ps=lirePas(r.prop),b=r.b/2000-.025,e=r.b/2000+r.ln/1000,z1=-cov-15*ps.d/1000;EL=`p:${r.p.i}_${r.p.j}`;
    if(r.dir==='x'){const x=XX[r.i];for(let y=YY[r.j]+.1;y<YY[r.j+1]-.05;y+=ps.s/1000){add([x-r.sg*b,y,-cov],[x+r.sg*e,y,-cov],ps.d,COUL.dsup);add([x-r.sg*b,y,z1],[x-r.sg*b,y,-cov],ps.d,COUL.dsup);}}
    else{const y=YY[r.j];for(let x=XX[r.i]+.1;x<XX[r.i+1]-.05;x+=ps.s/1000){add([x,y-r.sg*b,-cov],[x,y+r.sg*e,-cov],ps.d,COUL.dsup);add([x,y-r.sg*b,z1],[x,y-r.sg*b,-cov],ps.d,COUL.dsup);}}}
  /* poutres : chaque file avec ses propres barres, travée par travée et appui par appui */
  for(const fl of R2.det.files){EL=`f:${fl.id}`;LY='long';const p=fl.p,b=fl.b/1000,h=fl.h/1000,X0=p.X0,Ls=p.Ls,n=p.n,dir=p.dir,P=(u,v,z)=>dir==='x'?[u,YY[p.k]+v,z]:[XX[p.k]+v,u,z],zs=-0.035-(dir==='x'?0.025:0);
    const lay=(k,N)=>-b/2+0.035+(b-0.07)*(N>1?k/(N-1):0.5);
    for(const tr of fl.tr){const bi=bars(tr.prop),nb=bi.reduce((s,x)=>s+x[0],0);let k=0;for(const[cnt,d]of bi)for(let q=0;q<cnt;q++,k++)add(P(X0[tr.t]+0.05,lay(k,nb),-h+0.035),P(X0[tr.t+1]-0.05,lay(k,nb),-h+0.035),d,COUL.inf);
      LY='etr';const st=lireZ(tr.sh.txt),zz=tr.sh.z;if(st){const z0=-h+0.025,z1=-0.025,y0=-b/2+0.025,y1=b/2-0.025,cc=R2.D.poteau/2000,ua=X0[tr.t]+cc+0.05,ub=X0[tr.t+1]-cc-0.05,hl=(ub-ua)/2*1000;
        const cad=u=>{add(P(u,y0,z0),P(u,y1,z0),st.d,COUL.etr);add(P(u,y0,z1),P(u,y1,z1),st.d,COUL.etr);add(P(u,y0,z0),P(u,y0,z1),st.d,COUL.etr);add(P(u,y1,z0),P(u,y1,z1),st.d,COUL.etr);};
        for(const[sg,u0]of[[1,ua],[-1,ub]])etrOffs(hl,st.s1,zz?st.s2:null,zz?zz.n1:0,sg<0).forEach(([o])=>cad(u0+sg*o/1000));}LY='long';}
    for(const a of fl.ap){const bs=bars(a.prop),ns=bs.reduce((s,x)=>s+x[0],0);let k2=0;for(const[cnt,d]of bs)for(let q=0;q<cnt;q++,k2++)add(P(X0[a.s]-Ls[a.s-1]/3,lay(k2,ns),zs),P(X0[a.s]+Ls[a.s]/3,lay(k2,ns),zs),d,COUL.sup);}
    for(const e of[0,1])add(P(X0[0]+0.05,lay(e,2),-0.035),P(X0[n]-0.05,lay(e,2),-0.035),12,COUL.mont);
    s316(R2.D,fl,X0,P,add,g=>{LY='etr';g();LY='long';});}
  /* poteaux */
  const P0=R2.pot,c=D.poteau/1000,pb=/(\d+)Φ(\d+)/.exec(P0.prop)||[0,8,16],nbar=+pb[1],dd=+pb[2],kk=nbar/4+1,e=c/2-0.04;
  LY='pot';for(const q of P0.cols){EL=`c:${q.i}_${q.j}`;const x=q.x/1000,y=q.y/1000,pts=[];for(let i=0;i<kk;i++){const u=-e+2*e*i/(kk-1);pts.push([u,-e],[u,e]);if(i>0&&i<kk-1)pts.push([-e,u],[e,u]);}
    for(const[u,v]of pts)add([x+u,y+v,-D.H],[x+u,y+v,-0.03],dd,COUL.pot);}
  M2V.fsk=R2;return M2V.fsegs=TRH.seg2&&R2.TR&&R2.TR.length?TRH.seg2(R2,segs):segs;}
/* barres affichées : élément choisi et calques cochés */
function m2FerMesh(){const segs=m2FerSegs(),G=V3.root,iso=M2.tab==='iso',lay=iso?['long','etr','pot','dalle']:M2T.lay;if(M2V.fer){G.remove(M2V.fer);M2V.fer=null;}if(!iso&&M2T.aff!=='fer'){M2V.nbars=0;leg9();return;}
  const grp=new THREE.Group(),groups={};let n=0;for(const s of segs){if(!lay.includes(s[5])||!m2InZ(s[4]))continue;(groups[s[3]]=groups[s[3]]||[]).push(s);n++;}if(V3.demi)for(const c in groups)groups[c]=demiSegs(groups[c],s=>s[5]==='dalle',4);
  const up=new THREE.Vector3(0,1,0),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Sv=new THREE.Vector3();
  for(const col in groups){const L=groups[col],g=new THREE.CylinderGeometry(1,1,1,6,1),mat=demiBar(new THREE.MeshStandardMaterial({color:col,roughness:.5})),im=new THREE.InstancedMesh(g,mat,L.length);
    L.forEach(([a,b,d],i)=>{const A=T3(...a),Bv=T3(...b),dv=Bv.clone().sub(A),len=dv.length(),r=Math.max(0.004,d/2000)*(V3.demi?3:1.4);Q.setFromUnitVectors(up,dv.normalize());M.compose(A.add(Bv).multiplyScalar(.5),Q,Sv.set(r,len,r));im.setMatrixAt(i,M);});
    grp.add(im);}
  G.add(grp);M2V.fer=grp;M2V.nbars=n;leg9(grp);}
/* déformée : couleur selon la flèche, amplifiée */
function m2Deform(lf){const W=m2W(),R2=M2.R,D=R2.D,Lx=D.Lx/1000,Ly=D.Ly/1000;let wm=1e-9;
  for(let x=0;x<=V3.X+1e-9;x+=Lx/8)for(let y=0;y<=V3.Y+1e-9;y+=Ly/8)wm=Math.max(wm,W.field(x,y));M2V.wm=wm;
  const amp=(M2V.amp/100)*0.12*Math.max(V3.X,V3.Y)/wm;M2V.ampK=amp;
  for(const m of M2V.def||[]){const u=m.userData;if(u.k==='kz'){continue;}const g=m.geometry,pos=g.attributes.position,b=u.base,n=pos.count;let col=g.attributes.color;if(!col){col=new THREE.BufferAttribute(new Float32Array(n*3),3);g.setAttribute('color',col);}
    const c3=T3(0,0,0);for(let i=0;i<n;i++){const lx=b[3*i]+m.position.x,lz=b[3*i+2]+m.position.z,x=lx+V3.X/2,y=-lz+V3.Y/2;let w=0;
      if(u.k==='lb')w=W.field(Math.max(0,Math.min(V3.X,x)),Math.max(0,Math.min(V3.Y,y)));else{const p=u.p;w=W.lin(W.of(p),p.dir==='x'?Math.max(0,Math.min(V3.X,x)):Math.max(0,Math.min(V3.Y,y)));}
      pos.array[3*i]=b[3*i];pos.array[3*i+2]=b[3*i+2];pos.array[3*i+1]=b[3*i+1]-w*lf*amp;const k=cmap(w*lf/wm);col.array[3*i]=k[0];col.array[3*i+1]=k[1];col.array[3*i+2]=k[2];}
    pos.needsUpdate=true;col.needsUpdate=true;g.computeVertexNormals();}}
/* efforts : diagrammes des moments (ou tranchants) sur les poutres, dalles colorées selon Ms */
function m2EffBuild(G){const R2=M2.R,D=R2.D,S=R2.S,XX=D.X.map(v=>v/1000),YY=D.Y.map(v=>v/1000),lf=M2V.load,mode=M2V.eff;let mmax=1e-9;const L=[];
  for(const[Ls,dir]of[[R2.PX,'x'],[R2.PY,'y']])for(const p of Ls){const pts=m2Ligne(p,1).flat();L.push([p,dir,pts]);for(const q of pts)mmax=Math.max(mmax,Math.abs(mode==='M'?q[1]:q[2]));}
  const k=0.09*Math.max(V3.X,V3.Y)/mmax*lf,pos=[],cols=[],cp=new THREE.Color(mode==='M'?EFC.Mp:EFC.Vp),cn=new THREE.Color(mode==='M'?EFC.Mn:EFC.Vn);
  for(const[p,dir,pts]of L){const B=R2.B.find(b=>b.list.includes(p));if(M2V.sel&&M2V.sel!==B.nom)continue;const z0=0.05,P=(u,z)=>dir==='x'?T3(u,YY[p.k],z):T3(XX[p.k],u,z);
    for(let i=0;i<pts.length-1;i++){const[u0,m0,v0]=pts[i],[u1,m1,v1]=pts[i+1];if(u1<=u0)continue;const a=mode==='M'?-m0:v0,b=mode==='M'?-m1:v1;/* moment positif tracé vers le bas (côté tendu) */
      const A=P(u0,z0),Bp=P(u1,z0),C=P(u1,z0+b*k),Dd=P(u0,z0+a*k),c=(a+b)/2>=0?(mode==='M'?cn:cp):(mode==='M'?cp:cn);
      for(const v of[A,Bp,C,A,C,Dd]){pos.push(v.x,v.y,v.z);cols.push(c.r,c.g,c.b);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  G.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.8})));
  /* dalles : moment dans chaque panneau, en travée (chaud) et sur appuis (bleu) ; profil parabolique entre les moments d’appui et le moment de travée */
  const apM=(dir,i,j)=>{const a=S.A.find(q=>q.dir===dir&&q.i===i&&q.j===j);return a?-Math.abs(a.M):0;};
  const mref=Math.max(...S.P.map(p=>Math.max(p.Ms,p.Ml)),...S.A.map(a=>Math.abs(a.M)),1e-9),cneg=new THREE.Color(EFC.Mp),c0=[.9,.92,.95];
  const prof=(a,b,m,u)=>a*(1-u)+b*u+(m-(a+b)/2)*4*u*(1-u);
  for(const m of V3.mem){const u=m.userData;const g2=m.geometry,n=g2.attributes.position.count,col=new THREE.BufferAttribute(new Float32Array(n*3),3),b=u.base;
    for(let i=0;i<n;i++){let c=[.55,.6,.66];
      if(u.k==='lb'&&mode==='M'){const p=u.p,x=b[3*i]+m.position.x+V3.X/2,y=-(b[3*i+2]+m.position.z)+V3.Y/2,uu=Math.max(0,Math.min(1,(x-XX[p.i])/(XX[p.i+1]-XX[p.i]))),vv=Math.max(0,Math.min(1,(y-YY[p.j])/(YY[p.j+1]-YY[p.j])));
        const mx=prof(apM('x',p.i,p.j),apM('x',p.i+1,p.j),p.sx?p.Ms:p.Ml,uu)*(0.3+0.7*Math.sin(Math.PI*vv)),my=prof(apM('y',p.i,p.j),apM('y',p.i,p.j+1),p.sx?p.Ml:p.Ms,vv)*(0.3+0.7*Math.sin(Math.PI*uu));
        const mm=Math.abs(mx)>=Math.abs(my)?mx:my,v=Math.min(1,Math.abs(mm)/mref*lf);
        c=mm>=0?cmap(v*0.85):[c0[0]+(cneg.r-c0[0])*v,c0[1]+(cneg.g-c0[1])*v,c0[2]+(cneg.b-c0[2])*v];}
      else if(u.k==='lb')c=[.78,.8,.83];
      col.array[3*i]=c[0];col.array[3*i+1]=c[1];col.array[3*i+2]=c[2];}g2.setAttribute('color',col);}
  M2V.mmax=mmax;}
