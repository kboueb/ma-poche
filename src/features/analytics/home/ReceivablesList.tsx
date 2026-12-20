import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/dates";
import { buildDunningMailto } from "@/lib/utils/reminders";
import { openExternal } from "@/lib/tauri";
import type { Receivable } from "@/lib/utils/receivables";

function dueText(r: Receivable): { text: string; late: boolean } {
  if (r.daysUntil === null || r.dueDate === null) return { text: "Sans échéance", late: false };
  if (r.daysUntil < 0) return { text: `En retard de ${-r.daysUntil} j`, late: true };
  if (r.daysUntil === 0) return { text: "Aujourd'hui", late: false };
  if (r.daysUntil === 1) return { text: "Demain", late: false };
  if (r.daysUntil < 30) return { text: `Dans ${r.daysUntil} j`, late: false };
  return { text: formatDate(r.dueDate, "d MMM yyyy"), late: false };
}

/** Liste « qui me doit quoi » : une ligne par échéance non réglée, relance en un clic. */
export function ReceivablesList({ items, limit = 8 }: { items: Receivable[]; limit?: number }) {
  if (items.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="text-sm text-text-muted">Personne ne te doit rien : toutes les factures envoyées sont réglées.</p>
        <Link to="/factures?new=1" className="mt-2 inline-block text-sm font-medium text-brand-400 hover:underline">Créer une facture</Link>
      </div>
    );
  }

  const remind = (r: Receivable) =>
    openExternal(buildDunningMailto({
      number: r.number,
      label: r.label ?? "facture",
      amount: r.amount,
      dueDate: r.dueDate,
      clientName: r.clientName,
      clientDetails: r.clientDetails,
      issuerName: r.issuerName,
    })).catch(() => toast.error("Impossible d'ouvrir la messagerie"));

  return (
    <ul className="divide-y divide-surface-3">
      {items.slice(0, limit).map((r) => {
        const due = dueText(r);
        return (
          <li key={r.id} className="flex items-center gap-3 py-2.5">
            <Link to={`/factures?invoice=${r.invoiceId}`} className="flex-1 min-w-0 flex items-center gap-3 group">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate group-hover:text-brand-400 transition-colors">{r.clientName || "Client non renseigné"}</p>
                <p className="text-xs text-text-muted truncate">
                  Facture {r.number}{r.label ? ` · ${r.label}` : ""}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-mono font-semibold tabular-nums">{formatCurrency(r.amount)}</p>
                <p className={`text-xs ${due.late ? "text-rose-400 font-medium" : "text-text-muted"}`}>{due.text}</p>
              </div>
            </Link>
            {due.late && (
              <button
                onClick={() => remind(r)}
                title={`Relancer ${r.clientName ?? "le client"} par e-mail`}
                aria-label={`Relancer ${r.clientName ?? "le client"} pour la facture ${r.number}`}
                className="shrink-0 p-2 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <Mail className="w-4 h-4" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
