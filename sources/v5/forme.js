/* ================= forme du plancher (Modèle 2) : cases enlevées, portées changées une par une, poteaux reculés ================= */
const FO17={k:null};
/* formes toutes faites : cases à enlever ; null si la trame est trop petite */
const FO17F={rect:['Rectangle',()=>[]],
  L:['En L',(x,y)=>x<2||y<2?null:fo17R(Math.ceil(x/2),x,Math.ceil(y/2),y)],
  U:['En U',(x,y)=>x<3||y<2?null:fo17R(Math.floor((x-1)/2)||1,x-(Math.floor((x-1)/2)||1),Math.ceil(y/2),y)],
  T:['En T',(x,y)=>x<3||y<2?null:[...fo17R(0,Math.floor((x-1)/2)||1,0,Math.floor(y/2)),...fo17R(x-(Math.floor((x-1)/2)||1),x,0,Math.floor(y/2))]],
  O:['Avec une cour',(x,y)=>x<3||y<3?null:fo17R(Math.floor((x-1)/2)||1,x-(Math.floor((x-1)/2)||1),Math.floor((y-1)/2)||1,y-(Math.floor((y-1)/2)||1))]};
function fo17R(a,b,c,d){const o=[];for(let j=c;j<d;j++)for(let i=a;i<b;i++)o.push([i,j]);return o;}
const fo17S=L=>L.map(c=>c.join('_')).sort().join();
function fo17Set(fn){m2Push();fn(M2.I);const I=M2.I;if(I.vid&&!I.vid.length)delete I.vid;if(I.dec&&!I.dec.length)delete I.dec;M2.pick=null;m2Calc();m2Render();m2Save();}
/* morceaux de plancher qui ne se touchent pas */
function fo17Iles(D){const vu={};let n=0;for(let j=0;j<D.ny;j++)for(let i=0;i<D.nx;i++){if(!m2Has(D,i,j)||vu[i+'_'+j])continue;n++;const P=[[i,j]];while(P.length){const[a,b]=P.pop();if(!m2Has(D,a,b)||vu[a+'_'+b])continue;vu[a+'_'+b]=1;P.push([a+1,b],[a-1,b],[a,b+1],[a,b-1]);}}return n;}
const fo17Nom=D=>{const s=fo17S((M2.I.vid||[]).filter(c=>c[0]<D.nx&&c[1]<D.ny));if(!D.vd)return t('Rectangle');for(const k in FO17F){const v=FO17F[k][1](D.nx,D.ny);if(v&&fo17S(v)===s)return t(FO17F[k][0]);}return t('{0} cases enlevées',D.nv);};
/* petit plan : une case se touche, un poteau se touche, une cote se touche */
function fo17Plan(){const D=M2.R.D,W=340,ml=44,mr=16,mt=26,mb=16,X0=D.X[D.nx],Y0=D.Y[D.ny],s=Math.min((W-ml-mr)/X0,250/Y0),H=Y0*s+mt+mb,ox=ml+(W-ml-mr-X0*s)/2,X=x=>ox+x*s,Y=y=>mt+(Y0-y)*s,at=(k,l)=>`data-fo17="${k}" role="button" tabindex="0" aria-label="${esc(l)}"`;let o='';
  for(let j=0;j<D.ny;j++)for(let i=0;i<D.nx;i++){const on=m2Has(D,i,j),w=D.lx[i]*s,h=D.ly[j]*s,cx=X(D.X[i])+w/2,cy=Y(D.Y[j])-h/2;o+=`<g class="fc${on?'':' v'}" ${at(`c:${i}:${j}`,`${m2PanNom(i,j)} · ${t(on?'Enlever cette case':'Remettre cette case')}`)}><rect x="${X(D.X[i])+1.5}" y="${Y(D.Y[j+1])+1.5}" width="${w-3}" height="${h-3}" rx="3"/><path d="M${cx-5},${cy}h10${on?'':`M${cx},${cy-5}v10`}"/></g>`;}
  for(const[d,L]of[['x',M2.R.PX],['y',M2.R.PY]])for(const p of L){const a=p.X0[0]*1000,b=p.X0[p.n]*1000;o+=d==='x'?`<path class="fb" d="M${X(a)},${Y(D.Y[p.k])}H${X(b)}"/>`:`<path class="fb" d="M${X(D.X[p.k])},${Y(a)}V${Y(b)}"/>`;}
  for(const q of M2.R.pot.cols){const k=`p:${q.i}:${q.j}`,x=X(q.x),y=Y(q.y);o+=`<g class="fp${FO17.k===k?' on':''}${q.dc?' m':''}" ${at(k,t('Poteau {0}',m2Lt(q.j)+(q.i+1)))}><circle cx="${x}" cy="${y}" r="13" class="z"/><rect x="${x-5}" y="${y-5}" width="10" height="10"/></g>`;}
  const co=(k,x,y,v,r)=>`<g class="fd${FO17.k===k?' on':''}" ${at(k,t('Changer cette portée'))}><rect x="${x-19}" y="${y-10}" width="38" height="20" rx="5"${r?` transform="rotate(-90 ${x} ${y})"`:''}/><text x="${x}" y="${y+4}"${r?` transform="rotate(-90 ${x} ${y}) translate(0 0)"`:''} text-anchor="middle">${uLab('mm')==='mm'?v:esc(uLstD([v]))}</text></g>`;
  for(let i=0;i<D.nx;i++)o+=co(`lx:${i}`,X((D.X[i]+D.X[i+1])/2),12,D.lx[i]);for(let j=0;j<D.ny;j++)o+=co(`ly:${j}`,ox-28,Y((D.Y[j]+D.Y[j+1])/2),D.ly[j],1);
  return`<svg class="fo17" viewBox="0 0 ${W} ${H.toFixed(0)}" role="group" aria-label="${esc(t('Forme du plancher'))}">${o}</svg>`;}
/* sous le plan : ce qui est choisi */
function fo17Sel(){const D=M2.R.D,k=FO17.k;if(!k)return'';const[ty,a,b]=k.split(':'),i=+a,j=+b;
  if(ty==='lx'||ty==='ly'){const L=ty==='lx'?D.lx:D.ly;if(!(i<L.length))return'';const[lo,hi]=M2LIM[ty==='lx'?'Lx':'Ly'];return`<div class="fos"><label class="m2f"><span>${esc(ty==='lx'?t('Portée entre les files {0} et {1}',i+1,i+2):t('Portée entre les files {0} et {1}',m2Lt(i),m2Lt(i+1)))} <small>${uLab('mm')}</small></span><input type="number" inputmode="decimal" data-m2i="fo17L"${uAttr('mm',L[i],lo,hi,100)}></label></div>`;}
  const q=M2.R.pot.cols.find(c=>c.i===i&&c.j===j);if(!q)return'';const mx=m2DecMax(D,i,j,'x'),my=m2DecMax(D,i,j,'y'),nom=m2Lt(j)+(i+1);
  if(!mx&&!my)return`<div class="fos"><b>${t('Poteau {0}',nom)}</b><p class="mut stx">${t('Ce poteau tient un angle : il ne peut pas glisser, car aucune poutre ne continue des deux côtés.')}</p></div>`;
  const bt=(d,v,l,ic0)=>`<button data-fo17="d:${d}:${v}" aria-label="${esc(l)}">${ic0}</button>`,pa=100,dc=q.dc;
  return`<div class="fos"><b>${t('Poteau {0}',nom)}</b><span>${dc?t('reculé de {0} mm',f(Math.abs(dc.v),0)):t('sur les axes')}</span><div class="acts">${mx?bt('x',-pa,t('Vers la gauche'),'←')+bt('x',pa,t('Vers la droite'),'→'):''}${my?bt('y',pa,t('Vers le haut'),'↑')+bt('y',-pa,t('Vers le bas'),'↓'):''}${dc?`<button data-fo17="z">${t('Remettre sur l’axe')}</button>`:''}</div>
  <p class="mut stx">${t('Le poteau glisse sous une poutre, par pas de 100 mm. L’autre poutre ne tombe plus sur lui : elle pèse sur la première, et le calcul en tient compte.')}</p></div>`;}
function fo17HTML(){const D=M2.R.D,cur=fo17S(M2.I.vid?M2.I.vid.filter(c=>c[0]<D.nx&&c[1]<D.ny):[]),nd=D.dc?Object.keys(D.dc).length:0,sub=[fo17Nom(D),nd?t(nd>1?'{0} poteaux reculés':'{0} poteau reculé',nd):''].filter(Boolean).join(' · ');
  return`<section class="gr9 fo17s"><h2>${t('Forme du plancher')}</h2><p class="fov">${esc(sub)}</p><div class="fof" role="group" aria-label="${esc(t('Formes toutes faites'))}">${Object.entries(FO17F).map(([k,[n,fn]])=>{const v=fn(D.nx,D.ny);return`<button data-fo17="f:${k}"${v?'':` disabled title="${esc(t('Il faut plus de travées'))}"`} aria-pressed="${!!v&&fo17S(v)===cur}">${fo17Ic(k)}<span>${t(n)}</span></button>`;}).join('')}</div>
  ${fo17Plan()}<p class="mut stx">${t('Touche une case pour l’enlever ou la remettre, une cote pour changer une portée, un poteau pour le reculer.')}</p>${fo17Sel()}${fo17Iles(D)>1?`<p class="ko stx">${t('Le plancher est en plusieurs morceaux qui ne se touchent pas.')}</p>`:''}</section>`;}
const fo17Ic=k=>{const v={rect:[],L:[[1,0],[2,0],[1,1],[2,1]],U:[[1,0],[1,1]],T:[[0,1],[0,2],[2,1],[2,2]],O:[[1,1]]}[k].map(c=>c.join());let o='';for(let y=0;y<3;y++)for(let x=0;x<3;x++)if(!v.includes(x+','+y))o+=`<rect x="${x*8}" y="${y*8}" width="7.4" height="7.4"/>`;return`<svg viewBox="0 0 24 24" aria-hidden="true">${o}</svg>`;};
function fo17Clic(z){const D=M2.R.D,[ty,a,b]=z.split(':');
  if(ty==='f'){const v=FO17F[a][1](D.nx,D.ny);if(v){FO17.k=null;fo17Set(I=>{I.vid=v;delete I.dec;});}return;}
  if(ty==='c'){const i=+a,j=+b,on=m2Has(D,i,j);if(on&&D.nx*D.ny-D.nv<2){toast(t('Il faut garder au moins une case.'));return;}FO17.k=null;fo17Set(I=>{const L=(I.vid||[]).filter(c=>!(c[0]===i&&c[1]===j)&&c[0]<D.nx&&c[1]<D.ny);if(on)L.push([i,j]);I.vid=L;});return;}
  if(ty==='p'||ty==='lx'||ty==='ly'){FO17.k=FO17.k===z?null:z;m2Render();if(FO17.k){const e=$('.fos');if(e&&e.scrollIntoView)e.scrollIntoView({block:'nearest'});}return;}
  const k=FO17.k&&FO17.k.split(':');if(!k||k[0]!=='p')return;const i=+k[1],j=+k[2],L=I=>(I.dec||[]).filter(c=>!(c.i===i&&c.j===j));
  if(ty==='z'){fo17Set(I=>{I.dec=L(I);});return;}
  if(ty==='d'){const c=D.dc&&D.dc[i+'_'+j],m=m2DecMax(D,i,j,a);if(!m)return;const v=Math.max(-m[0],Math.min(m[1],(c&&c.d===a?c.v:0)+(+b)));fo17Set(I=>{I.dec=L(I);if(v)I.dec.push({i,j,d:a,v});});}}
function fo17Port(v){const k=FO17.k&&FO17.k.split(':');if(!k||!Number.isFinite(v))return;const D=M2.R.D,x=k[0]==='lx',[lo,hi]=M2LIM[x?'Lx':'Ly'],A=(x?D.lx:D.ly).slice();A[+k[1]]=Math.max(lo,Math.min(hi,Math.round(v)));
  fo17Set(I=>{const l=x?'Lxs':'Lys',L=x?'Lx':'Ly';if(A.every(w=>w===A[0])){delete I[l];I[L]=A[0];}else{I[l]=A;I[L]=Math.max(...A);}});}
document.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('svg.fo17 [data-fo17]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const k=b.dataset.fo17;fo17Clic(k);const n=document.querySelector(`svg.fo17 [data-fo17="${k}"]`);if(n)n.focus();}});
/* poteau reculé sur un plan : trait d'axe et cote du décalage */
function m2DecSvg(D,C,X,Y,cs){if(!D.dc)return'';let o='';for(const c of C)if(c.dc){const x=c.dc.d==='x',a=X(D.X[c.i]),b=Y(D.Y[c.j]),p=x?X(c.x):Y(c.y),h=cs/2+9;o+=x?`<path d="M${a},${b-cs}V${b+h+4}M${p},${b+cs/2}V${b+h+4}M${Math.min(a,p)-4},${b+h}H${Math.max(a,p)+4}" class="dc17"/><text x="${Math.max(a,p)+7}" y="${b+h+4}" class="dc17t">${Math.abs(c.dc.v)}</text>`:`<path d="M${a-cs},${b}H${a+h+4}M${a+cs/2},${p}H${a+h+4}M${a+h},${Math.min(b,p)-4}V${Math.max(b,p)+4}" class="dc17"/><text x="${a+h+4}" y="${(b+p)/2+4}" class="dc17t">${Math.abs(c.dc.v)}</text>`;}return o;}
/* noms des types de poutres quand une même position a plusieurs trames */
for(let n=2;n<=24;n++)for(const[a,b]of[['x','x'],['y','y']]){void b;TR[`KL${a} de rive ${n}`]=[`Edge KL${a} ${n}`,`边 KL${a} ${n}`];TR[`KL${a} intérieure ${n}`]=[`Interior KL${a} ${n}`,`中间 KL${a} ${n}`];}
Object.assign(TR,{
'Forme du plancher':['Shape of the floor','楼盖形状'],'Poteaux reculés':['Shifted columns','移位的柱'],'Rectangle':['Rectangle','矩形'],'En L':['L shape','L 形'],'En U':['U shape','U 形'],'En T':['T shape','T 形'],'Avec une cour':['With a courtyard','带天井'],
'{0} cases enlevées':['{0} bays removed','去掉 {0} 格'],'Enlever cette case':['Remove this bay','去掉这一格'],'Remettre cette case':['Put this bay back','恢复这一格'],'Poteau {0}':['Column {0}','柱 {0}'],'Changer cette portée':['Change this span','修改这一跨'],
'Portée entre les files {0} et {1}':['Span between grid lines {0} and {1}','轴线 {0} 与 {1} 之间的跨度'],'Ce poteau tient un angle : il ne peut pas glisser, car aucune poutre ne continue des deux côtés.':['This column holds a corner: it cannot slide, because no beam continues on both sides.','该柱位于转角，两侧都没有连续梁，不能移动。'],
'reculé de {0} mm':['shifted by {0} mm','移位 {0} mm'],'sur les axes':['on the grid lines','位于轴线上'],'Vers la gauche':['To the left','向左'],'Vers la droite':['To the right','向右'],'Vers le haut':['Up','向上'],'Vers le bas':['Down','向下'],'Remettre sur l’axe':['Put back on the grid line','恢复到轴线'],
'Le poteau glisse sous une poutre, par pas de 100 mm. L’autre poutre ne tombe plus sur lui : elle pèse sur la première, et le calcul en tient compte.':['The column slides under one beam, in steps of 100 mm. The other beam no longer rests on it: it loads the first beam, and the calculation takes this into account.','柱沿一根梁移动，每次 100 mm。另一根梁不再支承在柱上，而是压在第一根梁上，计算已考虑。'],
'{0} poteaux reculés':['{0} shifted columns','{0} 根柱移位'],'{0} poteau reculé':['{0} shifted column','{0} 根柱移位'],'Formes toutes faites':['Ready-made shapes','预设形状'],'Il faut plus de travées':['More spans are needed','需要更多跨'],
'Touche une case pour l’enlever ou la remettre, une cote pour changer une portée, un poteau pour le reculer.':['Tap a bay to remove it or put it back, a dimension to change a span, a column to shift it.','点一格可去掉或恢复，点尺寸可改跨度，点柱可移位。'],
'Le plancher est en plusieurs morceaux qui ne se touchent pas.':['The floor is made of several pieces that do not touch.','楼盖分成了互不相连的几块。'],'Il faut garder au moins une case.':['At least one bay must stay.','至少保留一格。']});
