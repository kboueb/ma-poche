import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, Sun, Moon, Search } from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useThemeStore } from "@/stores/useThemeStore";
import { useUIStore } from "@/stores/useUIStore";
import { useSpaceStore } from "@/stores/useSpaceStore";
import { isMacDesktop } from "@/lib/tauri";
import { SPACES, SYSTEM_ENTRY, entryForPath, type Space } from "@/lib/navigation";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Logo } from "@/components/ui/Logo";

/** Bascule Perso / Pro : retourne à la dernière page visitée dans l'espace choisi. */
export function SpaceSwitch({ onSwitch }: { onSwitch?: () => void }) {
  const navigate = useNavigate();
  const { space, lastPath } = useSpaceStore();
  return (
    <SegmentedControl<Space>
      value={space}
      onChange={(s) => {
        if (s !== space) navigate(lastPath[s] ?? SPACES[s].home);
        onSwitch?.();
      }}
      options={[
        { value: "perso", label: SPACES.perso.label },
        { value: "pro", label: SPACES.pro.label },
      ]}
    />
  );
}

export function Sidebar() {
  const logout = useAuthStore((s) => s.logout);
  const { theme, toggle: toggleTheme } = useThemeStore();
  const setPaletteOpen = useUIStore((s) => s.setPaletteOpen);
  const space = useSpaceStore((s) => s.space);
  const { pathname } = useLocation();
  const activeEntry = entryForPath(pathname);
  const isMac = typeof navigator !== "undefined" && navigator.platform.toUpperCase().includes("MAC");
  // En app desktop macOS, la titlebar est en overlay : espace pour les traffic lights + zone de drag
  const macOverlay = isMacDesktop();

  const itemClass = (active: boolean) =>
    `relative flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
      active
        ? "bg-brand-500/10 text-brand-400"
        : "text-text-secondary hover:text-text-primary hover:bg-surface-2"
    }`;

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen bg-surface-1 border-r border-surface-3 fixed left-0 top-0 z-40">
      {/* Logo — draggable en mode desktop macOS */}
      <div
        className={`p-6 pb-2 ${macOverlay ? "pt-10 pl-20" : ""}`}
        {...(macOverlay ? { "data-tauri-drag-region": true } : {})}
      >
        <Logo size="sm" className="!items-start" />
      </div>

      <div className="px-3 mt-4 space-y-2">
        <SpaceSwitch />
        <button
          onClick={() => setPaletteOpen(true)}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-text-muted bg-surface-2 hover:bg-surface-3 hover:text-text-secondary transition-colors border border-surface-3"
        >
          <Search className="w-[18px] h-[18px]" />
          <span className="flex-1 text-left">Rechercher...</span>
          <kbd className="text-[10px] font-mono text-text-muted bg-surface-3 border border-surface-4 rounded-md px-1.5 py-0.5">
            {isMac ? "⌘K" : "Ctrl+K"}
          </kbd>
        </button>
      </div>

      <nav aria-label={`Espace ${SPACES[space].label}`} className="flex-1 flex flex-col gap-0.5 px-3 py-4 overflow-y-auto">
        {SPACES[space].entries.map((entry) => {
          const Icon = entry.icon;
          return (
            <Link
              key={entry.to}
              to={entry.to}
              aria-current={activeEntry === entry ? "page" : undefined}
              className={`${entry.tourClass ?? ""} ${itemClass(activeEntry === entry)}`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span className="truncate">{entry.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-surface-3 flex items-center gap-1">
        <Link
          to={SYSTEM_ENTRY.to}
          aria-current={activeEntry === SYSTEM_ENTRY ? "page" : undefined}
          className={`${SYSTEM_ENTRY.tourClass} flex-1 ${itemClass(activeEntry === SYSTEM_ENTRY)}`}
        >
          <SYSTEM_ENTRY.icon className="w-[18px] h-[18px]" />
          <span>{SYSTEM_ENTRY.label}</span>
        </Link>
        <button
          onClick={toggleTheme}
          title={theme === "dark" ? "Mode clair" : "Mode sombre"}
          aria-label={theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre"}
          className="p-2.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-surface-2 transition-colors"
        >
          {theme === "dark" ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
        </button>
        <button
          onClick={logout}
          title="Déconnexion"
          aria-label="Déconnexion"
          className="p-2.5 rounded-xl text-text-muted hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-[18px] h-[18px]" />
        </button>
      </div>
    </aside>
  );
}
