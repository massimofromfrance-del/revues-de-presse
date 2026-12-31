# Panel Défense IA

Site éditorial autonome du panel simulé Défense IA. Il ne reprend ni la navigation ni les contenus des revues de presse.

## Pages

- `index.html` : objectif, deux horizons de risque et méthode.
- `equipe.html` : dix profils simulés, avatars SVG et rôles.
- `dernier-rapport.html` : délibérération, révisions, vote, synthèse et recommandations.
- `historique.html` : archives datées.
- `rapports/AAAA-MM-JJ.html` : permalien de chaque rapport.

## Mettre à jour

1. Modifier `data/site.json`, qui contient les profils, les sources et les rapports structurés.
2. Exécuter `node generate.mjs .` pour régénérer les pages à la racine.
3. Exécuter `node validate.mjs .` pour contrôler les données, les liens et l’ordre du rapport.
4. Relire les faits, les citations et les votes avant publication.

Le générateur utilise uniquement les modules standard de Node.js. Le site publié ne nécessite ni JavaScript, ni police externe, ni framework.

## Règles éditoriales

- Présenter les échanges comme une reconstitution simulée, jamais comme des agents indépendants.
- Ajouter « Jr » aux noms connus, sauf au Contradicteur.
- Séparer les risques actuels documentés des scénarios de super IA hypothétique.
- Faire précéder la synthèse par les positions, contradictions, révisions et votes.
- Ne jamais présenter les scores de priorité comme des probabilités ou des mesures d’efficacité.
- Conserver les votes minoritaires, les inconnues et les risques résiduels.
- Faire valider les recommandations par des experts humains indépendants.

## Publication

Le workflow GitHub Pages du dépôt parent publie le sous-dossier `panel-defense-ia/`. La génération et la validation sont locales ; la publication automatique des futurs rapports n’est pas configurée.

URL du site : https://massimofromfrance-del.github.io/revues-de-presse/panel-defense-ia/
