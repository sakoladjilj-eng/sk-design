/* ================= ossature générale : bâtiment en L, retraits, murs en béton et noyau d'ascenseur (chinois : GB/T 50011-2010, GB 50010 §9.4 et §11.7, JGJ 3-2010) =================
   Le calcul des bâtiments rectangulaires sans mur ne passe pas par ici.
   Chaque file est un portique : poteaux, poutres, murs (poteau large avec deux bras rigides). Les planchers sont rigides dans leur plan : trois mouvements par niveau
   (longueur, largeur, rotation). Séisme : analyse modale, CQC (GB/T 50011 §5.2.2 et 5.2.3), avec 5 % d'excentricité accidentelle (JGJ 3 §4.3.3). */
const mur17=T=>(Array.isArray(T.wal)?T.wal:[]);
const dOut={b:'en bas',d:'à droite',h:'en haut',g:'à gauche'};
/* murs demandés, en morceaux continus : {d, k, a, b} : direction, file, premier et dernier poteau */
function mursDe(T,e){const S={},put=(d,k,s)=>{const n=d==='x'?e.nx:e.ny,m=d==='x'?e.ny:e.nx;if(s>=0&&s<n&&k>=0&&k<=m)S[`${d}_${k}_${s}`]=1;},ok=(d,k,s)=>e.D.vd?d==='x'?m2Has(e.D,s,k)||m2Has(e.D,s,k-1):m2Has(e.D,k,s)||m2Has(e.D,k-1,s):true;
  for(const w of mur17(T))put(w.d,+w.k,+w.s);for(const c of Array.isArray(T.noy)?T.noy:[]){const i=+c.i,j=+c.j;if(i<e.nx&&j<e.ny)for(const[z,d,k,s]of[['b','x',j,i],['h','x',j+1,i],['g','y',i,j],['d','y',i+1,j]])if(z!==(c.o||'b'))put(d,k,s);}
  const L=[];for(const d of['x','y'])for(let k=0;k<=(d==='x'?e.ny:e.nx);k++){let r=null;for(let s=0;s<(d==='x'?e.nx:e.ny);s++){if(!S[`${d}_${k}_${s}`]||!ok(d,k,s)){r=null;continue;}if(r)r.b=s+1;else L.push(r={d,k,a:s,b:s+1});}}
  L.forEach((w,i)=>{const X=w.d==='x'?e.X:e.Y;w.id=i;w.nm='Q'+(i+1);w.L=(X[w.b]-X[w.a])/1000;w.ax=w.d==='x'?m2Lt(w.k):String(w.k+1);w.bt=w.d==='x'?`${w.a+1}–${w.b+1}`:`${m2Lt(w.a)}–${m2Lt(w.b)}`;});return L;}
/* une poutre existe-t-elle à cet étage, et combien de dalles la touchent */
const pou17=(x,d,k,s)=>{const D=x.D;if(!D.vd){const m=d==='x'?x.ny:x.nx;return(k>0?1:0)+(k<m?1:0);}return d==='x'?(m2Has(D,s,k)?1:0)+(m2Has(D,s,k-1)?1:0):(m2Has(D,k,s)?1:0)+(m2Has(D,k-1,s)?1:0);};
const col17=(x,i,k)=>{const M=x.cm17||(x.cm17=Object.fromEntries(x.cols.map(c=>[c.i+'_'+c.k,c])));return M[i+'_'+k]||null;};
/* ---------- une file : matrice des rotations en bande, puis raideur latérale réduite aux planchers ---------- */
function lig17(W,cs,d,k){const{n,h,E:E0}=W,e=E0[0],x=d==='x',X=(x?e.X:e.Y).map(v=>v/1000),Ec=(W.ec?W.D.Ecm/2:W.D.Ec)*1e3,V=[],at=c=>x?[c,k]:[k,c],mu=W.murs.filter(w=>w.d===d&&w.k===k);
  for(let c=0;c<X.length;c++){const w=mu.find(w=>c>=w.a&&c<=w.b);if(w){if(c===w.a)V.push({w,a:w.a,b:w.b,x:(X[w.a]+X[w.b])/2,g:(X[w.b]-X[w.a])/2});}else V.push({a:c,b:c,x:X[c],g:0});}
  const m=V.length,N=n*m,bw=m+1,K=[...Array(N)].map(()=>new Float64Array(bw+1)),Ku=[...Array(N)].map(()=>new Map()),Kuu=[...Array(n)].map(()=>new Float64Array(n)),C=[],B=[],add=(a,b,v)=>{if(a>b)[a,b]=[b,a];K[a][b-a]+=v;},au=(r,j,v)=>Ku[r].set(j,(Ku[r].get(j)||0)+v);
  for(let j=0;j<n;j++){const R=[],x0=E0[j],bb=(x?x0.bx:x0.by)/1000,hh=(x?x0.hx:x0.hy)/1000,I0=bb*hh**3/12;
    V.forEach((v,q)=>{let EI=0,ph=0;const H=h[j];if(v.w){const t=W.tw[j]/1000,Lw=2*v.g,c=cs[j]/1000,A=t*Lw;/* ailes : murs perpendiculaires qui touchent un bout, 6 fois l'épaisseur de chaque côté (GB 50010 §9.4.3) */
        let I=t*Lw**3/12+2*Math.max(0,c-t)*c*(Lw/2)**2;for(const z of[v.w.a,v.w.b]){if(W.ec){I+=ailE(W,v.w,z,k,j,x0)*t*(Lw/2)**2;continue;}const p=W.murs.filter(o=>o.d!==d&&o.k===z&&k>=o.a&&k<=o.b);for(const o of p)I+=((k>o.a?1:0)+(k<o.b?1:0))*6*t*t*(Lw/2)**2;}
        EI=Ec*I;ph=12*EI*1.2/(.4*Ec*A*H*H);}else{const[i,kk]=at(v.a);if(col17(x0,i,kk))EI=Ec*(cs[j]/1000)**4/12;}
      const r=j*m+q,s=EI/(H**3*(1+ph)),o={EI,ph,s,H};R.push(o);if(!EI){add(r,r,1);return;}
      add(r,r,s*(4+ph)*H*H);au(r,j,-6*H*s);Kuu[j][j]+=12*s;if(j){const b=r-m;add(b,b,s*(4+ph)*H*H);add(b,r,s*(2-ph)*H*H);au(r,j-1,6*H*s);au(b,j,-6*H*s);au(b,j-1,6*H*s);Kuu[j-1][j-1]+=12*s;Kuu[j][j-1]-=12*s;Kuu[j-1][j]-=12*s;}});C.push(R);
    const P=[];for(let q=0;q<m-1;q++){const v=V[q],u=V[q+1],s0=v.b,ct=pou17(x0,d,k,s0),l=X[u.a]-X[v.b];if(!ct){P.push(null);continue;}const EI=W.ec?x0.pb[d][k][s0].B.EI/2:Ec*I0*(x0.plat?ct/2:ct>1?2:1.5),a1=v.g,a2=u.g,z=EI/l**3,k4=[[12,6*l,-12,6*l],[6*l,4*l*l,-6*l,2*l*l],[-12,-6*l,12,-6*l],[6*l,2*l*l,-6*l,4*l*l]].map(r=>r.map(y=>y*z)),T1=[-a1,-1,0,0],T2=[0,0,a2,-1],pr=(A,b)=>A.reduce((s,y,i)=>s+y*k4[i].reduce((q,w,g)=>q+w*b[g],0),0),r=j*m+q;
      add(r,r,pr(T1,T1));add(r+1,r+1,pr(T2,T2));add(r,r+1,pr(T1,T2));P.push({l,k4,T1,T2,ct,s:s0});}B.push(P);}
  for(let i=0;i<N;i++){const p=K[i][0];for(let r=1;r<=bw&&i+r<N;r++){const v=K[i][r];if(!v)continue;const c=v/p;for(let s=r;s<=bw&&i+s<N;s++)K[i+r][s-r]-=c*K[i][s];}}
  const sol=b=>{for(let i=0;i<N;i++){const c=b[i]/K[i][0];if(c)for(let r=1;r<=bw&&i+r<N;r++)b[i+r]-=c*K[i][r];}for(let i=N-1;i>=0;i--){let v=b[i];for(let r=1;r<=bw&&i+r<N;r++)v-=K[i][r]*b[i+r];b[i]=v/K[i][0];}return b;};
  /* raideur latérale : K = Kuu − Kur Krr⁻¹ Kru */
  const Z=[];for(let j=0;j<n;j++){const b=new Float64Array(N);for(let r=0;r<N;r++){const v=Ku[r].get(j);if(v)b[r]=v;}Z.push(sol(b));}
  const Kl=Kuu.map(r=>Array.from(r));for(let r=0;r<N;r++)for(const[i,v]of Ku[r])for(let j=0;j<n;j++)Kl[i][j]-=v*Z[j][r];
  /* efforts pour un déplacement u des planchers, et une charge répartie éventuelle qv(j, poutre) */
  const eff=(u,qv,mn)=>{const b=new Float64Array(N);if(u)for(let r=0;r<N;r++)for(const[j,v]of Ku[r])b[r]-=v*u[j];const Fq=[];if(qv)for(let j=0;j<n;j++)for(let q=0;q<m-1;q++){const P=B[j][q];if(!P)continue;const w=qv(j,P),l=P.l,g=[-w*l/2,-w*l*l/12,-w*l/2,w*l*l/12],r=j*m+q;Fq[r]=g;for(let i=0;i<4;i++){b[r]+=P.T1[i]*g[i];b[r+1]+=P.T2[i]*g[i];}}
    if(mn)for(let j=0;j<n;j++)for(let q=0;q<m;q++)b[j*m+q]+=mn(j,q);
    sol(b);const o=new Float64Array(n*(7*m));/* par niveau : m×(Mt, Mb, V, N) puis (m−1)×(Ml, Mr, V) */for(let j=0;j<n;j++){const z=j*7*m;for(let q=0;q<m;q++){const c=C[j][q];if(!c.EI)continue;const H=c.H,s=c.s,tt=b[j*m+q],tb=j?b[(j-1)*m+q]:0,ut=u?u[j]:0,ub=u&&j?u[j-1]:0;
        o[z+4*q]=s*(6*H*ub+(2-c.ph)*H*H*tb-6*H*ut+(4+c.ph)*H*H*tt);o[z+4*q+1]=s*(6*H*ub+(4+c.ph)*H*H*tb-6*H*ut+(2-c.ph)*H*H*tt);o[z+4*q+2]=s*(-12*ub-6*H*tb+12*ut-6*H*tt);}
      for(let q=0;q<m-1;q++){const P=B[j][q];if(!P)continue;const t1=b[j*m+q],t2=b[j*m+q+1],D=P.T1.map((v,i)=>v*t1+P.T2[i]*t2),F=P.k4.map((r,i)=>r.reduce((s,v,g)=>s+v*D[g],0)-(qv?Fq[j*m+q][i]:0)),y=z+4*m+3*q;o[y]=F[1];o[y+1]=F[3];o[y+2]=(F[1]+F[3])/P.l;}}
    for(let q=0;q<m;q++){let s=0;for(let j=n-1;j>=0;j--){const y=j*7*m+4*m;s+=(q?o[y+3*(q-1)+2]:0)-(q<m-1?o[y+3*q+2]:0);o[j*7*m+4*q+3]=s;}}return o;};
  return{d,k,V,m,X,Kl,eff,B,C,po:x?e.Y[k]/1000:e.X[k]/1000,nm:c=>V.findIndex(v=>c>=v.a&&c<=v.b)};}
/* valeurs et vecteurs propres d'une matrice symétrique (Jacobi) */
function jac17(A){const n=A.length,V=[...Array(n)].map((_,i)=>{const r=new Float64Array(n);r[i]=1;return r;});for(let s=0;s<30;s++){let off=0,di=0;for(let i=0;i<n;i++){di+=A[i][i]**2;for(let j=i+1;j<n;j++)off+=A[i][j]**2;}if(off<1e-20*di)break;
    for(let p=0;p<n-1;p++)for(let q=p+1;q<n;q++){const a=A[p][q];if(Math.abs(a)<1e-300)continue;const th=(A[q][q]-A[p][p])/(2*a),t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),z=t*c;for(let k=0;k<n;k++){const x=A[k][p],y=A[k][q];A[k][p]=c*x-z*y;A[k][q]=z*x+c*y;}for(let k=0;k<n;k++){const x=A[p][k],y=A[q][k];A[p][k]=c*x-z*y;A[q][k]=z*x+c*y;}for(let k=0;k<n;k++){const x=V[k][p],y=V[k][q];V[k][p]=c*x-z*y;V[k][q]=z*x+c*y;}}}
  return{w:A.map((r,i)=>r[i]),V};}
function solL17(K,B){const n=K.length,A=K.map(r=>Array.from(r)),X=B.map(b=>Array.from(b));for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;if(p!==i){[A[i],A[p]]=[A[p],A[i]];X.forEach(b=>{[b[i],b[p]]=[b[p],b[i]];});}for(let r=i+1;r<n;r++){const c=A[r][i]/A[i][i];if(!c)continue;for(let k=i;k<n;k++)A[r][k]-=c*A[i][k];X.forEach(b=>{b[r]-=c*b[i];});}}
  X.forEach(b=>{for(let i=n-1;i>=0;i--){let v=b[i];for(let k=i+1;k<n;k++)v-=A[i][k]*b[k];b[i]=v/A[i][i];}});return X;}
/* ---------- le bâtiment : séisme et vent dans les deux sens ---------- */
function lat17(W,cs,G,alp,lmin,vent,Q0){const{n,h,E:E0}=W,e=E0[0],L=[];for(let k=0;k<=e.ny;k++)L.push(lig17(W,cs,'x',k));for(let i=0;i<=e.nx;i++)L.push(lig17(W,cs,'y',i));
  /* centre et inertie de masse de chaque niveau, d'après les charges des poteaux */
  const Ms=E0.map((x,j)=>{let s=0,a=0,b=0;const w=x.cols.map(c=>c.G+Q0(j)*c.Q);x.cols.forEach((c,i)=>{s+=w[i];a+=w[i]*x.X[c.i]/1000;b+=w[i]*x.Y[c.k]/1000;});const xc=a/s,yc=b/s;let r=0;x.cols.forEach((c,i)=>{r+=w[i]*((x.X[c.i]/1000-xc)**2+(x.Y[c.k]/1000-yc)**2);});return{m:G[j]/9.81,xc,yc,r2:r/s};});
  const x0=Ms.reduce((a,z)=>a+z.xc*z.m,0)/Ms.reduce((a,z)=>a+z.m,0),y0=Ms.reduce((a,z)=>a+z.yc*z.m,0)/Ms.reduce((a,z)=>a+z.m,0),N=3*n,K=[...Array(N)].map(()=>new Float64Array(N));
  for(const l of L){const b=l.d==='x'?[1,0,-(l.po-y0)]:[0,1,l.po-x0];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=l.Kl[i][j];if(v)for(let p=0;p<3;p++)if(b[p])for(let q=0;q<3;q++)if(b[q])K[3*i+p][3*j+q]+=b[p]*b[q]*v;}}
  const dep=(l,U)=>[...Array(n)].map((_,j)=>l.d==='x'?U[3*j]-(l.po-y0)*U[3*j+2]:U[3*j+1]+(l.po-x0)*U[3*j+2]);
  /* masse 3 × 3 de chaque niveau, puis valeurs propres */
  const Mj=Ms.map(z=>{const a=z.xc-x0,b=z.yc-y0,m=z.m;return[[m,0,-m*b],[0,m,m*a],[-m*b,m*a,m*(z.r2+a*a+b*b)]];}),Lm=Mj.map(M=>{const l=[[0,0,0],[0,0,0],[0,0,0]];for(let i=0;i<3;i++)for(let j=0;j<=i;j++){let s=M[i][j];for(let k=0;k<j;k++)s-=l[i][k]*l[j][k];l[i][j]=i===j?Math.sqrt(s):s/l[j][j];}return l;}),
    fw=(l,v)=>{const a=v[0]/l[0][0],b=(v[1]-l[1][0]*a)/l[1][1];return[a,b,(v[2]-l[2][0]*a-l[2][1]*b)/l[2][2]];},bk=(l,v)=>{const c=v[2]/l[2][2],b=(v[1]-l[2][1]*c)/l[1][1];return[(v[0]-l[1][0]*b-l[2][0]*c)/l[0][0],b,c];};
  let A=K.map(r=>Array.from(r));for(let c=0;c<N;c++)for(let i=0;i<n;i++){const v=fw(Lm[i],[A[3*i][c],A[3*i+1][c],A[3*i+2][c]]);for(let p=0;p<3;p++)A[3*i+p][c]=v[p];}A=A.map(r=>{for(let i=0;i<n;i++){const v=fw(Lm[i],[r[3*i],r[3*i+1],r[3*i+2]]);for(let p=0;p<3;p++)r[3*i+p]=v[p];}return r;});
  const ei=jac17(A),psT=W.ec?1:W.murs.length?.75:.7,M=ei.w.map((w,q)=>({w:Math.max(w,1e-9),q})).sort((a,b)=>a.w-b.w).slice(0,Math.min(N,18)).map(({w,q})=>{const u=[];for(let i=0;i<n;i++)u.push(...bk(Lm[i],[ei.V[3*i][q],ei.V[3*i+1][q],ei.V[3*i+2][q]]));const T0=2*Math.PI/Math.sqrt(w),mu=[0,1].map(d=>Mj.reduce((s,m,i)=>s+m[d][0]*u[3*i]+m[d][1]*u[3*i+1]+m[d][2]*u[3*i+2],0));return{w,T0,T:psT*T0,u,g:mu};});
  const mt=Ms.reduce((a,z)=>a+z.m,0),out={x:null,y:null,L,modes:M,psT,mt,x0,y0};if(W.ec)Object.assign(out,{K,dep});
  const cqc=(R)=>{const a=R[0].length,o=new Float64Array(a),z=.05;for(let p=0;p<R.length;p++)for(let q=p;q<R.length;q++){const l=R[q].T/R[p].T,lm=l>1?1/l:l,ro=8*z*z*(1+lm)*Math.pow(lm,1.5)/((1-lm*lm)**2+4*z*z*lm*(1+lm)**2),k=(p===q?1:2)*ro;if(k<1e-5)continue;const A=R[p],B=R[q];for(let i=0;i<a;i++)o[i]+=k*A[i]*B[i];}for(let i=0;i<a;i++)o[i]=Math.sqrt(Math.max(0,o[i]));return o;};
  for(const d of['x','y']){const id=d==='x'?0:1,Ld=L.filter(l=>l.d===d),B5=.05*(d==='x'?e.LY:e.LX);
    /* tout ce qu'on veut combiner : efforts de chaque file, glissements, tranchant d'étage, tranchant porté par les poteaux et par les murs */
    const tout=(U,F)=>{const P=Ld.map(l=>{const u=dep(l,U),o=l.eff(u);return{o,g:u.map((v,j)=>v-(j?u[j-1]:0))};}),len=P.reduce((a,p)=>a+p.o.length+n,0)+4*n,r=new Float64Array(len);let c=0;for(const p of P){r.set(p.o,c);c+=p.o.length;r.set(p.g,c);c+=n;}
      for(let j=0;j<n;j++){let V=0;for(let i=j;i<n;i++)V+=F[i];r[c+j]=V;let vc=0,vw=0;Ld.forEach((l,i)=>{const z=j*7*l.m;l.V.forEach((v,q)=>{const s=P[i].o[z+4*q+2];if(v.w)vw+=s;else vc+=s;});});r[c+n+j]=vc;r[c+2*n+j]=vw;r[c+3*n+j]=F[j];}return r;};
    const lire=r=>{let c=0;const o={li:new Map(),dr:new Float64Array(n),d0:new Float64Array(n),d1:new Float64Array(n)};for(const l of Ld){const a=l.m*7*n;o.li.set(l.k,{l,o:r.subarray(c,c+a)});c+=a;for(let j=0;j<n;j++){const v=Math.abs(r[c+j]);o.dr[j]=Math.max(o.dr[j],v);if(l===Ld[0])o.d0[j]=v;o.d1[j]=v;}c+=n;}o.V=Array.from(r.subarray(c,c+n));o.Vc=Array.from(r.subarray(c+n,c+2*n)).map(Math.abs);o.Vw=Array.from(r.subarray(c+2*n,c+3*n)).map(Math.abs);o.F=Array.from(r.subarray(c+3*n,c+4*n));return o;};
    const R=[];for(const m of M){const a=alp(m.T),s=m.g[id]*a*9.81/m.w;if(m.g[id]**2/mt<1e-6)continue;const U=m.u.map(v=>v*s),F=[...Array(n)].map((_,j)=>{const q=Mj[j],u=[0,1,2].map(p=>U[3*j+p]*m.w);return q[id][0]*u[0]+q[id][1]*u[1]+q[id][2]*u[2];}),r=tout(U,F);r.T=m.T0;R.push(r);}
    let r=cqc(R);const part=M.reduce((a,m)=>a+m.g[id]**2,0)/mt,lb=lire(r);let k=1;for(let j=n-1,Q=0;j>=0;j--){Q+=G[j];k=Math.max(k,lmin*Q/lb.V[j]);}
    /* excentricité accidentelle : couple Fi × 5 % de la largeur, ajouté */
    const Fe=lb.F,sF=Fe.reduce((a,v)=>a+v,0),FF=Fe.map(v=>v*lb.V[0]/sF),bt=new Float64Array(N);FF.forEach((v,j)=>{bt[3*j+2]=v*B5;});const[Ut]=solL17(K,[bt]),rt=tout(Ut,new Array(n).fill(0)),fin=r.map((v,i)=>k*(v+Math.abs(rt[i])));{const c=fin.length-4*n;for(let j=0;j<n;j++)fin[c+j]=k*r[c+j];}
    const Eo=lire(fin),vt=vent(d),Fw=vt.map(v=>v.F),bw=new Float64Array(N);Fw.forEach((v,j)=>{const x=E0[j],xm=x.LX/2,ym=x.LY/2;bw[3*j+id]=v;bw[3*j+2]=d==='x'?-v*(ym-y0):v*(xm-x0);});const[Uw]=solL17(K,[bw]),Wo=lire(tout(Uw,Fw));
    /* au moins 20 % de l'effort total pour les poteaux (GB/T 50011 §6.2.13) */
    const mw=Ld.some(l=>l.V.some(v=>v.w)),Vm=Math.max(...Eo.Vc),pw=!W.ec&&W.plat&&mw,kw=(o,q)=>pw?o.V.map((v,j)=>o.Vw[j]>1e-9?Math.max(1,q*Math.abs(v)/o.Vw[j]):1):null,kf=pw?Eo.Vc.map((v,j)=>v>1e-9?Math.max(1,.2*Eo.V[j]/v):1):Eo.Vc.map(v=>!W.ec&&mw&&v>0?Math.max(1,Math.min(.2*Eo.V[0],1.5*Vm)/v):1),T1=M.filter(m=>m.g[id]**2/mt>.1)[0]||M[0];
    /* part du moment de renversement prise par les poteaux au pied (GB/T 50011 §6.1.3) */
    const Mf=Eo.Vc.reduce((a,v,j)=>a+v*h[j],0),M0=Eo.V.reduce((a,v,j)=>a+v*h[j],0);
    out[d]={T1:T1.T,T0:T1.T0,a1:alp(T1.T),FE:lb.V[0],F:FF.map(v=>v*k),k,part,Ld,kf,mw,rf:mw?Math.min(1,Mf/M0):1,vt,Fw,E:oss17(Eo,Ld,n,kf,kw(Eo,1)),V:oss17(Wo,Ld,n,null,kw(Wo,.8)),dE:Array.from(Eo.dr).map((v,j)=>v/h[j]),dV:Array.from(Wo.dr).map((v,j)=>v/h[j]),tq:1,dn:0,tors:Math.max(...Array.from(Eo.dr).map((v,j)=>2*Math.max(Eo.d0[j],Eo.d1[j])/(Eo.d0[j]+Eo.d1[j])))};}
  if(W.ec)for(const d of['x','y']){const id=d==='x'?0:1;out[d].st=F=>{const b=new Float64Array(N);F.forEach((v,j)=>{b[3*j+id]=v;b[3*j+2]=d==='x'?-v*(Ms[j].yc-y0):v*(Ms[j].xc-x0);});const[U]=solL17(K,[b]),Ld=out[d].Ld;let P=Ld.map(l=>l.eff(dep(l,U))),li=new Map(),V=[],z=new Array(n).fill(0);Ld.forEach((l,i)=>li.set(l.k,{l,o:P[i]}));F.reduceRight((a,v,j)=>V[j]=a+v,0);return oss17({V,Vc:z,Vw:z,F,li},Ld,n,null);};}
  /* torsion : première période en rotation par rapport à la première en translation (JGJ 3 §3.4.5) */
  const rot=M.filter(m=>{const a=(m.g[0]**2+m.g[1]**2)/mt;return a<.2;})[0];out.rt=rot?rot.T0/Math.max(out.x.T0,out.y.T0):0;return out;}
/* mêmes noms que l'autre calcul : col[j][file][poteau], N, bm ; plus les murs */
function oss17(o,Ld,n,kf,kw){const R={V:o.V,Vc:o.Vc,Vw:o.Vw,F:o.F,col:[],N:[],bm:[],mur:[]};for(let j=0;j<n;j++){const C=[],N=[],NF=[],B=[],Q=[];for(const l of Ld){const a=o.li.get(l.k).o,z=j*7*l.m,q=l.X.length,cc=[],nn=[],nf=[],f=kf?kf[j]:1;for(let c=0;c<q;c++){const i=l.nm(c),v=l.V[i],y=z+4*i;if(v.w){/* poteau au bout d'un mur : la flexion du mur est vérifiée avec le mur ; la semelle, elle, reçoit aussi le couple M / Lw */const Lw=2*v.g,me=c===v.a||c===v.b?1:0;cc.push({Mt:0,Mb:0,V:0,w:v.w});nn.push(Math.abs(a[y+3])/2);nf.push(me*Math.max(Math.abs(a[y]),Math.abs(a[y+1]))/Lw+Math.abs(a[y+3])/2);if(c===v.a){const g=kw?kw[j]:1;Q.push({w:v.w,Mt:a[y]*g,Mb:a[y+1]*g,V:a[y+2]*g,N:a[y+3]});}}else{cc.push({Mt:a[y]*f,Mb:a[y+1]*f,V:a[y+2]*f});nn.push(a[y+3]);nf.push(a[y+3]);}}
      C[l.k]=cc;N[l.k]=nn;NF[l.k]=nf;B[l.k]=l.B[j].map((P,i)=>{if(!P)return null;const y=z+4*l.m+3*i;return{Ml:a[y]*f,Mr:a[y+1]*f,V:a[y+2]*f,l:P.l,ct:P.ct,s:P.s,bl:!i||!l.B[j][i-1],br:i===l.m-2||!l.B[j][i+1],wl:!!l.V[i].w,wr:!!l.V[i+1].w};});}R.col.push(C);R.N.push(N);(R.Nf=R.Nf||[]).push(NF);R.bm.push(B);R.mur.push(Q);}return R;}
/* degrés parasismiques d'une ossature à murs (GB/T 50011 tableau 6.1.2) : [poteaux et poutres, murs] ; hauteur permise */
function deg17(I,H,rf){let a,b;if(I<6)return[0,0];if(I===6)[a,b]=[H>60?3:4,3];else if(I===7)[a,b]=H<=24?[4,3]:H<=60?[3,2]:[2,2];else if(I===8)[a,b]=H<=24?[3,2]:H<=60?[2,1]:[1,1];else[a,b]=H<=24?[2,1]:[1,1];if(rf>.5)a=Math.min(a,degre(I,H));return[a,b];}
/* ---------- un mur : épaisseur, barres, bouts renforcés ---------- */
const NAP17=t=>t<=400?2:t<=700?3:4;
function pasMur(As,nap,smax){for(const d of[8,10,12,14,16,18])for(const s of[200,150,100])if(s<=smax&&nap*area(d)*1000/s>=As-1e-6)return{d,s,nap,A:nap*area(d)*1000/s,txt:`Φ${d}@${s}`};return null;}
/* moment porté par un mur, bras et barres réparties (JGJ 3 §7.2.8) ; As : acier de chaque bout, mm² ; N en kN, compression positive */
function mrMur(As,N,t,hw,c,rw,D){const a=c/2,h0=hw-a,fy=D.fy,fw=D.fy,al=D.alpha1*D.fc,xb=xiB(D)*h0,f=x=>al*t*x+Math.max(0,al*(c-t)*Math.min(x,c))+As*fy-(x<=xb?As*fy:As*fy*Math.max(-1,(x/h0-.8)/(xiB(D)-.8)))-(x<=xb?Math.max(0,h0-1.5*x)*t*fw*rw:0);
  let lo=0,hi=hw;if(f(hi)<N*1e3)return-1;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(f(m)<N*1e3)lo=m;else hi=m;}const x=(lo+hi)/2,sg=x<=xb?As*fy:As*fy*Math.max(-1,(x/h0-.8)/(xiB(D)-.8)),y=x<=xb?Math.max(0,h0-1.5*x):0;
  /* moments par rapport au centre du mur */
  return(al*t*x*(hw/2-x/2)+Math.max(0,al*(c-t)*Math.min(x,c)*(hw/2-Math.min(x,c)/2))+As*fy*(hw/2-a)+sg*(hw/2-a)-y*t*fw*rw*(hw/2-(1.5*x+y/2)))/1e6;}
function mur17Un(W,w,j){const{n,h,gw:gr}=W,x=W.E[j],D=x.D,t=W.tw[j],c=W.c[j],L=w.L*1000,hw=L+c,h0=hw-c/2,d=w.d,wd=W.dir[d],nap=NAP17(t),bas=j===0||j===1&&W.Ht>24||W.z[j]<=W.Ht/10+1e-9,see=wd.E.mur[j].find(q=>q.w===w),win=wd.V.mur[j].find(q=>q.w===w);
  let Gk=0,Qk=0,Ge=0;for(let i=w.a;i<=w.b;i++){const q=d==='x'?[i,w.k]:[w.k,i],s=W.som17(q[0],q[1],j);Gk+=s.Gk;Qk+=s.Qk;Ge+=s.Ge;}
  const g=gr?.85:1,ME=1.4*Math.max(Math.abs(see.Mt),Math.abs(see.Mb)),VE0=1.4*Math.abs(see.V),eta=bas?[1,1.6,1.4,1.2,1][gr]:gr===1?1.2:1,VE=eta*VE0,MW=1.5*Math.max(Math.abs(win.Mt),Math.abs(win.Mb)),VW=1.5*Math.abs(win.V),A=t*L+c*c-c*t+c*c-c*t;
  const la=Math.max(.01,ME*1e6/Math.max(1,VE0*1e3)/h0),lim=(la>2.5?.2:.15)*D.fc*t*h0/.85/1e3,l2=Math.max(1.5,Math.min(2.2,la)),Nv=Math.min(Ge*1e3,.2*D.fc*t*hw),rmin=gr===4||!gr?.0025:.0025;
  /* effort tranchant : barres horizontales */
  let ho=null;const vr=(p,se)=>{const N=se?Nv:Math.min(Gk*1e3,.2*D.fc*t*hw);return se?1/.85*(1/(l2-.5)*(.4*D.ft*t*h0+.1*N)+.8*D.fy*p.A/1000*h0)/1e3:(1/(l2-.5)*(.5*D.ft*t*h0+.13*N)+D.fy*p.A/1000*h0)/1e3;};
  for(const dd of[8,10,12,14,16])for(const s of[200,150,100]){const p={d:dd,s,A:nap*area(dd)*1000/s,txt:`${sy16('l',D)}${dd}@${s}`};if(ho||p.A/1000/t<rmin||dd<8)continue;if(vr(p,1)>=VE&&vr(p,0)>=VW)ho=p;}
  const vv=pasMur(rmin*t*1000,nap,200);if(vv)vv.txt=vv.txt.replace('Φ',sy16('l',D));const rw=vv?vv.A/1000/t:rmin;
  /* bouts : poteaux du bout, plus 300 mm dans le mur ; acier par la flexion et par le minimum (GB/T 50011 tableau 6.4.5-3) */
  const mun=1.3*Ge*1e3/(D.fc*A),mul=gr===1?(W.vil[2]===9?.4:.5):gr&&gr<4?.6:.9,conf=bas&&gr&&gr<4&&mun>({1:W.vil[2]===9?.1:.2,2:.3,3:.3}[gr]),Ac=c*c+300*t,mi=conf?{1:[.012,8,16],2:[.01,6,16],3:[.01,6,14]}[gr]:{1:bas?[.01,6,16]:[.008,6,14],2:bas?[.008,6,14]:[.006,6,12],3:bas?[.006,6,12]:[.005,4,12],4:bas?[.005,4,12]:[.004,4,12],0:[.004,4,12]}[gr],Amin=Math.max(mi[0]*Ac,mi[1]*area(mi[2]));
  const cas=[[1.0*Ge,ME,.85],[1.3*Ge,ME,.85],[D.gG*Gk,MW,1],[Gk,MW,1]];let As=Amin,okM=false;for(let i=0;i<60;i++){if(cas.every(([N,M,g0])=>mrMur(As,g0*N,t,hw,c,rw,D)>=g0*M)){okM=true;break;}As*=1.08;if(As>.05*Ac)break;}
  let bt=null;for(const nb of[8,10,12,14,16,18,20,24])for(const dd of[12,14,16,18,20,22,25,28]){const q=nb*area(dd);if(q>=As&&dd>=mi[2]&&(!bt||q*(1+.01*nb)<bt.c))bt={n:nb,d:dd,A:q,c:q*(1+.01*nb),txt:`${nb}Φ${dd}`};}
  const e0=Math.max(bas&&gr&&gr<3?200:160,Math.ceil(h[j]*1000/(bas&&gr&&gr<3?16:20)/10)*10);
  return{w,j,t,c,L,hw,nap,bas,Gk,Qk,Ge,ME,VE,VE0,eta,MW,VW,la,lim,ho,ve:vv,mun,mul,conf,Ac,Amin,As,bt,e0,mi,VR:ho?vr(ho,1):0,MR:mrMur(As,.85*Ge,t,hw,c,rw,D)/.85,cap:t<200?`Φ6@${600}`:'Φ6@600',ok:{V:!!ho&&VE<=lim&&VW<=.25*D.fc*t*h0/1e3,M:okM&&!!bt,N:mun<=mul+1e-9,e:t>=e0-1e-9},g};}
/* poteaux à vérifier dans un type : le plus chargé, et ceux que le séisme et le vent font le plus travailler */
function cand17(W,t0,j,q){const x=W.E[j],L=x.cols.filter(c=>W.tb17(c)===t0),o=[q],v=(c,d,k)=>{const f=d==='x'?c.k:c.i,p=d==='x'?c.i:c.k,w=W.dir[d],E=w.E.col[j][f][p],V=w.V.col[j][f][p];return k==='M'?Math.max(1.4*Math.max(Math.abs(E.Mt),Math.abs(E.Mb)),1.5*Math.max(Math.abs(V.Mt),Math.abs(V.Mb))):1.4*Math.abs(w.E.N[j][f][p]);},mx=g=>{const c=L.reduce((a,b)=>g(b)>g(a)?b:a);if(!o.includes(c))o.push(c);};
  for(const d of['x','y'])mx(c=>v(c,d,'M'));mx(c=>Math.max(v(c,'x','N'),v(c,'y','N'))-W.som17(c.i,c.k,j).Ge);mx(c=>1.3*W.som17(c.i,c.k,j).Ge+Math.max(v(c,'x','N'),v(c,'y','N')));return o;}
/* poutres d'un niveau et d'un sens : charges verticales, séisme, vent */
function pou17z(W,d,j,c,z,U,V,ql,vb){const w=W.dir[d];for(const l of w.Ld){const e=w.E.bm[j][l.k],v=w.V.bm[j][l.k],a=U[l.d+l.k],b=V[l.d+l.k],y0=j*7*l.m+4*l.m;e.forEach((s,i)=>{if(!s)return;const y=y0+3*i,q0=ql[j][1][0]*s.ct/2,vi=v[i],f1=(m,wall)=>Math.max(0,Math.abs(m)-(wall?0:q0*s.l/2*c/2)),f2=(m,wall)=>Math.max(0,Math.abs(m)-(wall?0:Math.abs(s.V)*c/2));
      for(const[m,mg,mw,mv,bout,wl]of[[s.Ml,a[y],b[y],vi.Ml,s.bl,s.wl],[s.Mr,a[y+1],b[y+1],vi.Mr,s.br,s.wr]]){const k=z[bout?'E':'I'],E=f2(m,wl),G=f1(mg,wl);k.M=Math.max(k.M,1.3*G+1.4*E);k.b=Math.max(k.b,1.4*E-G);k.w=Math.max(k.w,f1(mw,wl)+1.5*Math.abs(mv));k.E=Math.max(k.E,E);}
      vb(ETB[W.gr]*1.4*(f2(s.Ml,s.wl)+f2(s.Mr,s.wr))/(s.l-c)+1.3*q0*(s.l-c)/2);});}}
/* vérifications propres à ce calcul */
function chk17(W,add){const R=W.g17;add('lat',()=>t('Masse prise en compte par les modes (GB/T 50011 §5.2.2)'),Math.min(R.x.part,R.y.part)>=.9,`${f(100*Math.min(R.x.part,R.y.part),0)} % ≥ 90 %`,'Il faudrait plus de modes de vibration.',.9/Math.min(R.x.part,R.y.part));
  const ts=Math.max(R.x.tors,R.y.tors);add('lat',()=>t('Rotation des planchers : glissement au bord / glissement moyen (GB/T 50011 §3.4.4)'),ts<=1.5+1e-9,`${f(ts,2)} ${ts<=1.5?'≤':'>'} ${f(1.5,1)}`,W.murs.length?'Le bâtiment tourne trop : mettre les murs plus près des façades, et en face les uns des autres.':'Le bâtiment tourne trop : ajouter des murs près des façades.',ts/1.5);
  /* règle des bâtiments hauts : 10 niveaux ou plus de 28 m (JGJ 3 §1.0.2) */
  if(R.rt>0&&(W.n>=10||W.Ht>28))add('lat',()=>t('Rotation du bâtiment : Tt / T1 (JGJ 3 §3.4.5)'),R.rt<=.9+1e-9,`${f(R.rt,2)} ${R.rt<=.9?'≤':'>'} 0,90`.replace('0,90',f(.9,2)),W.murs.length?'Le bâtiment tourne trop : mettre les murs plus près des façades, et en face les uns des autres.':'Le bâtiment tourne trop : ajouter des murs près des façades.',R.rt/.9);
  if(W.orph.length)add('pot',()=>t('Chaque poteau descend jusqu’au sol'),false,W.orph.slice(0,4).join(', '),'Un étage a un poteau qui n’existe pas à l’étage du dessous : enlever la même case plus haut.',2);
  if(!W.murs.length)return;const M=W.mur,w=(k,q)=>M.reduce((a,m)=>q(m)>q(a)?m:a,M[0]),nm=m=>`${m.w.nm} · ${t('niveau {0}',m.j+1)}`;
  if(!R.x.mw||!R.y.mw)add('mur',()=>t('Des murs dans les deux sens (GB/T 50011 §6.1.5)'),false,t(R.x.mw?'rien dans la largeur':'rien dans la longueur'),'Ajouter un mur dans l’autre sens.',2);
  const N=w('N',m=>m.mun/m.mul);add('mur',()=>t('Compression des murs : N / (fc A) (GB/T 50011 §6.4.2)'),M.every(m=>m.ok.N),`${nm(N)} · ${f(N.mun,2)} ${N.mun<=N.mul?'≤':'>'} ${f(N.mul,2)}`,'Épaissir le mur.',N.mun/N.mul);
  const V=w('V',m=>m.VE/Math.min(m.lim,m.VR||1)),v=Math.min(V.lim,V.VR);add('mur',()=>t('Effort tranchant des murs (GB 50010 §11.7)'),M.every(m=>m.ok.V),`${nm(V)} · V = ${f(V.VE,0)} ${V.ok.V?'≤':'>'} ${f(v,0)} kN`,'Épaissir ou allonger le mur.',V.VE/Math.max(1,v));
  const F=w('M',m=>m.ME/Math.max(1,m.MR));add('mur',()=>t('Flexion des murs (JGJ 3 §7.2.8)'),M.every(m=>m.ok.M),`${nm(F)} · M = ${f(F.ME,0)} ${F.ok.M?'≤':'>'} ${f(F.MR,0)} kN·m`,'Allonger le mur, ou en ajouter un autre dans le même sens.',F.ME/Math.max(1,F.MR));
  const e=w('e',m=>m.e0/m.t);add('mur',()=>t('Épaisseur des murs (GB/T 50011 §6.4.1)'),M.every(m=>m.ok.e),`${nm(e)} · ${e.t} ${e.ok.e?'≥':'<'} ${e.e0} mm`,'Épaissir le mur.',e.e0/e.t);}
