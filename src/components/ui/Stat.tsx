import type { LucideIcon } from "lucide-react";
import { Card } from "./Card";

interface StatProps {
  label: string;
  value: string;
  icon?: LucideIcon;
  /** Couleur de l'icône, ex. "text-emerald-400" (les classes bg-* sont ignorées). */
  accent?: string;
  sub?: string;
  /** Valeur mise en avant (couleur du texte) */
  valueClass?: string;
  stagger?: number;
}

/** Chiffre clé : libellé en clair, valeur forte en chiffres tabulaires, précision dessous. */
export function Stat({ label, value, icon: Icon, accent = "", sub, valueClass, stagger }: StatProps) {
  const iconColor = accent.split(" ").filter((c) => c.startsWith("text-")).join(" ") || "text-text-muted";
  return (
    <Card className="p-5 flex flex-col gap-1.5" stagger={stagger}>
      <span className="flex items-center gap-1.5 text-sm text-text-muted">
        {Icon && <Icon className={`w-4 h-4 ${iconColor}`} aria-hidden />}
        {label}
      </span>
      <p className={`text-2xl font-semibold font-mono tracking-tight tabular-nums ${valueClass ?? ""}`}>{value}</p>
      {sub && <p className="text-xs text-text-muted">{sub}</p>}
    </Card>
  );
}
