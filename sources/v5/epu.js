/* ================= recommandation 1 : épure des matériaux de la KL1 ================= */
function epuData(){const a=arrets(R,pose),E=a.epure();return{a,E};}
function muBas(t){const D=R.D,p=R.pp,row=p.rows.find(r=>r.section===(t===0||t===D.ny-1?'Travée de rive':'Travée interm. (M+)'))||p.rows[0],A=lireBarres(pose[row.k]);
  if(!(A>0))return 0;const x=Math.min(D.fy*A/(D.alpha1*D.fc*p.bf),xiB(D)*row.h0);return D.fy*A*(row.h0-x/2)/1e6;}
DRAW.epure=w=>{const{a,E}=epuData(),D=R.D,ny=D.ny,l=D.Ly,Yp=k=>m1Y(D,k),X=Yp(ny),c=D.poteau,env=R.pp.env,H=260,pl=40,pr=10,pt=18,pb=28;
  const top=E.sup.length?Math.max(...E.sup.flatMap(S=>S.lays.map(o=>o.Muw)),...env.Mmin.map(m=>-m[0])):Math.max(...env.Mmin.map(m=>-m[0]));
  const mb=[...Array(ny)].map((_,t)=>muBas(t)),bot=Math.max(...mb,...env.Mmax.map(m=>m[0]));
  const lo=-top*1.12,hi=bot*1.12,sx=x=>pl+(w-pl-pr)*x/X,sy=m=>pt+(H-pt-pb)*(m-lo)/(hi-lo),xs=env.x.map(v=>v*1000);
  const pts=arr=>arr.map((m,i)=>`${sx(xs[i]).toFixed(1)},${sy(m[0]).toFixed(1)}`).join(' ');
  let s=`<polygon points="${pts(env.Mmax)} ${pts(env.Mmin).split(' ').reverse().join(' ')}" fill="var(--soft)"/>`;
  s+=`<polyline points="${pts(env.Mmin)}" fill="none" stroke="var(--bd2)" stroke-width="1.6"/><polyline points="${pts(env.Mmax)}" fill="none" stroke="var(--bd2)" stroke-width="1.6"/>`;
  s+=`<line x1="${sx(0)}" x2="${sx(X)}" y1="${sy(0)}" y2="${sy(0)}" stroke="var(--mut)"/>`;
  for(let k=0;k<=ny;k++)s+=`<path d="M${sx(Yp(k))} ${sy(0)}l-5 9h10z" fill="var(--slate)"/>`+T(sx(Yp(k)),sy(0)+21,LET[k],'middle','tk','font-size:11px');
  /* moments résistants des barres supérieures : marches aux points d'arrêt posés */
  const L2=E.L.length>1,mr=x=>{let m=E.Muf;for(let k=1;k<ny;k++){const sd=x<Yp(k)?-1:1,dd=(x-Yp(k))*sd-c/2;
      for(const li of E.L.map((_,i)=>i)){const o=E.get(k,sd,li);if(!o)continue;if(dd<a.ppL(k,sd,li))m=Math.max(m,o.Muw);}}return m;};
  const br=new Set([0,X]);for(let k=1;k<ny;k++)for(const sd of[-1,1]){br.add(Yp(k)+sd*c/2);E.L.forEach((_,li)=>br.add(Yp(k)+sd*(c/2+a.ppL(k,sd,li))));}
  const B=[...br].filter(x=>x>=0&&x<=X).sort((p,q)=>p-q);let d='';
  for(let i=0;i<B.length-1;i++){const m=mr((B[i]+B[i+1])/2),y=sy(-m).toFixed(1);d+=(i?`L${sx(B[i]).toFixed(1)} ${y}`:`M${sx(B[i]).toFixed(1)} ${y}`)+`L${sx(B[i+1]).toFixed(1)} ${y}`;}
  s+=`<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
  /* barres inférieures : continues dans chaque travée */
  mb.forEach((m,t)=>{if(m>0)s+=`<path d="M${sx(Yp(t)+(t?c/2:0))} ${sy(m)}H${sx(Yp(t+1)-(t<ny-1?c/2:0))}" stroke="var(--ink)" stroke-width="2"/>`;});
  /* points d'arrêt : posé (trait), requis (repère rouge s'il dépasse le posé) */
  const fs='font-size:10px';let lab=[];
  for(const S of E.sup)for(const o of S.lays){const Lp=a.ppL(S.k,S.sd,o.li),xp=Yp(S.k)+S.sd*(c/2+Lp),y=sy(-o.Muw);
    s+=`<line x1="${sx(xp)}" x2="${sx(xp)}" y1="${y}" y2="${sy(0)}" stroke="var(--ink)" stroke-dasharray="2 3" opacity=".55"/>`;
    if(Number.isFinite(o.Lr)&&o.Lr>Lp+1){const xr=Yp(S.k)+S.sd*(c/2+o.Lr);s+=`<line x1="${sx(xr)}" x2="${sx(xr)}" y1="${y-6}" y2="${y+6}" stroke="var(--ko)" stroke-width="2"/>`;}
    lab.push([sx(xp)+(S.sd<0?-3:3),y-4,String(Lp),Number.isFinite(o.Lr)&&o.Lr>Lp+1,S.sd<0?'end':'start']);}
  const occ=[];for(const[x,y,tx,bad,an]of lab){const wd=tx.length*6.2,x0=an==='end'?x-wd:x,x1=x0+wd;if(occ.some(r=>x0<r[1]+2&&x1>r[0]-2&&Math.abs(y-r[2])<11))continue;occ.push([x0,x1,y]);s+=T(x,y,tx,an,'',fs+(bad?';fill:var(--ko);font-weight:700':''));}
  /* niveaux des moments résistants à gauche */
  const lv=[E.Muf,...(E.sup[0]?E.sup[0].lays.map(o=>o.Muw):[])].sort((p,q)=>p-q);let ly=1e9;
  for(const m of lv.reverse()){const y=sy(-m);if(Math.abs(y-ly)<11)continue;s+=T(pl-4,y+3,f(m,0),'end','',fs);ly=y;}
  if(mb[0]>0)s+=T(pl-4,sy(mb[0])+3,f(mb[0],0),'end','',fs);
  return s;};
function epuHTML(){const{a,E}=epuData(),D=R.D,ny=D.ny;if(!E||!E.sup.length)return`<p class="mut">${t('Pas d’appui intermédiaire : pas de chapeaux à arrêter.')}</p>`;
  const cote=S=>`${LET[S.k]} ${S.sd<0?t('gauche'):t('droite')} (${S.end?t('travée de rive'):t('travée intermédiaire')})`;
  const CAS={1:t('cas 1 : 20d ; 1,2 la'),2:t('cas 2 : h0 et 20d ; 1,2 la + h0'),3:t('cas 3 : 1,3 h0 et 20d ; 1,2 la + 1,7 h0')};
  const rows=[];let bad=0;
  for(const S of E.sup)for(const o of S.lays){const Lp=a.ppL(S.k,S.sd,o.li),ok=Number.isFinite(o.Lr)&&Lp+1>=o.Lr;if(!ok)bad++;
    rows.push([`<b>${cote(S)}</b><small>${o.li?t('2e lit'):t('1er lit')} · ${o.n}Φ${o.d} · ${t('cas {0}',o.cas)}</small>`,
      Number.isFinite(o.dnn)?`${f(o.dnn,0)} / ${f(o.dfu,0)}`:t('jamais'),Number.isFinite(o.Lr)?f(o.Lr,0):'∞',`<span class="${ok?'ok':'ko'}">${f(Lp,0)} ${ok?'✓':'!'}</span>`]);}
  const o0=E.sup[0].lays[0],nt=a.note,meme=memeNote(D);
  const mode=nt?`<p class="mut stx">${t('Longueurs posées : celles de la note (2e lit 2300 mm ; 1er lit 3200 mm côté travée de rive, 3500 mm côté travée intermédiaire).')}</p><div class="acts"><button data-a="arrkl1" data-v="epure">${t('Prendre les longueurs de l’épure')}</button></div>`
    :`<p class="mut stx">${t('Longueurs posées : celles de l’épure, arrondies au multiple de 50 mm supérieur.')}</p>${meme&&I.arrKL1==='epure'?`<div class="acts"><button data-a="arrkl1" data-v="note">${t('Revenir aux longueurs de la note')}</button></div>`:''}`;
  return`<p class="mut stx">${t('Les moments résistants des barres posées doivent couvrir partout l’enveloppe des moments. Chaque lit de chapeaux s’arrête au-delà du point où il n’est plus nécessaire (point théorique) et assez loin du point où il est pleinement utilisé (GB 50010 §9.2.3). Les filantes supérieures ({0}, Mu = {1} kN·m) restent sur toute la longueur.',esc(E.fil),f(E.Muf,0))}</p>
  <svg data-d="epure" width="100%" height="260"></svg>
  <p class="nt">${t('Moments en kN·m, négatifs vers le haut. En rouge, l’enveloppe ; en noir, les moments résistants des barres posées. Pointillés : arrêts posés, en mm depuis le nu ; repère rouge : longueur requise quand elle dépasse la longueur posée.')}</p>
  <div class="epu">${lignes([[t('Chapeau')],[t('Points (mm)'),1],[t('Requis'),1],[t('Posé'),1]],rows)}</div>
  <p class="mut stx">${t('Points : point théorique (le lit n’est plus nécessaire) / point où il est pleinement utilisé, en mm depuis le nu.')} ${Object.values(CAS).join(' ; ')}. ${t('Le cas 3 s’applique quand le point d’arrêt reste dans la zone de moment négatif.')}</p>
  <p class="mut stx">${t('la = ζa lab = {0} mm pour Φ{1} (lab = 0,14 fy / ft × d = {2} mm, ζa = {3}) ; h0 = {4} mm ; V = {5} kN, 0,7 ft b h0 = {6} kN.',f(o0.la,0),o0.d,f(o0.lab,0),f(o0.za,1),f(o0.h0,0),f(o0.V,0),f(o0.Vc,0))}</p>
  ${bad?`<p class="mut stx"><span class="ko">!</span> ${t('{0} longueur(s) posée(s) plus courte(s) que l’épure : voir le Bilan.',bad)}</p>`:''}
  ${mode}`;}
