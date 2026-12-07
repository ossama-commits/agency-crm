export interface BookCoverOptionItem {
  id: string;
  title: string;
  subtitle: string;
}

export interface BookStageCategoryItem {
  id: string;
  name: string;
  options: string[];
}

export interface PurchaseIntentOptionItem {
  id: string;
  label: string;
  description?: string;
  requiresDate: boolean;
  dateLabel?: string;
  requiresNote: boolean;
  noteLabel?: string;
  notePlaceholder?: string;
  tone?: "emerald" | "indigo" | "amber" | "slate" | "rose";
}

export interface PipelineStageConfigItem {
  id: string;
  label: string;
  category: "active" | "snooze" | "won";
  color?: string;
}

export interface ContactRoleGroup {
  group: string;
  options: { value: string; label: string; isDirectAuthor?: boolean; isBusiness?: boolean; needsCustomRelation?: boolean }[];
}

export const CONTACT_ROLE_GROUPS: ContactRoleGroup[] = [
  {
    group: "Author / Co-Author",
    options: [
      { value: "Author", label: "Author (Primary Writer)", isDirectAuthor: true },
      { value: "Co-Author / Joint Author", label: "Co-Author / Joint Author", isDirectAuthor: false },
    ],
  },
  {
    group: "Family Members",
    options: [
      { value: "Wife", label: "Wife" },
      { value: "Husband", label: "Husband" },
      { value: "Father", label: "Father" },
      { value: "Mother", label: "Mother" },
      { value: "Brother", label: "Brother" },
      { value: "Sister", label: "Sister" },
      { value: "Son", label: "Son" },
      { value: "Daughter", label: "Daughter" },
      { value: "Grandson", label: "Grandson" },
      { value: "Granddaughter", label: "Granddaughter" },
      { value: "Any Other Family Member", label: "Any Other Family Member", needsCustomRelation: true },
    ],
  },
  {
    group: "Personal Staff & Representatives",
    options: [
      { value: "Secretary", label: "Secretary" },
      { value: "Executive Assistant / PA", label: "Executive Assistant / Personal Assistant" },
      { value: "Literary Agent", label: "Literary Agent" },
      { value: "Manager", label: "Personal / Talent Manager" },
      { value: "Publicist / PR Representative", label: "Publicist / PR Representative" },
      { value: "Attorney / Legal Counsel", label: "Attorney / Legal Counsel" },
      { value: "Editor / Collaborator", label: "Editor / Collaborator" },
    ],
  },
  {
    group: "Corporate & Business Contacts",
    options: [
      { value: "Employee", label: "Employee", isBusiness: true },
      { value: "Business / Corporate Client", label: "Business / Corporate Client", isBusiness: true },
      { value: "Owner / Founder / CEO", label: "Business Owner / Founder / CEO", isBusiness: true },
      { value: "Director / VP", label: "Director / VP / Department Head", isBusiness: true },
      { value: "Marketing / Communications Manager", label: "Marketing / Communications Manager", isBusiness: true },
      { value: "Project Coordinator", label: "Project Coordinator / Admin", isBusiness: true },
    ],
  },
  {
    group: "Other Third-Party",
    options: [
      { value: "Friend / Colleague", label: "Friend / Colleague", needsCustomRelation: true },
      { value: "Other", label: "Other Person (Specify Relation)", needsCustomRelation: true },
    ],
  },
];

export const WORD_COUNT_STATUS_OPTIONS = [
  {
    id: "known",
    label: "Known Word Count",
    shortLabel: "Known",
    description: "Exact current and/or target finished word count is known.",
    allowNumbers: true,
  },
  {
    id: "in_writing_unpredictable",
    label: "In Writing (Cannot Be Predicted)",
    shortLabel: "In Writing (Unpredictable)",
    description: "Author is currently writing; final word count cannot be predicted yet.",
    allowNumbers: true,
  },
  {
    id: "early_concept",
    label: "Just Concept / Outline Only",
    shortLabel: "Concept Only",
    description: "Manuscript is still an early idea or outline; word count not yet estimated.",
    allowNumbers: false,
  },
  {
    id: "approximate",
    label: "Approximate Estimate",
    shortLabel: "Approx.",
    description: "Rough word count ballpark only; subject to change.",
    allowNumbers: true,
  },
  {
    id: "tbd",
    label: "TBD / In Discussion",
    shortLabel: "TBD",
    description: "Word count has not been decided yet and is under discussion.",
    allowNumbers: false,
  },
  {
    id: "na",
    label: "N/A (Not Applicable)",
    shortLabel: "N/A",
    description: "Word count is not applicable (e.g., picture book / visual / editing-only inquiry).",
    allowNumbers: false,
  },
] as const;

export function formatWordCountStatusLabel(
  status?: string | null,
  currentWordCount?: number | null,
  targetWordCount?: number | null
): string {
  const s = status || "known";
  const matched = WORD_COUNT_STATUS_OPTIONS.find((o) => o.id === s);
  const parts = [
    currentWordCount && currentWordCount > 0 ? `Current: ${Number(currentWordCount).toLocaleString()}` : null,
    targetWordCount && targetWordCount > 0 ? `Target: ${Number(targetWordCount).toLocaleString()} words` : null,
  ].filter(Boolean);

  if (s === "known") {
    return parts.join(" • ") || "Not specified";
  }
  if (parts.length > 0 && matched?.allowNumbers) {
    return `${matched.shortLabel} (${parts.join(" • ")})`;
  }
  return matched?.label || s;
}

export const DEFAULT_GENRES: string[] = [
  "Epic Fantasy",
  "Business Memoir",
  "Children's Art & Picture Book",
  "Self-Help & Personal Development",
  "Romance & Contemporary Fiction",
  "Sci-Fi & Cyberpunk",
  "Christian Living / Inspirational",
  "Mystery & Psychological Thriller",
  "Historical Fiction",
  "Health, Fitness & Cookbook",
  "General Non-Fiction",
];

export const DEFAULT_PUBLISHING_FORMATS: string[] = [
  "eBook (Kindle / EPUB)",
  "Paperback (Standard Trade 6x9)",
  "Hardcover (Case Laminate / Dust Jacket)",
  "Audiobook (ACX / Audible)",
];

export const DEFAULT_PUBLISHING_PLATFORMS: string[] = [
  "Amazon KDP",
  "IngramSpark",
  "Barnes & Noble Press",
  "Apple Books",
  "Kobo Writing Life",
  "Draft2Digital",
  "Audible / ACX",
  "Google Play Books",
  "Lulu",
  "Direct Website / Bulk Print",
];

export const DEFAULT_BOOK_STAGE_CATEGORIES: BookStageCategoryItem[] = [
  {
    id: "writing_stage",
    name: "Writing & Manuscript Stage",
    options: [
      "Just Thought / Concept Idea",
      "Outline / Plotting Only",
      "In Writing (Rough Draft)",
      "Manuscript Completed",
      "Needs Ghostwriting",
      "Needs Editing / Proofreading",
      "Ready for Publication",
    ],
  },
  {
    id: "book_cover",
    name: "Book Cover",
    options: [
      "Book Cover Done",
      "Book Cover Not Done",
      "Book Cover Not Done (Have Thought / Concept)",
      "Totally Up to Editor / Designer",
    ],
  },
];

export const DEFAULT_PUBLISHING_SERVICES: string[] = [
  "Ghostwriting",
  "Developmental / Line Editing",
  "Book Cover Design & Illustration",
  "Interior Layout & Typesetting",
  "Distribution & Platform Setup",
  "ISBN & Copyright Registration",
  "Marketing & Launch Campaign",
];

export const DEFAULT_BOOK_COVER_STATUSES: BookCoverOptionItem[] = [
  {
    id: "Ready / Author Provided (Requires formatting & spine sizing only)",
    title: "Ready / Author Provided",
    subtitle: "Requires formatting & spine sizing only",
  },
  {
    id: "Needs Custom Cover Design (Triggers upsell for 2D/3D illustration & typography)",
    title: "Needs Custom Cover Design",
    subtitle: "Triggers upsell for 2D/3D illustration & typography",
  },
  {
    id: "Draft / Concept Only (Needs revision/resizing)",
    title: "Draft / Concept Only",
    subtitle: "Needs revision/resizing before printing",
  },
];

export const DEFAULT_PURCHASE_INTENT_OPTIONS: PurchaseIntentOptionItem[] = [
  {
    id: "ready_to_buy",
    label: "Ready to Buy",
    description: "Prospect is ready to proceed with payment/contract now.",
    requiresDate: false,
    requiresNote: false,
    tone: "emerald",
  },
  {
    id: "buy_later_finishing_book",
    label: "Buy Later — Finishing Manuscript",
    description: "Wants to start once writing/drafting reaches target milestone.",
    requiresDate: true,
    dateLabel: "Expected Ready / Purchase Date",
    requiresNote: true,
    noteLabel: "Reason / Milestone Details",
    notePlaceholder: "e.g. Completing final chapters first week of next month",
    tone: "indigo",
  },
  {
    id: "buy_later_budget",
    label: "Buy Later — Budget / Funds Timeline",
    description: "Waiting for funds, paycheck, tax refund, or financing clearance.",
    requiresDate: true,
    dateLabel: "Expected Funds / Buy Date",
    requiresNote: true,
    noteLabel: "Budget Reason / Notes",
    notePlaceholder: "e.g. Waiting for quarterly bonus / funds clearing on 15th",
    tone: "amber",
  },
  {
    id: "buy_later_decision",
    label: "Buy Later — Discussing / Reviewing Proposal",
    description: "Needs time to consult family, business partner, or compare scope.",
    requiresDate: true,
    dateLabel: "Follow-up Decision Date",
    requiresNote: true,
    noteLabel: "Decision Context / Reason",
    notePlaceholder: "e.g. Reviewing payment plan options with spouse / board",
    tone: "amber",
  },
  {
    id: "exploring_research",
    label: "Exploring / Gathering Quotes",
    description: "Early inquiry stage; collecting pricing and options.",
    requiresDate: false,
    requiresNote: true,
    noteLabel: "Prospect Context / Interest Note",
    notePlaceholder: "e.g. Comparing editing vs full package pricing",
    tone: "slate",
  },
  {
    id: "other_later",
    label: "Other / Custom Reason",
    description: "Specify custom timing and purchase intent reason.",
    requiresDate: true,
    dateLabel: "Target Date (Optional)",
    requiresNote: true,
    noteLabel: "Reason / Notes",
    notePlaceholder: "Specify reason for buying later or custom timeline...",
    tone: "rose",
  },
];

export const DEFAULT_PIPELINE_STAGES: PipelineStageConfigItem[] = [
  {
    id: "Hot Assigned",
    label: "Active Follow-up",
    category: "active",
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    id: "Drafting / Cold Snooze",
    label: "Drafting / Cold Snooze",
    category: "snooze",
    color: "bg-slate-100 text-slate-700 border-slate-300",
  },
  {
    id: "Closed-Won",
    label: "Closed-Won",
    category: "won",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
];

export function parseGenres(raw?: string | null): string[] {
  if (!raw) return DEFAULT_GENRES;
  try {
    if (raw.trim().startsWith("[")) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } else {
      const list = raw.split(",").map(s => s.trim()).filter(Boolean);
      if (list.length > 0) return list;
    }
  } catch {}
  return DEFAULT_GENRES;
}

export function parsePublishingFormats(raw?: string | null): string[] {
  if (!raw) return DEFAULT_PUBLISHING_FORMATS;
  try {
    if (raw.trim().startsWith("[")) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } else {
      const list = raw.split(",").map(s => s.trim()).filter(Boolean);
      if (list.length > 0) return list;
    }
  } catch {}
  return DEFAULT_PUBLISHING_FORMATS;
}

export function parsePublishingPlatforms(raw?: string | null): string[] {
  if (!raw) return DEFAULT_PUBLISHING_PLATFORMS;
  try {
    if (raw.trim().startsWith("[")) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed.map(String).filter(Boolean);
    } else {
      const list = raw.split(",").map(s => s.trim()).filter(Boolean);
      if (list.length > 0) return list;
    }
  } catch {}
  return DEFAULT_PUBLISHING_PLATFORMS;
}

export function parseBookStageCategories(raw?: string | null): BookStageCategoryItem[] {
  if (!raw) return DEFAULT_BOOK_STAGE_CATEGORIES;
  try {
    if (raw.trim().startsWith("[")) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
          .filter((c: any) => c && (c.name || c.title))
          .map((c: any, idx: number) => ({
            id: String(c.id || `cat-${idx}-${(c.name || c.title).toLowerCase().replace(/\W+/g, "_")}`),
            name: String(c.name || c.title).trim(),
            options: Array.isArray(c.options) ? c.options.map(String).filter(Boolean) : [],
          }));
      }
    }
  } catch {}
  return DEFAULT_BOOK_STAGE_CATEGORIES;
}

export function parsePublishingServices(raw?: string | null): string[] {
  if (!raw) return DEFAULT_PUBLISHING_SERVICES;
  try {
    if (raw.trim().startsWith("[")) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } else {
      const list = raw.split(",").map(s => s.trim()).filter(Boolean);
      if (list.length > 0) return list;
    }
  } catch {}
  return DEFAULT_PUBLISHING_SERVICES;
}

export function parsePurchaseIntentOptions(raw?: string | null): PurchaseIntentOptionItem[] {
  if (!raw) return DEFAULT_PURCHASE_INTENT_OPTIONS;
  try {
    if (raw.trim().startsWith("[")) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
          .filter((item: any) => item && (item.label || item.title || typeof item === "string"))
          .map((item: any, idx: number) => {
            if (typeof item === "string") {
              return {
                id: `intent-${idx}`,
                label: item,
                requiresDate: false,
                requiresNote: false,
                tone: "slate" as const,
              };
            }
            return {
              id: String(item.id || `intent-${idx}`),
              label: String(item.label || item.title || "Custom Option").trim(),
              description: item.description ? String(item.description) : undefined,
              requiresDate: Boolean(item.requiresDate),
              dateLabel: item.dateLabel ? String(item.dateLabel) : "Target Date",
              requiresNote: Boolean(item.requiresNote),
              noteLabel: item.noteLabel ? String(item.noteLabel) : "Reason / Note",
              notePlaceholder: item.notePlaceholder ? String(item.notePlaceholder) : "Enter reason or timeline notes...",
              tone: (["emerald", "indigo", "amber", "slate", "rose"].includes(item.tone) ? item.tone : "slate") as PurchaseIntentOptionItem["tone"],
            };
          });
      }
    }
  } catch {}
  return DEFAULT_PURCHASE_INTENT_OPTIONS;
}

export function parseBookCoverStatuses(raw?: string | null): BookCoverOptionItem[] {
  if (!raw) return DEFAULT_BOOK_COVER_STATUSES;
  try {
    if (raw.trim().startsWith("[")) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item: any) => {
          if (typeof item === "string") {
            return { id: item, title: item, subtitle: "Custom option" };
          }
          return {
            id: item.id || item.title || "Custom",
            title: item.title || item.id || "Custom",
            subtitle: item.subtitle || "",
          };
        });
      }
    } else {
      const list = raw.split(",").map(s => s.trim()).filter(Boolean);
      if (list.length > 0) {
        return list.map(item => ({ id: item, title: item, subtitle: "" }));
      }
    }
  } catch {}
  return DEFAULT_BOOK_COVER_STATUSES;
}

export function parsePipelineStages(raw?: string | null): PipelineStageConfigItem[] {
  if (!raw) return DEFAULT_PIPELINE_STAGES;
  try {
    if (raw.trim().startsWith("[")) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item: any) => {
          if (typeof item === "string") {
            return {
              id: item,
              label: item,
              category: "active" as const,
              color: "bg-indigo-50 text-indigo-700 border-indigo-200",
            };
          }
          return {
            id: item.id || item.label || "Custom Stage",
            label: item.label || item.id || "Custom Stage",
            category: (item.category === "won" || item.category === "snooze") ? item.category : "active",
            color: item.color || (
              item.category === "won"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : item.category === "snooze"
                ? "bg-slate-100 text-slate-700 border-slate-300"
                : "bg-indigo-50 text-indigo-700 border-indigo-200"
            ),
          };
        });
      }
    } else {
      const list = raw.split(",").map(s => s.trim()).filter(Boolean);
      if (list.length > 0) {
        return list.map(item => ({
          id: item,
          label: item,
          category: "active" as const,
          color: "bg-indigo-50 text-indigo-700 border-indigo-200",
        }));
      }
    }
  } catch {}
  return DEFAULT_PIPELINE_STAGES;
}
