/* ================= 3D « moitié béton, moitié barres » : la première vue de l’ouvrage entier, pour les cinq modèles =================
   Le béton est coupé un peu avant le milieu ; de l’autre côté on voit les barres. Vue simplifiée : barres plus grosses,
   une barre de dalle sur quelques-unes, un étrier sur deux. « Toutes les barres » les remet toutes, à leur diamètre. */
const demiOn=(b3,tout)=>b3==='moitie'&&tout&&CUT>=100&&CUTY>=100;
function demiSet(on){V3.demi=!!on;if(!V3.r)return;V3.r.localClippingEnabled=!!on;if(!on)return;const P=THREE.Plane,v=(x)=>new THREE.Vector3(x,0,0);if(!V3.pA){V3.pA=new P(v(-1),0);V3.pB=new P(v(1),0);}
  const c=V3.dc=modAct()===4?V3.X*.02:-V3.X*.08;V3.pA.constant=c;V3.pB.constant=.02-c;}
const DEMIC={};
function demiMat(k){const c={lb:'#8fa0a6',slab:'#8fa0a6',tr:'#8fa0a6',bal:'#8fa0a6',po:'#8799a0',kz:'#8799a0',ap:'#8799a0'}[k]||'#8c9da3';return DEMIC[c]||(DEMIC[c]=new THREE.MeshStandardMaterial({color:c,roughness:.9,metalness:0,side:THREE.DoubleSide,clippingPlanes:[V3.pA]}));}
const demiBar=m=>{if(V3.demi)m.clippingPlanes=[V3.pB];return m;};
/* une barre ou un béton du côté caché ne se clique pas (Modèle 1) */
const demiVu=h=>!V3.demi||(h.object.isInstancedMesh?h.point.x>=V3.dc-.03:h.point.x<=V3.dc+.01);
/* tri des barres de dalle : dans chaque nappe, une position sur k ; P(o) rend les deux bouts, N(o) la nappe */
function demiTri(L,k,P,N){const H=new Map(),K=o=>{const[a,b]=P(o),dx=Math.abs(b[0]-a[0]),dy=Math.abs(b[1]-a[1]);if(dx+dy<1e-6)return null;const x=dx>=dy;return[`${N(o)}|${x?'x':'y'}|${Math.min(x?a[0]:a[1],x?b[0]:b[1]).toFixed(1)}`,+(x?a[1]:a[0]).toFixed(3)];};
  for(const o of L){const q=K(o);if(!q)continue;let S=H.get(q[0]);if(!S)H.set(q[0],S=new Set());S.add(q[1]);}
  for(const[c,S]of H){const A=[...S].sort((a,b)=>a-b),i0=Math.min(k>>1,(A.length-1)>>1);H.set(c,new Set(A.filter((_,i)=>i%k===i0)));}
  return L.filter(o=>{const q=K(o);return!!q&&H.get(q[0]).has(q[1]);});}
/* barres des modèles 2 à 5 : [a, b, Φ, couleur, élément, calque] */
function demiSegs(L,nap,k){if(!V3.demi)return L;const D=L.filter(nap),E=L.filter(s=>!nap(s)&&s[5]==='etr'),R=L.filter(s=>!nap(s)&&s[5]!=='etr');return[...(k>1?demiTri(D,k,s=>[s[0],s[1]],s=>s[3]+s[4]):D),...R,...E.filter((_,i)=>(i>>2)%2===0)];}
const demiDir=()=>new THREE.Vector3(...({3:[.5,.55,.95],4:[-.42,.42,.9]}[modAct()]||[.62,.5,.86]));
/* le choix au-dessus de la vue */
function demiBtn(){const z=V3.slot,o=z&&z.querySelector('.ov.tl');if(!o||z.classList.contains('noseg'))return;const m=modAct();if(m>3&&XM.st){const q=o.querySelector('.d10');if(q)q.remove();return;}const T=m>3?XM.T:m===3?M3T:M2T,ok=m===1?VIEW==='3d'&&!BATI&&sel3D()==='tout':(m>3?XM.tab:m===3?M3.tab:M2.tab)==='3d'&&T.aff==='fer'&&T.z==='tout';let g=o.querySelector('.d10');if(!ok){if(g)g.remove();return;}
  const b=m===1?B3:T.b3,h=[['moitie','Vue simplifiée'],['transparent','Toutes les barres']].map(([k,l])=>`<button data-d10="${k}" aria-pressed="${k==='moitie'?V3.demi:b==='transparent'&&!V3.demi}">${esc(t(l))}</button>`).join('');if(!g){g=document.createElement('div');g.className='seg d10';o.prepend(g);}g.innerHTML=h;}
function demiB3(k){if(k==='moitie')CUT=CUTY=100;const m=modAct();if(m===1){B3=k;V3.barKey=null;upd3D(true);setCut();save();}else if(m===2){M2T.b3=k;m2Apply3D(true);m2ToolsRefresh();}else if(m===3){M3T.b3=k;m3Apply3D(true);m3ToolsUp();}else{XM.T.b3=k;xApply3D(true);xToolsUp();}tb3Render();}
/* une coupe demandée : le béton redevient entier et transparent, sans bouger la caméra */
function demiCoupe(){if(!V3.demi||(CUT>=100&&CUTY>=100))return;const p=V3.c.position.clone(),g=V3.ctl.target.clone(),m=modAct();demiSet(false);
  if(m===1){B3='transparent';V3.barKey=null;upd3D(true);}else if(m===2){M2T.b3='transparent';m2Apply3D(false);}else if(m===3){M3T.b3='transparent';m3Apply3D(false);}else{XM.T.b3='transparent';xApply3D(false);}
  V3.c.position.copy(p);V3.ctl.target.copy(g);V3.ctl.update();demiBtn();}
/* choix du béton dans les outils : « Moitié » seulement pour l’ouvrage entier avec ses barres */
const BET10=(tout)=>[...(tout?[['moitie','Moitié']]:[]),['transparent','Transparent'],['opaque','Opaque'],['masque','Masqué']],bet10=(b,tout)=>b==='moitie'&&(!tout||!V3.demi)?'transparent':b;
document.addEventListener('click',e=>{const b=e.target.closest('[data-d10]');if(b)demiB3(b.dataset.d10);});
