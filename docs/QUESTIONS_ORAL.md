# Questions pour l’oral

**Pourquoi figer les sources à chaque pas ?** Sur A—B—C, si A infecte B au pas 1, C ne peut être atteint par B qu’au pas 2. Cette règle rend la vitesse de propagation explicite.

**Pourquoi une graine seule ne suffit-elle pas avec un générateur séquentiel ?** Une action peut supprimer un tirage et décaler tous les suivants. Ici chaque tentative utilise la graine, le pas et les deux extrémités orientées. Un contact indépendant conserve son tirage.

**Pourquoi B orange peut-il être infecté ?** L’isolement bloque les connexions, tandis que l’infection détermine l’état des fichiers. Le journal et la fiche machine exposent les deux propriétés.

**Une restauration garantit-elle un poste sain à la fin du pas ?** Elle répare les fichiers et reconnecte le poste avant les contacts. Un voisin encore infecté peut immédiatement le toucher à nouveau.

**Comment calculer la disponibilité ?** Sur quatre pas, si le service est interrompu aux deux premiers, il est disponible 2/4, soit 50 %. L’initialisation au pas 0 est hors mesure.

**Pourquoi isoler A sur la chaîne ?** Dans les deux plans, A est l’unique poste touché. Le journal de l’isolement de B indique une interruption, alors que le blocage à la source conserve les huit pas de service.

**Comment juger un plan qui réduit les infections mais coupe le service ?** Chiffrer les deux écarts, retrouver leurs causes et demander quelle interruption est acceptable. Le seul compteur des touchés ne fournit pas cette préférence.

**Comment prouver la généralisation ?** Importer un graphe avec un relais et un sommet déconnecté. Annoncer les postes atteignables, exécuter deux décisions, puis vérifier les contacts bloqués et l’intégrité du sommet déconnecté.

**Quelle hypothèse changer pour modéliser un service dépendant d’un relais ?** Ajouter des clients et un critère de chemin disponible vers le serveur après chaque pas. Le modèle actuel mesure la santé et l’isolement du seul hôte.

**Quelle a été l’assistance extérieure ?** Codex a produit le code, les tests et le support de démonstration. Chacun explique son expérience reproduite, ses observations et ses contributions personnelles.
