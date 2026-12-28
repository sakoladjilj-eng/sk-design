# Règles chinoises de dessin du béton armé

Règles à respecter pour dessiner les plans de ferraillage 平法 dans SK DESIGN, ou à la main. Tirées de l'atlas chinois **16G101-1**, pages 29 à 90.

## Où chercher

| Je dessine… | Fichier | Pages |
|---|---|---|
| une poutre ou une dalle sur poutres : comment l'écrire en plan | [16G101-1-poutres-dalles.md](16G101-1-poutres-dalles.md) | 29 à 44 |
| un plancher sans poutres, un chapiteau, une trémie, un renfort de dalle | [16G101-1-planchers-sans-poutres.md](16G101-1-planchers-sans-poutres.md) | 45 à 55 |
| n'importe quel élément : enrobage, ancrage, recouvrement, crochets, espacements | [16G101-1-ancrages-recouvrements.md](16G101-1-ancrages-recouvrements.md) | 56 à 62 |
| un poteau | [16G101-1-poteaux.md](16G101-1-poteaux.md) | 63 à 70 |
| un voile, un linteau, un mur de sous-sol, une ouverture dans un voile | [16G101-1-voiles.md](16G101-1-voiles.md) | 71 à 83 |
| une poutre : longueurs des barres, nœuds, étriers | [16G101-1-poutres-details.md](16G101-1-poutres-details.md) | 84 à 90 |

## Codes des éléments

| Code | Élément | Code | Élément |
|---|---|---|---|
| `KL` | poutre de portique | `KZ` | poteau de portique |
| `WKL` | poutre de portique en toiture | `QZ` | poteau sur voile |
| `L`, `Lg` | poutre hors portique | `LZ` | poteau sur poutre |
| `JZL` | poutres croisées | `XZ` | noyau de poteau |
| `KBL` | poutre plate de portique | `YBZ` | élément de rive de voile, renforcé |
| `LB` | dalle de plancher | `GBZ` | élément de rive de voile, courant |
| `WB` | dalle de toiture | `AZ`, `FBZ` | poteau noyé, contrefort de voile |
| `XB` | dalle en porte-à-faux | `LL`, `LLk` | linteau de voile |
| `ZSB`, `KZB` | bandes de plancher sans poutres | `AL` | poutre noyée (voile ou dalle) |
| `DWQ` | voile extérieur de sous-sol | `BKL` | poutre de rive d'un voile |

## Symboles

| Symbole | Sens |
|---|---|
| `Φ` / `⏀` | acier lisse HPB300 / acier HRB400 |
| `d` | diamètre de la barre |
| `lab`, `la` | ancrage de base, ancrage |
| `ll` | recouvrement |
| indice `E` | valeur parasismique : `labE`, `laE`, `llE` |
| `ln` | portée libre |
| `[p. 45]` | page de l'atlas |

Longueurs en mm, niveaux en m. Les classes parasismiques I à IV sont les classes chinoises (抗震等级).

## Avant de s'en servir

- **Édition** : ces pages viennent de 16G101-1, en anglais. L'édition suivante est 22G101-1, celle que SK DESIGN cite. **Comparer chaque règle à 22G101-1** avant de la coder ou de l'utiliser sur un chantier.
- **Source** : pages lues sur des photos. Les règles sont reformulées ; les figures ne sont pas reproduites. En cas de doute, ouvrir l'atlas à la page indiquée.
- **Vérifié par calcul** : les tableaux d'ancrage et de recouvrement (p. 57, 58, 60, 61) et le tableau des poteaux (p. 66).
- Une exigence du projet ou de la norme passe avant un détail type.

## Pages qui manquent

- **Avant la page 29** : règles générales, écriture en plan des poteaux et des voiles, tableau des types de poutres.
- **Après la page 90** : suite des poutres (dont porte-à-faux), détails des dalles, des planchers sans poutres et des chapiteaux. Pages citées dans les règles : 99, 100, 103, 105 et 106.
