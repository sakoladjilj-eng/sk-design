#!/usr/bin/env python3
"""Pose les règles 16G101-1 dans SK DESIGN (partie en cours, dossier nouveau/).

    python3 appliquer.py entree.html [sortie.html]     le fichier assemblé
    python3 appliquer.py --sources dossier             les modules .js d'origine, sur place

Chaque retouche remplace un texte exact, qui doit se trouver une seule fois. Si un texte
manque ou se répète, rien n'est écrit et la retouche fautive est nommée : le code a changé
à cet endroit, il faut alors la reprendre à la main. Une retouche déjà faite est ignorée.
"""
import base64, glob, os, re, sys
ICI = os.path.dirname(os.path.abspath(__file__))
REPERE = "/* ---------- démarrage ---------- */"
R = []                      # (nom, ancien, nouveau, nombre de fois)
def r(nom, ancien, nouveau, n=1): R.append((nom, ancien, nouveau, n))

# ---------------------------------------------------------------- 1. lecture des écritures 平法
r("symboles ⏀ ⏁ ⏂ acceptés à la lecture",
  "function pfSym(v){return String(v||'').replace(/%%13[0-4]/g,'Φ').replace(/[φϕØø]/g,'Φ')",
  "function pfSym(v){return String(v||'').replace(/[\\u2212\\u2013]/g,'-').replace(/%%13[0-4]/g,'Φ').replace(/[φϕØø\\u23C0-\\u23C2]/g,'Φ')")
r("aides de lecture : niveau, gousset, barres arrêtées en travée, B: et T: d'une dalle",
  "function pfParse(text){const M=[],msgs=[];let cur=null;",
  r"""/* écritures de 16G101-1 lues puis mises de côté, avec un message : niveau (-0.100), gousset Y500×250, barres du bas arrêtées en travée 2(-2)/4 */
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
function pfParse(text){const M=[],msgs=[];let cur=null;""")
r("en-têtes JZL, XL, WB et XB",
  "const h=/^(KL|WKL|KZ|LB|L|Z)\\s*(\\d+)",
  "const h=/^(WKL|KL|JZL|XL|KZ|LB|WB|XB|L|Z)\\s*(\\d+)")
r("en-têtes : éléments hors du Modèle 1",
  "const ty=h[1].toUpperCase().replace('WKL','KL').replace(/^Z$/,'KZ'),rest=h[4]||'';cur={ty,",
  "const ty0=h[1].toUpperCase();if(/^(JZL|XL|XB)$/.test(ty0)){cur={ty:'X',nom:ty0+h[2],ln,orig:[],raw:line};msgs.push({ln,t:'info',k:'pf_autre',p:[ty0+h[2]]});return;}if(ty0==='WB')msgs.push({ln,t:'info',k:'pf_wb'});\n      const ty=ty0.replace('WKL','KL').replace(/^Z$/,'KZ').replace('WB','LB'),rest=pfNet(h[4]||'',ln,msgs);cur={ty,")
r("dalle : B: et T: sur la ligne LB",
  "const et=pfLitEtr(r);if(et.length){cur.etr=et[0];r=r.replace(RE_ETR,' ');}\n",
  "if(ty==='LB'){if(!hs)msgs.push({ln,t:'warn',k:'pf_h'});pfLB(r,ln,msgs,cur);return;}\n      const et=pfLitEtr(r);if(et.length){cur.etr=et[0];r=r.replace(RE_ETR,' ');}\n")
r("dalle : ancien message retiré",
  "r=r.trim();if(r){if(ty==='LB'){msgs.push({ln,t:'warn',k:'pf_lb_ignored',p:[r]});}\n        else{const[a,b]=r.split(';')",
  "r=r.trim();if(r){{const[a,b]=r.split(';')")
r("dalle : épaisseur, message placé plus haut",
  "if(ty!=='LB'&&!dm)msgs.push({ln,t:'err',k:'pf_dims'});if(ty==='LB'&&!hs)msgs.push({ln,t:'warn',k:'pf_h'});return;}",
  "if(!dm)msgs.push({ln,t:'err',k:'pf_dims'});return;}\n    if(cur&&cur.ty==='LB'&&/^(B\\s*&\\s*T|B|T)\\s*:.*[XY]\\s*Φ/.test(line)){pfLB(line,ln,msgs,cur);return;}")
r("lignes d'un élément mis de côté",
  "if(o&&cur){let v=o[3];const et=pfLitEtr(v);",
  "if(cur&&cur.ty==='X')return;\n    if(o&&cur){let v=o[3]=pfNet(o[3],ln,msgs);const et=pfLitEtr(v);")
r("dalle : sections absentes du projet",
  "if(!names.includes(k)){msgs.push({ln:o.ln,t:'err',k:'pf_slabkey',p:[o.key]});continue;}",
  "if(!names.includes(k)){if(!o.auto)msgs.push({ln:o.ln,t:'err',k:'pf_slabkey',p:[o.key]});continue;}")

# ---------------------------------------------------------------- 2. Modèle 1 : barres posées
r("armatures de peau et épingles, fonctions communes",
  "function ferraillage(R,pose){const D=R.D,",
  r"""/* armatures de peau (腰筋) dès que hw ≥ 450 : [barres par face, diamètre] ; épingles Φ6 si b ≤ 350, Φ8 au-delà, à deux fois l'espacement courant des étriers, une rangée sur deux décalée (16G101-1 p. 29 et 90 ; GB 50010 §9.2.13) */
function peau1(D,b,h){const hw=h-40-D.h_dalle;return hw>=450?[Math.ceil(hw/200)-1,12]:null;}
const ep1=(b,s)=>({d:b<=350?6:8,s});
function epi1(txt,b,y0,y1,q,fn){const z=lireZ(txt);if(!z)return;const e=ep1(b,2*(z.s2||z.s1)),c=1.9*e.d+Math.max(10*e.d,75);for(let v=y0+50+(q%2?0:e.s/2);v<=y1-50+1e-6;v+=e.s)fn(v,c,e);}
function ferraillage(R,pose){const D=R.D,""")
r("KL1 : épingles des armatures de peau",
  "    if(hp-hd-40>=450){const nf=Math.ceil((hp-40-hd)/200)-1;for(let q=1;q<=nf;q++){const z=-hd-(hp-40-hd)*q/(nf+1);for(const o of[-bp/2+30,bp/2-30])bar([[x+o,-cp/2+40,z],[x+o,Y+cp/2-40,z]],12,'peau',`G${2*nf}Φ12 · armatures de peau`,el,'pp:peau');}}",
  "    if(peau1(D,bp,hp)){const nf=peau1(D,bp,hp)[0],e=bp/2-D.cB;for(let q=1;q<=nf;q++){const z=-hd-(hp-40-hd)*q/(nf+1);for(const o of[-bp/2+30,bp/2-30])bar([[x+o,-cp/2+40,z],[x+o,Y+cp/2-40,z]],12,'peau',`G${2*nf}Φ12 · armatures de peau`,el,'pp:peau');\n      for(let t=0;t<ny;t++)epi1(pose[t===0||t===ny-1?'pp:V:A':'pp:V:B droite'],bp,m1Y(D,t)+cp/2,m1Y(D,t+1)-cp/2,q,(v,c,p)=>bar([[x-e,v,z-c],[x-e,v,z],[x+e,v,z],[x+e,v,z-c]],p.d,'epg',`Φ${p.d}@${p.s} · épingles des armatures de peau`,el,'pp:peau'));}}")
r("L1 : armatures de peau quand hw ≥ 450",
  "    for(let t=0;t<nx;t++){const x0=m1X(D,t)+bp/2+50,",
  "    if(peau1(D,bs,hs)){const nf=peau1(D,bs,hs)[0],e=bs/2-D.cB;for(let q=1;q<=nf;q++){const z=-hd-(hs-40-hd)*q/(nf+1);for(const o of[-bs/2+30,bs/2-30])bar([[-bp/2+30,y+o,z],[X+bp/2-30,y+o,z]],12,'peau',`G${2*nf}Φ12 · armatures de peau`,el,'ps:peau');\n      for(let t=0;t<nx;t++)epi1(pose[t===0||t===nx-1?'ps:V:A':'ps:V:B droite, C'],bs,m1X(D,t)+bp/2,m1X(D,t+1)-bp/2,q,(v,c,p)=>bar([[v,y-e,z-c],[v,y-e,z],[v,y+e,z],[v,y+e,z-c]],p.d,'epg',`Φ${p.d}@${p.s} · épingles des armatures de peau`,el,'ps:peau'));}}\n    for(let t=0;t<nx;t++){const x0=m1X(D,t)+bp/2+50,")
r("dalle : barres du haut en rive menées au bord de la poutre, retour 15d",
  "y=m1S(D,j),ya=j===0?20:y-bs/2-ch,yb=j===nb?m1S(D,nb)-20:y+bs/2+ch;\n      for(let x=xa;x<=xb;x+=p.s)bar([[x,ya,z-hd+40],[x,ya,z],[x,yb,z],[x,yb,z-hd+40]],",
  "y=m1S(D,j),ya=j===0?-bs/2+25:y-bs/2-ch,yb=j===nb?m1S(D,nb)+bs/2-25:y+bs/2+ch,ra=j===0?15*p.d:hd-40,rb=j===nb?15*p.d:hd-40;/* rive : jusqu'au bord opposé, puis 15d (16G101-1 p. 40 et 43) */\n      for(let x=xa;x<=xb;x+=p.s)bar([[x,ya,z-ra],[x,ya,z],[x,yb,z],[x,yb,z-rb]],")
r("nomenclature : rang des épingles", "peau:4,sus:5,pot:0,etr:9};", "peau:4,sus:5,pot:0,etr:9,epg:10};")
r("texte 平法 de la L1 : armatures de peau",
  "${pfEtr(P('ps:V:A'),2,'ps:V:A',R)} ${P('ps:mont')||'2Φ12'}`);",
  "${pfEtr(P('ps:V:A'),2,'ps:V:A',R)} ${P('ps:mont')||'2Φ12'}${g((peau1(D,D.b_sec,D.h_sec)||[0])[0])}`);")
r("couleurs : épingles", "drep:'#8d99a6',etr:'#d5dae0'};", "drep:'#8d99a6',etr:'#d5dae0',epg:'#c3cbd3'};")
r("couleurs des plans : épingles", "drep:'#5d6975',etr:'#5d6975'};", "drep:'#5d6975',etr:'#5d6975',epg:'#5d6975'};")
r("légende : épingles", "drep:'Dalle : répartition',etr:'Étriers et cadres'};", "drep:'Dalle : répartition',etr:'Étriers et cadres',epg:'Épingles'};")
r("légende 3D : épingles", "['Étriers et cadres',['etr']]", "['Étriers et cadres',['etr','epg']]")
r("rôle : épingles", "pot:'barres longitudinales',etr:'étriers / cadres'};\n/* croquis", "pot:'barres longitudinales',etr:'étriers / cadres',epg:'épingles'};\n/* croquis")
r("coupe : armatures de peau de la L1 aussi", "peau:pp&&h-D.h_dalle-40>=450?", "peau:h-D.h_dalle-40>=450?")
r("rôle des armatures de peau, L1 aussi", "else if(k==='pp:peau')L.push(", "else if(k==='pp:peau'||k==='ps:peau')L.push(")
r("plan des poutres : armatures de peau de la L1",
  "[P('ps:mont')||'2Φ12','ps:mont']],xm=", "[P('ps:mont')||'2Φ12','ps:mont'],...(peau1(D,D.b_sec,D.h_sec)?[[`G${2*peau1(D,D.b_sec,D.h_sec)[0]}Φ12`,'ps:peau']]:[])],xm=")

# ---------------------------------------------------------------- 3. Modèle 2 : armatures de peau, crochets
r("rôle : armatures de peau du Modèle 2", "cad:'cadres',epg:'épingles'};", "cad:'cadres',epg:'épingles',peau:'armatures de peau'};")
r("nomenclature du Modèle 2 : armatures de peau",
  "add('mont',d,[e[1],e[0]+Lm+e[0]+nl*ll,e[1]],2);}\n", "add('mont',d,[e[1],e[0]+Lm+e[0]+nl*ll,e[1]],2);}\n    nk16(D,fl,add);\n")
r("3D du Modèle 2 : armatures de peau",
  "add(P(0.05,lay(e,2),-0.035),P(X0[n]-0.05,lay(e,2),-0.035),12,COUL.mont);}\n",
  "add(P(0.05,lay(e,2),-0.035),P(X0[n]-0.05,lay(e,2),-0.035),12,COUL.mont);\n    s316(R2.D,fl,X0,P,add,g=>{LY='etr';g();LY='long';});}\n")
# lits des barres du bas : 16G101-1 p. 30 écrit toujours du haut vers le bas, « 6⏀25 2/4 » = 2 au lit haut, 4 au lit bas
r("deux lits en bas, Modèle 1 : écrits du haut vers le bas",
  "const L=lits(txt,b,haut);if(!L.length)return'';", "const L=lits(txt,b,haut);if(!L.length)return'';if(haut===false)L.reverse();")
r("deux lits : lus du haut vers le bas, avec un message quand le logiciel les range autrement",
  "const pfTxt=(B,b,haut)=>{const g=B.layers.flat();if(b&&B.layers.length===2&&g.every(x=>x.d===g[0].d)){const n=g.reduce((a,x)=>a+x.n,0),L=lits(`${n}Φ${g[0].d}`,b,haut);\n  if(L.length===2&&L[0].length===B.layers[0].reduce((a,x)=>a+x.n,0))return`${n}Φ${g[0].d}`;}return g.map(x=>`${x.n}Φ${x.d}`).join(' + ');};",
  "const pfTxt=(B,b,haut,M,ln)=>{const T=haut===false?B.layers.slice().reverse():B.layers,g=T.flat(),s=g.map(x=>`${x.n}Φ${x.d}`).join(' + ');if(!b||T.length<2)return s;\n  const w=T.map(l=>l.reduce((a,x)=>a+x.n,0)),u=g.every(x=>x.d===g[0].d)?`${w[0]+w[1]}Φ${g[0].d}`:s;for(const c of[u,s]){const L=lits(c,b,haut);if(L.length===2&&L[0].length===w[0]&&L[1].length===w[1])return c;}\n  if(M)M.push({ln,t:'info',k:'pf_lits',p:[haut===false?`${w[1]}/${w[0]}`:w.join('/')]});return u;};")
for _b, _k in (("I.b_pp", "pp"), ("I.b_sec", "ps")):
    r(f"lecture des lits du bas ({_k})", f"pfTxt(o.bars,{_b},false)", f"pfTxt(o.bars,{_b},false,msgs,o.ln)")
    r(f"lecture des lits du haut ({_k})", f"pfTxt(o.bars,{_b},true)", f"pfTxt(o.bars,{_b},true,msgs,o.ln)")
r("barres du bas continues (KL)", "set('pp:Travée de rive',pfTxt(m.bot));set('pp:Travée interm. (M+)',pfTxt(m.bot));", "const u=pfTxt(m.bot,I.b_pp,false,msgs,m.ln);set('pp:Travée de rive',u);set('pp:Travée interm. (M+)',u);")
r("barres du bas continues (L)", "set('ps:1',pfTxt(m.bot));set('ps:'+sp,pfTxt(m.bot));", "const u=pfTxt(m.bot,I.b_sec,false,msgs,m.ln);set('ps:1',u);set('ps:'+sp,u);")
r("deux lits, Modèles 2, 4 et 5 : écrits du haut vers le bas",
  "const m2PfLits=p=>{p=String(p||'');", "const m2PfLits=(p,bas)=>{p=String(p||'');")
r("deux lits de diamètres différents : un lit de chaque côté de la barre /",
  "g.map(x=>`${x.n}Φ${x.d}`).join('+');return m?`${base} ${m[1]}/${m[2]}`:base;};",
  "g.map(x=>`${x.n}Φ${x.d}`).join('+');if(!m)return base;if(!same&&g.length===2&&g[0].n===+m[1]&&g[1].n===+m[2]){const u=g.map(x=>`${x.n}Φ${x.d}`);return(bas?u.reverse():u).join('/');}return bas?`${base} ${m[2]}/${m[1]}`:`${base} ${m[1]}/${m[2]}`;};")
r("barres du bas, plan du Modèle 2", "m2PfLits(tr.prop)", "m2PfLits(tr.prop,1)", 2)
for _x, _n in (("R.xl.inf.prop", 1), ("T1.inf.prop", 1), ("T2.inf.prop", 1), ("J.inf.prop", 3), ("K.inf.prop", 1)):
    r(f"barres du bas, plan ({_x})", f"m2PfLits({_x})", f"m2PfLits({_x},1)", _n)
r("légende du plan des poutres : ordre des lits", "4 barres au 1er lit, 2 au 2e ; « (2500|3250) »", "4 barres au lit du haut, 2 au-dessous ; « (2500|3250) »", 2)
r("légende du plan des poutres : ordre des lits (anglais)", "4 bars in the 1st layer, 2 in the 2nd; “(2500|3250)”", "4 bars in the upper layer, 2 below; “(2500|3250)”")
r("plan des poutres du Modèle 2 : la ligne G dans la légende",
  "« (2500|3250) » : longueurs du 1er lit depuis le nu, à gauche et à droite, quand l’épure demande plus que ln/3. Les files de même nom ont le même ferraillage.');",
  "« (2500|3250) » : longueurs du 1er lit depuis le nu, à gauche et à droite, quand l’épure demande plus que ln/3. Les files de même nom ont le même ferraillage.')+' '+t('« G4Φ10 » : armatures de peau, deux par face (16G101-1 p. 29).');")
r("plan des poutres du Modèle 2 : marge à gauche, hauteur de ligne",
  "S=R2.S,det=R2.det,m=46,X0=D.X[D.nx]", "S=R2.S,det=R2.det,m=kd==='kl'?68:46,pl=lt16(),X0=D.X[D.nx]")
r("plan 平法 du Modèle 2 : la couleur du texte passe devant la feuille de style",
  "fill=\"${c||K}\" ${hl}${rot?` transform", "fill=\"${c||K}\" style=\"fill:${c||K}\" ${hl}${rot?` transform")
r("plan des poutres du Modèle 2 : nom de la dalle à gauche, loin des annotations",
  "if(kd!=='lb'){o+=T(cx,cy+fs*0.4,L.nom", "if(kd!=='lb'){o+=T(x0+w*0.3,cy+fs*0.4,L.nom")
r("plan des poutres du Modèle 2 : annotation d'ensemble comme 16G101-1 p. 26-30, avec les barres G",
  "const cen=[`${el}(${n}) ${rep.b}×${rep.h}`,m2PfEtr(rep.tr[0]&&rep.tr[0].sh),'2Φ12'];",
  "const et0=m2PfEtr(rep.tr[0]&&rep.tr[0].sh),mi=mi16(D,rep.b,rep.h),cen=[`${el}(${n}) ${rep.b}×${rep.h}`,`${et0} 2Φ12`,...(mi?[tm16(mi)]:[])];")
r("plan des poutres du Modèle 2 : étriers propres à une travée", "if(e!==cen[1])", "if(e!==et0)", 2)
r("plan des poutres du Modèle 2 : lignes des files en x", "o+=T(xa,y-bwh-3-(cen.length-1-i)*(fs+1.5),tx0", "o+=T(xa,y-bwh-3-(cen.length-1-i)*pl,tx0")
r("plan des poutres du Modèle 2 : départ des files en y", "else{const x=X(D.X[fl.k]),ya=Y(fl.Ls[0]*0.15);", "else{const x=X(D.X[fl.k]),ya=Y(fl.Ls[0]*0.3);")
r("plan des poutres du Modèle 2 : lignes des files en y, à côté du texte des appuis", "o+=T(x-bwh-3-(cen.length-1-i)*(fs+1.5),ya,tx0", "o+=T(x-bwh-3-(cen.length-i)*pl,ya,tx0")
r("élévation d'une KL : armatures de peau",
  "T(ml+40,yb+18,'2Φ12',G0,9.5);", "T(ml+40,yb+18,['2Φ12',tm16(mi16(M2.R.D,fl.b,fl.h))].filter(Boolean).join(' · '),G0,9.5);")
CR = "crochets des étriers : retour max(10d ; 75), soit 75 pour Φ6"
r(CR, "2*11.9*st.d]", "2*cro16(st.d)]", 2)
r(CR+" (cadres du Modèle 2)", "2*11.9*dt]", "2*cro16(dt)]", 2)
r(CR+" (poutres de palier)", "2*11.9*T.sus.d]", "2*cro16(T.sus.d)]")
r(CR+" (poutres croisées)", "2*11.9*J.sus.d]", "2*cro16(J.sus.d)]")
r(CR+" (poutres de rive)", "2*11.9*K.sus.d]", "2*cro16(K.sus.d)]")
r(CR+" (bâtiment)", "cr=2*11.9*p;", "cr=2*cro16(p);")
r("vérifications du Modèle 2 : armatures de peau",
  "const mt=Math.max(...b.rows.filter(r=>!r.ap).map(r=>r.M));add(b.nom,()=>t('Travée en T de 1re catégorie')",
  "ck16(D,b,add);\n    const mt=Math.max(...b.rows.filter(r=>!r.ap).map(r=>r.M));add(b.nom,()=>t('Travée en T de 1re catégorie')")

# ---------------------------------------------------------------- 4. armatures de peau du Modèle 5 : épingles
r("poutres croisées : épingles", "push(J.id,ne,'cote',", "np16(push,J.id,ne,D.b,J.etr,ln,J.mid,D);push(J.id,ne,'cote',")
r("poutres de rive : épingles", "push(K.id,2,'cote',", "for(const z of T)np16(push,K.id,2,D.bk,K.etr,z.L*1000-c,K.mid,D);push(K.id,2,'cote',")
r("rôle : épingles du Modèle 5", "cote:'barres de côté',etr:'étriers',sus:", "cote:'barres de côté',epg:'épingles',etr:'étriers',sus:")

# ---------------------------------------------------------------- 5. symboles d'acier : police, documents, exports
r("police des symboles devant les autres",
  "function prefFont(){const a=prefCss(PREF.autre);if(PREF.font==='autre'&&a){const q=`\"${a}\"`;return[q+',\"Times New Roman\",serif',q+',\"Noto Sans SC\",sans-serif'];}const F=PFONTS.find(x=>x[0]===PREF.font)||PFONTS[0];return[F[2],F[3]];}",
  "function prefFont(){const a=prefCss(PREF.autre);if(PREF.font==='autre'&&a){const q=`\"${a}\"`;return pf16([q+',\"Times New Roman\",serif',q+',\"Noto Sans SC\",sans-serif']);}const F=PFONTS.find(x=>x[0]===PREF.font)||PFONTS[0];return pf16([F[2],F[3]]);}")
r("documents : symboles posés à la fin", "function ficheDoc(k,exp){if(", "function ficheDoc(k,exp){return dc16(k,fdoc16(k,exp));}\nfunction fdoc16(k,exp){if(")
r("dessins figés : police embarquée",
  "function fSvgFige(d,liste){const W=d.defaultView;(liste||[...d.querySelectorAll('svg')]).forEach(s=>{const r=s.getBoundingClientRect();if(!r.width||!r.height){s.remove();return;}",
  "function fSvgFige(d,liste){const W=d.defaultView;(liste||[...d.querySelectorAll('svg')]).forEach(s=>{const r=s.getBoundingClientRect();if(!r.width||!r.height){s.remove();return;}ps16(s);")
r("dessins figés : police embarquée (fin)",
  "L.forEach((e,i)=>{if(st[i]==null){e.remove();return;}e.setAttribute('style',st[i]);e.removeAttribute('class');});",
  "L.forEach((e,i)=>{if(st[i]==null){e.remove();return;}e.setAttribute('style',st[i]);e.removeAttribute('class');});sv16(s);")
r("PDF : police chargée avant le dessin", "async function fPDF1(k,say,lg,pdf,Z){const fr=await fCadre(k,lg);", "async function fPDF1(k,say,lg,pdf,Z){await fl16();const fr=await fCadre(k,lg);")
r("Word : symboles", "function fWPrep(d){const W=d.defaultView,root=d.querySelector('.fw');", "function fWPrep(d){const W=d.defaultView,root=d.querySelector('.fw');wd16(root);")
r("Word : police dans le fichier", "const doc=new X.Document({creator:'SK DESIGN',", "const doc=new X.Document({fonts:wf16(),creator:'SK DESIGN',")
r("PowerPoint : pas de police à embarquer, Φ partout",
  "r=s.replace(/<a:ea typeface=\"[^\"]*\"/g,`<a:ea typeface=\"${ea}\"`);", "r=s.replace(/<a:ea typeface=\"[^\"]*\"/g,`<a:ea typeface=\"${ea}\"`).replace(/[\\u23C0-\\u23C2]/g,'Φ');")
r("cartouche : nuances d'acier avec leur symbole", "[t('Béton · acier'),`${D.beton} · ${D.acier}`,.95]", "[t('Béton · acier'),cart16(D,m),1.45]")

# ---------------------------------------------------------------- 6. nomenclature : la nuance de chaque ligne
ROW = "<td><b>Φ${g.d}</b><small>${esc(t("
r("nomenclature du Modèle 1", ROW+"ROLEN[", "<td data-noac><b>${sn16(1,g)}${g.d}</b><small>${esc(t(ROLEN[")
r("nomenclature du Modèle 2", ROW+"M2ROLE[", "<td data-noac><b>${sn16(2,g)}${g.d}</b><small>${esc(t(M2ROLE[")
r("nomenclature du Modèle 3", ROW+"M3ROLE[", "<td data-noac><b>${sn16(3,g)}${g.d}</b><small>${esc(t(M3ROLE[")
r("nomenclature des Modèles 4 à 6", ROW+"XM.ROLE[", "<td data-noac><b>${sn16(XM.n,g)}${g.d}</b><small>${esc(t(XM.ROLE[")
r("élément des Modèles 4 à 6", "L.map(g=>[`<b>Φ${g.d}${g.s?`@${g.s}`:''}</b>`,esc(t(XM.ROLE[g.c]))", "L.map(g=>[`<b data-noac>${sn16(XM.n,g)}${g.d}${g.s?`@${g.s}`:''}</b>`,esc(t(XM.ROLE[g.c]))")
REC = "${lignes([['Φ'],[t('Longueur totale (m)'),1],[t('Masse (kg)'),1]],[...ds.map(d=>[`Φ${d}`,f(N.byD[d].Lt,0),f(N.byD[d].kg,0)]),[`<b>${t('Total')}</b>`,'',`<b>${f(N.tot,0)}</b>`]])}"
r("récapitulatif du Modèle 1 (page)", "<h3>${t('Récapitulatif par diamètre')}</h3>"+REC+"\n  <h3>${t('Béton par élément')}</h3>${lignes([[t('Élément')],['m³',1]],[[t('Dalle LB1')", "<h3>${t('Récapitulatif par diamètre')}</h3>${rc16(N,1)}\n  <h3>${t('Béton par élément')}</h3>${lignes([[t('Élément')],['m³',1]],[[t('Dalle LB1')")
r("récapitulatif du Modèle 1 (fiche)", "<h3>${esc(t('Récapitulatif par diamètre'))}</h3>"+REC, "<h3>${esc(t('Récapitulatif par diamètre'))}</h3>${rc16(N,1)}")
r("récapitulatif du Modèle 2", "return`<h3>${t('Récapitulatif par diamètre')}</h3>"+REC+"\n  <h3>${t('Masse par élément')}</h3>", "return`<h3>${t('Récapitulatif par diamètre')}</h3>${rc16(N,2)}\n  <h3>${t('Masse par élément')}</h3>")
r("récapitulatif des Modèles 3 à 6", "function m3Recap(N){const ds=Object.keys(N.byD).map(Number).sort((a,b)=>a-b);return`<h3>${t('Récapitulatif par diamètre')}</h3>"+REC+"`;}", "function m3Recap(N){return`<h3>${t('Récapitulatif par diamètre')}</h3>${rc16(N,modAct())}`;}")
# tableur : une colonne « Acier » après le diamètre
r("tableur du Modèle 1 : titres", "const H=[t('Élément'),t('Rep.'),'Φ (mm)',t('Rôle')", "const H=[t('Élément'),t('Rep.'),'Φ (mm)',t('Acier'),t('Rôle')")
r("tableur du Modèle 1 : lignes", "N.L.map(g=>[t(FAMN[g.f]),g.no,g.d,t(ROLEN[", "N.L.map(g=>[t(FAMN[g.f]),g.no,g.d,an16(1,g),t(ROLEN[")
r("tableur du Modèle 1 : total", "return[H,...L,['',t('Total'),'','','','','',num(N.tot,1),'']];}", "return[H,...L,['',t('Total'),'','','','','','',num(N.tot,1),'']];}")
r("tableur du Modèle 2 : titres", "function m2CSVRows(){const N=m2Nomenc(),num=(v,d)=>LANG==='fr'?v.toFixed(d).replace('.',','):v.toFixed(d);\n  const H=[t('Élément'),t('Nombre d’éléments'),t('Rep.'),'Φ (mm)',", "function m2CSVRows(){const N=m2Nomenc(),num=(v,d)=>LANG==='fr'?v.toFixed(d).replace('.',','):v.toFixed(d);\n  const H=[t('Élément'),t('Nombre d’éléments'),t('Rep.'),'Φ (mm)',t('Acier'),")
r("tableur du Modèle 2 : lignes", "g.ne,g.no,g.d,t(M2ROLE[", "g.ne,g.no,g.d,an16(2,g),t(M2ROLE[")
r("tableur du Modèle 3 : titres", "H=[t('Élément'),t('Nombre d’éléments'),t('Rep.'),'Φ (mm)',t('Rôle'),t('Forme et façonnage (mm)'),t('L (m)'),t('Nb par élément'),t('Nb total'),'kg'];\n  return[H,...N.L.map(g=>[g.el,g.ne,g.no,g.d,t(M3ROLE[", "H=[t('Élément'),t('Nombre d’éléments'),t('Rep.'),'Φ (mm)',t('Acier'),t('Rôle'),t('Forme et façonnage (mm)'),t('L (m)'),t('Nb par élément'),t('Nb total'),'kg'];\n  return[H,...N.L.map(g=>[g.el,g.ne,g.no,g.d,an16(3,g),t(M3ROLE[")
r("tableur des Modèles 4 à 6", "return[[t('Élément'),t('Nombre d’éléments'),t('Rep.'),'Φ (mm)',t('Rôle'),t('Forme et façonnage (mm)'),t('L (m)'),t('Nb par élément'),t('Nb total'),'kg'],...N.L.map(g=>[g.el,g.ne,g.no,g.d,t(XM.ROLE[", "return[[t('Élément'),t('Nombre d’éléments'),t('Rep.'),'Φ (mm)',t('Acier'),t('Rôle'),t('Forme et façonnage (mm)'),t('L (m)'),t('Nb par élément'),t('Nb total'),'kg'],...N.L.map(g=>[g.el,g.ne,g.no,g.d,an16(XM.n,g),t(XM.ROLE[")
r("tableurs des Modèles 2 à 6 : total", "['',t('Total'),'','','','','','','',num(N.tot,1)]];}", "['',t('Total'),'','','','','','','','',num(N.tot,1)]];}", 3)
# bâtiment : totaux par nuance et par diamètre
r("totaux d'une partie : nuance et diamètre",
  "D:Object.keys(N.byD).map(Number).sort((a,b)=>a-b).map(d=>[`Φ${d}`,typeof N.byD[d]==='number'?N.byD[d]:N.byD[d].kg])};};",
  "D:di16(N,m)};};")
r("plan de la dalle, Modèle 2 : barres de dalle", "if(mode==='pf'||mode==='pflb')return m2Pf(W,H,mode==='pflb'?'lb':'kl');", "if(mode==='pf')return m2Pf(W,H,'kl');if(mode==='pflb')return`<g data-ac=\"d\">${m2Pf(W,H,'lb')}</g>`;")
r("plan de ferraillage, Modèle 2 : barres de dalle", "o+=m2Dims(D,X,Y,X0,Y0,10,12);\n  return o;}", "o+=m2Dims(D,X,Y,X0,Y0,10,12);\n  return mode==='fer'?`<g data-ac=\"d\">${o}</g>`:o;}")
r("chapeaux de dalle, Modèle 2 : tableau", "f(a.M,2),`${a.prop}${m2Mk(a)} (${f(a.Apr,0)})`", "f(a.M,2),`<span data-ac=\"d\">${a.prop}</span>${m2Mk(a)} (${f(a.Apr,0)})`")
r("vue 3D d'une poutre, Modèle 2 : barres de peau dans les couleurs", "<b>2Φ12</b> ${esc(t('2Φ12 de montage, filantes'))}</span></li></ul>`;}", "<b>2Φ12</b> ${esc(t('de montage, filantes'))}</span></li>${lp16(fl)}</ul>`;}")
r("graphique des masses : le symbole est déjà celui de la nuance", "`<div><span>${esc(a)}</span><i><b style=\"width:", "`<div><span${/^[Φ\\u23C0-\\u23C2]/.test(a)?' data-noac':''}>${esc(a)}</span><i><b style=\"width:")
r("tableau des masses du bâtiment : idem", "D.map(([d,v])=>`<tr><td>${esc(d)}</td><td><svg", "D.map(([d,v])=>`<tr><td data-noac>${esc(d)}</td><td><svg")
r("bâtiment : chiffres gardés, nouvelle clé", "const m=p.mod||1,k=h11(JSON.stringify(mod11(donnees11(p),m)));if(p.fg", "const m=p.mod||1,k=h11('16'+JSON.stringify(mod11(donnees11(p),m)));if(p.fg")
r("bâtiment : poteaux d'une partie du Modèle 1 enlevés du total (famille « pot »)",
  "N.L.filter(x=>x.f==='po'||x.f==='kz').forEach(x=>{P['Φ'+x.d]=(P['Φ'+x.d]||0)+x.kg;});",
  "N.L.filter(x=>x.f==='pot'||x.f==='kz').forEach(x=>{const d=sn16(m,x)+x.d;P[d]=(P[d]||0)+x.kg;});")
r("bâtiment : poteaux et semelles, nuance", "put=(q,d,kg)=>{q.kg+=kg;q.D['Φ'+d]=(q.D['Φ'+d]||0)+kg;};", "put=(q,d,kg,y)=>{q.kg+=kg;q.D[y+d]=(q.D[y+d]||0)+kg;};")
r("bâtiment : barres des poteaux", "/1000*a.nb*m);if(!o.cad.p)return;", "/1000*a.nb*m,sy16('l',D));if(!o.cad.p)return;")
r("bâtiment : cadres des poteaux", "(c-2*cB+cr))/1000*ns*m);}));", "(c-2*cB+cr))/1000*ns*m,sy16('e',D));}));")
r("bâtiment : barres des semelles", "put(Q.sem,g.d,g.kg*m)", "put(Q.sem,g.d,g.kg*m,sy16(cn16(6,g),s.R.D))")
r("tableur du bâtiment : famille des poteaux du Modèle 1", "t((p.mod||1)===1?FAMN.po:M2FAM.kz)", "t((p.mod||1)===1?FAMN.pot:M2FAM.kz)")
r("tableur du bâtiment : total corrigé dans la colonne des kg", "c[c.length-1]=q(num(g.kg-po));", "c[(p.mod||1)===1?8:c.length-1]=q(num(g.kg-po));")

# ---------------------------------------------------------------- 7. règles du code dans les pages et dans les notes
r("Modèle 1, dalle et poutres : règles du code",
  "<button data-m1dv=\"${g}\">${t('Voir la déformée et les seuils')}</button></div>`,el.every(x=>x.ok)?'ok':'ko'):'');}",
  "<button data-m1dv=\"${g}\">${t('Voir la déformée et les seuils')}</button></div>`,el.every(x=>x.ok)?'ok':'ko'):'')\n  +lr16((E.length?6:5)+(ef?1:0),r116(g));}")
r("Modèle 1, poteaux : règles du code",
  "${fcT||`<p class=\"mut\">${t('Tapez d’abord les barres du poteau, par exemple 8Φ16.')}</p>`}`,qf<=1+1e-9?'ok':'ko');}",
  "${fcT||`<p class=\"mut\">${t('Tapez d’abord les barres du poteau, par exemple 8Φ16.')}</p>`}`,qf<=1+1e-9?'ok':'ko')\n  +lr16(7,r116('pot'));}")
r("Modèle 2, dalles : règles du code",
  "`${f(s.fser,1)} · ${f(s.wq,2)} mm`,m2ElsT(s)+`<div class=\"acts\"><button data-m2dv=\"dalle\">${t('Voir la déformée et les seuils')}</button></div>`,oe?'ok':'ko'):'');}",
  "`${f(s.fser,1)} · ${f(s.wq,2)} mm`,m2ElsT(s)+`<div class=\"acts\"><button data-m2dv=\"dalle\">${t('Voir la déformée et les seuils')}</button></div>`,oe?'ok':'ko'):'')\n  +lr16(7,r216('dalle'));}")
r("Modèle 2, poutres : règles du code",
  "<button data-m2dv=\"${esc(B.nom)}\">${t('Voir la déformée et les seuils')}</button></div>`,oe?'ok':'ko'):'');}",
  "<button data-m2dv=\"${esc(B.nom)}\">${t('Voir la déformée et les seuils')}</button></div>`,oe?'ok':'ko'):'')\n  +lr16(7,r216('poutres'));}")
r("Modèle 2, poteaux : règles du code",
  "`${f(q*100,0)} %`,ap6(r1,fc),q<=1+1e-9?'ok':'ko'):'');}", "`${f(q*100,0)} %`,ap6(r1,fc),q<=1+1e-9?'ok':'ko'):'')\n  +lr16(P.fw?6:5,r216('poteaux'));}")
r("note du Modèle 1 : règles du code",
  "return`<section class=\"fpart\"><h2 class=\"fh2\">${esc(t(NOMEL[g]))}</h2>${h}</section>`;}",
  "return`<section class=\"fpart\"><h2 class=\"fh2\">${esc(t(NOMEL[g]))}</h2>${h}<h3>${esc(t('Règles du code'))}</h3>${tb16(r116(g))}</section>`;}")
r("note du Modèle 2 : règles du code",
  "${sec(t('Bilan'),cut(m2Bilan()))}\n", "${sec(t('Bilan'),cut(m2Bilan()))}${sec(t('Règles du code'),rn16())}\n")
r("Modèle 3 : règles du code", "const m3Lig=tab=>tab==='travees'?m3LTr(m3Sl('travees')):tab==='appuis'?m3LAp(m3Sl('appuis')):m3LRe();", "const m3Lig=tab=>l316(tab==='travees'?m3LTr(m3Sl('travees')):tab==='appuis'?m3LAp(m3Sl('appuis')):m3LRe());")
r("Modèles 4 à 6 : règles du code (page)", "<div id=\"xcalc\"${bl}>${XM.calcul(id)}</div>", "<div id=\"xcalc\"${bl}>${lx16(XM.calcul(id),id)}</div>")
r("Modèles 4 à 6 : règles du code (mise à jour)", "if(c){c.innerHTML=XM.calcul(xFoc());cut6(c);}", "if(c){c.innerHTML=lx16(XM.calcul(xFoc()),xFoc());cut6(c);}")
r("note des Modèles 4 à 6 : règles du code", "+xPlat(XM.calcul(e.id)),i%2)).join('')", "+xPlat(lx16(XM.calcul(e.id),e.id)),i%2)).join('')")

# ---------------------------------------------------------------- 8. plans : légende des aciers, origine de la cote des chapeaux, lecture 平法
r("plan du Modèle 1 : légende et lecture 平法",
  "return`<div class=\"ih\"><div><h1>${t('Plan 平法 et nomenclature')}</h1><p class=\"sub\">${t('Le plan et la nomenclature sont tirés des barres posées : changez une armature dans une étape, ils suivent. Cliquez une annotation du plan pour ouvrir sa vérification.')}</p></div></div>\n",
  "return`<div class=\"ih\"><div><h1>${t('Plan 平法 et nomenclature')}</h1><p class=\"sub\">${t('Le plan et la nomenclature sont tirés des barres posées : changez une armature dans une étape, ils suivent. Cliquez une annotation du plan pour ouvrir sa vérification.')}</p></div></div>\n  ${legH16(D,1)}<p class=\"mut stx\" data-c6=\"1\">${ch16(D.b_sec/2)}</p>${lh16()}\n")
r("plan du Modèle 2 : légende", "chapeaux sur les appuis, prolongés de l/4 de chaque côté.')}</p></div></div>\n  <div class=\"m2bl\">", "chapeaux sur les appuis, prolongés de l/4 de chaque côté.')}</p></div></div>\n  ${legH16(M2.R.D,2)}${M2PFM===1?'':`<p class=\"mut stx\" data-c6=\"1\">${ch16(M2.R.D.b_y/2)}</p>`}\n  <div class=\"m2bl\">")
r("plan du Modèle 3 : légende", "avec toutes les barres et la longueur des chapeaux.'))+`\n  <div class=\"m2bl\">", "avec toutes les barres et la longueur des chapeaux.'))+`${legH16(M3.R.D,3)}\n  <div class=\"m2bl\">")
r("plan des Modèles 4 à 6 : légende", "XM.pfm?esc(XM.leg()):esc(t(XM.PLT)))+`<div class=\"m2bl\">", "XM.pfm?esc(XM.leg()):esc(t(XM.PLT)))+`${legH16(XM.R.D,XM.n)}<div class=\"m2bl\">")


def texte_module():
    police = base64.b64encode(open(os.path.join(ICI, "skacier.ttf"), "rb").read()).decode()
    return open(os.path.join(ICI, "regles.js"), encoding="utf8").read().replace("@POLICE@", police)


def poser(textes):
    """textes : {nom de fichier: contenu}. Rend les contenus changés ; lève une erreur sans rien écrire si un texte manque."""
    faits, fautes = 0, []
    for nom, ancien, nouveau, n in R:
        vu = sum(t.count(ancien) for t in textes.values())
        deja = sum(t.count(nouveau) for t in textes.values())
        if deja and vu - deja * nouveau.count(ancien) <= 0: continue
        if vu != n: fautes.append("%s : trouvé %d fois au lieu de %d" % (nom, vu, n)); continue
        for k in textes: textes[k] = textes[k].replace(ancien, nouveau)
        faits += 1
    if fautes: raise SystemExit("Rien n'est écrit. À reprendre à la main :\n - " + "\n - ".join(fautes))
    return faits


def main(a):
    if not a: raise SystemExit(__doc__)
    if a[0] == "--sources":
        d = a[1]; L = sorted(glob.glob(os.path.join(d, "**", "*.js"), recursive=True))
        textes = {p: open(p, encoding="utf8").read() for p in L}; avant = dict(textes)
        n = poser(textes)
        for p in L:
            if textes[p] != avant[p]: open(p, "w", encoding="utf8").write(textes[p])
        open(os.path.join(d, "regles16.js"), "w", encoding="utf8").write(texte_module())
        print("%d retouches posées dans %s ; regles16.js est à assembler juste avant « démarrage »." % (n, d)); return
    s = open(a[0], encoding="utf8").read()
    m0 = "/* ================= Règles 16G101-1 : symboles d'acier"
    if m0 in s: s = s[:s.index(m0)] + s[s.index(REPERE):]          # module déjà là : remplacé
    if s.count(REPERE) != 1: raise SystemExit("Repère « démarrage » introuvable : rien n'est écrit.")
    T = {"html": s}; n = poser(T); s = T["html"].replace(REPERE, texte_module() + "\n" + REPERE)
    open(a[1] if len(a) > 1 else a[0], "w", encoding="utf8").write(s)
    print("%d retouches posées, module ajouté." % n)


if __name__ == "__main__": main(sys.argv[1:])
