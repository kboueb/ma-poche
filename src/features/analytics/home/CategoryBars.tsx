import { formatCurrency } from "@/lib/utils/currency";
import { chartColor } from "@/lib/charts";

/** Dépenses par catégorie en barres horizontales classées : plus lisible qu'un donut. */
export function CategoryBars({ data, total }: { data: Array<{ name: string; value: number }>; total: number }) {
  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-text-muted">Aucune dépense ce mois-ci.</p>;
  }
  const max = data[0].value;
  const shown = data.slice(0, 6);
  const rest = data.slice(6).reduce((s, d) => s + d.value, 0);
  return (
    <ul className="space-y-3">
      {shown.map((d, i) => (
        <li key={d.name}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate">{d.name}</span>
            <span className="shrink-0 font-mono tabular-nums text-text-secondary">
              {formatCurrency(d.value)}
              <span className="ml-2 text-xs text-text-muted">{Math.round((d.value / total) * 100)} %</span>
            </span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-surface-3 overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${(d.value / max) * 100}%`, backgroundColor: chartColor(i) }} />
          </div>
        </li>
      ))}
      {rest > 0 && (
        <li className="flex justify-between text-sm text-text-muted pt-1">
          <span>Autres catégories</span>
          <span className="font-mono tabular-nums">{formatCurrency(rest)}</span>
        </li>
      )}
    </ul>
  );
}
