# Règles générales : enrobage, ancrage, recouvrement, étriers (16G101-1, pages 56 à 62)

Valables pour tous les éléments : poutres, dalles, poteaux, voiles.

Source, édition et symboles : voir [README.md](README.md).

---

## 1. Classes d'environnement [p. 56]

| Classe | Exemples |
|---|---|
| I (一) | intérieur sec ; immergé en permanence dans une eau calme non agressive |
| IIa (二a) | intérieur humide ; extérieur en climat doux ou chaud ; sous le niveau de gel en région froide |
| IIb (二b) | alternance sec et humide ; niveau d'eau variable ; extérieur en région froide |
| IIIa (三a) | niveau d'eau variable en hiver en région froide ; influence des sels de déverglaçage ; vent marin |
| IIIb (三b) | sol salin ; action directe des sels de déverglaçage ; bord de mer |
| IV | eau de mer |
| V | substances agressives |

## 2. Enrobage minimal [p. 56]

Mesuré jusqu'à la barre **la plus extérieure** (étrier compris). Durée de vie 50 ans.

| Classe | Dalle, voile | Poutre, poteau |
|---|---|---|
| I | 15 | 20 |
| IIa | 20 | 25 |
| IIb | 25 | 35 |
| IIIa | 30 | 40 |
| IIIb | 40 | 50 |

- Barres principales : enrobage ≥ leur diamètre.
- Béton ≤ C25 : + 5.
- 100 ans : × 1,4 en classe I ; mesures particulières en classes II et III.
- Fondation sur béton de propreté : ≥ 40 depuis le dessus du béton de propreté.

## 3. Ancrage de base `lab`, `labE` [p. 57]

`lab = α · fy / ft · d`, avec α = 0,16 pour l'acier lisse et 0,14 pour l'acier nervuré.

| Acier | fy | | Béton | ft |
|---|---|---|---|---|
| HPB300 | 270 | | C20 / C25 / C30 | 1,10 / 1,27 / 1,43 |
| HRB335 | 300 | | C35 / C40 / C45 | 1,57 / 1,71 / 1,80 |
| HRB400 | 360 | | C50 / C55 / ≥ C60 | 1,89 / 1,96 / 2,04 |
| HRB500 | 435 | | | |

| Classe parasismique | `labE` et `laE` |
|---|---|
| I et II | 1,15 × la valeur sans séisme |
| III | 1,05 × |
| IV | 1,00 × |

Exemple HRB400 et C30 : lab = 0,14 × 360 / 1,43 = 35d ; labE = 40d en classes I et II.

## 4. Ancrage `la`, `laE` [p. 58]

`la = lab × coefficients`, jamais moins de 200.

| Cas | Coefficient |
|---|---|
| Acier nervuré, d > 25 | 1,1 |
| Revêtement époxy | 1,25 |
| Barre dérangée pendant la mise en œuvre | 1,1 |
| Enrobage = 3d | 0,8 |
| Enrobage ≥ 5d | 0,7 |

- Entre 3d et 5d : interpoler. Plusieurs cas à la fois : multiplier.
- Enrobage de la zone d'ancrage ≤ 5d : mettre des barres transversales. Diamètre ≥ d/4 (plus grand d). Espacement ≤ 5d pour poutres et poteaux, ≤ 10d pour dalles et voiles, et ≤ 100 (plus petit d).
- Acier lisse tendu : crochet à 180° avec 3d droit [p. 57].

## 5. Rayons de pliage [p. 57]

| Barre | Diamètre intérieur de pliage |
|---|---|
| Lisse | ≥ 2,5d |
| HRB335, HRB400 | ≥ 4d |
| HRB500, d ≤ 25 / d > 25 | ≥ 6d / ≥ 7d |
| Nœud de rive en toiture (haut de poutre, extérieur de poteau), d ≤ 25 / d > 25 | ≥ 12d / ≥ 16d |
| Étrier | au moins le diamètre de la barre qu'il entoure |

## 6. Crochets et plaques d'ancrage [p. 59]

| Mode | Détail |
|---|---|
| Crochet 90° | retour droit 12d |
| Crochet 135° | retour droit 5d |
| Barre soudée d'un côté / des deux côtés | 5d / 3d |
| Plaque soudée, tête boulonnée | surface portante ≥ 4 fois la section de la barre |

- Longueur totale, dispositif compris : au moins 0,6 lab.
- Plaque ou tête : espace libre ≥ 4d, sinon tenir compte de l'effet de groupe.
- Barres comprimées : pas de crochet ni de soudure d'un seul côté.

## 7. Jonctions des barres [p. 59]

| Mode | Longueur de la zone où l'on compte le pourcentage |
|---|---|
| Recouvrement | 1,3 ll (ou llE) |
| Manchon | 35d |
| Soudure | 35d et ≥ 500 |

- Pourcentage = section des barres jointes dans la zone / section totale.
- **Pas de recouvrement** : barre tendue d > 25, barre comprimée d > 28, élément en traction axiale ou à faible excentricité.
- Éviter la zone critique (étriers resserrés) des poutres et poteaux. Si c'est impossible : manchon ou soudure.
- Étriers dans la zone de recouvrement d'une poutre ou d'un poteau : diamètre ≥ d/4 (plus grand d), espacement ≤ min(100 ; 5d) (plus petit d). Barres comprimées d > 25 : deux étriers de plus à moins de 100 de chaque bout.

## 8. Recouvrement `ll`, `llE` [p. 60-61]

`ll = ζ · la` et `llE = ζ · laE`, jamais moins de 300. `d` = la plus petite des deux barres.

| Barres recouvertes | ≤ 25 % | 50 % | 100 % |
|---|---|---|---|
| ζ | 1,2 | 1,4 | 1,6 |

- Entre deux : interpoler. Mêmes coefficients qu'au § 4.
- **Vérification** : les 450 valeurs imprimées des tableaux `laE`, `ll` et `llE` (p. 58, 60, 61) se retrouvent toutes avec ces formules, en arrondissant `la` ou `laE` au nombre entier de `d`, puis le résultat. Pas besoin de recopier les tableaux.

## 9. Étriers et épingles [p. 62]

- Étrier fermé : crochets à 135°, retour droit ≥ max(10d ; 75).
- Poutre hors portique ou porte-à-faux sans exigence sismique : retour 5d ; 10d s'il y a de la torsion.
- Épingle : accroche la barre longitudinale et l'étrier, ou la barre seule. Dans un voile : 135° et 5d aux deux bouts, ou 90° d'un côté et 135° de l'autre. Le concepteur précise le type.
- Étrier hélicoïdal (poteau rond) : 1,5 tour horizontal au début et à la fin ; recouvrement ≥ la ou laE et ≥ 300 ; crochets à 135° ; cercle intérieur Ø ≥ 12 tous les 1500.

## 10. Espace libre entre les barres [p. 62]

| Où | Minimum |
|---|---|
| Poutre, haut | 30 et 1,5d |
| Poutre, bas | 25 et d |
| Poutre, entre lits | 25 et d |
| Poutre, bas, à partir du 3e lit | entraxe double de celui des deux premiers lits |
| Poteau | 50 |
| Entre manchons | 25 |

Barres groupées par deux :

| Barres | Diamètre équivalent | Haut de poutre | Bas de poutre et entre lits |
|---|---|---|---|
| 2 × 25 | 35 | 53 | 35 |
| 2 × 28 | 39 | 59 | 39 |
| 2 × 32 | 45 | 68 | 45 |

- Espacement, enrobage et ancrage : avec le diamètre équivalent.
- Jonctions : décalées d'une barre à l'autre. Pourcentage et longueur de recouvrement calculés avec chaque barre seule.
