# Contenus protégés

Les captures (`of2/`, `kp2/`…), les cours (`cours/*.pdf`), les PDF de synthèse et les fichiers
`imgs.json`, `oimg2.json`, `tmpimg.json`, `courses.json` ne sont **jamais** publiés en clair.
Chaque fichier est stocké chiffré sous le nom `fichier.x` ; le service worker (`sw.js`) le
déchiffre dans le navigateur avec la clé de l'année, que Firebase ne donne qu'aux abonnés.

Les pages continuent d'utiliser le nom normal (`mod/gygy/of2/o_x.png`) : rien à changer dans les données.

**Avant chaque commit** qui ajoute une capture, un cours ou un PDF :

    MEDLAGH_K5=<clé 5e> MEDLAGH_K6=<clé 6e> python3 tools/protect.py .

Modules de 5e année (gygy, pedia) : clé `secret/5`. Tout le reste : clé `secret/6`.
Ne jamais mettre une clé dans le dépôt.
