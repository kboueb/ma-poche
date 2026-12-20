import { startOfWeek, endOfWeek, parseISO, isWithinInterval } from "date-fns";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/dates";
import { formatDuration, entryMinutes } from "@/lib/utils/time";
import { nextMonths, workloadByMonth } from "@/lib/utils/missionMetrics";
import type { Project, TimeEntry } from "@/types";

interface Props {
  projects: Project[];
  entries: TimeEntry[];
  hoursPerDay: number;
  capacityDaysPerMonth: number;
  today: string;
}

/** Temps passé cette semaine, par client, avec sa valeur facturable. */
export function WeekHours({ projects, entries, hoursPerDay }: Omit<Props, "capacityDaysPerMonth" | "today">) {
  const now = new Date();
  const range = { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
  const week = entries.filter((e) => isWithinInterval(parseISO(e.started_at), range));

  const byClient = new Map<string, number>();
  let total = 0;
  let valued = 0;
  for (const e of week) {
    const minutes = entryMinutes(e.started_at, e.ended_at, e.duration_minutes);
    const p = projects.find((x) => x.id === e.project_id);
    const name = p?.client_name || "Sans mission";
    byClient.set(name, (byClient.get(name) || 0) + minutes);
    total += minutes;
    if (e.billable && p) {
      const rate = p.hourly_rate ? Number(p.hourly_rate) : p.daily_rate ? Number(p.daily_rate) / hoursPerDay : 0;
      valued += (minutes / 60) * rate;
    }
  }
  const rows = Array.from(byClient, ([name, minutes]) => ({ name, minutes })).sort((a, b) => b.minutes - a.minutes).slice(0, 5);

  if (rows.length === 0) {
    return <p className="py-8 text-center text-sm text-text-muted">Aucun temps saisi cette semaine.</p>;
  }
  const max = rows[0].minutes;
  return (
    <div>
      <p className="text-sm text-text-muted">
        <span className="font-mono font-semibold tabular-nums text-text-primary">{formatDuration(total)}</span>
        {valued > 0 && <> · {formatCurrency(valued)} facturables</>}
      </p>
      <ul className="mt-4 space-y-3">
        {rows.map((r) => (
          <li key={r.name}>
            <div className="flex justify-between gap-3 text-sm">
              <span className="truncate">{r.name}</span>
              <span className="shrink-0 font-mono tabular-nums text-text-secondary">{formatDuration(r.minutes)}</span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-surface-3 overflow-hidden">
              <div className="h-full rounded-full bg-brand-500" style={{ width: `${(r.minutes / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Charge vendue sur les trois prochains mois, rapportée à la capacité. */
export function Workload({ projects, entries, hoursPerDay, capacityDaysPerMonth, today }: Props) {
  const months = workloadByMonth(projects, entries, nextMonths(today, 3), today, hoursPerDay);
  return (
    <ul className="space-y-4">
      {months.map((m) => {
        const pct = Math.round((m.days / capacityDaysPerMonth) * 100);
        const bar = pct > 100 ? "bg-rose-500" : pct >= 70 ? "bg-brand-500" : pct >= 40 ? "bg-amber-500" : "bg-surface-5";
        const top = [...m.byProject].sort((a, b) => b.days - a.days).slice(0, 2)
          .map((x) => projects.find((p) => p.id === x.projectId)?.client_name).filter(Boolean).join(", ");
        return (
          <li key={m.month}>
            <div className="flex justify-between gap-3 text-sm">
              <span className="capitalize">{formatDate(`${m.month}-01`, "MMMM")}</span>
              <span className="font-mono tabular-nums text-text-secondary">
                {String(Math.round(m.days * 10) / 10).replace(".", ",")} j
                <span className={`ml-2 ${pct > 100 ? "text-rose-400 font-semibold" : "text-text-muted"}`}>{pct} %</span>
              </span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-surface-3 overflow-hidden">
              <div className={`h-full rounded-full ${bar}`} style={{ width: `${Math.min(pct, 100)}%` }} />
            </div>
            <p className="mt-1 text-xs text-text-muted truncate">{m.days === 0 ? "Rien de vendu : moment de prospecter." : top}</p>
          </li>
        );
      })}
    </ul>
  );
}
