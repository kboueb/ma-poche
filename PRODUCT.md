# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Livrée aussi en app desktop (Tauri, macOS) et en PWA mobile ; même code, même langage visuel.

## Users

Un seul utilisateur : le propriétaire de l'app, freelance, qui gère à la fois son argent personnel et son activité. Pas de multi-utilisateur ni d'équipe à prévoir.

## Product Purpose

maPoche répond à deux questions, chacune dans son propre espace :

- **Perso** : où en est mon argent ? (comptes, transactions, budgets, patrimoine)
- **Pro** : qui me doit quoi, et quand ça arrive ? (factures, paiements, missions, clients)

Réussite : en ouvrant l'app, on sait en quelques secondes dans quel espace on est et où trouver ce qu'on cherche.

## Positioning

Un seul outil pour un freelance dont l'argent pro et l'argent perso se rejoignent : une échéance de facture payée crée la recette correspondante côté comptes, et la trésorerie projetée tient compte des paiements clients attendus.

## Operating Context

- Usage hebdomadaire réel : **Transactions & comptes** (Perso) et **Factures & paiements** (Pro). Le reste est secondaire et ne doit pas encombrer la navigation.
- Devise par défaut XOF (FCFA) ; EUR, USD, GBP gérées.
- Saisie rapide (raccourci N, ⌘K), import CSV, rappels d'échéances, verrouillage Touch ID sur desktop.

## Capabilities and Constraints

- Perso : transactions (dont récurrentes), comptes, budgets, objectifs, échéancier, patrimoine, simulateur de dettes, rapports.
- Pro : factures (échéances, paiements partiels, régie mensuelle), devis, missions (TJM, budget, rentabilité), temps passé, clients.
- Système : catégories, réglages.
- Données sur Supabase (RLS par utilisateur) ; montants en NUMERIC.
- Interface en français.

## Product Principles

1. **Deux espaces, jamais mélangés dans la navigation.** On bascule explicitement entre Perso et Pro ; chaque espace a sa navigation courte.
2. **L'usage hebdomadaire en premier.** Transactions/Comptes et Factures sont à un clic ; le reste est regroupé ou en onglets.
3. **Pas de nouveau module sans place claire.** Une fonctionnalité ajoutée rejoint une page existante (onglet, section) avant d'obtenir une entrée de navigation.
4. **Les chiffres sont justes avant d'être jolis.** Calculs testés, arrondis au centime, devise toujours explicite.
