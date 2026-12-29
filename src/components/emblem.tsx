import emblem from "@/assets/emblem.png.asset.json";
import { cn } from "@/lib/utils";

/** The official emblem, never redrawn: only its frame and lighting vary. */
export function Emblem({ size = 40, framed = false, className }: { size?: number; framed?: boolean; className?: string }) {
  const img = (
    <img
      src={emblem.url}
      alt="Yagami's Domain emblem"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={cn("select-none object-contain", !framed && className)}
      draggable={false}
    />
  );
  if (!framed) return img;
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center rounded-lg border border-line bg-void",
        className,
      )}
      style={{ width: size + 14, height: size + 14 }}
    >
      <span
        aria-hidden
        className="absolute inset-0 rounded-lg opacity-70"
        style={{ background: "radial-gradient(60% 60% at 50% 55%, color-mix(in oklab, var(--brand) calc(var(--glow) * 60%), transparent), transparent 75%)" }}
      />
      <span className="relative">{img}</span>
    </span>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex flex-col leading-none", className)}>
      <span className="font-display text-[0.95rem] font-semibold tracking-[0.14em] text-foreground">YAGAMI'S DOMAIN</span>
      <span className="label mt-1.5 text-[0.56rem] tracking-[0.24em] text-brand-2-ink">MY WORLD. MY RULES.</span>
    </span>
  );
}
