import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type ThemeSettings = {
  mode: "dark" | "light" | "system";
  accent: string;
  accent2: string;
  uiFont: string;
  displayFont: string;
  baseSize: number;
  sidebar: "expanded" | "rail";
  sidebarFloating: boolean;
  width: "fluid" | "contained";
  radius: number;
  card: "glass" | "solid" | "outline";
  glow: number;
  brackets: boolean;
  density: "compact" | "comfortable" | "spacious";
  motion: "full" | "reduced" | "off";
  ambient: boolean;
};

export type Preset = { id: string; name: string; note: string; settings: Partial<ThemeSettings>; custom?: boolean };

export const DEFAULT_THEME: ThemeSettings = {
  mode: "dark",
  accent: "#8b5cf6",
  accent2: "#22d3ee",
  uiFont: "Manrope",
  displayFont: "Chakra Petch",
  baseSize: 16,
  sidebar: "expanded",
  sidebarFloating: false,
  width: "fluid",
  radius: 12,
  card: "glass",
  glow: 50,
  brackets: true,
  density: "comfortable",
  motion: "full",
  ambient: true,
};

export const BUILT_IN_PRESETS: Preset[] = [
  { id: "ultraviolet", name: "Ultraviolet", note: "The native Domain", settings: { ...DEFAULT_THEME } },
  { id: "abyss", name: "Abyss Current", note: "Cyan over electric blue", settings: { mode: "dark", accent: "#3b82f6", accent2: "#22d3ee", card: "glass", glow: 60, radius: 14 } },
  { id: "nebula", name: "Nebula Bloom", note: "Magenta and violet haze", settings: { mode: "dark", accent: "#c026d3", accent2: "#a78bfa", card: "glass", glow: 70, radius: 18 } },
  { id: "monolith", name: "Monolith", note: "Solid, sharp, no glow", settings: { mode: "dark", accent: "#7c6cf0", accent2: "#67e8f9", card: "solid", glow: 10, radius: 4, brackets: false, ambient: false } },
  { id: "daybreak", name: "Daybreak", note: "Light working mode", settings: { mode: "light", accent: "#6d3df5", accent2: "#0891b2", card: "solid", glow: 40, radius: 12 } },
];

export const UI_FONTS = ["Manrope", "Sora", "IBM Plex Sans", "Outfit"];
export const DISPLAY_FONTS = ["Chakra Petch", "Sora", "Unbounded", "Manrope"];

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [139, 92, 246];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbToHex(r: number, g: number, b: number) {
  return "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
}
export function isHex(v: string) {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
}
function readableOn(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum > 0.62 ? "#0b0a1a" : "#ffffff";
}

type Ctx = {
  theme: ThemeSettings;
  set: (patch: Partial<ThemeSettings>) => void;
  presets: Preset[];
  activePreset: string | null;
  applyPreset: (id: string) => void;
  savePreset: (name: string) => void;
  deletePreset: (id: string) => void;
  reset: () => void;
};
const ThemeCtx = createContext<Ctx | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeSettings>(DEFAULT_THEME);
  const [saved, setSaved] = useState<Preset[]>([]);
  const [activePreset, setActivePreset] = useState<string | null>("ultraviolet");
  const [systemDark, setSystemDark] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const on = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const el = document.documentElement;
    const dark = theme.mode === "dark" || (theme.mode === "system" && systemDark);
    el.classList.toggle("dark", dark);
    const s = el.style;
    s.setProperty("--brand", theme.accent);
    s.setProperty("--brand-2", theme.accent2);
    s.setProperty("--brand-3", `color-mix(in oklab, ${theme.accent} 45%, ${theme.accent2})`);
    s.setProperty("--primary-foreground", readableOn(theme.accent));
    s.setProperty("--radius", `${theme.radius}px`);
    s.setProperty("--glow", String(theme.glow / 100));
    s.setProperty("--base-size", `${theme.baseSize}px`);
    s.setProperty("--font-ui", `"${theme.uiFont}", system-ui, sans-serif`);
    s.setProperty("--font-head", `"${theme.displayFont}", "${theme.uiFont}", sans-serif`);
    el.dataset["card"] = theme.card;
    el.dataset["density"] = theme.density;
    el.dataset["motion"] = theme.motion;
    el.dataset["ambient"] = theme.ambient ? "on" : "off";
    el.dataset["brackets"] = theme.brackets ? "on" : "off";
  }, [theme, systemDark]);

  const set = useCallback((patch: Partial<ThemeSettings>) => {
    setTheme((t) => ({ ...t, ...patch }));
    setActivePreset(null);
  }, []);

  const presets = useMemo(() => [...BUILT_IN_PRESETS, ...saved], [saved]);

  const applyPreset = useCallback(
    (id: string) => {
      const p = presets.find((x) => x.id === id);
      if (!p) return;
      setTheme((t) => ({ ...t, ...p.settings }));
      setActivePreset(id);
    },
    [presets],
  );
  const savePreset = useCallback(
    (name: string) => {
      const id = `custom-${saved.length + 1}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
      setSaved((s) => [...s, { id, name, note: "Your theme", settings: { ...theme }, custom: true }]);
      setActivePreset(id);
    },
    [saved.length, theme],
  );
  const deletePreset = useCallback((id: string) => {
    setSaved((s) => s.filter((p) => p.id !== id));
    setActivePreset((a) => (a === id ? null : a));
  }, []);
  const reset = useCallback(() => {
    setTheme(DEFAULT_THEME);
    setActivePreset("ultraviolet");
  }, []);

  const value = useMemo(
    () => ({ theme, set, presets, activePreset, applyPreset, savePreset, deletePreset, reset }),
    [theme, set, presets, activePreset, applyPreset, savePreset, deletePreset, reset],
  );
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  const c = useContext(ThemeCtx);
  if (!c) throw new Error("useTheme must be used inside ThemeProvider");
  return c;
}
