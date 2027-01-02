/* ================= fiches en PDF, Word ou tableur : la langue, le format, l'aperçu, puis l'enregistrement ================= */
let FBUSY=false;
/* la fiche est écrite dans la langue choisie, sans changer celle de l'application */
function fLang(lg,fn){const l0=LANG;if(!lg||lg===l0)return fn();LANG=lg;try{return fn();}finally{LANG=l0;}}
const FNPM='https://cdn.jsdelivr.net/npm/';
const FLIB={pdf:['html2canvas@1.4.1/dist/html2canvas.min.js','jspdf@4.2.1/dist/jspdf.umd.min.js'],
  docx:['docx@9.16.2/dist/index.iife.js','docx@9.16.2/dist/math.iife.js','docx@9.16.2/dist/html.iife.js'],pptx:['pptxgenjs@4.0.1/dist/pptxgen.bundle.js']};
const FLOAD={};
/* fichier autonome : les modules de mise en page sont déjà dans la page (window.__FLIBSRC), rien à charger */
function fScript(u){const src=window.__FLIBSRC&&window.__FLIBSRC[u];if(src&&!FLOAD[u]){const s=document.createElement('script');s.textContent=src;document.head.appendChild(s);FLOAD[u]=Promise.resolve();}
  return FLOAD[u]||(FLOAD[u]=new Promise((ok,ko)=>{const s=document.createElement('script');s.src=FNPM+u;s.async=false;
  s.onload=()=>ok();s.onerror=()=>{delete FLOAD[u];s.remove();ko(new Error(t('module de mise en page non chargé, vérifie la connexion')));};document.head.appendChild(s);}));}
async function fLibs(k){for(const u of FLIB[k])await fScript(u);}
const FW=760;                         /* largeur de mise en page des fiches, en px CSS */
const fAttend=ms=>new Promise(r=>setTimeout(r,ms));
/* la fiche est mise en page dans un cadre hors écran, avec les polices de l'application */
async function fCadre(k,lg){const fr=document.createElement('iframe');fr.setAttribute('aria-hidden','true');fr.tabIndex=-1;
  fr.style.cssText=`position:fixed;left:-30000px;top:0;width:${FW+40}px;height:1400px;border:0;pointer-events:none`;
  if(!/^bat.:\d+:/.test(k))await qrGarde(k);const doc=fLang(lg,()=>ficheDoc(k,true));await new Promise(ok=>{fr.onload=ok;fr.srcdoc=doc;document.body.appendChild(fr);setTimeout(ok,8000);});
  for(let i=0;i<80&&!(fr.contentDocument&&fr.contentDocument.body&&fr.contentDocument.body.firstElementChild);i++)await fAttend(250);/* machine lente : la page n'est pas encore lue */
  const d=fr.contentDocument;/* police en ligne pas arrivée (réseau bloqué) : on la retire, sinon la mise en page attend sans fin */d.querySelectorAll('link[rel="stylesheet"]').forEach(l=>{if(!l.sheet)l.remove();});d.body.offsetHeight;
  try{await Promise.race([d.fonts?d.fonts.ready:Promise.resolve(),fAttend(6000)]);}catch(e){}
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return fr;}
/* les dessins prennent leurs couleurs dans la feuille de style : on les écrit sur chaque trait pour qu'ils restent justes une fois figés */
const FSVGP=['fill','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin','opacity','fill-opacity','stroke-opacity','font-size','font-family','font-weight','font-style','text-anchor','dominant-baseline','paint-order','visibility'];
function fSvgFige(d,liste){const W=d.defaultView;(liste||[...d.querySelectorAll('svg')]).forEach(s=>{const r=s.getBoundingClientRect();if(!r.width||!r.height){s.remove();return;}ps16(s);
  s.setAttribute('xmlns','http://www.w3.org/2000/svg');s.setAttribute('width',Math.round(r.width));s.setAttribute('height',Math.round(r.height));
  const L=[s,...s.querySelectorAll('*')],st=L.map(e=>{const c=W.getComputedStyle(e);return c.display==='none'?null:FSVGP.map(p=>`${p}:${c.getPropertyValue(p)}`).join(';');});
  L.forEach((e,i)=>{if(st[i]==null){e.remove();return;}e.setAttribute('style',st[i]);e.removeAttribute('class');});sv16(s);
  s.style.width=Math.round(r.width)+'px';s.style.height=Math.round(r.height)+'px';s.style.overflow='hidden';});}
/* ---------- PDF : pages A4, coupées entre les lignes, les lignes de tableau et les figures ---------- */
function fPages(d,H){const root=d.querySelector('.fw'),y0=root.getBoundingClientRect().top,tot=Math.ceil(root.getBoundingClientRect().height);
  const B=[],T=[],F=[];const add=(a,b)=>{if(b-a>0.5)B.push([a-y0,b-y0]);};
  root.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(!r.height)return;const tg=e.tagName.toLowerCase();
    if(/^(svg|img|tr|figure)$/.test(tg)||e.classList.contains('fpl')||e.classList.contains('fhd')||e.classList.contains('fid')||e.classList.contains('fbl')||e.classList.contains('facts')){if(r.height<H*0.95)add(r.top,r.bottom);}
    else if(r.height<H*0.2)add(r.top,r.bottom);
    /* ce qui annonce la suite ne reste pas seul en bas d'une page : un titre, un titre avec ses valeurs, l'en-tête d'un tableau */
    const pv=e.previousElementSibling;if(/^h[1-5]$/.test(tg)||tg==='thead')T.push([r.top-y0,r.bottom-y0]);else if(e.classList.contains('facts')&&pv&&/^H[1-5]$/.test(pv.tagName))T.push([pv.getBoundingClientRect().top-y0,r.bottom-y0]);});
  const w=d.createTreeWalker(root,NodeFilter.SHOW_TEXT),rg=d.createRange();let n;
  while((n=w.nextNode())){if(!n.data.trim())continue;rg.selectNodeContents(n);for(const r of rg.getClientRects())add(r.top,r.bottom);}
  root.querySelectorAll('.fpart:not(.res10)').forEach((e,i)=>{if(i)F.push(e.getBoundingClientRect().top-y0);});root.querySelectorAll('.fbrk').forEach(e=>F.push(e.getBoundingClientRect().top-y0));F.sort((a,b)=>a-b);
  const P=[];let y=0,g=0;
  while(y<tot-2&&g++<200){if(y&&!B.some(z=>z[1]>y+2))break;let c=Math.min(y+H,tot);const f=F.find(v=>v>y+5&&v<c);
    if(f!=null)c=f;
    else if(c<tot){const cut=(lim,blocs)=>{let k=lim,ch=true,i=0;while(ch&&i++<60){ch=false;for(const[a,b]of blocs)if(a<k-1&&b>k+1&&a>y+1&&a<k){k=a;ch=true;}}return k;};
      let k=cut(c,B);if(k-y<H*0.3)k=cut(c,B.filter(([a,b])=>b-a<40));
      for(const[a,b]of T)if(a>y+H*0.3&&b<=k+1&&k-b<56){k=a;break;}
      c=k>y+20?k:c;}
    P.push([y,c]);y=c;}
  return P;}
/* un bâtiment donne plusieurs documents, posés l'un après l'autre dans le même fichier */
async function fPDF(k,say,lg){await fLibs('pdf');const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true}),Z={n:0,g:0,F:[]},K=fDocs(k);pdf.setProperties({title:'SK DESIGN',creator:'SK DESIGN'});
  for(let i=0;i<K.length;i++){const z=K.length>1?fLang(lg,()=>t('Partie {0} sur {1}',i+1,K.length))+' · ':'';await fPDF1(K[i],(m,b)=>say(z+m,b),lg,pdf,Z);}
  const N=pdf.getNumberOfPages();Z.F.forEach(([p,w,h])=>{pdf.setPage(p);pdf.setFontSize(8);pdf.setTextColor(120,110,112);pdf.text('SK DESIGN',12,h-8);pdf.text(`${p} / ${N}`,w-12,h-8,{align:'right'});});return pdf.output('arraybuffer');}
async function fPDF1(k,say,lg,pdf,Z){await fl16();const fr=await fCadre(k,lg);
  try{const d=fr.contentDocument;fSvgFige(d);const root=d.querySelector('.fw');
    const M=12,PW=210,PH=297,cw=PW-2*M,mm=cw/FW,H=Math.floor((PH-M-16)/mm),S=2;
    /* les plans 平法 vont chacun sur une page A4 à l'italienne, plus lisible */
    const PL=[...root.querySelectorAll('.fpl')],PLC=[];
    for(let i=0;i<PL.length;i++){say(t('Préparation du PDF : plan {0} sur {1}…',i+1,PL.length));PLC.push(await window.html2canvas(PL[i],{scale:3,backgroundColor:'#ffffff',logging:false}));}
    const sp=PL.length?PL[PL.length-1].closest('.fpart'):null;PL.forEach(e=>e.style.display='none');
    const y0=root.getBoundingClientRect().top,P=fPages(d,H),spB=sp?sp.getBoundingClientRect().bottom-y0:null;
    const SEC=[...root.children].map(e=>{const r=e.getBoundingClientRect();return[e,r.top-y0,r.bottom-y0];});
    const L=[];P.forEach((p,i)=>{L.push(['p',p]);if(sp&&p[1]>=spB-1&&!L.some(x=>x[0]==='l'))PLC.forEach(c=>L.push(['l',c]));});
    const page=o=>{if(Z.n++)pdf.addPage('a4',o);};
    /* chaque page ne recopie que ses propres dessins : les autres sont vidés le temps de la capture (leur place reste la même) */
    /* codes QR des étiquettes : tracés en vrai dans le PDF, nets même imprimés en petit */
    const x0=root.getBoundingClientRect().left,QS=[...root.querySelectorAll('.qr13 svg')].map(s=>{const r=s.getBoundingClientRect(),c=s.lastElementChild&&s.lastElementChild.getAttribute('d')||'',n=+(s.getAttribute('viewBox')||'').split(' ')[2],o={x:r.left-x0,y:r.top-y0,c:r.width,n,L:[...c.matchAll(/M(\d+) (\d+)h(\d+)/g)].map(m=>`${m[1]} ${m[2]} ${m[3]} 1 re`)};s.replaceChildren();return o;});
    const traceQR=(a,b)=>QS.forEach(q=>{if(q.y<a-1||q.y+q.c>b+1||!q.n)return;const pt=72/25.4,k=q.c*mm*pt/q.n;pdf.internal.write(['q','0.063 0.125 0.165 rg',`${k.toFixed(5)} 0 0 ${(-k).toFixed(5)} ${((M+q.x*mm)*pt).toFixed(3)} ${((PH-M-(q.y-a)*mm)*pt).toFixed(3)} cm`,...q.L,'f','Q'].join('\n'));});
    const DS=[...root.querySelectorAll('svg')].map(s=>{const r=s.getBoundingClientRect();return{s,a:r.top-y0,b:r.bottom-y0,k:d.createDocumentFragment(),on:true};});
    const garde=(a,b)=>DS.forEach(o=>{const v=o.b>a-4&&o.a<b+4;if(v===o.on)return;o.on=v;if(v)o.s.appendChild(o.k);else while(o.s.firstChild)o.k.appendChild(o.s.firstChild);});
    const cg=d.querySelector('.cv10');if(cg){say(t('Préparation du PDF : page de garde…'));const cv=await window.html2canvas(cg,{width:794,height:1123,scale:2.2,backgroundColor:'#ffffff',logging:false,useCORS:false});page('portrait');pdf.addImage(cv.toDataURL('image/jpeg',.9),'JPEG',0,0,PW,PH,undefined,'FAST');cv.width=cv.height=0;}
    const pied=(w,h)=>Z.F.push([Z.n,w,h]);
    for(let i=0;i<L.length;i++){const[ty,v]=L[i];say(t('Préparation du PDF : page {0} sur {1}…',i+1,L.length));
      if(ty==='l'){page('landscape');const w=PH-2*M,h=PW-M-16,k=Math.min(w/v.width,h/v.height);
        pdf.addImage(v.toDataURL('image/jpeg',0.86),'JPEG',M+(w-v.width*k)/2,M,v.width*k,v.height*k,undefined,'FAST');pied(PH,PW);v.width=v.height=0;continue;}
      const[a,b]=v,sc=SEC.find(([,p,q])=>p<=a+0.5&&q>=b-0.5),el=sc?sc[0]:root,dy=sc?a-sc[1]:a,hors=e=>{const p=e.parentElement;return!!sc&&!!p&&p.parentElement===root&&p!==el&&p.tagName!=='STYLE';};garde(a,b);
      const cv=await window.html2canvas(el,{x:0,y:dy,width:FW,height:Math.ceil(b-a),scale:S,backgroundColor:'#ffffff',logging:false,useCORS:false,ignoreElements:hors});
      page('portrait');pdf.addImage(cv.toDataURL('image/jpeg',0.82),'JPEG',M,M,cw,(b-a)*mm,undefined,'FAST');traceQR(a,b);pied(PW,PH);
      cv.width=cv.height=0;await fAttend(0);}}
  finally{fr.remove();}}
/* ---------- Word : texte modifiable, tableaux, dessins en images ---------- */
const FINL=new Set(['B','STRONG','SPAN','I','EM','SMALL','LABEL','A','CODE','SUB','SUP','U','BR']);
async function fSvgPng(s,S){const w=+s.getAttribute('width'),h=+s.getAttribute('height'),src=new XMLSerializer().serializeToString(s);
  const im=new Image();await new Promise((ok,ko)=>{im.onload=ok;im.onerror=()=>ko(new Error('svg'));im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);});
  const cv=document.createElement('canvas');cv.width=Math.round(w*S);cv.height=Math.round(h*S);const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);
  const u=cv.toDataURL('image/png');cv.width=cv.height=0;return u;}
function fWPrep(d){const W=d.defaultView,root=d.querySelector('.fw');wd16(root);
  root.querySelectorAll('.bar,.lg,script,style').forEach(e=>e.remove());
  root.querySelectorAll('details').forEach(e=>{const v=d.createElement('div');while(e.firstChild)v.appendChild(e.firstChild);e.replaceWith(v);});
  root.querySelectorAll('summary').forEach(e=>{const v=d.createElement('p');v.innerHTML=`<b>${e.innerHTML}</b>`;e.replaceWith(v);});
  /* relevé des styles et des positions avant toute retouche */
  const E=[root,...root.querySelectorAll('*')],ST=new Map();
  for(const e of E){if(e.closest('svg')&&e.tagName.toLowerCase()!=='svg')continue;const c=W.getComputedStyle(e),r=e.getBoundingClientRect();
    ST.set(e,{dis:c.display,dir:c.flexDirection,col:c.color,fs:c.fontSize,fw:+c.fontWeight>=600,fi:c.fontStyle,bg:c.backgroundColor,ta:c.textAlign,
      bt:c.borderTopWidth!=='0px'&&c.borderTopStyle!=='none'?`${c.borderTopWidth} solid ${c.borderTopColor}`:'',bb:c.borderBottomWidth!=='0px'&&c.borderBottomStyle!=='none'?`${c.borderBottomWidth} solid ${c.borderBottomColor}`:'',
      mr:parseFloat(c.marginRight)+parseFloat(c.paddingRight),r});}
  /* un élément en ligne affiché en bloc devient un bloc, pour garder les retours à la ligne */
  const FLX=e=>{const q=e&&ST.get(e);return!!q&&/flex|grid/.test(q.dis);};
  for(const e of E){const s=ST.get(e);if(!s||!e.isConnected||e.tagName==='BR'||!FINL.has(e.tagName)||e.closest('svg'))continue;
    if(/^(block|flex|grid|list-item|table)$/.test(s.dis)&&!FLX(e.parentElement)){const v=d.createElement('div');while(e.firstChild)v.appendChild(e.firstChild);ST.set(v,s);e.replaceWith(v);}}
  /* mises en page côte à côte → tableaux ; petites lignes → paragraphes */
  const kidsOf=e=>[...e.childNodes].filter(n=>n.nodeType===1?(ST.get(n)||{}).dis!=='none':n.nodeType===3&&n.data.trim());
  const rect=n=>{if(n.nodeType===1)return(ST.get(n)||{}).r||n.getBoundingClientRect();const g=d.createRange();g.selectNodeContents(n);return g.getBoundingClientRect();};
  const lignes=e=>{const K=kidsOf(e),R=[];for(const n of K){const r=rect(n),l=R[R.length-1];if(l&&r.top<l.b-2&&r.bottom>l.t+2){l.k.push(n);l.b=Math.max(l.b,r.bottom);}else R.push({t:r.top,b:r.bottom,k:[n]});}return R;};
  for(const e of [root,...root.querySelectorAll('*')]){const s=ST.get(e);if(!s||!e.isConnected||e===root||/^(TABLE|H[1-6])$/.test(e.tagName)||e.closest('table'))continue;
    if(!/^(flex|grid)$/.test(s.dis)||(s.dis==='flex'&&/column/.test(s.dir)))continue;
    const R=lignes(e);if(!R.length||R.every(l=>l.k.length<2))continue;
    const inl=R.length===1&&R[0].k.every(n=>n.nodeType===3||FINL.has(n.tagName));
    const sib=[e.previousElementSibling,e.nextElementSibling].some(x=>x&&x.className===e.className&&e.className);
    if(inl&&!sib){const p=d.createElement('p');R[0].k.forEach((n,i)=>{if(i)p.appendChild(d.createTextNode(' '));p.appendChild(n);});ST.set(p,{...s,dis:'block'});
      p.dataset.wk='1';e.replaceWith(p);continue;}
    const nc=Math.max(...R.map(l=>l.k.length)),tb=d.createElement('table'),bd=d.createElement('tbody'),ww=s.r.width||FW;tb.appendChild(bd);
    tb.dataset.wx=(e.className||e.tagName)+'|'+nc;tb.setAttribute('style','width:100%;border-collapse:collapse;border:none');
    for(const l of R){const tr=d.createElement('tr');l.k.forEach((n,i)=>{const td=d.createElement('td'),r=rect(n);
        if(i===l.k.length-1&&l.k.length<nc)td.colSpan=nc-l.k.length+1;td.setAttribute('style',`vertical-align:top;padding:2px 6px;border:none;width:${Math.max(5,Math.round(r.width/ww*100))}%`);
        if(s.bg&&s.bg!=='rgba(0, 0, 0, 0)')td.style.backgroundColor=s.bg;td.appendChild(n);tr.appendChild(td);});bd.appendChild(tr);}
    if(s.bt)tb.style.borderTop=s.bt;if(s.bb)tb.style.borderBottom=s.bb;e.replaceWith(tb);}
  root.querySelectorAll('table[data-wx]').forEach(tb=>{if(!tb.isConnected)return;let n=tb.nextElementSibling;
    while(n&&n.tagName==='TABLE'&&n.dataset.wx===tb.dataset.wx){const b=tb.tBodies[0];[...n.querySelectorAll(':scope>tbody>tr')].forEach(r=>b.appendChild(r));const x=n.nextElementSibling;n.remove();n=x;}});
  /* styles écrits sur chaque élément, puisque la feuille de style ne suit pas dans Word */
  const ap=(e,pc)=>{const s=ST.get(e);if(e.tagName.toLowerCase()==='svg'||e.tagName==='IMG')return;
    if(s){const q=[],tg=e.tagName;if(!/^H[1-6]$/.test(tg)){if(!pc||s.col!==pc.col)q.push('color:'+s.col);if(!pc||s.fs!==pc.fs)q.push('font-size:'+s.fs);
        if(!pc||s.fw!==pc.fw)q.push('font-weight:'+(s.fw?'bold':'normal'));if(!pc||s.fi!==pc.fi)q.push('font-style:'+s.fi);}
      if(s.bg&&s.bg!=='rgba(0, 0, 0, 0)'&&tg!=='TABLE')q.push('background-color:'+s.bg);
      if(tg==='TABLE')q.push('border:none;border-collapse:collapse;width:100%');
      if((tg==='TD'||tg==='TH')){q.push('border-left:none;border-right:none','border-top:'+(s.bt||'none'),'border-bottom:'+(s.bb||'none'));q.push('padding:2px 6px');if(/right|end|center/.test(s.ta))q.push('text-align:'+(s.ta==='end'?'right':s.ta));}
      else if(/^(P|DIV|H[1-6])$/.test(tg)&&/right|center/.test(s.ta))q.push('text-align:'+s.ta);
      const o=e.getAttribute('style');e.setAttribute('style',(o?o+';':'')+q.join(';'));
      if(FINL.has(tg)&&(s.mr>0||FLX(e.parentElement))&&e.nextSibling&&!(e.nextSibling.nodeType===3&&/^\s/.test(e.nextSibling.data)))e.after(d.createTextNode(' '));}
    e.removeAttribute('class');[...e.children].forEach(c=>ap(c,s||pc));};
  ap(root,null);root.querySelectorAll('tr').forEach(r=>{r.style.breakInside='avoid';});
  return root;}
async function fWord(k,say,lg){await fLibs('docx');const K=fDocs(k),S=[];for(let i=0;i<K.length;i++){const z=K.length>1?fLang(lg,()=>t('Partie {0} sur {1}',i+1,K.length))+' · ':'';S.push(...await fWord1(K[i],(m,b)=>say(z+m,b),lg,k));}
  say(t('Préparation du document Word : assemblage…'));return fAssemble(S,fLang(lg,()=>t(FTIT(k))));}
async function fWord1(k,say,lg,k0){const fr=await fCadre(k,lg);
  try{const d=fr.contentDocument,cg=d.querySelector('.cv10');let gar='';if(cg){say(t('Préparation du document Word : page de garde…'));try{await fScript(FLIB.pdf[0]);fSvgFige(d);const cv=await window.html2canvas(cg,{width:794,height:1123,scale:2.2,backgroundColor:'#ffffff',logging:false,useCORS:false});gar=cv.toDataURL('image/jpeg',.9);cv.width=cv.height=0;}catch(x){}cg.remove();}d.querySelectorAll('.fpart:not(.res10)').forEach((e,i)=>{if(i)e.dataset.pb='1';});d.querySelectorAll('.fbrk').forEach(e=>{e.dataset.pb='1';});
    d.querySelectorAll('svg').forEach(s=>{const r=s.getBoundingClientRect();if(r.width<34&&r.height<34)s.remove();});
    fSvgFige(d);
    /* les plans 平法 sortent du texte : chacun ira sur une page A4 à l'italienne, comme dans le PDF */
    const PLW=[];for(const e of [...d.querySelectorAll('.fpl')]){const s=e.querySelector('svg'),h3=e.querySelector('h3'),sp=e.closest('.fpart');
      say(t('Préparation du document Word : plan {0}…',PLW.length+1));await fAttend(0);let u='';try{u=s?await fSvgPng(s,3):'';}catch(x){}
      if(u)PLW.push({ti:h3?h3.textContent.trim():'',u,w:+s.getAttribute('width'),h:+s.getAttribute('height')});if(sp){sp.dataset.wpl='1';const t2=sp.querySelector('h2');if(t2)sp.dataset.wti=t2.textContent.trim();}e.remove();}
    const SV=[...d.querySelectorAll('svg')];
    for(let i=0;i<SV.length;i++){const s=SV[i];if(i%4===0){say(t('Préparation du document Word : figure {0} sur {1}…',i+1,SV.length));await fAttend(0);}
      const w=+s.getAttribute('width'),h=+s.getAttribute('height');let u='';try{u=await fSvgPng(s,2);}catch(e){}
      if(!u){s.remove();continue;}const im=d.createElement('img');im.src=u;im.width=w;im.height=h;im.alt='';s.replaceWith(im);}
    say(t('Préparation du document Word : mise en forme…'));await fAttend(0);
    const root=fWPrep(d);root.querySelectorAll('[data-pb]').forEach(e=>{e.style.pageBreakBefore='always';});
    const X=window.docx,Hx=window.docxHtml,titre=fLang(lg,()=>t(FTIT(k0)));
    /* le texte avant les plans, les plans en paysage, puis la suite */
    const wpl=PLW.length?root.querySelector('[data-wpl]'):null,avant=[],apres=[];
    if(wpl){let c=avant;for(const n of [...root.childNodes]){if(n===wpl){c=apres;continue;}if(n.nodeType===1)c.push(n.outerHTML);else if(n.nodeType===3&&n.data.trim())c.push(esc(n.data));}
      if(apres.length){const tp=d.createElement('div');tp.innerHTML=apres[0];const f0=tp.firstElementChild;if(f0){f0.style.pageBreakBefore='';f0.removeAttribute('data-pb');apres[0]=tp.innerHTML;}}}
    const kids=Hx.htmlToContent(wpl?avant.join(''):root.innerHTML,{maxImageWidth:640});
    const pied=()=>({default:new X.Footer({children:[new X.Paragraph({alignment:X.AlignmentType.RIGHT,children:[new X.TextRun({text:`SK DESIGN · ${titre} · `,size:16,color:'7A6E70'}),new X.TextRun({children:[X.PageNumber.CURRENT,' / ',X.PageNumber.TOTAL_PAGES],size:16,color:'7A6E70'})]})]})});
    const marge={top:1077,bottom:1077,left:1134,right:1134,footer:567},A4={width:11906,height:16838};
    const S=[{properties:{page:{size:A4,margin:marge}},footers:pied(),children:[...kids]}];
    if(wpl){const u8=u=>{const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;};
      const HP=540,WP=960,L=[];if(wpl.dataset.wti)L.push(new X.Paragraph({heading:X.HeadingLevel.HEADING_2,keepNext:true,children:[new X.TextRun(wpl.dataset.wti)]}));
      PLW.forEach((p,i)=>{const r=Math.min(WP/p.w,HP/p.h);if(p.ti)L.push(new X.Paragraph({heading:X.HeadingLevel.HEADING_3,keepNext:true,pageBreakBefore:i>0,children:[new X.TextRun(p.ti)]}));
        L.push(new X.Paragraph({alignment:X.AlignmentType.CENTER,pageBreakBefore:i>0&&!p.ti,children:[new X.ImageRun({type:'png',data:u8(p.u),transformation:{width:Math.round(p.w*r),height:Math.round(p.h*r)}})]}));});
      S.push({properties:{page:{size:{...A4,orientation:X.PageOrientation.LANDSCAPE},margin:marge}},footers:pied(),children:L});
      if(apres.length)S.push({properties:{page:{size:A4,margin:marge}},footers:pied(),children:Hx.htmlToContent(apres.join(''),{maxImageWidth:640})});}
    if(gar){const b=atob(gar.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);S.unshift({properties:{page:{size:A4,margin:marge}},children:[new X.Paragraph({spacing:{before:0,after:0},children:[new X.ImageRun({type:'jpg',data:a,transformation:{width:794,height:1123},floating:{horizontalPosition:{relative:X.HorizontalPositionRelativeFrom.PAGE,offset:0},verticalPosition:{relative:X.VerticalPositionRelativeFrom.PAGE,offset:0},wrap:{type:X.TextWrappingType.NONE}}})]})]});}
    return S;}
  finally{fr.remove();}}
function fAssemble(S,titre){const X=window.docx,fn0=prefDocFont(),font={ascii:fn0[0],hAnsi:fn0[0],cs:fn0[0],eastAsia:fn0[1]},col='0B4F66';
    const doc=new X.Document({fonts:wf16(),creator:'SK DESIGN',title:`SK DESIGN · ${titre}`,
      styles:{default:{document:{run:{font,size:20,color:'15222B'},paragraph:{spacing:{after:80,line:264,lineRule:X.LineRuleType.AUTO}}},
        heading1:{run:{font,size:36,bold:true,color:'15222B'},paragraph:{spacing:{before:120,after:120}}},
        heading2:{run:{font,size:28,bold:true,color:col},paragraph:{spacing:{before:280,after:120}}},
        heading3:{run:{font,size:23,bold:true,color:'15222B'},paragraph:{spacing:{before:200,after:80}}},
        heading4:{run:{font,size:21,bold:true},paragraph:{spacing:{before:160,after:60}}},heading5:{run:{font,size:20,bold:true},paragraph:{spacing:{before:120,after:40}}}}},
      sections:S});
    return X.Packer.toBlob(doc);}
/* ---------- téléchargement : le document est préparé puis enregistré en un clic (boutons : simple.js, tel9 et dl9) ---------- */
const FLGS=[['fr','Français','Document en français'],['en','English','Document in English'],['zh','中文','中文文档']];
const FFMT={pdf:['PDF','Pour lire, imprimer et envoyer : la mise en page reste exacte.'],docx:['Word','Pour modifier le texte et compléter la note.'],
  csv:['Tableur (.csv)','La nomenclature seule, pour Excel ou un autre tableur.']};
let FDL=null;
/* hors de Claude (fichier ouvert dans un navigateur, téléphone) : téléchargement ordinaire du navigateur */
async function fDlNav({filename,data}){const typ=/\.pdf$/i.test(filename)?'application/pdf':/\.docx$/i.test(filename)?'application/vnd.openxmlformats-officedocument.wordprocessingml.document':/\.pptx$/i.test(filename)?'application/vnd.openxmlformats-officedocument.presentationml.presentation':/\.csv$/i.test(filename)?'text/csv;charset=utf-8':data instanceof Blob&&data.type?data.type:'application/octet-stream';
  /* icône posée sur l'écran d'un iPhone : le fichier passe par la feuille de partage, d'où on l'enregistre */
  if(insIOS()&&insApp()&&navigator.canShare)try{const F=new File([data],filename,{type:typ});if(navigator.canShare({files:[F]})){await navigator.share({files:[F]});return{status:'saved'};}}catch(e){if(e&&e.name==='AbortError')throw Object.assign(new Error('declined'),{code:'declined'});}
  const b=data instanceof Blob?data:new Blob([data],{type:typ}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=filename;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return{status:'saved'};}
/* enregistre un fichier déjà prêt (vidéo, modèle 3D) */
async function fSave(data,filename){let dl=null;try{dl=window.claude&&claude.use?await claude.use('downloads'):null;}catch(e){dl=null;}try{return await(dl||{save:fDlNav}).save({filename,data});}catch(e){if(dl&&e&&e.code==='extension_not_enabled')return fDlNav({filename,data});throw e;}}
async function fDlgSave(){const D=FDL;if(!D||FBUSY)return;const say=(s,bad)=>{D.msg=s;D.bad=!!bad;say9(s,bad?'ko':'');};
  FBUSY=true;let data;
  try{if(D.k==='car'||D.k==='batc'){say(t('Préparation du document…'));await new Promise(r=>setTimeout(r,30));const o=$('#ca13');if(!(CA.B&&CA.cle===caCleP()&&CA.lg===D.lg&&o&&!o.hidden)){await caPrepare(D.lg);await caPhLire();}}
    data=D.fmt==='csv'?fLang(D.lg,/^bat/.test(D.k)?csvBat:fMx(D.k)?()=>xCSV(D.k):D.k==='m3fer'?m3CSV:D.k==='m2fer'?m2CSV:ficheCSV):D.fmt==='pptx'?await fPptx(D.k,say,D.lg):D.fmt==='pdf'?await fPDF(D.k,say,D.lg):await fWord(D.k,say,D.lg);}
  catch(e){say(t('Le document n’a pas pu être préparé')+' : '+(e&&e.message||e),true);return;}finally{FBUSY=false;}
  const fn=fLang(D.lg,()=>fNomFich(D.fmt==='csv'?(/^bat/.test(D.k)?D.k:fMx(D.k)?D.k.slice(0,2)+'csv':D.k==='m3fer'?'m3csv':D.k==='m2fer'?'m2csv':'csv'):D.k,D.fmt));let dl=null;try{dl=window.claude&&claude.use?await claude.use('downloads'):null;}catch(e){dl=null;}
  if(!dl)dl={save:fDlNav};
  say(t('Document prêt : confirme l’enregistrement.'));
  try{await dl.save({filename:fn,data});D.st='fait';D.msg=t('Fiche enregistrée : {0}',fn);D.bad=false;toast(t('Fiche enregistrée'));}
  catch(e){const c=e&&e.code;say(c==='declined'?t('Téléchargement annulé.'):c==='rate_limited'?t('Une demande est déjà ouverte : réessaie dans un instant.'):c==='extension_not_enabled'?t('Ce format n’est pas disponible ici : choisis l’autre.'):t('Le téléchargement n’a pas abouti ({0}).',c||e.message||'?'),c!=='declined');}}
