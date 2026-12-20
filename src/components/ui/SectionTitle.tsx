import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

interface SectionTitleProps {
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

/** Titre de section : semibold, avec action optionnelle à droite. */
export function SectionTitle({ children, action, className = "" }: SectionTitleProps) {
  return (
    <div className={`flex items-center justify-between gap-3 ${className}`}>
      <h2 className="section-title min-w-0">{children}</h2>
      {action}
    </div>
  );
}

/** Lien discret « Tout voir » à droite d'un titre de section. */
export function SectionLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="shrink-0 flex items-center gap-0.5 text-xs font-medium text-text-muted hover:text-brand-400 transition-colors">
      {children}
      <ChevronRight className="w-3.5 h-3.5" aria-hidden />
    </Link>
  );
}
