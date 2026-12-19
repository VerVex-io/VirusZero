# Lire le code

Commencer par Backend/scenarios/lineaire.json. Les sommets sont des identifiants et chaque paire définit une connexion bidirectionnelle. La propriété strategies propose des plans à comparer. Une simulation interactive démarre sans décision.

1. **models/validation.js** vérifie les bornes numériques, les références, l’unicité des identifiants et des liens. Pour repérer aussi le doublon B–A d’un lien A–B, le validateur trie une copie de la paire.
2. **simulation/engine.js** construit de nouveaux objets de poste à chaque exécution. La Map byId évite de rechercher un poste à chaque contact. Au début d’un pas, le Set sources fixe les émetteurs autorisés. Sans cette copie, une machine infectée en cours de boucle pourrait propager sur plusieurs liens en un seul pas.
3. **simulation/random.js** associe à chaque tentative un nombre stable. Supprimer une tentative par isolement conserve le tirage suivant sur un autre lien. Le choix de SHA-256 fournit ici une fonction déterministe à clé d’événement. Aucun fichier n’est chiffré.
4. **services/statistics.js** compte les historiques non vides pour le cumul des touchés. Après réinfection d’un même sommet, l’historique s’allonge et le cumul reste stable. Le calculateur distingue la disponibilité instantanée de sa moyenne temporelle.
5. **services/journal.js** construit des lignes de même schéma. Le moteur capture l’état avant la mutation puis mesure l’impact sur le service. Un contact bloqué laisse une preuve même sans changement d’état.
6. **controllers/lab.js** appelle deux fois simulate pour comparer. Le serveur utilise une copie reconstruite pour chaque décision. **hooks/useLab.js** sérialise les commandes de lecture et les actions. Le navigateur redemande un préfixe au serveur à chaque pas.
7. **pages/Compare.jsx** cherche les événements présents dans un seul journal avec une signature sur le temps, le type, le lien, les états, la cause, le résultat et l’impact. Le numéro séquentiel est local à chaque journal et peut se décaler.
8. **components/Topology.jsx** crée le graphe lors du changement de scénario, puis actualise les couleurs lors des changements d’état. **components/Trend.jsx** trace le nombre actif observé à la fin de chaque pas.

Pour N postes, E liens, T pas et D décisions, le tri initial des contacts coûte O(E log E). La boucle principale coûte O(T × (N + E + D)), hors longueur des chaînes. Le journal grandit avec le nombre de contacts observés. Le rejeu complet simplifie le diagnostic et borne les performances sur des parcs plus grands.
