/* ================= Modèle 2 : nomenclature des armatures (longueurs, masses, quantités), export tableur ================= */
/* règles de façonnage (22G101 et cours, simplifiées) :
   dalle : barres inférieures ancrées de max(5d, b/2) dans les poutres, crochets 6,25d en HPB300 ; chapeaux prolongés de l/4 depuis l'axe, retours de h − 2c ; répartition Φ6@250 sous les chapeaux ;
   poutres KL : barres inférieures par travée, ancrées de max(la, 0,5hc + 5d) sur appui intérieur, hc − c − 10 + 15d sur poteau de rive ;
   chapeaux : 1er lit ln/3, 2e lit ln/4 de chaque côté du poteau ; 2Φ12 continues en haut ; étriers comptés zone par zone, cadre fermé avec deux crochets 135° (2 × 11,9d) ;
   poteaux KZ : barres d'un niveau H + recouvrement 1,4 la, cadres resserrés sur le recouvrement ; cadres Φ8 à s ≤ min(400, c, 15d), épingles intérieures dès 3 barres par face */
/* recouvrement des barres d'un poteau : la moitié des barres au même endroit, 1,4 la, 300 au moins (16G101-1 p. 60 et 63) */
const rc50=(d,D)=>D.fcd?rcE(d,D):Math.max(300,Math.ceil(1.4*laDe(d,D).la/10)*10);
/* cadres d'un poteau : à min(100 ; 5d) sur les deux recouvrements décalés de 0,3 ll (16G101-1 p. 60-63), à s ailleurs */
const nl50=(H,s,d,D)=>{const sr=Math.min(100,5*d);if(d>25||s<=sr)return Math.floor(H/s);const z=Math.min(H,2.3*rc50(d,D));return Math.floor((H-z)/s)+Math.ceil(z/sr);};
const kgm=d=>area(d)*0.00785,r10=x=>Math.round(x/10)*10;
const M2ROLE={lbx:'barres inférieures en x',lby:'barres inférieures en y',chx:'chapeaux, appuis en x',chy:'chapeaux, appuis en y',rep:'répartition des chapeaux',riv:'barres du haut en rive',
  inf:'barres inférieures',sup:'chapeaux, 1er lit',sup2:'chapeaux, 2e lit',mont:'barres continues supérieures',etr:'étriers / cadres',pot:'barres longitudinales',cad:'cadres',epg:'épingles',peau:'armatures de peau'};
function m2Nomenc(R2){R2=R2||M2.R;if(R2._nom)return R2._nom;const D=R2.D,S=R2.S,det=R2.det,hd=D.h_dalle,cS=D.cS||15,cB=D.cB||20,hc=D.poteau,lcom=(D.l_com||12)*1000,L=[];
  const nb=n=>Math.max(0,n),cnt=(len,s)=>len>s?Math.ceil((len-s)/s)+1:1;
  const push=(f,el,ne,c,d,seg,n,extra)=>{const Lb=seg.reduce((a,x)=>a+x,0);L.push(Object.assign({f,el,ne,c,d,seg:seg.map(r10),L:r10(Lb),n,kg:kgm(d)*r10(Lb)/1000*n*ne},extra||{}));};
  /* dalles : chaque type de panneau LB, puis les chapeaux et leur répartition */
  const hk=d=>D.acier_dalle==='HPB300'?r10(6.25*d):0;
  const lbs={},TH=trTrous(R2.TR),tH=(x0,x1,y0,y1)=>TH.filter(h=>h.x1>x0/1000&&h.x0<x1/1000&&h.y1>y0/1000&&h.y0<y1/1000);for(const x of det.LB){const p=x.p,H=TH.length?tH(D.X[p.i],D.X[p.i+1],D.Y[p.j],D.Y[p.j+1]):[],k=H.length?`${x.nom} · ${H.map(h=>h.o.nom).join(', ')}`:x.nom;(lbs[k]=lbs[k]||{x,ne:0,H}).ne++;}
  for(const nom of Object.keys(lbs).sort((a,b)=>parseInt(a.slice(2))-parseInt(b.slice(2))||a.length-b.length)){const{x,ne,H}=lbs[nom],px=lirePas(x.bx.prop),py=lirePas(x.by.prop),lnx=x.p.a-D.b_y,lny=x.p.b-D.b_x;
    if(H.length){const xa=D.X[x.p.i]+D.b_y/2,ya=D.Y[x.p.j]+D.b_x/2;for(const[dir,ps,bw]of[['x',px,D.b_y],['y',py,D.b_x]])if(ps)for(const q of TRH.lb2(H,xa,ya,lnx,lny,dir,ps,Math.max(5*ps.d,bw/2),hk(ps.d),cnt,hd-2*cS))push('lb',nom,ne,dir==='x'?'lbx':'lby',ps.d,q.seg,q.n,{s:ps.s});continue;}
    if(px){const a=Math.max(5*px.d,D.b_y/2),h=hk(px.d);push('lb',nom,ne,'lbx',px.d,h?[h,a+lnx+a,h]:[a+lnx+a],cnt(lny,px.s),{s:px.s});}
    if(py){const a=Math.max(5*py.d,D.b_x/2),h=hk(py.d);push('lb',nom,ne,'lby',py.d,h?[h,a+lny+a,h]:[a+lny+a],cnt(lnx,py.s),{s:py.s});}}
  const leg=hd-2*cS,ch={};
  for(const a of S.A){const ps=a.fe&&lirePas(a.fe.prop);if(!ps)continue;const ext=a.ext,len=a.dir==='x'?D.ly[a.j]-D.b_x:D.lx[a.i]-D.b_y,c0=TH.length?(a.dir==='x'?[D.X[a.i]-ext,D.Y[a.j]+D.b_x/2,2*ext,len]:[D.X[a.i]+D.b_y/2,D.Y[a.j]-ext,len,2*ext]):null,H=c0?tH(c0[0],c0[0]+c0[2],c0[1],c0[1]+c0[3]):[],bw=a.dir==='x'?D.b_y:D.b_x,k=`${a.dir}|${ps.d}|${ps.s}|${ext}|${len}`;
    if(H.length){for(const q of TRH.lb2(H,...c0,a.dir,ps,0,leg,cnt,leg))push('lb',t('Chapeaux'),1,a.dir==='x'?'chx':'chy',ps.d,q.seg,q.n,{s:ps.s});push('lb',t('Chapeaux'),1,'rep',6,[len],2*Math.max(1,Math.ceil((ext-bw/2)/250)),{s:250});continue;}
    const o=ch[k]||(ch[k]={dir:a.dir,ps,n:0,rep:0,len,bw,ext});o.n+=cnt(len,ps.s);o.rep+=2*Math.max(1,Math.ceil((ext-bw/2)/250));}
  for(const o of Object.values(ch)){push('lb',t('Chapeaux'),1,o.dir==='x'?'chx':'chy',o.ps.d,[leg,2*o.ext,leg],o.n,{s:o.ps.s});push('lb',t('Chapeaux'),1,'rep',6,[o.len],o.rep,{s:250});}
  /* rives : de l'autre bord de la poutre, retour de 15d, jusqu'à l0/4 dans la dalle */
  const rv={};for(const r of S.riv){const ps=lirePas(r.prop),k=[r.dir,ps.d,ps.s,r.ln,r.len].join('|'),o=rv[k]||(rv[k]={r,ps,n:0,rep:0}),w=TH.filter(h=>r.dir==='x'?h.y1>D.Y[r.j]/1000&&h.y0<D.Y[r.j+1]/1000&&Math.abs((r.sg>0?h.x0:h.x1)*1000-D.X[r.i])<r.b:h.x1>D.X[r.i]/1000&&h.x0<D.X[r.i+1]/1000&&Math.abs((r.sg>0?h.y0:h.y1)*1000-D.Y[r.j])<r.b).reduce((a,h)=>a+(r.dir==='x'?h.y1-h.y0:h.x1-h.x0)*1000,0);o.n+=cnt(Math.max(0,r.len-w),ps.s);o.rep+=Math.max(1,Math.ceil(r.ln/250));}
  for(const o of Object.values(rv)){push('lb',t('Rives'),1,'riv',o.ps.d,[15*o.ps.d,o.r.b-25+o.r.ln,leg],o.n,{s:o.ps.s});push('lb',t('Rives'),1,'rep',6,[o.r.len],o.rep,{s:250});}
  /* poutres KL : une file type par nom, multipliée par le nombre de files identiques */
  for(const g of det.KL){const fl=g.f,ne=g.files.length,n=fl.n,lnT=t=>fl.Ls[t]-hc,b=fl.b,h=fl.h,el=g.nom,rows={},add=(c,d,seg,k)=>{const key=c+'|'+d+'|'+seg.map(r10).join('+');(rows[key]=rows[key]||{c,d,seg,n:0}).n+=k;};
    const aInt=d=>Math.max(laDe(d,D).la,0.5*hc+5*d),aEnd=d=>[hc-cB-10,15*d];
    for(const tr of fl.tr)for(const gr of groupes(tr.prop)){const d=gr.d,sL=tr.t===0?aEnd(d).reverse():[aInt(d)],sR=tr.t===n-1?aEnd(d):[aInt(d)];add('inf',d,[...sL,lnT(tr.t),...sR],gr.n);}
    for(const ap of fl.ap){const Ls=lits(ap.prop,b,true),ar=m2ArrFile(R2,fl,ap);(Ls[0]||[]).forEach(d=>{const[g0,d0]=ar(0);add('sup',d,[g0,hc,d0],1);});(Ls[1]||[]).forEach(d=>{const[g0,d0]=ar(1);add('sup2',d,[g0,hc,d0],1);});}
    {const d=12,e=aEnd(d),Lm=fl.X0[n]-fl.X0[0]-hc,nl=Math.max(0,Math.ceil((Lm+2*(e[0]+e[1]))/lcom)-1),ll=r10(1.2*laDe(d,D).la);add('mont',d,[e[1],e[0]+Lm+e[0]+nl*ll,e[1]],2);}
    nk16(D,fl,add);
    for(const tr of fl.tr){const st=lireZ(tr.sh.txt),z=tr.sh.z;if(!st)continue;const hl=(lnT(tr.t)-100)/2,k=etrOffs(hl,st.s1,z?st.s2:null,z?z.n1:0,false).length+etrOffs(hl,st.s1,z?st.s2:null,z?z.n1:0,true).length;
      add('etr',st.d,[2*(b-2*cB)+2*(h-2*cB),2*cro16(st.d)],k);}
    for(const o of Object.values(rows))push('kl',el,ne,o.c,o.d,o.seg,o.n,o.c==='etr'?{cb:b-2*cB,ch:h-2*cB}:o.c==='mont'&&o.seg.length?{}:{});}
  /* poteaux KZ : un niveau */
  const H=D.H*1000;for(const g of det.KZ){const m=/(\d+)Φ(\d+)/.exec(g.prop);if(!m)continue;const nbar=+m[1],d=+m[2],ne=g.cols.length,k=nbar/4+1,c=hc;
    push('kz',g.nom,ne,'pot',d,[H,rc50(d,D)],nbar);
    const dt=d/4>8?10:8,sp=[200,150,100].find(s=>s<=Math.min(400,c,15*d))||100,nt=nl50(H-100,sp,d,D)+1;
    push('kz',g.nom,ne,'cad',dt,[4*(c-2*cB),2*cro16(dt)],nt,{cb:c-2*cB,ch:c-2*cB,s:sp});if(k>=3)push('kz',g.nom,ne,'epg',dt,[c-2*cB,2*cro16(dt)],nt*2*(k-2),{s:sp});}
  if(TRH.nom2&&R2.TR&&R2.TR.length)TRH.nom2(R2,push,D);
  /* repères, masses par diamètre et par famille, béton */
  let no=0,cur='';for(const g of L){if(g.el!==cur){cur=g.el;no=0;}g.no=++no;}
  const byD={},byF={lb:0,kl:0,kz:0};if(L.some(g=>g.f==='tr'))byF.tr=0;for(const g of L){(byD[g.d]=byD[g.d]||{Lt:0,kg:0}).Lt+=g.L/1000*g.n*g.ne;byD[g.d].kg+=g.kg;byF[g.f]+=g.kg;}
  const A=D.vd?S.P.reduce((a,p)=>a+p.a*p.b,0)/1e6:D.X[D.nx]*D.Y[D.ny]/1e6,vT=trVol(R2.TR,D),Vd=A*hd/1000-vT.d,Vk=det.files.reduce((a,x)=>a+x.b/1000*(x.h-hd)/1000*x.Ls.reduce((s,v)=>s+(v-hc),0)/1000,0),Vz=R2.pot.cols.length*(hc/1000)**2*(D.H-hd/1000);
  const tot=L.reduce((a,g)=>a+g.kg,0);R2._nom={L,byD,byF,tot,A,ratio:tot/A,V:{dalle:Vd,kl:Vk,kz:Vz,tr:vT.p,tot:Vd+Vk+Vz+vT.p}};return R2._nom;}
const M2FAM={lb:'Dalles LB',kl:'Poutres KL',tr:'Trémies',kz:'Poteaux KZ'};
const m2Fac=g=>g.c==='etr'||g.c==='cad'?`${t('cadre')} ${g.cb}×${g.ch}`+(g.s?` · s = ${g.s}`:''):g.seg.join(' + ')+(g.s?` · s = ${g.s}`:'');
function m2NomTable(N,fam){let o='',cf=null,ce=null;
  for(const g of N.L.filter(x=>fam==='tout'||x.f===fam)){if(g.f!==cf){cf=g.f;ce=null;o+=`<tr class="fh"><th colspan="6">${esc(t(M2FAM[g.f]))}<span>${f(N.byF[g.f]||0,0)} kg</span></th></tr>`;}
    if(g.el!==ce){ce=g.el;const kg=N.L.filter(x=>x.el===g.el&&x.f===g.f).reduce((a,x)=>a+x.kg,0);o+=`<tr class="m2ne"><td colspan="6"><b>${esc(g.el)}</b>${g.ne>1?` · × ${g.ne}`:''}<span>${f(kg,0)} kg</span></td></tr>`;}
    o+=`<tr><td class="no"><b>${g.no}</b></td><td data-noac><b>${sn16(2,g)}${g.d}</b><small>${esc(t(M2ROLE[g.c]||''))}</small></td><td><small>${esc(m2Fac(g))}</small></td><td class="r">${f(g.L/1000,2)}</td><td class="r">${g.ne>1?`${g.n} × ${g.ne}`:g.n}</td><td class="r">${f(g.kg,0)}</td></tr>`;}
  return`<div class="nomw"><table class="nom"><colgroup><col style="width:34px"><col style="width:30%"><col><col style="width:50px"><col style="width:66px"><col style="width:52px"></colgroup><thead><tr><th>${t('Rep.')}</th><th>Φ</th><th>${t('Forme et façonnage (mm)')}</th><th class="r">${t('L (m)')}</th><th class="r">${t('Nb')}</th><th class="r">kg</th></tr></thead><tbody>${o}</tbody></table></div>`;}
const M2NOTE=()=>t('Longueurs développées, tirées des barres posées. Dalles : ancrage max(5d, b/2) dans les poutres, chapeaux l/4 depuis l’axe avec retours, répartition Φ6@250. Poutres : ancrage max(la, 0,5hc + 5d) sur appui intérieur, retour de 15d sur poteau de rive, chapeaux ln/3 (1er lit) et ln/4 (2e lit), ou plus si l’épure le demande, 2Φ12 continues en haut, étriers comptés zone par zone avec crochets 135°. Rives de la dalle : barres du haut sur l0/4, retour de 15d dans la poutre. Poteaux : un niveau, recouvrement 1,4 la, cadres Φ8.');
function m2Recap(N){const ds=Object.keys(N.byD).map(Number).sort((a,b)=>a-b),V=N.V;
  return`<h3>${t('Récapitulatif par diamètre')}</h3>${rc16(N,2)}
  <h3>${t('Masse par élément')}</h3>${lignes([[t('Élément')],[t('Masse (kg)'),1]],[...['lb','kl','tr','kz'].filter(k=>N.byF[k]!=null).map(k=>[t(M2FAM[k]),f(N.byF[k],0)]),[`<b>${t('Total')}</b>`,`<b>${f(N.tot,0)} kg · ${f(N.tot/1000,2)} t</b>`]])}
  <h3>${t('Béton par élément')}</h3>${lignes([[t('Élément')],['m³',1]],[[t('Dalles LB'),f(V.dalle,1)],[t('Poutres KL (sous la dalle)'),f(V.kl,1)],...(V.tr?[[t('Trémies'),f(V.tr,1)]]:[]),[t('Poteaux KZ (un niveau)'),f(V.kz,1)],[`<b>${t('Total')}</b>`,`<b>${f(V.tot,1)}</b>`]])}`;}
let M2NF='tout';
function m2InspNom(){const N=m2Nomenc(),V=N.V;
  return`<div class="ih"><div><h1>${t('Nomenclature')}</h1><p class="sub">${t('Toutes les barres du plancher, élément par élément : forme, longueur, nombre et masse. Elle suit les barres posées, les tiennes comprises. Le tableau complet est à gauche.')}</p></div></div>
  <div class="facts">${fact(t('Acier'),f(N.tot/1000,2),'t')}${fact(t('Ratio'),f(N.ratio,1),'kg/m²')}${fact(t('Béton'),f(V.tot,1),'m³')}${fact(t('Acier / béton'),f(N.tot/V.tot,0),'kg/m³')}</div>
  <div class="m2bl">${[['tout','Tout'],['lb','Dalles LB'],['kl','Poutres KL'],...(N.byF.tr?[['tr','Trémies']]:[]),['kz','Poteaux KZ']].map(([k,l])=>`<button class="lnk" data-m2nf="${k}" aria-pressed="${M2NF===k}">${esc(t(l))}</button>`).join('')}</div>
  ${m2Recap(N)}<p class="nt">${esc(M2NOTE())}</p>
  <div class="fdl"><button class="go big" data-m2csv="1">${ic('down')} ${t('Télécharger la nomenclature (tableur)')}</button></div>`;}
function m2CSVRows(){const N=m2Nomenc(),num=(v,d)=>LANG==='fr'?v.toFixed(d).replace('.',','):v.toFixed(d);
  const H=[t('Élément'),t('Nombre d’éléments'),t('Rep.'),'Φ (mm)',t('Acier'),t('Rôle'),t('Forme et façonnage (mm)'),t('L (m)'),t('Nb par élément'),t('Nb total'),'kg'];
  return[H,...N.L.map(g=>[`${t(M2FAM[g.f])} · ${g.el}`,g.ne,g.no,g.d,an16(2,g),t(M2ROLE[g.c]||''),m2Fac(g),num(g.L/1000,2),g.n,g.n*g.ne,num(g.kg,1)]),['',t('Total'),'','','','','','','','',num(N.tot,1)]];}
function m2CSV(){const q=v=>`"${String(v).replace(/"/g,'""')}"`,sep=LANG==='fr'?';':',';return'\ufeff'+m2CSVRows().map(r=>r.map(q).join(sep)).join('\r\n');}
function m2CSVDoc(){const R=m2CSVRows();return`<!DOCTYPE html><html lang="${LANG==='zh'?'zh-CN':LANG}"><head><meta charset="utf-8">${FFONT}<style>${fStyle()}</style></head><body><div class="fw"><h1>${esc(t('Nomenclature'))} · ${esc(t('Modèle 2'))}</h1>${lignes(R[0].map(h=>[esc(h)]),R.slice(1).map(r=>r.map(c=>esc(String(c)))))}</div></body></html>`;}
