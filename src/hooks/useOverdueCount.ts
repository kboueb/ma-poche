import { useEffect, useMemo } from "react";
import { format } from "date-fns";
import { useInvoicesStore } from "@/stores/useInvoicesStore";
import { computeReceivables } from "@/lib/utils/receivables";

let requested = false;

/**
 * Nombre d'échéances clients en retard, pour les badges de navigation
 * (visible depuis l'espace Perso aussi). Charge les factures une fois si besoin.
 */
export function useOverdueCount(): number {
  const invoices = useInvoicesStore((s) => s.invoices);

  useEffect(() => {
    if (requested) return;
    requested = true;
    const { invoices: list, loading, fetch } = useInvoicesStore.getState();
    if (!list.length && !loading) fetch();
  }, []);

  return useMemo(
    () => computeReceivables(invoices, format(new Date(), "yyyy-MM-dd")).overdue.count,
    [invoices],
  );
}
