# Contenus protégés

Les captures (`of2/`, `kp2/`…), les cours (`cours/*.pdf`), les PDF de synthèse et les fichiers
`imgs.json`, `oimg2.json`, `tmpimg.json`, `courses.json` ne sont **jamais** publiés en clair.
Chaque fichier est stocké chiffré sous le nom `fichier.x` ; le service worker (`sw.js`) le
déchiffre dans le navigateur avec la clé de l'année, que Firebase ne donne qu'aux abonnés.

Les pages continuent d'utiliser le nom normal (`mod/gygy/of2/o_x.png`) : rien à changer dans les données.

**Avant chaque commit** qui ajoute une capture, un cours ou un PDF :

    MEDLAGH_K5=… MEDLAGH_KPEDIA=… MEDLAGH_K6=… MEDLAGH_KSYS=… python3 tools/protect.py .

Une clé par module, pour pouvoir offrir l'essai d'un seul module :
gygy → `secret/5`, pedia → `secret/pedia`, ste et fichiers à la racine → `secret/6`, sys → `secret/sys`.
Ne jamais mettre une clé dans le dépôt.

## Version 2 (décembre 2026) : deux clés par module

Depuis la V2, chaque module a **deux** clés dans Firebase :

| Clé | Sert à | Exemple |
|---|---|---|
| `secret/<nom>` | captures, cours, PDF (`*.x`, service worker) | `secret/neuro`, `secret/5` (gygy), `secret/6` (ste) |
| `secret/t<nom>` | texte des QCM (`mod/<id>.enc`), livre `poche.enc`, corrections de l'éditeur | `secret/tneuro`, `secret/t5`, `secret/t6` |

Les règles Firebase donnent les deux clés d'un module seulement à : l'administrateur, un abonné
du pack de l'année (`users/<uid>/exp/<année>`), ou un essai en cours de ce module (`users/<uid>/trial`).

Pour travailler sur un module dans une nouvelle discussion : admin.html → « Télécharger les clés »,
joindre le fichier à la discussion. Pour un nouveau module : Claude crée les deux clés et donne un
fichier `cles-<module>.json`, à installer depuis admin.html → « Installer ».


## Version 2, 19/12/2026 : nouvelles clés des captures
Toutes les captures, cours et PDF (fichiers `.x`) ont été rechiffrés avec de nouvelles clés (`secret/<nom>`),
car les anciennes étaient passées dans des conversations. L'historique Git a été remis à zéro pour que les
anciens fichiers ne soient plus téléchargeables. Les clés ne sont jamais dans le dépôt.

## 20/12/2026 : fichiers de 5e et 6e année dans des dépôts séparés
GitHub Pages limite chaque site publié à 1 Go. Les dossiers `mod/gygy`, `mod/pedia`, `mod/endo` sont
désormais dans le dépôt **annee5** (servi à `medlagh.com/annee5/`), et `mod/ste`, `mod/sys` dans **annee6**
(`medlagh.com/annee6/`). Les pages gardent les mêmes adresses (`mod/pedia/of2/…`) : c'est le service worker
(`sw.js`, table `HOST`) qui va chercher le fichier `.x` dans le bon dépôt. Toute nouvelle capture d'un module
de 5e ou 6e année doit être chiffrée puis envoyée dans annee5 ou annee6, pas ici. La 3e année reste ici.

## 20/12/2026 : module Parasitologie (3e année)
Module `parasito` (95 QCM, 3 examens, corrections courtes, sans captures ni essai gratuit : `notrial:1`).
Clés `secret/tparasito` (texte) et `secret/parasito` (captures, inutilisée pour l'instant), installées depuis
admin.html → « Installer ». Les règles Firebase doivent donner ces clés aux abonnés du Pack 3e année.

## 21/12/2026 : module Microbiologie (3e année)
Module `micro` (248 questions, 6 examens, corrections courtes, sans captures ni essai gratuit : `notrial:1`).
Clés `secret/tmicro` (texte) et `secret/micro` (captures, inutilisée pour l'instant), installées depuis
admin.html → « Installer ». Règles Firebase : mêmes règles que `tendo3` et `endo3`.

## 22/12/2026 : commentaires nouvelle génération (neuro)
Une astuce qui commence par `!` s'affiche en carte à droite du commentaire (dessous sur téléphone) : `!Titre`, puis `X = sens`.
Dans le commentaire : `# Titre`, `1. étape`, `=> cause → effet`. Les captures `of3/` portent la lettre de la proposition justifiée.
`mod/neuro-essai.enc` (clé `eneuro`) doit être régénéré en même temps que `mod/neuro.enc`.

## 22/12/2026 : module Digestif et hématologie, UEI 4 (3e année)
Module `digest` (309 questions, 4 examens, corrections courtes, sans captures ni essai gratuit : `notrial:1`).
Clés `secret/tdigest` (texte) et `secret/digest` (captures, inutilisée pour l'instant), installées depuis
admin.html → « Installer ». Règles Firebase : mêmes règles que `tmicro` et `micro`.

## 22/12/2026 : anciens fichiers de 5e et 6e année retirés d'ici
Les fichiers `.x` de `mod/gygy`, `mod/pedia`, `mod/endo` (annee5) et `mod/ste`, `mod/sys` (annee6) ont été supprimés
de ce dépôt après comparaison (3 488 fichiers identiques). Seul `mod/pedia/cours/poche.enc` reste ici : l'application le lit à cette adresse.

## 22/12/2026 : cours de neuro et pharmaco dans le lecteur (3e année)
`mod/neuro/cours/*.pdf.x` (16 cours) est chiffré avec `secret/neuro` et `mod/pharma/cours/*.pdf.x` (26 cours) avec `secret/pharma` :
les clés de captures que les abonnés du Pack 3e année ont déjà (champ `ck` du module dans `RES`). `protect.py` prend les bonnes clés.
L'ancienne clé `parasito` (fichier `cles-cours-3a.json`) n'ouvre plus aucun cours : ne plus l'installer.
Sans la clé (essai gratuit), le cours s'ouvre dans le lecteur Google Drive.
Recherche dans les cours : champ `ctext` du paquet `mod/neuro.enc` et `mod/pharma.enc` = {cours: [[page, texte], …]}, jamais dans les paquets d'essai.
Toute reconstruction de ces paquets doit garder `ctext`, sinon la recherche affiche « pas encore disponible ».
Surlignages : `mt_chl_<module>` = `début-fin-couleur` ou `#x,y,l,h-couleur` ; les anciens numéros de lignes restent lus.
Cours remplacé dans le lecteur : augmenter `cv` du module dans `RES` (sinon les appareils gardent l'ancien fichier) et refaire son `ctext`.
