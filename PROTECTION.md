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

## 23/12/2026 : cours de 3e année dans le lecteur (neuro, pharmaco, anapath, immuno)
`mod/<module>/cours/*.pdf.x` est chiffré avec une clé propre aux cours du module. Cette clé n'est pas dans Firebase : elle est
dans le champ `cck` du paquet chiffré du module, complet (`mod/<module>.enc`) ET d'essai (`mod/<module>-essai.enc`).
Donc : abonné ou essai gratuit = cours lisibles et surlignables ; compte sans accès = rien. Aucune clé à installer dans admin.html.
NE PAS chiffrer ces cours avec `protect.py` (mauvaise clé). L'ancien fichier `cles-cours-3a.json` ne sert plus.
Recherche dans les cours : champ `ctext` des mêmes paquets = {cours: [[page, texte], …]}.
Toute reconstruction d'un paquet (complet ou essai) doit garder `cck` et `ctext`.
Surlignages : `mt_chl_<module>` = `début-fin-couleur` ou `#x,y,l,h-couleur` ; les anciens numéros de lignes restent lus.
Cours remplacé : augmenter `cv` du module dans `RES` (sinon les appareils gardent l'ancien fichier) et refaire son `ctext`.

## 23/12/2026 : Endocrinologie (5e année) nouvelle génération
Explications au format neuro (titres, étapes numérotées, astuces en carte). Captures du cours = slide entière (`mod/endo/of3/`),
captures du livre « Endocrinologie en poche » (`mod/endo/kp3/`), avec la lettre de la proposition ; fichiers `.x` dans annee5 (clé `secret/endo`).
Le livre est lisible dans la plateforme (Drive promo → Livre), sans téléchargement : `mod/endo/cours/poche.enc`, chiffré avec la clé texte `tendo`.

## 24/12/2026 : module Psychiatrie (5e année)
Module `psy` (120 QCM à combinaisons, 2 variantes de 60 dont 50 communes), générés à partir des notes QCM de la 2e rotation 2025/2026.
Clés `secret/tpsy` (texte) et `secret/psy` (captures), installées depuis admin.html → « Installer ». Règles Firebase : comme `tendo` et `endo` (pack 5e année).
Captures du livre « Psychiatrie en poche » : `mod/psy/kp3/*.x`, dans annee5. Une remarque (`warn`) qui commence par « QCM générés » s'affiche avant la réponse.

## 24/12/2026 : module Pneumo-phtisiologie (4e année, premier module de l'année)
Module `pneumo` (118 QCM : 2023/2024 = 60, 2022/2023 = 58 ; Q55 et Q56 de 2022/2023 absentes, page manquante au scan).
Clés `secret/tpneumo` (texte) et `secret/pneumo` (captures `mod/pneumo/of3/`, images des sujets `imgs.json`), installées depuis admin.html → « Installer ».
Règles Firebase : comme `tdigest` et `digest`, avec `exp/4`. Fichiers dans ce dépôt (pas dans annee5/annee6).
Cours du lecteur `mod/pneumo/cours/*.pdf.x` : clé `cck` du paquet, comme en 3e année. NE PAS les chiffrer avec protect.py.
Pack 4e année en vente depuis le 24/12/2026 : 400 DA (ancien prix 600), essai gratuit 4 jours.

## 24/12/2026 : module Maladies infectieuses (4e année)
Module `infec` (159 questions : 2025/2026 P1 = 50, P2 = 50, 2022/2023 = 39, 2019/2020 = 20, dont 15 QROC et 1 association).
P2 reprend les 50 questions de P1 avec les propositions dans un autre ordre (étiquette de répétition). Corriger une question de P1 = corriger aussi celle de P2.
Sujet 2025/2026 : Q51 à Q60 absentes (page manquante au scan) ; Q50 : propositions D et E ajoutées (absentes du scan).
Clés `secret/tinfec` (texte) et `secret/infec` (captures `mod/infec/of3/`), installées depuis admin.html → « Installer ».
Règles Firebase : comme `tpneumo` et `pneumo`. Cours du lecteur `mod/infec/cours/*.pdf.x` : clé `cck` du paquet, NE PAS les chiffrer avec protect.py.

## 24/12/2026 : module Neurologie (4e année)
Module `neuro4` (à ne pas confondre avec `neuro`, 3e année), corrections courtes, sans captures.
Pas d'essai gratuit (`notrial:1`).
Clés `secret/tneuro4` et `secret/neuro4`, installées depuis admin.html. Règles Firebase : comme `tcardio` et `cardio`.

Module `hemonco` (Hémato-oncologie, 4e année, 70 QCM : 2020/2021 = 20, 2022/2023 = 50). Clés `secret/themonco` (texte) et `secret/hemonco` (captures, à venir). Règles Firebase : comme `tcardio` et `cardio`.

Module `hge` (Gastro-entérologie, 4e année, 217 questions : 2023/2024 = 60, 2022/2023 = 50, 2021/2022 = 37, 2019 = 60, P1-2026 = 10 QROC). Clés `secret/thge` (texte) et `secret/hge` (captures, à venir). Règles Firebase : comme `tcardio` et `cardio`.

## Essai gratuit de la 4e année : `pneumo` et `infec` seulement
Extrait dans Firebase `/essai/<module>` (pas de fichier `-essai.enc`, pas de clé `e…`), créé par le bouton « Créer les essais » de admin.html : examen le plus ancien (2022/2023 pour `infec`) sans ses 10 dernières questions. À recréer après chaque modification de `mod/pneumo.enc` ou `mod/infec.enc`. La règle de `trial/mod` refuse le module tant que son extrait n'existe pas.

Module `uro` (Uro-néphrologie, 5e année, 149 questions : 2024/2025 P2 = 40, 2024/2025 P1 = 25, 2023/2024 = 20, 2022/2023 = 40, 2020/2021 = 24). Fichier `mod/uro.enc` dans le dépôt principal. Clés `secret/turo` (texte) et `secret/uro` (captures, à venir). Règles Firebase : comme `tpsy` et `psy` (pack 5e année).

Module `ortho` (Orthopédie-Rhumatologie, 5e année, 189 questions : Promo 2020 Février = 34, Juin = 35, Promo 2019 = 50, Rattrapage 2019 = 30, Promo 2018 = 40). Fichier `mod/ortho.enc`. Clés `secret/tortho` (texte) et `secret/ortho` (captures, à venir). Règles Firebase : comme `turo` et `uro` (pack 5e année).

## 24/12/2026 : Pack 1re année, tout en anglais (premier module : Biochemistry)
Modules de 1re année : `y:1` et `en:1` dans `MODS`. `en:1` affiche l'interface en anglais (dictionnaire `EN1`, règles `EN1R`, juste avant le dernier `render()`), sans toucher aux autres années.
Tout nouveau texte français de l'interface doit être ajouté dans `EN1`, sinon il reste en français dans ces modules.
Module `biochem` (149 questions : 2023/2024 P1 = 40 avec corrigé officiel, rattrapages 2021 = 40, 2020 = 40, 2019 = 29). Clés `secret/tbiochem` (texte) et `secret/biochem` (figures `mod/biochem/imgs.json`).
Les clés des 10 modules prévus sont dans un seul fichier `cles-1re-annee.json`. Règles Firebase : comme `thge` et `hge`, avec `exp/1`.

Pack complet publié le 24/12/2026 : 10 modules (`biochem`, `cyto`, `anato`, `embryo`, `physio`, `histo`, `ssh`, `biophy`, `biostat`, `chimie`), 771 questions au lancement (1 077 depuis le 25/12/2026 : histologie passée de 20 à 127, anatomie de 116 à 208, physiologie de 70 à 177), 1000 DA depuis le 25/12/2026 (700 DA au lancement), sans prix barré ni essai (`PACKS[1]={price:1000}`). Captures de cours chiffrées dans `mod/<id>/of3/*.webp.x` (clé `secret/<id>`), aucune pour biochimie, biophysique, biostatistique et chimie. Les validations Firebase de `pay` et `rcpt` doivent accepter `y1`.

Depuis le 26/12/2026 : `biophy`, `biostat` et `chimie` retirés du pack (fichiers `mod/` supprimés, leurs clés dans Firebase ne servent plus) ; prix 700 DA (`PACKS[1]={price:700}`) ; 7 modules, 43 examens, 1 139 questions (embryologie passée de 97 à 207, biochimie de 149 à 227). Banques sources gardées hors du dépôt.

## 25/12/2026 : anti-partage de compte (à garder dans toute nouvelle version d'index.html)
Un compte = 1 téléphone + 1 tablette + 1 ordinateur (`users/<uid>/dev/<tel|tab|pc>`), et une seule session
active (`users/<uid>/sess`) : une nouvelle connexion déconnecte l'autre appareil. Code : bloc « Anti-partage »
d'index.html (`devGate`, `devWatch`, écrans `devfull` et `kicked`). L'étudiant peut changer lui-même 2 fois
d'appareil, puis 1 fois tous les 30 jours ; sinon admin.html → « Appareils ✕ ». admin.html signale les
« partages probables » (4 prises de session ou plus en 7 jours). L'administrateur n'est jamais concerné.
Règles Firebase à ajouter sous `users/$uid` :
    "dev":  { "$t": { ".write": "auth != null && auth.uid === $uid && ($t === 'tel' || $t === 'tab' || $t === 'pc')" } },
    "sess": { ".write": "auth != null && auth.uid === $uid" }

## 25/12/2026 : Endocrinologie (5e année), examen « 2025/2026 (rattrapage) »
Clé d'examen `2026r`, 40 QCM : 29 du 2025/2026 (P1) et 11 des examens passés (Q1, 2, 8, 12, 15, 16, 17, 19, 20, 29, 37). Mêmes captures que les questions d'origine.
Corriger une de ces questions = corriger aussi sa copie du rattrapage. Une remarque (`warn`) qui commence par « Sujet reconstitué » s'affiche avant la réponse.

## 26/12/2026 : contenus retirés
Les cours et captures d'un enseignant (sensibilité en neuro, une capture en maladies de système) ont été retirés à la demande du responsable.
Ne pas les remettre. `sensex` et `senstr` sont maintenant les « Résumé ATP academy » (examen neurologie, troubles sensitifs) : fichiers, captures `of3/atp_*` et `ctext`.
Champ `hv` de `RES` : version d'un document remplacé (les anciens surlignages ne s'affichent plus dessus).

Biochimie, suite du 26/12/2026 : 3 séances de TD ajoutées comme sessions (`bctd3-` TD 3 « Structure of carbohydrates », `bctdr-` « Glycolysis and its regulation », `bctds-` « Glycolysis MCQ »), 284 questions, 9 sessions. Les TD n'ont pas de corrigé officiel. Le module a maintenant des captures de cours chiffrées (`mod/biochem/of3/*.x`, clé `secret/biochem`). Pack : 46 sessions, 1 196 questions. Aucune clé nouvelle à importer.

Ajouts du 26/12/2026 (soir) : cyto +4 examens (`cye25b-`, `cye24a-`, `cye23b-`, `cye23a-`), physio +1 (`phpx1-`), histo +1 séance (`hitd-`), ssh +2 (`sss21-`, `ssdeo-`), biochem +2 TD de lipides (`bctl1-`, `bctl2-`). SSH `ssu1-` renommé 2019/2020 et aligné sur la grille officielle du 06/01/2020. Pack : 56 sessions, 1462 questions. Aucune clé nouvelle à importer.

Ajout du 27/12/2026 : biochem 2024/2025 P1 (`bce25-`, 20 questions sur 30, sans corrigé officiel). Biochem : 361 questions, 12 sessions. Pack : 57 sessions, 1482 questions. Aucune clé nouvelle à importer.

Ajout du 27/12/2026 (2) : biochem 2025 (`bce25x-`, 10 questions, dont une en 7 parties, soit 16) et 2024, extrait (`bce24x-`, 5 questions sur 20). Sans corrigé officiel. Biochem : 382 questions, 14 sessions. Pack : 59 sessions, 1503 questions. Aucune clé nouvelle.

## 26/12/2026 : 2e année, premier module (Endocrinology and Reproduction), tout en anglais
Module `endo2` (`y:2`, `en:1`), à ne pas confondre avec `endo` (5e année) et `endo3` (3e année). 187 questions, 4 sessions : 2020/2021 (`e21`, 60), examen sans date (`eu`, 60), QCM d'anatomie (`an`, 24), TD de biochimie (`td`, 43).
Clés `secret/tendo2` (texte) et `secret/endo2` (captures `mod/endo2/of3/`, schémas `mod/endo2/imgs.json`), fichier `cles-2e-annee.json`, installées depuis admin.html → « Installer ». Règles Firebase : comme `tbiochem` et `biochem`, avec `exp/2`.
Pack 2e année encore « bientôt » (`PACKS[2]={soon:1}`). Au moment de la vente : mettre le prix dans `PACKS[2]`, ajouter le pack dans bienvenue.html et accepter `y2` dans les validations Firebase de `pay` et `rcpt`.

Ajout du 27/12/2026 (3) : biochem TD 1 (`bctg1-`, 27 QCM + 1 exercice) et TD 2 (`bctg2-`, 24 QCM ; Q18 à Q24 et Q30 à Q32 absentes du fichier). Sans corrigé officiel. 40 questions nouvelles, 12 déjà en banque. Biochem : 434 questions, 16 sessions. Pack : 61 sessions, 1555 questions. Aucune clé nouvelle.

Ajout du 27/12/2026 (4) : cyto 2025/2026 (`cye26-`, 25 questions sur 30) et rattrapage 2023, extrait (`cye23r-`, 5 questions sur 29), depuis des captures, sans lettres du corrigé officiel. 26 questions nouvelles. Cyto : 311 questions, 12 sessions. Pack : 63 sessions, 1585 questions. Aucune clé nouvelle.
