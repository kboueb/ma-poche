import { create } from "zustand";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import type { DebtDirection, PersonalDebt, PersonalDebtRepayment } from "@/types";

export type DebtInput = Pick<
  PersonalDebt,
  "direction" | "person_name" | "amount" | "description" | "start_date" | "due_date" | "notes"
>;
export type RepaymentInput = Pick<PersonalDebtRepayment, "amount" | "date" | "note">;

interface DebtsState {
  debts: PersonalDebt[];
  loading: boolean;
  loaded: boolean;
  /** Tables absentes : la migration add_personal_debts.sql n'est pas appliquée. */
  schemaError: boolean;
  fetch: () => Promise<void>;
  /** accountId : l'argent prêté sort de ce compte, l'argent emprunté y entre. */
  add: (d: DebtInput, accountId?: string) => Promise<PersonalDebt | null>;
  update: (id: string, data: Partial<DebtInput>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  /** Classe la dette sans remboursement complet (date du jour), ou la rouvre. */
  setClosed: (id: string, closed: boolean) => Promise<void>;
  /** accountId : le remboursement crée la recette ou la dépense sur ce compte. */
  addRepayment: (debt: PersonalDebt, r: RepaymentInput, accountId?: string) => Promise<boolean>;
  removeRepayment: (id: string) => Promise<void>;
}

const SELECT = "*, repayments:personal_debt_repayments(*)";
const isMissingTable = (e: unknown) => (e as { code?: string } | null)?.code === "PGRST205";
const today = () => new Date().toISOString().slice(0, 10);

/** Transaction liée, sans catégorie : elle apparaît dans Transactions et dans le solde du compte. */
async function createTransaction(
  userId: string, accountId: string, flow: "income" | "expense", amount: number, date: string, description: string,
): Promise<string | null> {
  const { data, error } = await supabase
    .from("transactions")
    .insert({ user_id: userId, account_id: accountId, category_id: null, amount, flow, date, description, is_reviewed: false })
    .select("id")
    .single();
  if (error || !data) { toast.error("La transaction liée n'a pas pu être créée"); return null; }
  return (data as { id: string }).id;
}

/** Sens de l'argent au départ de la dette, puis lors d'un remboursement. */
export const flowAtStart = (d: DebtDirection) => (d === "lent" ? "expense" : "income");
export const flowOnRepayment = (d: DebtDirection) => (d === "lent" ? "income" : "expense");

function byRepaymentDate(d: PersonalDebt): PersonalDebt {
  return { ...d, repayments: [...(d.repayments ?? [])].sort((a, b) => b.date.localeCompare(a.date)) };
}

export const useDebtsStore = create<DebtsState>((set, get) => ({
  debts: [],
  loading: false,
  loaded: false,
  schemaError: false,

  fetch: async () => {
    set({ loading: true });
    const { data, error } = await supabase.from("personal_debts").select(SELECT).order("start_date", { ascending: false });
    set({
      debts: ((data as PersonalDebt[]) || []).map(byRepaymentDate),
      loading: false,
      loaded: true,
      schemaError: isMissingTable(error),
    });
  },

  add: async (d, accountId) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const name = d.person_name.trim();
    let transactionId: string | null = null;
    if (accountId) {
      const label = d.direction === "lent" ? `Prêt à ${name}` : `Emprunt à ${name}`;
      transactionId = await createTransaction(
        user.id, accountId, flowAtStart(d.direction), d.amount, d.start_date,
        d.description ? `${label} — ${d.description}` : label,
      );
    }
    const { data, error } = await supabase
      .from("personal_debts")
      .insert({ ...d, person_name: name, user_id: user.id, transaction_id: transactionId })
      .select(SELECT)
      .single();
    if (error || !data) {
      if (isMissingTable(error)) set({ schemaError: true });
      else toast.error("Enregistrement impossible");
      return null;
    }
    set((s) => ({ debts: [byRepaymentDate(data as PersonalDebt), ...s.debts] }));
    return data as PersonalDebt;
  },

  update: async (id, data) => {
    const clean = data.person_name ? { ...data, person_name: data.person_name.trim() } : data;
    const { error } = await supabase.from("personal_debts").update(clean).eq("id", id);
    if (error) { toast.error("Mise à jour impossible"); return; }
    set((s) => ({ debts: s.debts.map((d) => (d.id === id ? { ...d, ...clean } : d)) }));
  },

  remove: async (id) => {
    const { error } = await supabase.from("personal_debts").delete().eq("id", id);
    if (error) { toast.error("Suppression impossible"); return; }
    set((s) => ({ debts: s.debts.filter((d) => d.id !== id) }));
  },

  setClosed: async (id, closed) => {
    const closed_at = closed ? today() : null;
    const { error } = await supabase.from("personal_debts").update({ closed_at }).eq("id", id);
    if (error) { toast.error("Mise à jour impossible"); return; }
    set((s) => ({ debts: s.debts.map((d) => (d.id === id ? { ...d, closed_at } : d)) }));
  },

  addRepayment: async (debt, r, accountId) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    let transactionId: string | null = null;
    if (accountId) {
      const name = debt.person_name.trim();
      transactionId = await createTransaction(
        user.id, accountId, flowOnRepayment(debt.direction), r.amount, r.date,
        debt.direction === "lent" ? `Remboursement de ${name}` : `Remboursement à ${name}`,
      );
    }
    const { error } = await supabase
      .from("personal_debt_repayments")
      .insert({ ...r, debt_id: debt.id, user_id: user.id, transaction_id: transactionId });
    if (error) { toast.error("Remboursement non enregistré"); return false; }
    await get().fetch();
    return true;
  },

  removeRepayment: async (id) => {
    const { error } = await supabase.from("personal_debt_repayments").delete().eq("id", id);
    if (error) { toast.error("Suppression impossible"); return; }
    set((s) => ({
      debts: s.debts.map((d) => ({ ...d, repayments: (d.repayments ?? []).filter((r) => r.id !== id) })),
    }));
  },
}));
