/* ================= Modèle 6 : semelle isolée sous un poteau, moteur (GB 50007-2011, GB 55003-2021, GB 50010) =================
   Surface : pk = (Fk + Gk) / A ≤ fa et pkmax ≤ 1,2 fa, avec Gk = 20 A d et fa = fak + ηb γ (b − 3) + ηd γm (d − 0,5).
   Hauteur : poinçonnement sous le poteau et sous chaque gradin (§8.2.8), effort tranchant si la semelle est étroite (§8.2.9), ancrage des attentes (§8.2.2).
   Barres : moments au nu du poteau et des gradins (§8.2.11), As = M / (0,9 fy h0), 0,15 % au moins.
   Un cas de charge : { nm, Fk, Mk, Vk } pour le sol, { F, M, V } pour le béton, d : sens du moment, se : séisme. */
const DEF6={v:1,N_g:1000,N_q:500,M_k:0,bc:500,hc:500,bar:'8Φ20',bp:'C30',sol:'arg',fak:180,df:1500,eb:.3,ed:1.6,gs:18,gm:18,forme:'auto',
  beton:'C30',acier:'HRB400',acier_etr:'HPB300',env:'2a',psiq:.5,gamma_ba:25,gamma_mortier:20,gamma_enduit:17,e_revet:0,e_enduit:0,gG:1.3,gQ:1.3};
const M6LIM={N_g:[10,30000],N_q:[0,30000],M_k:[0,5000],bc:[200,1500],hc:[200,1500],fak:[50,2000],df:[500,6000],eb:[0,3],ed:[0,4.4],gs:[8,22],gm:[8,22],l:[800,9000],b:[800,9000],h:[300,2500],gG:[1,2],gQ:[1,2]};
const M6DIM={l:'Longueur de la semelle',b:'Largeur de la semelle',h:'Hauteur de la semelle'},M6FO={auto:'Automatique (gradins si elle est haute)',plate:'Une seule épaisseur',gr2:'Deux gradins',gr3:'Trois gradins'};
/* type de sol : fak courante (à remplacer par celle de l'étude de sol), ηb et ηd (GB 50007 tableau 5.2.4) */
const SOL6=[['mou','Argile molle, vase ou remblai',80,0,1],['arg','Argile ferme',180,.3,1.6],['lim','Limon',150,.3,1.5],['saf','Sable fin',150,2,3],['sab','Sable moyen ou gros, gravier',250,3,4.4],['roc','Rocher',600,0,0]],sol6=id=>SOL6.find(x=>x[0]===id)||SOL6[1];
const PB6=['4Φ16','4Φ18','4Φ20','8Φ12','8Φ14','8Φ16','8Φ18','8Φ20','8Φ22','8Φ25','12Φ14','12Φ16','12Φ18','12Φ20','12Φ22','12Φ25','16Φ20','16Φ22','16Φ25'];
/* majoration de la résistance du sol sous séisme (GB/T 50011 tableau 4.2.3) */
const zetaA=(fak,sol)=>sol==='roc'||(sol==='sab'&&fak>=300)?1.5:fak>=150?1.3:fak>=100?1.1:1;
const m6Nst=(D,h)=>D.forme==='plate'?1:D.forme==='gr2'?2:D.forme==='gr3'?3:h<=500?1:h<=900?2:3;
/* gradins, du bas vers le haut : hauteurs multiples de 50, le reste en bas ; retraits égaux arrondis à 50 */
function m6St(D,l,b,h,n){if(n===1)return[{l,b,h}];const r5=v=>Math.round(v/50)*50,h0=Math.floor(h/n/50+1e-9)*50,ox=(l-D.hc)/2,oy=(b-D.bc)/2;let re=Math.round((h-h0*n)/50);
  return[...Array(n).keys()].map(i=>{const hi=h0+(re-->0?50:0);return i?{l:D.hc+2*Math.max(50,r5(ox*(n-i)/n)),b:D.bc+2*Math.max(50,r5(oy*(n-i)/n)),h:hi}:{l,b,h:hi};});}
/* pression sur le sol, pour chaque cas de charge */
function m6So(D,l,b,h){const A=l*b/1e6,d=D.df/1000,G=20*A*d,bm=Math.max(3,Math.min(6,Math.min(l,b)/1000)),fa=D.fak+D.eb*D.gs*(bm-3)+D.ed*D.gm*Math.max(0,d-.5);
  const L=D.cas.map(c=>{const x=c.d!=='y',M=Math.abs(c.Mk)+Math.abs(c.Vk||0)*h/1000,s=(x?l:b)/1000,w=(x?b:l)/1000,W=w*s*s/6,N=c.Fk+G,p=N/A,e=M/N,ks=c.se?D.zs:1,fs=ks*fa;let pM=p+M/W,pm=p-M/W,ct=1;
    if(e>s/6+1e-9){const a=Math.max(1e-6,s/2-e);pM=2*N/(3*w*a);pm=0;ct=Math.min(1,3*a/s);}
    return{c,x,M,N,p,e,s,w,W,pM,pm,ct,ks,fs,q:Math.max(p/fs,pM/(1.2*fs)),dec:ct>=(c.se?.85:1)-1e-9};});
  return{A,G,fa,bm,L,q:Math.max(...L.map(s=>s.q)),ok:L.every(s=>s.q<=1+1e-9&&s.dec),w:L.reduce((a,s)=>(s.dec?s.q:9+s.q)>(a.dec?a.q:9+a.q)?s:a)};}
/* béton et barres : au nu du poteau, puis au nu de chaque gradin */
const m6Bh=H=>H<=800?1:H>=2000?.9:1-.1*(H-800)/1200,m6Bs=h0=>Math.pow(800/Math.max(800,Math.min(2000,h0)),.25);
function m6Be(D,l,b,h,n){const st=m6St(D,l,b,h,n),A=l*b/1e6,pj=D.cas.map(c=>{const x=c.d!=='y',M=Math.abs(c.M)+Math.abs(c.V||0)*h/1000,W=(x?b*l*l:l*b*b)/6e9,p=c.F/A;return{c,x,M,p,pM:p+M/W,pm:Math.max(0,p-M/W),gf:c.se?.75:1,gv:c.se?.85:1};});
  const niv=[{lx:D.hc,ly:D.bc,k:n}];for(let k=n-1;k>0;k--)niv.push({lx:st[k].l,ly:st[k].b,k});
  for(const v of niv){const S=st.slice(0,v.k);v.H=S.reduce((a,s)=>a+s.h,0);v.h0=v.H-50;v.bp=m6Bh(v.H);v.bs=m6Bs(v.h0);v.cis=l<=b?l<=v.lx+2*v.h0:b<=v.ly+2*v.h0;v.s={};
    for(const x of[true,false]){const L=x?l:b,w=x?b:l,a=x?v.lx:v.ly,at=x?v.ly:v.lx,a1=(L-a)/2,lx=a1-v.h0,wy=(w-at)/2-v.h0,Al=lx<=0?0:(w*lx-Math.max(0,wy)**2)/1e6,ab=Math.min(at+2*v.h0,w),am=(at+ab)/2,Vr=.7*v.bp*D.ft*am*v.h0/1e3,h0=v.h0-(x===(l>=b)?0:15);
      const A0=S.reduce((q,s)=>q+(x?s.b:s.l)*s.h,0)-w*50,Vt=.7*v.bs*D.ft*A0/1e3,o={x,L,w,a,at,a1,Al,ab,am,Vr,h0,A0,Vt,Fl:0,qp:0,Vs:0,qv:0,M:0,As:0};
      for(const p of pj){const pE=p.x===x?p.pM:p.p,pI=p.x===x?p.pM-(p.pM-p.pm)*a1/L:p.p,Fl=p.gv*p.pM*Al,Vs=p.gv*(pE+pI)/2*w*a1/1e6,M=(a1/1000)**2/12*((2*w+at)/1000*(pE+pI)+(pE-pI)*w/1000),As=p.gf*M*1e6/(.9*D.fy*h0);
        if(Fl/Vr>=o.qp){o.qp=Fl/Vr;o.Fl=Fl;o.pp=p;}if(Vs/Vt>=o.qv){o.qv=Vs/Vt;o.Vs=Vs;}if(As>=o.As){o.As=As;o.M=p.gf*M;o.pE=pE;o.pI=pI;o.pf=p;}}
      v.s[x?'x':'y']=o;}
    v.qp=Math.max(v.s.x.qp,v.s.y.qp);v.qv=v.cis?Math.max(v.s.x.qv,v.s.y.qv):0;v.dp=v.s.x.qp>=v.s.y.qp?v.s.x:v.s.y;v.dv=v.s.x.qv>=v.s.y.qv?v.s.x:v.s.y;}
  /* gradins trop plats : largeur / hauteur ≤ 2,5 */
  let rt=0;for(let i=0;i<n;i++){const u=st[i+1]||{l:D.hc,b:D.bc};rt=Math.max(rt,(st[i].l-u.l)/2/st[i].h,(st[i].b-u.b)/2/st[i].h);}
  return{st,A,pj,niv,rt,ok:niv.every(v=>v.qp<=1+1e-9&&v.qv<=1+1e-9)&&rt<=2.5+1e-9};}
/* attentes du poteau : même nombre, même diamètre ; ancrage la ou laE dans le béton de la semelle */
function m6At(D,h){const g=groupes(D.bar)[0]||{n:8,d:20},lab=.14*D.fy/D.ft*g.d,ke=D.gr===1||D.gr===2?1.15:D.gr===3?1.05:1,la=ke*Math.max(200,(g.d>25?1.1:1)*lab),hv=h-70,dr=hv>=la-1e-6,mn=dr?la:Math.max(.6*ke*lab,20*g.d);
  return{n:g.n,d:g.d,lab,la,ke,hv,dr,mn,pied:Math.max(150,Math.ceil((dr?6:15)*g.d/10)*10),rec:Math.ceil(1.4*la/50)*50,ok:hv>=mn-1e-6,nc:Math.max(2,Math.ceil((h-100)/500)+1)};}
/* écrasement local sous le poteau, seulement si le béton de la semelle est plus faible (GB 50010 annexe D.5) */
function m6Lo(D,st){const f1=BETON[D.bp][0];if(f1<=D.fc+1e-9)return null;const u=st[st.length-1],a=Math.max(D.bc,D.hc),b=Math.min(D.bc,D.hc),c=Math.max(0,Math.min(b,(u.l-D.hc)/2,(u.b-D.bc)/2)),bl=Math.sqrt((a+2*c)*(b+2*c)/(a*b)),R=bl*.85*D.fc*a*b/1e3,F=Math.max(...D.cas.map(x=>x.F));return{bl,R,F,q:F/R};}
function m6Ch(As){let p=null;for(const d of[10,12,14,16,18,20,22,25])for(const s of[200,150,100]){const A=area(d)*1000/s;if(A>=As-1e-6&&(!p||A<p[2]-1e-6||Math.abs(A-p[2])<=1e-6&&s>p[1]))p=[d,s,A];}return p;}
function m6Dim(I){const D=derive(Object.assign({},DEF6,I,{acier_dalle:I.acier||DEF6.acier})),man=xOb(I.man),fx=k=>man[k]&&Number.isFinite(+I[k])?+I[k]:0,g=Math.max(+D.gG,+D.gQ);D.zs=zetaA(+D.fak,D.sol);D.gr=+D.gr||0;
  D.cas=Array.isArray(I.cas)&&I.cas.length?I.cas:[{nm:'Charges verticales',Fk:+D.N_g+ +D.N_q,Mk:+D.M_k,F:D.gG*D.N_g+D.gQ*D.N_q,M:g*D.M_k,d:'x'}];
  const mx=D.cas.some(c=>c.d!=='y'&&Math.abs(c.Mk)>1e-6),my=D.cas.some(c=>c.d==='y'&&Math.abs(c.Mk)>1e-6),RL=mx&&!my&&!fx('l')&&!fx('b')?[1,1.2,1.4,1.5]:[1],b0=Math.max(800,xCeil(D.bc+200,100)),l0=Math.max(800,xCeil(D.hc+200,100));let l=0,b=0,h=600,n=1;
  for(let it=0;it<4;it++){const h1=h;let best=null;
    if(fx('l')&&fx('b'))best=[fx('l'),fx('b')];else for(const r of RL)for(let q=Math.max(b0,l0);q<=9000;q+=100){const B=fx('b')||q,L=fx('l')||xCeil(q*r,100);if(L>9000)break;if(m6So(D,L,B,h).ok){if(!best||L*B<best[0]*best[1]-1)best=[L,B];break;}}
    D.trop=!best;[l,b]=best||[9000,9000];
    if(fx('h'))h=fx('h');else{for(h=300;h<2500;h+=50){if(!m6At(D,h).ok)continue;const V=m6Be(D,l,b,h,m6Nst(D,h));if(V.ok&&(V.st.length===1||V.st.every(s=>s.h>=300)))break;}}
    if(h===h1)break;}
  n=m6Nst(D,h);D.l=l;D.b=b;D.h=h;D.n=n;return D;}
function calcul6(I,P){const D=m6Dim(I),R={D,P:P||{},pbad:{},lines:[],cel:[]},line=(k,ty,el,lab,o)=>{o=xPose(R,k,ty,o);R.lines.push({k,ty,el,lab,o});return o;};
  const So=R.so=m6So(D,D.l,D.b,D.h),Be=R.be=m6Be(D,D.l,D.b,D.h,D.n),At=R.at=m6At(D,D.h);R.st=Be.st;R.lo=m6Lo(D,Be.st);R.p0=Be.pj.reduce((a,p)=>p.pM*p.gv>a.pM*a.gv?p:a);
  R.cel.push({id:'so',tab:'sol',fam:'s',nm:()=>t('Surface au sol'),sub:()=>t('La semelle appuie sur le sol sans dépasser ce qu’il peut porter')},{id:'po',tab:'haut',fam:'s',nm:()=>t('Hauteur de la semelle'),sub:()=>t('Le poteau ne doit pas percer la semelle')});
  /* une ligne par sens ; le sens long porte le lit du bas */
  for(const x of[true,false]){const k=x?'x':'y',w=x?D.b:D.l,L=Be.niv.map(v=>v.s[k]),g=L.reduce((a,s)=>s.As>a.As?s:a),S=Be.st.reduce((a,s)=>a+(x?s.b:s.l)*s.h,0),Amin=.0015*S/w*1000,As=g.As/w*1000,o={x,niv:Be.niv[L.indexOf(g)],s:g,M:g.M,h0:g.h0,b:w,As,Amin,As_ret:Math.max(As,Amin),un:'mm²/m',um:'kN·m',smax:200,okXi:true,ok:true,fy:D.fy},c=m6Ch(o.As_ret);
    o.prop=c?`Φ${c[0]}@${c[1]}`:'—';o.Apr=c?c[2]:0;R[k]=line('s:'+k,'sem','ba',()=>t(x?'Barres dans la longueur':'Barres dans la largeur'),o);}
  R.cel.push({id:'ba',tab:'acier',fam:'s',nm:()=>t('Barres du bas'),sub:()=>t('Le sol pousse vers le haut : la semelle se plie, les barres du bas tendues la tiennent'),note:()=>Math.max(D.l,D.b)>=2500?t('Côté de 2,5 m ou plus : une barre sur deux peut être raccourcie à 0,9 fois le côté, sauf les deux du bord.'):''},
    {id:'at',tab:'acier',fam:'c',nm:()=>t('Attentes du poteau'),sub:()=>t('Les barres qui relient la semelle au poteau : même nombre et même diamètre')});
  m6Els(R);R.sgOf=()=>null;R.sgIds=[];m6Chk(R);return R;}
/* repère (m) : x le long de la longueur, y dans la largeur, z depuis le dessous de la semelle */
function m6Els(R){const D=R.D;R.X3=D.l/1000;R.Y3=D.b/1000;R.hp=Math.min(1.6,Math.max(.9,D.l/2800));R.z0=-.1;R.z1=D.h/1000+R.hp;R.els=[{id:'s',fam:'s',cel:'ba',nm:()=>t('Semelle')},{id:'c',fam:'c',cel:'at',nm:()=>t('Attentes du poteau')}];}
function m6Chk(R){const D=R.D,So=R.so,Be=R.be,add=xChk(R),cmp=(a,b,u,d)=>`${f(a,d||0)} ${a<=b+1e-9?'≤':'>'} ${f(b,d||0)} ${u}`,w=So.w,mo=So.L.some(s=>s.M>1e-6),nmC=c=>D.cas.length>1?` · ${t(c.nm)}`:'';
  if(D.trop)add('so','tr',()=>t('Semelle de 9 m au plus'),false,'> 9 m',{geo:1,msg:'La charge est trop forte pour une semelle isolée sur ce sol : il faut un radier ou des pieux.'});
  const s0=So.L.reduce((a,s)=>s.p/s.fs>a.p/a.fs?s:a);add('so','p',()=>t('Pression moyenne sur le sol (GB 50007 §5.2.1)')+nmC(s0.c),s0.p<=s0.fs+1e-9,`pk = ${cmp(s0.p,s0.fs,'kPa')}`,{geo:1,msg:s0.p<=s0.fs+1e-9?'':'Agrandir la semelle.'});
  if(mo){const s1=So.L.reduce((a,s)=>s.pM/s.fs>a.pM/a.fs?s:a);add('so','pm',()=>t('Pression au bord (GB 50007 §5.2.1)')+nmC(s1.c),s1.pM<=1.2*s1.fs+1e-9,`pkmax = ${cmp(s1.pM,1.2*s1.fs,'kPa')}`,{geo:1,msg:s1.pM<=1.2*s1.fs+1e-9?'':'Agrandir la semelle dans le sens du moment.'});
    const s2=So.L.reduce((a,s)=>s.ct-(s.c.se?.85:1)<a.ct-(a.c.se?.85:1)?s:a);add('so','ex',()=>t('La semelle reste posée sur le sol')+nmC(s2.c),s2.dec,`${f(s2.ct*100,0)} % ${s2.dec?'≥':'<'} ${s2.c.se?85:100} %`,{geo:1,msg:s2.dec?'':'Le moment soulève un bord : allonger la semelle.'});}
  add('so','df',()=>t('Semelle enterrée : 0,5 m au moins, et 10 cm de terre dessus'),D.df>=500&&D.df>=D.h+100-1e-6,`d = ${f(D.df/1000,2)} ${D.df>=D.h+100-1e-6?'≥':'<'} ${f(Math.max(500,D.h+100)/1000,2)} m`,{msg:D.df>=D.h+100-1e-6?'':'Descendre la semelle plus bas.'});
  if(Math.max(D.l,D.b)/Math.min(D.l,D.b)>2+1e-9)add('so','rl',()=>t('Longueur au plus deux fois la largeur'),false,`${f(Math.max(D.l,D.b)/Math.min(D.l,D.b),2)} > 2`,{geo:1,msg:'Semelle trop allongée : rapprocher les deux côtés.'});
  Be.niv.forEach((v,i)=>{const o=v.dp;add('po','pc'+i,()=>(i?t('Poinçonnement sous le gradin {0} (GB 50007 §8.2.8)',v.k+1):t('Poinçonnement sous le poteau (GB 50007 §8.2.8)')),v.qp<=1+1e-9,o.Al<=0?t('le poteau appuie tout droit sur le sol'):`Fl = ${cmp(o.Fl,o.Vr,'kN')}`,{geo:1,u:v.qp,msg:v.qp<=1+1e-9?'':'Augmenter la hauteur de la semelle.'});
    if(v.cis)add('po','ci'+i,()=>(i?t('Effort tranchant au gradin {0} (GB 50007 §8.2.9)',v.k+1):t('Effort tranchant au nu du poteau (GB 50007 §8.2.9)')),v.qv<=1+1e-9,`Vs = ${cmp(v.dv.Vs,v.dv.Vt,'kN')}`,{geo:1,u:v.qv,msg:v.qv<=1+1e-9?'':'Augmenter la hauteur de la semelle.'});});
  add('po','rt',()=>t('Gradins : débord au plus 2,5 fois la hauteur (GB 50007 §8.2.11)'),Be.rt<=2.5+1e-9,`${cmp(Be.rt,2.5,'',2)}`,{geo:1,msg:Be.rt<=2.5+1e-9?'':'Semelle trop mince pour sa largeur : augmenter la hauteur.'});
  if(Be.st.length>1||D.h<300){const m=Math.min(...Be.st.map(s=>s.h));add('po','hg',()=>t('Gradins de 300 à 500 mm (GB 50007 §8.2.1)'),m>=300-1e-6&&Math.max(...Be.st.map(s=>s.h))<=500+1e-6||Be.st.length===1,Be.st.map(s=>s.h).join(' + ')+' mm',{geo:1,msg:'Changer la hauteur ou le nombre de gradins.'});}
  if(R.lo)add('po','lo',()=>t('Écrasement sous le poteau : béton de la semelle plus faible (GB 50010 §D.5)'),R.lo.q<=1+1e-9,`N = ${cmp(R.lo.F,R.lo.R,'kN')}`,{msg:R.lo.q<=1+1e-9?'':'Prendre un béton plus résistant pour la semelle.'});
  for(const k of['x','y']){const o=R[k],ok=!!o.Apr&&(o.mine?!!o.pok:true)&&o.Apr>=o.As_ret-1e-6;add('ba','s:'+k,()=>t(k==='x'?'Barres dans la longueur':'Barres dans la largeur'),ok,`${tx(o.prop)} = ${f(o.Apr,0)} ${o.Apr>=o.As_ret-1e-6?'≥':'<'} ${f(o.As_ret,0)} mm²/m`,{k:'s:'+k,msg:o.pmsg?()=>tx(o.pmsg):o.Apr?'':'Augmenter la hauteur de la semelle.'});}
  add('at','an',()=>t('Ancrage des attentes (GB 50007 §8.2.2)'),R.at.ok,`${f(R.at.hv,0)} ${R.at.ok?'≥':'<'} ${f(R.at.mn,0)} mm`,{geo:1,msg:R.at.ok?'':'Augmenter la hauteur de la semelle.'});}
const m6Geo=c=>c.el==='so'?[['l',100,40,v=>t('Longueur {0} mm',v)],['b',100,40,v=>t('Largeur {0} mm',v)]]:[['h',50,30,v=>t('Hauteur {0} mm',v)]];
/* nomenclature : les deux lits du bas, les attentes et leurs cadres */
function m6Bar(D,o,x){const p=lirePas(o.prop),w=x?D.b:D.l,L=x?D.l:D.b;if(!p)return null;const e=Math.min(75,p.s/2),n=Math.floor((w-2*e)/p.s+1e-6)+1,r=(w-(n-1)*p.s)/2;return{d:p.d,s:p.s,n,L,r,l1:L-80,l2:L>=2500?r10(.9*L):0};}
function m6Nom(R,push){const D=R.D,A=R.at;for(const k of['x','y']){const b=m6Bar(D,R[k],k==='x');if(!b)continue;if(b.l2&&b.n>3){push('ba',1,k==='x'?'lg':'tr',b.d,[b.l1],2,{s:b.s});push('ba',1,k==='x'?'lgc':'trc',b.d,[b.l2],b.n-2,{s:b.s});}else push('ba',1,k==='x'?'lg':'tr',b.d,[b.l1],b.n,{s:b.s});}
  push('at',1,'att',A.d,[A.pied,D.h-70+A.rec],A.n);const cb=D.bc-2*D.cB,ch=D.hc-2*D.cB;push('at',1,'cad',8,[2*cb+2*ch,2*11.9*8],A.nc,{cb,ch});}
const m6Vol=R=>{const D=R.D;return{A:D.l*D.b/1e6,V:R.st.reduce((a,s)=>a+s.l*s.b*s.h/1e9,0),Vp:(D.l+200)*(D.b+200)*100/1e9};};
