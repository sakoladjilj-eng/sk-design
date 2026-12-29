/* ================= Modèle 3 : dalle continue à un sens sur murs ou poutres, moteur (GB 50010 §9.1, redistribution plastique) ================= */
/* Milieux 三a et 三b : enveloppe élastique sans réduction (GB 50010 §5.4.2). */
/* Une bande de 1 m, continue sur ses appuis. Portées et charges voisines (écart ≤ 10 %) : coefficients de moment de la méthode plastique.
   Sinon : enveloppe élastique, moments d'appui réduits de 20 %, moments de travée contrôlés par l'équilibre (1,02 M0). Balcon possible à chaque bout. */
const DEF3={v:2,n:4,L:2400,Ly:12000,rive:'mur',inter:'mur',tw:240,a:120,bi:240,hb:400,H:3,lcg:0,lcd:0,qc:0,Pc:0,h:80,voute:'non',q_k:6,g_sup:0,e_revet:20,e_enduit:15,
  beton:'C30',acier:'HRB400',env:'1',psiq:0.5,gamma_ba:25,gamma_mortier:20,gamma_enduit:17,gG:1.3,gQ:1.3};
const M3LIM={n:[2,8],L:[1000,6000],Ly:[1000,60000],tw:[100,600],a:[60,370],bi:[100,600],hb:[150,1200],H:[2,8],lcg:[0,2500],lcd:[0,2500],qc:[0,20],Pc:[0,20],h:[50,250],q_k:[0,50],g_sup:[0,30],e_revet:[0,100],e_enduit:[0,40],gG:[1,2],gQ:[1,2]};
const M3APP={mur:'Mur en maçonnerie',poutre:'Poutre coulée avec la dalle'};
const M3HM=80;/* dalle pleine coulée sur place : 80 mm au moins (GB 55008 §4.4.4 ; GB 50010 §9.1.2) */
const M3VOU={non:'Non',oui:'Oui : −20 % (panneaux intérieurs)'};
/* moments sur appuis d'une dalle continue élastique (trois moments), moments de bout connus */
function m3Tri(L,w,Ma,Mb){const n=L.length,M=new Array(n+1).fill(0);M[0]=Ma;M[n]=Mb;if(n<2)return M;const m=n-1,A=Array.from({length:m},()=>new Array(m).fill(0)),b=new Array(m).fill(0);
  for(let i=1;i<n;i++){const r=i-1;A[r][r]=2*(L[i-1]+L[i]);b[r]=-(w[i-1]*L[i-1]**3+w[i]*L[i]**3)/4;if(i>1)A[r][r-1]=L[i-1];else b[r]-=Ma*L[0];if(i<n-1)A[r][r+1]=L[i];else b[r]-=Mb*L[n-1];}
  const x=solve(A,b);for(let i=1;i<n;i++)M[i]=x[i-1];return M;}
const m3Mx=(q,L,a,b,x)=>q*x*(L-x)/2+a*(1-x/L)+b*x/L,m3Vx=(q,L,a,b,x)=>q*(L/2-x)+(b-a)/L;
/* flèche (vers le bas) d'une travée : charge uniforme et moments de bout */
const m3Wx=(q,L,a,b,x,EI)=>(q*x*(L**3-2*L*x*x+x**3)/24+a*x*(L-x)*(2*L-x)/(6*L)+b*x*(L*L-x*x)/(6*L))/EI;
const m3Wc=(q,P,l,y,EI)=>(q*y*y*(6*l*l-4*l*y+y*y)/24+P*y*y*(3*l-y)/6)/EI;
/* aciers de répartition : Φ6 ou Φ8, espacement ≤ 250 mm (GB 50010 §9.1.7) */
function m3Rep(A){let b=null;for(const d of[6,8,10])for(const s of[250,200,150]){const a=area(d)*1000/s;if(a>=A-1e-9&&(!b||a<b[2]))b=[d,s,a];}return b;}
function m3VRep(o,txt){const p=lirePas(txt);if(!p)return{bad:'format attendu : Φ8@200'};const A=area(p.d)*1000/p.s,pb=[];if(p.s>250)pb.push('espacement > 250');if(p.s<70)pb.push('espacement < 70');if(p.d<6)pb.push('diamètre < 6 mm');if(A<o.As_ret-1e-6)pb.unshift('section insuffisante');return{txt:`Φ${p.d}@${p.s}`,A,ok:!pb.length,msg:pb.join(', ')};}
const m3HcMin=l=>l<=500?80:l<=1200?80+20*(l-500)/700:Math.max(100,l/12);
function calcul3(I,P){P=P||{};const D=Object.assign(derive(Object.assign({},DEF,I,{acier_dalle:I.acier,acier_etr:'HPB300'})),{n:Math.round(I.n)});
  const n=D.n,lx=Array.isArray(I.Ls)&&I.Ls.length===n&&I.Ls.every(v=>Number.isFinite(+v)&&+v>0)?I.Ls.map(Number):new Array(n).fill(+I.L),h=+I.h,h0=h-20-D.dCs,R={D,lx,n,h,h0,pbad:{},P};
  D.irr=lx.some(v=>v!==lx[0]);const cum=[0];for(const v of lx)cum.push(cum[cum.length-1]+v);R.cum=cum;
  const kind=j=>j===0||j===n?I.rive:I.inter,wS=j=>j===0||j===n?+I.tw:+I.bi,lc=[+I.lcg||0,+I.lcd||0];R.kind=kind;R.wS=wS;R.lc=lc;
  /* charges */
  const gR=D.gamma_mortier*D.e_revet/1000,g0=D.gamma_ba*h/1000,gE=D.gamma_enduit*D.e_enduit/1000,gB=gR+g0+gE,g=gB+(+I.g_sup||0),q=+I.q_k;
  const qT=k=>{const o=(I.chP||[]).find(c=>c.k===k);return o?o.q:q;},eT=k=>(I.equ||[]).filter(c=>c.k===k).reduce((a,c)=>a+c.g,0);
  const qc=+I.qc>0?+I.qc:q,Pc=+I.Pc||0,pc=D.gG*g+D.gQ*qc,Mbal=(l,G,Q)=>-((D.gG*g*G+D.gQ*qc*Q)*(l/1000)**2/2+D.gG*Pc*G*l/1000);
  Object.assign(R,{gR,g0,gE,g,q,qc,Pc,pc,chg:(I.chP||[]).some(c=>c.k<n)||(I.equ||[]).some(c=>c.k<n)});
  /* portées nettes et portées de calcul */
  R.sp=lx.map((L,k)=>{const ln=L-wS(k)/2-wS(k+1)/2,w0=k===0&&kind(0)==='mur',w1=k===n-1&&kind(n)==='mur';let l0=ln,rg='ln';if(w0||w1){const a=(w0&&lc[0])||(w1&&lc[1])?+I.tw:+I.a,u=ln+h/2,v=ln+a/2;l0=Math.min(u,v);rg=u<=v?'ln + h/2':'ln + a/2';}
    const gk=g+eT(k),qk=qT(k);return{k,L,ln,l0,rg,g:gk,q:qk,ge:eT(k),p:D.gG*gk+D.gQ*qk};});
  const sp=R.sp;let ec=0,ep=0;for(let k=1;k<n;k++){ec=Math.max(ec,Math.abs(sp[k].l0-sp[k-1].l0)/Math.min(sp[k].l0,sp[k-1].l0));ep=Math.max(ep,Math.abs(sp[k].p-sp[k-1].p)/Math.min(sp[k].p,sp[k-1].p));}
  R.ecart=ec;R.ecp=ep;R.ela=D.ela;R.irr=R.ela||ec>0.10+1e-9||ep>0.10+1e-9;const LM=sp.map(s=>s.l0/1000);R.LM=LM;
  /* élastique : enveloppe par superposition, Q travée par travée */
  const NI=20,z=()=>new Array(n).fill(0),cas=[{w:sp.map(s=>D.gG*s.g),a:lc[0]?Mbal(lc[0],1,0):0,b:lc[1]?Mbal(lc[1],1,0):0,fx:1},...sp.map((s,k)=>{const w=z();w[k]=D.gQ*s.q;return{w,a:0,b:0};}),...(lc[0]?[{w:z(),a:Mbal(lc[0],0,1),b:0}]:[]),...(lc[1]?[{w:z(),a:0,b:Mbal(lc[1],0,1)}]:[])];
  for(const c of cas)c.M=m3Tri(LM,c.w,c.a,c.b);
  R.elS=[...Array(n+1)].map((_,j)=>cas.reduce((a,c)=>a+(c.fx?c.M[j]:Math.min(0,c.M[j])),0));
  /* milieux 三a et 三b : en travée, la portée va d'axe en axe (GB 50010 §5.2.4) ; sur appui, la portée nette donne le moment au nu */
  const LC=R.ela?sp.map((s,k)=>{const w0=k===0&&kind(0)==='mur',w1=k===n-1&&kind(n)==='mur';return(w0||w1?s.l0+(w0?0:wS(k)/2)+(w1?0:wS(k+1)/2):s.L)/1000;}):LM,cas2=R.ela?cas.map(c=>({w:c.w,fx:c.fx,M:m3Tri(LC,c.w,c.a,c.b)})):cas;
  R.elT=sp.map((s,k)=>{let m=-1e9;for(let i=0;i<=NI;i++){const x=LC[k]*i/NI;m=Math.max(m,cas2.reduce((a,c)=>{const v=m3Mx(c.w[k],LC[k],c.M[k],c.M[k+1],x);return a+(c.fx?v:Math.max(0,v));},0));}return Math.max(0,m);});
  R.elF=m3Tri(LM,sp.map(s=>s.p),lc[0]?Mbal(lc[0],1,1):0,lc[1]?Mbal(lc[1],1,1):0);
  /* moments de calcul */
  const libre=j=>kind(j)==='mur',vo=I.voute==='oui'&&I.inter==='poutre',cT=k=>(k===0&&libre(0))||(k===n-1&&libre(n))?1/11:k===0||k===n-1?1/14:1/16,cS=j=>j===0||j===n?(libre(j)?0:-1/16):j===1||j===n-1?(n===2?-1/10:-1/11):-1/14;
  const Msup=[],Src=[];for(let j=0;j<=n;j++){const A=[sp[j-1],sp[j]].filter(Boolean),l=Math.max(...A.map(s=>s.l0)),p=Math.max(...A.map(s=>s.p)),bal=j===0?lc[0]:j===n?lc[1]:0;let c=cS(j),M=c*p*(l/1000)**2,src=c?'coef':'nul',red=1;
    if(R.irr&&j>0&&j<n){M=(R.ela?1:0.8)*R.elS[j];src='enp';}
    if(vo&&!R.irr&&j>1&&j<n-1){red=0.8;M*=red;}
    if(bal){const Mb=Mbal(bal,1,1);if(Mb<M||!c){M=Mb;src='bal';}}
    Msup.push(M);Src.push({j,c,l0:l,p,M,src,red,bal});}
  const Mtr=sp.map((s,k)=>{let c=cT(k),red=1,M=c*s.p*(s.l0/1000)**2,src='coef',M0=s.p*(s.l0/1000)**2/8,Mm=(Math.abs(k===0&&!lc[0]&&libre(0)?0:Msup[k])+Math.abs(k===n-1&&!lc[1]&&libre(n)?0:Msup[k+1]))/2;
    if(R.irr){/* un appui de bout ne soulage pas la travée : le balcon peut être vide */const m0=k===0?0:Math.abs(Msup[k]),m1=k===n-1?0:Math.abs(Msup[k+1]);Mm=(m0+m1)/2;M=Math.max(1.02*M0-Mm,R.elT[k]);src='enp';}
    else if(vo&&k>0&&k<n-1){red=0.8;M*=red;}
    return{k,c,l0:s.l0,p:s.p,M,src,red,M0,Mm};});
  /* sections */
  const rmin=rhoMin(D,true,D.fy_dalle),Asmin=rmin*1000*h;R.rmin=rmin;R.Asmin=Asmin;R.smax=h<=150?200:250;
  const sect=o=>{const fx=Math.abs(o.M)<1e-9?{alpha_s:0,xi:0,As:0}:flexion(o.M,1000,h0,D,D.fy_dalle),As=Number.isFinite(fx.As)?fx.As:0,okXi=Number.isFinite(fx.xi)&&fx.xi<=(D.ela?xiB(D):0.35)+1e-9;o.h0=h0;o.alpha_s=fx.alpha_s;o.xi=fx.xi;o.As=As;o.okXi=okXi;
    o.As_ret=o.cons!=null?Math.max(o.cons,As):Math.max(As,Asmin);const ch=okXi?choixDalle(o.As_ret):null;o.prop=ch?`Φ${ch[0]}@${ch[1]}`:'—';o.Apr=ch?ch[2]:0;o.ok=okXi;return o;};
  const pose=(k,o,v)=>{if(!P[k])return;const r=v(o,P[k]);if(r.bad)R.pbad[k]=r.bad;else m2Mine(o,r);},vp=(o,x)=>m2VPas(o,x,R.smax);
  R.T=Mtr.map(o=>{sect(o);o.key='t:'+o.k;pose(o.key,o,vp);return o;});
  R.S=Src.map(o=>{const nu=(o.j===0||o.j===n)&&o.src==='nul';if(nu){const At=R.T[o.j===0?0:n-1].Apr||0;o.cons=Math.max(area(8)*1000/200,At/3);o.At=At;}sect(o);o.key='s:'+o.j;pose(o.key,o,vp);return o;});
  /* longueur des chapeaux depuis le nu */
  const up=v=>Math.ceil(v/10-1e-9)*10;R.rap=Math.max(...sp.map(s=>s.q/s.g));R.fr=R.rap<=3?4:3;
  for(const o of R.S){const ln=Math.max(...[sp[o.j-1],sp[o.j]].filter(Boolean).map(s=>s.ln)),l0=Math.max(...[sp[o.j-1],sp[o.j]].filter(Boolean).map(s=>s.l0));
    o.len=o.src==='nul'?up(l0/7):o.bal?Math.max(up(o.bal),up(ln/R.fr)):up(ln/R.fr);o.rl=o.src==='nul'?'l0/7':o.bal?`max(l ; ln/${R.fr})`:`ln/${R.fr}`;}
  /* répartition */
  const Ap=Math.max(...R.T.map(o=>o.Apr||0),...R.S.filter(o=>o.src!=='nul').map(o=>o.Apr||0)),A1=0.15*Ap,A2=0.0015*1000*h,rp={key:'rep',Ap,A1,A2,As_ret:Math.max(A1,A2)},ch=m3Rep(rp.As_ret);rp.prop=ch?`Φ${ch[0]}@${ch[1]}`:'—';rp.Apr=ch?ch[2]:0;rp.ok=!!ch;pose('rep',rp,m3VRep);R.rep=rp;
  /* effort tranchant */
  const bh=Math.pow(800/Math.max(800,h0),0.25);R.bh=bh;R.Vc=0.7*bh*D.ft*1000*h0/1e3;R.V=[];
  for(const s of sp){const k=s.k,mk=(j,c,sd)=>{let v,src='coef';if(R.ela){/* appuis de bout libres de tourner : c'est le cas le plus défavorable */const m=q=>q===0||q===n?0:Math.abs(Msup[q]),a=sd<0?k:k+1,b=sd<0?k+1:k;v=Math.max(c*s.p*s.ln/1000,s.p*s.ln/2000+Math.max(0,m(a)-m(b))/(s.l0/1000));src='enp';c=null;}else if(R.irr){v=s.p*s.ln/2000+Math.max(0,Math.abs(Msup[sd<0?k:k+1])-Math.abs(Msup[sd<0?k+1:k]))/(s.l0/1000);src='enp';c=null;}else v=c*s.p*s.ln/1000;R.V.push({j,k,sd,c,p:s.p,ln:s.ln,v,src});};
    const c0=k===0?(libre(0)?0.45:0.5):0.55,c1=k===n-1?(libre(n)?0.45:0.5):k===0?0.6:0.55,c0b=k===n-1&&k>0?0.6:c0;mk(k,c0b,-1);mk(k+1,c1,1);}
  lc.forEach((l,e)=>{if(l)R.V.push({j:e?n:0,bal:1,sd:e?-1:1,p:pc,ln:l,v:pc*l/1000+D.gG*Pc,src:'bal'});});R.Vmax=R.V.reduce((a,b)=>b.v>a.v?b:a);
  R.Mbal=Mbal;R.pcG=D.gG*g;R.det=m3Det(R);m3Checks(R);return R;}
const m3Ap=j=>m2Lt(j),m3TN=k=>t('Travée {0} ({1}–{2})',k+1,m3Ap(k),m3Ap(k+1)),m3SN=j=>t('Appui {0}',m3Ap(j)),m3CN=e=>t(e?'Balcon droit':'Balcon gauche');
/* noms LB : les travées de même portée et de mêmes barres portent le même nom */
function m3Det(R){const L=[],N=[];for(const o of R.T){const key=[R.lx[o.k],o.prop,R.S[o.k].prop,R.S[o.k+1].prop].join('|');let i=N.indexOf(key);if(i<0)i=N.push(key)-1;L.push('LB'+(i+1));}return{nom:L,nt:N.length};}
/* dessin et position : début de dalle, axes, fin (mm) */
function m3Geo(R){const I=R.D,e0=R.lc[0]?R.lc[0]+I.tw/2:(R.kind(0)==='mur'?I.a-I.tw/2:I.tw/2),e1=R.lc[1]?R.lc[1]+I.tw/2:(R.kind(R.n)==='mur'?I.a-I.tw/2:I.tw/2),s0=Math.max(e0,I.tw/2),s1=Math.max(e1,I.tw/2),X=R.cum.map(v=>v+s0);return{X,a:s0-e0,b:X[R.n]+e1,W:X[R.n]+s1};}
/* flèche élastique, charge de calcul : travées toutes chargées, balcon chargé ou sous G seul ; balcon chargé, travée voisine sous G seul */
function m3Defl(R){if(R._df)return R._df;const D=R.D,EI=D.Ec*1e3*(R.h/1000)**3/12,LM=R.LM,n=R.n,FF=[R.elF,...(R.lc[0]||R.lc[1]?[m3Tri(LM,R.sp.map(s=>s.p),R.lc[0]?R.Mbal(R.lc[0],1,0):0,R.lc[1]?R.Mbal(R.lc[1],1,0):0)]:[])],W=R.sp.map((s,k)=>{let m=0;for(const F of FF)for(let i=1;i<40;i++)m=Math.max(m,m3Wx(s.p,LM[k],F[k],F[k+1],LM[k]*i/40,EI));return m*1000;});
  const wg=R.sp.map(s=>D.gG*s.g),B=[0,1].map(e=>{const l=R.lc[e]/1000;if(!l)return null;const M=m3Tri(LM,wg,e===0?R.Mbal(R.lc[0],1,1):0,e===1?R.Mbal(R.lc[1],1,1):0),k=e?n-1:0,L=LM[k],th=e?-(wg[k]*L**3/24+M[k]*L/6+M[k+1]*L/3)/EI:-(wg[k]*L**3/24+M[k]*L/3+M[k+1]*L/6)/EI;
    return Math.max(0,th*l+m3Wc(R.pc,D.gG*R.Pc,l,l,EI),m3Wc(R.pc,D.gG*R.Pc,l,l,EI))*1000;});R._df={EI,W,B};return R._df;}
function m3Lu(R){if(R._lu)return R._lu;let lu=Infinity,gov='';const D=R.D,tst=(l,g)=>{if(l<lu){lu=l;gov=g;}};
  for(const o of R.T)if(o.M>1e-9&&o.Apr)tst(sgMu(o.Apr,1000,R.h0,D,D.fy_dalle)/o.M,t('flexion, {0}',m3TN(o.k)));for(const o of R.S)if(Math.abs(o.M)>1e-9&&o.Apr)tst(sgMu(o.Apr,1000,R.h0,D,D.fy_dalle)/Math.abs(o.M),t('flexion, {0}',m3SN(o.j)));
  tst(R.Vc/R.Vmax.v,t('effort tranchant, appui {0}',m3Ap(R.Vmax.j)));R._lu={lu,gov};return R._lu;}
function m3Sg(R,id){R._sg=R._sg||{};const key=id+'|'+R.D.psiq+'|'+LANG;if(key in R._sg)return R._sg[key];let s=null;const D=R.D,df=m3Defl(R),L=m3Lu(R),bal=id.startsWith('c:');
  const o=bal?R.S[id==='c:0'?0:R.n]:R.T[+id.slice(2)],e=id==='c:0'?0:1,wel=bal?df.B[e]:df.W[o.k],sp=bal?null:R.sp[o.k];
  if(o&&o.Apr&&wel>1e-6&&Math.abs(o.M)>1e-9){const Lu=R.lc[e]&&bal?{lu:sgMu(o.Apr,1000,R.h0,D,D.fy_dalle)/Math.abs(o.M),gov:t('flexion, {0}',m3CN(e))}:L;
    s=m2SgCore({part:id,nom:bal?m3CN(e):m3TN(o.k),b:1000,h:R.h,bf:1000,hf:0,As:o.Apr,h0:R.h0,Md:Math.abs(o.M),fy:D.fy_dalle,prop:o.prop,wel,l0:bal?2*R.lc[e]:sp.l0,gk:bal?R.g:sp.g,qk:bal?R.qc:sp.q,lu:Lu.lu,gov:Lu.gov,sec:bal?m3CN(e):m3TN(o.k)},D);}
  R._sg[key]=s;return s;}
const m3SgIds=R=>[...R.T.map(o=>'t:'+o.k),...(R.lc[0]?['c:0']:[]),...(R.lc[1]?['c:1']:[])];
function m3Checks(R){const D=R.D,L=[],add=(st,grp,lab,ok,val,o)=>L.push(Object.assign({st,grp,lab,ok,val,msg:''},o||{})),pm=o=>o.pmsg?()=>tx(o.pmsg):'',G=()=>t('Dalle');
  const rat=D.Ly/Math.max(...R.lx),l0m=Math.max(...R.sp.map(s=>s.l0)),hm=M3HM,he=Math.max(l0m/30,hm);R.rat=rat;R.hreq=he;
  add('charges',G,()=>t('Rapport des côtés : la dalle porte dans un seul sens (GB 50010 §9.1.1)'),rat>=2,`${f(D.Ly/1000,2)} / ${f(Math.max(...R.lx)/1000,2)} = ${f(rat,2)}`,{msg:rat<2?'Rapport sous 2 : la dalle porte dans les deux sens, utilise le Modèle 2.':rat<3?'Entre 2 et 3 : calcul à un sens permis, avec assez de barres dans le sens long.':''});
  add('charges',G,()=>t('Épaisseur de la dalle (GB 50010 §9.1.2)'),R.h>=he-1e-9,`h = ${R.h} ${R.h>=he-1e-9?'≥':'<'} max(l0/30 = ${f(l0m/30,0)} ; ${hm}) mm`,{geo:1,msg:R.h>=he-1e-9?'':'Épaissir la dalle.'});
  R.lc.forEach((l,e)=>{if(l){const m=m3HcMin(l);add('charges',()=>m3CN(e),()=>t('Épaisseur au bord du balcon (GB 50010 tableau 9.1.2)'),R.h>=m-1e-9,`h = ${R.h} ${R.h>=m-1e-9?'≥':'<'} ${f(m,0)} mm`,{geo:1,msg:R.h>=m-1e-9?'':'Épaissir la dalle ou raccourcir le balcon.'});}});
  const fx=(st,o,nom)=>add(st,nom,()=>t('Flexion : barres posées'),!!o.Apr&&(o.mine?!!o.pok:o.ok)&&o.Apr>=o.As_ret-1e-6,!o.okXi?(D.ela?'ξ > ξb':`ξ > ${f(0.35,2)}`):`${tx(o.prop)} = ${f(o.Apr,0)} ${o.Apr>=o.As_ret-1e-6?'≥':'<'} ${f(o.As_ret,0)} mm²/m`,{k:o.key,msg:o.okXi?pm(o):D.ela?'ξ > ξb : section trop faible':'ξ > 0,35 : la redistribution plastique n’est plus permise, épaissir la dalle.'});
  for(const o of R.T)fx('travees',o,()=>m3TN(o.k));for(const o of R.S)fx('appuis',o,()=>m3SN(o.j));
  {const xm=Math.max(...R.T.map(o=>o.xi||0),...R.S.map(o=>o.xi||0));add('appuis',G,()=>D.ela?t('Zone comprimée : ξ ≤ ξb (GB 50010 §6.2.7)'):t('Rotation plastique : ξ ≤ 0,35 (GB 50010 §5.4.3)'),R.T.every(o=>o.okXi)&&R.S.every(o=>o.okXi),[...R.T,...R.S].every(o=>Number.isFinite(o.xi))?`ξ max = ${f(xm,3)}`:D.ela?'ξ > ξb':`ξ > ${f(0.35,2)}`,{geo:1});}
  {const o=R.rep;add('trans',G,()=>t('Barres de répartition (GB 50010 §9.1.7)'),!!o.Apr&&(o.mine?!!o.pok:o.ok),`${tx(o.prop)} = ${f(o.Apr,0)} ${o.Apr>=o.As_ret-1e-6?'≥':'<'} ${f(o.As_ret,0)} mm²/m`,{k:'rep',msg:pm(o)});}
  add('trans',G,()=>t('Effort tranchant sans étriers (GB 50010 §6.3.3)'),R.Vmax.v<=R.Vc+1e-9,`V = ${f(R.Vmax.v,1)} ${R.Vmax.v<=R.Vc+1e-9?'≤':'>'} 0,7 βh ft b h0 = ${f(R.Vc,1)} kN/m`.replace('0,7',f(0.7,1)),{geo:1,msg:R.Vmax.v<=R.Vc+1e-9?'':'Épaissir la dalle.'});
  R.checks=L;for(const id of m3SgIds(R)){const s=m3Sg(R,id);if(!s||!(s.flim>0))continue;const bal=id[0]==='c',st=bal?'appuis':'travees',nm=()=>bal?m3CN(+id.slice(2)):m3TN(+id.slice(2)),fo=s.fser<=s.flim+1e-9,wo=!(s.wq>D.wlim+1e-9),k=bal?'s:'+(id==='c:0'?0:R.n):id;
    add(st,nm,()=>t('Flèche à long terme (GB 50010 §7.2)'),fo,`f = ${f(s.fser,1)} ${fo?'≤':'>'} ${s.flTxt} = ${f(s.flim,1)} mm`,{els:'f',s,ek:k,geo:1});
    if(Number.isFinite(s.wq))add(st,nm,()=>t('Ouverture des fissures (GB 50010 §7.1.2)'),wo,`wmax = ${f(s.wq,2)} ${wo?'≤':'>'} ${f(D.wlim,2)} mm`,{els:'w',s,ek:k,geo:1});}
  return R;}
/* points des diagrammes sous une fraction de la charge : moments redistribués (calcul) ou élastiques */
function m3Diag(R,lf,el){const n=R.n,G=m3Geo(R),MS=el?R.elF:R.S.map((o,j)=>o.src==='nul'?0:o.M),out=[],N=30;
  if(R.lc[0]){const l=R.lc[0]/1000;for(let i=0;i<=8;i++){const y=l*i/8;out.push([G.X[0]-R.lc[0]*(1-i/8),-(R.pc*y*y/2+R.D.gG*R.Pc*y)*lf,-(R.pc*y+R.D.gG*R.Pc)*lf]);}}
  for(let k=0;k<n;k++){const s=R.sp[k],L=R.LM[k];for(let i=0;i<=N;i++){const x=L*i/N;out.push([G.X[k]+s.L*i/N,m3Mx(s.p,L,MS[k],MS[k+1],x)*lf,m3Vx(s.p,L,MS[k],MS[k+1],x)*lf]);}}
  if(R.lc[1]){const l=R.lc[1]/1000;for(let i=0;i<=8;i++){const y=l*(1-i/8);out.push([G.X[n]+R.lc[1]*i/8,-(R.pc*y*y/2+R.D.gG*R.Pc*y)*lf,(R.pc*y+R.D.gG*R.Pc)*lf]);}}
  return out;}
/* ---------- nomenclature ---------- */
function m3Nom(R){if(R._nom)return R._nom;const D=R.D,h=R.h,c=D.cS||15,Ly=+D.Ly,L=[],r=r10,cnt=(len,s)=>len>s?Math.ceil((len-s)/s)+1:1,hk=d=>D.acier==='HPB300'?r(6.25*d):0,leg=h-2*c;
  const push=(fa,el,ne,ro,d,seg,n,s)=>{const Lb=seg.map(r).reduce((a,x)=>a+x,0);L.push({f:fa,el,ne,c:ro,d,seg:seg.map(r),L:Lb,n,s,kg:kgm(d)*Lb/1000*n*ne});},anc=(j,d)=>{const w=R.wS(j);if((j===0||j===R.n)&&R.kind(j)==='mur'&&!R.lc[j?1:0])return Math.min(+D.a-15,Math.max(5*d,100));return Math.max(5*d,w/2);};
  const rp=lirePas(R.rep.prop),lap=rp?r(1.2*laDe(rp.d,Object.assign({},D,{fy:D.fy_dalle}),D.acier).la):0,nl=Math.max(0,Math.ceil(Ly/12000)-1),Lr=Ly-2*c+nl*lap,G={};
  R.T.forEach((o,k)=>{const nm=R.det.nom[k];(G[nm]=G[nm]||{o,k,ne:0}).ne++;});
  for(const nm in G){const{o,k,ne}=G[nm],p=lirePas(o.prop),ln=R.sp[k].ln;if(p){const a=anc(k,p.d),b=anc(k+1,p.d),u=hk(p.d);push('t',nm,ne,'inf',p.d,u?[u,a+ln+b,u]:[a+ln+b],cnt(Ly,p.s),p.s);}if(rp)push('t',nm,ne,'repi',rp.d,[Lr],cnt(ln,rp.s),rp.s);}
  for(const o of R.S){const p=lirePas(o.prop);if(!p)continue;const j=o.j,w=R.wS(j),end=j===0||j===R.n,nm=m3SN(j);let seg,rn;
    if(o.bal){seg=[leg,o.bal-c+w+o.len,leg];rn=cnt(o.len,rp?rp.s:250)+cnt(o.bal,rp?rp.s:250);}else if(end&&R.kind(j)==='mur'){seg=[leg,+D.a-15+o.len,leg];rn=cnt(o.len,rp?rp.s:250);}else if(end){seg=[Math.max(leg,15*p.d),w-25+o.len,leg];rn=cnt(o.len,rp?rp.s:250);}else{seg=[leg,2*o.len+w,leg];rn=2*cnt(o.len,rp?rp.s:250);}
    push('s',nm,1,o.bal?'chb':'chp',p.d,seg,cnt(Ly,p.s),p.s);if(rp)push('s',nm,1,'rep',rp.d,[Lr],rn,rp.s);}
  let no=0,cur='';for(const g of L){if(g.el!==cur){cur=g.el;no=0;}g.no=++no;}
  const byD={},byF={t:0,s:0};for(const g of L){(byD[g.d]=byD[g.d]||{Lt:0,kg:0}).Lt+=g.L/1000*g.n*g.ne;byD[g.d].kg+=g.kg;byF[g.f]+=g.kg;}
  const X=m3Geo(R),A=(X.b-X.a)*Ly/1e6,tot=L.reduce((a,g)=>a+g.kg,0);R._nom={L,byD,byF,tot,A,ratio:tot/A,V:A*h/1000,nl,lap};return R._nom;}
