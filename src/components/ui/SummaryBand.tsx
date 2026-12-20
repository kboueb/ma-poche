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
 */
export function SummaryBand({ label, value, children, figures, className = "" }: SummaryBandProps) {
  return (
    <section className={`card grid grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr] animate-fade-up ${className}`}>
      <div className="col-span-3 lg:col-span-1 p-6 border-b lg:border-b-0 lg:border-r border-surface-3">
        <p className="text-sm text-text-muted">{label}</p>
        <p className="mt-1 text-4xl font-semibold font-mono tracking-tight tabular-nums">{value}</p>
        {children}
      </div>
      {figures.map((f, i) => (
        <div key={f.label} className={`p-4 sm:p-6 flex flex-col justify-end min-w-0 ${i > 0 ? "border-l border-surface-3" : ""}`}>
          <p className="text-xs sm:text-sm text-text-muted">{f.label}</p>
          <p className={`mt-1 text-base sm:text-xl font-semibold font-mono tabular-nums truncate ${f.tone ?? ""}`}>{f.value}</p>
          {f.sub && <p className="text-xs text-text-muted mt-0.5">{f.sub}</p>}
        </div>
      ))}
    </section>
  );
}
