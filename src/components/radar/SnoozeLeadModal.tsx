"use client";

import React, { useState } from "react";
import { Portal } from "@/components/common/Portal";
import { Moon, Calendar, X, Check, Clock, Sparkles } from "lucide-react";

interface SnoozeLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  leadId: string;
  leadName: string;
  currentDate?: string | null;
  currentNote?: string | null;
  onConfirmSnooze: (leadId: string, expectedPurchaseDate: string, expectedPurchaseNote: string) => Promise<void> | void;
}

export function SnoozeLeadModal({
  isOpen,
  onClose,
  leadId,
  leadName,
  currentDate,
  currentNote,
  onConfirmSnooze,
}: SnoozeLeadModalProps) {
  const [expectedDate, setExpectedDate] = useState<string>(currentDate || "");
  const [expectedNote, setExpectedNote] = useState<string>(currentNote || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const setQuickDays = (days: number) => {
    const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    setExpectedDate(d.toISOString().split("T")[0]);
  };

  const setQuickNextMonth = () => {
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    setExpectedDate(nextMonth.toISOString().split("T")[0]);
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await Promise.resolve(onConfirmSnooze(leadId, expectedDate, expectedNote));
      onClose();
    } catch (err) {
      console.error("Failed to snooze lead:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 text-left animate-in zoom-in-95 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Move to Drafting / Cold Snooze
                </h3>
                <p className="text-xs text-slate-500 truncate max-w-xs">
                  Prospect: <strong className="text-slate-800">{leadName}</strong>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Educational Callout */}
          <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200/90 text-xs text-indigo-900 space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>SLA Alarms Will Be Paused</span>
            </div>
            <p className="text-[11px] text-indigo-800/90 leading-relaxed">
              Moving to <strong>Drafting / Cold Snooze</strong> pauses your daily touchpoint SLA alarms so you aren&apos;t disturbed while the author is drafting. The prospect <strong>remains assigned to you</strong>. When the target date arrives, the system alerts you to re-engage.
            </p>
          </div>

          <form onSubmit={handleConfirm} className="space-y-4 text-xs">
            {/* Target Ready Date */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-bold text-slate-700 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Expected Purchase / Draft Ready Date</span>
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setQuickDays(7)}
                    className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer"
                  >
                    +1 Wk
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDays(14)}
                    className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer"
                  >
                    +2 Wks
                  </button>
                  <button
                    type="button"
                    onClick={setQuickNextMonth}
                    className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer"
                  >
                    Next Mo
                  </button>
                </div>
              </div>
              <input
                type="date"
                value={expectedDate}
                onChange={e => setExpectedDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>

            {/* Context Note */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Milestone Note / Prospect Context
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Author is writing chapters 4-10; expects draft ready by first week of next month"
                value={expectedNote}
                onChange={e => setExpectedNote(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 leading-relaxed"
              />
            </div>

            {/* Actions */}
            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-xs shadow-md shadow-indigo-500/20 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{isSubmitting ? "Snoozing..." : "Confirm & Pause SLA"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
}
