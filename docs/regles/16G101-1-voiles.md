# Règles de dessin des voiles (16G101-1, pages 71 à 83)

Détails types des voiles de contreventement (剪力墙) : barres du voile, éléments de rive, linteaux, voiles de sous-sol, ouvertures.

Source, édition et symboles : voir [README.md](README.md). Ancrages et recouvrements : [16G101-1-ancrages-recouvrements.md](16G101-1-ancrages-recouvrements.md).

`bw` épaisseur du voile, `bf` épaisseur du voile perpendiculaire, `lc` longueur de l'élément de rive renforcé, `Hn` hauteur libre d'étage.

---

## 1. Nombre de nappes [p. 71, 73]

| Épaisseur | Nappes |
|---|---|
| ≤ 400 | 2 |
| 400 à 700 | 3 |
| > 700 | 4 |

- Barres horizontales : réparties également entre les nappes. Barres verticales : plus gros diamètre à l'extérieur, à ratio égal.
- Nappes du milieu : mêmes détails que la nappe intérieure.
- Épingles : accrochent les barres verticales **et** horizontales. Premier rang au niveau de la 2e barre horizontale au-dessus du plancher, dernier rang à la 1re barre horizontale sous la dalle ou la poutre du dessus [p. 74].

## 2. Barres horizontales [p. 71-72]

| Position | Règle |
|---|---|
| Bout libre sans poteau noyé | retour 10d, et deux rangs d'épingles sur chaque paire de barres verticales |
| Bout avec poteau noyé, droit ou en L | retour 10d, plié à l'intérieur de la barre d'angle |
| Recouvrement courant | ≥ 1,2 laE ; décalé d'au moins 500 entre deux lits voisins et entre les deux faces |
| Angle, barres intérieures | jusqu'à la face opposée + retour 15d |
| Angle, extérieures (I) | tournent l'angle ; recouvrement hors du poteau noyé, du côté le moins armé |
| Angle, extérieures (II), As1 = As2 | recouvrements alternés d'un côté puis de l'autre |
| Angle, extérieures (III) | recouvrement dans l'angle, 0,8 laE de chaque côté |
| Angle oblique, voile en T | jusqu'à la face opposée + retour 15d |
| Poteau d'extrémité, barres sur la face du poteau | ≥ 0,6 labE + retour 15d, contre la barre d'angle |
| Poteau d'extrémité, barres à l'intérieur | droit si ≥ laE ; sinon jusqu'à la face opposée + retour 15d |

Voile qui change d'épaisseur (bw1 > bw2) au droit d'un voile perpendiculaire : barre du voile mince ancrée 1,2 laE dans le voile épais, barre du voile épais arrêtée avec un retour 15d ; ou barre continue si la pente est au plus de 1 pour 6.

## 3. Barres verticales [p. 73]

| Barres | Mode | Règle |
|---|---|---|
| Voile, classes I et II, bas du bâtiment (底部加强部位) | recouvrement | ≥ 1,2 laE, décalé d'au moins 500 |
| Voile, autres cas | recouvrement | ≥ 1,2 laE, toutes au même niveau possible |
| Voile | manchon | ≥ 500 au-dessus du plancher, décalage ≥ 35d |
| Voile | soudure | ≥ 500 au-dessus du plancher, décalage ≥ 35d et ≥ 500 |
| Élément de rive | recouvrement | `llE`, vide ≥ 0,3 llE entre les deux groupes |
| Élément de rive | manchon, soudure | comme le voile |

- Recouvrement dans un élément de rive, `FBZ` ou `AZ` : étriers Ø ≥ d/4 (plus grand d), espacement ≤ 100.
- Poteau d'extrémité, et trumeau de longueur ≤ 4 fois l'épaisseur : règles des poteaux de portique.
- Bas d'un joint parasismique (le voile épais se divise en deux) : au moins 4 rangs d'épingles Ø ≥ 10 sous le plancher, espacement vertical ≤ 150 ; première barre horizontale 50 au-dessus du plancher.

## 4. Haut, retrait et reprise [p. 74]

| Position | Règle |
|---|---|
| Haut du voile, dans la dalle | jusqu'en haut + retour ≥ 12d ; ≥ 15d si les barres extérieures recouvrent celles du haut de la dalle (voir p. 100 et 106) |
| Haut du voile, dans une poutre de rive | droit `laE` si la hauteur suffit, sinon jusqu'en haut + retour ≥ 12d |
| Barres qui partent d'un linteau | `laE` dans le linteau |
| Élément de rive porté par un voile | 1,2 laE dans le voile, étriers Ø ≥ d/4 et espacement ≤ 100 |
| Voile plus mince au-dessus | barres du bas : retour ≥ 12d ; barres du haut : descendent de 1,2 laE |
| Retrait Δ ≤ 30 | barres continues, pliées sur une hauteur ≥ 6Δ |
| Reprise de bétonnage, classe I | barres ajoutées par le concepteur, ≥ laE de chaque côté |

## 5. Éléments de rive renforcés YBZ (约束边缘构件) [p. 75-76]

Zone ombrée = partie la plus armée.

| Forme | Zone ombrée |
|---|---|
| Poteau noyé | longueur ≥ max(bw ; lc/2 ; 400) |
| Poteau d'extrémité | poteau (côtés ≥ 2bw) + 300 dans le voile |
| Voile en T | aile : max(bf ; 300) de chaque côté ; âme : bf + max(bw ; 300). L'aile renforcée va jusqu'à 2bf de chaque côté |
| Angle | épaisseur + max(épaisseur du voile ; 300) dans chaque sens |

- `lc` vient du calcul. Zone non ombrée : même espacement vertical que la zone ombrée.
- Zone non ombrée, type I : épingles. Type II : étriers fermés au périmètre.
- Étriers au même niveau que les barres horizontales du voile : I ou II. Niveaux différents : **II**.
- Barres horizontales du voile comptées dans le ratio d'étriers [p. 76] : 30 % du total au plus. Elles se recouvrent (`llE`) hors de `lc`, en décalé, ou se plient à 90° en accrochant la barre verticale opposée. Choix du concepteur.

## 6. Éléments de rive courants GBZ, FBZ, AZ [p. 77]

| Forme (`GBZ`) | Dimensions |
|---|---|
| Poteau noyé | ≥ bw et ≥ 400 |
| Voile en T | total ≥ bw, ≥ bf et ≥ 400 ; immeuble de grande hauteur : 300 au-delà de l'aile |
| Angle | 200 au-delà de l'angle (300 en grande hauteur), total ≥ 400 |

- `FBZ` (扶壁柱) poteau contrefort, `AZ` (非边缘暗柱) poteau noyé hors rive : dimensions du projet.
- Types II et III, où les barres horizontales du voile servent d'étriers : seulement **hors** du bas renforcé du bâtiment, au choix du concepteur.

## 7. Linteaux LL (连梁) [p. 78]

- Barres : `laE` et ≥ 600 de chaque côté de l'ouverture.
- Trumeau de rive trop court : jusqu'à l'intérieur des barres verticales extérieures + retour 15d.
- Étriers : premier à 50 du bord de l'ouverture. **En haut du voile**, étriers aussi sur la longueur d'ancrage : même diamètre, tous les 150, premier à 100 dans le voile.
- Largeur différente au-dessus et au-dessous du plancher : au moins 2 barres Ø ≥ 12 au changement.
- Épingles : Ø6 si largeur ≤ 350, Ø8 au-delà ; espacement double de celui des étriers ; une barre de côté sur deux.
- Les barres verticales du voile traversent les poutres `BKL` et `AL`.

### Linteau avec poutre BKL ou AL [p. 79]

- Nœuds de `BKL` et `AL` : comme un portique.
- Si le linteau demande plus d'acier en haut : barres ajoutées, `laE` et ≥ 600 de chaque côté de l'ouverture.
- Sur la zone commune, les étriers des deux poutres se superposent. Les étriers de `LL` servent aussi d'étriers de `AL`.

### Linteau calculé comme une poutre, LLk [p. 80]

- Barres du haut arrêtées à `ln/3` (1er lit) et `ln/4` (2e lit). Barres du bas : `laE` et ≥ 600.
- Recouvrement avec une barre de montage : 150. Entre barres continues de diamètres différents : `llE`.
- Jonctions : haut dans le tiers central ; bas à moins de `ln/3` de l'appui ; ≤ 50 % par section.
- Étriers resserrés : classe I ≥ max(2 hb ; 500) ; classes II à IV ≥ max(1,5 hb ; 500). En haut du voile : aussi sur l'ancrage, tous les 150.

### Armatures croisées [p. 81]

| Code | Type | Largeur du linteau |
|---|---|---|
| `LL(JX)` | barres croisées et barres pliées (交叉斜筋) | ≥ 250 |
| `LL(DX)` | faisceaux diagonaux (集中对角斜筋) | ≥ 400 |
| `LL(JC)` | bielles noyées en croix (对角暗撑) | ≥ 400 |

- Ancrage ≥ laE et ≥ 600. Structure tube dans tube : laE = 1,15 la.
- `DX` : épingles dans les deux sens, Ø ≥ 8, espacement ≤ 200.
- `JC` : étriers de la bielle de largeur ≥ b/2 et de hauteur ≥ b/5, espacement ≤ 350.
- `JX` et `JC` : épingles entre nappes Ø ≥ 6, espacement ≤ 400.

## 8. Voiles extérieurs de sous-sol DWQ [p. 82]

Appuis : planchers, contreforts et voiles intérieurs. `lnx` = plus grande des portées libres voisines. `H-x` = plus grande des hauteurs voisines.

| Barres continues | Où les joindre |
|---|---|
| Horizontales, extérieures | en travée, à plus de max(lnx/3 ; Hn/3) des appuis |
| Horizontales, intérieures | près des appuis, à moins de max(ln/4 ; Hn/4) |
| Verticales, extérieures | en travée, à plus de H/3 des planchers |
| Verticales, intérieures | près des planchers, à moins de H/4 |

- Angle : barres extérieures en recouvrement, 0,8 laE de chaque côté, ou continues si elles sont identiques des deux côtés. Barres intérieures : retour 15d.
- Haut du voile : dalle en appui simple, retours 12d ; dalle en encastrement élastique, recouvrement `ll` ou `llE` avec les barres du haut de la dalle, retours 15d à l'intérieur. **Écrire sur le plan l'option retenue.**
- Le concepteur dit si les contreforts et voiles intérieurs servent d'appuis. Si non, la position des jonctions horizontales est libre.
- Barres ajoutées sur appui : diamètre, espacement et longueur sur le plan.
- Liaison avec les fondations : 16G101-3.

## 9. Ouvertures [p. 83]

| Ouverture dans le voile | Renfort |
|---|---|
| Rectangle ≤ 800 × 800 | barres sur les quatre côtés, `laE` au-delà de l'ouverture |
| Rectangle > 800 | poutres noyées hautes de 400 au-dessus et au-dessous, `laE` de chaque côté ; éléments de rive sur les côtés |
| Cercle D ≤ 300 | barres sur les quatre côtés, `laE` |
| Cercle 300 < D ≤ 800 | idem + cerces, recouvrement `laE` et ≥ 300 |
| Cercle D > 800 | poutres noyées de 400 + cerces |

- Le concepteur donne les barres de renfort. Pas de poutre noyée là où il y a déjà un linteau.
- Barres du voile coupées : pliées au bord de l'ouverture.
- Trou rond dans un linteau : D ≤ 300 et ≤ h/3, fourreau en acier ; béton restant au-dessus et au-dessous ≥ h/3 et ≥ 200 ; barres et étriers de renfort, `laE` de chaque côté.
