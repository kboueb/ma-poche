import { Link, useLocation } from "react-router-dom";
import { LogOut, Sun, Moon, Search } from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useThemeStore } from "@/stores/useThemeStore";
import { useUIStore } from "@/stores/useUIStore";
import { useSpaceStore } from "@/stores/useSpaceStore";
import { useOverdueCount } from "@/hooks/useOverdueCount";
import { isMacDesktop } from "@/lib/tauri";
import { SPACES, SYSTEM_ENTRY, entryForPath, type NavEntry } from "@/lib/navigation";
import { Logo } from "@/components/ui/Logo";
import { SpaceSwitch } from "./SpaceSwitch";

export { SpaceSwitch };

const isMac = typeof navigator !== "undefined" && navigator.platform.toUpperCase().includes("MAC");

/** Pastille de compteur (échéances en retard) à droite d'une entrée. */
function CountBadge({ count, label }: { count: number; label: string }) {
  if (count <= 0) return null;
  return (
    <span
      aria-label={label}
      className="ml-auto min-w-[20px] h-5 px-1.5 rounded-full bg-rose-500/15 text-rose-400 text-[11px] leading-5 font-semibold font-num text-center"
    >
      {count}
    </span>
  );
}

/**
 * Une entrée de navigation. Active, elle prend la couleur de l'espace et
 * déplie ses pages secondaires (Récurrentes, Devis, Temps…) juste dessous.
 */
function NavItem({ entry, pathname, active, badge }: { entry: NavEntry; pathname: string; active: boolean; badge?: number }) {
  const Icon = entry.icon;
  const subTabs = active && entry.tabs && entry.tabs.length > 1 ? entry.tabs : null;
  return (
    <div>
      <Link
        to={entry.to}
        aria-current={active && pathname === entry.to ? "page" : undefined}
        className={`${entry.tourClass ?? ""} group flex items-center gap-3 h-9 px-3 rounded-lg text-sm font-medium transition-colors ${
          active
            ? "bg-space/10 text-space"
            : "text-text-secondary hover:text-text-primary hover:bg-surface-2"
        }`}
      >
        <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? "" : "text-text-muted group-hover:text-text-secondary"}`} aria-hidden />
        <span className="truncate">{entry.label}</span>
        {badge !== undefined && <CountBadge count={badge} label={`${badge} échéance${badge > 1 ? "s" : ""} en retard`} />}
      </Link>
      {subTabs && (
        <div className="ml-[21px] mt-0.5 mb-1 pl-3 border-l border-surface-3 flex flex-col">
          {subTabs.map((t) => {
            const on = t.to === pathname;
            return (
              <Link
                key={t.to}
                to={t.to}
                aria-current={on ? "page" : undefined}
                className={`h-8 flex items-center px-2 rounded-md text-[13px] transition-colors ${
                  on ? "text-text-primary font-semibold" : "text-text-muted hover:text-text-primary"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const logout = useAuthStore((s) => s.logout);
  const { theme, toggle: toggleTheme } = useThemeStore();
  const setPaletteOpen = useUIStore((s) => s.setPaletteOpen);
  const space = useSpaceStore((s) => s.space);
  const overdue = useOverdueCount();
  const { pathname } = useLocation();
  const activeEntry = entryForPath(pathname);
  // En app desktop macOS, la titlebar est en overlay : espace pour les traffic lights + zone de drag
  const macOverlay = isMacDesktop();

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen bg-surface-1 border-r border-surface-3 fixed left-0 top-0 z-40">
      <div
        className={`px-5 pt-6 pb-5 ${macOverlay ? "pt-10 pl-20" : ""}`}
        {...(macOverlay ? { "data-tauri-drag-region": true } : {})}
      >
        <Logo size="sm" className="!items-start" />
      </div>

      <div className="px-3 space-y-2">
        <SpaceSwitch />
        <button
          onClick={() => setPaletteOpen(true)}
          className="w-full flex items-center gap-3 h-9 px-3 rounded-lg text-sm text-text-muted hover:bg-surface-2 hover:text-text-secondary transition-colors"
        >
          <Search className="w-[18px] h-[18px]" aria-hidden />
          <span className="flex-1 text-left">Rechercher</span>
          <kbd className="text-[10px] font-mono text-text-muted bg-surface-2 border border-surface-3 rounded px-1.5 py-0.5">
            {isMac ? "⌘K" : "Ctrl K"}
          </kbd>
        </button>
      </div>

      <nav aria-label={`Espace ${SPACES[space].label}`} className="flex-1 flex flex-col gap-0.5 px-3 pt-4 pb-4 mt-2 border-t border-surface-3 overflow-y-auto">
        {SPACES[space].entries.map((entry) => (
          <NavItem
            key={entry.to}
            entry={entry}
            pathname={pathname}
            active={activeEntry === entry}
            badge={entry.to === "/factures" ? overdue : undefined}
          />
        ))}
      </nav>

      <div className="p-3 border-t border-surface-3 space-y-0.5">
        <NavItem entry={SYSTEM_ENTRY} pathname={pathname} active={activeEntry === SYSTEM_ENTRY} />
        <div className="flex items-center gap-1 pt-1">
          <button
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre"}
            className="flex-1 flex items-center gap-3 h-9 px-3 rounded-lg text-sm text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors"
          >
            {theme === "dark" ? <Sun className="w-[18px] h-[18px]" aria-hidden /> : <Moon className="w-[18px] h-[18px]" aria-hidden />}
            <span>{theme === "dark" ? "Mode clair" : "Mode sombre"}</span>
          </button>
          <button
            onClick={logout}
            title="Déconnexion"
            aria-label="Déconnexion"
            className="w-9 h-9 flex items-center justify-center rounded-lg text-text-muted hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-[18px] h-[18px]" aria-hidden />
          </button>
        </div>
      </div>
    </aside>
  );
}
