/* ================= dessins SVG ================= */
const DRAW={};
function drawAll(){document.querySelectorAll('svg[data-d]').forEach(s=>{const w=s.clientWidth||600;const fn=DRAW[s.dataset.d];if(fn)s.innerHTML=fn(w,s);});document.querySelectorAll('canvas[data-c]').forEach(c=>{const fn=DRAWC[c.dataset.c];if(fn)fn(c);});}
const DRAWC={};
const T=(x,y,s,a='middle',cl='',st='')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="${cl}" style="${st}">${esc(s)}</text>`;
function poutreSchema(w,o){const H=+o.h||250,pl=26,pr=26,L=o.n,sx=x=>pl+(w-pl-pr)*x/L,yb=86;let s='';
  if(o.pts){for(let tt=0;tt<L;tt++)for(let k=1;k<o.pts;k++){const x=sx(tt+k/o.pts);s+=`<path d="M${x} 30V${yb-6}" stroke="var(--bd2)" stroke-width="2"/><path d="M${x-5} ${yb-13}L${x} ${yb-4}L${x+5} ${yb-13}" fill="var(--bd2)"/>`;}
    s+=T(w/2,20,o.qlab,'middle','tk');}
  else{s+=`<rect x="${sx(0)}" y="38" width="${sx(L)-sx(0)}" height="16" fill="var(--soft)" stroke="var(--bd2)"/>`;for(let i=0;i<=L*4;i++){const x=sx(i/4);s+=`<path d="M${x} 54V${yb-5}" stroke="var(--bd2)"/><path d="M${x-3} ${yb-10}L${x} ${yb-4}L${x+3} ${yb-10}" fill="var(--bd2)"/>`;}
    s+=T(w/2,30,o.qlab,'middle','tk');}
  s+=`<line x1="${sx(0)}" x2="${sx(L)}" y1="${yb}" y2="${yb}" stroke="var(--ink)" stroke-width="4"/>`;
  for(let k=0;k<=L;k++){const x=sx(k);s+=`<path d="M${x} ${yb+2}l-7 12h14z" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`+T(x,yb+28,o.sup[k],'middle','tk','font-weight:600');}
  for(let k=0;k<L;k++)if((sx(1)-sx(0))>78&&(L<=7||k===0||k===L-1))s+=T((sx(k)+sx(k+1))/2,yb+28,o.span[k],'middle','','font-size:12px');
  if(o.M){const top=yb+66,bot=H-18,vs=o.M.map(p=>p[1]),mn=Math.min(0,...vs),mx=Math.max(0,...vs),sy=v=>top+(v-mn)/(mx-mn||1)*(bot-top);
    s+=`<line x1="${sx(0)}" x2="${sx(L)}" y1="${sy(0)}" y2="${sy(0)}" stroke="var(--mut)"/><polygon points="${sx(0)},${sy(0)} ${o.M.map(p=>`${sx(p[0])},${sy(p[1])}`).join(' ')} ${sx(L)},${sy(0)}" fill="var(--soft)"/><polyline points="${o.M.map(p=>`${sx(p[0])},${sy(p[1])}`).join(' ')}" fill="none" stroke="var(--bd2)" stroke-width="2"/>`;
    (o.lab||[]).forEach(p=>{const y=sy(p[1]);s+=T(sx(p[0]),p[1]>0?y+15:y-6,p[2],'middle','tk','font-weight:600');});
    if(o.xs)s+=hvAttr([{l:'M',p:o.M.map(p=>[sx(p[0]),sy(p[1]),o.xs(p[0]),p[1]])}],o.mu||'kN·m');}
  return s;}
function courbeM(n,MS,MSp){const P=[];for(let k=0;k<n;k++){const Ml=MS(k),Mr=MS(k+1),Ms=MSp(k),M0=Ms-(Ml+Mr)/2;for(let i=0;i<=20;i++){const x=i/20;P.push([k+x,Ml*(1-x)+Mr*x+M0*4*x*(1-x)]);}}return P;}
function xsDe(n,l0,u){let a=0,k=0;for(;k<Math.floor(u)&&k<n;k++)a+=l0(k);return a+(k<n?(u-k)*l0(k):0);}
const supNom=(k,n)=>k===0||k===n?'A':(k===1||k===n-1)?'B':'C';
DRAW.schDalle=w=>{const d=R.dalle,n=d.nb,row=nm=>d.rows.find(r=>r.section===nm&&r.bande==='rive').M,spn=k=>k===0||k===n-1?'1':(n>=5?'2,3':'2');
  return poutreSchema(w,{n,qlab:t('q = {0} kN/m (bande de 1 m)',f(d.q,2)),sup:[...Array(n+1)].map((_,k)=>supNom(k,n)),span:[...Array(n)].map((_,k)=>`l0 = ${f((k===0||k===n-1?d.l0r:d.l0m)/1000,2)} m`),
    M:courbeM(n,k=>supNom(k,n)==='A'&&R.D.rives==='mur'?0:row(supNom(k,n)),k=>row(spn(k))),xs:u=>xsDe(n,k=>(k===0||k===n-1?d.l0r:d.l0m)/1000,u),mu:'kN·m/m',lab:[[0,row('A'),f(row('A'),2)],[.5,row('1'),f(row('1'),2)],[1,row('B'),f(row('B'),2)],[n>3?2.5:1.5,row(spn(2)),f(row(spn(2)),2)]],h:300});};
DRAW.schPS=w=>{const s=R.sec,n=R.D.nx,row=nm=>s.rows.find(r=>r.section===nm).M,spn=k=>k===0||k===n-1?'1':(n>=5?'2,3':'2');
  return poutreSchema(w,{n,qlab:`q = ${f(s.q,2)} kN/m`,sup:[...Array(n+1)].map((_,k)=>String(k+1)),span:[...Array(n)].map(()=>`l0 = ${f(s.l0m/1000,2)} m`),
    M:courbeM(n,k=>row(supNom(k,n)),k=>row(spn(k))),xs:u=>xsDe(n,k=>(k===0||k===n-1?s.l0r:s.l0m)/1000,u),lab:[[0,row('A'),f(row('A'),1)],[.5,row('1'),f(row('1'),1)],[1,row('B'),f(row('B'),1)],[1.5,row(spn(1)),f(row(spn(1)),1)],...(n>=4?[[2,row('C'),f(row('C'),1)]]:[])],h:300});};
DRAW.schPP=w=>{const p=R.pp,n=R.D.ny;return poutreSchema(w,{n,pts:R.D.n_sec,qlab:w<560?`G + Q = ${f(p.G,1)} + ${f(p.Q,1)} kN`:t('G = {0} kN + Q = {1} kN à chaque poutre secondaire (tous les {2} m)',f(p.G,2),f(p.Q,2),f(p.a/1000,2)),
  sup:[...Array(n+1)].map((_,k)=>LET[k]),span:[...Array(n)].map(()=>`l0 = ${f(p.l0/1000,2)} m`),h:120});};
function env(w,key,step,unit){const e=R.pp.env,L=e.x[e.x.length-1],H=200,pl=50,pr=14,pt=16,pb=22,ys=[e[key+'max'],e[key+'min']],all=ys.flat().map(v=>v[0]),mn=Math.min(0,...all),mx=Math.max(0,...all);
  const sx=x=>pl+(w-pl-pr)*x/L,sy=v=>pt+(H-pt-pb)*(step?(mx-v)/(mx-mn):(v-mn)/(mx-mn));
  const pts=a=>step?a.map((v,i)=>`${sx(e.x[i])},${sy(v[0])} ${sx(e.x[i+1])},${sy(v[0])}`).join(' '):a.map((v,i)=>`${sx(e.x[i])},${sy(v[0])}`).join(' ');
  const ext=a=>{const i=a.reduce((b,v,j)=>Math.abs(v[0])>Math.abs(a[b][0])?j:b,0),x=step?(e.x[i]+e.x[i+1])/2:e.x[i],y=sy(a[i][0]);return T(Math.min(w-40,Math.max(pl+20,sx(x))),y+((y>H/2)?16:-6),f(a[i][0],1),'middle','tk','font-weight:600');};
  let s=`<line x1="${pl}" x2="${w-pr}" y1="${sy(0)}" y2="${sy(0)}" stroke="var(--mut)"/>`;for(let j=0;j<=R.D.ny;j++)s+=`<path d="M${sx(j*L/R.D.ny)} ${sy(0)}l-6 10h12z" fill="var(--slate)"/>`;
  return s+`<polygon points="${pts(ys[0])} ${pts(ys[1]).split(' ').reverse().join(' ')}" fill="var(--soft)"/><polyline points="${pts(ys[0])}" fill="none" stroke="var(--bd2)" stroke-width="2"/><polyline points="${pts(ys[1])}" fill="none" stroke="var(--slate)" stroke-width="2" stroke-dasharray="5 4"/>${ext(ys[0])}${ext(ys[1])}${T(4,12,unit,'start')}`+hvAttr(ys.map((a,j)=>({l:j?'min':'max',p:step?a.flatMap((v,i)=>[[sx(e.x[i]),sy(v[0]),e.x[i],v[0]],[sx(e.x[i+1]),sy(v[0]),e.x[i+1],v[0]]]):a.map((v,i)=>[sx(e.x[i]),sy(v[0]),e.x[i],v[0]])})),key==='M'?'kN·m':'kN');}
DRAW.envM=w=>env(w,'M',false,'M (kN·m)');DRAW.envV=w=>env(w,'V',true,'V (kN)');
/* coupe transversale de la ligne choisie */
function specCoupe(k){const D=R.D,P=x=>pose[x],st=x=>lirePas(P(x)),stM=x=>{const z=lireZ(P(x));return z?{d:z.d,s:z.s2&&z.s2>z.s1?z.s2:z.s1}:null;};
  if(k.startsWith('dalle')){const[,sec,band]=k.split(':'),neg=/^[ABC]$/.test(sec),p=lirePas(P(k)),adj=lirePas(P(`dalle:${sec==='A'||sec==='B'?'1':(R.dalle.nb>=5?'2,3':'2')}:${band}`));
    return{t:'dalle',h:D.h_dalle,top:neg?p:null,bot:neg?adj:p,titre:t('Dalle, section {0}, bande {1} (bande de 1 m)',sec,t(band))};}
  if(k.startsWith('pot'))return{t:'pot',c:D.poteau,g:groupes(P('pot:L'))[0],tie:st('pot:T'),titre:t('Poteau {0} × {0}',D.poteau)};
  const pp=k.startsWith('pp'),b=pp?D.b_pp:D.b_sec,h=pp?D.h_pp:D.h_sec;let top,bot,tie,titre;
  if(pp){const fil=P('pp:Travée interm. (M−)')||'2Φ14';
    if(k==='pp:Appui B (nu)'||k.startsWith('pp:V:B')||k==='pp:sus'){top=lits(P('pp:Appui B (nu)'),b,true);bot=lits(P('pp:Travée de rive'),b,false);tie=st(k.startsWith('pp:V')?k:'pp:V:B gauche');titre=t('Poutre principale, appui B');}
    else if(k==='pp:Travée interm. (M−)'||k==='pp:Travée interm. (M+)'){top=lits(fil,b,true);bot=lits(P('pp:Travée interm. (M+)'),b,false);tie=stM('pp:V:B droite');titre=t('Poutre principale, travée intermédiaire');}
    else{top=lits(fil,b,true);bot=lits(P('pp:Travée de rive'),b,false);tie=stM('pp:V:A');titre=t('Poutre principale, travée de rive');}}
  else{const sp=R.D.nx>=5?'ps:2,3':'ps:2',sec=k.replace('ps:V:','').replace('ps:','');
    if(/^(A|B|C|B gauche|B droite, C)$/.test(sec)){const key=sec==='A'?'ps:A':sec==='C'||sec==='B droite, C'?(EV['ps:C']?'ps:C':'ps:B'):'ps:B';top=lits(P(key),b,true);bot=lits(P(key==='ps:C'?sp:'ps:1'),b,false);
      tie=st(k.startsWith('ps:V')?k:key==='ps:A'?'ps:V:A':key==='ps:B'?'ps:V:B gauche':'ps:V:B droite, C');titre=t('Poutre secondaire, appui {0}',key.slice(3));}
    else if(sec==='mont'){top=lits(P('ps:mont')||'2Φ12',b,true);bot=lits(P('ps:1'),b,false);tie=stM('ps:V:A');titre=t('Poutre secondaire, travée {0}','1');}
    else{top=lits(P('ps:mont')||'2Φ12',b,true);bot=lits(P(k),b,false);tie=stM(k===sp?'ps:V:B droite, C':'ps:V:A');titre=t('Poutre secondaire, travée {0}',sec);}}
  return{t:'poutre',b,h,hf:D.h_dalle,top,bot,tie,titre,peau:h-D.h_dalle-40>=450?Math.ceil((h-40-D.h_dalle)/200)-1:0};}
function coupeSVG(w,k,H,bare){if(!k)return'';const S=specCoupe(k);H=H||340;let s=bare?'':T(w/2,16,S.titre,'middle','tk','font-weight:600');
  const circ=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${Math.max(2.2,r)}" fill="${c}" stroke="#0006"/>`;
  if(S.t==='poutre'){const bw=Math.min(w*.9,(S.b*2.4)),sc=Math.min(bw/(S.b*2.2),(H-100)/S.h),cx=w/2,y0=62,bb=S.b*sc,hh=S.h*sc,fl=Math.min(w*.92,bb*2.6);
    s+=`<path d="M${cx-fl/2} ${y0}H${cx+fl/2}V${y0+S.hf*sc}H${cx+bb/2}V${y0+hh}H${cx-bb/2}V${y0+S.hf*sc}H${cx-fl/2}Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="1.5"/>`;
    s+=`<path d="M${cx-fl/2} ${y0-4}l6 ${S.hf*sc+8}M${cx+fl/2} ${y0-4}l-6 ${S.hf*sc+8}" stroke="var(--mut)"/>`;
    const c=20*sc,td=(S.tie?S.tie.d:8)*sc;s+=`<rect x="${cx-bb/2+c}" y="${y0+c}" width="${bb-2*c}" height="${hh-2*c}" rx="${3*sc}" fill="none" stroke="#8a95a0" stroke-width="${Math.max(1.5,td)}"/>`;
    const lay=(L,top,col)=>{let off=0;L.forEach((lit,li)=>{const d=lit[0],yy=top?y0+(28+d/2+off)*sc:y0+hh-(28+d/2+off)*sc;posLit(lit,S.b).forEach((o,i)=>s+=circ(cx+o*sc,yy,lit[i]/2*sc,li?col[1]:col[0]));off+=d+(top?30:25);});};
    lay(S.top||[],true,[COUL.sup,COUL.sup2]);lay(S.bot||[],false,[COUL.inf,'#8fb2ff']);
    for(let q=1;q<=S.peau;q++){const yy=y0+(S.hf+(S.h-40-S.hf)*q/(S.peau+1))*sc;s+=circ(cx-bb/2+30*sc,yy,6*sc,COUL.peau)+circ(cx+bb/2-30*sc,yy,6*sc,COUL.peau);}
    s+=`<path d="M${cx-bb/2} ${y0+hh+14}H${cx+bb/2}" stroke="var(--mut)"/>`+T(cx,y0+hh+28,`b = ${S.b}`)+`<path d="M${cx+bb/2+14} ${y0}V${y0+hh}" stroke="var(--mut)"/>`+T(cx+bb/2+18,y0+hh/2,`h = ${S.h}`,'start');
    const txt=(L,lab)=>L&&L.length?`${lab} : `+L.map(l=>l.length+'Φ'+l[0]).join(' + ')+(L.length>1?` (${t('2 lits')})`:''):'';
    if(!bare)s+=T(w/2,36,[txt(S.top,t('haut')),txt(S.bot,t('bas')),S.tie?`${t('étriers')} Φ${S.tie.d}@${S.tie.s}`:''].filter(Boolean).join(' · '),'middle','','font-size:12px');}
  else if(S.t==='dalle'){const sc=Math.min((w-40)/1000,3),hh=Math.max(S.h*sc,40),x0=(w-1000*sc)/2,y0=70;
    s+=`<rect x="${x0}" y="${y0}" width="${1000*sc}" height="${hh}" fill="var(--soft)" stroke="var(--ink)" stroke-width="1.5"/>`;const k2=hh/S.h;
    const row=(p,top,col)=>{if(!p)return;const y=top?y0+(15+p.d/2)*k2:y0+hh-(15+p.d/2)*k2;for(let x=p.s/2;x<1000;x+=p.s)s+=circ(x0+x*sc,y,Math.max(3,p.d/2*k2),col);
      s+=`<line x1="${x0+6}" x2="${x0+1000*sc-6}" y1="${top?y+p.d*k2:y-p.d*k2}" y2="${top?y+p.d*k2:y-p.d*k2}" stroke="${COUL.drep}" stroke-width="2"/>`;};
    row(S.top,true,COUL.dsup);row(S.bot,false,COUL.dinf);s+=T(w/2,y0+hh+26,`1 000 mm · h = ${S.h} mm`)+T(w/2,y0+hh+46,[S.top?`${t('chapeaux')} Φ${S.top.d}@${S.top.s}`:'',S.bot?`${t('porteuses inf.')} Φ${S.bot.d}@${S.bot.s}`:'',t('répartition Φ8')].filter(Boolean).join(' · '));}
  else{const sc=Math.min((w-60)/S.c,(H-80)/S.c),cc=S.c*sc,x0=(w-cc)/2,y0=40;s+=`<rect x="${x0}" y="${y0}" width="${cc}" height="${cc}" fill="var(--soft)" stroke="var(--ink)" stroke-width="1.5"/>`;
    s+=`<rect x="${x0+20*sc}" y="${y0+20*sc}" width="${cc-40*sc}" height="${cc-40*sc}" fill="none" stroke="#8a95a0" stroke-width="${Math.max(1.5,(S.tie?S.tie.d:8)*sc)}"/>`;
    if(S.g){const kk=Math.max(2,S.g.n/4+1),ww=S.c-2*(28+S.g.d/2),P=[];for(let q=0;q<kk;q++){const u=-ww/2+ww*q/(kk-1);P.push([u,-ww/2],[u,ww/2]);if(q>0&&q<kk-1)P.push([-ww/2,u],[ww/2,u]);}
      P.forEach(([u,v])=>s+=circ(w/2+u*sc,y0+cc/2+v*sc,S.g.d/2*sc,COUL.pot));}
    if(!bare)s+=T(w/2,y0+cc+24,`${S.c} × ${S.c} mm · ${pose['pot:L']||''} · ${t('cadres')} ${pose['pot:T']||''}`);}
  return s;}
DRAW.coupe=(w,svg)=>{svg.setAttribute('height',320);return coupeSVG(w,selRow[page],320);};
DRAW.plan=(w,svg)=>{const D=R.D,X=m1X(D,D.nx),Y=m1Y(D,D.ny),pad=46,sc=Math.min((w-2*pad)/X,(Math.min(w*.75,460)-2*pad)/Y),H=Y*sc+2*pad,x=v=>pad+v*sc,y=v=>H-pad-v*sc,s=D.Ly/D.n_sec;let o='';
  o+=`<rect x="${x(0)}" y="${y(Y)}" width="${X*sc}" height="${Y*sc}" fill="var(--soft)"/>`;
  for(let j=0;j<=R.dalle.nb;j++)o+=`<line x1="${x(0)}" x2="${x(X)}" y1="${y(m1S(D,j))}" y2="${y(m1S(D,j))}" stroke="var(--slate)" stroke-width="${Math.max(1.5,D.b_sec*sc)}"/>`;
  for(let i=0;i<=D.nx;i++)o+=`<line x1="${x(m1X(D,i))}" x2="${x(m1X(D,i))}" y1="${y(0)}" y2="${y(Y)}" stroke="var(--bd2)" stroke-width="${Math.max(3,D.b_pp*sc)}"/>`;
  for(let i=0;i<=D.nx;i++)for(let k=0;k<=D.ny;k++){const c=Math.max(7,D.poteau*sc);o+=`<rect x="${x(m1X(D,i))-c/2}" y="${y(m1Y(D,k))-c/2}" width="${c}" height="${c}" fill="var(--ink)"/>`;}
  for(let i=0;i<=D.nx;i++)o+=`<circle cx="${x(m1X(D,i))}" cy="${H-14}" r="11" fill="none" stroke="var(--ink)"/>`+T(x(m1X(D,i)),H-10,String(i+1),'middle','tk');
  for(let k=0;k<=D.ny;k++)o+=`<circle cx="16" cy="${y(m1Y(D,k))}" r="11" fill="none" stroke="var(--ink)"/>`+T(16,y(m1Y(D,k))+4,LET[k],'middle','tk');
  for(let i=0;i<(D.irr?D.nx:1);i++)o+=T((x(m1X(D,i))+x(m1X(D,i+1)))/2,y(Y)-8,`${f(m1lx(D,i),0)}`,'middle','tk');for(let k=0;k<(D.irr?D.ny:1);k++)o+=T(x(X)+8,(y(m1Y(D,k))+y(m1Y(D,k+1)))/2,`${f(m1ly(D,k),0)}`,'start','tk');
  o+=T(x(X)-4,y(Y)-8,t('KL1 {0}×{1} · L1 {2}×{3} tous les {4}',D.b_pp,D.h_pp,D.b_sec,D.h_sec,f(s,0)),'end');
  svg.setAttribute('height',Math.round(H));return o;};
DRAW.planPot=(w,svg)=>{const D=R.D,X=m1X(D,D.nx),Y=m1Y(D,D.ny),pad=40,sc=Math.min((w-2*pad)/X,300/Y),H=Y*sc+2*pad,x=v=>pad+v*sc,y=v=>H-pad-v*sc,cr=R.pot.A0.colR,mx=Math.max(...cr.map(r=>r.N));let o='';
  for(let i=0;i<=D.nx;i++)o+=`<line x1="${x(m1X(D,i))}" x2="${x(m1X(D,i))}" y1="${y(0)}" y2="${y(Y)}" stroke="var(--line)" stroke-width="3"/>`;for(let k=0;k<=D.ny;k++)o+=`<line x1="${x(0)}" x2="${x(X)}" y1="${y(m1Y(D,k))}" y2="${y(m1Y(D,k))}" stroke="var(--line)" stroke-width="2"/>`;
  for(const r of cr){const N=D.n_niv*r.N,rad=8+16*r.N/mx,cx=x(m1X(D,r.i)),cy=y(m1Y(D,r.k)),k=cmap(r.N/mx).map(v=>Math.round(v*255));
    o+=`<circle cx="${cx}" cy="${cy}" r="${rad}" fill="rgb(${k})" stroke="var(--ink)"/>`+T(cx,cy-rad-5,f(N+D.n_niv*R.pot.pp,0),'middle','tk');}
  for(let i=0;i<=D.nx;i++)o+=T(x(m1X(D,i)),H-8,String(i+1),'middle','tk');for(let k=0;k<=D.ny;k++)o+=T(12,y(m1Y(D,k))+4,LET[k],'middle','tk');svg.setAttribute('height',Math.round(H));return o;};
function prof(w,fn,L,n,lab,sup){if(!A)return'';const H=190,pl=46,pr=12,pt=18,pb=26,N=160,P=[...Array(N+1)].map((_,i)=>{const x=i/N*L;return[x,-fn(x)*1000];}),mx=Math.max(...P.map(p=>p[1]),.01);
  const sx=x=>pl+(w-pl-pr)*x/L,sy=v=>pt+(H-pt-pb)*v/mx;let s=`<line x1="${pl}" x2="${w-pr}" y1="${sy(0)}" y2="${sy(0)}" stroke="var(--mut)"/>`;
  for(let k=0;k<=n;k++)s+=`<path d="M${sx(sup?sup[k]:k*L/n)} ${sy(0)}l-6 10h12z" fill="var(--slate)"/>`;
  const im=P.reduce((b,p,i)=>p[1]>P[b][1]?i:b,0);s+=`<polyline points="${P.map(p=>`${sx(p[0])},${sy(p[1])}`).join(' ')}" fill="none" stroke="var(--bd2)" stroke-width="2.5"/>`+T(sx(P[im][0]),sy(P[im][1])+16,`${f(P[im][1],2)} mm`,'middle','tk','font-weight:600')+T(4,12,lab,'start')+hvAttr([{l:'f',p:P.filter((_,i)=>i%2===0).map(p=>[sx(p[0]),sy(p[1]),p[0],p[1]])}],'mm');return s;}
DRAW.profPP=w=>{if(!A)return'';let bi=0,bv=0;for(let i=0;i<=R.D.nx;i++)for(let q=.1;q<1;q+=.1){const v=-A.pp(i,q*m1Y(R.D,R.D.ny)/1000)[2];if(v>bv){bv=v;bi=i;}}return prof(w,y=>A.pp(bi,y)[2],m1Y(R.D,R.D.ny)/1000,R.D.ny,t('file {0}',bi+1),R.D.irr?R.D.Y.map(v=>v/1000):null);};
DRAW.profPS=w=>{if(!A)return'';let bj=0,bv=0;for(let j=0;j<=R.dalle.nb;j++)for(let q=.05;q<1;q+=.05){const v=-A.ps(j,q*m1X(R.D,R.D.nx)/1000)[2];if(v>bv){bv=v;bj=j;}}return prof(w,x=>A.ps(bj,x)[2],m1X(R.D,R.D.nx)/1000,R.D.nx,t('file y = {0} m',f(m1S(R.D,bj)/1000,2)),R.D.irr?R.D.X.map(v=>v/1000):null);};
/* ---------- éléments finis : carte de couleurs ---------- */
const DIV=[[0,[31,93,153]],[.25,[156,195,223]],[.5,[247,245,242]],[.75,[232,160,141]],[1,[143,29,44]]];
const dcol=v=>{v=Math.max(0,Math.min(1,v));let i=0;while(i<DIV.length-2&&v>DIV[i+1][0])i++;const[a,ca]=DIV[i],[b,cb]=DIV[i+1],u=(v-a)/(b-a);return ca.map((c,j)=>Math.round(c+(cb[j]-c)*u));};
function feChamp(){if(!FE)return null;const q=feV.q,e=feV.e,src=q==='w'?FE.Rs.w:FE.Rs[q];return src[e];}
DRAWC.fe=cv=>{if(!FE)return;const M=FE.M,D=R.D,X=D.nx*D.Lx/1000,Y=D.ny*D.Ly/1000,w=cv.clientWidth||700,pad=34,sc=(w-2*pad)/X,h=Math.round(Y*sc+2*pad),dpr=Math.min(2,devicePixelRatio||1);
  cv.width=w*dpr;cv.height=h*dpr;cv.style.height=h+'px';const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
  const v=feChamp(),isW=feV.q==='w';let mn=Infinity,mx=-Infinity;for(const a of v){if(a<mn)mn=a;if(a>mx)mx=a;}const am=Math.max(Math.abs(mn),Math.abs(mx))||1;feV.range=[mn,mx];
  const off=document.createElement('canvas');off.width=M.nX;off.height=M.nY;const og=off.getContext('2d'),img=og.createImageData(M.nX,M.nY);
  for(let i=0;i<M.nX;i++)for(let j=0;j<M.nY;j++){const val=v[M.id(i,j)],c=isW?cmap(val/(mx||1)).map(z=>Math.round(z*255)):dcol(.5+val/(2*am)),p=4*((M.nY-1-j)*M.nX+i);img.data[p]=c[0];img.data[p+1]=c[1];img.data[p+2]=c[2];img.data[p+3]=255;}
  og.putImageData(img,0,0);g.imageSmoothingEnabled=true;g.drawImage(off,0,0,M.nX,M.nY,pad,pad,X*sc,Y*sc);
  const css=getComputedStyle(cv),ink=css.color;g.strokeStyle='rgba(20,20,20,.55)';g.lineWidth=1;
  for(let j=0;j<=R.dalle.nb;j++){const yy=pad+(Y-j*M.s)*sc;g.beginPath();g.moveTo(pad,yy);g.lineTo(pad+X*sc,yy);g.stroke();}
  g.lineWidth=2.5;g.strokeStyle='rgba(60,10,20,.8)';for(let i=0;i<=D.nx;i++){const xx=pad+i*M.Lx*sc;g.beginPath();g.moveTo(xx,pad);g.lineTo(xx,pad+Y*sc);g.stroke();}
  g.fillStyle='#15222b';for(let i=0;i<=D.nx;i++)for(let k=0;k<=D.ny;k++){const c=Math.max(6,D.poteau/1000*sc);g.fillRect(pad+i*M.Lx*sc-c/2,pad+(Y-k*D.Ly/1000)*sc-c/2,c,c);}
  g.fillStyle=ink;g.font='12px "IBM Plex Sans",sans-serif';g.textAlign='center';for(let i=0;i<=D.nx;i++)g.fillText(String(i+1),pad+i*M.Lx*sc,h-10);g.textAlign='right';for(let k=0;k<=D.ny;k++)g.fillText(LET[k],pad-10,pad+(Y-k*D.Ly/1000)*sc+4);
  // extrêmes
  let imx=0,imn=0;v.forEach((a,q)=>{if(a>v[imx])imx=q;if(a<v[imn])imn=q;});const mark=(q,lab)=>{const i=Math.floor(q/M.nY),j=q%M.nY,xx=pad+i*M.a*sc,yy=pad+(Y-j*M.b)*sc;g.beginPath();g.arc(xx,yy,5,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=2;g.strokeStyle='#111';g.stroke();
    g.font='600 12px "IBM Plex Sans",sans-serif';g.textAlign=xx>w-120?'right':'left';const tx_=lab,tw=g.measureText(tx_).width;const bx=xx>w-120?xx-8-tw-6:xx+8;g.fillStyle='rgba(255,255,255,.9)';g.fillRect(bx-3,yy-20,tw+12,18);g.fillStyle='#111';g.textAlign='left';g.fillText(tx_,bx+3,yy-7);};
  const u=isW?' mm':' kN·m/m',k=isW?1000:1;if(!isW||mx>0)mark(imx,`max ${f(v[imx]*k,2)}${u}`);if(!isW)mark(imn,`min ${f(v[imn]*k,2)}${u}`);
  cv._map={pad,sc,Y,X};};
/* ligne de moment : EF contre la note */
DRAW.feLig=(w,svg)=>{if(!FE)return'';const typ=svg.dataset.t,L=FE.cmp.lignes[typ],D=R.D,H=230,pl=52,pr=12,pt=18,pb=26;let note;
  if(typ==='ps'){const s=R.sec,n=D.nx,row=nm=>s.rows.find(r=>r.section===nm).M,spn=k=>k===0||k===n-1?'1':(n>=5?'2,3':'2');note=[courbeM(n,k=>row(supNom(k,n)),k=>row(spn(k))).map(p=>[p[0]*D.Lx/1000,p[1]])];}
  else{const e=R.pp.env;note=[e.x.map((x,i)=>[x,e.Mmax[i][0]]),e.x.map((x,i)=>[x,e.Mmin[i][0]])];}
  const Lx=L.x[L.x.length-1],all=[...L.max,...L.min,...note.flat().map(p=>p[1])],mn=Math.min(0,...all),mx=Math.max(0,...all),sx=x=>pl+(w-pl-pr)*x/Lx,sy=v=>pt+(H-pt-pb)*(v-mn)/(mx-mn);
  let s=`<line x1="${pl}" x2="${w-pr}" y1="${sy(0)}" y2="${sy(0)}" stroke="var(--mut)"/>`;const nsp=typ==='ps'?D.nx:D.ny;for(let k=0;k<=nsp;k++)s+=`<path d="M${sx(k*Lx/nsp)} ${sy(0)}l-6 10h12z" fill="var(--slate)"/>`;
  for(const v of[mn,mx])s+=T(pl-6,sy(v)+4,f(v,0),'end');
  s+=`<polygon points="${L.x.map((x,i)=>`${sx(x)},${sy(L.max[i])}`).join(' ')} ${L.x.map((x,i)=>`${sx(x)},${sy(L.min[i])}`).reverse().join(' ')}" fill="var(--soft)"/>`;
  s+=[L.max,L.min].map(a=>`<polyline points="${L.x.map((x,i)=>`${sx(x)},${sy(a[i])}`).join(' ')}" fill="none" stroke="var(--bd2)" stroke-width="2.2"/>`).join('');
  s+=note.map(a=>`<polyline points="${a.map(p=>`${sx(p[0])},${sy(p[1])}`).join(' ')}" fill="none" stroke="var(--ch2)" stroke-width="2" stroke-dasharray="6 4"/>`).join('');
  return s+T(4,12,'M (kN·m)','start');};
/* barres horizontales */
const hbars=(rows,u)=>{const mx=Math.max(...rows.flatMap(r=>[r[1],r[2]]).map(Math.abs),1e-9);return`<div class="hb">${rows.map(([l,a,b,la,lb])=>`<span>${esc(l)}</span><div><div class="hr"><i class="a" style="width:${Math.abs(a)/mx*60}%"></i><em>${la||''} ${f(a,u)}</em></div><div class="hr"><i style="width:${Math.abs(b)/mx*60}%"></i><em>${lb||''} ${f(b,u)}</em></div></div>`).join('')}</div>`;};
/* étude des sections : coût en fonction de la hauteur */
DRAW.etude=(w,svg)=>{const E=OPT&&OPT.etude&&OPT.etude[svg.dataset.p];if(!E)return T(w/2,40,t('Lancez l’étude pour tracer la courbe.'),'middle');const ok=E.filter(r=>!r.err),H=200,pl=56,pr=14,pt=22,pb=34;
  if(!ok.length)return'';const xs=ok.map(r=>r.v),ys=ok.map(r=>r.cout),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys)*0.995,y1=Math.max(...ys)*1.005,sx=x=>pl+(w-pl-pr)*(x-x0)/((x1-x0)||1),sy=y=>pt+(H-pt-pb)*(y1-y)/((y1-y0)||1);
  let s=`<line x1="${pl}" x2="${w-pr}" y1="${H-pb}" y2="${H-pb}" stroke="var(--line)"/>`;ok.forEach(r=>s+=T(sx(r.v),H-pb+16,String(r.v),'middle'));s+=T(pl-6,sy(y1)+4,f(y1/1000,1)+' k','end')+T(pl-6,sy(y0)+4,f(y0/1000,1)+' k','end');
  s+=`<polyline points="${ok.map(r=>`${sx(r.v)},${sy(r.cout)}`).join(' ')}" fill="none" stroke="var(--ch2)" stroke-width="2"/>`;
  const best=ok.filter(r=>r.ok&&r.pre).reduce((b,r)=>!b||r.cout<b.cout?r:b,null);
  ok.forEach(r=>{s+=`<circle cx="${sx(r.v)}" cy="${sy(r.cout)}" r="${r.cur||r===best?6:4}" fill="${!r.ok||!r.pre?'var(--card)':r===best?'var(--ok)':r.cur?'var(--bd2)':'var(--ch2)'}" stroke="${!r.ok?'var(--ko)':'var(--ink)'}" stroke-width="1.5"/>`;});
  if(best)s+=T(sx(best.v),sy(best.cout)-10,t('optimum'),'middle','tk','font-weight:600');const cur=ok.find(r=>r.cur);if(cur&&cur!==best)s+=T(sx(cur.v),sy(cur.cout)+20,t('actuel'),'middle','tk');
  return s+T(w/2,H-4,svg.dataset.p==='h_pp'?t('hauteur de la poutre principale h (mm)'):t('hauteur de la poutre secondaire h (mm)'),'middle')+T(4,12,t('coût (¥)'),'start');};
