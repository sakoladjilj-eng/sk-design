/* ================= « Il présente à ta place » : chaque page est dite à voix haute, avec les sous-titres ================= */
const VX={on:false,lg:'',i:-1,n:0,tm:0,u:null};
const VXL={fr:'fr-FR',en:'en-US',zh:'zh-CN'};
const vxVoix=lg=>{try{const L=speechSynthesis.getVoices().filter(v=>v.lang.replace('_','-').toLowerCase().startsWith(lg));return L.find(v=>v.lang.replace('_','-')===VXL[lg]&&v.localService)||L.find(v=>v.lang.replace('_','-')===VXL[lg])||L[0]||null;}catch(e){return null;}};
/* ce qui se lit mal à voix haute est écrit en mots */
function vxDire(s,lg){const M={fr:[' de diamètre ',' tous les ',' par ',' kilonewtons',' kilonewtons par mètre carré',' millimètres',' mètres cubes',' kilos par mètre carré',' tonnes',' pour cent'],en:[' bars of diameter ',' every ',' by ',' kilonewtons',' kilonewtons per square metre',' millimetres',' cubic metres',' kilos per square metre',' tonnes',' percent'],zh:['根直径','，间距','乘','千牛','千牛每平方米','毫米','立方米','公斤每平方米','吨','%']}[lg];
  return s.replace(/(\d)[\u00a0\u202f ](\d{3})(?!\d)/g,'$1$2').replace(/kN\/m²/g,M[4]).replace(/kg\/m²/g,M[7]).replace(/(\d)\s*Φ/g,'$1'+M[0]).replace(/Φ/g,lg==='zh'?'直径':lg==='en'?'diameter ':'diamètre ').replace(/@/g,M[1]).replace(/\s*[×x]\s*(?=\d)/g,M[2]).replace(/(\d)\s*kN\b/g,'$1'+M[3]).replace(/(\d)\s*mm\b/g,'$1'+M[5]).replace(/(\d)\s*m³/g,'$1'+M[6]).replace(/(\d)\s*t(?=[\s,.;，。]|$)/g,'$1'+M[8]).replace(/(\d)\s*%/g,lg==='zh'?'百分之$1'.replace('百分之$1','$1%'):'$1'+M[9]).replace(/ · /g,', ');}
const vxT=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ').trim();};
/* une phrase par sous-titre */
function vxTextes(){if(HOMEV==='bat')return pagesBat().map((h,i)=>{const d=document.createElement('div');d.innerHTML=h;const q=(s,r)=>{const e=(r||d).querySelector(s);return e?e.textContent.replace(/\s+/g,' ').trim():'';},T=q('h2'),o=[];if(!i)return[t('Voici le bâtiment {0}.',q('h1')),q('.sb')+'.'];const pt=q('.pt12');if(T)o.push((pt?`${pt}, `:'')+T+'.');
      const X=[...d.querySelectorAll('dl>div')].map(e=>`${q('dt',e)} : ${q('dd',e)}`).concat([...d.querySelectorAll('.tt>div')].map(e=>`${q('span',e)} : ${q('b',e)}`),[...d.querySelectorAll('.s7 .wh')].map(e=>`${q('b',e)} : ${q('span',e)}`),[...d.querySelectorAll('.s4 .wh')].slice(0,4).map(e=>`${q('.hd0 b',e)} : ${[...e.querySelectorAll('p b')].map(z=>z.textContent).join(', ')}`),[...d.querySelectorAll('.lf>b')].map(e=>e.textContent));
      if(!X.length)X.push(...[...d.querySelectorAll('.br10>div')].slice(0,3).map(e=>`${q('span',e)} : ${q('em',e)}`));o.push(...X.slice(0,5).map(x=>x.replace(/[.。]?$/,'.')));return o;});
  const d=dat10(''),F=d.F,E=els10().filter(x=>!x.els),V=rev10(),U=E.filter(x=>Number.isFinite(x.m.u)).sort((a,b)=>b.m.u-a.m.u)[0],Q=qte10().F.slice().sort((a,b)=>b[1]-a[1])[0];
  return[[t('Bonjour. Voici mon projet : {0}.',d.nom),`${d.type}, ${d.dim}.`],
    [...d.fac.slice(0,3).map(([a,b])=>`${a} : ${b}.`),...(F?[t('Il faut {0} d’acier et {1} m³ de béton.',kg10(F.kg).join(' '),f(F.V,F.V<100?1:0))]:[])],
    [t('Le voici en trois dimensions.'),t('À gauche, le béton. À droite, les barres.')],
    [t('Chaque élément est montré avec sa coupe.'),...E.slice(0,5).map(x=>`${vxT(x.nom)} : ${x.K.map(k=>vxT(k[1])).join(', ')}.`)],
    [F?t('{0} vérifications sur {1} passent.',F.n-F.ko,F.n):'',V.length?t(V.length>1?'{0} points sont à revoir.':'{0} point est à revoir.',V.length):t('Tout est conforme à la norme.'),U?t('L’élément le plus sollicité est {0}, à {1} de sa limite.',vxT(U.nom),U.pc):''].filter(Boolean),
    [F?t('En tout, {0} d’acier pour {1} m³ de béton.',kg10(F.kg).join(' '),f(F.V,F.V<100?1:0)):'',F&&F.r?t('Cela fait {0} kg d’acier par mètre carré.',f(F.r,1)):'',Q?t('La plus grande part de l’acier est dans : {0}.',Q[0]):'',t('Merci de votre attention.')].filter(Boolean)];}
function vxStop(){VX.on=false;VX.n++;clearTimeout(VX.tm);try{speechSynthesis.cancel();}catch(e){}const s=$('#vx14');if(s)s.hidden=true;vxBt();}
const vxBt=()=>{const b=document.querySelector('[data-vx]');if(b){b.setAttribute('aria-pressed',String(VX.on));b.innerHTML=`${ic(VX.on?'pause':'voix')}<span>${t(VX.on?'Arrêter la voix':'Présente à ma place')}</span>`;}};
function vxPage(i,k){const n=++VX.n;clearTimeout(VX.tm);try{speechSynthesis.cancel();}catch(e){}if(!VX.on)return;VX.i=i;const L=VX.T[i]||[],s=$('#vx14');k=k||0;if(k>=L.length){VX.tm=setTimeout(()=>{if(VX.n!==n||!VX.on)return;if(i<PZ.L.length-1)pzVa(i+1);else vxStop();},i===PZ.k3?3500:900);return;}
  const x=L[k];if(s){s.hidden=false;s.textContent=x;s.lang=VXL[VX.lg];}let fini=false;const suite=()=>{if(fini||VX.n!==n)return;fini=true;clearTimeout(VX.tm);vxPage(i,k+1);},dur=1200+[...x].length*(VX.lg==='zh'?230:72),v=vxVoix(VX.lg);
  if(!v){VX.tm=setTimeout(suite,dur);return;}const u=VX.u=new SpeechSynthesisUtterance(vxDire(x,VX.lg));u.voice=v;u.lang=v.lang;u.rate=.98;u.onend=suite;u.onerror=()=>{if(VX.n===n)VX.tm=setTimeout(suite,dur);};VX.tm=setTimeout(suite,dur*2.6+5000);try{speechSynthesis.speak(u);}catch(e){}}
function vxLance(){VX.lg=VX.lg||LANG;try{VX.T=fLang(VX.lg,vxTextes);}catch(e){toast(t('La présentation n’a pas pu être préparée'));return;}VX.on=true;vxBt();if(!vxVoix(VX.lg))toast(t('Pas de voix dans cette langue sur cet appareil : les sous-titres défilent seuls.'));vxPage(PZ.i);}
/* deux commandes de plus dans le pied de la présentation */
const vxPied=()=>`<button class="qx vb14" data-vx="1" aria-pressed="false">${ic('voix')}<span>${t('Présente à ma place')}</span></button><select id="vxl" aria-label="${esc(t('Langue de la voix'))}">${[['fr','Français'],['en','English'],['zh','中文']].map(([k,l])=>`<option value="${k}"${(VX.lg||LANG)===k?' selected':''}>${l}</option>`).join('')}</select>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vx]');if(b){if(VX.on)vxStop();else vxLance();}});
document.addEventListener('change',e=>{if(e.target.id!=='vxl')return;VX.lg=e.target.value;if(VX.on)vxLance();});
try{speechSynthesis.getVoices();}catch(e){}
