/* ================= fiches à télécharger : note de calcul et fiche de ferraillage ================= */
let FICHE='note';
const FICHES=[['note','Note de calcul','Toutes les étapes de calcul de chaque élément : données, charges, schémas, moments et efforts, ferraillage et vérifications, puis le tableau des résultats.'],
  ['fer','Fiche de ferraillage','Le plan 平法, la coupe de chaque section, la nomenclature des armatures avec les recouvrements, et les quantités d’acier et de béton.']];
const FCSS=`:root{color-scheme:light}html,body{background:#fff;color:#15222b}body{overflow:visible;margin:0;font-size:13.5px}
.fw{max-width:820px;margin:0 auto;padding:28px 28px 60px}.fw h1{font-size:26px;margin:0 0 4px}.fw .fsub{color:#566570;margin:0 0 14px}
.fhd{display:flex;gap:16px;align-items:center;border-bottom:3px solid #0b4f66;padding-bottom:12px;margin-bottom:18px}.fhd .lg{width:46px;height:46px;border-radius:11px;background:#0b4f66;display:grid;place-items:center;flex:none}
.fim{margin-left:auto;width:168px;height:115px;flex:none;object-fit:contain}.fhd .lg svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:1.8}.fhd b{font-size:20px;letter-spacing:.3px}.fhd span{display:block;color:#566570;font-size:13px}
.fid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 18px}.fid div{background:#f2f5f6;border-radius:9px;padding:7px 10px}.fid span{display:block;font-size:11.5px;color:#566570}.fid b{font-size:14px}
.fpart{break-before:page;padding-top:6px}.fpart:first-of-type{break-before:auto}.fsuite{padding-top:22px}.fbl{break-inside:avoid}
.fpart>h2.fh2{font-size:21px;border-bottom:1px solid #dbe3e7;padding-bottom:6px;margin:26px 0 10px;color:#0b4f66}
.fpart .pst{display:block!important;margin:0 0 6px}.fpart .ih{margin-bottom:6px}.fpart .ih h1{font-size:18px}
.fin{display:inline-block;min-width:36px;padding:1px 6px;border:1px solid #dbe3e7;border-radius:5px;background:#faf8f6;font-weight:600}
.fcp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.fcp figure{margin:0;border:1px solid #dbe3e7;border-radius:10px;padding:8px;break-inside:avoid}.fcp figcaption{font-size:12.5px;font-weight:600;margin-bottom:4px}.fcp figcaption span{display:block;font-weight:400;color:#566570}
.fpl{border:1px solid #dbe3e7;border-radius:10px;margin:0 0 14px;break-inside:avoid}.fpl h3{margin:8px 12px 0}.fpl svg{display:block;width:100%;height:auto}
.fnote{font-size:12px;color:#566570;border-top:1px solid #dbe3e7;margin-top:28px;padding-top:8px}
table{break-inside:auto}tr{break-inside:avoid}.nomw{max-height:none;overflow:visible}svg text{font-family:inherit}
@page{size:A4;margin:14mm}@media print{.fw{padding:0;max-width:none}.noprint{display:none}}`;
function fStyle(){const[a,z]=prefFont();return[...document.querySelectorAll('head style')].map(s=>s.textContent).join('\n')+FCSS+`:root{--ff:${a};--ffz:${z};--ffm:${PREF.font==='plex'?'"IBM Plex Mono",monospace':a}}`;}
function fEntete(titre){const D=R.D,ko=kos().length+elsKo().length,now=new Date(),dt=now.toLocaleDateString(LOC[LANG],{year:'numeric',month:'long',day:'numeric'});
  return`<div class="fhd"><span class="lg">${ic('grid')}</span><div><b>SK DESIGN</b><span>${esc(t('Modèle 1 · Dalle unidirectionnelle'))} · GB 50010-2010 · ${f(R.D.gG,1)}G + ${f(R.D.gQ,1)}Q</span></div></div>
  <h1>${esc(titre)}</h1><p class="fsub">${esc(projNom())} · ${esc(dt)}</p>
  <div class="fid"><div><span>${esc(t('Plancher'))}</span><b>${f(m1X(D,D.nx)/1000,1)} × ${f(m1Y(D,D.ny)/1000,1)} m</b></div><div><span>${esc(t('Trame'))}</span><b>${D.nx} × ${D.ny} · ${D.irr?`${D.lx.map(v=>f(v/1000,2)).join(' ')} × ${D.ly.map(v=>f(v/1000,2)).join(' ')}`:`${f(D.Lx/1000,2)} × ${f(D.Ly/1000,2)}`} m</b></div>${usNom(I)?`<div><span>${esc(t('Usage'))}</span><b>${esc(usNom(I))}</b></div>`:''}<div><span>${esc(t('Matériaux'))}</span><b>${D.beton} · ${D.acier}</b></div><div><span>${esc(t('Vérifications'))}</span><b style="color:${ko?'#c4262e':'#18794e'}">${ko?esc(t('{0} à revoir',ko)):esc(t('Conforme'))} · ${m1Nv()}</b></div></div>`;}
function fPied(){return`<p class="fnote">${esc(t('Établi avec SK DESIGN. Charges verticales seules (1,3G + 1,3Q) ; vent et séisme non pris en compte. États limites de service : flèche et fissures sous G + ψq Q (ψq = {0}), classe d’environnement {1}.',f(R.D.psiq,1),ENVNOM(R.D.env)))}</p>`;}
/* rend la page d'un élément hors écran, dessine ses figures, puis la fige en texte */
function fRendre(html,w){const box=document.createElement('div');box.className='insp';box.style.cssText=`position:absolute;left:-20000px;top:0;width:${w||780}px;overflow:visible`;document.body.appendChild(box);box.innerHTML=html;
  box.querySelectorAll('svg[data-d]').forEach(s=>{const fn=DRAW[s.dataset.d];if(fn)try{s.innerHTML=fn(s.clientWidth||700,s);}catch(e){s.remove();}});return box;}
function fFige(box){box.querySelectorAll('button,.pnav,.snav,#sx-cor,.exo,.pbcmp,.pbo,.pbsl,.pbbt,.chf,.hvd,.hvh,[data-a],.envb').forEach(e=>e.remove());
  box.querySelectorAll('input,select,textarea').forEach(e=>{if(e.type==='checkbox'||e.type==='radio'){e.replaceWith(Object.assign(document.createElement('b'),{className:'fin',textContent:e.checked?'✓':'—'}));return;}
    const v=e.tagName==='SELECT'?(e.options[e.selectedIndex]||{}).text||'':e.value;e.replaceWith(Object.assign(document.createElement('b'),{className:'fin',textContent:v}));});
  box.querySelectorAll('svg').forEach(s=>{if(!s.getAttribute('viewBox')&&s.clientWidth&&s.clientHeight)s.setAttribute('viewBox',`0 0 ${s.clientWidth} ${s.clientHeight}`);});
  box.querySelectorAll('details').forEach(d=>d.open=true);box.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));box.querySelectorAll('.pst').forEach(s=>s.style.display='');
  const h=box.innerHTML;box.remove();return h;}
function fElem(g){const s0=STEP,e0=SEL;STEP=g;SEL=g;let h='';
  try{const box=fRendre(g==='pot'?inspPot():inspElem(g));const cp=box.querySelector('#cp');if(cp){cp.removeAttribute('id');try{cp.innerHTML=coupeSVG(cp.clientWidth||360,FOC[g],290,true);}catch(e){}}h=fFige(box);}finally{STEP=s0;SEL=e0;}
  return`<section class="fpart"><h2 class="fh2">${esc(t(NOMEL[g]))}</h2>${h}<h3>${esc(t('Règles du code'))}</h3>${tb16(r116(g))}</section>`;}
function fDonnees(){const s0=STEP,e0=SEL;STEP='donnees';SEL='projet';let h='';
  try{const box=fRendre(inspProjet());box.querySelectorAll('#sx-res,.ih').forEach(e=>e.remove());h=fFige(box);}finally{STEP=s0;SEL=e0;}
  return`<section class="fpart"><h2 class="fh2">${esc(t('Données du projet'))}</h2>${h}</section>`;}
function fTableau(){const L=tabRows();return`<section class="fpart"><h2 class="fh2">${esc(t('Tableau des résultats'))}</h2><table class="rt"><thead><tr>${['Élément','Section','Vérification','Effort de calcul','Requis','Posé','Taux','État'].map(l=>`<th>${esc(t(l))}</th>`).join('')}</tr></thead><tbody>
  ${L.map(r=>`<tr class="${r.ok?'':'ko'}"><td>${esc(r.el)}</td><td>${esc(r.sec)}</td><td>${esc(r.ty)}</td><td>${esc(r.ef)}</td><td>${esc(r.rq)}</td><td><b>${esc(r.po)}</b></td><td>${r.u==null?(r.ok?'OK':esc(t('NON'))):f(r.u*100,0)+' %'}</td><td>${esc(r.ok?t('Conforme'):t('À revoir'))}</td></tr>`).join('')}</tbody></table></section>`;}
function ficheNote(){return`<div class="fw">${fEntete(t('Note de calcul'))}${fDonnees()}${R.TR&&R.TR.length?`<section class="fpart"><h2 class="fh2">${esc(t('Trémies'))}</h2>${trCalcul(R.TR,R.D)}</section>`:''}${['dalle','ps','pp','pot'].map(fElem).join('')}${fTableau()}${fPied()}</div>`;}
function ficheFer(){const p0=PFS,N=nomC(),V=N.V,ds=Object.keys(N.byD).map(Number).sort((a,b)=>a-b);let pl='';
  try{for(const[k,l]of PFSH){PFS=k;pl+=`<div class="fpl"><h3>${esc(t('Plan 平法'))} · ${esc(t(l))}</h3><svg class="pf2" viewBox="0 0 1100 760">${pfSVG(1100,760)}</svg></div>`;}}finally{PFS=p0;pfSVG(10,10);}
  const ks=C.filter(c=>['dalle','flex','pot'].includes(c.type)).map(c=>c.k);let cps='';
  for(const k of ks){let s='';try{s=coupeSVG(360,k,280,true);}catch(e){continue;}const c=EV[k].c;cps+=`<figure><figcaption>${esc(t(NOMEL[grpOf(c)]))}<span>${esc(nomK(c))} · ${esc(pose[k]||'—')}</span></figcaption><svg viewBox="0 0 360 290" width="100%">${s}</svg></figure>`;}
  return`<div class="fw">${fEntete(t('Fiche de ferraillage'))}
  <div class="facts">${fact(t('Acier posé'),f(N.tot/1000,2),'t')}${fact(t('Ratio'),f(N.ratio,1),'kg/m²')}${fact(t('Béton'),f(V.tot,1),'m³')}${fact(t('Acier / béton'),f(N.tot/V.tot,0),'kg/m³')}</div>
  <section class="fpart"><h2 class="fh2">${esc(t('Plan 平法 · notation 22G101'))}</h2>${pl}</section>
  <section class="fpart"><h2 class="fh2">${esc(t('Coupes des sections'))}</h2><div class="fcp">${cps}</div></section>
  <section class="fpart"><h2 class="fh2">${esc(t('Nomenclature des armatures'))}</h2>${nomTable(N,'tout')}${lapHTML(N)}
   <h3>${esc(t('Récapitulatif par diamètre'))}</h3>${rc16(N,1)}
   <h3>${esc(t('Béton par élément'))}</h3>${lignes([[t('Élément')],['m³',1]],[[t('Dalle LB1'),f(V.dalle,1)],[t('Poutres L1 (sous la dalle)'),f(V.ps,1)],[t('Poutres KL1 (sous la dalle)'),f(V.pp,1)],[t('Poteaux KZ1'),f(V.po,1)],[`<b>${t('Total')}</b>`,`<b>${f(V.tot,1)}</b>`]])}</section>${fPied()}</div>`;}
const FFONT=`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Noto+Sans+SC:wght@400;500;700&display=swap">`;
const fMx=k=>{const m=/^m(\d+)/.exec(k);return!!m&&+m[1]>3;};
const FTIT=k=>/^cls/.test(k)?(k==='clsc'?'Corrigé':'Sujets'):k==='car'?'Carnet de chantier':k==='pho'?'Contrôle des barres sur photo':/^bat/.test(k)?({d:'Dossier complet',n:'Notes de calcul',f:'Plans et nomenclatures',s:'Calcul du bâtiment',c:'Carnet de chantier'}[k[3]]||'Dossier complet'):k==='guide'?'Guide de SK DESIGN':/note$/.test(k)?'Note de calcul':/^m2[12]fer/.test(k)?'Plans de la charpente':'Fiche de ferraillage';
function ficheDoc(k,exp){return dc16(k,fdoc16(k,exp));}
function fdoc16(k,exp){if(/^bat.:\d+:/.test(k))return batPage(k,exp);const titre=t(FTIT(k)),bt=/^bat/.test(k),body=/^cls/.test(k)?clsDoc(k):k==='pho'?kbDoc():k==='car'||k==='batc'?carDoc():bt?batResume(k):k==='guide'?guideDoc():fMx(k)?(/note$/.test(k)?xNoteDoc(k):xFerDoc(k)):k==='m2note'?m2Note():k==='m3note'?m3Note():k==='m3fer'?m3FerDoc():k==='m2fer'?m2FerDoc():k==='note'?ficheNote():ficheFer();
  const n=bt?((batCur()||{}).T?'b':1):k==='guide'?1:/^m(\d)/.test(k)?mB(+/^m(\d+)/.exec(k)[1]):1,im=`<img class="fim" src="${DOC10[n]}" width="168" height="115" alt="">`,gd=/^cls|^pho$/.test(k)?'':garde10(k),rs=PG.res&&/note$/.test(k)?resume10():'',z=exp?1:Math.min(1,((($('#view')||{}).clientWidth||834)-24)/794),bd=gd.replace('<section class="cv10','<section style="zoom:'+z.toFixed(3)+'" class="cv10')+(rs?body.replace('<div class="fw">','<div class="fw">'+rs+'<p class="fbrk">&nbsp;</p>'):body).replace(/(<div class="fhd">[\s\S]*?<\/span><\/div>)<\/div>/,(a,b)=>b+im+'</div>').replace('<div class="fw">','<div class="fw">'+band12());
  const xc=exp?`html,body{margin:0;padding:0;overflow:visible}.gs,.gdoc *{animation:none!important}.fw{max-width:none;width:${FW}px;padding:0 0 8px;margin:0}.scroll{overflow:visible!important}*{box-shadow:none!important}.ck.foc{border-left:3px solid var(--bd2)}.rt tr.ko td:first-child{border-left:3px solid var(--ko)}`:'';
  return`<!DOCTYPE html><html lang="${LANG==='zh'?'zh-CN':LANG}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SK DESIGN · ${esc(titre)}</title>${FFONT}<style>${fStyle()}${xc}</style></head><body>${bd}</body></html>`;}
function ficheCSVRows(){const N=nomC(),num=(v,d)=>LANG==='fr'?v.toFixed(d).replace('.',','):v.toFixed(d);
  const H=[t('Élément'),t('Rep.'),'Φ (mm)',t('Acier'),t('Rôle'),t('Forme et façonnage (mm)'),t('L (m)'),t('Nb'),'kg',t('Recouvrements')];
  const L=N.L.map(g=>[t(FAMN[g.f]),g.no,g.d,an16(1,g),t(ROLEN[g.c]||''),g.c==='etr'?`${t('cadre')} ${g.cb}×${g.ch}`:g.seg.join(' + '),num(g.L/1000,2),g.n,num(g.kg,1),g.lap?lapTxt(g.lap):'']);
  return[H,...L,['',t('Total'),'','','','','','',num(N.tot,1),'']];}
function ficheCSV(){const q=v=>`"${String(v).replace(/"/g,'""')}"`,sep=LANG==='fr'?';':',';return'\ufeff'+ficheCSVRows().map(r=>r.map(q).join(sep)).join('\r\n');}
function ficheCSVDoc(){const R=ficheCSVRows();return`<!DOCTYPE html><html lang="${LANG==='zh'?'zh-CN':LANG}"><head><meta charset="utf-8">${FFONT}<style>${fStyle()}</style></head><body><div class="fw">
  <div class="fhd"><span class="lg">${ic('grid')}</span><div><b>SK DESIGN</b><span>${esc(projNom())}</span></div></div><h1>${esc(t('Nomenclature'))}</h1>
  <table class="rt"><thead><tr>${R[0].map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${R.slice(1).map(r=>`<tr>${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></body></html>`;}
const fNomFich=(k,ext)=>k==='pho'?nomF11(`${t(FTIT(k))} - ${HOMEV==='bat'?(batCur()||{}).nom||'':HOMEV?'SK DESIGN':projNom()}`)+'.'+ext:/^cls/.test(k)?nomF11(`${CL.c.n} - ${t(FTIT(k))}`)+'.'+ext:/^ppt/.test(k)?nomF11(`${t('Présentation')} - ${HOMEV==='bat'?(batCur()||{}).nom||'':projNom()}`)+'.pptx':/^bat/.test(k)?nomF11(`${t(ext==='csv'?'Nomenclature':FTIT(k))} - ${(batCur()||{}).nom||''}`)+'.'+ext:k==='guide'?`SK DESIGN - ${t('Guide')}.${ext}`:`SK DESIGN - ${t(k==='car'?'Carnet de chantier':/note$/.test(k)?'Note de calcul':/csv$/.test(k)?'Nomenclature':'Fiche de ferraillage')} - ${fMx(k)?+k[1]===7||+k[1]===8?t(MOD6[k[1]-1][1]):t('Modèle {0}',k[1]):k==='m3note'||k==='m3fer'||k==='m3csv'?t('Modèle 3'):k==='m2note'||k==='m2fer'||k==='m2csv'?t('Modèle 2'):projNom()}.${ext}`.replace(/[\\/:*?"<>|]/g,'-');
/* page « Fiches » (Production) : aperçu dans la vue, boutons dans l'inspecteur */
function renderFiche(){ap9($('#view'),FICHE,()=>VIEW==='fiche');}
function inspFiche(){return tel9(FICHES,FICHE,'fk');}
function ficheClick(e){const k=e.target.closest('[data-fk]');if(k){if(FBUSY)return true;if(FICHE!==k.dataset.fk){FICHE=k.dataset.fk;renderInsp();renderFiche();}return true;}return false;}
