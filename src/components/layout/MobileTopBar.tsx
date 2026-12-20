import { Search } from "lucide-react";
import { useUIStore } from "@/stores/useUIStore";
import { LogoMark } from "@/components/ui/Logo";
import { SpaceSwitch } from "./SpaceSwitch";

/**
 * Barre du haut sur mobile : la bascule Perso / Pro reste à portée de pouce,
 * au lieu d'être cachée dans le menu « Plus ».
 */
export function MobileTopBar() {
  const setPaletteOpen = useUIStore((s) => s.setPaletteOpen);
  return (
    <header className="md:hidden flex items-center justify-between gap-3 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-1">
      <LogoMark className="w-7 h-7 shrink-0" />
      <SpaceSwitch size="sm" />
      <button
        onClick={() => setPaletteOpen(true)}
        aria-label="Rechercher"
        className="w-10 h-10 -mr-2 flex items-center justify-center rounded-full text-text-secondary active:bg-surface-2"
      >
        <Search className="w-5 h-5" aria-hidden />
      </button>
    </header>
  );
}
