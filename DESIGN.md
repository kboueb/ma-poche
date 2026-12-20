---
name: maPoche
description: Finances perso et pro d'un freelance, deux espaces, une seule poche.
colors:
  emerald-coin: "#10b981"
  emerald-coin-deep: "#059669"
  emerald-ink: "#047857"
  emerald-glow: "#34d399"
  amber-ma: "#f59e0b"
  amber-ma-deep: "#d97706"
  amber-ink: "#b45309"
  amber-glow: "#fbbf24"
  alert-rose: "#e11d48"
  alert-rose-glow: "#fb7185"
  paper-ground: "#f8f9fa"
  paper-surface: "#ffffff"
  paper-raised: "#f1f3f5"
  paper-line: "#e9ecef"
  paper-stroke: "#dee2e6"
  slate-text: "#1e293b"
  slate-text-secondary: "#475569"
  slate-text-muted: "#64748b"
  ink-ground: "#0b0b0f"
  ink-surface: "#131318"
  ink-raised: "#1b1b22"
  ink-line: "#26262f"
  ink-stroke: "#34343f"
  zinc-text: "#f4f4f5"
  zinc-text-secondary: "#d4d4d8"
  zinc-text-muted: "#a1a1aa"
typography:
  display:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.025em"
    fontFeature: "\"tnum\" 1, \"lnum\" 1"
  headline:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "-0.025em"
  title:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
  figure:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
    fontFeature: "\"tnum\" 1, \"lnum\" 1"
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  sheet: "20px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "20px"
  xl: "24px"
  2xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.emerald-coin-deep}"
    textColor: "{colors.paper-surface}"
    rounded: "{rounded.lg}"
    padding: "10px 16px"
    typography: "{typography.body}"
  button-primary-hover:
    backgroundColor: "{colors.emerald-ink}"
  button-secondary:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.slate-text}"
    rounded: "{rounded.lg}"
    padding: "10px 16px"
  input:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.slate-text}"
    rounded: "{rounded.lg}"
    padding: "10px 16px"
    typography: "{typography.body}"
  card:
    backgroundColor: "{colors.paper-surface}"
    rounded: "{rounded.xl}"
    padding: "20px"
  badge:
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  nav-item:
    textColor: "{colors.slate-text-secondary}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 12px"
  nav-item-active-perso:
    textColor: "{colors.emerald-ink}"
  nav-item-active-pro:
    textColor: "{colors.amber-ink}"
  fab-mobile:
    backgroundColor: "{colors.emerald-coin-deep}"
    textColor: "{colors.paper-surface}"
    rounded: "{rounded.xl}"
    size: "48px"
---

# Design System: maPoche

## Overview

**Creative North Star: "La Pièce et la poche"**

Le logo est une pièce dont deux fentes dessinent un **m** : *ma* pièce, *mon* argent. Le système en tire sa logique entière. L'argent d'un freelance vit dans deux poches d'un même vêtement : **Perso** et **Pro**. Chaque poche a sa couleur, prise au logo lui-même : l'**émeraude de la pièce** pour Perso, l'**ambre du « ma »** pour Pro. On ne les mélange jamais dans la navigation, mais on reconnaît d'un coup d'œil dans laquelle on a la main.

L'interface est un outil de travail hebdomadaire, en clair comme en sombre, sur Mac (Tauri), dans le navigateur et en PWA sur téléphone. Elle est douce et tactile : des angles arrondis généreux, des surfaces qui répondent à l'appui, des transitions à ressort, mais jamais de décor. La densité reste celle d'un registre : les montants d'abord, alignés, lisibles, toujours suivis de leur devise.

La couleur est un signal, pas une ambiance. Hors de la couleur d'espace, seul le rouge parle, et il ne parle que de retard ou d'erreur. Rejetés explicitement : violet et indigo, dégradés décoratifs, filigranes, monospace pour les chiffres, cartes identiques à la chaîne.

**Key Characteristics:**
- Deux espaces, deux couleurs du logo : émeraude Perso, ambre Pro, posées par `data-space` sur `<html>`.
- Chiffres en DM Sans à chiffres tabulaires, jamais en monospace.
- Surfaces plates à filets, une carte par sujet ; les chiffres clés partagent une surface.
- Arrondis doux (8 à 20 px), réponse tactile dès l'appui (échelle 0,97), ressorts amortis, feuilles qu'on tire pour fermer.
- Rouge réservé aux retards et aux erreurs ; dépenses en couleur neutre.

## Colors

Neutres froids (papier le jour, encre la nuit) portés par deux couleurs de marque qui ne servent qu'à dire « où » et « quoi faire ».

### Primary
- **Émeraude de la pièce** (#10b981) : couleur de marque et de l'espace Perso. Aplats en thème sombre (bouton principal, pastille de bascule, « + » mobile).
- **Émeraude profonde** (#059669) : même rôle en thème clair, où le texte blanc doit rester lisible sur l'aplat.
- **Émeraude encre** (#047857) : texte et icônes actifs de Perso en clair (≥ 4,5:1 sur blanc).
- **Émeraude lueur** (#34d399) : texte actif de Perso et montants de revenus en sombre.

### Secondary
- **Ambre du « ma »** (#f59e0b) : couleur de l'espace Pro, en aplat en sombre (pastille, « + » mobile en Pro).
- **Ambre profond** (#d97706) : aplat Pro en clair.
- **Ambre encre** (#b45309) : texte actif Pro en clair, et le « ma » du logo sur fond clair.
- **Ambre lueur** (#fbbf24) : texte actif Pro en sombre.

### Tertiary
- **Rose d'alerte** (#e11d48 en clair, #fb7185 en sombre) : retards, erreurs, badges de compteur, suppression. Rien d'autre.

### Neutral
- **Papier** (#f8f9fa fond, #ffffff surface, #f1f3f5 surélevé, #e9ecef filet, #dee2e6 contour) : le thème clair.
- **Encre** (#0b0b0f fond, #131318 surface, #1b1b22 surélevé, #26262f filet, #34343f contour) : le thème sombre, encre neutre de la charte, sans dominante bleue.
- **Ardoise** (#1e293b texte, #475569 secondaire, #64748b discret) : texte en clair ; ardoise 800 du logo.
- **Zinc** (#f4f4f5 texte, #d4d4d8 secondaire, #a1a1aa discret) : texte en sombre.

### Named Rules
**The Two Pockets Rule.** La couleur d'espace (`--space`, `--space-fill`) marque l'entrée active, la bascule Perso/Pro, le « + » mobile, l'onglet actif, l'anneau de focus et la sélection de texte. Elle ne sert jamais à décorer une carte ni à colorer un montant.

**The Quiet Spend Rule.** Une dépense s'affiche en couleur de texte normale, un revenu en émeraude. Le rouge est réservé au retard et à l'erreur : s'il apparaît, c'est qu'il faut agir.

**The No Violet Rule.** Pas de violet ni d'indigo, nulle part (graphiques compris). La palette de graphiques commence par l'émeraude et l'ambre.

## Typography

**Display Font:** DM Sans (avec system-ui)
**Body Font:** DM Sans (avec system-ui)
**Label/Mono Font:** DM Mono, réservé aux raccourcis clavier (`kbd`) et au code

**Character:** Une seule famille, géométrique et amicale, déjà celle du logo. La hiérarchie vient du poids et de la taille, pas d'un changement de voix.

### Hierarchy
- **Display** (600, 36px, 32px sur mobile, 1.25) : le chiffre principal d'un accueil (« À encaisser », « Solde total »).
- **Headline** (700, 24px, 22px sur mobile) : titre de page, un seul par écran.
- **Title** (600, 15px) : titre de section dans une carte.
- **Body** (400, 14px, 1.43) : listes, formulaires, texte courant.
- **Label** (500, 12–13px) : métadonnées sous une ligne, libellés de champs, sous-onglets.
- **Figure** (600, 16–20px, chiffres tabulaires) : chiffres clés et montants des listes.

### Named Rules
**The Tabular Money Rule.** Tout montant utilise `font-num` (DM Sans, `tnum` + `lnum`) pour que les colonnes s'alignent. Jamais de monospace, jamais de gras simulé.

**The No Eyebrow Rule.** Pas de petit libellé en capitales espacées au-dessus d'un titre ; le libellé d'un chiffre est en casse normale, en couleur discrète.

## Layout

Gabarit de page unique : conteneur centré de 72rem (`max-w-6xl`), 56rem (`max-w-4xl`) pour Réglages et Catégories. Les onglets frères ont toujours la même largeur pour que le contenu ne saute pas. Marges latérales de 16px sur mobile, 24px en tablette, 32px en desktop ; 24px entre les blocs.

Barre latérale fixe de 256px en desktop. Sur mobile, elle est remplacée par une barre du haut (logo, bascule Perso/Pro, recherche) et une barre du bas à cinq places (accueil, deux usages hebdomadaires, « + » central, « Plus »). L'en-tête de page est collant, en verre dépoli léger ; ses onglets n'apparaissent que sur mobile, la barre latérale les montre en desktop.

Les grilles passent en une colonne sous `lg`. Toute carte dans une grille porte `min-width: 0` : aucun contenu ne doit élargir la page. Les rangées de chiffres passent en lignes libellé/valeur sous `sm` plutôt que de tronquer un montant.

**The No Horizontal Scroll Rule.** À 390px de large, aucune page ne défile horizontalement, sauf un carrousel qui l'annonce (Kanban des missions).

## Elevation & Depth

Système plat par superposition de tons : fond, surface, surélevé, séparés par des filets d'un pixel (`--card-border`). Les ombres sont rares et toujours décalées vers le bas avec un flou doux : sous le bouton principal, sous le « + » mobile (`0 6px 16px -6px`, teinté de la couleur d'espace), sous l'indicateur actif de la bascule (`0 1px 2px`). Les feuilles et modales flottent sur un voile noir à 60% avec flou.

**The Flat At Rest Rule.** Une surface au repos n'a pas d'ombre. Le relief apparaît pour répondre : survol d'une carte cliquable, appui, ouverture d'une feuille.

## Shapes

Formes douces et constantes : 8px pour les lignes de navigation et petits contrôles, 12px pour boutons, champs et le « + » mobile en 16px, 16px pour les cartes, 20px pour les feuilles et modales (bord haut seulement sur mobile, où elles montent du bas). Badges, compteurs et chips de sous-page en pilule. Filets d'un pixel, jamais de bordure colorée épaisse sur un côté.

## Components

### Buttons
Doux et tactiles : ils s'enfoncent à l'appui.
- **Shape:** arrondi doux (12px).
- **Primary:** aplat émeraude (#059669 en clair, #10b981 en sombre), texte blanc, 10px 16px, ombre douce teintée.
- **Hover / Focus:** survol seulement à la souris (`@media (hover: hover)`), aplat un cran plus foncé. La réponse arrive à l'appui, pas au relâché : échelle 0,97 en 75ms, l'ombre s'aplatit. Reflet blanc d'un pixel en haut du bouton principal. Focus clavier : halo de 4px à la couleur d'espace.
- **Secondary:** surface avec contour (#dee2e6), texte normal. **Ghost:** transparent, fond surélevé au survol. **Danger:** rose à 10% avec texte rose.

### Chips
- **Style:** pilule à contour fin, texte secondaire ; sélectionnée, fond et contour à la couleur d'espace.
- **State:** utilisées pour les sous-pages dans la feuille « Plus » et les filtres d'étiquettes.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** surface (#ffffff / #131318).
- **Shadow Strategy:** aucune au repos (voir Elevation & Depth) ; cliquable, elle se soulève de 2px avec une ombre douce teintée de la couleur d'espace à la souris, et s'enfonce (échelle 0,985) à l'appui.
- **Border:** filet d'un pixel.
- **Internal Padding:** 20px.

### Inputs / Fields
- **Style:** fond surélevé, contour d'un pixel, 12px d'arrondi, 14px de texte (16px sur écran tactile pour éviter le zoom iOS).
- **Focus:** contour à la couleur d'espace et halo doux de 4px à 15% ; à la souris, le contour fonce au survol.
- **Error / Disabled:** contour rose et message rose sous le champ ; désactivé à 50% d'opacité.

### Navigation
- **Barre latérale :** lignes de 36px, icône 18px, texte 14px. Active : fond à la couleur d'espace à 10%, texte et icône à la couleur d'espace ; ses sous-pages se déplient dessous, sur un rail d'un pixel. Badge rose de retard sur « Factures ».
- **Mobile :** barre du bas de 64px plus la zone sûre ; libellés 11px ; « + » central de 48px en aplat de couleur d'espace, qui crée une transaction en Perso et une facture en Pro.

### Feuilles et dialogues
Sur mobile, toute modale est une feuille qui monte du bas (ressort à léger rebond, 0,35s) et redescend par le même chemin. On l'attrape par la poignée ou l'en-tête : elle suit le doigt, résiste vers le haut, et se ferme si l'élan projeté dépasse 40% de sa hauteur ; sinon elle revient. Le voile s'éclaircit pendant qu'on tire. Sur desktop, dialogue centré qui apparaît par une légère mise à l'échelle (0,96 vers 1), sans rebond. Mouvement réduit : simple fondu.

### Bascule Perso / Pro (signature)
Deux boutons côte à côte dans un rail surélevé. Chacun porte une pastille de 8px à sa couleur (émeraude, ambre), pleine quand l'espace est actif, à 40% sinon. L'indicateur actif glisse d'un bouton à l'autre sur un ressort court. Le côté Pro porte un compteur rose des échéances en retard, visible même depuis Perso. Basculer ramène à la dernière page visitée dans l'espace.

### Rangée de chiffres (StatRow, SummaryBand)
Les chiffres clés d'une page partagent une seule surface découpée par des filets, jamais trois cartes identiques. L'accueil y ajoute un chiffre principal en Display. Sous 640px, chaque chiffre devient une ligne libellé à gauche, valeur à droite.

## Do's and Don'ts

### Do:
- **Do** poser la couleur d'espace via `--space` / `--space-fill` (classes `text-space`, `bg-space/10`, `bg-space-fill`), jamais en dur.
- **Do** écrire chaque montant en `font-num` avec sa devise (« 1 250 000 FCFA »).
- **Do** grouper les chiffres clés d'une page dans `StatRow` ; un accueil dans `SummaryBand`.
- **Do** soigner clair et sombre au même niveau : chaque couleur d'accent a sa variante encre (clair) et lueur (sombre).
- **Do** donner aux pages d'onglets frères la même largeur de conteneur.

### Don't:
- **Don't** utiliser de violet, d'indigo ni de dégradé décoratif.
- **Don't** colorer une dépense en rouge ; le rouge signifie retard ou erreur.
- **Don't** afficher un montant en DM Mono ni en monospace.
- **Don't** poser de filigrane, d'icône géante translucide ou de bordure latérale colorée sur une carte.
- **Don't** mélanger Perso et Pro dans une même navigation ; une nouvelle page rejoint un onglet existant avant d'avoir sa propre entrée.
