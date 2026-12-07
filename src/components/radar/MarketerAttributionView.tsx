"use client";

import React from "react";
import { mockAttributionCampaigns, mockVisitors } from "@/data/mockRadarData";
import {
  Megaphone,
  TrendingUp,
  Target,
  DollarSign,
  MousePointerClick,
  Sparkles,
  Building2,
  ExternalLink,
  ShieldAlert,
  Compass,
  Layers,
  ArrowUpRight,
} from "lucide-react";

export function MarketerAttributionView() {
  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-slate-50/60 select-none">
      {/* Marketer Authority & Scope Banner */}
      <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200/90 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center font-bold shadow-xs">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-extrabold text-purple-950">
                Inbound Traffic & Campaign Attribution Radar
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-200/70 text-purple-900 border border-purple-300">
                Marketer Mode
              </span>
            </div>
            <p className="text-xs text-purple-800/80 mt-0.5">
              Live author traffic surveillance, ad campaign keywords, and multi-brand conversion
              metrics. <strong>Live 1-on-1 customer chats are reserved for frontline closers.</strong>
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <span className="text-xs font-bold text-purple-900 bg-white px-3 py-1.5 rounded-xl border border-purple-200 shadow-2xs">
            🎯 Monthly Target: 300 Qualified Leads
          </span>
        </div>
      </div>

      {/* KPI Metrics Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Leads Generated MTD</span>
            <Target className="w-4 h-4 text-purple-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">292</span>
            <span className="text-xs font-bold text-slate-400">/ 300 target</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-purple-600 h-full rounded-full" style={{ width: "97.3%" }}></div>
          </div>
          <span className="text-[10px] text-emerald-600 font-bold block mt-1.5 flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" /> 97.3% of monthly quota achieved
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Blended ROAS</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">10.1x</span>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-1.5 rounded">
              +1.8x vs last mo
            </span>
          </div>
          <span className="text-[10px] text-slate-400 block mt-2">
            $98,900 closed revenue on $9,750 ad spend
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Ad Clicks</span>
            <MousePointerClick className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">6,820</span>
            <span className="text-xs text-slate-400">clicks</span>
          </div>
          <span className="text-[10px] text-indigo-600 font-bold block mt-2">
            $1.43 average CPC across Google & Meta
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Radar Visitors</span>
            <Compass className="w-4 h-4 text-sky-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{mockVisitors.length}</span>
            <span className="text-xs text-sky-600 font-bold bg-sky-50 px-1.5 rounded">
              Live on site now
            </span>
          </div>
          <span className="text-[10px] text-slate-400 block mt-2">
            High dwell time &gt; 3m on pricing tables
          </span>
        </div>
      </div>

      {/* Brand Inbound Campaign Performance */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-indigo-600" />
              Brand Campaign ROI & Lead Production
            </h3>
          </div>
          <span className="text-xs font-mono font-bold text-slate-600">Period: Current Month</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 px-3">Brand</th>
                <th className="py-2.5 px-3">Ad Campaign</th>
                <th className="py-2.5 px-3">Spend</th>
                <th className="py-2.5 px-3">CPC</th>
                <th className="py-2.5 px-3">MQL Leads</th>
                <th className="py-2.5 px-3">Closed Deals</th>
                <th className="py-2.5 px-3">Closed Revenue</th>
                <th className="py-2.5 px-3 text-right">ROAS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mockAttributionCampaigns.map(camp => (
                <tr key={camp.campaignId} className="hover:bg-slate-50/60 transition">
                  <td className="py-3 px-3 font-bold text-slate-900 flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        camp.brand === "Royal Book Publishing"
                          ? "bg-sky-500"
                          : camp.brand === "Apex Ghostwriting"
                          ? "bg-indigo-500"
                          : "bg-emerald-500"
                      }`}
                    ></span>
                    <span>{camp.brand}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-semibold text-slate-800">{camp.campaignName}</span>
                    <div className="flex items-center gap-1 mt-0.5">
                      {(camp.topKeywords || (camp.topKeyword ? [camp.topKeyword] : [])).slice(0, 2).map((kw: string, i: number) => (
                        <span
                          key={i}
                          className="font-mono text-[9px] bg-slate-100 text-slate-600 px-1 py-0.2 rounded"
                        >
                          &ldquo;{kw}&rdquo;
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-700">{camp.spend}</td>
                  <td className="py-3 px-3 font-mono text-slate-500">{camp.cpc}</td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                      {camp.leadsGenerated} MQLs
                    </span>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-800">{camp.closedDeals ?? 0} closed</td>
                  <td className="py-3 px-3 font-mono font-bold text-emerald-700">
                    {camp.closedRevenue ?? "$0"}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-md border border-emerald-200 font-mono">
                      {camp.roas}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Search Keywords Radar Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Real-time search terms */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-sky-600" />
            Live Author Search Queries Driving Warm Traffic
          </h3>
          <div className="space-y-2 text-xs">
            {mockVisitors.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                No inbound search queries recorded yet. Inbound author queries will populate automatically as visitors arrive from campaigns.
              </div>
            ) : (
              mockVisitors.map(v => (
                <div
                  key={v.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-mono text-indigo-700 font-bold block text-[11px]">
                      🔎 &ldquo;{v.searchKeyword}&rdquo;
                    </span>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">
                      {v.flagEmoji} {v.authorName} ({v.locationCity}) on <strong>{v.brandName}</strong>
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                    {v.intentLevel}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Operational Flow Notice */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-600" />
              eBook Agency Lead Hand-Off Pipeline
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              When warm authors land on brand sites via Google/Meta campaigns, they are surfaced
              instantly on the <strong>Live Visitor Radar</strong>. Closers claim the chats, apply their
              Western persona aliases, overcome objections with canned scripts, and issue governed Stripe
              deposit links.
            </p>

            <div className="mt-4 p-3 rounded-xl bg-indigo-50/70 border border-indigo-200/80 text-[11px] text-indigo-900 space-y-1.5">
              <div className="font-bold">Marketer Objective:</div>
              <div>&bull; Maximize MQL volume to keep floor closers at their 4 max-chat capacity.</div>
              <div>&bull; Maintain blended CPA under $35/lead across all 3 publishing imprints.</div>
              <div>&bull; A/B test pricing table copy for instant deposit conversion.</div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>OmniPublish Acquisition Engine</span>
            <span className="font-mono text-emerald-600 font-bold">100% Attribution Accuracy</span>
          </div>
        </div>
      </div>
    </div>
  );
}
