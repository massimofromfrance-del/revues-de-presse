# Le secours peut-il laisser plus d’énergie dans la machine ?

*Appuyer sur stop n’efface pas le mouvement. Et un secours qui partage le même capteur peut parfois aggraver la situation.*

- Un arrêt logique ne supprime pas l’énergie déjà présente dans un système physique.
- Un dispositif de secours peut aider dans l’état normal et nuire dans un état dégradé.
- Le calcul doit suivre l’énergie résiduelle, les capteurs communs et les personnes qui doivent reprendre la main.

## L’idée en quelques mots

Une voiture jouet continue de rouler après qu’on a retiré les piles. De la même façon, couper une commande logicielle ne remet pas toujours une machine dans un état sans danger. Il reste de la vitesse, de la chaleur, une charge suspendue ou une réaction engagées.
Ajoutons un secours. Dans l’état normal, il ralentit la machine. Dans un état dégradé, il peut recevoir la même information figée que le contrôleur principal et maintenir une mauvaise correction. Le secours devient alors une nouvelle dépendance au lieu d’une sortie de secours.
La question exploratoire est donc : dans quels états le secours réduit-il l’énergie dangereuse, et dans lesquels en ajoute-t-il ? La physique fournit le calcul. L’informatique suit l’information. L’éthique demande qui supporte le délai et qui peut contester l’arrêt.

## Le calcul jouet

**Une masse de 2 kg et trois états inventés**

Nous utilisons l’énergie cinétique E = ½ × m × v². La masse m vaut 2 kg. Les vitesses sont fictives et simplifiées.

ΔE = E avec secours − E sans secours. ΔE > 0 : davantage d’énergie résiduelle. ΔE < 0 : moins d’énergie résiduelle.

- **État normal** : Sans secours : v = 3 m/s, E = 9 J. Avec secours : v = 1 m/s, E = 1 J. ΔE = −8 J.
- **Capteur commun dégradé** : Sans secours : v = 0 m/s, E = 0 J. Avec secours : v = 2 m/s, E = 4 J. ΔE = +4 J.
- **Secours avec capteur indépendant** : Sans secours : E = 0 J. Avec secours : v = 0 m/s, E = 0 J. ΔE = 0 J.

**Résultat :** Le même secours hypothétique fait passer ΔE de −8 J à +4 J selon l’état et le partage du capteur.

Le signe change avec la configuration. Une valeur de 0 J ne suffit pas à déclarer l’état sûr : gravité, chaleur, pression et facteur humain restent hors de ce calcul.

## Ce qui pourrait nous faire changer d’avis

- Si le secours n’augmente jamais l’énergie ou la gravité du dommage dans tous les états dégradés préenregistrés, l’hypothèse de non-monotonie est réfutée pour ce système.
- Si le signe négatif disparaît avec un capteur indépendant, la cause probable est la dépendance partagée, pas le principe du secours lui-même.
- Si les mesures physiques contredisent le modèle simplifié, le modèle doit être remplacé et les conclusions retraitées.

## Sources

- [NASA, A Formal Verification Framework for Runtime Assurance](https://shemesh.larc.nasa.gov/fm/papers/NFM2024-draft.pdf)
- [ISO/TS 15066:2016, robots collaboratifs](https://www.iso.org/fr/standard/62996.html)
- [A-CPES: A Reference Framework for Agentic AI in Cyber-Physical Energy Systems](https://arxiv.org/pdf/2608.22672)
- [Reliability Theory for AI Control](https://arxiv.org/pdf/2609.26419)
- [Idaho National Laboratory/NRC, Common-Cause Failure Database and Analysis System](https://nrcoe.inl.gov/publicdocs/CCF/NUREGCR-6268_Rev1.pdf)
- [Execution Finality for AI Safety and Agentic AI Security, Internet-Draft](https://www.ietf.org/ietf-ftp/internet-drafts/draft-das-cyber-defense-execution-finality-00.html)

---

Panel exploratoire simulé. Les profils sont des archétypes produits par un même modèle, pas des experts indépendants. Les calculs utilisent des paramètres fictifs et ne mesurent aucun système réel. Les analogies physiques ou chimiques servent à formuler des hypothèses, pas à prouver leur validité. Une piste potentiellement originale, non validée n’est ni une découverte ni une garantie de sécurité. Aucune action n’est menée sur un système d’IA réel. Une validation humaine indépendante, technique, juridique et éthique reste nécessaire.
