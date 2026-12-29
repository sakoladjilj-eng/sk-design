/*PF*/
/* ===== Saisie 平法 (notation plane intégrée, 22G101) : génération et lecture ===== */
const LET='ABCDEFGH';
function pfSym(v){return String(v||'').replace(/[\u2212\u2013]/g,'-').replace(/%%13[0-4]/g,'Φ').replace(/[φϕØø\u23C0-\u23C2]/g,'Φ').replace(/phi/gi,'Φ').replace(/(\d)\s*[ABCDE](?=\s*\d)/g,'$1Φ').replace(/(^|[\s;\/+(：:])[ABCDE](?=\d+\s*@)/g,'$1Φ').replace(/[，,]/g,' ').replace(/[；]/g,';').replace(/：/g,':');}
function pfBarres(txt,b,haut){const L=lits(txt,b,haut);if(!L.length)return'';if(haut===false)L.reverse();
  const fmt=l=>{const c={};l.forEach(d=>c[d]=(c[d]||0)+1);return Object.keys(c).sort((x,y)=>y-x).map(d=>`${c[d]}Φ${d}`).join('+');};
  if(L.length===1)return fmt(L[0]);const all=L.flat();if(all.every(d=>d===all[0]))return`${all.length}Φ${all[0]} ${L[0].length}/${L[1].length}`;return L.map(fmt).join('/');}
/* 22G101 : « nΦd@s1/s2(2) » = n étriers serrés à chaque bout, puis s2 au milieu */
const pfEtr=(t,leg=2,key,RR)=>{const z=lireZ(t);if(!z)return'';if(!z.s2||z.s2<=z.s1)return`Φ${z.d}@${z.s1}(${leg})`;const Z=key&&etrZone(RR||(typeof R!=='undefined'?R:null)||{},key,t);
  if(Z&&Z.n1===0)return`Φ${z.d}@${z.s2}(${leg})`;return`${Z&&!Z.full?Z.n1:''}Φ${z.d}@${z.s1}${Z&&Z.full?'':'/'+z.s2}(${leg})`;};
function pfSec(n){return n>=5?'2,3':'2';}
/* génération du texte 平法 à partir des données et des armatures posées */
function pfGen(R,pose){const D=R.D,L=[],nb=R.dalle.nb,ny=D.ny,nx=D.nx,P=k=>pose[k]||'';
  // poutre principale KL1
  const g=nf=>nf>0?` G${2*nf}Φ12`:'',nfP=D.h_pp-D.h_dalle-40>=450?Math.ceil((D.h_pp-40-D.h_dalle)/200)-1:0;
  L.push(`KL1(${ny}) ${D.b_pp}×${D.h_pp} ${pfEtr(P('pp:V:A'),2,'pp:V:A',R)} ${pfBarres(P('pp:Travée interm. (M−)')||'2Φ14',D.b_pp,true)}${g(nfP)}`);
  const eg=P('pp:V:B gauche'),ed=P('pp:V:B droite'),same=pfEtr(eg,2,'pp:V:B gauche',R)===pfEtr(ed,2,'pp:V:B droite',R);
  L.push(`  B: ${pfBarres(P('pp:Appui B (nu)'),D.b_pp,true)} ${pfEtr(eg,2,'pp:V:B gauche',R)}${same?'':' '+pfEtr(ed,2,'pp:V:B droite',R)}`);
  L.push(`  1: ${pfBarres(P('pp:Travée de rive'),D.b_pp,false)}`);
  if(ny>2)L.push(`  2: ${pfBarres(P('pp:Travée interm. (M+)'),D.b_pp,false)}`);
  L.push(`  吊筋: ${P('pp:sus')}`);
  // poutre secondaire L1
  L.push(`L1(${nx}) ${D.b_sec}×${D.h_sec} ${pfEtr(P('ps:V:A'),2,'ps:V:A',R)} ${P('ps:mont')||'2Φ12'}${g((peau1(D,D.b_sec,D.h_sec)||[0])[0])}`);
  const sg=P('ps:V:B gauche'),sd=P('ps:V:B droite, C'),s2=pfEtr(sg,2,'ps:V:B gauche',R)===pfEtr(sd,2,'ps:V:B droite, C',R);
  L.push(`  A: ${pfBarres(P('ps:A'),D.b_sec,true)}`);
  L.push(`  B: ${pfBarres(P('ps:B'),D.b_sec,true)} ${pfEtr(sg,2,'ps:V:B gauche',R)}${s2?'':' '+pfEtr(sd,2,'ps:V:B droite, C',R)}`);
  if(pose['ps:C']&&nx>=4)L.push(`  C: ${pfBarres(P('ps:C'),D.b_sec,true)}`);
  L.push(`  1: ${pfBarres(P('ps:1'),D.b_sec,false)}`);
  L.push(`  2: ${pfBarres(P('ps:'+pfSec(nx)),D.b_sec,false)}`);
  // poteaux KZ1
  L.push(`KZ1 ${D.poteau}×${D.poteau} ${P('pot:L').replace(/\s/g,'')} ${P('pot:T').replace(/\s/g,'')}`);
  // dalle LB1
  L.push(`LB1 h=${D.h_dalle}`);
  for(const[nm]of sectionsPl(nb,0)){const r=P(`dalle:${nm}:rive`),c=P(`dalle:${nm}:centrale`);L.push(`  ${nm==='2,3'?'2':nm}: ${r}${nrmT(r)===nrmT(c)?'':' | '+c}`);}
  return L.join('\n');}
const nrmT=t=>String(t||'').replace(/\([^)]*\)/g,'').replace(/\s/g,'');
/* lecture : texte -> membres */
const RE_ETR=/(?:(?<![\dΦ.])(\d+)(?=\s*Φ\s*\d+\s*@))?\s*Φ?\s*(\d+)\s*@\s*(\d+)(?:\s*\/\s*(\d+))?(?:\s*\((\d+)\))?/g;
function pfLitBarres(v){v=v.trim();if(!v)return null;const m=/^(\d+)\s*Φ\s*(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(v);
  if(m){const n=+m[1],a=+m[3],b=+m[4];if(a+b!==n)return{err:'pf_layers'};return{layers:[[{n:a,d:+m[2]}],[{n:b,d:+m[2]}]]};}
  const layers=v.split('/').map(l=>l.split('+').map(x=>x.trim()).filter(Boolean).map(x=>{const q=/^\(?(\d+)\s*Φ\s*(\d+)\)?$/.exec(x);return q?{n:+q[1],d:+q[2],par:x.startsWith('(')}:null;}));
  if(layers.some(l=>!l.length||l.some(x=>!x)))return{err:'pf_bars'};if(layers.length>2)return{err:'pf_layers'};return{layers};}
const pfTxt=(B,b,haut,M,ln)=>{const T=haut===false?B.layers.slice().reverse():B.layers,g=T.flat(),s=g.map(x=>`${x.n}Φ${x.d}`).join(' + ');if(!b||T.length<2)return s;
  const w=T.map(l=>l.reduce((a,x)=>a+x.n,0)),u=g.every(x=>x.d===g[0].d)?`${w[0]+w[1]}Φ${g[0].d}`:s;for(const c of[u,s]){const L=lits(c,b,haut);if(L.length===2&&L[0].length===w[0]&&L[1].length===w[1])return c;}
  if(M)M.push({ln,t:'info',k:'pf_lits',p:[haut===false?`${w[1]}/${w[0]}`:w.join('/')]});return u;};
function pfLitEtr(v){RE_ETR.lastIndex=0;const out=[];let m;while((m=RE_ETR.exec(v)))out.push({n:m[1]?+m[1]:null,d:+m[2],s1:+m[3],s2:m[4]?+m[4]:null,leg:m[5]?+m[5]:2});return out;}
/* écritures de 16G101-1 lues puis mises de côté, avec un message : niveau (-0.100), gousset Y500×250, barres du bas arrêtées en travée 2(-2)/4 */
function pfNet(v,ln,msgs){const say=(k,p)=>msgs.push({ln,t:'info',k,p:[p]});
  return v.replace(/\(\s*([+-]\s*\d+[. ]\d+)\s*\)/g,(m,a)=>{say('pf_niv',a.replace(/([+-])\s*/,'$1').replace(' ','.'));return' ';})
    .replace(/\(\s*[GP]?Y\s*\d+\s*[×xX*]\s*\d+\s*\)|\b[GP]?Y\s*\d+\s*[×xX*]\s*\d+/g,m=>{say('pf_gous',m.replace(/[()\s]/g,''));return' ';})
    .replace(/\(\s*-\s*(\d+)\s*\)/g,(m,a)=>{say('pf_cut',a);return'';});}
/* dalle : « B:XΦ10@150;YΦ10@200 T:X&YΦ8@200 ». Dans le Modèle 1, les barres porteuses sont en Y ; X est la répartition */
function pfLB(r,ln,msgs,cur){const re=/(B\s*&\s*T|B|T)\s*:|(X\s*&\s*Y|X|Y)\s*Φ?\s*(\d+)\s*@\s*(\d+)/g;let m,f='B',vu=0,haut=0;
  while((m=re.exec(r))){if(m[1]){f=m[1].replace(/\s/g,'');if(f!=='B')haut=1;continue;}vu=1;const e={n:null,d:+m[3],s1:+m[4],s2:null,leg:2},x=m[2].replace(/\s/g,'');
    if(x!=='Y'&&(e.d!==8||e.s1!==200))msgs.push({ln,t:'info',k:'pf_rep',p:[`Φ${e.d}@${e.s1}`]});
    if(x!=='X')for(const k of[...(f!=='T'?['1','2']:[]),...(f!=='B'?['A','B','C']:[])])cur.orig.push({ln,key:k,band:null,etr:[],slab:[e],auto:true});}
  if(haut)msgs.push({ln,t:'info',k:'pf_top'});if(!vu&&r.trim())msgs.push({ln,t:'err',k:'pf_slab'});}
function pfParse(text){const M=[],msgs=[];let cur=null;
  String(text||'').split(/\r?\n/).forEach((raw,i)=>{const ln=i+1,line=pfSym(raw.replace(/(#|\/\/).*$/,'')).trim();if(!line)return;
    const h=/^(WKL|KL|JZL|XL|KZ|LB|WB|XB|L|Z)\s*(\d+)\s*(?:\(\s*(\d+)\s*[AB]?\s*\))?\s*(.*)$/i.exec(line);
    if(h&&!/^\s*[A-H]\s*[:]/.test(line)){const ty0=h[1].toUpperCase();if(/^(JZL|XL|XB)$/.test(ty0)){cur={ty:'X',nom:ty0+h[2],ln,orig:[],raw:line};msgs.push({ln,t:'info',k:'pf_autre',p:[ty0+h[2]]});return;}if(ty0==='WB')msgs.push({ln,t:'info',k:'pf_wb'});
      const ty=ty0.replace('WKL','KL').replace(/^Z$/,'KZ').replace('WB','LB'),rest=pfNet(h[4]||'',ln,msgs);cur={ty,nom:ty+h[2],n:h[3]?+h[3]:null,ln,orig:[],raw:line};M.push(cur);
      const dm=/(\d+)\s*[×xX*]\s*(\d+)/.exec(rest);if(dm){cur.b=+dm[1];cur.h=+dm[2];}
      const hs=/h\s*=\s*(\d+)/i.exec(rest);if(hs)cur.h=+hs[1];
      let r=rest.replace(/(\d+)\s*[×xX*]\s*(\d+)/,' ').replace(/h\s*=\s*\d+/i,' ');
      if(ty==='LB'){if(!hs)msgs.push({ln,t:'warn',k:'pf_h'});pfLB(r,ln,msgs,cur);return;}
      const et=pfLitEtr(r);if(et.length){cur.etr=et[0];r=r.replace(RE_ETR,' ');}
      const gm=/[GN]\s*(\d+)\s*Φ\s*(\d+)/i.exec(r);if(gm){cur.peau={n:+gm[1],d:+gm[2],t:gm[0][0].toUpperCase()};r=r.replace(gm[0],' ');}
      r=r.trim();if(r){{const[a,b]=r.split(';');if(ty==='KZ'){const B=pfLitBarres(a||'');if(!B||B.err)msgs.push({ln,t:'err',k:B?B.err:'pf_bars',p:[a]});else cur.tot=B;}
          else{if(a&&a.trim()){const B=pfLitBarres(a);if(B.err)msgs.push({ln,t:'err',k:B.err,p:[a]});else cur.top=B;}
            if(b&&b.trim()){const B=pfLitBarres(b);if(B.err)msgs.push({ln,t:'err',k:B.err,p:[b]});else cur.bot=B;}}}}
      if(!dm)msgs.push({ln,t:'err',k:'pf_dims'});return;}
    if(cur&&cur.ty==='LB'&&/^(B\s*&\s*T|B|T)\s*:.*[XY]\s*Φ/.test(line)){pfLB(line,ln,msgs,cur);return;}
    const o=/^([A-H]|\d+|吊筋|附加吊筋|sus)\s*(?:(rive|centrale|edge|middle|边|中))?\s*:\s*(.*)$/i.exec(line);
    if(cur&&cur.ty==='X')return;
    if(o&&cur){let v=o[3]=pfNet(o[3],ln,msgs);const et=pfLitEtr(v);v=v.replace(RE_ETR,' ').trim();const e={ln,key:o[1].toUpperCase().replace(/附加吊筋|吊筋|SUS/,'SUS'),band:o[2]||null,etr:et,raw:o[3].trim(),k0:o[1]};
      if(cur.ty==='LB'){const parts=o[3].split('|').map(s=>pfLitEtr(s)[0]);if(!parts[0])msgs.push({ln,t:'err',k:'pf_slab'});else{e.slab=parts;cur.orig.push(e);}return;}
      if(v){const B=pfLitBarres(v);if(B.err){msgs.push({ln,t:'err',k:B.err,p:[v]});return;}e.bars=B;}cur.orig.push(e);return;}
    msgs.push({ln,t:'err',k:cur?'pf_line':'pf_head',p:[raw.trim()]});});
  return{M,msgs};}
/* application au projet : renvoie de nouvelles données et armatures */
function pfApply(ast,I0,pose0){const I=Object.assign({},I0),pose=Object.assign({},pose0),msgs=ast.msgs.slice(),set=(k,v)=>{pose[k]=v;};
  const clampN=(v,lo,hi,ln,k)=>{if(v<lo||v>hi){msgs.push({ln,t:'warn',k:'pf_range',p:[k,v,lo,hi]});return Math.max(lo,Math.min(hi,v));}return v;};
  const etr=(e,leg)=>{if(e.leg!==2)msgs.push({ln:leg,t:'warn',k:'pf_legs',p:[e.leg]});return`Φ${e.d}@${e.s1}${e.s2&&e.s2!==e.s1?'/'+e.s2:''}`;};
  
  // 1) géométrie
  for(const m of ast.M){if(m.ty==='KL'){if(m.b)I.b_pp=m.b;if(m.h)I.h_pp=m.h;if(m.n)I.ny=clampN(m.n,2,5,m.ln,'KL');}
    if(m.ty==='L'){if(m.b)I.b_sec=m.b;if(m.h)I.h_sec=m.h;if(m.n)I.nx=clampN(m.n,3,8,m.ln,'L');}
    if(m.ty==='KZ'&&m.b){if(m.b!==m.h)msgs.push({ln:m.ln,t:'warn',k:'pf_square'});I.poteau=Math.max(m.b,m.h);}
    if(m.ty==='LB'&&m.h)I.h_dalle=m.h;}
  const ny=I.ny,nx=I.nx,nb=I.ny*I.n_sec;
  // 2) armatures
  for(const m of ast.M){
    if(m.ty==='KL'){if(m.etr){const v=etr(m.etr,m.ln);set('pp:V:A',v);set('pp:V:B gauche',v);set('pp:V:B droite',v);}
      if(m.top){const t=pfTxt(m.top);if(m.top.layers.flat().every(g=>g.par))msgs.push({ln:m.ln,t:'info',k:'pf_montage'});set('pp:Travée interm. (M−)',t);}
      if(m.bot){const u=pfTxt(m.bot,I.b_pp,false,msgs,m.ln);set('pp:Travée de rive',u);set('pp:Travée interm. (M+)',u);}
      if(m.peau&&m.peau.d!==12)msgs.push({ln:m.ln,t:'info',k:'pf_peau'});
      for(const o of m.orig){const k=o.key;
        if(k==='SUS'){if(o.bars)set('pp:sus',pfTxt(o.bars));continue;}
        if(/^\d+$/.test(k)){const t=+k;if(t<1||t>ny){msgs.push({ln:o.ln,t:'err',k:'pf_span',p:[k,ny]});continue;}
          if(o.bars)set(t===1||t===ny?'pp:Travée de rive':'pp:Travée interm. (M+)',pfTxt(o.bars,I.b_pp,false,msgs,o.ln));if(o.etr.length)msgs.push({ln:o.ln,t:'warn',k:'pf_etr_span'});continue;}
        const s=LET.indexOf(k);if(s<0||s>ny){msgs.push({ln:o.ln,t:'err',k:'pf_sup',p:[k,LET[ny]]});continue;}
        if(s===0||s===ny){if(o.bars)msgs.push({ln:o.ln,t:'info',k:'pf_endsup'});if(o.etr.length)set('pp:V:A',etr(o.etr[0],o.ln));continue;}
        if(o.bars)set('pp:Appui B (nu)',pfTxt(o.bars,I.b_pp,true,msgs,o.ln));
        if(o.etr.length===1){const v=etr(o.etr[0],o.ln);set('pp:V:B gauche',v);set('pp:V:B droite',v);}
        if(o.etr.length>=2){set('pp:V:B gauche',etr(o.etr[0],o.ln));set('pp:V:B droite',etr(o.etr[1],o.ln));}}}
    if(m.ty==='L'){const sp=pfSec(nx);if(m.etr){const v=etr(m.etr,m.ln);set('ps:V:A',v);set('ps:V:B gauche',v);set('ps:V:B droite, C',v);}
      if(m.top){const t=pfTxt(m.top);if(t.replace(/\s/g,'')!=='2Φ12')msgs.push({ln:m.ln,t:'info',k:'pf_montage_ps'});}
      if(m.bot){const u=pfTxt(m.bot,I.b_sec,false,msgs,m.ln);set('ps:1',u);set('ps:'+sp,u);}
      for(const o of m.orig){const k=o.key;
        if(k==='SUS'){msgs.push({ln:o.ln,t:'warn',k:'pf_sus_ps'});continue;}
        if(/^\d+$/.test(k)){const t=+k;if(t<1||t>nx){msgs.push({ln:o.ln,t:'err',k:'pf_span',p:[k,nx]});continue;}
          if(o.bars)set(t===1||t===nx?'ps:1':'ps:'+sp,pfTxt(o.bars,I.b_sec,false,msgs,o.ln));if(o.etr.length)msgs.push({ln:o.ln,t:'warn',k:'pf_etr_span'});continue;}
        const s=LET.indexOf(k);if(s<0||s>nx){msgs.push({ln:o.ln,t:'err',k:'pf_sup',p:[k,LET[nx]]});continue;}
        const key=s===0||s===nx?'ps:A':(s===1||s===nx-1)?'ps:B':(nx>=4?'ps:C':'ps:B');
        if(o.bars)set(key,pfTxt(o.bars,I.b_sec,true,msgs,o.ln));
        if(o.etr.length){if(key==='ps:A')set('ps:V:A',etr(o.etr[0],o.ln));else if(key==='ps:C')set('ps:V:B droite, C',etr(o.etr[0],o.ln));
          else{set('ps:V:B gauche',etr(o.etr[0],o.ln));set('ps:V:B droite, C',etr(o.etr[o.etr.length>1?1:0],o.ln));}}}}
    if(m.ty==='KZ'){if(m.tot){const t=pfTxt(m.tot);set('pot:L',t);}if(m.etr){set('pot:T',`Φ${m.etr.d}@${m.etr.s2||m.etr.s1}`);if(m.etr.s2)msgs.push({ln:m.ln,t:'info',k:'pf_kz_s2'});}}
    if(m.ty==='LB'){const names=sectionsPl(nb,0).map(x=>x[0]);
      for(const o of m.orig){let k=o.key;if(/^\d+$/.test(k)&&+k>=2&&+k<nb)k=names.includes('2,3')?'2,3':'2';else if(/^\d+$/.test(k)&&(+k===nb||+k===1))k='1';else if(/^[A-H]$/.test(k)){const s=LET.indexOf(k);k=s===0||s===nb?'A':(s===1||s===nb-1)?'B':(nb>3?'C':'B');}
        if(!names.includes(k)){if(!o.auto)msgs.push({ln:o.ln,t:'err',k:'pf_slabkey',p:[o.key]});continue;}
        const[r,c]=o.slab,band=o.band?(/rive|edge|边/i.test(o.band)?'rive':'centrale'):null,v=e=>`Φ${e.d}@${e.s1}`;
        if(band)set(`dalle:${k}:${band}`,v(r));else{set(`dalle:${k}:rive`,v(r));set(`dalle:${k}:centrale`,v(c||r));}}}}
  return{I,pose,msgs};}
/*END PF*/
if(typeof module!=='undefined')module.exports={pfGen,pfParse,pfApply,pfBarres,pfSym};
