/* ================= calcul illustré : l'élément en long, ses barres, ses moments et sa coupe, sous le plan =================
   Rien n'est calculé ici : les valeurs, les barres et les courbes viennent des résultats déjà obtenus. */
const IL={key:'',W:0,sec:{}};
const ilOn=()=>!HOMEV&&(M2.on?['dalle','poutres','poteaux'].includes(M2.tab):!M3.on&&!XON&&['dalle','ps','pp','pot'].includes(STEP));
const ilHide=()=>PREF.il===0;
/* le plan se dessine à la taille qui reste au-dessus, pour que ses textes gardent leur grandeur */
const ilTaille=v=>{const b=$('#il11'),D=M2.R.D;if(!ilOn()||!b||b.hidden||effW()<=860)return[760,560];const W=Math.max(300,v.clientWidth-20),H=Math.max(200,v.clientHeight-64),s=Math.min((W-92)/D.X[D.nx],(H-92)/D.Y[D.ny]),k=Math.min(2.2,Math.max(1,58/(Math.min(...D.lx)*s)));IL.et=Math.min(...D.lx)*s*k<118;return[W*k,H*k];};
/* ---------- ce qu'il faut dessiner ---------- */
const ilNum=v=>f(Math.abs(v),Math.abs(v)<10?2:Math.abs(v)<100?1:0);
function ilM1(){const g=STEP,D=R.D,k0=FOC[g],nm=k=>EV[k]?nomK(EV[k].c):'',F=isoF();
  if(g==='pot'){const P=R.pot,q=P.rows.reduce((a,b)=>b.N>a.N?b:a),L=checksOf('pot');return{pot:1,t:t('Poteau KZ1'),H:D.H,c:D.poteau,N:q.N,lab:pose['pot:L'],tie:pose['pot:T'],tn:tieN(pose['pot:T'],D.H),nb:lireN(pose['pot:L']),sec:'pot:L',n1:t('Poteau le plus chargé'),nu:potNu1()};}
  const Lx=D.Lx/1000,row=(R_,s)=>R_.rows.find(r=>r.section===s);let X=[],sup=[],spn=[],bars=[],st=[],M=null,E=null,b0=0,u='kN·m',tit='',lab=[],hc,cw;
  if(g==='ps'){const n=D.nx,sp=k=>k===0||k===n-1?'1':(n>=5?'2,3':'2'),s=R.sec;X=[...Array(n+1)].map((_,i)=>m1X(D,i)/1000);sup=X.map((_,k)=>[`ps:${supNom(k,n)}`,row(s,supNom(k,n)),pose[`ps:${supNom(k,n)}`]]);spn=[...Array(n)].map((_,k)=>[`ps:${sp(k)}`,row(s,sp(k)),pose[`ps:${sp(k)}`]]);
    M=courbeM(n,k=>sup[k][1]?sup[k][1].M:0,k=>spn[k][1].M).map(([a,m])=>{const i=Math.min(n-1,Math.floor(a));return[X[i]+(a-i)*(X[i+1]-X[i]),m];});const el='ps1';bars=F.B.filter(b=>b.el===el).map(b=>[b.p.map(p=>[p[0],p[2]]),b.c]);st=F.S.filter(b=>b.el===el).map(b=>b.x/1000);hc=D.h_sec/1000;cw=D.b_pp/1000;lab=X.map((_,i)=>String(i+1));tit=t('Poutre L1');}
  else if(g==='pp'){const n=D.ny,p=R.pp,sp=k=>k===0||k===n-1?'Travée de rive':'Travée interm. (M+)';X=[...Array(n+1)].map((_,i)=>m1Y(D,i)/1000);sup=X.map((_,k)=>k&&k<n?['pp:Appui B (nu)',row(p,'Appui B (nu)'),pose['pp:Appui B (nu)']]:null);spn=[...Array(n)].map((_,k)=>[`pp:${sp(k)}`,row(p,sp(k)),pose[`pp:${sp(k)}`]]);
    E=[p.env.x.map((x,i)=>[x,p.env.Mmax[i][0]]),p.env.x.map((x,i)=>[x,p.env.Mmin[i][0]])];const el='pp1';bars=F.B.filter(b=>b.el===el).map(b=>[b.p.map(p=>[p[1],p[2]]),b.c]);st=F.S.filter(b=>b.el===el).map(b=>b.y/1000);hc=D.h_pp/1000;cw=D.poteau/1000;lab=X.map((_,i)=>LET[i]);tit=t('Poutre KL1');}
  else{const n=R.dalle.nb,bd=/:rive$/.test(k0||'')?'rive':'centrale',s=R.dalle,rw=x=>s.rows.find(r=>r.section===x&&r.bande===bd),sp=k=>k===0||k===n-1?'1':(n>=5?'2,3':'2'),K=x=>[`dalle:${x}:${bd}`,rw(x),pose[`dalle:${x}:${bd}`]];X=[...Array(n+1)].map((_,i)=>m1S(D,i)/1000);sup=X.map((_,k)=>K(supNom(k,n)));spn=[...Array(n)].map((_,k)=>K(sp(k)));
    M=courbeM(n,k=>supNom(k,n)==='A'&&D.rives==='mur'?0:sup[k][1]?sup[k][1].M:0,k=>spn[k][1].M).map(([a,m])=>{const i=Math.min(n-1,Math.floor(a));return[X[i]+(a-i)*(X[i+1]-X[i]),m];});
    const q=F.B.filter(b=>b.el==='dalle'&&Math.abs(b.p[0][0]-b.p[b.p.length-1][0])<1e-6&&String(b.k).endsWith(':'+bd)),xs={};q.forEach(b=>{const z=b.c+'|'+b.k+'|'+b.p[0][1].toFixed(2);if(!xs[z])xs[z]=b;});bars=Object.values(xs).map(b=>[b.p.map(p=>[p[1],p[2]]),b.c]);hc=D.h_dalle/1000;cw=D.b_sec/1000;lab=X.map((_,i)=>i%D.n_sec===0?LET[i/D.n_sec]:'');u=t('kN·m par mètre');tit=t('Dalle LB1');}
  sup=sup.map(s=>s&&s[1]&&EV[s[0]]?s:null);const kc=EV[k0]&&!/:T$/.test(k0)?k0:spn[0][0];return{t:tit,X,sup,spn,bars,st,M,E,hc,cw,lab,u,foc:k0,ko:k=>EV[k]&&!EV[k].v.ok,sec:kc,n1:nm(kc)};}
const lireN=s=>{const m=/(\d+)Φ(\d+)/.exec(s||'');return m?[+m[1],+m[2]]:[8,16];};
const tieN=(s,H)=>{const m=/@(\d+)/.exec(s||'');return m?Math.max(4,Math.min(60,Math.round(H*1000/+m[1]))):20;};
function potNu1(){try{const c=checksOf('pot').find(x=>x.k==='pot:L'),e=c&&EV[c.k];return e&&Number.isFinite(e.u)?e.u:null;}catch(e){return null;}}
/* enveloppe des moments d'une file de Modèle 2 : les mêmes cas de charge et la même intégration que le calcul */
const ILE=new WeakMap();
function enM2(p){if(ILE.has(p))return ILE.get(p);const n=p.n,Ls=p.Ls,ni=48,gw=R2own(p),N=n<=10?1<<n:1,hi=[...Array(n)].map(()=>new Array(ni+1).fill(-Infinity)),lo=[...Array(n)].map(()=>new Array(ni+1).fill(Infinity));
  const M0=(t,on)=>{const L=Ls[t],xs=[...Array(ni+1)].map((_,q)=>L*q/ni),w=xs.map(x=>gw+p.grp[t].reduce((a,o)=>a+o.F.fn(x)*(o.G+(on?o.Q:0)),0));let RA=0;for(let q=0;q<ni;q++){const xm=(xs[q]+xs[q+1])/2;RA+=(w[q]+w[q+1])/2*(L-xm)/L*(L/ni);}
    return xs.map((x,q)=>{let m=RA*x;for(let u=0;u<q;u++)m-=(w[u]+w[u+1])/2*(L/ni)*(x-(xs[u]+xs[u+1])/2);return m;});},on=[...Array(n)].map((_,t)=>M0(t,true)),off=[...Array(n)].map((_,t)=>M0(t,false));
  for(let m=0;m<N;m++){const c=[...Array(n)].map((_,t)=>N>1?!!(m>>t&1):true),Ms=troisMomentsV(Ls,c.map((o,t)=>p.gGt[t]+(o?p.qQt[t]:0)));for(let t=0;t<n;t++){const z=c[t]?on[t]:off[t];for(let q=0;q<=ni;q++){const v=z[q]+Ms[t]*(1-q/ni)+Ms[t+1]*q/ni;if(v>hi[t][q])hi[t][q]=v;if(v<lo[t][q])lo[t][q]=v;}}}
  const pts=A=>A.flatMap((a,t)=>a.map((v,q)=>[p.X0[t]+Ls[t]*q/ni,v]));const r=[pts(hi),pts(lo)];ILE.set(p,r);return r;}
function ilM2(){const tab=M2.tab,R2=M2.R,D=R2.D,k0=m2Foc(tab),ln=m2Lignes(tab,true);
  if(tab==='poteaux'){const P=R2.pot,g=R2.det.KZ&&R2.det.KZ[0];return{pot:1,t:t('Poteau KZ'),H:D.H,c:D.poteau,N:P.Nmax,lab:P.prop,tie:P.propT||'',tn:18,nb:lireN(P.prop),kz:{nom:'KZ',prop:P.prop},n1:t('Poteau le plus chargé'),nu:P.Nu?Math.max(P.Nmax/P.Nu,Number.isFinite(P.qfc)?P.qfc:0):null};}
  if(tab==='dalle'){const pk=M2.pick&&M2.pick.t==='lb'?M2.pick.k:(/^lb:([^:]+)/.exec(k0||'')||[])[1],T=R2.S.T.find(x=>x.key===pk)||R2.S.T[0],p=T.p,ap=R2.S.appuis||{};
    const dir=(cl,d,ax)=>{const E=ax==='x'?[p.E.g,p.E.d]:[p.E.b,p.E.h],L=(d==='s'?p.ls:p.ll)/1000,m=d==='s'?p.Ms:p.Ml,mp=d==='s'?p.Mps:p.Mpl,A=ap[ax];return{t:t(cl),L,m,mp,E,b:T[d].prop,h:A?A.prop:'',k:`lb:${T.key}:${d}`};};
    return{dal:1,t:t('Dalle {0}',m2Nom(R2.S.T.indexOf(T))),h:D.h_dalle,dirs:[dir('Sens court','s',p.sx?'x':'y'),dir('Sens long','l',p.sx?'y':'x')],foc:k0,u:t('kN·m par mètre')};}
  const B=m2B0(),p=B.list[0],fl=R2.det.files.find(x=>x.p===p)||R2.det.files.find(x=>B.list.includes(x.p)),n=p.n,el=`f:${fl.dir}${fl.k}`,U=p.dir==='x'?0:1,X=p.X0.slice(),kk=s=>`kl:${B.nom}:${s}`;
  const seg=m2FerSegs().filter(s=>s[4]===el&&s[5]==='long'),key={};seg.forEach(s=>{const z=[s[0][U],s[1][U],s[0][2],s[3]].join();if(!key[z])key[z]=[[[s[0][U],s[0][2]],[s[1][U],s[1][2]]],s[3]===COUL.inf?'inf':s[3]===COUL.mont?'mont':'sup'];});
  const st=[...new Set(m2FerSegs().filter(s=>s[4]===el&&s[5]==='etr'&&Math.abs(s[0][2]-s[1][2])>.01).map(s=>+s[0][U].toFixed(3)))];
  const sup=X.map((_,s)=>{const a=fl.ap.find(q=>q.s===s);return a?[kk(m2SecA(s,n)),{M:a.M},a.prop]:null;}),spn=[...Array(n)].map((_,i)=>{const a=fl.tr.find(q=>q.t===i);return[kk(m2SecT(i,n)),{M:a.M},a.prop];});
  const nm=(R2.det.KL.find(g=>g.f===fl||g.files.includes(fl))||{}).nom||'KL1',o=ln.find(x=>x.k===k0),kf=o&&k0.startsWith(`kl:${B.nom}:`)?k0:spn[0][0],q0=[...sup,...spn].find(z=>z&&z[0]===kf)||spn[0];
  return{t:t('Poutre {0}',nm),X,sup,spn,bars:Object.values(key),st,E:enM2(p),hc:B.h/1000,cw:D.poteau/1000,lab:X.map((_,i)=>p.dir==='x'?String(i+1):m2Lt(i)),u:'kN·m',foc:kf,ko:()=>false,sec:null,cp:{b:B.b,h:B.h,hf:D.h_dalle,bot:sup.includes(q0)?fl.tr[Math.max(0,sup.indexOf(q0)-1)].prop:q0[2],top:sup.includes(q0)?q0[2]:'2Φ12',ap:sup.includes(q0)},n1:`${t((/:([^:]+)$/.exec(q0[0])||[])[1]||'')} · ${tx(q0[2])}`};}
/* ---------- dessin ---------- */
const ilT=(x,y,s,c,a='middle',e='')=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" class="${c}"${e}>${s}</text>`;
/* garde les étiquettes qui ne se touchent pas ; celle de la section choisie passe d'abord */
function ilRange(L,x0,x1){const z=[];const pose_=o=>{const w=String(o.s).length*7.6+15,x=Math.max(x0+w/2,Math.min(x1-w/2,o.x));if(z.some(([a,b])=>x-w/2<b&&x+w/2>a))return'';z.push([x-w/2,x+w/2]);return ilT(x,o.y,esc(o.s),o.c);};return L.slice().sort((a,b)=>(b.f?1:0)-(a.f?1:0)).map(pose_).join('');}
function ilPoutre(S,W,H){const ml=20,mr=20,Lm=S.X[S.X.length-1],sx=(W-ml-mr)/Lm,X=x=>ml+x*sx,yb=30,hb=Math.max(26,Math.min(52,H*.2)),kv=hb/S.hc,Y=z=>yb-z*kv,cw=Math.max(7,Math.min(18,S.cw*sx)),fo=S.foc,isF=k=>k===fo;let o='';
  /* travées trop étroites pour l'étiquette : elle passe sous les appuis */
  const serre=S.spn.some((s,k)=>k<S.X.length-1&&tx(s[2]||'').length*7.6+cw>X(S.X[k+1])-X(S.X[k])-2),dy=serre?11:0,y1=yb+hb,mt=y1+44+(serre?14:0),mH=H-mt-8,all=S.E?[...S.E[0],...S.E[1]]:S.M,mx=Math.max(1e-9,...all.map(q=>q[1])),mn=Math.min(0,...all.map(q=>q[1])),pt=16,pb=16,km=Math.max(.0001,(mH-pt-pb)/(mx-mn)),y0=mt+pt+(-mn)*km,YM=m=>y0+m*km;
  /* zone de la section choisie */
  const zS=k=>{const a=X(S.X[k]),L=k?X(S.X[k])-X(S.X[k-1]):0,Rr=k<S.X.length-1?X(S.X[k+1])-X(S.X[k]):0;return[a-Math.min(L*.25,60),a+Math.min(Rr*.25,60)];},zT=k=>{const a=zS(k)[1],b=zS(k+1)[0];return[a,b];};
  const hot=[];S.spn.forEach((s,k)=>hot.push([s,zT(k)]));S.sup.forEach((s,k)=>{if(s)hot.push([s,zS(k)]);});
  o+=hot.filter(([s])=>isF(s[0])).map(([,z])=>`<rect x="${z[0].toFixed(1)}" y="2" width="${(z[1]-z[0]).toFixed(1)}" height="${H-4}" rx="6" class="ilz"/>`).join('');
  o+=`<rect x="${(X(0)-cw/2).toFixed(1)}" y="${yb}" width="${(X(Lm)-X(0)+cw).toFixed(1)}" height="${hb}" class="ilc"/>`;
  S.X.forEach((x,i)=>{o+=`<rect x="${(X(x)-cw/2).toFixed(1)}" y="${y1}" width="${cw.toFixed(1)}" height="11" class="ila"/>`;});
  o+=`<path class="ils" d="${S.st.map(u=>`M${X(u).toFixed(1)} ${(yb+2.5).toFixed(1)}V${(y1-2.5).toFixed(1)}`).join('')}"/>`;
  const C={inf:0,dinf:0,sup:1,sup2:1,dsup:1,mont:2,sus:3,peau:4},seen=new Set();for(const[p,c]of S.bars){const d='M'+p.map(([u,z])=>`${X(Math.max(-S.cw/2+.02,Math.min(Lm+S.cw/2-.02,u))).toFixed(1)} ${Math.max(yb+2.5,Math.min(y1-2.5,Y(z))).toFixed(1)}`).join('L');if(seen.has(d+c))continue;seen.add(d+c);o+=`<path d="${d}" class="ilb b${C[c]!=null?C[c]:4}"/>`;}
  /* étiquettes des barres : au-dessus des appuis, sous les travées */
  o+=ilRange(S.sup.map((s,k)=>s&&{x:X(S.X[k]),y:yb-9,s:tx(s[2]||''),c:'ilt r'+(S.ko(s[0])?' ko':''),f:isF(s[0])}).filter(Boolean),2,W-2);
  o+=ilRange(S.spn.map((s,k)=>({x:(X(S.X[k])+X(S.X[k+1]))/2,y:y1+15+dy,s:tx(s[2]||''),c:'ilt b'+(S.ko(s[0])?' ko':''),f:isF(s[0])})),2,W-2);
  o+=S.X.map((x,i)=>S.lab[i]?ilT(X(x),y1+24+(serre?15:0),esc(S.lab[i]),'ilx'):'').join('');
  /* moments, dessinés du côté tendu */
  const P=L=>L.map(([x,m])=>`${X(x).toFixed(1)} ${YM(m).toFixed(1)}`).join('L');
  if(S.E){const hi=S.E[0].map(([x,m])=>[x,Math.max(0,m)]),lo=S.E[1].map(([x,m])=>[x,Math.min(0,m)]);o+=`<path d="M${X(0)} ${y0}L${P(hi)}L${X(Lm)} ${y0}Z" class="ilm p"/><path d="M${X(0)} ${y0}L${P(lo)}L${X(Lm)} ${y0}Z" class="ilm n"/>`;}
  else{const c=(fn)=>S.M.map(([x,m])=>[x,fn(0,m)]);o+=`<path d="M${X(0)} ${y0}L${P(c(Math.max))}L${X(Lm)} ${y0}Z" class="ilm p"/><path d="M${X(0)} ${y0}L${P(c(Math.min))}L${X(Lm)} ${y0}Z" class="ilm n"/>`;}
  o+=`<path d="M${X(0)} ${y0}H${X(Lm)}" class="ilx0"/>`;
  const top=(i,a,b)=>{const L=all.filter(q=>q[0]>=a-1e-9&&q[0]<=b+1e-9).map(q=>q[1]);return i?Math.min(0,...L):Math.max(0,...L);},nx=S.X.length-1;
  o+=ilRange(S.spn.map((s,k)=>({x:(X(S.X[k])+X(S.X[k+1]))/2,y:YM(top(0,S.X[k],S.X[k+1]))+13,s:ilNum(s[1].M),c:'ilt b',f:isF(s[0])})),2,W-2);
  o+=ilRange(S.sup.map((s,k)=>s&&Math.abs(s[1].M)>1e-6&&{x:X(S.X[k]),y:YM(top(1,S.X[k]-.01,S.X[k]+.01))-5,s:ilNum(s[1].M),c:'ilt r',f:isF(s[0])}).filter(Boolean),2,W-2);
  o+=hot.map(([s,z])=>`<rect x="${z[0].toFixed(1)}" y="0" width="${Math.max(4,z[1]-z[0]).toFixed(1)}" height="${H}" class="ilh" data-il="${esc(s[0])}"><title>${esc(ilNum(s[1].M)+' '+S.u+' · '+tx(s[2]||''))}</title></rect>`).join('');
  return`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(S.t+' : '+t('barres et moments'))}">${o}</svg>`;}
/* une dalle qui porte dans deux sens : une bande dans chaque sens */
function ilDalle(S,W,H){const w=(W-18)/2;return`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(S.t+' : '+t('barres et moments'))}">${S.dirs.map((d,i)=>{const x0=i*(w+18),a=x0+20,b=x0+w-20,L=b-a,yb=48,hb=24,y1=yb+hb,on=S.foc===d.k,mt=y1+34,mH=H-mt-22,mp=Math.abs(d.mp)||0,mA=d.E[0]?mp:0,mB=d.E[1]?mp:0,km=(mH-14)/Math.max(1e-9,d.m+Math.max(mA,mB)),y0=mt+14+Math.max(mA,mB)*km,Q=[...Array(41)].map((_,q)=>{const u=q/40;return[a+L*u,-mA*(1-u)-mB*u+(d.m+(mA+mB)/2)*4*u*(1-u)];});
    const P=s=>Q.map(([x,m])=>`${x.toFixed(1)} ${(y0+(s>0?Math.max(0,m):Math.min(0,m))*km).toFixed(1)}`).join('L'),e=L/4;
    return`${on?`<rect x="${x0+1}" y="1" width="${w-2}" height="${H-2}" rx="8" class="ilz"/>`:''}${ilT(x0+w/2,16,`${esc(d.t)} · ${f(d.L,2)} m`,'ilt k')}<rect x="${a-7}" y="${yb}" width="${L+14}" height="${hb}" class="ilc"/>${[a,b].map(x=>`<rect x="${x-7}" y="${y1}" width="14" height="13" class="ila"/>`).join('')}<path d="M${a} ${y1-5}H${b}" class="ilb b0"/>${d.E[0]?`<path d="M${a-7} ${yb+5}H${a+e}V${yb+11}" class="ilb b1"/>`:''}${d.E[1]?`<path d="M${b+7} ${yb+5}H${b-e}V${yb+11}" class="ilb b1"/>`:''}
     ${d.E[0]?ilT(a+e/2,yb-7,esc(d.h),'ilt r'):''}${d.E[1]?ilT(b-e/2,yb-7,esc(d.h),'ilt r'):''}${ilT(x0+w/2,y1+15,esc(d.b),'ilt b')}
     <path d="M${a} ${y0}L${P(1)}L${b} ${y0}Z" class="ilm p"/><path d="M${a} ${y0}L${P(-1)}L${b} ${y0}Z" class="ilm n"/><path d="M${a} ${y0}H${b}" class="ilx0"/>${ilT(x0+w/2,y0+d.m*km+14,ilNum(d.m),'ilt b')}${mA?ilT(a+4,y0-mA*km-4,ilNum(mA),'ilt r'):''}${mB?ilT(b-4,y0-mB*km-4,ilNum(mB),'ilt r'):''}<rect x="${x0}" y="0" width="${w}" height="${H}" class="ilh" data-il="${esc(d.k)}"/>`;}).join('')}</svg>`;}
function ilPot(S,W,H){const h=H-46,c=Math.max(26,Math.min(58,h*S.c/1000/S.H*1.15)),x=W*.3,y=34,kk=S.nb[0]/4+1,u=S.nu,bx=W*.52,bw=Math.max(90,W*.42);let o=`<path d="M${x-c/2-22} ${y}h${c+44}v9h${-(c+44)}z" class="ila"/><rect x="${x-c/2}" y="${y+9}" width="${c}" height="${h-9}" class="ilc"/><path d="M${x-c/2-22} ${y+h}h${c+44}" class="ilx0"/>`;
  o+=`<path class="ils" d="${[...Array(S.tn)].map((_,i)=>`M${x-c/2+3} ${(y+13+(h-17)*i/(S.tn-1)).toFixed(1)}h${c-6}`).join('')}"/>`;for(let i=0;i<kk;i++){const a=x-c/2+5+(c-10)*i/(kk-1);o+=`<path d="M${a.toFixed(1)} ${y+4}V${y+h-2}" class="ilb b5"/>`;}
  o+=`<path d="M${x} 4V${y-4}m-5 -7l5 7l5 -7" class="iln"/>`+ilT(x+10,17,`N = ${f(S.N,0)} kN`,'ilt k','start')+ilT(x-c/2-8,y+h/2,`${f(S.H,2)} m`,'ilx','end')+ilT(x+c/2+8,y+h*.4,esc(S.lab||''),'ilt o','start')+(S.tie?ilT(x+c/2+8,y+h*.4+17,esc(S.tie),'ilx','start'):'');
  if(u!=null){const v=Math.min(1,u);o+=ilT(bx,y+h*.7,esc(t('Le poteau est utilisé à {0} %',f(u*100,0))),'ilx','start')+`<rect x="${bx}" y="${y+h*.7+8}" width="${bw}" height="10" rx="5" class="ilg"/><rect x="${bx}" y="${y+h*.7+8}" width="${(bw*v).toFixed(1)}" height="10" rx="5" class="ilv${u>1?' ko':''}"/>`;}
  return`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(S.t)}">${o}</svg>`;}
/* coupe d'une poutre de Modèle 2, avec les barres de la section choisie */
function ilCoupe2(C,W){const H=200,s=Math.min((H-26)/C.h,(W-20)/(C.b*2.3)),bb=C.b*s,hh=C.h*s,cx=W/2,y0=8,fl=Math.min(W-12,bb*2.3),hf=C.hf*s,c=20*s;let o=`<path d="M${cx-fl/2} ${y0}H${cx+fl/2}V${y0+hf}H${cx+bb/2}V${y0+hh}H${cx-bb/2}V${y0+hf}H${cx-fl/2}Z" class="ilc"/><rect x="${cx-bb/2+c}" y="${y0+c}" width="${bb-2*c}" height="${hh-2*c}" rx="2" class="ilq"/>`;
  const row=(txt,top)=>{let off=0;lits(txt,C.b,top).forEach(L=>{const d=L[0],y=top?y0+(28+d/2+off)*s:y0+hh-(28+d/2+off)*s;posLit(L,C.b).forEach((q,i)=>{o+=`<circle cx="${(cx+q*s).toFixed(1)}" cy="${y.toFixed(1)}" r="${Math.max(2.4,L[i]/2*s).toFixed(1)}" class="${top?'c1':'c0'}"/>`;});off+=d+(top?30:25);});};row(C.top,true);row(C.bot,false);
  return`<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" role="img" aria-label="${esc(t('Coupe'))}">${o}${ilT(cx,y0+hh+15,`${f(C.b,0)} × ${f(C.h,0)}`,'ilx')}</svg>`;}
/* ---------- la bande sous le plan ---------- */
function il11(force){if(force!==true)force=false;const b=$('#il11');if(!b)return;if(!ilOn()){if(!b.hidden){b.hidden=true;b.innerHTML='';IL.key='';}return;}
  let S;try{S=M2.on?ilM2():ilM1();}catch(e){b.hidden=true;IL.key='';return;}
  const st=b.closest('.stage'),mob=effW()<=860,hS=st.clientHeight,mini=!mob&&hS<430;if(mini){b.hidden=true;IL.key='';return;}
  b.hidden=false;const pl=ilHide();b.classList.toggle('off',pl);const W=b.clientWidth-28,Ht=mob?190:Math.round(Math.max(168,Math.min(236,hS*.3))),dl=!!S.dal,cW=dl||pl?0:mob?0:Math.round(Math.max(130,Math.min(210,W*.24)));
  const key=JSON.stringify([S,W,Ht,pl,LANG,PREF.fz]);if(!force&&key===IL.key)return;IL.key=key;
  const hd=`<div class="ilhd"><b>${esc(S.t)}</b>${pl?'':`<span>${esc(S.pot?S.n1:dl?t('Barres, puis moments en {0}',S.u):t('Barres, puis moments en {0}. Clique une section.',S.u))}</span>`}<button data-ilt="1" aria-expanded="${!pl}">${t(pl?'Voir le dessin':'Masquer')}</button></div>`;if(pl){b.innerHTML=hd;return;}
  const w1=Math.max(200,W-(cW?cW+14:0)),g=S.pot?ilPot(S,w1,Ht):dl?ilDalle(S,w1,Ht):ilPoutre(S,w1,Ht);let cp='';
  if(cW){cp=S.kz?m2KZsvg(S.kz):S.cp?ilCoupe2(S.cp,cW):`<svg viewBox="0 0 ${Math.max(cW,210)} 200" width="100%" height="100%" role="img" aria-label="${esc(t('Coupe'))}">${ilCadre(S.sec,Math.max(cW,210))}</svg>`;cp=`<div class="ilcp" style="width:${cW}px"><b>${esc(S.pot?t('Coupe'):S.n1)}</b><div>${cp}</div></div>`;}
  b.innerHTML=hd+`<div class="ilbd" style="height:${Ht}px">${g}${cp}</div>`;}
/* la coupe existante, ramenée à la place disponible */
function ilCadre(k,W){const S=specCoupe(k),y=S.t==='pot'||S.t==='poteau'?34:S.t==='dalle'?64:56;return`<g transform="translate(0 ${-y+6})">${S.t==='dalle'?coupeSVG(W,k,260,true).replace(/<text[^>]*>[^<]*<\/text>$/,''):coupeSVG(W,k,246,true)}</g>`;}
document.addEventListener('click',e=>{let b=e.target.closest&&e.target.closest('[data-ilt]');if(b){PREF.il=ilHide()?1:0;prefSave();il11(true);if(!M2.on&&!XON&&!M3.on&&VIEW==='plan')renderPlan();const n=document.querySelector('[data-ilt]');if(n)n.focus();return;}
  b=e.target.closest&&e.target.closest('[data-il]');if(!b)return;const k=b.dataset.il;if(M2.on){M2.foc[M2.tab]=k;m2Insp();m2Save();}else if(EV[k]){FOC[SEL]=k;renderInsp();markers();}il11();});
{let r=0;new ResizeObserver(()=>{cancelAnimationFrame(r);r=requestAnimationFrame(()=>{const b=$('#il11');if(b&&!b.hidden)il11();});}).observe(document.querySelector('.stage'));}
