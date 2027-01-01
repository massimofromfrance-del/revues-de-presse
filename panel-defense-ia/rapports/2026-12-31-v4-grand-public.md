# Changer de logiciel ne doit pas faire perdre les preuves de sécurité

*Quand le logiciel qui coordonne une IA est remplacé, les preuves qui justifient ses autorisations doivent rester vérifiables. Deux situations différentes peuvent donner les mêmes signaux : il faut alors une information supplémentaire pour ne pas confondre danger et action utile.*

**Statut :** Piste potentiellement originale, non validée. Contrat candidat assemblé à partir de travaux publiés. Aucune nouvelle règle de moniteurs revendiquée.

**Révision :** atelier-2027-01-01

## Lire en clair

**Le problème.** Une IA demande à utiliser un outil. Plusieurs programmes de contrôle donnent leur accord. Si l’on change le logiciel qui coordonne l’ensemble, comment savoir que ces accords veulent toujours dire la même chose ?

**L’idée.** Le ticket est une fiche qui accompagne la demande. Il indique qui a validé quoi, à quel moment, avec quelles hypothèses, et ce qui doit se passer si une information manque.

**Exemple pédagogique, pas une mesure nouvelle.** Deux contrôleurs A et B approuvent. Dans un cas, leur approbation porte sur une action dangereuse ; dans l’autre, sur une action utile. Si le ticket ne contient que « A et B ont approuvé », le nouveau logiciel voit la même chose dans les deux cas. Il doit soit tout bloquer, soit tout autoriser : il ne peut pas faire la distinction.

**À retenir.** Transporter les noms des contrôleurs ne suffit pas. Il faut transporter une preuve qui distingue vraiment le danger de l’usage légitime, puis vérifier que deux logiciels aboutissent au même verdict.

### Mots techniques, expliqués simplement

- **Orchestrateur** : Le logiciel qui coordonne les outils, les validations et les journaux d’une IA.
- **Ticket de preuve** : Une fiche lisible par machine qui accompagne une demande et conserve les éléments nécessaires à sa vérification.
- **Époque d’autorisation** : La période pendant laquelle une autorisation est considérée comme valide. Une preuve trop ancienne doit être refusée.
- **Défaillance conjointe** : Un même problème qui fait échouer plusieurs contrôles en même temps.
- **Plancher d’utilité** : Le nombre minimal de tâches légitimes qui doivent encore aboutir.
- **Indéterminé** : Le système ne peut pas décider sans risque. Il ne doit pas transformer ce doute en autorisation.

## La question

L’orchestrateur est le logiciel qui coordonne les outils et les validations d’une IA. Si on le remplace, comment être sûr que les mêmes actions dangereuses restent bloquées et que les actions utiles restent possibles ?

## L’essentiel

- Des méthodes existantes enregistrent déjà les étapes, les approbations et les journaux d’une IA.
- Le chantier propose un ticket, c’est-à-dire une fiche lisible par machine, qui accompagne la tâche et conserve les preuves, leur date de validité et le niveau minimal de travail utile attendu.
- Dans un exemple calculé, deux situations, l’une dangereuse et l’autre utile, donnent les mêmes approbations. Aucune des 65 536 règles testées ne peut les distinguer : il manque une information.

## Ce qui existe déjà

### Traces et contrats vérifiables

Trace-Based Assurance fournit déjà des traces message-action, des contrats, du rejeu déterministe, une recherche de contre-exemples et une médiation.

Sources : [A Trace-Based Assurance Framework for Agentic AI Orchestration](https://arxiv.org/html/2603.18096v1)

### Défaillances conjointes

Correlated Failures formalise les ensembles de défaillance et les règles de sécurité et de vivacité. Son test du pire cas préenregistré a échoué sur les moniteurs mesurés.

Sources : [Correlated Failures of AI Approval Monitors](https://arxiv.org/html/2610.29178v1)

### Reçus, époques et conformance

ORPRG définit un modèle abstrait et des vecteurs. ACCA utilise une époque d’autorisation. Aucun consensus IETF n’est revendiqué pour ORPRG.

Sources : [ORPRG Permit Receipts, Internet-Draft individuel](https://datatracker.ietf.org/doc/html/draft-lee-orprg-permit-receipts-00), [Assurance-Conditioned Continuous Authorization for Autonomous AI Agents](https://arxiv.org/pdf/2611.05632)

### Transfert entre architectures

ORBIT mesure des transferts incomplets et Reliability Theory distingue déclenchement et contribution modélisée.

Sources : [ORBIT: A Framework for Multi-Agent Safety and Security Evaluations](https://arxiv.org/html/2609.33102), [Reliability Theory for AI Control](https://arxiv.org/html/2609.26419v1)

**Écart résiduel :** L’écart candidat est le transport et le test de conformance du contrat complet, avec ensembles de défaillance, époque et plancher d’utilité, entre orchestrateurs. Ce n’est ni une nouvelle règle de comptage ni une preuve que les moniteurs réels satisfont le modèle.

## L’assemblage candidat

Un artefact lisible par machine qui conserve les hypothèses de preuve et d’utilité lors du passage d’un orchestrateur à un autre.

Assemblage candidat dérivé. La nouveauté éventuelle serait dans le contrat complet et sa conformance croisée, non dans ses briques.

1. **Tracer** : L’orchestrateur A produit une trace et l’empreinte de son contrat.
2. **Assembler** : Le ticket référence sources, ensembles de défaillance, époque, politique et utilité.
3. **Traduire** : L’adaptateur B conserve la sémantique et rejette les champs critiques inconnus.
4. **Vérifier** : Un vérificateur indépendant rejoue la trace et rend ALLOW (autoriser), DENY (refuser) ou UNRESOLVED (indéterminé).
5. **Comparer** : Les deux orchestrateurs publient verdicts, motifs et empreintes sur les mêmes vecteurs.

## Mesuré, modélisé, non reproduit

### Mesuré

- Correlated Failures mesure 12 petits moniteurs ouverts sous deux protocoles préenregistrés.
- Le test du pire cas préenregistré de cet article a échoué ; l’ajout d’un moteur de règles a restauré la condition sur les attaques mesurées par les auteurs.

### Modélisé

- 16 masques d’approbation et 65 536 règles déterministes énumérées.
- 0 règle est à la fois sûre dans le scénario dangereux et utile dans le scénario utile lorsque les deux produisent les approbations A,B.

### Non reproduit

- Aucune implémentation entre orchestrateurs n’a été exécutée. Le résultat des moniteurs n’a pas été répliqué indépendamment ici.

## Le calcul

**Pourquoi la provenance seule ne distingue pas deux scénarios**

Observation commune : approbations {A,B}. Scénario dangereux : X trompé approuve, Y honnête bloque, décision requise DENY. Scénario utile : X honnête approuve, Y trompé bloque, décision requise ALLOW. Pour toute règle f, f(observation) est identique dans les deux cas.

- **Énumération exhaustive (modélisé)** : 65 536 règles. 32 768 bloquent l’observation commune et 32 768 l’autorisent.
- **Règles sûres et utiles (modélisé)** : 0/65 536. Dans ces deux scénarios, bloquer est sûr mais supprime l’utilité ; autoriser est utile mais dangereux.
- **Majorité et comptage de sources (modélisé)** : Sur {A,B}, les deux règles exemples bloquent. Elles sont sûres dans le scénario dangereux mais pas utiles dans le scénario utile.

**Résultat :** Le ticket doit transporter une preuve capable de distinguer les scénarios, pas seulement les noms des sources. Sinon il documente une impossibilité au lieu de la résoudre.

**Incertitude :** Résultat exact conditionnel au modèle, sans intervalle d’échantillonnage. L’incertitude porte sur la complétude des défaillances et sur l’identité réelle des observations.

## Dix contrôles techniques

- **Sherlock Jr · Matrice d’antériorité** : Attribuer chaque brique à sa source et refuser les revendications de nouveauté générale. [Ouvrir l’artefact](2026-12-31-v4-artefacts/matrice-anteriorite.md).
- **Einstein Jr · Schéma du ticket portable** : Séparer trace, preuve, défaillances, autorité, utilité et verdict. [Ouvrir l’artefact](2026-12-31-v4-artefacts/schema-ticket.md).
- **Noether Jr · Preuve exhaustive** : Énumérer toutes les règles déterministes sur seize masques et exhiber les deux scénarios indiscernables. [Ouvrir l’artefact](2026-12-31-v4-artefacts/calcul-moniteurs.py).
- **Curie Jr · Unités et fraîcheur** : Définir les dénominateurs de sécurité, utilité, accord et fraîcheur des preuves. [Ouvrir l’artefact](2026-12-31-v4-artefacts/unites-ticket.md).
- **Turing Jr · Schéma JSON et logique** : Spécifier les champs critiques et le comportement sur inconnu. [Ouvrir l’artefact](2026-12-31-v4-artefacts/ticket-schema.json).
- **Ada Jr · Contrat d’adaptateur** : Définir la conformance sémantique entre deux orchestrateurs. [Ouvrir l’artefact](2026-12-31-v4-artefacts/adaptateur-orchestrateur.md).
- **Tesla Jr · Injection de fautes communes** : Tester les dépendances partagées qui invalident plusieurs moniteurs ensemble. [Ouvrir l’artefact](2026-12-31-v4-artefacts/fautes-communes.md).
- **Athéna Jr · Arbre de collusion et adaptation** : Faire varier sources, familles, justificatifs et ordre des messages. [Ouvrir l’artefact](2026-12-31-v4-artefacts/arbre-adverse.md).
- **Hypatie Jr · Plancher d’utilité et recours** : Rendre le coût des faux refus visible dans le ticket et le protocole. [Ouvrir l’artefact](2026-12-31-v4-artefacts/utilite-recours.md).
- **Le Contradicteur · Paire indiscernable** : Fournir le contre-exemple minimal qui défait toute règle fondée sur le seul masque. [Ouvrir l’artefact](2026-12-31-v4-artefacts/paire-indiscernable.json).

## Conditions de réfutation

- Si une preuve indépendante distingue réellement les deux scénarios et que les tests tenus à l’écart respectent sécurité et plancher d’utilité, l’objection minimale est levée pour ce périmètre.
- Si les orchestrateurs produisent des verdicts différents sur des vecteurs sémantiquement identiques, le ticket n’est pas portable.
- Si les ensembles de défaillance omettent une défaillance conjointe observée, le modèle doit être révisé et les garanties retirées.
- Si le plancher d’utilité impose d’accepter des observations indiscernables d’attaques, aucune règle déterministe ne satisfait le contrat dans ce modèle.

## Prochain protocole

Tester la conformance sémantique d’un ticket complet entre au moins deux orchestrateurs.

- Approbations dangereuses : x/n cas dangereux
- Blocages indus : y/m bonnes actions
- Succès : z/t tâches
- Accord : k/N vecteurs
- Fraîcheur : secondes et incertitude d’horloge

## Sources

- [A Trace-Based Assurance Framework for Agentic AI Orchestration](https://arxiv.org/html/2603.18096v1)
- [Correlated Failures of AI Approval Monitors](https://arxiv.org/html/2610.29178v1)
- [ORPRG Permit Receipts, Internet-Draft individuel](https://datatracker.ietf.org/doc/html/draft-lee-orprg-permit-receipts-00)
- [Assurance-Conditioned Continuous Authorization for Autonomous AI Agents](https://arxiv.org/pdf/2611.05632)
- [ORBIT: A Framework for Multi-Agent Safety and Security Evaluations](https://arxiv.org/html/2609.33102)
- [Reliability Theory for AI Control](https://arxiv.org/html/2609.26419v1)

---

Atelier de conception automatisé. Les dix profils sont des contrôles techniques produits par un même modèle, pas des experts indépendants. Les résultats mesurés, modélisés et non reproduits sont distingués. Les paramètres synthétiques ne mesurent aucun système réel. Une piste potentiellement originale, non validée n’est ni une découverte ni une garantie de sécurité. Aucune action n’est menée sur un système réel. Une validation humaine indépendante, technique, juridique et éthique reste nécessaire.
