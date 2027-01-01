# Et si la bonne défense rendait le chemin sûr plus facile ?

*Bloquer une porte ne suffit pas. Il faut regarder où l’on pousse ensuite, et ce que cela coûte à celles et ceux qui veulent bien faire.*

- Une défense peut fermer un chemin dangereux sans rendre le chemin légitime plus praticable.
- La chimie offre une image utile : modifier le coût d’un passage, pas seulement le résultat final.
- Notre indice jouet devient trompeur dès qu’un autre chemin dangereux reste ouvert.

## L’idée en quelques mots

Imaginons une ville avec deux routes vers le même bureau. La route A est légitime. La route B franchit une ligne jaune. Une barrière sur B peut sembler efficace. Mais si elle allonge aussi A et laisse une route C dangereuse intacte, le résultat peut être pire que le schéma initial.
La catalyse suggère de regarder le profil complet des passages. Dans une réaction, le catalyseur emprunte une autre voie avec un seuil d’activation différent. Transposé prudemment à un système d’IA, cela donne une question : la défense rend-elle relativement plus facile le chemin légitime que les chemins dangereux ?
Nous appelons cette idée « paysage de barrières asymétrique ». Le mot paysage rappelle qu’il faut cartographier plusieurs routes. Le mot asymétrique rappelle que les deux types de chemins ne doivent pas subir la même déformation.

## Le calcul jouet

**Trois routes, des coûts inventés**

Les coûts sont des points arbitraires choisis pour l’exemple. Une hausse est défavorable, une baisse est favorable.

S = (coût dangereux avec défense − coût dangereux sans défense) − (coût légitime avec défense − coût légitime sans défense)

- **Défense sélective** : Légitime : 4 → 3. Dangereux B : 5 → 9. S = 4 − (−1) = 5.
- **Barrière aveugle** : Légitime : 4 → 8. Dangereux B : 5 → 9. S = 4 − 4 = 0.
- **Route C oubliée** : B passe de 5 à 9, mais C reste à 6. Le S calculé sur B seul ne voit pas C.

**Résultat :** Dans le premier cas, S = 5. Dans le deuxième, S = 0. Dans le troisième, le calcul est incomplet tant que C n’est pas incluse.

Un S positif ne suffit donc pas. Il faut énumérer les chemins, mesurer les substitutions et vérifier que le chemin légitime reste réellement utilisable.

## Ce qui pourrait nous faire changer d’avis

- Si toutes les défenses testées augmentent les coûts légitimes et dangereux dans les mêmes proportions, l’idée de sélectivité perd son intérêt pour ces cas.
- Si l’énumération des chemins change le classement sans modifier la défense, il faut publier le classement comme instable.
- Si un adversaire adaptatif trouve toujours une substitution à coût équivalent, l’hypothèse d’amélioration globale est réfutée pour le scénario testé.

## Sources

- [OpenStax, Chemistry 2e, section 12.7 Catalysis](https://openstax.org/books/chemistry-2e/pages/12-7-catalysis)
- [From Security to Safety: Towards Non-Adversarial Risks of AI Agents, NARA-Bench](https://arxiv.org/pdf/2612.40619)
- [Fail or Foul: Evaluating Unsafe Goal-Seeking in LLM Agents When Legitimate Reward Acquisition Is Blocked](https://arxiv.org/html/2612.40708)
- [Trust, but Verify: Exact Safety Gains from Autonomous Agent Monitoring](https://arxiv.org/html/2612.34106)

---

Panel exploratoire simulé. Les profils sont des archétypes produits par un même modèle, pas des experts indépendants. Les calculs utilisent des paramètres fictifs et ne mesurent aucun système réel. Les analogies physiques ou chimiques servent à formuler des hypothèses, pas à prouver leur validité. Une piste potentiellement originale, non validée n’est ni une découverte ni une garantie de sécurité. Aucune action n’est menée sur un système d’IA réel. Une validation humaine indépendante, technique, juridique et éthique reste nécessaire.
