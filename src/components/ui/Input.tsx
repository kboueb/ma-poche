import { type InputHTMLAttributes, forwardRef } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  suffix?: React.ReactNode; // right-side slot (e.g. toggle button)
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, suffix, className, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-text-muted">{label}</label>}
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">{icon}</div>}
        <input
          ref={ref}
          className={twMerge(clsx(
            "w-full bg-surface-2 border border-surface-4 rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted outline-none transition-[border-color,box-shadow] duration-150",
            "focus:border-space-fill/70 focus:ring-4 focus:ring-space-fill/15 [@media(hover:hover)]:hover:border-surface-5",
            icon && "pl-10",
            suffix && "pr-10",
            error && "border-rose-500 focus:border-rose-500 focus:ring-rose-500/30",
            className,
          ))}
          {...props}
        />
        {suffix && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">
            {suffix}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-rose-400 font-medium">{error}</p>}
    </div>
  )
);
Input.displayName = "Input";
