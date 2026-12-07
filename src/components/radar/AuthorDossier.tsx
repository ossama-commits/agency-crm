"use client";

import React, { useState } from "react";
import { LiveVisitor } from "@/types/radar";
import {
  BookOpen,
  MapPin,
  Clock,
  Compass,
  FileText,
  CheckCircle2,
  X,
  Save,
  Check,
  Calendar,
  AlertCircle,
  Plus,
} from "lucide-react";

interface AuthorDossierProps {
  visitor: LiveVisitor | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenFollowup?: () => void;
}

export function AuthorDossier({
  visitor,
  isOpen,
  onClose,
  onOpenFollowup,
}: AuthorDossierProps) {
  const [dealStage, setDealStage] = useState<string>("Deposit Sent");
  const [closerNotes, setCloserNotes] = useState<string>(
    "Author prioritizes Amazon KDP distribution and 100% royalty ownership. Responded very well to work-for-hire milestone structure."
  );
  const [savedNotesMsg, setSavedNotesMsg] = useState(false);

  if (!isOpen || !visitor) {
    return null;
  }

  const handleSaveNotes = () => {
    setSavedNotesMsg(true);
    setTimeout(() => setSavedNotesMsg(false), 2000);
  };

  const ms = visitor.manuscript;

  return (
    <div className="flex flex-col h-full bg-white border-l border-slate-200 w-80 shrink-0 select-none overflow-y-auto z-20 shadow-xs">
      {/* Dossier Header */}
      <div className="h-14 border-b border-slate-200 px-4 flex items-center justify-between shrink-0 bg-white">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-900">Manuscript Dossier</span>
          <span className="text-[10px] font-mono text-slate-400">({visitor.id})</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          title="Close dossier"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-4 text-xs">
        {/* Scheduled Follow-up Banner */}
        {visitor.followupReminder ? (
          <div className="p-3 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-1.5 text-xs animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-amber-900">
                <Calendar className="w-3.5 h-3.5 text-amber-600" />
                Follow-up Reminder
              </span>
              <span
                className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider ${
                  visitor.followupReminder.priority === "high"
                    ? "bg-rose-100 text-rose-800"
                    : visitor.followupReminder.priority === "medium"
                    ? "bg-amber-200 text-amber-900"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {visitor.followupReminder.priority}
              </span>
            </div>
            <p className="text-slate-900 font-extrabold text-xs">
              {visitor.followupReminder.scheduledAt}
            </p>
            <p className="text-[11px] text-slate-700 font-medium">
              {visitor.followupReminder.actionType}
            </p>
            {visitor.followupReminder.notes && (
              <p className="text-[10px] text-slate-600 italic border-t border-amber-200/60 pt-1 leading-relaxed">
                &ldquo;{visitor.followupReminder.notes}&rdquo;
              </p>
            )}
            {onOpenFollowup && (
              <button
                type="button"
                onClick={onOpenFollowup}
                className="w-full mt-1 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] transition cursor-pointer shadow-2xs"
              >
                Edit Follow-up
              </button>
            )}
          </div>
        ) : onOpenFollowup ? (
          <button
            type="button"
            onClick={onOpenFollowup}
            className="w-full p-2 rounded-xl border border-dashed border-slate-300 hover:border-amber-500 bg-slate-50 hover:bg-amber-50/50 text-slate-600 hover:text-amber-800 text-[11px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-amber-600" />
            <span>+ Schedule Follow-up</span>
          </button>
        ) : null}

        {/* 1. Manuscript Specs */}
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-2">
            Manuscript Specs
          </span>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <div>
              <span className="text-[10px] text-slate-400 block">Genre / Category</span>
              <strong className="text-slate-900 text-xs">{ms.genre}</strong>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60">
              <div>
                <span className="text-[10px] text-slate-400 block">Est. Length</span>
                <strong className="text-indigo-600 font-mono text-xs">
                  {ms.estimatedWordCount.toLocaleString()} words
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Status</span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 inline-block">
                  {ms.currentStage}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200/60">
              <span className="text-[10px] text-slate-400 block">Distribution Goals</span>
              <p className="text-[11px] text-slate-700 font-medium leading-relaxed mt-0.5">
                {ms.publishingGoal}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block">Author Budget</span>
                <strong className="text-slate-800 font-mono text-xs">{ms.estimatedBudget}</strong>
              </div>
              <span className="text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                Qualified Deal
              </span>
            </div>
          </div>
        </div>

        {/* 2. Inbound Ad Attribution */}
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-2">
            Inbound Ad Attribution
          </span>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Channel:</span>
              <strong className="text-slate-800">{visitor.referralSource}</strong>
            </div>

            {visitor.searchKeyword && (
              <div className="pt-1.5 border-t border-slate-200/60">
                <span className="text-slate-500 block text-[10px]">Search Query:</span>
                <span className="font-mono text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 block mt-0.5 break-words">
                  &ldquo;{visitor.searchKeyword}&rdquo;
                </span>
              </div>
            )}

            <div className="pt-1.5 border-t border-slate-200/60 flex items-center justify-between">
              <span className="text-slate-500">Dwell Time:</span>
              <span className="font-semibold text-slate-800">
                {Math.floor(visitor.dwellTimeSeconds / 60)}m {visitor.dwellTimeSeconds % 60}s ({visitor.scrollDepthPercentage}% read)
              </span>
            </div>
          </div>
        </div>

        {/* 3. Closer Internal Scratchpad */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Closer Notes
            </span>
            {savedNotesMsg && (
              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Saved
              </span>
            )}
          </div>
          <textarea
            rows={3}
            value={closerNotes}
            onChange={e => setCloserNotes(e.target.value)}
            placeholder="Type confidential author notes..."
            className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-[11px] text-slate-800 leading-relaxed focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="button"
            onClick={handleSaveNotes}
            className="w-full mt-1.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3 h-3" />
            <span>Save Notes</span>
          </button>
        </div>
      </div>
    </div>
  );
}
