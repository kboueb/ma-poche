import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { parseISO, isWithinInterval } from "date-fns";
import { Plus } from "lucide-react";
import { useInvoicesStore } from "@/stores/useInvoicesStore";
import { useProjectsStore } from "@/stores/useProjectsStore";
import { useTimeStore } from "@/stores/useTimeStore";
import { useTransactionsStore } from "@/stores/useTransactionsStore";
import { useQuotesStore } from "@/stores/useQuotesStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { formatCurrency, convertToBase } from "@/lib/utils/currency";
import { getMonthRange } from "@/lib/utils/dates";
import { computeReceivables } from "@/lib/utils/receivables";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SkeletonStats } from "@/components/ui/Skeleton";
import { SummaryBand } from "@/components/ui/SummaryBand";
import { SectionTitle, SectionLink } from "@/components/ui/SectionTitle";
import { ReceivablesList } from "./home/ReceivablesList";
import { ProTodo } from "./home/ProTodo";
import { WeekHours, Workload } from "./home/ProActivity";

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

/** Accueil de l'espace Pro : qui me doit quoi, ce qui attend une action, puis l'activité. */
export default function ProDashboardPage() {
  const navigate = useNavigate();
  const { invoices, loading: invLoading, fetch: fetchInvoices } = useInvoicesStore();
  const { projects, milestones, fetch: fetchProjects } = useProjectsStore();
  const { entries, loaded: timeLoaded, fetch: fetchTime } = useTimeStore();
  const { transactions, fetch: fetchTx } = useTransactionsStore();
  const { quotes, fetch: fetchQuotes } = useQuotesStore();
  const { hoursPerDay, capacityDaysPerMonth } = useSettingsStore();

  useEffect(() => {
    fetchInvoices();
    fetchProjects();
    fetchTx();
    fetchQuotes();
    if (!timeLoaded) fetchTime();
  }, [fetchInvoices, fetchProjects, fetchTx, fetchQuotes, fetchTime, timeLoaded]);

  const today = new Date().toISOString().slice(0, 10);
  const receivables = useMemo(() => computeReceivables(invoices, today), [invoices, today]);

  const cashedThisMonth = useMemo(() => {
    const range = getMonthRange(new Date());
    return transactions
      .filter((t) => t.flow === "income" && t.project_id && isWithinInterval(parseISO(t.date), range))
      .reduce((s, t) => s + convertToBase(Number(t.amount), t.account?.currency), 0);
  }, [transactions]);

  const { overdue, dueSoon } = receivables;

  return (
    <div className="px-4 pt-1 pb-8 sm:px-6 sm:pt-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Accueil"
        actions={
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => navigate("/factures?new=1")}>
            Nouvelle facture
          </Button>
        }
      />

      {invLoading && invoices.length === 0 ? (
        <SkeletonStats count={1} />
      ) : (
        <SummaryBand
          label="À encaisser"
          value={formatCurrency(receivables.total)}
          figures={[
            {
              label: "En retard",
              value: formatCurrency(overdue.total),
              tone: overdue.count > 0 ? "text-rose-400" : undefined,
              sub: overdue.count > 0 ? plural(overdue.count, "échéance") : "Aucun retard",
            },
            { label: "Sous 30 jours", value: formatCurrency(dueSoon.total), sub: dueSoon.count > 0 ? plural(dueSoon.count, "échéance") : undefined },
            { label: "Encaissé ce mois", value: formatCurrency(cashedThisMonth), tone: "text-emerald-400" },
          ]}
        >
          <p className="mt-2 text-sm text-text-muted">
            {receivables.items.length > 0
              ? `${plural(receivables.items.length, "échéance")} non réglée${receivables.items.length > 1 ? "s" : ""} sur les factures envoyées`
              : "Toutes les factures envoyées sont réglées"}
          </p>
        </SummaryBand>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-5" stagger={1}>
          <SectionTitle className="mb-3" action={<SectionLink to="/factures">Toutes les factures</SectionLink>}>
            Qui me doit quoi
          </SectionTitle>
          <ReceivablesList items={receivables.items} />
        </Card>

        <Card className="p-5" stagger={2}>
          <SectionTitle className="mb-3">À traiter</SectionTitle>
          <ProTodo projects={projects} milestones={milestones} entries={entries} quotes={quotes} hoursPerDay={hoursPerDay} today={today} />
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-5" stagger={3}>
          <SectionTitle className="mb-3" action={<SectionLink to="/temps">Temps</SectionLink>}>Cette semaine</SectionTitle>
          <WeekHours projects={projects} entries={entries} hoursPerDay={hoursPerDay} />
        </Card>
        <Card className="p-5" stagger={4}>
          <SectionTitle className="mb-4" action={<span className="text-xs text-text-muted">capacité {capacityDaysPerMonth} j/mois</span>}>
            Charge à venir
          </SectionTitle>
          <Workload projects={projects} entries={entries} hoursPerDay={hoursPerDay} capacityDaysPerMonth={capacityDaysPerMonth} today={today} />
        </Card>
      </div>
    </div>
  );
}
