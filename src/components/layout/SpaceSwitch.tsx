import { useId } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useSpaceStore } from "@/stores/useSpaceStore";
import { useOverdueCount } from "@/hooks/useOverdueCount";
import { SPACES, type Space } from "@/lib/navigation";

/** Pastille de chaque espace : couleurs du logo (pièce émeraude, « ma » ambre). */
const DOT: Record<Space, string> = {
  perso: "bg-brand-600 dark:bg-brand-500",
  pro: "bg-amber-600 dark:bg-amber-500",
};

/**
 * Bascule Perso / Pro. Ramène à la dernière page visitée dans l'espace choisi.
 * Le côté Pro affiche les échéances en retard, même quand on est dans Perso.
 */
export function SpaceSwitch({ size = "md", onSwitch }: { size?: "sm" | "md"; onSwitch?: () => void }) {
  const navigate = useNavigate();
  const { space, lastPath } = useSpaceStore();
  const overdue = useOverdueCount();
  const layoutId = useId();
  const reduceMotion = useReducedMotion();

  return (
    <div
      role="group"
      aria-label="Espace"
      className={`grid grid-cols-2 gap-1 p-1 rounded-xl bg-surface-2 border border-surface-3 ${size === "sm" ? "w-[168px]" : "w-full"}`}
    >
      {(Object.keys(SPACES) as Space[]).map((s) => {
        const active = s === space;
        const late = s === "pro" && overdue > 0;
        return (
          <button
            key={s}
            type="button"
            aria-pressed={active}
            onClick={() => {
              if (!active) navigate(lastPath[s] ?? SPACES[s].home);
              onSwitch?.();
            }}
            className={`press relative flex items-center justify-center gap-2 rounded-lg font-semibold touch-manipulation ${
              size === "sm" ? "h-8 text-[13px]" : "h-9 text-sm"
            } ${active ? "text-text-primary" : "text-text-muted hover:text-text-secondary"}`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-lg bg-surface-1 dark:bg-surface-4 shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
                // Amorti critique (pas de rebond) : le geste n'a pas d'élan
                transition={reduceMotion ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.35 }}
              />
            )}
            <span className="relative flex items-center gap-2">
              <span aria-hidden className={`w-2 h-2 rounded-full transition-opacity ${DOT[s]} ${active ? "" : "opacity-40"}`} />
              {SPACES[s].label}
              {late && (
                <span
                  className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[11px] leading-[18px] font-semibold font-num text-center"
                  aria-label={`${overdue} échéance${overdue > 1 ? "s" : ""} en retard`}
                >
                  {overdue}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
