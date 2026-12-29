import { useEffect, useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Monitor, Moon, RotateCcw, Save, Sun, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Panel, Segmented } from "@/components/panel";
import { Emblem } from "@/components/emblem";
import { DISPLAY_FONTS, UI_FONTS, hexToRgb, isHex, rgbToHex, useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: "Customization Studio — Yagami's Domain" },
      { name: "description", content: "Shape the interface: themes, accent colours, typography, sidebar, layout, cards, density and motion with a live preview." },
      { property: "og:title", content: "Customization Studio — Yagami's Domain" },
      { property: "og:description", content: "Themes, accent colours, typography, layout, density and motion with a live preview." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Studio,
});

const SWATCHES = ["#8b5cf6", "#a855f7", "#6366f1", "#3b82f6", "#22d3ee", "#14b8a6", "#c026d3", "#f43f5e"];

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-2.5">
      <div className="min-w-0"><p className="text-sm font-medium">{label}</p>{hint && <p className="text-xs text-muted-foreground">{hint}</p>}</div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function ColorControl({ label, value, onChange }: { label: string; value: string; onChange: (hex: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const rgb = hexToRgb(value);
  return (
    <div>
      <p className="label mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {SWATCHES.map((c) => (
          <button key={c} type="button" aria-label={`${label} ${c}`} aria-pressed={value.toLowerCase() === c} onClick={() => onChange(c)}
            className="grid size-8 place-items-center rounded-full border border-line transition-transform hover:scale-110" style={{ background: c }}>
            {value.toLowerCase() === c && <Check className="size-4 text-white" strokeWidth={3} />}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <span className="size-9 shrink-0 rounded-lg border border-line" style={{ background: value }} />
        <Input aria-label={`${label} HEX`} value={text} maxLength={7} className="h-9 w-28 border-line bg-surface-2 font-mono text-xs uppercase"
          onChange={(e) => { const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`; setText(v); if (isHex(v)) onChange(v.toLowerCase()); }} />
        <span className="font-mono text-xs text-muted-foreground">rgb({rgb.join(", ")})</span>
      </div>
      <div className="mt-3 space-y-2">
        {(["R", "G", "B"] as const).map((ch, i) => (
          <div key={ch} className="flex items-center gap-3">
            <span className="w-3 font-mono text-xs text-muted-foreground">{ch}</span>
            <Slider aria-label={`${label} ${ch}`} min={0} max={255} step={1} value={[rgb[i] ?? 0]}
              onValueChange={(v) => { const n: [number, number, number] = [...rgb]; n[i] = v[0] ?? 0; onChange(rgbToHex(...n)); }} />
            <span className="w-8 text-right font-mono text-xs tabular-nums">{rgb[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Studio() {
  const { theme, set, presets, activePreset, applyPreset, savePreset, deletePreset, reset } = useTheme();
  const [name, setName] = useState("");

  return (
    <AppShell kicker="04 · Personalization" title="Customization Studio">
      <div className="grid gap-(--gap) xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <div className="grid gap-(--gap) md:grid-cols-2">
          <Panel hud index={0} className="md:col-span-2" label="Saved themes" title="Presets"
            action={<Button variant="ghost" size="sm" onClick={reset}><RotateCcw /> Reset</Button>}>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
              {presets.map((p) => (
                <li key={p.id} className="relative">
                  <button type="button" aria-pressed={activePreset === p.id} aria-label={`Apply ${p.name} theme`} onClick={() => applyPreset(p.id)}
                    className={cn("w-full rounded-xl border border-line bg-surface-2 p-3 text-left transition-colors hover:border-brand/50", activePreset === p.id && "border-brand glow-brand")}>
                    <span className="flex h-12 overflow-hidden rounded-lg border border-line" style={{ background: p.settings.mode === "light" ? "#f4f3fa" : "#0b0a1a" }}>
                      <span className="w-1/4 opacity-90" style={{ background: p.settings.accent }} />
                      <span className="w-1/6 opacity-90" style={{ background: p.settings.accent2 }} />
                    </span>
                    <span className="mt-2 block truncate text-sm font-medium">{p.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{p.note}</span>
                  </button>
                  {p.custom && (
                    <button type="button" aria-label={`Delete ${p.name}`} onClick={() => deletePreset(p.id)} className="absolute right-2 top-2 grid size-6 place-items-center rounded-md bg-background/80 text-muted-foreground hover:text-destructive"><Trash2 className="size-3" /></button>
                  )}
                </li>
              ))}
            </ul>
            <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); const n = name.trim(); if (!n) return; savePreset(n); setName(""); toast("Theme saved", { description: n }); }}>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name the current look" aria-label="New theme name" className="h-9 max-w-xs border-line bg-surface-2" />
              <Button type="submit" size="sm" className="h-9" disabled={!name.trim()}><Save /> Save as theme</Button>
            </form>
          </Panel>

          <Panel index={1} label="Theme" title="Appearance">
            <Row label="Mode" hint="System follows your device">
              <Segmented label="Theme mode" value={theme.mode} onChange={(v) => set({ mode: v })} options={[
                { value: "dark", label: "Dark", icon: <Moon className="size-3.5" /> },
                { value: "light", label: "Light", icon: <Sun className="size-3.5" /> },
                { value: "system", label: "System", icon: <Monitor className="size-3.5" /> },
              ]} />
            </Row>
            <Row label="Ambient light" hint="Atmospheric background glow"><Switch aria-label="Ambient light" checked={theme.ambient} onCheckedChange={(v) => set({ ambient: v })} /></Row>
            <Row label={`Glow intensity · ${theme.glow}%`}><Slider aria-label="Glow intensity" className="w-36" min={0} max={100} step={5} value={[theme.glow]} onValueChange={(v) => set({ glow: v[0] ?? 50 })} /></Row>
            <Row label="Motion" hint="Transitions and ambient movement">
              <Segmented label="Motion" value={theme.motion} onChange={(v) => set({ motion: v })} options={[{ value: "full", label: "Full" }, { value: "reduced", label: "Reduced" }, { value: "off", label: "Off" }]} />
            </Row>
          </Panel>

          <Panel index={2} label="Colour" title="Accents">
            <ColorControl label="Primary accent" value={theme.accent} onChange={(c) => set({ accent: c })} />
            <div className="hairline my-4" />
            <ColorControl label="Secondary accent" value={theme.accent2} onChange={(c) => set({ accent2: c })} />
          </Panel>

          <Panel index={3} label="Typography" title="Type">
            <Row label="Interface font">
              <Select value={theme.uiFont} onValueChange={(v) => set({ uiFont: v })}>
                <SelectTrigger className="h-9 w-40 border-line bg-surface-2" aria-label="Interface font"><SelectValue /></SelectTrigger>
                <SelectContent>{UI_FONTS.map((f) => <SelectItem key={f} value={f} style={{ fontFamily: f }}>{f}</SelectItem>)}</SelectContent>
              </Select>
            </Row>
            <Row label="Display font" hint="Titles and headings">
              <Select value={theme.displayFont} onValueChange={(v) => set({ displayFont: v })}>
                <SelectTrigger className="h-9 w-40 border-line bg-surface-2" aria-label="Display font"><SelectValue /></SelectTrigger>
                <SelectContent>{DISPLAY_FONTS.map((f) => <SelectItem key={f} value={f} style={{ fontFamily: f }}>{f}</SelectItem>)}</SelectContent>
              </Select>
            </Row>
            <Row label={`Base size · ${theme.baseSize}px`}><Slider aria-label="Base text size" className="w-36" min={14} max={18} step={1} value={[theme.baseSize]} onValueChange={(v) => set({ baseSize: v[0] ?? 16 })} /></Row>
          </Panel>

          <Panel index={4} label="Structure" title="Sidebar & layout">
            <Row label="Sidebar">
              <Segmented label="Sidebar style" value={theme.sidebar} onChange={(v) => set({ sidebar: v })} options={[{ value: "expanded", label: "Expanded" }, { value: "rail", label: "Rail" }]} />
            </Row>
            <Row label="Floating sidebar" hint="Detached with rounded corners"><Switch aria-label="Floating sidebar" checked={theme.sidebarFloating} onCheckedChange={(v) => set({ sidebarFloating: v })} /></Row>
            <Row label="Content width">
              <Segmented label="Content width" value={theme.width} onChange={(v) => set({ width: v })} options={[{ value: "fluid", label: "Fluid" }, { value: "contained", label: "Contained" }]} />
            </Row>
            <Row label="Density" hint="Spacing between and inside panels">
              <Segmented label="Density" value={theme.density} onChange={(v) => set({ density: v })} options={[{ value: "compact", label: "Compact" }, { value: "comfortable", label: "Comfort" }, { value: "spacious", label: "Spacious" }]} />
            </Row>
          </Panel>

          <Panel index={5} className="md:col-span-2" label="Surfaces" title="Card appearance">
            <div className="grid gap-x-10 md:grid-cols-2">
              <Row label="Surface">
                <Segmented label="Card surface" value={theme.card} onChange={(v) => set({ card: v })} options={[{ value: "glass", label: "Glass" }, { value: "solid", label: "Solid" }, { value: "outline", label: "Outline" }]} />
              </Row>
              <Row label={`Corner radius · ${theme.radius}px`}><Slider aria-label="Corner radius" className="w-36" min={0} max={24} step={1} value={[theme.radius]} onValueChange={(v) => set({ radius: v[0] ?? 12 })} /></Row>
              <Row label="Corner brackets" hint="Emblem-cut accents on key panels"><Switch aria-label="Corner brackets" checked={theme.brackets} onCheckedChange={(v) => set({ brackets: v })} /></Row>
            </div>
          </Panel>
        </div>

        {/* Live preview */}
        <aside className="xl:sticky xl:top-0 xl:self-start" aria-label="Live preview">
          <Panel hud index={2} label="Live preview" title="Your domain, right now" action={<span className="chip"><span className="pulse-dot size-1.5 rounded-full bg-success" /> Live</span>}>
            <div className="overflow-hidden rounded-xl border border-line bg-background">
              <div className="flex">
                <div className="flex w-12 shrink-0 flex-col items-center gap-3 border-r border-line bg-surface py-3">
                  <Emblem size={26} />
                  {[0, 1, 2, 3].map((i) => <span key={i} className={cn("h-1.5 w-5 rounded-full bg-muted", i === 0 && "bg-brand-gradient")} />)}
                </div>
                <div className="min-w-0 flex-1 space-y-(--gap) p-(--pad)">
                  <div>
                    <p className="label">Command Center</p>
                    <p className="mt-1 font-display text-2xl font-semibold leading-tight">Good evening, <span className="text-gradient">Yagami.</span></p>
                    <p className="mt-1 text-xs text-muted-foreground">Body text in {theme.uiFont}, titles in {theme.displayFont}.</p>
                  </div>
                  <div className="panel hud p-(--pad)">
                    <p className="label">Today's tasks</p>
                    <ul className="mt-2 space-y-2 text-sm">
                      <li className="flex items-center gap-2"><span className="grid size-4 place-items-center rounded bg-brand-gradient text-primary-foreground"><Check className="size-3" strokeWidth={3} /></span><span className="text-muted-foreground line-through">Review 40 kanji cards</span></li>
                      <li className="flex items-center gap-2"><span className="size-4 rounded border border-input" /> Finish ownership chapter</li>
                    </ul>
                    <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted"><div className="h-full w-2/3 bg-brand-gradient" /></div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm">Primary</Button>
                    <Button size="sm" variant="outline">Secondary</Button>
                    <span className="chip border-brand-2/40 text-brand-2-ink">#memory</span>
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Every change also applies to the whole application as you make it.</p>
          </Panel>
        </aside>
      </div>
    </AppShell>
  );
}
