import { useNavigate } from "react-router-dom";
import { formatCurrency } from "@/lib/utils/currency";
import { SummaryBand } from "@/components/ui/SummaryBand";

interface PersoSummaryProps {
  totalBalance: number;
  income: number;
  expenses: number;
  /** Provision impôts restant à mettre de côté (null si non configurée). */
  taxOutstanding: number | null;
  taxTitle?: string;
}

/** Tête de l'accueil Perso : solde total, puis le mois en trois chiffres. */
export function PersoSummary({ totalBalance, income, expenses, taxOutstanding, taxTitle }: PersoSummaryProps) {
  const navigate = useNavigate();
  const net = income - expenses;
  const savingsRate = income > 0 ? Math.round((net / income) * 100) : null;

  return (
    <SummaryBand
      className="tour-dashboard"
      label="Solde total"
      value={formatCurrency(totalBalance)}
      figures={[
        { label: "Revenus du mois", value: formatCurrency(income), tone: "text-emerald-400" },
        { label: "Dépenses du mois", value: formatCurrency(expenses), tone: "text-rose-400" },
        {
          label: "Reste",
          value: `${net >= 0 ? "+" : ""}${formatCurrency(net)}`,
          tone: net >= 0 ? "text-emerald-400" : "text-rose-400",
          sub: savingsRate !== null ? `${savingsRate} % épargnés` : undefined,
        },
      ]}
    >
      {taxOutstanding !== null && taxOutstanding > 0 && (
        <button
          onClick={() => navigate("/settings")}
          title={taxTitle}
          className="mt-2 text-left text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          Disponible réel{" "}
          <span className="font-mono font-semibold tabular-nums text-text-primary">{formatCurrency(totalBalance - taxOutstanding)}</span>
          <span className="block text-xs text-amber-400">{formatCurrency(taxOutstanding)} à garder pour les impôts</span>
        </button>
      )}
    </SummaryBand>
  );
}
