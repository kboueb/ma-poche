import {
  LayoutDashboard, ArrowLeftRight, Wallet, PieChart, CalendarClock, Building2,
  Briefcase, ReceiptText, Users, Settings, type LucideIcon,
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
}

export interface NavEntry {
  /** Route d'arrivée de l'entrée (premier onglet). */
  to: string;
  label: string;
  icon: LucideIcon;
  /** Onglets de la page ; le premier correspond à `to`. Absent = page simple. */
  tabs?: NavTab[];
  tourClass?: string;
}

export const SPACES: Record<Space, { label: string; home: string; entries: NavEntry[] }> = {
  perso: {
    label: "Perso",
    home: "/",
    entries: [
      {
        to: "/", label: "Accueil", icon: LayoutDashboard,
        tabs: [{ to: "/", label: "Vue d'ensemble" }, { to: "/rapports", label: "Rapports" }],
      },
      {
        to: "/transactions", label: "Transactions", icon: ArrowLeftRight, tourClass: "tour-nav-transactions",
        tabs: [{ to: "/transactions", label: "Toutes" }, { to: "/recurrentes", label: "Récurrentes" }],
      },
      { to: "/accounts", label: "Comptes", icon: Wallet, tourClass: "tour-nav-accounts" },
      {
        to: "/budgets", label: "Budgets", icon: PieChart, tourClass: "tour-nav-budgets",
        tabs: [{ to: "/budgets", label: "Budgets" }, { to: "/objectifs", label: "Objectifs" }],
      },
      { to: "/echeancier", label: "Échéancier", icon: CalendarClock },
      {
        to: "/patrimoine", label: "Patrimoine", icon: Building2, tourClass: "tour-nav-patrimoine",
        tabs: [{ to: "/patrimoine", label: "Patrimoine" }, { to: "/simulateur", label: "Simulateur de dettes" }],
      },
    ],
  },
  pro: {
    label: "Pro",
    home: "/pro",
    entries: [
      { to: "/pro", label: "Accueil", icon: LayoutDashboard },
      {
        to: "/factures", label: "Factures", icon: ReceiptText,
        tabs: [{ to: "/factures", label: "Factures" }, { to: "/devis", label: "Devis" }],
      },
      {
        to: "/missions", label: "Missions", icon: Briefcase,
        tabs: [{ to: "/missions", label: "Missions" }, { to: "/temps", label: "Temps" }],
      },
      { to: "/clients", label: "Clients", icon: Users },
    ],
  },
};

/** Pages communes aux deux espaces (pied de la barre latérale). */
export const SYSTEM_ENTRY: NavEntry = {
  to: "/settings", label: "Réglages", icon: Settings, tourClass: "tour-settings",
  tabs: [{ to: "/settings", label: "Réglages" }, { to: "/categories", label: "Catégories" }],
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
