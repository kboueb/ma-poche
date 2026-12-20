import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, ArrowUpRight, ArrowDownRight, ReceiptText } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useUIStore } from "@/stores/useUIStore";
import { useSpaceStore } from "@/stores/useSpaceStore";
import TransactionForm from "@/features/transactions/TransactionForm";
import { useTransactionsStore } from "@/stores/useTransactionsStore";
import { useAccountsStore } from "@/stores/useAccountsStore";
import { useCategoriesStore } from "@/stores/useCategoriesStore";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/dates";
import { SPACES, allDestinations } from "@/lib/navigation";

/** Recherche sans accents ni casse. */
const norm = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const DESTINATIONS = allDestinations();

export default function CommandPalette() {
  const open = useUIStore((s) => s.paletteOpen);
  const setOpen = useUIStore((s) => s.setPaletteOpen);
  const txModalOpen = useUIStore((s) => s.txModalOpen);
  const setTxModalOpen = useUIStore((s) => s.setTxModalOpen);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const space = useSpaceStore((s) => s.space);

  const { transactions, fetch: fetchTx } = useTransactionsStore();
  const { accounts, fetch: fetchAcc } = useAccountsStore();
  const { categories, fetch: fetchCat } = useCategoriesStore();

  useEffect(() => {
    if (open) {
      setQuery("");
      setHighlight(0);
      fetchTx(); fetchAcc(); fetchCat();
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open, fetchTx, fetchAcc, fetchCat]);

  const q = norm(query.trim());

  const results = useMemo(() => {
    type Item =
      | { kind: "action"; label: string; hint: string; Icon: typeof Plus; run: () => void }
      | { kind: "nav"; label: string; hint: string; Icon: typeof Plus; run: () => void }
      | { kind: "tx"; label: string; hint: string; Icon: typeof Plus; amount: string; run: () => void };

    const items: Item[] = [];

    const actions = [
      { label: "Nouvelle transaction", keywords: "nouvelle transaction depense recette ajouter", Icon: Plus, run: () => setTxModalOpen(true) },
      { label: "Nouvelle facture", keywords: "nouvelle facture creer facturer", Icon: ReceiptText, run: () => navigate("/factures?new=1") },
    ];
    // Sans recherche : l'action de l'espace courant d'abord
    if (space === "pro") actions.reverse();
    for (const a of actions) {
      if (!q || norm(a.label).includes(q) || a.keywords.includes(q)) {
        items.push({ kind: "action", label: a.label, hint: "Créer", Icon: a.Icon, run: a.run });
      }
    }

    // Pages de l'espace courant d'abord, puis l'autre espace, puis les réglages
    const rank = (s: string | null) => (s === space ? 0 : s ? 1 : 2);
    const pages = [...DESTINATIONS].sort((a, b) => rank(a.space) - rank(b.space));
    for (const d of pages) {
      if (!q || norm(d.label).includes(q) || d.keywords.includes(q) || (d.parent && norm(d.parent).includes(q))) {
        const where = d.space ? SPACES[d.space].label : "Réglages";
        items.push({
          kind: "nav", label: d.label,
          hint: d.parent && d.parent !== where ? `${where} · ${d.parent}` : where,
          Icon: d.icon, run: () => navigate(d.to),
        });
      }
    }

    if (q.length >= 2) {
      const matches = transactions
        .filter((t) =>
          norm(t.description || "").includes(q) ||
          norm(t.category?.name || "").includes(q) ||
          (t.amount != null && String(t.amount).includes(q))
        )
        .slice(0, 6);
      for (const t of matches) {
        const label = t.description || t.category?.name || "Sans description";
        items.push({
          kind: "tx",
          label,
          hint: `${formatDate(t.date, "d MMM")} · ${t.account?.name || ""}`,
          Icon: t.flow === "income" ? ArrowUpRight : ArrowDownRight,
          amount: `${t.flow === "income" ? "+" : "−"}${formatCurrency(Number(t.amount))}`,
          run: () => navigate(`/transactions?highlight=${t.id}`),
        });
      }
    }

    return items.slice(0, 12);
  }, [q, transactions, navigate, space, setTxModalOpen]);

  useEffect(() => setHighlight(0), [q]);

  const close = () => setOpen(false);

  const runItem = (index: number) => {
    const item = results[index];
    if (!item) return;
    close();
    // Laisse le modal se fermer avant d'ouvrir le formulaire
    setTimeout(() => item.run(), 50);
  };

  return (
    <>
      <Modal isOpen={open} onClose={close} title="" size="sm">
        <div className="-m-1">
          <div className="flex items-center gap-2 bg-surface-2 border border-surface-4 rounded-xl px-3 py-2.5 focus-within:border-space-fill focus-within:ring-1 focus-within:ring-space-fill/30">
            <Search className="w-4 h-4 text-text-muted shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => Math.min(h + 1, results.length - 1)); }
                if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => Math.max(h - 1, 0)); }
                if (e.key === "Enter") runItem(highlight);
              }}
              placeholder="Rechercher, naviguer, créer..."
              className="flex-1 bg-transparent outline-none text-sm placeholder:text-text-muted"
            />
            <kbd className="text-[10px] text-text-muted bg-surface-3 rounded px-1.5 py-0.5">esc</kbd>
          </div>

          <div className="mt-2 max-h-[320px] overflow-y-auto space-y-0.5">
            {results.length === 0 && (
              <p className="text-center text-xs text-text-muted py-6">Aucun résultat</p>
            )}
            {results.map((item, i) => (
              <button
                key={`${item.kind}-${item.label}-${i}`}
                onClick={() => runItem(i)}
                onMouseEnter={() => setHighlight(i)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors ${
                  i === highlight ? "bg-surface-2" : "hover:bg-surface-2"
                }`}
              >
                <item.Icon
                  aria-hidden
                  className={`w-4 h-4 shrink-0 ${
                    item.kind === "tx" ? (item.amount.startsWith("+") ? "text-emerald-400" : "text-rose-400") : "text-text-muted"
                  }`}
                />
                <span className="flex-1 min-w-0">
                  <span className="block text-sm truncate">{item.label}</span>
                  {item.kind !== "action" && <span className="block text-xs text-text-muted truncate">{item.hint}</span>}
                </span>
                {item.kind === "tx" && <span className="text-sm font-num font-semibold shrink-0">{item.amount}</span>}
                {item.kind === "action" && <span className="text-xs text-text-muted shrink-0">{item.hint}</span>}
              </button>
            ))}
          </div>

          <p className="text-[10px] text-text-muted text-center pt-2">
            {navigator.platform.toUpperCase().includes("MAC") ? "⌘K" : "Ctrl+K"} pour ouvrir · ↑↓ naviguer · ↵ valider
          </p>
        </div>
      </Modal>

      <Modal isOpen={txModalOpen} onClose={() => setTxModalOpen(false)} title="Nouvelle transaction">
        <TransactionForm
          onClose={() => { setTxModalOpen(false); fetchTx(); fetchAcc(); }}
          accounts={accounts}
          categories={categories}
        />
      </Modal>
    </>
  );
}
