# Règles de dessin des poteaux (16G101-1, pages 63 à 70)

Détails types des poteaux de portique `KZ`, des poteaux sur voile `QZ` et sur poutre `LZ`.

Source, édition et symboles : voir [README.md](README.md). Ancrages et recouvrements : [16G101-1-ancrages-recouvrements.md](16G101-1-ancrages-recouvrements.md).

`Hn` hauteur libre du poteau à l'étage, `hc` grand côté (ou diamètre), `hb` hauteur de poutre.
« Encastrement » (嵌固部位) : niveau où le bâtiment est considéré comme encastré (dessus des fondations ou plancher bas du rez-de-chaussée).

---

## 1. Zone critique du poteau [p. 63-66]

Même zone pour deux usages : **étriers resserrés** et **aucune jonction de barres**.

| Position | Longueur |
|---|---|
| Au-dessus de l'encastrement | ≥ Hn/3 |
| Au-dessus et au-dessous de chaque nœud poutre-poteau | ≥ max(Hn/6 ; hc ; 500) |
| Dans le nœud (hauteur de poutre) | toute la hauteur |
| Dallage rigide au rez-de-chaussée | étriers resserrés sur 500 au-dessus et au-dessous |

- Hn/hc ≤ 4 (poteau court) : étriers resserrés **sur toute la hauteur**. Le tableau de la page 66 donne ces longueurs pour hc de 400 à 1300 et Hn jusqu'à 7200 ; il suit exactement ces formules. Il ne donne pas la zone Hn/3 de la base.
- Trumeau court (longueur ≤ 4 fois l'épaisseur) d'épaisseur ≤ 300 : toute la hauteur.
- Poteau non tenu par une poutre à un étage : prendre la hauteur libre totale. S'il est tenu dans un seul sens : prendre la plus grande des deux valeurs.

## 2. Jonction des barres verticales [p. 63]

- Barres voisines décalées. Jamais plus de 50 % dans une même section.

| Mode | Décalage entre les deux groupes |
|---|---|
| Recouvrement `llE` | vide ≥ 0,3 llE entre les deux recouvrements |
| Manchon | ≥ 35d |
| Soudure | ≥ 35d et ≥ 500 |

- Étage trop court pour deux recouvrements : manchon ou soudure.
- Poteau en traction axiale ou à faible excentricité : pas de recouvrement. Le concepteur signale ces poteaux sur le plan.

Barres différentes d'un étage à l'autre :

| Cas | Règle |
|---|---|
| Plus de barres en haut | les barres en plus descendent de 1,2 laE sous le dessus du plancher |
| Barres plus grosses en haut | jonction dans le poteau **du bas** |
| Plus de barres en bas | les barres en plus montent de 1,2 laE depuis le dessous de la poutre |
| Barres plus grosses en bas | jonction dans le poteau **du haut** |

## 3. Sous-sol [p. 64]

Quand l'encastrement est au-dessus des fondations :

- Sur les fondations et aux planchers de sous-sol : max(Hn/6 ; hc ; 500).
- À l'encastrement : Hn/3 au-dessus, max(Hn/6 ; hc ; 500) au-dessous.
- Barres ajoutées dans le poteau du premier sous-sol (GB 50011 §6.1.14) : monter jusqu'au dessus de la poutre. Droit si ≥ laE ; sinon ≥ 0,5 labE + crochet 12d.

## 4. Poteaux QZ et LZ [p. 65]

| Poteau | Départ des barres | Zone resserrée |
|---|---|---|
| `QZ` sur voile | recouvrement avec le voile sur un étage, ou ancrage 1,2 laE dans le haut du voile + retour 150 | ≥ Hn/3 depuis le haut du voile |
| `LZ` sur poutre | jusqu'au bas de la poutre, ≥ 0,6 labE et ≥ 20d, + retour 15d | ≥ Hn/3 depuis le haut de la poutre |

- `QZ` ancré dans le haut du voile : étriers de la zone courante du poteau sur la longueur d'ancrage.
- `LZ` : au moins deux étriers de poteau dans la poutre, espacement ≤ 500.
- Prévoir une poutre perpendiculaire pour reprendre le moment au pied. Poteau plus large que la poutre : gousset horizontal.

## 5. Tête des poteaux de rive et d'angle, en toiture [p. 67]

Deux familles : les barres du poteau passent dans la poutre (1 à 4), ou les barres se recouvrent tout droit sur la face extérieure (5).

| Détail | Règle |
|---|---|
| 1 | barres extérieures du poteau pliées et utilisées comme barres du haut de la poutre, si leur diamètre est au moins égal |
| 2 | barres extérieures ≥ 1,5 labE depuis le dessous de la poutre, dépassant le nu intérieur du poteau |
| 3 | idem sans dépasser le nu intérieur ; partie horizontale ≥ 15d |
| 4 | barres qui n'entrent pas dans la poutre : 1er lit jusqu'au nu intérieur puis 8d vers le bas ; 2e lit jusqu'au nu intérieur |
| 5 | recouvrement droit le long de la face extérieure ≥ 1,7 labE, barres du haut de la poutre descendues au moins jusqu'au dessous de la poutre |

- Le détail 4 ne s'emploie **jamais seul**. Au moins 65 % des barres extérieures entrent dans la poutre. Combinaisons admises : 2+4, 3+4, 1+2+4, 1+3+4. Le détail 5 se combine avec le 1.
- Barres extérieures > 1,2 % (détails 2 et 3), ou barres du haut de la poutre > 1,2 % (détail 5) : arrêt en deux groupes, décalés d'au moins 20d. Détail 5 avec deux lits : arrêter d'abord le 2e lit.
- Détails 2 et 3 : barres du haut de la poutre pliées vers le bas, jusqu'au dessous de la poutre et ≥ 15d.
- Dalle coulée en place d'épaisseur ≥ 100 : les barres du détail 4 peuvent aussi entrer dans la dalle, comme au détail 2, sur au moins 15d.
- Barres intérieures du poteau : comme au § 6.
- Barres d'angle ajoutées, à l'intérieur des étriers et sur toute la largeur du poteau : au moins 3, Ø ≥ 10, espacement ≤ 150, 300 dans chaque sens.
- Rayon de pliage : 6d si d ≤ 25, 8d si d > 25 (soit 12d et 16d en diamètre, p. 57).

## 6. Tête des poteaux intérieurs [p. 68]

| Condition | Ancrage, depuis le dessous de la poutre |
|---|---|
| hauteur ≥ laE | droit, jusqu'au sommet |
| sinon | jusqu'au sommet, ≥ 0,5 labE + crochet 12d vers l'intérieur |
| sinon, dalle ≥ 100 | crochet 12d vers l'extérieur possible |
| sinon | plaque d'ancrage, ≥ 0,5 labE |

## 7. Changement de section [p. 68]

`Δ` = retrait d'une face.

| Cas | Règle |
|---|---|
| Δ/hb ≤ 1/6 | barres continues, légèrement pliées dans la hauteur de la poutre, fin du pli 50 sous le plancher |
| Δ/hb > 1/6 | barres du bas arrêtées en haut du nœud, ≥ 0,5 labE + crochet 12d ; barres du haut descendues de 1,2 laE |
| Retrait sur une face extérieure | barres du bas pliées vers l'intérieur, `laE` compté après le nu du poteau du haut ; barres du haut descendues de 1,2 laE |

## 8. Poteaux de rive qui dépassent de la toiture [p. 69]

| Hauteur au-dessus de la poutre | Ancrage des barres du poteau |
|---|---|
| ≥ laE | droit |
| < laE | jusqu'au sommet, ≥ 0,6 labE + crochet 15d côté extérieur, 12d côté intérieur |

- Barres du haut de la poutre : jusqu'aux barres extérieures du poteau, ≥ 0,6 labE + crochet ≥ 15d.
- Étriers de la partie qui dépasse : brins espacés de 400 au plus ; espacement selon la zone d'ancrage (p. 58, note 7).
- Section qui change au-dessus de la toiture : étude particulière.

## 9. Noyau et étriers composés [p. 70]

- Noyau `XZ` : côté ≥ max(b/3 ou h/3 ; 250), ou max(D/3 ; 250) pour un poteau rond. Barres jointes comme celles du poteau, montées jusqu'en haut du noyau.
- Étriers composés de 3×3 à 8×8 brins : un grand étrier au périmètre, de petits étriers et des épingles à l'intérieur.
- Sur le périmètre, jamais plus de deux brins superposés.
- Composition non symétrique (5×4, 5×5, 6×5) : alterner les deux dispositions sur la hauteur.
