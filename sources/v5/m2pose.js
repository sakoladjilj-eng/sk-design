/* ================= Modèle 2 : mes barres, corriger mon calcul (et mode exercice), fiches problème ================= */
/* lignes d'une étape : chaque ligne a une clé de « mes barres », un objet du calcul et un type (pas : dalle, flex : poutre, etr : étriers, pot : poteaux) */
function m2B0(){const R2=M2.R,pk=M2.pick&&M2.pick.t==='kl'?R2.B.find(b=>b.nom===M2.pick.k):null;return pk||R2.B[0];}
function m2Lignes(tab,tous){const R2=M2.R,S=R2.S,L=[];
  if(tab==='dalle'){S.T.forEach((T,i)=>{for(const[c,sd]of[['s','sens court'],['l','sens long']])L.push({k:`lb:${T.key}:${c}`,ty:'pas',lab:()=>`LB${i+1} · ${t(sd)}`,o:T[c],M:c==='s'?T.p.Ms:T.p.Ml});});
    for(const d of['x','y']){const a=S.appuis[d];if(a)L.push({k:`ap:${d}`,ty:'pas',lab:()=>t(d==='x'?'Chapeaux, flexion en x':'Chapeaux, flexion en y'),o:a,M:a.M});}}
  if(tab==='poutres')for(const B of tous?R2.B:[m2B0()]){B.rows.forEach(r=>L.push({k:`kl:${B.nom}:${r.section}`,ty:'flex',lab:()=>`${m2BN(B.nom)} · ${t(r.section)}`,o:r,M:r.M,B}));
    L.push({k:`kl:${B.nom}:V`,ty:'etr',lab:()=>`${m2BN(B.nom)} · ${t('Étriers')}`,o:B.sh,B});}
  if(tab==='poteaux')L.push({k:'kz',ty:'pot',lab:()=>t('Poteaux KZ'),o:R2.pot});
  return L;}
const m2TousL=()=>[...m2Lignes('dalle'),...m2Lignes('poutres',true),...m2Lignes('poteaux')];
const m2Sw=L=>L.ty==='etr'?(L.o.mine?L.o.sw.txt:L.o.txt):(L.o.mine?L.o.sw.prop:L.o.prop);
const m2Chk=k=>M2.R.checks.find(c=>c.k===k);
const m2Mk=o=>o&&o.mine?` <sup class="m2mk" title="${esc(t('mes barres'))}">✎</sup>`:'';
function m2LnV(L){const o=L.o,R2=M2.R;
  if(L.ty==='pas')return{eff:`M = ${f(L.M,2)} kN·m/m`,req:t('requis {0}',`${f(o.As_ret,0)} mm²/m`),obt:`${f(o.Apr,0)} mm²/m`,u:o.As_ret/o.Apr};
  if(L.ty==='flex')return{eff:`M = ${f(L.M,1)} kN·m`,req:t('requis {0}',`${f(o.As_ret,0)} mm²`),obt:`${f(o.Apr,0)} mm²`,u:o.As_ret/o.Apr};
  if(L.ty==='etr')return{eff:`V = ${f(o.V,1)} kN`,req:o.asv?t('requis {0}',`Asv/s ${f(o.asv,3)}`):t('étriers minimaux (constructif)'),obt:`Vcs = ${f(o.Vcs,1)} kN`+(o.z?' · '+zoneTxt(o.z):''),u:o.V/o.Vcs};
  const P=R2.pot,qf=Number.isFinite(P.qfc)?P.qfc:0;return{eff:`N = ${f(P.Nmax,0)} kN`,req:t('requis {0}',`${f(P.Asret,0)} mm²`),obt:`Nu = ${f(P.Nu,0)} kN`+(P.fw?` · ${t('flexion composée')} ${f(qf*100,0)} %`:''),u:Math.max(P.Nmax/P.Nu,qf)};}
function m2L3(L){const v=m2LnV(L),c=m2Chk(L.k),bad=M2.R.pbad[L.k],ok=c?c.ok:true,mine=L.k in M2.pose,sw=m2Sw(L);
  let s=`<span>${v.req} · ${t('obtenu {0}',v.obt)}</span>`;
  if(L.ty==='etr'&&L.o.info)s+=`<span>${t(...L.o.info)}</span>`;
  if(bad)s+=`<span class="ko">${esc(tx(bad))} · ${t('ligne ignorée, la proposition reste posée')}</span>`;
  else if(!ok)s+=`<span class="ko">${esc(L.o.pmsg?tx(L.o.pmsg):t('même la proposition du logiciel ne passe pas : agrandir la section (voir le Bilan)'))}</span>`;
  if(mine&&nrm(M2.pose[L.k])!==nrm(sw))s+=`<span>· ${t('proposé : {0}',esc(tx(sw)))}</span><button data-m2use="${esc(L.k)}">${t('Poser')}</button>`;
  return s;}
function m2RowH(L){const c=m2Chk(L.k),bad=M2.R.pbad[L.k],ok=(c?c.ok:true)&&!bad,v=m2LnV(L),mine=L.k in M2.pose,foc=m2Foc()===L.k,u=Number.isFinite(v.u)?v.u:1;
  return`<div class="ck${ok?'':' bad'}${foc?' foc':''}" data-m2ck="${esc(L.k)}"><div class="l1"><b>${esc(L.lab())}</b><span class="e">${v.eff}</span></div>
  <div class="l2"><input data-m2b="${esc(L.k)}" value="${esc(mine?M2.pose[L.k]:String(m2Sw(L)).replace(/\s*\(.*\)\s*$/,''))}" aria-label="${esc(t('Armatures posées')+' · '+L.lab())}" spellcheck="false" autocomplete="off"><div class="bar${ok?'':' ko'}"><i style="width:${Math.min(1,u)*100}%"></i></div><span class="pc ${ok?'ok':'ko'}">${Number.isFinite(v.u)?f(v.u*100,0)+' %':ok?'OK':t('NON')}</span></div>
  <div class="l3">${m2L3(L)}</div></div>`;}
function m2MesBarres(tab){if(M2DOC)return'';const L=m2Lignes(tab).filter(x=>tab!=='dalle'||x.k.startsWith('ap:')||x.k.startsWith(`lb:${m2T0().key}:`));if(!L.length)return'';const n=L.filter(x=>x.k in M2.pose).length;
  return`<p class="mut stx">${t('Tape tes propres barres : elles remplacent la proposition partout (plan, 3D, éléments, fiches) et sont vérifiées tout de suite, avec les mêmes règles. Une case vide reprend la proposition.')}</p>
  <div id="m2mb">${L.map(m2RowH).join('')}</div>${n?`<div class="acts"><button data-m2clr="${tab}">${t('Reprendre toutes les propositions')}</button></div>`:''}`;}
/* mise à jour sur place, sans toucher aux cases où l'on tape */
function m2RowsUpd(){const L=m2Lignes(M2.tab);document.querySelectorAll('#m2mb .ck[data-m2ck]').forEach(el=>{const x=L.find(q=>q.k===el.dataset.m2ck);if(!x)return;
  const c=m2Chk(x.k),ok=(c?c.ok:true)&&!M2.R.pbad[x.k],v=m2LnV(x),u=Number.isFinite(v.u)?v.u:1;el.classList.toggle('bad',!ok);el.classList.toggle('foc',m2Foc()===x.k);
  el.querySelector('.e').textContent=v.eff;const b=el.querySelector('.bar');b.classList.toggle('ko',!ok);b.firstChild.style.width=Math.min(1,u)*100+'%';
  const p=el.querySelector('.pc');p.textContent=Number.isFinite(v.u)?f(v.u*100,0)+' %':ok?'OK':t('NON');p.className='pc '+(ok?'ok':'ko');el.querySelector('.l3').innerHTML=m2L3(x);});}
let M2TM=null,M2SOL=false,M2TY=false;
/* ---------- annuler / rétablir (données et barres posées du Modèle 2) ---------- */
let M2H=[],M2F=[];
const m2Snap=()=>JSON.stringify({I:M2.I,pose:M2.pose});
function m2Push(){const s=m2Snap();if(M2H.length&&M2H[M2H.length-1]===s)return;M2H.push(s);if(M2H.length>80)M2H.shift();M2F=[];}
function m2Restore(s){const o=JSON.parse(s);M2.I=o.I;M2.pose=o.pose||{};M2.pick=null;m2Calc();m2Render();m2Save();}
function m2Undo(){if(!M2H.length)return;M2F.push(m2Snap());m2Restore(M2H.pop());toast(t('Modification annulée'));}
function m2Redo(){if(!M2F.length)return;M2H.push(m2Snap());m2Restore(M2F.pop());}
function m2HistUI(){const u=$('#undo'),r=$('#redo');if(u)u.disabled=!M2H.length;if(r)r.disabled=!M2F.length;}
function m2Refresh(){M2TY=false;m2Calc();const c=$('#m2calc');if(c){const i=$('#insp'),y=i?i.scrollTop:0;c.innerHTML=m2Rest(M2.tab);if(i)i.scrollTop=y;}m2RowsUpd();
  $('#steps').innerHTML=m2StepsHTML();if(['dalle','poutres','poteaux','plan','bilan'].includes(M2.tab))m2View();m2CorRef(true);m2Save();}
/* ---------- étapes : en-tête, calcul (flouté en mode exercice tant que la ligne n'est pas juste), mes barres, corriger mon calcul ---------- */
const m2Tete=h=>{const m=/^\s*<div class="ih">[\s\S]*?<\/div><\/div>/.exec(h);return m?m[0]:'';};
function m2Rest(tab){const h=M2CALC[tab]();return h.slice(m2Tete(h).length);}
/* ---------- corriger mon calcul : les étapes de la ligne choisie, contrôlées avec les valeurs précédentes de l'utilisateur ---------- */
function m2Foc(tab){tab=tab||M2.tab;const L=m2Lignes(tab),k=M2.foc[tab];return L.some(x=>x.k===k)?k:(L[0]&&L[0].k);}
function m2Etapes(k){const R2=M2.R,D=R2.D,S=R2.S,a1=D.alpha1,fc=D.fc,p=String(k||'').split(':');
  const flex=(fy,Amin)=>[['as','αs','M / (α1 fc b h0²)','',4,u=>Math.abs(u('M'))*1e6/(a1*fc*u('b')*u('h0')**2)],['xi','ξ','1 − √(1 − 2αs)','',4,u=>1-Math.sqrt(1-2*u('as'))],
    ['As','As','α1 fc b ξ h0 / fy','mm²',0,u=>a1*fc*u('b')*u('xi')*u('h0')/fy],['Asr',t('As retenu'),`max(As ; ρmin b h = ${f(Amin,0)})`,'mm²',0,u=>Math.max(u('As'),Amin)]];
  const env=D.dCs?` (${t('enrobage {0} mm',D.cS)})`:'';
  if(p[0]==='lb'){const T=S.T.find(x=>x.key===p[1]);if(!T)return null;const P=T.p,c=P.c,c0=P.c0,nu=D.nu,sc=p[2]==='s',x=sc?T.s:T.l;
    const m=sc?c.mxmax+nu*c.mymax:c.mymax+nu*c.mxmax,m0=sc?c0.mxmax+nu*c0.mymax:c0.mymax+nu*c0.mxmax;
    return[['g','g',P.ge?t('poids propre + revêtement + enduit + équipement'):t('poids propre + revêtement + enduit'),'kN/m²',3,()=>P.g],['G','G','γG g','kN/m²',3,u=>D.gG*u('g')],['Q','Q','γQ q','kN/m²',3,()=>P.Q],
      ['p1',"g′",'G + Q/2','kN/m²',3,u=>u('G')+u('Q')/2],['p2','q′','Q/2','kN/m²',3,u=>u('Q')/2],
      ['m','m',t('tableau des dalles, cas {0}, avec ν = {1}',T.ck,f(nu,1)),'',4,()=>m],['m0','m0',t('tableau des dalles, 4 bords appuyés, avec ν = {0}',f(nu,1)),'',4,()=>m0],
      ['l','l',t('petit côté du panneau'),'m',3,()=>P.ls/1000],['M','M','(m g′ + m0 q′) l²','kN·m/m',3,u=>(u('m')*u('p1')+u('m0')*u('p2'))*u('l')**2],
      ['b','b','','mm',0,()=>1000],['h0','h0',(sc?'h − 20':'h − 30')+env,'mm',0,()=>x.h0],...flex(D.fy_dalle,S.Asmin)];}
  if(p[0]==='ap'){const a=S.appuis[p[1]];if(!a)return null;const e=a.ex;
    return[['M1','M1',t('panneau 1 : coefficient × (G + Q) × l²'),'kN·m/m',3,()=>Math.abs(e.m1)],['M2','M2',t('panneau 2 : coefficient × (G + Q) × l²'),'kN·m/m',3,()=>Math.abs(e.m2)],
      ['M','M','(M1 + M2) / 2','kN·m/m',3,u=>(u('M1')+u('M2'))/2],['b','b','','mm',0,()=>1000],['h0','h0','h − 20'+env,'mm',0,()=>a.h0],...flex(D.fy_dalle,S.Asmin)];}
  if(p[0]==='kl'){const B=R2.B.find(b=>b.nom===p[1]);if(!B)return null;const Amin=rhoMin(D)*B.b*B.h;
    if(p[2]==='V'){const e=B.sh;return[['V','V',t('enveloppe, au nu de l’appui'),'kN',2,()=>e.V],['Vc','0,7 ft b h0',`b = ${e.b}, h0 = ${e.h0}`,'kN',2,()=>0.7*D.ft*e.b*e.h0/1e3],
      ['asv','Asv/s','(V − 0,7 ft b h0) / (fyv h0)','mm²/mm',3,u=>Math.max(0,(Math.abs(u('V'))-u('Vc'))*1e3/(e.fyv*e.h0))]];}
    const r=B.rows.find(x=>x.section===p.slice(2).join(':'));if(!r)return null;const ay=r.ap&&B.dir==='x';
    const mo=r.ap?[['Mc','M',t('enveloppe, sur l’axe de l’appui'),'kN·m',2,()=>r.Mc],['V0','V0',t('effort tranchant à l’appui'),'kN',2,()=>r.V0],['M',t('M au nu'),`M − V0 × b/2 (b = ${D.poteau})`,'kN·m',2,u=>Math.max(0,Math.abs(u('Mc'))-u('V0')*D.poteau/2000)]]
      :[['M','M',t('enveloppe, en travée'),'kN·m',2,()=>Math.abs(r.M)]];
    return[...mo,['b',r.ap?'b':'b′f',r.ap?'':t('largeur de table (GB 50010 tableau 5.2.4)'),'mm',0,()=>r.b],['aS','as',(ay?t('sous les barres des poutres en y'):t('un lit'))+envAs(D),'mm',0,()=>(ay?65:40)+D.dCb],['h0','h0','h − as','mm',0,u=>B.h-u('aS')],...flex(D.fy,Amin)];}
  if(p[0]==='kz'){const P=R2.pot,A=P.A;return[['N','N',t('poteau le plus chargé'),'kN',0,()=>P.Nmax],['lb','l0/b','','',2,()=>P.l0/D.poteau],['phi','φ',t('tableau du code'),'',3,()=>P.phi],
    ['As','As′','(N / 0,9φ − fc A) / fy′','mm²',0,u=>Math.max(0,(Math.abs(u('N'))*1e3/(0.9*u('phi'))-D.fc*A)/D.fy)],['Asr',t('As retenu'),`max(As′ ; ρmin A = ${f(P.rmin*A,0)})`,'mm²',0,u=>Math.max(u('As'),P.rmin*A)]];}
  return null;}
function m2CorEval(k){const S=m2Etapes(k);if(!S)return null;const my=M2.mine[k]||{},sw={},ex={},out=[],uS=id=>sw[id],uM=id=>my[id]!=null?my[id]:sw[id];
  for(const s of S){const[id,,,,dec,fn]=s;sw[id]=fn(uS);ex[id]=fn(uM);const v=my[id];let st='';if(v!=null){if(proche(v,ex[id],dec))st=proche(v,sw[id],dec)?'ok':'rep';else st='ko';}out.push({s,id,soft:sw[id],exp:ex[id],v,st});}
  return out;}
const m2Cache=()=>M2.ex&&['dalle','poteaux'].includes(M2.tab)&&!m2Solved();
function m2Solved(){const L=m2CorEval(m2Foc());return!L||L.every(o=>o.v!=null&&o.st!=='ko');}
function m2CorHTML(tab){if(M2DOC)return'';const L=m2Lignes(tab);if(!L.length)return'';const k=m2Foc(tab),ev=m2CorEval(k);
  const h=M2.ex?`<h3 id="m2corh">${t('Exercice : calcule d’abord toi-même')}</h3>`:'',
    sel=`<label class="m2f m2cs"><span>${t('Ligne à refaire')}</span><select data-m2foc="${tab}">${L.map(x=>`<option value="${esc(x.k)}"${x.k===k?' selected':''}>${esc(x.lab())}</option>`).join('')}</select></label>`;
  if(!ev)return h+sel+`<p class="mut" style="font-size:13px">${t('Pas de calcul à refaire pour cette ligne : c’est une règle constructive.')}</p>`;
  return h+sel+`<p class="mut" style="font-size:13px;margin:6px 0 8px">${M2.ex?t('Fais le calcul de cette ligne à la main et tape tes résultats : le détail du logiciel et ses barres s’affichent quand toutes les étapes sont justes.'):t('Tape tes résultats faits à la main (une fraction comme −1/11 marche aussi). Chaque étape est contrôlée avec tes propres valeurs précédentes : le logiciel trouve l’étape exacte où tu t’es trompé.')}</p>
  <div class="cor">${ev.map(o=>`<div class="cr" data-st="${o.id}"><div><b>${esc(o.s[1])}</b>${o.s[2]?`<span>${esc(dc(o.s[2]))}</span>`:''}</div><input data-m2cor="${o.id}" inputmode="decimal" autocomplete="off" value="${o.v!=null?esc(fmtIn(o.v)):''}" aria-label="${esc(t('Ta valeur')+' : '+o.s[1])}"><em>${o.s[3]}</em><i data-ci></i></div>`).join('')}</div>
  <div id="m2corsum"></div><div class="acts"><button data-m2a="sol">${t(M2SOL?'Cacher la solution':'Voir la solution du logiciel')}</button><button data-m2a="corClr">${t('Effacer mes valeurs')}</button></div>`;}
function m2CorUpd(){const w=$('#m2corw');if(!w)return;const L=m2CorEval(m2Foc());if(!L)return;let first=null,n=0,rep=0;
  for(const o of L){const row=w.querySelector(`.cr[data-st="${o.id}"]`);if(!row)continue;const i=row.querySelector('[data-ci]');row.className='cr '+(o.st||'');
    if(o.v!=null)n++;if(o.st==='ko'&&!first)first=o;if(o.st==='rep')rep++;
    i.innerHTML=o.st==='ok'?'✓':o.st==='rep'?`✓ <small>${t('juste avec ta valeur précédente')}</small>`:o.st==='ko'?`✗ <small>${t('attendu {0}',fmt(o.exp,o.s[4]))}</small>`:M2SOL&&!(M2.ex&&!m2Solved())?`<small>${fmt(o.soft,o.s[4])}</small>`:'';}
  const sm=$('#m2corsum');if(sm){
    if(first)sm.innerHTML=say(t('Ta première erreur est à l’étape <b>{0}</b> : avec tes valeurs précédentes, {1} = {2} donne {3}, et tu as écrit {4}.',esc(first.s[1]),esc(first.s[1]),esc(dc(first.s[2]||'')),fmt(first.exp,first.s[4]),fmt(first.v,first.s[4])),true);
    else if(n===L.length&&M2.ex)sm.innerHTML=say(t('Bravo : toutes les étapes sont justes. Le détail du logiciel est affiché.'));
    else if(n&&rep)sm.innerHTML=say(t('Les étapes que tu as remplies sont justes, mais une valeur de départ diffère du logiciel : vérifie les données en tête de calcul.'));
    else if(n)sm.innerHTML=say(t('Ton calcul est juste à toutes les étapes remplies ({0} sur {1}).',n,L.length));else sm.innerHTML='';}
  const bl=M2.ex&&!m2Solved(),e0=document.getElementById('m2calc'),was=e0&&e0.classList.contains('m2exb');for(const id of['m2calc','m2mbw']){const e=document.getElementById(id);if(e)e.classList.toggle('m2exb',bl);}
  if(e0&&was!==bl&&['dalle','poteaux'].includes(M2.tab))m2View();}
function m2CorRef(keep){const w=$('#m2corw');if(!w)return;if(keep&&w.contains(document.activeElement))return m2CorUpd();w.innerHTML=m2CorHTML(M2.tab);m2CorUpd();}
/* ---------- fiches problème : pour chaque vérification qui ne passe pas, plusieurs solutions déjà vérifiées, posées d'un clic ---------- */
function m2Cands(L){const o=[];
  if(L.ty==='pas'){for(const d of[8,10,12])for(const s of[200,150,100])o.push(`Φ${d}@${s}`);}
  else if(L.ty==='etr'){for(const d of[6,8,10,12])for(const s1 of[200,150,100]){o.push(`Φ${d}@${s1}`);for(const s2 of[150,200])if(s2>s1)o.push(`Φ${d}@${s1}/${s2}`);}}
  else if(L.ty==='pot'){for(const d of[12,14,16,18,20,22,25,28,32])for(const n of[4,8,12,16])o.push(`${n}Φ${d}`);}
  else{for(const d of DIAM_B)for(const n of[2,3,4,5,6,7,8])o.push(`${n}Φ${d}`);for(const d1 of DIAM_B)for(const d2 of DIAM_B)if(d2<d1)for(const n1 of[2,3,4])for(const n2 of[2,3])o.push(`${n1}Φ${d1} + ${n2}Φ${d2}`);}
  return o;}
function m2Essai(L,txt){const R2=M2.R,v=L.ty==='pas'?m2VPas(L.o,txt,R2.S.smax):L.ty==='flex'?m2VFlex(L.o,txt,L.B.b):L.ty==='etr'?m2VEtr(L.o,txt):m2VPot(R2.pot,txt,R2.D);if(v.bad||!v.ok)return null;
  let kg=v.A;if(L.ty==='etr'){const z=v.sh.z,Lh=v.sh.Lh||1;kg=2*area(v.sh.z?z.d:lireZ(txt).d)*(z?z.xc/z.s1+(Lh-z.xc)/z.s2:Lh/lireZ(txt).s1);}
  return{kind:'bar',k:L.k,txt:v.txt,cost:kg,d:(L.ty==='pas'||L.ty==='etr')?lireZ(txt).d:Math.max(...groupes(txt).map(g=>g.d)),n:L.ty==='pas'||L.ty==='etr'?0:groupes(txt).reduce((a,g)=>a+g.n,0)};}
function m2SolsBar(L){const sw=m2Sw(L),cur=M2.pose[L.k],ok=[],out=[],add=(s,titre,lab)=>{if(!s)return;const o=out.find(x=>nrm(x.txt)===nrm(s.txt));if(o){o.titre+=' · '+titre;return;}out.push(Object.assign({},s,{titre,lab}));};
  for(const tx0 of m2Cands(L)){const s=m2Essai(L,tx0);if(s)ok.push(s);}ok.sort((a,b)=>a.cost-b.cost);
  if(sw&&sw!=='—'&&cur){const s=m2Essai(L,sw.replace(/\s*\(.*\)\s*$/,''));if(s)add(Object.assign(s,{sw:1}),t('Le choix du logiciel'),t('Celle que le calcul retient : diamètres courants, espacements de 100, 150 ou 200 mm.'));}
  add(ok[0],t('La plus légère'),t('Le moins d’acier qui passe la vérification.'));
  const q=cur?(L.ty==='pas'||L.ty==='etr'?lireZ(cur):groupes(cur)[0]):null;
  if(q){add(ok.find(s=>s.d===q.d),t('Garder le diamètre Φ{0}',q.d),L.ty==='pas'||L.ty==='etr'?t('Tu gardes tes Φ{0} et tu resserres l’espacement.',q.d):t('Tu gardes tes Φ{0} et tu ajoutes des barres.',q.d));}
  if(L.ty==='flex'||L.ty==='pot')add(ok.slice().sort((a,b)=>a.n-b.n||a.cost-b.cost)[0],t('Moins de barres'),t('Moins de barres, plus grosses : plus simple à placer et à bétonner.'));
  return out.slice(0,3);}
/* agrandir la section : on recalcule tout le plancher avec la nouvelle dimension et on garde la solution si toutes les vérifications de l'élément passent */
function m2SolsGeo(c){const R2=M2.R,D=R2.D,out=[],grp=c.grp,ess=(k,v)=>{try{const R3=calcul2(Object.assign({},M2.I,{[k]:v}),M2.pose);m2Els(R3,true);const L=R3.checks.filter(x=>x.grp===grp);return L.length&&L.every(x=>x.ok)?R3.checks.filter(x=>!x.ok).length:null;}catch(e){return null;}};
  const tryK=(k,step,n,lab)=>{const lim=M2LIM[k]||[0,1e9];for(let i=1;i<=n;i++){const v=D[k]!=null?M2.I[k]+i*step:null;if(v==null||v>lim[1])break;const r=ess(k,v);if(r!=null){out.push({kind:'geo',k,v,reste:r,titre:lab(v)});return;}}};
  if(grp==='Dalle')tryK('h_dalle',10,10,v=>t('Dalle de {0} mm',v));
  else if(grp==='Poteaux')tryK('poteau',50,8,v=>t('Poteaux de {0} × {0} mm',v));
  else{const B=R2.B.find(b=>b.nom===grp);if(B){const hk=B.dir==='x'?'h_x':'h_y',bk=B.dir==='x'?'b_x':'b_y';tryK(hk,50,10,v=>t('Poutres en {0} : h = {1} mm',B.dir,v));tryK(bk,50,4,v=>t('Poutres en {0} : b = {1} mm',B.dir,v));}}
  return out;}
const M2SC={};
function m2Sols(c){const key=c.k||c.grp+'|'+(c.els||'');if(M2SC.r!==M2.R){for(const x in M2SC)delete M2SC[x];M2SC.r=M2.R;}if(M2SC[key])return M2SC[key];
  const L=c.k?m2TousL().find(x=>x.k===c.k):null,o=[...(L&&!M2.R.pbad[c.k]?m2SolsBar(L):[]),...(c.els==='w'?m2SolsW(c):[]),...m2SolsGeo(c)];M2SC[key]=o;return o;}
/* fissures d'une poutre : plus d'acier tendu en travée, essayé sur tout le plancher recalculé */
function m2SolsW(c){const R2=M2.R,B=R2.B.find(b=>b.nom===c.grp);if(!B)return[];const r=B.rows.filter(x=>!x.ap).reduce((a,b)=>b.M>a.M?b:a),k=`kl:${B.nom}:${r.section}`,L={k,ty:'flex',o:r,B},out=[];
  const C=[];for(const tx0 of m2Cands(L)){const v=m2VFlex(r,tx0,B.b);if(!v.bad&&v.ok&&v.A>r.Apr+1e-6)C.push({txt:v.txt,A:v.A,n:groupes(tx0).reduce((a,g)=>a+g.n,0)});}C.sort((a,b)=>a.A-b.A||b.n-a.n);
  for(const x of C.slice(0,30)){try{const R3=calcul2(M2.I,Object.assign({},M2.pose,{[k]:x.txt}));m2Els(R3,true);const L3=R3.checks.filter(q=>q.grp===c.grp);if(L3.length&&L3.every(q=>q.ok)){out.push({kind:'bar',k,txt:x.txt,titre:t('{0} : la plus légère qui ferme les fissures',t(r.section)),lab:t('Plus d’acier tendu en travée : la contrainte des barres baisse, les fissures se ferment.')});break;}}catch(e){}}
  return out;}
function m2SolH(s){const lab=s.kind==='bar'?esc(tx(s.txt)):esc(s.titre),sub=s.kind==='bar'?`<small>${esc(s.titre)} : ${esc(s.lab)}</small>`:`<small>${esc(t('Tout le plancher est recalculé avec cette dimension.'))}</small><small class="dk">${esc(s.reste?t('après : {0} point(s) à revoir',s.reste):t('après : plus aucun point à revoir'))}</small>`;
  return`<div class="bso"><div><b>${lab}</b>${sub}</div><button class="go" data-m2sol="${s.kind==='bar'?`p|${esc(s.k)}|${esc(s.sw?'':s.txt)}`:`i|${s.k}|${s.v}`}">${t(s.kind==='bar'?'Remplacer':'Appliquer')}</button></div>`;}
/* ---------- événements ---------- */
function m2Input(e){if(!M2.on)return false;const b=e.target.closest('[data-m2b]');
  if(b){const v0=b.value.replace(/phi|fi/gi,'Φ');if(v0!==b.value){const q=b.selectionStart-(b.value.length-v0.length);b.value=v0;b.setSelectionRange(q,q);}if(!M2TY){m2Push();M2TY=true;}const k=b.dataset.m2b,v=v0.trim(),L=m2TousL().find(x=>x.k===k);if(!v||(L&&nrm(v)===nrm(m2Sw(L))))delete M2.pose[k];else M2.pose[k]=v;clearTimeout(M2TM);M2TM=setTimeout(m2Refresh,300);return true;}
  const c=e.target.closest('[data-m2cor]');if(c){const k=m2Foc(),m=M2.mine[k]||(M2.mine[k]={}),v=pNum(c.value);if(v==null)delete m[c.dataset.m2cor];else m[c.dataset.m2cor]=v;if(!Object.keys(m).length)delete M2.mine[k];m2CorUpd();m2Save();return true;}
  return false;}
function m2PoseClick(e){const g=a=>e.target.closest(`[data-${a}]`);let b;
  if((b=g('m2use'))){m2Push();delete M2.pose[b.dataset.m2use];m2Calc();m2Render();m2Save();return true;}
  if((b=g('m2clr'))){m2Push();for(const L of m2Lignes(b.dataset.m2clr))delete M2.pose[L.k];m2Calc();m2Render();m2Save();toast(t('Propositions du logiciel reprises'));return true;}
  if((b=g('m2sol'))){m2Push();const[ty,k,...v]=b.dataset.m2sol.split('|'),val=v.join('|');if(ty==='p'){if(val)M2.pose[k]=val;else delete M2.pose[k];}else{const x=+val;if(Number.isFinite(x))M2.I[k]=x;}m2Calc();m2Render();m2Save();toast(t('Solution posée : tout est recalculé'));return true;}
  if((b=g('m2a'))){const a=b.dataset.m2a;
    if(a==='exo'){M2.ex=!M2.ex;m2Render();m2Save();toast(M2.ex?t('Mode exercice : chaque étape attend ta réponse avant de montrer la sienne'):t('Mode exercice arrêté'));}
    else if(a==='sol'){M2SOL=!M2SOL;m2CorRef();}else if(a==='corClr'){delete M2.mine[m2Foc()];m2CorRef();m2Save();}return true;}
  if((b=g('m2ck'))&&!e.target.closest('button')){if(M2.foc[M2.tab]!==b.dataset.m2ck||m2Foc()!==b.dataset.m2ck){M2.foc[M2.tab]=b.dataset.m2ck;m2RowsUpd();m2CorRef();m2Save();}return!e.target.closest('input');}
  return false;}
function m2PoseChange(e){const s=e.target.closest('[data-m2foc]');if(s){M2.foc[s.dataset.m2foc]=s.value;m2RowsUpd();m2CorRef();m2Save();return true;}if(e.target.closest('[data-m2b],[data-m2cor]'))return true;return false;}
