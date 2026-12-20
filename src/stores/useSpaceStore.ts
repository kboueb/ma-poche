import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SPACES, spaceForPath, type Space } from "@/lib/navigation";

interface SpaceState {
  space: Space;
  /** Dernière page visitée dans chaque espace, pour y revenir en basculant. */
  lastPath: Record<Space, string>;
  /** À appeler à chaque changement de route. */
  track: (path: string) => void;
}

export const useSpaceStore = create<SpaceState>()(
  persist(
    (set) => ({
      space: "perso",
      lastPath: { perso: SPACES.perso.home, pro: SPACES.pro.home },
      track: (path) => {
        const space = spaceForPath(path);
        // Pages communes (réglages) : on reste dans l'espace courant.
        if (!space) return;
        set((s) => ({ space, lastPath: { ...s.lastPath, [space]: path } }));
      },
    }),
    { name: "mapoche-space" },
  ),
);
