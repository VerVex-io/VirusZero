# Architecture

Chaque requête d’exécution contient le scénario, les décisions et la borne temporelle. Deux onglets peuvent ainsi étudier le même scénario indépendamment. Le serveur conserve sur disque les scénarios ajoutés. L’interface garde le pas courant et commande la cadence de lecture.

```mermaid
flowchart LR
  React[Pages React] --> Hook[useLab]
  Hook --> Axios --> API[Routes Express]
  API --> Controller[Contrôleur]
  Controller --> JSON[Catalogue JSON]
  Controller --> Validation --> Engine[Moteur]
  Engine --> Journal
  Engine --> Mesures
  Engine --> Tirage
  Controller --> React
  React --> Cytoscape
  React --> ChartJS
```

## Un pas

```mermaid
flowchart TD
  A[État précédent] --> B[Appliquer les décisions du pas]
  B --> C[Figer les sources infectées]
  C --> D[Examiner les contacts ordonnés]
  D --> E{Contact admissible ?}
  E -->|Isolement| F[Journaliser le blocage]
  E -->|Oui| G[Tirer selon graine, pas et lien]
  G --> H[Appliquer et tracer le résultat]
  F --> I[Fin des contacts]
  H --> I
  I --> J[Mesurer le service et les compteurs]
```

## États d’un poste

```mermaid
stateDiagram-v2
  [*] --> Sain
  Sain --> Infecte : contact réussi ou origine
  Infecte --> Restaure : restaurer
  Restaure --> Infecte : réinfection
  Sain --> Restaure : restaurer
```

Le drapeau isolated est indépendant de ces transitions. Sa priorité visuelle est orange. La fiche conserve l’indication de l’infection sous-jacente. Le contour violet marque le rôle de service.

## Isolement et restauration

```mermaid
sequenceDiagram
  actor U as Opérateur
  participant API
  participant M as Moteur
  U->>API: Isoler B au pas 1
  API->>M: Scénario et décisions
  M->>M: Couper B, tracer le blocage et mesurer
  API-->>U: État et journal
  U->>API: Restaurer B au pas 3
  API->>M: Rejouer avec la décision ajoutée
  M->>M: Nettoyer et reconnecter B avant les contacts
  API-->>U: État, historique et disponibilité
```

## Comparaison

```mermaid
flowchart LR
  S[Même scénario et graine] --> A[Moteur avec plan A]
  S --> B[Moteur avec plan B]
  A --> C[Mesures et journaux]
  B --> C
  C --> D[Comparer infections, interruptions et causes]
```
