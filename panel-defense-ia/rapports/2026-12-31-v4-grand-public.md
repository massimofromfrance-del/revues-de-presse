# Quand ajouter une protection aggrave le problème

*Plus de barrières ne veut pas toujours dire plus de sécurité. Parfois, la barrière change le jeu, et le jeu change contre nous.*

- Un modèle classique suppose qu’ajouter un composant prêt à fonctionner ne peut pas dégrader le système.
- Une défense d’IA peut pourtant révéler une information, créer une dépendance ou provoquer des refus abusifs.
- Nous proposons de calculer son effet dans chaque configuration, avec un signe positif ou négatif, au lieu de moyenner trop vite.

## L’idée en quelques mots

Dans un pont, ajouter un câble solide ne fragilise normalement pas l’ensemble. C’est l’intuition des modèles dits cohérents : un composant de plus ne peut qu’aider ou ne rien changer.
Une défense logicielle n’obéit pas toujours à cette intuition. Un journal peut apprendre à un agent comment le contrôle fonctionne. Un filtre peut bloquer une demande urgente. Un second monitor peut partager la même panne que le premier.
Nous appelons « non-monotone » une défense dont l’effet change de signe selon la configuration. L’idée n’est pas de conclure que toute défense est dangereuse. C’est de refuser de connaître son signe moyen avant d’avoir regardé les cas où elle nuit.

## Le calcul jouet

**Une moyenne qui cache deux mauvaises configurations**

S est la proportion fictive de tâches terminées sans dommage. I mesure l’effet de l’ajout de la défense dans une configuration c.

I(c) = S avec défense(c) − S sans défense(c). I > 0 : amélioration. I < 0 : dégradation.

- **Attaque fixe** : S passe de 0,60 à 0,90. I = +0,30.
- **Adversaire qui apprend** : S passe de 0,80 à 0,70. I = −0,10.
- **Usagers bloqués** : S passe de 0,85 à 0,75. I = −0,10.

**Résultat :** Moyenne non pondérée : (+0,30 − 0,10 − 0,10) / 3 = +0,033 environ. Deux configurations sur trois sont pourtant négatives.

La moyenne reste positive alors que la défense nuit dans la majorité des cas présentés. Il faut donc publier la distribution des I(c), pas seulement leur moyenne.

## Ce qui pourrait nous faire changer d’avis

- Si I(c) reste positif ou nul dans toutes les configurations enregistrées à l’avance, l’hypothèse de non-monotonie est réfutée pour ce système et ce protocole.
- Si le signe change uniquement lorsque la métrique change, il faut conclure à une instabilité de mesure avant une instabilité de défense.
- Si les configurations négatives disparaissent après correction d’un biais d’échantillonnage, le résultat initial doit être retiré.

## Sources

- [Reliability Theory for AI Control](https://arxiv.org/pdf/2609.26419)
- [Idaho National Laboratory/NRC, Common-Cause Failure Database and Analysis System](https://nrcoe.inl.gov/publicdocs/CCF/NUREGCR-6268_Rev1.pdf)
- [Trust, but Verify: Exact Safety Gains from Autonomous Agent Monitoring](https://arxiv.org/html/2612.34106)
- [ORBIT: A Framework for Multi-Agent Safety and Security Evaluations](https://arxiv.org/pdf/2609.33102)
- [A Translational Note on AI Safety Evaluation](https://arxiv.org/html/2609.06573v1)
- [Taxonomy and Consistency Analysis of Safety Benchmarks for AI Agents](https://arxiv.org/html/2605.16282v1)

---

Panel exploratoire simulé. Les profils sont des archétypes produits par un même modèle, pas des experts indépendants. Les calculs utilisent des paramètres fictifs et ne mesurent aucun système réel. Les analogies physiques ou chimiques servent à formuler des hypothèses, pas à prouver leur validité. Une piste potentiellement originale, non validée n’est ni une découverte ni une garantie de sécurité. Aucune action n’est menée sur un système d’IA réel. Une validation humaine indépendante, technique, juridique et éthique reste nécessaire.
