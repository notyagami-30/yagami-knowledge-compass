import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlignCenter, AlignLeft, AlignRight, Bold, Check, FileDown, Highlighter, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Maximize2, Palette, Ruler, Underline } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Segmented } from "@/components/panel";
import figure from "@/assets/memory-palace.jpg.asset.json";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/editor")({
  head: () => ({
    meta: [
      { title: "Document Editor — Yagami's Domain" },
      { name: "description", content: "A focused writing environment with rich formatting, images, page layout controls, autosave and PDF export." },
      { property: "og:title", content: "Document Editor — Yagami's Domain" },
      { property: "og:description", content: "A focused writing environment with rich formatting, images, layout controls and PDF export." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Editor,
});

const INITIAL = `
<h1>The Architecture of a Memory Palace</h1>
<p>A domain is built room by room. Each room holds one idea, and every corridor between rooms is a relationship worth remembering. What follows is the working method I use to turn reading into <b>structure</b> rather than <i>accumulation</i>.</p>
<img src="${figure.url}" alt="Dark glass corridors traced with violet and cyan light" data-align="center" style="width:100%" />
<h2>Why structure beats storage</h2>
<p>Storing a note is cheap. Finding it again, at the moment it matters, is the entire problem. A palace solves retrieval by giving every idea an address and at least <span style="background-color:#8b5cf655">two ways to reach it</span>.</p>
<ul><li>Folders answer where an idea lives.</li><li>Links answer what an idea changes.</li><li>Reviews answer whether it is still true.</li></ul>
<h2>The three passes</h2>
<h3>First pass — capture</h3>
<p>Write the thought in your own words within a minute of having it. Do not format, do not file. The <a href="#">capture inbox</a> exists so that nothing interrupts the work in front of you.</p>
<h3>Second pass — placement</h3>
<p>Once a day, give every capture a room. If it fits nowhere, it is either a new room or not worth keeping.</p>
<ol><li>Name the idea in one line.</li><li>Link it to the note it most disagrees with.</li><li>Schedule its first review.</li></ol>
<h3>Third pass — pressure</h3>
<blockquote>Anything missed twice is rewritten from scratch rather than reviewed.</blockquote>
<p>Rewriting is slower than rereading, and that is the point. The palace stays small enough to walk through, and every room in it has earned its place.</p>
`;
let savedHtml: string | null = null; // survives navigation within the session (browser only)

const FONTS = [
  { v: "Newsreader", l: "Newsreader (serif)" },
  { v: "Manrope", l: "Manrope (sans)" },
  { v: "Sora", l: "Sora (geometric)" },
  { v: "JetBrains Mono", l: "JetBrains Mono" },
];
const COLORS = ["#f4f2fb", "#a78bfa", "#8b5cf6", "#22d3ee", "#3b82f6", "#f472b6", "#fbbf24", "#34d399"];
const HILITES = ["#8b5cf655", "#22d3ee44", "#fbbf2444", "#f472b644", "transparent"];
const WIDTHS = { narrow: "640px", standard: "780px", wide: "960px" } as const;

type Heading = { id: string; text: string; level: number };

function Tool({ label, onClick, active, children }: { label: string; onClick: () => void; active?: boolean; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={active} onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      className={cn("grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground [&_svg]:size-4", active && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground")}>
      {children}
    </button>
  );
}
const Sep = () => <span className="mx-1 h-5 w-px shrink-0 bg-line" />;

function Editor() {
  const ref = useRef<HTMLDivElement>(null);
  const range = useRef<Range | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [stats, setStats] = useState({ words: 0, chars: 0 });
  const [status, setStatus] = useState<"saved" | "saving">("saved");
  const [font, setFont] = useState("Newsreader");
  const [block, setBlock] = useState("p");
  const [width, setWidth] = useState<keyof typeof WIDTHS>("standard");
  const [leading, setLeading] = useState(1.75);
  const [focus, setFocus] = useState(false);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [imgWidth, setImgWidth] = useState(100);
  const [imgAlign, setImgAlign] = useState("center");
  const [url, setUrl] = useState("");

  const refresh = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const hs: Heading[] = [];
    el.querySelectorAll("h1, h2, h3").forEach((h, i) => {
      h.id = `h-${i}`;
      hs.push({ id: h.id, text: h.textContent ?? "", level: Number(h.tagName[1]) });
    });
    setHeadings(hs);
    const text = el.innerText.trim();
    setStats({ words: text ? text.split(/\s+/).length : 0, chars: text.length });
  }, []);

  useEffect(() => {
    if (ref.current) {
      ref.current.innerHTML = savedHtml ?? INITIAL;
      refresh();
    }
  }, [refresh]);

  useEffect(() => {
    const on = () => {
      const s = window.getSelection();
      if (s && s.rangeCount && ref.current?.contains(s.anchorNode)) range.current = s.getRangeAt(0).cloneRange();
    };
    document.addEventListener("selectionchange", on);
    return () => document.removeEventListener("selectionchange", on);
  }, []);

  const changed = () => {
    refresh();
    setStatus("saving");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      if (ref.current) {
        const clone = ref.current.cloneNode(true) as HTMLElement;
        clone.querySelectorAll("img[data-selected]").forEach((i) => i.removeAttribute("data-selected"));
        savedHtml = clone.innerHTML;
      }
      setStatus("saved");
    }, 900);
  };
  useEffect(() => () => { if (saveTimer.current) clearTimeout(saveTimer.current); }, []);

  const exec = (cmd: string, value?: string) => {
    ref.current?.focus();
    const s = window.getSelection();
    if (range.current && s) { s.removeAllRanges(); s.addRange(range.current); }
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand(cmd, false, value);
    changed();
  };

  const selectImg = (el: HTMLImageElement | null) => {
    ref.current?.querySelectorAll("img[data-selected]").forEach((i) => i.removeAttribute("data-selected"));
    if (el) {
      el.dataset["selected"] = "true";
      setImgWidth(parseInt(el.style.width || "100", 10) || 100);
      setImgAlign(el.dataset["align"] ?? "center");
    }
    setImg(el);
  };

  const insertImage = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => exec("insertHTML", `<img src="${String(reader.result)}" alt="${file.name.replace(/"/g, "")}" data-align="center" style="width:60%" /><p><br></p>`);
    reader.readAsDataURL(file);
  };

  return (
    <AppShell kicker="03 · Writing" title="Document Editor" flush>
      <div className="flex h-full min-h-0 flex-col">
        {/* Toolbar */}
        <div className="no-print flex shrink-0 items-center gap-0.5 overflow-x-auto border-b border-line px-3 py-2" role="toolbar" aria-label="Formatting">
          <Select value={font} onValueChange={(v) => { setFont(v); exec("fontName", v); }}>
            <SelectTrigger className="h-8 w-44 shrink-0 border-line bg-surface-2 text-xs" aria-label="Font"><SelectValue /></SelectTrigger>
            <SelectContent>{FONTS.map((f) => <SelectItem key={f.v} value={f.v} style={{ fontFamily: f.v }}>{f.l}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={block} onValueChange={(v) => { setBlock(v); exec("formatBlock", v); }}>
            <SelectTrigger className="ml-1 h-8 w-32 shrink-0 border-line bg-surface-2 text-xs" aria-label="Text style"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="p">Paragraph</SelectItem>
              <SelectItem value="h1">Heading 1</SelectItem>
              <SelectItem value="h2">Heading 2</SelectItem>
              <SelectItem value="h3">Heading 3</SelectItem>
              <SelectItem value="blockquote">Quote</SelectItem>
            </SelectContent>
          </Select>
          <Sep />
          <Tool label="Bold" onClick={() => exec("bold")}><Bold /></Tool>
          <Tool label="Italic" onClick={() => exec("italic")}><Italic /></Tool>
          <Tool label="Underline" onClick={() => exec("underline")}><Underline /></Tool>
          <Popover>
            <PopoverTrigger asChild><button type="button" aria-label="Text colour" title="Text colour" className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground"><Palette className="size-4" /></button></PopoverTrigger>
            <PopoverContent className="w-auto p-2"><div className="flex gap-1.5">{COLORS.map((c) => <button key={c} type="button" aria-label={`Text colour ${c}`} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("foreColor", c)} className="size-6 rounded-full border border-line transition-transform hover:scale-110" style={{ background: c }} />)}</div></PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild><button type="button" aria-label="Highlight" title="Highlight" className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground"><Highlighter className="size-4" /></button></PopoverTrigger>
            <PopoverContent className="w-auto p-2"><div className="flex gap-1.5">{HILITES.map((c) => <button key={c} type="button" aria-label={c === "transparent" ? "Remove highlight" : `Highlight ${c}`} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("hiliteColor", c)} className="size-6 rounded-md border border-line transition-transform hover:scale-110" style={{ background: c }} />)}</div></PopoverContent>
          </Popover>
          <Sep />
          <Tool label="Bulleted list" onClick={() => exec("insertUnorderedList")}><List /></Tool>
          <Tool label="Numbered list" onClick={() => exec("insertOrderedList")}><ListOrdered /></Tool>
          <Popover>
            <PopoverTrigger asChild><button type="button" aria-label="Insert link" title="Insert link" className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground"><Link2 className="size-4" /></button></PopoverTrigger>
            <PopoverContent className="flex w-72 gap-2 p-2">
              <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" aria-label="Link address" className="h-8" />
              <Button size="sm" disabled={!url.trim()} onClick={() => { exec("createLink", url.trim()); setUrl(""); }}>Link</Button>
            </PopoverContent>
          </Popover>
          <Sep />
          <Tool label="Align left" onClick={() => exec("justifyLeft")}><AlignLeft /></Tool>
          <Tool label="Align centre" onClick={() => exec("justifyCenter")}><AlignCenter /></Tool>
          <Tool label="Align right" onClick={() => exec("justifyRight")}><AlignRight /></Tool>
          <Sep />
          <Tool label="Insert image" onClick={() => fileRef.current?.click()}><ImagePlus /></Tool>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { insertImage(e.target.files?.[0]); e.target.value = ""; }} />
          <Popover>
            <PopoverTrigger asChild><button type="button" aria-label="Page layout" title="Page layout" className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground"><Ruler className="size-4" /></button></PopoverTrigger>
            <PopoverContent className="w-72 space-y-4">
              <div><p className="label mb-2">Page width</p>
                <Segmented label="Page width" className="w-full" value={width} onChange={setWidth} options={[{ value: "narrow", label: "Narrow" }, { value: "standard", label: "Standard" }, { value: "wide", label: "Wide" }]} /></div>
              <div><p className="label mb-2">Line spacing · {leading.toFixed(2)}</p>
                <Slider aria-label="Line spacing" min={1.3} max={2.2} step={0.05} value={[leading]} onValueChange={(v) => setLeading(v[0] ?? 1.75)} /></div>
            </PopoverContent>
          </Popover>
          <Tool label="Focus mode" active={focus} onClick={() => setFocus((f) => !f)}><Maximize2 /></Tool>
          <Button size="sm" className="ml-auto shrink-0" onClick={() => { selectImg(null); window.print(); }}><FileDown /> Export PDF</Button>
        </div>

        {/* Image controls */}
        {img && (
          <div className="no-print flex shrink-0 flex-wrap items-center gap-4 border-b border-line bg-surface-2 px-4 py-2" aria-label="Image controls">
            <span className="label text-brand-2-ink">Image</span>
            <Segmented label="Image alignment" value={imgAlign} onChange={(v) => { img.dataset["align"] = v; setImgAlign(v); changed(); }}
              options={[{ value: "left", label: "Left" }, { value: "center", label: "Centre" }, { value: "right", label: "Right" }]} />
            <div className="flex items-center gap-3">
              <span className="label">Width · {imgWidth}%</span>
              <Slider aria-label="Image width" className="w-44" min={20} max={100} step={5} value={[imgWidth]} onValueChange={(v) => { const w = v[0] ?? 100; img.style.width = `${w}%`; setImgWidth(w); changed(); }} />
            </div>
            <button type="button" className="ml-auto text-xs text-muted-foreground hover:text-foreground" onClick={() => selectImg(null)}>Done</button>
          </div>
        )}

        <div className="flex min-h-0 flex-1">
          {/* Outline */}
          {!focus && (
            <nav className="no-print hidden w-60 shrink-0 overflow-y-auto border-r border-line p-4 lg:block" aria-label="Document outline">
              <p className="label pb-3">Outline</p>
              <ul className="space-y-0.5 border-l border-line">
                {headings.map((h) => (
                  <li key={h.id}>
                    <button type="button" onClick={() => document.getElementById(h.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                      className={cn("-ml-px block w-full truncate border-l border-transparent py-1.5 text-left text-[0.8125rem] text-muted-foreground transition-colors hover:border-brand-2 hover:text-foreground", h.level === 1 && "font-medium text-foreground")}
                      style={{ paddingLeft: `${0.75 + (h.level - 1) * 0.75}rem` }}>
                      {h.text}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* Page */}
          <div className="min-w-0 flex-1 overflow-y-auto px-4 py-8 sm:px-8">
            <article className="doc-page panel hud mx-auto px-6 py-10 sm:px-14 sm:py-14" style={{ maxWidth: WIDTHS[width] }}>
              <div
                ref={ref}
                className="doc-content"
                contentEditable
                suppressContentEditableWarning
                role="textbox"
                aria-multiline="true"
                aria-label="Document body"
                spellCheck
                onInput={changed}
                onClick={(e) => selectImg(e.target instanceof HTMLImageElement ? e.target : null)}
                style={{ fontFamily: `"${font}", Georgia, serif`, ["--doc-leading" as string]: String(leading) }}
              />
            </article>
          </div>
        </div>

        {/* Status */}
        <footer className="no-print flex h-9 shrink-0 items-center gap-4 border-t border-line px-4 font-mono text-[0.6875rem] text-muted-foreground">
          <span className="flex items-center gap-1.5" role="status">
            {status === "saving" ? <><Loader2 className="size-3 animate-spin" /> Saving…</> : <><Check className="size-3 text-success" /> Saved</>}
          </span>
          <span className="ml-auto tabular-nums">{stats.words.toLocaleString("en-GB")} words</span>
          <span className="tabular-nums">{stats.chars.toLocaleString("en-GB")} characters</span>
          <span className="hidden tabular-nums sm:inline">{Math.max(1, Math.round(stats.words / 230))} min read</span>
        </footer>
      </div>
    </AppShell>
  );
}
