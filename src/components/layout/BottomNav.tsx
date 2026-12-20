import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Plus, Menu } from "lucide-react";
import { useAccountsStore } from "@/stores/useAccountsStore";
import { useCategoriesStore } from "@/stores/useCategoriesStore";
import { useUIStore } from "@/stores/useUIStore";
import { useSpaceStore } from "@/stores/useSpaceStore";
import { Modal } from "@/components/ui/Modal";
import { SPACES, SYSTEM_ENTRY, entryForPath, type NavEntry } from "@/lib/navigation";
import { SpaceSwitch } from "./Sidebar";

/** Les deux raccourcis de la barre mobile, par espace : l'usage hebdomadaire. */
const QUICK: Record<keyof typeof SPACES, [string, string]> = {
  perso: ["/transactions", "/accounts"],
  pro: ["/factures", "/missions"],
};

export function BottomNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const space = useSpaceStore((s) => s.space);
  const setTxModalOpen = useUIStore((s) => s.setTxModalOpen);
  const { fetch: fetchAcc } = useAccountsStore();
  const { fetch: fetchCat } = useCategoriesStore();

  useEffect(() => {
    fetchAcc();
    fetchCat();
  }, [fetchAcc, fetchCat]);

  const entries = SPACES[space].entries;
  const activeEntry = entryForPath(pathname);
  const [home] = entries;
  const [first, second] = QUICK[space].map((to) => entries.find((e) => e.to === to)!);
  const moreActive = !!activeEntry && ![home, first, second].includes(activeEntry);

  const slot = (entry: NavEntry) => {
    const Icon = entry.icon;
    const active = activeEntry === entry;
    return (
      <Link
        to={entry.to}
        aria-current={active ? "page" : undefined}
        className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${active ? "text-brand-400" : "text-text-muted"}`}
      >
        <Icon className="w-5 h-5" />
        <span className="text-[10px] font-medium">{entry.label}</span>
      </Link>
    );
  };

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-1/95 backdrop-blur-lg border-t border-surface-3 safe-area-pb">
        <div className="grid grid-cols-5 items-center h-16">
          {slot(home)}
          {slot(first)}

          {/* Saisie rapide d'une transaction */}
          <div className="flex items-center justify-center">
            <button
              onClick={() => setTxModalOpen(true)}
              aria-label="Nouvelle transaction"
              className="w-11 h-11 -mt-5 bg-brand-500 hover:bg-brand-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-brand-500/25 transition-transform active:scale-95"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          {slot(second)}

          <button
            onClick={() => setMoreOpen(true)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${moreActive ? "text-brand-400" : "text-text-muted"}`}
          >
            <Menu className="w-5 h-5" />
            <span className="text-[10px] font-medium">Plus</span>
          </button>
        </div>
      </nav>

      <Modal isOpen={moreOpen} onClose={() => setMoreOpen(false)} title="Navigation" size="sm">
        <div className="space-y-4">
          <SpaceSwitch onSwitch={() => setMoreOpen(false)} />
          <div className="grid grid-cols-3 gap-2">
            {[...entries, SYSTEM_ENTRY].map((entry) => {
              const Icon = entry.icon;
              const active = activeEntry === entry;
              return (
                <button
                  key={entry.to}
                  onClick={() => { navigate(entry.to); setMoreOpen(false); }}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-colors ${active ? "bg-brand-500/10 text-brand-400" : "bg-surface-2 hover:bg-surface-3"}`}
                >
                  <Icon className="w-5 h-5 text-brand-400" />
                  <span className="text-xs font-medium text-center leading-tight">{entry.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Modal>
    </>
  );
}
