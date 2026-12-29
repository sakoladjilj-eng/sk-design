# Règles de dessin 平法 : poutres et dalles (16G101-1, pages 29 à 44)

Référence pour améliorer les plans de ferraillage de SK DESIGN, puis la partie bâtiment. Autres éléments : voir [README.md](README.md).

- **Source** : atlas chinois 16G101-1, édition anglaise, pages 29 à 44, d'après des photos. Règles reformulées, avec la page entre crochets.
- **Édition** : SK DESIGN cite 22G101-1, l'édition suivante. Avant de coder une règle, la comparer à 22G101-1.
- **Détails types** des poutres (longueurs, ancrages, étriers) : [16G101-1-poutres-details.md](16G101-1-poutres-details.md).

Symboles : `Φ` = acier lisse HPB300, `⏀` = acier HRB400. Longueurs en mm, niveaux en m.
`d` diamètre, `la` ancrage, `lab` ancrage de base, `ll` recouvrement, indice `E` = parasismique, `ln` portée libre.

---

## 1. Poutres : annotation centralisée (集中标注), fin du §4.2.3

### Barres de côté et de torsion [p. 29]

| Écriture | Sens |
|---|---|
| `G4Φ12` | 4 barres de côté constructives au total, 2 par face |
| `N6⏀22` | 6 barres de torsion au total, 3 par face |

- Les barres `N` respectent aussi l'espacement des barres de côté. S'il y a des `N`, on ne met pas de `G` en plus.
- `G` : recouvrement et ancrage de 15d.
- `N` : recouvrement `ll` ou `llE`, ancrage `la` ou `laE`, même mode d'ancrage que les barres inférieures.

### Différence de niveau du dessus de la poutre [p. 29]

- Facultative, entre parenthèses, en mètres. Rien si la différence est nulle.
- Mesurée depuis le niveau du plancher structurel (ou de la mezzanine). Positive si la poutre est plus haute, négative si elle est plus basse.
- `(-0.050)` : dessus de poutre 0,05 m sous le plancher.

## 2. Poutres : annotation en place (原位标注), §4.2.4

### Barres supérieures sur appui, barres continues comprises [p. 29-30]

| Écriture | Sens |
|---|---|
| `6⏀25 4/2` | 2 lits, du haut vers le bas : 4 puis 2 |
| `2⏀25+2⏀22` | 2 diamètres dans un même lit, barres d'angle écrites en premier |

- Appui intermédiaire : si les barres diffèrent à gauche et à droite, noter les deux côtés ; si elles sont égales, un seul côté suffit.
- Travée courte entre deux longues (figure 4.2.4-1) : les barres supérieures sont notées au milieu de la travée courte ; elles la traversent entièrement.
- Conception : garder le même diamètre des deux côtés d'un appui (le nombre peut changer) pour que les barres traversent.
- Poutre de toiture sur poteau de rive ou d'angle : préférer un seul lit supérieur, pour faciliter le bétonnage.

### Barres inférieures [p. 30]

| Écriture | Sens |
|---|---|
| `6⏀25 2/4` | lit haut 2, lit bas 4, toutes ancrées dans l'appui |
| `6⏀25 2(-2)/4` | les 2 du lit haut s'arrêtent en travée, les 4 du bas vont à l'appui |
| `2⏀25+3⏀22(-3)/5⏀25` | lit haut 2⏀25 + 3⏀22, dont les 3⏀22 arrêtées en travée ; lit bas 5⏀25 à l'appui |

- Si l'annotation centralisée donne déjà les barres continues du haut et du bas, ne pas les répéter en place.

### Goussets [p. 30-31]

| Écriture | Sens |
|---|---|
| `300×700 Y500×250` | gousset vertical |
| `300×700 PY500×250` | gousset horizontal |
| `(Y4⏀25)` sous l'appui | barres inclinées du bas, gousset vertical |
| `(Y2⏀25/2⏀25)` au-dessus de l'appui | barres inclinées haut / bas, gousset horizontal |

- Le détail type du gousset vertical suppose que le gousset compte dans le calcul. Sinon, le concepteur précise le détail.

### Valeur différente dans une travée [p. 30]

- Section, étriers, barres continues ou de montage, `G` / `N`, niveau : si la valeur centralisée ne convient pas à une travée ou à un porte-à-faux, écrire la bonne valeur en place. **La valeur en place l'emporte.**
- Travée sans gousset alors que l'annotation centralisée en a un : écrire `b×h` en place.

### Étriers ajoutés et barres de suspension (附加箍筋, 吊筋) [p. 31]

- Dessinés directement sur la poutre principale, au droit de la poutre secondaire, avec la quantité totale : `8Φ8(2)` (8 étriers à 2 brins), `2⏀18` (suspension).
- Si la plupart sont identiques, une note générale sur le plan suffit ; seuls les cas différents sont notés en place.

## 3. Poutres plates KBL et nœuds KBH, §4.2.5 et 4.2.6 [p. 31-32]

- `KBL` : mêmes règles que les poutres de portique. `10⏀25(4)` : 4 des 10 barres passent hors du poteau, réparties des deux côtés.
- `KBH1 Φ10, F X&Y 2×7⏀14(4)` : nœud intérieur ; épingles verticales Φ10 hors poteau ; barres ajoutées (`F`) en X et en Y, 2 lits de 7⏀14, dont 4 par lit hors du poteau, 2 de chaque côté.
- `KBH2 Φ10, 4Φ10, F X 2×7⏀14(4)` : nœud de rive ; en plus, 4 étriers en U Φ10, 2 de chaque côté du poteau.
- Épingles verticales à tous les croisements des barres, hors du poteau.

## 4. Poutres croisées JZL (井字梁), §4.2.7 et 4.2.8 [p. 32-34]

- Trait : poutres croisées en trait interrompu épais simple, poutres d'appui en trait interrompu fin double. Trait plein si le dessus est plus haut que le plancher.
- « Zone de grille » (网格区) : surface rectangulaire de poutres croisées entourée par ses poutres d'appui.
- Nombre de travées = nombre d'appuis − 1. Une zone : une travée. Les JZL de même type qui se croisent **ne sont pas** des appuis l'une pour l'autre. Un appui intermédiaire n'existe qu'avec deux zones ou plus.
- Longueur `a0` des barres supérieures, donnée par le concepteur :
  - en plan : `6⏀25 4/2 (3200/2400)`, soit 3200 pour le 1er lit et 2400 pour le 2e ;
  - en coupe : `4⏀22(2700)`, comptée depuis le nu de l'appui.
- Préciser aussi quelle direction passe au-dessus aux croisements, et les étriers à cet endroit.

## 5. Méthode par coupes (截面注写), §4.2.9 et 4.3 [p. 34-35, 38]

- Une poutre par numéro porte un repère de coupe ; la coupe donne `b×h`, barres du haut et du bas, `G` ou `N`, étriers.
- S'emploie seule ou avec la notation en plan. Utile pour une zone chargée ou une section irrégulière.
- Zone trop chargée : l'entourer en trait interrompu et l'agrandir à côté.
- Différence de niveau : écrite après le numéro, comme en plan.

## 6. Longueurs des barres de poutre, §4.4 et 4.5 [p. 35]

| Cas | Longueur |
|---|---|
| Barres supérieures arrêtées, 1er lit | `ln/3` depuis le nu |
| Barres supérieures arrêtées, 2e lit | `ln/4` depuis le nu |
| Porte-à-faux, 1er lit | jusqu'au bout, puis pliées vers le bas |
| Porte-à-faux, 2e lit | `3l/4` depuis le nu |
| Barres inférieures non ancrées | arrêt à `0,1 ln` du nu de l'appui (sauf poutres de transfert) |

- `ln` : portée libre de rive à l'appui de rive ; **la plus grande des deux portées voisines** à un appui intermédiaire.
- S'applique à tous les appuis des poutres de portique et aux appuis intermédiaires des autres poutres, **pas aux JZL**.
- Portées très inégales ou grand porte-à-faux : revérifier avec GB 50010.

## 7. Ancrages des poutres hors portique, §4.6 [p. 35-36]

| Barres | Condition | Ancrage |
|---|---|---|
| Supérieures, appui de rive | calcul articulé (`L`, `JZL`) | jusqu'au bord opposé, droit ≥ 0,35 lab + crochet 15d |
| Supérieures, appui de rive | traction pleinement utilisée (`Lg`, `JZLg`) | droit ≥ 0,6 lab + crochet 15d |
| Inférieures | nervurées / lisses | 12d / 15d ; crochet si la place manque |
| Torsion `N` | cas courant | `la` ; sinon droit ≥ 0,6 lab + crochet 15d, à noter sur le plan |

- Barres inférieures en traction pleinement utilisée, ou barres de température : longueur fixée par le concepteur.
- Poutres entre deux étages (mezzanine) : plan séparé.

## 8. Dalles sur poutres : annotation centralisée, §5.1 et 5.2 [p. 39-40]

- X de gauche à droite, Y de bas en haut. Trame tournée : axes tournés aussi. Trame rayonnante : X tangentiel, Y radial.
- Un numéro par dalle type : `LB` plancher, `WB` toiture, `XB` porte-à-faux. La première porte tout le texte, les autres seulement le numéro entouré.
- Même numéro = même type, même épaisseur, mêmes barres. Niveau, portée, forme et chapeaux peuvent différer.

| Écriture | Sens |
|---|---|
| `h=110` | épaisseur |
| `h=150/100` | porte-à-faux : 150 à l'encastrement, 100 au bout |
| `B` / `T` / `B&T` | barres du bas / continues du haut / les deux |
| `X`, `Y`, `X&Y` | direction |
| `Xc`, `Yc` | barres constructives (bas des porte-à-faux) |
| `B:X⏀12@120;Y⏀10@110` | bas : ⏀12@120 en X, ⏀10@110 en Y |
| `X⏀10/12@100` | ⏀10 et ⏀12 alternées, 100 entre voisines (200 entre mêmes diamètres) |
| `(-0.050)` | différence de niveau, seulement si elle existe |

- Dalle à un sens : barres de répartition données dans une note du plan, pas dans l'annotation.
- Barres continues du haut : jonction en travée, jamais sur l'appui. Si deux travées diffèrent, la plus forte va jusqu'au milieu de la travée voisine.

## 9. Dalles sur poutres : chapeaux sur appui, §5.3 [p. 41-43]

- Trait mi-épais perpendiculaire à l'appui. **Au-dessus** : numéro entouré, barres, nombre de travées. **Au-dessous** : longueur.
- `(3)` : 3 travées ; `(3A)` : plus un porte-à-faux ; `(3B)` : plus deux. Une seule travée : rien.
- Longueur mesurée **depuis l'axe de l'appui** (à comparer à 22G101-1).
- Symétrique : un seul côté coté. Dissymétrique : les deux.
- Barre couvrant toute une travée courte ou allant au bout d'un porte-à-faux : ne pas coter ce côté.
- Barres identiques ailleurs : le détail une fois, ensuite le numéro et les travées, `⑦(2)`.
- Appui courbe : noter « radial » et la ligne où se mesure l'espacement.
- Barres de répartition perpendiculaires aux chapeaux : à noter clairement sur le plan.
- Porte-à-faux d'épaisseur ≥ 150 au bout : préciser le détail du bord libre.

### Chapeaux et barres continues ensemble, « une sur deux » (隔一布一) [p. 43]

- Même espacement noté pour les deux : l'espacement réel est la moitié.
- `⏀12@250` continues + `⑤⏀12@250` : ⏀12@125 sur l'appui, moitié continues.
- `⏀10@250` continues + `③⏀12@250` : ⏀10 et ⏀12 alternées tous les 125.
- Continues = 50 % de la section : même diamètre. Sinon, diamètres différents.
- Barres continues d'un côté et chapeaux identiques de l'autre : une seule barre qui traverse l'appui.

## 10. Dalles : ancrages et recouvrements, §5.4 [p. 40, 43]

- Haut, appui de rive : articulé, droit ≥ 0,35 lab + crochet 15d ; traction pleinement utilisée, droit ≥ 0,6 lab + crochet 15d. Dire sur le plan lequel est retenu.
- Bas d'une dalle d'étage de transfert : ancrage ≥ `la`. Porte-à-faux calculé au séisme vertical : barres du bas ≥ `laE`.
- Recouvrement sans contact : espace libre ≥ 30, entraxe ≤ min(0,2 ll ; 150).
- Dalle sur le haut d'un voile, si les barres extérieures du voile recouvrent celles de la dalle : le noter sur le plan.

---

## 11. Plans complets donnés en exemple

Étages 5 à 8, niveaux 15.870 à 26.670 : poutres en plan [p. 37], poutres en coupes [p. 38], dalles [p. 44]. Bons cas tests pour les plans du bâtiment.

- Axes A à D : 6900, 1800, 6900, plus un balcon de 2400 à angles arrondis (r = 2250).
- Axes 1 à 7 : 3600, 3600, 7200, 7200, 3000 + 4200, 3600. La page 37 écrit 1800 entre les axes 1 et 2, la page 44 écrit 3600 : à vérifier sur l'édition chinoise.
- Chaque plan porte un **tableau des niveaux** (étage, niveau, hauteur), avec en trait épais les étages concernés. On peut y ajouter la classe de béton.

| Poutre [p. 37] | Section | Étriers | Haut ; bas centralisés | Côté | Niveau |
|---|---|---|---|---|---|
| KL1(4) | 300×700 | Φ10@100/200(2) | 2⏀25 | G4Φ10 | |
| KL2(4) | 300×700 | Φ10@100/200(2) | 2⏀25 | G4Φ10 | |
| KL3(3) | 250×650 | Φ10@100/200(2) | 2⏀22 | G4Φ10 | |
| KL4(3A) | 250×700 | Φ10@100/200(2) | 2⏀22 | G4Φ10 | |
| L3(1) | 300×550 | Φ8@200(2) | 2⏀16 | N2⏀16 | (-0.100) |
| L4(1) | 250×450 | Φ8@200(2) | 2⏀14 ; 3⏀18 | | (-0.100) |

| Dalle [p. 44] | h | Bas | Haut continu |
|---|---|---|---|
| LB1 | 120 | X&Y⏀8@150 | X&Y⏀8@150 |
| LB2 | 150 | X⏀10@150 ; Y⏀8@150 | |
| LB3 | 100 | X&Y⏀8@150 | X⏀8@150 |
| LB4 | 80 | X&Y⏀8@150 | X⏀8@150 |
| LB5 | 150 | X⏀10@135 ; Y⏀10@110 | |

Répartition non précisée : Φ8@250.

---

## 12. Écarts entre l'atlas et SK DESIGN

### Corrigés dans la version 12 (`nouveau/index.html`)

Le code est dans `outils/regles-16g101/`, avec son mode d'emploi.

1. **Symbole d'acier** : chaque nuance a son symbole, dans l'application et dans les fichiers PDF et Word.
2. **Modèle 2, barres de côté** : calculées, dessinées, comptées et vérifiées dès que hw ≥ 450, avec leurs épingles.
3. **Deux lits de barres en bas** : `2/4` se lit du haut vers le bas (p. 30). Le logiciel écrivait l'inverse.
4. **Lecture d'un texte 平法** : différence de niveau, `2(-2)/4`, goussets `Y` / `PY`, en-têtes `JZL`, `XL`, `WB`, `XB`, `B:` / `T:` des dalles.
5. **Chapeaux de rive** (dalle, Modèle 1) : retour 15d compté dans la longueur (p. 40 et 43).
6. **Origine des règles** : tableau « Règles du code » dans chaque calcul.

### Corrigés dans la version 16

1. **Modèle 1, poutre KL1** : les barres du bas entrent de max(la ; 0,5 hc + 5d) dans l'appui intérieur (p. 84).
2. **Modèle 2, bords de rive de la dalle** : barres du haut dessinées et comptées, au moins Φ8@200 et le tiers des barres de travée, sur l0/4, avec un retour de 15d dans la poutre (p. 40 et 43).
3. **Poteaux, Modèle 2 et bâtiment** : recouvrement de 1,4 la, une barre sur deux (p. 60 et 63) ; cadres à min(100 ; 5d) sur cette zone (p. 60).
4. **Détails cotés** : chaque arrêt, crochet, ancrage et recouvrement est dessiné avec les nombres du projet (`sources/v5/det16.js`).

### Restent à traiter

1. **Chapeaux de dalle** : cotés depuis l'axe de l'appui, comme 16G101-1. Le logiciel donne aussi la longueur depuis le nu. L'origine de la cote dans 22G101-1 n'est pas vérifiée : il faut la page de l'atlas 2022.
2. **Symboles HRB335 et HRB500** : forme à comparer avec l'atlas ; seuls HPB300 et HRB400 apparaissent sur les pages lues.
3. **PowerPoint** : garde `Φ` pour toutes les nuances, car la police des symboles n'y est pas intégrée.

Déjà conformes, vérifiés dans le code : ancrage `la` et `laE` (p. 57-58), recouvrement (p. 59-60), enrobages par classe d'environnement (p. 56).

## 13. Pages qui manquent

Liste tenue à jour dans [README.md](README.md).
