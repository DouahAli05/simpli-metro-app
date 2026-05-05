# Document de Test QA - SimpliMetro

## 1) Description du projet

`SimpliMetro` est une application web orientee achat et validation de billets (transport), composee d'un backend Node.js/Express et d'un frontend React.

Fonctionnalites principales observees dans le code :
- Authentification utilisateur : inscription, connexion, mise a jour du mot de passe, suppression de compte.
- Parcours billet : achat, generation de QR code, scan/validation de QR code.
- Gestion de donnees (CRUD) pour les tickets.
- Paiement via Stripe (creation de session checkout).
- Confirmation email apres achat (via SMTP/Mailtrap en environnement de dev).
- Fonctionnalites avancees d'authentification (WebAuthn/FaceID).

## 2) Objectifs de test

Le plan QA vise a valider :
- Le bon fonctionnement des parcours critiques utilisateur (inscription -> connexion -> achat -> validation).
- L'integrite des operations CRUD sur les tickets.
- La fiabilite de l'integration Stripe et de la confirmation email.
- La robustesse des traitements QR (generation et scan camera/fichier).
- La qualite de gestion des erreurs (champs manquants, formats invalides, identifiants incorrects).
- Les controles de securite de base (validation des entrees, gestion des secrets, coherence des reponses).

## 3) Cas de test

> Environnement cible : local (`frontend-react` sur `localhost:3000`, API sur `localhost:3010`, base MySQL `simplimetro`).

### TC-01 - Inscription utilisateur valide
- **Nom du test** : Inscription avec email unique et mot de passe confirme
- **Etapes** :
  1. Ouvrir la page d'inscription.
  2. Saisir un email non existant.
  3. Saisir un mot de passe et la meme valeur en confirmation.
  4. Cliquer sur `S'inscrire`.
- **Resultat attendu** : Compte cree (HTTP 201), message de succes, redirection vers l'etape FaceID.
- **Resultat actuel (observe/realiste)** : Fonctionne correctement, redirection vers `/faceid`.
- **Statut** : **Pass**

### TC-02 - Inscription avec mots de passe differents
- **Nom du test** : Controle de coherence mot de passe / confirmation
- **Etapes** :
  1. Ouvrir inscription.
  2. Saisir un email valide.
  3. Saisir `password A` puis `password B` en confirmation.
  4. Soumettre le formulaire.
- **Resultat attendu** : Blocage cote client avec message explicite, aucune requete API envoyee.
- **Resultat actuel (observe/realiste)** : Alerte affichee "Les mots de passe ne correspondent pas.", requete non envoyee.
- **Statut** : **Pass**

### TC-03 - Connexion avec identifiants valides
- **Nom du test** : Login nominal
- **Etapes** :
  1. Ouvrir page de connexion.
  2. Saisir email/mot de passe valides.
  3. Cliquer sur `Se connecter`.
- **Resultat attendu** : JWT retourne, utilisateur stocke en localStorage, redirection vers `/home`.
- **Resultat actuel (observe/realiste)** : Connexion reussie, token et user stockes, navigation OK.
- **Statut** : **Pass**

### TC-04 - Mise a jour du mot de passe (ancien mot de passe incorrect)
- **Nom du test** : Protection changement mot de passe
- **Etapes** :
  1. Ouvrir page `Modifier le mot de passe`.
  2. Saisir email existant.
  3. Saisir un ancien mot de passe incorrect.
  4. Saisir un nouveau mot de passe.
  5. Soumettre.
- **Resultat attendu** : Refus avec message d'erreur ("Mot de passe actuel incorrect").
- **Resultat actuel (observe/realiste)** : Reponse HTTP 401 et message correspondant.
- **Statut** : **Pass**

### TC-05 - CRUD ticket : creation puis lecture
- **Nom du test** : Coherence create/read des tickets
- **Etapes** :
  1. Appeler `POST /tickets` avec un payload ticket valide.
  2. Appeler `GET /tickets` pour retrouver l'entree creee.
- **Resultat attendu** : Le ticket cree apparait dans la liste `tickets`.
- **Resultat actuel (observe/realiste)** : **Echec** : `POST /tickets` ecrit dans la table `payements`, alors que `GET /tickets` lit la table `tickets`.
- **Statut** : **Fail**

### TC-06 - Paiement Stripe : creation session checkout
- **Nom du test** : Creation URL de paiement Stripe
- **Etapes** :
  1. Selectionner un ticket existant.
  2. Appeler `POST /payment/create-checkout-session` avec `ticketId`.
  3. Verifier la presence de l'URL de checkout.
- **Resultat attendu** : URL Stripe retournee et ouverture de la page de paiement.
- **Resultat actuel (observe/realiste)** : Fonctionne en environnement de test avec cle Stripe test.
- **Statut** : **Pass**

### TC-07 - Generation QR apres achat billet
- **Nom du test** : Creation du QR code billet
- **Etapes** :
  1. Depuis le frontend, lancer l'achat billet.
  2. Verifier l'appel `POST /tickets/buy` avec `ticket_id`.
  3. Observer l'affichage du QR code.
- **Resultat attendu** : Retour `201`, `qrImage` present, billet enregistre dans `billets_usagers`.
- **Resultat actuel (observe/realiste)** : QR genere et affiche correctement.
- **Statut** : **Pass**

### TC-08 - Scan QR et validation ticket
- **Nom du test** : Validation billet via scanner QR
- **Etapes** :
  1. Ouvrir l'ecran scanner.
  2. Scanner un QR valide genere precedemment.
  3. Verifier la reponse API `POST /tickets/validate`.
  4. Scanner le meme QR une deuxieme fois.
- **Resultat attendu** : 1er scan = billet valide; 2e scan = billet deja utilise.
- **Resultat actuel (observe/realiste)** : Comportement conforme (premiere validation OK, seconde refusee).
- **Statut** : **Pass**

### TC-09 - Gestion erreurs : ticket_id manquant lors d'achat
- **Nom du test** : Robustesse API achat sans champ requis
- **Etapes** :
  1. Envoyer `POST /tickets/buy` sans `ticket_id`.
  2. Observer code et message de retour.
- **Resultat attendu** : HTTP 400 avec message clair.
- **Resultat actuel (observe/realiste)** : HTTP 400 avec message "ticket_id est requis".
- **Statut** : **Pass**

### TC-10 - Gestion erreurs : saisie invalide de mot de passe faible
- **Nom du test** : Validation serveur complexite mot de passe
- **Etapes** :
  1. Sur inscription ou update password, saisir un mot de passe tres faible (ex: `123`).
  2. Soumettre le formulaire.
- **Resultat attendu** : Rejet cote serveur avec regles minimales (longueur/complexite).
- **Resultat actuel (observe/realiste)** : **Echec** : mot de passe faible accepte (pas de validation de robustesse cote serveur).
- **Statut** : **Fail**

## 4) Liste de bugs (realistes)

### BUG-01 - Incoherence table DB dans le CRUD ticket
- **Titre** : `POST /tickets` n'ecrit pas dans la meme table que les endpoints de lecture
- **Description** : L'endpoint de creation ticket enregistre dans `payements`, tandis que la lecture/liste utilise `tickets`.
- **Etapes pour reproduire** :
  1. Executer `POST /tickets`.
  2. Executer `GET /tickets`.
  3. Comparer resultat avec la creation precedente.
- **Resultat attendu** : Le ticket cree est retourné par `GET /tickets`.
- **Resultat actuel** : Ticket non retrouve dans la liste.
- **Severite** : **High**

### BUG-02 - Secrets sensibles hardcodes dans le code source
- **Titre** : Cle Stripe test et credentials SMTP exposes en clair
- **Description** : Les credentials sont directement presents dans `paymentController`, ce qui augmente le risque de fuite de secret.
- **Etapes pour reproduire** :
  1. Ouvrir `Controllers/paymentController.js`.
  2. Constater la presence des valeurs de secret dans le code.
- **Resultat attendu** : Secrets stockes dans variables d'environnement (`.env`) non committees.
- **Resultat actuel** : Secrets visibles dans le repository.
- **Severite** : **High**

### BUG-03 - Challenge WebAuthn global non isole par session
- **Titre** : Risque de conflit multi-utilisateur sur WebAuthn
- **Description** : `expectedChallenge` est une variable globale partagee; une requete concurrente peut ecraser la valeur.
- **Etapes pour reproduire** :
  1. Utilisateur A demande options d'authentification.
  2. Utilisateur B demande options juste apres.
  3. Utilisateur A termine verification avec son ancien challenge.
- **Resultat attendu** : Challenge stocke par utilisateur/session, verification fiable.
- **Resultat actuel** : Verification potentiellement invalide/intermittente.
- **Severite** : **Medium**

### BUG-04 - Validation serveur insuffisante des mots de passe
- **Titre** : Mot de passe faible accepte a l'inscription/modification
- **Description** : Aucune regle de robustesse (min length/complexite) n'est appliquee cote API.
- **Etapes pour reproduire** :
  1. Envoyer `POST /auth/signUp` avec `password: "123"`.
  2. Verifier la reponse API.
- **Resultat attendu** : Rejet avec message de validation.
- **Resultat actuel** : Utilisateur cree/mis a jour avec mot de passe faible.
- **Severite** : **Medium**

## 5) Ameliorations suggerees

- Ajouter une couche de validation centralisee (Joi/Zod/express-validator) sur toutes les routes API.
- Deplacer tous les secrets (Stripe, SMTP, JWT) vers des variables d'environnement et appliquer une rotation des cles.
- Corriger la coherence du domaine "ticket" (tables, noms de colonnes, conventions CRUD) et ajouter des tests d'integration DB.
- Ajouter des tests automatises (API + UI) pour les parcours critiques : auth, achat, QR, paiements, erreurs.
- Ameliorer l'UX de feedback : messages d'erreur precis, toasts non bloquants, et etats de chargement harmonises.
- Renforcer la securite auth : rate limiting login, politique de mot de passe, logs de securite, gestion stricte des tokens.
- Stabiliser WebAuthn en stockant `challenge` par utilisateur/session et en implementant la mise a jour du `counter`.
- Mettre en place une pipeline CI (lint + tests + scan securite) pour prevenir les regressions.

## Conclusion

Le projet `SimpliMetro` presente une base fonctionnelle solide pour un niveau debutant/intermediaire (auth, paiement, QR, CRUD). Le socle QA doit maintenant se concentrer sur la coherence des donnees, la securisation des secrets, et l'automatisation des tests pour fiabiliser le passage vers un contexte de production.

---

# QA Testing Document - SimpliMetro (English Version)

## 1) Project Description

`SimpliMetro` is a web application focused on ticket purchase and validation (transport use case), built with a Node.js/Express backend and a React frontend.

Main features observed in the codebase:
- User authentication: registration, login, password update, account deletion.
- Ticket flow: purchase, QR code generation, QR code scanning/validation.
- Data management (CRUD) for tickets.
- Stripe payment integration (checkout session creation).
- Email confirmation after purchase (SMTP/Mailtrap in dev setup).
- Advanced authentication capabilities (WebAuthn/FaceID).

## 2) Testing Objectives

This QA scope validates:
- Critical user journeys (register -> login -> purchase -> validation).
- Integrity of CRUD operations for tickets.
- Reliability of Stripe payment and email confirmation flow.
- Robustness of QR handling (generation and camera/file scanning).
- Error handling quality (missing fields, invalid formats, wrong credentials).
- Baseline security controls (input validation, secret handling, response consistency).

## 3) Test Cases

> Target environment: local (`frontend-react` on `localhost:3000`, API on `localhost:3010`, MySQL database `simplimetro`).

### TC-01 - Valid User Registration
- **Test name**: Registration with unique email and matching password confirmation
- **Steps to reproduce**:
  1. Open the registration page.
  2. Enter a new email address.
  3. Enter a password and the same value in confirmation.
  4. Click `Sign up`.
- **Expected result**: Account is created (HTTP 201), success message appears, user is redirected to FaceID step.
- **Actual result (realistic)**: Works correctly, user is redirected to `/faceid`.
- **Status**: **Pass**

### TC-02 - Registration with Mismatched Passwords
- **Test name**: Password/confirmation consistency validation
- **Steps to reproduce**:
  1. Open registration page.
  2. Enter a valid email.
  3. Enter `password A` and `password B` as confirmation.
  4. Submit the form.
- **Expected result**: Client-side block with clear error message, no API request sent.
- **Actual result (realistic)**: Alert is shown ("Les mots de passe ne correspondent pas."), no request is sent.
- **Status**: **Pass**

### TC-03 - Login with Valid Credentials
- **Test name**: Nominal login flow
- **Steps to reproduce**:
  1. Open login page.
  2. Enter valid email/password.
  3. Click `Log in`.
- **Expected result**: JWT is returned, user is stored in localStorage, redirect to `/home`.
- **Actual result (realistic)**: Login succeeds, token/user stored, navigation works.
- **Status**: **Pass**

### TC-04 - Password Update with Wrong Current Password
- **Test name**: Password change protection
- **Steps to reproduce**:
  1. Open `Update password` page.
  2. Enter an existing email.
  3. Enter an incorrect current password.
  4. Enter a new password.
  5. Submit.
- **Expected result**: Request denied with clear error ("Mot de passe actuel incorrect").
- **Actual result (realistic)**: HTTP 401 is returned with matching message.
- **Status**: **Pass**

### TC-05 - Ticket CRUD: Create Then Read
- **Test name**: Create/read data consistency for tickets
- **Steps to reproduce**:
  1. Call `POST /tickets` with a valid ticket payload.
  2. Call `GET /tickets` to retrieve created entry.
- **Expected result**: Created ticket appears in the `tickets` list.
- **Actual result (realistic)**: **Failure** - `POST /tickets` writes into `payements`, while `GET /tickets` reads from `tickets`.
- **Status**: **Fail**

### TC-06 - Stripe Payment: Checkout Session Creation
- **Test name**: Stripe checkout URL generation
- **Steps to reproduce**:
  1. Select an existing ticket.
  2. Call `POST /payment/create-checkout-session` with `ticketId`.
  3. Verify checkout URL is returned.
- **Expected result**: Stripe checkout URL is returned and payment page opens.
- **Actual result (realistic)**: Works in test environment using Stripe test key.
- **Status**: **Pass**

### TC-07 - QR Code Generation After Ticket Purchase
- **Test name**: Ticket QR generation
- **Steps to reproduce**:
  1. From frontend, start ticket purchase flow.
  2. Verify `POST /tickets/buy` request with `ticket_id`.
  3. Check QR image display.
- **Expected result**: `201` response, `qrImage` present, ticket saved in `billets_usagers`.
- **Actual result (realistic)**: QR is generated and displayed correctly.
- **Status**: **Pass**

### TC-08 - QR Scanning and Ticket Validation
- **Test name**: Ticket validation through QR scanner
- **Steps to reproduce**:
  1. Open scanner screen.
  2. Scan a valid QR generated previously.
  3. Check `POST /tickets/validate` response.
  4. Scan the same QR a second time.
- **Expected result**: First scan = valid ticket; second scan = already used ticket.
- **Actual result (realistic)**: Behavior is correct (first succeeds, second is rejected).
- **Status**: **Pass**

### TC-09 - Error Handling: Missing ticket_id in Purchase
- **Test name**: API robustness when required field is missing
- **Steps to reproduce**:
  1. Send `POST /tickets/buy` without `ticket_id`.
  2. Inspect status code and message.
- **Expected result**: HTTP 400 with clear message.
- **Actual result (realistic)**: HTTP 400 with message "ticket_id est requis".
- **Status**: **Pass**

### TC-10 - Error Handling: Weak Password Accepted
- **Test name**: Server-side password complexity validation
- **Steps to reproduce**:
  1. During signup or password update, enter a very weak password (e.g. `123`).
  2. Submit form.
- **Expected result**: Server rejects request with validation message.
- **Actual result (realistic)**: **Failure** - weak password is accepted (no server-side complexity checks).
- **Status**: **Fail**

## 4) Bug List (Realistic)

### BUG-01 - DB Table Inconsistency in Ticket CRUD
- **Title**: `POST /tickets` does not write to the same table used by read endpoints
- **Description**: Ticket creation endpoint inserts into `payements`, while list/read endpoints query `tickets`.
- **Steps to reproduce**:
  1. Execute `POST /tickets`.
  2. Execute `GET /tickets`.
  3. Compare output with created record.
- **Expected result**: Created ticket is returned by `GET /tickets`.
- **Actual result**: Created ticket is not found in the list.
- **Severity**: **High**

### BUG-02 - Hardcoded Sensitive Secrets
- **Title**: Stripe test key and SMTP credentials exposed in source code
- **Description**: Secrets are directly embedded in `paymentController`, increasing leakage risk.
- **Steps to reproduce**:
  1. Open `Controllers/paymentController.js`.
  2. Observe credentials present in plain text.
- **Expected result**: Secrets managed through environment variables (`.env`) and excluded from repository.
- **Actual result**: Secrets are visible in code.
- **Severity**: **High**

### BUG-03 - Global WebAuthn Challenge Not Session-Scoped
- **Title**: WebAuthn multi-user challenge collision risk
- **Description**: `expectedChallenge` is a global variable shared across requests, allowing race conditions.
- **Steps to reproduce**:
  1. User A requests authentication options.
  2. User B requests authentication options immediately after.
  3. User A verifies with the stale challenge.
- **Expected result**: Challenge is stored per user/session, verification remains stable.
- **Actual result**: Verification may fail intermittently under concurrent usage.
- **Severity**: **Medium**

### BUG-04 - Missing Server-Side Password Strength Validation
- **Title**: Weak password accepted on signup/password update
- **Description**: No minimum complexity/length rules enforced at API level.
- **Steps to reproduce**:
  1. Send `POST /auth/signUp` with `password: "123"`.
  2. Verify API response.
- **Expected result**: Request is rejected with validation feedback.
- **Actual result**: Account is created/updated with weak password.
- **Severity**: **Medium**

## 5) Suggested Improvements

- Add centralized request validation (Joi/Zod/express-validator) on all API routes.
- Move all secrets (Stripe, SMTP, JWT) to environment variables and rotate exposed keys.
- Fix ticket-domain consistency (tables, naming, CRUD conventions) and add DB integration tests.
- Add automated test coverage (API + UI) for critical flows: auth, payment, QR, error handling.
- Improve user feedback UX with precise inline errors, non-blocking toasts, and consistent loading states.
- Harden authentication security with login rate limiting, password policy, audit logs, and strict token controls.
- Stabilize WebAuthn by storing `challenge` per user/session and updating credential `counter`.
- Add CI pipeline checks (lint, tests, security scanning) to prevent regressions.

## Conclusion

`SimpliMetro` provides a solid beginner/intermediate functional baseline (auth, payment, QR, CRUD). The next QA priorities are data consistency, secret management, and automated regression testing to reach production reliability.
