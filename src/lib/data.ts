export type Doc = {
  id: string;
  title: string;
  folder: string;
  kind: "Note" | "Document" | "Research" | "Journal";
  tags: string[];
  updated: string;
  order: number; // lower = more recent
  words: number;
  favourite: boolean;
  excerpt: string;
  links: string[];
};

export const FOLDERS = [
  { id: "systems", name: "Systems & Protocols", depth: 0 },
  { id: "learning", name: "Learning", depth: 0 },
  { id: "learning/languages", name: "Languages", depth: 1 },
  { id: "learning/engineering", name: "Engineering", depth: 1 },
  { id: "projects", name: "Projects", depth: 0 },
  { id: "journal", name: "Journal", depth: 0 },
  { id: "library", name: "Reading Library", depth: 0 },
] as const;

export const DOCS: Doc[] = [
  { id: "d1", title: "The Architecture of a Memory Palace", folder: "systems", kind: "Document", tags: ["memory", "method"], updated: "12 min ago", order: 1, words: 1840, favourite: true, excerpt: "A domain is built room by room. Each room holds one idea, and every corridor is a relationship worth remembering.", links: ["d2", "d6", "d9"] },
  { id: "d2", title: "Spaced Repetition Protocol v3", folder: "systems", kind: "Note", tags: ["memory", "protocol"], updated: "2 h ago", order: 2, words: 620, favourite: true, excerpt: "Intervals: 1d, 3d, 8d, 21d, 55d. Anything missed twice is rewritten from scratch rather than reviewed.", links: ["d1", "d7"] },
  { id: "d3", title: "Weekly Review — Week 52", folder: "journal", kind: "Journal", tags: ["review"], updated: "Yesterday", order: 3, words: 910, favourite: false, excerpt: "Deep work held at 21 hours. The morning block is non-negotiable; evenings are where focus leaks.", links: ["d10", "d4"] },
  { id: "d4", title: "2027 Direction: Three Pillars", folder: "projects", kind: "Document", tags: ["goals", "strategy"], updated: "Yesterday", order: 4, words: 2310, favourite: true, excerpt: "Craft, body, and language. Every project must strengthen at least one pillar or it does not start.", links: ["d3", "d10", "d12"] },
  { id: "d5", title: "Japanese — Kanji Radicals Map", folder: "learning/languages", kind: "Note", tags: ["japanese", "memory"], updated: "2 days ago", order: 5, words: 1480, favourite: false, excerpt: "214 radicals grouped by meaning family. Water, fire and hand radicals cover a third of daily reading.", links: ["d2", "d8"] },
  { id: "d6", title: "Zettelkasten vs. Hierarchies", folder: "systems", kind: "Research", tags: ["method", "notes"], updated: "3 days ago", order: 6, words: 1260, favourite: false, excerpt: "Folders answer 'where does this live', links answer 'what does this change'. A library needs both.", links: ["d1", "d9"] },
  { id: "d7", title: "Rust Ownership, Explained to Myself", folder: "learning/engineering", kind: "Note", tags: ["rust", "engineering"], updated: "4 days ago", order: 7, words: 1975, favourite: true, excerpt: "A value has one owner. Borrowing is a promise with a deadline, and the compiler keeps the calendar.", links: ["d11"] },
  { id: "d8", title: "Grammar Patterns N3 → N2", folder: "learning/languages", kind: "Note", tags: ["japanese"], updated: "5 days ago", order: 8, words: 2640, favourite: false, excerpt: "Patterns ordered by how often they appear in the novels on the reading list, not by textbook chapter.", links: ["d5"] },
  { id: "d9", title: "Knowledge Graph Design Notes", folder: "projects", kind: "Research", tags: ["method", "design"], updated: "6 days ago", order: 9, words: 1130, favourite: false, excerpt: "Node size by backlinks, colour by folder, distance by shared tags. Orphans are surfaced weekly.", links: ["d1", "d6"] },
  { id: "d10", title: "Deep Work Ledger", folder: "journal", kind: "Journal", tags: ["focus", "review"], updated: "1 week ago", order: 10, words: 760, favourite: false, excerpt: "Session log with start, end and what was actually produced. Hours without output are not counted.", links: ["d3"] },
  { id: "d11", title: "Systems Design: Event Sourcing", folder: "learning/engineering", kind: "Research", tags: ["engineering", "architecture"], updated: "1 week ago", order: 11, words: 3120, favourite: false, excerpt: "State is a fold over events. The log is the truth; everything else is a cached opinion about it.", links: ["d7"] },
  { id: "d12", title: "Strength Cycle — Block B", folder: "projects", kind: "Document", tags: ["body", "protocol"], updated: "2 weeks ago", order: 12, words: 540, favourite: false, excerpt: "Four days, two heavy and two technical. Deload every fifth week regardless of how the bar feels.", links: ["d4"] },
  { id: "d13", title: "Meditations — Marginalia", folder: "library", kind: "Note", tags: ["philosophy", "reading"], updated: "2 weeks ago", order: 13, words: 1390, favourite: true, excerpt: "You have power over your mind, not outside events. Annotated by book, with what I changed after.", links: ["d4"] },
  { id: "d14", title: "The Art of Learning — Summary", folder: "library", kind: "Document", tags: ["reading", "method"], updated: "3 weeks ago", order: 14, words: 2080, favourite: false, excerpt: "Make smaller circles: depth over breadth until the principle becomes a reflex rather than a rule.", links: ["d2", "d1"] },
  { id: "d15", title: "Inbox — Unsorted Captures", folder: "journal", kind: "Note", tags: ["inbox"], updated: "3 weeks ago", order: 15, words: 310, favourite: false, excerpt: "Raw captures waiting for a home. Cleared every Sunday during the weekly review.", links: [] },
  { id: "d16", title: "Typography for Long Reading", folder: "library", kind: "Research", tags: ["design", "reading"], updated: "1 month ago", order: 16, words: 1710, favourite: false, excerpt: "Measure of 60–72 characters, generous leading, and a serif that survives four hours of attention.", links: ["d9"] },
];

export const TAGS = Array.from(new Set(DOCS.flatMap((d) => d.tags))).sort();

export const folderName = (id: string) => FOLDERS.find((f) => f.id === id)?.name ?? id;
