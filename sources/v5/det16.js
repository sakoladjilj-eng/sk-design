/* ================= Détails cotés : arrêts, ancrages, crochets et recouvrements, dessinés avec les nombres du projet =================
   Les longueurs viennent de regles16.js (16G101-1 et GB 50010). Chaque dessin a son titre, la page de l'atlas et ses cotes en mm. */
const RD16='#c0392b',BD16='#1f5fa8',GD16='#1e8a5a',KD='#55606b';
/* petits outils de dessin */
const D16={
  t:(x,y,s,c,a,z)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" style="font-size:${z||12}px;fill:${c||'#26333b'};text-anchor:${a||'middle'};paint-order:stroke;stroke:#fff;stroke-width:3px"${c===GD16?' data-ac="e"':''}>${s}</text>`,
  p:(d,c,w,x)=>`<path d="${d}" fill="none" stroke="${c||KD}" stroke-width="${w||1.2}" stroke-linejoin="round" stroke-linecap="round" ${x||''}/>`,
  r:(x,y,w,h,x2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#eceff1" stroke="${KD}" stroke-width="1" ${x2||''}/>`,
  /* cote horizontale, puis verticale */
  h:(x0,x1,y,s,c,ab)=>{const m=(x0+x1)/2;return D16.p(`M${x0},${y}H${x1}M${x0},${y-5}v10M${x1},${y-5}v10M${x0-3},${y+3}l6,-6M${x1-3},${y+3}l6,-6`,c||'#7a868e',.9)+D16.t(m,ab?y+15:y-6,s,c);},
  v:(y0,y1,x,s,c,dr)=>D16.p(`M${x},${y0}V${y1}M${x-5},${y0}h10M${x-5},${y1}h10M${x-3},${y0+3}l6,-6M${x-3},${y1+3}l6,-6`,c||'#7a868e',.9)+D16.t(x+(dr?6:-6),(y0+y1)/2+4,s,c,dr?'start':'end'),
  /* trait de rupture vertical */
  z:(x,y0,y1)=>`<path d="M${x},${y0-4}V${(y0+y1)/2-7}l-5,4 10,6 -5,4V${y1+4}" fill="none" stroke="${KD}" stroke-width="1"/>`};
const fg16=(ti,pg,w,h,s,nt,ac)=>`<figure class="dt16"><svg viewBox="0 0 ${w} ${h}" data-ac="${ac||'l'}" role="img" aria-label="${esc(ti)}">${s}</svg><figcaption><b>${esc(ti)}</b><span>${pg}</span>${nt?`<small>${dc6(nt)}</small>`:''}</figcaption></figure>`;
const pg16d=(p,g)=>`${g?g+' · ':''}16G101-1 p. ${p}`;
/* ---------- poutre ---------- */
function dpo16(o){const{D,b,h,hc,ln,KL}=o,F=[],X=D16,dB=Math.max(...o.inf.map(dm)),dH=Math.max(0,...o.sup.map(dm))||12,li=o.sup.some(x=>(lits(x,b,true)[1]||[]).length),sB=o.inf.reduce((a,x)=>as16(x)>as16(a)?x:a,o.inf[0]),sH=o.sup.reduce((a,x)=>as16(x)>as16(a)?x:a,o.sup[0]),e=o.et.filter(x=>x&&lireZ(x.txt)).reduce((a,x)=>!a||x.V>a.V?x:a,null),z=e&&lireZ(e.txt),ds=z?z.d:8,mo=o.mont&&!/^—/.test(o.mont)?o.mont:'';
  /* 1. appui de rive */
  {const W=370,H=246,xa=78,xc=140,y0=62,y1=150,x1=340,d=KL?Math.max(dB,dH):(o.dBout||dH),hz=hc-o.rec;let s=X.r(xa,KL?22:y0,xc-xa,KL?190:y1-y0+26)+X.r(xc,y0,x1-xc,y1-y0)+X.z(x1,y0,y1);
    s+=X.p(`M${x1-4},${y0+10}H${xa+9}v46`,RD16,2.4)+X.t(238,y0+26,KL?tx(sH):tx(mo||sH),RD16);
    if(KL)s+=X.p(`M${x1-4},${y1-10}H${xa+17}v-40`,BD16,2.4);else s+=X.p(`M${x1-4},${y1-10}H${xc-42}`,BD16,2.4);
    s+=X.t(238,y1-17,tx(sB),BD16)+X.h(xa+9,xc,y0-(KL?48:12)+(KL?0:0),`${hc} − ${o.rec} = ${n16(hz)}`)+X.v(y0+10,y0+56,xa-8,`15d = ${15*d}`,RD16);
    s+=KL?X.v(y1-50,y1-10,xa-8,`15d = ${15*dB}`,BD16):X.h(xc-42,xc,y1+40,`12d = ${12*dB}`,BD16,1);
    if(KL)s+=X.h(xa,xc,224,`hc = ${hc}`,0,1);
    F.push(fg16(t(KL?'Appui de rive sur poteau':'Appui de rive sur la poutre porteuse'),pg16d(KL?'84-85':'89',KL?'GB 50010 §9.3.4':'GB 50010 §9.2.2'),W,H,s,KL?`${t('partie droite')} ≥ 0,4 lab = ${n16(.4*lab16(d,D).b)} mm`:`${t('partie droite')} ≥ 0,35 lab = ${n16(.35*lab16(d,D).b)} mm`));}
  /* 2. appui intérieur */
  if(o.arr&&o.arr.length||o.ap!=null){const W=460,H=250,xm=230,w=KL?26:20,y0=70,y1=158,a1=o.arr&&o.arr[0]?o.arr[0][1]:ln/3,a2=o.arr&&o.arr[1]?o.arr[1][1]:null,K=150/Math.max(a1,a2||0),L1=a1*K,L2=a2?a2*K:0,A=Math.min(64,Math.max(w+14,(o.ap||0)*.075));
    let s=X.r(14,y0,432,y1-y0)+X.r(xm-w,KL?34:y0,2*w,KL?178:y1-y0+24)+X.z(14,y0,y1)+X.z(446,y0,y1);
    s+=X.p(`M18,${y0+9}H442`,'#8a949b',1.3,'stroke-dasharray="6 3"')+X.p(`M${xm-w-L1},${y0+14}H${xm+w+L1}`,RD16,2.6);
    if(a2)s+=X.p(`M${xm-w-L2},${y0+24}H${xm+w+L2}`,RD16,2.6);
    s+=X.h(xm+w,xm+w+L1,y0-10,mm16(a1),RD16)+(a2?X.h(xm-w-L2,xm-w,y0-10,mm16(a2),RD16):X.h(xm-w-L1,xm-w,y0-10,mm16(a1),RD16));
    s+=X.t(xm+w+75,y0+(a2?42:32),tx(sH),RD16);if(mo)s+=X.t(62,y0+27,tx(mo),'#5b666e');
    s+=X.p(`M18,${y1-9}H${xm-w+A}`,BD16,2.4)+X.p(`M442,${y1-15}H${xm+w-A}`,BD16,2.4);if(o.ap!=null)s+=X.h(xm-w,xm-w+A,y1+(KL?26:42),mm16(o.ap),BD16,1);s+=X.t(80,y1-16,tx(sB),BD16);
    if(z){for(let i=0;i<4;i++)for(const q of[-1,1])s+=X.p(`M${xm+q*(w+8+i*13)},${y0+5}V${y1-5}`,GD16,1.1);s+=X.h(xm+w,xm+w+8,y1+18,'50',GD16,1)+X.t(xm+w+62,y1+33,tx(e.txt),GD16,'start');}
    F.push(fg16(t('Appui intérieur : arrêt des barres'),pg16d(KL?'84-85':'89','GB 50010 §9.2.3'),W,H,s,`${a2?`${t('1er lit')} ln / 3, ${t('2e lit')} ln / 4, ${t('depuis le nu')}. `:`ln / 3 ${t('depuis le nu')}. `}${o.ap!=null?(KL?`${t('Barres du bas')} : max(la ; 0,5 hc + 5d).`:`${t('Barres du bas')} : 12d.`):''}`));}
  /* 3. coupe et crochet */
  {const W=370,H=248,K=Math.min(170/h,150/b),bw=b*K,hh=h*K,x0=64,y0=30,c=(D.cB||20)*K,p=o.peau;let s=X.r(x0,y0,bw,hh)+`<rect x="${x0+c}" y="${y0+c}" width="${bw-2*c}" height="${hh-2*c}" rx="4" fill="none" stroke="${GD16}" stroke-width="1.8"/>`;
    const row=(L,y,up,cl)=>L.forEach((l,i)=>l.forEach((d,q)=>{const r=Math.max(2.6,d*K/2),x=x0+c+4+r+(bw-2*c-8-2*r)*(l.length>1?q/(l.length-1):.5);s+=`<circle cx="${x.toFixed(1)}" cy="${(y+(up?1:-1)*i*13).toFixed(1)}" r="${r.toFixed(1)}" fill="${cl}"/>`;}));
    row(lits(sH,b,true),y0+c+8,1,RD16);row(lits(sB,b,false),y0+hh-c-8,0,BD16);
    if(p){for(let q=1;q<=p[0];q++){const y=y0+hh*(D.h_dalle+(h-D.h_dalle-60)*q/(p[0]+1))/h;for(const x of[x0+c+5,x0+bw-c-5])s+=`<circle cx="${x}" cy="${y}" r="3" fill="#8a5a00"/>`;s+=X.p(`M${x0+c+2},${y+4}H${x0+bw-c-2}`,GD16,1.1);if(q===1)s+=X.t(x0+bw+8,y+4,`G${2*p[0]}Φ${p[1]}`,'#8a5a00','start');}}
    s+=X.p(`M${x0+c+3},${y0+c+3}l15,15M${x0+c+9},${y0+c-1}l15,15`,GD16,1.8)+X.h(x0,x0+bw,y0+hh+24,`b = ${b}`,0,1)+X.v(y0,y0+hh,x0-14,`${h}`);
    /* crochet agrandi */
    const hx=262,hy=62;s+=X.p(`M${hx+88},${hy}H${hx+16}q-16,0 -16,16V${hy+86}`,GD16,3)+X.p(`M${hx},${hy+30}V${hy+14}q2,-16 17,-9l44,44`,GD16,3)+`<circle cx="${hx+17}" cy="${hy+18}" r="8" fill="${RD16}"/>`+X.p(`M${hx+24},${hy-2}l40,40`,'#7a868e',.9)+X.t(hx+48,hy+72,`${Math.max(10*ds,75)}`,GD16,'middle',14)+X.t(hx+48,hy+88,'max(10d ; 75)',GD16,'middle',10.5)+X.t(hx+50,hy-12,'135°',GD16,'middle',13);
    F.push(fg16(t('Coupe et crochet des étriers'),pg16d('62, 88, 90','GB 50010 §9.2.13'),W,H,s,`${t('Enrobage')} ${D.cB} mm. ${t('Étriers')} ${e?tx(e.txt):`Φ${ds}`}.${p?` ${t('Armatures de peau ancrées de')} 15d = ${15*p[1]} mm${o.ep?`, ${t('épingles')} Φ${o.ep.d}@${o.ep.s}`:''}.`:''}`));}
  /* 4. jonction des barres longues */
  if(o.long>12000||o.long==null)F.push(dre16(D,Math.max(dB,12)),...(mo&&KL?[]:[]));
  /* 5. suspension */
  if(o.sus&&o.susP){const W=370,H=200,s0=dm(o.susP);let s=X.r(20,40,330,96)+X.r(168,52,34,84)+X.p('M52,54H104L150,124H220L266,54H318',RD16,2.6)+X.h(266,318,30,`20d = ${20*s0}`,RD16)+X.h(150,220,156,`b + 2 × 50`,0,1)+X.t(110,112,`${o.sus.al||45}°`)+X.t(286,118,tx(o.susP),RD16);
    F.push(fg16(t('Barres de suspension'),pg16d('88','GB 50010 §9.2.11'),W,H,s,''));}
  return F;}
/* recouvrement décalé, ou manchon au-delà de 25 mm */
function dre16(D,d,dal){const W=460,H=170,X=D16,l=lab16(d,D,dal?D.acier_dalle:0),ll=Math.max(300,1.2*l.la);let s='';
  if(d>25&&!dal){for(const[y,x]of[[56,150],[96,320]])s+=X.p(`M20,${y}H440`,BD16,3)+`<rect x="${x-20}" y="${y-8}" width="40" height="16" rx="3" fill="#dfe5e8" stroke="${KD}"/>`;s+=X.h(150,320,130,`≥ 35d = ${35*d}`,0,1);return fg16(t('Jonction par manchon, barre de {0}',d),pg16d('59','GB 50010 §8.4.2'),W,H,s,t('Au-delà de 25 mm, une barre tendue ne se recouvre pas.'));}
  s+=X.p('M20,50H190M110,56H440',BD16,2.6)+X.p('M20,104H360M280,110H440',BD16,2.6)+X.h(110,190,30,`ll = ${n16(ll)}`,BD16)+X.h(280,360,136,`ll = ${n16(ll)}`,BD16,1)+X.h(150,320,82,`≥ 1,3 ll = ${n16(1.3*ll)}`);
  return fg16(t('Recouvrement, barre de {0}',d),pg16d('60-61','GB 50010 §8.4.3'),W,H,dc6(s),t('Un quart des barres au plus au même endroit. Dans cette zone, étriers à {0} mm au plus.',Math.min(100,5*d)));}
/* ---------- poteau ---------- */
function dkz16(o){const{D,c,prop,T}=o,X=D16,F=[],g=groupes(prop),n=nb16(prop),d=dm(prop),z=lirePas(T)||{d:8,s:200},k=n/4+1,ll=rc50(d,D),man=d>25,sr=Math.min(100,5*d);
  {const W=360,H=330,xa=130,xb=214,yf=286;let s=X.r(40,yf,270,26)+X.r(xa,24,xb-xa,yf-24)+X.p(`M${xa-6},24l${(xb-xa)/2+3},-5 6,10 ${(xb-xa)/2+3},-5`,KD,1);const y1=yf-92,g2=y1-28,y2=g2-92;
    if(man){s+=X.p(`M${xa+14},${yf+20}V26M${xb-14},${yf+20}V26`,BD16,2.6);for(const[x,y]of[[xa+14,yf-60],[xb-14,yf-150]])s+=`<rect x="${x-6}" y="${y-13}" width="12" height="26" rx="2" fill="#dfe5e8" stroke="${KD}"/>`;s+=X.v(yf-150,yf-60,xb+26,`≥ 35d = ${35*d}`,0,1);}
    else{s+=X.p(`M${xa+12},${yf+20}V${y1}M${xa+18},${yf-2}V26`,BD16,2.4)+X.p(`M${xb-12},${yf+20}V${y2}M${xb-18},${g2}V26`,BD16,2.4)+X.v(y1,yf,xa-16,`ll = ${n16(ll)}`,BD16)+X.v(y2,g2,xb+18,`ll = ${n16(ll)}`,BD16,1)+X.v(g2,y1,xb+18,`≥ 0,3 ll = ${n16(.3*ll)}`,0,1);}
    for(let y=yf-10;y>34;y-=(!man&&y>y2-4)?14:26)s+=X.p(`M${xa+5},${y}H${xb-5}`,GD16,1.1);
    s+=X.h(xa,xb,yf+38-(0),`${c}`,0,1).replace(/$/,'')+X.t(xa-16,50,tx(T),GD16,'end')+(man?'':X.t(xb+18,yf-16,`Φ${z.d}@${Math.min(z.s,sr)}`,GD16,'start'))+X.t(xb+18,50,tx(prop),BD16,'start');
    F.push(fg16(t(man?'Jonction des barres du poteau':'Recouvrement des barres du poteau'),pg16d('60-63','GB 50010 §8.4.3, §8.4.4'),W,H+18,dc6(s),man?t('Une barre sur deux à chaque niveau.'):`ll = 1,4 la. ${t('Une barre sur deux à chaque niveau. Cadres à {0} mm au plus dans la zone de recouvrement.',sr)}`));}
  {const W=360,H=250,s0=170,x0=40,y0=30,K=s0/c,a=(D.cB+z.d/2)*K,r=Math.max(4,d*K/2);let s=X.r(x0,y0,s0,s0)+`<rect x="${x0+a}" y="${y0+a}" width="${s0-2*a}" height="${s0-2*a}" rx="5" fill="none" stroke="${GD16}" stroke-width="2"/>`;const u=i=>a+r+2+(s0-2*(a+r+2))*i/(k-1);
    for(let i=1;i<k-1;i++)s+=X.p(`M${x0+u(i)-r-1},${y0+a+3}V${y0+s0-a-3}`,GD16,1.3)+X.p(`M${x0+a+3},${y0+u(i)-r-1}H${x0+s0-a-3}`,GD16,1.3);
    for(let i=0;i<k;i++)for(const[p,q]of i&&i<k-1?[[i,0],[i,k-1],[0,i],[k-1,i]]:[[i,0],[i,k-1]])s+=`<circle cx="${(x0+u(p)).toFixed(1)}" cy="${(y0+u(q)).toFixed(1)}" r="${r}" fill="${BD16}"/>`;
    s+=X.h(x0,x0+s0,y0+s0+22,`${c}`,0,1)+X.t(x0+s0+14,y0+24,tx(prop),BD16,'start',13)+X.t(x0+s0+14,y0+46,tx(T),GD16,'start',13)+X.t(x0+s0+14,y0+72,`${t('Enrobage')} ${D.cB}`,0,'start')+X.t(x0+s0+14,y0+92,`135°, ${Math.max(10*z.d,75)} mm`,GD16,'start');
    F.push(fg16(t('Coupe du poteau'),pg16d('62, 65-66','GB 50010 §9.3.2'),W,H,s,''));}
  return F;}
/* ---------- dalle ---------- */
function dda16(o){const{D,h}=o,X=D16,F=[],B=o.bas.map(lirePas).filter(Boolean),b0=o.bas.find(x=>lirePas(x)),h0=(o.haut||[]).find(x=>lirePas(x)),db=Math.max(...B.map(x=>x.d)),bs=o.br||o.bs;if(!bs||!b0)return F;
  if(o.riv){const q=lirePas(o.riv),W=370,H=180,xa=84,xb=136,y0=52,th=40;let s=X.r(xa,y0,xb-xa,110)+X.r(xb,y0,214,th)+X.z(350,y0,y0+th);const rl=o.rl;
    s+=X.p(o.mur?`M${xa+8},${y0+th-6}V${y0+9}H250v${th-14}`:`M${xa+8},${y0+58}V${y0+9}H250v${th-14}`,RD16,2.4)+X.p(`M346,${y0+th-8}H${(xa+xb)/2}`,BD16,2.4)+X.t(286,y0+22,tx(o.riv),RD16)+X.t(240,y0+th+17,tx(b0),BD16)+(rl?X.h(xb,250,y0-12,mm16(rl),RD16):'')+(o.mur?'':X.v(y0+9,y0+58,xa-8,`15d = ${15*q.d}`,RD16))+X.h((xa+xb)/2,xb,y0+82,`${n16(o.anc||Math.max(5*db,bs/2))}`,BD16,1);
    F.push(fg16(t('Bord de rive de la dalle'),pg16d('40, 43','GB 50010 §9.1.6'),W,H,s,`${t('Barres du bas')} : ≥ 5d ${t('et jusqu’à l’axe de l’appui')}.${rl?` ${t('Barres du haut')} : ${o.rlx||'l0 / 4'} ${t('depuis le nu')}.`:''}`,'d'));}
  if(h0&&o.chL){const W=460,H=200,xm=230,w=22,y0=54,th=40;let s=X.r(14,y0,432,th)+X.r(xm-w,y0,2*w,106)+X.z(14,y0,y0+th)+X.z(446,y0,y0+th)+X.p(`M90,${y0+th-6}V${y0+9}H370V${y0+th-6}`,RD16,2.4)+X.p(`M18,${y0+th-8}H${xm-3}M442,${y0+th-8}H${xm+3}`,BD16,2.4);
    for(let x=104;x<360;x+=26)if(Math.abs(x-xm)>w+4)s+=`<circle cx="${x}" cy="${y0+14}" r="2.2" fill="#7a868e"/>`;
    s+=X.p(`M${xm},${y0-32}V${y0+118}`,'#7a868e',.8,'stroke-dasharray="9 3 2 3"')+X.h(xm,370,y0-13,mm16(o.chL),RD16)+X.t(150,y0-8,tx(h0),RD16)+X.t(80,y0+th+17,tx(b0),BD16)+X.v(y0+9,y0+th-6,392,`${h-2*(D.cS||15)}`,RD16,1)+X.t(150,y0+th+17,tx(o.rep2||o.rep||''),'#5b666e')+X.h(xm-w,xm,y0+92,`${n16(o.anc||bs/2)}`,BD16,1);
    F.push(fg16(t('Appui intérieur de la dalle'),pg16d('41-43','GB 50010 §9.1.4'),W,H,s,t('Longueur des chapeaux depuis l’axe de l’appui.'),'d'));}
  return F;}
/* ---------- assemblage ---------- */
function det16(o){if(!o||!o.k16)return'';let F=[];try{F=(o.k16==='po'?dpo16:o.k16==='kz'?dkz16:dda16)(o);}catch(e){return'';}
  return F.length?`<div class="dts16">${F.join('')}</div><p class="mut stx">${t('Dessins hors échelle, cotes en mm.')}</p>`:'';}
const nd16=o=>(det16(o).match(/<figure/g)||[]).length;
Object.assign(TR,{
"cadres dans cette zone":["ties in this zone","该区段箍筋"],
"Appui de rive sur poteau":["End support on a column","端支座（柱）"],
"Appui de rive sur la poutre porteuse":["End support on the main beam","端支座（主梁）"],
"Appui intérieur : arrêt des barres":["Inner support: bar cut-off","中间支座：钢筋截断"],
"1er lit":["1st layer","第一排"],"2e lit":["2nd layer","第二排"],
"Coupe et crochet des étriers":["Section and stirrup hook","截面与箍筋弯钩"],
"Armatures de peau ancrées de":["Side face bars anchored by","腰筋锚固"],
"Jonction par manchon, barre de {0}":["Coupler, {0} mm bar","机械连接，直径 {0}"],
"Au-delà de 25 mm, une barre tendue ne se recouvre pas.":["Above 25 mm a tension bar is not lapped.","受拉钢筋直径大于 25 mm 时不搭接。"],
"Un quart des barres au plus au même endroit. Dans cette zone, étriers à {0} mm au plus.":["At most a quarter of the bars at the same place. In this zone, stirrups at {0} mm at most.","同一区段搭接不超过四分之一；该区段箍筋间距不大于 {0} mm。"],
"Jonction des barres du poteau":["Splice of the column bars","柱纵筋连接"],
"Une barre sur deux à chaque niveau.":["Every other bar at each level.","每层隔根错开。"],
"Une barre sur deux à chaque niveau. Cadres à {0} mm au plus dans la zone de recouvrement.":["Every other bar at each level. Ties at {0} mm at most in the lap zone.","隔根错开；搭接区箍筋间距不大于 {0} mm。"],
"Coupe du poteau":["Column section","柱截面"],
"Bord de rive de la dalle":["Slab edge","板边支座"],
"Appui intérieur de la dalle":["Inner support of the slab","板中间支座"],
"Longueur des chapeaux depuis l’axe de l’appui.":["Length of the top bars from the support axis.","负筋长度自支座中线算起。"],
"Dessins hors échelle, cotes en mm.":["Drawings not to scale, dimensions in mm.","示意图，不按比例，尺寸单位 mm。"],
"Détails cotés":["Dimensioned details","节点详图"],
"arrêts, ancrages, crochets et recouvrements":["cut-offs, anchorages, hooks and laps","截断、锚固、弯钩、搭接"],
"{0} dessins":["{0} drawings","{0} 张"]});
