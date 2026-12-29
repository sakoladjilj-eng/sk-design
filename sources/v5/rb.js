/* ================= 4.5 : inspecteur d'objet, tableau des résultats, diagrammes lisibles au survol ================= */
/* ---------- 1. inspecteur d'objet ---------- */
let INS=null;
const potTyp=(i,k)=>{const D=R.D,bx=i===0||i===D.nx,by=k===0||k===D.ny;return bx&&by?'Poteau d’angle':bx||by?'Poteau de rive':'Poteau intérieur';};
function insNom(g,n){const D=R.D,ns=D.n_sec;
  if(g==='pot'){const[i,k]=String(n).split('_').map(Number);return t('Poteau KZ1 {0}',`${LET[k]}${i+1}`);}
  if(g==='pp')return t('Poutre principale KL1, file {0}',+n+1);
  if(g==='ps'){const j=+n,k=Math.floor(j/ns);return j%ns===0?t('Poutre secondaire L1, file {0}',LET[k]):t('Poutre secondaire L1, entre {0} et {1}',LET[k],LET[k+1]);}
  return t('Dalle LB1');}
function insOpen(g,n){if(g==='projet')return;if(n==null)n=g==='pot'?REP.pot.join('_'):g==='ps'?REP.ps:g==='pp'?REP.pp:'';INS={g,n:String(n)};insRender();}
function insClose(){INS=null;insRender();}
function insRender(){const st=document.querySelector('.stage');if(!st)return;let c=$('#insc');
  if(!c){c=document.createElement('div');c.id='insc';c.className='insc';c.setAttribute('role','dialog');st.appendChild(c);c.addEventListener('click',insClick);}
  const on=!!INS&&(VIEW==='plan'||VIEW==='3d')&&!HOMEV&&FULL;c.hidden=!on;if(on)c.innerHTML=insHTML();if(V3&&V3.mode==='bati')batiMats();}
function insHTML(){const{g,n}=INS,D=R.D,CP=R.chg,L=checksOf(g),ko=L.filter(c=>!EV[c.k].v.ok).length,m=umax(L);
  const kv=(l,v,u)=>`<div><span>${esc(l)}</span><b>${v}${u?`<small>${u}</small>`:''}</b></div>`,mx=a=>Math.max(...a),mn=a=>Math.min(...a);
  let P=[],Q=[],E=[],nt='';
  if(g==='dalle'){const d=R.dalle,Ms=d.rows.map(r=>r.M);
    P=[kv(t('Épaisseur'),f(D.h_dalle,0),'mm'),kv(t('Portées de calcul'),`${f(d.l0r/1000,2)} · ${f(d.l0m/1000,2)}`,'m'),kv(t('Béton · acier'),`${D.beton} · ${D.acier_dalle}`)];
    Q=[kv(t('Permanente g'),f(d.g,2),'kN/m²'),kv(t('Exploitation qk'),f(CP.qkMax,1),'kN/m²'),kv(t('Charge de calcul q'),f(d.q,2),'kN/m')];
    E=[kv(t('M en travée'),f(mx(Ms),2),'kN·m'),kv(t('M sur appui'),f(mn(Ms),2),'kN·m'),kv(t('Bande de calcul'),'1 000','mm')];
    nt=t('Calcul sur une bande de 1 m. Tous les panneaux ont le même ferraillage, celui du panneau le plus chargé.');}
  else if(g==='ps'){const s=R.sec,Ms=s.rows.map(r=>r.M),j=+n,rv=j===0||j===R.dalle.nb,w=CP.w('ps',j);
    P=[kv(t('Section b × h'),`${D.b_sec} × ${D.h_sec}`,'mm'),kv(t('Portées de calcul'),`${f(s.l0r/1000,2)} · ${f(s.l0m/1000,2)}`,'m'),kv(t('Béton · acier'),`${D.beton} · ${D.acier}`)];
    Q=[kv(t('Permanente g'),f(s.g,2),'kN/m'),kv(t('Exploitation qk'),f(s.qk,2),'kN/m'),kv(t('Charge de calcul q'),f(s.q,2),'kN/m')];if(w>0)Q.push(kv(t('Cloison sur cette poutre'),f(w,1),'kN/m'));
    E=[kv(t('M en travée'),f(mx(Ms),1),'kN·m'),kv(t('M sur appui'),f(mn(Ms),1),'kN·m'),kv(t('V max'),f(mx(s.shear.map(e=>e.V)),1),'kN')];
    nt=t('Toutes les L1 ont le même ferraillage, calculé pour la plus chargée.')+(rv&&R.tor?' '+t('Poutre de rive : sa torsion est vérifiée à part.'):'');}
  else if(g==='pp'){const p=R.pp,Ms=p.rows.map(r=>r.M),i=+n,rv=i===0||i===D.nx,w=CP.w('pp',i);
    P=[kv(t('Section b × h'),`${D.b_pp} × ${D.h_pp}`,'mm'),kv(t('Portée de calcul'),f(p.l0/1000,2),'m'),kv(t('Béton · acier'),`${D.beton} · ${D.acier}`)];
    Q=[kv(t('G de calcul par L1'),f(p.G,1),'kN'),kv(t('Q de calcul par L1'),f(p.Q,1),'kN'),kv(t('Charges par travée'),String(D.n_sec-1),'')];if(w>0)Q.push(kv(t('Cloison sur cette poutre'),f(w,1),'kN/m'));
    E=[kv(t('M en travée'),f(mx(Ms),1),'kN·m'),kv(t('M sur appui'),f(mn(Ms),1),'kN·m'),kv(t('V max'),f(mx(p.shear.map(e=>e.V)),1),'kN')];
    nt=t('Toutes les KL1 ont le même ferraillage, calculé pour la plus chargée.')+(rv&&R.tor?' '+t('Poutre de rive : sa torsion est vérifiée à part.'):'');}
  else{const[i,k]=n.split('_').map(Number),Pt=R.pot,r=(Pt.A0.colR||[]).find(q=>q.i===i&&q.k===k);
    P=[kv(t('Section'),`${D.poteau} × ${D.poteau}`,'mm'),kv(t('Hauteur'),f(D.H,2),'m'),kv(t('Béton · acier'),`${D.beton} · ${D.acier}`)];
    Q=[kv(t('Position'),esc(t(potTyp(i,k)))),kv(t('Niveaux portés'),String(D.n_niv),''),kv(t('Poids propre'),f(Pt.pp,1),'kN')];
    E=[kv(t('N de ce poteau'),r?f(D.n_niv*(r.N+Pt.pp),0):'—','kN'),kv(t('N du plus chargé'),f(Pt.Nmax,0),'kN'),kv('φ',f(Pt.phi,3))];
    nt=t('Tous les poteaux ont le même ferraillage, calculé pour le plus chargé.');}
  const st=ko?`<span class="pill ko">${t('{0} à revoir',ko)}</span>`:`<span class="pill ok">${t('Conforme')}${m&&Number.isFinite(EV[m.k].u)?' · '+f(EV[m.k].u*100,0)+' %':''}</span>`;
  const rows=L.map(c=>{const e=EV[c.k];return`<tr data-insk="${esc(c.k)}" class="${e.v.ok?'':'ko'}"><td>${esc(nomK(c))}</td><td>${esc(pose[c.k]||'—')}</td><td class="n">${esc(pctTxt(e))}</td></tr>`;}).join('');
  return`<div class="insh"><span class="ico">${ic({dalle:'slab',ps:'beam',pp:'beam2',pot:'col'}[g])}</span><div><b>${esc(insNom(g,n))}</b>${st}</div><button class="x" data-insx="1" aria-label="${esc(t('Fermer'))}">×</button></div>
  <div class="insb"><h4>${t('Propriétés')}</h4><div class="facts">${P.join('')}</div><h4>${t('Charges reçues')}</h4><div class="facts">${Q.join('')}</div><h4>${t('Efforts de calcul')}</h4><div class="facts">${E.join('')}</div>
  <h4>${t('Armatures')}</h4><div class="scroll"><table class="inst"><thead><tr><th>${t('Section')}</th><th>${t('Posé')}</th><th class="n">${t('Taux')}</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="mut stx">${esc(nt)}</p></div>
  <div class="insa"><button class="go" data-inso="1">${t('Ouvrir son dimensionnement')} →</button><button data-inst="1">${t('Voir dans le tableau')}</button><button data-insi="1">${ic('iso')} ${t('Isoler en 3D et 2D')}</button></div>`;}
function insClick(e){const b=e.target;if(b.closest('[data-insx]')){insClose();return;}const g=INS&&INS.g;if(!g)return;
  if(b.closest('[data-inso]')){if(STEP!==g)goStep(g);return;}
  if(b.closest('[data-insi]')){isoDe(g,INS.n);return;}
  if(b.closest('[data-inst]')){TABF.g=g;TABF.ko=false;TABF.q='';goStep('tab');return;}
  const r=b.closest('[data-insk]');if(r){goCheck(g,r.dataset.insk);}}
/* ---------- 2. tableau des résultats ---------- */
const TABF={g:'all',ko:false,q:'',s:'',d:1};
const TGRP=[['all','Tout'],['dalle','Dalle LB1'],['ps','Poutres L1'],['pp','Poutres KL1'],['pot','Poteaux KZ1']];
const TYPN={dalle:'Flexion',flex:'Flexion',etr:'Effort tranchant',mont:'Montage',sus:'Suspension',tor:'Torsion',pot:'Compression',potT:'Cadres'};
const sansMot=(s,mot)=>{const p=t(mot,'');return s&&p&&s.startsWith(p)?s.slice(p.length):s;};
function tabRows(){const n=C.length;return C.map((c,i)=>{const e=EV[c.k],g=grpOf(c);return{i,k:c.k,g,el:t(NOMEL[g]),sec:nomK(c),ty:t(TYPN[c.type]||c.type),ef:effort(c),rq:sansMot(requis(c,e.v),'requis {0}'),po:pose[c.k]||'—',ob:obtenu(c,e.v),u:Number.isFinite(e.u)?e.u:null,ok:e.v.ok};})
  .concat(elsListe().map((x,j)=>({i:n+j,k:x.k,g:x.g,el:t(NOMEL[x.g]),sec:tx(x.s.sec||''),ty:elsNom(x),ef:`Mq = ${f(x.s.lq*x.s.Md,1)} kN·m`,rq:x.ty==='f'?`${x.s.flTxt} = ${f(x.lim,1)} mm`:`wlim = ${f(x.lim,2)} mm`,po:pose[x.s.sk]||'—',ob:x.ty==='f'?`f = ${f(x.v,1)} mm`:`wmax = ${f(x.v,2)} mm`,u:x.u,ok:x.ok})));}
function tabFiltre(){const q=TABF.q.trim().toLowerCase();let L=tabRows().filter(r=>(TABF.g==='all'||r.g===TABF.g)&&(!TABF.ko||!r.ok)&&(!q||[r.el,r.sec,r.ty,r.po,r.ef].join(' ').toLowerCase().includes(q)));
  const s=TABF.s,d=TABF.d;if(s==='u')L.sort((a,b)=>d*((a.u??-1)-(b.u??-1)));else if(s==='ok')L.sort((a,b)=>d*((a.ok?1:0)-(b.ok?1:0))||((b.u??0)-(a.u??0)));else if(s==='el')L.sort((a,b)=>d*(a.i-b.i));return L;}
const TCOL=[['el','Section'],['','Vérification'],['','Effort de calcul'],['','Requis'],['','Posé'],['','Obtenu'],['u','Taux'],['ok','État']];
function tabBody(){const L=tabFiltre();if(!L.length)return`<tr><td colspan="8" class="mut">${t('Aucune ligne ne correspond au filtre.')}</td></tr>`;
  return L.map(r=>`<tr data-tk="${esc(r.k)}" class="${r.ok?'':'ko'}"><td>${TABF.g==='all'?`<small class="tel2">${esc(r.el)}</small>`:''}${esc(r.sec)}</td><td>${esc(r.ty)}</td><td class="n">${esc(r.ef)}</td><td class="n w">${esc(r.rq)}</td><td><b>${esc(r.po)}</b></td><td class="n w">${esc(r.ob)}</td>
    <td class="n"><span class="tbar"><i style="width:${r.u==null?0:Math.min(100,r.u*100).toFixed(0)}%" class="${r.ok?'':'ko'}"></i></span>${r.u==null?(r.ok?'OK':t('NON')):f(r.u*100,0)+' %'}</td><td><span class="pill ${r.ok?'ok':'ko'}">${r.ok?t('Conforme'):t('À revoir')}</span></td></tr>`).join('');}
function tabHead(){return`<tr>${TCOL.map(([k,l])=>k?`<th class="${k==='u'?'n ':''}srt" data-ts="${k}" aria-sort="${TABF.s===k?(TABF.d>0?'ascending':'descending'):'none'}">${t(l)}${TABF.s===k?(TABF.d>0?' ↑':' ↓'):''}</th>`:`<th${['Effort de calcul','Requis','Obtenu'].includes(l)?' class="n"':''}>${t(l)}</th>`).join('')}</tr>`;}
function renderTab(){const v=$('#view');v.className='view tabv';const nk=kos().length+elsKo().length;
  v.innerHTML=`<div class="tbr"><div class="seg">${TGRP.map(([k,l])=>`<button data-tg="${k}" aria-pressed="${TABF.g===k}">${t(l)}</button>`).join('')}</div>
   <label class="tko"><input type="checkbox" data-tko="1"${TABF.ko?' checked':''}> ${t('Seulement à revoir')} (${nk})</label><input type="search" class="tq" data-tq="1" value="${esc(TABF.q)}" placeholder="${esc(t('Chercher : appui B, Φ20…'))}" aria-label="${esc(t('Chercher'))}"></div>
   <div class="tsc"><table class="rt"><thead>${tabHead()}</thead><tbody>${tabBody()}</tbody></table></div>`;}
function tabRefresh(){const b=document.querySelector('#view .rt tbody');if(b)b.innerHTML=tabBody();const h=document.querySelector('#view .rt thead');if(h)h.innerHTML=tabHead();}
function inspTab(){const n=C.length+elsListe().length,ko=kos().length+elsKo().length,m=umax(C),gs=['dalle','ps','pp','pot'];
  return`<div class="ih"><div><h1>${t('Tableau des résultats')}</h1><p class="sub">${t('Toutes les vérifications du plancher dans un seul tableau. Filtre par élément, trie par taux ou par état, cherche une section ou une armature. Clique une ligne pour ouvrir l’élément.')}</p></div></div>
  <div class="facts">${fact(t('Sections, flèches et fissures'),n,'')}${fact(t('Règles de proportion'),R.pre.length,'')}${fact(t('À revoir'),ko,'')}${fact(t('Taux max'),m?f(EV[m.k].u*100,0):'—','%')}</div>
  <h3>${t('Par élément')}</h3><div class="tel">${gs.map(g=>{const L=checksOf(g),k=L.filter(c=>!EV[c.k].v.ok).length+elsKo(g).length,mm=umax(L);return`<button data-tg="${g}" class="${k?'ko':'ok'}"><b>${t(NOMEL[g])}</b><span>${k?t('{0} à revoir',k):t('Conforme')} · ${t('taux max {0} %',mm?f(EV[mm.k].u*100,0):'—')}</span></button>`;}).join('')}</div>
  <h3>${t('Lire le tableau')}</h3><ul class="tlg"><li><b>${t('Effort de calcul')}</b> : ${t('M, V ou N sous 1,3G + 1,3Q à la section vérifiée.')}</li><li><b>${t('Requis')}</b> : ${t('l’acier ou la résistance que demande cet effort.')}</li><li><b>${t('Posé')}</b> : ${t('les armatures retenues ; tu les changes dans l’élément.')}</li><li><b>${t('Taux')}</b> : ${t('effort ÷ résistance obtenue. Au-delà de 100 %, la section ne passe pas.')}</li></ul>`;}
function tabClick(e){const b=e.target;const g=b.closest('[data-tg]');if(g){TABF.g=g.dataset.tg;if(VIEW==='tab'){document.querySelectorAll('#view [data-tg]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.tg===TABF.g));tabRefresh();}else goStep('tab');return true;}
  const s=b.closest('[data-ts]');if(s){const k=s.dataset.ts;if(TABF.s===k)TABF.d=-TABF.d;else{TABF.s=k;TABF.d=k==='el'?1:-1;}tabRefresh();return true;}
  const r=b.closest('[data-tk]');if(r&&/^els:/.test(r.dataset.tk)){goStep(r.dataset.tk.split(':')[1]);return true;}if(r&&EV[r.dataset.tk]){const k=r.dataset.tk;goCheck(grpOf(EV[k].c),k);return true;}return false;}
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.tq&&VIEW==='tab'){TABF.q=e.target.value;tabRefresh();}});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.tko&&VIEW==='tab'){TABF.ko=e.target.checked;tabRefresh();}});
/* ---------- 3. diagrammes lisibles au survol ---------- */
const r1=v=>Math.round(v*10)/10,r3=v=>Math.round(v*1000)/1000;
function hvAttr(S,u){return`<g class="hvd" data-hv="${esc(JSON.stringify({S:S.map(s=>({l:s.l,p:s.p.map(q=>[r1(q[0]),r1(q[1]),r3(q[2]),r3(q[3])])})),u}))}"></g>`;}
let HVS=null;
function hvOff(){if(HVS){const g=HVS.querySelector('g.hvo');if(g)g.remove();HVS=null;}}
function hvMove(e){const s=e.target&&e.target.closest?e.target.closest('svg'):null,d=s&&s.querySelector('g.hvd');if(!d){hvOff();return;}
  if(HVS&&HVS!==s)hvOff();const o=d._o||(d._o=JSON.parse(d.dataset.hv)),b=s.getBoundingClientRect(),vb=s.viewBox&&s.viewBox.baseVal&&s.viewBox.baseVal.width?s.viewBox.baseVal:null,k=vb?vb.width/b.width:1/zmV(),px=(e.clientX-b.left)*k,H=vb?vb.height:b.height*k;
  const p0=o.S[0].p;if(!p0.length||px<p0[0][0]-6||px>p0[p0.length-1][0]+6){hvOff();return;}HVS=s;
  const pts=o.S.map(se=>{const p=se.p;let i=0;while(i<p.length-2&&p[i+1][0]<px)i++;const a=p[i],c=p[i+1]||a,u=c[0]===a[0]?0:Math.max(0,Math.min(1,(px-a[0])/(c[0]-a[0])));return{l:se.l,x:a[0]+(c[0]-a[0])*u,y:a[1]+(c[1]-a[1])*u,xm:a[2]+(c[2]-a[2])*u,v:a[3]+(c[3]-a[3])*u};});
  let g=s.querySelector('g.hvo');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','hvo');s.appendChild(g);}
  const X=pts[0].x,txt=`x = ${f(pts[0].xm,2)} m · `+pts.map(q=>`${q.l} = ${f(q.v,Math.abs(q.v)<10?2:1)}`).join(' · ')+(o.u?` ${o.u}`:''),W=Math.min((vb?vb.width:b.width*k)-8,txt.length*6.6+16),lx=Math.max(4,Math.min((vb?vb.width:b.width*k)-W-4,X-W/2));
  g.innerHTML=`<line x1="${X}" x2="${X}" y1="4" y2="${H-4}"/>`+pts.map(q=>`<circle cx="${q.x}" cy="${q.y}" r="4"/>`).join('')+`<rect x="${lx}" y="2" width="${W}" height="20" rx="6"/><text x="${lx+W/2}" y="16" text-anchor="middle">${esc(txt)}</text>`;}
document.addEventListener('pointermove',hvMove);document.addEventListener('pointerdown',hvMove);
/* effort tranchant des L1 : V varie linéairement sur chaque travée, entre les valeurs d'appui de la note (αv = 0,45 / 0,60 / 0,55) */
DRAW.vPS=w=>{const s=R.sec,n=R.D.nx,V=nm=>(s.shear.find(e=>e.nom===nm)||{V:0}).V,VA=V('A'),VBg=V('B gauche'),VBd=V('B droite, C');
  const lr=k=>k===0?[VA,VBg]:k===n-1?[VBg,VA]:k===1?[VBd,VBd]:k===n-2?[VBd,VBd]:[VBd,VBd];
  const l0=k=>(k===0||k===n-1?s.l0r:s.l0m)/1000,X0=k=>{let a=0;for(let i=0;i<k;i++)a+=l0(i);return a;},L=X0(n),H=200,pl=50,pr=14,pt=26,pb=24,M=Math.max(VA,VBg,VBd)*1.1;
  const sx=x=>pl+(w-pl-pr)*x/L,sy=v=>pt+(H-pt-pb)*(M-v)/(2*M),P=[];
  for(let k=0;k<n;k++){const[a,b]=lr(k),x0=X0(k),x1=X0(k+1);P.push([x0,a],[x1,-b]);}
  let o=`<line x1="${pl}" x2="${w-pr}" y1="${sy(0)}" y2="${sy(0)}" stroke="var(--mut)"/>`;for(let k=0;k<=n;k++)o+=`<path d="M${sx(X0(k))} ${sy(0)}l-6 10h12z" fill="var(--slate)"/>`;
  o+=`<polygon points="${sx(0)},${sy(0)} ${P.map(p=>`${sx(p[0])},${sy(p[1])}`).join(' ')} ${sx(L)},${sy(0)}" fill="var(--soft)"/><polyline points="${P.map(p=>`${sx(p[0])},${sy(p[1])}`).join(' ')}" fill="none" stroke="var(--bd2)" stroke-width="2"/>`;
  o+=T(sx(0)+4,sy(VA)-6,f(VA,1),'start','tk','font-weight:600')+T(sx(X0(1))-4,sy(-VBg)+15,f(-VBg,1),'end','tk','font-weight:600')+(n>2?T(sx(X0(1))+4,sy(VBd)-6,f(VBd,1),'start','tk','font-weight:600'):'');
  return o+T(4,13,'V (kN)','start','tk','font-size:11px')+hvAttr([{l:'V',p:P.map(p=>[sx(p[0]),sy(p[1]),p[0],p[1]])}],'kN');};
/* ---------- 8. bâti complet en béton, sélection au clic ---------- */
let BATI=false,BDAL='transparente';
const batiEl=m=>{const u=m.userData;return u.kind==='pp'?['pp',String(u.i)]:u.kind==='ps'?['ps',String(u.j)]:u.kind==='po'?['pot',`${u.e.i}_${u.e.kk}`]:['dalle',''];};
function batiMats(){if(!V3.mem||V3.mode!=='bati')return;if(!V3.matsB){const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.82,metalness:0},o||{}));
    V3.matsB={dalle:M(0xd0e4ea,{transparent:true,opacity:.32,depthWrite:false}),dalleO:M(0xd0e4ea),ps:M(0x8fb6c4),pp:M(0x5f7f8c),pot:M(0xb4d2dc),ko:M(0xd2454d),sel:M(0xf5b82e,{emissive:0x7a5200}),hov:M(0xffe29a,{emissive:0x332a00})};}
  const B=V3.matsB,ko=g=>kos(g).length>0;
  for(const m of V3.mem){const[g,n]=batiEl(m),k=g+':'+n,sel=INS&&INS.g===g&&String(INS.n)===n,hv=V3.hovB===k;m.visible=true;
    m.material=sel?B.sel:hv?B.hov:g==='dalle'?(BDAL==='opaque'?B.dalleO:B.dalle):ko(g)?B.ko:B[g];}}
function batiMode(){demiSet(false);V3.mode='bati';V3.anim=null;if(V3.simGrp){V3.root.remove(V3.simGrp);V3.simGrp=null;}resetGeo();if(V3.ferGrp)V3.ferGrp.visible=false;V3.barKey=null;batiMats();
  const lg=$('#leg3');if(lg)lg.innerHTML=[['#d0e4ea','Dalle LB1'],['#8fb6c4','Poutres L1'],['#5f7f8c','Poutres KL1'],['#b4d2dc','Poteaux KZ1'],['#d2454d','À revoir'],['#f5b82e','Choisi']].map(([c,l])=>`<span><i style="background:${c}"></i>${t(l)}</span>`).join('');
  const key=geoKey();if(V3.batiKey!==key){V3.batiKey=key;const box=new THREE.Box3();V3.mem.forEach(m=>box.expandByObject(m));const c=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3()).length();
    cam10(new THREE.Vector3(-.6,.42,.8));VW='iso';}}
function batiPick(e,click){const hs=V3.ray.intersectObjects(V3.mem.filter(m=>m.visible));let h=hs[0];
  if(h&&h.object.userData.kind==='slab'){const b=hs.find(q=>q.object.userData.kind!=='slab'&&q.distance-h.distance<.9);if(b)h=b;}
  const o=document.getElementById('hov');if(!h){if(V3.hovB){V3.hovB=null;batiMats();}if(o)o.textContent='';V3.r.domElement.style.cursor='';return;}
  const[g,n]=batiEl(h.object),k=g+':'+n;V3.r.domElement.style.cursor='pointer';
  if(o){const ko=kos(g).length;o.textContent=insNom(g,n)+' · '+(ko?t('{0} à revoir',ko):t('Conforme'));}
  if(click){INS={g,n};V3.hovB=null;insRender();batiMats();renderInsp();return;}if(V3.hovB!==k){V3.hovB=k;batiMats();}}
function batiTools(e){const b=e.target.closest('[data-bati],[data-bd]');if(!b)return false;
  if(b.dataset.bati!=null){BATI=b.dataset.bati==='1';V3.batiKey=null;if(!BATI)INS=null;renderHead();render3D();renderInsp();insRender();save();return true;}
  BDAL=b.dataset.bd;batiMats();document.querySelectorAll('[data-bd]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.bd===BDAL));return true;}
