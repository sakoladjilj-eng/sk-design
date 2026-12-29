/*OPT*/
/* ===== Conception automatique : armatures les plus légères qui respectent les règles ===== */
const D_POUTRE=[12,14,16,18,20,22,25,28,32];
function optFlex(reqOf,b,haut,maxl){let best=null;
  for(const d1 of D_POUTRE)for(let n1=2;n1<=8;n1++){if(largeurLit(n1,d1,haut,28)>b)break;
    for(const d2 of[null,...D_POUTRE.filter(d=>d<d1&&D_POUTRE.indexOf(d1)-D_POUTRE.indexOf(d)<=2)])for(const n2 of(d2===null?[0]:[1,2,3,4,5,6])){
      const A=n1*area(d1)+n2*(d2?area(d2):0);if(A<reqOf(1)-1e-6)continue;
      let l;if(!n2)l=1;else if(largeurLit(n1+n2,Math.max(d1,d2),haut,28)<=b)l=1;else{if(n2<2||largeurLit(n2,d2,haut,28)>b)continue;l=2;}
      if(l>maxl||A<reqOf(l)-1e-6)continue;
      const sc=A+(l-1)*1+(n1+n2)*0.01;if(!best||sc<best.sc)best={sc,A,l,n1,d1,n2,d2};}}
  if(!best)return null;const p=best;return{A:p.A,lits:p.l,txt:`${p.n1}Φ${p.d1}`+(p.n2?` + ${p.n2}Φ${p.d2}`:'')};}
function optEtr(e){let best=null;if(e.V>e.lim)return null;if(e.Lh&&typeof etrPropose==='function'){const x=Object.assign({},e);delete x.z;delete x.txt;etrPropose([x]);if(x.txt)return x.txt;}
  for(const d of[6,8,10,12]){if(d<e.dmin)continue;for(const s of[100,150,200]){if(s>e.smax)continue;const A=2*area(d)/s;
    if(A<e.asv-1e-9||A/e.b<e.rmin)continue;if(!best||A<best.A-1e-9||(Math.abs(A-best.A)<1e-9&&s>best.s))best={d,s,A};}}
  return best?`Φ${best.d}@${best.s}`:null;}
function optimiser(R,C){const P={},D=R.D;
  for(const c of C){let v=null;
    if(c.type==='dalle'){const ch=choixDalle(c.req);v=ch?`Φ${ch[0]}@${ch[1]}`:null;}
    else if(c.type==='flex'){const pp=c.k.startsWith('pp:'),row=(pp?R.pp.rows:R.sec.rows).find(r=>r.k===c.k),b=pp?D.b_pp:D.b_sec,haut=row.M<0;
      const appui=/Appui/.test(c.k)||!pp,req2=pp&&!appui?Math.max(c.req,flexion(row.M,row.b,D.h_pp-65,D).As,rhoMin(D)*b*D.h_pp):c.req;
      const o=optFlex(l=>l===2?req2:c.req,b,haut,2);v=o?o.txt:null;
      if(v&&!verifier(c,v,R).ok){const o1=optFlex(()=>c.req,b,haut,1);v=o1&&verifier(c,o1.txt,R).ok?o1.txt:null;}}
    else if(c.type==='etr')v=optEtr(c.e);
    else if(c.type==='sus')v=R.pp.sus;
    else if(c.type==='pot')v=R.pot.prop;
    else if(c.type==='potT')v=R.pot.propT;
    P[c.k]=v&&v!=='—'?v:c.prop;}
  return P;}
/* recouvrements (GB 50010 §8.3 et §8.4) : une barre plus longue que les barres du commerce est faite de plusieurs morceaux.
   la = ζa lab, lab = α fy / ft d (α = 0,14 barres à verrous, 0,16 lisses), la ≥ 200 mm.
   ll = ζl la ≥ 300 mm, ζl = 1,2 / 1,4 / 1,6 pour 25 / 50 / 100 % de barres recouvertes dans la même zone (interpolé),
   recouvrements décalés barre par barre : au mieux une barre sur m par zone de 1,3 ll, jamais moins de 25 %.
   Φ > 25 : pas de recouvrement par ligature en traction (§8.4.2), manchons mécaniques.
   Armatures de peau (G, constructives) : ll = 15d (22G101-1). */
function nbBarres(txt,d){if(!txt)return 0;if(/@/.test(txt))return 99;const g=/^\s*G/.test(txt);let m=0;for(const x of String(txt).matchAll(/(\d+)\s*Φ\s*(\d+)/g))if(+x[2]===d)m+=+x[1];return g?Math.ceil(m/2):m;}
function lapInfo(c,d,L,txt,dalle,D){const Lc=(D.l_com||12)*1000;if(c==='etr'||!(L>Lc+1))return null;
  if(d>25)return{n:Math.ceil(L/Lc)-1,ll:0,meca:true,Lc};
  if(c==='peau'){const ll=Math.ceil(15*d/10)*10;return{n:Math.ceil((L-ll)/(Lc-ll))-1,ll,c15:true,Lc};}
  const acier=dalle?D.acier_dalle:D.acier,fy=dalle?D.fy_dalle:D.fy,al=acier==='HPB300'?0.16:0.14,lab=al*fy/D.ft*d,la=Math.max(200,lab);
  const m=nbBarres(txt,d),p=m?Math.max(25,100/m):50,zl=p<=25?1.2:p<=50?1.2+(p-25)/25*0.2:1.4+(p-50)/50*0.2,ll=Math.ceil(Math.max(300,zl*la)/10)*10;
  return{n:Math.ceil((L-ll)/(Lc-ll))-1,ll,zl,p,la,m,Lc};}
/* métré des aciers (longueurs développées, recouvrements compris) */
function metreCalc(R,pose){const F=ferraillage(R,pose),byD={},byE={pp:0,ps:0,po:0,dalle:0,tr:0},kg=(d,L)=>area(d)*1e-6*L*7850;
  const grp=e=>e.startsWith('pp')?'pp':e.startsWith('ps')?'ps':e.startsWith('po')?'po':e.startsWith('tr')?'tr':'dalle';
  for(const b of F.B){let L=0;for(let k=0;k<b.p.length-1;k++)L+=Math.hypot(b.p[k+1][0]-b.p[k][0],b.p[k+1][1]-b.p[k][1],b.p[k+1][2]-b.p[k][2]);
    if(b.c==='etr')L+=.2;b.L=L;{const lp=lapInfo(b.c,b.d,L*1000,pose[b.k],grp(b.el)==='dalle',R.D);if(lp&&lp.ll)L+=lp.n*lp.ll/1000;}const o=byD[b.d]||(byD[b.d]={L:0,m:0,n:0});o.L+=L;o.n++;const m=kg(b.d,L);o.m+=m;byE[grp(b.el)]+=m;}
  const D=R.D;
  for(const s of F.S){const L=lgCadre(s.sh,D)/1000,o=byD[s.d]||(byD[s.d]={L:0,m:0,n:0});o.L+=L;o.n++;const m=kg(s.d,L);o.m+=m;byE[grp(s.el)]+=m;}
  const tot=Object.values(byD).reduce((a,o)=>a+o.m,0),S=m1X(D,D.nx)*m1Y(D,D.ny)/1e6;return{tot,byD,byE,S,F,ratio:tot/S};}
function volumeBeton(R){const D=R.D,X=m1X(D,D.nx)/1000,Y=m1Y(D,D.ny)/1000,hd=D.h_dalle/1000,nb=R.dalle.nb;
  const dalle=(X+D.b_pp/1000)*(Y+D.poteau/1000)*hd,ps=(nb+1)*X*D.b_sec/1000*(D.h_sec/1000-hd),pp=(D.nx+1)*Y*D.b_pp/1000*(D.h_pp/1000-hd),po=(D.nx+1)*(D.ny+1)*(D.poteau/1000)**2*D.H;
  const V={dalle,ps,pp,po,tot:dalle+ps+pp+po};return TRH.vol1&&R.TR&&R.TR.length?TRH.vol1(R,V):V;}
/* longueur développée d'un étrier ou d'un cadre (mm) : périmètre à 25 mm du parement + deux crochets */
function lgCadre(sh,D){return sh==='pp'?2*(D.b_pp+D.h_pp-100)+250:sh==='ps'?2*(D.b_sec+D.h_sec-100)+200:4*(D.poteau-50)+200;}
/* nomenclature des armatures (remarque 8) : une ligne = un repère = des barres de même forme, tirées des barres posées */
const KGM=d=>area(d)*7850e-6;
function nomenclature(R,pose){const F=ferraillage(R,pose),D=R.D,fam=e=>e.startsWith('pp')?'pp':e.startsWith('ps')?'ps':e.startsWith('po')?'pot':e.startsWith('tr')?'tr':'dalle',G=new Map();
  const ROLE={dinf:0,drep:1,dsup:2,inf:0,sup:1,sup2:2,mont:3,peau:4,sus:5,pot:0,etr:9,epg:10};
  for(const b of F.B){const P=b.p.map(q=>q.map(v=>v*1000)),seg=[];let L=0;for(let i=0;i<P.length-1;i++){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1],P[i+1][2]-P[i][2]);L+=l;seg.push(Math.round(l/5)*5);}
    const a=seg.join('+'),r=seg.slice().reverse().join('+'),sg=a<r?a:r,id=`${fam(b.el)}|${b.c}|${b.d}|${sg}`;let g=G.get(id);
    if(!g){g={f:fam(b.el),c:b.c,d:b.d,seg:a<r?seg:seg.slice().reverse(),P,L,n:0,k:new Set()};if(b.c==='etr'){g.cb=seg[0];g.ch=seg[1];g.L+=200;}G.set(id,g);}g.n++;if(b.k)g.k.add(b.k);}
  for(const s of F.S){const f=fam(s.el),id=`${f}|etr|${s.d}|${s.sh}`;let g=G.get(id);if(!g){const b=s.sh==='pp'?D.b_pp:s.sh==='ps'?D.b_sec:D.poteau,h=s.sh==='pp'?D.h_pp:s.sh==='ps'?D.h_sec:D.poteau;
      g={f,c:'etr',d:s.d,sh:s.sh,cb:b-50,ch:h-50,L:lgCadre(s.sh,D),n:0,k:new Set()};G.set(id,g);}g.n++;if(s.k)g.k.add(s.k);}
  const ord=['dalle','ps','pp','tr','pot'],L=[...G.values()].sort((x,y)=>ord.indexOf(x.f)-ord.indexOf(y.f)||(ROLE[x.c]??8)-(ROLE[y.c]??8)||y.d-x.d||y.L-x.L);
  const num={};L.forEach(g=>{g.no=num[g.f]=(num[g.f]||0)+1;g.k=[...g.k];g.lap=lapInfo(g.c,g.d,g.L,pose[g.k[0]],g.f==='dalle',D);g.Lr=g.L+(g.lap?g.lap.n*g.lap.ll:0);g.Lt=g.n*g.Lr/1000;g.kg=g.Lt*KGM(g.d);g.kgr=g.n*(g.Lr-g.L)/1e6*KGM(g.d)*1000;});
  const byF={},byD={};for(const g of L){byF[g.f]=(byF[g.f]||0)+g.kg;const o=byD[g.d]||(byD[g.d]={Lt:0,kg:0});o.Lt+=g.Lt;o.kg+=g.kg;}
  const tot=L.reduce((a,g)=>a+g.kg,0),lap=L.reduce((a,g)=>a+g.kgr,0),S=m1X(D,D.nx)*m1Y(D,D.ny)/1e6,V=volumeBeton(R);return{L,byF,byD,tot,lap,S,V,ratio:tot/S};}
/* étude des sections : pour chaque hauteur, armatures optimisées, acier + béton */
function etudeSections(I,param,prix){const lim={h_pp:[I.Ly/14,I.Ly/8],h_sec:[I.Lx/18,I.Lx/12],h_dalle:[Math.max(80,I.Ly/I.n_sec/30),160]}[param];
  const vals=[];for(let v=Math.ceil(lim[0]/50)*50;v<=lim[1]+1e-9;v+=param==='h_dalle'?10:50)vals.push(v);if(!vals.includes(I[param]))vals.push(I[param]);vals.sort((a,b)=>a-b);
  return vals.map(v=>{const J=Object.assign({},I,{[param]:v});
    if(param==='h_pp')J.b_pp=Math.max(I.b_pp,Math.ceil(v/3/50)*50);if(param==='h_sec')J.b_sec=Math.max(Math.min(I.b_sec,Math.floor(v/2/50)*50),Math.ceil(v/3/50)*50);
    try{const R2=calculComplet(J),C2=listeVerifs2(R2),P2=optimiser(R2,C2),ok=C2.every(c=>verifier2(c,P2[c.k],R2,P2).ok),m=metreCalc(R2,P2),vb=volumeBeton(R2);
      return{v,b:param==='h_pp'?J.b_pp:param==='h_sec'?J.b_sec:null,acier:m.tot,beton:vb.tot,cout:m.tot/1000*prix.acier+vb.tot*prix.beton,ok,pre:R2.pre.every(p=>p.ok),cur:v===I[param]};}
    catch(e){return{v,err:e.message};}});}
/*END OPT*/
if(typeof module!=='undefined')module.exports={nomenclature,lapInfo,nbBarres,lgCadre,optimiser,metreCalc,volumeBeton,etudeSections,optFlex,optEtr};
