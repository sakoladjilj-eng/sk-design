/* ================= usage du plancher : charge d'exploitation Q et part durable ψq selon le bâtiment =================
   GB 55001-2021 tableaux 4.2.2 (bâtiments), 4.2.3 (voitures), 4.2.7 (industrie) et 4.2.8 (toits).
   Le choix remplit Q et ψq ; les deux restent modifiables. */
const USG=[
  ['Logement',[['log','Logements, dortoirs, hôtels, chambres d’hôpital',2,.4],['san','Salles de bains, sanitaires',2.5,.5],['cui','Cuisines de logement',2,.5],['bal','Balcons',2.5,.5],['blf','Balcons où une foule peut se tenir',3.5,.5]]],
  ['Bureaux et écoles',[['bur','Bureaux, administrations, classes, consultations',2.5,.5],['reu','Salles de réunion, de lecture, laboratoires',3,.5],['cob','Couloirs et halls de bureaux, de restaurants',3,.5],['coe','Couloirs et halls d’école ou très fréquentés',3.5,.3]]],
  ['Lieux publics',[['res','Restaurants, cantines',3,.5],['cur','Cuisines de restaurant',4,.7],['the','Théâtres, cinémas, tribunes à sièges fixes',3.5,.3],['tri','Tribunes sans sièges fixes',4,.3],['com','Commerces, expositions, gares, aéroports',4,.5],['spo','Salles de sport, scènes',4.5,.5],['dan','Salles de danse, terrains de sport',4.5,.3]]],
  ['Stockage, technique, parking',[['bib','Bibliothèques, archives, réserves',6,.8],['ray','Rayonnages compacts',12,.8],['tec','Locaux de ventilation, d’ascenseur',8,.8],['voi','Parking de voitures (9 places au plus)',4,.6,'4.2.3']]],
  ['Industrie',[['iel','Atelier d’électronique',4,.5,'4.2.7'],['ime','Mécanique légère',8,.5,'4.2.7'],['ilo','Mécanique lourde',12,.5,'4.2.7']]],
  ['Toiture',[['tno','Toit non accessible',.5,0,'4.2.8'],['tac','Toit accessible',2,.4,'4.2.8'],['tja','Toit-jardin',3,.5,'4.2.8'],['tsp','Terrain de sport sur le toit',4.5,.4,'4.2.8']]]];
/* un escalier : deux lignes du tableau 4.2.2 */
const USG4=[['Escalier',[['elo','Escalier d’un immeuble de logements',2,.4],['epu','Escalier d’un autre bâtiment, lieu public',3.5,.3]]]];
const usMod=()=>typeof XON!=='undefined'&&XON?XM.n:M3.on?3:M2.on?2:1,usI=()=>{const m=usMod();return m>3?XM.I:m===3?M3.I:m===2?M2.I:I;},usD=()=>{const m=usMod();return(m>3?XM.R:m===3?M3.R:m===2?M2.R:R).D;};
const usT=()=>usMod()===4?USG4:USG,usL=()=>usT().flatMap(g=>g[1]);
/* voitures sur une dalle à deux sens : 5,5 − 0,5 l entre 3 et 6 m, 2,5 au-delà (tableau 4.2.3) ; l = plus petit côté du plus petit panneau */
function usQ(u){if(u[0]!=='voi')return u[2];const m=usMod(),D=usD(),l=m===2?Math.min(...D.lx,...D.ly)/1000:m===5?Math.min(D.ax,D.ay)/1000:m===15?Math.min(D.Lx,D.Ly)/1000:0;return l>=6?2.5:l>=3?+(5.5-.5*l).toFixed(2):4;}
const usGet=id=>{const u=usL().find(x=>x[0]===id);return u?{id,nom:u[1],q:usQ(u),psi:u[3],tab:u[4]||'4.2.2'}:null;};
const usOpt=(sel,un)=>usT().map(([g,L])=>`<optgroup label="${esc(t(g))}">${L.map(u=>`<option value="${u[0]}"${sel===u[0]?' selected':''}>${esc(t(u[1]))} · ${uDisp(usQ(u),'kN/m²').replace('.',LANG==='fr'?',':'.')}${un?' '+uLab('kN/m²'):''}</option>`).join('')}</optgroup>`).join('');
/* le champ, juste avant la charge d'exploitation */
const usSel=()=>{const m=usMod();return`<label class="m2f"><span>${t('Usage du plancher')}</span><select data-usg="1" ${m>3?'data-xi':m===3?'data-m3i':m===2?'data-m2i':'id="i_usg" data-i'}="usg"><option value="">${t('Valeur libre')}</option>${usOpt(usI().usg,1)}</select></label>`;};
/* le minimum de la norme, avec un bouton quand la valeur tapée passe dessous */
function usTip(){const o=usGet(usI().usg);if(!o)return'';const D=usD(),q=+usI().q_k,ko=q<o.q-1e-9,kp=+D.psiq<o.psi-1e-9,U=uLab('kN/m²'),n=v=>f(+uDisp(v,'kN/m²'),2).replace(/([.,]\d)0$/,'$1'),bal=usMod()===3&&M3.R.lc.some(l=>l>0)&&(+M3.I.qc||q)<2.5-1e-9;
  return(ko||kp?`<div class="tip6"><span>${t('{0} : la norme demande au moins Q = {1} {2} et ψq = {3} (GB 55001 tableau {4}).',esc(t(o.nom)),n(o.q),U,f(o.psi,1),o.tab)}</span><button data-usgq="${o.id}">${t('Prendre ces valeurs')}</button></div>`:`<p class="mut stx">${t('{0} : au moins Q = {1} {2}, avec ψq = {3} (GB 55001 tableau {4}).',esc(t(o.nom)),n(o.q),U,f(o.psi,1),o.tab)}</p>`)
    +(bal?`<div class="tip6"><span>${t('Balcon : au moins {0} {1}, et {2} si une foule peut s’y tenir (GB 55001 tableau 4.2.2).',n(2.5),U,n(3.5))}</span><button data-usgb="2.5">${t('Prendre {0} sur le balcon',n(2.5))}</button></div>`:'');}
/* choix de l'usage pour un seul panneau : il remplit la case qk voisine */
const usPan=id=>`<label>${t('Usage')}<select data-usgp="${id}"><option value="">${t('Valeur libre')}</option>${usOpt('',0)}</select></label>`;
const usNom=J=>{const u=[...USG,...USG4].flatMap(g=>g[1]).find(x=>x[0]===J.usg);return u?t(u[1]):'';};
/* le tableau complet, dans le guide */
const guideUsage=()=>`<p>${esc(t('Valeurs minimales de la norme (GB 55001 tableaux 4.2.2, 4.2.3, 4.2.7 et 4.2.8). ψq est la part de Q présente en longue durée : elle sert à la flèche et aux fissures.'))}</p><table class="gtb"><thead><tr><th>${t('Usage')}</th><th>Q (${uLab('kN/m²')})</th><th>ψq</th></tr></thead><tbody>${[...USG,...USG4].map(([g,L])=>`<tr><th colspan="3">${esc(t(g))}</th></tr>`+L.map(u=>`<tr><td>${esc(t(u[1]))}</td><td>${u[0]==='voi'?`${f(+uDisp(4,'kN/m²'),1)} ; ${esc(t('dalle à deux sens : 5,5 − 0,5 l de 3 à 6 m, puis 2,5'))}`:f(+uDisp(u[2],'kN/m²'),1)}</td><td>${f(u[3],1)}</td></tr>`).join('')).join('')}</tbody></table>`;
function usMet(o){const m=usMod();if(m>3){xPush();XM.pick=null;XM.I=Object.assign({},XM.I,o);xRedo2();}else if(m===3){m3Push();Object.assign(M3.I,o);M3.pick=null;m3Calc();m3Render();m3Save();}else if(m===2){m2Push();Object.assign(M2.I,o);M2.pick=null;m2Calc();M2V.sc=null;m2Render();m2Save();}else chpSet(()=>Object.assign(I,o),t('Usage du plancher'));}
document.addEventListener('change',e=>{const p=e.target.closest&&e.target.closest('[data-usgp]');if(p){e.stopPropagation();const o=usGet(p.value),i=$('#'+p.dataset.usgp);if(o&&i)i.value=uDisp(o.q,'kN/m²');return;}
  const s=e.target.closest&&e.target.closest('[data-usg]');if(!s)return;e.stopPropagation();const o=usGet(s.value);usMet(o?{usg:o.id,q_k:o.q,psiq:o.psi}:{usg:''});},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-usgq],[data-usgb]');if(!b)return;e.stopPropagation();if(b.dataset.usgb){usMet({qc:+b.dataset.usgb});return;}const o=usGet(b.dataset.usgq);if(o)usMet({q_k:Math.max(+usI().q_k,o.q),psiq:Math.max(+usD().psiq,o.psi)});},true);
