# Règles de dessin 平法 : planchers sans poutres et détails de dalle (16G101-1, pages 45 à 55)

Dalles posées directement sur les poteaux (plancher-dalle), et façon de noter les détails de dalle : chapiteaux, trémies, bandes de reprise, renforts d'angle.

Source, édition et symboles : voir [README.md](README.md).

---

## 1. Les deux types de bandes, §6.1 et 6.2 [p. 45]

| Code | Bande |
|---|---|
| `ZSB` | bande sur poteaux (柱上板带) |
| `KZB` | bande en travée (跨中板带) |

- Nombre de travées entre parenthèses : `(5)` cinq travées, `(5A)` plus un porte-à-faux, `(5B)` plus deux. Les travées se comptent entre axes de poteaux ; les porte-à-faux ne comptent pas.
- L'annotation centralisée se place dans la première travée : à gauche en X, en bas en Y.
- Une bande par numéro porte tout le texte, les autres seulement leur numéro.
- Contenu : numéro, épaisseur `h`, largeur `b`, barres continues. `h` et `b` peuvent être omis si le plan les donne ailleurs.

| Écriture | Sens |
|---|---|
| `ZSB2(5A)` | bande sur poteaux n° 2, cinq travées et un porte-à-faux |
| `h=300 b=3000` | épaisseur 300, largeur 3000 |
| `B⏀16@100;T⏀18@200` | bas ⏀16@100, haut continu ⏀18@200 |

- Barres continues du haut : jonction dans le tiers central de la portée libre. Si deux travées voisines diffèrent, la plus forte dépasse dans l'autre travée. Accorder les deux côtés d'un appui.
- Barres rayonnantes : donner la ligne où se mesure l'espacement.
- Différence locale de niveau : écrire la valeur et délimiter la zone.

## 2. Chapeaux sur appui, §6.3 [p. 46]

- Trait mi-épais dans la direction de la bande. `ZSB` : au droit du poteau. `KZB` : en travers de la file de poteaux.
- **Au-dessus** : numéro entouré et barres. **Au-dessous** : longueur **depuis l'axe de l'appui**, de chaque côté.
- Symétrique : un seul côté coté. Barre allant au bout d'un porte-à-faux : pas de cote de ce côté.
- Barres identiques ailleurs : seulement le numéro.
- « Une sur deux » (隔一布一) : `⏀18@240` continues + `⑤⏀18@240` donnent ⏀18@120 sur l'appui, dont la moitié continues. Avec `③⏀20@240`, ⏀18 et ⏀20 alternent tous les 120.

## 3. Poutres noyées AL (暗梁), §6.4 [p. 46-47]

- Trait mi-épais interrompu, sur la file de poteaux.
- Annotation centralisée : numéro et travées, section (largeur hors étriers × épaisseur de dalle), étriers, barres du haut continues ou de montage.
- Annotation en place : chapeaux et barres du bas. **La valeur en place l'emporte**, comme pour les poutres.
- Les barres de la bande sur poteaux ne se placent pas dans la largeur de la poutre noyée.
- Jonctions, ancrages et longueurs : comme `ZSB`.

## 4. Ancrages et recouvrements, §6.5 [p. 47]

| Barres du haut de `KZB` à la poutre de rive | Ancrage |
|---|---|
| Calcul articulé | droit ≥ 0,35 lab + crochet 15d |
| Traction pleinement utilisée | droit ≥ 0,6 lab + crochet 15d |

- Écrire sur le plan le cas retenu.
- Dalle sur le haut d'un voile : droit ≥ 0,6 lab + crochet 15d, ou recouvrement avec les barres extérieures du voile. Écrire le choix.
- Porte-à-faux calculé au séisme vertical : indiquer la classe parasismique.
- Recouvrement sans contact : espace libre ≥ 30, entraxe ≤ min(0,2 ll ; 150).
- Ces règles servent aussi aux planchers sans poutres de sous-sol.

Exemple complet [p. 48] : plan au 1/200, cinq travées en X, trois travées et deux porte-à-faux en Y. Une poutre de rive est nécessaire dans une structure dalle-poteaux.

---

## 5. Codes des détails de dalle, §7.1 [p. 49]

| Code | Détail | Limite d'emploi du détail type |
|---|---|---|
| `JQD` | bande renforcée | remplace les barres courantes, un seul sens |
| `HJD` | bande coulée après coup (后浇带) | |
| `ZMa` `ZMb` `ZMc` `ZMab` | chapiteau | |
| `SJB` | décaissé ou surélévation local | dénivelé ≤ 300, mêmes `h` et barres |
| `JY` | gousset de dalle | |
| `BD` | trémie, ouverture | côté ou diamètre < 1000 |
| `FB` | relevé ou retombée de rive | hauteur ≤ 300 |
| `Crs` | renfort du haut dans un angle | remplace les chapeaux courants |
| `Cis` | barres diagonales, angle rentrant d'un porte-à-faux | |
| `Ces` | barres rayonnantes, angle saillant d'un porte-à-faux | |
| `Rh` | étriers contre le poinçonnement | |
| `Rb` | barres relevées contre le poinçonnement | |

## 6. Bandes, §7.2 [p. 49-50]

**`JQD`, bande renforcée**
- Position et largeur dessinées en plan ; `JQD1(x)` puis `B…` et `T…`. Une seule travée : ne pas écrire `(1)`.
- Si `B` et `T` existent sans barres transversales en haut, le concepteur les précise.
- Charge lourde sur une dalle à deux sens : renforcer les deux sens.
- Bande traitée en poutre noyée : ajouter les étriers, `Φ8@200(4)` par exemple.

**`HJD`, bande coulée après coup**
- Noter le numéro, le mode (barres continues ou recouvrement à 100 %) et la classe de béton. Préférer un béton à retrait compensé.
- Largeur ≥ 800 si les barres sont continues ; ≥ max(800 ; ll + 60 ou llE + 60) si toutes les barres se recouvrent.

## 7. Chapiteaux [p. 50-51]

En plan : rectangle, cercle ou polygone. Les débords peuvent différer en X et en Y.

| Code | Forme | Cotes notées | Armatures notées |
|---|---|---|---|
| `ZMa` | une pente | `h1\c1` | barres inclinées sur tout le tour, étriers horizontaux |
| `ZMb` | plaque épaissie | `h1\c1` | treillis à deux sens sous la plaque, étriers facultatifs |
| `ZMc` | deux pentes | `h1,h2\c1,c2` | barres inclinées en deux tronçons croisés, étriers facultatifs |
| `ZMab` | pente et plaque | `h1,h2\c1,c2` | barres inclinées, étriers, treillis |

`h` hauteur, `c` débord horizontal. Avec deux tronçons, `h2` et `c2` sont les valeurs totales. Débords différents en X et en Y : `(c1,X, c1,Y)`.

## 8. Dénivelés, goussets, ouvertures, relevés [p. 52-53]

- **`SJB`** : écrire `(-x.xx)` ou `(+x.xx)`, en mètres. Contour plein à l'intérieur et interrompu à l'extérieur pour un décaissé, l'inverse pour une surélévation. Même épaisseur et mêmes barres : rien d'autre, sinon dessiner une coupe. Au-delà de 300 : coupe obligatoire. Barres du haut et du bas continues dans les deux sens dans la zone.
- **`JY`** : `c1×c2` = largeur × hauteur, nombre de travées entre parenthèses. Trait interrompu si le gousset est dessous, plein s'il est dessus. Pas de cotes si elles valent l'épaisseur de la dalle ; sinon, ajouter une coupe avec les barres.
- **`BD`** : `BD1 x×y` ou `BD1 D=…`.
  - ≤ 1000 sans charge concentrée au bord : détail type. Rien à noter si les barres de renfort vont jusqu'aux appuis ; sinon, dessiner barres et longueurs.
  - > 1000, ou ≤ 1000 avec charge concentrée : étude particulière.
- **`FB`** : trait plein vers le haut, interrompu vers le bas. Noter `b×h`. Au-delà de 300 : détail du concepteur.

## 9. Renforts d'angle [p. 53-55]

- **`Crs`** : barres du haut dans l'angle, avec leur longueur depuis l'appui. Intercalées avec les barres continues du haut s'il y en a.
- **`Cis`** : posées sous les barres principales du haut du porte-à-faux.
- **`Ces`** : `Ces7⏀8` = 7 barres rayonnantes de 8. Leur nombre se fixe avec un écart ≤ 200, mesuré **au milieu du débord** (lx/2 et ly/2). Longueur côté intérieur : détail type si rien n'est noté.

## 10. Poinçonnement [p. 55]

- Étriers : `Rh1`, puis barres et nombre de brins, par exemple `⏀10@100(4)` ; identiques dans les deux sens.
- Barres relevées : `Rb1`, puis nombre et diamètre, par exemple `6⏀16`. Barres inclinées à 45°, identiques dans les deux sens.
- Poteaux identiques : seulement le numéro.
- Autres détails : selon la norme.
