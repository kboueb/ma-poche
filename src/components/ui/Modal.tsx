import { type ReactNode, useEffect, useRef, useCallback, useState, type PointerEvent as ReactPointerEvent } from "react";
import { motion, AnimatePresence, useDragControls, useMotionValue, useTransform, useReducedMotion, type PanInfo } from "framer-motion";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
}

const sizes = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl" };

/** Feuille : léger rebond, car elle part ou revient avec l'élan du doigt (cf. DESIGN.md). */
const SHEET_SPRING = { type: "spring", bounce: 0.15, duration: 0.35 } as const;
/** Dialogue desktop : amorti critique, pas de rebond. */
const DIALOG_SPRING = { type: "spring", bounce: 0, duration: 0.3 } as const;

/** Où le geste finirait sa course (décélération exponentielle, comme le défilement iOS). */
function project(velocity: number, rate = 0.99) {
  return ((velocity / 1000) * rate) / (1 - rate);
}

function useIsSheet() {
  const query = "(max-width: 639px)";
  const [sheet, setSheet] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setSheet(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return sheet;
}

export function Modal({ isOpen, onClose, title, children, size = "md" }: ModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const sheet = useIsSheet();
  const reduceMotion = useReducedMotion();
  const dragControls = useDragControls();
  const y = useMotionValue(0);
  // Le voile s'éclaircit à mesure qu'on tire la feuille vers le bas
  const scrimOpacity = useTransform(y, [0, 480], [1, 0.25]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") onClose();
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  const startDrag = (e: ReactPointerEvent) => {
    if (!sheet || reduceMotion) return;
    if ((e.target as HTMLElement).closest("button")) return;
    dragControls.start(e);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const height = contentRef.current?.offsetHeight ?? 600;
    // On décide sur la position projetée par l'élan, pas sur la position au relâché
    const projected = info.offset.y + project(info.velocity.y);
    if (projected > height * 0.4 || info.velocity.y > 800) onClose();
  };

  const motionProps = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.15 } }
    : sheet
      ? { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" }, transition: SHEET_SPRING }
      : {
          initial: { opacity: 0, scale: 0.96, y: 8 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.97, y: 4 },
          transition: DIALOG_SPRING,
        };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0"
            onClick={onClose}
          >
            <motion.div style={{ opacity: scrimOpacity }} className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />
          </motion.div>
          <motion.div
            ref={contentRef}
            {...motionProps}
            style={{ y }}
            drag={sheet && !reduceMotion ? "y" : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            // Résistance progressive vers le haut (élastique), libre vers le bas
            dragElastic={{ top: 0.06, bottom: 1 }}
            dragTransition={{ bounceStiffness: 500, bounceDamping: 40 }}
            onDragEnd={onDragEnd}
            className={`relative z-10 w-full ${sizes[size]} bg-surface-1 border border-surface-4 rounded-t-[20px] sm:rounded-[20px] shadow-[0_-8px_40px_-12px_rgb(0_0_0/0.35)] sm:shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)] max-h-[90vh] overflow-hidden flex flex-col pb-[env(safe-area-inset-bottom)] sm:pb-0`}
          >
            {/* Poignée : on attrape la feuille ici (ou par l'en-tête) pour la descendre */}
            <div onPointerDown={startDrag} className="sm:hidden touch-none cursor-grab active:cursor-grabbing pt-2 pb-1 flex justify-center">
              <span aria-hidden className="w-9 h-1 rounded-full bg-surface-5" />
            </div>
            {title && (
              <div
                onPointerDown={startDrag}
                className="flex items-center justify-between px-5 pt-2 pb-4 sm:p-5 border-b border-surface-3 touch-none sm:touch-auto"
              >
                <h2 className="text-lg font-bold">{title}</h2>
                <button
                  onClick={onClose}
                  aria-label="Fermer"
                  className="press w-9 h-9 -mr-1.5 flex items-center justify-center rounded-full bg-surface-2 text-text-muted [@media(hover:hover)]:hover:bg-surface-3 [@media(hover:hover)]:hover:text-text-primary"
                >
                  <X className="w-[18px] h-[18px]" />
                </button>
              </div>
            )}
            <div className="flex-1 overflow-y-auto overscroll-contain p-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
