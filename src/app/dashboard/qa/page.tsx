"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Headphones,
  FileCheck2,
  Lock,
  Sparkles,
  Bell,
  ArrowRight,
  CheckCircle2,
  Mic,
  Clock,
  Shield,
  FileText,
  AlertTriangle,
  Award,
} from "lucide-react";

export default function QualityAssurancePage() {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleNotifyToggle = () => {
    setIsSubscribed(!isSubscribed);
    setToastMessage(
      !isSubscribed
        ? "✓ You will be notified the moment the QA & Call Compliance module launches!"
        : "Notification preferences updated."
    );
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <div className="space-y-3 max-w-6xl mx-auto pb-8">
      {/* 1. Sleek Header Bar (No Wasted Space) */}
      <div className="flex items-center justify-between gap-3 pb-1 border-b border-slate-200/80">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
          <h1 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
            Quality Assurance &amp; Compliance
          </h1>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 flex items-center gap-1 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span>Coming Soon</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/dashboard/analytics"
            className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
          >
            <span>Floor Analytics</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </Link>
        </div>
      </div>

      {/* Toast Notice */}
      {toastMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 shadow-xs animate-in fade-in duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 2. Hero Coming Soon Showcase Card */}
      <div className="relative rounded-3xl bg-linear-to-br from-slate-900 via-indigo-950 to-slate-900 p-8 md:p-12 text-white overflow-hidden shadow-xl border border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Scheduled for Release: v2.5 Module</span>
          </div>

          <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight">
            Floor Call Auditing &amp; Pitch Compliance Center
          </h2>

          <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-normal">
            We are actively assembling the full Quality Assurance suite tailored for offshore book publishing sales floors.
            Every voice DID pitch call, email drip, and contract generation will undergo automated and manual quality checks
            to protect brand integrity and maximize close rates.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleNotifyToggle}
              className={`px-4 py-2.5 rounded-xl font-extrabold text-xs transition cursor-pointer flex items-center gap-2 shadow-md ${
                isSubscribed
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/30"
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>{isSubscribed ? "✓ Subscribed to QA Release" : "Notify Me Upon Launch"}</span>
            </button>

            <Link
              href="/dashboard/settings"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs border border-white/20 transition flex items-center gap-1.5"
            >
              <span>Manage Brand Guardrails</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Planned QA Pillars Grid */}
      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
            What&apos;s Included in the QA Module
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Headphones className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-black text-slate-900">
                DID Voice Call Inspection
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Full audio playback, talk-to-listen ratios, dead-air detection, and call duration auditing for all inbound and outbound DID calls.
              </p>
            </div>
            <span className="inline-block text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
              Voice Analytics
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-black text-slate-900">
                Script &amp; Pitch Adherence
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                AI and supervisor scorecards assessing rep delivery of standard ghostwriting packages, royalty terms, and price objection scripts.
              </p>
            </div>
            <span className="inline-block text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
              100-Point Scorecard
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-black text-slate-900">
                Western Persona Isolation
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Automated regex scanning preventing leaks of Pakistani staff names, regional phrasing, or personal contact info in emails and transcripts.
              </p>
            </div>
            <span className="inline-block text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
              Security Fence
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-black text-slate-900">
                Contract &amp; NDA Audit
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Automated pre-flight checks ensuring correct brand legal entities, jurisdiction clauses, deposit amounts, and client signatures.
              </p>
            </div>
            <span className="inline-block text-[10px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-100">
              Zero-Error Guard
            </span>
          </div>
        </div>
      </div>

      {/* 4. Active Temporary QA Guidelines */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-900">
              Current Floor Quality Guidelines in Effect
            </h4>
            <p className="text-[11px] text-slate-500">
              All reps must adhere to official Brand Settings templates and maintain 100% unmasked client phone DIDs for immediate follow-up.
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/followups"
          className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs transition cursor-pointer self-start md:self-auto shrink-0"
        >
          Return to Sales Pipeline
        </Link>
      </div>
    </div>
  );
}
