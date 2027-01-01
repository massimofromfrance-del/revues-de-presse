# Panel Défense IA

Site éditorial autonome du panel exploratoire simulé. Il ne reprend ni la navigation ni les contenus des revues de presse.

## Méthode

Chaque rapport comprend une revue d’antériorité, une exploration croisant maths, physique, informatique et chimie lorsque pertinent, un calcul reproductible avec paramètres fictifs, des objections et des conditions de réfutation. Les votes et scores de préférences ne sont plus utilisés.

## Pages

- index.html : accueil et accès aux explorations ;
- methode.html : protocole de recherche ;
- equipe.html : archétypes de raisonnement ;
- historique.html : explorations publiées ;
- dernier-rapport.html : redirection vers le dernier permalien ;
- rapports/ : pages HTML et versions Markdown complète et grand public ;
- data/site.json : données structurées ;
- manifest.json : empreintes SHA-256 des fichiers générés.

## Publication

Le script publish-exploratory.mjs utilise uniquement les modules standard de Node.js. Il lit site.json dans le dossier défini par PANEL_ROOT, écrit dans site/panel-defense-ia et enregistre les Markdown courants dans PANEL_KNOWLEDGE. Il refuse les sources non HTTPS, les liens de recherche internes, les tirets cadratins, les votes ou scores dans les refontes, les profils ou sources orphelins et les nouveaux liens locaux cassés.

La tâche quotidienne pousse uniquement les fichiers listés dans manifest.json sur main du dépôt massimofromfrance-del/revues-de-presse, puis vérifie les URL publiques avant de mettre à jour Knowledge. Les archives supprimées ne sont pas régénérées.

URL : https://massimofromfrance-del.github.io/revues-de-presse/panel-defense-ia/
