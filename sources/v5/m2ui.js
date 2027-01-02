/* ================= Modèle 2 : écrans (données, dalle, poutres, poteaux, bilan, plan, note) ================= */
let M2DOC=false;
const M2={on:false,tab:'donnees',I:null,R:null,pick:null,pose:{},mine:{},ex:false,foc:{}};
const M2TABS=[['donnees','Données','grid'],['dalle','Dalles LB','slab'],['poutres','Poutres KL','beam'],['poteaux','Poteaux KZ','col'],['bilan','Bilan','bil'],['plan','Plan de ferraillage','plan'],['note','Note de calcul','down']];
const M2COL={angle:'#b4d2dc',rive:'#d0e4ea','intérieur':'#edf5f7'};
const M2TYP={angle:'Panneau d’angle',rive:'Panneau de rive','intérieur':'Panneau intérieur'};
function m2Load(){try{const s=JSON.parse(localStorage.getItem('skd_m2')||'null');M2.I=Object.assign({},DEF2,s&&s.I||{});M2.tab=s&&s.tab||'donnees';M2.on=!!(s&&s.on);const ob=x=>x&&typeof x==='object'?x:{};M2.pose=ob(s&&s.pose);M2.mine=ob(s&&s.mine);M2.foc=ob(s&&s.foc);M2.ex=!!(s&&s.ex);}catch(e){M2.I=Object.assign({},DEF2);}}
function m2Save(){try{localStorage.setItem('skd_m2',JSON.stringify({I:M2.I,tab:M2.tab,on:M2.on,pose:M2.pose,mine:M2.mine,foc:M2.foc,ex:M2.ex}));}catch(e){}}
function m2Calc(){M2.R=calcul2(M2.I,M2.pose);try{m2Els(M2.R);}catch(e){}}
function m2Open(tab){if(XON)xFerme();if(!M2.I)m2Load();M2.on=true;if(M3.on){M3.on=false;document.body.classList.remove('m3i');}if(tab)M2.tab=tab;if(m2Idx(M2.tab)<0)M2.tab='donnees';if(HOMEV){HOMEV=null;$('#home').hidden=true;document.body.classList.remove('hm');}document.body.classList.add('m2');m2Calc();m2Render();m2Save();window.scrollTo(0,0);}
function m2Close(){if(FULL)setFull(false);M2.on=false;document.body.classList.remove('m2');free3D();$('#fsb').hidden=false;m2Save();showHome('home');}
const m2Nom=i=>`LB${i+1}`,m2Lt=k=>'ABCDEFGHIJ'[k];
/* ---------- plan ---------- */
function m2Plan(W,H,mode){if(mode==='pf')return m2Pf(W,H,'kl');if(mode==='pflb')return`<g data-ac="d">${m2Pf(W,H,'lb')}</g>`;const R2=M2.R,D=R2.D,S=R2.S,m=46,X0=D.X[D.nx],Y0=D.Y[D.ny],s=Math.min((W-2*m)/X0,(H-2*m)/Y0),ox=(W-X0*s)/2,oy=(H+Y0*s)/2,X=x=>ox+x*s,Y=y=>oy-y*s;PLR={x:ox,y:oy,k:s,q:'d'};
  const ti=Object.fromEntries(S.T.map((t,i)=>[t.key,i]));let o='';
  for(const p of S.P){const x0=X(D.X[p.i]),y0=Y(D.Y[p.j+1]),w=D.lx[p.i]*s,h=D.ly[p.j]*s,k=ti[p.tk],sel=M2.pick&&M2.pick.t==='lb'&&M2.pick.k===p.tk;
    o+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${mode==='fer'?'#fbfbf9':M2COL[p.typ]}" stroke="${sel?'#0b4f66':'none'}" stroke-width="${sel?3:0}" data-m2pk="lb:${p.tk}" style="cursor:pointer"/>`;
    if(p.spec&&mode!=='fer'){o+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="url(#m2hchg)" pointer-events="none"/><text x="${x0+w/2}" y="${y0+h*0.84}" text-anchor="middle" class="chq" pointer-events="none">${[p.q!==S.q?`qk = ${f(p.q,1)}`:'',p.ge?`+g ${f(p.ge,1)}`:''].filter(Boolean).join(' · ')}</text>`;}
    const[xq,yq,wq,hq]=trBoite(R2.TR,p,D,X,Y,s),cx=xq+wq/2,cy=yq+hq/2;
    if(mode==='fer'){const t=S.T[k],sx=p.sx,fs=Math.max(8.5,Math.min(11,wq/14)),B='#1f5fa8';
      const hs=`${sx?t.s.prop:t.l.prop}`,vs=`${sx?t.l.prop:t.s.prop}`,yb=yq+hq*0.82,xb=xq+wq*0.5,hl=`paint-order="stroke" stroke="#fbfbf9" stroke-width="3"`;
      o+=`<path d="M${xq+6},${yb-5}v5H${xq+wq-6}v-5" fill="none" stroke="${B}" stroke-width="1.6"/><text x="${xq+wq*0.5}" y="${yb-4}" font-size="${fs}" fill="${B}" text-anchor="middle" ${hl}>${hs}</text>`;
      o+=`<path d="M${xb-5},${yq+6}h5V${yq+hq-6}h-5" fill="none" stroke="${B}" stroke-width="1.6"/><text x="${xb-4}" y="${yq+hq*0.47}" font-size="${fs}" fill="${B}" text-anchor="middle" transform="rotate(-90 ${xb-4} ${yq+hq*0.47})" ${hl}>${vs}</text>`;
      o+=`<text x="${xq+wq*0.5}" y="${yq+hq*0.17}" font-size="${fs+2}" font-weight="700" fill="#222" text-anchor="middle" ${hl}>${m2Nom(k)}</text><text x="${xq+wq*0.5}" y="${yq+hq*0.17+fs+2}" font-size="${fs-1}" fill="#555" text-anchor="middle" ${hl}>h = ${D.h_dalle}</text>`;}
    else{o+=`<text x="${cx}" y="${cy-4}" font-size="13" font-weight="700" text-anchor="middle" fill="#333">${m2Nom(k)}</text>`;
      if(mode==='dalle'&&!m2Cache())o+=`<text x="${cx}" y="${cy+12}" font-size="10" text-anchor="middle" fill="#444">Ms ${f(p.Ms,1)} · Ml ${f(p.Ml,1)}</text>`;}}
  /* chapeaux sur appuis (plan de ferraillage) */
  if(mode==='fer'){const R0='#c0392b',fs=Math.max(8.5,Math.min(10.5,Math.min(...D.lx)*s/16));for(const a of S.A){const ap=a.fe;if(!ap)continue;const ext=a.ext*s;
      if(a.dir==='x'){const x=X(D.X[a.i]),y=Y(D.Y[a.j])-D.ly[a.j]*s*0.36;o+=`<path d="M${x-ext},${y+5}v-5H${x+ext}v5" fill="none" stroke="${R0}" stroke-width="1.8"/><text x="${x}" y="${y-4}" font-size="${fs}" text-anchor="middle" fill="${R0}" paint-order="stroke" stroke="#fbfbf9" stroke-width="3">${ap.prop}</text>`;}
      else{const y=Y(D.Y[a.j]),x=X(D.X[a.i])+D.lx[a.i]*s*0.88;o+=`<path d="M${x+5},${y-ext}h-5V${y+ext}h5" fill="none" stroke="${R0}" stroke-width="1.8"/><text x="${x-4}" y="${y}" font-size="${fs}" text-anchor="middle" fill="${R0}" paint-order="stroke" stroke="#fbfbf9" stroke-width="3" transform="rotate(-90 ${x-4} ${y})">${ap.prop}</text>`;}}}
  if(mode==='fer'){const R0='#c0392b',fs=Math.max(8,Math.min(9.5,Math.min(...D.lx)*s/17)),h0=`fill="${R0}" text-anchor="middle" paint-order="stroke" stroke="#fbfbf9" stroke-width="3" font-size="${fs}"`;for(const r of S.riv){const e=(r.b/2+r.ln)*s*r.sg;
      if(r.dir==='x'){const x=X(D.X[r.i]),y=Y(D.Y[r.j])-D.ly[r.j]*s*.3;o+=`<path d="M${x},${y+4}v-4H${x+e}v4" fill="none" stroke="${R0}" stroke-width="1.4"/><text x="${x+r.sg*(r.b/2*s+3)}" y="${y-3}" ${h0.replace('middle',r.sg>0?'start':'end')}>${r.prop}</text>`;}
      else{const y=Y(D.Y[r.j]),x=X(D.X[r.i])+D.lx[r.i]*s*.28;o+=`<path d="M${x+4},${y}h-4V${y-e}h4" fill="none" stroke="${R0}" stroke-width="1.4"/><text x="${x-3}" y="${y-r.sg*(r.b/2*s+3)}" ${h0.replace('middle',r.sg>0?'start':'end')} transform="rotate(-90 ${x-3} ${y-r.sg*(r.b/2*s+3)})">${r.prop}</text>`;}}}
  /* poutres et poteaux */
  const bt=p=>R2.B.find(b=>b.list.includes(p));if(D.vd){for(let i=0;i<=D.nx;i++)o+=`<path d="M${X(D.X[i])},${Y(0)}V${Y(Y0)}" class="axv"/>`;for(let j=0;j<=D.ny;j++)o+=`<path d="M${X(0)},${Y(D.Y[j])}H${X(X0)}" class="axv"/>`;}
  for(const p of R2.PX){const b=bt(p),sel=M2.pick&&M2.pick.t==='kl'&&b&&M2.pick.k===b.nom;o+=`<path d="M${X(p.X0[0]*1000)},${Y(D.Y[p.k])}H${X(p.X0[p.n]*1000)}" stroke="${sel?'#ef9f1f':'#5f7f8c'}" stroke-width="${Math.max(3,D.b_x*s)}" data-m2pk="kl:${b?b.nom:''}" style="cursor:pointer"/>`;}
  for(const p of R2.PY){const b=bt(p),sel=M2.pick&&M2.pick.t==='kl'&&b&&M2.pick.k===b.nom;o+=`<path d="M${X(D.X[p.k])},${Y(p.X0[0]*1000)}V${Y(p.X0[p.n]*1000)}" stroke="${sel?'#ef9f1f':'#5f7f8c'}" stroke-width="${Math.max(3,D.b_y*s)}" data-m2pk="kl:${b?b.nom:''}" style="cursor:pointer"/>`;}
  const cs=Math.max(7,D.poteau*s);for(const c of R2.pot.cols){o+=`<rect x="${X(c.x)-cs/2}" y="${Y(c.y)-cs/2}" width="${cs}" height="${cs}" fill="#15323e"/>`;if(mode==='pot'&&!m2Cache())o+=`<text x="${X(c.x)+cs/2+3}" y="${Y(c.y)-cs/2-2}" font-size="9.5" fill="#15323e">${f(c.N,0)}</text>`;}
  o+=m2DecSvg(D,R2.pot.cols,X,Y,cs);
  if(mode!=='fer')for(const c of(S.CP?S.CP.C:[])){for(const p of c.d==='x'?R2.PX:R2.PY){if(p.k!==c.k)continue;const p0=p.X0[0]*1000,p1=p.X0[p.n]*1000;if(c.d==='x'){const yy=Y(D.Y[c.k]);o+=`<line x1="${X(p0)}" x2="${X(p1)}" y1="${yy}" y2="${yy}" class="clo" style="stroke:#d35400;stroke-width:5;stroke-dasharray:10 6;opacity:1" pointer-events="none"/>`;}else{const xx=X(D.X[c.k]);o+=`<line x1="${xx}" x2="${xx}" y1="${Y(p0)}" y2="${Y(p1)}" class="clo" style="stroke:#d35400;stroke-width:5;stroke-dasharray:10 6;opacity:1" pointer-events="none"/>`;}}}
  if(S.CP&&S.CP.actif)o=`<defs><pattern id="m2hchg" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#0b4f66" stroke-width="1.2" opacity=".35"/></pattern></defs>`+o;
  o+=trSvg(R2.TR,X,Y,s,{fer:mode==='fer',nu:mode!=='fer',fs:11.5});
  /* axes et cotes */
  for(let i=0;i<=D.nx;i++)o+=`<circle cx="${X(D.X[i])}" cy="${Y(0)+26}" r="11" fill="#fff" stroke="#0b4f66" stroke-width="1.2"/><text x="${X(D.X[i])}" y="${Y(0)+30}" font-size="12" font-weight="600" text-anchor="middle" fill="#0b4f66">${i+1}</text>`;
  for(let j=0;j<=D.ny;j++)o+=`<circle cx="${X(0)-26}" cy="${Y(D.Y[j])}" r="11" fill="#fff" stroke="#0b4f66" stroke-width="1.2"/><text x="${X(0)-26}" y="${Y(D.Y[j])+4}" font-size="12" font-weight="600" text-anchor="middle" fill="#0b4f66">${m2Lt(j)}</text>`;
  o+=m2Dims(D,X,Y,X0,Y0,10,12);
  return mode==='fer'?`<g data-ac="d">${o}</g>`:o;}
/* ---------- onglets ---------- */
const m2Num=(k,lab,u,step)=>{const[a,b]=M2LIM[k]||[0,1e9];return`<label class="m2f"><span>${esc(lab)}${u?` <small>${uLab(u)}</small>`:''}</span><input type="number" data-m2i="${k}"${uAttr(u,M2.I[k],a,b,step||'any')}></label>`;};
const m2SelL=(k,lab,O)=>`<label class="m2f"><span>${esc(lab)}</span><select data-m2i="${k}">${Object.entries(O).map(([v,l])=>`<option value="${v}"${String(M2.I[k])===String(v)?' selected':''}>${esc(t(l))}</option>`).join('')}</select></label>`;
const m2Sel=(k,lab,L)=>`<label class="m2f"><span>${esc(lab)}</span><select data-m2i="${k}">${L.map(v=>`<option${String(M2.I[k])===String(v)?' selected':''}>${v}</option>`).join('')}</select></label>`;
function m2Dalle(){const S=M2.R.S,pk=M2.pick&&M2.pick.t==='lb'?S.T.find(t=>t.key===M2.pick.k):null;return m2DalleTete()+m2DalleDet(pk||S.T[0])+m2DalleApp();}
function m2DalleTete(){const R2=M2.R,D=R2.D,S=R2.S;
  return`<div class="ih"><div><h1>${t('Dalles LB : calcul à deux sens')}</h1><p class="sub">${t('Méthode élastique : chaque panneau est lu dans le tableau des dalles selon ses appuis et le rapport de ses côtés. Un bord continu compte comme encastré, un bord de rive comme appuyé.')}</p></div></div>
  <h3>${t('Charges de la dalle')}</h3>${lignes([[t('Charge')],[t('Calcul')],['kN/m²',1]],[[t('Poids propre'),`25 × ${f(D.h_dalle/1000,3)}`,f(S.g0,2)],[t('Revêtement'),`20 × ${f(D.eR,3)}`,f(S.gR,2)],[t('Enduit'),`17 × ${f(D.eE,3)}`,f(S.gE,2)],[`<b>g</b>`,'',`<b>${f(S.g,2)}</b>`],['q','',f(S.q,2)],[`G = ${f(D.gG,1)} g`,'',f(S.G,2)],[`Q = ${f(D.gQ,1)} q`,'',f(S.Q,2)]])}
  <h3>${t('Types de panneaux')}</h3><p class="mut stx">${t('Clé des appuis : nombre de bords longs encastrés, puis nombre de bords courts encastrés.')}${M2DOC?'':' '+t('Clique un type pour voir son calcul.')}</p>
  ${lignes([[t('Panneau')],[t('Type')],[t('Clé')],['Nb',1],['Ms',1],['Ml',1],[t('Sens court')],[t('Sens long')]],S.T.map((t2,i)=>[`<button class="lnk" data-m2pk="lb:${t2.key}">${m2Nom(i)}</button>`,esc(t(M2TYP[t2.typ]))+(t2.spec?`<br><small class="mut">${m2ChTxt(t2.p)}</small>`:''),t2.ck,t2.nb,f(t2.p.Ms,2),f(t2.p.Ml,2),t2.s.prop,t2.l.prop]))}
  <p class="mut stx">${t('Ms, Ml : moments en travée dans le sens court et le sens long, en kN·m/m.')}</p>`;}
function m2DalleDet(T0){const R2=M2.R,D=R2.D,S=R2.S,nu=D.nu,p=T0.p,c=p.c,c0=p.c0,i0=S.T.indexOf(T0);
  const cp=(a,b)=>`${f(a,4)} + ${f(nu,1)} × ${f(b,4)}`;
  return`<h3>${t('Calcul de {0}',m2Nom(i0))} · ${esc(t(M2TYP[T0.typ]))}</h3>
  <div class="facts">${fact(t('Côtés'),`${f(p.ls/1000,2)} × ${f(p.ll/1000,2)}`,'m')}${fact(t('Rapport'),f(p.r,3),'')}${fact(t('Appuis (clé)'),T0.ck,'')}${T0.spec?fact(t('Charges du panneau'),`g = ${f(p.g,2)} · q = ${f(p.q,2)}`,'kN/m²'):''}</div>
  ${say(esc(t('Travée, charge en damier : g + q/2 sur tous les panneaux avec les bords continus encastrés, plus ±q/2 avec les quatre bords appuyés. Correction de Poisson : m(ν) = m + ν m′, avec ν = 0,2.')))}
  ${lignes([[t('Grandeur')],[t('Valeur'),1]],[
    [`${t('Coefficients, cas {0}',T0.ck)}<br><small class="mut">${t('sens court')} ${cp(c.mxmax,c.mymax)} · ${t('sens long')} ${cp(c.mymax,c.mxmax)}</small>`,''],
    [`${t('Coefficients, 4 bords appuyés')}<br><small class="mut">${t('sens court')} ${cp(c0.mxmax,c0.mymax)} · ${t('sens long')} ${cp(c0.mymax,c0.mxmax)}</small>`,''],
    [`Ms<br><small class="mut">[(${cp(c.mxmax,c.mymax)}) × ${f(p.G+p.Q/2,2)} + (${cp(c0.mxmax,c0.mymax)}) × ${f(p.Q/2,2)}] × ${f(p.ls/1000,2)}²</small>`,`<b>${f(p.Ms,2)}</b>`],
    [`Ml<br><small class="mut">[(${cp(c.mymax,c.mxmax)}) × ${f(p.G+p.Q/2,2)} + (${cp(c0.mymax,c0.mxmax)}) × ${f(p.Q/2,2)}] × ${f(p.ls/1000,2)}²</small>`,`<b>${f(p.Ml,2)}</b>`],
    [`${t('Appui, bord long')}<br><small class="mut">${c.mxp?`${f(c.mxp,4)} × ${f(p.G+p.Q,2)} × ${f(p.ls/1000,2)}²`:t('bord appuyé')}</small>`,c.mxp?f(p.Mps,2):'0'],
    [`${t('Appui, bord court')}<br><small class="mut">${c.myp?`${f(c.myp,4)} × ${f(p.G+p.Q,2)} × ${f(p.ls/1000,2)}²`:t('bord appuyé')}</small>`,c.myp?f(p.Mpl,2):'0']])}
  <p class="mut stx">${t('Moments en kN·m/m. Coefficients du tableau des dalles (ν = 0), pris au maximum dans le panneau.')}</p>
  ${lignes([[t('Direction')],['h0 (mm)',1],['M',1],['αs',1],['As',1],[t('Retenu')]],[[t('Sens court'),T0.s.h0,f(T0.s.M,2),f(T0.s.alpha_s,4),f(T0.s.As_ret,0),`${T0.s.prop}${m2Mk(T0.s)} (${f(T0.s.Apr,0)})`],[t('Sens long'),T0.l.h0,f(T0.l.M,2),f(T0.l.alpha_s,4),f(T0.l.As_ret,0),`${T0.l.prop}${m2Mk(T0.l)} (${f(T0.l.Apr,0)})`]])}
  <p class="mut stx">${t('Hauteurs utiles : h0 = h − 20 mm dans le sens court, h − 30 mm dans le sens long, car les barres du sens court sont placées à l’extérieur. As minimal : {0} mm²/m.',f(S.Asmin,0))}${D.dCs?' '+t('Classe d’environnement {0} : enrobage {1} mm, donc h0 diminue de {2} mm.',ENVNOM(D.env),D.cS,D.dCs):''}</p>
`;}
function m2DalleApp(){const S=M2.R.S;return`<h3>${t('Moments sur appuis')}</h3>${say(esc(t('Sur un appui intérieur, on charge g + q partout et on encastre les bords continus. Si les deux panneaux voisins donnent des moments différents, on prend leur moyenne.')))}
  ${lignes([[t('Flexion')],['Nb',1],[t('Panneau 1'),1],[t('Panneau 2'),1],[t('Moyenne'),1],[t('Retenu')]],['x','y'].map(d=>S.appuis[d]).filter(Boolean).map((a,i)=>[a.ex.dir==='x'?t('en x (appuis des files 2, 3…)'):t('en y (appuis des files B, C…)'),a.nb,f(a.ex.m1,2),f(a.ex.m2,2),f(a.M,2),`<span data-ac="d">${a.prop}</span>${m2Mk(a)} (${f(a.Apr,0)})`]))}`;}
function m2Poutres(){const R2=M2.R,pk=M2.pick&&M2.pick.t==='kl'?R2.B.find(b=>b.nom===M2.pick.k):null;return m2PoutresTete()+m2PoutreDet(pk||R2.B[0]);}
function m2PoutresTete(){const R2=M2.R;
  return`<div class="ih"><div><h1>${t('Poutres KL : charges en triangle et en trapèze')}</h1><p class="sub">${t('Chaque panneau se partage entre ses quatre poutres par des lignes à 45°. Le grand côté reçoit un trapèze, le petit côté un triangle. Les poutres sont continues sur les poteaux et calculées en élastique.')}</p></div></div>
  <h3>${t('Types de poutres')}</h3>${lignes([[t('Poutre')],['b × h'],[t('Travées')],['Nb',1],[t('Charge')]],R2.B.map(b=>[`<button class="lnk" data-m2pk="kl:${esc(b.nom)}">${esc(m2BN(b.nom))}</button>`,`${b.b} × ${b.h}`,`${b.n} × ${f(b.L/1000,2)} m`,b.nb,t(b.list[0].F.tri?'triangle':'trapèze')+(b.list[0].cotes===2?' ×2':'')]))}`;}
function m2PoutreDet(B0){const R2=M2.R,D=R2.D,S=R2.S,l0=B0.list.reduce((a,b)=>b.gG+b.qQ>a.gG+a.qQ?b:a),F=l0.F,sp=l0.spec||l0.irr,L0=l0.Ls[0],c0=l0.grp[0][0]?l0.grp[0][0].c:l0.c;
  const W=380,H=120,m=20,sx=(W-2*m)/L0,pp=60,yb=96,shape=F.tri?`M${m},${yb}L${m+L0/2*sx},${yb-pp}L${W-m},${yb}Z`:`M${m},${yb}L${m+F.a*sx},${yb-pp}L${W-m-F.a*sx},${yb-pp}L${W-m},${yb}Z`;
  const eqy=yb-pp*F.eq/F.p;
  const svg=`<svg viewBox="0 0 ${W} ${H}" class="m2ld"><path d="${shape}" fill="#f5b041" fill-opacity=".45" stroke="#b07d12"/><path d="M${m},${eqy}H${W-m}" stroke="#0b4f66" stroke-dasharray="5 3" stroke-width="1.6"/><path d="M${m},${yb}H${W-m}" stroke="#333" stroke-width="3"/><path d="M${m},${yb+2}l-6,10h12zM${W-m},${yb+2}l-6,10h12z" fill="#333"/>
    <text x="${W/2}" y="${yb-pp-6}" font-size="11" text-anchor="middle">p = w × ${f(Math.min(L0,c0)/2,2)} m</text><text x="${W-m}" y="${eqy-4}" font-size="11" text-anchor="end" fill="#0b4f66">${F.tri?'5p/8':'(1 − 2α² + α³) p'}</text></svg>`;
  return`  <h3>${esc(m2BN(B0.nom))} · ${t('charge venant de la dalle')}</h3>${svg}
  ${lignes([[t('Grandeur')],[t('Calcul')],[t('Valeur'),1]],[
    [t('Forme'),F.tri?t('triangle : travée ≤ côté du panneau'):t('trapèze, α = {0} / {1}',f(F.a,2),f(L0,2)),F.tri?'':`α = ${f(F.al,3)}`],
    [t('Charge équivalente pour w = 1'),F.tri?`5/8 × ${f(F.p,3)}`:`(1 − 2 × ${f(F.al,3)}² + ${f(F.al,3)}³) × ${f(F.p,3)}`,f(F.eq,3)+' m'],
    [t('Côtés chargés'),'',l0.cotes],[t('Poids propre (avec enduit)'),'',f(l0.own,2)+' kN/m'],...(l0.wc?[[t('Cloison sur cette poutre'),'',f(l0.wc,2)+' kN/m']]:[]),
    ...(sp?(()=>{const tm=l0.gGt.reduce((a,g,t)=>g+l0.qQt[t]>l0.gGt[a]+l0.qQt[a]?t:a,0);const gs=l0.grp[tm];return[[t('G équivalent'),`${f(D.gG,1)} × ${l0.wc?`(${f(l0.own,2)} + ${f(l0.wc,2)})`:f(l0.own,2)} + ${gs.map(o=>`${f(o.F.eq,3)} × ${f(o.G,2)}`).join(' + ')}`,f(l0.gGt[tm],2)+' kN/m'],[t('Q équivalent'),gs.map(o=>`${f(o.F.eq,3)} × ${f(o.Q,2)}`).join(' + '),f(l0.qQt[tm],2)+' kN/m']];})()
    :[[t('G équivalent'),`${f(D.gG,1)} × ${f(l0.own,2)} + ${l0.cotes} × ${f(F.eq,3)} × ${f(S.G,2)}`,f(l0.gG,2)+' kN/m'],[t('Q équivalent'),`${l0.cotes} × ${f(F.eq,3)} × ${f(S.Q,2)}`,f(l0.qQ,2)+' kN/m']])])}
  ${sp?`<p class="mut stx"><b>!</b> ${t(l0.spec?'Charges particulières : le type est calculé avec sa file la plus chargée ({0}), travée par travée, avec les charges exactes des panneaux de part et d’autre. Les lignes G et Q ci-dessus montrent sa travée la plus chargée.':'Trame libre : chaque travée a sa portée et ses panneaux, donc sa propre charge (triangle ou trapèze de chaque côté) ; file la plus chargée : {0}. Les lignes G et Q ci-dessus montrent sa travée la plus chargée.',m2FileNom(l0.dir,l0.k))}${l0.irr?' '+t('Portées : {0} m.',l0.Ls.map(v=>f(v,2)).join(' + ')):''}</p>`:''}
  ${say(esc(t('Les moments sur appui se calculent avec la charge uniforme équivalente (équation des trois moments, Q placé travée par travée pour trouver le cas le plus défavorable). Les moments en travée et les efforts tranchants se calculent ensuite avec la charge réelle, triangle ou trapèze, et ces moments d’appui.')))}
  <h3>${t('Ferraillage')}</h3><p class="mut stx">${t('En travée : section en T, b′f = {0} mm, Mf = {1} kN·m. Sur appui : moment au nu du poteau, section rectangulaire.',f(B0.bf,0),f(B0.MT1,1))}</p>
  ${lignes([[t('Section')],['M (kN·m)',1],['b (mm)',1],['h0',1],['αs',1],['As',1],[t('Retenu')]],B0.rows.map(r=>[esc(t(r.section)),f(r.M,1),f(r.b,0),r.h0,f(r.alpha_s,4),f(r.As_ret,0),`${tx(r.prop)}${m2Mk(r)} (${f(r.Apr,0)})`]))}
  <div class="facts">${fact(t('V max'),f(B0.V,1),'kN')}${fact('Vc = 0,7 ft b h0',f(B0.sh.Vc,1),'kN')}${fact(t('Étriers'),esc(B0.sh.txt)+m2Mk(B0.sh),'Vcs = '+f(B0.sh.Vcs,1)+' kN')}${B0.sh.z?fact(t('Zone serrée'),f(B0.sh.z.xc,0),'mm · '+t('puis Φ{0}@{1} : V = {2} ≤ Vcs = {3} kN',B0.sh.z.d,B0.sh.z.s2,f(B0.sh.z.Vxc,1),f(B0.sh.z.Vcs2,1))):''}</div>${m2EpureHTML(B0)}`;}
function m2Poteaux(){const R2=M2.R,D=R2.D,P=R2.pot;
  return`<div class="ih"><div><h1>${t('Poteaux KZ : descente de charges')}</h1><p class="sub">${t('Chaque poteau reçoit les réactions des poutres en x et en y qui s’y appuient, sous g + q partout, plus son poids propre, multipliées par le nombre de niveaux portés.')}</p></div></div>
  ${lignes([[t('Poteau')],['Nb',1],[t('Le plus chargé')],['N (kN)',1]],P.rows.map(r=>[esc(t(r.t==='coin'?'Poteau d’angle':r.t==='rive'?'Poteau de rive':'Poteau intérieur')),r.nb,`${m2Lt(r.j)}${r.i+1}`,f(r.N,0)]))}
  <h3>${t('Compression centrée')}</h3><p class="mut stx">Nu = 0,9 φ (fc A + fy′ As′) ; l0 = ${f(P.l0,0)} mm ; l0/b = ${f(P.l0/D.poteau,2)} ; φ = ${f(P.phi,3)}.</p>
  <div class="facts">${fact(t('N max'),f(P.Nmax,0),'kN')}${fact(t('As requis'),f(P.Asreq,0),'mm²')}${fact(t('As minimal'),f(P.rmin*P.A,0),'mm²')}${fact(t('Retenu'),P.prop+m2Mk(P),f(P.Apr,0)+' mm²')}${fact('Nu',f(P.Nu,0),'kN')}${fact('N / Nu',f(P.Nmax/P.Nu*100,0),'%')}</div>${m2PotFCHTML()}`;}
function m2PotFCHTML(){const R2=M2.R,P=R2.pot;if(!P.fc||!P.fc.length)return'';const TY={coin:'Poteau d’angle',rive:'Poteau de rive','intérieur':'Poteau intérieur'},pos=x=>`${m2Lt(x.j)}${x.i+1}`;
  const mrow=(x,d,lab)=>{const m=x[d];return[lab,f(m.Mg,1),f(m.Md,1),f(m.dM,1),f(m.mu,2),f(m.Mt,1)];};
  const dir=(x,d,lab)=>{const o=x[d];return[lab,f(o.M2,1),o.sans?t('non (§6.2.3)'):`Cm = ${f(o.Cm,2)}<br>ηns = ${f(o.eta,2)}`,f(o.M,1),`${f(o.e0,0)} + ${f(o.ea,0)}<br>= ${f(o.ei,0)}`,f(d==='dy'?x.Nux:x.Nuy,0)];};
  return`<h3>${t('Flexion composée')}</h3><p class="mut stx">${t('Au poteau, les poutres de part et d’autre ne s’équilibrent pas : ΔM = Mg − Md. Le nœud partage ΔM selon les raideurs 4EI/l des poutres et des poteaux ; le poteau sous le plancher reçoit sa part en tête et la moitié en pied. Puis e0 = M / N, le second ordre, ea, et la flexion déviée, comme au Modèle 1 (GB 50010 §6.2.3, §6.2.17, §6.2.21).')}</p>
  <div class="m2ept">${lignes([[t('Poteau')],[t('Sens')],['Mg',1],['Md',1],['ΔM',1],['μ',1],[t('M tête'),1]],P.fc.flatMap(x=>[mrow(x,'mx',`${t(TY[x.t])} ${pos(x)}`),mrow(x,'my','')].map((r,i)=>[r[0],i?'y':'x',...r.slice(1)])))}</div>
  <p class="mut stx">${t('Mg, Md : moments d’encastrement des poutres de part et d’autre (kN·m), avec Q d’un seul côté pour le plus grand écart. μ : part du poteau sous le plancher.')}</p>
  ${P.fc.map(x=>`<h3>${t(TY[x.t])} ${pos(x)} · N = ${f(x.N,0)} kN</h3>`+lignes([[t('Sens')],['M2 (kN·m)',1],[t('2e ordre')],['M (kN·m)',1],['ei = e0 + ea (mm)',1],['Nu (kN)',1]],[dir(x,'dy',t('sens x')),dir(x,'dz',t('sens y'))])
    +`<p class="mut stx">${t('Flexion déviée (GB 50010 §6.2.21) : 1/Nu = 1/Nux + 1/Nuy − 1/Nu0, avec Nu0 = fc A + fy As = {0} kN.',f(x.Nu0,0))} <b>Nu = ${f(x.Nu,0)} kN</b> · N / Nu = <b class="${x.q<=1?'ok':'ko'}">${f(x.q*100,0)} %</b></p>`).join('').replace(/<div class="scroll">/g,'<div class="scroll m2ept">')}`;}
function m2Bilan(){/* pour la note de calcul */const L=M2.R.checks,ko=L.filter(c=>!c.ok);
  return`<div class="ih"><div><h1>${t('Bilan')}</h1><p class="sub">${ko.length?t('{0} point(s) à revoir sur {1} vérifications.',ko.length,L.length):t('Les {0} vérifications passent.',L.length)}</p></div></div>
  ${lignes([[t('Élément')],[t('Vérification')],[t('Valeur')],['']],L.map(c=>[esc(m2BN(c.grp)),esc(c.lab()),esc(c.val)+(c.msg?`<br><small class="mut">${esc(typeof c.msg==='function'?c.msg():t(c.msg))}</small>`:''),c.ok?'<span class="ok">✓</span>':'<span class="ko">!</span>']))}`;}
function m2PlanTab(){return`<div class="ih"><div><h1>${t(M2PFM===1?'Plan 平法 des poutres':M2PFM===2?'Plan 平法 des dalles':'Plan de ferraillage')}</h1><p class="sub">${M2PFM?esc(M2PFLEG(M2PFM===2?'lb':'kl')):t('Barres inférieures dans chaque panneau, dans les deux sens, et chapeaux sur les appuis, prolongés de l/4 de chaque côté.')}</p></div></div>
  ${legH16(M2.R.D,2)}${M2PFM===1?'':`<p class="mut stx" data-c6="1">${ch16(M2.R.D.b_y/2)}</p>`}
  <div class="m2bl">${[[0,'Ferraillage'],[1,'平法 · poutres'],[2,'平法 · dalles']].map(([k,l])=>`<button class="lnk" data-m2pfm="${k}" aria-pressed="${M2PFM===k}">${esc(t(l))}</button>`).join('')}</div>
  ${M2PFM===1?`<h3>${t('Tableau des poteaux')}</h3>${m2PfCols()}`:''}
  ${lignes([[t('Panneau')],[t('Type')],['Nb',1],[t('B en x')],[t('B en y')]],M2.R.S.T.map((t2,i)=>[m2Nom(i),esc(t(M2TYP[t2.typ])),t2.nb,t2.p.sx?t2.s.prop:t2.l.prop,t2.p.sx?t2.l.prop:t2.s.prop]))}
  ${lignes([[t('Poutre')],['b × h'],[t('Barres')],[t('Étriers')]],M2.R.B.map(b=>[esc(m2BN(b.nom)),`${b.b} × ${b.h}`,b.rows.map(r=>`${esc(t(r.section))} : ${esc(tx(r.prop))}`).join('<br>'),b.sh.txt]))}`;}
function m2NoteTab(){const F=[['m2note','Note de calcul','Données, dalles, poutres, poteaux, bilan et plan.'],['m2fer','Fiche de ferraillage','Plan de ferraillage et barres de chaque élément.']];
  return tel9(F,M2FICHE,'m2fk');}
function m2FerDoc(){M2DOC=true;try{return m2FerDocIn();}finally{M2DOC=false;}}
function m2FerDocIn(){const R2=M2.R,D=R2.D,S=R2.S,dt=new Date().toLocaleDateString(LOC[LANG],{year:'numeric',month:'long',day:'numeric'}),sec=(h,c)=>`<section class="fpart"><h2 class="fh2">${esc(h)}</h2>${c}</section>`;
  return`<div class="fw"><div class="fhd"><span class="lg">${ic('grid')}</span><div><b>SK DESIGN</b><span>${esc(t('Modèle 2 · Dalle bidirectionnelle'))} · GB 50010-2010</span></div></div><h1>${esc(t('Fiche de ferraillage'))}</h1><p class="fsub">${esc(t('Plancher à dalles portant dans deux sens'))} · ${esc(dt)}</p>
  ${sec(t('Plan de ferraillage'),feuille10(2,560,m2Plan(760,560,'fer'),t('Plan de ferraillage'),1,3))}
  ${sec(t('Plan 平法 des poutres · notation 22G101'),feuille10(2,560,m2Pf(760,560,'kl'),t('Plan 平法 des poutres'),2,3)+`<p class="fsub">${esc(M2PFLEG('kl'))}</p>`+m2PfCols())}
  ${sec(t('Plan 平法 des dalles · notation 22G101'),feuille10(2,560,m2Pf(760,560,'lb'),t('Plan 平法 des dalles'),3,3)+`<p class="fsub">${esc(M2PFLEG('lb'))}</p>`)}
  ${sec(t('Dalles LB'),lignes([[t('Panneau')],[t('Type')],['Nb',1],[t('B en x')],[t('B en y')]],S.T.map((t2,i)=>[m2Nom(i),esc(t(M2TYP[t2.typ])),t2.nb,t2.p.sx?t2.s.prop:t2.l.prop,t2.p.sx?t2.l.prop:t2.s.prop]))+lignes([[t('Chapeaux')],[t('Retenu')]],['x','y'].map(d=>S.appuis[d]).filter(Boolean).map(a=>[a.ex.dir==='x'?t('en x (appuis des files 2, 3…)'):t('en y (appuis des files B, C…)'),a.prop])))}
  ${sec(t('Poutres KL'),lignes([[t('Poutre')],['b × h'],['Nb',1],[t('Barres')],[t('Étriers')]],R2.B.map(b=>[esc(m2BN(b.nom)),`${b.b} × ${b.h}`,b.nb,b.rows.map(r=>`${esc(t(r.section))} : ${esc(tx(r.prop))}`).join('<br>'),b.sh.txt])))}
  ${sec(t('Poteaux KZ'),lignes([[t('Poteau')],['Nb',1],[t('Barres')]],[[`${D.poteau} × ${D.poteau}`,R2.pot.cols.length,R2.pot.prop]]))}
  ${(()=>{const N=m2Nomenc();return sec(t('Nomenclature des armatures'),m2NomTable(N,'tout')+m2Recap(N)+`<p class="fsub">${esc(M2NOTE())}</p>`);})()}
  ${sec(t('Éléments un par un'),`<svg viewBox="0 0 760 560" style="width:100%;height:auto;display:block">${m2PlanElem(760,560)}</svg>`+m2ElemDoc())}</div>`;}
/* ---------- rendu dans la même disposition que le Modèle 1 : phases, étapes, vue à gauche, panneau à droite ---------- */
const M2STEPS=[['donnees','grid','Données'],['bilan','bil','Résultats'],['dalle','slab','Dalles LB'],['poutres','beam','Poutres KL'],['poteaux','col','Poteaux KZ'],
  ['plan','plan','Plan de ferraillage'],['elem','beam2','Éléments un par un'],['nom','tab','Nomenclature'],['3d','cube','3D'],['eff','mom','Efforts'],['def','wave','Déformée'],['note','down','Télécharger'],['iso','beam','Élément isolé']];
const M2FLOW=M2STEPS.slice(0,12).map(x=>x[0]);
const M2PH=[['Données',['donnees']],['Résultats',['bilan']],['Calcul',['dalle','poutres','poteaux']],['Plans',['plan','elem','nom']],['3D',['3d','eff','def','iso']],['Télécharger',['note']]];
let M2FICHE='m2note',M2PFM=0;
const m2Idx=k=>M2STEPS.findIndex(x=>x[0]===k),m2PhOf=k=>Math.max(0,M2PH.findIndex(p=>p[1].includes(k)));
let M2EV=false;
/* zoom et déplacement du plan 2D */
const M2Z={s:1,x:380,y:280};
/* cadre du dessin : ajusté à ce qui est vraiment dessiné, pour qu'il remplisse l'écran */
const CAD10={x:0,y:0,w:760,h:560};
function cadre10(){const g=document.querySelector('#view .m2pv svg[data-zm]');if(!g)return;let b=null;try{b=g.getBBox();}catch(e){}if(!b||b.width<40||b.height<40)return;const T6V=document.body.dataset.t6,tb=modAct()===2?M2.tab:modAct()===3?M3.tab:XM.tab;if(T6V==='res')rouge10(g);g.parentNode.classList.toggle('pl11',tb==='plan');if(tb==='plan'){Object.assign(CAD10,feuilleVue10(g,b));g.setAttribute('viewBox',m2Vb());return;}
  const m=12,w=Math.max(b.width+2*m,420),h=b.height+2*m;
  Object.assign(CAD10,{x:b.x+b.width/2-w/2,y:b.y-m,w,h});g.setAttribute('viewBox',m2Vb());}
function m2Vb(){const C=CAD10,w=C.w/M2Z.s,h=C.h/M2Z.s;M2Z.x=Math.max(C.x+w/2,Math.min(C.x+C.w-w/2,M2Z.x));M2Z.y=Math.max(C.y+h/2,Math.min(C.y+C.h-h/2,M2Z.y));return`${(M2Z.x-w/2).toFixed(1)} ${(M2Z.y-h/2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;}
function m2Zoom(f,cx,cy){const s0=M2Z.s,s1=Math.max(1,Math.min(8,s0*f));if(cx!=null){M2Z.x=cx+(M2Z.x-cx)*s0/s1;M2Z.y=cy+(M2Z.y-cy)*s0/s1;}M2Z.s=s1;const g=document.querySelector('#view svg[data-zm]');if(g)g.setAttribute('viewBox',m2Vb());}
function m2SvgPt(g,e){const r=g.getBoundingClientRect(),vb=g.viewBox.baseVal,k=Math.min(r.width/vb.width,r.height/vb.height),ox=(r.width-vb.width*k)/2,oy=(r.height-vb.height*k)/2;return[vb.x+(e.clientX-r.left-ox)/k,vb.y+(e.clientY-r.top-oy)/k,k];}
let M2DR=null;
function m2ZoomEv(){const v=$('#view');
  v.addEventListener('wheel',e=>{if(!M2.on&&!M3.on&&!XON)return;const g=e.target.closest('svg[data-zm]');if(!g)return;e.preventDefault();const[x,y]=m2SvgPt(g,e);m2Zoom(e.deltaY<0?1.2:1/1.2,x,y);},{passive:false});
  v.addEventListener('pointerdown',e=>{if(!M2.on&&!M3.on&&!XON)return;const g=e.target.closest('svg[data-zm]');if(!g||M2Z.s<=1)return;const[, ,k]=m2SvgPt(g,e);M2DR={x:e.clientX,y:e.clientY,cx:M2Z.x,cy:M2Z.y,k};g.setPointerCapture(e.pointerId);g.style.cursor='grabbing';});
  v.addEventListener('pointermove',e=>{if(!M2DR)return;M2Z.x=M2DR.cx-(e.clientX-M2DR.x)/M2DR.k;M2Z.y=M2DR.cy-(e.clientY-M2DR.y)/M2DR.k;const g=document.querySelector('#view svg[data-zm]');if(g)g.setAttribute('viewBox',m2Vb());});
  const up=()=>{if(!M2DR)return;M2DR=null;const g=document.querySelector('#view svg[data-zm]');if(g)g.style.cursor='';};v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);}
function m2StepsHTML(){return t6HTML('m2ph',m2PhOf(M2.tab),M2.R.checks.filter(c=>!c.ok).length);}
function m2Nav(){const s=M2.tab==='iso'?'3d':M2.tab,i=M2FLOW.indexOf(s),nm=k=>esc(t(M2STEPS[m2Idx(k)][2])),p=M2FLOW[i-1],n=M2FLOW[i+1];return`<div class="snav">${p?`<button data-m2step="${p}">← ${nm(p)}</button>`:'<span></span>'}${n?`<button class="go" data-m2step="${n}">${s==='donnees'?t('Voir les résultats'):nm(n)} →</button>`:''}</div>`;}
function m2Render(){if(!M2.on)return;const tab=M2.tab;
  if(!M2EV){M2EV=true;for(const q of['#steps','#insp','#view','#views','#tb3','#tp3'])$(q).addEventListener('click',m2Click);for(const q of['#insp','#view','#tp3']){$(q).addEventListener('change',m2Change);$(q).addEventListener('input',m2Range);}$('#insp').addEventListener('input',m2Input);if(!M3EV)m2ZoomEv();}
  document.documentElement.lang=LANG==='zh'?'zh-CN':LANG;head6(`${t('Modèle {0}',2)} · ${projNom()}`);const j=m2PhOf(tab);
  $('#steps').innerHTML=m2StepsHTML();views6(j,'m2step',tab,M2PH[j][1].map(k=>[k,M2STEPS[m2Idx(k)][2]]),M2T.aff,t(j===5?'Aperçu du document':'Plan du plancher'));$('#hint').textContent=tab==='note'||tab==='nom'?'':t(['3d','iso','eff','def'].includes(tab)?'Glisser : tourner · molette : zoom':'Clique un élément du dessin pour voir son calcul');
  m2View();m2Insp();m2HistUI();modNote(2);tb3Render();}
function m2Insp(){const tab=M2.tab,body={donnees:m2Donnees,dalle:()=>m2Etape('dalle'),poutres:()=>m2Etape('poutres'),poteaux:()=>m2Etape('poteaux'),bilan:m2Res,plan:m2PlanTab,elem:m2InspElem,nom:m2InspNom,'3d':m2Insp3D,iso:m2InspIso,eff:m2InspEff,def:m2InspDef,note:m2NoteTab}[tab]();
  const el=$('#insp');el.innerHTML=body+m2Nav();il11();el.classList.remove('one');cut6(el);m2CorUpd();}
function m2View(){const tab=M2.tab,v=$('#view');free3D();
  if(tab==='iso'){v.className='view isov';if(effW()<=860&&!FULL)v.style.height='auto';m2IsoNorm();
    v.innerHTML=`<div class="iso3"><div class="ov tl"><div class="chip" id="hov"></div></div></div><div class="iso2">${m2Iso2D()}</div>`;
    const sl=v.querySelector('.iso3');if(!ensure3D()){sl.innerHTML=`<p style="color:#fff;padding:20px">${t('La vue 3D n’a pas pu démarrer sur cet appareil.')}</p>`;return;}attach3D(sl);const w=sl.clientWidth,h=sl.clientHeight;if(w&&h){V3.r.setSize(w,h);V3.c.aspect=w/h;V3.c.updateProjectionMatrix();}m2Build('iso');return;}
  v.style.height=effW()<=860&&!FULL&&['3d','eff','def'].includes(tab)?'440px':'';
  if(['3d','eff','def'].includes(tab)){v.className='view dark';VW='iso';
    const sim=`<div class="simbar"><button data-m2play="1">▶ ${t(tab==='eff'?'Mise en charge progressive':'Charger jusqu’à la rupture')}</button><label>${t('Charge')} <input type="range" min="0" max="100" value="${Math.round(Math.min(1,M2V.load)*100)}" data-m2rg="load"> <b id="m2vl">${Math.round(M2V.load*100)} %</b></label>${tab==='def'?`<label>${t('Amplification')} <input type="range" min="10" max="200" value="${M2V.amp}" data-m2rg="amp"> <b id="m2va">× ${Math.round(M2V.ampK||0)}</b></label>`:''}</div>`;
    v.innerHTML=tab==='3d'?m2Bar3D():`<div class="ov tl">${tab==='eff'?segM2('m2e',M2V.eff,[['M','Moments M'],['V','Tranchants V']]):''}<div class="chip" id="phase"></div><div class="chip" id="hov"></div></div>${sim}`;
    if(!ensure3D()){v.innerHTML=`<p style="color:#fff;padding:20px">${t('La vue 3D n’a pas pu démarrer sur cet appareil.')}</p>`;return;}attach3D(v);
    m2Build(tab==='3d'?M2T.aff:tab);m2Phase();const va=$('#m2va');if(va)va.textContent='× '+Math.round(M2V.ampK||0);return;}
  if(tab==='note'){v.style.height='';ap9(v,M2FICHE,()=>M2.on&&M2.tab==='note');return;}
  if(tab==='nom'){v.className='view';v.innerHTML=`<div class="m2pv m2tv"><h3>${t('Nomenclature')}</h3>${m2NomTable(m2Nomenc(),M2NF)}</div>`;return;}
  v.className='view';const mode=tab==='dalle'?'dalle':tab==='plan'?(M2PFM===1?'pf':M2PFM===2?'pflb':'fer'):tab==='poteaux'?'pot':'base';
  v.innerHTML=`<div class="m2pv"><div class="m2zb"><button data-m2z="1" aria-label="${esc(t('Zoom avant'))}">+</button><button data-m2z="-1" aria-label="${esc(t('Zoom arrière'))}">−</button><button data-m2z="0" aria-label="${esc(t('Vue entière'))}">⤢</button></div><svg data-zm viewBox="${m2Vb()}" role="img" aria-label="${esc(t('Plan du plancher'))}">${tab==='elem'?m2PlanElem(760,560):((z,q)=>m2Plan(...z,q&&IL.et?'base':mode))(ilTaille(v),mode==='dalle'&&ilOn()&&effW()>860)}</svg><p class="mut stx">${tab==='elem'?t('Clique une poutre, un poteau ou un panneau pour voir son ferraillage. Chaque couleur de poutre est un nom KL.'):mode==='fer'?t('En bleu : barres inférieures, dans les deux sens. En rouge : chapeaux sur les appuis.'):Object.entries(M2TYP).map(([k,l])=>`<span class="m2k"><i style="background:${M2COL[k]}"></i>${esc(t(l))}</span>`).join('')+(M2.R.S.CP&&M2.R.S.CP.actif?`<span class="m2k"><i style="background:repeating-linear-gradient(45deg,#0b4f66 0 1px,#fff 1px 4px)"></i>${esc(t('Charges particulières'))}</span>`+(M2.R.S.CP.C.length?`<span class="m2k"><i style="background:#d35400;height:4px"></i>${esc(t('Cloison'))}</span>`:''):'')}</p></div>`;cadre10();}
const segM2=(a,cur,L)=>`<div class="seg">${L.map(([k,l])=>`<button data-${a}="${k}" aria-pressed="${cur===k}">${esc(t(l))}</button>`).join('')}</div>`;
function m2Phase(){const ph=$('#phase');if(!ph)return;const tab=M2.tab,lc=M2V.load;ph.style.background='';ph.style.color='';
  if(tab==='3d')ph.textContent=V3.demi?'':M2T.aff==='fer'?t('{0} barres affichées',M2V.nbars||0):t('Couleurs : panneaux d’angle, de rive et intérieurs');
  else if(tab==='eff')ph.textContent=t('{0} · {1} % de la charge de calcul',t(M2V.eff==='M'?'Moments fléchissants M':'Efforts tranchants V'),Math.round(lc*100));
  else if(tab==='def'){const s=m2Seuils(M2V.part);if(s){const e=sgEtat(s,lc);ph.textContent=s.fl?t('{0} % de la charge de calcul · flèche {1} mm (limite {2} mm) · {3}',f(lc*100,0),f(s.fl(Math.min(lc,s.lu)),1),f(s.flim,1),t(SGE[e])):t('{0} % de la charge de calcul · {1}',f(lc*100,0),t(SGE[e]));ph.style.background=SGCOL[e];ph.style.color='#fff';
    const sv=document.querySelector('svg.sgc'),mk=$('#sgMk');if(sv&&mk&&s.fl){const xm=+sv.dataset.xm,ym=+sv.dataset.ym,l=Math.max(0,Math.min(lc,s.lu,xm));mk.setAttribute('cx',(40+(400-52)*l/xm).toFixed(1));mk.setAttribute('cy',(14+(214-54)*(1-s.fl(l)/ym)).toFixed(1));}}}}
function m2InspEff(){const R2=M2.R,lf=M2V.load,B=R2.B.find(b=>b.nom===M2V.sel)||R2.B[0];
  const rows=[];for(let i=0;i<=10;i++){const k=i/10;rows.push([i,f(k*100,0)+' %',...B.rows.map(r=>f((r.M*k)||0,1)),f((B.V*k)||0,1)].map(x=>Math.abs(k-lf)<0.051?`<b>${x}</b>`:x));}
  return`<div class="ih"><div><h1>${t('Efforts')}</h1><p class="sub">${t('Moments et efforts tranchants de chaque poutre, avec toutes les travées chargées. Les dalles sont colorées selon leur moment : en chaud, la travée (barres inférieures) ; en bleu, les appuis (chapeaux). Fais varier la charge ou lance la mise en charge par paliers.')}</p></div></div>
  <div class="m2bl">${R2.B.map(b=>`<button class="lnk" data-m2sel="${esc(b.nom)}" aria-pressed="${B.nom===b.nom}">${esc(m2BN(b.nom))}</button>`).join('')}</div>
  <h3>${esc(m2BN(B.nom))} · ${t('diagrammes')}</h3>${m2EffSVG(B)}
  <h3>${t('Paliers de chargement')}</h3><p class="mut stx">${t('Les valeurs de calcul de la poutre choisie à chaque palier de 10 %. Le palier en gras est celui affiché.')}</p>
  ${lignes([[t('Palier')],[t('Charge'),1],...B.rows.map((r,i)=>[(r.ap?'A':'T')+(B.rows.slice(0,i+1).filter(q=>!!q.ap===!!r.ap).length),1]),['|V|',1]],rows)}<p class="mut stx">${B.rows.map((r,i)=>`${(r.ap?'A':'T')+(B.rows.slice(0,i+1).filter(q=>!!q.ap===!!r.ap).length)} : ${esc(t(r.section))}`).join(' · ')} · ${t('kN·m et kN.')}</p>
  <h3>${t('Dalles')}</h3>${lignes([[t('Panneau')],['Ms',1],['Ml',1]],R2.S.T.map((x,i)=>[m2Nom(i),f(x.p.Ms*lf,2),f(x.p.Ml*lf,2)]))}`;}
function m2EffSVG(B){const p=B.list[0],L=m2Ligne(p,M2V.load).flat(),W=400,m=24,sx=(W-2*m)/(p.X0[p.n]-p.X0[0]),X=x=>(m+(x-p.X0[0])*sx).toFixed(1);
  const mk=(vi,H,y0,col1,col2,lab)=>{const mx=Math.max(1e-9,...L.map(q=>Math.abs(q[vi]))),a=(H/2-14)/mx,Y=v=>(y0+(vi===1?v:-v)*a).toFixed(1);
    let d=L.map((q,i)=>`${i?'L':'M'}${X(q[0])},${Y(q[vi])}`).join('');let tx='';const n=p.n;
    for(let s=0;s<=n;s++){const q=L.find(z=>Math.abs(z[0]-p.X0[s])<1e-6);if(q&&vi===1&&Math.abs(q[1])>mx*.05)tx+=`<text x="${X(q[0])}" y="${(+Y(q[1])-5)}" text-anchor="middle" font-size="10">${f(q[1],0)}</text>`;}
    for(let s=0;s<n;s++){const seg=L.filter(z=>z[0]>=p.X0[s]-1e-9&&z[0]<=p.X0[s+1]+1e-9),b=seg.reduce((a,z)=>z[vi]>a[vi]?z:a);if(vi===1&&b[1]>mx*.05)tx+=`<text x="${X(b[0])}" y="${(+Y(b[1])+13)}" text-anchor="middle" font-size="10">${f(b[1],0)}</text>`;}
    return`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto"><text x="4" y="12" font-size="10">${lab}</text><path d="M${m},${y0}H${W-m}" stroke="#999"/><path d="${d}L${X(L[L.length-1][0])},${y0}L${m},${y0}Z" fill="${col1}" fill-opacity=".25"/><path d="${d}" fill="none" stroke="${col2}" stroke-width="1.5"/>${[...Array(n+1).keys()].map(s=>`<path d="M${X(p.X0[s])},${y0+3}l-5,8h10z" fill="#555"/>`).join('')}${tx}</svg>`;};
  return mk(1,170,85,EFC.Mp,'#1f5fa8','M (kN·m)')+mk(2,130,65,EFC.Vp,'#2a8a4a','V (kN)');}
function m2InspDef(){const R2=M2.R,parts=[['dalle',t('Dalles LB')],...R2.B.map(b=>[b.nom,m2BN(b.nom)]),['po',t('Poteaux KZ')]];if(!parts.some(x=>x[0]===M2V.part))M2V.part='dalle';const s=m2Seuils(M2V.part);
  const L=[['dalle'],...R2.B.map(b=>[b.nom]),['po']].map(([k])=>m2Seuils(k)),e=sgEtat(s,M2V.load);
  return`<div class="ih"><div><h1>${t('Déformée')}</h1><p class="sub">${t('Le plancher déformé sous la charge choisie, amplifié pour être visible. Pour chaque élément : fissuration, état critique et état ultime, en % de la charge de calcul.')}</p></div></div>
  <div class="facts">${fact(t('Flèche élastique max'),f(M2V.wm?M2V.wm*1000:0,1),'mm')}${fact(t('Amplification'),'× '+Math.round(M2V.ampK||0),'')}</div>
  <h3>${t('Seuils de chaque élément')}</h3>${SGINTRO()}${sgTable(L)}
  <h3>${t('Seuils : {0}',s.nom)}</h3><div class="m2bl">${parts.map(([k,l])=>`<button class="lnk" data-m2part="${esc(k)}" aria-pressed="${M2V.part===k}">${esc(l)}</button>`).join('')}</div>
  <p class="sgs" id="sgSt" style="--c:${SGCOL[e]}"><b>${t('À la charge affichée ({0})',sgPct(M2V.load))}</b> ${esc(t(SGE[e]))}</p>${sgDetail(s)}${SGNOTE()}`;}
function m2Click(e){if(!M2.on)return;if(m2PoseClick(e))return;const g=(a)=>e.target.closest(`[data-${a}]`);let b;
  if((b=g('m2ch6'))){if(b.dataset.ouv)OP[b.dataset.ouv]=true;m2Voir(b.dataset.m2ch6);return;}if((b=g('m2dv'))){M2V.part=b.dataset.m2dv;M2.tab='def';m2Render();m2Save();return;}if((b=g('ouv'))){ouvre6(b.dataset.ouv);return;}
  const tb=e.target.closest('[data-vw],[data-m2aff],[data-m2zo],[data-m2b3],[data-m2tool]');if(tb&&m2ToolClick(tb))return;
  if((b=g('m2isg'))){M2I.g=b.dataset.m2isg;M2I.n='';M2I.sp='all';M2I.vw='iso';m2Render();return;}
  if((b=g('m2isv'))){const[c,n]=b.dataset.m2isv.split('|');M2I.g=c;M2I.n=n;M2I.sp='all';M2I.vw='iso';M2.tab='iso';m2Render();m2Save();return;}
  if(g('m2isgo')){const o=m2IsoObj();M2E.cat=o.g;M2E.sel=o.g==='kl'?o.f.nom:o.g==='kz'?o.q.nom:'LB'+(o.l.ti+1);M2.tab='elem';m2Render();m2Save();return;}
  if((b=g('m2ph'))){const ks=M2PH[+b.dataset.m2ph][1];M2.tab=ks.includes(M2.tab)?M2.tab:ks[0];m2Render();m2Save();return;}
  if((b=g('m2step'))){M2.tab=b.dataset.m2step;m2Render();m2Save();const i=$('#insp');if(i)i.scrollTop=0;return;}
  if((b=g('m2pk'))){const[t1,k]=b.dataset.m2pk.split(/:(.*)/s);M2.pick={t:t1,k};m2Voir(`${t1}|${k}`);return;}
  if((b=g('m2v'))){M2V.mode=b.dataset.m2v;m2Render();return;}
  if((b=g('m2e'))){M2V.eff=b.dataset.m2e;m2Render();return;}
  if((b=g('m2sel'))){M2V.sel=b.dataset.m2sel||null;m2Render();return;}
  if((b=g('m2part'))){M2V.part=b.dataset.m2part;m2Insp();m2Phase();return;}
  if((b=g('m2ec'))){M2E.cat=b.dataset.m2ec;M2E.sel=null;m2Render();return;}
  if((b=g('m2el'))){const[c,n]=b.dataset.m2el.split(':');M2E.cat=c;M2E.sel=n;if(M2.tab!=='elem')M2.tab='elem';m2Render();return;}
  if((b=g('m2fk'))){M2FICHE=b.dataset.m2fk;m2Render();return;}
  if((b=g('m2z'))){const z=+b.dataset.m2z;if(z===0){M2Z.s=1;M2Z.x=380;M2Z.y=280;m2Zoom(1);}else m2Zoom(z>0?1.4:1/1.4,M2Z.x,M2Z.y);return;}
  if(g('m2play')){m2Play();return;}
  
  if((b=g('fo17'))){fo17Clic(b.dataset.fo17);return;}
  if((b=g('m2ch'))){m2ChAdd(b.dataset.m2ch);return;}
  if((b=g('m2chr'))){const[k,n]=b.dataset.m2chr.split('_'),fd={p:'chP',e:'equ',c:'cloi'}[k];m2Push();M2.I[fd]=(M2.I[fd]||[]).filter((_,q)=>q!==+n);M2.pick=null;m2Calc();m2Render();m2Save();return;}
  if((b=g('m2pfm'))){M2PFM=+b.dataset.m2pfm;m2Render();return;}if((b=g('m2nf'))){M2NF=b.dataset.m2nf;m2Render();return;}if(g('m2csv')){dl9('m2fer','csv');return;}}
function m2Change(e){if(!M2.on)return;{const c=e.target.closest('[data-m2chs]');if(c){m2Voir(c.value);return;}}if(m2PoseChange(e))return;if(m2ToolChange(e))return;const q=e.target.closest('[data-sel="psiq"]');if(q){m2Push();M2.I.psiq=+q.value;m2Calc();M2V.sc=null;m2Render();m2Save();return;}const i=e.target.closest('[data-m2i]');if(!i)return;const k=i.dataset.m2i;let v=i.type==='number'?+uIn(i):i.value;
  if(k==='fo17L'){fo17Port(uIn(i));return;}
  if(k==='Lxs'||k==='Lys'){m2LstIn(k,i.value);return;}
  if(i.type==='number'){if(!Number.isFinite(v))return;const[a,b]=M2LIM[k]||[-1e9,1e9];v=Math.max(a,Math.min(b,v));if(['nx','ny','n_niv'].includes(k))v=Math.round(v);}
  if(M2.I[k]!==v)m2Push();M2.I[k]=v;
  /* trame libre : changer le nombre de travées garde les portées tapées (la dernière est répétée) ; changer Lx ou Ly rend la trame régulière */
  for(const[n,L,l]of[['nx','Lx','Lxs'],['ny','Ly','Lys']]){if(k===L)delete M2.I[l];if(k===n&&Array.isArray(M2.I[l])){const a=M2.I[l].slice(0,v);while(a.length<v)a.push(a[a.length-1]||M2.I[L]);M2.I[l]=a;}}
  M2.pick=null;m2Calc();m2Render();m2Save();}
/* champ « portées travée par travée » */
const m2Lst=d=>{const D=M2.R.D,a=d==='x'?D.lx:D.ly,u=uLab('mm');return`<label class="m2f"><span>${esc(t(d==='x'?'Portées en x, travée par travée':'Portées en y, travée par travée'))} <small>${u}</small></span><input type="text" inputmode="numeric" data-m2i="${d==='x'?'Lxs':'Lys'}" value="${a.every(v=>v===a[0])?'':esc(uLstD(a))}" placeholder="${esc(uLstD(a))}"></label>`;};
function m2LstIn(k,txt){const d=k==='Lxs'?'x':'y',nk=d==='x'?'nx':'ny',Lk=d==='x'?'Lx':'Ly',[lo,hi]=M2LIM[Lk],[n0,n1]=M2LIM[nk],I=M2.I;
  const v=uLst(txt);
  if(v.some(x=>!Number.isFinite(x))){toast(t('Valeur invalide'));m2Render();return;}
  m2Push();
  if(!v.length){delete I[k];}
  else if(v.length===1){I[Lk]=Math.max(lo,Math.min(hi,Math.round(v[0])));delete I[k];}
  else{const a=v.slice(0,n1).map(x=>Math.max(lo,Math.min(hi,Math.round(x))));if(a.length<n0){toast(t('Valeur invalide'));m2Render();return;}I[nk]=a.length;if(a.every(x=>x===a[0])){I[Lk]=a[0];delete I[k];}else{I[k]=a;I[Lk]=Math.max(...a);}}
  M2.pick=null;m2Calc();m2Render();m2Save();}
function m2Range(e){if(!M2.on)return;const r=e.target.closest('[data-m2rg]');if(!r)return;const rk=r.dataset.m2rg;if(rk==='cut'||rk==='cuty'){m2CutIn(rk,+r.value);return;}
  if(rk==='amp'){M2V.amp=+r.value;m2Deform(M2V.load);const a=$('#m2va');if(a)a.textContent='× '+Math.round(M2V.ampK||0);return;}
  M2V.load=+r.value/100;const b=$('#m2vl');if(b)b.textContent=r.value+' %';V3.anim=null;m2Apply();}
function m2Apply(){if(M2.tab==='def')m2Deform(M2V.load);else if(M2.tab==='eff'){m2Build('eff');}m2Phase();if(M2.tab==='eff'){const i=$('#insp'),y=i?i.scrollTop:0;m2Insp();if(i)i.scrollTop=y;}else{const st=$('#sgSt'),s=m2Seuils(M2V.part);if(st&&s){const e=sgEtat(s,M2V.load);st.style.setProperty('--c',SGCOL[e]);st.innerHTML=`<b>${esc(t('À la charge affichée ({0})',sgPct(M2V.load)))}</b> ${esc(t(SGE[e]))}`;}sgMove(M2V.load);}}
function m2Play(){const t0=performance.now(),tab=M2.tab;
  if(tab==='eff'){let cur=-1;V3.anim=tm=>{if(M2.tab!=='eff'){V3.anim=null;return;}const i=Math.min(10,Math.floor((tm-t0)/650));if(i!==cur){cur=i;M2V.load=i/10;const r=document.querySelector('[data-m2rg]');if(r)r.value=i*10;const b=$('#m2vl');if(b)b.textContent=i*10+' %';const fn=V3.anim;m2Apply();V3.anim=fn;const ph=$('#phase');if(ph)ph.textContent=t('Palier {0} sur {1}',i,10)+' · '+ph.textContent;}if(i>=10)V3.anim=null;};return;}
  const s=m2Seuils(M2V.part),lmax=Math.min(3,s?s.lu:1),T=3+3*lmax;V3.anim=tm=>{if(M2.tab!=='def'){V3.anim=null;return;}const u=Math.min(1,(tm-t0)/1000/T);M2V.load=lmax*u;const r=document.querySelector('[data-m2rg]');if(r)r.value=Math.round(Math.min(1,M2V.load)*100);const b=$('#m2vl');if(b)b.textContent=Math.round(M2V.load*100)+' %';m2Deform(M2V.load);m2Phase();
    const st=$('#sgSt');if(st&&s){const e=sgEtat(s,M2V.load);st.style.setProperty('--c',SGCOL[e]);st.innerHTML=`<b>${esc(t('À la charge affichée ({0})',sgPct(M2V.load)))}</b> ${esc(t(SGE[e]))}`;}sgMove(M2V.load);if(u>=1)V3.anim=null;};}
/* ---------- note de calcul (PDF, Word) ---------- */
function m2Note(){M2DOC=true;try{return m2NoteIn();}finally{M2DOC=false;}}
function m2NoteIn(){const R2=M2.R,D=R2.D,S=R2.S,ko=R2.checks.filter(c=>!c.ok).length,dt=new Date().toLocaleDateString(LOC[LANG],{year:'numeric',month:'long',day:'numeric'});
  const sec=(h,c)=>`<section class="fpart"><h2 class="fh2">${esc(h)}</h2>${c}</section>`;const strip=s=>s.replace(/<button[^>]*>|<\/button>/g,'');
  const cut=h=>h.replace(/^<div class="ih">[\s\S]*?<\/div><\/div>/,'');
  const dalle=strip(cut(m2DalleTete())+S.T.map(m2DalleDet).join('')+m2DalleApp()),poutres=strip(cut(m2PoutresTete())+R2.B.map(m2PoutreDet).join(''));
  return`<div class="fw"><div class="fhd"><span class="lg">${ic('grid')}</span><div><b>SK DESIGN</b><span>${esc(t('Modèle 2 · Dalle bidirectionnelle'))} · GB 50010-2010 · ${f(D.gG,1)}G + ${f(D.gQ,1)}Q</span></div></div>
  <h1>${esc(t('Note de calcul'))}</h1><p class="fsub">${esc(t('Plancher à dalles portant dans deux sens'))} · ${esc(dt)}</p>
  <div class="fid"><div><span>${esc(t('Plancher'))}</span><b>${f(D.X[D.nx]/1000,1)} × ${f(D.Y[D.ny]/1000,1)} m</b></div><div><span>${esc(t('Trame'))}</span><b>${D.nx} × ${D.ny} · ${D.irr?`${D.lx.map(v=>f(v/1000,2)).join(' + ')} × ${D.ly.map(v=>f(v/1000,2)).join(' + ')}`:`${f(D.Lx/1000,2)} × ${f(D.Ly/1000,2)}`} m</b></div>${usNom(M2.I)?`<div><span>${esc(t('Usage'))}</span><b>${esc(usNom(M2.I))}</b></div>`:''}<div><span>${esc(t('Matériaux'))}</span><b>${D.beton} · ${D.acier}</b></div><div><span>${esc(t('Vérifications'))}</span><b style="color:${ko?'#c4262e':'#18794e'}">${ko?esc(t('{0} à revoir',ko)):esc(t('Conforme'))} · ${R2.checks.length}</b></div></div>
  ${S.CP&&S.CP.actif?sec(t('Charges particulières'),`<ul>${[...S.CP.P.map(p=>`${t('Panneau')} ${m2PanNom(p.i,p.j)} : qk = ${f(p.q,1)} kN/m²`),...S.CP.E.map(e=>`${t('Équipement')} ${m2PanNom(e.i,e.j)} : g = ${f(e.g,1)} kN/m²`),...S.CP.C.map(c=>`${t('Cloison')} ${m2FileNom(c.d,c.k)} : ${f(c.w,1)} kN/m`)].map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="fsub">${esc(t('Facultatif : une exploitation différente sur un panneau, un équipement posé sur un panneau (charge permanente répartie), ou une cloison sur une file de poutres. Les panneaux chargés forment leurs propres types LB ; les poutres et les poteaux prennent les charges exactes, panneau par panneau.').replace(/^[^:：]*[:：]\s*/,''))}</p>`):''}
  ${(R2.TR||[]).length?sec(t('Trémies'),trCalcul(R2.TR,D)):''}${sec(t('Dalles LB'),dalle)}${sec(t('Poutres KL'),poutres)}${sec(t('Poteaux KZ'),cut(strip(m2Poteaux())))}${sec(t('Bilan'),cut(m2Bilan()))}${sec(t('Règles du code'),rn16())}
  ${sec(t('Plan de ferraillage'),`<svg viewBox="0 0 760 560" style="width:100%;height:auto;display:block">${m2Plan(760,560,'fer')}</svg><p class="fsub">${esc(t('En bleu : barres inférieures, dans les deux sens. En rouge : chapeaux sur les appuis.'))}</p>`)}
  ${Object.keys(M2.pose).length?`<p class="fsub">${esc(t('✎ : barres choisies par l’utilisateur (mes barres), vérifiées avec les mêmes règles.'))}</p>`:''}<p class="fsub">${esc(t('Méthode élastique et GB 50010-2010. Charges verticales, sur cette partie seule.'))}</p></div>`;}

/* ---------- charges particulières du Modèle 2 : panneau plus chargé, équipement, cloison sur une file de poutres ---------- */
const m2PanNom=(i,j)=>`${m2Lt(j)}–${m2Lt(j+1)} / ${i+1}–${i+2}`;
const m2FileNom=(d,k)=>d==='x'?t('File {0} (poutres en x)',m2Lt(k)):t('File {0} (poutres en y)',k+1);
const m2ChTxt=p=>[p.q!==M2.R.S.q?`qk = ${f(p.q,1)}`:'',p.ge?`${t('équipement')} + ${f(p.ge,1)}`:''].filter(Boolean).join(' · ')+' kN/m²';
function m2ChpHTML(){const D=M2.R.D,I=M2.I,pans=[],lns=[],okp=(i,j)=>i<D.nx&&j<D.ny,hors=` · ${t('hors trame, ignorée')}`;
  for(let j=0;j<D.ny;j++)for(let i=0;i<D.nx;i++)pans.push(`<option value="${i}_${j}">${esc(m2PanNom(i,j))}</option>`);
  for(let k=0;k<=D.ny;k++)lns.push(`<option value="x_${k}">${esc(m2FileNom('x',k))}</option>`);for(let k=0;k<=D.nx;k++)lns.push(`<option value="y_${k}">${esc(m2FileNom('y',k))}</option>`);
  const L=[...(I.chP||[]).map((p,n)=>[`${t('Panneau')} ${m2PanNom(p.i,p.j)} : qk = ${f(p.q,1)} kN/m²${okp(p.i,p.j)?'':hors}`,'p',n]),...(I.equ||[]).map((e,n)=>[`${t('Équipement')} ${m2PanNom(e.i,e.j)} : g = ${f(e.g,1)} kN/m²${okp(e.i,e.j)?'':hors}`,'e',n]),
    ...(I.cloi||[]).map((c,n)=>[`${t('Cloison')} ${m2FileNom(c.d,c.k)} : ${f(c.w,1)} kN/m${c.k<=(c.d==='x'?D.ny:D.nx)?'':hors}`,'c',n])];
  return`<div class="chp"><h3>${t('Charges particulières')}</h3>
  <p class="mut stx">${t('Facultatif : une exploitation différente sur un panneau, un équipement posé sur un panneau (charge permanente répartie), ou une cloison sur une file de poutres. Les panneaux chargés forment leurs propres types LB ; les poutres et les poteaux prennent les charges exactes, panneau par panneau.')}</p>
  ${L.length?`<ul class="chl">${L.map(([s,k,n])=>`<li><span>${esc(s)}</span><button data-m2chr="${k}_${n}" aria-label="${esc(t('Supprimer'))}">×</button></li>`).join('')}</ul>`:''}
  <div class="chf"><label>${t('Panneau')}<select id="m2c_bay">${pans.join('')}</select></label>${usPan('m2c_q')}<label>qk (${uLab('kN/m²')})<input id="m2c_q" type="number" inputmode="decimal" min="0"${uAttr('kN/m²',D.q_k,undefined,undefined,0.5)}></label><button data-m2ch="p">${t('Ajouter')}</button></div>
  <div class="chf"><label>${t('Équipement sur')}<select id="m2c_eb">${pans.join('')}</select></label><label>g (${uLab('kN/m²')})<input id="m2c_g" type="number" inputmode="decimal" min="0"${uAttr('kN/m²',2,undefined,undefined,0.5)}></label><button data-m2ch="e">${t('Ajouter')}</button></div>
  <div class="chf"><label>${t('Cloison sur')}<select id="m2c_ln">${lns.join('')}</select></label><label>${t('Charge')} (${uLab('kN/m')})<input id="m2c_w" type="number" inputmode="decimal" min="0"${uAttr('kN/m',6,undefined,undefined,0.5)}></label><button data-m2ch="c">${t('Ajouter')}</button></div></div>`;}
function m2ChAdd(k){const I=M2.I,set=fn=>{m2Push();fn();M2.pick=null;m2Calc();m2Render();m2Save();};
  if(k==='p'){const[i,j]=$('#m2c_bay').value.split('_').map(Number),q=uIn($('#m2c_q'));if(!(q>=0&&q<=50)){toast(t('Valeur invalide'));return;}
    set(()=>{I.chP=(I.chP||[]).filter(p=>!(p.i===i&&p.j===j)).concat([{i,j,q}]);});toast(t('Panneau {0} : qk = {1} kN/m²',m2PanNom(i,j),f(q,1)));}
  else if(k==='e'){const[i,j]=$('#m2c_eb').value.split('_').map(Number),g=uIn($('#m2c_g'));if(!(g>0&&g<=50)){toast(t('Valeur invalide'));return;}
    set(()=>{I.equ=(I.equ||[]).concat([{i,j,g}]);});toast(t('Équipement ajouté : panneau {0}, g = {1} kN/m²',m2PanNom(i,j),f(g,1)));}
  else{const[d,n]=$('#m2c_ln').value.split('_'),w=uIn($('#m2c_w'));if(!(w>0&&w<=100)){toast(t('Valeur invalide'));return;}
    set(()=>{I.cloi=(I.cloi||[]).concat([{d,k:+n,w}]);});toast(t('Cloison ajoutée : {0} kN/m',f(w,1)));}}

/* cotes du plan : portée de chaque travée (trame libre), ou la première seulement (trame régulière) */
function m2Dims(D,X,Y,X0,Y0,dy,dx){let o='';for(let i=0;i<(D.irr?D.nx:1);i++)o+=`<text x="${X((D.X[i]+D.X[i+1])/2)}" y="${Y(Y0)-dy}" font-size="10" text-anchor="middle" fill="#555">${D.lx[i]}</text>`;
  for(let j=0;j<(D.irr?D.ny:1);j++){const yc=Y((D.Y[j]+D.Y[j+1])/2);o+=`<text x="${X(X0)+dx}" y="${yc}" font-size="10" fill="#555" transform="rotate(-90 ${X(X0)+dx} ${yc})" text-anchor="middle">${D.ly[j]}</text>`;}return o;}
