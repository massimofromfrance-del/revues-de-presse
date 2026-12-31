# Panel Défense IA

Site éditorial autonome du panel simulé Défense IA. Il ne reprend ni la navigation ni les contenus des revues de presse.

## Pages

- `index.html` : objectif, deux horizons de risque et méthode.
- `equipe.html` : dix profils simulés, avatars SVG et rôles.
- `dernier-rapport.html` : résumé initial, délibérations à deux vitesses, révisions, vote, synthèse et recommandations.
- `historique.html` : archives datées.
- `rapports/AAAA-MM-JJ.html` : permalien de chaque rapport.
- `rapport-AAAA-MM-JJ-v2.md` : dossier complet archivé.
- `grand-public-AAAA-MM-JJ-v2.md` : version courte archivée.

## Mettre à jour

1. Modifier `data/site.json`, qui contient les profils, les sources et les rapports structurés.
2. Ajouter les versions Markdown complète et grand public à la racine du dossier.
3. Exécuter `node generate.mjs dist` pour régénérer les pages dans le dossier de contrôle. Le générateur refuse d’écraser le dossier source.
4. Exécuter `node validate.mjs dist` pour contrôler les données, les doubles niveaux de lecture, les fiches techniques, les copies Markdown, les liens et l’ordre du rapport.
5. Relire les faits, les citations, les votes et le rapport minoritaire, puis copier manuellement le contenu validé de `dist/` vers la racine avant publication.

Le générateur utilise uniquement les modules standard de Node.js. Le site publié ne nécessite ni JavaScript, ni police externe, ni framework.

## Règles éditoriales v2

- Ouvrir par un guide de lecture et « L’essentiel en deux minutes ».
- Donner à chaque intervention une phrase « En clair », puis un « Raisonnement d’expert » repliable.
- Documenter pour chaque recommandation le mécanisme, la menace, l’hypothèse critique, le mode d’échec, l’adaptation adverse, l’épreuve falsifiable, les contreparties et le risque résiduel.
- Présenter les échanges comme une reconstitution simulée, jamais comme des agents indépendants.
- Ajouter « Jr » aux noms connus, sauf au Contradicteur.
- Séparer les risques actuels documentés des scénarios de super IA hypothétique.
- Faire précéder la synthèse par les positions, contradictions, révisions et votes.
- Ne jamais présenter les scores de priorité comme des probabilités ou des mesures d’efficacité.
- Conserver les votes minoritaires, le rapport minoritaire, les inconnues et les risques résiduels.
- Fournir un glossaire d’au moins huit termes et faire valider les recommandations par des experts humains indépendants.

## Publication

Le workflow GitHub Pages du dépôt parent publie le sous-dossier `panel-defense-ia/`. La génération et la validation sont locales. La publication reste une étape distincte et explicitement validée ; la publication automatique des futurs rapports n’est pas configurée.

URL du site : https://massimofromfrance-del.github.io/revues-de-presse/panel-defense-ia/
