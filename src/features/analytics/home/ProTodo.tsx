import { Link } from "react-router-dom";
import { Repeat, FileSignature, Gauge, CalendarX, BadgeCheck, type LucideIcon } from "lucide-react";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/dates";
import {
  budgetStatus, isQuoteExpired, monthlyBillingCandidates, previousMonth, projectMinutes, quoteTotals,
} from "@/lib/utils/missionMetrics";
import type { Milestone, Project, Quote, TimeEntry } from "@/types";

interface Item { id: string; to: string; icon: LucideIcon; tone: string; text: string; meta?: string }

interface ProTodoProps {
  projects: Project[];
  milestones: Milestone[];
  entries: TimeEntry[];
  quotes: Quote[];
  hoursPerDay: number;
  today: string;
}

/** Tout ce qui attend une action côté Pro, du plus urgent au moins urgent. */
export function ProTodo({ projects, milestones, entries, quotes, hoursPerDay, today }: ProTodoProps) {
  const items: Item[] = [];
  const clientOf = (id: string) => projects.find((p) => p.id === id)?.client_name ?? "";

  // 1. Régies du mois dernier à facturer
  const lastMonth = previousMonth(today);
  const regies = monthlyBillingCandidates(projects, entries, lastMonth, hoursPerDay);
  if (regies.length > 0) {
    items.push({
      id: "regie", to: `/factures?regie=${lastMonth}`, icon: Repeat, tone: "text-sky-400",
      text: `${regies.length} régie${regies.length > 1 ? "s" : ""} à facturer pour ${formatDate(`${lastMonth}-01`, "MMMM")}`,
      meta: formatCurrency(regies.reduce((s, c) => s + (c.line ? c.line.quantity * c.line.unit_price : 0), 0)),
    });
  }

  // 2. Missions et jalons en retard
  projects.filter((p) => p.status === "active" && p.deadline && p.deadline < today).forEach((p) => items.push({
    id: `p-${p.id}`, to: `/missions?project=${p.id}`, icon: CalendarX, tone: "text-rose-400",
    text: `${p.client_name} — ${p.name}`, meta: `échéance dépassée (${formatDate(p.deadline!, "d MMM")})`,
  }));
  milestones.filter((m) => !m.done && m.due_date && m.due_date < today).forEach((m) => items.push({
    id: `m-${m.id}`, to: `/missions?project=${m.project_id}`, icon: CalendarX, tone: "text-rose-400",
    text: m.title, meta: `${clientOf(m.project_id)} · jalon en retard`,
  }));

  // 3. Devis envoyés sans réponse
  quotes.filter((q) => q.status === "sent").forEach((q) => {
    const expired = isQuoteExpired(q, today);
    items.push({
      id: `q-${q.id}`, to: `/devis?quote=${q.id}`, icon: FileSignature, tone: expired ? "text-amber-400" : "text-text-muted",
      text: q.title, meta: `${formatCurrency(quoteTotals(q.items || [], q.vat_rate).ht)} HT · ${expired ? "expiré, à relancer" : "en attente"}`,
    });
  });

  // 4. Budgets de mission qui dérapent
  projects.filter((p) => p.status === "active").forEach((p) => {
    const b = budgetStatus(p, projectMinutes(p.id, entries), hoursPerDay);
    if (!b || b.level === "ok") return;
    items.push({
      id: `b-${p.id}`, to: `/missions?project=${p.id}`, icon: Gauge, tone: b.level === "over" ? "text-rose-400" : "text-amber-400",
      text: `${p.client_name} — ${p.name}`, meta: `${b.pct} % du budget consommé`,
    });
  });

  // 5. Validations client en attente
  milestones.filter((m) => !m.done && m.kind === "validation").forEach((m) => items.push({
    id: `v-${m.id}`, to: `/missions?project=${m.project_id}`, icon: BadgeCheck, tone: "text-amber-400",
    text: m.title, meta: `${clientOf(m.project_id)} · validation attendue`,
  }));

  if (items.length === 0) {
    return <p className="py-10 text-center text-sm text-text-muted">Rien en attente.</p>;
  }

  return (
    <ul className="divide-y divide-surface-3">
      {items.slice(0, 7).map(({ id, to, icon: Icon, tone, text, meta }) => (
        <li key={id}>
          <Link to={to} className="flex items-start gap-3 py-2.5 group">
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${tone}`} aria-hidden />
            <div className="min-w-0">
              <p className="text-sm truncate group-hover:text-brand-400 transition-colors">{text}</p>
              {meta && <p className="text-xs text-text-muted truncate">{meta}</p>}
            </div>
          </Link>
        </li>
      ))}
      {items.length > 7 && <li className="pt-2.5 text-xs text-text-muted">et {items.length - 7} autre{items.length - 7 > 1 ? "s" : ""}</li>}
    </ul>
  );
}
