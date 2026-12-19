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
