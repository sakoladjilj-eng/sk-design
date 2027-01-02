# Sources de SK DESIGN

`nouveau/index.html` est assemblé à partir de ces fichiers. Il ne se modifie pas à la main.

| Dossier | Contenu |
|---|---|
| `v5/` | les modules (`*.js`), la page et les styles (`head4.html`), l'assemblage (`build2.sh`) |
| `base/` | le premier dictionnaire de traduction |
| `outils/` | fichier autonome (`mkstand.py`), version en ligne et installation (`mkhost.py`) |

## Assembler

1. Une seule fois, dans `sources/` : `npm install three@0.128.0 html2canvas@1.4.1 jspdf@4.2.1 docx@9.16.2 pptxgenjs@4.0.1 pdfjs-dist@3.11.174`
2. `bash v5/build2.sh` : écrit `v5/index.html` et contrôle la syntaxe. L'ordre des modules est dans ce fichier.
3. `python3 outils/mkstand.py sortie/autonome.html "sk7:"` : ajoute les bibliothèques. « sk7: » sépare les projets de ceux de l'ancienne version : ne pas le changer.
4. `python3 outils/mkhost.py sortie/autonome.html ../nouveau` : écrit `index.html` et `sw.js`, avec le numéro de version calculé tout seul.

## Où trouver quoi

- Modèle 1 : `engine.js`, `engine2.js`, `m1simple.js`, `flow.js`, `draw.js`. Modèle 2 : `m2*.js`. Modèle 3 : `m3*.js`. Escalier, caissons, semelle : `m4*.js`, `m5*.js`, `m6*.js`, cadre commun `mk.js`, `mk2.js`.
- Eurocode : `ec*.js` et `recul10.js`, `tre10.js` et `spe7.js` (projets simples, poteaux reculés ; trémies, charges locales et portées différentes des deux planchers), `lat7.js` (vent et séisme), `batE.js` (calcul du bâtiment entier), `murE.js` (murs, plans irréguliers, étages en retrait : analyse modale et semelles filantes), `ducE.js` (séisme fort, classe DCM), `batEui.js`, `murEui.js` et `ducEui.js` (pages, notes et création), `forme10.js` (forme du plancher), `detE.js` (détails cotés, avec les outils de dessin de `det16.js`). Rien n'est partagé avec les calculs chinois.
- Bâtiment entier : `tour.js`, `bat*.js`. Vue d'ensemble, usage par niveau (`b.T.ord`) et règles d'ensemble : `vue20.js`.
- Règles 16G101-1 : `regles16.js`, dessins cotés `det16.js`. Les 120 retouches de `outils/regles-16g101/` sont déjà dans ces modules : ne pas relancer `appliquer.py`.
- Seconde méthode et exemples publiés : `preuve.js`.
- 3D vivante du bâtiment : `seisme.js` (le sol bouge, une masse et une raideur par niveau), `chute.js` (poteau enlevé, JGJ 3 §3.12 ou EN 1991-1-7 annexe A), `ar.js` (réalité augmentée : WebXR sur Android, USDZ sur iPhone).
- Plancher sans poutres : `pd15.js` (calcul GB 50010), `pd16.js` (calcul EN 1992-1-1), `pdui.js` (pages, plans, barres, 3D).
- Plancher sans poutres dans un bâtiment : `batplat.js` (étage, bandes et têtes de poteau avec le vent et le séisme, murs ajoutés, dimensionnement).
- Poutre précontrainte : `pc17.js` (calcul GB 50010, parties communes aux deux normes), `pc18.js` (calcul EN 1992-1-1), `pcui.js` (pages, plans, barres, 3D).
- Structure libre (modèles 19 et 20) : `lib19.js` (méthode des déplacements, sans éléments finis, puis sections et barres en GB 50010), `lib20.js` (sections et barres en EN 1992-1-1), `libui.js` (planche à dessiner, pages, plans, 3D), `libdis.js` (la structure décrite par une phrase, sections choisies toutes seules, « Pourquoi ces barres ? »).
- Le bâtiment fini et la phrase qui le change : `batdit.js` (lit la phrase en français, anglais ou chinois, puis change le bâtiment et le recalcule), `batdock.js` (la barre sous la 3D, la réponse en chiffres, annuler, « Corriger tout seul », les questions), `batreel.js` (façades, heure, nuit, ouverture jusqu'aux barres du calcul).
- Hauteur de chaque étage : `hauteur.js` (`b.T.hs`, en mètres du bas vers le haut, 0 = hauteur courante ; coupe à régler, un escalier par hauteur, chaque plancher recalculé avec la hauteur de son étage).
- « Sur la table » : `table42.js` (maquettes, plans en relief, efforts et déformée, élément seul, bâtiment fini, poutre sortie à 1/10 ; `T42PRET` à 0 dans `pln.js` cache tout) et `pose42.js` (« Poser devant moi » : WebXR sur Android, fichier USDZ fabriqué sur place pour iPhone, code QR sur ordinateur). `ar.js` garde la version du séisme et du poteau enlevé.
- Trois planchers, une décision : `trio.js` (calcule le bâtiment ouvert avec trois planchers, compare acier, béton, CO₂ et épaisseur, refait le calcul de 5 à 9 m, pose les trois maquettes sur la table, et écrit la page « Le choix du plancher » dans la note, « Présenter » et le PowerPoint). Le bâtiment revient toujours comme il était.
- Lire un plan : `lecture.js` (image en noir et blanc, traits, poteaux, chiffres et sections, puis `plSens` : échelle, axes, portées, poutres, consoles), `lecpoids.js` (poids du petit réseau qui lit 28 signes, entraîné hors du logiciel), `redres.js` (homographies, redressement automatique d’une photo), `calque.js` (fenêtre « Lire un plan » : page « Ce que j’ai lu », échelle, axes, plancher). Rien ne sort de l’appareil.
- Contrôler les barres sur une photo : `barres.js` (trouve les barres dans la nappe remise à plat), `photo.js` (cadre de 4 croisements, mesures, tolérance GB 50204-2015 tableau 5.5.3 ou cahier des charges en Eurocode, fiche PDF et Word, clé de document `pho`).
- Charge des poteaux du Modèle 2 : `M2RE` à 1 dans `m2engine.js`, les poteaux reçoivent les vraies réactions des poutres (version 45).
- Halle en acier (modèles 21 et 22) : `ac20.js` (profilés, ferme, efforts, nœuds, quantités, communs aux deux normes), `ac21.js` (GB 50017, GB 50009), `ac22.js` (EN 1993-1-1, EN 1993-1-8, EN 1991), `acui.js` (données, pages de calcul, plans, liste des profilés), `ac3d.js` (3D et définition des deux modèles), `actab.js` (« Sur la table »), `acex.js` (AutoCAD, Revit, CSV, 3D), `acplus.js` (phrase dictée, deux normes côte à côte, avant et après, contre-calcul de la ferme par les sections, mots chinois de l'acier). Les neiges et vents par ville (`ACNE`) sont à vérifier dans GB 50009, annexe E.
- Calcul à l'envers « Combien ça peut porter ? » : `qmax.js`.
- Traductions : `i18n_v2.js`, et la fin des modules récents.
