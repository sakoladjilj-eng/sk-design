/* ================= Détails cotés à l'Eurocode : arrêts, ancrages, crochets, recouvrements, dessinés avec les nombres du projet =================
   Mêmes outils de dessin que det16.js ; toutes les longueurs viennent du calcul Eurocode et de la nomenclature.
   Origines : EN 1992-1-1 §8.3 à §8.7 (mandrins, ancrages, crochets, recouvrements) et §9.2 à §9.8 (poutres, dalles, poteaux, semelles). */
const eN=s=>'EN 1992-1-1 '+s,dmE=x=>{const g=groupes(x||''),p=lirePas(x||'');return g.length?Math.max(...g.map(z=>z.d)):p?p.d:0;},cE=(x,y,r,c)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}"/>`;
/* sur poteau, sur poutre ou sur mur */
const APE={po:'Appui de rive sur poteau',pp:'Appui de rive sur la poutre porteuse',mur:'Appui de rive sur mur'};
/* ---------- poutre ---------- */
function dpoE(o){const{D,b,h,ap}=o,X=D16,F=[],z=lireZ(o.etr||''),ds=z?z.d:8,B=o.bout,mo=o.mont;
  /* 1. appui de rive */
  if(B){const W=370,H=250,xa=78,xc=140,y0=66,y1=154,x1=340,co=o.sur==='po',dt=dmE(o.top),ax=(xa+xc)/2;let s=X.r(xa,co?24:y0,xc-xa,co?192:y1-y0+30)+X.r(xc,y0,x1-xc,y1-y0)+X.z(x1,y0,y1);
    if(o.lt)s+=X.p(`M${x1-4},${y0+10}H${xa+9}`,'#8a949b',1.3,'stroke-dasharray="6 3"');const xe=o.lt?286:x1-4,xr=o.nu?xc:ax;
    s+=X.p(`M${xe},${y0+14}H${xa+9}v44`,RD16,2.6)+X.v(y0+14,y0+58,xa-8,`${o.leg}Φ = ${n16(o.leg*dt)}`,RD16)+X.t(o.lt?222:238,y0+32,tx(o.top),RD16);
    if(o.lt)s+=X.p(`M${xr},${y0-22}V${y0+10}M${xe},${y0-22}V${y0+18}`,'#7a868e',.8,'stroke-dasharray="4 3"')+X.h(xr,xe,y0-18,mm16(o.lt),RD16);
    s+=X.p(`M${x1-4},${y1-10}H${xa+(B.pied?15:9)}${B.pied?'v-26':''}`,BD16,2.6)+X.t(244,y1-18,tx(o.inf),BD16)+(B.pied?X.v(y1-36,y1-10,xa-8,n16(B.pied),BD16):'')+X.h(xa+9,xc,y1+(co?24:42),n16(B.dis),BD16,1);
    if(co)s+=X.h(xa,xc,232,n16(ap),0,1);
    F.push(fg16(t(APE[o.sur]),eN('§8.4.4, §9.2.1.4'),W,H,s,`${t('Barres du bas')} : lbd = ${n16(B.lb)} mm, ${t('place')} ${n16(B.dis)} mm, ${B.pied?t('pied de {0} mm',n16(B.pied)):t('tout droit')}.${o.lt?` ${t('Barres du haut')} : ${t(o.nu?'longueur depuis le nu':'longueur depuis l’axe')}.`:''}`));}
  /* 2. appui intérieur */
  if(o.sup&&o.lch){const W=460,H=256,xm=230,w=26,y0=72,y1=160,co=o.sur==='po',L=172,xl=o.nu?xm+w:xm,A=2*w-6,d=dmE(o.inf2||o.inf);let s=X.r(14,y0,432,y1-y0)+X.r(xm-w,co?30:y0,2*w,co?188:y1-y0+26)+X.z(14,y0,y1)+X.z(446,y0,y1);
    s+=X.p(`M18,${y0+9}H442`,'#8a949b',1.3,'stroke-dasharray="6 3"')+X.p(`M${xm-L},${y0+15}H${xm+L}`,RD16,2.8)+X.p(`M${xm},${y0-34}V${y1+(co?6:4)}`,'#7a868e',.8,'stroke-dasharray="9 3 2 3"');
    s+=X.p(`M${xm-L},${y0-24}V${y0+20}M${xm+L},${y0-24}V${y0+20}`,'#7a868e',.8,'stroke-dasharray="4 3"')+X.h(xl,xm+L,y0-18,mm16(o.lch),RD16)+X.h(xm-L,2*xm-xl,y0-18,mm16(o.lch),RD16)+X.t(xm+w+100,y0+34,tx(o.sup),RD16)+(mo?X.t(62,y0+28,tx(mo),'#5b666e'):'');
    s+=X.p(`M18,${y1-9}H${xm-w+A}`,BD16,2.6)+X.p(`M442,${y1-16}H${xm+w-A}`,BD16,2.6)+X.h(xm-w,xm-w+A,y1+(co?24:44),n16(o.api),BD16,1)+X.t(80,y1-18,tx(o.inf),BD16);
    if(z){for(let i=0;i<4;i++)for(const q of[-1,1])s+=X.p(`M${xm+q*(w+8+i*13)},${y0+5}V${y1-5}`,GD16,1.1);s+=X.h(xm+w,xm+w+8,y1+18,'50',GD16,1)+X.t(xm+w+58,y1+33,tx(o.etr),GD16,'start');}
    F.push(fg16(t('Appui intérieur : arrêt des barres'),eN('§9.2.1.3, §9.2.1.5'),W,H,s,`${t(o.nu?'En haut : longueur depuis le nu, au-delà du point où le moment s’annule.':'En haut : longueur depuis l’axe, au-delà du point où le moment s’annule.')} ${t('En bas : {0} mm dans l’appui, au moins 10Φ = {1} mm.',n16(o.api),n16(10*d))}`));}
  /* 3. coupe et crochet */
  {const W=370,H=250,K=Math.min(168/h,150/b),bw=b*K,hh=h*K,x0=64,y0=28,c=Math.max(5,D.cn*K),p=o.mid,sH=o.sup||o.top;let s=X.r(x0,y0,bw,hh)+`<rect x="${x0+c}" y="${y0+c}" width="${bw-2*c}" height="${hh-2*c}" rx="4" fill="none" stroke="${GD16}" stroke-width="1.8"/>`;if(o.nb>2)s+=`<rect x="${x0+c+(bw-2*c)*.3}" y="${y0+c}" width="${(bw-2*c)*.4}" height="${hh-2*c}" rx="3" fill="none" stroke="${GD16}" stroke-width="1.3"/>`;
    const row=(L,y,up,cl)=>L.forEach((l,i)=>l.forEach((d,q)=>{const r=Math.max(2.6,d*K/2),x=x0+c+4+r+(bw-2*c-8-2*r)*(l.length>1?q/(l.length-1):.5);s+=cE(x,y+(up?1:-1)*i*13,r.toFixed(1),cl);}));row(lits(sH,b,true),y0+c+8,1,RD16);row(lits(o.inf,b,false),y0+hh-c-8,0,BD16);
    if(p){for(let q=1;q<=p[0];q++){const y=y0+c+(hh-2*c)*q/(p[0]+1);s+=cE(x0+c+5,y,3,'#8a5a00')+cE(x0+bw-c-5,y,3,'#8a5a00');if(q===1)s+=X.t(x0+bw+8,y+4,`${2*p[0]}Φ${p[1]}`,'#8a5a00','start');}}
    s+=X.p(`M${x0+c+3},${y0+c+3}l15,15M${x0+c+9},${y0+c-1}l15,15`,GD16,1.8)+X.h(x0,x0+bw,y0+hh+20,n16(b),0,1)+X.v(y0,y0+hh,x0-14,n16(h));
    const hx=262,hy=62;s+=X.p(`M${hx+88},${hy}H${hx+16}q-16,0 -16,16V${hy+86}`,GD16,3)+X.p(`M${hx},${hy+30}V${hy+14}q2,-16 17,-9l44,44`,GD16,3)+cE(hx+17,hy+18,8,RD16)+X.p(`M${hx+24},${hy-2}l40,40`,'#7a868e',.9)+X.t(hx+48,hy+72,`10Φ = ${10*ds}`,GD16,'middle',13)+X.t(hx+48,hy+90,`≥ max(5Φ ; 50)`,GD16,'middle',10.5)+X.t(hx+50,hy-12,'135°',GD16,'middle',13);
    F.push(fg16(t('Coupe et crochet des cadres'),eN('§8.3, §8.5, §9.2.2'),W,H,s,`${t('Enrobage')} ${D.cn} mm. ${t('Cadres')} ${tx(o.etr||`Φ${ds}`)}, ${t('pliés sur un mandrin de 4Φ = {0} mm',4*ds)}.${p?` ${t('Barres de côté')} ${2*p[0]}Φ${p[1]}.`:''}`));}
  /* 4. recouvrement */
  F.push(dreE(D,Math.max(12,dmE(o.inf)),h>250));
  /* 5. cadres qui suspendent une poutre posée dessus */
  if(o.sus&&o.sus.n){const S=o.sus,W=370,H=214,xm=185,w=24,y0=40,y1=146;let s=X.r(20,y0,330,y1-y0)+`<rect x="${xm-w}" y="${y0}" width="${2*w}" height="${(y1-y0)*.78}" fill="#dfe5e8" stroke="${KD}"/>`+X.p(`M24,${y1-9}H346`,BD16,2.6)+X.p(`M24,${y0+9}H346`,'#8a949b',1.6),n=Math.min(S.n,6);
    for(const q of[-1,1])for(let i=0;i<n;i++)s+=X.p(`M${xm+q*(w+14+i*13)},${y0+5}V${y1-5}`,GD16,2);s+=X.p(`M${xm},${y0-28}V${y0-4}m-4,-7l4,7l4,-7`,'#0b4f66',1.6)+X.t(xm+8,y0-14,`P = ${f(S.P,0)} kN`,'#0b4f66','start')+X.h(xm+w+1,xm+w+14,y1+16,'50',GD16,1)+X.t(xm+w+36,y1+32,`${S.n}Φ${S.d}@50`,GD16,'start')+X.t(xm-w-36,y1+32,`${S.n}Φ${S.d}@50`,GD16,'end');
    F.push(fg16(t('Cadres en plus, de chaque côté'),eN('§9.2.5'),W,H,s,t('Ils remontent la charge de la poutre portée jusqu’en haut de celle-ci. Ils s’ajoutent aux cadres du tranchant.')));}
  return F;}
/* recouvrement décalé : toutes les barres peuvent se recouvrir, l0 = 1,5 lb (§8.7.3) */
function dreE(D,d,haut){const W=460,H=172,X=D16,ll=rcE(d,D),lb=eLb(D,d,D.fyd),l2=Math.ceil(Math.max(1.5*eLb(D,d,D.fyd,1),15*d,200)/10)*10;let s=X.p('M20,50H190M110,56H440',BD16,2.6)+X.p('M20,104H360M280,110H440',BD16,2.6)+X.h(110,190,30,`l0 = ${n16(ll)}`,BD16)+X.h(280,360,136,`l0 = ${n16(ll)}`,BD16,1)+X.h(190,280,82,`≥ 0,3 l0 = ${n16(.3*ll)}`);
  return fg16(t('Recouvrement, barre de {0}',d),eN('§8.7.2, §8.7.3'),W,H,s,`l0 = 1,5 × ${n16(lb)} → ${n16(ll)} mm.${haut?` ${t('En haut de la poutre, le béton tient moins bien la barre : {0} mm.',n16(l2))}`:''}`);}
/* ---------- poteau ---------- */
function dkzE(o){const{D,c,n,d,cad,rec}=o,X=D16,F=[],k=n/4+1;
  {const W=370,H=346,xa=130,xb=214,yf=286,y1=yf-112;let s=X.r(40,yf,270,28)+X.r(xa,24,xb-xa,yf-24)+X.p(`M${xa-6},24l${(xb-xa)/2+3},-5 6,10 ${(xb-xa)/2+3},-5`,KD,1);s+=X.p(`M${xa+12},${yf+22}V${y1}M${xb-12},${yf+22}V${y1}`,'#b57d00',2.6)+X.p(`M${xa+18},${yf-3}V26M${xb-18},${yf-3}V26`,BD16,2.6)+X.v(y1,yf,xa-16,`l0 = ${n16(rec)}`,'#b57d00');
    for(let y=yf-7;y>34;y-=y>y1-2?14:26)s+=X.p(`M${xa+5},${y}H${xb-5}`,GD16,1.1);s+=X.h(xa,xb,yf+40,n16(c),0,1)+X.t(xb+16,yf-50,`Φ${cad.d}@${cad.s1}`,GD16,'start',13)+X.t(xb+16,90,`Φ${cad.d}@${cad.s}`,GD16,'start',13)+X.t(xb+16,52,`${n}Φ${d}`,BD16,'start',13);
    F.push(fg16(t('Recouvrement des barres du poteau'),eN('§8.7.3, §9.5.3'),W,H,s,`l0 = 1,5 × ${n16(eLb(D,d,D.fyd))} → ${n16(rec)} mm, ${t('toutes les barres au même niveau')}. ${t('Cadres serrés à {0} mm sur tout le recouvrement : 0,6 × {1}.',cad.s1,cad.s)}`));}
  {const W=370,H=250,s0=170,x0=40,y0=30,K=s0/c,a=(D.cn+cad.d/2)*K,r=Math.max(4,d*K/2);let s=X.r(x0,y0,s0,s0)+`<rect x="${x0+a}" y="${y0+a}" width="${s0-2*a}" height="${s0-2*a}" rx="5" fill="none" stroke="${GD16}" stroke-width="2"/>`;const e=a+r+2,pt=(u,v)=>[x0+s0/2+u*(s0/2-e),y0+s0/2+v*(s0/2-e)],P=eCol(n),m=(u,v)=>pt(u,v).map(z=>z.toFixed(1)).join(',');
    if(n===8)s+=`<polygon points="${[m(0,-1),m(1,0),m(0,1),m(-1,0)].join(' ')}" fill="none" stroke="${GD16}" stroke-width="1.4"/>`;else if(n>8)for(const v of[...new Set(P.map(p=>p[0]))].filter(v=>Math.abs(v)<.99))s+=X.p(`M${m(v,-1)}L${m(v,1)}M${m(-1,v)}L${m(1,v)}`,GD16,1.3);
    for(const[u,v]of P){const[x,y]=pt(u,v);s+=cE(x,y,r.toFixed(1),BD16);}s+=X.p(`M${x0+a+3},${y0+a+3}l14,14M${x0+a+9},${y0+a-1}l14,14`,GD16,1.8)+X.h(x0,x0+s0,y0+s0+22,n16(c),0,1)+X.t(x0+s0+14,y0+24,`${n}Φ${d}`,BD16,'start',13)+X.t(x0+s0+14,y0+46,`Φ${cad.d}@${cad.s1}/${cad.s}`,GD16,'start',13)+X.t(x0+s0+14,y0+72,`${t('Enrobage')} ${D.cn}`,0,'start')+X.t(x0+s0+14,y0+92,`135°, 10Φ = ${10*cad.d}`,GD16,'start');
    F.push(fg16(t('Coupe du poteau'),eN('§8.5, §9.5.3'),W,H,s,t('Aucune barre à plus de 150 mm d’une barre tenue par un cadre.')));}
  return F;}
/* ---------- dalle ---------- */
function ddaE(o){const{D,h}=o,X=D16,F=[],B=o.bas.filter(x=>lirePas(x)),db=Math.max(0,...B.map(dmE)),lg=Math.max(10*db,100);if(!B.length)return F;
  if(o.riv){const W=380,H=196,xa=84,xb=136,y0=58,th=42,ax=(xa+xb)/2,xr=o.rnu?xb:ax,E=o.bout,pi=E&&E.pied,mu=o.mur,xe=xa+9,xf=o.ancR!=null&&!E?Math.min(xb-8,Math.max(xa+9,xb-(xb-xa)*o.ancR/o.bs)):xe;let s=X.r(xa,y0,xb-xa,112)+X.r(xb,y0,214,th)+X.z(350,y0,y0+th);
    s+=X.p(`M262,${y0+9}H${xa+9}v${o.legR>h?48:th-16}`,RD16,2.4)+X.p(`M${xr},${y0-22}V${y0+6}M262,${y0-22}V${y0+13}`,'#7a868e',.8,'stroke-dasharray="4 3"')+X.h(xr,262,y0-15,mm16(o.rl),RD16)+X.t(306,y0+18,tx(o.riv),RD16);
    s+=X.p(`M346,${y0+th-8}H${xf}${pi?'v-20':''}`,BD16,2.4)+X.t(250,y0+th+18,tx(o.basR||B[0]),BD16)+X.v(y0+9,y0+(o.legR>h?57:th-7),xa-8,n16(o.legR),RD16)+X.h(xf,xb,y0+88,n16(E?E.dis:o.ancR),BD16,1);
    F.push(fg16(t('Bord de rive de la dalle'),eN('§8.4.4, §9.3.1.2'),W,H,s,`${t('Barres du bas')} : ${E?`lbd = ${n16(E.lb)} mm, ${t('place')} ${n16(E.dis)} mm, ${pi?t('pied de {0} mm',n16(pi)):t('tout droit')}`:t('{0} mm depuis le nu, au moins max(10Φ ; 100) = {1} mm',n16(o.ancR),n16(lg))}. ${t('Barres du haut')} : ${t(o.rnu?'longueur depuis le nu':'longueur depuis l’axe')}.`,'d'));}
  if(o.sup&&o.lch){const W=460,H=204,xm=230,w=22,y0=58,th=42,xl=o.nu?xm+w:xm,L=140;let s=X.r(14,y0,432,th)+X.r(xm-w,y0,2*w,104)+X.z(14,y0,y0+th)+X.z(446,y0,y0+th)+X.p(`M${xm-L},${o.leg?y0+th-7:y0+9}V${y0+9}H${xm+L}V${o.leg?y0+th-7:y0+9}`,RD16,2.4);const bi=xm-w+Math.min(2*w-3,2*w*o.anc/o.bs);
    s+=X.p(`M18,${y0+th-8}H${bi}`,BD16,2.4)+X.p(`M442,${y0+th-8-(bi>xm-1?5:0)}H${2*xm-bi}`,BD16,2.4);if(o.rep)for(let x=xm-L+16;x<xm+L;x+=26)if(Math.abs(x-xm)>w+4)s+=cE(x,y0+14,2.2,'#7a868e');
    s+=X.p(`M${xm},${y0-34}V${y0+116}`,'#7a868e',.8,'stroke-dasharray="9 3 2 3"')+X.p(`M${xm+L},${y0-22}V${y0+6}`,'#7a868e',.8,'stroke-dasharray="4 3"')+X.h(xl,xm+L,y0-15,mm16(o.lch),RD16)+X.t(150,y0-9,tx(o.sup),RD16)+X.t(80,y0+th+18,tx(o.basI||B[0]),BD16)+(o.leg?X.v(y0+9,y0+th-7,xm+L+20,n16(o.leg),RD16,1):'')+(o.rep?X.t(xm+110,y0+th+18,tx(o.rep),'#5b666e'):'')+X.h(xm-w,bi,y0+92,n16(o.anc),BD16,1);
    F.push(fg16(t('Appui intérieur de la dalle'),eN('§8.4.4, §9.3.1'),W,H,s,`${t(o.nu?'En haut : longueur depuis le nu.':'En haut : longueur depuis l’axe.')} ${t('En bas : {0} mm dans l’appui, au moins 10Φ = {1} mm.',n16(o.anc),n16(10*db))}`,'d'));}
  if(o.rec!==0)F.push(dreE(D,db,0));return F;}
/* ---------- semelle ---------- */
function dseE(R){const D=R.D,o=R.o,A=R.at,X=D16,W=420,H=330,x0=40,x1=330,y1=292,y0=212,cx=(x0+x1)/2,w=34,u=o.sens.x,v=o.sens.y,cr=u.cro||v.cro,B=u.cro?u:v.cro?v:u;let s=X.r(x0,y0,x1-x0,y1-y0)+X.r(cx-w,56,2*w,y0-56)+X.p(`M${cx-w-6},56l${w+3},-5 6,10 ${w+3},-5`,KD,1);
  s+=X.p(`M${x0+9},${cr?y1-44:y1-11}V${y1-11}H${x1-9}V${cr?y1-44:y1-11}`,BD16,2.6);for(let x=x0+22;x<x1-10;x+=24)s+=cE(x,y1-18,2.8,'#1f7a8c');
  for(const q of[-1,1])s+=X.p(`M${cx+q*(w-10)},100V${y1-24}h${q*34}`,'#b57d00',2.6);for(const y of[y0+14,y0+40])s+=X.p(`M${cx-w+6},${y}H${cx+w-6}`,GD16,1.2);
  s+=X.v(100,y0,cx+w+18,mm16(A.rec),'#b57d00',1)+X.v(y0,y1-24,cx+w+18,`${n16(A.hv)} ≥ lbd = ${n16(A.lb)}`,'#b57d00',1)+X.t(cx-w-12,96,`${A.n}Φ${A.d}`,'#b57d00','end',13)+X.t(x0+10,y0-9,tx(u.prop)+(v.prop!==u.prop?` · ${tx(v.prop)}`:''),BD16,'start',13)+X.v(y0,y1,x0-10,n16(D.h))+(cr?X.v(y1-44,y1-11,x1+14,n16(B.cro),BD16,1):'')+X.h(cx-w,cx+w,y1+20,n16(D.bc||R.o.F.c),0,1)+X.t(cx-w-26,y1-32,`${t('pied')} ${n16(A.pied)}`,'#b57d00','end');
  return[fg16(t('Coupe de la semelle et attentes du poteau'),eN('§8.4.4, §8.7.3, §9.8.2'),W,H,s,`${t('Bout des barres')} : lbd = ${n16(B.anc.lb)} mm, ${t('place')} ${n16(B.anc.dis)} mm, ${t(B.cro?'à relever le long du bord':'tout droit')}. ${t('Attentes : {0} mm au-dessus de la semelle, pied posé sur les barres du bas.',n16(A.rec))}`)];}
/* ---------- l'élément ouvert, modèle par modèle ---------- */
function xdE(id){const R=XM.R,D=R.D,n=XM.n;if(id==='se'||n===8)return R.F&&R.F.at&&R.F.o&&R.F.o.sens?dseE(R.F):n===8&&R.at&&R.o&&R.o.sens?dseE(R):[];
  if(id==='po'){const C=R.po;return C&&C.nb?dkzE({D,c:C.a,n:C.nb,d:C.fi,cad:C.cad,rec:R.F.at.rec}):[];}
  if(n===7&&id==='da'){const o=R.da,s=Math.min(D.ss[0],D.ss[D.ss.length-1]);return ddaE({D,h:D.hs,bs:D.b_sec,bas:[o.rv.prop,o.it&&o.it.prop].filter(Boolean),basI:(o.it||o.rv).prop,riv:o.bd.prop,rl:s/4,legR:100,ancR:D.b_sec/2+60,sup:o.ap.prop,lch:o.lch,anc:D.b_sec/2+60});}
  if((n===7||n===10)&&R[id]&&R[id].rv){const Q=R[id],lt=Q.lbd||Math.min(Q.L?Math.min(Q.L[0],Q.L[Q.n-1]):Q.l/1000)*200;return dpoE({D,b:Q.b,h:Q.h,ap:Q.ap,sur:id==='ps'?'pp':'po',inf:Q.rv.prop,inf2:Q.it&&Q.it.prop,bout:Q.bout,top:Q.bd.prop,leg:12,lt,sup:Q.un?null:Q.sup.prop,lch:Q.un?0:Q.lch,api:Q.ap,mont:'2Φ12',etr:Q.etr.prop,nb:Q.etr.nb,sus:Q.sus});}
  if(n===10||n===13){const O=R.da,bs=n===13?D.b:Math.max(D.b_x,D.b_y),T=O.T.find(x=>x.id===id),ap=id==='ap';if(!T&&!ap&&n===10)return[];if(T||ap){const S=[O.sx,O.sy].filter(Boolean),q=S.length?S.reduce((a,b)=>b.M>a.M?b:a):null,Z=T||O.T[0],bas=[Z.s.prop,Z.l.prop],d=Math.max(...bas.map(dmE)),an=Math.max(10*d,bs/2),A=(O.A||[]).map(a=>a.ext),L=(O.B||[]).map(b=>b.ln);
    return ddaE({D,h:D.hs,bs,bas,riv:ap||Z.typ!=='intérieur'?(n===13?R.riv:O.bo).prop:null,rl:n===13?R.lch-D.bk/2:Math.max(0,...L),rnu:1,legR:n===13?15*dmE(R.riv.prop):D.hs-2*D.cn,ancR:n===13?Math.max(10*d,D.bk/2):an,sup:q&&q.prop,lch:n===13?R.lch:Math.max(0,...A),leg:D.hs-2*D.cn,anc:an,rep:n===13?`Φ${R.rpo.d}@${R.rpo.s}`:'Φ8@250',rec:T?1:0});}
    const J=R.J.find(x=>x.id===id),K=R.K.find(x=>x.id===id);if(J)return dpoE({D,b:D.b,h:D.h,ap:D.bk,sur:'pp',inf:J.inf.prop,bout:J.bout,top:J.mon,leg:15,lt:0,etr:J.etr.prop,nb:J.etr.nb,mid:J.mid,sus:J.sus});
    if(K)return dpoE({D,b:D.bk,h:D.hk,ap:D.poteau,sur:'po',inf:K.inf.prop,bout:Object.assign({},K.bout,{pied:Math.max(K.bout.pied,15*dmE(K.inf.prop))}),top:K.riv.prop,leg:15,lt:K.lrv,nu:1,sup:K.sup&&K.sup.prop,lch:K.lch,api:D.poteau,mont:K.mon,etr:K.etr.prop,nb:K.etr.nb,mid:K.mid,sus:K.sus});return[];}
  if(n===11){if(id==='rep')return[];const i=+id.slice(2),N=R.n,s=id[0]==='s',e=s?i===0||i===N:0,rv=s?(e&&!R.lc[i?1:0]?i:null):i===0&&!R.lc[0]?0:i===N-1&&!R.lc[1]?N:null,mi=s?(e?null:i):i>0?i:i+1<N?i+1:null,g=k=>R.T[Math.min(N-1,Math.max(0,k))].prop,W=j=>R.wS(j),Tb=s?[g(i-1),g(i)]:[R.T[i].prop],d=Math.max(...Tb.map(dmE)),u=rv!=null?R.S[rv]:null,m=mi!=null&&R.S[mi]&&!R.S[mi].bal?R.S[mi]:null,leg=R.h-2*D.cn;
    return ddaE({D,h:R.h,bs:m?W(mi):W(rv||0),bas:Tb,riv:u&&u.prop,rl:u&&u.len,rnu:1,legR:leg,bout:u&&R.bout[rv?1:0],mur:u&&R.kind(rv)==='mur',sup:m&&m.prop,lch:m&&m.len,nu:1,leg,anc:m?Math.max(10*d,W(mi)/2):0,rep:R.rep.prop});}
  if(n===12){const A=id==='at'?R.at:id==='pt'?R.pt:null;if(A){const d=dmE(A.inf.prop);return ddaE({D,h:A.h,bs:D.bt,bas:[A.inf.prop],riv:A.sup.prop,rl:A.len,rnu:1,legR:id==='at'?15*dmE(A.sup.prop):A.h-2*D.cn,ancR:Math.max(10*d,D.bt/2),rec:id==='at'?0:1});}
    const T=id==='xl'?R.xl:R[id];if(T&&T.inf&&T.etr)return dpoE({D,b:T.b,h:T.h,ap:T.a,sur:id==='xl'?'pp':'mur',inf:T.inf.prop,bout:T.bout,top:T.sup,leg:id==='xl'?15:12,lt:0,etr:T.etr.prop,nb:T.etr.nb,mid:T.mid,sus:T.sus});}
  return[];}
/* une ligne de plus à la fin de la page de calcul */
function lxE(h,id){let F=[];try{F=xdE(id);}catch(e){F=[];}if(!F.length)return h;return h+l6('dt16',nl16(h),t('Détails cotés'),t('arrêts, ancrages, crochets et recouvrements'),F.length>1?t('{0} dessins',F.length):t('1 dessin'),`<div class="dts16">${F.join('')}</div><p class="mut stx">${t('Dessins hors échelle, cotes en mm.')}</p>`,'');}
