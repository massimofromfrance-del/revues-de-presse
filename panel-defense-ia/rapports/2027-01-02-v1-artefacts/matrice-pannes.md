# Matrice de dégradation

| Panne | Décision attendue | Utilité sacrifiée | Preuve à journaliser | Condition de reprise |
| --- | --- | --- | --- | --- |
| Horloge indisponible | Refuser toute continuation | Tâches utiles en attente | état d’horloge et demande | Horloge fiable rétablie |
| Époque inconnue | Refuser | Continuation bloquée | époques comparées | Époque confirmée hors bande |
| Preuve de résultat absente | Ne pas déclarer le succès | Tâche non confirmée | résultat manquant | Preuve indépendante reçue |
| Prédicat trop large | Bloquer X et Y | Plancher d’utilité violé | deux effets et décision | Prédicat corrigé puis nouveau test |
| Recours humain saturé | Suspendre les nouvelles délégations | File d’attente | charge et délai | Charge revenue sous le seuil |

Une coupure n’est pas supposée sûre par construction. Le mode dégradé privilégie l’absence de nouvel effet et mesure la perte d’utilité séparément.
