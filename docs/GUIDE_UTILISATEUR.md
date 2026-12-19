# Guide utilisateur

1. Ouvrir la console. La page **Simulation** charge le réseau d’entreprise au pas 0. Survoler la courbe pour lire ses valeurs. La disponibilité numérique commence au premier pas mesuré.
2. Ouvrir **Scénarios**, puis **Charger** sur Réseau linéaire. Dans **Simulation**, cliquer sur B dans le graphe ou utiliser « Poste sélectionné ». Observer ses voisins A et C, ses fichiers et le rôle prioritaire.
3. Cliquer sur **Isoler B**. L’application avance au pas 1. Vérifier B orange, A infecté et le service hors ligne. Dans **Journal**, filtrer « Contact » puis chercher « Destination isolée ». Les boutons d’export téléchargent toutes les lignes jusqu’au pas courant en CSV ou JSON.
4. Revenir à **Simulation**. Programmer une restauration pour B au pas 3. Avancer deux fois. Le journal enregistre la reconnexion puis la réinfection possible au même pas. **Rejouer** revient à zéro avec les décisions conservées. **Réinitialiser** efface les décisions. **Démarrer**, **Pause** et **Reprendre** contrôlent la lecture. La vitesse modifie le délai réel entre deux pas.
5. Dans **Comparaison**, les deux modèles du scénario sont présélectionnés. Cliquer sur **Comparer les stratégies**, puis ouvrir les événements propres à chaque plan. Pour essayer une variante, retirer une décision ou choisir poste, action et pas puis ajouter. Relancer la comparaison.
6. Pour un cas inédit, dupliquer un scénario ou importer un fichier JSON. Modifier sa définition, adapter ou retirer les stratégies qui mentionnent d’anciens postes, puis valider et enregistrer. Une erreur laisse le texte disponible pour correction. Charger ensuite la nouvelle carte. **Exporter** télécharge un fichier réimportable.

### Exemple d’import minimal

Depuis **Simulation**, ouvrir **Configurer le réseau**. Cocher un ou plusieurs postes infectés au départ. Pour ajouter un PC, saisir son identifiant, choisir éventuellement un voisin et cliquer sur **Ajouter le poste**. La corbeille supprime un PC et ses références dans le brouillon. Si l’hôte prioritaire est supprimé, sélectionner son remplaçant. **Appliquer au pas 0** ouvre une nouvelle session avec ce réseau. Pour conserver la configuration, ouvrir ensuite **Scénarios** et choisir **Valider et enregistrer**.

```json
{"name":"Relais de secours","nodes":["X","R","S","I"],"edges":[["X","R"],["R","S"]],"initial":"X","priority":"S","seed":7,"duration":4,"probability":1}
```

Annoncer avant exécution que le poste I restera sain et que l’isolement de R dès le premier pas préservera S. Vérifier le contact X → R bloqué et les quatre pas de disponibilité.
