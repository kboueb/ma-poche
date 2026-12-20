import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { parseISO, isWithinInterval, addMonths, subMonths, isSameMonth } from "date-fns";
import { Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Line, ComposedChart } from "recharts";
import { ArrowUpRight, ArrowDownRight, Plus, ChevronLeft, ChevronRight, Wallet } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useTransactionsStore } from "@/stores/useTransactionsStore";
import { useAccountsStore } from "@/stores/useAccountsStore";
import { useCategoriesStore } from "@/stores/useCategoriesStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { useUIStore } from "@/stores/useUIStore";
import { formatCurrency, convertToBase } from "@/lib/utils/currency";
import { formatDate, getMonthRange, getLast12Months } from "@/lib/utils/dates";
import { ACCOUNT_TYPE_LABELS } from "@/lib/utils/labels";
import { computeAccountBalance, computeTotalBalance } from "@/lib/utils/accounts";
import { useTaxProvision } from "@/hooks/useTaxProvision";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SkeletonStats } from "@/components/ui/Skeleton";
import { SectionTitle, SectionLink } from "@/components/ui/SectionTitle";
import AppIcon from "@/components/ui/AppIcon";
import type { Goal } from "@/types";
import {
  CHART_SERIES, chartGridProps, axisTickSmall, axisLineProps,
  compactTick, tooltipStyle, tooltipLabelStyle, currencyTooltip,
} from "@/lib/charts";
import { PersoSummary } from "./home/PersoSummary";
import { CategoryBars } from "./home/CategoryBars";

/** Accueil de l'espace Perso : où en est mon argent, et ce qui a bougé récemment. */
export default function DashboardPage() {
  const { transactions, loading: txLoading, fetch: fetchTx } = useTransactionsStore();
  const { accounts, loading: accLoading, fetch: fetchAcc } = useAccountsStore();
  const { fetch: fetchCat } = useCategoriesStore();
  const globalCurrency = useSettingsStore((s) => s.currency);
  const setTxModalOpen = useUIStore((s) => s.setTxModalOpen);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [goals, setGoals] = useState<Goal[]>([]);

  useEffect(() => {
    fetchTx();
    fetchAcc();
    fetchCat();
    supabase.from("goals").select("*").order("current_amount", { ascending: false }).limit(3)
      .then(({ data }) => setGoals((data as Goal[]) || []));
  }, [fetchTx, fetchAcc, fetchCat]);

  const { start, end } = useMemo(() => getMonthRange(currentDate), [currentDate]);
  const toBase = (t: (typeof transactions)[number]) => convertToBase(Number(t.amount), t.account?.currency);

  const monthTx = useMemo(
    () => transactions.filter((t) => isWithinInterval(parseISO(t.date), { start, end })),
    [transactions, start, end],
  );
  /* eslint-disable react-hooks/exhaustive-deps -- globalCurrency change les taux de convertToBase */
  const income = useMemo(() => monthTx.filter((t) => t.flow === "income").reduce((s, t) => s + toBase(t), 0), [monthTx, globalCurrency]);
  const expenses = useMemo(() => monthTx.filter((t) => t.flow === "expense").reduce((s, t) => s + toBase(t), 0), [monthTx, globalCurrency]);
  const totalBalance = useMemo(() => computeTotalBalance(accounts, transactions, convertToBase), [accounts, transactions, globalCurrency]);

  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    monthTx.filter((t) => t.flow === "expense").forEach((t) => {
      const name = t.category?.name || "Sans catégorie";
      map.set(name, (map.get(name) || 0) + toBase(t));
    });
    return Array.from(map, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [monthTx, globalCurrency]);

  const chartData = useMemo(() => getLast12Months().map(({ label, start: ms, end: me }) => {
    const inMonth = transactions.filter((t) => isWithinInterval(parseISO(t.date), { start: ms, end: me }));
    const inc = inMonth.filter((t) => t.flow === "income").reduce((s, t) => s + toBase(t), 0);
    const exp = inMonth.filter((t) => t.flow === "expense").reduce((s, t) => s + toBase(t), 0);
    return { label, income: inc, expenses: exp, net: inc - exp };
  }), [transactions, globalCurrency]);
  /* eslint-enable react-hooks/exhaustive-deps */

  const provision = useTaxProvision();
  const recent = transactions.slice(0, 8);
  const loading = txLoading || accLoading;
  const isCurrentMonth = isSameMonth(currentDate, new Date());

  return (
    <div className="px-4 pt-1 pb-8 sm:px-6 sm:pt-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Accueil"
        actions={
          <>
            <div className="flex items-center rounded-xl border border-surface-3 bg-surface-1">
              <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} aria-label="Mois précédent" className="p-2 text-text-muted hover:text-text-primary transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                disabled={isCurrentMonth}
                title={isCurrentMonth ? undefined : "Revenir au mois en cours"}
                className="min-w-[116px] text-sm font-medium capitalize disabled:cursor-default"
              >
                {formatDate(currentDate, "MMMM yyyy")}
              </button>
              <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} aria-label="Mois suivant" className="p-2 text-text-muted hover:text-text-primary transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <Button className="tour-add-button" icon={<Plus className="w-4 h-4" />} onClick={() => setTxModalOpen(true)}>
              Nouvelle transaction
            </Button>
          </>
        }
      />

      {loading ? (
        <SkeletonStats count={1} />
      ) : (
        <PersoSummary
          totalBalance={totalBalance}
          income={income}
          expenses={expenses}
          taxOutstanding={provision ? provision.outstanding : null}
          taxTitle={provision ? `${provision.rate} % du CA ${new Date().getFullYear()} (${formatCurrency(provision.revenue)}) − ${formatCurrency(provision.paid)} déjà payés` : undefined}
        />
      )}

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <Card className="lg:col-span-2 p-5" stagger={1}>
          <SectionTitle className="mb-3" action={<SectionLink to="/transactions">Toutes les transactions</SectionLink>}>
            Dernières transactions
          </SectionTitle>
          {recent.length === 0 && !loading ? (
            <div className="py-10 text-center">
              <p className="text-sm text-text-muted">Aucune transaction pour l'instant.</p>
              <Button variant="secondary" size="sm" className="mt-3" onClick={() => setTxModalOpen(true)}>Saisir la première</Button>
            </div>
          ) : (
            <ul className="divide-y divide-surface-3">
              {recent.map((t) => (
                <li key={t.id} className="flex items-center gap-3 py-2.5">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${t.flow === "income" ? "bg-emerald-500/10 text-emerald-400" : "bg-surface-2 text-text-secondary"}`}>
                    {t.category?.icon ? <AppIcon icon={t.category.icon} className="w-4 h-4" />
                      : t.flow === "income" ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{t.description || t.category?.name || "Sans description"}</p>
                    <p className="text-xs text-text-muted truncate">{formatDate(t.date, "d MMM")} · {t.account?.name}</p>
                  </div>
                  <p className={`text-sm font-num font-semibold tabular-nums shrink-0 ${t.flow === "income" ? "text-emerald-400" : "text-text-primary"}`}>
                    {t.flow === "income" ? "+" : "−"}{formatCurrency(toBase(t))}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5" stagger={2}>
          <SectionTitle className="mb-3" action={<SectionLink to="/accounts">Gérer</SectionLink>}>Comptes</SectionTitle>
          {accounts.length === 0 && !loading ? (
            <p className="py-10 text-center text-sm text-text-muted">Aucun compte configuré.</p>
          ) : (
            <ul className="divide-y divide-surface-3">
              {accounts.map((acc) => {
                const balance = computeAccountBalance(acc, transactions);
                return (
                  <li key={acc.id} className="flex items-center gap-3 py-2.5">
                    <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${acc.color}1f`, color: acc.color }}>
                      <Wallet className="w-4 h-4" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{acc.name}</p>
                      <p className="text-xs text-text-muted truncate">{ACCOUNT_TYPE_LABELS[acc.type] || acc.type}{acc.institution ? ` · ${acc.institution}` : ""}</p>
                    </div>
                    <p className={`text-sm font-num font-semibold tabular-nums shrink-0 ${balance < 0 ? "text-rose-400" : ""}`}>
                      {formatCurrency(convertToBase(balance, acc.currency))}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-5" stagger={3}>
          <SectionTitle className="mb-5" action={<SectionLink to="/rapports">Rapports</SectionLink>}>Revenus et dépenses sur 12 mois</SectionTitle>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} barCategoryGap="24%">
                <CartesianGrid {...chartGridProps} />
                <XAxis dataKey="label" tick={axisTickSmall} {...axisLineProps} />
                <YAxis tick={axisTickSmall} {...axisLineProps} tickFormatter={compactTick} />
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: "var(--text-primary)" }} labelStyle={tooltipLabelStyle} formatter={currencyTooltip} />
                <Bar dataKey="income" name="Revenus" fill={CHART_SERIES.income} radius={[3, 3, 0, 0]} />
                <Bar dataKey="expenses" name="Dépenses" fill={CHART_SERIES.expense} radius={[3, 3, 0, 0]} />
                <Line type="monotone" dataKey="net" name="Reste" stroke={CHART_SERIES.net} strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5" stagger={4}>
          <SectionTitle className="mb-4" action={<SectionLink to="/budgets">Budgets</SectionLink>}>Dépenses du mois</SectionTitle>
          <CategoryBars data={categoryData} total={expenses} />
        </Card>
      </div>

      {goals.length > 0 && (
        <Card className="p-5" stagger={5}>
          <SectionTitle className="mb-4" action={<SectionLink to="/objectifs">Tous les objectifs</SectionLink>}>Objectifs</SectionTitle>
          <ul className="grid sm:grid-cols-3 gap-x-8 gap-y-5">
            {goals.map((g) => {
              const pct = g.target_amount > 0 ? Math.min((Number(g.current_amount) / Number(g.target_amount)) * 100, 100) : 0;
              return (
                <li key={g.id}>
                  <Link to="/objectifs" className="block group">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <AppIcon icon={g.icon} className="w-4 h-4 text-text-muted" />
                      <span className="truncate group-hover:text-brand-400 transition-colors">{g.name}</span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-surface-3 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: g.color }} />
                    </div>
                    <p className="mt-1.5 text-xs text-text-muted font-num tabular-nums">
                      {formatCurrency(Number(g.current_amount))} sur {formatCurrency(Number(g.target_amount))}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
