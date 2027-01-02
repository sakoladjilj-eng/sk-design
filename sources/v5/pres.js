/* ================= présentation : chiffres clés, coupes en vignette, accueil avec reprise du projet ================= */
/* travaille un instant avec un modèle 4 ou 5 sans l'ouvrir */
function avecX(n,fn){const x0=XM;XM=XD[n];try{return fn();}finally{XM=x0;}}
/* chiffres clés d'un modèle : vérifications, points à revoir, acier (kg), béton (m³), acier par m² */
function fig10(m){try{
  const de=(L,N,V)=>({n:L.length,ko:L.filter(c=>!c.ok).length,kg:N.tot,V,r:N.ratio});
  if(m===1){const N=nomC();return{n:m1Nv(),ko:kos().length+elsKo().length+R.pre.filter(p=>!p.ok).length,kg:N.tot,V:N.V.tot,r:N.ratio};}
  if(m===2){const N=m2Nomenc();return de(M2.R.checks,N,N.V.tot);}
  if(m===3){const N=m3Nom(M3.R);return de(M3.R.checks,N,N.V);}
  return avecX(m,()=>{const N=xNomT(),o=de(XM.R.checks,N,N.V);if(XM.st){const R=XM.R;o.st=[[t('Acier'),...kg10(N.tot)],[t('Une ferme'),...kg10(N.byF.fe/R.nF)],[t('Par m² couvert'),f(N.ratio,1),'kg/m²']];}if(XM.unA){o.un=XM.unA;o.ul=XM.unL;}return o;});}catch(e){return null;}}
const kg10=v=>v>=1000?[f(v/1000,1),'t']:[f(v,0),'kg'];
function tuiles10(F){if(F&&F.st)return`<div class="fg10">${F.st.map(([l,v,u])=>`<div><small>${l}</small><b>${v}</b> <i>${u}</i></div>`).join('')}</div>`;return F?`<div class="fg10">${[[t('Acier'),...kg10(F.kg)],[t('Béton'),f(F.V,F.V<100?1:0),'m³'],[t(F.ul||'Acier par m²'),f(F.r,1),F.un||'kg/m²']].map(([l,v,u])=>`<div><small>${l}</small><b>${v}</b> <i>${u}</i></div>`).join('')}</div>`:'';}
/* anneau : part des vérifications qui passent */
function anneau10(ok,n){const r=30,L=2*Math.PI*r,p=n?ok/n:1;return`<svg class="an11" viewBox="0 0 78 78" aria-hidden="true"><circle cx="39" cy="39" r="${r}"/>${p<1?`<circle class="k" cx="39" cy="39" r="${r}"/>`:''}<circle class="o" cx="39" cy="39" r="${r}" stroke-dasharray="${(L*Math.min(p,p<1?.965:1)).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 39 39)"/><text x="39" y="44.5" text-anchor="middle">${ok}/${n}</text></svg>`;}
/* ---------- coupe en vignette : mêmes couleurs de barres que partout ---------- */
function coupe10(S){if(!S)return'';const W=120,H=96,rd=(x,y,r,c)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}"/>`,H9='#e2463c',B9='#2f7fd6';let s='';
  if(S.t==='els')s=`<path class="b" d="M10 34H110V46H10Z"/><path class="a" d="M12 46l-6 10h12zM108 46l-6 10h12z"/><path d="M12 40Q60 84 108 40" fill="none" stroke="${B9}" stroke-width="2.5" stroke-dasharray="5 4"/><path class="c" d="M60 46V62M60 62l-3-5M60 62l3-5"/>`;
  else if(S.t==='ac')s=S.g;
  else if(S.t==='dalle'){s=`<rect class="b" x="5" y="29" width="110" height="38"/>`;const rang=(p,y,c,o)=>{if(!p)return;const n=Math.max(3,Math.min(10,Math.round(1000/p.s)));s+=`<path class="f" d="M9 ${y+o}H111"/>`;for(let i=0;i<n;i++)s+=rd(5+110*(i+.5)/n,y,Math.min(4,2+p.d/10),c);};rang(S.top,37,H9,5);rang(S.bot,59,B9,-5);}
  else if(S.t==='poutre'){const k=Math.min(82/S.h,46/S.b),b=S.b*k,h=S.h*k,y0=(H-h)/2,x0=(W-b)/2,hf=S.hf?Math.max(6,S.hf*k):0,a=Math.min(100,b+52);
    s=hf?`<path class="b" d="M${(W-a)/2} ${y0}H${(W+a)/2}V${y0+hf}H${x0+b}V${y0+h}H${x0}V${y0+hf}H${(W-a)/2}Z"/>`:`<rect class="b" x="${x0}" y="${y0}" width="${b}" height="${h}"/>`;
    s+=`<rect class="e" x="${x0+3.5}" y="${y0+3.5}" width="${b-7}" height="${h-7}" rx="2"/>`;const H8=S.co||H9,B8=S.co||B9,P8=S.co||'#8a97a0',r8=S.co?2.6:1.6,lits10=(L,haut,c)=>(L||[]).forEach((l,i)=>{const r=Math.max(1.9,l[0]*k*.62),y=haut?y0+6.5+r+i*(2*r+2.5):y0+h-6.5-r-i*(2*r+2.5),n=l.length,u=b-14-2*r;l.forEach((d,j)=>{s+=rd(n>1?x0+7+r+u*j/(n-1):W/2,y,r,c);});});lits10(S.top,true,H8);lits10(S.bot,false,B8);
    for(let q=1;q<=(S.peau||0);q++){const y=y0+hf+(h-hf-8)*q/(S.peau+1);s+=rd(x0+7.5+r8-1.6,y,r8,P8)+rd(x0+b-7.5-r8+1.6,y,r8,P8);}}
  else if(S.t==='pot'){const c=74,x0=(W-c)/2,y0=(H-c)/2;s=`<rect class="b" x="${x0}" y="${y0}" width="${c}" height="${c}"/><rect class="e" x="${x0+5}" y="${y0+5}" width="${c-10}" height="${c-10}" rx="3"/>`;const n=Math.max(2,Math.round((S.g?S.g.n:4)/4)+1),u=c-20,r=3;for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!i||!j||i===n-1||j===n-1)s+=rd(x0+10+u*i/(n-1),y0+10+u*j/(n-1),r,'#e0982a');}
  else if(S.t==='sem'){const n=S.n,w=[106,74,50];s=`<rect class="b" x="49" y="8" width="22" height="${n>1?34:44}"/>`;for(let i=n-1;i>=0;i--){const hh=n===1?30:n===2?20:15,y=86-hh*(i+1);s+=`<rect class="b" x="${60-w[i]/2}" y="${y}" width="${w[i]}" height="${hh}"/>`;}s+=`<path d="M12 81H108" stroke="${B9}" stroke-width="2.6"/>`;for(let i=0;i<9;i++)s+=rd(15+11.2*i,76,2,H9);s+=`<path d="M46 71H54V12M74 71H66V12" fill="none" stroke="#e0982a" stroke-width="2.2"/>`;}
  return`<svg class="cp10" viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`;}
const dim10=S=>S.t==='dalle'?`h = ${f(S.h,0)} mm`:S.t==='poutre'?`${f(S.b,0)} × ${f(S.h,0)} mm`:S.t==='pot'?`${f(S.c,0)} × ${f(S.c,0)} mm`:S.t==='sem'||S.t==='ac'?S.dim:'';
/* section et lignes principales d'un élément, d'après l'adresse de sa première ligne de résultat */
function sec10(at){let m;try{
  if((m=/data-m1v="(\w+)\|/.exec(at))){const S=specCoupe({dalle:'dalle:B:rive',ps:'ps:1',pp:'pp:Travée de rive',pot:'pot:L'}[m[1]]);if(m[1]==='pot')S.kv=[[t('Barres'),tx(pose['pot:L']||'—')],[t('Cadres'),tx(pose['pot:T']||'—')]];return S;}
  if((m=/data-m2ch6="(\w+)\|([^"]*)"/.exec(at))){const R2=M2.R,D=R2.D,S=R2.S;
    if(m[1]==='kz')return{t:'pot',c:D.poteau,g:{n:R2.pot.pn,d:R2.pot.pd},kv:[[t('Barres'),tx(R2.pot.prop)]]};
    if(m[1]==='kl'){const B=R2.B.find(b=>esc(b.nom)===m[2]),pir=a=>B.rows.filter(r=>!!r.ap===a).reduce((x,r)=>!x||r.As_ret/r.Apr>x.As_ret/x.Apr?r:x,null),i=pir(false),s=pir(true);return{t:'poutre',b:B.b,h:B.h,hf:D.h_dalle,bot:i?lits(i.prop,B.b,false):[],top:s?lits(s.prop,B.b,true):[],kv:[i&&[t('En travée'),tx(i.prop)],s&&[t('Sur appui'),tx(s.prop)],[t('Étriers'),B.sh.txt]].filter(Boolean)};}
    if(/data-ouv="l5"/.test(at)){const a=S.appuis.x||S.appuis.y;return{t:'dalle',h:D.h_dalle,top:lirePas(a.prop),kv:['x','y'].filter(d=>S.appuis[d]).map(d=>[t('Appuis en {0}',d),tx(S.appuis[d].prop)])};}
    const T=S.T.find(x=>esc(x.key)===m[2]);return{t:'dalle',h:D.h_dalle,bot:lirePas(T.s.prop),kv:[[t('Sens court'),tx(T.s.prop)],[t('Sens long'),tx(T.l.prop)]]};}
  if((m=/data-m3pk="([ts]):(\d+)"/.exec(at))){const Q=M3.R,o=(m[1]==='t'?Q.T:Q.S).find(x=>x.key===m[1]+':'+m[2]);return{t:'dalle',h:Q.h,[m[1]==='t'?'bot':'top']:lirePas(o.prop)};}
  if(/data-m3step/.test(at))return{t:'dalle',h:M3.R.h,bot:lirePas(M3.R.rep.prop)};
  if((m=/data-xpk="(\w+)\|/.exec(at))){if(XM.sec)return XM.sec(m[1]);if(XM.n===6){const Q=XM.R;return m[1]==='at'?{t:'pot',c:Q.D.hc,g:{n:Q.at.n,d:Q.at.d},kv:[[t('Attentes'),`${Q.at.n}Φ${Q.at.d}`]]}:{t:'sem',n:Q.st.length,dim:m6T(Q),kv:[[t('Dans la longueur'),tx(Q.x.prop)],[t('Dans la largeur'),tx(Q.y.prop)]]};}
    const Q=XM.R,L=Q.lines.filter(l=>l.el===m[1]),de=s=>{const l=L.find(x=>x.k.endsWith(':'+s));return l?l.o:null;},e=de('etr');
    if(e){const i=de('inf'),s=de('sup')||de('nd'),dp=XM.n===5;return{t:'poutre',b:e.b,h:i.h||Q.D.h,hf:dp?Q.D.h_dalle:0,bot:lits(i.prop,e.b,false),top:s?lits(s.prop,e.b,true):[]};}
    const h=m[1]==='pt'?Q.D.hp:m[1]==='at'?Q.D.h:Q.D.h_dalle,i=de('inf')||de('s'),s=de('sup')||(m[1]==='ap'?de('x'):null);return{t:'dalle',h,bot:i?lirePas(i.prop):null,top:s?lirePas(s.prop):null};}
  }catch(e){}return null;}
/* ---------- résultats : une carte par élément, avec sa coupe ; ses vérifications s'ouvrent au clic ---------- */
let T9CAP=null;
function grp10(L){const G=[];for(const x of L){let g=G.find(y=>y.nom===x.nom);if(!g&&x.els)g=null;if(!g){if(x.els){g=G.find(y=>y.nom===t('Flèche et fissures'));if(!g)G.push(g={nom:t('Flèche et fissures'),L:[],els:1});x.pre=x.nom;}else G.push(g={nom:x.nom,L:[]});}g.L.push(x);}return G;}
const pc10=u=>Number.isFinite(u)?f(u*100,0)+' %':'—';
/* une carte : nom, coupe, dimensions, deux lignes de barres, taux le plus défavorable */
function car10(g){const m=g.L.reduce((a,b)=>(!b.ok&&a.ok)||(b.ok===a.ok&&!(b.u<=a.u))?b:a),ko=g.L.some(x=>!x.ok),S=g.els?{t:'els'}:sec10(g.L[0].at),D=S?dim10(S):'';
  let K=(S&&S.kv||g.L.filter(x=>!x.els||g.els).map(x=>[x.typ.split(/[,，]/)[0],x.val.replace(/<br>/g,' · '),!x.ok])).slice();if(ko&&!(S&&S.kv))K.sort((a,b)=>(b[2]?1:0)-(a[2]?1:0));return{nom:g.nom,L:g.L,els:!!g.els,m,ko,S,D,K:K.slice(0,2),pc:pc10(m.u)};}
function t9(L){const G=grp10(L);if(T9CAP){T9CAP=G;return'';}
  return tuiles10(fig10(modAct()))+`<div class="t9 t11">${G.map((g,i)=>{const c=car10(g),{m,ko}=c;
    const h=`<span class="hd11"><span><b class="nm">${g.nom}</b>${c.D?`<small>${c.D}</small>`:''}</span><em>${c.pc} <span class="et ${ko?'ko':'ok'}">${ko?'!':'✓'}</span></em></span><span class="ra6${ko?' ko':''}"><i style="width:${Number.isFinite(m.u)?Math.min(100,Math.max(2,m.u*100)):100}%"></i></span><span class="bd11">${coupe10(c.S)}<span class="kv11">${c.K.map(([a,b,k])=>`<span${k?' class="ko"':''}><small>${a}</small><b>${b}</b></span>`).join('')}</span></span>`;
    if(g.L.length===1&&!g.els)return`<button class="un9${ko?' ko':''}" ${m.at}>${h}</button>`;
    const id='el:'+i;return`<details class="${ko?'ko':''}" data-op="${id}"${OP[id]?' open':''}><summary>${h}</summary><div class="in9">${g.L.map(x=>`<button class="lg6${x.ok?'':' ko'}" ${x.at}><span class="ty">${x.pre?`${x.pre}<br>`:''}${x.typ}</span><b class="vb">${x.val}</b><span class="p9">${pc10(x.u)}</span><span class="et ${x.ok?'ok':'ko'}">${x.ok?'✓':'!'}</span></button>`).join('')}</div></details>`;}).join('')}</div>`;}
/* ---------- accueil : le dernier projet en grand, les cinq calculs, puis tous les projets ---------- */
const eg10=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
/* le projet courant contient-il déjà un travail dans ce modèle ? */
function aDon10(m){try{if(prjCur().mod===m)return true;const ch=(I0,D0,P)=>!eg10(Object.assign({},D0,I0),Object.assign({},D0))||Object.keys(P||{}).length>0;
  if(m===1)return !eg10(Object.assign({},DEF,I),Object.assign({},DEF))||!eg10(pose,POSE_NOTE);if(m===2)return ch(M2.I,DEF2,M2.pose);if(m===3)return ch(M3.I,DEF3,M3.pose);return ch(XD[m].I,XD[m].DEF,XD[m].pose);}catch(e){return false;}}
const debut10=()=>{const p=prjCur();return PRJ.list.length===1&&!PRJ.bats.length&&p&&!p.mod&&!p.nom;};
const heure10=ms=>{try{const d=new Date(ms),n=new Date(),h=d.toLocaleTimeString(LOC[LANG],{hour:'2-digit',minute:'2-digit'});return d.toDateString()===n.toDateString()?t('aujourd’hui à {0}',h):prjDate(ms);}catch(e){return'';}};
function homeHTML(){const p=prjCur();
  if(debut10())return`<div class="h9 h10"><h1>${t('Que veux-tu faire ?')}</h1>${nrmSeg()}<div class="np0 dp12">${[[1,[NRM==='ec'?10:1],'Un projet simple','Un seul calcul : un plancher, une dalle, un escalier ou une semelle.'],['s',[NRM==='ec'?20:19],'Dessiner une structure','Une poutre, un portique, un arc : tu poses les barres et les charges, les efforts et l’acier suivent ton geste.'],['a',[NRM==='ec'?22:21],'Une halle en acier','Une grande salle sous des fermes : donne la largeur et la longueur, chaque barre trouve son profilé.'],[2,['b'],'Un bâtiment','Tous les étages, les poteaux, les semelles, le vent et le séisme. Quelques questions, et tout se calcule.']].map(([k,im,l,d])=>`<button data-npo="${k}"><span class="i${im.length}">${im.map(n=>`<img src="${IMG10[n]}" alt="">`).join('')}</span><b>${esc(t(l))}</b><small>${esc(t(d))}</small></button>`).join('')}</div>
  ${kbAcc()}${diCase()}<p class="or12">${t('On t’a envoyé un projet ?')} <button class="lnk" data-env="f">${t('Ouvrir un fichier')}</button> · <button class="lnk" data-prex="1">${t('Ouvrir le projet exemple')}</button></p>${clLigne()}${insBande()}</div>`;
  const[m0,res]=prjRes(p),m=m0||1,F=p.neuf?null:fig10(m),M=MOD6[m-1];
  return`<div class="h9 h11"><section class="re11"><div><p>${t('Reprendre')}${batDe(p)?` · <button class="lnk b12" data-bop="${esc(p.bat)}">${esc(batDe(p).nom)}</button>`:''}</p><h1>${esc(projNom(p))}</h1><span class="s11">${[esc(t(M[1])),esc(res),p.maj?esc(t('modifié {0}',heure10(p.maj))):''].filter(Boolean).join(' · ')}</span>
   ${F?`<dl><div><dt>${t('vérifications')}</dt><dd>${F.n-F.ko}/${F.n}</dd></div><div><dt>${t('acier')}</dt><dd>${kg10(F.kg).join(' ')}</dd></div>${F.V?`<div><dt>${t('béton')}</dt><dd>${f(F.V,F.V<100?1:0)} m³</dd></div>`:F.st?`<div><dt>${t('Par m² couvert')}</dt><dd>${F.st[2][1]} kg/m²</dd></div>`:''}</dl>`:''}
   <div class="bt11"><button class="am9" data-hres="1">${t('Continuer')}</button><button class="gh11" data-npo="2">+ ${t('Nouveau bâtiment')}</button><button class="gh11" data-prnew="1">+ ${t('Nouveau projet')}</button></div></div><img src="${IMG10[m]}" alt=""></section>
  <h2>${t('Commencer')}</h2>${nrmSeg()}<button class="ba21" data-npo="2"><img src="${IMG10.b}" alt=""><span><b>${t('Un bâtiment')}</b><small>${t('Tous les étages, les poteaux, les semelles, le vent et le séisme. Quelques questions, et tout se calcule.')}</small></span><em>${t('Commencer')}</em></button><button class="ba21" data-npo="s"><img src="${IMG10[19]}" alt=""><span><b>${t('Dessiner une structure')}</b><small>${t('Une poutre, un portique, un arc : tu poses les barres et les charges, les efforts et l’acier suivent ton geste.')}</small></span><em>${t('Dessiner')}</em></button><button class="ba21" data-npo="a"><img src="${IMG10[21]}" alt=""><span><b>${t('Une halle en acier')}</b><small>${t('Une grande salle sous des fermes : donne la largeur et la longueur, chaque barre trouve son profilé.')}</small></span><em>${t('Commencer')}</em></button>${kbAcc()}<h3 class="ou21">${t('Ou un seul calcul')}</h3><div class="c11">${nrmL().filter(x=>mB(x[0])!==21&&mB(x[0])!==19).map(([n,l,d])=>`<button data-npm="${n}"><img src="${IMG10[n]}" alt=""><span><b>${esc(mNe(l,n))}</b><small>${esc(t(d))}</small></span></button>`).join('')}</div>
  <div class="ti12"><h2>${t('Mes projets')}</h2><button data-env="f">${t('Ouvrir un fichier')}</button><button data-env="t">${ic('down')} ${t('Tout garder dans un fichier')}</button></div><div class="prl pv11">${prjListe()}</div>${clLigne()}${insBande()}</div>`;}
/* ---------- plans : une feuille avec cadre et cartouche, la même à l'écran, en PDF et en Word ---------- */
/* projet, feuille, matériaux, date, numéro ; « Établi par » n'apparaît que si le nom est rempli dans Télécharger */
function info10(m,titre,no,tot){const D=m===1?R.D:m===2?M2.R.D:m===3?M3.R.D:XD[m].R.D,g=PG;
  return[[t('Projet'),projNom(),1.2],[t('Feuille'),titre,1.5],[t('Béton · acier'),cart16(D,m),1.45],g.par&&[t('Établi par'),g.par,.95],[t('Date'),new Date().toLocaleDateString(LOC[LANG]),.75],['N°',`S-0${no} / ${tot}`,.6]].filter(Boolean);}
/* le cadre et le cartouche autour d'un dessin (x, y, w, h) ; k : échelle des textes */
function cart10(x,y,w,h,I10,k){const H=44*k,yc=y+h-H,L=w*.135,q=(w-L)/I10.reduce((a,c)=>a+c[2],0),st='fill="none" stroke="currentColor"',tw=(s,px)=>pfW(s,px)*.92;let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${st} stroke-width="${1.6*k}"/><path d="M${x} ${yc}H${x+w}" ${st} stroke-width="${1.6*k}"/>`,cx=x+L;
  const fit=(v,px,W)=>{const z=tw(v,px);return z>W?px*W/z:px;};
  s+=`<text x="${x+L/2}" y="${yc+H/2+4.8*k}" text-anchor="middle" font-size="${fit('SK DESIGN',13.5*k,L-10*k)}" style="font-weight:700;fill:currentColor">SK DESIGN</text>`;
  for(const[l,v,p]of I10){const W=q*p;s+=`<path d="M${cx} ${yc}V${y+h}" ${st} stroke-width="${.9*k}"/><text x="${cx+7*k}" y="${yc+15*k}" font-size="${fit(l,9.5*k,W-12*k)}" style="fill:currentColor;fill-opacity:.65;font-weight:400">${esc(l)}</text><text x="${cx+7*k}" y="${yc+32*k}" font-size="${fit(v,12.5*k,W-12*k)}" style="font-weight:700;fill:currentColor">${esc(v)}</text>`;cx+=W;}
  return`<g class="fe10">${s}</g>`;}
/* fiches des modèles 2 à 5 : le dessin 760 × h posé sur sa feuille */
function feuille10(m,h,inner,titre,no,tot){if(PLL){PLL.push([PLR,titre]);PLR=null;}return`<svg class="fs10" viewBox="-20 -20 800 ${h+84}" style="width:100%;height:auto;display:block;color:#15222b">${inner}${cart10(-14,-14,788,h+72,info10(m,titre,no,tot),1)}</svg>`;}
/* à l'écran : la feuille entoure le dessin déjà posé, quel que soit son encombrement */
function feuilleVue10(g,b){const m=modAct(),T0=m===2?[['Plan de ferraillage','Plan 平法 des poutres','Plan 平法 des dalles'],M2PFM]:m===3?[['Plan de ferraillage','Plan 平法 de la dalle'],M3PFM]:XM.st?[acFeu(XM.R).map(x=>acFn(x[0])),XM.pfm]:XM.ec?[['Plan de ferraillage'],0]:[['Plan de ferraillage','Plan 平法'],XM.pfm],i=+T0[1]||0;
  const r=1.5,k0=Math.max(b.width/760,.62),p=20*k0;let w=b.width+2*p,h=b.height+2*p+44*k0;if(w/h<r)w=h*r;const x=b.x+b.width/2-w/2,y=b.y-p,mg=9*k0;
  g.insertAdjacentHTML('afterbegin',`<rect class="pa10" x="${x-mg}" y="${y-mg}" width="${w+2*mg}" height="${h+2*mg}" fill="#fff"/>`);g.insertAdjacentHTML('beforeend',cart10(x,y,w,h,info10(m,t(T0[0][i]),i+1,T0[0].length),Math.max(k0,w/900)));return{x:x-mg*1.6,y:y-mg*1.6,w:w+mg*3.2,h:h+mg*3.2};}
/* ---------- résultats : sur le dessin des modèles 2 à 5, ce qui est à revoir passe en rouge ---------- */
function rouge10(g){const m=modAct();let A=[];
  if(m===2)for(const c of M2.R.checks){if(c.ok)continue;if(c.grp==='Dalle'){const n=/LB(\d+)/.exec(c.lab()),T=n&&M2.R.S.T[n[1]-1];if(T)A.push(`[data-m2pk="lb:${T.key}"]`);}else if(c.grp!=='Poteaux')A.push(`[data-m2pk="kl:${CSS.escape(c.grp)}"]`);}
  else if(m===3)for(const c of M3.R.checks){const k=c.ek||c.k;if(!c.ok&&k)A.push(`[data-m3pk="${k}"]`);}
  else for(const c of XM.R.checks)if(!c.ok&&c.el)for(const e of XM.R.els)if(e.cel===c.el)A.push(`[data-xe="${CSS.escape(e.id)}"]`);
  for(const q of new Set(A))g.querySelectorAll(q).forEach(e=>{const L=e.tagName==='g'?e.querySelectorAll('rect,path,polygon,line'):[e];L.forEach(z=>{const f0=z.getAttribute('fill');if(z.tagName==='line'||(z.tagName==='path'&&(!f0||f0==='none')))z.setAttribute('stroke','#c3272f');else if(f0!=='none'&&f0!=='transparent'){z.setAttribute('fill',z.tagName==='rect'&&m===2?'#f3bfc2':'#d9777c');}});});}
/* Modèle 1 : seules les files concernées, et la charge des autres en deux teintes */
function niv10(g){const L=checksOf(g).filter(c=>c.type!=='tor'),u=L.length?Math.max(0,...L.map(c=>EV[c.k].u).filter(Number.isFinite)):0;return u<.9?' lo':' hi';}
const leg10=()=>`<div class="lg11"><span><i class="lo"></i>${t('moins de 90 %')}</span><span><i class="hi"></i>${t('90 à 100 %')}</span><span><i class="ko"></i>${t('à revoir')}</span></div>`;
