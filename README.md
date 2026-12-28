# Revues de presse 📰

App web mobile regroupant les revues de presse quotidiennes (IA, archéologie, espace, agenda région Sud, sorties cinéma), avec historique, pliage des rubriques, filtres et l'analyse croisée de Mistral.

## URL
https://massimofromfrance-del.github.io/revues-de-presse/

## Structure
- `index.html` : l'application (fichier unique, sans dépendance)
- `content.json` : les éditions quotidiennes ; l'app le recharge et fusionne son historique

## Mise à jour quotidienne
Chaque matin, une tâche planifiée Vibe pousse l'édition du jour dans `content.json` ; le site se met à jour automatiquement.
