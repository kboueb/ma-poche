import {
  LayoutDashboard, ArrowLeftRight, Wallet, PieChart, CalendarClock, Building2,
  Briefcase, ReceiptText, Users, Settings, BarChart3, Repeat, Target, Calculator,
  FileSignature, Timer, Tag, HandCoins, type LucideIcon,
} from "lucide-react";

/**
 * Architecture d'information de maPoche (voir PRODUCT.md).
 * Deux espaces séparés, Perso et Pro, chacun avec une navigation courte.
 * Les pages secondaires ne sont plus dans la barre latérale : ce sont des
 * onglets de leur page parente (ex. Récurrentes dans Transactions).
 */

export type Space = "perso" | "pro";

export interface NavTab {
  to: string;
  label: string;
  /** Icône et mots-clés : utilisés par la palette ⌘K. */
  icon?: LucideIcon;
  keywords?: string;
}

export interface NavEntry {
  /** Route d'arrivée de l'entrée (premier onglet). */
  to: string;
  label: string;
  icon: LucideIcon;
  /** Onglets de la page ; le premier correspond à `to`. Absent = page simple. */
  tabs?: NavTab[];
  /** Mots-clés de recherche (palette ⌘K) pour l'entrée elle-même. */
  keywords?: string;
  tourClass?: string;
}

export const SPACES: Record<Space, { label: string; home: string; entries: NavEntry[] }> = {
  perso: {
    label: "Perso",
    home: "/",
    entries: [
      {
        to: "/", label: "Accueil", icon: LayoutDashboard,
        keywords: "accueil dashboard tableau de bord solde",
        tabs: [{ to: "/", label: "Vue d'ensemble" }, { to: "/rapports", label: "Rapports", icon: BarChart3, keywords: "rapport comparaison mois statistiques" }],
      },
      {
        to: "/transactions", label: "Transactions", icon: ArrowLeftRight, tourClass: "tour-nav-transactions",
        keywords: "transaction depense recette operation",
        tabs: [{ to: "/transactions", label: "Toutes" }, { to: "/recurrentes", label: "Récurrentes", icon: Repeat, keywords: "recurrent abonnement prelevement" }],
      },
      { to: "/accounts", label: "Comptes", icon: Wallet, tourClass: "tour-nav-accounts", keywords: "compte banque solde mobile money" },
      {
        to: "/budgets", label: "Budgets", icon: PieChart, tourClass: "tour-nav-budgets",
        keywords: "budget limite plafond",
        tabs: [{ to: "/budgets", label: "Budgets" }, { to: "/objectifs", label: "Objectifs", icon: Target, keywords: "objectif epargne but" }],
      },
      { to: "/echeancier", label: "Échéancier", icon: CalendarClock, keywords: "echeance prevision tresorerie a venir" },
      {
        to: "/patrimoine", label: "Patrimoine", icon: Building2, tourClass: "tour-nav-patrimoine",
        keywords: "patrimoine actif passif net immobilier",
        tabs: [
          { to: "/patrimoine", label: "Patrimoine" },
          { to: "/dettes", label: "Dettes", icon: HandCoins, keywords: "dette creance pret emprunt preter rembourser ami famille proche doit" },
          { to: "/simulateur", label: "Simulateur de dettes", icon: Calculator, keywords: "dette credit pret remboursement" },
        ],
      },
    ],
  },
  pro: {
    label: "Pro",
    home: "/pro",
    entries: [
      { to: "/pro", label: "Accueil", icon: LayoutDashboard, keywords: "accueil dashboard pro activite encaisser charge" },
      {
        to: "/factures", label: "Factures", icon: ReceiptText,
        keywords: "facture paiement echeance encaissement",
        tabs: [{ to: "/factures", label: "Factures" }, { to: "/devis", label: "Devis", icon: FileSignature, keywords: "devis proposition offre chiffrage" }],
      },
      {
        to: "/missions", label: "Missions", icon: Briefcase,
        keywords: "mission projet tjm regie rentabilite",
        tabs: [{ to: "/missions", label: "Missions" }, { to: "/temps", label: "Temps", icon: Timer, keywords: "temps timer heures facturable" }],
      },
      { to: "/clients", label: "Clients", icon: Users, keywords: "client contact entreprise" },
    ],
  },
};

/** Pages communes aux deux espaces (pied de la barre latérale). */
export const SYSTEM_ENTRY: NavEntry = {
  to: "/settings", label: "Réglages", icon: Settings, tourClass: "tour-settings",
  keywords: "reglage parametre export verrouillage",
  tabs: [{ to: "/settings", label: "Réglages" }, { to: "/categories", label: "Catégories", icon: Tag, keywords: "categorie" }],
};

function owns(entry: NavEntry, path: string): boolean {
  if (entry.tabs) return entry.tabs.some((t) => t.to === path);
  return entry.to === path;
}

/** Espace auquel appartient une route ; null pour les pages communes. */
export function spaceForPath(path: string): Space | null {
  for (const space of Object.keys(SPACES) as Space[]) {
    if (SPACES[space].entries.some((e) => owns(e, path))) return space;
  }
  return null;
}

/** Entrée de navigation qui contient cette route (onglets compris). */
export function entryForPath(path: string): NavEntry | null {
  for (const space of Object.values(SPACES)) {
    const found = space.entries.find((e) => owns(e, path));
    if (found) return found;
  }
  return owns(SYSTEM_ENTRY, path) ? SYSTEM_ENTRY : null;
}

export interface NavDestination {
  to: string;
  label: string;
  icon: LucideIcon;
  keywords: string;
  /** Espace de la page ; null pour les pages communes. */
  space: Space | null;
  /** Entrée parente quand la destination est un onglet secondaire. */
  parent: string | null;
}

/** Toutes les pages, à plat : entrées puis leurs onglets secondaires (palette ⌘K). */
export function allDestinations(): NavDestination[] {
  const out: NavDestination[] = [];
  const add = (entry: NavEntry, space: Space | null) => {
    out.push({ to: entry.to, label: entry.label, icon: entry.icon, keywords: entry.keywords ?? "", space, parent: null });
    for (const tab of entry.tabs?.slice(1) ?? []) {
      out.push({ to: tab.to, label: tab.label, icon: tab.icon ?? entry.icon, keywords: tab.keywords ?? "", space, parent: entry.label });
    }
  };
  for (const space of Object.keys(SPACES) as Space[]) SPACES[space].entries.forEach((e) => add(e, space));
  add(SYSTEM_ENTRY, null);
  return out;
}
