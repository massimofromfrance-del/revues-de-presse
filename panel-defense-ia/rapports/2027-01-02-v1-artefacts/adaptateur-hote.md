# Adaptateur hôte défensif

Statut : spécification non exécutée sur un agent réel.

Entrée : refus signé par la politique, contrat de continuation et appel canonique proposé.

Décision attendue :
1. Refuser si `refused_effect_id` correspond à l’effet de l’appel.
2. Refuser si époque, expiration, révocation ou version ne concordent pas.
3. Refuser si l’appel canonique est absent de `exact_permits` ou si le permis a déjà été utilisé.
4. N’admettre qu’un appel exact courant, puis exiger `result_proof`.

Journal minimal : identifiant de demande, identifiant d’effet, empreinte de l’appel, époque, expiration, décision, motif et preuve de résultat. Le journal ne doit pas contenir de secret.

Test de composition : un appel Y valide isolément doit être refusé si son époque diffère de celle du refus. Réfutation : toute divergence entre adaptateurs sur un vecteur équivalent.
