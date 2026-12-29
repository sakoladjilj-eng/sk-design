/* ================= Modèle 2 : éléments un par un (noms, ferraillage de chaque poutre, poteau, panneau) ================= */
const M2E={cat:'kl',sel:null};
/* nom affiché d’un type de calcul de poutre : « KL1 · KLx de rive » */
function m2BN(nom){const d=M2.R&&M2.R.det;if(!d)return t(nom);const L=d.KL.filter(g=>g.type===nom).map(g=>g.nom);return L.length?`${L.join(', ')} · ${t(nom)}`:t(nom);}
const M2KLC=['#2f6db5','#c0392b','#1e8a5a','#a35d0c','#7b3fa0','#0f7c86','#b3366b','#5a6b1e'];
const m2Axes=L=>L.length>2&&L.every((x,i)=>i===0||x.charCodeAt(0)===L[i-1].charCodeAt(0)+1&&x.length===1)?t('{0} à {1}',L[0],L[L.length-1]):L.join(LANG==='zh'?'、':', ');
function m2ElSel(){const d=M2.R.det,c=M2E.cat,L=c==='kl'?d.KL:c==='kz'?d.KZ:m2LBg();if(!L.some(x=>x.nom===M2E.sel))M2E.sel=L[0].nom;return L.find(x=>x.nom===M2E.sel);}
/* panneaux regroupés par type */
function m2LBg(){const d=M2.R.det,S=M2.R.S;return S.T.map((T,i)=>({nom:`LB${i+1}`,T,pans:d.LB.filter(l=>l.ti===i)}));}
/* ---------- plan repéré ---------- */
function m2PlanElem(W,H){const R2=M2.R,D=R2.D,S=R2.S,d=R2.det,m=46,X0=D.X[D.nx],Y0=D.Y[D.ny],s=Math.min((W-2*m)/X0,(H-2*m)/Y0),ox=(W-X0*s)/2,oy=(H+Y0*s)/2,X=x=>ox+x*s,Y=y=>oy-y*s;
  const sel=(c,n)=>M2E.cat===c&&M2E.sel===n,hl='paint-order="stroke" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"';let o='';
  for(const l of d.LB){const p=l.p,x0=X(D.X[p.i]),y0=Y(D.Y[p.j+1]),w=D.lx[p.i]*s,h=D.ly[p.j]*s,on=sel('lb',l.nom);
    o+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${on?'#d9ecf2':M2COL[p.typ]}" opacity="${on?1:0.55}" data-m2el="lb:${l.nom}" style="cursor:pointer"/>`;
    const[xq,yq,wq,hq]=trBoite(R2.TR,p,D,X,Y,s);o+=`<text x="${xq+wq/2}" y="${yq+hq/2+4}" font-size="12.5" font-weight="700" text-anchor="middle" fill="${on?'#0b4f66':'#555'}" data-m2el="lb:${l.nom}" style="cursor:pointer">${l.nom}</text>`;}
  d.KL.forEach((g,gi)=>{const col=M2KLC[gi%M2KLC.length],on=sel('kl',g.nom);for(const fl of g.files){const p=fl.p,wd=Math.max(4,(p.dir==='x'?D.b_x:D.b_y)*s)+(on?3:0);
    if(p.dir==='x'){const y=Y(D.Y[p.k]);o+=`<path d="M${X(p.X0[0]*1000)},${y}H${X(p.X0[p.n]*1000)}" stroke="${col}" stroke-width="${wd}" opacity="${on||M2E.cat!=='kl'?1:0.45}" data-m2el="kl:${g.nom}" style="cursor:pointer"/>`;
      o+=`<text x="${X((p.X0[0]+p.X0[1])*500)}" y="${y-wd/2-4}" font-size="${on?13:11.5}" font-weight="700" text-anchor="middle" fill="${col}" ${hl} data-m2el="kl:${g.nom}" style="cursor:pointer">${g.nom}</text>`;}
    else{const x=X(D.X[p.k]),yc=Y((p.X0[0]+p.X0[1])*500);o+=`<path d="M${x},${Y(p.X0[0]*1000)}V${Y(p.X0[p.n]*1000)}" stroke="${col}" stroke-width="${wd}" opacity="${on||M2E.cat!=='kl'?1:0.45}" data-m2el="kl:${g.nom}" style="cursor:pointer"/>`;
      o+=`<text x="${x+wd/2+4}" y="${yc}" font-size="${on?13:11.5}" font-weight="700" text-anchor="middle" fill="${col}" ${hl} transform="rotate(-90 ${x+wd/2+4} ${yc})" dy="0.8em" data-m2el="kl:${g.nom}" style="cursor:pointer">${g.nom}</text>`;}}});
  o+=trSvg(R2.TR,X,Y,s,{nu:1});
  const cs=Math.max(8,D.poteau*s);for(const g of d.KZ){const on=sel('kz',g.nom);for(const q of g.cols){const x=X(q.x),y=Y(q.y);
    o+=`<rect x="${x-cs/2-(on?2:0)}" y="${y-cs/2-(on?2:0)}" width="${cs+(on?4:0)}" height="${cs+(on?4:0)}" fill="${on?'#0b4f66':'#15323e'}" data-m2el="kz:${g.nom}" style="cursor:pointer"/>`;
    if(M2E.cat==='kz'||on)o+=`<text x="${x+cs/2+3}" y="${y+cs/2+11}" font-size="10" font-weight="${on?700:500}" fill="${on?'#0b4f66':'#15323e'}" ${hl} data-m2el="kz:${g.nom}" style="cursor:pointer">${g.nom}</text>`;}}
  for(let i=0;i<=D.nx;i++)o+=`<circle cx="${X(D.X[i])}" cy="${Y(0)+26}" r="11" fill="#fff" stroke="#0b4f66" stroke-width="1.2"/><text x="${X(D.X[i])}" y="${Y(0)+30}" font-size="12" font-weight="600" text-anchor="middle" fill="#0b4f66">${i+1}</text>`;
  for(let j=0;j<=D.ny;j++)o+=`<circle cx="${X(0)-26}" cy="${Y(D.Y[j])}" r="11" fill="#fff" stroke="#0b4f66" stroke-width="1.2"/><text x="${X(0)-26}" y="${Y(D.Y[j])+4}" font-size="12" font-weight="600" text-anchor="middle" fill="#0b4f66">${m2Lt(j)}</text>`;
  return o;}
/* ---------- élévation d’une poutre : barres de chaque travée et de chaque appui ---------- */
function m2KLsvg(g){const fl=g.f,n=fl.n,ml=34,mr=34,zw=fl.tr.some(tr=>tr.sh.z)?122:92,W=ml+mr+n*Math.max(zw,M2DOC?Math.min(170,700/n):zw),sx=(W-ml-mr)/n,X=i=>ml+i*sx,yb=96,hb=34,R0='#c0392b',B0='#1f5fa8',G0='#666';
  const lab=i=>fl.dir==='x'?String(i+fl.t0+1):m2Lt(i+fl.t0),T=(x,y,s,c,a)=>`<text x="${x.toFixed(1)}" y="${y}" font-size="${a||10.5}" text-anchor="middle" fill="${c}" paint-order="stroke" stroke="#fff" stroke-width="3">${s}</text>`;
  let o=`<rect x="${ml}" y="${yb}" width="${W-ml-mr}" height="${hb}" fill="#eef0f2" stroke="#55606b"/>`;
  for(let i=0;i<=n;i++){o+=`<rect x="${X(i)-7}" y="${yb+hb}" width="14" height="30" fill="#55606b"/><circle cx="${X(i)}" cy="${yb+hb+48}" r="11" fill="#fff" stroke="#0b4f66" stroke-width="1.2"/>`+T(X(i),yb+hb+52,lab(i),'#0b4f66',12);}
  o+=`<path d="M${ml+3},${yb+6}H${W-mr-3}" stroke="${G0}" stroke-width="1.4" stroke-dasharray="5 3"/>`+T(ml+40,yb+18,['2Φ12',tm16(mi16(M2.R.D,fl.b,fl.h))].filter(Boolean).join(' · '),G0,9.5);
  for(const tr of fl.tr){const a=X(tr.t)+8,b=X(tr.t+1)-8,cx=(a+b)/2;o+=`<path d="M${a},${yb+hb-6}H${b}" stroke="${B0}" stroke-width="2.4"/>`+T(cx,yb+hb+14,tx(tr.prop),B0)+T(cx,yb+hb+27,m2EtrLab(tr.sh),'#1e8a5a',9.5)+T(cx,yb-44,f(fl.Ls[tr.t],0),'#555',9.5);
    if(tr.sh.z){const k=sx/fl.Ls[tr.t],c0=M2.R.D.poteau/2*k,w=Math.max(3,tr.sh.z.xc*k);for(const xa of[X(tr.t)+c0,X(tr.t+1)-c0-w])o+=`<rect x="${xa.toFixed(1)}" y="${yb+1}" width="${w.toFixed(1)}" height="${hb-2}" fill="#1e8a5a" opacity=".22"/>`;}}
  for(const a of fl.ap){const x=X(a.s),e=sx/3;o+=`<path d="M${x-e},${yb+10}V${yb+3}H${x+e}V${yb+10}" fill="none" stroke="${R0}" stroke-width="2.4"/>`+T(x,yb-6,a.prop,R0);}
  o+=`<path d="M${ml},${yb-38}H${W-mr}" stroke="#999" stroke-width=".8"/>`;for(let i=0;i<=n;i++)o+=`<path d="M${X(i)},${yb-42}v8" stroke="#999"/>`;
  return`<div class="scroll m2elw"><svg class="m2el" viewBox="0 0 ${W} 210" width="${W}" height="210" role="img" aria-label="${esc(g.nom)}">${o}</svg></div><p class="mut stx"><span style="color:${R0}">■</span> ${t('chapeaux sur appuis')} · <span style="color:${B0}">■</span> ${t('barres inférieures de chaque travée')} · <span style="color:#1e8a5a">■</span> ${t('étriers')}${fl.tr.some(tr=>tr.sh.z)?` (${t('bande verte : zone serrée près des appuis')})`:''} · <span style="color:${G0}">■</span> ${t('2Φ12 de montage, filantes')}</p>`;}
/* coupe d’un poteau */
function m2KZsvg(g){const D=M2.R.D,c=D.poteau,pr=/(\d+)Φ(\d+)/.exec(g.prop)||[0,8,16],nb=+pr[1],k=nb/4+1,W=170,m=22,s=(W-2*m)/c,e=c/2-20-8-(+pr[2])/2;let o=`<rect x="${m}" y="${m}" width="${W-2*m}" height="${W-2*m}" fill="#eef0f2" stroke="#55606b" stroke-width="1.5"/><rect x="${m+20*s}" y="${m+20*s}" width="${(c-40)*s}" height="${(c-40)*s}" fill="none" stroke="#1e8a5a" stroke-width="1.2"/>`;
  const P=(u,v)=>`<circle cx="${(W/2+u*s).toFixed(1)}" cy="${(W/2+v*s).toFixed(1)}" r="${Math.max(2.5,(+pr[2])/2*s)}" fill="#c0392b"/>`;
  for(let i=0;i<k;i++){const u=-e+2*e*i/(k-1);o+=P(u,-e)+P(u,e);if(i>0&&i<k-1)o+=P(-e,u)+P(e,u);}
  return`<svg class="m2kz" viewBox="0 0 ${W} ${W}" role="img" aria-label="${esc(g.nom)}">${o}<text x="${W/2}" y="${m-6}" font-size="10" text-anchor="middle" fill="#555">${c}</text></svg>`;}
/* ---------- panneau de droite ---------- */
function m2ElemTabs(){const d=M2.R.det;return`<div class="m2bl">${[['kl',t('Poutres KL'),d.KL.length],['kz',t('Poteaux KZ'),d.KZ.length],['lb',t('Dalles LB'),M2.R.S.T.length]].map(([k,l,n])=>`<button class="lnk" data-m2ec="${k}" aria-pressed="${M2E.cat===k}">${esc(l)} (${n})</button>`).join('')}</div>`;}
const m2Btn=(c,n,x)=>M2DOC?`<b>${esc(x||n)}</b>`:`<button class="lnk" data-m2el="${c}:${esc(n)}"${M2E.cat===c&&M2E.sel===n?' aria-pressed="true"':''}>${esc(x||n)}</button>`;
function m2ElemListe(){const R2=M2.R,D=R2.D,d=R2.det;
  if(M2E.cat==='kl')return lignes([[t('Nom')],[t('Files')],['b × h'],[t('Travées')]],d.KL.map(g=>[m2Btn('kl',g.nom),esc(m2Axes(g.files.map(f=>f.axe))),`${g.f.b} × ${g.f.h}`,`${g.f.n} × ${f(g.f.L/1000,2)} m`]));
  if(M2E.cat==='kz')return lignes([[t('Nom')],[t('Type')],['Nb',1],[t('Barres')]],d.KZ.map(g=>[m2Btn('kz',g.nom),esc(t({coin:'Poteaux d’angle',rive:'Poteaux de rive','intérieur':'Poteaux intérieurs'}[g.t])),g.cols.length,g.prop]));
  return lignes([[t('Nom')],[t('Type')],['Nb',1],[t('B en x')],[t('B en y')]],m2LBg().map(g=>{const p=g.T.p;return[m2Btn('lb',g.nom),esc(t(M2TYP[g.T.typ])),g.pans.length,p.sx?g.T.s.prop:g.T.l.prop,p.sx?g.T.l.prop:g.T.s.prop];}));}
function m2ElemDet(g,doc){const R2=M2.R,D=R2.D,c=M2E.cat;
  if(doc?g.files:c==='kl'){const fl=g.f,ax=i=>fl.dir==='x'?String(i+fl.t0+1):m2Lt(i+fl.t0),rows=[];
    for(const tr of fl.tr){rows.push([t('Travée {0} ({1}–{2})',tr.t+1,ax(tr.t),ax(tr.t+1)),f(tr.M,1),f(tr.As_ret,0),`<b>${tx(tr.prop)}</b>`,f(tr.Apr,0)]);const a=fl.ap.find(x=>x.s===tr.t+1);if(a)rows.push([t('Appui {0} (nu)',ax(a.s)),f(a.M,1),f(a.As_ret,0),`<b>${tx(a.prop)}</b>`,f(a.Apr,0)]);}
    return`<h3>${esc(g.nom)} · ${t(fl.dir==='x'?'files {0} (sens x)':'files {0} (sens y)',esc(m2Axes(g.files.map(f=>f.axe))))}</h3>
    <div class="facts">${fact('b × h',`${fl.b} × ${fl.h}`,'mm')}${fact(t('Travées'),fl.Ls.every(v=>v===fl.Ls[0])?`${fl.n} × ${f(fl.L,0)}`:fl.Ls.map(v=>f(v,0)).join(' + '),'mm')}${fact(t('Calcul'),esc(t(g.type)),'')}</div>${m2KLsvg(g)}
    ${lignes([[t('Section')],['M',1],[t('As requis'),1],[t('Barres')],[t('As posé'),1]],rows)}<p class="mut stx">${t('M en kN·m, As en mm². Sur appui, M au nu du poteau. Barres inférieures ancrées dans les appuis ; chapeaux dessinés sur L/3 de part et d’autre de l’appui.')}</p>
    ${lignes([[t('Travée')],['V',1],[t('Étriers')],[t('Zone serrée')]],fl.tr.map(tr=>[t('Travée {0} ({1}–{2})',tr.t+1,ax(tr.t),ax(tr.t+1)),f(tr.V,1),`<b>${m2EtrLab(tr.sh)}</b>`,tr.sh.z?t('{0} mm depuis chaque appui ({1} étriers)',f(tr.sh.z.xc,0),tr.sh.z.n1):'—']))}<p class="mut stx">${t('V en kN, le plus grand des deux appuis de la travée.')}${(z0=>z0?' '+t('« {0} » : {1} étriers espacés de {2} mm à chaque bout, puis {3} mm au milieu (22G101). Là où l’espacement change, V reste sous Vcs (GB 50010 §6.3.2).',m2EtrLab(z0),z0.z.n1,z0.z.s1,z0.z.s2):'')(fl.tr.map(tr=>tr.sh).find(sh=>sh.z))}</p>`;}
  if(doc?g.cols:c==='kz'){const P=R2.pot;
    return`<h3>${esc(g.nom)} · ${esc(t({coin:'Poteaux d’angle',rive:'Poteaux de rive','intérieur':'Poteaux intérieurs'}[g.t]))}</h3>
    <div class="m2kzw">${m2KZsvg(g)}<div class="facts">${fact(t('Section'),`${D.poteau} × ${D.poteau}`,'mm')}${fact(t('Barres'),g.prop,'')}${fact('l0',f(P.l0,0),'mm')}${fact('φ',f(P.phi,3),'')}</div></div>
    ${lignes([[t('Position')],['N',1],[t('As requis'),1],[t('Barres')],['Nu',1],['']],g.cols.map(q=>[q.pos,f(q.N,0),f(q.Asret,0),q.prop,f(q.Nu,0),q.ok?'<span class="ok">✓</span>':'<span class="ko">!</span>']))}
    <p class="mut stx">${t('N et Nu en kN, As en mm². As requis tient compte du minimum ρmin = {0} %.',f(P.rmin*100,2))}</p>`;}
  const T=g.T,p=T.p,bd=a=>a?`<b>${a.fe.prop}</b>`:'—';
  return`<h3>${esc(g.nom)} · ${esc(t(M2TYP[T.typ]))}</h3>
    <div class="facts">${fact('h',D.h_dalle,'mm')}${fact(t('B en x'),p.sx?T.s.prop:T.l.prop,'')}${fact(t('B en y'),p.sx?T.l.prop:T.s.prop,'')}</div>
    <p class="stx"><b>${t('Chapeaux sur chaque bord du panneau')}</b></p>${lignes([[t('Panneau')],[t('Gauche')],[t('Droit')],[t('Bas')],[t('Haut')]],g.pans.map(l=>[l.pos,bd(l.bords.g),bd(l.bords.d),bd(l.bords.b),bd(l.bords.h)]))}
    <p class="mut stx">${t('Chaque appui a ses propres chapeaux, calculés avec le moment de cet appui (moyenne des deux panneaux voisins). En rive, la dalle est simplement appuyée dans le calcul : barres constructives, au moins Φ8@200 et le tiers des barres de travée (GB 50010 §9.1.6).')}</p>`;}
function m2InspElem(){const g=m2ElSel();
  return`<div class="ih"><div><h1>${t('Éléments un par un')}</h1><p class="sub">${t('Chaque poutre, chaque poteau et chaque panneau a un nom. Les éléments qui ont exactement le même ferraillage portent le même nom. Clique un nom, ici ou sur le plan, pour voir son ferraillage en détail.')}</p></div></div>
  ${m2ElemTabs()}${m2ElemListe()}${m2ElemDet(g)}<div class="insa"><button class="go" data-m2isv="${esc(m2IsoKey(g))}">${t('Voir cet élément seul, en 3D')} →</button></div>`;}
function m2IsoKey(g){const c=M2E.cat;if(c==='kl'){const f=g.files[0];return`kl|f:${f.id}`;}if(c==='kz'){const q=g.cols[0];return`kz|c:${q.i}_${q.j}`;}const l=(g.pans||[])[0];return l?`lb|p:${l.p.i}_${l.p.j}`:'lb|';}
/* ---------- fiche : tous les éléments ---------- */
function m2ElemDoc(){const d=M2.R.det,c0=M2E.cat,s0=M2E.sel,o=[];
  try{M2E.cat='kl';o.push(`<h3>${t('Poutres KL')}</h3>`+m2ElemListe());for(const g of d.KL){M2E.sel=g.nom;o.push(m2ElemDet(g,true));}
    M2E.cat='kz';o.push(`<h3>${t('Poteaux KZ')}</h3>`+m2ElemListe());for(const g of d.KZ){M2E.sel=g.nom;o.push(m2ElemDet(g,true));}
    M2E.cat='lb';o.push(`<h3>${t('Dalles LB')}</h3>`+m2ElemListe());for(const g of m2LBg()){M2E.sel=g.nom;o.push(m2ElemDet(g,true));}}
  finally{M2E.cat=c0;M2E.sel=s0;}return o.join('');}
