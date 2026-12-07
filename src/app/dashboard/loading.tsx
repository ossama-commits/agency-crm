"use client";

import React from "react";
import { Loader2 } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="w-full h-full min-h-[400px] flex flex-col justify-start p-4 sm:p-6 space-y-4 animate-in fade-in duration-200">
      {/* Top Header Loading Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
          </div>
          <div className="space-y-1.5">
            <div className="h-4 w-36 bg-slate-200 rounded-md animate-pulse" />
            <div className="h-3 w-56 bg-slate-100 rounded-md animate-pulse" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-24 bg-slate-100 rounded-xl animate-pulse" />
          <div className="h-8 w-28 bg-indigo-50 rounded-xl animate-pulse" />
        </div>
      </div>

      {/* Center Feedback Pill */}
      <div className="py-2 flex items-center justify-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-indigo-100 shadow-xs text-xs font-semibold text-slate-700">
          <Loader2 className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
          <span>Syncing workspace data...</span>
        </div>
      </div>

      {/* Grid of Skeleton Cards / Rows */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="h-28 rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs animate-pulse">
          <div className="h-3.5 w-24 bg-slate-200 rounded" />
          <div className="h-7 w-20 bg-slate-200 rounded-lg" />
          <div className="h-2.5 w-32 bg-slate-100 rounded" />
        </div>
        <div className="h-28 rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs animate-pulse">
          <div className="h-3.5 w-24 bg-slate-200 rounded" />
          <div className="h-7 w-20 bg-slate-200 rounded-lg" />
          <div className="h-2.5 w-32 bg-slate-100 rounded" />
        </div>
        <div className="h-28 rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs animate-pulse">
          <div className="h-3.5 w-24 bg-slate-200 rounded" />
          <div className="h-7 w-20 bg-slate-200 rounded-lg" />
          <div className="h-2.5 w-32 bg-slate-100 rounded" />
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden p-4 space-y-3 animate-pulse">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="h-4 w-40 bg-slate-200 rounded" />
          <div className="h-4 w-20 bg-slate-100 rounded" />
        </div>
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-32 bg-slate-200 rounded" />
                <div className="h-2.5 w-24 bg-slate-100 rounded" />
              </div>
            </div>
            <div className="h-4 w-20 bg-slate-100 rounded" />
            <div className="h-6 w-16 bg-slate-100 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
