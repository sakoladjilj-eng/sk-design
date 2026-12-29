/* ================= recommandation 6 : charges particulières (panneaux, cloisons) ================= */
function bayNom(i,tt){return`${i+1}–${i+2} / ${LET[tt]}–${LET[tt+1]}`;}
function lignePS(j){const D=R.D,ns=D.n_sec;return j%ns===0?t('L1 file {0}',LET[j/ns]):t('L1 entre {0} et {1} (n° {2})',LET[Math.floor(j/ns)],LET[Math.floor(j/ns)+1],j%ns);}
function chpHTML(){const D=R.D,CP=R.chg,nb=D.ny*D.n_sec,bays=[],lns=[];
  for(let tt=0;tt<D.ny;tt++)for(let i=0;i<D.nx;i++)bays.push(`<option value="${i}_${tt}">${esc(bayNom(i,tt))}</option>`);
  for(let j=0;j<=nb;j++)lns.push(`<option value="ps_${j}">${esc(lignePS(j))}</option>`);for(let i=0;i<=D.nx;i++)lns.push(`<option value="pp_${i}">${esc(t('KL1 file {0}',i+1))}</option>`);
  const L=[...(I.chP||[]).map((p,n)=>[`${t('Panneau')} ${bayNom(p.i,p.t)} : qk = ${f(p.q,1)} kN/m²`,'p',n]),...(I.cloi||[]).map((c,n)=>[`${t('Cloison')} ${c.l==='ps'?lignePS(c.n):t('KL1 file {0}',c.n+1)} : ${f(c.w,1)} kN/m`,'c',n]),...(I.equ||[]).map((e,n)=>[`${t('Équipement')} ${bayNom(e.i,e.t)} : g = ${f(e.g,1)} kN/m²`,'e',n])];
  return`<div class="chp"><h3>${t('Charges particulières')}</h3>
  <p class="mut stx">${t('Facultatif : une exploitation différente sur un panneau (entre quatre poteaux), un équipement posé sur un panneau (charge permanente répartie), ou une cloison sur une file de poutres. Chaque type d’élément est dimensionné pour le plus chargé ; le portique 3D et la descente de charges prennent les charges exactes, panneau par panneau.')}</p>
  ${L.length?`<ul class="chl">${L.map(([s,k,n])=>`<li><span>${esc(s)}</span><button data-a="chpRm" data-k="${k}" data-n="${n}" aria-label="${esc(t('Supprimer'))}">×</button></li>`).join('')}</ul>`:''}
  <div class="chf"><label>${t('Panneau')}<select id="chp_bay">${bays.join('')}</select></label>${usPan('chp_q')}<label>qk (${uLab('kN/m²')})<input id="chp_q" type="number" inputmode="decimal" min="0"${uAttr('kN/m²',D.q_k,undefined,undefined,0.5)}></label><button data-a="chpAdd" data-k="p">${t('Ajouter')}</button></div>
  <div class="chf"><label>${t('Équipement sur')}<select id="chp_eb">${bays.join('')}</select></label><label>g (${uLab('kN/m²')})<input id="chp_g" type="number" inputmode="decimal" min="0"${uAttr('kN/m²',2,undefined,undefined,0.5)}></label><button data-a="chpAdd" data-k="e">${t('Ajouter')}</button></div>
  <div class="chf"><label>${t('Cloison sur')}<select id="chp_ln">${lns.join('')}</select></label><label>${t('Charge')} (${uLab('kN/m')})<input id="chp_w" type="number" inputmode="decimal" min="0"${uAttr('kN/m',6,undefined,undefined,0.5)}></label><button data-a="chpAdd" data-k="c">${t('Ajouter')}</button></div>
  ${CP&&CP.actif?`<p class="mut stx">${t('Valeurs du calcul : qk = {0} kN/m² (la plus forte), cloison la plus lourde : {1} kN/m sur une L1, {2} kN/m sur une KL1.',f(CP.qkMax,1),f(CP.wps,1),f(CP.wpp,1))}</p>`:''}</div>`;}
function chpSet(fn,nom){const old=snap();pushHist(old);const K0=cles();fn();
  try{recompute();}catch(e){HIST.pop();const o=JSON.parse(old);I=o.I;pose=o.pose;recompute();toast(t('Calcul impossible avec ces données')+' : '+e.message);}
  diffCles(K0,cles(),nom||t('Charges particulières'));renderAll();}
function chpAdd(b){if(b.dataset.k==='p'){const[i,tt]=$('#chp_bay').value.split('_').map(Number),q=uIn($('#chp_q'));if(!(q>=0)){toast(t('Valeur invalide'));return;}
      chpSet(()=>{I.chP=(I.chP||[]).filter(p=>!(p.i===i&&p.t===tt)).concat([{i,t:tt,q}]);});toast(t('Panneau {0} : qk = {1} kN/m²',bayNom(i,tt),f(q,1)));}
    else if(b.dataset.k==='e'){const[i,tt]=$('#chp_eb').value.split('_').map(Number),g=uIn($('#chp_g'));if(!(g>0)){toast(t('Valeur invalide'));return;}
      chpSet(()=>{I.equ=(I.equ||[]).concat([{i,t:tt,g}]);});toast(t('Équipement ajouté : panneau {0}, g = {1} kN/m²',bayNom(i,tt),f(g,1)));}
    else{const[l,n]=$('#chp_ln').value.split('_'),w=uIn($('#chp_w'));if(!(w>0)){toast(t('Valeur invalide'));return;}
      chpSet(()=>{I.cloi=(I.cloi||[]).concat([{l,n:+n,w}]);});toast(t('Cloison ajoutée : {0} kN/m',f(w,1)));}}
function chpRm(b){const n=+b.dataset.n,k=b.dataset.k;chpSet(()=>{if(k==='p')I.chP=(I.chP||[]).filter((_,q)=>q!==n);else if(k==='e')I.equ=(I.equ||[]).filter((_,q)=>q!==n);else I.cloi=(I.cloi||[]).filter((_,q)=>q!==n);});}
/* dessin sur le plan : panneaux chargés hachurés, cloisons en tirets */
function planChg(x,y,sc){const D=R.D,CP=R.chg;if(!CP||!CP.actif)return'';const s=D.Ly/D.n_sec;let o='<g class="chg" pointer-events="none">';
  for(const p of CP.P){const x0=x(m1X(D,p.i)),y0=y(m1Y(D,p.t+1)),w=m1lx(D,p.i)*sc,h=m1ly(D,p.t)*sc;o+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="url(#hchg)" opacity=".9"/><text x="${x0+w/2}" y="${y0+h/2+4}" text-anchor="middle" class="chq">qk = ${f(p.q,1)}</text>`;}
  for(const e of CP.E||[]){const x0=x(m1X(D,e.i)),y0=y(m1Y(D,e.t+1)),w=m1lx(D,e.i)*sc,h=m1ly(D,e.t)*sc;o+=`<rect x="${x0+w*.18}" y="${y0+h*.6}" width="${w*.64}" height="${Math.min(22,h*.3)}" rx="4" class="equ"/><text x="${x0+w/2}" y="${y0+h*.6+Math.min(22,h*.3)/2+4}" text-anchor="middle" class="chq eq">+g ${f(CP.ge(e.i,e.t),1)}</text>`;}
  return o+'</g>';}
function planClo(x,y){const D=R.D,CP=R.chg;if(!CP||!CP.C.length)return'';const s=D.Ly/D.n_sec;let o='<g class="chg" pointer-events="none">';
  for(const c of CP.C){if(c.l==='ps'){const yy=y(m1S(D,c.n));o+=`<line x1="${x(0)}" x2="${x(m1X(D,D.nx))}" y1="${yy}" y2="${yy}" class="clo"/>`;}else{const xx=x(m1X(D,c.n));o+=`<line x1="${xx}" x2="${xx}" y1="${y(0)}" y2="${y(m1Y(D,D.ny))}" class="clo"/>`;}}
  return o+'</g>';}
function chgNote(g){const CP=R.chg;if(!CP||!CP.actif)return'';
  const m={dalle:t('Charges particulières : la dalle est calculée avec qk = {0} kN/m², la plus forte des panneaux.',f(CP.qkMax,1))+(CP.geMax>0?' '+t('Équipement : g compte {0} kN/m² de plus (panneau le plus chargé).',f(CP.geMax,1)):''),
    ps:t('Charges particulières : toutes les L1 sont calculées comme la plus chargée, avec qk = {0} kN/m² et une cloison de {1} kN/m.',f(CP.qkMax,1),f(CP.wps,1)),
    pp:t('Charges particulières : toutes les KL1 sont calculées comme la plus chargée, avec qk = {0} kN/m², une cloison de {1} kN/m sur les L1 et de {2} kN/m sur la KL1.',f(CP.qkMax,1),f(CP.wps,1),f(CP.wpp,1))}[g];
  return m?`<p class="mut stx"><b>!</b> ${m} ${t('Le portique 3D prend les charges exactes, panneau par panneau.')}</p>`:'';}
