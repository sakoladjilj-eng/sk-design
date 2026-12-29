# SK DESIGN

Logiciel de calcul de planchers en béton armé selon les normes chinoises (FR / EN / 中文). Chaque version tient dans un seul fichier HTML.

- `index.html` (racine) : version 6.5 figée, ne jamais la modifier.
- `nouveau/` : version en cours, assemblée à partir de `sources/`. Ne pas la modifier à la main.
- `sources/` : les modules et l'assemblage. Tout changement se fait ici ; lire `sources/LISEZMOI.md`.

## Règles de dessin

Avant de toucher aux plans de ferraillage 平法 (poutres, dalles, poteaux, voiles, nomenclature), lire `docs/regles/README.md` : il indique le fichier à ouvrir pour chaque élément. Ce sont les règles chinoises de dessin à respecter. Les écarts connus du logiciel sont dans la section 12 de `docs/regles/16G101-1-poutres-dalles.md`.

Le code de ces règles (symboles d'acier, barres de peau, lecture 平法, tableaux « Règles du code ») est dans `outils/regles-16g101/` ; il est déjà posé dans `sources/v5/` depuis la version 16.

Le dépôt est public : ne pas y mettre de photos ni de copies des atlas et des normes, seulement des règles reformulées avec leur page.
