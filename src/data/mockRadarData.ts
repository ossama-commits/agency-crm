import { LiveVisitor, ChatMessage, CannedScript, NegotiationLead } from "@/types/radar";

export const mockVisitors: LiveVisitor[] = [];

export const mockInitialMessages: Record<string, ChatMessage[]> = {};

export const mockCannedScripts: CannedScript[] = [
  {
    id: "script-1",
    category: "Royalties & Copyright",
    title: "100% Author Copyright & Royalties Guarantee",
    shortcut: "/rights",
    content:
      "Unlike traditional vanity publishers who take 15%–40% of your sales, our publishing contract stipulates that you retain 100% of your copyright, 100% of your royalties, and full ownership of your master files. All Amazon KDP and IngramSpark accounts are registered directly under your legal name and banking details.",
  },
  {
    id: "script-2",
    category: "Pricing & Deposit",
    title: "Standard 50/50 Milestone Deposit Structure",
    shortcut: "/deposit",
    content:
      "To ensure complete transparency and zero risk, we operate on a strictly milestone-based schedule: 50% initial deposit to begin manuscript evaluation and custom concept sketching, and the remaining 50% only upon your final approval of the print-ready files.",
  },
  {
    id: "script-3",
    category: "Amazon KDP Timeline",
    title: "45-Day Production & Global Launch Timeline",
    shortcut: "/timeline",
    content:
      "Our standard production cycle is 35–45 business days. Phase 1 (Days 1–14): Line & developmental editing. Phase 2 (Days 15–28): Custom cover design and interior typography formatting. Phase 3 (Days 29–40): Author proof review & revisions. Phase 4: Live worldwide release on Amazon, Barnes & Noble, and Apple Books.",
  },
  {
    id: "script-4",
    category: "Ghostwriting Process",
    title: "Ghostwriting Interview & Voice Matching Method",
    shortcut: "/voice",
    content:
      "Our ghostwriting process begins with 4 recorded 1-on-1 voice interviews where our Senior Biographer captures your exact cadence, personal stories, and message. We then deliver a sample 10-page opening chapter to lock in your literary voice before proceeding with the full manuscript.",
  },
  {
    id: "script-5",
    category: "Pricing & Deposit",
    title: "Immediate Action Discount ($300 Floor Authority)",
    shortcut: "/floor-discount",
    content:
      "If we can finalize your project scope today, I have authorization from our Publishing Director to credit $300 toward your production deposit and include free hardcover jacket formatting.",
  },
  {
    id: "script-6",
    category: "Royalties & Copyright",
    title: "ISBN Registration in Author's Name",
    shortcut: "/isbn",
    content:
      "We purchase and assign official Bowker US ISBN barcodes directly registered to your publishing imprint or author name, guaranteeing worldwide distribution rights without third-party licensing hurdles.",
  },
];

export const mockAttributionCampaigns: Array<{
  campaignId: string;
  campaignName: string;
  brand: string;
  spend: string;
  clicks: number;
  cpc: string;
  leadsGenerated: number;
  closedDeals?: number;
  closedRevenue?: string;
  roas: string;
  topKeywords?: string[];
  topKeyword?: string;
  status: string;
}> = [];

export const mockNegotiationLeads: NegotiationLead[] = [];
