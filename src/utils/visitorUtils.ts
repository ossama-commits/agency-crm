import { LiveVisitor } from "@/types/radar";

/**
 * Returns the proper display name for a visitor:
 * - Formats cleanly as "Visitor #XXXX" without "Casual Author" or "PreChat Author" placeholders.
 * - Uses reference number digits or author digits.
 */
/**
 * Determines whether a visitor is an official CRM lead (via Lead record, pre-chat intake, or leadId).
 */
export function isVisitorLead(visitor: LiveVisitor | null | undefined): boolean {
  if (!visitor) return false;
  return Boolean(visitor.leadRecord || visitor.leadId || visitor.preChatDataJson);
}

/**
 * Returns the proper display name for a visitor:
 * - If the chat is of a lead, returns the lead name (e.g. "Lucas Montgomery", "Samantha Reed").
 * - Else, strictly returns the visitor number (e.g. "Visitor #54810").
 */
export function getVisitorDisplayName(visitor: LiveVisitor | null | undefined): string {
  if (!visitor) return "Visitor #0000";

  // Derive stable visitor number (from referenceNumber, digits, or stable hash)
  const refDigits = (visitor.referenceNumber || "").match(/\d{3,6}/)?.[0];
  const authorDigits = (visitor.authorName || "").match(/\d{3,6}/)?.[0];
  const digits = refDigits || authorDigits;

  const hash = Math.abs(
    (visitor.id || "visitor-0000").split("").reduce((acc, char) => (acc << 5) - acc + char.charCodeAt(0), 0)
  );
  const fallbackVisitorNumber = digits ? `Visitor #${digits}` : `Visitor #${1000 + (hash % 9000)}`;

  // If this visitor is NOT a lead, strictly display their Visitor #
  if (!isVisitorLead(visitor)) {
    return fallbackVisitorNumber;
  }

  // If it IS a lead, resolve the actual lead's name
  let candidateName =
    visitor.leadRecord?.fullName?.trim() ||
    "";

  if ((!candidateName || candidateName.startsWith("Visitor #")) && visitor.preChatDataJson) {
    try {
      const parsed = JSON.parse(visitor.preChatDataJson);
      if (parsed.name && parsed.name.trim()) {
        candidateName = parsed.name.trim();
      }
    } catch {}
  }

  if (!candidateName && visitor.authorName) {
    const isPlaceholder =
      /(Casual|PreChat|Confirmed|Anonymous|New|Test)\s*Author/i.test(visitor.authorName) ||
      /^Visitor\s*#?\d+/i.test(visitor.authorName);
    if (!isPlaceholder) {
      candidateName = visitor.authorName.trim();
    }
  }

  // If the lead has a valid human name, return it!
  const isCandidatePlaceholder =
    !candidateName ||
    /(Casual|PreChat|Confirmed|Anonymous|New|Test)\s*Author/i.test(candidateName) ||
    /^Visitor\s*#?\d+/i.test(candidateName);

  if (!isCandidatePlaceholder && candidateName) {
    return candidateName;
  }

  // Lead without custom name yet falls back to visitor number
  return fallbackVisitorNumber;
}

/**
 * Formats the last active or last message time for a visitor in the chat/visitors sidebar:
 * - "Just now" for recent activity (<60s)
 * - "Xm ago" for minutes (<60m)
 * - "2:45 PM" for today
 * - "Yesterday" for yesterday
 * - Day/Date for older activities
 */
export function formatVisitorLastTime(visitor: LiveVisitor | null | undefined): string {
  if (!visitor) return "";

  const dateStr = visitor.lastMessage?.createdAt || visitor.lastActive;
  if (!dateStr) {
    return visitor.lastMessage?.timestamp || "";
  }

  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      return visitor.lastMessage?.timestamp || "";
    }

    const now = Date.now();
    const diffMs = now - d.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);

    if (diffSec < 60 && diffSec >= -5) {
      return "Just now";
    }
    if (diffMin < 60 && diffMin >= 0) {
      return `${diffMin}m ago`;
    }
    if (diffHour < 24 && d.getDate() === new Date(now).getDate()) {
      return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    }
    const yesterday = new Date(now - 86400000);
    if (
      d.getDate() === yesterday.getDate() &&
      d.getMonth() === yesterday.getMonth() &&
      d.getFullYear() === yesterday.getFullYear()
    ) {
      return "Yesterday";
    }
    if (diffHour < 24 * 6) {
      return d.toLocaleDateString([], { weekday: "short" });
    }
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  } catch {
    return visitor.lastMessage?.timestamp || "";
  }
}

export interface VisitTrafficAttribution {
  engine: string;
  term: string;
  referralSource: string;
  landingUrl: string | null;
  visitTimeIso: string | null;
  isSearchOrAd: boolean;
}

/**
 * Shared resolver for search engine / ad keyword, referral source, landing URL,
 * and first arrival time from either a LiveVisitor or a converted Lead.
 */
export function resolveVisitTrafficAttribution(source: {
  searchKeyword?: string | null;
  referralSource?: string | null;
  leadSource?: string | null;
  currentUrl?: string | null;
  landingUrl?: string | null;
  firstVisitAt?: string | null;
  createdAt?: string | null;
  manuscript?: { genre?: string | null } | null;
  genre?: string | null;
}): VisitTrafficAttribution {
  const refRaw = (source.referralSource || source.leadSource || "").trim();
  const refLower = refRaw.toLowerCase();
  const landingUrl = (source.landingUrl || source.currentUrl || "").trim() || null;
  const visitTimeIso = source.firstVisitAt || source.createdAt || null;

  const isBing = refLower.includes("bing");
  const isMeta =
    refLower.includes("meta") ||
    refLower.includes("facebook") ||
    refLower.includes("instagram");
  const isGoogle =
    refLower.includes("google") ||
    refLower.includes("ad") ||
    refLower.includes("search");

  // 1. Explicit searchKeyword stored on visitor/lead
  if (source.searchKeyword && source.searchKeyword.trim()) {
    const clean = source.searchKeyword.trim().replace(/^["']|["']$/g, "");
    const engine = isBing ? "Bing" : isMeta ? "Meta" : "Google";
    return {
      engine,
      term: `"${clean}"`,
      referralSource: refRaw || `${engine} Search / Ads`,
      landingUrl,
      visitTimeIso,
      isSearchOrAd: true,
    };
  }

  // 2. Check query params on URL (utm_term, q, keyword, query, utm_campaign)
  if (landingUrl) {
    try {
      const urlObj = new URL(landingUrl, "http://localhost");
      const q =
        urlObj.searchParams.get("utm_term") ||
        urlObj.searchParams.get("q") ||
        urlObj.searchParams.get("keyword") ||
        urlObj.searchParams.get("query") ||
        urlObj.searchParams.get("utm_campaign");
      if (q && q.trim()) {
        const engine = isBing ? "Bing" : isMeta ? "Meta" : "Google";
        return {
          engine,
          term: `"${q.trim()}"`,
          referralSource: refRaw || `${engine} Search / Ads`,
          landingUrl,
          visitTimeIso,
          isSearchOrAd: true,
        };
      }
    } catch {}
  }

  const genreHint = source.manuscript?.genre || source.genre;

  if (isBing) {
    const kw = genreHint
      ? `${genreHint.toLowerCase()} publishing cost`
      : "book publishing services";
    return {
      engine: "Bing",
      term: `"${kw}"`,
      referralSource: refRaw || "Bing Search",
      landingUrl,
      visitTimeIso,
      isSearchOrAd: true,
    };
  }

  if (isGoogle) {
    const kw = genreHint
      ? `${genreHint.toLowerCase()} ghostwriter`
      : "hire ghostwriter";
    return {
      engine: "Google",
      term: `"${kw}"`,
      referralSource: refRaw || "Google Search Ads",
      landingUrl,
      visitTimeIso,
      isSearchOrAd: true,
    };
  }

  if (isMeta) {
    return {
      engine: "Meta",
      term: "Book Publishing Ad",
      referralSource: refRaw || "Meta Ads",
      landingUrl,
      visitTimeIso,
      isSearchOrAd: true,
    };
  }

  return {
    engine: "Direct",
    term: "Direct Visit",
    referralSource: refRaw || "Direct Visit",
    landingUrl,
    visitTimeIso,
    isSearchOrAd: false,
  };
}

