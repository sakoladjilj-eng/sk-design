/* ================= la hauteur de chaque étage : une valeur par étage, la coupe à côté =================
   b.T.hs : hauteurs en m, du bas vers le haut ; l'étage j est sous le plancher j ; 0 : la hauteur courante, celle du plancher.
   T.H1 est l'ancien réglage du seul rez-de-chaussée : il est lu, puis rangé dans hs au premier changement. */
const HS42={a:2.2,b:9,px:46},hs2=v=>Math.round(v*100)/100,hsB=v=>Math.max(HS42.a,Math.min(HS42.b,hs2(v)));
/* hauteur de l'étage sous le plancher j, en mm ; H : celle du plancher */
const htN=(T,j,H)=>{const v=Array.isArray(T.hs)?+T.hs[j]||0:0;return v>0?Math.round(v*1000):j===0&&+T.H1>0?Math.round(+T.H1*1000):H;};
/* la hauteur propre de chaque étage, 0 s'il suit les autres */
const hsLire=(T,n)=>[...Array(n).keys()].map(j=>Array.isArray(T.hs)&&+T.hs[j]>0?+T.hs[j]:j===0&&+T.H1>0?+T.H1:0);
/* range les hauteurs : une valeur égale à la hauteur courante ne se garde pas */
function hsMet(T,L,H){const a=L.map(v=>+v>0?hsB(+v):0).map(v=>Math.abs(v-H)<.005?0:v);if(a.some(v=>v>0))T.hs=a;else delete T.hs;if(+T.H1>0)T.H1=0;return T;}
/* des niveaux en plus ou en moins : le rez-de-chaussée et le dernier étage gardent leur hauteur */
function hsSuit(L,n,toit){const a=L.slice();while(a.length>n)a.splice(toit&&a.length>2?a.length-2:a.length-1,1);while(a.length<n)a.splice(toit&&a.length>1?a.length-1:a.length,0,0);return a;}
function hsSync(b){if(!b.T||!Array.isArray(b.T.hs))return;const P=partsT(b);if(!P||P.N.length===b.T.hs.length)return;b.T=hsMet(Object.assign({},b.T),hsSuit(b.T.hs,P.N.length,P.toit),+partI(bCour(b)).H);escNiv(b);}
/* hauteurs des étages en mm, sans calculer le bâtiment */
const hsDe=b=>{const P=partsT(b),T=b.T||{};return P?P.N.map((x,j)=>htN(T,j,x[1].H)):[];};
/* ---------- chaque plancher est calculé avec la hauteur de son étage ---------- */
/* les moments dans les poteaux en dépendent, et un peu les barres d'une dalle sans poutres ; l'épaisseur et les barres du plancher ne changent pas */
const HTV=new WeakMap();
function htVar(p,v,h,he,fx){const k=[h,Math.round(he*10),fx.toFixed(5)].join('|');let M=HTV.get(v);if(!M)HTV.set(v,M=new Map());if(M.has(k))return M.get(k);let w=null;
  if(v.plat){const z=mod11(donnees11(p),p.mod),D=v.D,I=Object.assign({},z.I||{},{H:he/1000,h:D.h,hp:D.hp,bh:D.bh}),P=Object.fromEntries(v.R.lines.filter(l=>l.o&&l.o.prop&&l.o.prop!=='—').map(l=>[l.k,l.o.prop]));I.man=Object.assign({},I.man||{},{h:1,hp:1,bh:1});w=etgP(p,{I,pose:P});
    if(w){const d=c=>c.el+'|'+c.lab(),S=new Set(v.R.checks.filter(c=>!c.ok).map(d)),K=w.R.checks.filter(c=>!c.ok&&!S.has(d(c)));w.hI=I;w.hko=K[0]||null;if(Math.abs(fx-1)>1e-9)w.cols.forEach(c=>{c.mx=c.mx.map(m=>m*fx);c.my=c.my.map(m=>m*fx);});}}
  else w=v.m===1||v.m===2?etgDe(p,h):Object.assign({},v);
  if(w){w.H=h;w.hv=1;}M.set(k,w);return w;}
function htNiv(T,P){const n=P.N.length,H=P.N.map((x,j)=>htN(T,j,x[1].H));if(P.N.every((x,j)=>Math.abs(H[j]-x[1].H)<.5))return;
  P.N.forEach((x,j)=>{const[p,v]=x;let a=1,b=1,he=H[j];
    /* sans poutres : le nœud partage son moment entre le poteau du dessous et celui du dessus, selon leur raideur */
    if(v.plat){const u=1/H[j],d=j<n-1?1/H[j+1]:u;a=2*u/(u+d);b=j?2*u/(1/H[j-1]+u):1;he=2/(u+d);if(Math.abs(he-v.H)<.5&&Math.abs(Math.max(a,b)-1)<1e-9&&Math.abs(H[j]-v.H)<.5)return;}else if(Math.abs(H[j]-v.H)<.5)return;
    const w=htVar(p,v,H[j],he,v.plat?Math.max(a,b):1);if(w)P.N[j]=[p,w];});}
/* dalle sans poutres : les mêmes barres servent à tous les étages, les plus fortes de toutes. Rend 1 si quelque chose a changé */
function htPose(p,W){const X=W.E.filter((x,j)=>W.P.N[j][0]===p&&x.hI),b0=etgDe(p);if(!X.length||!b0)return 0;const M=new Map(),pr=R=>R.lines.forEach(l=>{if(l.o&&l.o.prop&&l.o.prop!=='—'){const a=M.get(l.k);if(!a||l.o.Apr>a.Apr)M.set(l.k,l.o);}});pr(b0.R);
  for(const x of X)pr((p.mod===16?calcul16:calcul15)(Object.assign({},XD[p.mod].DEF,x.hI),{}));const P=Object.fromEntries([...M].map(([k,o])=>[k,o.prop])),z=mod11(donnees11(p),p.mod).pose||{};if(eg10(P,z))return 0;poseMaj(p,P);p.hb=h11(JSON.stringify(P));return 1;}
/* la ligne des vérifications du bâtiment : seulement quand des dalles sans poutres ont des étages différents */
function htChk(W,add){const L=W.E.map((x,j)=>[x,j]).filter(([x])=>x.hI);if(!L.length)return;const k=L.find(([x])=>x.hko),c=k&&k[0].hko;add('dal',()=>t('Dalle avec la hauteur de chaque étage'),!k,c?`${t('niveau {0}',k[1]+1)} · ${c.lab()} ${c.val}`:'✓','Des barres plus fortes dans la dalle, ou une dalle plus épaisse.',k?2:0);}
/* après un changement de hauteur : d'abord les barres du calcul, puis les plus fortes si un étage en demande plus */
function platHs(b){const L=bFl(b).filter(p=>platM(p.mod));if(!L.length)return;prjGarde();const l0=BLOT;BLOT=1;let ch=0;try{for(const p of L)if(p.hb){if(p.hb===h11(JSON.stringify(mod11(donnees11(p),p.mod).pose||{}))){poseMaj(p,{});ch=1;}delete p.hb;}const W=tour(b);if(W)for(const p of L)if(W.E.some((x,j)=>x.hko&&W.P.N[j][0]===p))ch=htPose(p,W)||ch;}finally{BLOT=l0;}if(ch){const o=donnees11Lue(prjCur());if(o)prjApply(o);}}
/* ---------- un escalier par hauteur d'étage : mêmes réglages, le nombre de marches suit ---------- */
function escNiv(b){const E=batParts(b.id).filter(p=>p.rl==='esc'&&(p.mod===4||p.mod===12));if(!E.length)return;const H=hsDe(b).slice(0,-1).map(h=>Math.round(h));if(!H.length)return;
  const p0=E[0],J0=partI(p0),nv=+J0.nv===1?1:2,r0=J0.H/nv/J0.nc,C=new Map();H.forEach(h=>C.set(h,(C.get(h)||0)+1));const G=[...C].sort((x,y)=>y[1]-x[1]||(x[0]===J0.H?-1:y[0]===J0.H?1:x[0]-y[0])),av=E.slice(1),
    met=(p,h)=>{if(Math.round(partI(p).H)!==h)partMaj(p,{H:h,nc:Math.max(3,Math.min(24,Math.round(h/nv/r0)))});},nm=h=>nom11(`${t('Escalier')} · ${f(h/1000,2)} m`);
  G.forEach(([h,k],i)=>{let p=p0;if(i){const q=av.findIndex(x=>Math.round(partI(x).H)===h);p=q>=0?av.splice(q,1)[0]:null;if(!p){p=batPart(b,p0.mod,nm(h),Object.assign({},partI(p0),{H:h,nc:Math.max(3,Math.min(24,Math.round(h/nv/r0)))}),{},{rl:'esc'});}}else met(p,h);if(k>1)p.nb=k;else delete p.nb;});
  if(av.length){if(av.some(p=>p.id===PRJ.cur)){PRJ.cur=p0.id;const o=donnees11Lue(p0);if(o)prjApply(o);}PRJ.list=PRJ.list.filter(z=>!av.includes(z));for(const p of av)try{localStorage.removeItem(PPRE+p.id);}catch(e){}}}
/* ---------- changer une hauteur ---------- */
/* L : hauteurs propres en m, du bas vers le haut, 0 pour suivre les autres */
function hsPose(b,L){b.T=hsMet(Object.assign({},b.T||{}),L,+partI(bCour(b)).H);escNiv(b);if(platB(b))platHs(b);}
function hsPut(M){const b=batCur();if(!b||!b.T)return;prjGarde();const n=bNiv(b),L=hsLire(bT(b),n);if(!M)L.fill(0);else M.forEach((v,j)=>{if(j<n)L[j]=v>0?v:0;});hsPose(b,L);b.maj=Date.now();prjSave();homeRender();}
/* ---------- le nom d'un étage ---------- */
const etO=j=>LANG==='en'?`${j}${j%10===1&&j%100!==11?'st':j%10===2&&j%100!==12?'nd':j%10===3&&j%100!==13?'rd':'th'}`:LANG==='zh'?`${j+1} 层`:j===1?'1er':j+'e',etN=j=>LANG==='zh'?etO(j):j?`${etO(j)} ${LANG==='en'?'floor':'étage'}`:t('Rez-de-chaussée'),etC=j=>j||LANG==='zh'?etO(j):t('RdC');
/* ---------- la coupe avec une valeur par étage ----------
   o : n, H (m), hs (m), X (axes, mm), h(j), c(j), p(j), d(j) en mm, pl(j) sans poutres ; form : dans la fenêtre de création */
const hsCtl=(j,v,on,H)=>`<span class="hc42${on?' on':''}" data-hsz="${j}"><span class="st12"><button type="button" data-hsb="${j}|-1" aria-label="${esc(t('Moins haut'))} : ${esc(etN(j))}"${v<=HS42.a+1e-9?' disabled':''}>−</button><input type="number" inputmode="decimal" data-hsi="${j}" value="${hs2(v)}" step=".1" min="${HS42.a}" max="${HS42.b}" aria-label="${esc(t('Hauteur'))}, ${esc(etN(j))} (m)"><button type="button" data-hsb="${j}|1" aria-label="${esc(t('Plus haut'))} : ${esc(etN(j))}"${v>=HS42.b-1e-9?' disabled':''}>+</button></span><small>m</small><button type="button" class="hr42" data-hsb="${j}|0" title="${esc(t('Comme les autres étages : {0} m',f(H,2)))}" aria-label="${esc(t('Comme les autres étages : {0} m',f(H,2)))}">↺</button></span>`;
function ht42(o){const{n,X,H}=o,Lt=X[X.length-1]||1,h=[...Array(n).keys()].map(o.h),k=HS42.px/Math.min(...h),z=[];h.reduce((a,v,j)=>z[j]=a+v,0);
  const lig=j=>{const on=o.hs[j]>0,c=o.c(j),hp=o.p(j),e=c*.5,lb=h[j]-hp,W=Lt+2*e;
    return`<div class="hl42${on?' on':''}${j===o.sel?' se':''}" data-hsl="${j}" style="height:${(h[j]*k).toFixed(1)}px"><button type="button" class="hn42"${o.form?' tabindex="-1"':` data-bn="${j}"`}><b><span>${esc(etN(j))}</span><span>${esc(etC(j))}</span></b><small data-hsf="${hp}" data-hsp="${o.pl(j)?1:0}">${htLb(lb,o.pl(j))}</small></button><i class="hz42">+${f(z[j]/1000,2)}</i>
      <div class="hd42"><svg viewBox="${-e} 0 ${W} 1000" preserveAspectRatio="none" aria-hidden="true">${X.map(x=>`<rect class="p" x="${(x-c/2).toFixed(0)}" y="0" width="${c}" height="1000"/>`).join('')}</svg><u style="height:${Math.max(3,hp*k).toFixed(1)}px"></u><s style="height:${Math.max(2.5,o.d(j)*k).toFixed(1)}px"></s>${j?'':`<svg class="hh42" viewBox="0 0 60 175" style="height:${(1750*k).toFixed(1)}px;width:${(600*k).toFixed(1)}px" aria-hidden="true"><circle cx="30" cy="15" r="14"/><path d="M14 34h32q8 0 8 9v54h-8V52h-3v121H32v-66h-4v66H17V52h-3v45H6V43q0-9 8-9z"/></svg>`}</div>${hsCtl(j,h[j]/1000,on,H)}</div>`;};
  return`<div class="ht42${o.form?' fo':''}" data-hsk="${k}" data-hsh="${H}"><div class="hb42">${[...h.keys()].reverse().map(lig).join('')}<div class="hg42"><i class="hz42">±0,00</i></div></div>
    <p class="hf42"><span>${t('Hauteur totale')} : <b data-hst>${f(z[n-1]/1000,2)} m</b></span><button type="button" data-hsb="x"${o.hs.some(v=>v>0)?'':' hidden'}>${t('Tous à {0} m',f(H,2))}</button></p></div>`;}
/* la hauteur libre, sous les poutres ou sous la dalle */
const htLb=(v,pl)=>`<em${v<2100?' class="ko"':''}>${f(v/1000,2)} m</em> ${t(pl?'sous la dalle':'sous les poutres')}`;
const ht42B=(b,W,sel)=>ht42({sel,n:W.n,H:+partI(bCour(b)).H,hs:hsLire(bT(b),W.n),X:W.X,h:j=>W.Hs[j],c:j=>W.c[j],p:j=>Math.max(W.E[j].hx,W.E[j].hy),d:j=>W.E[j].hd,pl:j=>!!W.E[j].plat});
/* dans la fenêtre de création : rien n'est encore calculé, les dimensions sont celles de départ */
function ht42N(o){const n=o.nb,H=+o.H||3,hs=hsSuit(Array.isArray(o.hs)?o.hs:[],n,n>1),X=[...Array(Math.round(+o.nx||4)+1).keys()].map(i=>i*(+o.Lx||6)*1000),pl=platM(o.mod),hp=pl?Math.max(180,(+o.Lx||6)*33):Math.max(350,c50((+o.Lx||6)*1000/12));o.hs=hs;return ht42({n,H,hs,X,h:j=>(hs[j]>0?hs[j]:H)*1000,c:()=>400,p:()=>hp,d:()=>pl?hp:120,pl:()=>pl,form:1});}
const htTxt=()=>t(DIT20.ht),htDon=(b,W)=>`<h4 class="hi42">${t('Hauteur de chaque étage')}</h4><p class="mut stx">${htTxt()}</p>${ht42B(b,W)}`,
  htFi=(b,W,j)=>{const H=+partI(bCour(b)).H;return`<div class="m2f hf20"><span>${t('Hauteur sous ce plancher')} · ${esc(etN(j))}</span>${hsCtl(j,W.Hs[j]/1000,hsLire(bT(b),W.n)[j]>0,H)}</div>`;},
  htNq=o=>`<div class="nq42" id="nq42"><label class="ck13"><input type="checkbox" data-nq="hv"${o.hv?' checked':''}> <span>${t('Hauteurs différentes selon l’étage')}</span></label>${o.hv?`<p class="mut stx">${htTxt()}</p>${ht42N(o)}`:''}</div>`;
/* les hauteurs d'un lien ou d'un fichier : chaque valeur est contrôlée */
function hsLit(o,r){if(Array.isArray(o.hs)&&o.hs.length<=30){const a=o.hs.map(v=>typeof v==='number'&&v>=HS42.a&&v<=HS42.b?hs2(v):0);if(a.some(v=>v>0))r.hs=a;}}
document.addEventListener('change',e=>{const i=e.target.closest&&e.target.closest('#npd [data-nq]'),k=i&&i.dataset.nq;if(!i||!['hv','H','nx','Lx'].includes(k))return;const o=nqLire(),z=$('#nq42');if(!z||k!=='hv'&&!o.hv)return;z.outerHTML=htNq(o);if(k==='hv'){const q=document.querySelector('[data-nq="hv"]');if(q)q.focus({preventScroll:true});}});
/* ---------- les gestes : le dessin suit tout de suite, le calcul se fait quand on s'arrête ---------- */
const HSA={M:new Map(),t:0,f:null};
function hsVif(z){const B=z.closest('.ht42');if(!B)return;const k=+B.dataset.hsk,R=[...B.querySelectorAll('[data-hsl]')].reverse();let s=0;for(const r of R){const i=r.querySelector('[data-hsi]'),v=Math.max(.5,+String(i.value).replace(',','.')||0)*1000,g=r.querySelector('[data-hsf]');s+=v;r.style.height=Math.max(34,v*k).toFixed(1)+'px';r.querySelector('.hz42').textContent='+'+f(s/1000,2);g.innerHTML=htLb(v-g.dataset.hsf,+g.dataset.hsp);}B.querySelector('[data-hst]').textContent=f(s/1000,2)+' m';const x=B.querySelector('[data-hsb="x"]');if(x)x.hidden=!B.querySelector('.hl42.on');}
function hsGeste(el,j,v,own,foc){const c=el.closest('[data-hsz]'),fo=el.closest('#npd'),B=c.closest('.ht42'),l=c.closest('.hl42'),i=c.querySelector('[data-hsi]'),b=fo?null:batCur(),H=fo?+((NP.o||{}).H)||3:+partI(bCour(b)).H;if(!own)v=H;v=hsB(v);const on=own&&Math.abs(v-H)>.004;i.value=v;for(const q of[c,l])if(q)q.classList.toggle('on',on);c.querySelectorAll('.st12 button').forEach((q,x)=>{q.disabled=x?v>=HS42.b-1e-9:v<=HS42.a+1e-9;});if(B)hsVif(c);
  if(fo){const o=NP.o;o.hs=o.hs||[];o.hs[j]=on?v:0;return;}HSA.M.set(j,on?v:0);HSA.f=foc;clearTimeout(HSA.t);HSA.t=setTimeout(hsFin,foc&&foc.includes('hsi')?30:520);}
function hsFin(){clearTimeout(HSA.t);if(!HSA.M.size)return;const M=new Map(HSA.M),q=HSA.f;HSA.M.clear();if(HOMEV!=='bat')return;hsPut(M);const e=q&&document.querySelector(q);if(e){(e.disabled?e.closest('[data-hsz]').querySelector('button:not(:disabled)'):e).focus({preventScroll:true});}}
document.addEventListener('click',e=>{const q=e.target.closest&&e.target.closest('[data-hsb]');if(!q)return;e.preventDefault();e.stopPropagation();const k=q.dataset.hsb;
  if(k==='x'){const B=q.closest('.ht42');if(q.closest('#npd')){NP.o.hs=[];B.querySelectorAll('[data-hsi]').forEach(i=>hsGeste(i,+i.dataset.hsi,0,false));return;}HSA.M.clear();clearTimeout(HSA.t);hsPut(null);return;}
  const[j,d]=k.split('|').map(Number),i=q.closest('[data-hsz]').querySelector('[data-hsi]'),v=+String(i.value).replace(',','.')||3;hsGeste(q,j,d?Math.round((v+d*.1)*100)/100:0,!!d,`[data-hsb="${d?k:j+'|1'}"]`);},true);
document.addEventListener('change',e=>{const i=e.target.closest&&e.target.closest('[data-hsi]');if(!i)return;e.stopPropagation();const v=+String(i.value).replace(',','.');hsGeste(i,+i.dataset.hsi,v,v>0,`[data-hsi="${i.dataset.hsi}"]`);},true);
document.addEventListener('keydown',e=>{const i=e.target.closest&&e.target.closest('[data-hsi]');if(!i)return;if(e.key==='Enter'){e.preventDefault();e.stopPropagation();i.blur();}},true);
