# Backlog Technique — Personne B
**Périmètre :** Moteur métier de répétition espacée, Sessions de revue, Évaluation/Dérogation et Parcours de revue React.  
**Objectif de non-chevauchement :** Tu es propriétaire exclusif des routes `/review-sessions`, `/cards/{cardId}/evaluation` et `/cards/{cardId}/review`, de la table `review_sessions` (et table de liaison session-fiches), ainsi que des écrans React de session de review.

---

## Phase 1 — Urgent (Jour 1)

### [B-01] Backend Express (Domaine pur) : Moteur d'évaluation et règles de transition
* **Priorité :** Critique
* **Description :** Implémenter la logique métier pure (sans dépendance HTTP) de calcul d'écart, de conformité, de transition de niveaux et d'éligibilité temporelle.
* **Spécifications techniques :**
  * **Conformité & Écart :**
    * Si `AT_LEAST` : conforme si `measuredValue >= threshold`.
    * Si `AT_MOST` : conforme si `measuredValue <= threshold`.
    * Si conforme : `deviationRate = 0`, `conformity = 'CONFORM'`.
    * Si non conforme : `deviationRate = Math.abs(measuredValue - threshold) / threshold`.
      * Si `deviationRate <= 0.20` : `conformity = 'MINOR_DEVIATION'`.
      * Si `deviationRate > 0.20` : `conformity = 'MAJOR_DEVIATION'`.
  * **Transitions de niveaux :**
    * Si conforme (ou `forceConformity === true`) : `LEVEL_1 -> LEVEL_2 -> LEVEL_3 -> LEVEL_4 -> LEVEL_5 -> LEVEL_6 -> STABILIZED`.
    * Si `MINOR_DEVIATION` (sans dérogation) : recule d'un niveau (plancher à `LEVEL_1`).
    * Si `MAJOR_DEVIATION` (sans dérogation) : retour à `LEVEL_1`.
  * **Délais par niveau (en jours calendaires) :**
    * `LEVEL_1`: 1j, `LEVEL_2`: 2j, `LEVEL_3`: 3j, `LEVEL_4`: 5j, `LEVEL_5`: 8j, `LEVEL_6`: 13j.
    * Une fiche nouvellement créée (`lastReviewDate === null`) est éligible immédiatement.
    * Une fiche `STABILIZED` n'est jamais éligible.
* **Critères d'acceptation :**
  * Couverture par tests unitaires sur tous les cas limites (écart exact à `0.20`, `LEVEL_1` en écart mineur, `LEVEL_6` conforme vers `STABILIZED`, `forceConformity: true` sur écart majeur).

---

## Phase 2 — Priorité Haute (Jours 2–3)

### [B-02] Backend Express : Simulation d'évaluation (`POST /cards/{cardId}/evaluation`)
* **Priorité :** Haute
* **Description :** Permettre au front d'évaluer une mesure par rapport au seuil d'une fiche sans modifier l'état de la fiche en base.
* **Spécifications techniques :**
  * Valider `cardId` (UUID) et `measuredValue` (`number >= 0`). Retourner `400` si invalide, `404` si la fiche n'existe pas.
  * Utiliser le moteur `[B-01]` pour calculer et retourner HTTP `200` au format `Evaluation` (`measuredValue`, `threshold`, `comparison`, `deviationRate`, `conformity`).
  * **Aucune écriture en base** ne doit être effectuée par cet endpoint.
* **Critères d'acceptation :**
  * Retourne `200` avec le taux d'écart exact et la conformité.
  * Ne modifie ni `level` ni `lastReviewDate` de la fiche.

---

### [B-03] Backend Express & SQL : Enregistrement d'une revue (`PATCH /cards/{cardId}/review`)
* **Priorité :** Haute
* **Description :** Enregistrer la revue d'une fiche appartenant à la session du jour, appliquer la dérogation éventuelle et mettre à jour son niveau en SQL.
* **Spécifications techniques :**
  * Valider `measuredValue >= 0` (`400` si invalide) et l'existence de la fiche (`404` si introuvable).
  * Vérifier que la fiche fait bien partie des fiches proposées dans la session active du jour et n'a pas déjà été évaluée dans cette session (`400` sinon).
  * Calculer l'évaluation et appliquer la transition de niveau en tenant compte de `forceConformity` (défaut `false`).
  * Mettre à jour en base : `card.level`, `card.lastReviewDate` (date de la session), et marquer la fiche comme évaluée dans la session.
  * Retourner HTTP `200` au format `ReviewOutcome` (`card`, `evaluation`, `previousLevel`, `waived: Boolean(forceConformity)`).
* **Critères d'acceptation :**
  * Une fiche non proposée dans la session du jour renvoie `400`.
  * `waived` est `true` uniquement si `forceConformity: true` a été envoyé.
  * La fiche mise à jour et son `previousLevel` sont correctement retournés.

---

## Phase 3 — Priorité Moyenne (Jours 3–4)

### [B-04] Backend Express & SQL : Démarrage de session de revue (`POST /review-sessions`)
* **Priorité :** Moyenne
* **Description :** Créer la session de revue journalière (une seule par date) et sélectionner les fiches à revoir.
* **Spécifications techniques :**
  * Récupérer `req.body?.date` (format `YYYY-MM-DD`) ou utiliser la date du jour par défaut.
  * Vérifier en SQL si une session existe déjà pour cette `date`. Si oui, retourner HTTP `409` (`Error`).
  * Sélectionner les fiches éligibles (statut `!= STABILIZED`) :
    1. Fiches dont `lastReviewDate === null` OU `(dateSession - lastReviewDate) >= delai(level)` (en jours calendaires).
    2. Fiches qui étaient présentes dans la session précédente mais **non évaluées** (règle J+1 validée : elles sont re-proposées dès la session suivante même si leur délai de niveau n'était pas atteint).
  * Persister la `ReviewSession` et la liste des fiches associées en base, puis retourner HTTP `201` (`{ date, cards }`).
* **Critères d'acceptation :**
  * Deux appels sur la même date retournent `201` puis `409`.
  * Une fiche non évaluée à la session $N$ réapparaît automatiquement à la session $N+1$.
  * Une fiche `STABILIZED` n'apparaît jamais.

---

### [B-05] Frontend React : Parcours complet de session de revue
* **Priorité :** Moyenne
* **Description :** Implémenter l'interface de session de revue permettant de démarrer la session, évaluer chaque fiche, visualiser les écarts, appliquer une dérogation et valider.
* **Spécifications techniques :**
  * **Démarrage :** Bouton « Lancer la session » appelant `POST /review-sessions`. Gérer explicitement l'erreur `409` (message clair : « Une session a déjà été réalisée aujourd'hui ») et le cas liste vide (« Aucune fiche à revoir aujourd'hui »).
  * **Étape 1 — Saisie & Pré-évaluation :** Pour la fiche courante, saisir `measuredValue` et déclencher `POST /cards/{cardId}/evaluation` (« Vérifier la mesure »).
  * **Étape 2 — Visualisation de l'écart & Dérogation :**
    * Si `CONFORM` : affichage vert, bouton « Valider la revue ».
    * Si `MINOR_DEVIATION` ou `MAJOR_DEVIATION` : afficher comparativement la mesure saisie vs le seuil attendu, le pourcentage d'écart (`deviationRate * 100`%), l'impact prévu sur le niveau (`-1 niveau` ou `retour niveau 1`), et une case à cocher **« Forcer la conformité (dérogation) »** (`forceConformity`).
  * **Étape 3 — Validation :** Appel à `PATCH /cards/{cardId}/review`, affichage du récapitulatif (`previousLevel` → `card.level`, badge `STABILIZED` ou `Dérogation appliquée`), puis passage à la fiche suivante (avec possibilité d'interrompre la session à tout moment en laissant les fiches restantes non évaluées).
* **Critères d'acceptation :**
  * L'utilisateur visualise clairement l'écart avant de valider une mesure non conforme.
  * Le passage à `STABILIZED` depuis `LEVEL_6` est mis en valeur.
  * L'utilisateur peut quitter la session en cours de route sans perdre les revues déjà validées.