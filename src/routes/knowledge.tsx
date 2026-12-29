import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownUp, Clock, FileText, Folder, Hash, LayoutGrid, Link2, List, Network, PenLine, Plus, Search, Star, Waypoints } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Segmented } from "@/components/panel";
import { DOCS, FOLDERS, TAGS, folderName, type Doc } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/knowledge")({
  head: () => ({
    meta: [
      { title: "Knowledge Hub — Yagami's Domain" },
      { name: "description", content: "Folders, tags, backlinks and a knowledge graph for a large personal library of notes and documents." },
      { property: "og:title", content: "Knowledge Hub — Yagami's Domain" },
      { property: "og:description", content: "Folders, tags, backlinks and a knowledge graph for your personal library." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: KnowledgeHub,
});

type Scope = "all" | "recent" | "favourites";
type View = "grid" | "list" | "graph";
type Sort = "recent" | "title" | "words";

function KnowledgeHub() {
  const [docs, setDocs] = useState<Doc[]>(DOCS);
  const [scope, setScope] = useState<Scope>("all");
  const [folder, setFolder] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [view, setView] = useState<View>("grid");
  const [sort, setSort] = useState<Sort>("recent");
  const [selectedId, setSelectedId] = useState("d1");
  const [newOpen, setNewOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newFolder, setNewFolder] = useState("systems");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let r = docs.filter(
      (d) =>
        (!folder || d.folder === folder || d.folder.startsWith(folder + "/")) &&
        tags.every((t) => d.tags.includes(t)) &&
        (scope !== "favourites" || d.favourite) &&
        (scope !== "recent" || d.order <= 6) &&
        (!needle || `${d.title} ${d.excerpt} ${d.tags.join(" ")}`.toLowerCase().includes(needle)),
    );
    r = [...r].sort((a, b) => (sort === "title" ? a.title.localeCompare(b.title) : sort === "words" ? b.words - a.words : a.order - b.order));
    return r;
  }, [docs, folder, tags, scope, q, sort]);

  const selected = docs.find((d) => d.id === selectedId) ?? docs[0];
  const backlinks = selected ? docs.filter((d) => d.links.includes(selected.id)) : [];
  const outgoing = selected ? docs.filter((d) => selected.links.includes(d.id)) : [];
  const suggested = selected
    ? docs.filter((d) => d.id !== selected.id && !selected.links.includes(d.id) && d.tags.some((t) => selected.tags.includes(t))).slice(0, 2)
    : [];
  const count = (f: string) => docs.filter((d) => d.folder === f || d.folder.startsWith(f + "/")).length;
  const toggleFav = (id: string) => setDocs((ds) => ds.map((d) => (d.id === id ? { ...d, favourite: !d.favourite } : d)));

  const create = () => {
    const title = newTitle.trim();
    if (!title) return;
    const id = `n${docs.length + 1}`;
    setDocs((ds) => [{ id, title, folder: newFolder, kind: "Note", tags: [], updated: "Just now", order: 0, words: 0, favourite: false, excerpt: "An empty page. Open it in the editor to begin.", links: [] }, ...ds]);
    setSelectedId(id);
    setNewTitle("");
    setNewOpen(false);
    toast("Document created", { description: `${title} · ${folderName(newFolder)}` });
  };

  return (
    <AppShell kicker="02 · Library" title="Knowledge Hub" flush>
      <div className="flex h-full min-h-0">
        {/* Folder navigation */}
        <aside className="hidden w-60 shrink-0 flex-col overflow-y-auto border-r border-line p-4 lg:flex">
          <p className="label pb-2">Library</p>
          <ul className="space-y-0.5">
            {([
              { id: "all", label: "All documents", icon: FileText, n: docs.length },
              { id: "recent", label: "Recent", icon: Clock, n: docs.filter((d) => d.order <= 6).length },
              { id: "favourites", label: "Favourites", icon: Star, n: docs.filter((d) => d.favourite).length },
            ] as const).map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => { setScope(s.id); setFolder(null); }} aria-pressed={scope === s.id && !folder}
                  className={cn("flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground", scope === s.id && !folder && "bg-surface-2 text-foreground")}>
                  <s.icon className="size-4" strokeWidth={1.6} /> <span className="flex-1 text-left">{s.label}</span>
                  <span className="font-mono text-[0.625rem]">{s.n}</span>
                </button>
              </li>
            ))}
          </ul>

          <p className="label pb-2 pt-5">Folders</p>
          <ul className="space-y-0.5">
            {FOLDERS.map((f) => (
              <li key={f.id}>
                <button type="button" onClick={() => { setFolder(folder === f.id ? null : f.id); setScope("all"); }} aria-pressed={folder === f.id}
                  className={cn("flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground", folder === f.id && "bg-surface-2 text-foreground")}
                  style={{ paddingLeft: `${0.625 + f.depth * 1.1}rem` }}>
                  <Folder className={cn("size-4 shrink-0", folder === f.id && "text-brand-2-ink")} strokeWidth={1.6} />
                  <span className="flex-1 truncate text-left">{f.name}</span>
                  <span className="font-mono text-[0.625rem]">{count(f.id)}</span>
                </button>
              </li>
            ))}
          </ul>

          <p className="label pb-2 pt-5">Tags</p>
          <div className="flex flex-wrap gap-1.5">
            {TAGS.map((t) => {
              const on = tags.includes(t);
              return (
                <button key={t} type="button" aria-pressed={on} onClick={() => setTags((ts) => (on ? ts.filter((x) => x !== t) : [...ts, t]))}
                  className={cn("chip transition-colors hover:text-foreground", on && "border-brand bg-brand/20 text-foreground")}>
                  <Hash className="size-3" />{t}
                </button>
              );
            })}
          </div>

          <button type="button" onClick={() => setView("graph")} className="panel hud mt-6 block overflow-hidden p-3 text-left transition-colors hover:border-brand/50">
            <MiniGraph />
            <span className="mt-2 flex items-center gap-2 text-sm font-medium"><Waypoints className="size-4 text-brand-2-ink" strokeWidth={1.6} /> Knowledge Graph</span>
            <span className="text-xs text-muted-foreground">{docs.length} nodes · {docs.reduce((n, d) => n + d.links.length, 0)} links</span>
          </button>
        </aside>

        {/* Library */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
            <div className="relative min-w-40 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.6} />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles, content and tags" aria-label="Search documents" className="h-10 border-line bg-surface-2 pl-9" />
            </div>
            <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
              <SelectTrigger className="h-10 w-40 border-line bg-surface-2" aria-label="Sort documents"><ArrowDownUp className="size-3.5 text-muted-foreground" /><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Last edited</SelectItem>
                <SelectItem value="title">Title A–Z</SelectItem>
                <SelectItem value="words">Longest first</SelectItem>
              </SelectContent>
            </Select>
            <Segmented label="View" value={view} onChange={setView} className="h-10 items-center"
              options={[
                { value: "grid", label: "Grid", icon: <LayoutGrid className="size-3.5" /> },
                { value: "list", label: "List", icon: <List className="size-3.5" /> },
                { value: "graph", label: "Graph", icon: <Network className="size-3.5" /> },
              ]} />
            <Dialog open={newOpen} onOpenChange={setNewOpen}>
              <DialogTrigger asChild>
                <Button className="h-10 glow-brand"><Plus /> New document</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle className="font-display tracking-wide">New document</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <Input autoFocus value={newTitle} onChange={(e) => setNewTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && create()} placeholder="Title" aria-label="Document title" />
                  <Select value={newFolder} onValueChange={setNewFolder}>
                    <SelectTrigger aria-label="Folder"><SelectValue /></SelectTrigger>
                    <SelectContent>{FOLDERS.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <DialogFooter><Button onClick={create} disabled={!newTitle.trim()}>Create</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="flex items-center justify-between gap-3 px-4 pt-3">
            <p className="label">
              {folder ? folderName(folder) : scope === "all" ? "All documents" : scope} · {filtered.length} of {docs.length}
            </p>
            {(tags.length > 0 || folder || q) && (
              <button type="button" className="text-xs text-brand-2-ink hover:underline" onClick={() => { setTags([]); setFolder(null); setQ(""); }}>Clear filters</button>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {filtered.length === 0 ? (
              <div className="grid h-full place-items-center text-center">
                <div><p className="font-display text-lg">Nothing matches those filters.</p><p className="mt-1 text-sm text-muted-foreground">Clear a tag or widen the search.</p></div>
              </div>
            ) : view === "graph" ? (
              <Graph docs={filtered} selectedId={selectedId} onSelect={setSelectedId} />
            ) : view === "grid" ? (
              <ul className="grid gap-(--gap) sm:grid-cols-2 2xl:grid-cols-3">
                {filtered.map((d) => (
                  <li key={d.id}>
                    <article onClick={() => setSelectedId(d.id)} className={cn("panel group flex h-full cursor-pointer flex-col p-4 transition-colors hover:border-brand/40", selectedId === d.id && "hud border-brand/50")}>
                      <div className="flex items-center justify-between">
                        <span className="label">{d.kind}</span>
                        <button type="button" aria-label={d.favourite ? `Remove ${d.title} from favourites` : `Add ${d.title} to favourites`} aria-pressed={d.favourite} onClick={(e) => { e.stopPropagation(); toggleFav(d.id); }} className="grid size-7 place-items-center rounded-md hover:bg-surface-2">
                          <Star className={cn("size-3.5", d.favourite ? "fill-warning text-warning" : "text-muted-foreground")} />
                        </button>
                      </div>
                      <h3 className="mt-1 font-display text-base font-semibold leading-snug">
                        <button type="button" className="text-left" onClick={() => setSelectedId(d.id)}>{d.title}</button>
                      </h3>
                      <p className="mt-2 line-clamp-2 flex-1 text-[0.8125rem] leading-relaxed text-muted-foreground">{d.excerpt}</p>
                      <div className="mt-3 flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
                        <span className="truncate">{folderName(d.folder)}</span>
                        <span className="ml-auto flex shrink-0 items-center gap-1 font-mono"><Link2 className="size-3" />{d.links.length}</span>
                        <span className="shrink-0 font-mono">{d.updated}</span>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="panel divide-y divide-line">
                {filtered.map((d) => (
                  <li key={d.id}>
                    <button type="button" onClick={() => setSelectedId(d.id)} className={cn("grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-2", selectedId === d.id && "bg-surface-2")}>
                      <FileText className="size-4 text-brand-ink" strokeWidth={1.6} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{d.title}</span>
                        <span className="block truncate text-xs text-muted-foreground">{folderName(d.folder)} · {d.tags.map((t) => `#${t}`).join(" ")}</span>
                      </span>
                      <span className="flex items-center gap-3 font-mono text-[0.625rem] text-muted-foreground">
                        {d.favourite && <Star className="size-3 fill-warning text-warning" />}
                        <span className="hidden sm:inline">{d.words.toLocaleString("en-GB")} w</span>
                        {d.updated}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Preview */}
        {selected && (
          <aside className="hidden w-[340px] shrink-0 flex-col overflow-y-auto border-l border-line bg-surface p-5 backdrop-blur-xl xl:flex" aria-label="Document preview">
            <p className="label">{selected.kind} · {folderName(selected.folder)}</p>
            <h2 className="mt-2 font-display text-xl font-semibold leading-tight">{selected.title}</h2>
            <p className="mt-1 font-mono text-[0.6875rem] text-muted-foreground">Edited {selected.updated} · {selected.words.toLocaleString("en-GB")} words</p>
            <div className="mt-4 rounded-lg border border-line bg-surface-2 p-4 font-serif text-[0.95rem] leading-relaxed">
              {selected.excerpt}
              <div className="mt-3 space-y-1.5" aria-hidden>
                {[100, 92, 97, 60].map((w, i) => <div key={i} className="h-1.5 rounded-full bg-muted" style={{ width: `${w}%` }} />)}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {selected.tags.map((t) => <span key={t} className="chip"><Hash className="size-3" />{t}</span>)}
            </div>
            <Button asChild className="mt-4 w-full"><Link to="/editor"><PenLine /> Open in editor</Link></Button>

            <LinkList title="Backlinks" hint="Documents that point here" items={backlinks} onSelect={setSelectedId} />
            <LinkList title="Links out" hint="Referenced from this document" items={outgoing} onSelect={setSelectedId} />
            {suggested.length > 0 && (
              <div className="mt-6">
                <p className="label">Smart links · shared tags</p>
                <ul className="mt-2 space-y-1.5">
                  {suggested.map((d) => (
                    <li key={d.id} className="flex items-center gap-2 rounded-lg border border-dashed border-line p-2.5 text-sm">
                      <span className="min-w-0 flex-1 truncate">{d.title}</span>
                      <button type="button" className="text-xs font-medium text-brand-2-ink hover:underline"
                        onClick={() => { setDocs((ds) => ds.map((x) => (x.id === selected.id ? { ...x, links: [...x.links, d.id] } : x))); toast("Linked", { description: `${selected.title} → ${d.title}` }); }}>
                        Link
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        )}
      </div>
    </AppShell>
  );
}

function LinkList({ title, hint, items, onSelect }: { title: string; hint: string; items: Doc[]; onSelect: (id: string) => void }) {
  return (
    <div className="mt-6">
      <p className="label">{title} · {items.length}</p>
      {items.length === 0 ? (
        <p className="mt-2 text-xs text-muted-foreground">None yet. {hint}.</p>
      ) : (
        <ul className="mt-2 space-y-0.5">
          {items.map((d) => (
            <li key={d.id}>
              <button type="button" onClick={() => onSelect(d.id)} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground">
                <Link2 className="size-3.5 shrink-0 text-brand-ink" /> <span className="truncate">{d.title}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function layout(docs: Doc[], w: number, h: number) {
  const pos = new Map<string, { x: number; y: number }>();
  docs.forEach((d, i) => {
    const a = (i / docs.length) * Math.PI * 2 - Math.PI / 2;
    const ring = i % 3 === 0 ? 0.24 : i % 3 === 1 ? 0.42 : 0.34;
    pos.set(d.id, { x: w / 2 + Math.cos(a) * w * ring, y: h / 2 + Math.sin(a) * h * ring });
  });
  return pos;
}

function MiniGraph() {
  const pos = layout(DOCS, 200, 90);
  return (
    <svg viewBox="0 0 200 90" className="w-full" aria-hidden>
      {DOCS.flatMap((d) => d.links.map((l) => {
        const a = pos.get(d.id), b = pos.get(l);
        return a && b ? <line key={d.id + l} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--brand)" strokeOpacity=".35" strokeWidth=".6" /> : null;
      }))}
      {DOCS.map((d) => { const p = pos.get(d.id); return p ? <circle key={d.id} cx={p.x} cy={p.y} r={1.6 + d.links.length * 0.5} fill="var(--brand-2)" /> : null; })}
    </svg>
  );
}

function Graph({ docs, selectedId, onSelect }: { docs: Doc[]; selectedId: string; onSelect: (id: string) => void }) {
  const W = 760, H = 520;
  const pos = layout(docs, W, H);
  const sel = docs.find((d) => d.id === selectedId);
  const near = (a: string, b: string) => a === selectedId || b === selectedId;
  return (
    <div className="panel hud h-full min-h-[420px] overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="size-full" role="img" aria-label="Knowledge graph">
        {docs.flatMap((d) => d.links.map((l) => {
          const a = pos.get(d.id), b = pos.get(l);
          if (!a || !b) return null;
          return <line key={d.id + l} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={near(d.id, l) ? "var(--brand-2)" : "var(--brand)"} strokeOpacity={near(d.id, l) ? 0.9 : 0.25} strokeWidth={near(d.id, l) ? 1.4 : 0.8} />;
        }))}
        {docs.map((d) => {
          const p = pos.get(d.id);
          if (!p) return null;
          const on = d.id === selectedId;
          const linked = !!sel && (sel.links.includes(d.id) || d.links.includes(sel.id));
          const r = 5 + docs.filter((x) => x.links.includes(d.id)).length * 2;
          return (
            <g key={d.id} className="cursor-pointer" onClick={() => onSelect(d.id)} role="button" aria-label={d.title} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onSelect(d.id)}>
              {on && <circle cx={p.x} cy={p.y} r={r + 8} fill="none" stroke="var(--brand-2)" strokeOpacity=".6" strokeDasharray="2 4" className="orbit" />}
              <circle cx={p.x} cy={p.y} r={r} fill={on ? "var(--brand-2)" : linked ? "var(--brand-3)" : "var(--brand)"} fillOpacity={on || linked ? 1 : 0.7} />
              <text x={p.x} y={p.y + r + 13} textAnchor="middle" fontSize="10" fill={on ? "var(--foreground)" : "var(--muted-foreground)"} fontFamily="var(--font-ui)">
                {d.title.length > 24 ? d.title.slice(0, 23) + "…" : d.title}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
