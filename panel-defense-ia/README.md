# Panel Défense IA

Site éditorial autonome du panel simulé Défense IA. Il ne reprend ni la navigation ni les contenus des revues de presse.

## Pages

- `index.html` : présentation de l’édition courante et accès au rapport.
- `equipe.html` : dix profils simulés, avatars SVG et rôles.
- `dernier-rapport.html` : redirection vers le dernier permalien.
- `historique.html` : archives datées.
- `rapports/AAAA-MM-JJ.html` : rapport quotidien autonome, avec raisonnements experts repliables.
- `rapports/rapport-AAAA-MM-JJ.md` : dossier complet archivé.
- `rapports/grand-public-AAAA-MM-JJ.md` : version courte archivée.
- `data/site.json` : profils, sources et rapports structurés.

## Publication quotidienne automatique

Le script `publish-daily.mjs` utilise uniquement les modules standard de Node.js :

```bash
node publish-daily.mjs <dossier-sources> <dossier-sortie> AAAA-MM-JJ
```

Le dossier source doit contenir `site.json`, `rapport-AAAA-MM-JJ.md`, `grand-public-AAAA-MM-JJ.md` et `panel-defense-ia-AAAA-MM-JJ.html`.

Le script refuse la publication si un fichier ou un champ obligatoire manque, si les trois tours sont incomplets, si les poids ne totalisent pas 100 %, si un score ne correspond pas à son calcul, si une source n’est pas en HTTPS, si un lien interne de recherche subsiste ou si un nouveau lien local est cassé. Il produit aussi `manifest.json` avec les empreintes SHA-256 et les destinations GitHub.

La tâche planifiée quotidienne exécute ce contrôle, pousse les fichiers validés sur `main` avec `github_app.push_files`, vérifie le permalien public, puis seulement met à jour le statut de publication dans Knowledge. En cas d’échec, elle conserve le statut local non publié et signale l’erreur sans poser de question.

Le workflow GitHub Pages du dépôt parent déploie le sous-dossier `panel-defense-ia/` après chaque push sur `main`.

## Règles éditoriales

- Ouvrir par un guide de lecture et « L’essentiel en deux minutes ».
- Donner à chaque intervention une phrase « En clair », puis un « Raisonnement d’expert » repliable.
- Documenter pour chaque recommandation le mécanisme, la menace, l’hypothèse critique, le mode d’échec, l’adaptation adverse, l’épreuve falsifiable, les contreparties et le risque résiduel.
- Présenter les échanges comme une reconstitution simulée, jamais comme des agents indépendants.
- Ajouter « Jr » aux noms connus, sauf au Contradicteur.
- Séparer les risques actuels documentés des scénarios de super IA hypothétique.
- Ne jamais présenter les scores comme des probabilités ou des mesures d’efficacité.
- Conserver les votes minoritaires, le rapport minoritaire, les inconnues et les risques résiduels.
- Fournir un glossaire et rappeler que la validation par des experts humains indépendants reste indispensable.

Le rapport quotidien autonome utilise du JavaScript local pour afficher les sections repliables. Il ne charge ni police, ni framework, ni ressource externe. Les versions Markdown restent lisibles sans JavaScript.

URL du site : https://massimofromfrance-del.github.io/revues-de-presse/panel-defense-ia/
