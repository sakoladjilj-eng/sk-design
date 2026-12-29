/* ================= Efforts : charges, M, V, N et leur effet sur les éléments (portique 3D) ================= */
const EF={mode:'M',set:'all',sc:50,pick:null,grp:null,lab:null,geo:[],cols:null,cones:[],smax:1,mats:null,camKey:null};
const EFM=[['chg','Charges'],['M','Moments M'],['V','Tranchants V'],['N','Normaux N'],['sig','Effet de la flexion'],['tau','Effet du cisaillement']];
const EFS=[['all','Tout le plancher'],['ps','Poutres L1'],['pp','Poutres KL1'],['po','Poteaux KZ1']];
const EFN={chg:'Charges',M:'Moments fléchissants M',V:'Efforts tranchants V',N:'Efforts normaux N',sig:'Effet de la flexion',tau:'Effet du cisaillement'};
const DISPL=[['all','Q partout'],['imp','Q travées 1, 3… (cas ②)'],['pair','Q travées 2, 4… (cas ③)'],['12','Q travées 1 et 2 (cas ④)'],['none','Sans Q']];
const EFC={Mp:'#4f8cff',Mn:'#ff5a4d',Mc:'#f2b134',Vp:'#3ccf74',Vn:'#c77dff',Nc:'#5fd0ff',Nt:'#ff8a50',q:'#f2d06b',P:'#ff9e5e',R:'#5fd0ff'};
/* efforts internes d’une barre du portique (vérifiés : continuité aux nœuds, équilibre) */
const efB=(e,x)=>{const F=e.fe,p=-(e.q||0);return{M:F[4]+x*F[2]+p*x*x/2,V:F[2]+p*x,N:F[0]};};
const efC=(e,z)=>{const F=e.fe;return{N:F[0],My:F[4]+z*F[2],Mz:F[5]-z*F[1],V:Math.hypot(F[1],F[2])};};
const efIn=k=>EF.set==='all'||EF.set===k;
const efN=v=>f(v,Math.abs(v)>=100?0:1);
const efPkE=e=>e.t==='ps'?{t:'ps',j:e.j}:e.t==='pp'?{t:'pp',i:e.i}:{t:'po',i:e.i,k:e.kk};
const efSame=(a,b)=>!!a&&!!b&&a.t===b.t&&(a.t==='ps'?a.j===b.j:a.t==='pp'?a.i===b.i:a.i===b.i&&a.k===b.k);
const efNom=p=>p.t==='ps'?t('Poutre L1, file {0}',p.j+1):p.t==='pp'?t('Poutre KL1, file {0}',p.i+1):t('Poteau KZ1 {0}',`${LET[p.k]}${p.i+1}`);
const efValid=p=>!!p&&(p.t==='ps'?p.j>=0&&p.j<=R.C.nb:p.t==='pp'?p.i>=0&&p.i<=R.D.nx:R.C.cols.some(c=>c.i===p.i&&c.kk===p.k));
function efDefPick(){const D=R.D;if(EF.set==='pp')return{t:'pp',i:Math.max(1,Math.min(D.nx-1,REP.pp||1))};if(EF.set==='po'){const[i,k]=REP.pot||[1,1];return{t:'po',i,k};}return{t:'ps',j:Math.max(1,Math.min(R.C.nb-1,REP.ps||1))};}
const selNiv=()=>`<h4>${t('Charges')}</h4><select data-sel="niveau">${Object.entries(NIV).map(([k,l])=>`<option value="${k}"${SIMO.niveau===k?' selected':''}>${t(l)}</option>`).join('')}</select>
  <h4>${t('Disposition de Q')}</h4><select data-sel="disp">${DISPL.map(([k,l])=>`<option value="${k}"${SIMO.disp===k?' selected':''}>${t(l)}</option>`).join('')}</select>`;
/* section en T (table = dalle de largeur b′f de la note) ; poteau carré */
function efSec(k){const D=R.D,hf=D.h_dalle/1000;if(k==='po'){const c=D.poteau/1000;return{A:c*c,I:c**4/12,c};}
  const b=(k==='ps'?D.b_sec:D.b_pp)/1000,h=(k==='ps'?D.h_sec:D.h_pp)/1000,bf=(k==='ps'?R.sec.bfm:R.pp.bf)/1000,A1=bf*hf,A2=b*(h-hf),Ar=A1+A2,yc=(A1*hf/2+A2*(hf+h)/2)/Ar;
  return{b,h,bf,hf,A:Ar,yc,I:bf*hf**3/12+A1*(yc-hf/2)**2+b*(h-hf)**3/12+A2*((hf+h)/2-yc)**2};}
const efSig=(S,r,y)=>-r.N/S.A+r.M*(y-S.yc)/S.I;
function efTau(S,V,y){const w=y<S.hf?S.bf:S.b,m=y<S.hf?S.bf*y*(S.yc-y/2):S.b*(S.h-y)*((y+S.h)/2-S.yc);return Math.abs(V*m)/(S.I*w);}
const efTauC=q=>cmap(Math.pow(Math.abs(q),.8));
const efDiv=q=>{q=Math.max(-1,Math.min(1,q));const w=[.93,.94,.95],c=q>=0?[.84,.21,.16]:[.17,.42,.85],a=Math.pow(Math.abs(q),.6);return w.map((x,i)=>x+(c[i]-x)*a);};
/* élément du portique sous un point du modèle 3D (coordonnées du plan, m) */
function efLoc(u,x,y,z){const C2=R.C,D=R.D;
  if(u.kind==='ps'){const i=C2.irr?segIdx(C2.X,x,C2.nx):Math.max(0,Math.min(C2.nx-1,Math.floor(x/C2.Lx)));return{k:'ps',e:A.psE[u.j][i],xl:Math.max(0,Math.min(C2.lxi(i),x-C2.xp(i))),i};}
  if(u.kind==='pp'){const j=C2.irr?segIdx(C2.YS,y,C2.nb):Math.max(0,Math.min(C2.nb-1,Math.floor(y/C2.s)));return{k:'pp',e:A.ppE[u.i][j],xl:Math.max(0,Math.min(C2.ssj(j),y-C2.ys(j))),y:Math.max(0,Math.min(C2.ys(C2.nb),y))};}
  return{k:'po',e:u.e,xl:Math.max(0,Math.min(D.H,z+D.h_dalle/1000+D.H))};}
function efHov(a,depth){const lf=load,D=R.D;let pos,s;
  if(a.k==='po'){const r=efC(a.e,a.xl);pos=t('à {0} m du pied',f(a.xl,2));s=`N = ${f(r.N*lf,0)} kN · My = ${f(r.My*lf,1)} kN·m · Mz = ${f(r.Mz*lf,1)} kN·m · V = ${f(r.V*lf,1)} kN`;
    if(EF.mode==='sig')s+=' · '+t(r.N>0?'poteau comprimé':'poteau tendu');}
  else{if(a.k==='ps')pos=t('travée {0}, x = {1} m',`${a.i+1}–${a.i+2}`,f(a.xl,2));else{const Ly=D.Ly/1000,C2=R.C,b=C2.irr?segIdx(C2.YS.filter((_,j)=>j%D.n_sec===0),a.y,D.ny):Math.max(0,Math.min(D.ny-1,Math.floor(a.y/Ly+1e-9)));pos=t('travée {0}, y = {1} m',`${LET[b]}–${LET[b+1]}`,f(a.y-C2.yp(b),2));}
    const r=efB(a.e,a.xl);s=`M = ${f(r.M*lf,1)} kN·m · V = ${f(r.V*lf,1)} kN`+(EF.mode==='N'?` · N = ${f(r.N*lf,1)} kN`:'');
    if((EF.mode==='sig'||EF.mode==='tau')&&depth!=null){const S=efSec(a.k),w=EF.mode==='sig'?efSig(S,r,depth):efTau(S,r.V,depth),pc=Math.round(100*Math.abs(w)*lf/Math.max((EF.smax||{})[a.k]||1,1e-12));
      s+=' · '+(EF.mode==='sig'?t(r.M>=0?'bas tendu':'haut tendu')+' · '+t('ici : {0}, {1} % du maximum',t(w>=0?'traction':'compression'),pc):t('cisaillement ici : {0} % du maximum',pc));}}
  return`${efNom(efPkE(a.e))} · ${pos} : ${s}`;}
/* survol et clic dans la vue 3D */
function effPick(click){const o=$('#hov'),ms=V3.mem.filter(m=>m.visible&&m.userData.kind!=='slab'&&efIn(m.userData.kind)),h=V3.ray.intersectObjects(ms)[0];
  if(!h){if(o)o.textContent='';return;}const u=h.object.userData,p=h.point,a=efLoc(u,p.x+V3.X/2,-p.z+V3.Y/2,p.y);if(o)o.textContent=efHov(a,u.kind==='po'?null:-p.y);
  if(click){const pk=efPkE(a.e);if(!efSame(pk,EF.pick)){EF.pick=pk;efBuild();const d=$('#efd');if(d)d.innerHTML=efDetail();save();}}}
/* ---------- géométrie : rubans de diagrammes, flèches, étiquettes ---------- */
function efMats(){if(EF.mats)return EF.mats;const T=THREE;return EF.mats={
  vc:new T.MeshStandardMaterial({vertexColors:true,roughness:.75}),on:new T.MeshStandardMaterial({color:0xcfc9c2,roughness:.85,transparent:true,opacity:.6,depthWrite:false}),
  mem:new T.MeshStandardMaterial({color:0x9aa4ad,roughness:.85,transparent:true,opacity:.3,depthWrite:false}),
  rib:new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false}),
  ribLo:new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false}),
  ln:new T.LineBasicMaterial({vertexColors:true}),lnLo:new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.4}),
  cone:new T.MeshBasicMaterial({color:0xffffff}),dash:new T.LineDashedMaterial({color:0xffffff,dashSize:.45,gapSize:.3,transparent:true,opacity:.85})};}
const efG=()=>({tB:[],tO:[],tC:[],lB:[],lO:[],lC:[]});
function efQuad(g,b0,o0,b1,o1,c){for(const[b,o]of[[b0,null],[b0,o0],[b1,o1],[b0,null],[b1,o1],[b1,null]]){g.tB.push(b.x,b.y,b.z);g.tO.push(o?o.x:0,o?o.y:0,o?o.z:0);g.tC.push(c.r,c.g,c.b);}
  efSeg(g,b0,o0,b1,o1,c);}
function efSeg(g,b0,o0,b1,o1,c){g.lB.push(b0.x,b0.y,b0.z,b1.x,b1.y,b1.z);g.lO.push(o0.x,o0.y,o0.z,o1.x,o1.y,o1.z);g.lC.push(c.r,c.g,c.b,c.r,c.g,c.b);}
function efMesh(g,mt,ml){const mk=(B,O,C,Ctor,mat)=>{if(!B.length)return;const geo=new THREE.BufferGeometry(),pa=new THREE.BufferAttribute(Float32Array.from(B),3);geo.setAttribute('position',pa);
    geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const o=new Ctor(geo,mat);o.frustumCulled=false;EF.grp.add(o);EF.geo.push({attr:pa,B:Float32Array.from(B),O:Float32Array.from(O)});};
  if(mt)mk(g.tB,g.tO,g.tC,THREE.Mesh,mt);mk(g.lB,g.lO,g.lC,THREE.LineSegments,ml);}
function efSpr(txt,col){const cv=document.createElement('canvas'),k=cv.getContext('2d'),fs=30,font=`600 ${fs}px "IBM Plex Sans", system-ui, sans-serif`;k.font=font;
  const w=Math.ceil(k.measureText(txt).width)+24,h=fs+16,r=10;cv.width=w;cv.height=h;k.font=font;k.fillStyle='rgba(14,21,28,.88)';
  k.beginPath();k.moveTo(r,0);k.arcTo(w,0,w,h,r);k.arcTo(w,h,0,h,r);k.arcTo(0,h,0,0,r);k.arcTo(0,0,w,0,r);k.closePath();k.fill();k.strokeStyle=col||'#fff';k.lineWidth=4;k.stroke();
  k.fillStyle='#fff';k.textBaseline='middle';k.fillText(txt,12,h/2+1);const tx=new THREE.CanvasTexture(cv);tx.minFilter=THREE.LinearFilter;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,sizeAttenuation:false})),H=.03;sp.scale.set(H*w/h,H,1);sp.renderOrder=20;return sp;}
function efLabel(txt,col,B,O,n){const sp=efSpr(txt,col);sp.userData={B:B.clone(),O:O?O.clone():new THREE.Vector3(),n:n||new THREE.Vector3()};EF.lab.add(sp);return sp;}
function efMem(fn){for(const m of V3.mem){m.visible=true;m.material=fn(m.userData);}}
const efPkU=u=>u.kind==='ps'?{t:'ps',j:u.j}:u.kind==='pp'?{t:'pp',i:u.i}:u.kind==='po'?{t:'po',i:u.e.i,k:u.e.kk}:null;
/* ---------- diagrammes M, V, N ---------- */
function efDiagrams(){const C2=R.C,D=R.D,Lx=C2.Lx,s=C2.s,hd=D.h_dalle/1000,Ly=D.Ly/1000,M=EF.mats,mode=EF.mode,pk=EF.pick,V=THREE.Vector3;
  efMem(u=>u.kind==='slab'||!efIn(u.kind)?V3.mats.ctx:efSame(efPkU(u),pk)?M.on:M.mem);
  const zs=-(D.h_dalle+D.h_sec)/2000,zp=-(D.h_dalle+D.h_pp)/2000,cur=[],add=(e,p0,d,fn,off,n,cp,cn)=>cur.push({e,p0,d,fn,off,n,cp,cn}),dn=new V(0,-1,0),up=new V(0,1,0);
  const beam=(e,p0,d)=>{if(mode==='M')add(e,p0,d,x=>efB(e,x).M,dn,16,EFC.Mp,EFC.Mn);else if(mode==='V')add(e,p0,d,x=>efB(e,x).V,up,1,EFC.Vp,EFC.Vn);else add(e,p0,d,x=>efB(e,x).N,up,1,EFC.Nc,EFC.Nt);};
  if(efIn('ps'))A.psE.forEach((E,j)=>E.forEach((e,i)=>beam(e,[C2.xp(i),C2.ys(j),zs],[1,0,0])));
  if(efIn('pp'))A.ppE.forEach((E,i)=>E.forEach((e,j)=>beam(e,[C2.xp(i),C2.ys(j),zp],[0,1,0])));
  if(efIn('po'))for(const e of C2.cols){const p0=[C2.xp(e.i),C2.yp(e.kk),-hd-D.H],d=[0,0,1];
    if(mode==='M'){add(e,p0,d,z=>efC(e,z).My,new V(1,0,0),4,EFC.Mc,EFC.Mc);add(e,p0,d,z=>efC(e,z).Mz,new V(0,0,-1),4,EFC.Mc,EFC.Mc);}
    else if(mode==='V'){const F=e.fe,h=Math.hypot(F[1],F[2])||1;add(e,p0,d,()=>Math.hypot(F[1],F[2]),new V(-F[2]/h,0,-F[1]/h),1,EFC.Vp,EFC.Vn);}
    else add(e,p0,d,z=>efC(e,z).N,new V(.7071,0,.7071),1,EFC.Nc,EFC.Nt);}
  let vmax=1e-9;const S=cur.map(c=>{const L=c.e.L,pts=[];let pv=null;for(let q=0;q<=c.n;q++){const x=L*q/c.n,v=c.fn(x);if(pv&&pv[1]*v<0)pts.push([pv[0]+(x-pv[0])*pv[1]/(pv[1]-v),0]);pts.push([x,v]);pv=[x,v];vmax=Math.max(vmax,Math.abs(v));}return[c,pts];});
  const k=.06*Math.max(V3.X,V3.Y)/vmax,G=[efG(),efG()],col=new THREE.Color();
  for(const[c,pts]of S){const g=efSame(efPkE(c.e),pk)?G[0]:G[1],B=x=>T3(c.p0[0]+c.d[0]*x,c.p0[1]+c.d[1]*x,c.p0[2]+c.d[2]*x),O=v=>c.off.clone().multiplyScalar(v*k);
    for(let q=0;q<pts.length-1;q++){const[x0,v0]=pts[q],[x1,v1]=pts[q+1];efQuad(g,B(x0),O(v0),B(x1),O(v1),col.set(v0+v1>=0?c.cp:c.cn));}
    for(const[x,v]of pts){const b=B(x);efSeg(g,b,new V(),b,O(v),col.set(v>=0?c.cp:c.cn));}}
  efMesh(G[1],M.ribLo,M.lnLo);efMesh(G[0],M.rib,M.ln);efLabDiag(S,k);}
function efLabDiag(S,k){const pk=EF.pick,lf=load,mode=EF.mode,pos=(c,x)=>T3(c.p0[0]+c.d[0]*x,c.p0[1]+c.d[1]*x,c.p0[2]+c.d[2]*x);
  const put=(c,x,v,txt,col)=>{const O=c.off.clone().multiplyScalar(v*k),n=c.off.clone().multiplyScalar(v<0?-.5:.5);efLabel(txt,col,pos(c,x),O,n);};
  const mine=S.map(s=>s[0]).filter(c=>efSame(efPkE(c.e),pk));
  if(mine.length&&pk.t==='po'){const c=mine[0],e=c.e,H=R.D.H;
    if(mode==='M'){const a=efC(e,0),b=efC(e,H);put(c,0,a.My,`M = ${efN(Math.hypot(a.My,a.Mz)*lf)}`,EFC.Mc);put(c,H,b.My,`M = ${efN(Math.hypot(b.My,b.Mz)*lf)}`,EFC.Mc);}
    else{const v=c.fn(H/2);put(c,H/2,v,`${mode} = ${efN(v*lf)}`,mode==='V'?EFC.Vp:EFC.Nc);}}
  else if(mine.length){const ns=pk.t==='pp'?R.D.n_sec:1,n=mine.length;
    if(mode==='M'){for(let i=0;i<=n;i+=ns){const cl=i>0?mine[i-1]:null,cr=i<n?mine[i]:null,vl=cl?cl.fn(cl.e.L):Infinity,vr=cr?cr.fn(0):Infinity;
        if(vl<=vr)put(cl,cl.e.L,vl,efN(vl*lf),vl<0?EFC.Mn:EFC.Mp);else put(cr,0,vr,efN(vr*lf),vr<0?EFC.Mn:EFC.Mp);}
      for(let b=0;b<n/ns;b++){let best=null;for(const c of mine.slice(b*ns,(b+1)*ns)){const e=c.e,xs=[...Array(17)].map((_,q)=>e.L*q/16);if(e.q>0){const x=e.fe[2]/e.q;if(x>0&&x<e.L)xs.push(x);}
          for(const x of xs){const v=c.fn(x);if(!best||v>best[2])best=[c,x,v];}}if(best&&best[2]>0)put(best[0],best[1],best[2],efN(best[2]*lf),EFC.Mp);}}
    else if(mode==='V'){for(let i=0;i<=n;i+=ns){if(i>0){const c=mine[i-1],v=c.fn(c.e.L);put(c,c.e.L*.97,v,efN(v*lf),v>=0?EFC.Vp:EFC.Vn);}if(i<n){const c=mine[i],v=c.fn(0);put(c,c.e.L*.03,v,efN(v*lf),v>=0?EFC.Vp:EFC.Vn);}}}
    else{const c=mine[Math.floor(n/2)],v=c.fn(c.e.L/2);put(c,c.e.L/2,v,`N = ${efN(v*lf)}`,v>=0?EFC.Nc:EFC.Nt);}}
  let hi=null,lo=null;for(const[c,pts]of S)for(const[x,v]of pts){if(!hi||v>hi[2])hi=[c,x,v];if(!lo||v<lo[2])lo=[c,x,v];}
  const off=a=>a&&!efSame(efPkE(a[0].e),pk);
  if(mode==='M'){if(off(hi)&&hi[2]>0)put(hi[0],hi[1],hi[2],t('max {0}',efN(hi[2]*lf)),hi[0].cp);if(off(lo)&&lo[2]<0)put(lo[0],lo[1],lo[2],t('max {0}',efN(lo[2]*lf)),lo[0].cn);}
  else{const a=hi&&lo&&Math.abs(lo[2])>Math.abs(hi[2])?lo:hi;if(off(a))put(a[0],a[1],a[2],t('max {0}',efN(a[2]*lf)),a[2]>=0?a[0].cp:a[0].cn);}}
/* ---------- charges : chemin dalle → L1 → KL1 → poteaux ---------- */
function efLoads(){const C2=R.C,D=R.D,Lx=C2.Lx,s=C2.s,nb=C2.nb,ns=D.n_sec,M=EF.mats,X=V3.X,Y=V3.Y,hd=D.h_dalle/1000,Ly=D.Ly/1000,lf=load,V=THREE.Vector3,pk=EF.pick;
  const qOn=b=>A.fq>0&&(SIMO.disp==='all'||(SIMO.disp==='imp'&&b%2===0)||(SIMO.disp==='pair'&&b%2===1)||(SIMO.disp==='12'&&b<2));
  efMem(u=>u.kind==='slab'?M.vc:efIn(u.kind)?M.on:M.mem);
  const sl=V3.slab,b=sl.userData.base,ca=sl.geometry.attributes.color.array,cQ=new THREE.Color('#d9a441'),cG=new THREE.Color('#7d8a97'),tc=new THREE.Color();
  for(let v=0;v<b.length/3;v++){const y=Math.max(0,Math.min(Y-1e-6,-b[3*v+2]+Y/2)),jj=C2.irr?segIdx(C2.YS,y,nb):Math.min(nb-1,Math.floor(y/s));tc.copy(qOn(Math.floor(jj/ns))?cQ:cG);if((C2.irr?(y-C2.ys(jj)>C2.ssj(jj)/2?jj+1:jj):Math.round(y/s))%2)tc.multiplyScalar(.84);ca[3*v]=tc.r;ca[3*v+1]=tc.g;ca[3*v+2]=tc.b;}
  sl.geometry.attributes.color.needsUpdate=true;
  if(efIn('ps')){const dl=[];for(let j=0;j<nb;j++){const a=T3(0,C2.ys(j)+.5*C2.ssj(j),.006),c=T3(X,C2.ys(j)+.5*C2.ssj(j),.006);dl.push(a.x,a.y,a.z,c.x,c.y,c.z);}
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(dl,3));const ls=new THREE.LineSegments(lg,M.dash);ls.computeLineDistances();EF.grp.add(ls);}
  const AR=[],g=efG(),col=new THREE.Color(),down=new V(0,-1,0),upv=new V(0,1,0),shaft=a=>{const hl=a.big?.36:.2;return[a.tip.clone().addScaledVector(a.d,-hl),a.d.clone().multiplyScalar(-(a.len-hl))];};
  const qm=Math.max(...A.qline,1e-9),jr=pk&&pk.t==='ps'?pk.j:Math.max(1,Math.min(nb-1,REP.ps||1));
  if(efIn('ps')){const n=Math.max(6,Math.round(X/.9));for(let j=0;j<=nb;j++){const len=.35+1.5*A.qline[j]/qm,L=[];for(let a=0;a<n;a++){const o={tip:T3((a+.5)*X/n,C2.ys(j),.02),d:down,len,col:EFC.q};AR.push(o);L.push(o);}
      for(let a=0;a<L.length-1;a++){const[b0,o0]=shaft(L[a]),[b1,o1]=shaft(L[a+1]);efSeg(g,b0,o0,b1,o1,col.set(EFC.q));}}
    efLabel(t('L1, file {0} : q = {1} kN/m',jr+1,f(A.qline[jr]*lf,1)),EFC.q,T3(C2.lxi(0)/2,C2.ys(jr),.02),upv.clone().multiplyScalar(.35+1.5*A.qline[jr]/qm),upv.clone().multiplyScalar(.45));}
  if(efIn('pp')){const Pn=(i,j)=>(i>0?-efB(A.psE[j][i-1],A.psE[j][i-1].L).V:0)+(i<C2.nx?efB(A.psE[j][i],0).V:0),L2=[];let pm=1e-9;
    for(let i=0;i<=C2.nx;i++)for(let j=1;j<nb;j++)if(j%ns){const P=Pn(i,j);pm=Math.max(pm,P);L2.push([i,j,P]);}
    const ir=pk&&pk.t==='pp'?pk.i:Math.max(1,Math.min(D.nx-1,REP.pp||1));
    for(const[i,j,P]of L2){const len=.5+2.2*P/pm;AR.push({tip:T3(C2.xp(i),C2.ys(j),.02),d:down,len,col:EFC.P,big:true});if(i===ir&&j===1)efLabel(`P = ${f(P*lf,0)} kN`,EFC.P,T3(C2.xp(i),C2.ys(j),.02),upv.clone().multiplyScalar(len),upv.clone().multiplyScalar(.4));}}
  if(efIn('po')){const nm=Math.max(...C2.cols.map(e=>Math.abs(e.fe[0])),1e-9),cr=pk&&pk.t==='po'?pk:{i:(REP.pot||[1,1])[0],k:(REP.pot||[1,1])[1]};
    for(const e of C2.cols){const len=.5+2.4*Math.abs(e.fe[0])/nm,tip=T3(C2.xp(e.i),C2.yp(e.kk),-hd-D.H);AR.push({tip,d:upv,len,col:EFC.R,big:true});
      if(e.i===cr.i&&e.kk===cr.k)efLabel(t('Poteau {0} : N = {1} kN',`${LET[e.kk]}${e.i+1}`,f(e.fe[0]*lf,0)),EFC.R,tip,upv.clone().multiplyScalar(-len),upv.clone().multiplyScalar(-.4));}}
  const pq=A.fg*R.dalle.g+A.fq*D.q_k,pg=A.fg*R.dalle.g;
  efLabel(SIMO.disp!=='all'&&A.fq>0?t('Dalle : g + q = {0} kN/m² · sans Q : {1} kN/m²',f(pq*lf,2),f(pg*lf,2)):t('Dalle : {0} kN/m²',f((A.fq>0?pq:pg)*lf,2)),'#e2b85c',T3(X/2,Y/2,.02),null,upv.clone().multiplyScalar(.5));
  for(const a of AR){const[B,O]=shaft(a);efSeg(g,B,new V(),B,O,col.set(a.col));}
  efMesh(g,null,M.ln);EF.cones=[];
  for(const big of[false,true]){const list=AR.filter(a=>!!a.big===big);if(!list.length)continue;const cg=big?new THREE.ConeGeometry(.16,.36,12):new THREE.ConeGeometry(.08,.2,10);cg.translate(0,-cg.parameters.height/2,0);
    const im=new THREE.InstancedMesh(cg,M.cone,list.length),Mx=new THREE.Matrix4(),Q=new THREE.Quaternion(),one=new V(1,1,1);
    list.forEach((a,i)=>{Q.setFromUnitVectors(upv,a.d);Mx.compose(a.tip,Q,one);im.setMatrixAt(i,Mx);im.setColorAt(i,col.set(a.col));});im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;EF.grp.add(im);EF.cones.push(im);}}
/* ---------- effet de la flexion et du cisaillement dans les sections ---------- */
function efStress(){const C2=R.C,D=R.D,M=EF.mats,X=V3.X,Y=V3.Y,hd=D.h_dalle/1000,H=D.H,Lx=C2.Lx,s=C2.s,Ly=D.Ly/1000,sig=EF.mode==='sig',bp=D.b_pp/1000,c=D.poteau/1000,fl=[],pk=EF.pick,all=EF.set==='all';
  const on=u=>u.kind!=='slab'&&u.kind!=='tr'&&(all?true:efSame(efPkU(u),pk));
  if(!all&&pk.t==='ps'){const bf=R.sec.bfm/1000,j=pk.j,y0=Math.max(-c/2,C2.ys(j)-bf/2),y1=Math.min(Y+c/2,C2.ys(j)+bf/2),g=new THREE.BoxGeometry(X+bp,hd,y1-y0,C2.nx*12,2,2);g.translate(0,-hd/2,-((y0+y1)/2-Y/2));fl.push([g,{kind:'ps',j}]);}
  if(!all&&pk.t==='pp'){const bf=R.pp.bf/1000,i=pk.i,x0=Math.max(-bp/2,C2.xp(i)-bf/2),x1=Math.min(X+bp/2,C2.xp(i)+bf/2),g=new THREE.BoxGeometry(x1-x0,hd,Y+c,2,2,C2.nb*6);g.translate((x0+x1)/2-X/2,-hd/2,0);fl.push([g,{kind:'pp',i}]);}
  efMem(u=>on(u)?M.vc:V3.mats.ctx);V3.slab.visible=false;
  const ms=V3.mem.filter(m=>on(m.userData));
  for(const[g,u]of fl){const n=g.attributes.position.count;g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(.9),3));const m=new THREE.Mesh(g,M.vc);m.userData=Object.assign({base:Float32Array.from(g.attributes.position.array)},u);EF.grp.add(m);ms.push(m);}
  if(!all&&pk.t!=='po'){const Ld=efLineD(pk),ns=Ld.ns,E=Ld.E,hb=(pk.t==='ps'?D.h_sec:D.h_pp)/1000,at=u=>pk.t==='ps'?[u,C2.ys(pk.j)]:[C2.xp(pk.i),u],up=new THREE.Vector3(0,1,0);
    const[tm0,xs]=efTm(pk),tm=[tm0],lab=(u,z,txt,c,dn)=>efLabel(txt,c,T3(...at(u),z),null,up.clone().multiplyScalar(dn?-.35:.35));
    if(sig){lab(xs,0,t('Appui {0} : haut tendu, chapeaux',Ld.name(ns)),'#d6352a',false);lab(tm[0],-hb,t('Travée : bas tendu, barres inférieures'),'#d6352a',true);lab(tm[0],0,t('Table comprimée'),'#2b6cd9',false);}
    else{lab(xs-.3,-hb,t('Près de l’appui : cisaillement fort'),'#d2452f',true);lab(xs/2,0,t('Mi-travée : cisaillement faible'),'#f2c14e',false);}}
  const Sc={ps:efSec('ps'),pp:efSec('pp'),po:efSec('po')},T=[],mx={ps:1e-12,pp:1e-12,po:1e-12};
  for(const m of ms){const u=m.userData,b=u.base,n=b.length/3,vals=new Float32Array(n),S=Sc[u.kind];
    for(let v=0;v<n;v++){const x=b[3*v]+X/2,y=-b[3*v+2]+Y/2,z=b[3*v+1];let w;
      if(u.kind==='po'){const e=u.e,r=efC(e,Math.max(0,Math.min(H,z+hd+H))),dx=b[3*v]-(C2.xp(e.i)-X/2),dy=y-C2.yp(e.kk);
        if(sig)w=-r.N/S.A+r.My*dx/S.I+r.Mz*dy/S.I;else{const q=(-dx*e.fe[2]+dy*e.fe[1])/(r.V||1e-12);w=1.5*r.V/S.A*Math.max(0,1-(2*q/S.c)**2);}}
      else{const a=efLoc(u,x,y,z),r=efB(a.e,a.xl),dp=Math.max(0,Math.min(S.h,-z));w=sig?efSig(S,r,dp):efTau(S,r.V,dp);}
      vals[v]=w;if(Math.abs(w)>mx[u.kind])mx[u.kind]=Math.abs(w);}
    T.push({m,vals,k:u.kind});}
  for(const o of T)o.mx=mx[o.k];EF.smax=mx;EF.cols=T;}
/* ---------- construction, mise à l’échelle, animation ---------- */
function clearEff(){if(EF.grp){V3.root.remove(EF.grp);EF.grp.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map){o.material.map.dispose();o.material.dispose();}});EF.grp=null;}EF.geo=[];EF.cols=null;EF.cones=[];EF.lab=null;}
function efBuild(){if(!A)A=analyser(R,R.C,SIMO);efMats();clearPart();clearEff();const from=V3.mode!=='eff';V3.mode='eff';V3.anim=null;
  if(V3.ferGrp){V3.root.remove(V3.ferGrp);V3.ferGrp=null;}V3.barKey=null;if(V3.simGrp)V3.simGrp.visible=false;resetGeo();if(V3.r)V3.r.clippingPlanes=[];
  if(!efValid(EF.pick)||!efIn(EF.pick.t))EF.pick=efDefPick();
  EF.grp=new THREE.Group();V3.root.add(EF.grp);EF.lab=new THREE.Group();EF.grp.add(EF.lab);
  if(EF.mode==='chg')efLoads();else if(EF.mode==='sig'||EF.mode==='tau')efStress();else efDiagrams();
  const st=EF.mode==='sig'||EF.mode==='tau',ck=EF.set+(st?'s'+(EF.set==='all'?'':JSON.stringify(EF.pick)):'h');if(from||EF.camKey!==ck){if(st&&EF.set!=='all')efCamFocus();else efCam();EF.camKey=ck;}efApply(load);}
function efCam(){p9();const D=R.D,v=$('#view'),asp=v&&v.clientHeight?v.clientWidth/v.clientHeight:1.5,tv=Math.tan(V3.c.fov*Math.PI/360),th=tv*asp,st=EF.mode==='sig'||EF.mode==='tau',V=THREE.Vector3;
  const dir=new V(-.6,st?.26:EF.set==='po'?.3:.45,.78).normalize(),hd=D.h_dalle/1000,H=D.H,ex=EF.mode==='chg'?2.4:st?.2:.06*Math.max(V3.X,V3.Y)*EF.sc/50,y0=-hd-H-(EF.mode==='chg'?2.4:0);
  const tg=new V(0,(y0+ex)/2,0),fw=dir.clone().negate(),rt=new V().crossVectors(fw,new V(0,1,0)).normalize(),cu=new V().crossVectors(rt,fw);let d=1;
  for(const x of[-V3.X/2-2.8,V3.X/2+.4])for(const y of[y0,ex])for(const z of[-V3.Y/2-.4,V3.Y/2+2.8]){const r=new V(x,y,z).sub(tg),k=r.dot(dir);d=Math.max(d,k+Math.abs(r.dot(rt))/th,k+Math.abs(r.dot(cu))/tv);}
  V3.ctl.target.copy(tg);V3.c.position.copy(tg).addScaledVector(dir,d*1.04);const vw='iso';VW=vw;document.querySelectorAll('[data-vw]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.vw===vw));}
function efCamFocus(){const D=R.D,C2=R.C,pk=EF.pick,v=$('#view'),asp=v&&v.clientHeight?v.clientWidth/v.clientHeight:1.5,tv=Math.tan(V3.c.fov*Math.PI/360),th=tv*asp,V=THREE.Vector3,hd=D.h_dalle/1000,Lx=C2.Lx,Ly=D.Ly/1000;let tg,dir,w,h;
  if(pk.t==='ps'){const hs=D.h_sec/1000,[a,b]=efTm(pk),u0=a-.32*Lx,u1=b+.28*Lx;tg=T3((u0+u1)/2,C2.ys(pk.j),-hs/2);dir=new V(-.1,.08,1);w=u1-u0;h=hs;}
  else if(pk.t==='pp'){const hp=D.h_pp/1000,[a,b]=efTm(pk),u0=a-.32*Ly,u1=b+.28*Ly;tg=T3(C2.xp(pk.i),(u0+u1)/2,-hp/2);dir=new V(1,.08,.1);w=u1-u0;h=hp;}
  else{const e=R.C.cols.find(c=>c.i===pk.i&&c.kk===pk.k)||R.C.cols[0];tg=T3(C2.xp(e.i),C2.yp(e.kk),-hd-D.H/2);dir=new V(-.62,.25,.75);w=D.poteau/1000*4;h=D.H*1.35;}
  dir.normalize();const d=Math.max(w/2/th,h/2/tv)*1.04;V3.ctl.target.copy(tg);V3.c.position.copy(tg).addScaledVector(dir,d);VW='iso';document.querySelectorAll('[data-vw]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.vw==='iso'));}
function efApply(lf,anim){const k=lf*(EF.mode==='chg'?1:EF.sc/50);
  for(const g of EF.geo){const a=g.attr.array,B=g.B,O=g.O;for(let i=0;i<a.length;i++)a[i]=B[i]+k*O[i];g.attr.needsUpdate=true;}
  for(const c of EF.cones)c.visible=lf>.03;
  if(EF.cols){const sig=EF.mode==='sig';for(const o of EF.cols){const mx=o.mx||1;const c=o.m.geometry.attributes.color,arr=c.array,v=o.vals;for(let i=0;i<v.length;i++){const q=lf*v[i]/mx,cc=sig?efDiv(q):efTauC(q);arr[3*i]=cc[0];arr[3*i+1]=cc[1];arr[3*i+2]=cc[2];}c.needsUpdate=true;}}
  if(EF.lab){EF.lab.visible=!anim;if(!anim)for(const sp of EF.lab.children){const u=sp.userData;sp.position.copy(u.B).addScaledVector(u.O,k).add(u.n);}}
  efPhase(lf);}
function efPhase(lf){const ph=$('#phase');if(ph)ph.textContent=t('{0} · {1}, {2} · {3} %',t(EFN[EF.mode]),t(NIV[SIMO.niveau]),t((DISPL.find(d=>d[0]===SIMO.disp)||DISPL[0])[1]),Math.round(lf*100));}
/* mise en charge par paliers de 10 % : à chaque palier, les valeurs s’affichent dans la vue et dans le panneau */
function playEff(){const t0=performance.now(),L0=load>0?load:1,N=10,dt=650,st=EF.mode==='sig'||EF.mode==='tau';let cur=-1;EF.pal={L0,i:0};
  const setL=v=>{load=v;const p=Math.round(v*100);document.querySelectorAll('#vLoad').forEach(x=>x.textContent=p+' %');document.querySelectorAll('[data-rg="load"]').forEach(x=>x.value=p);};
  const fn=tm=>{if(V3.mode!=='eff'||!EF.grp){V3.anim=null;EF.pal=null;return;}const i=Math.min(N,Math.floor((tm-t0)/dt));
    if(i!==cur){cur=i;EF.pal.i=i;setL(L0*i/N);if(st)efApply(load);else{efBuild();V3.anim=fn;}efPanel();const ph=$('#phase');if(ph)ph.textContent=t('Palier {0} sur {1}',i,N)+' · '+ph.textContent;}
    if(i>=N&&tm-t0>(N+1.2)*dt){V3.anim=null;EF.pal=null;efPanel();}};
  V3.anim=fn;}
/* tableau des paliers de l’élément choisi : de 0 à 100 % de la charge, par 10 % */
function efPaliers(pk){const L0=EF.pal?EF.pal.L0:1,N=10,cu=EF.pal?EF.pal.i:Math.round(load/L0*N),rows=[];let hd,vals;
  if(pk.t==='po'){const e=R.C.cols.find(c=>c.i===pk.i&&c.kk===pk.k)||R.C.cols[0],a=efC(e,0),b=efC(e,R.D.H);hd=[[t('Palier')],[t('Charge'),1],['N (kN)',1],[t('M tête (kN·m)'),1],[t('M pied (kN·m)'),1]];
    vals=k=>[f(a.N*k,0),f(Math.hypot(b.My,b.Mz)*k,1),f(Math.hypot(a.My,a.Mz)*k,1)];}
  else{const Ld=efLineD(pk);let mp=0,mn=0,vm=0;for(const e of Ld.E){const xs=[...Array(25)].map((_,q)=>e.L*q/24);if(e.q>0){const x=e.fe[2]/e.q;if(x>0&&x<e.L)xs.push(x);}for(const x of xs){const r=efB(e,x);mp=Math.max(mp,r.M);mn=Math.min(mn,r.M);vm=Math.max(vm,Math.abs(r.V));}}
    hd=[[t('Palier')],[t('Charge'),1],[t('M max travée'),1],[t('M appui'),1],['|V| max',1]];vals=k=>[f(mp*k,1),f(mn*k,1),f(vm*k,1)];}
  for(let i=0;i<=N;i++){const k=L0*i/N,on=i===cu;rows.push([(on?'▸ ':'')+i,f(k*100,0)+' %',...vals(k)].map(x=>on?`<b>${x}</b>`:x));}
  return`<h3>${t('Paliers de chargement')}</h3><p class="mut stx">${t('Les valeurs de l’élément choisi à chaque palier de 10 %. Le palier en gras est celui affiché. Le calcul est élastique : chaque valeur grandit avec la charge.')}</p>`+lignes(hd,rows)+`<p class="mut stx">${t('kN·m et kN.')}</p>`;}
function renderEff(){clearPart();const v=$('#view');v.className='view dark'+(panOpen()?' pano':'');if(!A)A=analyser(R,R.C,SIMO);
  v.innerHTML=barre3D(true)+(panOpen()?effTools():'')+`<div class="ov bl">${col9(`<div class="leg3" id="leg3">${efLeg()}</div>`)}</div>`;if(!start3D(v))return;efBuild();}
function efPanel(){const a=$('#efv');if(a)a.innerHTML=efVals();const d=$('#efd');if(d)d.innerHTML=efDetail();save();}
/* ---------- panneau ---------- */
function effTools(){const sc=['M','V','N'].includes(EF.mode);return`<div class="pan">
  <h4>${t('Afficher')}</h4>${segB('em',EF.mode,EFM)}<h4>${t('Éléments')}</h4>${segB('es',EF.set,EFS)}${selNiv()}
  <h4>${t('Charge appliquée')} <b id="vLoad">${Math.round(load*100)} %</b></h4><input type="range" min="0" max="100" value="${Math.round(load*100)}" data-rg="load" aria-label="${esc(t('Charge appliquée'))}">
  ${sc?`<h4>${t('Échelle des diagrammes')} <b id="vEfs">× ${f(EF.sc/50,1)}</b></h4><input type="range" min="10" max="150" value="${EF.sc}" data-rg="efs" aria-label="${esc(t('Échelle des diagrammes'))}">`:''}
  <button class="tbtn wide" data-tool="play">▶ ${t('Mise en charge progressive')}</button></div>`;}
function efLeg(){const sw=(c,l)=>`<span><i style="background:${c}"></i>${t(l)}</span>`,gr=(g,l)=>`<span><i style="background:${g};width:64px"></i>${t(l)}</span>`;
  switch(EF.mode){case'chg':return sw('#d9a441','Panneau chargé par Q')+sw('#7d8a97','Panneau sans Q')+sw(EFC.q,'q sur les L1')+sw(EFC.P,'P sur les KL1')+sw(EFC.R,'N des poteaux');
    case'M':return sw(EFC.Mp,'M > 0 : bas tendu, barres inférieures')+sw(EFC.Mn,'M < 0 : haut tendu, chapeaux')+sw(EFC.Mc,'Poteaux')+`<span>${t('kN·m, tracé du côté tendu')}</span>`;
    case'V':return sw(EFC.Vp,'V > 0')+sw(EFC.Vn,'V < 0')+'<span>kN</span>';case'N':return sw(EFC.Nc,'Compression')+sw(EFC.Nt,'Traction')+'<span>kN</span>';
    case'sig':return gr('linear-gradient(90deg,#2b6cd9,#eef0f2,#d6352a)','compression · 0 · traction')+`<span>${t('intensité relative, par type d’élément')}</span>`;default:return gr('linear-gradient(90deg,#dfe7ee,#f2c14e,#d2452f,#5c0f1f)','cisaillement : nul → maximal')+`<span>${t('intensité relative, par type d’élément')}</span>`;}}
function efTxt(){const D=R.D;switch(EF.mode){
  case'chg':return t('Chemin des charges, comme dans la note : la dalle porte g + q et la transmet aux poutres L1 par bandes de largeur s = {0} m (traits blancs). Chaque L1 reçoit une charge linéique q et s’appuie sur les KL1 : ses réactions deviennent les charges concentrées P des KL1. Les KL1 s’appuient sur les poteaux, qui descendent l’effort N jusqu’aux fondations. En ocre : les panneaux chargés par Q dans la disposition choisie.',f(R.C.s,2));
  case'M':return t('Le moment est tracé du côté des fibres tendues. En travée (bleu), le bas de la poutre est tendu : ce sont les barres inférieures qui travaillent. Sur les appuis (rouge), le haut est tendu : ce sont les chapeaux. Le moment change de signe entre les deux ; c’est autour de ce point que les chapeaux peuvent s’arrêter, avec leur ancrage.');
  case'V':return t('L’effort tranchant est maximal au droit des appuis et s’annule là où le moment est maximal. Sur les KL1, il saute à chaque poutre L1 : c’est la charge concentrée qu’elle apporte. C’est lui qui dimensionne les étriers.');
  case'N':return t('Les poteaux sont comprimés : ils descendent les charges du plancher. Les poutres ne portent presque pas d’effort normal : elles travaillent en flexion.');
  case'sig':return t('Effet de la flexion dans les sections (calcul élastique, intensité relative). En travée, la dalle est comprimée et le bas de la poutre est tendu : c’est pourquoi la note calcule la travée en section en T, avec la table de largeur b′f, et place les barres en bas. Sur appui, c’est l’inverse : la dalle est tendue, on calcule en section rectangulaire avec les chapeaux en haut. Le béton tendu se fissure dès que la traction dépasse ft = {0} MPa : c’est l’acier qui reprend la traction.',f(D.ft,2))+(EF.set==='pp'?' '+t('La table b′f = {0} m est dessinée sur la KL1 choisie.',f(R.pp.bf/1000,2)):EF.set==='ps'?' '+t('La table b′f = {0} m est dessinée sur la L1 choisie.',f(R.sec.bfm/1000,2)):'')+(EF.set==='po'||EF.set==='all'?' '+t('Les poteaux sont entièrement comprimés : l’effort normal domine, les moments ne font que varier la compression d’une face à l’autre.'):'');
  default:return t('Effet de l’effort tranchant (calcul élastique, intensité relative) : nul en haut et en bas de la section, maximal près de l’axe neutre, et plus fort près des appuis où V est grand. Ce cisaillement est repris par le béton et les étriers ; la note le vérifie au nu des appuis.');}}
function efExt(){const C2=R.C,D=R.D,ns=D.n_sec,o={ps:{},pp:{},po:{}};
  const up=(r,k,v,l,m)=>{const e=r[k]?1e-6*Math.max(1,Math.abs(r[k][0])):0;if(!r[k]||(m==='max'?v>r[k][0]+e:m==='min'?v<r[k][0]-e:Math.abs(v)>Math.abs(r[k][0])+e))r[k]=[v,l];};
  const scan=(r,e,l)=>{const xs=[...Array(25)].map((_,q)=>e.L*q/24);if(e.q>0){const x=e.fe[2]/e.q;if(x>0&&x<e.L)xs.push(x);}for(const x of xs){const b=efB(e,x);up(r,'Mp',b.M,l,'max');up(r,'Mn',b.M,l,'min');up(r,'V',Math.abs(b.V),l,'max');up(r,'N',b.N,l,'abs');}};
  A.psE.forEach((E,j)=>E.forEach((e,i)=>scan(o.ps,e,t('file {0}, travée {1}',j+1,`${i+1}–${i+2}`))));
  A.ppE.forEach((E,i)=>E.forEach((e,j)=>{const b=Math.floor(j/ns);scan(o.pp,e,t('file {0}, travée {1}',i+1,`${LET[b]}–${LET[b+1]}`));}));
  for(const e of C2.cols){const l=`${LET[e.kk]}${e.i+1}`,a=efC(e,0),b=efC(e,D.H);up(o.po,'M',Math.max(Math.hypot(a.My,a.Mz),Math.hypot(b.My,b.Mz)),l,'max');up(o.po,'V',a.V,l,'max');up(o.po,'N',a.N,l,'abs');}
  return o;}
function efVals(){const o=efExt(),lf=load,c=x=>x?`${f(x[0]*lf,1)}<br><small class="mut">${esc(x[1])}</small>`:'—';
  return lignes([[t('Éléments')],[t('M max (travée)'),1],[t('M min (appui)'),1],['|V| max',1]],[
    [t('Poutres L1'),c(o.ps.Mp),c(o.ps.Mn),c(o.ps.V)],[t('Poutres KL1'),c(o.pp.Mp),c(o.pp.Mn),c(o.pp.V)],[t('Poteaux KZ1'),c(o.po.M),'—',c(o.po.V)]])
    +`<div class="facts">${fact(t('N max, poteaux'),f(o.po.N[0]*lf,0),'kN · '+esc(o.po.N[1]))}${fact(t('N max, KL1'),f(o.pp.N[0]*lf,1),'kN')}${fact(t('N max, L1'),f(o.ps.N[0]*lf,1),'kN')}</div>`
    +`<p class="mut stx">${t('M en kN·m, V et N en kN, à {0} % de la charge ; N positif = compression. Poteaux : moment résultant en tête ou en pied.',Math.round(lf*100))}</p>`;}
/* ---------- élément choisi : diagrammes 2D et tableau ---------- */
function efLineD(pk){const C2=R.C,D=R.D;if(pk.t==='ps'){const E=A.psE[pk.j],L=C2.xp(E.length);return{E,st:C2.Lx,L,x0:i=>C2.xp(i),ns:1,name:i=>String(i+1),bay:b=>`${b+1}–${b+2}`};}
  const E=A.ppE[pk.i],L=C2.ys(E.length);return{E,st:C2.s,L,x0:j=>C2.ys(j),ns:D.n_sec,name:i=>LET[i/D.n_sec],bay:b=>`${LET[b]}–${LET[b+1]}`};}
function efTm(pk){const Ld=efLineD(pk),ns=Ld.ns;let tm=[0,-Infinity];Ld.E.slice(0,ns).forEach((e,i)=>{for(let q=1;q<48;q++){const x=e.L*q/48,r=efB(e,x);if(r.M>tm[1])tm=[Ld.x0(i)+x,r.M];}});return[tm[0],Ld.x0(ns)];}
function efNoteFn(pk){if(pk.t!=='ps'||SIMO.niveau!=='elu'||SIMO.disp!=='all'||pk.j<1||pk.j>=R.C.nb)return null;const n=R.C.nx,Lx=R.C.Lx,g=k=>{const r=R.sec.rows.find(r=>r.section===k);return r?r.M:0;};
  const Ms=i=>g(i===0||i===n?'A':i===1||i===n-1?'B':'C'),Mt=i=>g(i===0||i===n-1?'1':'2,3');
  return x=>{const C2=R.C,i=C2.irr?segIdx(C2.X,x,n):Math.max(0,Math.min(n-1,Math.floor(x/Lx))),u=C2.irr?(x-C2.xp(i))/C2.lxi(i):x/Lx-i,a=Ms(i),b=Ms(i+1);return a*(1-u)+b*u+(Mt(i)-(a+b)/2)*4*u*(1-u);};}
function efSVG(pk){const Ld=efLineD(pk),lf=load,W=400,m=26,sx=(W-2*m)/Ld.L,X=x=>(m+x*sx).toFixed(1),ns=Ld.ns,nE=Ld.E.length,P=[];
  Ld.E.forEach((e,i)=>{const n=pk.t==='ps'?30:12;for(let q=0;q<=n;q++){const x=e.L*q/n,r=efB(e,x);P.push([Ld.x0(i)+x,r.M*lf,r.V*lf]);}});
  const nf=efNoteFn(pk),NP=nf?[...Array(241)].map((_,q)=>{const x=Ld.L*q/240;return[x,nf(x)*lf];}):null;
  const Mm=Math.max(1e-9,...P.map(p=>Math.abs(p[1])),...(NP?NP.map(p=>Math.abs(p[1])):[])),Vm=Math.max(1e-9,...P.map(p=>Math.abs(p[2]))),HM=184,yM=88,aM=66/Mm,HV=136,yV=68,aV=50/Vm;
  const area=(vi,y0,amp,sg,cp,cn)=>{let out='',run=[],s0=0;const Y=v=>(y0+sg*v*amp).toFixed(1);
    const flush=()=>{if(run.length>1)out+=`<path d="${run.map(([x,v],i)=>`${i?'L':'M'}${X(x)},${Y(v)}`).join('')}L${X(run[run.length-1][0])},${y0}L${X(run[0][0])},${y0}Z" fill="${s0>=0?cp:cn}" fill-opacity=".3"/>`;};
    for(const p of P){const x=p[0],v=p[vi],sn=Math.sign(v);if(run.length&&sn&&s0&&sn!==s0){const[xp,vp]=run[run.length-1],xz=xp+(x-xp)*vp/(vp-v);run.push([xz,0]);flush();run=[[xz,0]];}run.push([x,v]);if(sn)s0=sn;}flush();
    return out+`<path d="${P.map((p,q)=>`${q?'L':'M'}${X(p[0])},${Y(p[vi])}`).join('')}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;};
  const tx=(x,y,s,anc)=>`<text x="${Math.max(4,Math.min(W-4,x)).toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anc||'middle'}">${s}</text>`;
  let sM='',sV='',pl='';
  for(let i=0;i<=nE;i+=ns){const x=+X(Ld.x0(i)),l=i>0?efB(Ld.E[i-1],Ld.E[i-1].L):null,r=i<nE?efB(Ld.E[i],0):null,v=Math.min(l?l.M:Infinity,r?r.M:Infinity)*lf;
    sM+=`<path d="M${x},${yM}l-5,9h10z" class="sp"/>`+`<text x="${x}" y="${HM-3}" text-anchor="middle" class="lg">${Ld.name(i)}</text>`;
    if(Math.abs(v)>Mm*.03)sM+=tx(x,yM+v*aM+(v<0?-6:14),f(v,0));
    if(l){const w=l.V*lf;sV+=tx(x-3,yV-w*aV+(w<0?12:-4),f(w,0),'end');}if(r){const w=r.V*lf;sV+=tx(x+3,yV-w*aV+(w<0?12:-4),f(w,0),'start');}}
  for(let b=0;b<nE/ns;b++){let best=[-Infinity,0];for(const p of P)if(p[0]>=Ld.x0(b*ns)-1e-9&&p[0]<=Ld.x0((b+1)*ns)+1e-9&&p[1]>best[0])best=[p[1],p[0]];
    if(best[0]>Mm*.03)sM+=`<circle cx="${X(best[1])}" cy="${(yM+best[0]*aM).toFixed(1)}" r="2.6" fill="${EFC.Mp}"/>`+tx(+X(best[1]),yM+best[0]*aM+15,f(best[0],0));}
  if(ns>1)for(let i=1;i<nE;i++)if(i%ns)pl+=`<path d="M${X(Ld.x0(i))},${yM-74}V${yM}" class="ax" stroke-dasharray="2 3"/>`;
  const nt=NP?`<path d="${NP.map((p,q)=>`${q?'L':'M'}${X(p[0])},${(yM+p[1]*aM).toFixed(1)}`).join('')}" class="nt"/>`:'';
  return`<svg viewBox="0 0 ${W} ${HM}" role="img" aria-label="${esc(t('Diagramme des moments'))}"><text x="4" y="12" class="lg">M (kN·m)</text>${pl}<path d="M${m},${yM}H${W-m}" class="ax"/>${area(1,yM,aM,1,EFC.Mp,EFC.Mn)}${nt}${sM}</svg>
    ${nt?`<p class="efk"><span><i></i>${t('portique (élastique)')}</span><span><i class="d"></i>${t(R.D.ela?'note, calcul élastique (Q travée par travée)':'note, redistribution plastique (Q partout)')}</span></p>`:''}
    <svg viewBox="0 0 ${W} ${HV}" role="img" aria-label="${esc(t('Diagramme des efforts tranchants'))}"><text x="4" y="12" class="lg">V (kN)</text><path d="M${m},${yV}H${W-m}" class="ax"/>${area(2,yV,aV,-1,EFC.Vp,EFC.Vn)}${sV}</svg>`;}
function efDetail(){if(!efValid(EF.pick))EF.pick=efDefPick();const pk=EF.pick,lf=load,h=`<h3>${t('Élément choisi')} · ${esc(efNom(pk))}</h3>`,hint=`<p class="mut stx">${t('Clique une autre poutre ou un poteau dans la vue 3D pour l’afficher ici.')}</p>`;
  if(pk.t==='po'){const e=R.C.cols.find(c=>c.i===pk.i&&c.kk===pk.k)||R.C.cols[0],a=efC(e,0),b=efC(e,R.D.H);
    return h+lignes([[''],['N (kN)',1],['My (kN·m)',1],['Mz (kN·m)',1],['V (kN)',1]],[[t('Pied'),f(a.N*lf,0),f(a.My*lf,1),f(a.Mz*lf,1),f(a.V*lf,1)],[t('Tête'),f(b.N*lf,0),f(b.My*lf,1),f(b.Mz*lf,1),f(b.V*lf,1)]])
      +`<p class="mut stx">${t('Le poteau est surtout comprimé ; ses moments viennent des poutres qu’il retient, avec l’encastrement en pied.')}</p>`+hint+efPaliers(pk);}
  const Ld=efLineD(pk),ns=Ld.ns,rows=[];
  for(let b=0;b<Ld.E.length/ns;b++){const es=Ld.E.slice(b*ns,(b+1)*ns),l=es[0],r=es[es.length-1];let mx=-Infinity;
    for(const e of es){for(let q=0;q<=24;q++)mx=Math.max(mx,efB(e,e.L*q/24).M);if(e.q>0){const x=e.fe[2]/e.q;if(x>0&&x<e.L)mx=Math.max(mx,efB(e,x).M);}}
    rows.push([Ld.bay(b),f(efB(l,0).M*lf,1),f(mx*lf,1),f(efB(r,r.L).M*lf,1),f(efB(l,0).V*lf,1),f(efB(r,r.L).V*lf,1)]);}
  return h+(EF.mode==='sig'||EF.mode==='tau'?efSecSVG(pk):'')+`<div class="efs">${efSVG(pk)}</div>`+lignes([[t('Travée')],[t('M gauche'),1],[t('M max'),1],[t('M droite'),1],[t('V gauche'),1],[t('V droite'),1]],rows)
    +`<p class="mut stx">${t('kN·m et kN, à {0} % de la charge.',Math.round(lf*100))}</p>`+hint+efPaliers(pk);}
/* coupe de la poutre choisie : contraintes de flexion ou de cisaillement sur la hauteur, sur appui et en travée */
function efSecSVG(pk){const Ld=efLineD(pk),S=efSec(pk.t),lf=load,sig=EF.mode==='sig',E=Ld.E,ns=Ld.ns,nE=E.length;
  let sp={v:Infinity},tr={v:-Infinity};for(let i=ns;i<nE;i+=ns){const l=efB(E[i-1],E[i-1].L),r=efB(E[i],0),w=Math.min(l.M,r.M);if(w<sp.v-1e-6*Math.max(1,Math.abs(w)))sp={v:w,r:l.M<=r.M?l:r,n:Ld.name(i),Vm:Math.max(Math.abs(l.V),Math.abs(r.V))};}
  for(let b=0;b<nE/ns;b++)for(const e of E.slice(b*ns,(b+1)*ns)){const xs=[...Array(25)].map((_,q)=>e.L*q/24);if(e.q>0){const x=e.fe[2]/e.q;if(x>0&&x<e.L)xs.push(x);}for(const x of xs){const r=efB(e,x);if(r.M>tr.v+1e-6*Math.max(1,Math.abs(r.M)))tr={v:r.M,r,n:Ld.bay(b)};}}
  const mid=(()=>{const xm=.5*Ld.x0(ns);let i=0;while(i<nE-1&&xm>=Ld.x0(i+1)-1e-9)i++;const e=E[i];return{r:efB(e,Math.min(e.L,xm-Ld.x0(i))),n:Ld.bay(0)};})();
  if(!isFinite(sp.v)||!isFinite(tr.v))return'';
  const W=400,H=190,top=34,hh=120,sc=hh/S.h,fw=96,ww=Math.max(14,Math.min(40,fw*S.b/S.bf*3.2)),hf=S.hf*sc,yc=top+S.yc*sc;
  const pan=(x0,ttl,r,taux)=>{const cx=x0+52,dx=x0+128,sec=`<path d="M${cx-fw/2},${top}h${fw}v${hf}h${-(fw-ww)/2}V${top+hh}h${-ww}V${top+hf}h${-(fw-ww)/2}z" class="sec"/><path d="M${cx-fw/2-4},${top-3}l4,6M${cx+fw/2+4},${top-3}l-4,6" class="ax"/>`;
    const ys=[...Array(25)].map((_,q)=>S.h*q/24),vals=ys.map(y=>taux?efTau(S,r.V,y):efSig(S,r,y)),mx=Math.max(1e-12,...vals.map(Math.abs)),k=52/mx;
    let poly='',out='';if(taux){poly=`<path d="M${dx},${top}${ys.map((y,q)=>`L${(dx+vals[q]*k).toFixed(1)},${(top+y*sc).toFixed(1)}`).join('')}L${dx},${top+hh}z" fill="#d2452f" fill-opacity=".35" stroke="#d2452f"/>`;}
    else{const pts=ys.map((y,q)=>[dx+vals[q]*k,top+y*sc,vals[q]]),pos=pts.filter(p=>p[2]>=0),neg=pts.filter(p=>p[2]<=0),na=Math.max(top,Math.min(top+hh,yc));
      const sh=(L,c)=>L.length?`<path d="M${dx},${L[0][1].toFixed(1)}${L.map(p=>`L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('')}L${dx},${L[L.length-1][1].toFixed(1)}z" fill="${c}" fill-opacity=".4" stroke="${c}"/>`:'';
      poly=sh(neg,'#2b6cd9')+sh(pos,'#d6352a');const ten=r.M>=0?top+hh-8:top+10,com=r.M>=0?top+10:top+hh-8;
      out=`<path d="M${x0},${na}H${dx+56}" class="na"/><text x="${x0}" y="${na+12}" class="lg">${t('axe neutre')}</text><text x="${dx+6}" y="${ten}" class="tn">${t('traction')}</text><text x="${dx+6}" y="${com}" class="cp">${t('compression')}</text>`;}
    return`<text x="${x0}" y="14" class="hd">${esc(ttl)}</text><text x="${x0}" y="27" class="lg">${taux?`V = ${f(r.V*lf,0)} kN`:`M = ${f(r.M*lf,0)} kN·m`}</text>${sec}<path d="M${dx},${top-4}V${top+hh+4}" class="ax"/>${poly}${out}`;};
  const L=sig?[t('Sur l’appui {0}',sp.n),sp.r]:[t('Au droit de l’appui {0}',sp.n),sp.r],R2=sig?[t('En travée {0}',tr.n),tr.r]:[t('À mi-travée {0}',mid.n),mid.r];
  const msg=sig?t('Sur appui, la dalle est tendue : les chapeaux reprennent la traction et la section travaille comme un rectangle b × h. En travée, la table est comprimée et le bas est tendu : la note calcule en section en T et place les barres inférieures.'):t('Le cisaillement est maximal au niveau de l’axe neutre, au droit des appuis ; il est bien plus faible vers le milieu de la travée. Les étriers sont dimensionnés sur l’effort tranchant au nu des appuis.');
  return`<div class="efs"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('Contraintes dans la section'))}">${pan(4,...L,!sig)}${pan(204,...R2,!sig)}</svg></div><p class="mut stx">${msg}</p>`;}
/* ---------- comparaison avec la note (démarche du cours) ---------- */
function efComp(){if(SIMO.niveau!=='elu')return`<p class="mut stx">${t('Pour comparer avec la note, choisis les charges de calcul (1,3G + 1,3Q).')}</p>`;
  const C2=R.C,D=R.D,ns=D.n_sec,j=Math.max(1,Math.min(C2.nb-1,REP.ps||1)),i=Math.max(1,Math.min(D.nx-1,REP.pp||1)),E=A.psE[j],P=A.ppE[i],E1=E[1]||E[0],Pn=P[ns]||P[ns-1];
  const smp=(L,fn)=>L.flatMap(e=>[...Array(41)].map((_,q)=>fn(efB(e,e.L*q/40))));
  const sr=k=>{const r=R.sec.rows.find(r=>r.section===k);return r?r.M:NaN;},cas={'①+②':'imp','①+③':'pair','①+④':'12'},nomC={all:'Q partout',imp:'cas ②',pair:'cas ③','12':'cas ④'},Ee=R.pp.E;
  const rows=[[t('L1 · moment sur l’appui B (axe 2)'),Math.min(efB(E[0],E[0].L).M,efB(E1,0).M),sr('B'),'all'],[t('L1 · moment en travée 1'),Math.max(...smp([E[0]],r=>r.M)),sr('1'),'all'],
    [t('L1 · effort tranchant max'),Math.max(...smp(E,r=>Math.abs(r.V))),Math.max(...R.sec.shear.map(x=>x.V)),'all'],
    [t('KL1 · moment sur l’appui B (file B)'),Math.min(efB(P[ns-1],P[ns-1].L).M,efB(Pn,0).M),Ee.MBmin[0],cas[Ee.MBmin[1]]||'all'],
    [t('KL1 · moment max en travée A–B'),Math.max(...smp(P.slice(0,ns),r=>r.M)),Ee.M1max[0],cas[Ee.M1max[1]]||'all'],
    [t('KL1 · effort tranchant max'),Math.max(...smp(P,r=>Math.abs(r.V))),Math.max(...['VAmax','VBgmin','VBdmax'].map(k=>Math.abs(Ee[k][0]))),cas[Ee.VBgmin[1]]||'all']];
  return lignes([[t('Grandeur')],[t('Portique'),1],[t('Note'),1],[t('Cas')]],rows.map(([l,a,b,c])=>[esc(l),f(a,1),f(b,1),SIMO.disp===c?`<span class="ok">✓ ${t(nomC[c])}</span>`:`<button class="lnk" data-disp="${c}" title="${esc(t('Afficher ce cas'))}">▸ ${t(nomC[c])}</button>`]))
    +say(esc(t(R.D.ela?'Le portique est un calcul élastique, pour une disposition de Q à la fois, avec des poteaux qui retiennent les poutres. La note prend l’enveloppe élastique des travées pour la dalle et les L1, et la combinaison la plus défavorable des cas ① à ④ pour les KL1. Les écarts viennent de là. Pour comparer une ligne, affiche le cas indiqué. Le ferraillage reste celui de la note.':'Le portique est un calcul élastique, pour une disposition de Q à la fois, avec des poteaux qui retiennent les poutres. La note utilise la redistribution plastique pour la dalle et les L1 (coefficients αm), et le calcul élastique avec la combinaison la plus défavorable des cas ① à ④ pour les KL1. Les écarts viennent de là. Pour comparer une ligne, affiche le cas indiqué. Le ferraillage reste celui de la note.')));}
function inspEff(){if(!A)A=analyser(R,R.C,SIMO);if(!efValid(EF.pick)||!efIn(EF.pick.t))EF.pick=efDefPick();
  return`<div class="ih"><div><h1>${t('Efforts')}</h1><p class="sub">${t('Le plancher calculé comme un portique 3D (méthode des déplacements) : poutres L1 et KL1 continues, poteaux encastrés en pied. Choisis ce que tu veux voir, fais varier la charge, puis clique un élément dans la vue pour lire ses valeurs.')}</p></div></div>
  ${sg6('em',EF.mode,EFM)}<div class="acts"><button class="go" data-tool="play">▶ ${t('Mise en charge progressive')}</button></div>${say(esc(efTxt()))}
  <h3>${t('Valeurs atteintes')}</h3><div id="efv">${efVals()}</div><div id="efd">${efDetail()}</div>
  <h3>${t('Comparaison avec la note')}</h3><div id="efc">${efComp()}</div>`;}
