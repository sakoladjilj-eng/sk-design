/* ================= vue 3D (ferraillage + simulation) ================= */
const V3={mode:null};
const COUL={inf:'#4f8cff',sup:'#ff4d4d',sup2:'#ff9e8f',mont:'#3ccf74',sus:'#c77dff',peau:'#9aa3ab',pot:'#f2b134',dinf:'#5fd0ff',dsup:'#ff8a50',drep:'#8d99a6',etr:'#d5dae0',epg:'#c3cbd3'};
const NOMC={inf:'Barres inférieures',sup:'Chapeaux, 1er lit',sup2:'Chapeaux, 2e lit',mont:'Montage et filantes',sus:'Barres de suspension',peau:'Armatures de peau',pot:'Barres de poteau',dinf:'Dalle : porteuses inf.',dsup:'Dalle : chapeaux',drep:'Dalle : répartition',etr:'Étriers et cadres',epg:'Épingles'};
const STOPS=[[0,[223,231,238]],[.35,[242,193,78]],[.7,[210,69,47]],[1,[92,15,31]]];
const cmap=t=>{t=Math.max(0,Math.min(1,t));let i=0;while(i<STOPS.length-2&&t>STOPS[i+1][0])i++;const[a,ca]=STOPS[i],[b,cb]=STOPS[i+1],u=(t-a)/(b-a);return ca.map((v,j)=>(v+(cb[j]-v)*u)/255);};
function ensure3D(){if(V3.r)return true;if(!window.THREE||!THREE.OrbitControls)return false;
  V3.r=new THREE.WebGLRenderer({antialias:true});V3.r.setPixelRatio(Math.min(devicePixelRatio*zmV(),2));
  V3.s=new THREE.Scene();V3.s.background=new THREE.Color('#0a2c39');V3.c=new THREE.PerspectiveCamera(38,1,0.05,3000);
  V3.ctl=new THREE.OrbitControls(V3.c,V3.r.domElement);V3.ctl.enableDamping=true;
  V3.s.add(new THREE.HemisphereLight(0xffffff,0x26303a,0.85));const dl=new THREE.DirectionalLight(0xffffff,0.65);dl.position.set(-40,70,50);V3.s.add(dl);
  V3.ray=new THREE.Raycaster();V3.mv=new THREE.Vector2();
  const pick=(e,click)=>{const b=V3.r.domElement.getBoundingClientRect();V3.mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);V3.ray.setFromCamera(V3.mv,V3.c);
    if(click&&V3.pd&&Math.hypot(e.clientX-V3.pd[0],e.clientY-V3.pd[1])>6)return;
    if(V3.mode==='mx'){xPick(e,click);return;}if(V3.mode==='m3'){m3Pick(e,click);return;}if(V3.mode==='m2'){if(typeof m2Pick==='function')m2Pick(e,click);return;}if(V3.mode==='bati'){batiPick(e,click);return;}
    if(V3.mode==='eff'){effPick(click);return;}
    if(V3.mode==='sim'&&V3.slab){const h=V3.ray.intersectObject(V3.slab)[0];const o=document.getElementById('hov');if(!o)return;
      if(!h||!V3.A){o.textContent='';return;}const x=h.point.x+V3.X/2,y=-h.point.z+V3.Y/2;o.textContent=t('x = {0} m, y = {1} m : flèche {2} mm',f(x,2),f(y,2),f(-V3.A.slab(x,y)[2]*1000*V3.lf,2));}
    if(V3.mode==='fer'&&click&&V3.barMesh){let h=null;for(const[dx,dy]of[[0,0],[4,0],[-4,0],[0,4],[0,-4],[7,7],[-7,7],[7,-7],[-7,-7]]){V3.mv.set((e.clientX+dx-b.left)/b.width*2-1,-(e.clientY+dy-b.top)/b.height*2+1);V3.ray.setFromCamera(V3.mv,V3.c);const q=V3.ray.intersectObjects([V3.barMesh,...V3.stMeshes]).find(demiVu);if(q&&(!h||q.distance<h.distance))h=q;}const o=document.getElementById('hov');if(!o)return;
      const pk=document.getElementById('pick');if(!h){o.textContent='';if(STEP==='3d'){V3.mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);V3.ray.setFromCamera(V3.mv,V3.c);m1PickEl(V3.ray.intersectObjects(V3.mem.filter(m=>m.visible)));}return;}const m=tx(h.object.userData.meta[h.instanceId]||'');o.textContent=m;if(pk){pk.textContent=m;pk.className='';}const bb=h.object.userData.bars;if(bb&&bb[h.instanceId]){oriPick(bb[h.instanceId]);m1Pick3(bb[h.instanceId]);}else if(STEP==='3d'){V3.mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);V3.ray.setFromCamera(V3.mv,V3.c);m1PickEl(V3.ray.intersectObjects(V3.mem.filter(m=>m.visible&&m.userData.kind!=='slab')).sort((p,q)=>Math.abs(p.distance-h.distance)-Math.abs(q.distance-h.distance)));}}};
  V3.r.domElement.addEventListener('pointerdown',e=>{V3.pd=[e.clientX,e.clientY];});V3.r.domElement.addEventListener('pointermove',e=>pick(e,false));V3.r.domElement.addEventListener('click',e=>pick(e,true));
  const loop=t=>{requestAnimationFrame(loop);if(!V3.slot||!V3.slot.isConnected)return;if(V3.anim)V3.anim(t);if(V3.caps)capSync();V3.ctl.update();V3.r.render(V3.s,V3.c);};requestAnimationFrame(loop);return true;}
function attach3D(slot){V3.slot=slot;slot.prepend(V3.r.domElement);if(V3.ro)V3.ro.disconnect();
  V3.ro=new ResizeObserver(()=>{const w=slot.clientWidth,h=slot.clientHeight;V3.r.setSize(w,h);V3.c.aspect=w/h;V3.c.updateProjectionMatrix();});V3.ro.observe(slot);}
/* coordonnées : plan (x, y, z) en m -> three (x − X/2, z, −(y − Y/2)) */
const T3=(x,y,z)=>new THREE.Vector3(x-V3.X/2,z,-(y-V3.Y/2));
/* teinte du béton en 3D : un peu plus foncée que sur les plans, pour garder le relief sous la lumière */
const ton10=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.7).toString(16).padStart(2,'0')).join('');
/* sol et repères communs aux cinq modèles : quadrillage, ronds d'axes [nom, position en m] le long de x et de y */
function sol10(ax,ay,z){const G=V3.sol=new THREE.Group(),L=Math.max(V3.X,V3.Y),e=Math.min(2.2,Math.max(.45,L*.09)),grid=new THREE.GridHelper(L*1.7,34,0x2c6072,0x174250);grid.position.y=z;G.add(grid);V3.root.add(G);
  const lab=(t,x,y)=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const k=cv.getContext('2d');k.fillStyle='#fff';k.beginPath();k.arc(32,32,28,0,7);k.fill();
    k.fillStyle='#0b4f66';k.font='bold 30px "Times New Roman","Liberation Serif",serif';k.textAlign='center';k.textBaseline='middle';k.fillText(t,32,34);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false,sizeAttenuation:false}));sp.scale.set(.034,.034,1);sp.position.copy(T3(x,y,z));G.add(sp);};
  for(const[n,x]of ax)lab(n,x,-e);for(const[n,y]of ay)lab(n,-e,y);}
/* caméra : la plus proche qui montre tout, à partir des vrais solides */
function cam10(dir,bas){p9();if(V3.sol)V3.sol.children[0].visible=dir.y>0;const v=$('#view'),asp=V3.asp||(v&&v.clientHeight?v.clientWidth/v.clientHeight:1.5),V=THREE.Vector3,P=[];for(const m of V3.mem||[]){if(m.visible===false)continue;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;
    for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z])P.push(new V(x,Math.max(y+m.position.y,bas==null?-1e9:bas)-m.position.y,z).add(m.position));}
  if(!P.length)return;dir=dir.clone().normalize();if(V3.sol&&!V3.asp)for(const s of V3.sol.children)if(s.isSprite)P.push(s.position);const r=new V(0,1,0).cross(dir).normalize(),u=dir.clone().cross(r),tv=Math.tan(V3.c.fov*Math.PI/360)*(document.querySelector('#view .simbar')?.82:V3.asp?.97:V3.demi?.88:.93),th=tv*asp,T=P.reduce((a,p)=>a.add(p),new V()).multiplyScalar(1/P.length);let d=0;
  for(let k=0;k<12;k++){let hx=-1e9,lx=1e9,hy=-1e9,ly=1e9,dx=-1e9,ex=-1e9,dy=-1e9,ey=-1e9;for(const p of P){const q=p.clone().sub(T),z=q.dot(dir),a=q.dot(r),b=q.dot(u);dx=Math.max(dx,z+a/th);ex=Math.max(ex,z-a/th);dy=Math.max(dy,z+b/tv);ey=Math.max(ey,z-b/tv);}
    d=Math.max((dx+ex)/2,(dy+ey)/2);T.addScaledVector(r,(dx-ex)/2*th).addScaledVector(u,(dy-ey)/2*tv);}
  V3.ctl.target.copy(T);V3.c.position.copy(T).addScaledVector(dir,d*1.02);V3.c.near=.05;V3.c.far=3000;V3.c.updateProjectionMatrix();}
function buildStructure(){const D=R.D,X=m1X(D,D.nx)/1000,Y=m1Y(D,D.ny)/1000,hd=D.h_dalle/1000,s=D.Ly/D.n_sec/1000,nb=R.dalle.nb,H=D.H;V3.X=X;V3.Y=Y;
  if(V3.root)V3.s.remove(V3.root);V3.ferGrp=null;V3.simGrp=null;V3.root=new THREE.Group();V3.s.add(V3.root);V3.mem=[];
  const mk=(geo,kind,info)=>{const n=geo.attributes.position.count;geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(0.85),3));
    const m=new THREE.Mesh(geo,V3.mats?V3.mats.ctx:undefined);m.userData=Object.assign({kind,base:Float32Array.from(geo.attributes.position.array)},info);V3.root.add(m);V3.mem.push(m);return m;};
  const bp=D.b_pp/1000,hp=D.h_pp/1000,bs=D.b_sec/1000,hs=D.h_sec/1000,c=D.poteau/1000;
  for(let i=0;i<=D.nx;i++){const g=new THREE.BoxGeometry(bp,hp-hd,Y+c,1,4,nb*6);g.translate(m1X(D,i)/1000-X/2,-hd-(hp-hd)/2,0);mk(g,'pp',{i,el:'pp'+i});}
  const HT=trTrous(R.TR);
  for(let j=0;j<=nb;j++){const y=m1S(D,j)/1000,H1=HT.filter(h=>(h.o.cut||[]).includes(j-h.o.j0)),bx=(x0,x1)=>{const g=new THREE.BoxGeometry(x1-x0,hs-hd,bs,Math.max(1,Math.round((x1-x0)/X*D.nx*12)),4,1);g.translate((x0+x1)/2-X/2,-hd-(hs-hd)/2,-(y-Y/2));return g;};mk(H1.length?mergeGeo(trRects(-bp/2,X+bp/2,y-.01,y+.01,H1).map(r=>bx(r[0],r[1]))):bx(-bp/2,X+bp/2),'ps',{j,el:'ps'+j});}
  for(const o of R.TR||[])if(!o.err)for(const B of o.B){const r=trRect(o,B),lx=(r.x1-r.x0)/1000,ly=(r.y1-r.y0)/1000,h=B.h/1000-hd,g=new THREE.BoxGeometry(lx,h,ly,B.dir==='x'?12:1,2,B.dir==='x'?1:12);g.translate((r.x0+r.x1)/2000-X/2,-hd-h/2,-((r.y0+r.y1)/2000-Y/2));mk(g,'tr',{o,B,el:'tr'+o.n});}
  for(const e of R.C.cols){const g=new THREE.BoxGeometry(c,H,c,2,8,2);g.translate(m1X(D,e.i)/1000-X/2,-hd-H/2,-(m1Y(D,e.kk)/1000-Y/2));mk(g,'po',{e,el:`po${e.i}_${e.kk}`});}
  const sb=(x0,x1,y0,y1)=>{const g=new THREE.BoxGeometry(x1-x0,hd,y1-y0,Math.max(1,Math.round((x1-x0)/X*D.nx*12)),1,Math.max(1,Math.round((y1-y0)/Y*nb*6)));g.translate((x0+x1)/2-X/2,-hd/2,-((y0+y1)/2-Y/2));return g;},Rs=trRects(-bp/2,X+bp/2,-c/2,Y+c/2,HT);V3.slab=mk(Rs.length>1?mergeGeo(Rs.map(r=>sb(...r))):sb(...Rs[0]),'slab',{el:'dalle'});
  sol10(Array.from({length:D.nx+1},(_,i)=>[String(i+1),m1X(D,i)/1000]),Array.from({length:D.ny+1},(_,k)=>['ABCDEFGH'[k],m1Y(D,k)/1000]),-hd-H);
  if(!V3.mats){const M=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o));
    V3.mats={sel:M({color:0xb9b4ad,transparent:true,opacity:.18,depthWrite:false}),ctx:M({color:0x9aa4ad,transparent:true,opacity:.05,depthWrite:false}),opq:M({color:0xb9b4ad}),
      simCol:M({vertexColors:true,transparent:true}),simBeam:M({vertexColors:true,transparent:true}),simSlab:M({vertexColors:true,transparent:true})};}
  V3.geoKey=geoKey();V3.barKey=null;}
const geoKey=()=>[JSON.stringify(I.tre||0),JSON.stringify(I.Lxs||0),JSON.stringify(I.Lys||0),I.Lx,I.nx,I.Ly,I.ny,I.n_sec,I.h_dalle,I.b_sec,I.h_sec,I.b_pp,I.h_pp,I.poteau,I.H,I.beton].join();
function resetGeo(){for(const m of V3.mem){const p=m.geometry.attributes.position;p.array.set(m.userData.base);p.needsUpdate=true;m.geometry.computeVertexNormals();}}
/* --- barres en instances --- */
function mergeGeo(list){let n=0;const P=[],N=[],Ix=[];for(const g of list){const p=g.attributes.position.array,no=g.attributes.normal.array,ix=g.index.array;P.push(...p);N.push(...no);for(const v of ix)Ix.push(v+n);n+=p.length/3;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(Ix);return g;}
function cadreGeo(w,h,t,plan){const L=[];const add=(sx,sy,sz,x,y,z)=>{const g=new THREE.BoxGeometry(sx,sy,sz);g.translate(x,y,z);L.push(g);};
  if(plan==='xy'){add(w,t,t,0,h/2,0);add(w,t,t,0,-h/2,0);add(t,h,t,-w/2,0,0);add(t,h,t,w/2,0,0);}
  else if(plan==='zy'){add(t,t,w,0,h/2,0);add(t,t,w,0,-h/2,0);add(t,h,t,0,0,-w/2);add(t,h,t,0,0,w/2);}
  else{add(w,t,t,0,0,h/2);add(w,t,t,0,0,-h/2);add(t,t,h,-w/2,0,0);add(t,t,h,w/2,0,0);}return mergeGeo(L);}
function buildBars(filter,rg){let F=ferraillage(R,pose);const grp=new THREE.Group(),D=R.D;if(V3.demi)F=Object.assign({},F,{B:[...demiTri(F.B.filter(b=>b.el==='dalle'),5,b=>{let k=0,m=-1;for(let i=0;i<b.p.length-1;i++){const l=Math.hypot(b.p[i+1][0]-b.p[i][0],b.p[i+1][1]-b.p[i][1]);if(l>m){m=l;k=i;}}return[b.p[k],b.p[k+1]];},b=>b.c),...F.B.filter(b=>b.el!=='dalle')]});
  const inR=(p,q)=>!rg||(Math.max(p[0],q[0])>=rg[0]&&Math.min(p[0],q[0])<=rg[1]&&Math.max(p[1],q[1])>=rg[2]&&Math.min(p[1],q[1])<=rg[3]);
  const clip=(p,q)=>{if(!rg)return[p,q];let t0=0,t1=1;for(const[ax,lo,hi]of[[0,rg[0],rg[1]],[1,rg[2],rg[3]]]){const d=q[ax]-p[ax];if(Math.abs(d)<1e-12){if(p[ax]<lo||p[ax]>hi)return null;continue;}
    let a=(lo-p[ax])/d,c=(hi-p[ax])/d;if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>=t1)return null;}const L=t=>p.map((v,i)=>v+(q[i]-v)*t);return[L(t0),L(t1)];};
  const segs=[];for(const b of F.B){if(!filter(b))continue;for(let k=0;k<b.p.length-1;k++){const c=clip(b.p[k],b.p[k+1]);if(c)segs.push([c[0],c[1],b]);}}
  const cyl=new THREE.CylinderGeometry(1,1,1,7,1),bm=new THREE.InstancedMesh(cyl,demiBar(new THREE.MeshStandardMaterial({roughness:.5,metalness:V3.demi?0:.3})),Math.max(1,segs.length));
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),col=new THREE.Color(),meta=[],bars=[];
  segs.forEach(([p,q,b],i)=>{const A=T3(...p),B=T3(...q),d=B.clone().sub(A),L=d.length();Q.setFromUnitVectors(up,d.normalize());
    const r=b.d/2000*1.25*(V3.demi?b.el==='dalle'?3:2.2:1);M.compose(A.clone().add(B).multiplyScalar(.5),Q,new THREE.Vector3(r,L,r));bm.setMatrixAt(i,M);bm.setColorAt(i,col.set(COUL[b.c]));meta.push(`${b.lab} · Φ${b.d}`);bars.push(b);});
  bm.count=segs.length;bm.userData.meta=meta;bm.userData.bars=bars;if(bm.instanceColor)bm.instanceColor.needsUpdate=true;grp.add(bm);
  const shp={pp:cadreGeo(D.b_pp/1000-.05,D.h_pp/1000-.05,.01,'xy'),ps:cadreGeo(D.b_sec/1000-.05,D.h_sec/1000-.05,.01,'zy'),po:cadreGeo(D.poteau/1000-.05,D.poteau/1000-.05,.01,'xz')};
  const st=[];for(const k of['pp','ps','po']){const L=F.S.filter(x=>x.sh===k&&filter({el:x.el,c:'etr'})&&inR([x.x/1000,x.y/1000],[x.x/1000,x.y/1000])).filter((_,i)=>!V3.demi||i%2===0);if(!L.length)continue;
    const m=new THREE.InstancedMesh(shp[k],demiBar(new THREE.MeshStandardMaterial({color:COUL.etr,roughness:.6})),L.length);
    L.forEach((x,i)=>{M.makeTranslation(...T3(x.x/1000,x.y/1000,x.z/1000).toArray());m.setMatrixAt(i,M);});m.userData.meta=L.map(x=>`${x.lab} · Φ${x.d}`);grp.add(m);st.push(m);}
  return{grp,bm,st,F,segs};}
/* --- mode ferraillage --- */
function ferMode(sel,beton,layers){V3.mode='fer';V3.anim=null;if(V3.simGrp){V3.root.remove(V3.simGrp);V3.simGrp=null;}resetGeo();
  const inSel=el=>sel==='tout'||el===sel||(sel.startsWith('noeud')&&V3.near(el))||(sel==='psT'&&(el.startsWith('ps')||el.startsWith('tr')))||(sel==='dalle'&&el.startsWith('tr'))||(sel==='ppT'&&el.startsWith('pp'))||(sel==='poT'&&el.startsWith('po'));
  demiSet(demiOn(beton,sel==='tout'));const D=R.D,cx=1,ck=1;V3.near=el=>el==='pp'+cx||el==='ps'+ck*D.n_sec||el===`po${cx}_${ck}`||el==='dalle';
  for(const m of V3.mem){const s=inSel(m.userData.el);m.visible=!(s&&beton==='masque');m.material=s?(beton==='opaque'?V3.mats.opq:V3.mats.sel):V3.mats.ctx;
    if(m.userData.kind==='slab'&&sel!=='dalle'&&sel!=='tout'&&!sel.startsWith('noeud'))m.material=V3.mats.ctx;if(V3.demi)m.material=demiMat(m.userData.kind);}
  const key=[sel,V3.demi?'m':'',JSON.stringify(pose),layers.join(),geoKey()].join('|'),nd=sel.startsWith('noeud'),X0=m1X(D,cx)/1000,Y0=m1Y(D,ck)/1000,Lx=m1lx(D,0)/1000,Ly=m1ly(D,0)/1000,rg=nd?[X0-2.6,X0+2.6,Y0-2.6,Y0+2.6]:sel==='pp1'?[X0-1,X0+1,-1,Ly+.45*m1ly(D,1)/1000]:sel==='ps1'?[-1,Lx+.45*m1lx(D,1)/1000,-1,Y0]:null;
  if(key!==V3.barKey){if(V3.ferGrp)V3.root.remove(V3.ferGrp);
    const b=buildBars(x=>{if(!inSel(x.el))return false;if(x.el==='dalle')return layers.includes('dalle');if(x.c==='etr')return layers.includes('etr');if(x.el.startsWith('po'))return layers.includes('pot');return layers.includes('long');},rg);
    V3.ferGrp=b.grp;V3.root.add(b.grp);V3.barMesh=b.bm;V3.stMeshes=b.st;V3.barKey=key;V3.ferInfo=b;
    const box=new THREE.Box3();if(nd){box.expandByPoint(T3(X0-2.2,Y0-2.2,-D.h_pp/1000-1.2));box.expandByPoint(T3(X0+2.2,Y0+2.2,0.1));}
    else if(rg){box.expandByPoint(T3(rg[0],rg[2],-D.h_pp/1000-.3));box.expandByPoint(T3(rg[1],rg[3],.1));}
    else if(b.segs.length)b.segs.forEach(([p,q])=>{box.expandByPoint(T3(...p));box.expandByPoint(T3(...q));});else box.setFromObject(V3.root);
    const c=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3()).length();const po=sel.startsWith('po')&&sel!=='poT',dir=po?new THREE.Vector3(-.6,.2,.75):sel==='pp1'?new THREE.Vector3(-.85,.45,.2):sel==='ps1'?new THREE.Vector3(.2,.45,.85):new THREE.Vector3(-.55,.42,.75);V3.ctl.target.copy(c);V3.c.position.copy(c.clone().add(dir.normalize().multiplyScalar(Math.max(sz,2.5)*(sel==='pp1'||sel==='ps1'?.98:po?1.6:nd?1.45:1.05))));}
  V3.ferGrp.visible=true;return V3.ferInfo;}
/* --- mode simulation --- */
function simMode(){V3.mode='sim';if(V3.ferGrp){V3.ferGrp.visible=false;}V3.barKey=null;if(V3.ferGrp){V3.root.remove(V3.ferGrp);V3.ferGrp=null;}
  for(const m of V3.mem){m.visible=true;m.material=m.userData.kind==='po'?V3.mats.simCol:m.userData.kind==='slab'?V3.mats.simSlab:V3.mats.simBeam;}
  if(!V3.simGrp){const mk=f=>{const b=buildBars(f);return b.grp;};V3.simGrp=new THREE.Group();
    V3.gPo=mk(x=>x.el.startsWith('po'));V3.gBe=mk(x=>x.el.startsWith('pp')||x.el.startsWith('ps'));V3.gSl=mk(x=>x.el==='dalle'&&x.c!=='drep'||x.el.startsWith('tr'));
    V3.simGrp.add(V3.gPo,V3.gBe,V3.gSl);V3.root.add(V3.simGrp);}
  const sp=Math.max(V3.X,V3.Y);V3.c.position.set(-V3.X*.75,sp*.38,V3.Y*1.55);V3.ctl.target.set(0,-R.D.H*.5,0);setPhase(99);}
function computeW(A){V3.A=A;const X=V3.X,Y=V3.Y;for(const m of V3.mem){const u=m.userData,b=u.base,n=b.length/3;u.d=new Float32Array(n*3);
  for(let i=0;i<n;i++){const x=Math.max(0,Math.min(X,b[3*i]+X/2)),y=Math.max(0,Math.min(Y,-b[3*i+2]+Y/2));let d;
    if(u.kind==='slab'||u.kind==='tr')d=A.slab(x,y);else if(u.kind==='pp')d=A.pp(u.i,y);else if(u.kind==='ps')d=A.ps(u.j,x);else d=A.col(u.e,Math.max(0,Math.min(1,(b[3*i+1]+R.D.h_dalle/1000+R.D.H)/R.D.H)));
    u.d[3*i]=d[0];u.d[3*i+1]=d[2];u.d[3*i+2]=-d[1];}}}
function deform(lf,amp){V3.lf=lf;const wm=Math.max(V3.A.wmax,1e-9);for(const m of V3.mem){const u=m.userData,b=u.base,p=m.geometry.attributes.position.array,c=m.geometry.attributes.color.array,n=b.length/3;
  for(let i=0;i<n;i++){for(let q=0;q<3;q++)p[3*i+q]=b[3*i+q]+amp*lf*u.d[3*i+q];const k=cmap(-lf*u.d[3*i+1]/wm);c[3*i]=k[0];c[3*i+1]=k[1];c[3*i+2]=k[2];}
  m.geometry.attributes.position.needsUpdate=true;m.geometry.attributes.color.needsUpdate=true;m.geometry.computeVertexNormals();}}
function setPhase(t){const c=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));const op=(mat,v)=>{mat.opacity=v;mat.transparent=v<1;mat.depthWrite=v>.5;};
  V3.gPo.visible=t>=0&&t<2.2;V3.gBe.visible=t>=1.6&&t<4.4;V3.gSl.visible=t>=3.6&&t<6.2;
  for(const g of[V3.gPo,V3.gBe,V3.gSl])g.position.y=0;V3.gPo.position.y=(1-c(0,.8))*2;V3.gBe.position.y=(1-c(1.6,2.4))*2;V3.gSl.position.y=(1-c(3.6,4.4))*2;
  op(V3.mats.simCol,c(1,1.8));op(V3.mats.simBeam,c(2.8,3.8));op(V3.mats.simSlab,c(5,6));
  for(const m of V3.mem)m.visible=(m.material.opacity>0.01);}
/* --- vues 3D figées pour la note et les planches --- */
const SNAP={key:null,img:{},ar:{}};
const SNAPV=[['tout','Plancher complet'],['noeud','Nœud B2 : poteau, poutres et dalle'],['pp1','Poutre principale KL1, file 2 : travée A–B et appui B'],['ps1','Poutre secondaire L1 : travée 1–2 et appui 2']];
function snap3D(){const key=JSON.stringify(pose)+geoKey();if(SNAP.key===key)return false;if(!ensure3D())return false;
  try{if(V3.geoKey!==geoKey())buildStructure();const r=V3.r,old=r.getSize(new THREE.Vector2()),bg=V3.s.background,W=1000,H=640,img={};
    V3.s.background=new THREE.Color('#ffffff');const gh=[];V3.s.traverse(o=>{if(o.isGridHelper&&o.visible){gh.push(o);o.visible=false;}});r.setPixelRatio(1);r.setSize(W,H,false);V3.c.aspect=W/H;V3.c.updateProjectionMatrix();
    for(const[sel]of SNAPV){const hh=sel==='pp1'||sel==='ps1'?380:H;r.setSize(W,hh,false);V3.c.aspect=W/hh;V3.c.updateProjectionMatrix();SNAP.ar[sel]=hh/W;V3.barKey=null;ferMode(sel,'transparent',['long','etr','pot','dalle']);if(sel==='pp1'||sel==='ps1'){const D=R.D,Lx=D.Lx/1000,Ly=D.Ly/1000,rg=sel==='pp1'?[Lx-1,Lx+1,-.6,Ly*1.45]:[-.6,Lx*1.45,Ly/D.n_sec-.5,Ly/D.n_sec+.5],c=T3((rg[0]+rg[1])/2,(rg[2]+rg[3])/2,-(sel==='pp1'?D.h_pp:D.h_sec)/2000),L=sel==='pp1'?rg[3]-rg[2]:rg[1]-rg[0],dir=sel==='pp1'?new THREE.Vector3(1,.5,.12):new THREE.Vector3(.12,.5,1);V3.ctl.target.copy(c);V3.c.position.copy(c.clone().add(dir.normalize().multiplyScalar(L*.64)));}else{const d=V3.c.position.clone().sub(V3.ctl.target);V3.c.position.copy(V3.ctl.target.clone().add(d.multiplyScalar(sel==='tout'?1.12:.92)));}const hid=[];V3.s.traverse(o=>{if(!o.visible)return;let f=false;for(let q=o;q;q=q.parent)if(q===V3.ferGrp){f=true;break;}if(f)return;if((o.isMesh&&o.material===V3.mats.ctx)||o.isLine||o.isLineSegments||o.isSprite){hid.push(o);o.visible=false;}});V3.ctl.update();r.render(V3.s,V3.c);hid.forEach(o=>o.visible=true);img[sel]=r.domElement.toDataURL('image/jpeg',.86);}
    gh.forEach(o=>o.visible=true);V3.s.background=bg;r.setPixelRatio(Math.min(devicePixelRatio*zmV(),2));if(old.x>0){r.setSize(old.x,old.y,false);V3.c.aspect=old.x/old.y;V3.c.updateProjectionMatrix();}V3.barKey=null;
    SNAP.key=key;SNAP.img=img;return true;}catch(e){return false;}}
