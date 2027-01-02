/* ================= Règles 16G101-1 : symboles d'acier, écritures 平法, barres de côté, origine de chaque règle ================= */
/* Ce module se place juste avant « démarrage ». Les règles reformulées, avec leur page, sont dans docs/regles/. */

/* ---------- 1. symboles d'acier ---------- */
/* Dans les données, tout reste écrit Φ. Le symbole de la nuance est posé à l'affichage seulement : Φ = HPB300 ; ⏀ = HRB400 ; ⏂ = HRB335 ; ⏁ = HRB500.
   Les trois derniers sont dessinés par une petite police (police.py), limitée à ces trois caractères. */
const SY16={HPB300:'Φ',HRB335:'\u23C2',HRB400:'\u23C0',HRB500:'\u23C1'};
const FT16='AAEAAAAKAIAAAwAgT1MvMmmTaGoAAAEoAAAAYGNtYXAj0iQeAAABlAAAADpnbHlm3tiaOgAAAdwAAAHMaGVhZCzGc8YAAACsAAAANmhoZWEGQgIjAAAA5AAAACRobXR4Az4AkQAAAYgAAAAKbG9jYQFAAK0AAAHQAAAACm1heHAACwAyAAABCAAAACBuYW1lAaBPxQAAA6gAAABjcG9zdEJAeaQAAAQMAAAAPwABAAAAAQAA1jfIUV8PPPUAAwPoAAAAAOV6GAAAAAAA5XoYAABBAAACewLmAAAAAwACAAAAAAAAAAEAAAOE/yQAAAK8AEEAQQJ7AAEAAAAAAAAAAAAAAAAAAAABAAEAAAAEADAABgAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAwK8AZAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAPz8/PwAAI8AjwgOE/yQAAAOEANwAAAAAAAAAAAAAAAAAAAAgAAACvABQAEEAQQBBAAAAAAACAAAAAwAAABQAAwABAAAAFAAEACYAAAAEAAQAAQAAI8L//wAAI8D//wAAAAEABAAAAAEAAwACAAAAAAAUAFoAmQDmAAAAAgBQAAACRAK8AAMABwAAMxEhESURIRFQAfT+PgGQArz9RDICWP2oAAUAQQAAAnsC5gAPAB8AIwAnACsAAAEUBwYjIicmNTQ3NjMyFxYHNCcmIyIHBhUUFxYzMjc2AREzETMRMxEhNSEVAnZSUnR0UlJSUnR0UlI6QUFcXEFBQUFcXEFB/rQ0dDT+dQI6AWR0UlJSUnR0UlJSUnRcQUFBQVxcQUFBQf74Aub9GgLm/Ro6OgAABABBAAACewLmAA8AHwAjACcAAAEUBwYjIicmNTQ3NjMyFxYHNCcmIyIHBhUUFxYzMjc2AxEzESE1IRUCdlJSdHRSUlJSdHRSUjpBQVxcQUFBQVxcQUH4NP7JAjoBZHRSUlJSdHRSUlJSdFxBQUFBXFxBQUFB/vgC5v0aOjoABgBBAAACewLmAA8AHwAjACcAKwAvAAABFAcGIyInJjU0NzYzMhcWBzQnJiMiBwYVFBcWMzI3NgERMxEzETMRITUhFQE1IRUCdlJSdHRSUlJSdHRSUjpBQVxcQUFBQVxcQUH+tDR0NP51Ajr9xgI6AWR0UlJSUnR0UlJSUnRcQUFBQVxcQUFBQf74Aub9GgLm/Ro6OgKsOjoAAAAABAA2AAEAAAAAAAEACAAAAAEAAAAAAAIABwAIAAMAAQQJAAEAEAAPAAMAAQQJAAIADgAfU0sgQWNpZXJSZWd1bGFyAFMASwAgAEEAYwBpAGUAcgBSAGUAZwB1AGwAYQByAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAECAQMBBAZocmI0MDAGaHJiMzM1BmhyYjUwMAA=';
const FF16=`@font-face{font-family:"SK Acier";src:url(data:font/ttf;base64,${FT16}) format("truetype");unicode-range:U+23C0-23C2}`;
/* la police passe devant les autres dans chaque pile */
function pf16(a){return Array.isArray(a)?a.map(pf16):'"SK Acier",'+a;}
/* données du modèle affiché */
const dm16=m=>m===1?R.D:m===2?M2.R&&M2.R.D:m===3?M3.R&&M3.R.D:XD[m]&&XD[m].R&&XD[m].R.D;
function dv16(){try{if(HOMEV==='bat'){const W=tour(batCur());if(W)return W.D;}return dm16(modAct())||R.D;}catch(e){return R.D;}}
/* nuance d'une barre : 'l' longitudinale, 'e' étrier, cadre ou épingle, 'd' dalle */
function gr16(c,D){D=D||dv16();return/^B\d/.test(D.acier||'')?D.acier:c==='e'?D.acier_etr||'HPB300':c==='d'?D.acier_dalle||D.acier:D.acier;}
function sy16(c,D){return SY16[gr16(c,D)]||'Φ';}
/* légende : chaque nuance avec son nom, dans le cartouche de tous les plans et sous les dessins */
/* totaux par nuance et par diamètre, pour les graphiques et le bâtiment */
function di16(N,m){const B={};if(m>20){for(const g of N.L){const k=g.pl?t('Tôles et boulons'):g.d;B[k]=(B[k]||0)+g.kg;}return Object.entries(B).sort((a,b)=>b[1]-a[1]).slice(0,12);}for(const g of N.L){const k=sn16(m,g)+g.d;B[k]=(B[k]||0)+g.kg;}return Object.entries(B).sort((x,y)=>+x[0].slice(1)-+y[0].slice(1)||(x[0]<y[0]?-1:1));}
const nu16=(D,m)=>[...new Set(m===3?[D.acier]:[D.acier,gr16('d',D),gr16('e',D)])];
const cart16=(D,m)=>XD[m]&&XD[m].st?`${D.beton} · ${D.acier}`:`${D.beton} · ${nu16(D,m).map(g=>`${SY16[g]||'Φ'} ${g}`).join(' · ')}`;
function leg16(D,m){D=D||dv16();const U=m===3?[['d','barres de la dalle']]:m===6||m===9?[['l','barres de la semelle et attentes'],['e','cadres']]:[['l','barres principales'],['d','barres de la dalle'],['e','étriers et cadres']],G={};
  for(const[c,l]of U){const g=gr16(c,D);(G[g]=G[g]||[]).push(t(l));}
  return`${t('Symboles d’acier')} : ${Object.entries(G).map(([g,L])=>`${SY16[g]||'Φ'} ${g}, ${L.join(', ')}`).join(' ; ')}.`;}
const legH16=(D,m)=>`<p class="mut stx" data-noac data-c6="1">${esc(leg16(D,m))}</p>`;
/* un étrier ou une barre de dalle ? les deux s'écrivent Φd@s : on regarde la clé de la barre, puis les mots les plus proches */
const RE16=/(\d+)?Φ(\s*\d+)(\s*@\s*\d+(?:\s*\/\s*\d+)?)?(\s*\(\d\d?\))?/g;
const KE16=/étrier|cadre|épingle|tranchant|torsion|stirrup|\bties?\b|\blinks?\b|shear|\bhoops?\b|箍|拉筋|剪|扭/gi;
/* le nom d'une poutre ou d'un poteau ne compte que si aucun mot plus précis n'est là : une barre à écartement y est un étrier */
const KF16=/\bKL[xy]?\d*|\bJZL\d*|\bTL\d|\bXL\d|\bKZ\d*|\bL\d|poutre|beam|梁|poteau|column|柱/i;
const KD16=/dalle|chapeau|panneau|répartition|slab|panel|distribution|板|分布|负筋|\b[LWX]B\d*|semelle|footing|基础|volée|flight|梯段|marche|\bsteps?\b|踏步|palier|landing|平台|sens court|sens long|short|long way|barres du (?:bas|haut)|bottom bars|top bars|底筋|面筋/gi;
const HI16=/fi ?»|« ?fi|"fi"|phi|par exemple|for example|e\.g\.|例如|format attendu|expected format|格式|输入/i;
function pr16(s,i){let e=-1,d=-1,e2=1e9,d2=1e9;for(const m of s.matchAll(KE16))m.index<i?e=m.index:e2=Math.min(e2,m.index);for(const m of s.matchAll(KD16))m.index<i?d=m.index:d2=Math.min(d2,m.index);
  if(e>=0||d>=0)return e>d?'e':'d';return e2===1e9&&d2===1e9?KF16.test(s)?'e':'':e2<d2?'e':'d';}
/* un diamètre seul, « Φ28 » : étrier si le texte le dit, sinon barre principale, ou barre de dalle sur une page de dalle */
const KB16=/étrier|cadre|épingle|stirrup|\bties?\b|\blinks?\b|\bhoops?\b|箍|拉筋/gi;
function cs16(n,i){const el=n.parentElement;for(let e=el,k=0,s=n.data,p=i;e&&k<4;k++){let a=-1,b=-1,c=-1;for(const m of s.slice(0,p).matchAll(KB16))a=m.index;for(const m of s.slice(0,p).matchAll(/dalle|panneau|répartition|slab|panel|distribution|板|分布|\bLB\d*/gi))b=m.index;for(const m of s.slice(0,p).matchAll(/barre|chapeau|\bbars?\b|钢筋|纵筋|\brep\.|\bKL|\bL1/gi))c=m.index;
    if(a>=0&&a>=b&&a>=c)return'e';if(b>=0&&b>c)return'd';if(c>=0)return'l';if(e===document.body||e.textContent.length>300)break;s=e.textContent;p=Math.max(0,s.indexOf(n.data))+i;e=e.parentElement;}
  return pg16()==='d'?'d':'l';}
function cle16(el){for(let e=el,n=0;e&&e.attributes&&n<5;e=e.parentElement,n++)for(const a of e.attributes){if(!/^data-/.test(a.name))continue;const v=a.value;if(/(^|[|:;])(dalle|lb|ap)(:|$|\|)/.test(v))return'd';if(/(^|:)V(:|$)|:T$|:etr$|^pot:T/.test(v))return'e';}return'';}
/* ce que dit la page : le plan des dalles, l'élément ouvert… */
/* pendant l'écriture d'un document : le modèle du document, pas celui de l'écran */
let MD16=0;
function pg16(){if(MD16)return MD16===3||MD16===4||MD16===6||MD16===9?'d':'e';try{if(HOMEV==='bat')return'e';const m=modAct();if(m===1)return(VIEW==='pf'?PFS:SEL)==='dalle'?'d':'e';if(m===2)return M2.tab==='dalle'||M2.tab==='plan'&&M2PFM!==1?'d':'e';return m===5&&XM.tab!=='dalles'?'e':'d';}catch(e){return'e';}}
function cl16(n,i){const s=n.data,el=n.parentElement;if(!el)return'e';if(MD16?MD16===9:!HOMEV&&modAct()===9)return/^Φ8@/.test(s.slice(i))?'e':'d';const q=el.closest('[data-ac]');if(q)return q.dataset.ac;
  if(/(^|[^A-Za-zÀ-ÿ])(X|Y|x|y|X&Y|B\s*:|T\s*:)\s*$/.test(s.slice(0,i)))return'd';
  let r=cle16(el)||pr16(s,i);if(r)return r;const sv=el.closest('svg');
  if(sv){if(sv.dataset.ac)return sv.dataset.ac;const g=sv.closest('figure,.fpl,.fpart,.m2elw');for(let e=g||sv.parentElement,k=0;e&&k<3;e=e.parentElement,k++){const h=e.querySelector('figcaption,h3,h2');if(h&&(r=pr16(h.textContent,1e9)))return r;}return pg16();}
  const td=el.closest('td,th');if(td){if((r=pr16(td.textContent,Math.max(0,td.textContent.indexOf(s))+i)))return r;const tr=td.parentElement,j=[...tr.children].indexOf(td);for(let k=j-1;k>=0;k--)if((r=pr16(tr.children[k].textContent,1e9)))return r;
    const tb=td.closest('table'),h=tb&&tb.tHead&&tb.tHead.rows[0]&&tb.tHead.rows[0].cells[j];if(h&&(r=pr16(h.textContent,1e9)))return r;}
  else for(let e=el,k=0;e&&k<5&&e!==document.body;e=e.parentElement,k++){const T=e.textContent;if(T.length>420)break;if((r=pr16(T,Math.max(0,T.indexOf(s))+i)))return r;}
  for(let e=td?td.closest('table'):el,k=0;e&&k<9;e=e.parentElement,k++){let p=e.previousElementSibling,c=0;while(p&&c++<8){if(/^H[1-5]$/.test(p.tagName)||p.tagName==='SUMMARY'){if((r=pr16(p.textContent,1e9)))return r;}p=p.previousElementSibling;}}
  return pg16();}
/* pose les symboles dans un morceau de page (texte et dessins) ; les champs de saisie gardent Φ */
function ps16(root,D){if(!root)return;const d3=MD16?MD16===3:HOMEV!=='bat'&&modAct()===3;const T=[],ok=n=>n.data.includes('Φ')&&n.parentElement&&!n.parentElement.closest('input,textarea,select,option,script,style,[data-noac],[contenteditable]');
  if(root.nodeType===3){if(ok(root))T.push(root);}else if(root.nodeType===1){const w=root.ownerDocument.createTreeWalker(root,4);let n;while((n=w.nextNode()))if(ok(n))T.push(n);}
  for(const n of T){const s=n.data;if(HI16.test(s))continue;const o=s.replace(RE16,(m,nb,d,a,k,i)=>{const x=n.parentElement.closest('[data-ac]');if(!nb&&!a&&!k){if(/^\s*(?:à|to|至|–|-|ou|or|或)\s*Φ/.test(s.slice(i+m.length)))return m;return m.replace('Φ',sy16(x?x.dataset.ac:d3?'d':cs16(n,i),D));}const c=x?x.dataset.ac:d3?'d':a?(nb||k||a.includes('/')?'e':cl16(n,i)):k?'e':'l';return m.replace('Φ',sy16(c,D));});if(o!==s)n.data=o;}}
/* un document (note, fiche) : même passage, sur la page écrite */
function dk16(k){const m=/^m(\d+)/.exec(k);return m?dm16(+m[1]):/^bat/.test(k)?(tour(batCur())||{}).D:R.D;}
function dc16(k,h){if(!h||k==='guide'||k==='pho'&&NRM==='ec'||/^bat.:\d+:/.test(k)||!/Φ\s*\d/.test(h))return h;const d=new DOMParser().parseFromString(h,'text/html');const D=dk16(k)||dv16(),m=/^m(\d+)/.exec(k);MD16=m?+m[1]:1;try{ps16(d.body,D);}finally{MD16=0;}if(/fer$/.test(k)){const h2=d.querySelector('.fpart .fh2');if(h2)h2.insertAdjacentHTML('afterend',`<p class="fsub" data-noac>${esc(leg16(D,m?+m[1]:1))}</p>`);}if(/^(m\dnote|note)$/.test(k)){const w=d.querySelector('.fw')||d.body,b=document.createElement('div');b.innerHTML=pvDoc(m?+m[1]:1);const x=b.firstElementChild;if(x)w.appendChild(d.importNode(x,true));}return'<!DOCTYPE html>'+d.documentElement.outerHTML;}
/* un dessin exporté en image n'a plus la feuille de style : la police est écrite dedans */
function sv16(s){if(/[\u23C0-\u23C2]/.test(s.textContent)){const y=s.ownerDocument.createElementNS('http://www.w3.org/2000/svg','style');y.textContent=FF16;s.insertBefore(y,s.firstChild);}}
const fl16=()=>Promise.race([document.fonts?document.fonts.load('16px "SK Acier"','\u23C0\u23C1\u23C2').catch(()=>{}):Promise.resolve(),new Promise(r=>setTimeout(r,2000))]);
/* Word : le caractère porte le nom de la police, et la police est mise dans le fichier */
function wd16(root){const d=root.ownerDocument,w=d.createTreeWalker(root,4),L=[];let n;while((n=w.nextNode()))if(/[\u23C0-\u23C2]/.test(n.data))L.push(n);
  for(const x of L){const g=d.createDocumentFragment();for(const p of x.data.split(/([\u23C0-\u23C2])/)){if(!p)continue;if(/[\u23C0-\u23C2]/.test(p)){const b=d.createElement('span');b.style.fontFamily='SK Acier';b.textContent=p;g.appendChild(b);}else g.appendChild(d.createTextNode(p));}x.replaceWith(g);}}
const wf16=()=>{const b=atob(FT16),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return[{name:'SK Acier',data:a}];};
const ob16=new MutationObserver(L=>{const S=new Set();for(const r of L)if(r.type==='characterData')S.add(r.target);else r.addedNodes.forEach(n=>S.add(n));for(const n of S)if(n.isConnected)ps16(n);ob16.takeRecords();});
/* hauteur d'une ligne de texte sur un plan : 12 px, agrandis avec le réglage de taille de l'écran */
function lt16(){let z=1;try{z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fz'))||1;}catch(e){}return 13*z;}
/* un symbole de nuance collé dans un champ devient Φ avant la lecture */
for(const v of['input','change'])document.addEventListener(v,e=>{const x=e.target;if(x&&typeof x.value==='string'&&x.id!=='pf16t'&&x.matches('input:not([type]),input[type=text],textarea')&&/[\u23C0-\u23C2]/.test(x.value)){const p=x.selectionStart;x.value=x.value.replace(/[\u23C0-\u23C2]/g,'Φ');try{x.setSelectionRange(p,p);}catch(q){}}},true);
function init16(){const y=document.createElement('style');y.id='ft16';y.textContent=FF16+`.pvo{margin-left:auto;flex:none;min-height:40px}.pvr{margin:12px 0 8px}.pvr b{display:block;font-size:1.1em}.pvr span{color:var(--mut)}#pv16 .pvb{margin-top:10px}#pv16 td{white-space:normal}#pv16 td.n{white-space:nowrap}#pv16 .pfc{width:min(860px,100%)}.dts16{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:12px;margin:6px 0}.dt16{margin:0;max-width:460px;border:1px solid var(--line,#d5dde1);border-radius:10px;background:#fff;padding:8px;break-inside:avoid}.dt16 svg{width:100%;height:auto;display:block;font-family:inherit}.dt16 figcaption{font-size:13px;line-height:1.4;color:#26333b;border-top:1px solid #e6ebee;padding-top:6px;margin-top:4px}.dt16 figcaption span{display:block;color:#5b6b75;font-size:12px}.dt16 figcaption small{display:block;font-size:12px;color:#26333b}.rg16 td:nth-child(2){min-width:104px}.rg16 td:nth-child(2) small{display:block;color:var(--mut);white-space:nowrap}.rg16 td:nth-child(4){min-width:84px;font-weight:600}.dk .rg16 .i16{color:#f2b95c!important}.rg16 .i16{color:#8a5a00}.pf16{width:100%;box-sizing:border-box;min-height:260px;font:13px/1.55 var(--ffm,monospace);padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);resize:vertical;white-space:pre}`;document.head.appendChild(y);
  ob16.observe(document.body,{childList:true,subtree:true,characterData:true});ps16(document.body);fl16();}

/* ---------- 2. nomenclature : la nuance de chaque barre ---------- */
const cn16=(m,g)=>['etr','cad','epg','poi','spi'].includes(g.c)||m===5&&g.c==='sus'?'e':m===1&&g.f==='dalle'||m===2&&g.f==='lb'||m===3||m===15&&g.c!=='poi'?'d':'l';
const sn16=(m,g)=>g.c==='cab'?'φs':sy16(cn16(m,g),dm16(m)),an16=(m,g)=>g.c==='cab'?'1860':gr16(cn16(m,g),dm16(m));
/* récapitulatif : une ligne par nuance et par diamètre */
function rc16(N,m){const B={};for(const g of N.L){const a=an16(m,g),o=B[a+g.d]||(B[a+g.d]={a,d:g.d,Lt:0,kg:0});o.Lt+=m===1?g.Lt:g.L/1000*g.n*g.ne;o.kg+=g.kg;}
  const L=Object.values(B).sort((x,y)=>x.a<y.a?-1:x.a>y.a?1:x.d-y.d);
  return lignes([['Φ'],[t('Acier')],[t('Longueur totale (m)'),1],[t('Masse (kg)'),1]],[...L.map(o=>[`<span data-noac>${o.a==='1860'?'φs':SY16[o.a]||'Φ'}${o.d}</span>`,o.a,f(o.Lt,0),f(o.kg,0)]),[`<b>${t('Total')}</b>`,'','',`<b>${f(N.tot,0)}</b>`]]);}

/* ---------- 3. barres de côté (腰筋) et leurs épingles : hw ≥ 450, 16G101-1 p. 29 et 90, GB 50010 §9.2.13 ---------- */
/* épingles : Ø6 si b ≤ 350, Ø8 au-delà ; espacement double de celui des étriers en zone courante ; crochets à 135°, retour max(10d ; 75) */
function cro16(d){return 1.9*d+Math.max(10*d,75);}
function ep16(b,sh,ln,n){const z=sh&&sh.z,s0=lireZ(sh&&sh.txt);if(!s0||!n)return null;const e=ep1(b,2*(z?z.s2:s0.s2||s0.s1)),k=q=>{const u=ln-100-(q%2?0:e.s/2);return u<0?0:Math.floor(u/e.s+1e-9)+1;};let c=0;for(let q=1;q<=n;q++)c+=k(q);return{d:e.d,s:e.s,n:c,k,cr:cro16(e.d)};}
/* mêmes épingles pour les poutres du Modèle 5 */
function np16(push,id,ne,b,sh,ln,mid,D){const e=ep16(b,sh,ln,mid?mid[0]:0);if(e)push(id,ne,'epg',e.d,[e.cr,b-2*D.cB,e.cr],e.n,{s:e.s});}
/* poutre du Modèle 2 : [barres par face, diamètre], ou null */
function mi16(D,b,h){return m5Peau(b,h,D.h_dalle,h-40-D.dCb);}
function tm16(mi){return mi?`G${2*mi[0]}Φ${mi[1]}`:'';}
/* ligne des couleurs, sous la vue 3D d'une poutre du Modèle 2 */
function lp16(fl){const mi=fl&&mi16(M2.R.D,fl.b,fl.h);if(!mi)return'';const e=ep16(fl.b,fl.tr[0].sh,1e4,1);
  return`<li><i style="background:${COUL.peau}"></i><span><b>${tm16(mi)}</b> ${esc(t('armatures de peau, {0} par face',mi[0]))}${e?` · ${esc(t('épingles'))} Φ${e.d}@${f(e.s,0)}`:''}</span></li>`;}
function nk16(D,fl,add){const mi=mi16(D,fl.b,fl.h);if(!mi)return;const[n,d]=mi,hc=D.poteau,cB=D.cB||20;
  for(const tr of fl.tr){const ln=fl.Ls[tr.t]-hc,e=ep16(fl.b,tr.sh,ln,n);add('peau',d,[ln+30*d],2*n);if(e)add('epg',e.d,[e.cr,fl.b-2*cB,e.cr],e.n);}}
function s316(D,fl,X0,P,add,etr){const mi=mi16(D,fl.b,fl.h);if(!mi)return;const[n,d]=mi,hc=D.poteau/1000,b=fl.b/1000,hd=D.h_dalle/1000,h0=(fl.h-40-D.dCb)/1000;
  for(let q=1;q<=n;q++){const z=-hd-(h0-hd)*q/(n+1);for(const tr of fl.tr){const u0=X0[tr.t]+hc/2,u1=X0[tr.t+1]-hc/2;for(const v of[-b/2+.033,b/2-.033])add(P(u0-.015*d,v,z),P(u1+.015*d,v,z),d,COUL.peau);
      const e=ep16(fl.b,tr.sh,(u1-u0)*1000,1);if(e)etr(()=>{for(let k=0,N=e.k(q);k<N;k++){const u=u0+.05+k*e.s/1000+(q%2?0:e.s/2000);add(P(u,-b/2+.025,z+.006),P(u,b/2-.025,z+.006),e.d,COUL.etr);}});}}}
function ck16(D,b,add){const mi=mi16(D,b.b,b.h);if(!mi)return;const hw=b.h-40-D.dCb-D.h_dalle,A=mi[0]*area(mi[1]),r=.001*b.b*hw,s=hw/(mi[0]+1);
  add(b.nom,()=>t('Armatures de peau : {0}',`${2*mi[0]}Φ${mi[1]}`),A>=r-1e-6&&s<=200+1e-9,`hw = ${f(hw,0)} ≥ 450 mm · ${f(A,0)} ≥ ${f(r,0)} mm² ${t('par face')} · ${f(s,0)} ≤ 200 mm`);}

/* ---------- 4. lire un texte 平法 (Modèle 1) : recopier les annotations d'un plan, voir ce qui change, puis l'appliquer ---------- */
const MS16={pf_layers:'{0} : le nombre par lit ne donne pas le total, ou il y a plus de deux lits.',pf_bars:'« {0} » : barres non comprises. Écris par exemple 3Φ22, 2Φ25+2Φ22 ou 6Φ25 4/2.',pf_dims:'Section b×h absente ou non comprise.',pf_h:'Épaisseur h= absente : celle du projet est gardée.',pf_slab:'Barres de dalle non comprises. Écris par exemple Φ10@150.',
  pf_line:'« {0} » : ligne non comprise, ignorée.',pf_head:'« {0} » : il manque d’abord le nom d’un élément (KL1, L1, KZ1, LB1).',pf_range:'{0} : {1} travées, le logiciel accepte de {2} à {3}.',pf_legs:'Étriers à {0} brins : le Modèle 1 calcule avec 2 brins.',pf_square:'Poteau rectangulaire : le Modèle 1 prend un poteau carré avec le plus grand côté.',
  pf_montage:'Barres entre parenthèses : barres de montage, posées comme barres continues du haut.',pf_peau:'Barres G : le Modèle 1 pose des armatures de peau de diamètre 12.',pf_span:'Travée {0} : il n’y a que {1} travées.',pf_etr_span:'Étriers propres à une travée : le Modèle 1 les règle par appui, ligne laissée de côté.',pf_sup:'Appui {0} : le dernier est {1}.',
  pf_endsup:'Barres du haut sur un appui de rive de KL : le Modèle 1 y prolonge les barres continues, ligne laissée de côté.',pf_montage_ps:'Barres continues du haut d’une L : le Modèle 1 pose 2Φ12.',pf_sus_ps:'Barres de suspension sur une L : seulement sur les KL dans le Modèle 1.',pf_kz_s2:'Poteau : l’espacement de la zone courante est retenu.',pf_slabkey:'Section de dalle {0} inconnue ici.',
  pf_niv:'Niveau ({0}) lu : le dessus est décalé de cette hauteur, en m. Le Modèle 1 garde tout au même niveau.',pf_cut:'(-{0}) lu : {0} barres du bas s’arrêtent en travée, à 0,1 ln du nu. Le Modèle 1 les mène jusqu’à l’appui, ce qui est plus sûr.',pf_gous:'Gousset {0} lu. Le Modèle 1 calcule sans gousset, ce qui est plus sûr.',pf_autre:'{0} lu : cet élément n’existe pas dans le Modèle 1, ses lignes sont laissées de côté.',
  pf_wb:'WB est une dalle de toiture : lue comme une LB, avec les charges du projet.',pf_rep:'Barres en X {0} : dans le Modèle 1, c’est la répartition, posée en Φ8@200.',pf_lits:'Lits {0} : le logiciel range lui-même les barres, sur un seul lit quand la largeur suffit.',pf_top:'T : barres continues du haut lues. Le Modèle 1 les pose en chapeaux sur chaque appui.'};
const PG16={pf_niv:'p. 29',pf_cut:'p. 30, 90',pf_gous:'p. 30-31, 86',pf_autre:'p. 32-34, 39',pf_wb:'p. 39',pf_top:'p. 39-40',pf_rep:'p. 39-40',pf_layers:'p. 29-30',pf_lits:'p. 29-30',pf_montage:'p. 29',pf_legs:'p. 88'};
const mt16=m=>t(MS16[m.k]||m.k,...(m.p||[]).map(x=>String(x==null?'':x)));
const PT16={txt:null,res:null};
const tg16=()=>pfGen(R,pose).split('\n').map((l,i,A)=>{let j=i;while(j>0&&/^\s/.test(A[j]))j--;const lb=/^LB/.test(A[j]);return l.replace(RE16,(m,nb,d,a)=>!nb&&!a?m:m.replace('Φ',sy16(lb?'d':a?'e':'l',R.D)));}).join('\n');
const DM16=[['b_pp','KL1 : b'],['h_pp','KL1 : h'],['ny','KL1'],['b_sec','L1 : b'],['h_sec','L1 : h'],['nx','L1'],['poteau','KZ1'],['h_dalle','LB1 : h']];
function li16(){const e=$('#pf16t');if(e)PT16.txt=e.value;const a=pfParse(PT16.txt||''),r=pfApply(a,I,pose),D=[];for(const[k,l]of DM16)if(r.I[k]!==I[k])D.push([l+(k==='nx'||k==='ny'?` (${t('travées')})`:''),String(I[k]),String(r.I[k])]);
  for(const k in r.pose)if(EV[k]&&nrmT(r.pose[k])!==nrmT(pose[k]))D.push([`${t(NOMEL[grpOf(EV[k].c)])} · ${nomK(EV[k].c)}`,pose[k]||'—',r.pose[k]]);
  PT16.res={r,D,ko:r.msgs.some(m=>m.t==='err')};return PT16.res;}
function rs16(){const S=PT16.res;if(!S)return'';const{r,D,ko}=S,ic={err:['ko','!'],warn:['wn','!'],info:['ok','i']},L=r.msgs.slice().sort((a,b)=>a.ln-b.ln);
  return(L.length?`<div class="rl" data-noac>${L.map(m=>`<div class="${ic[m.t][0]}"><i>${ic[m.t][1]}</i><span>${esc(t('Ligne {0}',m.ln))} · ${esc(mt16(m))}</span><b>${esc(PG16[m.k]?'16G101-1 '+PG16[m.k]:'')}</b></div>`).join('')}</div>`:'')
  +(D.length?`<h4>${t('Ce qui change')}</h4>`+lignes([[t('Élément')],[t('Avant')],[t('Après')]],D.map(x=>[esc(x[0]),esc(x[1]),`<b>${esc(x[2])}</b>`]))+(ko?`<p class="ko stx">${t('Corrige les lignes marquées, puis lis de nouveau.')}</p>`:`<div class="acts"><button class="go" data-pf16="ok">${t('Appliquer au plancher')}</button></div>`):`<p class="mut stx">${t('Rien ne change : le texte décrit déjà ce plancher.')}</p>`);}
function lh16(){return f6('pf16',t('Lire un texte 平法'),t('recopier les annotations d’un plan'),`<p class="mut stx" data-noac>${t('Modifie le texte, ou recopie celui d’un plan. Φ, ⏀ ou « fi » sont acceptés. Le logiciel montre ce qui change avant de l’appliquer, puis il vérifie tout.')}</p><textarea id="pf16t" class="pf16" spellcheck="false" aria-label="${esc(t('Lire un texte 平法'))}">${esc(PT16.txt==null?tg16():PT16.txt)}</textarea><div class="acts"><button class="go" data-pf16="lire">${t('Lire')}</button><button data-pf16="zero">${t('Revenir au texte du plancher')}</button></div><div id="pf16r">${rs16()}</div>`);}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pf16]');if(!b)return;const a=b.dataset.pf16;
  if(a==='lire'){li16();$('#pf16r').innerHTML=rs16();return;}
  if(a==='zero'){PT16.txt=PT16.res=null;$('#pf16t').value=tg16();$('#pf16r').innerHTML='';return;}
  if(a==='ok'){const S=li16();if(S.ko||!S.D.length){$('#pf16r').innerHTML=rs16();return;}pushHist();I=Object.assign({},I,S.r.I);pose=Object.assign({},S.r.pose);PT16.txt=PT16.res=null;recompute();renderAll();toast(t('Texte 平法 appliqué : {0} changement(s).',S.D.length));}});
/* origine de la cote des chapeaux de dalle : l'atlas photographié compte depuis l'axe ; on donne aussi la valeur depuis le nu */
const ch16=b=>t('Longueur des chapeaux comptée depuis l’axe de l’appui (16G101-1 p. 41-43) ; depuis le nu, retirer {0} mm. À comparer avec 22G101-1 avant d’exécuter.',f(b,0));

/* ---------- 5. règles du code, une par une : la règle, son origine (article GB + page 16G101-1), le calcul avec les nombres, le résultat ---------- */
/* ligne : [règle, article, page de 16G101-1, calcul, résultat, état] ; état : ok = respecté, wn = à noter, i = information */
/* les coefficients écrits en dur (0,45…) prennent le point en anglais et en chinois ; les milliers « 6,000 » ne bougent pas */
const dc6=x=>LANG==='fr'?x:String(x).replace(/(\d),(\d{1,2})(?!\d)/g,'$1.$2');
const n16=(x,d)=>f(x,d||0),mm16=x=>`${n16(x)} mm`;
function tb16(L,bref,nodet){const ic={ok:['ok','✓ '],wn:['i16','! '],i:['','']};
  return`${nodet?'':det16(L.o)}<div class="rg16">${bref?'':`<p class="mut stx">${t('Chaque ligne donne la règle, l’article du code et la page de l’atlas 16G101-1 d’où elle vient, puis le calcul avec les nombres de ce projet.')}</p>`}${lignes([[t('Règle')],[t('Origine')],[t('Calcul')],[t('Résultat')]],L.map(r=>[r[0],r[1]==='—'?`16G101-1 p. ${r[2]}`:`${r[1]}${r[2]?`<small>16G101-1 p. ${r[2]}</small>`:''}`,dc6(r[3]),`<span class="${ic[r[5]][0]}">${ic[r[5]][1]}${dc6(r[4])}</span>`]))}${bref?'':no16()}</div>`;}
const no16=()=>`<p class="mut stx" data-noac>✓ ${t('règle respectée')} · ! ${t('point à noter')} · ${t('sans signe : information')}. ${t('16G101-1 est l’édition 2016 de l’atlas ; l’édition 2022 (22G101-1) l’a remplacée : pour un projet réel, compare avec elle.')}</p>`;
/* ligne numérotée à la fin de la page de calcul */
function lr16(n,L){const nd=nd16(L.o);return(nd?l6('dt16',n,t('Détails cotés'),t('arrêts, ancrages, crochets et recouvrements'),t('{0} dessins',nd),det16(L.o),''):'')+lq16(n+(nd?1:0),L);}
function lq16(n,L){const w=L.filter(r=>r[5]==='wn').length,k=L.filter(r=>r[5]==='ok').length;return l6('rg16',n,t('Règles du code'),t('chaque règle, son origine et son calcul'),w?t('{0} respectées, {1} à noter',k,w):t('{0} respectées',k),tb16(L,0,1),w?'':'ok');}
const lab16=(d,D,ac)=>{const a=(ac||D.acier)==='HPB300'?0.16:0.14,fy=ACIER[ac||D.acier],b=a*fy/D.ft*d,z=(ac||D.acier)!=='HPB300'&&d>25?1.1:1;return{b,la:Math.max(200,z*b),z,tx:`${n16(a,2)} × ${n16(fy)} / ${n16(D.ft,2)} × ${d}`};};
const dm=t=>groupes(t).reduce((a,g)=>Math.max(a,g.d),0),nb16=t=>groupes(t).reduce((a,g)=>a+g.n,0),as16=t=>groupes(t).reduce((a,g)=>a+g.n*area(g.d),0);
/* lignes communes */
const enr16=(D,c,dalle)=>[t('Enrobage'),'GB 50010 §8.2.1','56',`${t('classe d’environnement')} ${esc(ENVNOM(D.env))}, ${D.beton}${parseInt(D.beton.slice(1),10)<=25?' (+ 5)':''}, ${t(dalle?'dalle':'poutre ou poteau')}`,mm16(c),'ok'];
const anc16=(D,d,ac)=>{const l=lab16(d,D,ac);return[t('Longueur d’ancrage la, barre de {0}',d),'GB 50010 §8.3.1, §8.3.2','57-58',`lab = α fy / ft · d = ${l.tx} = ${n16(l.b)}${l.z>1?` ; × ${n16(l.z,1)} (d > 25)`:''} ; ≥ 200`,`la = ${mm16(l.la)}`,'i'];};
const rec16=(D,d,Lc,dalle)=>{if(d>25)return[t('Jonction des barres de {0}',d),'GB 50010 §8.4.2','59',t('barre tendue de plus de 25 mm : pas de recouvrement'),t('manchon'),'i'];const l=lab16(d,D,dalle?D.acier_dalle:0),z=1.2;return[t('Recouvrement, barre de {0}',d),'GB 50010 §8.4.3, §8.4.4','59-61',`ll = ζ la = 1,2 × ${n16(l.la)} ; ζ = 1,2 / 1,4 / 1,6 ${t('pour')} 25 / 50 / 100 % ; ≥ 300`,`ll = ${mm16(Math.max(300,z*l.la))}`,'i'];};
const cr16=d=>[t('Crochets des étriers'),'—','62',`135°, ${t('retour droit')} max(10d ; 75) = max(${10*d} ; 75)`,mm16(Math.max(10*d,75)),'ok'];
/* espace libre entre barres : le lit le plus serré */
function esp16(D,b,L,haut,ds){let W=null;for(const x of L)for(const l of lits(x,b,haut)){if(l.length<2)continue;const d=Math.max(...l),S=l.reduce((a,c)=>a+c,0),c=D.cB+ds,e=(b-2*c-S)/(l.length-1),r=haut?Math.max(30,1.5*d):Math.max(25,d);if(!W||e/r<W.e/W.r)W={e,r,d,S,c,n:l.length};}
  return W?[[haut?t('Espace libre entre barres du haut'):t('Espace libre entre barres du bas'),'GB 50010 §9.2.1','62',`(${b} − 2 × ${W.c} − ${W.S}) / ${W.n-1} = ${n16(W.e)} ≥ ${haut?`max(30 ; 1,5d) = ${n16(W.r,W.r%1?1:0)}`:`max(25 ; d) = ${n16(W.r)}`}`,mm16(W.e),W.e>=W.r-.5?'ok':'wn']]:[];}
/* une poutre : KL (sur poteaux) ou L (sur poutres) */
function po16(o){const{D,b,h,h0,ln,hc,KL}=o,L=[],e=o.et.filter(x=>x&&lireZ(x.txt)),ds=e.length?Math.max(...e.map(x=>lireZ(x.txt).d)):8,dB=Math.max(...o.inf.map(dm)),dH=Math.max(0,...o.sup.map(dm));
  L.push(enr16(D,D.cB),...esp16(D,b,o.inf,false,ds),...esp16(D,b,o.sup,true,ds));
  const rm=Math.max(.002,.45*D.ft/D.fy),Am=Math.min(...o.inf.map(as16));L.push([t('Acier minimal en bas'),'GB 50010 §8.5.1','',`max(0,2 % ; 0,45 ft / fy) = ${n16(rm*100,3)} % ; × ${b} × ${h} = ${n16(rm*b*h)} mm²`,`${n16(Am)} mm²`,Am>=rm*b*h-1?'ok':'wn']);
  for(const d of[...new Set([dB,dH])].filter(Boolean))L.push(anc16(D,d));
  /* appui de bout */
  if(KL){const d=Math.max(dB,dH),l=lab16(d,D),hz=hc-o.rec;L.push([t('Ancrage au poteau de rive'),'GB 50010 §9.3.4, §9.3.5','84-85',`${t('partie droite')} ${hc} − ${o.rec} = ${hz} ≥ 0,4 lab = ${n16(.4*l.b)} (d = ${d}) ; ${t('retour')} 15d = ${15*d}`,`${n16(hz)} + ${mm16(15*d)}`,hz>=.4*l.b-1?'ok':'wn']);}
  else{const d=o.dBout||dH,l=lab16(d,D),hz=hc-o.rec;L.push([t('Ancrage des barres du haut au bout'),'—','89',`${t('partie droite')} ${hc} − ${o.rec} = ${hz} ≥ 0,35 lab = ${n16(.35*l.b)} (d = ${d}) ; ${t('retour')} 15d = ${15*d}`,`${n16(hz)} + ${mm16(15*d)}`,hz>=.35*l.b-1?'ok':'wn']);}
  /* appui intérieur, barres du bas */
  {const l=lab16(dB,D),q=o.ap,rq=KL?Math.max(l.la,.5*hc+5*dB):12*dB,m=12*dB;if(q!=null)L.push(KL?[t('Barres du bas sur appui intérieur'),'GB 50010 §9.3.5','84',q>=rq-1?`max(la ; 0,5 hc + 5d) = ${n16(rq)} ${t('depuis le nu')}`:`${t('atlas')} : max(la ; 0,5 hc + 5d) = ${n16(rq)} ; ${t('barres non comptées en traction sur appui')} : 12d = ${m}. ${t('Pour suivre l’atlas à la lettre, prolonge-les de {0} mm.',n16(Math.ceil((rq-q)/10)*10))}`,mm16(q),q>=rq-1?'ok':'wn']:[t('Barres du bas sur appui intérieur'),'GB 50010 §9.2.2','89',`12d = 12 × ${dB} = ${m} ${t('depuis le nu')}`,mm16(q),q>=m-1?'ok':'wn']);}
  /* arrêt des chapeaux */
  for(const[li,v]of o.arr||[]){const r=li?ln/4:ln/3;L.push([li?t('Longueur des chapeaux, 2e lit'):t('Longueur des chapeaux, 1er lit'),'GB 50010 §9.2.3',KL?'84-85':'89',`ln / ${li?4:3} = ${n16(ln)} / ${li?4:3} = ${n16(r)} ${t('depuis le nu')}`,mm16(v),v>=r-6?'ok':'wn']);}
  if(o.mont){const d=dm(o.mont),r=ln<4000?8:ln<=6000?10:12;L.push([t('Barres de montage du haut'),'GB 50010 §9.2.6',KL?'84':'89',`l = ${n16(ln/1000,2)} m : d ≥ ${r} mm ; ${t('recouvrement avec les chapeaux')} 150 mm`,o.mont,d>=r?'ok':'wn']);}
  /* étriers */
  for(const x of e.slice(0,1).concat(e.length>1?[e.reduce((a,c)=>c.V>a.V?c:a)]:[]).filter((x,i,A)=>A.indexOf(x)===i).slice(-1)){const z=lireZ(x.txt),r=2*area(z.d)/z.s1/b;
    L.push([t('Section de béton au cisaillement'),'GB 50010 §6.3.1','',`V = ${n16(x.V,1)} ≤ 0,25 βc fc b h0 = ${n16(x.lim,1)} kN`,`${n16(x.V/x.lim*100)} %`,x.V<=x.lim?'ok':'wn']);
    L.push([t('Taux d’étriers'),'GB 50010 §9.2.9','88',`2 × ${n16(area(z.d),1)} / (${b} × ${z.s1}) = ${n16(r*100,3)} % ≥ 0,24 ft / fyv = ${n16(x.rmin*100,3)} %`,`${n16(r*100,3)} %`,r>=x.rmin-1e-9?'ok':'wn']);
    L.push([t('Espacement maximal des étriers'),'GB 50010 §9.2.9','88',`h = ${h} mm, V ${x.V>x.Vc?'>':'≤'} 0,7 ft b h0 = ${n16(x.Vc,1)} kN : s ≤ ${x.smax} mm`,mm16(z.s1),z.s1<=x.smax?'ok':'wn']);
    if(z.s2){const q=(z.s2);L.push([t('Étriers au milieu de la travée'),'GB 50010 §9.2.9','88',t('au milieu, V est plus petit : s ≤ {0} mm',etrSmax(h,false)),mm16(q),q<=etrSmax(h,false)?'ok':'wn']);}
    L.push([t('Diamètre des étriers'),'GB 50010 §9.2.9','88',`h ${h>800?'>':'≤'} 800 : d ≥ ${h>800?8:6} mm`,mm16(z.d),z.d>=(h>800?8:6)?'ok':'wn']);}
  L.push([t('Premier étrier'),'—','88',t('à 50 mm du nu de l’appui'),mm16(50),'ok'],cr16(ds));
  /* barres de côté */
  {const hw=h0-D.h_dalle,p=o.peau;if(hw<450)L.push([t('Armatures de peau'),'GB 50010 §9.2.13','29, 90',`hw = h0 − hf = ${n16(h0)} − ${D.h_dalle} = ${n16(hw)} < 450 mm`,t('pas nécessaires'),'ok']);
    else if(!p)L.push([t('Armatures de peau'),'GB 50010 §9.2.13','29, 90',`hw = ${n16(hw)} ≥ 450 mm`,t('à prévoir'),'wn']);
    else{const A=p[0]*area(p[1]),r=.001*b*hw,s=hw/(p[0]+1);L.push([t('Armatures de peau'),'GB 50010 §9.2.13','29, 90',`hw = ${n16(h0)} − ${D.h_dalle} = ${n16(hw)} ≥ 450 ; ${t('par face')} 0,1 % × ${b} × ${n16(hw)} = ${n16(r)} ≤ ${n16(A)} mm² ; ${t('espacement')} ${n16(s)} ≤ 200 mm`,`G${2*p[0]}Φ${p[1]}`,A>=r-1&&s<=200.5?'ok':'wn']);
      L.push([t('Ancrage des armatures de peau'),'—','90',`G (${t('constructives')}) : 15d = 15 × ${p[1]}`,mm16(15*p[1]),'ok']);
      if(o.ep)L.push([t('Épingles des armatures de peau'),'—','90',`b = ${b} ${b<=350?'≤':'>'} 350 : d = ${o.ep.d} ; ${t('espacement double de celui des étriers')} = ${o.ep.s} mm`,`Φ${o.ep.d}@${o.ep.s}`,'ok']);}}
  if(o.sus)L.push([t('Barres de suspension'),'GB 50010 §9.2.11','88',o.sus.c,o.sus.v,'ok']);
  if(o.long>12000||o.long==null)L.push(rec16(D,Math.max(dB,12)));
  L.o=Object.assign({k16:'po'},o);return L;}
/* un poteau */
function kz16(o){const{D,c,prop,T}=o,L=[],g=groupes(prop),n=nb16(prop),d=dm(prop),As=as16(prop),z=lirePas(T)||{d:8,s:200},k=n/4,A=c*c,cc=(c-2*(D.cB+z.d)-d)/k,cl=cc-d,dn=Math.min(...g.map(x=>x.d)),sm=Math.min(400,c,15*dn),dt=Math.max(6,d/4),l=lab16(d,D);
  L.push(enr16(D,D.cB));
  L.push([t('Acier minimal du poteau'),'GB 50010 §8.5.1','',`ρmin = ${n16(o.rmin*100,2)} % × ${c} × ${c} = ${n16(o.rmin*A)} mm²`,`${n16(As)} mm² (${n16(As/A*100,2)} %)`,As>=o.rmin*A-1?'ok':'wn']);
  L.push([t('Acier maximal du poteau'),'GB 50010 §9.3.1','',`ρ = ${n16(As/A*100,2)} % ≤ 5 %`,`${n16(As/A*100,2)} %`,As/A<=.05?'ok':'wn']);
  L.push([t('Diamètre et nombre de barres'),'GB 50010 §9.3.1','',t('d ≥ 12 mm, une barre au moins à chaque angle'),prop,dn>=12&&n>=4?'ok':'wn']);
  L.push([t('Écartement des barres'),'GB 50010 §9.3.1','62',`(${c} − 2 × ${D.cB+z.d} − ${d}) / ${n16(k,k%1?1:0)} = ${n16(cc)} ≤ 300 ; ${t('espace libre')} ${n16(cl)} ≥ 50`,mm16(cc),cc<=300&&cl>=50?'ok':'wn']);
  L.push([t('Diamètre des cadres'),'GB 50010 §9.3.2','',`max(6 ; d/4) = max(6 ; ${n16(d/4,1)})`,mm16(z.d),z.d>=dt-1e-9?'ok':'wn']);
  L.push([t('Espacement des cadres'),'GB 50010 §9.3.2','',`min(400 ; b ; 15d) = min(400 ; ${c} ; ${15*dn}) = ${sm}`,mm16(z.s),z.s<=sm?'ok':'wn']);
  {const nf=k+1,r=!(o.int&&nf>=3)&&(c>400&&nf>3||nf>4);L.push([t('Cadres intérieurs'),'GB 50010 §9.3.2','',`b = ${c} mm, ${t('{0} barres par face',n16(nf))} ; ${t('nécessaires si')} b > 400 ${t('et plus de 3 barres')}, ${t('ou plus de 4 barres')}`,r?t('à prévoir'):o.int&&nf>=3?t('épingles posées'):t('pas nécessaires'),r?'wn':'ok']);}
  L.push(cr16(z.d),anc16(D,d));
  if(d>25)L.push(rec16(D,d));else L.push([t('Recouvrement des barres du poteau'),'GB 50010 §8.4.3, §8.4.4','60-63',`50 % ${t('des barres au plus dans une même section')} : ll = 1,4 la = 1,4 × ${n16(l.la)} ; ${t('cadres dans cette zone')} : min(100 ; 5d) = ${Math.min(100,5*dn)}`,mm16(rc50(d,D)),'ok']);
  if(o.H){const Hn=o.H-(o.hb||0);L.push([t('Zone des cadres serrés'),'GB 50011 §6.3.9','65-66',`${t('seulement si le projet est parasismique')} : ${t('pied du premier niveau')} Hn/3 = ${n16(Hn/3)} ; ${t('ailleurs')} max(Hn/6 ; hc ; 500) = ${n16(Math.max(Hn/6,c,500))}`,'—','i']);}
  L.o=Object.assign({k16:'kz'},o);return L;}
/* une dalle ; o.bas, o.haut : textes Φd@s ; l : portée ; m : 30 (un sens) ou 40 (deux sens) */
function da16(o){const{D,h,l,m}=o,L=[],B=o.bas.map(lirePas).filter(Boolean),H=(o.haut||[]).map(lirePas).filter(Boolean),fy=D.fy_dalle,sm=h<=150?200:Math.min(1.5*h,250),s=Math.max(...B.concat(H).map(x=>x.s)),rm=o.Asmin/(1000*h),A=x=>area(x.d)*1000/x.s,Am=Math.min(...B.concat(H).map(A)),db=Math.max(...B.map(x=>x.d)),ac=D.acier_dalle;
  L.push(enr16(D,D.cS,true));
  if(m)L.push([t('Épaisseur de la dalle'),'GB 50010 §9.1.2','',`l / ${m} = ${n16(l)} / ${m} = ${n16(l/m)} mm`,mm16(h),h>=l/m-.5?'ok':'wn']);
  L.push([t('Écartement des barres porteuses'),'GB 50010 §9.1.3','',h<=150?`h = ${h} ≤ 150 : s ≤ 200 mm`:`h = ${h} > 150 : s ≤ min(1,5h ; 250) = ${n16(sm)} mm`,mm16(s),s<=sm?'ok':'wn']);
  L.push([t('Acier minimal de la dalle'),'GB 50010 §8.5.1','',`max(${n16(fy>=400?.15:.2,2)} % ; 0,45 ft / fy) = ${n16(rm*100,3)} % ; × 1000 × ${h} = ${n16(o.Asmin)} mm²/m`,`${n16(Am)} mm²/m`,Am>=o.Asmin-1?'ok':'wn']);
  if(o.bs)L.push([t('Ancrage des barres du bas'),'GB 50010 §9.1.4','',`≥ 5d = ${5*db} ; ${t('et jusqu’à l’axe de l’appui')} : ${o.bs} / 2 = ${n16(o.bs/2)}`,mm16(o.anc),o.anc>=Math.max(5*db,o.bs/2)-1?'ok':'wn']);
  if(o.ch)for(const[lab,cx,v,ok]of o.ch)L.push([lab,'GB 50010 §9.1.4','41-43',cx,v,ok]);
  if(o.rep){const p=lirePas(o.rep),Aw=A(p),r=Math.max(.15*Math.max(...B.concat(H).map(A)),.0015*1000*h);L.push([t('Barres de répartition'),'GB 50010 §9.1.7','41',`max(15 % As ; 0,15 % b h) = ${n16(r)} mm²/m ; d ≥ 6 ; s ≤ 250`,`${o.rep} (${n16(Aw)})`,Aw>=r-1&&p.s<=250&&p.d>=6?'ok':'wn']);}
  if(o.rep2){const p=lirePas(o.rep2);L.push([t('Répartition sous les chapeaux'),'—','41',`d ≥ 6 ; s ≤ 250`,o.rep2,p.d>=6&&p.s<=250?'ok':'wn']);}
  if(o.riv!==undefined){const q=o.riv&&lirePas(o.riv),At=Math.max(...B.map(A))/3,r=Math.max(area(8)*5,At);L.push([t('Barres du haut en rive'),'GB 50010 §9.1.6','40, 43',`≥ Φ8@200 (${n16(area(8)*5)}) ; ≥ ${t('1/3 des barres de travée')} (${n16(At)}) mm²/m`,q?`${o.riv} (${n16(A(q))})`:t('à prévoir'),q&&A(q)>=r-1?'ok':'wn']);
    if(q&&!o.mur){const z=lab16(q.d,D,ac);L.push([t('Ancrage des barres du haut en rive'),'—','40, 43',`${t('partie droite')} ${o.br||o.bs} − 25 = ${(o.br||o.bs)-25} ≥ 0,35 lab = ${n16(.35*z.b)} ; ${t('retour')} 15d = ${15*q.d}`,`${n16((o.br||o.bs)-25)} + ${mm16(15*q.d)}`,(o.br||o.bs)-25>=.35*z.b-1?'ok':'wn']);}}
  L.push(anc16(D,db,ac));L.o=Object.assign({k16:'da'},o);return L;}

/* Modèle 1 : les règles de l'élément g, avec les barres posées */
function r116(g){const D=R.D;if(g==='pot'){const P=R.pot;return kz16({D,c:D.poteau,prop:pose['pot:L']||'',T:pose['pot:T'],rmin:P.rmin,H:D.H*1000,hb:D.h_pp});}
  const X=g==='dalle'?R.dalle:g==='ps'?R.sec:R.pp,ps=s=>[...new Set(X.rows.filter(r=>s*r.M>0).map(r=>pose[r.k]).filter(Boolean))],bas=ps(1),haut=ps(-1);
  if(g==='dalle'){const c=R.sec.qg<=3?4:3,ch=R.dalle.l0m/c;return da16({D,h:D.h_dalle,l:R.dalle.s,m:30,bas,haut,Asmin:R.dalle.Asmin,bs:D.b_sec,anc:.75*D.b_sec,rep:'Φ8@200',riv:pose['dalle:A:rive'],
    ch:[[t('Longueur des chapeaux'),`l0 / ${c} = ${n16(R.dalle.l0m)} / ${c} = ${n16(ch)} ${t('depuis le nu')} (q/g = ${n16(R.sec.qg,2)}) ; ${t('depuis l’axe')} : + ${D.b_sec} / 2`,mm16(ch+D.b_sec/2),'ok']],chL:ch+D.b_sec/2});}
  const a=arrets(R,pose),KL=g==='pp',b=KL?D.b_pp:D.b_sec,h=KL?D.h_pp:D.h_sec,ln=KL?D.Ly-D.poteau:R.sec.ln,hc=KL?D.poteau:D.b_pp,mi=peau1(D,b,h),et=X.shear.map(e=>Object.assign({},e,{txt:pose[e.k]||e.txt})),e0=et[0]&&lireZ(et[0].txt),dB=Math.max(...bas.map(dm)),L2=haut.map(x=>lits(x,b,true)[1]).filter(x=>x&&x.length),q=X.Asb;
  return po16({D,KL,b,h,h0:h-40-D.dCb,ln,hc,rec:KL?40:30,inf:bas,sup:haut,dBout:KL?0:dm(pose['ps:A']),et,ap:KL?ai1(D,dB):bp16(D,dB),
    arr:KL?(D.ny>1?[[0,Math.min(a.ppL(1,-1,0),a.ppL(1,1,0))],...(L2.length?[[1,a.ppL(1,-1,1)]]:[])]:[]):[[0,a.ps1],...(L2.length?[[1,a.ps2(Math.min(...L2.map(x=>x[0])))]]:[])],mont:KL?null:pose['ps:mont']||'2Φ12',
    peau:mi,ep:mi&&e0?ep1(b,2*(e0.s2||e0.s1)):null,sus:KL&&pose['pp:sus']&&Number.isFinite(q)?{c:`F / (2 fy sin ${X.al}°) = ${n16(X.F,1)} × 1000 / (2 × ${n16(D.fy)} × ${n16(Math.sin(X.al*Math.PI/180),3)}) = ${n16(q)} mm² ; ${t('bouts')} 20d = ${20*dm(pose['pp:sus'])} mm`,v:`${pose['pp:sus']} = ${n16(as16(pose['pp:sus']))} mm²`,al:X.al}:null,susP:pose['pp:sus']});}
/* barres du bas d'une L sur la KL : longueur depuis le nu */
const bp16=(D,d)=>D.b_pp/2+Math.max(150,12*d-D.b_pp/2);
/* Modèle 2 */
function r216(tab,q){const R2=M2.R,D=R2.D,S=R2.S;
  if(tab==='dalle'){const T=q||m2T0(),p=T.p,A=['x','y'].map(d=>S.appuis[d]).filter(Boolean),bs=Math.max(D.b_x,D.b_y),db=Math.max(...[T.s,T.l].map(x=>(lirePas(x.prop)||{d:8}).d));
    return da16({D,h:D.h_dalle,l:p.ls,m:40,bas:[T.s.prop,T.l.prop],haut:A.map(a=>a.prop),Asmin:S.Asmin,bs,anc:Math.max(5*db,bs/2),rep2:A.length?'Φ6@250':null,riv:(L=>L.length?L.reduce((a,b)=>b.Apr<a.Apr?b:a).prop:undefined)(S.riv.filter(r=>r.p.tk===p.tk)),
      ch:(x=>x?[[t('Longueur des chapeaux'),`l / 4 = ${n16(x.ext*4)} / 4 = ${n16(x.ext)} ${t('depuis l’axe')} ; ${t('depuis le nu')} : − ${x.dir==='x'?D.b_y:D.b_x} / 2 = ${n16(x.ext-(x.dir==='x'?D.b_y:D.b_x)/2)}`,mm16(x.ext),'ok']]:null)(S.A.filter(a=>a.fe).sort((a,b)=>b.ext-a.ext)[0]),chL:Math.max(0,...S.A.filter(a=>a.fe).map(a=>a.ext)),rl:Math.max(0,...S.riv.filter(r=>r.p.tk===p.tk).map(r=>r.ln))});}
  if(tab==='poteaux'){const P=R2.pot,d=dm(P.prop),dt=d/4>8?10:8,s=[200,150,100].find(s=>s<=Math.min(400,D.poteau,15*d))||100;return kz16({D,c:D.poteau,prop:P.prop,T:`Φ${dt}@${s}`,rmin:P.rmin,H:D.H*1000,hb:Math.max(D.h_x||0,D.h_y||0),int:true});}
  const B=q||m2B0(),fl=(R2.det.files||[]).find(x=>B.list.includes(x.p))||R2.det.KL[0].f,hc=D.poteau,ln=Math.max(...fl.Ls)-hc,mi=mi16(D,fl.b,fl.h),sh=fl.tr.reduce((a,c)=>c.V>a.V?c:a).sh,bas=[...new Set(fl.tr.map(x=>x.prop))],haut=[...new Set(fl.ap.map(x=>x.prop))],dB=Math.max(...bas.map(dm)),ar=li=>Math.min(...fl.ap.filter(a=>li?(lits(a.prop,fl.b,true)[1]||[]).length:1).map(a=>Math.min(...m2ArrFile(R2,fl,a)(li)))),l2=fl.ap.some(a=>(lits(a.prop,fl.b,true)[1]||[]).length);
  return po16({D,KL:true,b:fl.b,h:fl.h,h0:fl.h-40-D.dCb,ln,hc,rec:(D.cB||20)+10,inf:bas,sup:haut.length?haut:['2Φ12'],et:[sh],ap:Math.max(lab16(dB,D).la,.5*hc+5*dB),arr:fl.ap.length?[[0,ar(0)],...(l2?[[1,ar(1)]]:[])]:[],mont:'2Φ12',peau:mi,ep:mi?ep16(fl.b,sh,ln,mi[0]):null});}
/* Modèle 2, note imprimée : chaque dalle, chaque poutre, puis les poteaux */
function rn16(){const R2=M2.R;return R2.S.T.map((T,i)=>`<h3>${t('Dalle')} ${m2Nom(i)}</h3>`+tb16(r216('dalle',T),i>0)).join('')+R2.B.map(b=>`<h3>${esc(m2BN(b.nom))}</h3>`+tb16(r216('poutres',b),1)).join('')+`<h3>${t('Poteaux KZ')}</h3>`+tb16(r216('poteaux'),1);}
const nl16=h=>(h.match(/<details class="l6/g)||[]).length+1;
/* Modèle 3 : la dalle à un sens */
function r316(){const R=M3.R,D=R.D,T=R.T,S=R.S,i=S.find(x=>x.src!=='nul'&&!x.bal),db=Math.max(...T.map(x=>(lirePas(x.prop)||{d:8}).d)),ri=S.find(x=>x.src==='nul')||S[0];
  return da16({D,h:R.h,l:Math.max(...R.lx),m:30,bas:T.map(x=>x.prop),haut:S.map(x=>x.prop),Asmin:R.Asmin,bs:D.bi,anc:Math.max(5*db,D.bi/2),rep:R.rep.prop,riv:ri.prop,mur:D.rive==='mur',
    ch:i&&R.fr?[[t('Longueur des chapeaux'),`ln / ${R.fr} ${t('depuis le nu')} (q/g = ${n16(R.rap,2)}) = ${n16(i.len)} ; ${t('depuis l’axe')} : + ${D.bi} / 2`,mm16(i.len+D.bi/2),'ok']]:null,chL:i&&i.len+D.bi/2});}
function l316(h){return h+lr16(nl16(h),r316());}
/* Modèles 4 à 6 : l'élément ouvert */
function rx16(id){const R=XM.R,D=R.D,n=XM.n;
  if(n===4){const b=id==='at'?R.at:id==='pt'?R.pt:null;if(b&&b.inf)return da16({D,h:b.h,l:b.ln,m:0,bas:[b.inf.prop],haut:b.sup?[b.sup.prop||b.sup]:[],Asmin:b.inf.Amin||rhoMin(D,true)*1000*b.h,rep:b.rep&&b.rep.prop});
    if(/^tl/.test(id)){const T=R[id],su=T.sup.prop||T.sup;return po16({D:{...D,h_dalle:T.hf},KL:false,b:T.b,h:T.h,h0:T.h-40-D.dCb,ln:T.ln,hc:D.a,rec:D.cB+10,inf:[T.inf.prop],sup:[su],et:[T.etr],arr:[],mont:null,peau:null,long:1});}
    if(id==='xl'){const X=R.xl;return po16({D:{...D,h_dalle:D.hm},KL:false,b:D.bx,h:D.hx,h0:D.hx-40-D.dCb,ln:D.ln/D.cos,hc:D.bt,rec:D.cB+10,inf:[X.inf.prop],sup:['2Φ12'],et:[X.etr],arr:[],mont:null,peau:null,long:1});}
    return null;}
  if(n===5){const J=R.J.find(x=>x.id===id),K=R.K.find(x=>x.id===id),T=R.S.T.find(x=>x.id===id);
    if(T){const a=['x','y'].map(d=>R.S.appuis[d]).filter(Boolean),db=Math.max(...[T.s,T.l].map(x=>(lirePas(x.prop)||{d:8}).d));return da16({D,h:D.hf,l:Math.min(D.ax,D.ay),m:40,bas:[T.s.prop,T.l.prop],haut:a.map(x=>x.prop),Asmin:R.S.Asmin||rhoMin(D,true)*1000*D.hf,bs:D.b,anc:Math.max(5*db,D.b/2),rep2:'Φ6@250',riv:R.riv.prop,br:D.bk,ch:[[t('Longueur des chapeaux'),`${n16(R.lch)} ${t('depuis l’axe')} ; ${t('depuis le nu')} : − ${D.b} / 2 = ${n16(R.lch-D.b/2)}`,mm16(R.lch),'ok']],chL:R.lch});}
    if(J){const mi=J.mid;return po16({D,KL:false,b:D.b,h:D.h,h0:D.h-40-D.dCb,ln:J.l0-D.bk,hc:D.bk,rec:D.cB,inf:[J.inf.prop],sup:[J.nd.prop,J.sup.prop],et:[J.etr],arr:[],mont:J.mon,peau:mi,ep:mi?ep16(D.b,J.etr,J.l0-D.bk,mi[0]):null});}
    if(K){const mi=K.mid,dB=dm(K.inf.prop);return po16({D,KL:true,b:D.bk,h:D.hk,h0:D.hk-40-D.dCb,ln:K.ln,hc:D.poteau,rec:D.cB,inf:[K.inf.prop],sup:[K.sup&&K.sup.prop,K.riv.prop].filter(Boolean),et:[K.etr],arr:K.sup?[[0,K.lch]]:[],mont:K.mon,peau:mi,ep:mi?ep16(D.bk,K.etr,K.ln,mi[0]):null});}
    return null;}
  if(n===6){if(id==='ba')return['x','y'].flatMap(k=>{const o=R[k],p=lirePas(o.prop);if(!p)return[];const c=k==='x'?D.l:D.b,z=` (${k==='x'?'l':'b'})`;return[
      ...(k==='x'?[[t('Enrobage sous la semelle'),'GB 50010 §8.2.1','56',t('au moins 40 mm sur béton de propreté'),mm16(40),'ok']]:[]),
      [t('Acier minimal de la semelle')+z,'GB 50007 §8.2.1','',`0,15 % × 1000 × ${D.h} = ${n16(1.5*D.h)} mm²/m`,`${n16(o.Apr)} mm²/m`,o.Apr>=1.5*D.h-1?'ok':'wn'],
      [t('Diamètre et écartement')+z,'GB 50007 §8.2.1','',`d ≥ 10 mm ; 100 ≤ s ≤ 200 mm`,o.prop,p.d>=10&&p.s>=100&&p.s<=200?'ok':'wn'],
      [t('Longueur des barres')+z,'GB 50007 §8.2.1','',c>=2500?`${n16(c)} ≥ 2500 : ${t('une barre sur deux à')} 0,9 × ${n16(c)} = ${n16(.9*c)}`:`${n16(c)} < 2500 : ${t('toutes les barres sur le côté entier')}`,mm16(c>=2500?.9*c:c),'i']];});
    if(id==='at'){const A=R.at;return[anc16(D,A.d),[t('Longueur dans la semelle'),'GB 50010 §8.3.1','58',A.dr?t('la hauteur suffit : barre droite'):`${t('partie droite')} ${n16(A.hv)} ≥ 0,6 lab = ${n16(A.mn)} ; ${t('retour')} 15d = ${A.pied}`,A.dr?mm16(A.hv):`${n16(A.hv)} + ${mm16(A.pied)}`,A.ok?'ok':'wn'],
      [t('Recouvrement avec le poteau'),'GB 50010 §8.4.4','60-61',`1,4 la = 1,4 × ${n16(A.la)} (50 %)`,mm16(A.rec),'ok'],[t('Cadres dans la semelle'),'GB 50010 §9.3.1','',t('au moins 2 cadres'),`${A.nc}Φ8`,A.nc>=2?'ok':'wn']];}}
  return null;}
function lx16(h,id){if(XM.ec)return lxE(h,id);let L=null;try{L=rx16(id);}catch(e){}return L&&L.length?h+lr16(nl16(h),L):h;}

/* ---------- 6. traductions ---------- */
Object.assign(TR,{
"Nouveau : « Dessiner une structure ». Une poutre, un portique, une halle ou un arc : tire les points, les efforts et les barres suivent. Avec les normes chinoises et à l’Eurocode 2 : calcul, plans, 3D et documents.":["New: “Draw a structure”. A beam, a frame, a gable hall or an arch: drag the points, the forces and the bars follow. With the Chinese codes and with Eurocode 2: calculation, drawings, 3D and documents.","新增：“绘制结构”。梁、框架、双坡厂房或拱：拖动节点，内力和钢筋随之变化。中国规范和欧洲规范 2 均可用：计算书、图纸、三维和文档。"],
"La poutre précontrainte se calcule aussi à l’Eurocode 2 : pertes, décompression, fissures, flèche, ancrages.":["The prestressed beam can now be designed to Eurocode 2 too: losses, decompression, cracks, deflection, anchors.","预应力梁现在也可按欧洲规范 2 计算：损失、消压、裂缝、挠度、锚固区。"],
"Nouveau : poutre précontrainte. Une longue portée tenue par des câbles : tracé, pertes une par une, fissures, flèche, ancrages, plan et 3D.":["New: prestressed beam. A long span held by cables: profile, losses one by one, cracks, deflection, anchors, drawing and 3D.","新增：预应力梁。大跨度由钢绞线承受：线形、逐项损失、裂缝、挠度、锚固区、图纸和三维。"],
"Nouveau : le plancher sans poutres entre dans « Un bâtiment », dans les deux versions. Les murs s’ajoutent tout seuls quand il y a du vent ou du séisme, l’épaisseur se règle seule, et chaque tête de poteau est vérifiée avec le vent et le séisme. 3D, rayons X, séisme, poteau enlevé et documents compris.":["New: the flat slab joins “A building”, in both versions. Walls are added by themselves when there is wind or an earthquake, the thickness sets itself, and each column head is checked with wind and earthquake. 3D, X-ray, earthquake, removed column and documents included.","新增：无梁楼盖可用于“一栋建筑”，中国规范版和欧洲规范版均支持。有风或地震时自动加剪力墙，板厚自动确定，每个柱顶节点均按风和地震作用验算。三维、透视、地震、拆除柱和文件均支持。"],
"Nouveau : le plancher sans poutres (dalle posée directement sur les poteaux, avec ou sans retombée), dans les deux versions. Bandes de dalle, poinçonnement à chaque type de poteau, barres, plan, plan 平法, nomenclature, 3D et export AutoCAD.":["New: the flat slab (slab resting directly on the columns, with or without drop panels), in both versions. Slab strips, punching at each type of column, bars, plan, 平法 plan, bar schedule, 3D and AutoCAD export.","新增：无梁楼盖（楼板直接支承在柱上，可设或不设托板），两个版本均可用。板带计算、各类柱的冲切验算、配筋、平面图、平法图、钢筋表、三维和 AutoCAD 导出。"],
"Nouveau : dans la 3D du bâtiment, « Séisme » le fait bouger, « Poteau enlevé » montre si les poutres tiennent seules, « Sur la table » le pose chez toi avec le téléphone. Dans les résultats d’un plancher ou d’un escalier : « Combien ça peut porter ? ». Page « Hypothèses et limites » remise à jour.":["New: in the building 3D, “Earthquake” makes it move, “Column removed” shows whether the beams hold on their own, “On the table” places it in your room with the phone. In the results of a floor or a stair: “How much can it carry?”. “Assumptions and limits” page updated.","新增：在建筑三维视图中，“地震”让建筑晃动，“拆掉的柱”显示梁能否自己承担，“放到桌上”用手机把建筑放到真实空间。在楼盖或楼梯的结果页：“能承受多大荷载？”。“假定与限制”页面已更新。"],
"Eurocode, plancher à grands panneaux : « La preuve » recalcule maintenant aussi les moments de la dalle et des poutres par une seconde méthode.":["Eurocode, two-way floor: “The proof” now also recomputes the slab and beam moments with a second method.","欧洲规范，双向板楼盖：「验证」现在也用第二种方法重新计算板和梁的弯矩。"],
"Eurocode : « Détails cotés » à la fin de chaque calcul (bouts de barres, crochets, recouvrements, pied du poteau, semelle). Cadres ajoutés sous les poutres secondaires, cadres serrés sur tout le recouvrement du poteau, et cadres intérieurs des poteaux comptés dans la nomenclature. Dessins de recouvrement corrigés en anglais et en chinois.":["Eurocode: “Dimensioned details” at the end of each calculation (bar ends, hooks, laps, column foot, footing). Extra links under the secondary beams, closer ties over the whole column lap, and inner column ties counted in the bar schedule. Lap drawings fixed in English and Chinese.","欧洲规范：每个计算页末尾新增「构造详图」（钢筋端部、弯钩、搭接、柱脚、基础）。次梁处增设附加箍筋，柱搭接全长箍筋加密，柱内部箍筋计入钢筋表。英文和中文界面的搭接图已修正。"],
"Eurocode : « Trouve mieux » cherche moins d’acier, moins de CO₂ ou des poutres plus basses, pour un plancher ou pour tout un bâtiment.":["Eurocode: “Find better” looks for less steel, less CO₂ or shallower beams, for one floor or a whole building.","欧洲规范：“找更优方案”可为单个楼面或整栋建筑寻找用钢更少、碳排放更少或梁高更小的方案。"],
"Eurocode, plancher à poutres secondaires : trémies, charges particulières et portées différentes ; le trou de l’escalier est prévu dans les bâtiments. Correction : avec trois parties de dalle par travée, le moment en travée de la poutre principale était compté environ 1 % trop bas.":["Eurocode, floor with secondary beams: openings, special loads and unequal spans; the stair opening is included in buildings. Correction: with three slab parts per span, the span moment of the primary beam was about 1% too low.","欧洲规范次梁楼面：支持洞口、特殊荷载和不等跨；建筑中自动预留楼梯洞口。更正：每跨三块板时，主梁跨中弯矩此前约偏低 1%。"],
"Eurocode, plancher à grands panneaux : trémies (escalier, ascenseur, gaine) et charges particulières. Dans un nouveau bâtiment, le trou de l’escalier est prévu à chaque étage.":["Eurocode, large-panel floor: openings (staircase, lift, duct) and special loads. In a new building, the staircase hole is included on every floor.","欧洲规范大板格楼盖：洞口（楼梯、电梯、管井）和特殊荷载。新建建筑时，每层自动预留楼梯洞口。"],
"Eurocode : poteaux reculés du bord dans un plancher à grands panneaux.":["Eurocode: shifted columns in a two-way slab floor.","欧洲规范：双向板楼盖中的柱移位。"],
"Eurocode : séisme fort (classe DCM), avec poteaux plus forts que les poutres, cadres serrés, murs ductiles, semelles et longrines.":["Eurocode: strong earthquakes (class DCM), with columns stronger than beams, tight links, ductile walls, footings and tie beams.","欧洲规范：强震设计（DCM 级），含强柱弱梁、箍筋加密、延性墙、基础和连系梁。"],
"Bâtiment en Eurocode 2 : murs en béton, noyau d’ascenseur, plans en L, T, U ou avec une cour, étages en retrait. Les semelles filantes sous les murs, les plans et les documents suivent.":["Building in Eurocode 2: concrete walls, lift core, L, T, U or courtyard plans, setback storeys. The strip footings under the walls, the drawings and the documents follow.","欧洲规范 2 的整栋建筑：混凝土墙、电梯井筒、L 形、T 形、U 形或带内院的平面、上部退台。墙下条形基础、图纸和文件同步更新。"],
"Le bâtiment entier en Eurocode 2 : poteaux de chaque niveau, poutres, semelles, vent et séisme, avec la 3D et tous les documents. Les plans AutoCAD des projets Eurocode sortent maintenant.":["The whole building to Eurocode 2: columns of every level, beams, footings, wind and earthquake, with the 3D view and all the documents. AutoCAD drawings of Eurocode projects now work.","整栋建筑可按欧洲规范 2 计算：各层柱、梁、基础、风和地震，含三维和全部文档。欧洲规范项目现在可以导出 AutoCAD 图。"],
"Les autres fondations en Eurocode 2 : semelle filante, semelle sous deux poteaux, radier et pieux. « Dis-lui ton projet » comprend maintenant tous les ouvrages en Eurocode 2, et les radiers, pieux et semelles filantes dans les deux normes.":["Other foundations in Eurocode 2: strip footing, footing under two columns, raft and piles. “Tell it your project” now understands every structure in Eurocode 2, and rafts, piles and strip footings in both codes.","欧洲规范新增其他基础：条形基础、双柱联合基础、筏板和桩基础。“一句话描述项目”现在支持欧洲规范的全部构件，并能识别两种规范下的筏板、桩基和条形基础。"],
"Eurocode 2 : plancher à caissons, avec ses poutres croisées calculées ensemble et ses poutres de rive.":["Eurocode 2: grid floor, with its crossing beams computed together and its edge beams.","Eurocode 2：井字楼盖，交叉梁协同计算，并包括边梁。"],
"Eurocode 2 : plancher à grands panneaux, avec ses poutres dans les deux sens, son poteau et sa semelle.":["Eurocode 2: floor with large two-way panels, with beams both ways, its column and its footing.","Eurocode 2：双向板肋梁楼盖，包括两个方向的梁、柱和基础。"],
"Eurocode 2 : l’escalier et la dalle sur murs ou poutres se calculent maintenant aussi avec l’Eurocode, avec leurs plans, leur 3D et leurs fiches.":["Eurocode 2: the staircase and the slab on walls or beams can now also be designed with the Eurocode, with their drawings, 3D view and sheets.","欧洲规范 2：楼梯和墙或梁支承的板现在也可以按欧洲规范计算，并附图纸、三维视图和计算书。"],
"« Un bâtiment » s’ouvre directement depuis l’accueil, sans passer par un type de plancher. Une carte de calcul mène tout de suite à son projet.":["“A building” opens straight from the home page, without going through a floor type. A calculation card leads straight to its project.","“一栋建筑”可直接从主页打开，无需先选楼盖类型。点击计算卡片即可直接进入项目。"],
"Une page « Vue d’ensemble » ouvre chaque bâtiment : la coupe à l’échelle, l’usage de chaque niveau à changer d’un geste, et les règles d’ensemble des normes chinoises, niveau par niveau. Dans les projets simples, les résultats passent avant les outils.":["An “Overview” page opens each building: the section to scale, the use of each level changed in one tap, and the whole-building rules of the Chinese codes, level by level. In simple projects, results now come before the tools.","每栋建筑以“总览”页开始：按比例绘制的剖面、可一键更改每层用途，以及中国规范整体指标的逐层结果。在单个项目中，结果显示在工具之前。"],
"« Avant et après » garde une version, puis entoure en rouge tout ce qui a changé, avec la différence d’acier et de béton. Et une nouvelle carte calcule les autres fondations : semelle filante, sous deux poteaux, radier et pieux. Le logiciel conseille le bon type.":["“Before and after” keeps a version, then circles in red everything that changed, with the difference in steel and concrete. And a new card designs the other foundations: strip footing, two columns, raft and piles. The software advises the right type.","“前后对比”可保存一个版本，并用红色云线圈出所有变化，同时给出钢筋和混凝土差值。新增卡片计算其他基础：条形基础、双柱联合基础、筏板和桩基，软件会推荐合适的类型。"],
"Un bouton « Voir avec l’autre norme » met les normes chinoises et l’Eurocode côte à côte, et dit pourquoi les chiffres changent. L’Eurocode calcule aussi le vent et le séisme. Et tu peux décalquer un plan : une photo ou un PDF, une distance connue, tu poses les axes.":["A “See with the other code” button puts the Chinese codes and the Eurocode side by side and says why the figures change. The Eurocode side also covers wind and earthquake. And you can trace a plan: a photo or a PDF, one known distance, then you place the grid lines.","“用另一规范对比”按钮把中国规范与欧洲规范并列，并说明差异原因。欧洲规范部分新增风和地震计算。还可以描图：导入照片或 PDF，给出一个已知距离，再放置轴线。"],
"Bâtiments en L, en U, en T ou avec une cour : on touche une case pour l’enlever, une cote pour changer une seule portée, un poteau pour le reculer. Murs en béton et noyau d’ascenseur posés d’un doigt, avec leur calcul, leurs barres et leur plan 平法.":["L, U and T-shaped buildings, or with a courtyard: tap a bay to remove it, a dimension to change one span, a column to set it back. Concrete walls and lift core placed with one finger, with their design, bars and 平法 plan.","支持 L 形、U 形、T 形和带内院的建筑：点一格删除，点尺寸只改一跨，点柱子可内移。一点即可布置剪力墙和电梯井，含计算、配筋和平法图。"],
"Les règles de l’atlas 16G101-1 guident maintenant toutes les barres : ancrages, recouvrements, barres du haut en rive, armatures de peau, symboles d’acier. « Détails cotés », dans chaque calcul, dessine chaque arrêt, chaque crochet et chaque recouvrement avec tes nombres. « La preuve », dans Résultats, recalcule ton projet avec une seconde méthode et refait 28 résultats déjà publiés. Les calculs ne changent pas ; les quantités d’acier augmentent un peu.":["The rules of the 16G101-1 atlas now drive all the bars: anchorages, laps, top bars at the edges, side face bars, steel symbols. “Dimensioned details”, in each calculation, draws every cut-off, hook and lap with your numbers. “The proof”, in Results, recalculates your project with a second method and redoes 28 results already published. The calculations do not change; the steel quantities go up a little.","钢筋构造现全部按 16G101-1 图集：锚固、搭接、板边上部筋、腰筋和钢筋符号。各项计算中的“节点详图”用本项目数值画出每处截断、弯钩和搭接。结果页的“验证”用第二种方法重新计算本项目，并重算 28 个已发表的结果。计算结果不变，用钢量略有增加。"],
"depuis l’axe":["from the axis","自支座中线"],
"classe d’environnement":["exposure class","环境类别"],
"poutre ou poteau":["beam or column","梁、柱"],
"Écartement des barres porteuses":["Spacing of the main bars","受力钢筋间距"],
"Acier minimal de la dalle":["Minimum slab steel","板最小配筋"],
"Ancrage des barres du bas":["Anchorage of the bottom bars","下部钢筋锚固"],
"et jusqu’à l’axe de l’appui":["and up to the support axis","且伸过支座中线"],
"Barres du haut en rive":["Top bars at the edge","边支座上部钢筋"],
"1/3 des barres de travée":["1/3 of the span bars","跨中钢筋的1/3"],
"Ancrage des barres du haut en rive":["Anchorage of the edge top bars","边支座上部钢筋锚固"],
"partie droite":["straight part","平直段"],
"retour":["bend","弯折段"],
"Longueur d’ancrage la, barre de {0}":["Anchorage length la, {0} mm bar","锚固长度 la，直径 {0}"],
"Origine":["Source","依据"],
"Résultat":["Result","结果"],
"Chaque ligne donne la règle, l’article du code et la page de l’atlas 16G101-1 d’où elle vient, puis le calcul avec les nombres de ce projet.":["Each line gives the rule, the code article and the 16G101-1 atlas page it comes from, then the calculation with this project’s numbers.","每行列出规定、所依据的规范条文和 16G101-1 图集页码，再代入本项目数值计算。"],
"règle respectée":["rule met","满足"],
"point à noter":["point to note","需注意"],
"sans signe : information":["no sign: information","无标记：仅供参考"],
"16G101-1 est l’édition 2016 de l’atlas ; l’édition 2022 (22G101-1) l’a remplacée : pour un projet réel, compare avec elle.":["16G101-1 is the 2016 edition of the atlas; the 2022 edition (22G101-1) replaced it: for a real project, compare with it.","16G101-1 为 2016 年版图集，已由 2022 年版 22G101-1 替代；实际工程应与新版核对。"],
"chaque règle, son origine et son calcul":["each rule, its source and its calculation","逐条列出规定、依据和计算"],
"{0} respectées":["{0} met","{0} 条满足"],
"{0} respectées, {1} à noter":["{0} met, {1} to note","{0} 条满足，{1} 条需注意"],
"Espace libre entre barres du bas":["Clear spacing of the bottom bars","下部钢筋净距"],
"Espace libre entre barres du haut":["Clear spacing of the top bars","上部钢筋净距"],
"Acier minimal en bas":["Minimum bottom steel","下部最小配筋"],
"Ancrage des barres du haut au bout":["Anchorage of the top bars at the end","端支座上部钢筋锚固"],
"Barres du bas sur appui intérieur":["Bottom bars at the inner support","中间支座下部钢筋"],
"Longueur des chapeaux, 1er lit":["Length of the top bars, 1st layer","负筋长度，第一排"],
"Longueur des chapeaux, 2e lit":["Length of the top bars, 2nd layer","负筋长度，第二排"],
"Barres de montage du haut":["Top erection bars","上部架立筋"],
"recouvrement avec les chapeaux":["lap with the top bars","与负筋搭接"],
"Section de béton au cisaillement":["Concrete section in shear","受剪截面限制"],
"Taux d’étriers":["Stirrup ratio","配箍率"],
"Espacement maximal des étriers":["Maximum stirrup spacing","箍筋最大间距"],
"Étriers au milieu de la travée":["Stirrups at mid-span","跨中箍筋"],
"au milieu, V est plus petit : s ≤ {0} mm":["at mid-span V is smaller: s ≤ {0} mm","跨中剪力较小：s ≤ {0} mm"],
"Diamètre des étriers":["Stirrup diameter","箍筋直径"],
"Premier étrier":["First stirrup","第一道箍筋"],
"à 50 mm du nu de l’appui":["50 mm from the face of the support","距支座边 50 mm"],
"Crochets des étriers":["Stirrup hooks","箍筋弯钩"],
"retour droit":["straight tail","平直段长度"],
"pas nécessaires":["not needed","不需要"],
"à prévoir":["to be added","应设置"],
"Recouvrement, barre de {0}":["Lap, {0} mm bar","搭接长度，直径 {0}"],
"pour":["for","对应"],
"bouts":["ends","末端平直段"],
"Ancrage au poteau de rive":["Anchorage in the end column","端柱内锚固"],
"atlas":["atlas","图集"],
"barres non comptées en traction sur appui":["bars not counted in tension at the support","支座处不利用其抗拉强度"],
"Pour suivre l’atlas à la lettre, prolonge-les de {0} mm.":["To follow the atlas to the letter, extend them by {0} mm.","如严格按图集，应再伸长 {0} mm。"],
"par face":["per face","每侧"],
"espacement":["spacing","间距"],
"Ancrage des armatures de peau":["Anchorage of the side face bars","腰筋锚固"],
"constructives":["constructive","构造"],
"Épingles des armatures de peau":["Ties of the side face bars","腰筋拉筋"],
"espacement double de celui des étriers":["twice the stirrup spacing","间距为箍筋间距的两倍"],
"Jonction des barres de {0}":["Splice of the {0} mm bars","直径 {0} 钢筋连接"],
"barre tendue de plus de 25 mm : pas de recouvrement":["tension bar above 25 mm: no lap","受拉钢筋直径大于 25 mm：不宜搭接"],
"manchon":["coupler","机械连接"],
"Acier minimal du poteau":["Minimum column steel","柱最小配筋"],
"Acier maximal du poteau":["Maximum column steel","柱最大配筋"],
"Diamètre et nombre de barres":["Diameter and number of bars","纵筋直径和根数"],
"d ≥ 12 mm, une barre au moins à chaque angle":["d ≥ 12 mm, at least one bar in each corner","d ≥ 12 mm，每角至少一根"],
"Écartement des barres":["Bar spacing","纵筋间距"],
"espace libre":["clear spacing","净距"],
"Diamètre des cadres":["Tie diameter","箍筋直径"],
"Espacement des cadres":["Tie spacing","箍筋间距"],
"Cadres intérieurs":["Inner ties","复合箍筋"],
"{0} barres par face":["{0} bars per face","每侧 {0} 根"],
"nécessaires si":["needed if","需设置条件"],
"et plus de 3 barres":["and more than 3 bars","且多于 3 根"],
"ou plus de 4 barres":["or more than 4 bars","或多于 4 根"],
"de montage, filantes":["hanger bars, continuous","架立筋，通长"],
"armatures de peau, {0} par face":["side face bars, {0} per face","腰筋，每侧 {0} 根"],
"épingles posées":["ties provided","已设拉筋"],
"Recouvrement des barres du poteau":["Lap of the column bars","柱纵筋搭接"],
"des barres au plus dans une même section":["of the bars at most in one section","同一截面接头率上限"],
"cadres dans cette zone":["ties in this zone","该区段箍筋"],
"Zone des cadres serrés":["Zone of close ties","箍筋加密区"],
"seulement si le projet est parasismique":["only for a seismic design","仅用于抗震设计"],
"pied du premier niveau":["foot of the first storey","底层柱根"],
"ailleurs":["elsewhere","其他部位"],
"Répartition sous les chapeaux":["Distribution under the top bars","负筋分布筋"],
"Armatures de peau : {0}":["Side face bars: {0}","腰筋：{0}"],
"épingles des armatures de peau":["ties of the side face bars","腰筋拉筋"],
"Épingles":["Ties","拉筋"],
"barres principales":["main bars","受力纵筋"],
"barres de la dalle":["slab bars","板钢筋"],
"étriers et cadres":["stirrups and ties","箍筋"],
"barres de la semelle et attentes":["footing bars and dowels","基础底筋和插筋"],
"« G4Φ10 » : armatures de peau, deux par face (16G101-1 p. 29).":["“G4Φ10”: side face bars, two per face (16G101-1 p. 29).","“G4Φ10”：构造腰筋，每侧两根（16G101-1 第29页）。"],
"Symboles d’acier":["Steel symbols","钢筋符号"],
"Longueur des chapeaux comptée depuis l’axe de l’appui (16G101-1 p. 41-43) ; depuis le nu, retirer {0} mm. À comparer avec 22G101-1 avant d’exécuter.":["Length of the top bars measured from the support axis (16G101-1 p. 41-43); from the face, subtract {0} mm. Compare with 22G101-1 before building.","负筋长度自支座中线算起（16G101-1 第 41-43 页）；自支座边算起时减去 {0} mm。施工前应与 22G101-1 核对。"],
"Enrobage sous la semelle":["Cover under the footing","基础底面保护层"],
"au moins 40 mm sur béton de propreté":["at least 40 mm on blinding concrete","有垫层时不小于 40 mm"],
"Acier minimal de la semelle":["Minimum footing steel","基础最小配筋"],
"Diamètre et écartement":["Diameter and spacing","直径和间距"],
"une barre sur deux à":["every other bar at","隔一根取"],
"toutes les barres sur le côté entier":["all the bars over the full side","全部钢筋通长"],
"Longueur dans la semelle":["Length in the footing","基础内长度"],
"la hauteur suffit : barre droite":["the depth is enough: straight bar","高度足够：直锚"],
"Recouvrement avec le poteau":["Lap with the column","与柱纵筋搭接"],
"au moins 2 cadres":["at least 2 ties","不少于 2 道箍筋"],
"Lire un texte 平法":["Read a 平法 text","读取平法标注"],
"recopier les annotations d’un plan":["copy the notes of a drawing","抄录图纸标注"],
"Modifie le texte, ou recopie celui d’un plan. Φ, ⏀ ou « fi » sont acceptés. Le logiciel montre ce qui change avant de l’appliquer, puis il vérifie tout.":["Edit the text, or copy the one from a drawing. Φ, ⏀ or “phi” are accepted. The software shows what changes before applying it, then checks everything.","可修改文字，或抄录图纸标注。Φ、⏀ 或 “phi” 均可。软件先列出变化，应用后再全部验算。"],
"Lire":["Read","读取"],
"Revenir au texte du plancher":["Back to the floor’s own text","恢复本楼盖标注"],
"Lits {0} : le logiciel range lui-même les barres, sur un seul lit quand la largeur suffit.":["Layers {0}: the software arranges the bars itself, in one layer when the width is enough.","分排 {0}：软件自行排布，宽度足够时放一排。"],
"Ce qui change":["What changes","变化内容"],
"Avant":["Before","修改前"],
"Après":["After","修改后"],
"Corrige les lignes marquées, puis lis de nouveau.":["Correct the marked lines, then read again.","请改正标出的行，然后重新读取。"],
"Appliquer au plancher":["Apply to the floor","应用到楼盖"],
"Rien ne change : le texte décrit déjà ce plancher.":["Nothing changes: the text already describes this floor.","无变化：文字与本楼盖一致。"],
"Texte 平法 appliqué : {0} changement(s).":["平法 text applied: {0} change(s).","已应用平法标注：{0} 处变化。"],
"{0} : le nombre par lit ne donne pas le total, ou il y a plus de deux lits.":["{0}: the bars per layer do not add up to the total, or there are more than two layers.","{0}：各排根数与总数不符，或多于两排。"],
"« {0} » : barres non comprises. Écris par exemple 3Φ22, 2Φ25+2Φ22 ou 6Φ25 4/2.":["“{0}”: bars not understood. Write for example 3Φ22, 2Φ25+2Φ22 or 6Φ25 4/2.","“{0}”：无法识别。可写为例如 3Φ22、2Φ25+2Φ22 或 6Φ25 4/2。"],
"Section b×h absente ou non comprise.":["Section b×h missing or not understood.","缺少截面 b×h 或无法识别。"],
"Épaisseur h= absente : celle du projet est gardée.":["Thickness h= missing: the project’s value is kept.","缺少板厚 h=：保留项目原值。"],
"Barres de dalle non comprises. Écris par exemple Φ10@150.":["Slab bars not understood. Write for example Φ10@150.","板钢筋无法识别。可写为例如 Φ10@150。"],
"« {0} » : ligne non comprise, ignorée.":["“{0}”: line not understood, ignored.","“{0}”：无法识别，已忽略。"],
"« {0} » : il manque d’abord le nom d’un élément (KL1, L1, KZ1, LB1).":["“{0}”: the name of a member must come first (KL1, L1, KZ1, LB1).","“{0}”：前面缺少构件编号（KL1、L1、KZ1、LB1）。"],
"{0} : {1} travées, le logiciel accepte de {2} à {3}.":["{0}: {1} spans, the software accepts {2} to {3}.","{0}：{1} 跨，软件允许 {2} 至 {3} 跨。"],
"Étriers à {0} brins : le Modèle 1 calcule avec 2 brins.":["{0}-leg stirrups: Model 1 calculates with 2 legs.","{0} 肢箍：模型1按双肢箍计算。"],
"Poteau rectangulaire : le Modèle 1 prend un poteau carré avec le plus grand côté.":["Rectangular column: Model 1 uses a square column with the larger side.","矩形柱：模型1按较大边取方柱。"],
"Barres entre parenthèses : barres de montage, posées comme barres continues du haut.":["Bars in brackets: erection bars, placed as continuous top bars.","括号内为架立筋，按上部通长筋布置。"],
"Barres G : le Modèle 1 pose des armatures de peau de diamètre 12.":["G bars: Model 1 places 12 mm side face bars.","G 腰筋：模型1采用直径 12。"],
"Travée {0} : il n’y a que {1} travées.":["Span {0}: there are only {1} spans.","第 {0} 跨：仅有 {1} 跨。"],
"Étriers propres à une travée : le Modèle 1 les règle par appui, ligne laissée de côté.":["Stirrups of one span: Model 1 sets them by support, line set aside.","单跨箍筋：模型1按支座设置，此行不采用。"],
"Appui {0} : le dernier est {1}.":["Support {0}: the last one is {1}.","支座 {0}：最后一个为 {1}。"],
"Barres du haut sur un appui de rive de KL : le Modèle 1 y prolonge les barres continues, ligne laissée de côté.":["Top bars at an end support of a KL: Model 1 extends the continuous bars there, line set aside.","KL 端支座上部钢筋：模型1用通长筋，此行不采用。"],
"Barres continues du haut d’une L : le Modèle 1 pose 2Φ12.":["Continuous top bars of an L: Model 1 places 2Φ12.","L 梁上部通长筋：模型1采用 2Φ12。"],
"Barres de suspension sur une L : seulement sur les KL dans le Modèle 1.":["Hanger bars on an L: only on the KL in Model 1.","L 梁吊筋：模型1仅用于 KL。"],
"Poteau : l’espacement de la zone courante est retenu.":["Column: the spacing of the ordinary zone is kept.","柱：采用非加密区间距。"],
"Section de dalle {0} inconnue ici.":["Slab section {0} unknown here.","此处无板截面 {0}。"],
"Niveau ({0}) lu : le dessus est décalé de cette hauteur, en m. Le Modèle 1 garde tout au même niveau.":["Level ({0}) read: the top is offset by this height, in m. Model 1 keeps everything at the same level.","已读标高高差（{0}），单位 m。模型1按同一标高处理。"],
"(-{0}) lu : {0} barres du bas s’arrêtent en travée, à 0,1 ln du nu. Le Modèle 1 les mène jusqu’à l’appui, ce qui est plus sûr.":["(-{0}) read: {0} bottom bars stop in the span, 0.1 ln from the face. Model 1 carries them to the support, which is safer.","已读 (-{0})：{0} 根下部钢筋在距支座边 0.1 ln 处截断。模型1伸入支座，偏安全。"],
"Gousset {0} lu. Le Modèle 1 calcule sans gousset, ce qui est plus sûr.":["Haunch {0} read. Model 1 calculates without the haunch, which is safer.","已读加腋 {0}。模型1不计加腋，偏安全。"],
"{0} lu : cet élément n’existe pas dans le Modèle 1, ses lignes sont laissées de côté.":["{0} read: this member does not exist in Model 1, its lines are set aside.","已读 {0}：模型1无此构件，相关行不采用。"],
"WB est une dalle de toiture : lue comme une LB, avec les charges du projet.":["WB is a roof slab: read as an LB, with the project’s loads.","WB 为屋面板：按 LB 读取，采用项目荷载。"],
"Barres en X {0} : dans le Modèle 1, c’est la répartition, posée en Φ8@200.":["X bars {0}: in Model 1 these are the distribution bars, placed as Φ8@200.","X 向钢筋 {0}：模型1中为分布筋，采用 Φ8@200。"],
"T : barres continues du haut lues. Le Modèle 1 les pose en chapeaux sur chaque appui.":["T: continuous top bars read. Model 1 places them as top bars over each support.","已读 T 上部贯通筋。模型1按各支座负筋布置。"]
});
init16();
