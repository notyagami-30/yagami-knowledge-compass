import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Bell, ChevronsLeft, ChevronsRight, FileText, Library, Orbit, PenLine, Pin, Search, SlidersHorizontal, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/lib/theme";
import { DOCS } from "@/lib/data";
import { Emblem, Wordmark } from "@/components/emblem";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@/components/ui/command";

const NAV = [
  { to: "/", label: "Command Center", short: "Command", icon: Orbit },
  { to: "/knowledge", label: "Knowledge Hub", short: "Knowledge", icon: Library },
  { to: "/editor", label: "Document Editor", short: "Editor", icon: PenLine },
  { to: "/studio", label: "Customization Studio", short: "Studio", icon: SlidersHorizontal },
] as const;

const INITIAL_NOTIFS = [
  { id: 1, title: "Review due: Spaced Repetition Protocol v3", time: "Now", unread: true },
  { id: 2, title: "Deep work block starts in 25 minutes", time: "13:35", unread: true },
  { id: 3, title: "3 notes have no backlinks yet", time: "09:10", unread: true },
  { id: 4, title: "Goal reached: 30-day writing streak", time: "Yesterday", unread: false },
];

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000 * 15);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="hidden items-center gap-3 md:flex" aria-label="Date and time">
      <span className="label">{now ? now.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" }) : "— — —"}</span>
      <span className="font-mono text-sm tabular-nums text-foreground">{now ? now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "--:--"}</span>
    </div>
  );
}

export function AppShell({ kicker, title, children, flush = false }: { kicker: string; title: string; children: ReactNode; flush?: boolean }) {
  const { theme, set } = useTheme();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notifs, setNotifs] = useState(INITIAL_NOTIFS);
  const rail = theme.sidebar === "rail";
  const unread = notifs.filter((n) => n.unread).length;

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  const go = (to: (typeof NAV)[number]["to"]) => {
    setPaletteOpen(false);
    void navigate({ to });
  };

  return (
    <div className="print-root relative flex h-dvh overflow-hidden bg-background text-foreground">
      <div className="atmosphere" aria-hidden />

      {/* Sidebar */}
      <aside
        className={cn(
          "no-print relative z-10 hidden shrink-0 flex-col border-line bg-surface backdrop-blur-xl transition-[width] duration-300 lg:flex",
          rail ? "w-[76px]" : "w-[264px]",
          theme.sidebarFloating ? "m-3 rounded-2xl border" : "border-r",
        )}
      >
        <Link to="/" className={cn("flex items-center gap-3 px-4 pb-5 pt-5", rail && "justify-center px-0")} aria-label="Yagami's Domain home">
          <Emblem size={34} framed />
          {!rail && <Wordmark />}
        </Link>
        <div className="hairline mx-4" />

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main">
          {!rail && <p className="label px-2 pb-2">Domains</p>}
          <ul className="space-y-1">
            {NAV.map((n, i) => {
              const active = path === n.to;
              return (
                <li key={n.to}>
                  <Link
                    to={n.to}
                    title={n.label}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex h-11 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground",
                      rail && "justify-center px-0",
                      active && "bg-surface-2 text-foreground",
                    )}
                  >
                    {active && <span aria-hidden className="absolute -left-3 top-2 bottom-2 w-[3px] rounded-r-full bg-brand-gradient shadow-[0_0_12px_var(--brand)]" />}
                    <n.icon className={cn("size-[18px] shrink-0", active && "text-brand-2-ink")} strokeWidth={1.6} />
                    {!rail && (
                      <>
                        <span className="flex-1 truncate font-medium">{n.label}</span>
                        <span className="font-mono text-[0.625rem] text-muted-foreground/70">0{i + 1}</span>
                      </>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {!rail && (
            <>
              <p className="label px-2 pb-2 pt-6">Pinned</p>
              <ul className="space-y-0.5">
                {DOCS.filter((d) => d.favourite).slice(0, 4).map((d) => (
                  <li key={d.id}>
                    <Link to="/editor" className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-[0.8125rem] text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground">
                      <Pin className="size-3.5 shrink-0 text-brand-ink" strokeWidth={1.6} />
                      <span className="truncate">{d.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>

        <div className="space-y-3 p-3">
          {!rail && (
            <div className="rounded-xl border border-line bg-surface-2 p-3">
              <div className="flex items-baseline justify-between">
                <span className="label">Rank 27 · Architect</span>
                <span className="font-mono text-[0.625rem] text-brand-2-ink">7,420 / 9,000</span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[82%] rounded-full bg-brand-gradient" />
              </div>
            </div>
          )}
          <div className={cn("flex items-center gap-2.5", rail && "flex-col")}>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-gradient font-display text-sm font-semibold text-primary-foreground">Y</span>
            {!rail && (
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-sm font-semibold">Yagami</span>
                <span className="block truncate text-xs text-muted-foreground">Sovereign of this domain</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => set({ sidebar: rail ? "expanded" : "rail" })}
              aria-label={rail ? "Expand sidebar" : "Collapse sidebar"}
              className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              {rail ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Workspace */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="no-print flex h-16 shrink-0 items-center gap-3 border-b border-line px-4 sm:px-6">
          <span className="lg:hidden"><Emblem size={30} /></span>
          <div className="min-w-0">
            <p className="label hidden sm:block">{kicker}</p>
            <h1 className="truncate font-display text-lg font-semibold tracking-wide">{title}</h1>
          </div>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="ml-auto flex h-10 w-10 items-center gap-3 rounded-lg border border-line bg-surface-2 px-3 text-sm text-muted-foreground transition-colors hover:border-brand/50 hover:text-foreground sm:w-72 xl:w-96"
            aria-label="Universal search"
          >
            <Search className="size-4 shrink-0" strokeWidth={1.6} />
            <span className="hidden flex-1 truncate text-left sm:block">Search the domain…</span>
            <kbd className="hidden rounded border border-line px-1.5 font-mono text-[0.625rem] sm:block">Ctrl K</kbd>
          </button>

          <Clock />

          <button
            type="button"
            onClick={() => set({ mode: theme.mode === "light" ? "dark" : "light" })}
            aria-label="Toggle light and dark"
            className="hidden size-10 place-items-center rounded-lg border border-line bg-surface-2 text-muted-foreground transition-colors hover:text-foreground sm:grid"
          >
            {theme.mode === "light" ? <Moon className="size-4" strokeWidth={1.6} /> : <Sun className="size-4" strokeWidth={1.6} />}
          </button>

          <Popover>
            <PopoverTrigger asChild>
              <button type="button" aria-label={`Notifications, ${unread} unread`} className="relative grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 text-muted-foreground transition-colors hover:text-foreground">
                <Bell className="size-4" strokeWidth={1.6} />
                {unread > 0 && <span className="pulse-dot absolute right-2 top-2 size-2 rounded-full bg-brand-2 shadow-[0_0_8px_var(--brand-2)]" />}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="font-display text-sm font-semibold tracking-wide">Signals</span>
                <button type="button" className="text-xs text-brand-2-ink hover:underline" onClick={() => setNotifs((n) => n.map((x) => ({ ...x, unread: false })))}>
                  Mark all read
                </button>
              </div>
              <ul className="border-t border-line">
                {notifs.map((n) => (
                  <li key={n.id} className="flex gap-3 border-b border-line px-4 py-3 last:border-0">
                    <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", n.unread ? "bg-brand-2" : "bg-muted-foreground/30")} />
                    <span className="min-w-0 flex-1 text-sm leading-snug">{n.title}</span>
                    <span className="font-mono text-[0.625rem] text-muted-foreground">{n.time}</span>
                  </li>
                ))}
              </ul>
            </PopoverContent>
          </Popover>
        </header>

        <main className={cn("min-h-0 flex-1 overflow-y-auto pb-20 lg:pb-0", !flush && "p-4 sm:p-6")}>
          <div className={cn(flush ? "h-full" : theme.width === "contained" ? "mx-auto max-w-[1280px]" : "mx-auto max-w-[1760px]")}>{children}</div>
        </main>

        {/* Android / small screens: bottom navigation */}
        <nav className="no-print fixed inset-x-3 bottom-3 z-30 grid grid-cols-4 rounded-2xl border border-line bg-popover/90 p-1 backdrop-blur-xl lg:hidden" aria-label="Main mobile">
          {NAV.map((n) => {
            const active = path === n.to;
            return (
              <Link key={n.to} to={n.to} className={cn("flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[0.625rem] text-muted-foreground", active && "bg-surface-2 text-foreground")}>
                <n.icon className={cn("size-[18px]", active && "text-brand-2-ink")} strokeWidth={1.6} />
                {n.short}
              </Link>
            );
          })}
        </nav>
      </div>

      <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <CommandInput placeholder="Search notes, documents, commands…" />
        <CommandList>
          <CommandEmpty>Nothing in the domain matches that.</CommandEmpty>
          <CommandGroup heading="Go to">
            {NAV.map((n, i) => (
              <CommandItem key={n.to} onSelect={() => go(n.to)}>
                <n.icon strokeWidth={1.6} />
                {n.label}
                <CommandShortcut>0{i + 1}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Documents">
            {DOCS.slice(0, 8).map((d) => (
              <CommandItem key={d.id} value={`${d.title} ${d.tags.join(" ")}`} onSelect={() => go("/knowledge")}>
                <FileText strokeWidth={1.6} />
                {d.title}
                <CommandShortcut>{d.kind}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}
