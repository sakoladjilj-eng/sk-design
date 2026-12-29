/* ================= Modèle 2 : outils 3D du Modèle 1 (vues, élément, béton, calques, coupes, recentrer, survol) et élément isolé ================= */
const M2T={aff:'fer',z:'tout',b3:'moitie',lay:['long','etr','pot','dalle'],pan:null};
const M2I={g:'kl',n:'f:y1',sp:'all',b3:'transparent',vw:'iso'};
const M2LAY=[['long','Barres des poutres'],['etr','Étriers et cadres'],['pot','Barres des poteaux'],['dalle','Aciers de la dalle']];
/* l’élément ou le groupe montré : tout, g:KLn, kz, lb, e:<élément> */
function m2Zcur(){return M2.tab==='iso'?'e:'+M2I.n:M2T.z;}
function m2InZ(el){const z=m2Zcur();if(z==='tout')return true;const d=M2.R.det;
  if(z.startsWith('g:')){if(!el.startsWith('f:'))return false;const f=d.files.find(x=>`f:${x.id}`===el);return!!f&&f.nom===z.slice(2);}
  if(z==='tr')return el.startsWith('t:');if(z==='kz')return el.startsWith('c:');if(z==='lb')return el.startsWith('p:')||el.startsWith('s:');
  const e=z.slice(2);if(el===e)return true;
  if(e.startsWith('p:')&&el.startsWith('s:')){const[i,j]=e.slice(2).split('_').map(Number),[,dir,a,b]=el.split(':'),ai=+a,aj=+b;return dir==='x'?aj===j&&(ai===i||ai===i+1):ai===i&&(aj===j||aj===j+1);}
  return false;}
/* couleurs et transparence du béton, barres, coupes, cadrage */
const M2MC={};
function m2MatC(c,op){const k=c+'|'+op;if(!M2MC[k])M2MC[k]=new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:0,transparent:op<1,opacity:op,side:THREE.DoubleSide,depthWrite:op>=1});return M2MC[k];}
function m2Apply3D(fit){if(!V3.mem||M2V.bmode==='eff'||M2V.bmode==='def')return;const iso=M2.tab==='iso',aff=iso?'fer':M2T.aff,b3=iso?M2I.b3:M2T.b3,cm={angle:'#5f8694',rive:'#7e9fab','intérieur':'#9bb4bd'},z=m2Zcur(),bx=new THREE.Box3();demiSet(!iso&&aff==='fer'&&demiOn(b3,z==='tout'));
  for(const m of V3.mem){const u=m.userData,on=m2InZ(u.el),base=u.k==='lb'?cm[u.p.typ]:u.k==='kl'||u.k==='tr'?'#5f7f8c':'#6d7882';
    if(!on){m.visible=!iso;m.material=m2MatC('#9aa4ad',0.05);continue;}
    if(z!=='tout'||fit){if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();bx.union(m.geometry.boundingBox.clone().translate(m.position));}
    m.visible=b3!=='masque';m.material=aff==='beton'?m2MatC(base,b3==='opaque'?1:0.35):m2MatC(b3==='opaque'?'#b9b4ad':'#b8c2cc',b3==='opaque'?1:0.14);if(V3.demi)m.material=demiMat(u.k);}
  m2FerMesh();demiBtn();
  if(iso){m2IsoClip();if(fit)m2IsoVue(M2I.vw||'iso');}else{if(V3.r)V3.r.clippingPlanes=[];if(typeof setCut==='function')setCut();if(fit){if(z==='tout')m2Cam();else m2Fit(bx);}}
  const ph=$('#phase');if(ph&&M2.tab==='3d')ph.textContent=V3.demi?'':aff==='fer'?t('{0} barres affichées',M2V.nbars||0):t('Couleurs : panneaux d’angle, de rive et intérieurs');}
function m2Fit(bx){if(!V3.c||bx.isEmpty())return;const c=bx.getCenter(new THREE.Vector3()),sz=bx.getSize(new THREE.Vector3()),r=Math.max(sz.x,sz.y,sz.z,1)/2,dir=V3.c.position.clone().sub(V3.ctl.target).normalize();
  const d=r/(Math.tan(V3.c.fov*Math.PI/360)*Math.min(1,V3.c.aspect||1))*1.35;V3.ctl.target.copy(c);V3.c.position.copy(c.clone().addScaledVector(dir,d));V3.ctl.update();}
/* ---------- panneau d’outils, comme au Modèle 1 ---------- */
function m2ZList(){const d=M2.R.det,L=[['tout',t('Plancher entier')]];for(const g of d.KL)L.push(['g:'+g.nom,t('Toutes les poutres {0}',g.nom)]);L.push(['kz',t('Tous les poteaux')],['lb',t('Toutes les dalles')]);if((M2.R.TR||[]).length)L.push(['tr',t('Trémies')]);return L;}
function m2OneList(){const d=M2.R.det,L=[];for(const f of d.files)L.push([`e:f:${f.id}`,t('{0} · file {1}',f.nom,f.axe)]);for(const q of d.P)L.push([`e:c:${q.i}_${q.j}`,`${q.nom} · ${q.pos}`]);for(const l of d.LB)L.push([`e:p:${l.p.i}_${l.p.j}`,`${l.nom} · ${l.pos}`]);return L;}
const segM2c=(a,cur,L,raw)=>`<div class="seg col">${L.map(([k,l])=>`<button data-${a}="${esc(k)}" aria-pressed="${String(cur)===String(k)}">${esc(raw?l:t(l))}</button>`).join('')}</div>`;
function m2ToolsHTML(){const one=m2OneList(),z=M2T.z;
  return`<h4>${t('Affichage')}</h4>${segM2c('m2aff',M2T.aff,[['fer','Cages d’armatures'],['beton','Bâti en béton']])}
  <h4>${t('Élément')}</h4>${segM2c('m2zo',z.startsWith('e:')?'':z,m2ZList(),true)}
  <label class="isl"><span>${t('Un seul élément')}</span><select data-m2one aria-label="${esc(t('Un seul élément'))}"><option value="">—</option>${one.map(([k,l])=>`<option value="${esc(k)}"${k===z?' selected':''}>${esc(l)}</option>`).join('')}</select></label>
  <h4>${t('Vue')}</h4>${segM2c('vw',VW,VUES.map(([k,l])=>[k,l]))}
  <h4>${t('Béton')}</h4>${segM2c('m2b3',bet10(M2T.b3,M2T.z==='tout'),BET10(M2T.z==='tout'&&M2T.aff==='fer'))}
  ${M2T.aff==='fer'?`<h4>${t('Calques')}</h4><div class="chk">${M2LAY.map(([k,l])=>`<label><input type="checkbox" data-m2ly="${k}"${M2T.lay.includes(k)?' checked':''}>${t(l)}</label>`).join('')}</div>`:''}
  <h4>${t('Coupe en long (le long de x)')} <b id="vCut">${CUT>=100?t('aucune coupe'):CUT+' %'}</b></h4><input type="range" min="0" max="100" value="${CUT}" data-m2rg="cut" aria-label="${esc(t('Coupe en long (le long de x)'))}">
  <h4>${t('Coupe en travers (le long de y)')} <b id="vCutY">${CUTY>=100?t('aucune coupe'):CUTY+' %'}</b></h4><input type="range" min="0" max="100" value="${CUTY}" data-m2rg="cuty" aria-label="${esc(t('Coupe en travers (le long de y)'))}">
  <button class="tbtn wide" data-m2tool="reset">${t('Recentrer')}</button>`;}
function m2Bar3D(){return`<div class="ov tl"><div class="chip" id="phase"></div><div class="chip" id="hov"></div></div>`;}
/* clic et changement dans les outils ; renvoie true si traité */
function m2ToolClick(b){const d=b.dataset;
  if(d.vw){if(M2.tab==='iso')m2IsoVue(d.vw);else setVue(d.vw);document.querySelectorAll('[data-vw]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.vw===d.vw));return true;}
  if(d.m2aff){M2T.aff=d.m2aff;M2T.b3=d.m2aff==='beton'?'opaque':'moitie';m2Render();return true;}
  if(d.m2zo!=null){M2T.z=d.m2zo;if(M2.tab!=='3d'){M2.tab='3d';m2Render();m2Save();return true;}m2Apply3D(true);m2ToolsRefresh();return true;}
  if(d.m2b3){if(M2.tab==='iso')M2I.b3=d.m2b3;else M2T.b3=d.m2b3;if(d.m2b3==='moitie')CUT=CUTY=100;m2Apply3D(d.m2b3==='moitie');m2ToolsRefresh();return true;}
  return false;}
function m2ToolsRefresh(){const i=$('#insp');if(i&&(M2.tab==='3d'||M2.tab==='iso')){const y=i.scrollTop;m2Insp();i.scrollTop=y;}tb3Render();document.querySelectorAll('[data-vw]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.vw===VW));}
function m2ToolChange(e){const el=e.target;
  if(el.matches('[data-m2one]')){M2T.z=el.value||'tout';m2Apply3D(true);m2ToolsRefresh();return true;}
  if(el.matches('[data-m2ly]')){const k=el.dataset.m2ly;M2T.lay=el.checked?[...new Set([...M2T.lay,k])]:M2T.lay.filter(x=>x!==k);m2Apply3D(false);return true;}
  if(el.matches('[data-m2is]')){M2I.n=el.value;M2I.sp='all';M2I.vw='iso';m2Render();return true;}
  if(el.matches('[data-m2isp]')){M2I.sp=el.value;M2I.vw='iso';m2Render();return true;}
  return false;}
function m2CutIn(r,v){if(r==='cut'){CUT=v;document.querySelectorAll('#vCut').forEach(x=>x.textContent=v>=100?t('aucune coupe'):v+' %');}else{CUTY=v;document.querySelectorAll('#vCutY').forEach(x=>x.textContent=v>=100?t('aucune coupe'):v+' %');}if(typeof setCut==='function')setCut();}
/* ---------- survol et clic dans la vue 3D ---------- */
function m2ElNom(u){const d=M2.R.det;if(u.k==='lb'){const l=d.LB.find(x=>x.p===u.p);return l?`${l.nom} · ${t('panneau')} ${l.pos}`:'';}
  if(u.k==='kl'){const f=d.files.find(x=>x.p===u.p);return f?`${f.nom} · ${t('file {0}',f.axe)} · ${f.b} × ${f.h}`:'';}
  const q=d.P.find(x=>x.i===u.q.i&&x.j===u.q.j);return q?`${q.nom} · ${t('poteau')} ${q.pos} · N = ${f(q.N,0)} kN · ${q.prop}`:'';}
function m2Pick(e,click){const o=document.getElementById('hov');if(!V3.mem)return;const hs=V3.ray.intersectObjects(V3.mem.filter(m=>m.visible),false);const h=hs.find(x=>x.object.userData&&x.object.userData.k);
  if(o)o.textContent=h?m2ElNom(h.object.userData):'';
  if(click&&h&&M2.tab==='3d'){M2T.z='e:'+h.object.userData.el;m2Apply3D(true);m2ToolsRefresh();}}
/* ---------- élément isolé : 3D en haut, 2D en bas ---------- */
const M2ISG=[['kl','Poutre KL'],['kz','Poteau KZ'],['lb','Panneau LB']];
function m2IsoListe(g){const d=M2.R.det;if(g==='kl')return d.files.map(f=>[`f:${f.id}`,t('{0} · file {1}',f.nom,f.axe)]);if(g==='kz')return d.P.map(q=>[`c:${q.i}_${q.j}`,`${q.nom} · ${q.pos} · ${t({coin:'angle',rive:'rive','intérieur':'intérieur'}[q.t])}`]);return d.LB.map(l=>[`p:${l.p.i}_${l.p.j}`,`${l.nom} · ${l.pos}`]);}
function m2IsoNorm(){const L=m2IsoListe(M2I.g);if(!L.some(x=>x[0]===M2I.n))M2I.n=(L[Math.min(1,L.length-1)]||L[0])[0];}
function m2IsoObj(){const d=M2.R.det,n=M2I.n;if(n.startsWith('f:'))return{g:'kl',f:d.files.find(x=>`f:${x.id}`===n)};if(n.startsWith('c:'))return{g:'kz',q:d.P.find(x=>`c:${x.i}_${x.j}`===n)};return{g:'lb',l:d.LB.find(x=>`p:${x.p.i}_${x.p.j}`===n)};}
function m2IsoRg(){const D=M2.R.D,XX=D.X.map(v=>v/1000),YY=D.Y.map(v=>v/1000),X=XX[D.nx],Y=YY[D.ny],c=D.poteau/1000,o=m2IsoObj(),a=M2I.sp==='all'?null:+M2I.sp;
  if(o.g==='kl'){const f=o.f,X0=f.p.X0;if(f.dir==='x'){const y=YY[f.k];return a==null?[X0[0]-c/2-.1,X0[f.n]+c/2+.1,y-.5,y+.5]:[X0[a]-.7,X0[a+1]+.7,y-.5,y+.5];}const x=XX[f.k];return a==null?[x-.5,x+.5,X0[0]-c/2-.1,X0[f.n]+c/2+.1]:[x-.5,x+.5,X0[a]-.7,X0[a+1]+.7];}
  if(o.g==='kz'){const x=o.q.x/1000,y=o.q.y/1000;return[x-.75,x+.75,y-.75,y+.75];}const p=o.l.p;return[XX[p.i]-.35,XX[p.i+1]+.35,YY[p.j]-.35,YY[p.j+1]+.35];}
function m2IsoClip(){if(!V3.r)return;const rg=m2IsoRg(),X=V3.X,Y=V3.Y,P=THREE.Plane,V=THREE.Vector3;V3.r.clippingPlanes=[new P(new V(1,0,0),X/2-rg[0]),new P(new V(-1,0,0),rg[1]-X/2),new P(new V(0,0,-1),Y/2-rg[2]),new P(new V(0,0,1),rg[3]-Y/2)];}
function m2IsoVue(k){if(!V3.c||!V3.ctl)return;M2I.vw=k;VW=k;const D=M2.R.D,rg=m2IsoRg(),o=m2IsoObj(),hd=D.h_dalle/1000,z0=o.g==='kz'?-D.H:o.g==='kl'?-o.f.h/1000:-Math.max(D.h_x,D.h_y)/1000,Vv=THREE.Vector3;
  const bx=new THREE.Box3();bx.expandByPoint(T3(rg[0],rg[2],z0));bx.expandByPoint(T3(rg[1],rg[3],.02));const c=bx.getCenter(new Vv()),sz=bx.getSize(new Vv()),lx=o.g==='kz'?true:sz.x>=sz.z;
  const L=lx?new Vv(1,0,0):new Vv(0,0,1),N=lx?new Vv(0,0,1):new Vv(1,0,0);let dir;
  if(k==='face')dir=N.clone().add(new Vv(0,.07,0));else if(k==='dessus')dir=new Vv(0,1,0).add(N.clone().multiplyScalar(.002));else if(k==='dessous')dir=new Vv(0,-1,0).add(N.clone().multiplyScalar(.002));
  else if(k==='bout'||k==='cote')dir=L.clone().add(new Vv(0,.07,0));else dir=o.g==='kz'?new Vv(-.6,.3,.75):N.clone().multiplyScalar(.9).add(L.clone().multiplyScalar(-.38)).add(new Vv(0,.5,0));
  dir.normalize();const up=new Vv(0,1,0),right=new Vv().crossVectors(up,dir);if(right.lengthSq()<1e-6)right.copy(L);right.normalize();const u2=new Vv().crossVectors(dir,right).normalize();
  const vf=V3.c.fov*Math.PI/360,tv=Math.tan(vf)*.9,th=Math.tan(vf)*V3.c.aspect*.9;let dist=.8;
  for(const a of[-.5,.5])for(const b of[-.5,.5])for(const e of[-.5,.5]){const p=new Vv(sz.x*a,sz.y*b,sz.z*e),zz=p.dot(dir);dist=Math.max(dist,zz+Math.abs(p.dot(right))/th,zz+Math.abs(p.dot(u2))/tv);}
  V3.ctl.target.copy(c);V3.c.position.copy(c.clone().add(dir.multiplyScalar(dist)));V3.ctl.update();document.querySelectorAll('[data-vw]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vw===k));}
/* panneau seul, vu en plan, avec ses barres */
function m2LBsvg(l){const D=M2.R.D,p=l.p,LX=p.a,LY=p.b,W=420,H=Math.round(W*LY/LX*0.9),m=40,sx=(W-2*m)/LX,sy=(H-2*m)/LY,B0='#1f5fa8',R0='#c0392b',T=(x,y,s,c,r)=>`<text x="${x}" y="${y}" font-size="10.5" text-anchor="middle" fill="${c}" paint-order="stroke" stroke="#fff" stroke-width="3"${r?` transform="rotate(-90 ${x} ${y})"`:''}>${s}</text>`;
  let o=`<rect x="${m}" y="${m}" width="${W-2*m}" height="${H-2*m}" fill="#f7f4ec" stroke="#55606b" stroke-width="5"/>`;
  const bx=lirePas(l.bx.prop),by=lirePas(l.by.prop);if(bx)for(let y=0.6*bx.s;y<LY;y+=bx.s*3)o+=`<path d="M${m+6},${H-m-y*sy}H${W-m-6}" stroke="${B0}" stroke-width="1" opacity=".55"/>`;
  if(by)for(let x=0.6*by.s;x<LX;x+=by.s*3)o+=`<path d="M${m+x*sx},${m+6}V${H-m-6}" stroke="#2f8ad8" stroke-width="1" opacity=".55"/>`;
  o+=T(W/2,H-m-LY*sy*0.25,`${t('en x')} : ${l.bx.prop}`,B0)+T(m+LX*sx*0.25,H/2,`${t('en y')} : ${l.by.prop}`,'#2f8ad8',true);
  const e=Math.min(LX,LY)/4,bd=l.bords;
  if(bd.g)o+=`<path d="M${m},${m+20}V${H-m-20}" stroke="${R0}" stroke-width="3"/>`+T(m+16,H/2,bd.g.fe.prop,R0,true);
  if(bd.d)o+=`<path d="M${W-m},${m+20}V${H-m-20}" stroke="${R0}" stroke-width="3"/>`+T(W-m-10,H/2,bd.d.fe.prop,R0,true);
  if(bd.b)o+=`<path d="M${m+20},${H-m}H${W-m-20}" stroke="${R0}" stroke-width="3"/>`+T(W/2,H-m-8,bd.b.fe.prop,R0);
  if(bd.h)o+=`<path d="M${m+20},${m}H${W-m-20}" stroke="${R0}" stroke-width="3"/>`+T(W/2,m+16,bd.h.fe.prop,R0);
  o+=T(W/2,m-12,`${l.nom} · ${l.pos} · h = ${D.h_dalle}`,'#222');
  return`<svg class="m2el" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(l.nom)}">${o}</svg><p class="mut stx"><span style="color:${B0}">■</span> ${t('barres inférieures')} · <span style="color:${R0}">■</span> ${t('chapeaux sur les bords (appuis), propres à chaque appui')}</p>`;}
function m2Iso2D(){const o=m2IsoObj();if(o.g==='kl')return`<p class="icap"><b>${t('Élévation 2D')}</b> · ${esc(o.f.nom)} · ${esc(t('file {0}',o.f.axe))}</p>`+m2KLsvg({f:o.f,nom:o.f.nom});
  if(o.g==='kz'){const g=M2.R.det.KZ.find(x=>x.nom===o.q.nom);return`<p class="icap"><b>${t('Coupe 2D')}</b> · ${esc(o.q.nom)} · ${esc(o.q.pos)}</p><div class="m2kzw">${m2KZsvg(g)}<p class="mut stx">${esc(t('{0} × {0} mm · {1} · N = {2} kN · Nu = {3} kN',M2.R.D.poteau,o.q.prop,f(o.q.N,0),f(o.q.Nu,0)))}</p></div>`;}
  return`<p class="icap"><b>${t('Plan 2D')}</b> · ${esc(o.l.nom)} · ${esc(o.l.pos)}</p>`+m2LBsvg(o.l);}
function m2ArmHTML(o){let arm='';
  if(o.g==='kl'){const fl=o.f,ax=i=>fl.dir==='x'?String(i+fl.t0+1):m2Lt(i+fl.t0);arm=`<ul class="isleg">${fl.tr.map(tr=>`<li><i style="background:${COUL.inf}"></i><span><b>${tx(tr.prop)}</b> ${esc(t('barres inférieures, travée {0}',`${ax(tr.t)}–${ax(tr.t+1)}`))}</span></li><li><i style="background:${COUL.etr}"></i><span><b>${m2EtrLab(tr.sh)}</b> ${esc(t('étriers, travée {0}',`${ax(tr.t)}–${ax(tr.t+1)}`))}${tr.sh.z?' · '+esc(t('serrés sur {0} mm depuis chaque appui',f(tr.sh.z.xc,0))):''}</span></li>`).join('')}${fl.ap.map(a=>`<li><i style="background:${COUL.sup}"></i><span><b>${tx(a.prop)}</b> ${esc(t('chapeaux, appui {0}',ax(a.s)))}</span></li>`).join('')}<li><i style="background:${COUL.mont}"></i><span><b>2Φ12</b> ${esc(t('de montage, filantes'))}</span></li>${lp16(fl)}</ul>`;}
  else if(o.g==='kz')arm=`<ul class="isleg"><li><i style="background:${COUL.pot}"></i><span><b>${o.q.prop}</b> ${esc(t('barres longitudinales'))} · N = ${f(o.q.N,0)} kN</span></li></ul>`;
  else{const l=o.l,bd=l.bords,E=[['g','bord gauche'],['d','bord droit'],['b','bord bas'],['h','bord haut']];arm=`<ul class="isleg"><li><i style="background:${COUL.dinf}"></i><span><b>${l.bx.prop}</b> ${esc(t('barres inférieures en x'))}</span></li><li><i style="background:${COUL.drep}"></i><span><b>${l.by.prop}</b> ${esc(t('barres inférieures en y'))}</span></li>${E.filter(([k])=>bd[k]).map(([k,n])=>`<li><i style="background:${COUL.dsup}"></i><span><b>${bd[k].fe.prop}</b> ${esc(t('chapeaux, {0}',t(n)))}</span></li>`).join('')}</ul>`;}
  return arm;}
