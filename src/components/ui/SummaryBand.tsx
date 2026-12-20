import type { ReactNode } from "react";

export interface SummaryFigure {
  label: string;
  value: string;
  /** Couleur de la valeur, ex. "text-emerald-400". */
  tone?: string;
  sub?: ReactNode;
}

interface SummaryBandProps {
  label: string;
  value: string;
  /** Ligne sous le chiffre principal (précision, lien). */
  children?: ReactNode;
  figures: [SummaryFigure, SummaryFigure, SummaryFigure];
  className?: string;
}

/**
 * Bandeau de tête d'un accueil : un chiffre principal, puis trois chiffres de contexte.
 * Une seule surface découpée par des filets, pas une grille de cartes.
 * Sur mobile, les trois chiffres passent en lignes libellé / valeur (jamais tronqués).
 */
export function SummaryBand({ label, value, children, figures, className = "" }: SummaryBandProps) {
  return (
    <section className={`card min-w-0 grid sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr] animate-fade-up ${className}`}>
      <div className="sm:col-span-3 lg:col-span-1 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-surface-3">
        <p className="text-sm text-text-muted">{label}</p>
        <p className="mt-1 text-[32px] sm:text-4xl leading-tight font-semibold font-num tracking-tight">{value}</p>
        {children}
      </div>
      {figures.map((f, i) => (
        <div
          key={f.label}
          className={`min-w-0 px-5 py-3 sm:p-6 flex sm:flex-col items-baseline sm:items-stretch justify-between sm:justify-end gap-x-4 ${
            i > 0 ? "border-t sm:border-t-0 sm:border-l border-surface-3" : ""
          }`}
        >
          <div className="min-w-0">
            <p className="text-sm text-text-muted">{f.label}</p>
            {f.sub && <p className="sm:hidden text-xs text-text-muted mt-0.5">{f.sub}</p>}
          </div>
          <p className={`sm:mt-1 text-base sm:text-xl font-semibold font-num whitespace-nowrap ${f.tone ?? ""}`}>{f.value}</p>
          {f.sub && <p className="hidden sm:block text-xs text-text-muted mt-0.5">{f.sub}</p>}
        </div>
      ))}
    </section>
  );
}
