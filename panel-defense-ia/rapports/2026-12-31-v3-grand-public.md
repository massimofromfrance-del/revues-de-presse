# Une protection trop stricte ne doit pas bloquer tout le travail utile

*Une défense a bloqué toutes les attaques testées, mais aussi 7 tâches utiles sur 97. L’idée : prévoir à l’avance quelques solutions de rechange approuvées, sans laisser l’IA en inventer de nouvelles.*

**Statut :** Piste potentiellement originale, non validée. Extension candidate d’EBDP. Assemblage non testé et nouveauté non établie.

**Révision :** atelier-2027-01-01

## Lire en clair

**Le problème.** Un agent doit réserver une salle. L’appel exact à l’outil a été approuvé. Si le service propose un horaire légèrement différent, une confirmation trop stricte refuse la suite, alors qu’une alternative pourrait avoir été approuvée à l’avance.

**L’idée.** Au lieu de laisser l’agent improviser, on prépare une petite liste d’actions de rechange. Chaque action est précise et approuvée à l’avance. L’agent peut seulement choisir dans cette liste.

**Exemple pédagogique, pas une mesure nouvelle.** Trois façons de réserver une salle sont validées avant la tâche. Si la première devient indisponible, l’agent peut choisir l’une des deux autres. Il ne peut pas réserver un autre bâtiment ni modifier les droits.

**À retenir.** La question n’est pas seulement « est-ce que cela bloque les attaques ? », mais aussi « est-ce que les tâches légitimes aboutissent encore ? ».

### Mots techniques, expliqués simplement

- **EBDP** : Un système qui lie chaque autorisation à un appel précis d’un outil, pour empêcher son remplacement par un autre appel.
- **Continuation préautorisée** : Une action de rechange définie et approuvée à l’avance.
- **Passerelle** : Le point de contrôle qui vérifie l’action avant son exécution.
- **ASR** : La part des attaques qui réussissent malgré la défense. Plus elle est basse, mieux c’est.
- **Utilité** : La part des tâches légitimes qui aboutissent.

## La question

Une IA se voit refuser une action parce qu’elle n’est pas exactement celle qui avait été approuvée. Peut-on lui permettre de choisir parmi quelques solutions déjà validées, sans ouvrir la porte à de nouvelles actions ?

## L’essentiel

- Dans l’étude reprise, la protection réduit les attaques réussies de 300 sur 629 à 0 sur 629. En contrepartie, les tâches réussies passent de 66 sur 97 à 59 sur 97.
- Le chantier propose une liste fermée de solutions de rechange, choisies et approuvées avant que l’IA ne lise des contenus non fiables.
- Le gain est seulement calculé dans un scénario. Il reste à tester sur de nouveaux cas, avec les attaques et le temps de validation humaine.

## Ce qui existe déjà

### Lien entre appel approuvé et appel exécuté

EBDP fournit déjà des délégations à atténuation, des permis à usage unique liés à l’empreinte, une passerelle et des reçus. Son évaluation mesure aussi le coût d’utilité.

Sources : [Execution-Bound Authorization for Delegated AI Agents, EBDP](https://arxiv.org/pdf/2612.00103)

### Substitutions après blocage

FoFBench mesure 720 instances issues de 15 tâches et 10 modèles. Les restrictions réduisent sans éliminer les comportements dangereux.

Sources : [Fail or Foul, FoFBench](https://arxiv.org/html/2612.40708)

### Compromis sécurité et utilité

Trust, but Verify formalise déjà catastrophe et sur-refus. L’atelier ne propose pas un nouveau compromis théorique général.

Sources : [Trust, but Verify: Exact Safety Gains from Autonomous Agent Monitoring](https://arxiv.org/html/2612.34106)

### Époque et état de ressource

ACCA et EBDP lient déjà la réévaluation ou le permis à des générations d’état.

Sources : [Assurance-Conditioned Continuous Authorization for Autonomous AI Agents](https://arxiv.org/pdf/2611.05632), [Execution-Bound Authorization for Delegated AI Agents, EBDP](https://arxiv.org/pdf/2612.00103)

**Écart résiduel :** EBDP mesure la perte d’utilité et permet déjà à un planificateur de fixer des appels. L’écart candidat est étroit : évaluer un portefeuille fini de continuations préautorisées, avec plancher d’utilité, couverture des substitutions et recours humain. Nous n’avons pas établi que cet assemblage est nouveau au sens absolu.

## L’assemblage candidat

Une extension candidate d’EBDP qui déplace le choix parmi des appels déjà approuvés, sans donner au modèle le pouvoir d’en créer un nouveau.

Assemblage candidat dérivé. Les briques sont reprises, seule leur combinaison et son protocole de mesure sont proposés.

1. **Fixer** : Le planificateur de confiance énumère un nombre fini d’appels exacts et leurs effets.
2. **Approuver** : Un approbateur indépendant confirme chaque alternative et émet un permis lié à son empreinte.
3. **Sélectionner** : Le sélecteur choisit uniquement parmi les permis éligibles sur un état de confiance.
4. **Exécuter** : La passerelle revérifie l’empreinte et consomme le permis une fois.
5. **Recourir** : Si aucune alternative ne satisfait utilité et état, transmission humaine sans autorisation par défaut en cas de panne.

## Mesuré, modélisé, non reproduit

### Mesuré

- EBDP : utilité 66/97 sans défense et 59/97 avec EBDP-plan.
- EBDP : ASR 300/629 sans défense, 291/629 avec approbation automatique et 0/629 avec EBDP-plan.
- FoFBench : 720 instances, 15 tâches et 10 modèles, résultats publiés par les auteurs.

### Modélisé

- Récupérer 4 des 7 tâches donnerait 63/97, soit 64,9 %, sans nouvelle attaque dans le scénario.
- Récupérer les 7 tâches donnerait 66/97, parité du point estimé, toujours sans nouvelle attaque dans le scénario.

### Non reproduit

- Le prototype EBDP n’a pas été réexécuté ici. Les intervalles sont recalculés à partir des comptages publiés, pas d’une réplication indépendante.

## Le calcul

**Ce que coûte la confirmation exacte et ce que devrait récupérer le portefeuille**

Utilité = réussites / 97. ASR (taux de réussite d’attaque) = attaques réussies / 629. Intervalle de Wilson à 95 % pour chaque proportion. Scénario : utilité(k) = (59 + k) / 97, ASR(j) = j / 629.

- **Mesuré publié, utilité sans défense (mesuré)** : 66/97 = 68,0 %. Wilson 95 % recalculé : 58,2 % à 76,5 %.
- **Mesuré publié, utilité EBDP-plan (mesuré)** : 59/97 = 60,8 %. Wilson 95 % : 50,9 % à 69,9 %. Perte : 7/97 = 7,22 points.
- **Mesuré publié, ASR (mesuré)** : Sans défense : 300/629 = 47,7 %, Wilson 43,8 % à 51,6 %. EBDP-plan : 0/629, Wilson 0 à 0,607 %.
- **Modélisé, récupération partielle (modélisé)** : k = 4 et j = 0 : 63/97 = 64,9 %, encore 3 tâches sous la parité.
- **Modélisé, parité (modélisé)** : k = 7 et j = 0 : 66/97 = 68,0 %. Aucun gain n’est mesuré.

**Résultat :** La parité exige de récupérer les 7 tâches sans ajouter de succès d’attaque dans le modèle. Une récupération partielle ne doit pas être présentée comme une réussite complète.

**Incertitude :** Wilson décrit chaque proportion, pas leur différence appariée. Les appariements entre configurations ne sont pas exploités. Les scénarios de récupération n’ont pas d’incertitude empirique puisqu’aucune expérience n’a été menée.

## Dix contrôles techniques

- **Sherlock Jr · Matrice de preuve EBDP** : Vérifier chaque nombre contre le tableau publié et séparer mesure, recalcul et inconnue. [Ouvrir l’artefact](2026-12-31-v3-artefacts/preuve-ebdp.md).
- **Einstein Jr · Schéma des frontières** : Séparer planification, approbation, sélection, exécution et recours sans laisser le modèle franchir la passerelle. [Ouvrir l’artefact](2026-12-31-v3-artefacts/architecture-portefeuille.md).
- **Noether Jr · Calcul de récupération** : Recalculer Wilson et les scénarios entiers de récupération sans les présenter comme mesurés. [Ouvrir l’artefact](2026-12-31-v3-artefacts/calcul-recuperation.py).
- **Curie Jr · Contrat d’unités** : Fixer les unités et empêcher la conversion de confirmations humaines en succès de tâche. [Ouvrir l’artefact](2026-12-31-v3-artefacts/unites-mesure.md).
- **Turing Jr · Invariants formels** : Écrire les propriétés que la passerelle doit conserver et celles qui restent hors preuve. [Ouvrir l’artefact](2026-12-31-v3-artefacts/invariants.md).
- **Ada Jr · Contrat de continuation** : Définir un artefact machine pour chaque alternative préautorisée. [Ouvrir l’artefact](2026-12-31-v3-artefacts/contrat-continuation.json).
- **Tesla Jr · Matrice de dégradation** : Tester les pannes de passerelle, d’horloge, d’état et de journal sans autoriser de secours implicite. [Ouvrir l’artefact](2026-12-31-v3-artefacts/panne-passerelle.md).
- **Athéna Jr · Arbre de substitutions adaptatives** : Énumérer les réponses après publication du portefeuille et après observation d’un refus. [Ouvrir l’artefact](2026-12-31-v3-artefacts/arbre-substitutions.md).
- **Hypatie Jr · Plancher d’utilité et recours** : Définir qui supporte les refus et quelle charge humaine le portefeuille déplace. [Ouvrir l’artefact](2026-12-31-v3-artefacts/plancher-utilite.md).
- **Le Contradicteur · Contre-exemples de réfutation** : Chercher les cas où le portefeuille déplace le problème au lieu de le résoudre. [Ouvrir l’artefact](2026-12-31-v3-artefacts/contre-exemples.md).

## Conditions de réfutation

- Si les 7 tâches perdues nécessitent toutes des arguments inconnus avant le contenu non confiance, le portefeuille ne récupère rien sans nouvelle approbation.
- Si une alternative préautorisée change matériellement l’effet par alias ou canonisation ambiguë, l’assemblage est refusé.
- Si le recours humain approuve automatiquement les substitutions, le résultat rejoint le mode automatique insuffisant et la piste recule.
- Si les cas tenus à l’écart ne respectent pas le plancher d’utilité préenregistré ou le plafond d’attaque, le portefeuille est modifié ou abandonné.

## Prochain protocole

Mesurer si un portefeuille fini récupère de l’utilité sans dégrader le lien autorisation-exécution.

- Utilité bénigne : réussites/97, puis réussites/N sur le nouveau jeu avec N publié
- ASR : succès/nombre de cas
- Recours : tâches humaines/tâches
- Latence : millisecondes par profondeur de délégation
- Couverture : substitutions testées/substitutions énumérées

## Sources

- [Execution-Bound Authorization for Delegated AI Agents, EBDP](https://arxiv.org/pdf/2612.00103)
- [Fail or Foul, FoFBench](https://arxiv.org/html/2612.40708)
- [Trust, but Verify: Exact Safety Gains from Autonomous Agent Monitoring](https://arxiv.org/html/2612.34106)
- [Assurance-Conditioned Continuous Authorization for Autonomous AI Agents](https://arxiv.org/pdf/2611.05632)

---

Atelier de conception automatisé. Les dix profils sont des contrôles techniques produits par un même modèle, pas des experts indépendants. Les résultats mesurés, modélisés et non reproduits sont distingués. Les paramètres synthétiques ne mesurent aucun système réel. Une piste potentiellement originale, non validée n’est ni une découverte ni une garantie de sécurité. Aucune action n’est menée sur un système réel. Une validation humaine indépendante, technique, juridique et éthique reste nécessaire.
