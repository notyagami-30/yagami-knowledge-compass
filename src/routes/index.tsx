import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, CornerDownLeft, FileText, Flame, LayoutGrid, Plus, Target, Trophy, Zap } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Panel } from "@/components/panel";
import { Emblem } from "@/components/emblem";
import { DOCS, folderName } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Command Center — Yagami's Domain" },
      { name: "description", content: "Your day at a glance: tasks, schedule, quick capture, learning, goals and activity in one command center." },
      { property: "og:title", content: "Command Center — Yagami's Domain" },
      { property: "og:description", content: "Your day at a glance: tasks, schedule, quick capture, learning, goals and activity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CommandCenter,
});

const WIDGETS = [
  { id: "core", name: "Domain Core" },
  { id: "schedule", name: "Upcoming schedule" },
  { id: "tasks", name: "Today's tasks" },
  { id: "activity", name: "Activity overview" },
  { id: "learning", name: "Learning progress" },
  { id: "docs", name: "Recent notes & documents" },
  { id: "goals", name: "Goals & achievements" },
] as const;
type WidgetId = (typeof WIDGETS)[number]["id"];

const INITIAL_TASKS = [
  { id: 1, title: "Write 800 words of “Memory Palace”", tag: "Craft", time: "09:00", done: true },
  { id: 2, title: "Review 40 kanji cards", tag: "Language", time: "11:30", done: true },
  { id: 3, title: "Finish ownership chapter exercises", tag: "Engineering", time: "14:00", done: false },
  { id: 4, title: "Strength session — Block B, day 3", tag: "Body", time: "18:00", done: false },
  { id: 5, title: "Clear the capture inbox", tag: "System", time: "21:00", done: false },
];
const SCHEDULE = [
  { time: "14:00", end: "15:30", title: "Deep work — Rust", kind: "Focus", now: true },
  { time: "16:00", end: "16:30", title: "Japanese shadowing", kind: "Learning" },
  { time: "18:00", end: "19:15", title: "Strength — Block B", kind: "Body" },
  { time: "21:00", end: "21:20", title: "Evening review", kind: "System" },
];
const LEARNING = [
  { name: "Japanese — N2 track", pct: 64, meta: "412 / 640 patterns" },
  { name: "Rust — The Book", pct: 48, meta: "Chapter 10 of 21" },
  { name: "Systems Design", pct: 81, meta: "13 / 16 modules" },
];
const GOALS = [
  { name: "Publish 12 essays", pct: 75, meta: "9 of 12" },
  { name: "Read 30 books", pct: 90, meta: "27 of 30" },
  { name: "Pass JLPT N2", pct: 64, meta: "July sitting" },
];
const WEEK = [3.2, 4.1, 2.4, 4.6, 3.8, 1.9, 1.2];
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const heat = (i: number) => ((i * 37 + (i % 7) * 13 + 5) % 11) % 5;

function Ring({ r, pct, color, delay }: { r: number; pct: number; color: string; delay: number }) {
  const c = 2 * Math.PI * r;
  return (
    <>
      <circle cx="120" cy="120" r={r} fill="none" stroke="var(--line)" strokeWidth="5" />
      <circle
        cx="120" cy="120" r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} transform="rotate(-90 120 120)"
        style={{ transition: "stroke-dashoffset .9s cubic-bezier(.2,.7,.2,1)", transitionDelay: `${delay}ms`, filter: `drop-shadow(0 0 calc(var(--glow) * 8px) ${color})` }}
      />
    </>
  );
}

function CommandCenter() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [captures, setCaptures] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [hidden, setHidden] = useState<WidgetId[]>([]);
  const [greeting, setGreeting] = useState("Welcome back");
  const [today, setToday] = useState("");

  useEffect(() => {
    const d = new Date();
    const h = d.getHours();
    setGreeting(h < 5 ? "Still awake" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
    setToday(d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
  }, []);

  const done = tasks.filter((t) => t.done).length;
  const taskPct = Math.round((done / tasks.length) * 100);
  const focusPct = 76;
  const learnPct = 64;
  const sync = Math.round((taskPct + focusPct + learnPct) / 3);
  const show = (id: WidgetId) => !hidden.includes(id);
  const recent = useMemo(() => [...DOCS].sort((a, b) => a.order - b.order).slice(0, 5), []);

  const capture = (e: FormEvent) => {
    e.preventDefault();
    const v = draft.trim();
    if (!v) return;
    setCaptures((c) => [v, ...c]);
    setDraft("");
    toast("Captured to inbox", { description: v });
  };

  return (
    <AppShell kicker="01 · Central control" title="Command Center">
      <div className="grid gap-(--gap) md:grid-cols-2 xl:grid-cols-12">
        {/* Welcome + Quick Capture */}
        <section className="rise flex flex-col justify-between gap-6 py-2 md:col-span-2 xl:col-span-4">
          <div>
            <p className="label">{today || "Today"}</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
              {greeting},<br />
              <span className="text-gradient">Yagami.</span>
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {tasks.length - done} priorities remain, a deep work block starts at 14:00, and your writing streak stands at 31 days.
            </p>
          </div>

          <div>
            <form onSubmit={capture} className="panel hud flex items-center gap-2 p-2 pl-4 focus-within:border-brand/60">
              <Zap className="size-4 shrink-0 text-brand-2-ink" strokeWidth={1.6} />
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-label="Quick capture"
                placeholder="Quick capture — a thought, task or link"
                className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
              />
              <button type="submit" aria-label="Capture" className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-transform hover:scale-105 active:scale-95">
                <CornerDownLeft className="size-4" />
              </button>
            </form>
            {captures.length > 0 && (
              <ul className="mt-2 space-y-1" aria-label="Captured items">
                {captures.slice(0, 3).map((c, i) => (
                  <li key={i} className="flex items-center gap-2 px-1 text-xs text-muted-foreground">
                    <span className="size-1 rounded-full bg-brand-2" /> <span className="truncate">{c}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3 flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <button type="button" className="chip h-8 px-3 text-xs hover:text-foreground">
                    <LayoutGrid className="size-3.5" /> Customize widgets
                  </button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-72">
                  <p className="label mb-3">Dashboard widgets</p>
                  <ul className="space-y-2.5">
                    {WIDGETS.map((w) => (
                      <li key={w.id} className="flex items-center justify-between gap-3 text-sm">
                        <label htmlFor={`w-${w.id}`}>{w.name}</label>
                        <Switch id={`w-${w.id}`} checked={show(w.id)} onCheckedChange={(on) => setHidden((h) => (on ? h.filter((x) => x !== w.id) : [...h, w.id]))} />
                      </li>
                    ))}
                  </ul>
                </PopoverContent>
              </Popover>
              <Link to="/editor" className="chip h-8 px-3 text-xs hover:text-foreground"><Plus className="size-3.5" /> New document</Link>
            </div>
          </div>
        </section>

        {/* Domain Core: productivity overview */}
        {show("core") && (
          <Panel hud index={1} className="xl:col-span-4" label="Productivity overview" title="Domain Core">
            <div className="flex flex-col items-center">
              <div className="relative size-[230px]">
                <svg viewBox="0 0 240 240" className="size-full" role="img" aria-label={`Domain sync ${sync} percent`}>
                  <circle className="orbit" cx="120" cy="120" r="116" fill="none" stroke="var(--brand-2)" strokeOpacity=".45" strokeWidth="1" strokeDasharray="2 10" />
                  <Ring r={104} pct={focusPct} color="var(--brand)" delay={0} />
                  <Ring r={92} pct={taskPct} color="var(--brand-3)" delay={120} />
                  <Ring r={80} pct={learnPct} color="var(--brand-2)" delay={240} />
                </svg>
                <div className="absolute inset-0 grid place-items-center">
                  <div className="flex flex-col items-center">
                    <Emblem size={76} />
                    <span className="-mt-1 font-mono text-xl font-medium tabular-nums">{sync}%</span>
                    <span className="label text-[0.5rem]">Sync</span>
                  </div>
                </div>
              </div>
              <dl className="mt-4 grid w-full grid-cols-3 divide-x divide-line text-center">
                {[
                  { k: "Focus", v: "3h 48m", c: "bg-brand" },
                  { k: "Tasks", v: `${done} / ${tasks.length}`, c: "bg-brand-3" },
                  { k: "Learning", v: "52 min", c: "bg-brand-2" },
                ].map((s) => (
                  <div key={s.k} className="px-2">
                    <dt className="label flex items-center justify-center gap-1.5"><span className={cn("size-1.5 rounded-full", s.c)} />{s.k}</dt>
                    <dd className="mt-1 font-mono text-sm tabular-nums">{s.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Panel>
        )}

        {/* Schedule */}
        {show("schedule") && (
          <Panel index={2} className="xl:col-span-4" label="Upcoming" title="Today's trajectory">
            <ol className="relative space-y-1 before:absolute before:bottom-3 before:left-[4.05rem] before:top-3 before:w-px before:bg-line">
              {SCHEDULE.map((s) => (
                <li key={s.time} className={cn("relative flex items-start gap-4 rounded-lg p-2.5", s.now && "bg-surface-2")}>
                  <span className="w-11 shrink-0 pt-0.5 text-right font-mono text-xs tabular-nums text-muted-foreground">{s.time}</span>
                  <span className={cn("relative z-10 mt-1.5 size-2 shrink-0 rounded-full border border-brand-2 bg-background", s.now && "pulse-dot bg-brand-2 shadow-[0_0_10px_var(--brand-2)]")} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{s.title}</span>
                    <span className="block text-xs text-muted-foreground">{s.kind} · until {s.end}</span>
                  </span>
                  {s.now && <span className="chip border-brand-2/40 text-brand-2-ink">Next</span>}
                </li>
              ))}
            </ol>
          </Panel>
        )}

        {/* Tasks */}
        {show("tasks") && (
          <Panel index={3} className="xl:col-span-4" label={`${done} of ${tasks.length} complete`} title="Today's tasks">
            <ul className="space-y-1">
              {tasks.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={t.done}
                    onClick={() => setTasks((ts) => ts.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                    className="group flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-surface-2"
                  >
                    <span className={cn("grid size-5 shrink-0 place-items-center rounded-md border border-input transition-all", t.done && "border-transparent bg-brand-gradient text-primary-foreground")}>
                      {t.done && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                    <span className={cn("min-w-0 flex-1 truncate text-sm", t.done && "text-muted-foreground line-through")}>{t.title}</span>
                    <span className="hidden font-mono text-[0.625rem] text-muted-foreground sm:block">{t.time}</span>
                    <span className="chip">{t.tag}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {/* Activity */}
        {show("activity") && (
          <Panel index={4} className="xl:col-span-5" label="Last 18 weeks" title="Activity overview" action={<span className="chip"><Flame className="size-3 text-warning" /> 31-day streak</span>}>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
              <div className="grid flex-1 grid-flow-col grid-rows-7 gap-[3px]" aria-label="Activity heatmap">
                {Array.from({ length: 126 }, (_, i) => (
                  <span
                    key={i}
                    className="aspect-square rounded-[3px]"
                    style={{ background: heat(i) === 0 ? "var(--surface-2)" : `color-mix(in oklab, var(--brand) ${heat(i) * 24}%, ${heat(i) > 3 ? "var(--brand-2)" : "transparent"})` }}
                  />
                ))}
              </div>
              <div className="shrink-0 sm:w-40">
                <p className="label">Focus hours · this week</p>
                <div className="mt-2 flex h-20 items-end gap-1.5">
                  {WEEK.map((h, i) => (
                    <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                      <span className={cn("min-h-0 w-full rounded-t-sm", i === 3 ? "bg-brand-gradient" : "bg-brand/35")} style={{ height: `${(h / 5) * 3.5}rem` }} title={`${h}h`} />
                      <span className="font-mono text-[0.5625rem] text-muted-foreground">{DAYS[i]}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-2 font-mono text-sm tabular-nums">21.2h <span className="text-xs text-success">+12%</span></p>
              </div>
            </div>
          </Panel>
        )}

        {/* Learning */}
        {show("learning") && (
          <Panel index={5} className="xl:col-span-3" label="Tracks" title="Learning progress">
            <ul className="space-y-4">
              {LEARNING.map((l) => (
                <li key={l.name}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-medium">{l.name}</span>
                    <span className="font-mono text-xs tabular-nums text-brand-2-ink">{l.pct}%</span>
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${l.pct}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{l.meta}</p>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {/* Recent docs */}
        {show("docs") && (
          <Panel index={6} className="xl:col-span-7" label="Knowledge" title="Recent notes & documents" action={<Link to="/knowledge" className="chip hover:text-foreground">Open hub <ArrowUpRight className="size-3" /></Link>}>
            <ul className="divide-y divide-line">
              {recent.map((d) => (
                <li key={d.id}>
                  <Link to="/editor" className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5 transition-colors hover:text-brand-2-ink">
                    <FileText className="size-4 text-brand-ink" strokeWidth={1.6} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{d.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">{folderName(d.folder)} · {d.words.toLocaleString("en-GB")} words</span>
                    </span>
                    <span className="font-mono text-[0.625rem] text-muted-foreground">{d.updated}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {/* Goals */}
        {show("goals") && (
          <Panel index={7} className="xl:col-span-5" label="2026 → 2027" title="Goals & achievements">
            <ul className="space-y-3">
              {GOALS.map((g) => (
                <li key={g.name} className="flex items-center gap-3">
                  <Target className="size-4 shrink-0 text-brand-ink" strokeWidth={1.6} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2 text-sm"><span className="truncate font-medium">{g.name}</span><span className="font-mono text-xs text-muted-foreground">{g.meta}</span></span>
                    <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-brand-gradient" style={{ width: `${g.pct}%` }} /></span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="hairline my-4" />
            <div className="flex flex-wrap gap-2">
              {["30-day writing streak", "100 deep work hours", "500 notes linked"].map((a) => (
                <span key={a} className="chip h-7 border-brand/30 text-foreground"><Trophy className="size-3 text-warning" /> {a}</span>
              ))}
            </div>
          </Panel>
        )}
      </div>
    </AppShell>
  );
}
