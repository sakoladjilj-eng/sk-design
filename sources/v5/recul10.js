/* ================= poteaux reculés à l'Eurocode (Modèle 10) =================
   Le poteau glisse sous une file de poutres. La dalle ne bouge pas : la charge garde sa place et les travées de la file changent.
   La poutre qui croise ne tombe plus sur le poteau : elle pèse sur la file et y est suspendue par des cadres (EN 1992-1-1 §9.2.5).
   Une travée touchée porte K = {S : morceaux de charge [x1, x2, p1, p2] en m, P : poutres posées dessus [x, G, Q] en kN}. */
const GA10=[[.5-Math.sqrt(.15),5/18],[.5,8/18],[.5+Math.sqrt(.15),5/18]],kS10=(S,a)=>S.flatMap(([x1,x2,p1,p2])=>GA10.map(([u,w])=>[x1+u*(x2-x1),a*w*(x2-x1)*(p1+(p2-p1)*u)]));
/* [M, V] d'une travée posée sur deux appuis : w uniforme, a × la forme, P charges ponctuelles [x, p] */
function isoK(s,w,a,P,x,S){const L=s.l;let[m,v]=iso10(L,w,[],x);for(const[x1,x2,p1,p2]of S||s.K.S){const d=x2-x1,T=(p1+p2)/2*d;if(!(T>0))continue;const R=T*(L-x1-d*(p1+2*p2)/(3*(p1+p2)))/L,u=Math.max(0,Math.min(d,x-x1)),q=(p2-p1)/d,i0=p1*u+q*u*u/2;m+=a*(R*x-(x-x1)*i0+p1*u*u/2+q*u**3/3);v+=a*(R-i0);}
  for(const[x0,p]of P){const R=p*(L-x0)/L;m+=R*x-p*Math.max(0,x-x0);v+=R-(x>x0?p:0);}return[m,v];}
const kP10=(s,i,c)=>s.K.P.map(z=>[z[0],z[i]*c]);
/* charge uniforme qui donne les mêmes moments sur appui */
const kEq10=(L,P)=>P.reduce((a,[x,p])=>a+p*(x*(L*L-x*x)+(L-x)*(L*L-(L-x)**2))/L,0)*2/L**3;
/* G et Q peuvent avoir des formes différentes (charges locales, trémies) : Sq, Fq */
const kSq=s=>s.K.Sq||s.K.S,kGQ=(s,a,b)=>s.K.Sq?[...s.K.S.map(([u,v,p,r])=>[u,v,p*a,r*a]),...s.K.Sq.map(([u,v,p,r])=>[u,v,p*b,r*b])]:s.K.S.map(([u,v,p,r])=>[u,v,p*(a+b),r*(a+b)]);
const gq10=(s,g,q)=>s.K?{g:s.w+kEq10(s.l,[...kS10(s.K.S,g),...kP10(s,1,1)]),q:kEq10(s.l,[...kS10(kSq(s),q),...kP10(s,2,1)])}:{g:s.w+eq10(s.F)*g,q:eq10(s.Fq||s.F)*q};
/* les files où un poteau a glissé : nouveaux appuis, charges coupées aux nouveaux appuis */
function glis10(D,l){const n=l.n,bx=[0];for(const s of l.sp0)bx.push(bx[bx.length-1]+s.l);const dc=[...Array(n+1).keys()].map(s=>{const q=D.dc&&D.dc[l.dir==='x'?`${l.t0+s}_${l.k}`:`${l.k}_${l.t0+s}`];return q&&q.d===l.dir?q.v/1000:0;});if(!dc.some(v=>v))return;
  const sup=bx.map((v,i)=>v+dc[i]),b0=l.sp0;l.dcs=dc;l.dcl=true;l.X0=l.X0.map((v,i)=>v+dc[i]*1000);
  l.sp0=b0.map((s0,t)=>{const a=sup[t],b=sup[t+1],S=[],Sq=b0.some(s=>s.K||s.Fq)?[]:null,P0=[];let c=1e9;b0.forEach((s,q)=>{if(bx[q+1]<=a+1e-9||bx[q]>=b-1e-9)return;c=Math.min(c,s.c);const mt=(A,T)=>{for(const[u,v,p,r]of A){const x1=Math.max(a,bx[q]+u),x2=Math.min(b,bx[q]+v);if(x2-x1<1e-9)continue;const f=x=>p+(r-p)*(x-bx[q]-u)/(v-u);T.push([x1-a,x2-a,f(x1),f(x2)]);}},pF=F=>F.flatMap(z=>pz10(s.l,z,1));mt(s.K?s.K.S:pF(s.F),S);if(Sq)mt(s.K?s.K.Sq:pF(s.Fq||s.F),Sq);if(s.K)for(const[x,g,p]of s.K.P0)if(bx[q]+x>a&&bx[q]+x<=b)P0.push([bx[q]+x-a,g,p]);});return Object.assign({l:b-a,F:s0.F,c,K:Object.assign({S,P0,P:P0.slice()},Sq?{Sq}:{})},s0.pn?{pn:s0.pn}:{},b0.some(s=>s.tr)?{tr:1}:{},b0.some(s=>s.loc)?{loc:1}:{});});
  l.pts=[];dc.forEach((v,s)=>{if(v){const t=v>0?s-1:s;l.pts.push({s,t,x:bx[s]-sup[t],z:bx[s]});}});}
/* poids des poutres posées sur une file : la réaction de la poutre qui croise, recalculée tant qu'elle bouge */
function pese10(D,F0,own){const Z=F0.filter(l=>l.dcl),mk=(d,l,s)=>{const i=l.t0+s,k=l.k;return F0.find(m=>m.dir===d&&m.k===i&&k>=m.t0&&k<=m.t0+m.n);};for(let u=0;u<(Z.length>1?5:1);u++)for(const l of Z){for(const s of l.sp0)s.K.P=s.K.P0.slice();for(const p of l.pts){const m=mk(l.dir==='x'?'y':'x',l,p.s),sp=m.sp0.map(s=>Object.assign({},s,{w:own[m.dir]+(m.cl||0)})),k=l.k-m.t0;p.G=rea10(sp,D.g,1)[k];p.Q=rea10(sp,+D.q_k,0)[k];l.sp0[p.t].K.P.push([p.x,p.G,p.Q]);}}
  return Z.flatMap(l=>l.pts.map(p=>[p.G,p.Q])).flat();}
const sus10=(D,P,e)=>{const s=lireZ(e.prop),d=s?s.d:8;return{P,d,n:Math.max(2,Math.ceil(P*1e3/(2*2*epi(d)*D.fyd)))};};
/* ---------- page Données : choisir un poteau et le faire glisser ---------- */
const FO10={k:null},f10Poi=q=>LET[q.j]+(q.i+1);
function f10Sel(){const D=XM.R.D,k=FO10.k;if(!k)return'';const[i,j]=k.split(':').slice(1).map(Number),q=XM.R.cols.find(c=>c.i===i&&c.j===j);if(!q)return'';const mx=m2DecMax(D,i,j,'x'),my=m2DecMax(D,i,j,'y'),nom=f10Poi(q),dc=q.dc,pa=100;
  if(!mx&&!my)return`<div class="fos"><b>${t('Poteau {0}',nom)}</b><p class="mut stx">${t('Ce poteau tient un angle : il ne peut pas glisser, car aucune poutre ne continue des deux côtés.')}</p></div>`;const bt=(d,v,l,ic0)=>`<button data-f10="d:${d}:${v}" aria-label="${esc(l)}">${ic0}</button>`;
  return`<div class="fos"><b>${t('Poteau {0}',nom)}</b><span>${dc?t('reculé de {0} mm',f(Math.abs(dc.v),0)):t('sur les axes')}</span><div class="acts">${mx?bt('x',-pa,t('Vers la gauche'),'←')+bt('x',pa,t('Vers la droite'),'→'):''}${my?bt('y',pa,t('Vers le haut'),'↑')+bt('y',-pa,t('Vers le bas'),'↓'):''}${dc?`<button data-f10="z">${t('Remettre sur l’axe')}</button>`:''}</div>
  <p class="mut stx">${t('Le poteau glisse sous une poutre, par pas de 100 mm. L’autre poutre ne tombe plus sur lui : elle pèse sur la première, et le calcul en tient compte.')}</p></div>`;}
/* rend vrai si le clic concerne un poteau */
function f10Pot(z){const D=XM.R.D,[ty,a,b]=z.split(':');if(ty==='p'){FO10.k=FO10.k===z?null:z;xRender();const e=FO10.k&&$('.fos');if(e&&e.scrollIntoView)e.scrollIntoView({block:'nearest'});return true;}if(ty!=='d'&&ty!=='z')return false;if(!FO10.k)return true;
  const[i,j]=FO10.k.split(':').slice(1).map(Number),L=I=>(I.dec||[]).filter(c=>!(c.i===i&&c.j===j));if(ty==='z'){f10Set(I=>{I.dec=L(I);});return true;}const c=D.dc&&D.dc[i+'_'+j],m=m2DecMax(D,i,j,a);if(!m)return true;const v=Math.max(-m[0],Math.min(m[1],(c&&c.d===a?c.v:0)+(+b)));f10Set(I=>{I.dec=L(I);if(v)I.dec.push({i,j,d:a,v});});return true;}
Object.assign(TR,{
'Poutres en longueur, poteau reculé':['Beams along the length, shifted column','纵向梁（柱移位）'],'Poutres en largeur, poteau reculé':['Beams along the width, shifted column','横向梁（柱移位）'],
'Poutre posée dessus':['Beam resting on it','压在其上的梁'],'à {0} m de l’appui':['{0} m from the support','距支座 {0} m'],'Cadres sous la poutre posée dessus':['Links under the beam resting on it','被支承梁处的附加箍筋'],'ils remontent sa charge dans la poutre':['they lift its load into the beam','将其荷载传入梁上部'],
'Cadres qui suspendent la poutre croisée (EN 1992-1-1 §9.2.5)':['Links hanging the crossing beam (EN 1992-1-1 §9.2.5)','悬吊交叉梁的附加箍筋（EN 1992-1-1 §9.2.5）'],'réaction de la poutre qu’il porte':['reaction of the beam it carries','所支承梁的反力'],
'Le poteau a glissé : la charge garde sa place, les travées changent. La poutre qui croise pèse sur celle-ci.':['The column has slid: the load stays in place, the spans change. The crossing beam rests on this one.','柱已移位：荷载位置不变，跨度改变，交叉梁压在本梁上。'],'charge uniforme qui donne les mêmes moments sur appui':['uniform load giving the same support moments','产生相同支座弯矩的等效均布荷载']});
