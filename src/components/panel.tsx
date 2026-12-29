import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({
  label,
  title,
  action,
  children,
  className,
  bodyClassName,
  hud = false,
  index,
}: {
  label?: string;
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  hud?: boolean;
  index?: number;
}) {
  return (
    <section
      className={cn("panel rise flex min-w-0 flex-col", hud && "hud", className)}
      style={{ "--i": index ?? 0 } as CSSProperties}
    >
      {(label || title || action) && (
        <header className="flex items-start justify-between gap-3 px-(--pad) pt-(--pad)">
          <div className="min-w-0">
            {label && <p className="label">{label}</p>}
            {title && <h2 className="mt-1 truncate font-display text-[1.05rem] font-semibold tracking-wide">{title}</h2>}
          </div>
          {action && <div className="flex shrink-0 items-center gap-1">{action}</div>}
        </header>
      )}
      <div className={cn("min-h-0 flex-1 p-(--pad)", bodyClassName)}>{children}</div>
    </section>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; icon?: ReactNode }[];
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex rounded-lg border border-line bg-surface-2 p-0.5", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          aria-label={o.label}
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex h-7 flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
            value === o.value && "bg-primary text-primary-foreground shadow-sm hover:text-primary-foreground",
          )}
        >
          {o.icon}
          {o.icon ? <span className="sr-only sm:not-sr-only">{o.label}</span> : o.label}
        </button>
      ))}
    </div>
  );
}
