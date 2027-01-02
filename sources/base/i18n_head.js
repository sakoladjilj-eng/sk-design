/* ================= langues : français, anglais, chinois ================= */
let LANG='fr';
const MISS=new Set();
const LIx=()=>LANG==='en'?0:1;
let TSP=null;/* un mot qui change de sens selon le projet ouvert */
function t(s,...p){let r=s;if(LANG!=='fr'){const e=TSP&&TSP(s)||TR[s];if(e)r=e[LIx()];else MISS.add(s);}for(let i=0;i<p.length;i++)r=r.split('{'+i+'}').join(p[i]);return r;}
const phC=new Map(),TXS=new Set();window.__i18n={MISS,TXS};
function tx(s){if(s==null)return s;s=String(s);if(LANG==='fr')return s;TXS.add(s);const k=LANG+'|'+s;if(phC.has(k))return phC.get(k);let r=s;const j=LANG==='en'?1:2;for(const p of PHS){if(p[0] instanceof RegExp){p[0].lastIndex=0;r=r.replace(p[0],p[j]);}else if(r.includes(p[0]))r=r.split(p[0]).join(p[j]);}phC.set(k,r);return r;}

const dc=s=>LANG==='fr'?s:String(s).replace(/(\d),(\d)/g,'$1.$2');
