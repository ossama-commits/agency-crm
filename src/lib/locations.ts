export type SupportedCountry = "United States" | "Canada" | "United Kingdom" | "Other / International";

export interface RegionOption {
  name: string;
  code: string;
  tz: string;
  ianaZone: string;
}

export const SUPPORTED_COUNTRIES: {
  value: SupportedCountry;
  label: string;
  flag: string;
  phonePlaceholder: string;
  regionLabel: string;
}[] = [
  {
    value: "United States",
    label: "United States (USA)",
    flag: "🇺🇸",
    phonePlaceholder: "e.g. +1 512 555 0199",
    regionLabel: "State",
  },
  {
    value: "Canada",
    label: "Canada",
    flag: "🇨🇦",
    phonePlaceholder: "e.g. +1 416 555 0144",
    regionLabel: "Province / Territory",
  },
  {
    value: "United Kingdom",
    label: "United Kingdom (UK)",
    flag: "🇬🇧",
    phonePlaceholder: "e.g. +44 20 7946 0199",
    regionLabel: "Nation / Region",
  },
  {
    value: "Other / International",
    label: "Other / International",
    flag: "🌍",
    phonePlaceholder: "e.g. +61 2 5550 0199",
    regionLabel: "State / Region",
  },
];

export const US_STATES: RegionOption[] = [
  { name: "Alabama", code: "AL", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Alaska", code: "AK", tz: "AKDT (Alaska Time)", ianaZone: "America/Anchorage" },
  { name: "Arizona", code: "AZ", tz: "MST (Arizona — No DST)", ianaZone: "America/Phoenix" },
  { name: "Arkansas", code: "AR", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "California", code: "CA", tz: "PDT (Pacific Time)", ianaZone: "America/Los_Angeles" },
  { name: "Colorado", code: "CO", tz: "MDT (Mountain Time)", ianaZone: "America/Denver" },
  { name: "Connecticut", code: "CT", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Delaware", code: "DE", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "District of Columbia", code: "DC", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Florida", code: "FL", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Georgia", code: "GA", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Hawaii", code: "HI", tz: "HST (Hawaii Time)", ianaZone: "Pacific/Honolulu" },
  { name: "Idaho", code: "ID", tz: "MDT (Mountain Time)", ianaZone: "America/Denver" },
  { name: "Illinois", code: "IL", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Indiana", code: "IN", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Iowa", code: "IA", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Kansas", code: "KS", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Kentucky", code: "KY", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Louisiana", code: "LA", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Maine", code: "ME", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Maryland", code: "MD", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Massachusetts", code: "MA", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Michigan", code: "MI", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Minnesota", code: "MN", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Mississippi", code: "MS", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Missouri", code: "MO", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Montana", code: "MT", tz: "MDT (Mountain Time)", ianaZone: "America/Denver" },
  { name: "Nebraska", code: "NE", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Nevada", code: "NV", tz: "PDT (Pacific Time)", ianaZone: "America/Los_Angeles" },
  { name: "New Hampshire", code: "NH", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "New Jersey", code: "NJ", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "New Mexico", code: "NM", tz: "MDT (Mountain Time)", ianaZone: "America/Denver" },
  { name: "New York", code: "NY", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "North Carolina", code: "NC", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "North Dakota", code: "ND", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Ohio", code: "OH", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Oklahoma", code: "OK", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Oregon", code: "OR", tz: "PDT (Pacific Time)", ianaZone: "America/Los_Angeles" },
  { name: "Pennsylvania", code: "PA", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Rhode Island", code: "RI", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "South Carolina", code: "SC", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "South Dakota", code: "SD", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Tennessee", code: "TN", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Texas", code: "TX", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Utah", code: "UT", tz: "MDT (Mountain Time)", ianaZone: "America/Denver" },
  { name: "Vermont", code: "VT", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Virginia", code: "VA", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Washington", code: "WA", tz: "PDT (Pacific Time)", ianaZone: "America/Los_Angeles" },
  { name: "West Virginia", code: "WV", tz: "EDT (Eastern Time)", ianaZone: "America/New_York" },
  { name: "Wisconsin", code: "WI", tz: "CDT (Central Time)", ianaZone: "America/Chicago" },
  { name: "Wyoming", code: "WY", tz: "MDT (Mountain Time)", ianaZone: "America/Denver" },
];

export const CANADA_PROVINCES: RegionOption[] = [
  { name: "Alberta", code: "AB", tz: "MDT (Mountain Time)", ianaZone: "America/Edmonton" },
  { name: "British Columbia", code: "BC", tz: "PDT (Pacific Time)", ianaZone: "America/Vancouver" },
  { name: "Manitoba", code: "MB", tz: "CDT (Central Time)", ianaZone: "America/Winnipeg" },
  { name: "New Brunswick", code: "NB", tz: "ADT (Atlantic Time — Canada)", ianaZone: "America/Moncton" },
  { name: "Newfoundland and Labrador", code: "NL", tz: "NDT (Newfoundland Time — Canada)", ianaZone: "America/St_Johns" },
  { name: "Northwest Territories", code: "NT", tz: "MDT (Mountain Time)", ianaZone: "America/Yellowknife" },
  { name: "Nova Scotia", code: "NS", tz: "ADT (Atlantic Time — Canada)", ianaZone: "America/Halifax" },
  { name: "Nunavut", code: "NU", tz: "EDT (Eastern Time)", ianaZone: "America/Iqaluit" },
  { name: "Ontario", code: "ON", tz: "EDT (Eastern Time)", ianaZone: "America/Toronto" },
  { name: "Prince Edward Island", code: "PE", tz: "ADT (Atlantic Time — Canada)", ianaZone: "America/Halifax" },
  { name: "Quebec", code: "QC", tz: "EDT (Eastern Time)", ianaZone: "America/Toronto" },
  { name: "Saskatchewan", code: "SK", tz: "CST (Saskatchewan — No DST)", ianaZone: "America/Regina" },
  { name: "Yukon", code: "YT", tz: "MST (Yukon Time — No DST)", ianaZone: "America/Whitehorse" },
];

export const UK_REGIONS: RegionOption[] = [
  { name: "England", code: "ENG", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
  { name: "Scotland", code: "SCT", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
  { name: "Wales", code: "WLS", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
  { name: "Northern Ireland", code: "NIR", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
  { name: "Greater London", code: "LDN", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
  { name: "South East England", code: "SEE", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
  { name: "South West England", code: "SWE", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
  { name: "North West England (Manchester / Liverpool)", code: "NWE", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
  { name: "North East England", code: "NEE", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
  { name: "West Midlands (Birmingham)", code: "WMD", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
  { name: "East Midlands", code: "EMD", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
  { name: "Yorkshire and the Humber", code: "YRK", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
  { name: "East of England", code: "EOE", tz: "GMT / BST (United Kingdom — London)", ianaZone: "Europe/London" },
];

export const TIMEZONE_OPTIONS: string[] = [
  "EDT (Eastern Time)",
  "CDT (Central Time)",
  "MDT (Mountain Time)",
  "MST (Arizona — No DST)",
  "PDT (Pacific Time)",
  "ADT (Atlantic Time — Canada)",
  "NDT (Newfoundland Time — Canada)",
  "CST (Saskatchewan — No DST)",
  "MST (Yukon Time — No DST)",
  "AKDT (Alaska Time)",
  "HST (Hawaii Time)",
  "GMT / BST (United Kingdom — London)",
  "UTC (Coordinated Universal Time)",
  "CET / CEST (Central Europe)",
  "PKT (Pakistan Standard Time)",
  "IST (India Standard Time)",
  "AEST (Australian Eastern Time)",
];

export function getRegionsForCountry(country?: string | null): RegionOption[] {
  const c = (country || "").trim().toLowerCase();
  if (c === "canada" || c === "ca") return CANADA_PROVINCES;
  if (c === "united kingdom" || c === "uk" || c === "gb" || c === "great britain") return UK_REGIONS;
  if (c === "other / international" || c === "other" || c === "international") return [];
  return US_STATES;
}

export function inferCountryFromLocation(
  country?: string | null,
  state?: string | null,
  timeZone?: string | null,
  phoneNumber?: string | null
): SupportedCountry {
  const c = (country || "").trim();
  if (c) {
    const low = c.toLowerCase();
    if (low === "canada" || low === "ca") return "Canada";
    if (low === "united kingdom" || low === "uk" || low === "gb" || low === "great britain" || low === "england") {
      return "United Kingdom";
    }
    if (low === "united states" || low === "usa" || low === "us") return "United States";
    return "Other / International";
  }

  const st = (state || "").trim().toLowerCase();
  if (st) {
    if (st.includes("canada") || st.endsWith(", ca")) return "Canada";
    if (
      st.includes("united kingdom") ||
      st.includes(", uk") ||
      st.includes(", gb") ||
      UK_REGIONS.some((r) => r.name.toLowerCase() === st || r.code.toLowerCase() === st)
    ) {
      return "United Kingdom";
    }
    if (CANADA_PROVINCES.some((p) => p.name.toLowerCase() === st || p.code.toLowerCase() === st)) {
      return "Canada";
    }
    if (US_STATES.some((s) => s.name.toLowerCase() === st || s.code.toLowerCase() === st)) {
      return "United States";
    }
  }

  const digits = (phoneNumber || "").replace(/\D/g, "");
  if (digits.startsWith("44")) return "United Kingdom";

  const tz = (timeZone || "").trim().toLowerCase();
  if (tz.includes("london") || tz.includes("united kingdom") || tz === "gmt" || tz === "bst" || tz.startsWith("gmt / bst")) {
    return "United Kingdom";
  }
  if (tz.includes("canada") || tz.includes("atlantic") || tz.includes("newfoundland") || tz.includes("saskatchewan") || tz.includes("yukon")) {
    return "Canada";
  }

  return "United States";
}

export function formatLeadLocationDisplay(
  city?: string | null,
  state?: string | null,
  country?: string | null,
  timeZone?: string | null,
  phoneNumber?: string | null
): string {
  const cleanState = (state || "").trim();
  const cleanCity = (city || "").trim();
  let countryLabel = (country || "").trim();
  if (!countryLabel && (cleanState || cleanCity || timeZone)) {
    const inferred = inferCountryFromLocation(country, cleanState, timeZone, phoneNumber);
    countryLabel = inferred === "Other / International" ? "" : inferred;
  }
  const parts = [cleanCity, cleanState, countryLabel].filter(Boolean);
  // Deduplicate adjacent identical labels (e.g., England + United Kingdom is fine; UK + UK deduped)
  const deduped: string[] = [];
  for (const p of parts) {
    if (!deduped.some((existing) => existing.toLowerCase() === p.toLowerCase())) {
      deduped.push(p);
    }
  }
  return deduped.join(", ") || "Not specified";
}
