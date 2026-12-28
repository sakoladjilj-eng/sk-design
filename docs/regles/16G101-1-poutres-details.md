# Règles de dessin des poutres : détails types (16G101-1, pages 84 à 90)

Longueurs, ancrages, étriers. Pour l'écriture en plan (集中标注, 原位标注) : [16G101-1-poutres-dalles.md](16G101-1-poutres-dalles.md).

Source, édition et symboles : voir [README.md](README.md). Ancrages et recouvrements : [16G101-1-ancrages-recouvrements.md](16G101-1-ancrages-recouvrements.md).

`hc` côté du poteau dans le sens du portique, `hb` hauteur de la poutre, `h0` hauteur utile.
`ln` à un appui intermédiaire = la plus grande des deux portées libres voisines.

---

## 1. Poutres de portique KL et WKL : barres [p. 84-85]

| Barres | Règle |
|---|---|
| Haut, arrêtées, 1er lit / 2e lit | `ln/3` / `ln/4` depuis le nu |
| Haut, barres de montage | recouvrement 150 |
| Haut, barres continues plus petites | recouvrement `llE` |
| Bas, appui intermédiaire | ≥ laE et ≥ 0,5 hc + 5d |

Appui de rive, trois solutions :

| Solution | Condition |
|---|---|
| Droit | ≥ laE et ≥ 0,5 hc + 5d |
| Crochet | jusqu'à l'intérieur des barres extérieures du poteau, ≥ 0,4 labE + 15d |
| Plaque | jusqu'à l'intérieur des barres extérieures du poteau, ≥ 0,4 labE |

- **`WKL`, toiture** : les barres du **haut** suivent les détails de tête de poteau (p. 67, voir [16G101-1-poteaux.md](16G101-1-poteaux.md) § 5), avec les barres d'angle. Les trois solutions ci-dessus ne valent que pour les barres du bas.
- Jonctions, à diamètre égal : haut dans le tiers central de la travée ; bas à moins de `ln/3` de l'appui ; ≤ 50 % par section.
- Barres du bas qui ne peuvent pas s'ancrer dans le poteau : recouvrement ≥ llE **hors du nœud**, à au moins 1,5 h0 du poteau, dans la travée au plus petit diamètre.
- Poteau du haut plus petit : ancrage des barres du haut compté depuis le nu du poteau du haut ; barres du bas, depuis le nu du poteau du bas.

## 2. Appui intermédiaire avec décalage [p. 87]

`Δh` = différence de niveau entre les deux poutres.

| Cas | Règle |
|---|---|
| Δh/(hc − 50) ≤ 1/6 | barres continues, légèrement pliées |
| Δh/(hc − 50) > 1/6 | barres coupées. La barre qui bute sur la face opposée : ≥ 0,4 labE + crochet 15d. L'autre : droite ≥ laE et ≥ 0,5 hc + 5d |
| `WKL`, dessus décalé | barres de la poutre haute pliées vers le bas, `laE` sous le dessus de la poutre basse ; barres de la poutre basse droites ≥ laE et ≥ 0,5 hc + 5d |
| Largeurs différentes, axes décalés, nombre de barres différent | barres en trop pliées dans le poteau : ≥ 0,4 labE + 15d (`WKL`, barres du haut : `laE` vers le bas) |

Droit partout où le poteau est assez large.

## 3. Étriers [p. 88]

| Classe parasismique | Zone resserrée depuis le nu du poteau |
|---|---|
| I | ≥ max(2 hb ; 500) |
| II, III, IV | ≥ max(1,5 hb ; 500) |

- Premier étrier à 50 du nu. Poteau rond ou oblique : 50 depuis le point où la poutre se dégage entièrement du poteau.
- Bout de `KL` porté par une poutre principale : pas de zone resserrée obligatoire ; le concepteur donne les étriers.
- Même règle quand la poutre s'appuie sur un voile dans son plan.
- Poutre courbe : longueur développée sur l'axe, espacement mesuré côté convexe.

**Étriers ajoutés au droit d'une poutre secondaire** : zone de largeur 3b + 2h1, avec b = largeur de la secondaire et h1 = distance entre le bas de la secondaire et le bas de la principale. Premier à 50 de la secondaire. Les étriers courants **restent en place**. Croisement oblique : voir la figure de la page 88.

**Barres de suspension (吊筋)** : partie basse b + 2 × 50 ; bouts hauts 20d ; pente 45° si hb ≤ 800, 60° si hb > 800.

## 4. Goussets [p. 86]

- Barres inclinées ancrées `laE` à chaque bout.
- Zone resserrée = longueur du gousset + c3, avec c3 ≥ max(2 hb ; 500) en classe I, max(1,5 hb ; 500) en classes II à IV.
- Gousset horizontal sans armature notée : un lit de barres inclinées en haut et en bas, même diamètre que les barres de la poutre, espacement ≤ 200.
- Étriers du gousset : comme en bout de poutre.
- Le détail du gousset vertical suppose qu'il compte dans le calcul.

## 5. Poutres hors portique L et Lg [p. 89]

| Barres | `L` (articulé) | `Lg` (traction pleinement utilisée) |
|---|---|---|
| Haut, rive, ancrage | ≥ 0,35 lab + crochet 15d | ≥ 0,6 lab + crochet 15d |
| Haut, rive, longueur en travée | `ln1/5` | `ln1/3` |

- Droit possible si ≥ la.
- Haut, appui intermédiaire : `ln/3`. Barres de montage : recouvrement 150.
- Bas : 12d (nervuré), 15d (lisse). Si la place manque : crochet 135° avec 5d droit, longueur dans l'appui ≥ 7,5d (nervuré) ou ≥ 9d (lisse).
- Poutre en torsion : barres du bas et barres `N`, ≥ 0,6 lab + crochet 15d, ou droites ≥ la ; appui intermédiaire ≥ la.
- Jonctions : haut dans le tiers central ; bas à moins de `ln/4` de l'appui (`ln/3` pour `KL`) ; ≤ 50 %.
- Premier étrier à 50. Pas de zone resserrée dessinée.

## 6. Barres du bas arrêtées avant l'appui [p. 90]

- Arrêt à `0,1 ln` du nu. **Jamais les barres d'angle.**
- Interdit pour les poutres de transfert et les poutres plates de portique.

## 7. Barres de côté et épingles [p. 90]

- Barres de côté sur les deux faces dès que `hw ≥ 450`, espacement ≤ 200. `hw` = hauteur utile, moins l'épaisseur de dalle pour une poutre en T (GB 50010).
- `G` : recouvrement et ancrage 15d. `N` : `ll` ou `llE`, `la` ou `laE`, ancrées comme les barres du bas.
- Des barres `N` plus grosses que les `G` prévues peuvent les remplacer.
- Épingles : Ø6 si b ≤ 350, Ø8 si b > 350 ; espacement double de celui des étriers en zone courante ; rangs décalés s'il y en a plusieurs.
