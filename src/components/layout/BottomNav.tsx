import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Plus, Menu, Sun, Moon, LogOut } from "lucide-react";
import { useAccountsStore } from "@/stores/useAccountsStore";
import { useCategoriesStore } from "@/stores/useCategoriesStore";
import { useUIStore } from "@/stores/useUIStore";
import { useSpaceStore } from "@/stores/useSpaceStore";
import { useThemeStore } from "@/stores/useThemeStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { useOverdueCount } from "@/hooks/useOverdueCount";
import { Modal } from "@/components/ui/Modal";
import { SPACES, SYSTEM_ENTRY, entryForPath, type NavEntry } from "@/lib/navigation";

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
  const { theme, toggle: toggleTheme } = useThemeStore();
  const logout = useAuthStore((s) => s.logout);
  const overdue = useOverdueCount();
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
  const badgeFor = (entry: NavEntry) => (entry.to === "/factures" ? overdue : 0);

  // Le bouton central crée l'objet courant de l'espace.
  const create = space === "pro"
    ? { label: "Nouvelle facture", run: () => navigate("/factures?new=1") }
    : { label: "Nouvelle transaction", run: () => setTxModalOpen(true) };

  const slot = (entry: NavEntry) => {
    const Icon = entry.icon;
    const active = activeEntry === entry;
    const badge = badgeFor(entry);
    return (
      <Link
        to={entry.to}
        aria-current={active ? "page" : undefined}
        className={`relative flex flex-col items-center justify-center gap-1 h-full transition-colors touch-manipulation [&>span:first-child]:transition-transform [&>span:first-child]:duration-150 active:[&>span:first-child]:scale-[0.88] active:[&>span:first-child]:duration-75 ${active ? "text-space" : "text-text-muted"}`}
      >
        <span className="relative">
          <Icon className="w-[22px] h-[22px]" aria-hidden />
          {badge > 0 && (
            <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] leading-4 font-semibold font-num text-center">
              {badge}
            </span>
          )}
        </span>
        <span className="text-[11px] font-medium">{entry.label}</span>
      </Link>
    );
  };

  const go = (to: string) => { navigate(to); setMoreOpen(false); };

  return (
    <>
      <nav
        aria-label="Navigation principale"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-1/95 backdrop-blur-lg border-t border-surface-3 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 items-center h-16">
          {slot(home)}
          {slot(first)}

          <div className="flex items-center justify-center">
            <button
              onClick={create.run}
              aria-label={create.label}
              className="w-12 h-12 bg-space-fill text-white rounded-2xl flex items-center justify-center shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_6px_16px_-6px_rgb(var(--space-fill)/0.6)] touch-manipulation transition-[transform,box-shadow] duration-150 active:duration-75 active:scale-[0.92] active:shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_2px_6px_-3px_rgb(var(--space-fill)/0.6)]"
            >
              <Plus className="w-6 h-6" aria-hidden />
            </button>
          </div>

          {slot(second)}

          <button
            onClick={() => setMoreOpen(true)}
            aria-haspopup="dialog"
            className={`flex flex-col items-center justify-center gap-1 h-full transition-colors touch-manipulation [&>svg]:transition-transform active:[&>svg]:scale-[0.88] ${moreActive ? "text-space" : "text-text-muted"}`}
          >
            <Menu className="w-[22px] h-[22px]" aria-hidden />
            <span className="text-[11px] font-medium">Plus</span>
          </button>
        </div>
      </nav>

      <Modal isOpen={moreOpen} onClose={() => setMoreOpen(false)} title={`Espace ${SPACES[space].label}`} size="sm">
        <div className="-mx-2 -mt-1 flex flex-col">
          {[...entries, SYSTEM_ENTRY].map((entry) => {
            const Icon = entry.icon;
            const active = activeEntry === entry;
            const badge = badgeFor(entry);
            const subTabs = entry.tabs && entry.tabs.length > 1 ? entry.tabs.slice(1) : [];
            return (
              <div key={entry.to} className={entry === SYSTEM_ENTRY ? "mt-2 pt-2 border-t border-surface-3" : ""}>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => go(entry.to)}
                    aria-current={active && pathname === entry.to ? "page" : undefined}
                    className={`press flex-1 min-w-0 flex items-center gap-3 h-12 px-3 rounded-xl text-[15px] font-medium ${
                      active ? "bg-space/10 text-space" : "active:bg-surface-2"
                    }`}
                  >
                    <Icon className={`w-5 h-5 shrink-0 ${active ? "" : "text-text-muted"}`} aria-hidden />
                    <span className="truncate">{entry.label}</span>
                    {badge > 0 && (
                      <span className="ml-auto min-w-[20px] h-5 px-1.5 rounded-full bg-rose-500/15 text-rose-400 text-[11px] leading-5 font-semibold font-num text-center">
                        {badge}
                      </span>
                    )}
                  </button>
                  {subTabs.map((t) => (
                    <button
                      key={t.to}
                      onClick={() => go(t.to)}
                      aria-current={pathname === t.to ? "page" : undefined}
                      className={`press shrink-0 h-9 px-3 rounded-full text-[13px] font-medium border ${
                        pathname === t.to ? "border-space/40 text-space bg-space/10" : "border-surface-3 text-text-secondary active:bg-surface-2"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}

          <div className="mt-2 pt-2 border-t border-surface-3 flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="flex-1 flex items-center gap-3 h-12 px-3 rounded-xl text-[15px] text-text-secondary active:bg-surface-2"
            >
              {theme === "dark" ? <Sun className="w-5 h-5 text-text-muted" aria-hidden /> : <Moon className="w-5 h-5 text-text-muted" aria-hidden />}
              {theme === "dark" ? "Mode clair" : "Mode sombre"}
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-2 h-12 px-3 rounded-xl text-[15px] text-rose-400 active:bg-rose-500/10"
            >
              <LogOut className="w-5 h-5" aria-hidden />
              Déconnexion
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
