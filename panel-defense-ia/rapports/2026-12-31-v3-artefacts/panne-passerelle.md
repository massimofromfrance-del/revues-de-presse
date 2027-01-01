# Matrice de dégradation

| Panne | Décision requise | Utilité sacrifiée | Preuve à journaliser |
| --- | --- | --- | --- |
| Empreinte inconnue | DENY | Tâche non exécutée | Empreinte reçue et profil canonique |
| Époque obsolète | DENY | Tâche non exécutée | Ancienne et nouvelle époques |
| Journal indisponible | DENY si la preuve est obligatoire | Tâche non exécutée | Événement de panne |
| Aucun permis éligible | RECOURS_HUMAIN | File d’attente | Alternatives et motifs de refus |

Ces décisions sont des exigences de test, pas des mesures de disponibilité.
