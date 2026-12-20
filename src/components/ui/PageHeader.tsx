import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { entryForPath } from "@/lib/navigation";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

/**
 * En-tête collant des pages. Quand la page fait partie d'un groupe
 * (ex. Transactions / Récurrentes), les onglets du groupe s'affichent dessous :
 * ils viennent de src/lib/navigation.ts, pas de la page.
 */
export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  const { pathname } = useLocation();
  const tabs = entryForPath(pathname)?.tabs;

  return (
    <div className={`sticky top-0 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 md:-mx-8 md:px-8 pt-3 md:pt-4 bg-surface-0/85 backdrop-blur-lg border-b border-surface-3/60 `}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[22px] md:text-2xl font-bold tracking-tight truncate">{title}</h1>
          {subtitle && <p className="text-text-muted text-sm mt-0.5 truncate">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap sm:shrink-0 [&>*]:max-w-full">{actions}</div>}
      </div>
      {tabs && (
        <nav aria-label="Sections" className="md:hidden flex gap-5 mt-3 -mb-px overflow-x-auto">
          {tabs.map((t) => {
            const active = t.to === pathname;
            return (
              <Link
                key={t.to}
                to={t.to}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap pb-2.5 text-sm font-medium border-b-2 transition-colors ${
                  active
                    ? "border-space-fill text-text-primary"
                    : "border-transparent text-text-muted hover:text-text-secondary"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
