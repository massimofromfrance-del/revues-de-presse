# Panel Défense IA, Atelier de conception

Site éditorial autonome. Il ne reprend ni la navigation ni les contenus des revues de presse.

## Méthode

Chaque chantier commence par un titre, un résumé, un exemple pédagogique et un glossaire accessibles aux néophytes. Il comprend ensuite une revue d’antériorité, des briques reprises, un assemblage candidat, un modèle de menace, des statuts mesurés, modélisés et non reproduits, un calcul avec dénominateurs et incertitudes, dix artefacts techniques, des conditions de réfutation et un protocole.

Les profils sont produits par le même modèle. Ils ne délibèrent pas et ne votent pas. Aucun score, vote, poids multicritère ou faux consensus n’est utilisé.

## Pages et artefacts

- index.html : accueil et accès aux chantiers ;
- methode.html : contrat de mesure et statuts de preuve ;
- equipe.html : dix contrôles techniques ;
- historique.html : rapports courants ;
- dernier-rapport.html : redirection vers le dernier permalien ;
- rapports/ : pages HTML, Markdown et artefacts par rapport ;
- outils/ : script Python, résultats JSON, CSV et journal d’exécution ;
- data/site.json : données structurées ;
- manifest.json : empreintes SHA-256 des fichiers générés.

## Reproduction des calculs

Le script outils/atelier_models.py utilise Python, pandas et statsmodels. Dans l’environnement de travail, il se lance avec l’activation Python fournie. Il écrit ses résultats à côté du script. Les comptages EBDP sont publiés ; les modèles de moniteurs et le modèle physique sont synthétiques.

## Publication

Le script publish-exploratory.mjs utilise uniquement les modules standard de Node.js. Il refuse les sources non HTTPS, les liens internes de recherche, les tirets cadratins, les votes ou scores, les profils ou sources orphelins, les artefacts incomplets, les statuts de preuve manquants, les lectures néophytes incomplètes et les liens locaux cassés. Les grilles utilisent des colonnes fluides et les tableaux larges défilent dans leur propre conteneur.

Les anciens points d’entrée generate.mjs et publish-daily.mjs délèguent au générateur Atelier. validate.mjs régénère localement les fichiers avant d’appliquer les mêmes contrôles. La tâche quotidienne ne pousse que les fichiers listés dans manifest.json sur main du dépôt massimofromfrance-del/revues-de-presse, puis vérifie les URL publiques avant de mettre à jour Knowledge. Les archives supprimées ne sont pas régénérées.

URL : https://massimofromfrance-del.github.io/revues-de-presse/panel-defense-ia/
