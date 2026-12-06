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
