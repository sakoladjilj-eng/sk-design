/* ================= Modèle 2 : plan 平法 (notation 22G101) ================= */
/* poutres : une file de chaque nom KL reçoit le marquage complet (集中标注 : nom, travées, section, étriers, barres continues ;
   原位标注 : chapeaux sur chaque appui, barres inférieures de chaque travée), les files identiques portent seulement leur nom.
   dalles : nom, épaisseur et barres inférieures X / Y de chaque panneau, chapeaux sur les appuis avec leur longueur depuis l'axe. poteaux : nom à côté de chaque poteau, tableau des poteaux. */
const m2PfLits=(p,bas)=>{p=String(p||'');const m=/\(2 lits : (\d+) \+ (\d+)\)/.exec(p),g=groupes(p);if(!g.length)return p;
  const same=g.every(x=>x.d===g[0].d),n=g.reduce((a,x)=>a+x.n,0),base=same?`${n}Φ${g[0].d}`:g.map(x=>`${x.n}Φ${x.d}`).join('+');if(!m)return base;if(!same&&g.length===2&&g[0].n===+m[1]&&g[1].n===+m[2]){const u=g.map(x=>`${x.n}Φ${x.d}`);return(bas?u.reverse():u).join('/');}return bas?`${base} ${m[2]}/${m[1]}`:`${base} ${m[1]}/${m[2]}`;};
const m2PfArr=(fl,a)=>{const[g,d]=m2ArrFile(M2.R,fl,a)(0),ln=Math.max(fl.Ls[a.s-1]||0,fl.Ls[a.s]||0)-M2.R.D.poteau;return g>ln/3+1||d>ln/3+1?` (${Math.round(g)}|${Math.round(d)})`:'';};
const m2PfEtr=sh=>{const z=sh&&sh.z,s=lireZ(sh&&sh.txt);if(!s)return'—';return z?`${z.n1}Φ${z.d}@${z.s1}/${z.s2}(2)`:`Φ${s.d}@${s.s1}(2)`;};
const m2PfTie=g=>{const m=/(\d+)Φ(\d+)/.exec(g.prop),d=m?+m[2]:16,c=M2.R.D.poteau,sp=[200,150,100].find(s=>s<=Math.min(400,c,15*d))||100;return`Φ${d/4>8?10:8}@${sp}`;};
function m2Pf(W,H,kd){kd=kd||'kl';const R2=M2.R,D=R2.D,S=R2.S,det=R2.det,m=kd==='kl'?68:46,pl=lt16(),X0=D.X[D.nx],Y0=D.Y[D.ny],s=Math.min((W-2*m)/X0,(H-2*m)/Y0),ox=(W-X0*s)/2,oy=(H+Y0*s)/2,X=x=>ox+x*s,Y=y=>oy-y*s;PLR={x:ox,y:oy,k:s,q:kd==='lb'?'d':'p'};
  const fs=Math.max(7.5,Math.min(10,Math.min(...D.lx)*s/17)),hl='paint-order="stroke" stroke="#fff" stroke-width="3"',B0='#1f5fa8',R0='#c0392b',K='#222';
  const T=(x,y,txt,c,a,rot,w)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${a||fs}" text-anchor="${w||'middle'}" fill="${c||K}" style="fill:${c||K}" ${hl}${rot?` transform="rotate(-90 ${x.toFixed(1)} ${y.toFixed(1)})"`:''}>${esc(txt)}</text>`;
  let o='';
  /* panneaux : 集中标注 de la dalle */
  for(const L of det.LB){const p=L.p,x0=X(D.X[p.i]),y0=Y(D.Y[p.j+1]),w=D.lx[p.i]*s,h=D.ly[p.j]*s,[xq,yq,wq,hq]=trBoite(R2.TR,p,D,X,Y,s),cx=xq+wq/2,cy=yq+hq/2;
    o+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#fbfbf9"/>`;
    if(kd!=='lb'){o+=T(x0+w*0.3,cy+fs*0.4,L.nom,'#9aa3ab',fs);continue;}
    const bx=lirePas(L.bx.prop)||{},by=lirePas(L.by.prop)||{};o+=T(cx,cy-fs*1.1,`${L.nom} h=${D.h_dalle}`,K,fs+0.5)+T(cx,cy+fs*0.4,`B: XΦ${bx.d}@${bx.s}`,B0)+T(cx,cy+fs*1.8,`YΦ${by.d}@${by.s}`,B0);}
  /* chapeaux de la dalle (原位标注) : barre, texte et longueur depuis l'axe de chaque côté */
  if(kd==='lb')for(const a of S.A){const ap=a.fe;if(!ap)continue;const ext=a.ext,es=ext*s;
    if(a.dir==='x'){const x=X(D.X[a.i]),y=Y(D.Y[a.j])-D.ly[a.j]*s*0.3;o+=`<path d="M${x-es},${y+4}v-4H${x+es}v4" fill="none" stroke="${R0}" stroke-width="1.4"/>`+T(x,y-3,ap.prop,R0,fs-0.5)+T(x-es/2,y+fs+1,String(Math.round(ext)),R0,fs-1.5)+T(x+es/2,y+fs+1,String(Math.round(ext)),R0,fs-1.5);}
    else{const y=Y(D.Y[a.j]),x=X(D.X[a.i])+D.lx[a.i]*s*0.7;o+=`<path d="M${x+4},${y-es}h-4V${y+es}h4" fill="none" stroke="${R0}" stroke-width="1.4"/>`+T(x-3,y,ap.prop,R0,fs-0.5,true)+T(x+fs+1,y-es/2,String(Math.round(ext)),R0,fs-1.5,true)+T(x+fs+1,y+es/2,String(Math.round(ext)),R0,fs-1.5,true);}}
  /* barres du haut en rive : la longueur est comptée depuis le nu de la poutre */
  if(kd==='lb')for(const r of S.riv){const es=(r.b/2+r.ln)*s*r.sg,q=.5;
    if(r.dir==='x'){const x=X(D.X[r.i]),y=Y(D.Y[r.j])-D.ly[r.j]*s*q*.44;o+=`<path d="M${x},${y+4}v-4H${x+es}v4" fill="none" stroke="${R0}" stroke-width="1.2"/>`+T(x+r.sg*(r.b/2*s+4),y-3,r.prop,R0,fs-1).replace('"middle"',`"${r.sg>0?'start':'end'}"`)+T(x+es/2+r.sg*r.b/4*s,y+fs,String(r.ln),R0,fs-1.5);}
    else{const y=Y(D.Y[r.j]),x=X(D.X[r.i])+D.lx[r.i]*s*.25;o+=`<path d="M${x+4},${y}h-4V${y-es}h4" fill="none" stroke="${R0}" stroke-width="1.2"/>`+T(x-3,y-r.sg*(r.b/2*s+4),r.prop,R0,fs-1,true).replace('"middle"',`"${r.sg>0?'start':'end'}"`)+T(x+fs,y-es/2-r.sg*r.b/4*s,String(r.ln),R0,fs-1.5,true);}}
  /* poutres */
  const cs0=Math.max(6,D.poteau*s);
  for(const fl of det.files){const bw=Math.max(3,fl.b*s);if(fl.dir==='x'){const y=Y(D.Y[fl.k]);o+=`<path d="M${X(fl.X0[0])},${y}H${X(fl.X0[fl.n])}" stroke="#55606b" stroke-width="${bw}" opacity=".55"/>`;}
    else{const x=X(D.X[fl.k]);o+=`<path d="M${x},${Y(fl.X0[0])}V${Y(fl.X0[fl.n])}" stroke="#55606b" stroke-width="${bw}" opacity=".55"/>`;}}
  for(const g of kd==='lb'?[]:det.KL){const rep=g.f,el=g.nom,n=rep.n,L=rep.L,bwh=Math.max(3,rep.b*s)/2;
    const et0=m2PfEtr(rep.tr[0]&&rep.tr[0].sh),mi=mi16(D,rep.b,rep.h),cen=[`${el}(${n}) ${rep.b}×${rep.h}`,`${et0} 2Φ12`,...(mi?[tm16(mi)]:[])];
    for(const fl of g.files){const isR=fl===rep;
      const X0=fl.X0,mid=t=>(X0[t]+X0[t+1])/2;
      if(fl.dir==='x'){const y=Y(D.Y[fl.k]),xa=X(X0[0]+fl.Ls[0]*0.15);
        if(!isR){o+=T(xa,y-bwh-3,el,K,fs,false,'start');continue;}
        cen.forEach((tx0,i)=>{o+=T(xa,y-bwh-3-(cen.length-1-i)*pl,tx0,i?B0:K,fs,false,'start');});
        for(const a of fl.ap)o+=T(X(X0[a.s])+cs0/2+2,y-bwh-3,m2PfLits(a.prop)+m2PfArr(fl,a),R0,fs,false,'start');
        for(const tr of fl.tr){o+=T(X(mid(tr.t)),y+bwh+fs+1,m2PfLits(tr.prop,1),B0);const e=m2PfEtr(tr.sh);if(e!==et0)o+=T(X(mid(tr.t)),y+bwh+2*fs+3,e,B0,fs-1);}}
      else{const x=X(D.X[fl.k]),ya=Y(X0[0]+fl.Ls[0]*0.3);
        if(!isR){o+=T(x-bwh-3,ya,el,K,fs,true,'start');continue;}
        cen.forEach((tx0,i)=>{o+=T(x-bwh-3-(cen.length-i)*pl,ya,tx0,i?B0:K,fs,true,'start');});
        for(const a of fl.ap)o+=T(x-bwh-3,Y(X0[a.s])+cs0/2+2,m2PfLits(a.prop)+m2PfArr(fl,a),R0,fs,true,'end');
        for(const tr of fl.tr){o+=T(x+bwh+fs+1,Y(mid(tr.t)),m2PfLits(tr.prop,1),B0,fs,true);const e=m2PfEtr(tr.sh);if(e!==et0)o+=T(x+bwh+2*fs+3,Y(mid(tr.t)),e,B0,fs-1,true);}}}}
  if(kd==='lb')for(const g of det.KL)for(const fl of g.files){if(fl.dir==='x')o+=T(X(fl.X0[0]+fl.Ls[0]*0.5),Y(D.Y[fl.k])-Math.max(3,fl.b*s)/2-3,g.nom,'#9aa3ab',fs-1);else o+=T(X(D.X[fl.k])-Math.max(3,fl.b*s)/2-3,Y(fl.X0[0]+fl.Ls[0]*0.5),g.nom,'#9aa3ab',fs-1,true);}
  /* poteaux et leurs noms */
  const cs=Math.max(6,D.poteau*s);for(const q of det.P){const x=X(q.x),y=Y(q.y);o+=`<rect x="${x-cs/2}" y="${y-cs/2}" width="${cs}" height="${cs}" fill="#1c252e"/>`+T(x+cs/2+2,y+cs/2+fs,q.nom,'#555',fs-1.5,false,'start');}
  o+=m2DecSvg(D,det.P,X,Y,cs);o+=trSvg(R2.TR,X,Y,s,{pf:1,fer:1,fs:Math.max(10,fs)});
  /* axes et cotes */
  for(let i=0;i<=D.nx;i++)o+=`<circle cx="${X(D.X[i])}" cy="${Y(0)+28}" r="9" fill="#fff" stroke="#0b4f66"/><text x="${X(D.X[i])}" y="${Y(0)+31.5}" font-size="10" text-anchor="middle" fill="#0b4f66">${i+1}</text>`;
  for(let j=0;j<=D.ny;j++)o+=`<circle cx="${X(0)-28}" cy="${Y(D.Y[j])}" r="9" fill="#fff" stroke="#0b4f66"/><text x="${X(0)-28}" y="${Y(D.Y[j])+3.5}" font-size="10" text-anchor="middle" fill="#0b4f66">${m2Lt(j)}</text>`;
  o+=m2Dims(D,X,Y,X0,Y0,26,30);
  return o;}
/* tableau des poteaux (柱表) et légende */
function m2PfCols(){const det=M2.R.det,D=M2.R.D;return lignes([[t('Poteau')],['b × h'],[t('Barres longitudinales')],[t('Cadres')],['Nb',1]],det.KZ.map(g=>[g.nom,`${D.poteau} × ${D.poteau}`,g.prop,m2PfTie(g),g.cols.length]));}
const M2PFLEG=kd=>kd==='lb'?t('Notation 22G101, plan des dalles. Dans chaque panneau : nom, épaisseur h, puis B = barres inférieures, X et Y. En rouge, les chapeaux sur les appuis, avec leur longueur depuis l’axe de l’appui.')
  :t('Notation 22G101, plan des poutres. Une file de chaque nom porte le marquage complet : nom, nombre de travées, b × h, étriers, barres continues. Au-dessus de la poutre, les chapeaux de chaque appui ; au-dessous, les barres inférieures de chaque travée ; « 6Φ25 4/2 » : 4 barres au lit du haut, 2 au-dessous ; « (2500|3250) » : longueurs du 1er lit depuis le nu, à gauche et à droite, quand l’épure demande plus que ln/3. Les files de même nom ont le même ferraillage.')+' '+t('« G4Φ10 » : armatures de peau, deux par face (16G101-1 p. 29).');
/* ---------- épure d'arrêt des chapeaux (Poutres KL) : dessin au premier appui intérieur et tableau de tous les appuis ---------- */
function m2EpureHTML(B){const R2=M2.R,D=R2.D,E=B._ep||(B._ep=m2Epure(R2,B));if(!E.length)return'';const hc=D.poteau,Lm=B.L;
  const e1=E.filter(e=>e.sec==='Premier appui intérieur (nu)'),W=400,H=180,m=26,sx=(W-2*m)/Lm,X=u=>W/2+u*sx;
  const top=Math.max(...e1.map(e=>Math.max(e.Mn(hc/2),...e.lays.map(l=>l.Muw))))*1.12||1,sy=(H-2*m-18)/top,Y=v=>m+v*sy;
  let o=`<path d="M${m},${m}H${W-m}" stroke="#333"/><rect x="${X(-hc/2)}" y="${m-6}" width="${hc*sx}" height="6" fill="#1c252e"/>`;
  for(const e of e1){const pts=[],Le=e.Lm||Lm;for(let q=0;q<=80;q++){const u=hc/2+(Le/2-hc/2)*q/80;pts.push(`${X(e.sd*u).toFixed(1)},${Y(e.Mn(u)).toFixed(1)}`);}
    o+=`<polyline points="${X(e.sd*hc/2)},${m} ${pts.join(' ')}" fill="#c0392b" fill-opacity=".12" stroke="#c0392b" stroke-width="1.5"/>`;
    const lv=[...e.lays.map(l=>[l.Muw,`${l.n}Φ${l.d}`]),[e.Muf,'2Φ12']];for(const[v,lab]of lv){const y=Y(v);o+=`<path d="M${X(e.sd*hc/2)},${y}H${X(e.sd*Le/2)}" stroke="#1f5fa8" stroke-dasharray="4 3"/>`;if(e.sd>0)o+=`<text x="${X(Lm/2)-2}" y="${y-3}" font-size="9" text-anchor="end" fill="#1f5fa8">Mu ${f(v,0)} · ${lab}</text>`;}
    e.lays.forEach((l,i)=>{const yb=H-m+2+i*7,xe=X(e.sd*(hc/2+l.Lret)),xr=Number.isFinite(l.Lr)?X(e.sd*(hc/2+l.Lr)):xe;o+=`<path d="M${X(0)},${yb}H${xe}" stroke="#2a8a4a" stroke-width="3"/><path d="M${xr},${yb-4}v8" stroke="#c0392b" stroke-width="1.5"/>`;
      if(Number.isFinite(l.dnn))o+=`<path d="M${X(e.sd*(hc/2+l.dnn))},${m}V${yb}" stroke="#999" stroke-dasharray="2 2"/>`;});}
  o+=`<text x="${m}" y="${H-4}" font-size="9" fill="#2a8a4a">${esc(t('en vert : chapeaux retenus ; trait rouge : longueur requise par l’épure'))}</text>`;
  const sm=x=>`<br><span class="mut">${x}</span>`;
  const rows=E.flatMap(e=>e.lays.map(l=>[esc(t(e.sec))+sm(e.sd<0?t('gauche'):t('droite')),`${l.n}Φ${l.d}`+sm(`${t('Lit')} ${l.li+1}`),f(l.Muo,1),`${l.cas}`,(Number.isFinite(l.Lr)?f(l.Lr,0):'—')+(Number.isFinite(l.dnn)?sm(`(${f(l.dnn,0)})`):''),f(l.L22,0),l.Lret>l.L22+1?`<b>${f(l.Lret,0)}</b>`:f(l.Lret,0)]));
  return`<h3>${t('Épure d’arrêt des chapeaux')}</h3><p class="mut stx">${t('Moment négatif enveloppe (en rouge) et moment résistant des barres (en bleu) près de l’appui. Le 2e lit s’arrête le premier, puis le 1er lit ; les 2Φ12 continues restent. Longueur depuis le nu selon GB 50010 §9.2.3 (cas 1 : V ≤ 0,7 ft b h0 ; cas 2 : V plus fort ; cas 3 : arrêt encore dans la zone de moment négatif), comparée à 22G101 (ln/3 au 1er lit, ln/4 au 2e) : la plus grande est retenue, dans la nomenclature et le plan 平法.')}</p>
  <svg viewBox="0 0 ${W} ${H}" class="m2ld" style="width:100%;height:auto">${o}</svg>
  <div class="m2ept">${lignes([[t('Appui')],[t('Barres')],[t('Mu restant'),1],[t('Cas')],[t('Requis'),1],['22G101',1],[t('Retenu'),1]],rows)}</div>
  <p class="mut stx">${t('Mu restant : moment résistant après l’arrêt du lit (kN·m). Requis (entre parenthèses, le point théorique), 22G101 et retenu : mm depuis le nu du poteau.')}</p>`;}
