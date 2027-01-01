# Le ticket de preuve doit survivre au changement d’orchestrateur

*Un contrat portable doit transporter les sources, les défaillances conjointes, l’époque d’autorisation et le plancher d’utilité. Surtout, il doit rendre visibles les cas où aucune règle ne peut être à la fois sûre et utile.*

**Statut :** Piste potentiellement originale, non validée. Contrat candidat assemblé à partir de travaux publiés. Aucune nouvelle règle de moniteurs revendiquée.

**Révision :** atelier-2027-01-01

## La question

Quel contrat complet doit être transporté et testé entre orchestrateurs pour ne pas perdre les hypothèses de sécurité et d’utilité en chemin ?

## L’essentiel

- Les traces, les ensembles de défaillance, les époques et les vecteurs de conformance existent déjà dans des travaux distincts.
- La candidate est un ticket portable dont la sémantique doit produire le même verdict sur deux orchestrateurs, avec utilité et incertitude explicites.
- Un modèle exhaustif trouve 0 règle sûre et utile parmi 65 536 lorsque deux scénarios produisent la même observation. Une preuve supplémentaire est indispensable.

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
