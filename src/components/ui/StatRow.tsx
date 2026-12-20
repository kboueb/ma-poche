import type { ReactNode } from "react";

export interface StatItem {
  label: string;
  value: ReactNode;
  /** Couleur de la valeur, ex. "text-rose-400". Neutre par défaut. */
  tone?: string;
  sub?: ReactNode;
}

/**
 * Rangée de chiffres clés d'une page : une seule surface découpée par des filets
 * (pas une grille de cartes identiques). Colonnes dès sm, lignes libellé / valeur
 * sur mobile pour que les montants ne soient jamais coupés.
 */
export function StatRow({ items, className = "" }: { items: StatItem[]; className?: string }) {
  const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4" }[items.length] ?? "sm:grid-cols-3";
  return (
    <section className={`card min-w-0 grid ${cols} ${className}`}>
      {items.map((it, i) => (
        <div
          key={it.label}
          className={`min-w-0 px-5 py-3 sm:p-5 flex sm:flex-col items-baseline sm:items-stretch justify-between gap-x-4 ${
            i > 0 ? "border-t sm:border-t-0 sm:border-l border-surface-3" : ""
          }`}
        >
          <div className="min-w-0">
            <p className="text-sm text-text-muted">{it.label}</p>
            {it.sub && <p className="sm:hidden text-xs text-text-muted mt-0.5">{it.sub}</p>}
          </div>
          <p className={`sm:mt-1 text-base sm:text-xl font-semibold font-num whitespace-nowrap ${it.tone ?? ""}`}>{it.value}</p>
          {it.sub && <p className="hidden sm:block text-xs text-text-muted mt-0.5">{it.sub}</p>}
        </div>
      ))}
    </section>
  );
}
