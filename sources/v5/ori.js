/* ================= enveloppe des cas de charge de la KL1 (cas ① à ④ de la note) ================= */
let ENVC='all';
const CASPAT={2:[1,0,1],3:[0,1,0],4:[1,1,0]};
function casPP(){const p=R.pp,D=R.D,n=D.ny,ns=D.n_sec,l0=p.l0/1000,env=p.env,L=[];
  if(p.table){const c=p.cas;for(const kk of[2,3,4]){const sup=[0,c[1].MB+c[kk].MB,c[1].MC+c[kk].MC,0],m=CASPAT[kk],M=[];
      for(let t=0;t<n;t++){const l=D.irr?D.ly[t]/1000:l0;for(let k=t?1:0;k<=ns;k++){const x=k*l/ns,P=p.G+p.Q*m[t];let m0=0;
        for(let j=1;j<ns;j++){const a=j*l/ns;m0+=P*(x<=a?x*(l-a)/l:a*(l-x)/l);}M.push(m0+sup[t]*(1-x/l)+sup[t+1]*x/l);}}
      L.push({id:String(kk),lab:'①+'+'②③④'[kk-2],M});}}
  else{const nm=[...new Set(Object.values(p.E).map(v=>v&&v[1]).filter(Boolean))];
    nm.forEach((s,i)=>{const cb=env.combos[s];if(cb)L.push({id:String(i+2),lab:s.replace('Q(',t('Q travées ')).replace(')',''),M:cb.M.slice()});});}
  const x=env.x,mx=x.map((_,i)=>Math.max(...L.map(c=>c.M[i]))),mn=x.map((_,i)=>Math.min(...L.map(c=>c.M[i])));
  return{x,L,mx,mn,ns,n};}
DRAW.envCas=w=>{const e=casPP(),H=230,pl=50,pr=16,pt=26,pb=26,X=e.x[e.x.length-1],all=[...e.mx,...e.mn,0],lo=Math.min(...all),hi=Math.max(...all);
  const sx=x=>pl+(w-pl-pr)*x/X,sy=v=>pt+(H-pt-pb)*(v-lo)/(hi-lo),pts=a=>a.map((v,i)=>`${sx(e.x[i]).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
  const sel=e.L.find(c=>c.id===ENVC);let s=`<line x1="${pl}" x2="${w-pr}" y1="${sy(0)}" y2="${sy(0)}" stroke="var(--mut)"/>`;
  for(let j=0;j<=e.n;j++)s+=`<path d="M${sx(e.x[j*e.ns])} ${sy(0)}l-6 10h12z" fill="var(--slate)"/>`+T(sx(e.x[j*e.ns]),sy(0)+22,LET[j],'middle','tk','font-size:11px');
  s+=`<polygon points="${pts(e.mx)} ${pts(e.mn).split(' ').reverse().join(' ')}" fill="var(--soft)" opacity="${sel?.5:1}"/>`;
  e.L.forEach(c=>{if(c!==sel)s+=`<polyline points="${pts(c.M)}" fill="none" stroke="var(--mut)" stroke-width="1" stroke-dasharray="${sel?'3 3':''}" opacity="${sel?.6:.8}"/>`;});
  if(sel)s+=`<polyline points="${pts(sel.M)}" fill="none" stroke="var(--bd2)" stroke-width="2.5"/>`;
  else s+=`<polyline points="${pts(e.mx)}" fill="none" stroke="var(--bd2)" stroke-width="2"/><polyline points="${pts(e.mn)}" fill="none" stroke="var(--bd2)" stroke-width="2"/>`;
  /* valeurs qui dimensionnent */
  const ns=e.ns,rng=(a,b)=>[...Array(b-a+1)].map((_,k)=>a+k),who=(i,v)=>(e.L.find(c=>Math.abs(c.M[i]-v)<1e-6)||{}).lab||'';
  const E=R.pp.table?R.pp.E:null,mk=(idx,arr,mx,ev)=>{const i=idx.reduce((b,j)=>mx?(arr[j]>arr[b]?j:b):(arr[j]<arr[b]?j:b),idx[0]),v=ev?ev[0]:arr[i];if(Math.abs(v)<1e-6)return'';const y=sy(v),dn=v>0;
    return`<circle cx="${sx(e.x[i])}" cy="${y}" r="3.5" fill="var(--bd2)"/>`+T(Math.min(w-60,Math.max(pl+40,sx(e.x[i]))),dn?y+15:y-7,`${f(v,1)} (${ev?ev[1]:who(i,v)})`,'middle','tk','font-weight:600;font-size:11.5px');};
  s+=mk(rng(1,ns-1),e.mx,true,E&&E.M1max)+mk([ns],e.mn,false,E&&E.MBmin);if(e.n>=3)s+=mk(rng(ns+1,2*ns-1),e.mx,true,E&&E.M2max)+mk(rng(ns+1,2*ns-1),e.mn,false,E&&E.M2min);
  return s+T(4,13,'M (kN·m)','start','tk','font-size:11px')+hvAttr(sel?[{l:'M',p:sel.M.map((v,i)=>[sx(e.x[i]),sy(v),e.x[i],v])}]:[{l:'max',p:e.mx.map((v,i)=>[sx(e.x[i]),sy(v),e.x[i],v])},{l:'min',p:e.mn.map((v,i)=>[sx(e.x[i]),sy(v),e.x[i],v])}],'kN·m');};
function envCasHTML(){const e=casPP(),tb=R.pp.table;
  const txt={'2':t('② : Q sur les travées 1 et 3. Donne le plus grand moment en travée 1 et le plus petit en travée 2.'),'3':t('③ : Q sur la travée 2 seule. Donne le plus grand moment en travée 2.'),'4':t('④ : Q sur les travées 1 et 2. Donne le moment le plus négatif sur l’appui B.')};
  return`<h3>${t('Enveloppe des cas de charge')}</h3><p class="mut stx">${t('Chaque cas place l’exploitation Q autrement. L’enveloppe garde en chaque point la valeur la plus défavorable : c’est elle qui dimensionne les sections.')}</p>
  <div class="seg envb">${[['all',t('Enveloppe')],...e.L.map(c=>[c.id,c.lab])].map(([k,l])=>`<button data-envc="${k}" aria-pressed="${ENVC===k}">${esc(l)}</button>`).join('')}</div>
  <svg data-d="envCas" width="100%" height="230"></svg><p class="mut stx" id="envtx">${tb&&txt[ENVC]?txt[ENVC]:t('Les points marqués sont les valeurs de la note : M1 max, MB min, M2 max et M2 min, avec le cas qui les donne.')}</p>`;}
function envCasSet(k){ENVC=k;const w=document.querySelector('#sx-eff');if(!w)return;const h=w.querySelector('.envw');if(h){h.innerHTML=envCasHTML();const s=h.querySelector('svg[data-d]');s.innerHTML=DRAW.envCas(s.clientWidth||360);}}

/* ================= origine de chaque barre (clic dans les plans 3D) ================= */
let ORI=null;
function oriPick(b){ORI=b?{k:b.k,lab:b.lab,d:b.d,c:b.c}:null;oriRef();}
function oriRef(){const o=document.getElementById('ori');if(o)o.innerHTML=oriHTML();}
function ppComb(sec){const E=R.pp.E;return{'pp:Travée de rive':E.M1max,'pp:Appui B (nu)':E.MBmin,'pp:Travée interm. (M+)':E.M2max,'pp:Travée interm. (M−)':E.M2min}[sec];}
function oriHTML(){if(!ORI)return`<p class="mut stx">${t('Clique sur une barre : sa fiche d’origine s’affiche ici.')}</p>`;
  const D=R.D,k=ORI.k,e=k&&EV[k],c=e?e.c:null,g=k?k.split(':')[0]:'',L=[],F=(x,d)=>f(x,d);
  const row=g==='dalle'?R.dalle.rows.find(r=>r.k===k):g==='ps'?R.sec.rows.find(r=>r.k===k):g==='pp'?R.pp.rows.find(r=>r.k===k):null;
  if(row&&c&&c.type!=='mont'){
    if(g==='pp'){const cb=ppComb(k);L.push([t('Moment de calcul'),t('M = {0} kN·m, combinaison {1} (calcul élastique)',F(row.M,1),cb?cb[1]:'—')+(k==='pp:Appui B (nu)'?t(', réduit au nu de l’appui'):'')]);}
    else L.push([t('Moment de calcul'),`M = αm q l0² = ${frac(row.coef)} × ${F(g==='dalle'?R.dalle.q:R.sec.q,2)} × ${F(row.l0/1000,3)}² = ${F(row.M,2)} kN·m`+(row.red?' × 0,8':'')+` (${t(R.D.ela?'calcul élastique':'redistribution plastique')})`]);
    const h=g==='dalle'?D.h_dalle:g==='ps'?D.h_sec:D.h_pp,h0=row.h0||(g==='dalle'?R.dalle.h0:null);
    L.push([t('Section de calcul'),g==='dalle'?t('bande de 1 m : b = 1000 mm, h0 = {0} mm',h0):row.M<0&&/Travée/.test(k)?t('en travée, moment négatif : table tendue, section rectangulaire b = {0} mm, h0 = {1} mm',F(row.b,0),h0):row.M>0?t('en travée, table comprimée : section en T, b′f = {0} mm, h0 = {1} mm',F(row.b,0),h0):t('sur appui, table tendue : section rectangulaire b = {0} mm, h0 = {1} mm',F(row.b,0),h0)]);
    L.push([t('Acier requis'),`As = ${F(e.v.req||c.req,0)} mm²${g==='dalle'?'/m':''} (ξ = ${F(row.xi,3)})`]);}
  else if(c&&c.type==='mont')L.push([t('Rôle'),t('Barres d’érection (架立筋), règle constructive : au moins 2 barres, Φ ≥ {0} mm (GB 50010 §9.2.6)',F(e.v.req,0))]);
  else if(c&&c.type==='sus')L.push([t('Rôle'),t('Reprend la charge F = {0} kN que la poutre secondaire apporte sous la KL1 : As ≥ {1} mm²',F(R.pp.F,1),F(R.pp.Asb,0))]);
  else if(c&&c.type==='pot')L.push([t('Effort'),t('N max = {0} kN (poteau intérieur), As requis = {1} mm²',F(R.pot.Nmax,0),F(c.req,0))]);
  else if(k==='pp:peau'||k==='ps:peau')L.push([t('Rôle'),t('Armatures de peau : âme hw ≥ 450 mm, au moins 0,1 % b·hw par face, espacement ≤ 200 mm (GB 50010 §9.2.13)')]);
  if(e&&pose[k])L.push([t('Barres posées'),`${esc(pose[k])} = ${F(e.v.A,0)} mm²${g==='dalle'?'/m':''}${Number.isFinite(e.u)?` · ${F(e.u*100,0)} %`:''} ${e.v.ok?'✓':'✗'}`]);
  const ar={dsup:t('Chapeaux de dalle : a = l0/4 depuis le nu (q/g ≤ 3, règle forfaitaire).'),dinf:t('Barres inférieures de dalle : sur toute la travée, ancrées dans les poutres.'),
    inf:t('Barres inférieures : continues dans la travée et ancrées dans les appuis.'),
    sup:g==='ps'?t('Chapeaux de PS, 1er lit : arrêtés à ln/3 depuis le nu (règle forfaitaire).'):t('Chapeaux de KL1, 1er lit : longueur depuis le nu indiquée sur la barre, tirée de l’épure de la note.'),
    sup2:g==='ps'?t('Chapeaux de PS, 2e lit : arrêtés à ln/5 + 20d depuis le nu (règle forfaitaire).'):t('Chapeaux de KL1, 2e lit : longueur depuis le nu indiquée sur la barre, tirée de l’épure de la note.')}[ORI.c];
  if(ar)L.push([t('Arrêt'),ar]);
  const go=c&&['dalle','ps','pp'].includes(g)?`<div class="acts"><button data-ori="${esc(k)}">${t('Voir le calcul complet')} →</button></div>`:'';
  return`<div class="ori"><b>${esc(tx(ORI.lab))}</b><ol>${L.map(([a,b])=>`<li><span>${a}</span>${b}</li>`).join('')}</ol>${L.length?'':`<p class="mut">${t('Pas de calcul propre à cette barre : elle suit les dispositions constructives.')}</p>`}${go}</div>`;}
