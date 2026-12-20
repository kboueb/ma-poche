import { differenceInCalendarDays, parseISO } from "date-fns";
import type { Invoice } from "@/types";

/** Une somme qu'un client doit encore : une échéance non réglée, ou une facture entière sans échéancier. */
export interface Receivable {
  id: string;
  invoiceId: string;
  number: string;
  /** Libellé de l'échéance ("Acompte 30 %"…) ou null pour la facture entière. */
  label: string | null;
  clientName: string | null;
  clientDetails: string | null;
  issuerName: string | null;
  amount: number;
  dueDate: string | null;
  /** Jours avant l'échéance (négatif = en retard), null sans date. */
  daysUntil: number | null;
}

export interface ReceivablesSummary {
  items: Receivable[];
  total: number;
  overdue: { total: number; count: number };
  /** Échéance dans les 30 prochains jours (retards exclus). */
  dueSoon: { total: number; count: number };
}

const cents = (n: number) => Math.round(n * 100);

function invoiceTTC(inv: Invoice): number {
  const ht = (inv.items || []).reduce((s, i) => s + Number(i.quantity) * Number(i.unit_price), 0);
  return ht * (1 + Number(inv.vat_rate) / 100);
}

/**
 * Ce qui reste à encaisser sur les factures envoyées, trié : retards d'abord
 * (du plus ancien), puis par échéance, puis sans date.
 */
export function computeReceivables(invoices: Invoice[], today: string): ReceivablesSummary {
  const ref = parseISO(today);
  const items: Receivable[] = [];

  for (const inv of invoices) {
    if (inv.status !== "sent") continue;
    const base = {
      invoiceId: inv.id,
      number: inv.number,
      clientName: inv.project?.client_name ?? null,
      clientDetails: inv.client_details,
      issuerName: inv.issuer_name,
    };
    const payments = inv.payments || [];
    const dues = payments.length > 0
      ? payments
          .filter((p) => p.status !== "paid")
          .map((p) => ({ id: `invp-${p.id}`, label: p.label, amount: Number(p.amount_due) - Number(p.amount_paid), dueDate: p.due_date }))
      : [{ id: `inv-${inv.id}`, label: null, amount: invoiceTTC(inv), dueDate: inv.due_date }];

    for (const d of dues) {
      const amount = cents(d.amount) / 100;
      if (amount <= 0) continue;
      items.push({
        ...base,
        ...d,
        amount,
        daysUntil: d.dueDate ? differenceInCalendarDays(parseISO(d.dueDate), ref) : null,
      });
    }
  }

  items.sort((a, b) => {
    if (a.dueDate === null) return b.dueDate === null ? 0 : 1;
    if (b.dueDate === null) return -1;
    return a.dueDate.localeCompare(b.dueDate);
  });

  const sum = (list: Receivable[]) => list.reduce((s, r) => s + cents(r.amount), 0) / 100;
  const overdue = items.filter((r) => r.daysUntil !== null && r.daysUntil < 0);
  const soon = items.filter((r) => r.daysUntil !== null && r.daysUntil >= 0 && r.daysUntil <= 30);

  return {
    items,
    total: sum(items),
    overdue: { total: sum(overdue), count: overdue.length },
    dueSoon: { total: sum(soon), count: soon.length },
  };
}
