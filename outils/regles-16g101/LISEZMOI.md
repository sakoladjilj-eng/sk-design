# Règles 16G101-1 dans SK DESIGN

Ce dossier ajoute à `nouveau/index.html` les règles stockées dans `docs/regles/`. Il est déjà appliqué à la version 12. Il sert à le refaire sur une version suivante, assemblée ailleurs.

## Poser les règles

```bash
# sur le fichier assemblé
python3 outils/regles-16g101/appliquer.py nouveau/index.html

# ou sur les modules .js d'origine, avant l'assemblage
python3 outils/regles-16g101/appliquer.py --sources dossier-des-modules
```

En mode `--sources`, l'outil écrit aussi `regles16.js` : l'assembler juste avant le commentaire `/* ---------- démarrage ---------- */`.

- Chaque retouche remplace un texte exact. S'il manque ou se répète, rien n'est écrit et la retouche est nommée : le code a changé à cet endroit, la reprendre à la main.
- Une retouche déjà faite est ignorée. Lancer l'outil deux fois donne le même fichier.
- Après la pose, changer la version à l'identique dans `nouveau/index.html` (`<meta name="skv" …>`) et dans `nouveau/sw.js` (`const V`), sinon les appareils gardent l'ancienne page.

## Fichiers

| Fichier | Rôle |
|---|---|
| `appliquer.py` | les 120 retouches du code existant, chacune avec son nom |
| `regles.js` | le module ajouté : symboles, barres de peau, page de lecture 平法, tableaux de règles, traductions |
| `skacier.ttf` | police des symboles ⏀ ⏂ ⏁, mise dans la page, les PDF et les Word |
| `police.py` | dessine cette police (`python3 police.py skacier.ttf`, avec `fonttools`) |

## Ce qui est ajouté

1. **Symboles d'acier.** Φ = HPB300, ⏀ = HRB400, ⏂ = HRB335, ⏁ = HRB500, selon la nuance choisie. Dans les données, tout reste écrit `Φ` : le symbole n'est posé qu'à l'affichage. Un texte déjà écrit par nuance porte `data-noac` et n'est plus converti. `data-ac="d"`, `"l"` ou `"e"` dit s'il s'agit d'une barre de dalle, d'une barre longitudinale ou d'un étrier.
2. **Barres de peau du Modèle 2** (hw ≥ 450) : calcul, plan (`G4⏀10`), coupe, 3D, nomenclature, épingles, vérification.
3. **Écritures 平法** lues : niveau `(-0.100)`, `2(-2)/4`, goussets `Y`, en-têtes `JZL` `XL` `WB` `XB`, `B:` / `T:` des dalles. Ce que le Modèle 1 ne sait pas calculer est dit, avec la page de l'atlas.
4. **Deux lits en bas** écrits du haut vers le bas : `6⏀25 2/4`, comme l'atlas p. 30.
5. **Origine des règles.** Chaque élément des six modèles a un tableau : règle, article GB et page de l'atlas, calcul avec les nombres du projet, résultat. Même tableau dans les notes de calcul.
6. **Nomenclature** : colonne « Acier » et récapitulatif par nuance et par diamètre.

## Ajouter une règle

Une ligne de tableau s'écrit `[règle, article GB ou '—', page de l'atlas, calcul, résultat, état]`. État : `ok` respecté, `wn` à noter, `i` information. Les fonctions `r116` à `r316` et `rn16` rassemblent les lignes de chaque modèle ; `po16`, `kz16` et `da16` donnent celles d'une poutre, d'un poteau et d'une dalle.
