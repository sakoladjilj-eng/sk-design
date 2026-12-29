/* ================= visite guidée : cinq bulles, à la première ouverture d'un projet ================= */
const VIS={i:-1,ph:0},VPAS=[[0,'Entre les dimensions, la charge et les matériaux. Tout le reste est déjà réglé.'],[1,'Vert, ça passe. Rouge, clique « Corriger » : le logiciel propose des solutions.'],[2,'Chaque élément est calculé ligne par ligne, avec la formule et la règle de la norme.'],[4,'Glisse pour tourner l’ouvrage. En haut, les boutons montrent le béton, les barres et les efforts.'],[5,'Note de calcul, plan, PowerPoint : un clic et le fichier se télécharge.']];
const visBt=j=>document.querySelectorAll('#steps button.phb')[j];
function visGo(){if(HOMEV)return;PREF.vis=1;prefSave();VIS.i=0;visMontre(true);}
function visFin(){if(VIS.i<0)return;VIS.i=-1;for(const q of['#vs13','#vr13']){const e=$(q);if(e)e.remove();}}
function visMontre(ouvre){const P=VPAS[VIS.i],b=visBt(P[0]);if(!b)return visFin();if(ouvre&&b.getAttribute('aria-current')!=='true'){VIS.clic=1;b.click();VIS.clic=0;if(P[0]===4)scrollTo(0,0);}
  let d=$('#vs13');if(!d){d=document.createElement('div');d.id='vs13';d.className='vs13';d.setAttribute('role','dialog');document.body.appendChild(d);const r=document.createElement('div');r.id='vr13';r.className='vr13';r.setAttribute('aria-hidden','true');document.body.appendChild(r);d.addEventListener('click',e=>{const x=e.target.closest('[data-vs]');if(!x)return;e.stopPropagation();visVa(+x.dataset.vs);});}
  const n=VPAS.length,l=t(T6[P[0]]);d.setAttribute('aria-label',`${t('Visite guidée')} · ${l}`);
  d.innerHTML=`<i class="fl"></i><b>${esc(l)}</b><p>${esc(t(P[1]))}</p><div class="pd"><span class="pt" aria-label="${VIS.i+1} / ${n}">${VPAS.map((_,i)=>`<i${i===VIS.i?' class="on"':''}></i>`).join('')}</span>${VIS.i<n-1?`<button data-vs="0">${t('Passer')}</button>`:''}<button class="go" data-vs="1">${t(VIS.i<n-1?'Suivant':'Terminé')}</button></div>`;
  visPos();const g=d.querySelector('.go');if(g)g.focus({preventScroll:true});}
function visVa(k){if(!k||VIS.i+k>=VPAS.length)return visFin();if(VIS.i+k<0)return;VIS.i+=k;visMontre(true);}
/* la bulle suit son onglet : en dessous sur un ordinateur, au-dessus sur un téléphone */
function visPos(){if(VIS.i<0)return;if(HOMEV)return visFin();const d=$('#vs13'),r=$('#vr13'),b=visBt(VPAS[VIS.i][0]);if(!d||!b)return;const z=zmV(),q=b.getBoundingClientRect(),L=q.left/z,T=q.top/z,W=q.width/z,H=q.height/z,vw=effW(),bas=T>effH()/2,w=Math.min(330,vw-20),x=Math.max(10,Math.min(vw-w-10,L+W/2-w/2));
  d.style.width=w+'px';d.style.left=x+'px';d.classList.toggle('h',bas);if(bas){d.style.top='auto';d.style.bottom=effH()-T+12+'px';}else{d.style.bottom='auto';d.style.top=T+H+12+'px';}d.querySelector('.fl').style.left=Math.max(16,Math.min(w-16,L+W/2-x))+'px';
  Object.assign(r.style,{left:L-1+'px',top:T+2+'px',width:W+2+'px',height:H-4+'px'});}
addEventListener('resize',()=>visPos());addEventListener('scroll',()=>visPos(),{passive:true});
document.addEventListener('keydown',e=>{if(VIS.i<0||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName||''))return;if(e.key==='Escape')visFin();else if(e.key==='ArrowRight')visVa(1);else if(e.key==='ArrowLeft'&&VIS.i)visVa(-1);else return;e.preventDefault();e.stopPropagation();},true);
document.addEventListener('click',e=>{const g=q=>e.target.closest&&e.target.closest(q);if(g('[data-vis]')){mn9(false);q6In(modAct(),visGo);return;}if(VIS.i>=0&&!VIS.clic&&e.isTrusted&&g('#steps button,[data-env],#pzb,#pzm'))visFin();});
/* appelée à chaque affichage de l'en-tête */
function vis13(){const b=$('#vis9');if(b){b.hidden=!!HOMEV;b.title=t('Visite guidée');b.querySelector('span').textContent=b.title;}insMaj();if(VIS.i>=0)requestAnimationFrame(visPos);
  if(!HOMEV&&!PREF.vis&&PRET&&VIS11&&!VIS.t)VIS.t=setTimeout(()=>{VIS.t=0;const b=visBt(0);if(!HOMEV&&!PREF.vis&&VIS11&&!$('#pz10')&&b&&b.getAttribute('aria-current')==='true')visGo();},700);}
