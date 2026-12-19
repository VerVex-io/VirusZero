# Virus Zéro | Cyber Defense Simulator

**P2 · Sécurité informatique · ESSTHS · 3LI · 2026/2027**  
Responsable du module : Ala Eddine Kharrat.

Le laboratoire permet d’observer un incident fictif, d’agir avant les contacts et de comparer deux décisions sur le même parc. Les identifiants représentent des sommets de graphe. Les fichiers fictifs sont deux objets en mémoire par sommet. La simulation fonctionne localement.

## Installation et lancement

Depuis la racine du dépôt avec Node.js 22.12 ou ultérieur et npm :

```powershell
npm install
npm run dev
```

Ouvrir [la console](http://127.0.0.1:5173). Vite relaie les requêtes vers [le catalogue de l’API](http://127.0.0.1:3001/api/scenarios). Ctrl+C arrête les deux processus. Pour servir l’application compilée via Express :

```powershell
npm run build
npm start
```

Arrêter auparavant le serveur de développement. La console compilée se trouve sur http://127.0.0.1:3001. Après installation, l’application utilise uniquement des ressources locales.

## Organisation et technologies

| Dossier | Responsabilité |
|---|---|
| Frontend/src | React, React Router, Axios, vues en français et CSS adaptatif |
| Frontend/src/components | Graphe interactif Cytoscape.js, courbes Chart.js, contrôles et icônes Lucide React |
| Backend/src | API Express, validation des entrées, moteur indépendant, journal et statistiques |
| Backend/scenarios | Deux parcs JSON et scénarios importés dans custom/ |
| Backend/tests | Tests du moteur, tests HTTP avec node:test et génération des preuves |
| exports | Traces reproductibles des deux démonstrations |
| docs | Architecture, guide, validation, explication du code, oral et script vidéo |

## Règles du modèle

1. Au pas 0, infecter chaque poste choisi dans **Configurer le réseau**. Le champ JSON `initial` accepte un identifiant ou une liste non vide d’identifiants distincts, par exemple `["A","C"]`. Chaque poste produit sa propre entrée de journal et ses deux fichiers passent de « Intact » à « Altéré ». L’état initial ne contribue pas au dénominateur de disponibilité.
2. Pour chaque pas de 1 à la durée, appliquer les décisions prévues dans leur ordre de saisie. Isoler coupe les contacts entrants et sortants et conserve l’infection. Restaurer nettoie, répare les deux fichiers et reconnecte immédiatement. Une restauration peut viser tout poste et expose à une nouvelle infection dès ce pas.
3. Figer les émetteurs infectés, puis visiter les liens orientés par ordre lexicographique (source, destination). Chaque voisin encore sain peut recevoir une tentative par émetteur actif. Après le premier succès, le poste est infecté et les autres tentatives vers lui sont ignorées. Un nouvel infecté commence à émettre au pas suivant.
4. Pour chaque contact admissible, calculer SHA-256 sur le JSON compact du quadruplet [graine, pas, source, destination]. Lire les 32 premiers bits en grand-boutiste et diviser par 2³². Transmettre si le résultat est strictement inférieur à la probabilité. La graine et l’adresse du contact fixent le tirage même si une décision supprime un contact ailleurs.
5. Le service fonctionne quand son hôte est sain et connecté au sens « non isolé ». Il reste accessible dans le modèle même si un relais distant est isolé. L’infection de l’hôte interrompt le service. Mesurer après les contacts de chaque pas. Disponibilité = 100 × (pas écoulés − pas indisponibles) / pas écoulés. Au pas 0, afficher « — ».
6. Compter chaque poste avec un historique d’infection non vide une seule fois. « Sains » inclut tous les postes actuellement indemnes. « Restaurés » compte les postes distincts restaurés au moins une fois. Ces mesures peuvent se recouvrir avec « isolés ». Le pourcentage d’infection porte sur les infections actives.

## Scénarios et validation

**Réseau linéaire.** A—B—C, source A, service B, graine 2027, probabilité 1, durée 8. Prévoir un seul poste touché dans les deux cas. Isoler B au premier pas impose huit pas indisponibles. Isoler A maintient B disponible pendant les huit pas.

**Réseau d’entreprise.** Douze postes, dont deux relais, un poste d’administration, un serveur de fichiers et le serveur applicatif prioritaire. Comparer l’isolement du serveur applicatif à celui du poste RH initial. Le gestionnaire permet de créer, importer, dupliquer et exporter d’autres graphes.

```powershell
npm test
npm run test:ui
node Backend/tests/export-demo.js
```

Le test de parcours compile la console et utilise Chrome installé, un port libre et un catalogue temporaire. La variable CHROME_PATH permet de désigner un autre exécutable Chromium. Voir [la validation](docs/VALIDATION.md) pour les observations attendues et [le guide](docs/GUIDE_UTILISATEUR.md) pour les reproduire.

## Contrat REST

Préfixe /api. Envoyer Content-Type: application/json pour les POST. Un scénario comprend name, nodes, edges, initial, priority, seed, duration, probability et, facultativement, strategies. Une stratégie contient name et actions. Chaque décision contient time, node et type (isolate ou restore).

| Méthode et ressource | Entrée | Réponse |
|---|---|---|
| GET /scenarios | — | Catalogue des scénarios complets |
| POST /scenarios | Scénario JSON | 201, copie persistée sous identifiant de fichier généré |
| POST /simulation | {scenario, actions?, until?} | État final ou intermédiaire, séries et journal |
| POST /actions | {scenario, actions?, decision, until?} | Liste augmentée et exécution jusqu’au pas demandé |
| POST /comparaison | {scenario, left, right} | Deux exécutions complètes avec leurs traces |
| POST /journal/json ou /journal/csv | Même entrée que /simulation | Journal complet jusqu’au pas demandé |

Les clés de réponse d’une exécution sont time, nodes, stats, series et journal. Les erreurs de saisie renvoient 400 avec une propriété error. Une route API inconnue renvoie 404. Le corps JSON est limité à 128 Ko.

## Limites et assistance extérieure

Le modèle représente un seul service, des liens non orientés, une probabilité uniforme et des décisions aux frontières de pas. Les limites de 40 postes, 100 liens, 100 pas et 200 décisions par plan bornent le travail du serveur. Chaque requête recalcule le préfixe de simulation. Les scénarios enregistrés survivent au redémarrage. La lecture courante et les plans édités dans l’interface sont en mémoire. Exporter les traces utiles avant de recharger la page.

**Déclaration d’assistance.** J’ai choisi le projet Virus Zéro et défini plusieurs améliorations de l’interface, notamment le choix de plusieurs postes infectés au départ et la possibilité d’ajouter ou de supprimer des postes. J’ai aussi relevé que la vue d’ensemble faisait doublon avec la simulation. **OpenAI Codex** m’a accompagné dans la conception technique et a pris en charge l’écriture du code, de la documentation et des tests, ainsi que leur exécution.
