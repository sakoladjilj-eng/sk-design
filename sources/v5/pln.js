/* ================= remarques 7, 8 et 10 : plan 平法, nomenclature des armatures, variantes ================= */
/* tout est tiré des barres posées (pose) et du calcul R : une armature changée ailleurs met à jour le plan, la nomenclature et le métré */
let PFS='poutres',PFZ=null,NOMF='tout',PFD=null;
const PFSH=[['poutres','Poutres'],['dalle','Dalle'],['poteaux','Poteaux']];
/* chaque plan laisse ici la place de son ouvrage sur la feuille : x, y du point 0 du modèle, k en unités par mm, e : vue de face, q : barres du plan, y1 : plan coupé à cette longueur (mm) */
let PLR=null,PLL=null;const T42PRET=1;
let NOMCA=null;
const nomC=()=>{const s=snap();if(!NOMCA||NOMCA.s!==s)NOMCA={s,N:nomenclature(R,pose)};return NOMCA.N;};
const pfW=(s,fs)=>[...String(s)].reduce((a,c)=>a+(/[\u2460-\u24ff\u3000-\u9fff\uff00-\uffef]/.test(c)?1.02:0.62)*fs,0);
const pfKo=k=>k&&EV[k]&&!EV[k].v.ok?' ko':'';
/* gestion simple des chevauchements : une étiquette qui en touche une autre est décalée en s'éloignant de la poutre */
function pfLab(){const B=[],hit=b=>B.some(q=>b.x0<q.x1&&b.x1>q.x0&&b.y0<q.y1&&b.y1>q.y0);
  return{block(b){B.push(b);},free:b=>!hit(b),fit(b,dx,dy){for(let i=0;i<8;i++){const c={x0:b.x0+dx*i,x1:b.x1+dx*i,y0:b.y0+dy*i,y1:b.y1+dy*i};if(!hit(c)||i===7){B.push(c);return i;}}return 0;}};}
/* texte horizontal (h) ou vertical (v, lu de bas en haut) posé contre une poutre ; side = -1 (dessus / gauche) ou +1 (dessous / droite) */
function pfT(LB,o){const{x,y,s,fs=10.5,k,v,side,anc='middle',lead=true,cls=''}=o;if(!s)return'';const w=pfW(s,fs),h=fs*1.15;
  let b;if(!v){const x0=anc==='middle'?x-w/2:anc==='end'?x-w:x;b={x0,x1:x0+w,y0:side<0?y-h:y,y1:side<0?y:y+h};}
  else{const y0=anc==='middle'?y-w/2:anc==='end'?y:y-w;b={x0:side<0?x-h:x,x1:side<0?x:x+h,y0,y1:y0+w};}
  const n=LB.fit(b,v?side*h:0,v?0:side*h),dx=v?side*h*n:0,dy=v?0:side*h*n;
  const bx=v?(side<0?x-2.5+dx:x+h-2.5+dx):x,by=v?y:(side<0?y-3+dy:y+h-3+dy);
  const ld=n&&lead?`<line class="ld" x1="${x}" y1="${y}" x2="${v?x+dx:x}" y2="${v?y:y+dy}"/>`:'';
  const at=k?` data-k="${esc(k)}"`:'';
  return`${ld}<text class="an${pfKo(k)}${cls}"${at} x="${bx}" y="${by}" text-anchor="${anc}" font-size="${fs}"${v?` transform="rotate(-90 ${bx} ${by})"`:''}>${esc(s)}</text>`;}
/* bloc d'annotation centralisée (集中标注) : plusieurs lignes, réservées d'un seul tenant */
function pfBlk(LB,lines,x0,y0,v){let o='',wm=0;const fs=10.5,dl=12.5,n=lines.length;lines.forEach(([s0])=>{wm=Math.max(wm,pfW(s0,fs));});
  const bx=v?{x0:x0-(n-1)*dl-9,x1:x0+3,y0,y1:y0+wm}:{x0,x1:x0+wm,y0:y0-(n-1)*dl-9,y1:y0+3};LB.block(bx);
  o+=`<rect class="bk" x="${bx.x0-2}" y="${bx.y0-2}" width="${bx.x1-bx.x0+4}" height="${bx.y1-bx.y0+4}" rx="2"/>`;
  lines.forEach(([s0,k],i)=>{const off=(n-1-i)*dl,at=k?` data-k="${esc(k)}"`:'',c=`an${i===0?' nm':''}${pfKo(k)}`;
    o+=v?`<text class="${c}"${at} x="${x0-off}" y="${y0}" text-anchor="end" font-size="${fs}" transform="rotate(-90 ${x0-off} ${y0})">${esc(s0)}</text>`:`<text class="${c}"${at} x="${x0}" y="${y0-off}" font-size="${fs}">${esc(s0)}</text>`;});return o;}
/* étriers en place (原位) : on n'écrit que ce qui diffère de ce que le lecteur suppose (annotation centralisée, ou la poutre-type) */
function pfEtrAnn(g,n,t,rep,x0,x1,put){const h=pfEtrDemi(g,n,t),col=pose[g+':V:A'],base=n===rep?[col,col]:pfEtrDemi(g,rep,t).map(q=>q[0]);let z='';
  if(h[0][0]===h[1][0]){if(h[0][0]!==base[0]||h[0][0]!==base[1])z+=put((x0+x1)/2,pfEtr(h[0][0],2,h[0][2],R),h[0][1]);return z;}
  if(h[0][0]!==base[0])z+=put(x0+(x1-x0)*0.25,pfEtr(h[0][0],2,h[0][2],R),h[0][1]);if(h[1][0]!==base[1])z+=put(x0+(x1-x0)*0.75,pfEtr(h[1][0],2,h[1][2],R),h[1][1]);return z;}
function pfGeo(w,h){const D=R.D,X=m1X(D,D.nx),Y=m1Y(D,D.ny),pl=92,pr=46,pt=62,pb=84,sc=Math.min((w-pl-pr)/X,(h-pt-pb)/Y),ox=pl+(w-pl-pr-X*sc)/2,oy=pt+(h-pt-pb-Y*sc)/2;
  return{D,X,Y,sc,w,h,x:v=>ox+v*sc,y:v=>oy+(Y-v)*sc};}
/* fond commun : axes, repères, cotes, poutres (traits fins), poteaux */
function pfFond(G,dash){const{D,X,Y,sc,x,y}=G,nb=R.dalle.nb,s=D.Ly/D.n_sec,wpp=Math.max(3,D.b_pp*sc),wps=Math.max(2.4,D.b_sec*sc),wc=Math.max(5,D.poteau*sc);let o='';
  for(let i=0;i<=D.nx;i++)o+=`<line class="ax" x1="${x(m1X(D,i))}" x2="${x(m1X(D,i))}" y1="${y(Y)-22}" y2="${y(0)+52}"/>`;
  for(let k=0;k<=D.ny;k++)o+=`<line class="ax" x1="${x(0)-62}" x2="${x(X)+22}" y1="${y(m1Y(D,k))}" y2="${y(m1Y(D,k))}"/>`;
  const da=dash?' stroke-dasharray="5 3"':'';
  for(let j=0;j<=nb;j++){const yy=y(m1S(D,j));o+=`<path class="bm"${da} d="M${x(0)} ${yy-wps/2}H${x(X)}M${x(0)} ${yy+wps/2}H${x(X)}"/>`;}
  for(let i=0;i<=D.nx;i++){const xx=x(m1X(D,i));o+=`<path class="bm"${da} d="M${xx-wpp/2} ${y(0)}V${y(Y)}M${xx+wpp/2} ${y(0)}V${y(Y)}"/>`;}
  o+=`<path class="bm ed" d="M${x(0)-wpp/2} ${y(0)+wps/2}H${x(X)+wpp/2}V${y(Y)-wps/2}H${x(0)-wpp/2}Z"/>`;
  for(let i=0;i<=D.nx;i++)for(let k=0;k<=D.ny;k++)o+=`<rect class="col" x="${x(m1X(D,i))-wc/2}" y="${y(m1Y(D,k))-wc/2}" width="${wc}" height="${wc}"/>`;
  o+=trSvg(R.TR,x,y,sc,{pf:1,fer:PFS!=='poteaux',nu:PFS==='poteaux',fs:10.5});
  /* cotes et repères d'axes */
  const yd=y(0)+44,xd=x(0)-46;o+='<g class="dm">';
  for(let i=0;i<D.nx;i++){const a=x(m1X(D,i)),b=x(m1X(D,i+1));o+=`<line x1="${a}" x2="${b}" y1="${yd}" y2="${yd}"/><line x1="${a}" x2="${a}" y1="${yd-4}" y2="${yd+4}"/><text x="${(a+b)/2}" y="${yd-4}" text-anchor="middle">${m1lx(D,i)}</text>`;}
  o+=`<line x1="${x(X)}" x2="${x(X)}" y1="${yd-4}" y2="${yd+4}"/>`;
  for(let k=0;k<D.ny;k++){const a=y(m1Y(D,k)),b=y(m1Y(D,k+1)),m=(a+b)/2;o+=`<line x1="${xd}" x2="${xd}" y1="${a}" y2="${b}"/><line x1="${xd-4}" x2="${xd+4}" y1="${a}" y2="${a}"/><text x="${xd-4}" y="${m}" text-anchor="middle" transform="rotate(-90 ${xd-4} ${m})">${m1ly(D,k)}</text>`;}
  o+=`<line x1="${xd-4}" x2="${xd+4}" y1="${y(Y)}" y2="${y(Y)}"/></g>`;
  for(let i=0;i<=D.nx;i++)o+=`<g class="bub"><circle cx="${x(m1X(D,i))}" cy="${y(0)+64}" r="10"/><text x="${x(m1X(D,i))}" y="${y(0)+68}" text-anchor="middle">${i+1}</text></g>`;
  for(let k=0;k<=D.ny;k++)o+=`<g class="bub"><circle cx="${x(0)-74}" cy="${y(m1Y(D,k))}" r="10"/><text x="${x(0)-74}" y="${y(m1Y(D,k))+4}" text-anchor="middle">${LET[k]}</text></g>`;
  return{o,wpp,wps,wc,s,nb};}
/* étriers d'une demi-travée, tels qu'ils sont posés (rive : tranchant ou torsion, le plus dense) */
function pfEtrDemi(g,n,t){const D=R.D,last=g==='pp'?D.ny-1:D.nx-1,rive=g==='pp'?(n===0||n===D.nx):(n===0||n===R.dalle.nb);
  const kL=g==='pp'?(t===0?'pp:V:A':'pp:V:B droite'):(t===0?'ps:V:A':'ps:V:B droite, C'),kR=g==='pp'?(t===last?'pp:V:A':'pp:V:B gauche'):(t===last?'ps:V:A':t===0?'ps:V:B gauche':'ps:V:B droite, C');
  const tL=etrTxt(R,pose,kL,rive),tR=etrTxt(R,pose,kR,rive);return[[tL,tL===pose[kL]?kL:g+':T',kL],[tR,tR===pose[kR]?kR:g+':T',kR]];}
/* ---- feuille 1 : poutres (梁平法施工图) ---- */
function pfPoutres(G){const{D,X,Y,sc,x,y}=G,F=pfFond(G,false),{wpp,wps,wc,s,nb}=F,ns=D.n_sec,LB=pfLab(),P=k=>pose[k]||'';let o=F.o,a='';
  const i0=Math.min(D.nx,Math.max(0,REP.pp)),j0=D.ny>=2&&ns>=2?ns+1:Math.min(1,nb),ppKey=t=>t===0||t===D.ny-1?'pp:Travée de rive':'pp:Travée interm. (M+)';
  const psb=t=>t===0||t===D.nx-1?'ps:1':(D.nx>=5?'ps:2,3':'ps:2'),psa=k=>k===0||k===D.nx?'ps:A':(k===1||k===D.nx-1)?'ps:B':'ps:C';
  for(let i=0;i<=D.nx;i++)for(let k=0;k<=D.ny;k++)LB.block({x0:x(m1X(D,i))-wc/2,x1:x(m1X(D,i))+wc/2,y0:y(m1Y(D,k))-wc/2,y1:y(m1Y(D,k))+wc/2});
  /* KL1 représentative : annotation centralisée (集中标注) puis annotations en place (原位标注) */
  const xi=x(m1X(D,i0)),gxL=xi-wpp/2-3,gxR=xi+wpp/2+3,nfP=D.h_pp-D.h_dalle-40>=450?Math.ceil((D.h_pp-40-D.h_dalle)/200)-1:0;
  const cK=[[`KL1(${D.ny}) ${D.b_pp}×${D.h_pp}`,null],[pfEtr(P('pp:V:A'),2,'pp:V:A',R),'pp:V:A'],[pfBarres(P('pp:Travée interm. (M−)')||'2Φ14',D.b_pp,true),'pp:Travée interm. (M−)']];if(nfP)cK.push([`G${2*nfP}Φ12`,'pp:peau']);
  const ym=y(m1ly(D,0)*0.5),gx0=gxL-26;a+=`<line class="ld" x1="${xi-wpp/2}" y1="${ym-3}" x2="${gx0-(cK.length-1)*12.5-10}" y2="${ym-3}"/>`+pfBlk(LB,cK,gx0,ym,true);
  for(let k=1;k<D.ny;k++)a+=pfT(LB,{x:gxL,y:y(m1Y(D,k))+wc/2+4,s:pfBarres(P('pp:Appui B (nu)'),D.b_pp,true),k:'pp:Appui B (nu)',v:true,side:-1,anc:'end'});
  for(let t=0;t<D.ny;t++){const ya=y(m1Y(D,t)),yb=y(m1Y(D,t+1));a+=pfT(LB,{x:gxR,y:(ya+yb)/2,s:pfBarres(P(ppKey(t)),D.b_pp,false),k:ppKey(t),v:true,side:1});
    a+=pfEtrAnn('pp',i0,t,i0,ya,yb,(yy,s0,k)=>pfT(LB,{x:gxR+13,y:yy,s:s0,k,v:true,side:1}));}
  /* barres de suspension (吊筋) sous chaque L1 qui s'appuie sur la KL1 */
  const hw=Math.max(4,wps),cr=[];for(let j=1;j<nb;j++){if(j%ns===0)continue;const yy=y(m1S(D,j));cr.push(yy);a+=`<path class="sus" d="M${xi-wpp/2-2} ${yy-hw-3}L${xi} ${yy+hw}L${xi+wpp/2+2} ${yy-hw-3}"/>`;}
  const sw=pfW(P('pp:sus'),10.5),hb=yy=>({x0:gxR,x1:gxR+12,y0:yy-hw-4-sw,y1:yy-hw-4});
  if(cr.length){const yy=cr.find(q=>LB.free(hb(q)))||cr[0];a+=pfT(LB,{x:gxR,y:yy-hw-4,s:P('pp:sus'),k:'pp:sus',v:true,side:1,anc:'start'});}
  /* autres KL1 : le nom seul, et les étriers des poutres de rive s'ils diffèrent (torsion) */
  for(let i=0;i<=D.nx;i++){if(i===i0)continue;const xx=x(m1X(D,i));a+=pfT(LB,{x:xx-wpp/2-3,y:y(m1ly(D,0)*0.5),s:'KL1',v:true,side:-1});
    for(let t=0;t<D.ny;t++)a+=pfEtrAnn('pp',i,t,i0,y(m1Y(D,t)),y(m1Y(D,t+1)),(yy,s0,k)=>pfT(LB,{x:xx+wpp/2+3,y:yy,s:s0,k,v:true,side:1}));}
  /* L1 représentative */
  const yj=y(m1S(D,j0)),gyT=yj-wps/2-3,gyB=yj+wps/2+3,tc=Math.min(2,D.nx-1);
  const cL=[[`L1(${D.nx}) ${D.b_sec}×${D.h_sec}`,null],[pfEtr(P('ps:V:A'),2,'ps:V:A',R),'ps:V:A'],[P('ps:mont')||'2Φ12','ps:mont'],...(peau1(D,D.b_sec,D.h_sec)?[[`G${2*peau1(D,D.b_sec,D.h_sec)[0]}Φ12`,'ps:peau']]:[])],xm=x((m1X(D,tc)+0.5*m1lx(D,tc))),gy0=gyT-30;
  a+=`<line class="ld" x1="${xm}" y1="${yj-wps/2}" x2="${xm}" y2="${gy0-(cL.length-1)*12.5-12}"/>`+pfBlk(LB,cL,xm+4,gy0,false);
  for(let k=0;k<=D.nx;k++){const xk=x(m1X(D,k)),key=psa(k),s0=pfBarres(P(key),D.b_sec,true);if(!s0)continue;
    a+=pfT(LB,k===0?{x:xk+wpp/2+4,y:gyT,s:s0,k:key,side:-1,anc:'start'}:{x:xk-wpp/2-4,y:gyT,s:s0,k:key,side:-1,anc:'end'});}
  for(let t=0;t<D.nx;t++){const xa=x(m1X(D,t)),xb=x(m1X(D,t+1));a+=pfT(LB,{x:(xa+xb)/2,y:gyB,s:pfBarres(P(psb(t)),D.b_sec,false),k:psb(t),side:1});
    a+=pfEtrAnn('ps',j0,t,j0,xa,xb,(xx,s0,k)=>pfT(LB,{x:xx,y:gyB+13,s:s0,k,side:1}));}
  for(let j=0;j<=nb;j++){if(j===j0)continue;const yy=y(m1S(D,j));a+=pfT(LB,{x:x((m1X(D,D.nx)-0.5*m1lx(D,D.nx-1))),y:yy-wps/2-3,s:'L1',side:-1});
    for(let t=0;t<D.nx;t++)a+=pfEtrAnn('ps',j,t,j0,x(m1X(D,t)),x(m1X(D,t+1)),(xx,s0,k)=>pfT(LB,{x:xx,y:yy+wps/2+3,s:s0,k,side:1}));}
  return o+a;}
/* ---- feuille 2 : dalle (板平法施工图) ---- */
function pfDalle(G){const{D,X,Y,sc,x,y}=G,F=pfFond(G,true),{wps,s,nb}=F,LB=pfLab(),nx=D.nx;let o=F.o,a='';
  const sec=j=>j===0||j===nb-1?'1':(nb>=5?'2,3':'2'),band=t=>t===0||t===nx-1?'rive':'centrale',sup=j=>j===0||j===nb?'A':(j===1||j===nb-1)?'B':'C';
  /* numéros de dalle : un numéro = un ferraillage inférieur (règle 22G101) */
  const cnt=new Map();for(let t=0;t<nx;t++)for(let j=0;j<nb;j++){const k=`dalle:${sec(j)}:${band(t)}`,v=nrmT(pose[k]);cnt.set(v,(cnt.get(v)||0)+1);}
  const typ=[...cnt.entries()].sort((p,q)=>q[1]-p[1]).map(e=>e[0]),seen=new Set(),N=nomC(),mk={};
  N.L.filter(g=>g.f==='dalle'&&g.c==='dsup').forEach(g=>g.k.forEach(k=>{if(!mk[k])mk[k]=g.no;}));
  for(let t=0;t<nx;t++)for(let j=0;j<nb;j++){const k=`dalle:${sec(j)}:${band(t)}`,n=typ.indexOf(nrmT(pose[k]))+1,cX=m1X(D,t)+([.58,.8,.3].find(q=>!trDans(R.TR,m1X(D,t)+q*m1lx(D,t),m1S(D,j)+.5*m1s(D,j),500))||0)*m1lx(D,t),cx=x(cX),cy=y((m1S(D,j)+0.5*m1s(D,j)));if(cX===m1X(D,t))continue;
    if(!seen.has(n)){seen.add(n);const bw=pfW(`B: XΦ8@200; Y${pfSym(pose[k])}`,10)+6;a+=`<g class="pfc"><rect class="bk" x="${cx-bw/2}" y="${cy-14}" width="${bw}" height="28" rx="2"/><text class="an nm${pfKo(k)}" data-k="${esc(k)}" x="${cx}" y="${cy-3}" text-anchor="middle" font-size="10.5">LB${n} h=${D.h_dalle}</text><text class="an${pfKo(k)}" data-k="${esc(k)}" x="${cx}" y="${cy+10}" text-anchor="middle" font-size="10">B: XΦ8@200; Y${esc(pfSym(pose[k]))}</text></g>`;}
    else a+=`<text class="an nm${pfKo(k)}" data-k="${esc(k)}" x="${cx}" y="${cy+3.5}" text-anchor="middle" font-size="10">LB${n}</text>`;}
  /* chapeaux sur appuis (支座负筋) : repère de la nomenclature, espacement, longueurs depuis le nu */
  const l0=R.dalle.l0m,ch=Math.round(R.sec.qg<=3?l0/4:l0/3),dit=new Set();
  for(let j=0;j<=nb;j++)for(let t=0;t<nx;t++){const k=`dalle:${sup(j)}:${band(t)}`,p=lirePas(pose[k]);if(!p)continue;const qx=[.15,.88,.5].find(q=>![-ch/2,ch/2].some(v=>trDans(R.TR,m1X(D,t)+q*m1lx(D,t),m1S(D,j)+v,100)));if(!qx)continue;const xs=x((m1X(D,t)+qx*m1lx(D,t))),yy=y(m1S(D,j));
    const y0=j===0?y(20):yy+(D.b_sec/2+ch)*sc,y1=j===nb?y(m1S(D,nb)-20):yy-(D.b_sec/2+ch)*sc,no=mk[k]||'?',id=no+'|'+nrmT(pose[k]);
    a+=`<path class="neg${pfKo(k)}" d="M${xs-3} ${y0}H${xs}V${y1}H${xs-3}"/>`;
    const full=!dit.has(id);dit.add(id);
    a+=`<g data-k="${esc(k)}"><circle class="no${pfKo(k)}" cx="${xs+10}" cy="${yy-9}" r="6.5"/><text class="an nod" x="${xs+10}" y="${yy-5.8}" text-anchor="middle" font-size="9">${no}</text>${full?`<text class="an${pfKo(k)}" x="${xs+19}" y="${yy-5.5}" font-size="10">${esc(pfSym(pose[k]))}</text>`:''}</g>`;
    const ex=Math.round(D.b_sec/2+ch),yl=j===0?(yy+y1)/2:(yy+y0)/2;if(full)a+=`<text class="an dm2" x="${xs-4}" y="${yl+3}" text-anchor="end" font-size="9">${ex}</text>`;}
  return o+a;}
/* ---- feuille 3 : poteaux (柱平法施工图, coupe-type annotée) ---- */
function pfPoteaux(G){const{D,X,Y,sc,x,y}=G,F=pfFond(G,true),{wc}=F,[i0,k0]=REP.pot,c=D.poteau;let o=F.o,a='';
  for(let i=0;i<=D.nx;i++)for(let k=0;k<=D.ny;k++){if(i===i0&&k===k0)continue;a+=`<text class="an nm" x="${x(m1X(D,i))+wc/2+3}" y="${y(m1Y(D,k))-wc/2-3}" font-size="10">KZ1</text>`;}
  const S=Math.min(96,Math.min(...(D.lx||[D.Lx]))*sc*0.42,Math.min(...(D.ly||[D.Ly]))*sc*0.42),cx=x(m1X(D,i0)),cy=y(m1Y(D,k0)),u=S/c,gp=groupes(pose['pot:L'])[0];
  a+=`<rect class="cs" x="${cx-S/2}" y="${cy-S/2}" width="${S}" height="${S}"/><rect class="cad" x="${cx-S/2+25*u}" y="${cy-S/2+25*u}" width="${S-50*u}" height="${S-50*u}" rx="2"/>`;
  if(gp){const kk=Math.max(2,gp.n/4+1),w=(c-2*(28+gp.d/2))*u,Q=[];for(let q=0;q<kk;q++){const v=-w/2+w*q/(kk-1);Q.push([v,-w/2],[v,w/2]);if(q>0&&q<kk-1)Q.push([-w/2,v],[w/2,v]);}
    Q.forEach(([p,q])=>{a+=`<circle class="bar${pfKo('pot:L')}" cx="${cx+p}" cy="${cy+q}" r="${Math.max(2.2,gp.d/2*u*1.3)}"/>`;});}
  a+=`<g class="dm"><text x="${cx}" y="${cy+S/2+12}" text-anchor="middle">${c}</text><text x="${cx-S/2-5}" y="${cy}" text-anchor="middle" transform="rotate(-90 ${cx-S/2-5} ${cy})">${c}</text></g>`;
  const tx0=cx+S/2+8,ty0=cy-S/2+2,lw=Math.max(...[`${c}×${c}`,pfSym(pose['pot:L']),pfSym(pose['pot:T'])].map(q=>pfW(q,10.5)));a+=`<rect class="bk" x="${tx0-3}" y="${ty0-12}" width="${lw+6}" height="${4*13+4}" rx="2"/>`;[['KZ1',null],[`${c}×${c}`,null],[pfSym(pose['pot:L']),'pot:L'],[pfSym(pose['pot:T']),'pot:T']].forEach(([s0,k],n)=>{a+=`<text class="an${n===0?' nm':''}${pfKo(k)}"${k?` data-k="${k}"`:''} x="${tx0}" y="${ty0+n*13}" font-size="10.5">${esc(s0)}</text>`;});
  return o+a;}
function pfSVG(w0,h0,vue){const k10=Math.max(1,w0/1100),mg=vue?20:12,ct=44*k10,w=w0-2*mg,h=h0-2*mg-ct,G=pfGeo(w,h);PFD=G;PLR={x:mg+G.x(0),y:mg+G.y(0),k:G.sc,q:PFS==='dalle'?'d':PFS==='poteaux'?'c':'p'};const body=PFS==='dalle'?pfDalle(G):PFS==='poteaux'?pfPoteaux(G):pfPoutres(G);
  const ttl={poutres:t('Poutres KL1 et L1 · 梁平法施工图'),dalle:t('Dalle · 板平法施工图'),poteaux:t('Poteaux KZ1 · 柱平法施工图')}[PFS];
  if(PLL){PLL.push([PLR,ttl]);PLR=null;}
  return`${vue?`<rect x="0" y="0" width="${w0}" height="${h0}" class="fo10"/>`:''}<rect x="${vue?10:0}" y="${vue?10:0}" width="${w0-(vue?20:0)}" height="${h0-(vue?20:0)}" class="pfbg"/><g transform="translate(${mg},${mg})">${body}</g>${cart10(mg,mg,w0-2*mg,h0-2*mg,info10(1,ttl,PFSH.findIndex(x=>x[0]===PFS)+1,PFSH.length),k10)}`;}
function renderPf(){const v=$('#view');if(VIEW!=='pf')return;const w0=v.clientWidth||800,h0=v.clientHeight||500,sm=w0<700,w=sm?960:w0,h=sm?640:h0,z=PFZ||{x:0,y:0,w,h};
  /* petit écran : la planche garde une taille lisible et se parcourt en glissant */
  v.className='view pl11';const svg=`<svg class="pf2" viewBox="${z.x} ${z.y} ${z.w} ${z.h}" data-w="${w}" data-h="${h}"${sm?` style="width:${w}px;height:${h}px"`:''} role="img" aria-label="${esc(t('Plan 平法'))}">${pfSVG(w,h,1)}</svg>`;
  v.innerHTML=`${sm?`<div class="pfsc">${svg}</div>`:svg}
  <div class="ov tl"><div class="seg">${PFSH.map(([k,l])=>`<button data-pfs="${k}" aria-pressed="${PFS===k}">${t(l)}</button>`).join('')}</div>${PFZ?`<button class="tbtn" data-pfz="1">${t('Vue entière')}</button>`:''}</div>`;
  pfWire(v.querySelector('svg'));t42Bouton();}
/* zoom à la molette, déplacement en glissant, clic sur une annotation : ouvre sa vérification */
function pfWire(sv){let drag=null;const W=+sv.dataset.w,H=+sv.dataset.h,cur=()=>PFZ||{x:0,y:0,w:W,h:H},set=z=>{PFZ=z.w>=W-1?null:z;const c=PFZ||{x:0,y:0,w:W,h:H};sv.setAttribute('viewBox',`${c.x} ${c.y} ${c.w} ${c.h}`);const b=document.querySelector('[data-pfz]');if(!!b!==!!PFZ)renderPfOv();};
  const pt=e=>{const r=sv.getBoundingClientRect(),z=cur();return[z.x+(e.clientX-r.left)/r.width*z.w,z.y+(e.clientY-r.top)/r.height*z.h];};
  sv.addEventListener('wheel',e=>{e.preventDefault();const z=cur(),f=e.deltaY>0?1.18:1/1.18,nw=Math.min(W,Math.max(W/8,z.w*f)),k=nw/z.w,[px,py]=pt(e);
    let nx=px-(px-z.x)*k,ny=py-(py-z.y)*k;nx=Math.min(Math.max(nx,0),W-nw);ny=Math.min(Math.max(ny,0),H-z.h*k);set({x:nx,y:ny,w:nw,h:z.h*k});},{passive:false});
  sv.addEventListener('pointerdown',e=>{if(!PFZ)return;drag={x:e.clientX,y:e.clientY,z:cur(),m:0};});
  sv.addEventListener('pointermove',e=>{const tip=$('#tip'),an=e.target.closest('[data-k]');
    if(an&&EV[an.dataset.k]&&e.pointerType!=='touch'){const ev=EV[an.dataset.k];tip.innerHTML=`<b>${esc(t(NOMEL[grpOf(ev.c)]))}</b>${esc(nomK(ev.c))}<br>${ev.v.ok?t('Conforme'):`<span style="color:#ff9b9f">${t('À revoir')}</span>`} · ${t('clic : ouvrir la vérification')}`;tip.hidden=false;
      const zz=zmV(),cy=e.clientY/zz;tip.style.left=Math.min(effW()-tip.offsetWidth-8,e.clientX/zz+14)+'px';tip.style.top=(cy+18+tip.offsetHeight>effH()?cy-tip.offsetHeight-12:cy+18)+'px';}else tip.hidden=true;
    if(!drag)return;const r=sv.getBoundingClientRect(),dx=(e.clientX-drag.x)/r.width*drag.z.w,dy=(e.clientY-drag.y)/r.height*drag.z.h;drag.m=Math.max(drag.m,Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y));
    if(drag.m>4){sv.setPointerCapture&&sv.setPointerCapture(e.pointerId);const z=drag.z;set({x:Math.min(Math.max(z.x-dx,0),W-z.w),y:Math.min(Math.max(z.y-dy,0),H-z.h),w:z.w,h:z.h});}});
  const up=()=>{if(drag&&drag.m>4)sv.dataset.drag='1';drag=null;};sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up);
  sv.addEventListener('dblclick',()=>{PFZ=null;renderPf();});}
function renderPfOv(){const ov=document.querySelector('#view .ov.tl');if(!ov)return;ov.innerHTML=`<div class="seg">${PFSH.map(([k,l])=>`<button data-pfs="${k}" aria-pressed="${PFS===k}">${t(l)}</button>`).join('')}</div>${PFZ?`<button class="tbtn" data-pfz="1">${t('Vue entière')}</button>`:''}`;}
function pfClick(e){const sv=e.target.closest('svg.pf2');if(sv&&sv.dataset.drag){delete sv.dataset.drag;return;}
  const b=e.target.closest('[data-pfs],[data-pfz]');if(b){if(b.dataset.pfs){PFS=b.dataset.pfs;PFZ=null;renderPf();renderInsp();save();}else{PFZ=null;renderPf();}return;}
  const an=e.target.closest('[data-k]');if(an&&EV[an.dataset.k]){const k=an.dataset.k,g=grpOf(EV[k].c);$('#tip').hidden=true;goCheck(g,k);}}

/* ---- inspecteur de l'étape : nomenclature et récapitulatif ---- */
const NOMFAM=[['tout','Tout'],['dalle','LB1'],['ps','L1'],['pp','KL1'],['pot','KZ1']];
const FAMN={dalle:'Dalle LB1',ps:'Poutres secondaires L1',pp:'Poutres principales KL1',tr:'Trémies',pot:'Poteaux KZ1'};
const ROLEN={dinf:'barres porteuses inférieures',drep:'armatures de répartition',dsup:'chapeaux sur appuis',inf:'barres inférieures',sup:'chapeaux, 1er lit',sup2:'chapeaux, 2e lit',mont:'barres continues supérieures',peau:'armatures de peau',sus:'barres de suspension',pot:'barres longitudinales',etr:'étriers / cadres',epg:'épingles'};
/* croquis de forme, tiré des points de la barre (crochets et coudes exagérés pour rester lisibles) */
function nomForme(g){const W=72,H=22;
  if(g.c==='etr'){const r=g.cb/g.ch,h=r>=1?14:Math.max(10,18),w=r>=1?Math.min(30,14*r):Math.max(8,h*r),x0=(W-w)/2,y0=(H-h)/2;
    return`<svg class="frm" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/><path d="M${x0+3} ${y0}l5 5M${x0} ${y0+3}l5 5"/></svg>`;}
  const P=g.P;let U=[0],Z=[P[0][2]];for(let i=1;i<P.length;i++){U.push(U[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));Z.push(P[i][2]);}
  if(U[U.length-1]<1){U=P.map(q=>q[2]);Z=P.map(()=>0);}
  const u0=Math.min(...U),u1=Math.max(...U),z0=Math.min(...Z),z1=Math.max(...Z),su=(W-8)/Math.max(1,u1-u0),zr=z1-z0,hz=zr<1?0:Math.min(H-8,Math.max(7,zr*su*4));
  const pts=U.map((u,i)=>`${(4+(u-u0)*su).toFixed(1)},${(zr<1?H/2:H-4-(Z[i]-z0)/zr*hz).toFixed(1)}`).join(' ');
  return`<svg class="frm" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><polyline points="${pts}"/></svg>`;}
function nomTable(N,fam){const L=N.L.filter(g=>fam==='tout'||g.f===fam);let o='',cf=null;
  for(const g of L){if(g.f!==cf){cf=g.f;o+=`<tr class="fh"><th colspan="6">${esc(t(FAMN[g.f]))}<span>${f(N.byF[g.f]||0,0)} kg</span></th></tr>`;}
    const fac=g.c==='etr'?`${t('cadre')} ${g.cb}×${g.ch}`:g.seg.join(' + '),ko=g.k.some(k=>EV[k]&&!EV[k].v.ok);const lp=g.lap?`<small class="lp">${esc(lapTxt(g.lap))}</small>`:'';
    o+=`<tr${g.k.length?` data-nk="${esc(g.k[0])}"`:''} class="${ko?'ko':''}" title="${esc(g.k.map(k=>EV[k]?nomK(EV[k].c):k).join(' · '))}"><td class="no"><b>${g.no}</b></td><td data-noac><b>${sn16(1,g)}${g.d}</b><small>${esc(t(ROLEN[g.c]||''))}</small></td><td>${nomForme(g)}<small>${esc(fac)}</small>${lp}</td><td class="r">${f(g.L/1000,2)}</td><td class="r">${g.n}</td><td class="r">${f(g.kg,0)}</td></tr>`;}
  return`<div class="nomw"><table class="nom"><colgroup><col style="width:34px"><col style="width:27%"><col><col style="width:44px"><col style="width:42px"><col style="width:48px"></colgroup><thead><tr><th>${t('Rep.')}</th><th>Φ</th><th>${t('Forme et façonnage (mm)')}</th><th class="r">${t('L (m)')}</th><th class="r">${t('Nb')}</th><th class="r">kg</th></tr></thead><tbody>${o}</tbody></table></div>`;}
/* recouvrements (recommandation 8) */
function lapTxt(x){return x.meca?t('{0} manchon(s) mécanique(s)',x.n):t('{0} recouvrement(s) de {1} mm',x.n,f(x.ll,0));}
function lapRegle(x){return x.meca?t('Φ > 25 : manchons, pas de ligature (§8.4.2)'):x.c15?t('armature de peau : 15d (22G101-1)'):t('{0} la, {1} % des barres recouvertes par zone',f(x.zl,2),f(x.p,0));}
function lapHTML(N){const L=N.L.filter(g=>g.lap);if(!L.length)return'';const D=R.D;
  return`<h3>${t('Recouvrements')}</h3>`+lignes([[t('Rep.')],['Φ'],[t('Barre (m)'),1],[t('Morceaux'),1],['ll (mm)',1],[t('Règle')]],
    L.map(g=>[`${t({ps:'L1',pp:'KL1',dalle:'LB1',pot:'KZ1',tr:'Trémies'}[g.f])} ${g.no}`,`Φ${g.d}`,f(g.L/1000,2),g.lap.n+1,g.lap.meca?'—':f(g.lap.ll,0),esc(lapRegle(g.lap))]))+
    `<p class="nt">${t('Barres du commerce de {0} m (à choisir dans Données, Matériaux). la = α fy / ft × d (α = 0,14), ll = ζl la ≥ 300 mm. Recouvrements décalés d’au moins 1,3 ll d’une barre à l’autre ; au plus un par barre et par travée ; au tiers central de la travée pour les barres supérieures, près des appuis pour les barres inférieures. Masse des recouvrements : {1} kg, comprise dans le total.',D.l_com||12,f(N.lap,0))}</p>`;}
function inspPf(){const N=nomC(),D=R.D,V=N.V,ds=Object.keys(N.byD).map(Number).sort((a,b)=>a-b);
  const fam=NOMF;return`<div class="ih"><div><h1>${t('Plan 平法 et nomenclature')}</h1><p class="sub">${t('Le plan et la nomenclature sont tirés des barres posées : changez une armature dans une étape, ils suivent. Cliquez une annotation du plan pour ouvrir sa vérification.')}</p></div></div>
  ${legH16(D,1)}<p class="mut stx" data-c6="1">${ch16(D.b_sec/2)}</p>${lh16()}
  <div class="facts">${fact(t('Acier posé'),f(N.tot/1000,2),'t')}${fact(t('Ratio'),f(N.ratio,1),'kg/m²')}${fact(t('Béton'),f(V.tot,1),'m³')}${fact(t('Acier / béton'),f(N.tot/V.tot,0),'kg/m³')}</div>
  <h3>${t('Nomenclature des armatures')}</h3>${segB('nomf',fam,N.byF.tr?[...NOMFAM.slice(0,4),['tr','Trémies'],NOMFAM[4]]:NOMFAM)}
  ${nomTable(N,fam)}
  <p class="nt">${t('Longueurs développées des barres telles que posées (crochets, coudes et arrêts compris). Étriers et cadres : périmètre à 25 mm du parement + 2 crochets. La masse compte aussi les recouvrements des barres plus longues que les barres du commerce ({0} m).',D.l_com||12)}</p>
  ${lapHTML(N)}
  <h3>${t('Récapitulatif par diamètre')}</h3>${rc16(N,1)}
  <h3>${t('Béton par élément')}</h3>${lignes([[t('Élément')],['m³',1]],[[t('Dalle LB1'),f(V.dalle,1)],[t('Poutres L1 (sous la dalle)'),f(V.ps,1)],[t('Poutres KL1 (sous la dalle)'),f(V.pp,1)],[t('Poteaux KZ1'),f(V.po,1)],[`<b>${t('Total')}</b>`,`<b>${f(V.tot,1)}</b>`]])}`;}

/* ---- remarque 10 : variantes enregistrées et comparées ---- */
let VCACHE={};const vkey=()=>KEY+'_variantes';
const varL=()=>{try{const v=JSON.parse(localStorage.getItem(vkey()));return Array.isArray(v)?v:[];}catch(e){return[];}};
const varS=L=>{try{localStorage.setItem(vkey(),JSON.stringify(L));}catch(e){}};
function varRes(I0,P0){const id=JSON.stringify([I0,P0]);if(VCACHE[id])return VCACHE[id];let r;
  try{const J=Object.assign({},DEF,I0),R2=calculComplet(J),C2=listeVerifs2(R2),P2=Object.assign({},P0);C2.forEach(c=>{if(!(c.k in P2))P2[c.k]=c.prop;});
    const ko=C2.filter(c=>!verifier2(c,P2[c.k],R2,P2).ok).length,m=metreCalc(R2,P2),v=volumeBeton(R2).tot,D=R2.D;
    r={ok:true,ko,n:C2.length,acier:m.tot,beton:v,ratio:m.ratio,D};}catch(e){r={ok:false};}
  return VCACHE[id]=r;}
function varHTML(){const L=varL(),cur={nom:t('Actuel'),I,pose,now:true},cols=[cur,...L],res=cols.map(v=>v.now?{ok:true,ko:kos().length,n:C.length,acier:nomC().tot,beton:volumeBeton(R).tot,ratio:nomC().ratio,D:R.D}:varRes(v.I,v.pose)),okR=res.filter(r=>r.ok);
  const best=(k)=>okR.length>1?Math.min(...okR.map(r=>r[k])):NaN;const bA=best('acier'),bB=best('beton');
  const row=(lab,fn,cls)=>`<tr><th>${esc(lab)}</th>${res.map((r,i)=>`<td class="${cls?cls(r):''}">${r.ok?fn(r,cols[i]):'—'}</td>`).join('')}</tr>`;
  const tb=L.length?`<div class="varw"><table class="var"><thead><tr><th></th>${cols.map((v,i)=>`<th class="${v.now?'now':''}">${esc(v.nom)}${v.now?'':`<small>${esc(v.date||'')}</small>`}</th>`).join('')}</tr></thead><tbody>
    ${row(t('Trame'),r=>`${r.D.nx} × ${f(r.D.Lx/1000,1)} / ${r.D.ny} × ${f(r.D.Ly/1000,1)} m`)}
    ${row(t('Dalle LB1'),r=>`h ${r.D.h_dalle}`)}${row('L1',r=>`${r.D.b_sec}×${r.D.h_sec}`)}${row('KL1',r=>`${r.D.b_pp}×${r.D.h_pp}`)}${row('KZ1',r=>`${r.D.poteau}×${r.D.poteau}`)}
    ${row(t('Matériaux'),r=>`${r.D.beton} · ${r.D.acier}`)}
    ${row(t('Acier (t)'),r=>f(r.acier/1000,2),r=>r.ok&&Math.abs(r.acier-bA)<0.5?'best':'')}${row(t('Ratio (kg/m²)'),r=>f(r.ratio,1))}
    ${row(t('Béton (m³)'),r=>f(r.beton,1),r=>r.ok&&Math.abs(r.beton-bB)<0.05?'best':'')}
    ${row(t('Points à revoir'),r=>r.ko?`<span class="kot">${r.ko}</span>`:'<span class="okt">0</span>')}
    <tr><th></th>${cols.map((v,i)=>v.now?'<td></td>':`<td class="vb"><button data-var="ld" data-vi="${i-1}">${t('Charger')}</button><button data-var="rm" data-vi="${i-1}" aria-label="${esc(t('Supprimer'))}">×</button></td>`).join('')}</tr>
    </tbody></table></div>`:`<p class="nt">${t('Aucune variante enregistrée. Enregistrez l’état actuel, changez une portée, une section ou une armature, puis enregistrez à nouveau pour comparer.')}</p>`;
  return`<h3>${t('Variantes')}</h3><div class="varf"><input id="varn" type="text" maxlength="40" placeholder="${esc(t('Variante {0}',L.length+1))}"><button class="go" data-var="add">${t('Enregistrer l’état actuel')}</button></div>${tb}
  <p class="nt">${t('Une variante garde toutes les données et armatures. En vert : le moins d’acier et le moins de béton parmi les variantes.')}</p>`;}
function varAct(b){const L=varL(),i=+b.dataset.vi,a=b.dataset.var;
  if(a==='add'){const n=($('#varn')||{}).value,nom=(n&&n.trim())||t('Variante {0}',L.length+1),d=new Date();L.push({nom,date:`${d.toLocaleDateString(LANG==='zh'?'zh-CN':LANG)} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`,I:JSON.parse(JSON.stringify(I)),pose:Object.assign({},pose)});varS(L);toast(t('Variante enregistrée : {0}',nom));renderInsp();return;}
  if(!L[i])return;if(a==='rm'){L.splice(i,1);varS(L);renderInsp();return;}
  if(a==='ld'){pushHist();I=Object.assign({},DEF,JSON.parse(JSON.stringify(L[i].I)));pose=Object.assign({},L[i].pose);recompute();renderAll();toast(t('Variante chargée : {0}',L[i].nom));}}
