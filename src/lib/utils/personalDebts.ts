import type { PersonalDebt } from "@/types";

/** Calculs des dettes et créances entre particuliers (page Patrimoine › Dettes). */

export type DebtStatus = "open" | "overdue" | "settled" | "closed";

const cents = (n: number) => Math.round(n * 100) / 100;

/** Total déjà remboursé. */
export function repaidAmount(debt: PersonalDebt): number {
  return cents((debt.repayments ?? []).reduce((s, r) => s + Number(r.amount), 0));
}

/** Reste dû, jamais négatif. Une dette classée ne compte plus. */
export function remainingAmount(debt: PersonalDebt): number {
  if (debt.closed_at) return 0;
  return Math.max(0, cents(Number(debt.amount) - repaidAmount(debt)));
}

export function debtStatus(debt: PersonalDebt, today: string): DebtStatus {
  if (debt.closed_at) return "closed";
  if (remainingAmount(debt) === 0) return "settled";
  if (debt.due_date && debt.due_date < today) return "overdue";
  return "open";
}

export interface DebtSummary {
  /** Créances : ce qu'on me doit encore. */
  owedToMe: number;
  /** Dettes : ce que je dois encore. */
  iOwe: number;
  /** owedToMe − iOwe. */
  net: number;
  overdueCount: number;
  activeCount: number;
}

export function summarizeDebts(debts: PersonalDebt[], today: string): DebtSummary {
  let owedToMe = 0, iOwe = 0, overdueCount = 0, activeCount = 0;
  for (const d of debts) {
    const rest = remainingAmount(d);
    if (rest === 0) continue;
    activeCount++;
    if (d.direction === "lent") owedToMe += rest; else iOwe += rest;
    if (debtStatus(d, today) === "overdue") overdueCount++;
  }
  owedToMe = cents(owedToMe);
  iOwe = cents(iOwe);
  return { owedToMe, iOwe, net: cents(owedToMe - iOwe), overdueCount, activeCount };
}

export interface PersonBalance {
  name: string;
  owedToMe: number;
  iOwe: number;
  /** Positif : la personne me doit au total. Négatif : je lui dois. */
  net: number;
}

/** Solde par personne (nom comparé sans casse ni espaces autour), plus gros écart d'abord. */
export function balancesByPerson(debts: PersonalDebt[]): PersonBalance[] {
  const map = new Map<string, PersonBalance>();
  for (const d of debts) {
    const rest = remainingAmount(d);
    if (rest === 0) continue;
    const key = d.person_name.trim().toLowerCase();
    const row = map.get(key) ?? { name: d.person_name.trim(), owedToMe: 0, iOwe: 0, net: 0 };
    if (d.direction === "lent") row.owedToMe = cents(row.owedToMe + rest);
    else row.iOwe = cents(row.iOwe + rest);
    row.net = cents(row.owedToMe - row.iOwe);
    map.set(key, row);
  }
  return [...map.values()].sort((a, b) => Math.abs(b.net) - Math.abs(a.net) || a.name.localeCompare(b.name));
}

/**
 * Ordre d'affichage : en cours d'abord (retards en tête, puis échéance la plus proche,
 * puis les plus récentes), soldées et classées ensuite.
 */
export function sortDebts(debts: PersonalDebt[], today: string): PersonalDebt[] {
  const rank: Record<DebtStatus, number> = { overdue: 0, open: 1, settled: 2, closed: 3 };
  return [...debts].sort((a, b) => {
    const sa = debtStatus(a, today), sb = debtStatus(b, today);
    if (rank[sa] !== rank[sb]) return rank[sa] - rank[sb];
    if (sa === "open" || sa === "overdue") {
      const da = a.due_date ?? "9999-12-31", db = b.due_date ?? "9999-12-31";
      if (da !== db) return da < db ? -1 : 1;
    }
    return b.start_date.localeCompare(a.start_date);
  });
}
