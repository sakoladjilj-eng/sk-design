/* ================= correcteur de calcul : l'étudiant tape ses valeurs, on trouve l'étape fausse ================= */
let MINE={},SOL=false;
const pNum=s=>{s=String(s==null?'':s).trim().replace(/−/g,'-').replace(/\s/g,'');if(LANG!=='fr'&&/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))s=s.replace(/,/g,'');s=s.replace(',','.');if(!s)return null;const m=/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(s);if(m)return+m[1]/+m[2];const v=parseFloat(s);return Number.isFinite(v)?v:null;};
/* étapes : [id, nom, formule, unité, décimales, calcul(u)] ; u(id) = valeur de l'étudiant si elle existe, sinon celle du logiciel */
function etapes(c){const D=R.D,p=c.k.split(':'),a1=D.alpha1,fc=D.fc;
  const flex=(b,h0,fy,Asmin)=>[['as','αs','|M| / (α1 fc b h0²)','',4,u=>Math.abs(u('M'))*1e6/(a1*fc*u('b')*u('h0')**2)],['xi','ξ','1 − √(1 − 2αs)','',4,u=>1-Math.sqrt(1-2*u('as'))],
    ['As','As','α1 fc b ξ h0 / fy','mm²',0,u=>a1*fc*u('b')*u('xi')*u('h0')/fy],['Asr',t('As retenu'),`max(As ; ρmin b h = ${f(Asmin,0)})`,'mm²',0,u=>Math.max(u('As'),Asmin)]];
  if(p[0]==='dalle'){const d=R.dalle,r=d.rows.find(x=>x.k===c.k);if(!r||r.coef===0)return null;
    return[['q',t('Charge de calcul q'),'γG gk + γQ qk','kN/m',3,()=>d.q],['l0','l0',t('portée de calcul'),'mm',0,()=>r.l0],['am','αm',t('coefficient du tableau'),'',4,()=>r.coef],
      ['M','M',`αm q l0²${r.red?' × 0,8':''}`,'kN·m',3,u=>u('am')*u('q')*(u('l0')/1000)**2*(r.red?0.8:1)],['b','b','','mm',0,()=>1000],['aS','as',t('dalle : enrobage + Φ/2')+(D.dCs?` (${t('enrobage {0} mm',D.cS)})`:''),'mm',0,()=>D.h_dalle-d.h0],['h0','h0','h − as','mm',0,u=>D.h_dalle-u('aS')],...flex(1000,d.h0,D.fy_dalle,d.Asmin)];}
  if(c.type==='flex'&&p[0]==='ps'){const S=R.sec,r=S.rows.find(x=>x.k===c.k);
    return[['q',t('Charge de calcul q'),'γG gk + γQ qk','kN/m',3,()=>S.q],['l0','l0',t('portée de calcul'),'mm',0,()=>r.l0],['am','αm',t('coefficient du tableau'),'',4,()=>r.coef],
      ['M','M','αm q l0²','kN·m',2,u=>u('am')*u('q')*(u('l0')/1000)**2],['b',r.M>0?'b′f':'b',r.M>0?t('min(l0/3 ; b + sn …)'):'','mm',0,()=>r.b],['aS','as',sitNom(c,r.sit.as)+envAs(D),'mm',0,()=>r.sit.as+D.dCb],['h0','h0','h − as','mm',0,u=>D.h_sec-u('aS')],...(r.fin.comp?compEt(r.fin.comp,r):flex(r.b,r.fin.h0,D.fy,rhoMin(D)*D.b_sec*D.h_sec))];}
  function compEt(K,r){return[['as0',t('αs sans As′'),'|M| / (α1 fc b h0²)','',4,u=>Math.abs(u('M'))*1e6/(a1*fc*u('b')*u('h0')**2)],['xi0',t('ξ sans As′'),'1 − √(1 − 2αs)','',4,u=>1-Math.sqrt(1-2*u('as0'))],
      ['Asp','As′',t('2Φ{0} inférieurs prolongés dans l’appui',K.d),'mm²',0,()=>K.Asp],['Mu1','Mu1','fy′ As′ (h0 − as′)','kN·m',2,u=>D.fy*u('Asp')*(u('h0')-40-D.dCb)/1e6],
      ['as','αs','(|M| − Mu1) / (α1 fc b h0²)','',4,u=>(Math.abs(u('M'))-u('Mu1'))*1e6/(a1*fc*u('b')*u('h0')**2)],['xi','ξ','1 − √(1 − 2αs)','',4,u=>1-Math.sqrt(1-2*u('as'))],
      ['As','As','α1 fc b ξ h0 / fy + As′','mm²',0,u=>a1*fc*u('b')*u('xi')*u('h0')/D.fy+u('Asp')]];}
  if(c.type==='flex'&&p[0]==='pp'){const P=R.pp,r=P.rows.find(x=>x.k===c.k),Amin=rhoMin(D)*D.b_pp*D.h_pp;
    const mo=p[1]==='Appui B (nu)'?[['MB','MB',t('enveloppe (tableau)'),'kN·m',2,()=>Math.abs(P.E.MBmin[0])],['V0','V0','G + Q','kN',2,()=>P.G+P.Q],['M',t('M au nu'),`MB − V0 × b/2 (b = ${D.poteau})`,'kN·m',2,u=>Math.abs(u('MB'))-u('V0')*D.poteau/2000]]
      :[['M','M',t('enveloppe (tableau)'),'kN·m',2,()=>Math.abs(r.M)]];
    return[...mo,['b',r.M>0?'b′f':'b','','mm',0,()=>r.b],['aS','as',sitNom(c,r.sit.as)+envAs(D),'mm',0,()=>r.sit.as+D.dCb],['h0','h0','h − as','mm',0,u=>D.h_pp-u('aS')],...flex(r.b,r.h0,D.fy,Amin)];}
  if(c.type==='etr'){const e=c.e,ps=p[0]==='ps',cv=R.sec.cv,al={A:cv[0],'B gauche':cv[1]}[p.slice(2).join(':')]??cv[2];
    const V=ps?[['al','α',t('coefficient du tableau'),'',2,()=>al],['q',t('Charge de calcul q'),'','kN/m',3,()=>R.sec.q],['ln','ln',t('portée nette'),'mm',0,()=>R.sec.ln],['V','V','α q ln','kN',2,u=>u('al')*u('q')*u('ln')/1000]]
      :[['V','V',t('enveloppe (tableau)'),'kN',2,()=>e.V]];
    return[...V,['Vc','0,7 ft b h0',`b = ${e.b}, h0 = ${e.h0}`,'kN',2,()=>e.Vc],['asv','Asv/s','(V − 0,7 ft b h0) / (fyv h0)','mm²/mm',3,u=>Math.max(0,(Math.abs(u('V'))-u('Vc'))*1e3/(e.fyv*e.h0))]];}
  if(c.type==='sus'){const P=R.pp;return[['F','F','γG G + γQ Q (L1)','kN',2,()=>P.F],['Asb','As',`F / (2 fy sin ${P.al}°)`,'mm²',0,u=>Math.abs(u('F'))*1e3/(2*D.fy*Math.sin(P.al*Math.PI/180))]];}
  if(c.type==='pot'){const Pt=R.pot,A=Pt.c*Pt.c;return[['N','N',t('poteau le plus chargé'),'kN',0,()=>Pt.Nmax],['lb','l0/b','','',2,()=>Pt.l0/Pt.c],['phi','φ',t('tableau du code'),'',3,()=>Pt.phi],
    ['As','As′','(N / 0,9φ − fc A) / fy′','mm²',0,u=>Math.max(0,(Math.abs(u('N'))*1e3/(0.9*u('phi'))-fc*A)/D.fy)]];}
  return null;}
/* supplément d’enrobage de la classe d’environnement, ajouté au petit as du cours */
function envAs(D){return D.dCb?` + ${D.dCb} (${t('enrobage {0} mm',D.cB)})`:'';}
function sitNom(c,as){const p=c.k.split(':'),ap=p[0]==='pp'&&/^Appui/.test(p[1]);return ap?t(as>=90?'deux lits sous les barres de L1':'un lit sous les barres de L1'):t(as>=60?'deux lits':'un lit');}
function asOpts(c){if(c.type!=='flex')return null;const p=c.k.split(':');if(p[0]==='pp'&&/^Appui/.test(p[1]))return[[65,t('un lit sous les barres de L1')],[90,t('deux lits sous les barres de L1')]];return[[40,t('un lit')],[65,t('deux lits')]];}
const proche=(v,e,dec)=>{const a=Math.abs(v),b=Math.abs(e);return Math.abs(a-b)<=Math.max(0.01*b,0.6*Math.pow(10,-dec));};
function corEval(c){const S=etapes(c);if(!S)return null;const my=MINE[c.k]||{},sw={},ex={},out=[];
  const uS=id=>sw[id],uM=id=>my[id]!=null?my[id]:sw[id];
  for(const s of S){const[id,,,,dec,fn]=s;sw[id]=fn(uS);ex[id]=fn(uM);const v=my[id];let st='';
    if(v!=null){if(proche(v,ex[id],dec))st=proche(v,sw[id],dec)?'ok':'rep';else st='ko';}out.push({s,id,soft:sw[id],exp:ex[id],v,st});}
  return out;}
const fmt=(v,dec)=>f(v,dec);
const fmtIn=v=>{const s=String(+v.toFixed(6));return LANG==='fr'?s.replace('.',','):s;};
/* la section à refaire à la main : celle choisie si elle a un calcul, sinon la première qui en a un */
function corK(){const e=EV[FOC[SEL]];return e&&etapes(e.c)?FOC[SEL]:(checksOf(SEL).find(c=>etapes(c))||{k:FOC[SEL]}).k;}
function corHTML(){if(SEL==='projet')return'';const k=corK(),e=EV[k];if(!e)return'';const L=corEval(e.c);
  const h=`<h3 id="corh">${t('Corriger mon calcul')} · ${esc(nomK(e.c))}</h3>`;
  if(!L)return h+`<p class="mut" style="font-size:13px">${t('Pas de calcul à refaire pour cette ligne : c’est une règle constructive.')}</p>`;
  return h+`<p class="mut" style="font-size:13px;margin:0 0 8px">${t('Tape tes résultats faits à la main (une fraction comme −1/11 marche aussi). Chaque étape est contrôlée avec tes propres valeurs précédentes : le logiciel trouve l’étape exacte où tu t’es trompé.')}</p>
  <div class="cor">${L.map(o=>`<div class="cr" data-st="${o.id}"><div><b>${esc(o.s[1])}</b>${o.s[2]?`<span>${esc(dc(o.s[2]))}</span>`:''}</div><input data-cor="${o.id}" inputmode="decimal" autocomplete="off" value="${o.v!=null?esc(fmtIn(o.v)):''}" aria-label="${esc(t('Ta valeur')+' : '+o.s[1])}"><em>${o.s[3]}</em><i data-ci></i></div>`).join('')}</div>
  <div id="corsum"></div><div class="acts"><button data-a="sol">${t(SOL?'Cacher la solution':'Voir la solution du logiciel')}</button><button data-a="corClear">${t('Effacer mes valeurs')}</button></div>`;}
function corUpd(){const k=corK(),e=EV[k];if(!e)return;const L=corEval(e.c);if(!L)return;let first=null,n=0,rep=0;
  for(const o of L){const row=document.querySelector(`.cr[data-st="${o.id}"]`);if(!row)continue;const i=row.querySelector('[data-ci]');row.className='cr '+(o.st||'');
    if(o.v!=null)n++;if(o.st==='ko'&&!first)first=o;if(o.st==='rep')rep++;
    i.innerHTML=o.st==='ok'?'✓':o.st==='rep'?`✓ <small>${t('juste avec ta valeur précédente')}</small>`:o.st==='ko'?`✗ <small>${t('attendu {0}',fmt(o.exp,o.s[4]))}</small>`:SOL?`<small>${fmt(o.soft,o.s[4])}</small>`:'';}
  const sm=$('#corsum');if(!sm)return;
  if(first)sm.innerHTML=say(t('Ta première erreur est à l’étape <b>{0}</b> : avec tes valeurs précédentes, {1} = {2} donne {3}, et tu as écrit {4}.',esc(first.s[1]),esc(first.s[1]),esc(dc(first.s[2]||'')),fmt(first.exp,first.s[4]),fmt(first.v,first.s[4])),true);
  else if(n&&rep)sm.innerHTML=say(t('Les étapes que tu as remplies sont justes, mais une valeur de départ diffère du logiciel : vérifie les données en tête de calcul.'));
  else if(n)sm.innerHTML=say(t('Ton calcul est juste à toutes les étapes remplies ({0} sur {1}).',n,L.length));
  else sm.innerHTML='';}
