#!/bin/bash
# assemble Vérif-Plancher 2
cd "$(dirname "$0")"
V1=../base
cut(){ sed -n "/\/\*$2\*\//,/\/\*END $2\*\//p" $1; }
{ cat head4.html; cut engine.js ENGINE; cut engine2.js ENGINE2; cut opt.js OPT; cut pf.js PF; echo '{'; cat $V1/i18n_head.js $V1/i18n_dict.js i18n_v2.js pref.js tab2s.js m2engine.js tre.js v3.js draw.js cor.js fiche.js flow.js seuil.js eff.js ori.js epu.js chg.js xchk.js col.js pln.js bilan.js pb.js exo.js home.js rb.js qr.js partage.js projets.js dossier.js fiches.js fexp.js m2v3.js m2elem.js m2tools.js m2ui.js m2pose.js m2nom.js m2pf.js m1simple.js m2simple.js treui.js m3.js m3ui.js m3simple.js m3prod.js mk.js mk2.js m4.js m4ui.js m5.js m5ui.js m6.js m6ui.js ec.js ec7.js ec7ui.js ecx.js ec12.js ec11.js ec10.js tour.js bat3d.js batui.js batnew.js batdoc.js mieux.js maq.js ifc.js glb.js dxf.js carnet.js usage.js iso.js hero.js pres.js pres3.js garde.js present.js dis.js pourquoi.js voix.js classe.js illus.js pptx.js instal.js visite.js simple.js; sed '/^\/\* ---------- démarrage ---------- \*\/$/,$d' app2.js; cat regles16.js det16.js preuve.js forme.js voile.js murs.js lat7.js deux.js calque.js avant.js fond.js fondui.js vue20.js ecz.js; sed -n '/^\/\* ---------- démarrage ---------- \*\/$/,$p' app2.js; echo '}'; echo '</script>'; echo '</body></html>'; } > index.html
mkdir -p ../sortie
sed -e 's#https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js#node_modules/three/build/three.min.js#' -e 's#https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js#node_modules/three/examples/js/controls/OrbitControls.js#' index.html > ../sortie/essai.html
node -e "const s=require('fs').readFileSync('index.html','utf8');const m=s.split('<script>').pop().split('</script>')[0];new Function(m);console.log('syntax ok',s.length)"
