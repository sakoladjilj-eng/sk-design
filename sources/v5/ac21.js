/* ================= Modèle 21 : halle en acier, normes chinoises seulement =================
   GB 50017-2017 (acier), GB 50009-2012 (neige, vent, entretien du toit), GB 55001-2021 (coefficients), GB 50010 (béton sous la platine). */
const ACNU={Q235:{ek:1,fu:370,ffw:160,fy:[235,225,215],f:[215,205,200],fv:[125,120,115]},Q355:{ek:Math.sqrt(235/355),fu:470,ffw:200,fy:[355,345,335],f:[305,295,290],fv:[175,170,165]},Q390:{ek:Math.sqrt(235/390),fu:490,ffw:200,fy:[390,380,360],f:[345,330,310],fv:[200,190,180]}},
  ACNE={beijing:.4,tianjin:.4,shanghai:.2,chongqing:0,shijiazhuang:.3,taiyuan:.35,hohhot:.4,shenyang:.5,dalian:.4,changchun:.45,harbin:.45,nanjing:.65,wuxi:.4,hangzhou:.45,ningbo:.3,hefei:.6,fuzhou:0,xiamen:0,nanchang:.45,jinan:.3,qingdao:.2,zhengzhou:.4,wuhan:.5,changsha:.45,guangzhou:0,shenzhen:0,nanning:0,haikou:0,sanya:0,chengdu:.1,guiyang:.2,kunming:.3,lhassa:.15,xian:.25,lanzhou:.15,xining:.2,yinchuan:.2,urumqi:.9};
const DEF21=Object.assign({},ACDEF,{acier:'Q355',q_t:.5,sn:.5,w0:.45,ter:'B',vil:'',gG:1.3,gQ:1.5,gW:1.5,beton:'C30',boul:'Q355'});
/* GB 50017 annexe D : coefficient de stabilité φ, courbes a, b, c */
function gbPhi(la,nu,cl){const n=la/Math.PI*Math.sqrt(ACNU[nu].fy[0]/206000),[a1,a2,a3]=cl==='a'?[.41,.986,.152]:cl==='b'?[.65,.965,.3]:n<=1.05?[.73,.906,.595]:[.73,1.216,.302];if(n<=.215)return 1-a1*n*n;const k=a2+a3*n+n*n;return(k-Math.sqrt(k*k-4*n*n))/(2*n*n);}
const gbFt=(M,t,k)=>M[k||'f'][t<=16?0:t<=40?1:2];
/* élancement d'une double cornière hors du plan, flexion et torsion ensemble (§7.2.2) */
const gbLyz=(ly,q)=>{const lz=3.9*q.b/q.t;return ly>=lz?ly*(1+.16*(lz/ly)**2):lz*(1+.16*(ly/lz)**2);};
/* déversement d'un profilé laminé (annexe C) */
function gbPhb(bb,ly,q,ek){const p=bb*4320/(ly*ly)*q.A*q.h/q.Wx*Math.sqrt(1+(ly*q.tf/(4.4*q.h))**2)*ek**2;return p>.6?Math.min(1,1.07-.282/p):p;}
const gbMz=(ter,z)=>{const c=TER12[ter]||TER12.B;return Math.max(c[2],c[0]*Math.pow(z/10,c[1]));};
/* facteur de rafale des bardages et des pannes (tableau 8.6.1) */
const gbGz=(ter,z)=>{const Z=[5,10,15,20,30],T={A:[1.65,1.6,1.57,1.55,1.53],B:[1.7,1.7,1.66,1.63,1.59],C:[2.05,2.05,2.05,1.99,1.9],D:[2.4,2.4,2.4,2.4,2.4]}[ter]||[1.7,1.7,1.66,1.63,1.59];return acLi(Z,T,z);};
const acLi=(X,Y,x)=>{if(x<=X[0])return Y[0];for(let i=1;i<X.length;i++)if(x<=X[i])return Y[i-1]+(Y[i]-Y[i-1])*(x-X[i-1])/(X[i]-X[i-1]);return Y[Y.length-1];};
const KGB={ec:0,E:206000,DEF:DEF21,mat:D=>Object.assign({nu:D.acier},ACNU[D.acier]||ACNU.Q355),
  fmt:{ac2:'format attendu : 2L100×10',acL:'format attendu : L63×5',acH:'format attendu : HW300×300',acI:'format attendu : HN200×100',acO:'format attendu : Ø89×4'},
  /* charges, en kN par m² de plan */
  ch(D,G){const al=G.al*180/Math.PI,z=D.H+G.hm,mz=gbMz(D.ter,z),wk=D.w0*mz,mu=acLi([25,30,35,40,45],[1,.85,.7,.55,.4],al),sk=mu*D.sn,q=Math.max(sk,D.q_t),us=al<=15?-.6:acLi([15,30],[-.6,0],al),bz=1.2;
    return{al,z,mz,wk,mu,sk,q,neige:sk>=D.q_t,us:[us,-.5],um:[.8,-.5],bz,wf:bz*wk*D.e,gd:D.g_t/Math.cos(G.al)+D.g_s};},
  comb(R,S){const{D,G,LD}=R,e=D.e,g=LD.gd+R.gp/Math.cos(G.al)+R.gF;LD.g=g;const H=D.H,R1=3*LD.um[0]*LD.wf*H/8,R2=-3*LD.um[1]*LD.wf*H/8,hn=G.n,ve=Math.min(0,LD.us[0]),W={w:[-LD.bz*LD.wk*LD.us[0],-LD.bz*LD.wk*LD.us[1]],H:[[G.bas[0],R1],[G.bas[hn],R2],[0,LD.um[0]*LD.wf*G.h0],[hn,-LD.um[1]*LD.wf*G.h0]]};
    const F={g:acCas(G,e,{g}),s:acCas(G,e,{s:[LD.q,LD.q]}),l:acCas(G,e,{s:[LD.q,0]}),r:acCas(G,e,{s:[0,LD.q]}),w:acCas(G,e,W)},mur=D.g_m*e*(H+G.h0),pp=R.pr.po.kg*9.81e-3*H,C=(k,c,nm,o)=>{const f0=new Float64Array(2*G.N.length);for(const z in c)for(let i=0;i<f0.length;i++)f0[i]+=c[z]*F[z][i];const r=S(f0),cw=c.w||0;
      return Object.assign({k,c,nm,r,Pn:i=>-f0[2*i+1],Nb:r.Rv.map(v=>v+(c.g||0)*(mur+pp)),q:[cw*LD.um[0]*LD.wf,-cw*LD.um[1]*LD.wf],M:[0,1].map(j=>cw*LD.um[j]*(j?-1:1)*LD.wf*H*H/8+R.ks*r.dx[j]*H)},o||{});};
    const a=D.gG,b=D.gQ,w=D.gW;R.Cb=[C('C1',{g:a,s:b},'toit chargé partout'),C('C2',{g:a,l:b},'toit chargé à gauche'),C('C3',{g:a,r:b},'toit chargé à droite'),C('C4',{g:a,s:b,w:.6*w},'toit chargé et vent'),C('C5',{g:a,s:.7*b,w},'vent et toit chargé'),C('C6',{g:1,w},'vent qui soulève',{so:1})];
    R.serv=C('S1',{g:1,s:1},'service').r;R.servQ=C('S2',{s:1},'service').r;R.servW=C('S3',{w:1},'vent').r;},
  /* épaisseur des goussets : valeur d'usage selon le plus grand effort des treillis, vérifiée ensuite nœud par nœud */
  tg(R){const N=Math.max(...R.G.B.filter(b=>b.g!=='ms'&&b.g!=='mi').map(b=>Math.max(R.env[b.no].t,-R.env[b.no].c)))*(R.M.nu==='Q235'?1:.72);return[[300,8],[500,10],[700,12],[950,14],[1200,16],[1550,18]].find(x=>N<=x[0])?.[1]||20;},
  lon(R,b){const g=b.g,l=b.l*1e3,G=R.G;return{x:g==='ms'||g==='mi'||g==='de'?l:.8*l,y:g==='ms'?G.pr*1e3:g==='mi'?Math.max(...R.T.slice(1).map((v,i)=>(v-R.T[i])*G.p))*1e3:l};},
  barre(R,g,q){let w=null;const mx={};for(const b of R.G.B){if(b.g!==g)continue;const o=KGB.une(R,b,q);acMx(mx,o,['us','ur','ul','uw','ut']);if(!w||o.u>w.u)w=o;}return{u:w.u,d:Object.assign(w,{mx})};},
  une(R,b,q){const M=R.M,g=b.g,ff=gbFt(M,q.t),eta=g==='ms'||g==='mi'?1:.85,E=R.env[b.no],{x,y}=KGB.lon(R,b),lx=x/q.ix,ly=y/q.iy,lyz=gbLyz(ly,q),L=Math.max(lx,lyz),N=-E.c,T=E.t,o={b:b.no,lx,ly,lyz,x,y,N,T,eta,ff};
      const Cp=N>.5;if(Cp){o.phi=gbPhi(L,M.nu,'b');o.cl=Math.max(lx,ly);o.us=N*1e3/(o.phi*q.A*ff);o.ur=N*1e3/(eta*q.A*ff);const cg=Math.max(0,...R.Cb.filter(C=>!C.so).map(C=>-C.r.N[b.no]));o.lm=cg<.5?250:Math.max(o.us,o.ur)<=.5?200:150;o.ul=Math.max(lx,lyz)/o.lm;const wt=(q.b-2*q.t)/q.t,lm=(L<=80*M.ek?15*M.ek:5*M.ek+.125*L)*Math.sqrt(Math.max(1,1/Math.max(.01,o.us)));o.wt=wt;o.wm=lm;o.uw=wt/lm;}
      else{o.lm=350;o.ul=Math.max(lx,ly)/350;}o.ut=T>.01?T*1e3/(eta*q.A*ff):0;o.u=Math.max(o.us||0,o.ur||0,o.ul,o.uw||0,o.ut);return o;},
  /* poteau encastré au pied, articulé en tête, libre de se déplacer : μ = 2,03 (annexe E) */
  poteau(R,q){const{D,M}=R,H=D.H*1e3,nl=acStab(R).nl,lx=2.03*H/q.ix,ly=H/nl/q.iy,ff=gbFt(M,q.tf),fw=gbFt(M,q.tw),hi=q.h/q.b,cx=hi<=.8?'a':M.nu==='Q235'?'b':'a',cy=hi<=.8?'b':M.nu==='Q235'?'c':'b',px=gbPhi(lx,M.nu,cx),py=gbPhi(ly,M.nu,cy),Nx=Math.PI**2*206000*q.A/(1.1*lx*lx)/1e3,Ncr=Math.PI**2*206000*q.I/(2.03*H)**2/1e3,b1=(q.b-q.tw)/2/q.tf,mx={},gx=b1<=13*M.ek?1.05:1,pb=gbPhb(1,ly,q,M.ek),k=3*206e-6*q.I/D.H**3;let w=null;
    for(const C of R.Cb){const SH=C.M.reduce((a,m,j)=>a+Math.abs(m/D.H+C.q[j]*D.H/2),0),d=Math.max(...C.r.dx.map(Math.abs))*R.ks/k,th=SH>.01?C.Nb.reduce((a,n)=>a+Math.max(0,n),0)*d/(SH*D.H):0,ap=th>.1?1/(1-Math.min(.9,th)):1;
      for(const j of[0,1]){const N=Math.max(0,C.Nb[j]),m=Math.abs(C.M[j])*ap,sN=N*1e3/q.A,sM=m*1e6/(gx*q.Wx),bm=1-.36*N/Ncr,o={C:C.k,j,N,M:m,th,ap,lx,ly,px,py,Nx,bm,gx,pb,ff,cx,cy,lim:150};o.ur=(sN+sM)/ff;o.ux=sN/(px*ff)+(N<.95*Nx/.8?bm*m*1e6/(gx*q.Wx*(1-.8*N/Nx)*ff):9);o.uy=sN/(py*ff)+m*1e6/(pb*q.Wx*ff);o.ul=Math.max(lx,ly)/150;
        const s1=sN+m*1e6/q.Wx,s2=sN-m*1e6/q.Wx,a0=s1>0?Math.max(0,Math.min(2,(s1-s2)/s1)):0,h0=q.h-2*q.tf-2*q.r;o.b1=b1;o.b1m=15*M.ek;o.hw=h0/q.tw;o.hwm=(45+25*Math.pow(a0,1.66))*M.ek;o.up=Math.max(b1/o.b1m,o.hw/o.hwm);o.V=Math.abs(C.M[j]/D.H)+C.q[j]*D.H/2;o.uv=o.V*1e3/((q.h-2*q.tf)*q.tw)/gbFt(M,q.tw,'fv');
        o.u=Math.max(o.ur,o.ux,o.uy,o.ul,o.up,o.uv);o.us=Math.max(o.ur,o.ux,o.uy,o.uv);acMx(mx,o,['ur','ux','uy','ul','up','uv']);if(!w||o.us>w.us)w=o;}}
    w.mx=mx;w.u=Math.max(...Object.values(mx).map(z=>z[0]));const ds=Math.max(...R.servW.dx.map(Math.abs))*R.ks/k*1e3;w.ds=ds;w.dm=H/150;w.ud=ds/w.dm;return{u:Math.max(w.u,w.ud),d:w};},
  /* panne sur deux appuis, charge suivant le toit reprise par des liernes ; bac fixé sur l'aile du haut */
  panne(R,q){const{D,G,LD,M}=R,l=D.e,p=G.pr,ca=Math.cos(G.al),sa=Math.sin(G.al),nl=l>6?2:l>4?1:0,ff=gbFt(M,q.tf),g=(D.g_t+q.kg*9.81e-3/p)*p,s=LD.q*p*ca,A=Math.max(1,p*l),z=LD.z,fa=A>=25?.6:1-.4*Math.log10(A)/1.4,zone=[['Rc',[-1.2,-.6,-.3]],['Rd',[-.6,-1.5,-.5]],['Re',[-.6,-.4,-.4]]].map(([k,T])=>{const v=acLi([5,15,30],T,LD.al);return[k,v<-1?Math.min(-1,v*fa):v];}),ma=zone.reduce((a,b)=>b[1]<a[1]?b:a),ra=acLi([5,15,30],[-1.8,-1.5,-1.5],LD.al),mr=Math.min(-1,ra*fa),gz=gbGz(D.ter,z),ut=Math.max(Math.abs(ma[1])+.2,(Math.abs(mr)+.2)/2),w=gz*ut*LD.wk*p;
    const r=D.gG*g+D.gQ*s,qx=r*ca,qy=r*sa,Mx=qx*l*l/8,My=qy*(l/(nl+1))**2/(nl?10:8),gx=1.05,gy=1.2,u1=(Mx*1e6/(gx*q.Wx)+My*1e6/(gy*q.Wy))/ff,qp=D.gG*g*ca,Mp=qp*l*l/8+1*D.gQ*l/4*ca,u2=Mp*1e6/(gx*q.Wx)/ff;
    /* soulèvement : l'aile du bas, comprimée, n'est tenue que par les liernes */
    const qw=Math.max(0,D.gW*w-g*ca),Mw=qw*l*l/8,l1=l*1e3/(nl+1),ly=l1/q.iy,bb=nl===0?.95:nl===1?1.15:1.2;const pb=gbPhb(bb,ly,q,M.ek),u3=Mw*1e6/(pb*q.Wx*ff);
    const k=(g+s)*ca,fl=5*k*(l*1e3)**4/(384*206000*q.I),fm=l*1e3/200,V=qx*l/2,uv=V*1e3/((q.h-2*q.tf)*q.tw)/gbFt(M,q.tw,'fv');return{u:Math.max(u1,u2,u3,fl/fm,uv),nl,d:{g,s,qx,qy,Mx,My,Mp,u1,u2,w,qw,Mw,pb,l1,u3,fl,fm,V,uv,gx,gy,zone:ma[0],mz:ut,gz,ff,bb}};},
  /* vent sur un pignon, repris par les travées contreventées */
  pignon(R){const{D,G,LD}=R,s=acStab(R),A=D.L*(D.H/2+(G.h0+G.hm)/2),F=D.gW*LD.bz*1.3*LD.wk*A;return{A,F,R:F/(2*s.nx),s};},
  tirant(R,q,k){const{D,M}=R,w=KGB.pignon(R),s=w.s,l=k==='cv'?s.lcv:s.lct,T=w.R*l/D.e,ff=gbFt(M,q.t),ut=T*1e3/(.85*q.A*ff),la=l*1e3/q.i,lb=l*500/q.iv,ul=Math.max(la,lb)/400;return{u:Math.max(ut,ul),d:{T,l,ut,ul,la,lb,lm:400,ff,eta:.85,F:w.F,A:w.A,Re:w.R,nx:s.nx}};},
  tube(R,q){const{D,M}=R,w=KGB.pignon(R),la=D.e*1e3/q.i,ph=gbPhi(la,M.nu,'b'),ff=gbFt(M,q.t),us=w.R*1e3/(ph*q.A*ff),ul=la/200;return{u:Math.max(us,ul),d:{N:w.R,la,lm:200,phi:ph,us,ul,ff}};},
  ver:(R,k,q)=>k==='pa'?KGB.panne(R,q):k==='po'?KGB.poteau(R,q):k==='ti'?KGB.tube(R,q):k==='cv'||k==='ct'?KGB.tirant(R,q,k):KGB.barre(R,k,q),
  four:(q,c)=>[(c?40:80)*q.i,2],
  /* soudures d'angle : 70 % au talon, 30 % au bout de l'aile (§11.2, §11.3) */
  hmin:t=>t<=6?3:t<=12?5:t<=20?6:8,
  soud(R){const ffw=R.M.ffw;return(N,q,tg)=>{const h0=Math.max(4,KGB.hmin(Math.max(q.t,tg))),hm=q.t<=6?q.t:q.t-1,lw=(n,h)=>{const l=n*1e3/(2*.7*h*ffw),m=Math.max(l,8*h,40);return{l,lt:Math.ceil((m+2*h)/10-1e-9)*10,m:60*h};};let h1=Math.min(h0,q.t),h2=Math.min(h0,hm),a=lw(.7*N,h1);while((a.l>a.m||a.lt>160)&&h1<q.t&&h1<12){h1++;a=lw(.7*N,h1);}let b=lw(.3*N,h2);while(b.l>b.m&&h2<hm)b=lw(.3*N,++h2);return{N,h1,h2,l1:a.lt,l2:b.lt,c1:a.l,c2:b.l,k:[.7,.3],ok:a.l<=a.m+1e-9&&b.l<=b.m+1e-9};};},
  /* pied encastré : platine sur béton, tiges tendues */
  pied(R){const{D,M}=R,q=R.pr.po,fc={C25:11.9,C30:14.3,C35:16.7,C40:19.1}[D.beton]||14.3,ft=D.boul==='Q235'?140:180,As={24:353,30:561,36:817,42:1121,48:1473,56:2030,64:2676},Cs=R.Cb.flatMap(C=>[0,1].map(j=>({C:C.k,N:C.Nb[j],M:Math.abs(C.M[j])*(R.dt.po.d.ap||1),V:Math.abs(C.M[j]/D.H)+C.q[j]*D.H/2})));
    for(let s=90;s<=330;s+=30){const L=xCeil(q.h+2*s,10),B=xCeil(Math.max(q.b+80,q.b*1.15),10),W=B*L*L/6,sc=Cs.map(c=>c.N*1e3/(B*L)+c.M*1e6/W),i=sc.indexOf(Math.max(...sc));if(sc[i]>fc)continue;
      let T=0,cT=Cs[0],x=0;for(const c of Cs){const a=c.N*1e3/(B*L)+c.M*1e6/W,b=c.N*1e3/(B*L)-c.M*1e6/W;if(b>=0)continue;const z=a*L/(a-b),ec=L/2-z/3,br=L-60-z/3,t=Math.max(0,(c.M*1e6-c.N*1e3*ec)/br);if(t>T){T=t;cT=c;x=z;}}
      let bo=null;for(const nb of[2,3,4])for(const d in As)if(!bo&&nb*As[d]*ft>=T&&(nb-1)*3*d<=B-2*Math.max(60,1.5*d))bo={nb,d:+d,As:As[d]};if(!bo)continue;
      const a1=(B-24)/2,b1=s,be=acLi([.3,.4,.5,.6,.7,.8,.9,1,1.2,1.4],[.026,.042,.056,.072,.085,.092,.104,.111,.12,.125],b1/a1),m3=be*sc[i]*a1*a1,m1=sc[i]*25*25/2,mm=Math.max(m3,m1);let tp=20;while(Math.sqrt(6*mm/gbFt(M,tp))>tp&&tp<60)tp+=2;if(Math.sqrt(6*mm/gbFt(M,tp))>tp+.5)continue;
      const Vr=Math.max(...Cs.map(c=>c.V)),Nf=Math.max(...Cs.map(c=>c.M*1e3/(q.h-q.tf)+c.N*q.b*q.tf/q.A)),hr=xCeil(Math.max(200,1.6*s),10),tr=Math.max(12,Math.ceil(q.tf/2)*2),hf=Math.max(KGB.hmin(tp),6),lw=Nf*1e3/(4*.7*hf*M.ffw);
      return{L,B,t:tp,s,nb:bo.nb,d:bo.d,As:bo.As,T:T/1e3,cT,x,sc:sc[i],cC:Cs[i],fc,ft,m:mm,be,a1,hr:Math.max(hr,xCeil(lw+2*hf,10)),br:s-10,tr,hf,lw,Nf,Vr,mu:.4*Math.min(...Cs.filter(c=>c.V>=Vr*.99).map(c=>c.N))+.4*T/1e3,la:30*bo.d,uc:sc[i]/fc,ut:T/(bo.nb*bo.As*ft),up:Math.sqrt(6*mm/gbFt(M,tp))/tp,ok:true};}
    return{L:q.h+660,B:q.b+80,t:60,s:330,nb:3,d:56,As:2030,T:0,cT:Cs[0],x:0,sc:0,cC:Cs[0],fc,ft,m:0,be:0,a1:0,hr:500,br:320,tr:20,hf:8,lw:0,Nf:0,Vr:0,mu:0,la:1700,uc:9,ut:9,up:9,ok:false};},
  /* goussets : contrainte sur la largeur de diffusion à 30° (§12.2.2) ; raccords des membrures au milieu */
  noeud(R,n){const{M}=R,tg=n.t,ff=gbFt(M,tg);let us=0,ug=0,sg=0,cw=0;for(const v of n.am){us=Math.max(us,v.w.ok?0:Math.max(v.w.c1/(60*v.w.h1),v.w.c2/(60*v.w.h2)));v.be=Math.min(n.w,v.q.b+2*v.w.l1*Math.tan(Math.PI/6));const s=v.N*1e3/(v.be*tg);if(s/ff>=ug){ug=s/ff;sg=s;}
      const c=Math.max(0,v.d-n.bc);if(v.E.c<0&&v.g!=='mo')cw=Math.max(cw,c/tg);}
    const hf=Math.max(5,KGB.hmin(Math.max(tg,n.ch[0].q.t))),lw=Math.max(40,n.w-2*hf),a=.7*n.dN*1e3/(2*.7*hf*lw),b=n.Pn*1e3/(1.22*4*.7*hf*lw),tm=Math.hypot(a,b);return{us,ug,sg,fg:ff,tm,fm:M.ffw,um:tm/M.ffw,hf,lw,cw,cwm:15*M.ek};},
  Npl:(R,q)=>q.A*gbFt(R.M,q.t)/1e3,ras(R,F,q){const h=Math.max(4,q.t<=6?q.t:q.t-1);return{h,lw:F*1e3/(4*.7*h*R.M.ffw)};},
  pib:q=>`${f(q.sc,1)} ≤ ${f(q.fc,1)} N/mm²`,fla:[400,500],
  /* ce qui a été vérifié pour un profilé : [code, nom, taux, texte] */
  lst(R,k,o){const d=o.d,la=(l,m)=>()=>`${f(l,0)} ≤ ${f(m,0)}`;const X=d.mx||{},z=(i,nm,c,v)=>X[c]&&X[c][0]>1e-9?[[i,nm,X[c][0],v&&(()=>v(X[c][1]))]]:[];if(k in ACF)return[...z('x','Stabilité de la barre comprimée','us'),...z('r','Résistance à l’attache','ur'),...z('t','Résistance en traction','ut'),...z('l','Élancement','ul',d=>la(d.us!=null?Math.max(d.lx,d.lyz):Math.max(d.lx,d.ly),d.lm)()),...z('w','Aile assez épaisse','uw',d=>`${f(d.wt,1)} ≤ ${f(d.wm,1)}`)];
    if(k==='po')return[...z('r','Résistance de la section','ur'),...z('x','Stabilité dans le plan de la ferme','ux'),...z('y','Stabilité hors du plan','uy'),...z('v','Cisaillement','uv'),['l','Élancement',d.ul,la(Math.max(d.lx,d.ly),150)],...z('p','Ailes et âme assez épaisses','up'),['d','Déplacement en tête sous le vent',d.ud,()=>`${f(d.ds,1)} ≤ ${f(d.dm,0)} mm`]];
    if(k==='pa')return[['r','Flexion sous le toit chargé',d.u1],['h','Flexion sous un homme de 1 kN',d.u2],['w','Vent qui soulève, aile du bas comprimée',d.u3],['v','Cisaillement',d.uv],['f','Flèche',d.fl/d.fm,()=>`${f(d.fl,1)} ≤ ${f(d.fm,0)} mm`]];
    if(k==='ti')return[['x','Stabilité de la barre comprimée',d.us],['l','Élancement',d.ul,la(d.la,d.lm)]];return[['t','Résistance en traction',d.ut],['l','Élancement',d.ul,la(Math.max(d.la,d.lb),d.lm)]];}};
