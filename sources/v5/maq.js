/* ================= maquette : le béton et les barres en vraies dimensions, pour Revit (IFC), PowerPoint en 3D (GLB) et le carnet =================
   Tout est en mètres, z vers le haut. S : éléments en béton {k, j, nom, sec, el, G:[{b:[x0,x1,y0,y1,z0,z1]} ou {q:[[x,z]…],y0,y1}], tr:[[x0,x1,y0,y1]…], info:{…}}.
   B : barres {j, el, d, col, etr, p:[[x,y,z]…]}. niv : niveaux {nom, z}. */
/* des segments d'une même barre (même élément, même diamètre, bouts communs) font une seule barre */
function mqFil(L){const o=[],G=new Map(),K=q=>q.map(v=>Math.round(v*2e4)).join();
  for(const s of L){const g=`${s[4]}|${s[2]}|${s[3]}|${s[5]}`;let x=G.get(g);if(!x)G.set(g,x={s,E:[],N:new Map()});const n=x.E.length,a=K(s[0]),b=K(s[1]);x.E.push([s[0],s[1],a,b]);for(const q of[a,b]){const l=x.N.get(q);if(l)l.push(n);else x.N.set(q,[n]);}}
  for(const{s,E,N}of G.values()){const vu=new Uint8Array(E.length),suit=(i,q)=>{const P=[];for(;;){vu[i]=1;const e=E[i],dir=e[2]===q;P.push(dir?e[1]:e[0]);q=dir?e[3]:e[2];const l=N.get(q);if(l.length!==2)break;const n=l.find(z=>!vu[z]);if(n==null)break;i=n;}return P;};
    const part=(i,q)=>{const e=E[i];o.push({el:s[4],d:s[2],col:s[3],ly:s[5],etr:s[3]===COUL.etr,p:[q===e[2]?e[0]:e[1],...suit(i,q)]});};
    /* d'abord les barres qui ont deux bouts libres, puis les cadres fermés */
    E.forEach((e,i)=>{if(vu[i])return;for(const q of[e[2],e[3]])if(N.get(q).length!==2){part(i,q);return;}});E.forEach((e,i)=>{if(!vu[i])part(i,e[2]);});}
  return o;}
const mqCad=(x,y,z,w,h,pl)=>{const a=w/2,b=h/2;return pl==='xy'?[[x-a,y,z-b],[x+a,y,z-b],[x+a,y,z+b],[x-a,y,z+b],[x-a,y,z-b]]:pl==='zy'?[[x,y-a,z-b],[x,y+a,z-b],[x,y+a,z+b],[x,y-a,z+b],[x,y-a,z-b]]:[[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z],[x-a,y-b,z]];};
const mqFam=e=>e.startsWith('pp')?'pp':e.startsWith('ps')?'ps':e.startsWith('po')?'pot':e.startsWith('tr')?'tr':'dalle';
const mqId=b=>{const s=[];for(let i=1;i<b.p.length;i++)s.push(Math.round(Math.hypot(...[0,1,2].map(k=>(b.p[i][k]-b.p[i-1][k])*1000))/5)*5);const a=s.join('+'),r=s.reverse().join('+');return`${mqFam(b.el)}|${b.c}|${b.d}|${a<r?a:r}`;};
/* barres d'un plancher (Modèles 1 et 2) : hauteur 0 au-dessus de la dalle ; po : avec les poteaux du plancher */
function mqBarres(x,P,po){const D=x.D;if(x.plat)return mqFil(platSeg(x,po));if(x.ec)return mqFil(segE0(x,po));if(x.m===2){let L=[];m2Hors(x.R,()=>{L=m2FerSegs();});const o=mqFil(po?L:L.filter(s=>s[5]!=='pot'));if(po)for(const g of x.R.det.KZ){const m=/(\d+)Φ(\d+)/.exec(g.prop);if(!m)continue;const d=+m[2],c=D.poteau,dt=d/4>8?10:8,sp=[200,150,100].find(s=>s<=Math.min(400,c,15*d))||100;
      for(const q of g.cols)for(let z=-D.H+.05;z<-D.h_dalle/1000;z+=sp/1000)o.push({el:`c:${q.i}_${q.j}`,d:dt,col:COUL.etr,etr:true,p:mqCad(q.x/1000,q.y/1000,z,c/1000-.05,c/1000-.05,'xz')});}return o;}
  const F=ferraillage(x.R,P||{}),ok=e=>po||!/^po/.test(e),B=F.B.filter(b=>ok(b.el)).map(b=>({el:b.el,d:b.d,col:COUL[b.c],etr:b.c==='etr',p:b.p,lab:b.lab,id:mqId(b)}));
  for(const s of F.S){if(!ok(s.el))continue;const X=s.x/1000,Y=s.y/1000,Z=s.z/1000,p=s.sh==='pp'?mqCad(X,Y,Z,D.b_pp/1000-.05,D.h_pp/1000-.05,'xy'):s.sh==='ps'?mqCad(X,Y,Z,D.b_sec/1000-.05,D.h_sec/1000-.05,'zy'):mqCad(X,Y,Z,D.poteau/1000-.05,D.poteau/1000-.05,'xz');B.push({el:s.el,d:s.d,col:COUL.etr,etr:true,p,lab:s.lab,id:`${mqFam(s.el)}|etr|${s.d}|${s.sh}`});}
  return B;}
/* ce qui est écrit dans la fiche de chaque élément : ses barres */
function mqTxt(x,P){const o={},R=x.R;P=P||{};if(x.plat){o.sl='';o.po=()=>({bas:''});return o;}if(x.ec){const z=(d,f)=>{const F=x.F[d][f]||x.F[d][0],q=F.o;return{bas:tx(q.rv.prop),haut:tx(q.sup.prop),cad:tx(q.etr.prop)};};o.pp=(k,i)=>z('y',i===0||i===x.nx?0:1);o.ps=(i,k)=>z('x',k===0||k===x.ny?0:1);o.nY=()=>t(x.m===7?'Poutre principale':'Poutre en largeur');o.nX=()=>t(x.m===7?'Poutre secondaire':'Poutre en longueur');o.sl='';o.po=()=>({bas:R.po.prop||''});return o;}if(x.m===1){const v=k=>P[k]||'';o.pp=k=>({bas:v(k===0||k===x.ny-1?'pp:Travée de rive':'pp:Travée interm. (M+)'),haut:v('pp:Appui B (nu)'),cad:v('pp:V:A')});o.ps=()=>({bas:v('ps:1'),haut:v('ps:B'),cad:v('ps:V:A')});o.nY=()=>'KL1';o.nX=()=>'L1';o.sl='LB1';o.po=()=>({bas:v('pot:L'),cad:v('pot:T')});}
  else{const F=(d,k)=>R.det.files.find(f=>f.dir===d&&f.k===k),N=new Map();R.det.KL.forEach(g=>g.files.forEach(f=>N.set(f,g.nom)));const fi=(d,k,t0)=>{const l=F(d,k);if(!l)return{};const T=l.tr.find(q=>q.t===t0),A=l.ap.map(a=>a.prop).filter(Boolean);return{bas:T&&T.prop||'',haut:[...new Set(A)].join(' ; '),cad:T&&T.sh&&T.sh.txt||''};};
    o.pp=(t0,i)=>fi('y',i,t0);o.ps=(t0,k)=>fi('x',k,t0);o.nY=i=>N.get(F('y',i))||'KL';o.nX=k=>N.get(F('x',k))||'KL';o.sl='LB';o.po=()=>({bas:R.pot.prop||''});}
  return o;}
/* béton d'un étage : poteaux, une poutre par travée entre ses appuis, dalle percée, poutres de bord, marches */
function mqEtage(M,x,j,z0,zt,c,T,po){const B=v=>v/1000,hd=B(x.hd),c2=B(c)/2,by=B(x.by),hy=B(x.hy),bx=B(x.bx),hx=B(x.hx),TR=x.R.TR||[],HT=trTrous(TR),A=(k,o)=>M.S.push(Object.assign({k,j,tr:[],info:{}},o)),D=x.D;
  const vd=D.vd;x.cols.forEach(q=>{const[X,Y]=pos17(x,q).map(B);A('po',{nom:`${t('Poteau')} ${b3Nom(q)}`,sec:`${c} × ${c}`,el:`c:${q.i}_${q.k}`,G:[{b:[X-c2,X+c2,Y-c2,Y+c2,z0,zt-hd]}],info:po?po(q):T.po(q)});});
  if(x.plat)platRet(x,B(c)).forEach((r,n)=>A('sl',{nom:`${t('Retombée')} ${b3Nom(x.cols[n])}`,sec:`${D.bh} × ${D.bh} × ${D.hp}`,el:`c:${x.cols[n].i}_${x.cols[n].k}`,G:[{b:[...r,zt-hd-B(D.hp),zt-hd]}]}));
  x.X.forEach((v,i)=>{for(let k=0;k<x.ny;k++)if(!x.plat&&(!vd||pou17(x,'y',i,k)))A('pp',{nom:`${T.nY(i)} ${i+1}, ${m2Lt(k)}-${m2Lt(k+1)}`,sec:`${x.by} × ${x.hy}`,el:x.m===1?'pp'+i:'f:y'+i,G:[{b:[B(v)-by/2,B(v)+by/2,B(x.Y[k])+c2,B(x.Y[k+1])-c2,zt-hy,zt-hd]}],info:T.pp(k,i)});});
  const nb=x.plat?-1:x.ss?x.ss.length-1:x.m===1?x.R.dalle.nb:x.ny;for(let n=0;n<=nb;n++){const y=x.ss?B(x.ss[n]):x.m===1?m1S(D,n)/1000:B(x.Y[n]),ligne=x.m!==1&&!x.ss||n%D.n_sec===0,e=ligne?c2:by/2,h=x.m===1||x.m===7?HT.filter(z=>(z.o.cut||[]).includes(n-z.o.j0)):[];
    for(let i=0;i<x.nx;i++)if(!vd||pou17(x,'x',n,i))trRects(B(x.X[i])+e,B(x.X[i+1])-e,y-.01,y+.01,h).forEach(r=>A('pp',{nom:x.m===1||x.ss?`${T.nX(n)} ${t('n°')} ${n+1}, ${i+1}-${i+2}`:`${T.nX(n)} ${m2Lt(n)}, ${i+1}-${i+2}`,sec:`${x.bx} × ${x.hx}`,el:x.m===1?'ps'+n:'f:x'+n,G:[{b:[r[0],r[1],y-bx/2,y+bx/2,zt-hx,zt-hd]}],info:T.ps(i,n)}));}
  const ed=Math.max(B(c),x.plat?0:by)/2;A('sl',{nom:`${t('Dalle')} ${T.sl} · h = ${x.hd}`,sec:`h ${x.hd}`,el:'dalle',G:vd?cas17(x,ed).flatMap(q=>trRects(...q,HT)).map(q=>({b:[...q,zt-hd,zt]})):[{b:[-ed,x.LX+ed,-ed,x.LY+ed,zt-hd,zt]}],tr:vd?[]:HT.map(h=>[h.x0,h.x1,h.y0,h.y1])});
  for(const o of TR){if(o.err)continue;o.B.forEach((q,n)=>{const r=trRect(o,q);A('pp',{nom:`${q.nom||'BD'} · ${t(TRTY[o.ty]?TRTY[o.ty][0]:'Trémie')}`,sec:`${q.b} × ${q.h}`,el:'tr'+n,G:[{b:[B(r.x0),B(r.x1),B(r.y0),B(r.y1),zt-B(q.h),zt-hd]}]});});
    if(o.ty==='e'&&o.cl===2)A('es',{nom:t('Escalier'),sec:'',el:'es',G:trMarches(o,z0,zt).map(q=>({b:q}))});}}
/* barres des poteaux d'un niveau du bâtiment, du dessus d'un plancher au recouvrement du suivant */
function mqPoteaux(W,j){const r=W.pot[j],c=r.c/1000,b=j?W.z[j-1]:-W.T.df/1000+.15,h=W.z[j]+(j<W.n-1?.7:-.04),hn=W.z[j]-(j?W.z[j-1]:-W.T.df/1000),o=[],x=W.E[j];
  for(const q of x.cols){const v=r.t[q.t],a=v.arm;if(!a)continue;const[X,Y]=pos17(x,q).map(v=>v/1000),el=`c:${q.i}_${q.k}`,k=a.nb/4+1,e=c/2-.03-a.d/2000,P=[];for(let i=0;i<k;i++){const u=-1+2*i/(k-1);P.push([u,-1],[u,1]);if(i&&i<k-1)P.push([-1,u],[1,u]);}
    for(const[u,w]of P)o.push({j,el,d:a.d,col:COUL.pot,etr:false,p:[[X+u*e,Y+w*e,b],[X+u*e,Y+w*e,h]]});
    const d=v.cad,s1=(d&&d.s||150)/1000,s2=(d&&d.s2||200)/1000,p=d&&d.p||8,ld=Math.max(c,hn/6,.5);for(let z=b+.05;z<W.z[j]-.05;z+=z-b<ld||W.z[j]-z<ld+.6?s1:s2)o.push({j,el,d:p,col:COUL.etr,etr:true,p:mqCad(X,Y,z,c-.05,c-.05,'xz')});}
  return o;}
/* autres ouvrages : dalle, escalier, caissons, semelle (vue 3D du modèle) */
const MQK={v:'vo',x:'pp',p:'sl',t:'pp',mur:'mur',d:'sl',j:'pp',k:'pp',pot:'po',po:'po',ap:'mur',tr:'sl',bal:'sl'};
function mqAutre(M,m,j,fer){if(m===3){const R=M3.R,D=R.D,G=m3Geo(R),B=v=>v/1000,X=G.X.map(B),Y=D.Ly/1000,h=R.h/1000,H=+D.H,hb=Math.max(D.hb/1000,h+.05);M.S.push({k:'sl',j,nom:`${t('Dalle')} · h = ${R.h}`,sec:`h ${R.h}`,el:'dalle',tr:[],info:{},G:[{b:[B(G.a),B(G.b),0,Y,-h,0]}]});
    for(let i=0;i<=R.n;i++){const w=R.wS(i)/2000,mur=R.kind(i)==='mur';M.S.push({k:mur?'mur':'pp',j,nom:`${t(mur?'Mur':'Poutre')} ${i+1}`,sec:`${R.wS(i)}`,el:'s:'+i,tr:[],info:{},G:[{b:[X[i]-w,X[i]+w,0,Y,mur?-H:-hb,-h]}]});}
    if(fer)mqFil(m3Segs()).forEach(b=>M.B.push(Object.assign(b,{j})));return;}
  const X=XD[m],R=X.R,E={};for(const s of X.solids(R)){const g=s.q?{q:s.q,y0:s.y0,y1:s.y1}:{b:s.b},k=mB(m)===19&&s.k==='ap'||(m===6||mB(m)===9)&&s.k==='d'?'se':(m===6||mB(m)===9)&&s.k==='p'?'be':MQK[s.k]||'pp',id=k+s.el;if(k==='po'&&m===5){M.S.push({k,j,nom:t('Poteau'),sec:'',el:s.el,tr:[],info:{},G:[g]});continue;}
    const e=E[id]||(E[id]={k,j,nom:mqNom(m,s,k),sec:'',el:s.el,tr:[],info:{},G:[]});if(!e.G.length)M.S.push(e);e.G.push(g);}
  if(m===6)M.S.filter(s=>s.k==='se').forEach(s=>{s.nom='DJ1';s.sec=`${R.D.l} × ${R.D.b} × ${R.D.h}`;s.info.bas=`${tx(R.x.prop)} ; ${tx(R.y.prop)}`;});
  if(fer)mqFil(X.segs(R)).forEach(b=>M.B.push(Object.assign(b,{j})));}
const mqNom=(m,s,k)=>{if(k==='mur')return t('Mur');if(mB(m)===19&&k==='se')return t('Appui');if(m===6||mB(m)===9&&(k==='se'||k==='be'))return t(k==='se'?'Semelle':k==='be'?'Béton de propreté':'Poteau');const e=xEl3(s.el);return e?e.nm():t({vo:'Volée',sl:'Dalle',pp:'Poutre',po:'Poteau'}[k]||'Dalle');};
/* maquette de ce qui est ouvert : le bâtiment avec tous ses étages, ou la partie en cours ; fer : avec les barres */
function mqFaire(fer,tout){const M={nom:'',niv:[],S:[],B:[],mat:{}},met=(L,j,dz,dx)=>L.forEach(b=>M.B.push({j,el:b.el,d:b.d,col:b.col,etr:b.etr,id:b.id,p:dz||dx?b.p.map(q=>[q[0]+(dx||0),q[1],q[2]+dz]):b.p}));
  if(HOMEV==='bat'){const b=batCur(),W=b.T?tour(b):null;M.nom=b.nom;prjGarde();
    if(W){M.niv=[...W.z.map((z,j)=>({nom:t('Niveau {0}',j+1),z:j?W.z[j-1]:0})),{nom:t('Fondations'),z:-W.T.df/1000}];const jf=W.n,C=new Map();M.mat={b:W.E[0].D.beton,a:W.E[0].D.acier,s:W.T.bs};
      W.E.forEach((x,j)=>{const P=mod11(donnees11(x.p),x.m).pose,r=W.pot[j];mqEtage(M,x,j,j?W.z[j-1]:-W.T.df/1000+hS0(W)/1000,W.z[j],W.c[j],mqTxt(x,P),q=>{const v=r.t[q.t];return{bas:v.arm?v.arm.txt:'',cad:v.cad?v.cad.txt:''};});
        if(W.murs.length)vol17(W,j).forEach(({b,w})=>{const m=(W.mur||[]).find(q=>q.w===w&&q.j===j);M.S.push({k:'mur',j,nom:`${t('Mur')} ${w.nm}`,sec:`${W.tw[j]}`,el:`q:${w.id}`,tr:[],info:m&&m.ho&&m.ve?{bas:`${t('verticales')} ${m.ve.txt}`,cad:`${t('horizontales')} ${m.ho.txt}`}:{},G:[{b:[...b,j?W.z[j-1]:-W.T.df/1000+hS0(W)/1000,W.z[j]-x.hd/1000]}]});});
        if(fer){let L=C.get(x.p);if(!L)C.set(x.p,L=mqBarres(x,P));met(L,j,W.z[j]);mqPoteaux(W,j).forEach(q=>M.B.push(q));fer17(W,j,j?W.z[j-1]:-W.T.df/1000+.15,W.z[j]).forEach(s=>M.B.push({j,el:`q:${s[4].id}`,d:s[2],col:s[3]==='h'?COUL.etr:COUL.pot,etr:s[3]==='h',p:[s[0],s[1]]}));}});
      for(const m of W.semM||[]){const z=-W.T.df/1000,h=m.h/1000,cn=m.D.cn/1000;M.S.push({k:'se',j:jf,nom:`${m.nm} · ${sfNm(m)}`,sec:sfT(W,m),el:`f:${m.id}`,G:decE(m.R).map(r=>({b:[...r,z,z+h]})),tr:[],info:{bas:`${m.b1?m.b1.txt:''} ; ${m.b2?m.b2.txt:''}`}});if(fer&&m.b1&&m.b2)m.R.forEach((r,i)=>{const x=m.g.w[i].d==='x',a=x?r:[r[2],r[3],r[0],r[1]],P=(u,v,q)=>x?[u,v,q]:[v,u,q],put=(d,p)=>M.B.push({j:jf,el:`f:${m.id}`,d,col:COUL.pot,etr:false,p});for(let u=a[0]+cn;u<a[1]-cn+1e-6;u+=m.b1.s/1000)put(m.b1.fi,[P(u,a[2]+cn,z+cn),P(u,a[3]-cn,z+cn)]);for(let v=a[2]+cn;v<a[3]-cn+1e-6;v+=m.b2.s/1000)put(m.b2.fi,[P(a[0]+cn,v,z+cn+.02),P(a[1]-cn,v,z+cn+.02)]);});}
      for(const s of W.sem){const D=s.R.D,L=fer?mqFil(m6Avec(s.R,()=>m6Seg(XM.R))):[];W.e.cols.filter(q=>q.t===s.t&&horsM(W,q)).forEach(q=>{const X=W.X[q.i]/1000,Y=W.Y[q.k]/1000;let z=-W.T.df/1000;const G=[];s.R.st.forEach(a=>{G.push({b:[X-a.l/2000,X+a.l/2000,Y-a.b/2000,Y+a.b/2000,z,z+a.h/1000]});z+=a.h/1000;});
          M.S.push({k:'se',j:jf,nom:`${seN(W,W.typ.indexOf(s.t))} · ${b3Nom(q)}`,sec:`${D.l} × ${D.b} × ${D.h}`,el:`s:${q.i}_${q.k}`,G,tr:[],info:{bas:`${tx(s.R.x.prop)} ; ${tx(s.R.y.prop)}`}});
          L.forEach(o=>M.B.push({j:jf,el:`s:${q.i}_${q.k}`,d:o.d,col:o.col,etr:o.etr,p:o.p.map(v=>[v[0]+X-D.l/2000,v[1]+Y-D.b/2000,v[2]-W.T.df/1000])}));});}}
    /* les parties qui ne sont pas des étages empilés sont posées à côté */
    let dx=W?W.e.LX+4:0;for(const p of batPz(b.id)){if(W&&(W.P.N.some(x=>x[0]===p)||!tout&&p.rl==='esc'&&M.S.some(s=>s.k==='es')))continue;/* l'escalier est déjà dessiné dans le bâtiment */const n0=M.S.length,b0=M.B.length,j=M.niv.push({nom:projNom(p),z:0})-1;batAvec(p,m=>mqPartie(M,m,j,fer,p));let a=1e9,e=-1e9;for(let i=n0;i<M.S.length;i++)for(const g of M.S[i].G){const X=g.b?[g.b[0],g.b[1]]:g.q.map(q=>q[0]);a=Math.min(a,...X);e=Math.max(e,...X);}
      if(e<a){M.niv.pop();continue;}const s=dx-a;for(let i=n0;i<M.S.length;i++){for(const g of M.S[i].G)if(g.b)g.b=[g.b[0]+s,g.b[1]+s,...g.b.slice(2)];else g.q=g.q.map(q=>[q[0]+s,q[1]]);M.S[i].tr=M.S[i].tr.map(q=>[q[0]+s,q[1]+s,q[2],q[3]]);}for(let i=b0;i<M.B.length;i++)M.B[i].p=M.B[i].p.map(q=>[q[0]+s,q[1],q[2]]);dx=e+s+3;}
    if(!M.mat.b)M.mat={b:'C30',a:'HRB400'};return M;}
  prjGarde();M.nom=projNom();M.niv=[{nom:t('Niveau {0}',1),z:0}];mqPartie(M,modAct(),0,fer,prjCur());return M;}
/* une seule partie, avec ses propres poteaux */
function mqPartie(M,m,j,fer,p){if(m<3){const x=etgDe(p);if(!x)return;const P=mod11(donnees11(p),m).pose,H=+x.D.H;M.mat={b:x.D.beton,a:x.D.acier};mqEtage(M,x,j,0,H,x.c0,mqTxt(x,P));if(fer)mqBarres(x,P,1).forEach(b=>M.B.push({j,el:b.el,d:b.d,col:b.col,etr:b.etr,id:b.id,p:b.p.map(q=>[q[0],q[1],q[2]+H])}));return;}
  const R=m===3?M3.R:XD[m].R;M.mat={b:R.D.beton,a:R.D.acier};if(m>3&&XD[m].st){M.ac=R;return;}mqAutre(M,m,j,fer);}
/* volume d'un élément (m³), trous de la dalle déduits */
const mqVol=s=>s.G.reduce((a,g)=>{if(g.b)return a+(g.b[1]-g.b[0])*(g.b[3]-g.b[2])*(g.b[5]-g.b[4])-s.tr.reduce((q,h)=>q+(h[1]-h[0])*(h[3]-h[2]),0)*(g.b[5]-g.b[4]);let A=0;g.q.forEach((p,i)=>{const n=g.q[(i+1)%g.q.length];A+=p[0]*n[1]-n[0]*p[1];});return a+Math.abs(A)/2*(g.y1-g.y0);},0);
const mqLon=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2]);return l;};
const mqKg=b=>mqLon(b.p)*Math.PI*b.d*b.d/4*7850e-6;
