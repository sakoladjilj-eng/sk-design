/* ================= fiche de calcul : chaque étape avec sa valeur, liée aux barres posées ================= */
function ficheData(c,v){const S=etapes(c);if(!S)return null;const D=R.D,p=c.k.split(':'),sw={},over={};
  const u=id=>sw[id];for(const s of S){const[id,,,,,fn]=s;sw[id]=over[id]!=null?over[id]:fn(u);}
  const fy=p[0]==='dalle'?D.fy_dalle:D.fy,a1=D.alpha1,fc=D.fc,F=(x,d)=>f(x,d),fr=x=>{const s=frac(x);return s&&s!==String(x)?s:F(x,4);};
  const H=p[0]==='dalle'?D.h_dalle:p[0]==='ps'?D.h_sec:p[0]==='pp'?D.h_pp:null;
  const sub={M:()=>sw.am!=null?`(${fr(sw.am)}) × ${F(sw.q,2)} × ${F(sw.l0/1000,2)}²`:'',
    as:()=>`${F(Math.abs(sw.M),1)}×10⁶ / (${F(a1,1)} × ${F(fc,1)} × ${F(sw.b,0)} × ${F(sw.h0,0)}²)`,
    xi:()=>`1 − √(1 − 2 × ${F(sw.as,4)})`,
    As:()=>c.type==='pot'?`(${F(Math.abs(sw.N),0)}×10³ / (0,9 × ${F(sw.phi,3)}) − ${F(fc,1)} × ${F(R.pot.A,0)}) / ${D.fy}`:`${F(a1,1)} × ${F(fc,1)} × ${F(sw.b,0)} × ${F(sw.xi,4)} × ${F(sw.h0,0)} / ${fy}`,
    h0:()=>H?`${H} − ${F(sw.aS,0)}`:'',
    V:()=>sw.al!=null?`${F(sw.al,2)} × ${F(sw.q,2)} × ${F(sw.ln/1000,3)}`:'',
    as0:()=>`${F(Math.abs(sw.M),1)}×10⁶ / (${F(a1,1)} × ${F(fc,1)} × ${F(sw.b,0)} × ${F(sw.h0,0)}²)`,xi0:()=>`1 − √(1 − 2 × ${F(sw.as0,4)})`,
    Mu1:()=>sw.Asp!=null?`${D.fy} × ${F(sw.Asp,0)} × (${F(sw.h0,0)} − 40) / 10⁶`:'',
    ...(sw.Mu1!=null?{as:()=>`(${F(Math.abs(sw.M),1)} − ${F(sw.Mu1,1)})×10⁶ / (${F(a1,1)} × ${F(fc,1)} × ${F(sw.b,0)} × ${F(sw.h0,0)}²)`,As:()=>`${F(a1,1)} × ${F(fc,1)} × ${F(sw.b,0)} × ${F(sw.xi,4)} × ${F(sw.h0,0)} / ${fy} + ${F(sw.Asp,0)}`}:{}),
    asv:()=>c.e?`(${F(Math.abs(sw.V),1)} − ${F(sw.Vc,1)})×10³ / (${c.e.fyv} × ${c.e.h0})`:''};
  const rows=S.map(s=>{let[id,nom,form,unit,dec]=s;let val=id==='am'?fr(sw[id]):F(sw[id],dec);let note='';

    if(id==='xi0'){const lm=R.D.ela?R.xi_b:0.35;note=sw.xi0>lm?t('> 0,35 : on ajoute des aciers comprimés').replace(/0[,.]35/,R.D.ela?'ξb':'$&'):R.D.ela?'≤ ξb':'≤ 0,35';}if(id==='xi'&&c.type==='flex'){const rr=(p[0]==='ps'?R.sec.rows:p[0]==='pp'?R.pp.rows:R.dalle.rows).find(x=>x.k===c.k)||{},pl=!R.D.ela&&(p[0]==='dalle'?rr.coef<0:!!rr.plast),lim=pl?0.35:R.xi_b;note=(sw.xi<=lim+1e-9?'≤ ':'> ')+F(lim,pl?2:3)+(pl?t(' (rotule plastique)'):' (ξb)');}
    const fk=c.k+'|'+id,chg=FV[fk]!=null&&FV[fk]!==val;FV[fk]=val;if(id==='q')nom='q';return{id,nom,form:form?dc(form):'',sub:sub[id]?sub[id]():'',val,unit,note,chg};});
  return rows;}
function poseLigne(c,v){const P=pose[c.k]||'—';
  if(c.type==='flex'||c.type==='sus'||c.type==='pot'){const rq=Number.isFinite(v.req)?v.req:c.req;return[t('Barres posées {0}',esc(P)),`As = ${f(v.A,0)} mm² ${v.A>=rq-1e-6?'≥':'<'} ${f(rq,0)} mm²`];}
  if(c.type==='dalle')return[t('Barres posées {0}',esc(P)),`As = ${f(v.A,0)} mm²/m ${v.A>=c.req-1e-6?'≥':'<'} ${f(c.req,0)} mm²/m`];
  if(c.type==='etr'&&Number.isFinite(v.A))return[t('Étriers posés {0}',esc(P)),`Asv/s = ${f(v.A,3)} → Vcs = ${f(c.e.Vc,1)} + ${c.e.fyv} × ${f(v.A,3)} × ${c.e.h0} / 10³ = ${f(v.Vcs,1)} kN ${v.Vcs>=c.e.V-1e-6?'≥':'<'} V = ${f(c.e.V,1)} kN`+(v.z?`<br>${esc(t('Étriers en deux zones'))} : ${esc(zoneTxt(v.z))} (GB 50010 §6.3.2)`:'')];
  return[t('Barres posées {0}',esc(P)),requis(c,v)+(obtenu(c,v)?' · '+t('obtenu {0}',obtenu(c,v)):'')];}
function ficheHTML(k0){if(SEL==='projet')return'';const k=k0||m1KF(SEL,M1FX),e=EV[k];if(!e)return'';const c=e.c,v=e.v,L=ficheData(c,v),pl=poseLigne(c,v);
  const comp=false?`<p class="mut" style="font-size:12.5px;margin:6px 0 0">${t('Avec h0 = {0} mm, ξ = {1} dépasse 0,35. On prolonge 2Φ{2} inférieurs dans l’appui (As′ = {3} mm²) : Mu1 = {4} kN·m, ξ = {5}',R.sec.comp.h0,f(R.sec.comp.xi0,3),R.sec.comp.d,f(R.sec.comp.Asp,0),f(R.sec.comp.Mu1,1),f(R.sec.comp.xi,4))}.</p>`:'';
  return`<div${k0?' class="fiche2"':' id="fiche"'}><h3>${t('Calcul')} · ${esc(nomK(c))}</h3>${demarche(c)}${L?`<div class="fi">${L.map(o=>`<div class="fr${o.chg?' chg':''}" data-fr="${o.id}"><b>${esc(o.nom)}</b><span class="fm">${o.id==='aS'&&asOpts(c)?asSel(c):o.form?esc(o.form):''}${o.sub?`<br><small>= ${esc(o.sub)}</small>`:''}</span><span class="fv">${o.val}<small> ${o.unit}</small>${o.note?`<em>${esc(o.note)}</em>`:''}</span></div>`).join('')}</div>`
    :`<p class="mut" style="font-size:13px">${t('Règle constructive, sans calcul de section.')}</p>`}
  <div class="fpose ${v.ok?'ok':'ko'}"><b>${pl[0]}</b><span>${pl[1]}</span><i>${v.ok?'✓':'✗'}</i></div>${comp}</div>`;}
function asSel(c){const r=(c.k.startsWith('pp:')?R.pp.rows:R.sec.rows).find(x=>x.k===c.k);if(!r||!r.sit)return'';const O=asOpts(c);
  return`<select data-as="${esc(c.k)}" aria-label="${esc(t('Situation pour as'))}"><option value="auto"${r.sit.auto?' selected':''}>${esc(t('selon la démarche de la note'))}${r.sit.auto?` (${esc(sitNom(c,r.sit.as))})`:''}</option>${O.map(([v,l])=>`<option value="${v}"${!r.sit.auto&&r.sit.as===v?' selected':''}>${esc(l)} : as = ${v} mm</option>`).join('')}</select>`;}
function demarche(c){const p=c.k.split(':');if(c.type!=='flex')return'';const r=(p[0]==='pp'?R.pp.rows:R.sec.rows).find(x=>x.k===c.k);if(!r||!r.sit)return'';
  let s=t('h0 = h − as. Le petit as dépend de la situation : enrobage, nombre de lits, barres qui se croisent.');
  if(p[0]==='ps'&&r.sit.as!==40&&r.sit.auto)s+=' '+t('Démarche de la note : avec un lit (as = 40 mm), h0 = {0} mm et As = {1} mm², qui ne tiennent pas sur un lit dans b = {2} mm. On passe donc à la situation deux lits (as = {3} mm).',r.sit.h01,f(r.sit.As1,0),R.D.b_sec,r.sit.as);
  if(p[0]==='pp'&&/^Appui/.test(p[1]))s+=' '+t('Sur l’appui de KL1, ses barres supérieures passent sous celles de la dalle et des L1, d’où un as plus grand.');
  if(!r.sit.auto)s+=' '+t('Situation choisie à la main.');
  return`<p class="mut dem">${esc(s)}</p>`;}
function ficheRef(){const x=$('#fiche');if(x)x.outerHTML=ficheHTML();}
/* ================= fil des charges : dalle → L1 → KL1 → poteau ================= */
function chainHTML(full,only){const D=R.D,s=D.Ly/D.n_sec/1000,d=R.dalle,S=R.sec,P=R.pp,qk=R.chg?R.chg.qkMax:D.q_k,gG=D.gG,gQ=D.gQ;
  const st=[['dalle',t('Dalle LB1'),`q = ${f(d.q,2)} kN/m²`,`q = ${f(gG,1)} × ${f(d.g,2)} + ${f(gQ,1)} × ${f(qk,1)} = ${f(d.q,2)} kN/m²`],
    ['ps',t('Poutre L1'),`q = ${f(S.q,2)} kN/m`,`gk = ${f(d.g,2)} × ${f(s,2)} + ${f(S.gown,2)} = ${f(S.g,2)} kN/m ; qk = ${f(qk,1)} × ${f(s,2)} = ${f(S.qk,1)} kN/m ; q = ${f(gG,1)} × ${f(S.g,2)} + ${f(gQ,1)} × ${f(S.qk,1)} = ${f(S.q,2)} kN/m`],
    ['pp',t('Poutre KL1'),`G + Q = ${f(P.G,0)} + ${f(P.Q,0)} kN`,t('réactions des L1 sur KL1 : Gk = {0} kN (avec le poids propre de KL1), Qk = {1} kN ; G = {2} × Gk = {3} kN, Q = {4} × Qk = {5} kN',f(P.Gk,1),f(P.Qk,1),f(gG,1),f(P.G,1),f(gQ,1),f(P.Q,1))],
    ['pot',t('Poteau KZ1'),`N = ${f(R.pot.Nmax,0)} kN`,t('somme des réactions des KL1 sur le poteau le plus chargé, sur {0} niveau(x)',D.n_niv)]];
  if(full){const k=only?st.findIndex(x=>x[0]===only)+1:st.length;return`${only?'':`<h3>${t('Fil des charges')}</h3>`}<div class="chainf">${st.slice(0,k).map(([g,n,,x],i)=>`<button data-go="${g}" class="${only===g?'on':''}"><b>${'①②③④'[i]} ${esc(n)}</b><span>${esc(x)}</span></button>`).join('')}</div>`;}
  return`<div class="chain" aria-label="${esc(t('Fil des charges'))}">${st.map(([g,n,v,x],i)=>`<button data-go="${g}" class="${SEL===g?'on':''}" title="${esc(x)}"><b>${'①②③④'[i]} ${esc(n)}</b><span>${esc(v)}</span></button>`).join('<i>→</i>')}</div>`;}
/* ================= ce qui a changé : avant → après ================= */
let CHG=null,FV={};
function cles(){const o={},put=(k,l,v,u,d)=>{if(Number.isFinite(v))o[k]=[l,v,u,d];};
  const D=R.D;put('d:hd',t('Dalle LB1')+' · h',D.h_dalle,'mm',0);put('d:hs',t('Poutre L1')+' · h',D.h_sec,'mm',0);put('d:bs',t('Poutre L1')+' · b',D.b_sec,'mm',0);put('d:hp',t('Poutre KL1')+' · h',D.h_pp,'mm',0);put('d:bp',t('Poutre KL1')+' · b',D.b_pp,'mm',0);
  put('dq',t('Dalle LB1')+' · q',R.dalle.q,'kN/m²',2);put('sq',t('Poutre L1')+' · q',R.sec.q,'kN/m',2);put('pg',t('Poutre KL1')+' · G',R.pp.G,'kN',1);put('pq',t('Poutre KL1')+' · Q',R.pp.Q,'kN',1);
  put('pm',t('Poutre KL1')+' · MB',Math.abs(R.pp.MBnu),'kN·m',1);put('n',t('Poteau KZ1')+' · N',R.pot.Nmax,'kN',0);
  C.forEach(c=>{const e=EV[c.k];if(!e)return;const r=Number.isFinite(e.v.req)?e.v.req:c.req;if(Number.isFinite(r)&&c.type!=='etr'&&c.type!=='dalle')put('r:'+c.k,`${t(NOMEL[grpOf(c)]||'')} · ${nomK(c)} · As`,r,'mm²',0);else if(c.type==='dalle')put('r:'+c.k,`${t('Dalle LB1')} · ${nomK(c)} · As`,c.req,'mm²/m',0);});
  return o;}
function diffCles(a,b,lab){const L=[];for(const k in b){if(!a[k])continue;const x=a[k][1],y=b[k][1];if(Math.abs(y-x)>Math.max(1e-9,Math.abs(x)*5e-4))L.push([b[k][0],x,y,b[k][2],b[k][3]]);}CHG=L.length?{lab,L}:null;}
function chgHTML(){if(!CHG)return'';const n=CHG.L.length,L=CHG.L.slice(0,8);
  return`<div class="chg"><b>${t('Ce que ta modification de {0} a changé',esc(CHG.lab))}</b>${L.map(([l,a,b,u,d])=>`<div><span>${esc(l)}</span><em>${f(a,d)} → <b>${f(b,d)}</b> ${u}</em></div>`).join('')}${n>8?`<small>${t('et {0} autres valeurs',n-8)}</small>`:''}</div>`;}
