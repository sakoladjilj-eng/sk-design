/* ================= étape Poteaux KZ1 : compression centrée du cours + flexion composée avec les moments du portique ================= */
function inspPot(){const D=R.D,P=R.pot,L=checksOf('pot');if(!FOC.pot||!EV[FOC.pot])FOC.pot=(L.find(c=>!EV[c.k].v.ok)||L[0]).k;
  const ev=EV['pot:L'],v=ev?ev.v:{},fc=v.fc||[],TY={coin:'Poteau d’angle',rive:'Poteau de rive','intérieur':'Poteau intérieur'},pos=x=>`${LET[x.k]}${x.i+1}`;
  const dims=num('poteau',t('Côté'),'mm')+num('n_niv',t('Niveaux portés'),'',1,30)+`<label>l0<select data-i="l0c">${[['1','1,0 H'],['1.25','1,25 H']].map(([a,l])=>`<option value="${a}"${String(I.l0c)===a?' selected':''}>${dc(l)}</option>`).join('')}</select></label>`;
  const S=[['sec','Section'],['eff','Efforts du portique'],['dc','Descente de charges'],['cen','Compression centrée'],['fc','Flexion composée'],['fer','Ferraillage'],['cor','Corriger mon calcul']];
  const effT=lignes([[t('Poteau')],['N (kN)',1],[t('M sens x : M2 / M1'),1],[t('M sens y : M2 / M1'),1]],fc.map(x=>[`${t(TY[x.t])} ${pos(x)}`,f(x.N,0),`${f(x.dy.M2,1)} / ${f(x.dy.M1,1)}`,`${f(x.dz.M2,1)} / ${f(x.dz.M1,1)}`]));
  const Nuc=v.Nu;
  const dir=(x,d,lab)=>{const o=x[d];return[lab,f(o.M2,1),o.sans?t('non (§6.2.3)'):`Cm = ${f(o.Cm,3)} ; ηns = ${f(o.eta,3)}`,f(o.M,1),`${f(o.e0,0)} + ${f(o.ea,0)} = ${f(o.ei,0)}`,f(d==='dy'?x.Nux:x.Nuy,0)];};
  const fcT=fc.map(x=>`<h3>${t(TY[x.t])} ${pos(x)} · N = ${f(x.N,0)} kN</h3>`+lignes([[t('Sens')],['M2 (kN·m)',1],[t('2e ordre')],['M (kN·m)',1],['ei = e0 + ea (mm)',1],['Nu (kN)',1]],[dir(x,'dy',t('sens x')),dir(x,'dz',t('sens y'))])
    +`<p class="mut stx">${t('Flexion déviée (GB 50010 §6.2.21) : 1/Nu = 1/Nux + 1/Nuy − 1/Nu0, avec Nu0 = fc A + fy As = {0} kN.',f(x.Nu0,0))} <b>Nu = ${f(x.Nu,0)} kN</b> · N / Nu = <b class="${x.q<=1?'ok':'ko'}">${f(x.q*100,0)} %</b></p>`).join('');
  return`<div class="ih"><div><h1>${t('Dimensionnement des poteaux KZ1')}</h1><p class="sub">${t('Poteaux encastrés en pied, efforts tirés du portique 3D. On les vérifie en compression centrée, puis en flexion composée, car les poteaux de rive et d’angle reçoivent les moments des poutres.')}</p></div>${pillEl('pot')}</div>${pnav(S)}${chgHTML()}
  ${sect(1,'sec','Section',`<div class="dims">${dims}</div><p class="mut stx">${t('Enrobage 20 mm + cadre 8 mm : as = 28 + d/2. ρmin = {0} % de la section ; au moins 0,2 % par face.',f(P.rmin*100,2))}</p>`)}
  ${sect(2,'eff','Efforts du portique',`<p class="mut stx">${t('Charges de calcul (1,3G + 1,3Q), Q partout. Pour chaque type, le poteau retenu est celui dont le rapport N / Nu est le plus grand.')}</p>${effT}`)}
  ${sect(3,'dc','Descente de charges',dcHTML())}
  ${sect(4,'cen','Compression centrée',`<p class="mut stx">Nu = 0,9 φ (fc A + fy′ As′) ; l0 = ${f(P.l0,0)} mm ; l0/b = ${f(P.l0/P.c,2)} ; φ = ${f(P.phi,3)}.</p><div class="facts">${fact(t('N max (poteau intérieur)'),f(P.Nmax,0),'kN')}${fact('Nu',Number.isFinite(Nuc)?f(Nuc,0):'—','kN')}${fact('N / Nu',Number.isFinite(Nuc)?f(P.Nmax/Nuc*100,0):'—','%')}</div>`)}
  ${sect(5,'fc','Flexion composée',`<p class="mut stx">${t('Armatures symétriques, calculées avec les barres posées. Effet du second ordre selon §6.2.3 et §6.2.4 (courbure simple supposée, côté sûr) ; ea = max(20 ; h/30).')}</p>${fcT||`<p class="mut">${t('Tapez d’abord les barres du poteau, par exemple 8Φ16.')}</p>`}`)}
  ${sect(6,'fer','Ferraillage',`${pbHTML('pot')}<div id="isay">${conseil('pot')}</div>${L.map(c=>rowH(c,'pot')).join('')}
    <div class="acts"><button class="go" data-a="proposer">${t('Proposer des armatures conformes')}</button><button data-a="note">${t('Armatures de la note')}</button></div>
    <div id="fichew">${ficheHTML()}</div><h3 id="cph">${t('Coupe')} · ${esc(nomK(EV[FOC.pot].c))}</h3><div class="coupe"><svg id="cp" width="100%" height="290"></svg></div>`)}
  ${sect(7,'cor','Corriger mon calcul',`<div id="corw">${corHTML()}</div>`)}`;}

/* recommandation 4 : descente de charges, G et Q au pied de chaque poteau (données des fondations) */
function dcData(){return bilMemo('dc',()=>{try{return descente(R);}finally{if(A)analyser(R,R.C,SIMO);}});}
function dcHTML(){const X=dcData(),D=R.D,nx=D.nx,ny=D.ny,cb=`${f(D.gG,1)}G + ${f(D.gQ,1)}Q`,at=(i,k)=>X.rows.find(r=>r.i===i&&r.k===k);
  const head=[[''],...[...Array(nx+1)].map((_,i)=>[String(i+1),1])],body=[...Array(ny+1)].map((_,k)=>[`<b>${LET[k]}</b>`,...[...Array(nx+1)].map((_,i)=>{const r=at(i,k);return r?`<b>${f(r.N,0)}</b><small>${f(r.G,0)} / ${f(r.Q,0)}</small>`:'—';})]);
  const ty=['coin','rive','intérieur'].map(tt=>{const L=X.rows.filter(r=>r.t===tt);if(!L.length)return null;const m=L.reduce((a,b)=>b.N>a.N?b:a);return[t({coin:'Poteau d’angle',rive:'Poteau de rive','intérieur':'Poteau intérieur'}[tt]),L.length,f(m.G,0),f(m.Q,0),f(m.N,0)];}).filter(Boolean);
  const ok=Math.abs(X.ecG)<0.005&&Math.abs(X.ecQ)<0.005;
  return`<p class="mut stx">${t('Charges en pied de chaque poteau pour {0} niveau(x) identique(s) : réactions du plancher tirées du portique 3D (G seul, puis Q sur tous les panneaux, sans réduction) et poids propre du poteau ({1} kN par niveau). C’est la donnée d’entrée des fondations.',X.n,f(X.Gc,1))}</p>
  <p class="mut stx">${t('Dans chaque case : N = {0} en gras, puis G / Q (kN). Lignes : files A, B… ; colonnes : files 1, 2…',cb)}</p>
  <div class="dct">${lignes(head,body)}</div>
  ${lignes([[t('Type')],[t('Nombre'),1],['G (kN)',1],['Q (kN)',1],['N (kN)',1]],[...ty,[`<b>${t('Total sur les fondations')}</b>`,X.rows.length,`<b>${f(X.S.G,0)}</b>`,`<b>${f(X.S.Q,0)}</b>`,`<b>${f(X.S.N,0)}</b>`]])}
  <p class="mut stx"><span class="${ok?'ok':'ko'}">${ok?'✓':'!'}</span> ${t('Équilibre d’un niveau (sans poids des poteaux) : réactions G = {0} kN pour {1} kN de charges appliquées ; réactions Q = {2} kN pour {3} kN.',f(X.S.Gf,1),f(X.appG,1),f(X.S.Q1,1),f(X.appQ,1))}</p>`;}
