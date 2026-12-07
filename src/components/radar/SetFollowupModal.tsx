"use client";

import React, { useState } from "react";
import { LiveVisitor, FollowupReminder } from "@/types/radar";
import { Portal } from "@/components/common/Portal";
import { getVisitorDisplayName } from "@/utils/visitorUtils";
import {
  Calendar,
  Clock,
  X,
  Check,
  AlertCircle,
  Bell,
  Phone,
  DollarSign,
  FileText,
} from "lucide-react";

interface SetFollowupModalProps {
  isOpen: boolean;
  onClose: () => void;
  visitor: LiveVisitor;
  currentPersonaName: string;
  onSaveFollowup: (visitorId: string, followup: FollowupReminder) => void;
}

const ACTION_TYPES = [
  "Follow-up Call (Virtual DID)",
  "Check Milestone Deposit Status",
  "Send Revised Publishing Quote",
  "Review Manuscript Sample",
  "General Check-in",
] as const;

export function SetFollowupModal({
  isOpen,
  onClose,
  visitor,
  currentPersonaName,
  onSaveFollowup,
}: SetFollowupModalProps) {
  // Timing state
  const getDefaultDateTime = () => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000); // tomorrow
    d.setHours(10, 0, 0, 0);
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const [scheduledDateTime, setScheduledDateTime] = useState<string>(() => {
    return getDefaultDateTime();
  });
  const [actionType, setActionType] = useState<string>("Follow-up Call (Virtual DID)");
  const [priority, setPriority] = useState<"high" | "medium" | "low">("high");
  const [notes, setNotes] = useState<string>(
    visitor.followupReminder?.notes || ""
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduledDateTime) return;

    const d = new Date(scheduledDateTime);
    const formatted = !isNaN(d.getTime())
      ? `${d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })} at ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
      : scheduledDateTime.replace("T", " ");

    const followup: FollowupReminder = {
      id: `flw-${Date.now()}`,
      scheduledAt: formatted,
      actionType,
      priority,
      notes: notes.trim(),
      setByPersona: currentPersonaName,
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    onSaveFollowup(visitor.id, followup);
    onClose();
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full flex flex-col text-left animate-in zoom-in-95 overflow-hidden">
        {/* Header */}
        <div className="h-16 px-6 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-xs">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Schedule Follow-up Reminder
              </h3>
              <p className="text-xs text-slate-500">
                Set next closing touchpoint for{" "}
                <strong className="text-slate-700">{getVisitorDisplayName(visitor)}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {/* Scheduled Date & Time Picker */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Scheduled Date & Time *
            </label>
            <input
              type="datetime-local"
              required
              value={scheduledDateTime}
              onChange={e => setScheduledDateTime(e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 font-medium"
            />
          </div>

          {/* Action Type */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Follow-up Action Type
            </label>
            <select
              value={actionType}
              onChange={e => setActionType(e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
            >
              {ACTION_TYPES.map(type => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Level */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Priority Urgency
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPriority("high")}
                className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border ${
                  priority === "high"
                    ? "bg-rose-50 border-rose-300 text-rose-800 ring-2 ring-rose-500/20"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>High (Hot Deal)</span>
              </button>

              <button
                type="button"
                onClick={() => setPriority("medium")}
                className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border ${
                  priority === "medium"
                    ? "bg-amber-50 border-amber-300 text-amber-800 ring-2 ring-amber-500/20"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Medium</span>
              </button>

              <button
                type="button"
                onClick={() => setPriority("low")}
                className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border ${
                  priority === "low"
                    ? "bg-slate-100 border-slate-300 text-slate-800 ring-2 ring-slate-400/20"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-slate-400" />
                <span>Low / Nurture</span>
              </button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Closer Follow-up Notes
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Author reviewing 50% milestone deposit with co-writer tonight. Call at 10 AM to confirm wire details."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 leading-relaxed"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md shadow-amber-500/20 transition flex items-center gap-2 cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span>Set Follow-up Reminder</span>
            </button>
          </div>
        </form>
      </div>
    </div>
    </Portal>
  );
}
