/* ================= remarque 3 : contrôle croisé « méthode du cours » / portique 3D ================= */
/* Le portique est recalculé pour les 4 dispositions de Q du cours (partout, ②, ③, ④) ; on garde l'enveloppe au nu des appuis. */
const XDISP=['all','imp','pair','12'];let XC=null;
function xcFrame(){if(XC&&XC.R===R)return XC.v;const D=R.D,C2=R.C,ns=D.n_sec,nb=C2.nb,nx=D.nx,fb=D.b_pp/2000,fc=D.poteau/2000,o={};
  const put=(k,v,mx,cas)=>{if(!Number.isFinite(v))return;const c=o[k];if(!c||(mx?v>c.v:v<c.v))o[k]={v,cas};};
  const smp=(e,a,b,fn)=>{for(let q=0;q<=20;q++){const x=a+(b-a)*q/20;fn(efB(e,x).M);}};
  try{for(const d of XDISP){const An=analyser(R,C2,{niveau:'elu',disp:d});
      for(let j=1;j<nb;j++){const E=An.psE[j];if(!E)continue;
        put('ps:A',efB(E[0],fb).M,false,d);smp(E[0],fb,E[0].L-fb,m=>put('ps:1',m,true,d));
        for(let i=1;i<nx;i++){const m=Math.min(efB(E[i-1],E[i-1].L-fb).M,efB(E[i],fb).M);put(i===1||i===nx-1?'ps:B':'ps:C',m,false,d);}
        for(let i=1;i<nx-1;i++)smp(E[i],fb,E[i].L-fb,m=>put(nx>=5?'ps:2,3':'ps:2',m,true,d));}
      for(let i=1;i<nx;i++){const P=An.ppE[i];if(!P)continue;
        for(let j=0;j<ns;j++)smp(P[j],j===0?fc:0,P[j].L,m=>put('pp:Travée de rive',m,true,d));
        put('pp:Appui B (nu)',Math.min(efB(P[ns-1],P[ns-1].L-fc).M,efB(P[ns],fc).M),false,d);
        if(D.ny>=3){for(let j=ns;j<2*ns;j++)smp(P[j],j===ns?fc:0,j===2*ns-1?P[j].L-fc:P[j].L,m=>put('pp:Travée interm. (M+)',m,true,d));
          for(let j=ns+1;j<2*ns;j++)put('pp:Travée interm. (M−)',efB(P[j],0).M,false,d);}}}}
  finally{if(A)analyser(R,C2,SIMO);}
  XC={R,v:o};return o;}
const XNOM={all:'Q partout',imp:'cas ②',pair:'cas ③','12':'cas ④'};
function xcRows(g){const F=xcFrame(),D=R.D,rows=g==='ps'?R.sec.rows:R.pp.rows,out=[];
  for(const r of rows){const fr=F[r.k];if(!fr)continue;const mc=r.k==='pp:Appui B (nu)'?-R.pp.MBnu:r.M,mf=fr.v,sup=mc<0&&g==='ps'&&!/:(1|2|2,3)$/.test(r.k);
    let st,val;if(sup){val=1-Math.abs(mc)/Math.abs(mf);st=val<=D.beta_max/100+1e-9?'ok':'wn';}
    else{val=(Math.abs(mf)-Math.abs(mc))/Math.abs(mf);st=Math.sign(mf)!==Math.sign(mc)||val<=D.tol_xc/100+1e-9?'ok':'wn';}
    out.push({k:r.k,g,sec:r.section,mc,mf,cas:fr.cas,sup,val,st});}
  return out;}
const xcWarn=()=>{try{return['ps','pp'].flatMap(g=>xcRows(g)).filter(x=>x.st==='wn');}catch(e){return[];}};
function xcHTML(g){let L;try{L=xcRows(g);}catch(e){return'';}if(!L.length)return'';const D=R.D,nw=L.filter(x=>x.st==='wn').length;
  const inp=k=>`<input class="pdk" type="number" inputmode="decimal" data-i="${k}" value="${esc(I[k])}" step="1" min="${PDK[k][0]}" max="${PDK[k][1]}"> %`;
  return`<h3>${t('Contrôle par le portique 3D')}</h3><p class="mut stx">${g==='pp'?t('Le portique est recalculé pour les quatre dispositions de Q (Q partout, ②, ③, ④). On garde la valeur la plus défavorable au nu des appuis, puis on la compare au moment du calcul.'):t('Le portique est recalculé avec les mêmes dispositions de Q (elles alternent Q d’une travée de KL1 à l’autre, donc les L1 restent chargées sur toute leur longueur). On garde la valeur la plus défavorable au nu des appuis, puis on la compare au moment du calcul.')}</p>
  <div class="xcr">${g==='ps'?`<label>${t('Redistribution admise aux appuis')} ${inp('beta_max')}</label>`:''}<label>${t('Écart admis quand le portique dépasse le calcul')} ${inp('tol_xc')}</label></div>`+
  lignes([[t('Section')],[t('Calcul'),1],[t('Portique'),1],[t('Écart'),1],[t('État')]],L.map(x=>[esc(tx(x.sec)),f(x.mc,1),`${f(x.mf,1)}<br><small class="mut">${t(XNOM[x.cas])}</small>`,
    x.val<0?t('calcul > portique'):x.sup?`${t('redistribution')} ${f(x.val*100,0)} %`:(x.val>0?`+${f(x.val*100,0)} %`:`${f(x.val*100,0)} %`),
    x.st==='ok'?`<span class="ok">✓</span>`:`<span class="wn">! ${x.sup?t('redistribution > {0} %',D.beta_max):t('portique > calcul de plus de {0} %',D.tol_xc)}</span>`]))+
  say(esc(nw?t(R.D.ela?'{0} section(s) où le portique s’écarte du calcul au-delà de la limite. Ce n’est pas une erreur : le calcul suppose des appuis indéformables, le portique tient compte de la souplesse des poutres porteuses et des poteaux. Il faut pouvoir l’expliquer, ou augmenter la section.':'{0} section(s) où le portique s’écarte du calcul au-delà de la limite. Ce n’est pas une erreur : le calcul suppose des appuis indéformables et une redistribution plastique, le portique tient compte de la souplesse des poutres porteuses et des poteaux. Il faut pouvoir l’expliquer, ou augmenter la section.',nw)
    :t('Le calcul couvre le portique dans les limites fixées : les deux sont cohérents.')),nw>0);}

/* ================= remarque 6 : torsion des poutres de rive (affichage du calcul) ================= */
function torHTML(g){const x=R.tor&&R.tor[g];if(!x)return'';const D=R.D,F=(v,d)=>f(v,d),inp=`<input class="pdk" type="number" inputmode="decimal" data-i="k_tor" value="${esc(I.k_tor)}" step="0.1" min="0.4" max="1">`;
  const orig=g==='ps'?t('Couple réparti venu de la dalle : m = |M_A dalle| = {0} kN·m/m (αm = −1/16 au bord coulé avec la poutre). Poutre encastrée en torsion sur les KL1 : T = k m L / 2.',F(x.src,2))
    :t('Couple venu de chaque L1 qui s’arrête sur la KL1 de rive : |M_A L1| = {0} kN·m (αm = −1/24), {1} L1 par travée. Poutre encastrée en torsion sur les poteaux : T = k × {1} × |M_A| / 2.',F(x.src,1),x.n);
  const rows=[[t('Couple de torsion T'),`T = ${F(x.T,1)} kN·m`],[t('Effort tranchant V (portique)'),`V = ${F(x.V,1)} kN`],['Wt = b² (3h − b) / 6',`${F(x.Wt/1e6,2)} × 10⁶ mm³`],
    [t('Limite de section'),`V/(b h0) + T/(0,8 Wt) = ${F(x.lim,2)} ${x.limOk?'≤':'>'} ${F(x.limMax,2)} MPa`],[t('Calcul nécessaire ?'),`V/(b h0) + T/Wt ${x.cons?'≤':'>'} 0,7 ft = ${F(0.7*D.ft,2)} MPa → ${x.cons?t('non, étriers minimaux'):t('oui')}`]];
  if(!x.cons)rows.push(['βt = 1,5 / (1 + 0,5 V Wt / (T b h0))',F(x.bt,3)],[`Ast1/s (ζ = ${F(x.zeta,1)}, Acor = ${F(x.bcor,0)} × ${F(x.hcor,0)})`,`(T − 0,35 βt ft Wt) / (1,2 √ζ fyv Acor) = ${F(x.ast1,3)} mm²/mm`],
    [t('Asv/s pour V'),`(V − (1,5 − βt) 0,7 ft b h0) / (fyv h0) = ${F(x.asv,3)} mm²/mm`],[t('Par brin'),`Ast1/s + Asv/2s = ${F(x.leg,3)} mm²/mm → ${x.prop}`],
    [t('Aciers longitudinaux de torsion'),t('Astl = {0} mm², à répartir sur le pourtour en plus des barres de flexion',F(x.Astl,0))]);
  return`<h3>${t('Torsion de la poutre de rive')}</h3><p class="mut stx">${esc(orig)}</p><div class="xcr"><label>${t('Coefficient k de torsion de compatibilité')} ${inp}</label></div>`+
    lignes([[t('Étape')],[t('Calcul')]],rows.map(([a,b])=>[esc(a),esc(b)]))+`<p class="mut stx">${t('k = 1 : tout le moment de rive passe en torsion (équilibre). k < 1 : la poutre fissurée en torsion en reprend moins (torsion de compatibilité) ; 0,4 est la valeur courante des logiciels chinois.')}</p>`;}
