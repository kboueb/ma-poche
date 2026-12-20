import { type ButtonHTMLAttributes, forwardRef } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
}

// Doux et tactile : la réponse arrive à l'appui (pas au relâché), le survol n'existe qu'à la souris.
const base = "inline-flex items-center justify-center gap-2 font-medium rounded-xl select-none touch-manipulation transition-[transform,background-color,box-shadow,border-color] duration-150 ease-out active:duration-75 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 outline-none focus-visible:ring-4 focus-visible:ring-space-fill/25";

const variants: Record<Variant, string> = {
  // Reflet en haut (la lumière accroche la matière) + ombre décalée douce ; s'aplatit à l'appui.
  primary:
    "bg-brand-600 dark:bg-brand-500 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_6px_14px_-6px_rgb(5_150_105/0.55)] [@media(hover:hover)]:hover:bg-brand-700 dark:[@media(hover:hover)]:hover:bg-brand-600 active:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_2px_6px_-3px_rgb(5_150_105/0.5)]",
  secondary:
    "bg-surface-1 text-text-primary border border-surface-4 shadow-[0_1px_2px_rgb(0_0_0/0.05)] dark:bg-surface-2 [@media(hover:hover)]:hover:bg-surface-2 dark:[@media(hover:hover)]:hover:bg-surface-3 active:bg-surface-3 active:shadow-none",
  ghost: "bg-transparent text-text-secondary [@media(hover:hover)]:hover:bg-surface-2 [@media(hover:hover)]:hover:text-text-primary active:bg-surface-3",
  danger: "bg-rose-500/10 text-rose-400 border border-rose-500/20 [@media(hover:hover)]:hover:bg-rose-500/20 active:bg-rose-500/25",
};

const sizes: Record<Size, string> = {
  sm: "text-xs px-3 py-1.5",
  md: "text-sm px-4 py-2.5",
  lg: "text-sm px-6 py-3",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, icon, children, className, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={twMerge(clsx(base, variants[variant], sizes[size], className))}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
      {children}
    </button>
  )
);
Button.displayName = "Button";
