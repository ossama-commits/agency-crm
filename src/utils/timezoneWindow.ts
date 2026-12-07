/**
 * Time-zone resolution and calling/messaging window evaluation utilities.
 * Shared across Call, Text/SMS, and Email campaigns on client and server.
 * Supports United States, Canada, United Kingdom, and International zones.
 */

const TZ_MAP: Record<string, string> = {
  // United States & Canada Eastern / Central / Mountain / Pacific
  EST: "America/New_York",
  EDT: "America/New_York",
  ET: "America/New_York",
  CST: "America/Chicago",
  CDT: "America/Chicago",
  CT: "America/Chicago",
  MST: "America/Denver",
  MDT: "America/Denver",
  MT: "America/Denver",
  PST: "America/Los_Angeles",
  PDT: "America/Los_Angeles",
  PT: "America/Los_Angeles",
  AKST: "America/Anchorage",
  AKDT: "America/Anchorage",
  HST: "Pacific/Honolulu",

  // Canada Atlantic / Newfoundland / Saskatchewan / Yukon
  AST: "America/Halifax",
  ADT: "America/Halifax",
  AT: "America/Halifax",
  NST: "America/St_Johns",
  NDT: "America/St_Johns",
  NT: "America/St_Johns",

  // United Kingdom & Europe
  GMT: "Europe/London",
  BST: "Europe/London",
  UK: "Europe/London",
  GB: "Europe/London",
  UTC: "UTC",
  CET: "Europe/Berlin",
  CEST: "Europe/Berlin",

  // Global
  PKT: "Asia/Karachi",
  IST: "Asia/Kolkata",
  AEST: "Australia/Sydney",
  AEDT: "Australia/Sydney",
};

const STATE_TZ_MAP: Record<string, string> = {
  // United States (Codes + Full Names)
  NY: "America/New_York", "NEW YORK": "America/New_York",
  NJ: "America/New_York", "NEW JERSEY": "America/New_York",
  PA: "America/New_York", PENNSYLVANIA: "America/New_York",
  MA: "America/New_York", MASSACHUSETTS: "America/New_York",
  FL: "America/New_York", FLORIDA: "America/New_York",
  GA: "America/New_York", GEORGIA: "America/New_York",
  NC: "America/New_York", "NORTH CAROLINA": "America/New_York",
  SC: "America/New_York", "SOUTH CAROLINA": "America/New_York",
  VA: "America/New_York", VIRGINIA: "America/New_York",
  MD: "America/New_York", MARYLAND: "America/New_York",
  DE: "America/New_York", DELAWARE: "America/New_York",
  OH: "America/New_York", OHIO: "America/New_York",
  MI: "America/New_York", MICHIGAN: "America/New_York",
  CT: "America/New_York", CONNECTICUT: "America/New_York",
  DC: "America/New_York", "DISTRICT OF COLUMBIA": "America/New_York",
  ME: "America/New_York", MAINE: "America/New_York",
  NH: "America/New_York", "NEW HAMPSHIRE": "America/New_York",
  VT: "America/New_York", VERMONT: "America/New_York",
  RI: "America/New_York", "RHODE ISLAND": "America/New_York",
  WV: "America/New_York", "WEST VIRGINIA": "America/New_York",
  IN: "America/New_York", INDIANA: "America/New_York",
  KY: "America/New_York", KENTUCKY: "America/New_York",
  TX: "America/Chicago", TEXAS: "America/Chicago",
  IL: "America/Chicago", ILLINOIS: "America/Chicago",
  MN: "America/Chicago", MINNESOTA: "America/Chicago",
  MO: "America/Chicago", MISSOURI: "America/Chicago",
  WI: "America/Chicago", WISCONSIN: "America/Chicago",
  TN: "America/Chicago", TENNESSEE: "America/Chicago",
  LA: "America/Chicago", LOUISIANA: "America/Chicago",
  AL: "America/Chicago", ALABAMA: "America/Chicago",
  OK: "America/Chicago", OKLAHOMA: "America/Chicago",
  AR: "America/Chicago", ARKANSAS: "America/Chicago",
  IA: "America/Chicago", IOWA: "America/Chicago",
  KS: "America/Chicago", KANSAS: "America/Chicago",
  MS: "America/Chicago", MISSISSIPPI: "America/Chicago",
  NE: "America/Chicago", NEBRASKA: "America/Chicago",
  ND: "America/Chicago", "NORTH DAKOTA": "America/Chicago",
  SD: "America/Chicago", "SOUTH DAKOTA": "America/Chicago",
  CO: "America/Denver", COLORADO: "America/Denver",
  AZ: "America/Phoenix", ARIZONA: "America/Phoenix",
  UT: "America/Denver", UTAH: "America/Denver",
  NM: "America/Denver", "NEW MEXICO": "America/Denver",
  MT: "America/Denver", MONTANA: "America/Denver",
  WY: "America/Denver", WYOMING: "America/Denver",
  ID: "America/Denver", IDAHO: "America/Denver",
  NV: "America/Los_Angeles", NEVADA: "America/Los_Angeles",
  CA: "America/Los_Angeles", CALIFORNIA: "America/Los_Angeles",
  WA: "America/Los_Angeles", WASHINGTON: "America/Los_Angeles",
  OR: "America/Los_Angeles", OREGON: "America/Los_Angeles",
  HI: "Pacific/Honolulu", HAWAII: "Pacific/Honolulu",
  AK: "America/Anchorage", ALASKA: "America/Anchorage",

  // Canada Provinces & Territories
  ON: "America/Toronto", ONTARIO: "America/Toronto",
  QC: "America/Toronto", QUEBEC: "America/Toronto",
  BC: "America/Vancouver", "BRITISH COLUMBIA": "America/Vancouver",
  AB: "America/Edmonton", ALBERTA: "America/Edmonton",
  MB: "America/Winnipeg", MANITOBA: "America/Winnipeg",
  SK: "America/Regina", SASKATCHEWAN: "America/Regina",
  NS: "America/Halifax", "NOVA SCOTIA": "America/Halifax",
  NB: "America/Moncton", "NEW BRUNSWICK": "America/Moncton",
  PE: "America/Halifax", "PRINCE EDWARD ISLAND": "America/Halifax",
  NL: "America/St_Johns", "NEWFOUNDLAND AND LABRADOR": "America/St_Johns", NEWFOUNDLAND: "America/St_Johns",
  YT: "America/Whitehorse", YUKON: "America/Whitehorse",
  NT: "America/Yellowknife", "NORTHWEST TERRITORIES": "America/Yellowknife",
  NU: "America/Iqaluit", NUNAVUT: "America/Iqaluit",

  // United Kingdom Nations & Regions
  UK: "Europe/London",
  GB: "Europe/London",
  "UNITED KINGDOM": "Europe/London",
  ENG: "Europe/London", ENGLAND: "Europe/London",
  SCT: "Europe/London", SCOTLAND: "Europe/London",
  WLS: "Europe/London", WALES: "Europe/London",
  NIR: "Europe/London", "NORTHERN IRELAND": "Europe/London",
  LDN: "Europe/London", "GREATER LONDON": "Europe/London", LONDON: "Europe/London",
  SEE: "Europe/London", "SOUTH EAST ENGLAND": "Europe/London",
  SWE: "Europe/London", "SOUTH WEST ENGLAND": "Europe/London",
  NWE: "Europe/London", "NORTH WEST ENGLAND": "Europe/London",
  NEE: "Europe/London", "NORTH EAST ENGLAND": "Europe/London",
  WMD: "Europe/London", "WEST MIDLANDS": "Europe/London",
  EMD: "Europe/London", "EAST MIDLANDS": "Europe/London",
  YRK: "Europe/London", YORKSHIRE: "Europe/London",
  EOE: "Europe/London", "EAST OF ENGLAND": "Europe/London",
};

const AREA_CODE_TZ_PREFIXES: Record<string, string> = {
  // US Eastern
  "212": "America/New_York", "646": "America/New_York", "917": "America/New_York",
  "305": "America/New_York", "786": "America/New_York", "404": "America/New_York",
  "617": "America/New_York", "302": "America/New_York", "202": "America/New_York",
  "704": "America/New_York", "407": "America/New_York", "813": "America/New_York",
  // US Central
  "312": "America/Chicago", "214": "America/Chicago", "469": "America/Chicago",
  "713": "America/Chicago", "281": "America/Chicago", "512": "America/Chicago",
  "615": "America/Chicago", "504": "America/Chicago", "314": "America/Chicago",
  // US Mountain
  "303": "America/Denver", "720": "America/Denver", "602": "America/Phoenix",
  "480": "America/Phoenix", "801": "America/Denver", "505": "America/Denver",
  // US Pacific
  "213": "America/Los_Angeles", "310": "America/Los_Angeles", "415": "America/Los_Angeles",
  "619": "America/Los_Angeles", "408": "America/Los_Angeles", "206": "America/Los_Angeles",
  "503": "America/Los_Angeles", "702": "America/Los_Angeles",

  // Canada Area Codes (+1 NANP)
  "416": "America/Toronto", "647": "America/Toronto", "437": "America/Toronto",
  "905": "America/Toronto", "289": "America/Toronto", "365": "America/Toronto",
  "613": "America/Toronto", "343": "America/Toronto", "519": "America/Toronto",
  "226": "America/Toronto", "548": "America/Toronto", "705": "America/Toronto",
  "249": "America/Toronto", "807": "America/Toronto",
  "514": "America/Toronto", "438": "America/Toronto", "450": "America/Toronto",
  "579": "America/Toronto", "418": "America/Toronto", "581": "America/Toronto",
  "819": "America/Toronto", "873": "America/Toronto",
  "604": "America/Vancouver", "778": "America/Vancouver", "236": "America/Vancouver",
  "672": "America/Vancouver", "250": "America/Vancouver",
  "403": "America/Edmonton", "587": "America/Edmonton", "825": "America/Edmonton",
  "780": "America/Edmonton", "368": "America/Edmonton",
  "204": "America/Winnipeg", "431": "America/Winnipeg",
  "306": "America/Regina", "639": "America/Regina",
  "506": "America/Moncton",
  "902": "America/Halifax", "782": "America/Halifax",
  "709": "America/St_Johns",
  "867": "America/Yellowknife",
};

export function resolveLeadIanaTimeZone(params: {
  timeZone?: string | null;
  locationState?: string | null;
  locationCountry?: string | null;
  locationStateOrCountry?: string | null;
  phoneNumber?: string | null;
}): string {
  const rawTz = (params.timeZone || "").trim();
  if (rawTz) {
    const upper = rawTz.toUpperCase();
    // Exact or phrase-aware match first
    if (upper.includes("LONDON") || upper.includes("UNITED KINGDOM") || upper.includes("GMT / BST")) {
      return "Europe/London";
    }
    if (upper.includes("NEWFOUNDLAND")) return "America/St_Johns";
    if (upper.includes("ATLANTIC")) return "America/Halifax";
    if (upper.includes("SASKATCHEWAN")) return "America/Regina";
    if (upper.includes("YUKON")) return "America/Whitehorse";
    if (upper.includes("ARIZONA")) return "America/Phoenix";
    if (upper.includes("TORONTO")) return "America/Toronto";
    if (upper.includes("VANCOUVER")) return "America/Vancouver";
    if (upper.includes("EDMONTON")) return "America/Edmonton";
    if (upper.includes("WINNIPEG")) return "America/Winnipeg";
    if (upper.includes("HALIFAX")) return "America/Halifax";

    if (TZ_MAP[upper]) return TZ_MAP[upper];

    // Check leading code token, e.g. "EDT (Eastern Time)" -> "EDT"
    const leadToken = upper.split(/[\s(/]+/)[0];
    if (leadToken && TZ_MAP[leadToken]) return TZ_MAP[leadToken];

    if (rawTz.includes("/")) {
      try {
        Intl.DateTimeFormat(undefined, { timeZone: rawTz });
        return rawTz;
      } catch {
        // fallback below
      }
    }
  }

  // Try matching State/Province/Region name or code cleanly
  const rawState = (params.locationState || params.locationStateOrCountry || "").trim();
  if (rawState) {
    const upperFull = rawState.toUpperCase();
    if (STATE_TZ_MAP[upperFull]) return STATE_TZ_MAP[upperFull];

    const primarySegment = upperFull.split(",")[0].split("(")[0].trim();
    if (STATE_TZ_MAP[primarySegment]) return STATE_TZ_MAP[primarySegment];

    const shortCode = primarySegment.slice(0, 2);
    if (STATE_TZ_MAP[shortCode]) return STATE_TZ_MAP[shortCode];
  }

  // Country-level check (e.g. UK)
  const rawCountry = (params.locationCountry || params.locationStateOrCountry || "").trim().toUpperCase();
  if (
    rawCountry === "UNITED KINGDOM" ||
    rawCountry === "UK" ||
    rawCountry === "GB" ||
    rawCountry.includes("UNITED KINGDOM") ||
    rawCountry.includes(", UK") ||
    rawCountry.includes(", GB")
  ) {
    return "Europe/London";
  }

  // Phone prefix resolution (+44 UK, +1 US/Canada area codes)
  const rawPhone = (params.phoneNumber || "").trim();
  const digits = rawPhone.replace(/\D/g, "");
  if (rawPhone.startsWith("+44") || (digits.startsWith("44") && digits.length >= 11)) {
    return "Europe/London";
  }

  const area = digits.length === 11 && digits.startsWith("1")
    ? digits.slice(1, 4)
    : digits.length >= 10
    ? digits.slice(0, 3)
    : "";
  if (area && AREA_CODE_TZ_PREFIXES[area]) return AREA_CODE_TZ_PREFIXES[area];

  return "America/New_York";
}

function parseHhMmToMinutes(hhmm?: string | null, fallbackMinutes = 9 * 60): number {
  if (!hhmm || !hhmm.includes(":")) return fallbackMinutes;
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return fallbackMinutes;
  return h * 60 + m;
}

export interface WindowCheckResult {
  ianaZone: string;
  localTimeLabel: string;
  localMinutesOfDay: number;
  isWeekend: boolean;
  inWindow: boolean;
  reason: string;
  minutesRemainingInWindow: number;
}

export function evaluateLeadTimeWindow(
  lead: {
    timeZone?: string | null;
    locationState?: string | null;
    locationCountry?: string | null;
    locationStateOrCountry?: string | null;
    phoneNumber?: string | null;
  },
  options?: {
    enabled?: boolean;
    windowStart?: string; // "09:00"
    windowEnd?: string;   // "18:00"
    skipWeekends?: boolean;
    now?: Date;
  }
): WindowCheckResult {
  const ianaZone = resolveLeadIanaTimeZone(lead);
  const now = options?.now || new Date();

  let hour = 12;
  let minute = 0;
  let weekdayShort = "Mon";
  let formattedClock = "12:00 PM";
  let tzShort = "";

  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: ianaZone,
      hour: "numeric",
      minute: "2-digit",
      hour12: false,
      weekday: "short",
      timeZoneName: "short",
    }).formatToParts(now);

    const hPart = parts.find((p) => p.type === "hour")?.value;
    const mPart = parts.find((p) => p.type === "minute")?.value;
    const wPart = parts.find((p) => p.type === "weekday")?.value;
    const tzPart = parts.find((p) => p.type === "timeZoneName")?.value;

    hour = Number(hPart ?? 12);
    if (hour === 24) hour = 0;
    minute = Number(mPart ?? 0);
    weekdayShort = wPart || "Mon";
    tzShort = tzPart || "";

    formattedClock = new Intl.DateTimeFormat("en-US", {
      timeZone: ianaZone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(now);
  } catch {
    hour = now.getHours();
    minute = now.getMinutes();
    formattedClock = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  const localMinutesOfDay = hour * 60 + minute;
  const isWeekend = weekdayShort === "Sat" || weekdayShort === "Sun";
  const localTimeLabel = `${formattedClock}${tzShort ? ` ${tzShort}` : ""}`;

  const enabled = options?.enabled !== false;
  const startMin = parseHhMmToMinutes(options?.windowStart, 9 * 60);
  const endMin = parseHhMmToMinutes(options?.windowEnd, 18 * 60);
  const skipWeekends = Boolean(options?.skipWeekends);

  if (!enabled) {
    return {
      ianaZone,
      localTimeLabel,
      localMinutesOfDay,
      isWeekend,
      inWindow: true,
      reason: "Window unrestricted",
      minutesRemainingInWindow: Math.max(0, endMin - localMinutesOfDay),
    };
  }

  if (skipWeekends && isWeekend) {
    return {
      ianaZone,
      localTimeLabel,
      localMinutesOfDay,
      isWeekend,
      inWindow: false,
      reason: `Weekend (${weekdayShort})`,
      minutesRemainingInWindow: 0,
    };
  }

  const inWindow = localMinutesOfDay >= startMin && localMinutesOfDay <= endMin;
  let reason = "In calling window";
  if (!inWindow) {
    reason = localMinutesOfDay < startMin ? "Too early (before window)" : "After local hours";
  }

  return {
    ianaZone,
    localTimeLabel,
    localMinutesOfDay,
    isWeekend,
    inWindow,
    reason,
    minutesRemainingInWindow: inWindow ? Math.max(0, endMin - localMinutesOfDay) : 0,
  };
}

/**
 * Formats a specific historical/current timestamp into the client's local date & time
 * using their inferred IANA timezone (e.g., "Dec 3, 2:30 PM EST").
 */
export function formatClientLocalTime(
  dateInput: Date | string,
  clientLoc?: {
    timeZone?: string | null;
    locationState?: string | null;
    locationCountry?: string | null;
    locationStateOrCountry?: string | null;
    phoneNumber?: string | null;
  } | null
): { ianaZone: string; clientTimeLabel: string } {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const ianaZone = resolveLeadIanaTimeZone(clientLoc || {});
  if (Number.isNaN(d.getTime())) {
    return { ianaZone, clientTimeLabel: "" };
  }

  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: ianaZone,
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short",
    }).formatToParts(d);

    const month = parts.find((p) => p.type === "month")?.value || "";
    const day = parts.find((p) => p.type === "day")?.value || "";
    const hour = parts.find((p) => p.type === "hour")?.value || "";
    const minute = parts.find((p) => p.type === "minute")?.value || "";
    const dayPeriod = parts.find((p) => p.type === "dayPeriod")?.value || "";
    const tzName = parts.find((p) => p.type === "timeZoneName")?.value || "";

    const clientTimeLabel = `${month} ${day}, ${hour}:${minute} ${dayPeriod}${tzName ? ` ${tzName}` : ""}`.trim();
    return { ianaZone, clientTimeLabel };
  } catch {
    return {
      ianaZone,
      clientTimeLabel: d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
  }
}

