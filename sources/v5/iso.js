/* ================= 4.7 : élément isolé, montré seul en 3D et en 2D avec ses armatures ================= */
let ISO={g:'ps',n:'1',sp:'0',b:'transparent',vw:'iso'};
const ISOG=[['dalle','Dalle LB1'],['ps','Poutre L1'],['pp','Poutre KL1'],['pot','Poteau KZ1']];
const COUL2={inf:'#2f6fe0',sup:'#d93636',sup2:'#ef7a6a',mont:'#1c9a55',sus:'#8e44d6',peau:'#6f7881',pot:'#c98a00',dinf:'#1593c9',dsup:'#e0641f',drep:'#5d6975',etr:'#5d6975',epg:'#5d6975'};
const ISOV=[['iso','3/4'],['face','Face'],['dessus','Dessus'],['dessous','Dessous'],['bout','En bout']];
const isoEl=()=>ISO.g==='pot'?'po'+ISO.n:ISO.g==='dalle'?'dalle':ISO.g+ISO.n;
function psNo(j){const ns=R.D.n_sec,k=Math.floor(j/ns);return j%ns===0?t('L1 n° {0} · file {1}',j+1,LET[k]):t('L1 n° {0} · entre {1} et {2}',j+1,LET[k],LET[k+1]);}
function isoListe(g){const D=R.D,nb=R.dalle.nb;
  if(g==='ps')return Array.from({length:nb+1},(_,j)=>[String(j),psNo(j)]);
  if(g==='pp')return Array.from({length:D.nx+1},(_,i)=>[String(i),t('KL1 · file {0}',i+1)]);
  if(g==='pot'){const L=[];for(let k=0;k<=D.ny;k++)for(let i=0;i<=D.nx;i++)L.push([`${i}_${k}`,`KZ1 ${LET[k]}${i+1} · ${t(potTyp(i,k))}`]);return L;}
  return Array.from({length:nb},(_,j)=>[String(j),t('Bande {0} · entre L1 n° {1} et n° {2}',j+1,j+1,j+2)]);}
function isoTravees(g){const D=R.D;if(g==='pot')return[];const n=g==='pp'?D.ny:D.nx;
  return[...Array.from({length:n},(_,a)=>[String(a),g==='pp'?`${LET[a]}–${LET[a+1]}`:`${a+1}–${a+2}`]),['all','Toute la longueur']];}
function isoNorm(){const L=isoListe(ISO.g);if(!L.some(x=>x[0]===ISO.n))ISO.n=ISO.g==='pot'&&L.some(x=>x[0]==='1_1')?'1_1':L[Math.min(1,L.length-1)][0];
  if(ISO.g==='pot')ISO.sp='all';else if(!isoTravees(ISO.g).some(x=>x[0]===ISO.sp))ISO.sp='0';}
function isoNom(){const L=isoListe(ISO.g),a=(L.find(x=>x[0]===ISO.n)||[])[1]||'',T=isoTravees(ISO.g),s=T.find(x=>x[0]===ISO.sp);
  return`${t((ISOG.find(x=>x[0]===ISO.g)||[])[1])} · ${a}${s?' · '+(s[0]==='all'?t(s[1]):t(ISO.g==='dalle'?'panneau {0}':'travée {0}',s[1])):''}`;}
/* zone isolée, en m : [x0, x1, y0, y1] */
function isoRg(){const D=R.D,Lx=D.Lx/1000,Ly=D.Ly/1000,s=Ly/D.n_sec,xp=i=>m1X(D,i)/1000,yp=k=>m1Y(D,k)/1000,ys=j=>m1S(D,j)/1000,lxa=i=>m1lx(D,i)/1000,X=xp(D.nx),Y=yp(D.ny),c=D.poteau/1000,{g,n,sp}=ISO,a=sp==='all'?null:+sp;
  if(g==='ps'){const y=ys(+n);return a==null?[-c/2-.1,X+c/2+.1,y-.45,y+.45]:[xp(a)-.7,xp(a+1)+.7,y-.45,y+.45];}
  if(g==='pp'){const x=xp(+n);return a==null?[x-.55,x+.55,-c/2-.1,Y+c/2+.1]:[x-.55,x+.55,yp(a)-.8,yp(a+1)+.8];}
  if(g==='pot'){const[i,k]=String(n).split('_').map(Number);return[xp(i)-.75,xp(i)+.75,yp(k)-.75,yp(k)+.75];}
  const j=+n;return a==null?[-c/2,X+c/2,ys(j)-.3,ys(j+1)+.3]:[xp(a)-.3,xp(a+1)+.3,ys(j)-.3,ys(j+1)+.3];}
const ISOF={k:null,F:null};
function isoF(){const k=JSON.stringify(pose)+geoKey();if(ISOF.k!==k){ISOF.k=k;ISOF.F=ferraillage(R,pose);}return ISOF.F;}
function clipSeg(p,q,rg){let t0=0,t1=1;for(const[ax,lo,hi]of[[0,rg[0],rg[1]],[1,rg[2],rg[3]]]){const d=q[ax]-p[ax];if(Math.abs(d)<1e-12){if(p[ax]<lo||p[ax]>hi)return null;continue;}
  let a=(lo-p[ax])/d,c=(hi-p[ax])/d;if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>=t1)return null;}const L=u=>p.map((v,i)=>v+(q[i]-v)*u);return[L(t0),L(t1)];}
function isoBars(){const F=isoF(),el=isoEl(),rg=isoRg(),B=[],S=[];
  for(const b of F.B){if(b.el!==el)continue;const sg=[];for(let i=0;i<b.p.length-1;i++){const c=clipSeg(b.p[i],b.p[i+1],rg);if(c)sg.push(c);}if(sg.length)B.push({b,sg});}
  for(const s of F.S){if(s.el!==el)continue;const x=s.x/1000,y=s.y/1000;if(x>=rg[0]&&x<=rg[1]&&y>=rg[2]&&y<=rg[3])S.push(s);}
  return{B,S,rg,el};}
/* ---------- 3D : l'élément seul, découpé à la zone choisie ---------- */
function isoMode(){if(!V3.r)return;const el=isoEl(),rg=isoRg(),b=ISO.b;V3.mode='fer';V3.anim=null;if(V3.simGrp){V3.root.remove(V3.simGrp);V3.simGrp=null;}resetGeo();capClear();
  for(const m of V3.mem){const me=m.userData.el===el;m.visible=!(me&&b==='masque');m.material=me?(b==='opaque'?V3.mats.opq:V3.mats.sel):V3.mats.ctx;}
  const key=['iso',el,ISO.sp,JSON.stringify(pose),geoKey()].join('|');
  if(key!==V3.barKey){if(V3.ferGrp)V3.root.remove(V3.ferGrp);const B=buildBars(x=>x.el===el,rg);V3.ferGrp=B.grp;V3.root.add(B.grp);V3.barMesh=B.bm;V3.stMeshes=B.st;V3.barKey=key;V3.ferInfo=B;isoVue(ISO.vw||'iso');}
  V3.ferGrp.visible=true;const X=V3.X,Y=V3.Y,P=THREE.Plane,V=THREE.Vector3;
  V3.r.clippingPlanes=[new P(new V(1,0,0),X/2-rg[0]),new P(new V(-1,0,0),rg[1]-X/2),new P(new V(0,0,-1),Y/2-rg[2]),new P(new V(0,0,1),rg[3]-Y/2)];}
function isoBox(){const D=R.D,rg=isoRg(),g=ISO.g,hd=D.h_dalle/1000,z0=g==='ps'?-D.h_sec/1000:g==='pp'?-D.h_pp/1000:g==='pot'?-hd-D.H:-Math.max(D.h_sec/1000,hd+.25);
  const bx=new THREE.Box3();bx.expandByPoint(T3(rg[0],rg[2],z0));bx.expandByPoint(T3(rg[1],rg[3],.02));return bx;}
function isoVue(k){if(!V3.c||!V3.ctl)return;ISO.vw=k;const g=ISO.g,V=THREE.Vector3,bx=isoBox(),c=bx.getCenter(new V()),sz=bx.getSize(new V()),lx=g==='pot'?true:sz.x>=sz.z;
  const L=lx?new V(1,0,0):new V(0,0,1),N=lx?new V(0,0,1):new V(1,0,0);let dir;
  if(k==='face')dir=N.clone().add(new V(0,.07,0));else if(k==='dessus')dir=new V(0,1,0).add(N.clone().multiplyScalar(.002));else if(k==='dessous')dir=new V(0,-1,0).add(N.clone().multiplyScalar(.002));
  else if(k==='bout')dir=L.clone().add(new V(0,.07,0));else dir=g==='pot'?new V(-.6,.3,.75):N.clone().multiplyScalar(.9).add(L.clone().multiplyScalar(-.38)).add(new V(0,.5,0));
  dir.normalize();const up=new V(0,1,0),right=new V().crossVectors(up,dir);if(right.lengthSq()<1e-6)right.copy(L);right.normalize();const u2=new V().crossVectors(dir,right).normalize();
  const vf=V3.c.fov*Math.PI/360,tv=Math.tan(vf)*.9,th=Math.tan(vf)*V3.c.aspect*.9;let dist=.8;
  for(const a of[-.5,.5])for(const b of[-.5,.5])for(const e of[-.5,.5]){const p=new V(sz.x*a,sz.y*b,sz.z*e),z=p.dot(dir);dist=Math.max(dist,z+Math.abs(p.dot(right))/th,z+Math.abs(p.dot(u2))/tv);}
  V3.ctl.target.copy(c);V3.c.position.copy(c.clone().add(dir.multiplyScalar(dist)));V3.ctl.update();
  document.querySelectorAll('[data-isv]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.isv===k));}
/* ---------- 2D : élévation à l'échelle, hauteurs agrandies si besoin ---------- */
const ISOTOP=new Set(['sup','sup2','mont','dsup','sus']);
function isoSVG(W0){const D=R.D,g=ISO.g,{B,S,rg}=isoBars(),hd=D.h_dalle/1000,hs=D.h_sec/1000,hp=D.h_pp/1000,bs=D.b_sec/1000,bp=D.b_pp/1000,c=D.poteau/1000,Lx=D.Lx/1000,Ly=D.Ly/1000,s=Ly/D.n_sec,xp=i=>m1X(D,i)/1000,yp=k=>m1Y(D,k)/1000,ys=j=>m1S(D,j)/1000,lxa=i=>m1lx(D,i)/1000;
  let U,ua,ub,va,vb=0;
  if(g==='ps'){U=p=>p[0];ua=rg[0];ub=rg[1];va=-hp;}else if(g==='pp'){U=p=>p[1];ua=rg[2];ub=rg[3];va=-hp-.35;}
  else if(g==='pot'){U=p=>p[0];ua=rg[0];ub=rg[1];va=-hd-D.H;}else{U=p=>p[1];ua=rg[2];ub=rg[3];va=-hs;}
  /* dalle : coupe au milieu du panneau ; on garde une barre de chaque lit porteur et les barres de répartition coupées */
  let BB=B;const xc=g==='dalle'?xp(ISO.sp==='all'?0:+ISO.sp)+.5*lxa(ISO.sp==='all'?0:+ISO.sp):null;
  if(g==='dalle'){const best={};const ly=x=>Math.abs(x.b.p[0][0]-x.b.p[x.b.p.length-1][0])<1e-6;
    const t0=xp(ISO.sp==='all'?0:+ISO.sp),t1=t0+lxa(ISO.sp==='all'?0:+ISO.sp),inB=x=>x.b.p[0][0]>=t0&&x.b.p[0][0]<=t1;
    B.forEach(x=>{if(!ly(x)||!inB(x))return;const k=x.b.c+'|'+x.b.k,d=Math.abs(x.b.p[0][0]-xc);if(!best[k]||d<best[k].d-1e-9)best[k]={d,x0:x.b.p[0][0]};});
    BB=B.filter(x=>ly(x)?inB(x)&&best[x.b.c+'|'+x.b.k]&&Math.abs(x.b.p[0][0]-best[x.b.c+'|'+x.b.k].x0)<1e-6:Math.min(x.b.p[0][0],x.b.p[x.b.p.length-1][0])<=xc&&Math.max(x.b.p[0][0],x.b.p[x.b.p.length-1][0])>=xc);}
  let ml=24;const mr=24,aw=Math.max(260,W0-ml-mr),dep=vb-va;let ku,kv;
  if(g==='pot'){kv=340/dep;ku=Math.min(aw/(ub-ua),2.6*kv);}else{ku=Math.max(aw/(ub-ua),38);kv=Math.max(ku,(g==='dalle'?170:150)/dep);}
  if((ub-ua)*ku<aw)ml+=(aw-(ub-ua)*ku)/2;
  /* étiquettes : une par groupe de barres, rangées au-dessus ou au-dessous sans se chevaucher */
  const grp=new Map();for(const x of BB){const k=x.b.lab;let o=grp.get(k);if(!o){o={b:x.b,n:0,u0:1e9,u1:-1e9,len:0,um:0};grp.set(k,o);}o.n++;
    for(const[p,q]of x.sg){const a=U(p),e=U(q),l=Math.abs(e-a);o.u0=Math.min(o.u0,a,e);o.u1=Math.max(o.u1,a,e);if(l>o.len){o.len=l;o.um=(a+e)/2;}}if(!o.len)o.um=(o.u0+o.u1)/2;}
  const zon=[];if(g!=='pot'&&g!=='dalle'){let cur=null;S.slice().sort((a,b)=>U([a.x,a.y])-U([b.x,b.y])).forEach(st=>{const u=U([st.x/1000,st.y/1000]);if(cur&&cur.lab===st.lab&&u-cur.u1<0.45){cur.u1=u;cur.n++;}else{cur={lab:st.lab,u0:u,u1:u,n:1};zon.push(cur);}});}
  const cw=6.4,X=u=>ml+(u-ua)*ku,place=L=>{const rows=[];for(const o of L){const w=o.txt.length*cw+10,x=Math.max(ml,Math.min(ml+(ub-ua)*ku-w,X(o.um)-w/2));let r=0;while((rows[r]||[]).some(([a,b])=>x<b&&x+w>a))r++;(rows[r]=rows[r]||[]).push([x,x+w]);o.x=x+w/2;o.r=r;}return rows.length;};
  const short=b=>String(b.lab).split(' · ')[0]+(b.c==='sup2'?' ('+t('2e lit')+')':b.c==='drep'?' ('+t('répartition')+')':'');
  const top=[],bot=[],etr=[];if(g!=='pot'){for(const o of grp.values()){o.txt=short(o.b);(ISOTOP.has(o.b.c)?top:bot).push(o);}zon.forEach(z=>{z.txt=String(z.lab).split(' · ')[0];z.um=(z.u0+z.u1)/2;z.etr=1;etr.push(z);});}
  top.sort((a,b)=>a.um-b.um);bot.sort((a,b)=>a.um-b.um);etr.sort((a,b)=>a.um-b.um);const nt=place(top),nb=place(bot),ne=place(etr);
  const mt=40+nt*15+10,Yv=v=>mt+(vb-v)*kv,yb=Yv(va),ye=yb+18+nb*15+8,H=Math.round(ye+ne*17+(ne?6:0)+40),W=Math.round(Math.max(W0,ml+mr+(ub-ua)*ku));
  const UL=g==='pp'||g==='dalle'?[-c/2,yp(D.ny)+c/2]:[-c/2,xp(D.nx)+c/2],cu=u=>Math.max(UL[0],Math.max(ua,Math.min(ub,Math.min(UL[1],u))));
  const r=(u0,v0,u1,v1,cl,ex='')=>{u0=cu(u0);u1=cu(u1);return Math.abs(u1-u0)<1e-6?'':`<rect x="${X(Math.min(u0,u1)).toFixed(1)}" y="${Yv(Math.max(v0,v1)).toFixed(1)}" width="${(Math.abs(u1-u0)*ku).toFixed(1)}" height="${(Math.abs(v1-v0)*kv).toFixed(1)}" class="${cl}"${ex}/>`;};
  let o=`<defs><pattern id="ish" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#efe9e3"/><line x1="0" y1="0" x2="0" y2="7" stroke="#b9ada4" stroke-width="1.4"/></pattern></defs>`;
  const ax=[],cuts=[];
  /* béton : l'élément en gris clair, ce qui est coupé hachuré */
  if(g==='ps'){o+=r(ua,-hs,ub,-hd,'ic')+r(ua,-hd,ub,0,'ic');for(let i=0;i<=D.nx;i++){const x=xp(i);if(x+bp/2<ua||x-bp/2>ub)continue;cuts.push([x-bp/2,-hp,x+bp/2,0]);ax.push([x,String(i+1)]);}}
  else if(g==='pp'){o+=r(ua,-hp,ub,-hd,'ic')+r(ua,-hd,ub,0,'ic');for(let j=0;j<=R.dalle.nb;j++){const y=ys(j);if(y+bs/2<ua||y-bs/2>ub)continue;cuts.push([y-bs/2,-hs,y+bs/2,0]);}
    for(let k=0;k<=D.ny;k++){const y=yp(k);if(y+c/2<ua||y-c/2>ub)continue;cuts.push([y-c/2,va,y+c/2,-hp]);ax.push([y,LET[k]]);}}
  else if(g==='pot'){const[i,k]=ISO.n.split('_').map(Number),x=xp(i);o+=r(ua,-hs,ub,-hd,'ic')+r(ua,-hd,ub,0,'ic')+r(x-c/2,va,x+c/2,-hd,'ic');cuts.push([x-bp/2,-hp,x+bp/2,0]);ax.push([x,String(i+1)]);
    o+=`<line x1="${X(ua)}" x2="${X(ub)}" y1="${yb}" y2="${yb}" class="igr"/>`;}
  else{o+=r(ua,-hd,ub,0,'ic');for(const j of[+ISO.n,+ISO.n+1]){const y=ys(j);cuts.push([y-bs/2,-hs,y+bs/2,-hd]);if(j%D.n_sec===0)ax.push([y,LET[j/D.n_sec]]);}}
  o+=cuts.map(([a,b,e,d])=>r(Math.max(a,ua),b,Math.min(e,ub),d,'ih2')).join('');
  /* axes et cotes */
  o+=ax.map(([u,l])=>`<line x1="${X(u)}" x2="${X(u)}" y1="30" y2="${yb+10}" class="iax"/><circle cx="${X(u)}" cy="17" r="11" class="ibu"/><text x="${X(u)}" y="21" class="ibt">${esc(l)}</text>`).join('');
  const yd=H-22,dims=[];if(g==='ps'||g==='pp'||g==='pot'){for(let q=0;q<=(g==='pp'?D.ny:D.nx);q++)dims.push(g==='pp'?yp(q):xp(q));}else dims.push(ys(+ISO.n),ys(+ISO.n+1));
  const dv=dims.filter(u=>u>=ua-1e-6&&u<=ub+1e-6);for(let q=0;q<dv.length-1;q++){const a=X(dv[q]),b=X(dv[q+1]);o+=`<line x1="${a}" x2="${b}" y1="${yd}" y2="${yd}" class="idm"/><line x1="${a}" x2="${a}" y1="${yd-5}" y2="${yd+5}" class="idm"/><line x1="${b}" x2="${b}" y1="${yd-5}" y2="${yd+5}" class="idm"/><text x="${(a+b)/2}" y="${yd-5}" class="idt">${f(Math.round((dv[q+1]-dv[q])*1000),0)}</text>`;}
  if(g==='pot'){const xa=X(ub)+0;o+=`<text x="${X(ua)+4}" y="${yb-6}" class="idt" style="text-anchor:start">${t('plancher bas')}</text><text x="${X(ua)+4}" y="${Yv(0)-6}" class="idt" style="text-anchor:start">${t('niveau fini')} · H = ${f(D.H*1000,0)} mm</text>`;}
  /* étriers et cadres */
  if(g==='ps'||g==='pp'){const h=g==='ps'?hs:hp;o+=`<g class="ist"><title>${esc(t('Étriers et cadres'))}</title>${S.map(st=>{const u=X(U([st.x/1000,st.y/1000]));return`<line x1="${u.toFixed(1)}" x2="${u.toFixed(1)}" y1="${Yv(-.025)}" y2="${Yv(-h+.025)}"/>`;}).join('')}</g>`;}
  else if(g==='pot'){const[i]=ISO.n.split('_').map(Number),x=xp(i),w=(c-.05)/2;o+=`<g class="ist"><title>${esc(S[0]?S[0].lab:t('Cadres'))}</title>${S.map(st=>`<line x1="${X(x-w)}" x2="${X(x+w)}" y1="${Yv(st.z/1000).toFixed(1)}" y2="${Yv(st.z/1000).toFixed(1)}"/>`).join('')}</g>`;}
  /* barres */
  for(const x of BB){const cl=COUL2[x.b.c]||'#333',sw=x.b.c==='drep'||x.b.c==='peau'?1.4:2.2;let p='';
    for(const[a,b]of x.sg){const u0=U(a),u1=U(b);if(Math.abs(u1-u0)<1e-7&&Math.abs(b[2]-a[2])<1e-7){p+=`<circle cx="${X(u0).toFixed(1)}" cy="${Yv(a[2]).toFixed(1)}" r="2.6" fill="${cl}"/>`;continue;}
      p+=`<line x1="${X(u0).toFixed(1)}" y1="${Yv(a[2]).toFixed(1)}" x2="${X(u1).toFixed(1)}" y2="${Yv(b[2]).toFixed(1)}" stroke="${cl}" stroke-width="${sw}"/>`;}
    o+=`<g class="isb"><title>${esc(tx(x.b.lab))} · Φ${x.b.d}</title>${p}</g>`;}
  /* étiquettes */
  const vAt=(q,u)=>{let best=null;for(const x of BB){if(x.b.lab!==q.b.lab)continue;for(const[a,b]of x.sg){const u0=U(a),u1=U(b);if(u>=Math.min(u0,u1)-1e-6&&u<=Math.max(u0,u1)+1e-6&&Math.abs(u1-u0)>1e-6){const v=a[2]+(b[2]-a[2])*(u-u0)/(u1-u0);if(best==null||(ISOTOP.has(q.b.c)?v>best:v<best))best=v;}}}return best;};
  const lab=(L,y0,dy,up)=>L.map(q=>{const y=y0+dy*q.r,cl=COUL2[q.b.c]||'#333',xl=Math.max(X(q.u0),Math.min(X(q.u1),q.x)),v=vAt(q,ua+(xl-ml)/ku);
    const ld=v==null?'':`<line x1="${xl.toFixed(1)}" x2="${xl.toFixed(1)}" y1="${up?y+3:y-11}" y2="${Yv(v).toFixed(1)}" stroke="${cl}" class="ild"/>`;
    return`${ld}<text x="${q.x.toFixed(1)}" y="${y}" class="ilb" fill="${cl}"><title>${esc(tx(q.b.lab))}</title>${esc(q.txt)}</text>`;}).join('');
  o+=lab(top,mt-10-(nt-1)*15,15,true);o+=lab(bot,yb+16,15,false);
  o+=etr.map(z=>{const y=ye+z.r*17,a=X(z.u0),b=X(z.u1);return`<g class="iez"><title>${esc(tx(z.lab))} · ${z.n}</title><line x1="${a}" x2="${b}" y1="${y-4}" y2="${y-4}"/><line x1="${a}" x2="${a}" y1="${y-8}" y2="${y}"/><line x1="${b}" x2="${b}" y1="${y-8}" y2="${y}"/><text x="${z.x.toFixed(1)}" y="${y+9}" class="ilb" fill="${COUL2.etr}">${esc(z.txt)}</text></g>`;}).join('');
  if(g==='pot'){const[i]=ISO.n.split('_').map(Number),x=xp(i),gs=[...grp.values()];let yy=Yv(va+D.H*.55);
    gs.forEach(q=>{o+=`<text x="${X(x+c/2)+10}" y="${yy}" class="ilb" style="text-anchor:start" fill="${COUL2[q.b.c]}"><title>${esc(tx(q.b.lab))}</title>${esc(short(q.b))}</text>`;yy+=15;});
    if(S[0])o+=`<text x="${X(x-c/2)-10}" y="${Yv(va+D.H*.55)}" class="ilb" style="text-anchor:end" fill="${COUL2.etr}"><title>${esc(tx(S[0].lab))}</title>${esc(String(S[0].lab).split(' · ')[0])}</text>`;}
  return{svg:`<svg class="isvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(t('Élévation de l’élément isolé'))}">${o}</svg>`,ex:kv/ku,W,H};}
function iso2HTML(){const v=$('#view .iso2');const W=v?v.clientWidth-4:760;let s;try{s=isoSVG(W);}catch(e){return`<p class="mut" style="padding:12px">${esc(t('Le dessin n’a pas pu être préparé'))} : ${esc(e.message)}</p>`;}
  const ex=s.ex>1.05?t('hauteurs × {0} pour la lisibilité',f(s.ex,1)):s.ex<.95?t('largeurs × {0} pour la lisibilité',f(1/s.ex,1)):t('à l’échelle');
  return`<p class="icap"><b>${t(ISO.g==='dalle'?'Coupe 2D':'Élévation 2D')}</b> · ${esc(isoNom())} · ${esc(ex)}</p>${s.svg}`;}
function renderIso(){const v=$('#view');v.className='view isov';if(effW()<=860&&!FULL)v.style.height='auto';isoNorm();
  v.innerHTML=`<div class="iso3"><div class="ov tl"><div class="chip" id="hov"></div></div><div class="ov bl">${col9('<div class="leg3" id="leg3"></div>')}</div></div><div class="iso2"></div>`;
  const sl=v.querySelector('.iso3');if(ensure3D()){attach3D(sl);if(V3.geoKey!==geoKey())buildStructure();const w=sl.clientWidth,h=sl.clientHeight;if(w&&h){V3.r.setSize(w,h);V3.c.aspect=w/h;V3.c.updateProjectionMatrix();}V3.barKey=null;isoMode();isoLeg();}
  else sl.innerHTML+=`<p style="color:#fff;padding:60px 20px">${t('La vue 3D n’a pas pu démarrer sur cet appareil.')}</p>`;
  v.querySelector('.iso2').innerHTML=iso2HTML();}
function isoLeg(){const lg=$('#leg3');if(!lg||!V3.ferInfo)return;const cnt={};V3.ferInfo.segs.forEach(s=>cnt[s[2].c]=1);const ne=V3.ferInfo.st.reduce((a,m)=>a+m.count,0);
  lg.innerHTML=Object.keys(COUL).filter(k=>cnt[k]||(k==='etr'&&ne)).map(k=>`<span><i style="background:${COUL[k]}"></i>${t(NOMC[k])}</span>`).join('');}
function isoRefresh(){if(VIEW!=='iso')return;isoNorm();const v=$('#view');if(V3.r&&V3.slot&&V3.slot.isConnected){isoMode();isoLeg();}else{renderIso();renderInsp();return;}const d=v.querySelector('.iso2');if(d)d.innerHTML=iso2HTML();renderInsp();}
function inspIso(){isoNorm();const{g,n,sp,b}=ISO,I0=isoBars(),G=new Map();
  for(const x of I0.B){const k=x.b.lab;const o=G.get(k)||{b:x.b,n:0};o.n++;G.set(k,o);}
  const ze=new Map();I0.S.forEach(s=>ze.set(s.lab,(ze.get(s.lab)||0)+1));
  const ks=[...new Set(I0.B.map(x=>x.b.k).concat(I0.S.map(s=>s.k)))].filter(k=>EV[k]&&['dalle','flex','pot'].includes(EV[k].c.type));
  const cps=ks.slice(0,6).map(k=>{let s='';try{s=coupeSVG(300,k,250,true);}catch(e){return'';}const c=EV[k].c;return`<figure class="iscf"><figcaption>${esc(nomK(c))}<span>${esc(pose[k]||'—')}</span></figcaption><svg viewBox="0 0 300 250" width="100%">${s}</svg></figure>`;}).join('');
  const T=isoTravees(g);
  return`<div class="ih"><div><h1>${esc(isoNom())}</h1><p class="sub">${t('Un seul élément avec toutes ses barres : en 3D en haut, en 2D en bas.')}</p></div></div>
  <h3>${t('Armatures de cet élément')}</h3><ul class="isleg">${[...G.values()].map(o=>`<li><i style="background:${COUL2[o.b.c]||'#333'}"></i><span><b>${esc(String(o.b.lab).split(' · ')[0])}</b> ${esc(tx(String(o.b.lab).split(' · ').slice(1).join(' · ')))}</span></li>`).join('')}
   ${[...ze.entries()].map(([l,q])=>`<li><i style="background:${COUL2.etr}"></i><span><b>${esc(String(l).split(' · ')[0])}</b> ${esc(tx(String(l).split(' · ').slice(1).join(' · ')))} · ${q} ${t('dans la zone')}</span></li>`).join('')}</ul>
  ${cps?`<h3>${t('Coupes de ses sections')}</h3><div class="iscp">${cps}</div>`:''}
  <div class="acts c6"><button class="go" data-isgo="1">${t('Voir son calcul')}</button><button data-m1z="tout">← ${t('Revenir à tout le plancher')}</button></div>`;}
function isoDe(g,n){ISO.g=g;ISO.n=g==='dalle'?'1':String(n==null?'':n);ISO.sp=g==='pot'?'all':'0';ISO.vw='iso';isoNorm();goStep('iso');}
function isoClick(e){const q=e.target.closest('[data-isg],[data-isb],[data-isv],[data-isgo]');if(!q)return false;
  if(q.dataset.isg){if(ISO.g!==q.dataset.isg){ISO.g=q.dataset.isg;ISO.n='';ISO.sp='0';ISO.vw='iso';V3.barKey=null;isoRefresh();}return true;}
  if(q.dataset.isb){ISO.b=q.dataset.isb;isoMode();renderInsp();return true;}
  if(q.dataset.isv){isoVue(q.dataset.isv);return true;}
  if(q.dataset.isgo){goStep(ISO.g);return true;}return false;}
document.addEventListener('change',e=>{const d=e.target&&e.target.dataset;if(!d||STEP!=='iso')return;
  if('isn' in d){ISO.n=e.target.value;ISO.vw='iso';isoRefresh();}else if('iss' in d){ISO.sp=e.target.value;ISO.vw='iso';isoRefresh();}});
