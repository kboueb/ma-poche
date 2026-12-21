import { useEffect, useMemo, useState } from "react";
import { useDebtsStore, type DebtInput } from "@/stores/useDebtsStore";
import { useAccountsStore } from "@/stores/useAccountsStore";
import {
  balancesByPerson, debtStatus, remainingAmount, repaidAmount, sortDebts, summarizeDebts, type DebtStatus,
} from "@/lib/utils/personalDebts";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/dates";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatRow } from "@/components/ui/StatRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCards } from "@/components/ui/Skeleton";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  Plus, HandCoins, AlertTriangle, ArrowDownLeft, ArrowUpRight, Edit2, Trash2, Archive, RotateCcw, X, Wallet,
} from "lucide-react";
import { toast } from "sonner";
import type { DebtDirection, PersonalDebt } from "@/types";

type Filter = "all" | DebtDirection;

const iso = () => new Date().toISOString().slice(0, 10);
const num = (v: string) => (v.trim() === "" ? NaN : parseFloat(v.replace(/\s/g, "").replace(",", ".")));
const blank = (v: string) => (v.trim() ? v.trim() : null);

const STATUS_BADGE: Partial<Record<DebtStatus, { label: string; variant: "danger" | "success" | "neutral" }>> = {
  overdue: { label: "En retard", variant: "danger" },
  settled: { label: "Soldée", variant: "success" },
  closed: { label: "Classée", variant: "neutral" },
};

interface FormState {
  direction: DebtDirection;
  person: string;
  amount: string;
  startDate: string;
  dueDate: string;
  description: string;
  notes: string;
  accountId: string;
}

const emptyForm = (direction: DebtDirection = "lent"): FormState => ({
  direction, person: "", amount: "", startDate: iso(), dueDate: "", description: "", notes: "", accountId: "",
});

/** Phrase du sens de la dette, du point de vue de l'utilisateur. */
const owesLabel = (d: DebtDirection) => (d === "lent" ? "te doit" : "tu lui dois");

export default function DebtsPage() {
  const { debts, loading, loaded, schemaError, fetch, add, update, remove, setClosed, addRepayment, removeRepayment } = useDebtsStore();
  const { accounts, fetch: fetchAccounts } = useAccountsStore();
  const today = iso();

  const [filter, setFilter] = useState<Filter>("all");
  const [person, setPerson] = useState<string | null>(null);
  const [showDone, setShowDone] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PersonalDebt | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [repAmount, setRepAmount] = useState("");
  const [repDate, setRepDate] = useState(iso());
  const [repNote, setRepNote] = useState("");
  const [repAccount, setRepAccount] = useState("");

  useEffect(() => { fetch(); fetchAccounts(); }, [fetch, fetchAccounts]);

  const summary = useMemo(() => summarizeDebts(debts, today), [debts, today]);
  const people = useMemo(() => balancesByPerson(debts), [debts]);
  const knownNames = useMemo(
    () => [...new Set(debts.map((d) => d.person_name.trim()))].sort((a, b) => a.localeCompare(b)),
    [debts],
  );

  const sorted = useMemo(() => sortDebts(debts, today), [debts, today]);
  const matches = (d: PersonalDebt) =>
    (filter === "all" || d.direction === filter) &&
    (!person || d.person_name.trim().toLowerCase() === person.toLowerCase());
  const active = sorted.filter((d) => matches(d) && remainingAmount(d) > 0);
  const done = sorted.filter((d) => matches(d) && remainingAmount(d) === 0);

  const accountOptions = [
    { value: "", label: "Aucun compte" },
    ...accounts.map((a) => ({ value: a.id, label: a.name })),
  ];

  const setF = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm(filter === "borrowed" ? "borrowed" : "lent"));
    setFormOpen(true);
  };

  const openEdit = (d: PersonalDebt) => {
    setEditing(d);
    setForm({
      direction: d.direction, person: d.person_name, amount: String(d.amount), startDate: d.start_date,
      dueDate: d.due_date ?? "", description: d.description ?? "", notes: d.notes ?? "", accountId: "",
    });
    setDetailId(null);
    setFormOpen(true);
  };

  const save = async () => {
    const amount = num(form.amount);
    if (!form.person.trim()) { toast.error("Indique la personne"); return; }
    if (!(amount > 0)) { toast.error("Le montant doit être supérieur à zéro"); return; }
    if (form.dueDate && form.dueDate < form.startDate) { toast.error("L'échéance précède la date du prêt"); return; }
    setSaving(true);
    const payload: DebtInput = {
      direction: form.direction,
      person_name: form.person,
      amount: Math.round(amount * 100) / 100,
      start_date: form.startDate || today,
      due_date: form.dueDate || null,
      description: blank(form.description),
      notes: blank(form.notes),
    };
    if (editing) {
      await update(editing.id, payload);
      toast.success("Modifications enregistrées");
      setFormOpen(false);
    } else if (await add(payload, form.accountId || undefined)) {
      toast.success(form.direction === "lent" ? "Prêt enregistré" : "Emprunt enregistré");
      setFormOpen(false);
    }
    setSaving(false);
  };

  const detail = detailId ? debts.find((d) => d.id === detailId) ?? null : null;
  const detailRemaining = detail ? remainingAmount(detail) : 0;

  const openDetail = (d: PersonalDebt) => {
    setDetailId(d.id);
    setRepAmount(String(remainingAmount(d) || ""));
    setRepDate(iso());
    setRepNote("");
    setRepAccount("");
  };

  const saveRepayment = async () => {
    if (!detail) return;
    const amount = num(repAmount);
    if (!(amount > 0)) { toast.error("Le montant doit être supérieur à zéro"); return; }
    if (amount > detailRemaining + 0.001) {
      toast.error(`Il ne reste que ${formatCurrency(detailRemaining)} à rembourser`);
      return;
    }
    setSaving(true);
    const ok = await addRepayment(
      detail, { amount: Math.round(amount * 100) / 100, date: repDate || today, note: blank(repNote) }, repAccount || undefined,
    );
    setSaving(false);
    if (!ok) return;
    const left = Math.round((detailRemaining - amount) * 100) / 100;
    toast.success(left <= 0 ? "Dette soldée" : `Remboursement enregistré, reste ${formatCurrency(left)}`);
    setRepAmount(left > 0 ? String(left) : "");
    setRepNote("");
  };

  const hasAny = debts.length > 0;

  return (
    <div className="px-4 pt-1 pb-8 sm:px-6 sm:pt-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Dettes"
        subtitle="L'argent prêté et emprunté entre proches"
        actions={<Button icon={<Plus className="w-4 h-4" />} onClick={openCreate}>Ajouter</Button>}
      />

      {schemaError && (
        <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/30 rounded-2xl px-4 py-3 text-xs text-amber-600 dark:text-amber-400">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-px" />
          <span>Tables des dettes absentes : exécutez la migration <code className="font-mono">add_personal_debts.sql</code> dans Supabase.</span>
        </div>
      )}

      {hasAny && (
        <StatRow
          items={[
            {
              label: "On me doit",
              value: formatCurrency(summary.owedToMe),
              tone: summary.owedToMe > 0 ? "text-emerald-600 dark:text-emerald-400" : "",
              sub: summary.overdueCount > 0 ? `${summary.overdueCount} en retard` : undefined,
            },
            { label: "Je dois", value: formatCurrency(summary.iOwe) },
            {
              label: "Solde",
              value: `${summary.net > 0 ? "+" : summary.net < 0 ? "−" : ""}${formatCurrency(Math.abs(summary.net))}`,
            },
          ]}
        />
      )}

      {people.length > 1 && (
        <section aria-label="Par personne" className="space-y-2">
          <h2 className="text-sm font-semibold text-text-secondary">Par personne</h2>
          <div className="flex flex-wrap gap-2">
            {people.map((p) => {
              const on = person?.toLowerCase() === p.name.toLowerCase();
              return (
                <button
                  key={p.name}
                  onClick={() => setPerson(on ? null : p.name)}
                  aria-pressed={on}
                  title={p.net === 0 ? "Quittes" : `${p.net > 0 ? `${p.name} te doit` : `Tu dois à ${p.name}`} ${formatCurrency(Math.abs(p.net))}`}
                  className={`press flex items-baseline gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                    on ? "border-space-fill/60 bg-space/10" : "border-surface-3 bg-surface-1 hover:border-surface-5"
                  }`}
                >
                  <span className="font-medium">{p.name}</span>
                  <span className={`font-num text-xs ${p.net > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-text-muted"}`}>
                    {p.net === 0 ? "quittes" : `${p.net > 0 ? "+" : "−"}${formatCurrency(Math.abs(p.net))}`}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {hasAny && (
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl<Filter>
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "Tout" },
              { value: "lent", label: "On me doit" },
              { value: "borrowed", label: "Je dois" },
            ]}
          />
          {person && (
            <button onClick={() => setPerson(null)} className="press flex items-center gap-1 text-xs text-text-secondary hover:text-text-primary">
              <X className="w-3.5 h-3.5" /> {person}
            </button>
          )}
        </div>
      )}

      {loading && !loaded ? (
        <SkeletonCards count={3} cardClass="h-16" />
      ) : !hasAny ? (
        <EmptyState
          icon={<HandCoins className="w-12 h-12" />}
          title="Aucune dette suivie"
          description="Note ce que tu prêtes à tes proches et ce que tu leur empruntes, puis chaque remboursement, même partiel."
          actionLabel={schemaError ? undefined : "Ajouter un prêt ou un emprunt"}
          onAction={schemaError ? undefined : openCreate}
        />
      ) : (
        <div className="space-y-6">
          {active.length === 0 ? (
            <p className="text-sm text-text-muted">Rien en cours{person ? ` avec ${person}` : ""}.</p>
          ) : (
            <DebtList debts={active} today={today} onOpen={openDetail} />
          )}

          {done.length > 0 && (
            <div className="space-y-3">
              <button
                onClick={() => setShowDone((v) => !v)}
                aria-expanded={showDone}
                className="text-sm font-medium text-text-secondary hover:text-text-primary"
              >
                {showDone ? "Masquer" : "Afficher"} les dettes soldées ({done.length})
              </button>
              {showDone && <DebtList debts={done} today={today} onOpen={openDetail} />}
            </div>
          )}
        </div>
      )}

      {/* Formulaire */}
      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)} title={editing ? "Modifier" : "Nouveau prêt ou emprunt"} size="sm">
        <div className="space-y-4">
          <SegmentedControl<DebtDirection>
            value={form.direction}
            onChange={(v) => setF("direction", v)}
            options={[
              { value: "lent", label: <><ArrowUpRight className="w-3.5 h-3.5" /> J'ai prêté</> },
              { value: "borrowed", label: <><ArrowDownLeft className="w-3.5 h-3.5" /> J'ai emprunté</> },
            ]}
          />
          <Input
            label={form.direction === "lent" ? "À qui" : "Auprès de qui"}
            value={form.person}
            onChange={(e) => setF("person", e.target.value)}
            placeholder="Prénom ou surnom"
            list="debt-people"
            autoFocus={!editing}
          />
          <datalist id="debt-people">
            {knownNames.map((n) => <option key={n} value={n} />)}
          </datalist>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Montant" inputMode="decimal" value={form.amount} onChange={(e) => setF("amount", e.target.value)} placeholder="0" className="font-num" />
            <Input label="Le" type="date" value={form.startDate} onChange={(e) => setF("startDate", e.target.value)} />
          </div>
          <Input label="Motif" value={form.description} onChange={(e) => setF("description", e.target.value)} placeholder="Ex : billet de train, avance loyer" />
          <Input label="À rembourser avant" type="date" value={form.dueDate} onChange={(e) => setF("dueDate", e.target.value)} />
          {!editing && accounts.length > 0 && (
            <div className="space-y-1.5">
              <Select
                label={form.direction === "lent" ? "Sorti du compte" : "Reçu sur le compte"}
                value={form.accountId}
                onChange={(e) => setF("accountId", e.target.value)}
                options={accountOptions}
              />
              <p className="text-xs text-text-muted">
                {form.accountId
                  ? `Une ${form.direction === "lent" ? "dépense" : "recette"} sera créée sur ce compte.`
                  : "Sans compte, le solde de tes comptes ne bouge pas."}
              </p>
            </div>
          )}
          <Input label="Notes" value={form.notes} onChange={(e) => setF("notes", e.target.value)} placeholder="Optionnel" />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setFormOpen(false)}>Annuler</Button>
            <Button className="flex-1" loading={saving} onClick={save}>{editing ? "Enregistrer" : "Ajouter"}</Button>
          </div>
        </div>
      </Modal>

      {/* Fiche */}
      <Modal isOpen={!!detail} onClose={() => setDetailId(null)} title={detail?.person_name ?? ""} size="md">
        {detail && (
          <div className="space-y-6">
            <div className="space-y-1">
              <p className="text-sm text-text-muted">
                {detailRemaining > 0
                  ? `${detail.person_name} ${owesLabel(detail.direction)}`
                  : detail.closed_at ? "Classée sans remboursement complet" : "Entièrement remboursée"}
              </p>
              <p className="font-num text-3xl font-bold tracking-tight">{formatCurrency(detailRemaining)}</p>
              <p className="text-sm text-text-muted">
                {detail.direction === "lent" ? "Prêté" : "Emprunté"} le {formatDate(detail.start_date)} · {formatCurrency(Number(detail.amount))}
                {repaidAmount(detail) > 0 && <>, dont {formatCurrency(repaidAmount(detail))} remboursés</>}
              </p>
              {detail.due_date && (
                <p className={`text-sm ${debtStatus(detail, today) === "overdue" ? "text-rose-600 dark:text-rose-400 font-medium" : "text-text-muted"}`}>
                  À rembourser avant le {formatDate(detail.due_date)}
                </p>
              )}
              {(detail.description || detail.notes) && (
                <p className="text-sm text-text-secondary pt-1">{[detail.description, detail.notes].filter(Boolean).join(" — ")}</p>
              )}
            </div>

            {detailRemaining > 0 && (
              <section className="space-y-3 rounded-2xl bg-surface-2 p-4">
                <h3 className="text-sm font-semibold">Enregistrer un remboursement</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Montant"
                    inputMode="decimal"
                    value={repAmount}
                    onChange={(e) => setRepAmount(e.target.value)}
                    className="font-num"
                    suffix={
                      num(repAmount) !== detailRemaining ? (
                        <button type="button" onClick={() => setRepAmount(String(detailRemaining))} className="text-xs font-medium text-space hover:underline">
                          Tout
                        </button>
                      ) : undefined
                    }
                  />
                  <Input label="Le" type="date" value={repDate} onChange={(e) => setRepDate(e.target.value)} />
                </div>
                {accounts.length > 0 && (
                  <Select
                    label={detail.direction === "lent" ? "Reçu sur le compte" : "Payé depuis le compte"}
                    value={repAccount}
                    onChange={(e) => setRepAccount(e.target.value)}
                    options={accountOptions}
                  />
                )}
                <Input label="Note" value={repNote} onChange={(e) => setRepNote(e.target.value)} placeholder="Optionnel" />
                <Button className="w-full" loading={saving} onClick={saveRepayment}>Enregistrer</Button>
              </section>
            )}

            <section className="space-y-2">
              <h3 className="text-sm font-semibold text-text-secondary">Remboursements</h3>
              {(detail.repayments ?? []).length === 0 ? (
                <p className="text-sm text-text-muted">Aucun pour l'instant.</p>
              ) : (
                <ul className="divide-y divide-surface-3 rounded-xl border border-surface-3">
                  {(detail.repayments ?? []).map((r) => (
                    <li key={r.id} className="group flex items-center gap-3 px-3 py-2.5 text-sm">
                      <span className="text-text-muted w-24 shrink-0">{formatDate(r.date, "d MMM yyyy")}</span>
                      <span className="flex-1 min-w-0 flex items-center gap-1.5 text-text-secondary">
                        {r.transaction_id && (
                          <Wallet className="w-3.5 h-3.5 shrink-0 text-text-muted" aria-label="Lié à un compte" />
                        )}
                        <span className="truncate">{r.note}</span>
                      </span>
                      <span className="font-num font-medium whitespace-nowrap">{formatCurrency(Number(r.amount))}</span>
                      <button
                        onClick={async () => {
                          const msg = r.transaction_id
                            ? "Supprimer ce remboursement ? La transaction liée reste dans tes comptes."
                            : "Supprimer ce remboursement ?";
                          if (!window.confirm(msg)) return;
                          await removeRepayment(r.id);
                        }}
                        aria-label="Supprimer ce remboursement"
                        className="p-1.5 text-text-muted hover:text-rose-500 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="flex flex-wrap gap-2 border-t border-surface-3 pt-4">
              <Button size="sm" variant="secondary" icon={<Edit2 className="w-3.5 h-3.5" />} onClick={() => openEdit(detail)}>Modifier</Button>
              {detail.closed_at ? (
                <Button size="sm" variant="secondary" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={() => setClosed(detail.id, false)}>Rouvrir</Button>
              ) : detailRemaining > 0 ? (
                <Button
                  size="sm" variant="secondary" icon={<Archive className="w-3.5 h-3.5" />}
                  onClick={async () => {
                    if (!window.confirm(`Classer cette dette ? Le reste (${formatCurrency(detailRemaining)}) ne sera plus compté.`)) return;
                    await setClosed(detail.id, true);
                    toast.success("Dette classée");
                  }}
                >
                  Classer
                </Button>
              ) : null}
              <div className="flex-1" />
              <Button
                size="sm" variant="ghost" icon={<Trash2 className="w-3.5 h-3.5" />}
                className="text-text-muted hover:text-rose-500"
                onClick={async () => {
                  if (!window.confirm("Supprimer cette dette et ses remboursements ? Les transactions liées restent dans tes comptes.")) return;
                  await remove(detail.id);
                  setDetailId(null);
                  toast.success("Supprimée");
                }}
              >
                Supprimer
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function DebtList({ debts, today, onOpen }: { debts: PersonalDebt[]; today: string; onOpen: (d: PersonalDebt) => void }) {
  return (
    <ul className="card divide-y divide-surface-3 overflow-hidden">
      {debts.map((d) => {
        const status = debtStatus(d, today);
        const rest = remainingAmount(d);
        const repaid = repaidAmount(d);
        const total = Number(d.amount);
        const badge = STATUS_BADGE[status];
        const lent = d.direction === "lent";
        const Icon = lent ? ArrowUpRight : ArrowDownLeft;
        const meta = [
          d.description,
          `${lent ? "prêté" : "emprunté"} le ${formatDate(d.start_date, "d MMM")}`,
          status === "open" && d.due_date ? `avant le ${formatDate(d.due_date, "d MMM")}` : null,
        ].filter(Boolean).join(" · ");
        return (
          <li key={d.id}>
            <button
              onClick={() => onOpen(d)}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-surface-2 active:bg-surface-3 transition-colors"
            >
              <span
                className={`grid place-items-center w-9 h-9 rounded-full shrink-0 ${
                  lent ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-surface-3 text-text-secondary"
                }`}
                aria-hidden
              >
                <Icon className="w-4 h-4" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="flex items-center gap-2">
                  <span className="font-medium truncate">{d.person_name}</span>
                  {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
                </span>
                <span className="block text-xs text-text-muted truncate mt-0.5">{meta}</span>
                {repaid > 0 && rest > 0 && (
                  <span className="mt-2 block h-1 rounded-full bg-surface-3 overflow-hidden" aria-hidden>
                    <span className="block h-full rounded-full bg-space-fill" style={{ width: `${Math.min(100, (repaid / total) * 100)}%` }} />
                  </span>
                )}
              </span>
              <span className="text-right shrink-0">
                <span className={`block font-num font-semibold whitespace-nowrap ${rest === 0 ? "text-text-muted" : ""}`}>
                  {formatCurrency(rest > 0 ? rest : total)}
                </span>
                <span className="block text-xs text-text-muted whitespace-nowrap">
                  {rest === 0 ? (d.closed_at ? "classée" : "remboursé") : repaid > 0 ? `sur ${formatCurrency(total)}` : lent ? "te doit" : "tu dois"}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
