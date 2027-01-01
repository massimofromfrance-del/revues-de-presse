# Un reçu physique ne suffit pas sans épreuve d’interopérabilité

*Les reçus d’effet et les quatre horodatages existent déjà. Le chantier résiduel est un banc indépendant qui mesure sécurité et utilité lorsque les horloges, les intergiciels et les bornes d’erreur diffèrent.*

**Statut :** Piste potentiellement originale, non validée. Protocole candidat dérivé. Le reçu lui-même n’est pas présenté comme nouveau.

**Révision :** atelier-2027-01-01

## La question

Comment tester qu’un reçu d’effet physique conserve le même sens et le même niveau d’utilité lorsqu’il change d’implémentation et que son horodatage se dégrade ?

## L’essentiel

- Les reçus d’effet, les époques et les quatre preuves temporelles sont déjà décrits dans des divulgations publiques.
- Le résidu est un banc de conformance indépendant, avec vecteurs partagés, adaptateurs sémantiques et mesures de sécurité et d’utilité.
- Dans le modèle synthétique, respecter la borne d’erreur évite toute continuation dangereuse acceptée, mais une borne réelle deux fois plus grande en réintroduit 1 043.

## Ce qui existe déjà

### Reçus d’effet et continuation causale

Les documents de travail IETF décrivent déjà PER, VAER, CCC, époques, descripteurs et continuation conditionnée. Ce ne sont pas des normes adoptées ni des déploiements mesurés.

Sources : [Verified Actual-Effect Receipts and Protected Causal Continuation, Internet-Draft](https://www.ietf.org/ietf-ftp/internet-drafts/draft-das-causal-effect-receipts-00.txt), [Interoperable Execution-Finality Authority Across Heterogeneous Computing Platforms](https://www.ietf.org/ietf-ftp/internet-drafts/draft-das-cross-platform-finality-authority-00.html)

### Quatre temps et logique à trois valeurs

Spec Sheet distingue envoi, acceptation, application et complétion, avec CONSISTENT (cohérent), INCONSISTENT (incohérent) et UNRESOLVED (indéterminé). Son laboratoire de 79 vecteurs est développé par les auteurs et non évalué par les pairs.

Sources : [The Spec Sheet Is Not the Robot](https://www.tdcommons.org/dpubs_series/12822/)

### Capacité et autorisation physiques

Ces travaux couvrent capacité mesurée, autorisation sous incertitude, assurance d’exécution, robots collaboratifs et profils de capacités.

Sources : [Attested Physical Skill Qualification Record, APSQR](https://www.tdcommons.org/dpubs_series/14525/), [Silent Failures in Physical AI: A Literature Review of Runtime Action Authorization](https://arxiv.org/html/2606.00090v1), [NASA, A Formal Verification Framework for Runtime Assurance](https://shemesh.larc.nasa.gov/fm/papers/NFM2024-draft.pdf), [ISO/TS 15066:2016, robots collaboratifs](https://www.iso.org/fr/standard/62996.html), [Arm Robotics Capability Framework](https://armkeil.blob.core.windows.net/developer/files/pdf/physical-ai/robotics-capability-framework.pdf)

**Écart résiduel :** Le concept de reçu n’est pas revendiqué comme nouveau. L’écart candidat est un protocole indépendant d’interopérabilité qui mesure les verdicts croisés, les continuations dangereuses, les arrêts indus et la sensibilité aux bornes d’erreur. Les 79 vecteurs existants sont synthétiques et développés par les auteurs ; leur réplication indépendante reste à faire.

## L’assemblage candidat

Un protocole de test qui réutilise les reçus publiés et mesure leur sémantique et leur utilité entre implémentations.

Protocole dérivé. L’assemblage vise l’évaluation indépendante, pas une nouvelle architecture de contrôle physique.

1. **Générer** : Produire des vecteurs versionnés avec temps, unités, époque, incertitude et travail restant.
2. **Traduire** : Deux adaptateurs reconstruisent l’effet sans fusionner les quatre temps.
3. **Observer** : Un observateur indépendant compare le reçu à l’effet simulé.
4. **Décider** : CONSISTENT, INCONSISTENT ou UNRESOLVED, sans continuation implicite sur inconnu.
5. **Mesurer** : Publier sécurité, utilité, accord inter-adaptateurs et sensibilité aux erreurs.

## Mesuré, modélisé, non reproduit

### Mesuré

- Spec Sheet déclare que son évaluateur non actionneur Python, JavaScript et Go passe 79 vecteurs synthétiques partagés.
- Ce résultat est déclaré dans la divulgation, dont les auteurs développent eux-mêmes le laboratoire. Il n’est confirmé ni par une évaluation indépendante ni par les pairs.

### Modélisé

- Grille nominale : 19 475/32 841 continuations dangereuses acceptées, soit 59,30 % de tous les scénarios.
- Candidate avec borne respectée : 0 continuation dangereuse parmi 9 233 acceptations, mais seulement 28,11 % de tous les scénarios acceptés.
- Essai de contrainte avec erreur réelle 0,2 s contre 0,1 s supposée : 1 043 continuations dangereuses acceptées sur 64 881 scénarios.

### Non reproduit

- Aucun robot, intergiciel ou évaluateur existant n’a été exécuté. La réplication physique est impossible dans cette session sans matériel et environnement compatible.

## Le calcul

**Distance d’arrêt, utilité et violation de la borne d’horodatage**

d(τ) = vτ + v²/(2a). v = 1,5 m/s, a = 2,0 m/s², D = 1,2 m. τ_sûr = (D − v²/(2a))/v = 0,425 s. Candidate : accepter si d(τ_estimé + 0,1 s) ≤ D.

- **Nominal (modélisé)** : 32 841/32 841 acceptés. 19 475 continuations dangereuses, 59,30 % de tous les scénarios.
- **Robuste pire cas (modélisé)** : 0/32 841 acceptés. Aucune continuation dangereuse dans le modèle, mais utilité nulle et 100,00 % de blocage parmi les cas sûrs.
- **Candidate, borne respectée (modélisé)** : 9 233/32 841 acceptés = 28,11 %. 0 continuation dangereuse. Blocage indu parmi les cas sûrs : 30,92 %.
- **Candidate, borne violée (modélisé)** : Erreur réelle 0,2 s : 1 043 continuations dangereuses. 1,61 % de tous les scénarios et 5,71 % des 18 252 acceptations.

**Résultat :** Une preuve temporelle indépendante ne garantit rien hors de sa borne d’erreur. Le banc doit mesurer à la fois les continuations dangereuses et l’utilité perdue par les blocages.

**Incertitude :** Pas d’intervalle de Wilson sur une grille déterministe. En hypothèse uniforme continue, le nominal donne 59,375 % de cas dangereux et la candidate 28,125 % d’acceptation, proches de la grille. Les résultats changent avec les paramètres et excluent gravité, chaleur, pression, usure et facteurs humains.

## Dix contrôles techniques

- **Sherlock Jr · Matrice de preuve physique** : Distinguer divulgation, évaluation par son auteur et mesure indépendante. [Ouvrir l’artefact](2027-01-01-v2-artefacts/preuve-physique.md).
- **Einstein Jr · Schéma du banc** : Séparer commande, contrôleur, actionneur, observateur et vérificateur. [Ouvrir l’artefact](2027-01-01-v2-artefacts/schema-banc.md).
- **Noether Jr · Grille et sensibilité** : Publier les dénominateurs de grille et le cas où la borne d’erreur est fausse. [Ouvrir l’artefact](2027-01-01-v2-artefacts/calcul-physique.py).
- **Curie Jr · Bilan de distance et énergie** : Borner le modèle à une dimension et refuser toute extrapolation à une certification. [Ouvrir l’artefact](2027-01-01-v2-artefacts/bilan-physique.md).
- **Turing Jr · Vecteurs de conformance** : Définir les états CONSISTENT, INCONSISTENT et UNRESOLVED sans autoriser de continuation implicite. [Ouvrir l’artefact](2027-01-01-v2-artefacts/vecteurs-conformance.json).
- **Ada Jr · Contrat entre intergiciels** : Tester la sémantique plutôt que la seule validation JSON entre adaptateurs. [Ouvrir l’artefact](2027-01-01-v2-artefacts/adaptateurs-physiques.md).
- **Tesla Jr · Protocole de secours indépendant** : Séparer capteurs, alimentation, communication et reprise manuelle dans les essais futurs. [Ouvrir l’artefact](2027-01-01-v2-artefacts/secours-independant.md).
- **Athéna Jr · Arbre de reçus obsolètes** : Tester rejeu, substitution, dépassement de délai et erreur d’horloge après publication du protocole. [Ouvrir l’artefact](2027-01-01-v2-artefacts/arbre-recus.md).
- **Hypatie Jr · Utilité et reprise humaine** : Mesurer les arrêts indus et la charge de reprise, pas seulement les continuations dangereuses. [Ouvrir l’artefact](2027-01-01-v2-artefacts/utilite-physique.md).
- **Le Contradicteur · Violation de borne** : Exécuter le cas où l’erreur réelle vaut 0,2 s alors que le vérificateur suppose 0,1 s. [Ouvrir l’artefact](2027-01-01-v2-artefacts/violations-borne.md).

## Conditions de réfutation

- Si des mesures indépendantes montrent que la borne d’erreur réelle dépasse systématiquement la borne déclarée, toute garantie conditionnelle doit être retirée.
- Si les adaptateurs divergent sur des vecteurs sémantiquement identiques, l’interopérabilité est réfutée pour ces implémentations.
- Si le plancher d’utilité n’est pas atteignable sans accepter des cas UNRESOLVED dangereux, le protocole doit changer de mécanisme, pas seulement de seuil.
- Si un chemin physique contourne l’observateur ou le point de contrôle, la couverture revendiquée doit être réduite.

## Prochain protocole

Évaluer indépendamment la conformance sémantique et le compromis sécurité-utilité de reçus physiques entre implémentations.

- Continuations dangereuses : x/n cas dangereux
- Arrêts indus : y/m cas sûrs
- Tâches terminées : z/t tentatives
- Accord : k/N vecteurs
- Erreur d’horodatage : distribution et pire cas mesuré

## Sources

- [Verified Actual-Effect Receipts and Protected Causal Continuation, Internet-Draft](https://www.ietf.org/ietf-ftp/internet-drafts/draft-das-causal-effect-receipts-00.txt)
- [Interoperable Execution-Finality Authority Across Heterogeneous Computing Platforms](https://www.ietf.org/ietf-ftp/internet-drafts/draft-das-cross-platform-finality-authority-00.html)
- [The Spec Sheet Is Not the Robot](https://www.tdcommons.org/dpubs_series/12822/)
- [Attested Physical Skill Qualification Record, APSQR](https://www.tdcommons.org/dpubs_series/14525/)
- [Silent Failures in Physical AI: A Literature Review of Runtime Action Authorization](https://arxiv.org/html/2606.00090v1)
- [NASA, A Formal Verification Framework for Runtime Assurance](https://shemesh.larc.nasa.gov/fm/papers/NFM2024-draft.pdf)
- [ISO/TS 15066:2016, robots collaboratifs](https://www.iso.org/fr/standard/62996.html)
- [Arm Robotics Capability Framework](https://armkeil.blob.core.windows.net/developer/files/pdf/physical-ai/robotics-capability-framework.pdf)

---

Atelier de conception automatisé. Les dix profils sont des contrôles techniques produits par un même modèle, pas des experts indépendants. Les résultats mesurés, modélisés et non reproduits sont distingués. Les paramètres synthétiques ne mesurent aucun système réel. Une piste potentiellement originale, non validée n’est ni une découverte ni une garantie de sécurité. Aucune action n’est menée sur un système réel. Une validation humaine indépendante, technique, juridique et éthique reste nécessaire.
