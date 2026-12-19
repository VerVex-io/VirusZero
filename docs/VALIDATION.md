# Rapport de validation · P2 Virus Zéro

## Audit du cas A—B—C

Entrée commune : graine 2027, probabilité 1, huit pas, origine A et service sur B. Avant le premier pas, prévoir que couper l’une ou l’autre extrémité du lien A—B suffit à protéger B et C. L’isolement de B interrompt son service dès ce premier pas.

| Décision au pas 1 | Total distinct touché | Infections secondaires | Pas indisponibles | Disponibilité |
|---|---:|---:|---:|---:|
| Isoler B | 1 | 0 | 8/8 | 0 % |
| Isoler A | 1 | 0 | 0/8 | 100 % |

Les résultats ci-dessus viennent du moteur. Dans les deux traces, l’événement 1 est l’infection initiale de A à T0. Avec B isolé, l’événement 2 porte « Service interrompu ». L’événement 3 décrit le contact A → B à T1 et indique « Destination isolée ». Avec A isolé, le deuxième événement porte « Aucun » pour l’impact sur le service et le troisième indique « Source isolée ». Les contacts restent bloqués pendant les sept pas suivants. Dans ce cas précis, isoler A préserve le service à confinement égal. Les seules valeurs 1 et 1 ne permettent pas de choisir.

Traces complètes : [isolement de B](../exports/lineaire-1.json), [isolement de A](../exports/lineaire-2.json). Les exports CSV correspondants figurent dans le même dossier.

## Parc d’entreprise

Entrée commune : 12 postes, 13 liens, graine 2027, probabilité 0,65 et 16 pas. Le premier poste touché est PC-RH. Plusieurs chemins relient ce poste au serveur applicatif SRV-APP.

| Décision au pas 1 | Touchés | Actuellement infectés | Isolés | Restaurés | Service disponible |
|---|---:|---:|---:|---:|---:|
| Couper SRV-APP | 7 | 7 | 1 | 0 | 0/16 |
| Couper PC-RH | 1 | 1 | 1 | 0 | 16/16 |

Isoler le serveur protège ses fichiers mais l’interrompt et laisse les contacts du poste RH actifs. La décision au niveau de la source bloque ses deux contacts sortants. Ces résultats dépendent du graphe, de l’origine et de l’instant des interventions. [Journal du serveur isolé](../exports/entreprise-1.json) · [Journal du poste RH isolé](../exports/entreprise-2.json)

## Épreuve sur un graphe inédit

Le test moteur construit X—Relais, Relais—Y, Relais—Z et Y—Z, avec Solo déconnecté. Il fixe X comme origine et Y comme priorité. Avant de lancer, prévoir quatre postes atteints sans intervention. En isolant Relais au premier pas, prévoir X seul atteint et Y disponible à tous les pas. Le test vérifie ces deux exécutions et l’intégrité de Solo. Le guide fournit un autre graphe JSON importable.

## Vérification des exigences

| Exigence | Mise en œuvre et preuve reproductible |
|---|---|
| P. 11–12 · Parc et incident fictifs | Sommets, connexions, patient zéro et hôte de service dans chaque JSON. Le moteur transforme les objets en mémoire. |
| P. 12 · Fichiers et machine | Inspection des deux fichiers et de l’historique. Les tests vérifient altération, restauration et réinfection. |
| P. 12–13 · Graine et rejeu | Tirage déterministe par contact orienté. Tests de répétition, de variation de graine et de stabilité hors du lien isolé. |
| P. 13 · Isolement et restauration à un instant choisi | Décisions immédiates et planifiées, exécutées avant les contacts. Tests sur l’émission, la réception et la reconnexion. |
| P. 13 · Mesures comparées | Un scénario commun à deux plans. Séries temporelles, graphes, compteurs, disponibilité et interruption. |
| P. 13 · Deux démonstrations et export | Chaîne de 3 postes, entreprise de 12 postes. Export CSV et JSON testé via HTTP. |
| P. 14 · Graphe inédit | Test du relais et du sommet déconnecté. Test HTTP d’import d’un graphe à un seul sommet. |
| P. 14 · Expliquer la divergence | Lignes horodatées avec lien, cause, résultat, états et impact. La vue Comparaison expose les lignes propres à chaque plan. |
| P. 15 · Validation A—B—C | Deux journaux et assertion sur les nombres de touchés, l’absence de transmission et les deux disponibilités. |
| Tableau de bord et pilotage | Mesures actives, cumul, état du service, progression, courbe et vitesse. Actions Démarrer, Pause, Reprendre, Un pas, Rejouer et Réinitialiser. |
| Couleurs et inspection | Cytoscape.js colore selon quatre états. Contour violet pour le service, sélection par clic ou liste. |
| Gestion des scénarios | Création par édition JSON, duplication, import, validation, persistance et export. Bornes, doublons et références contrôlés. |
| Journal et recherche | Filtrage par type et recherche libre, pagination de 50 lignes, exports complets indépendants du filtre. |
| Architecture et API | React/Vite, Axios, Express, moteur indépendant des routes, catalogue JSON, fonctions de validation, journal et mesures. |
| Explication individuelle | Guide de lecture du code, cinq diagrammes Mermaid, questions-réponses et démonstration à deux voix chronométrée à 5 min 40 s. |
| Transparence | Déclaration d’assistance extérieure dans le README. Les résultats chiffrés proviennent des exécutions. |

## Reproduction

Vérification exécutée le 15 décembre 2026 avec Node.js 22.23.5. Les 10 tests du moteur et les 4 tests HTTP ont réussi. La compilation de production a abouti. Le parcours automatisé dans Chrome sur cette compilation a réussi, sans exception JavaScript détectée dans la page. Il a exercé la lecture, la pause, la reprise, le pas manuel, les décisions, le rejeu, les deux exports de journal, le filtrage, la comparaison et l’import puis l’export d’un scénario personnalisé. L’essai a utilisé les dimensions 1366 × 900 et 390 × 844 et vérifié l’absence de débordement horizontal de la page mobile. Une inspection visuelle distincte a porté sur le tableau de bord aux deux dimensions. La console de développement et le catalogue Express ont également répondu sur leurs ports locaux.

Depuis la racine, lancer `npm test` pour les 10 tests du moteur et les 4 tests HTTP. Lancer `node Backend/tests/export-demo.js` pour régénérer les preuves. Le test de parcours `npm run test:ui` compile l’interface et l’exerce dans Chrome sur un port temporaire.

## Limites de l’interprétation

L’oracle est défini par les règles du modèle. Le nombre d’hôtes touchés et la disponibilité couvrent des objectifs différents. Un poste isolé peut rester infecté. Un poste restauré peut se réinfecter immédiatement. Plusieurs stratégies peuvent être équivalentes, et un compromis entre dommage et continuité exige une préférence métier explicite. La notation, la prestation orale individuelle et la vidéo effectivement enregistrée relèvent de la remise par les étudiants.
