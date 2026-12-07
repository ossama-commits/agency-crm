"use client";

import React, { useState, useEffect } from "react";
import { Portal } from "@/components/common/Portal";
import {
  NegotiationLead,
  FollowupChannel,
} from "@/types/radar";
import {
  CalendarClock,
  X,
  Check,
  Loader2,
  Clock,
} from "lucide-react";

export interface ScheduleFollowupPayload {
  channel: FollowupChannel;
  purpose: string;
  priority: string;
  campaignTag: string;
  scheduledAt: string; // ISO date string
  plannedAction: string;
  notes?: string;
  markExistingDone: boolean;
}

interface LogFollowupModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: NegotiationLead | null;
  currentPersonaName: string;
  onScheduleFollowup: (leadId: string, payload: ScheduleFollowupPayload) => Promise<void> | void;
}

const FOLLOWUP_CHANNELS: { value: FollowupChannel; label: string }[] = [
  { value: "Phone Call (Outbound)", label: "Phone Call (Outbound)" },
  { value: "Phone Call (Inbound Requested)", label: "Phone Call (Inbound Requested)" },
  { value: "Email Follow-up", label: "Email Follow-up" },
  { value: "Text / SMS", label: "Text / SMS" },
  { value: "Payment Follow-up", label: "Payment / Deposit Link Follow-up" },
  { value: "Proposal / Contract Review", label: "Proposal / Contract Review" },
  { value: "Author Will Contact Us", label: "Author Will Contact Us" },
  { value: "TBD / Flexible", label: "TBD / Flexible Channel" },
  { value: "N/A", label: "N/A" },
  { value: "Other", label: "Other (Specify in Notes)" },
];

const FOLLOWUP_PURPOSES: { value: string; label: string; suggestedAction: string }[] = [
  { value: "Proposal & Pricing Review", label: "Proposal & Pricing Review", suggestedAction: "Review proposal package and pricing with lead" },
  { value: "Deposit / Payment Collection", label: "Deposit / Payment Collection", suggestedAction: "Follow up on deposit invoice / payment link" },
  { value: "Discovery / Qualification Call", label: "Discovery / Qualification Call", suggestedAction: "Qualify manuscript scope, timeline, and budget" },
  { value: "Objection Resolution", label: "Objection Resolution", suggestedAction: "Address open concerns or pricing objections" },
  { value: "Spouse / Partner Decision Check-in", label: "Spouse / Partner Decision Check-in", suggestedAction: "Check in after spouse / co-author / partner review" },
  { value: "Work Samples / Proof Follow-up", label: "Work Samples / Proof Follow-up", suggestedAction: "Check feedback on shared work samples and portfolio" },
  { value: "Manuscript / Draft Progress Check-in", label: "Manuscript / Draft Progress Check-in", suggestedAction: "Check manuscript writing / editing milestone progress" },
  { value: "Contract / NDA Sign-off", label: "Contract / NDA Sign-off", suggestedAction: "Confirm NDA or service agreement review & signature" },
  { value: "Cold Lead Re-engagement", label: "Cold Lead Re-engagement", suggestedAction: "Re-engage quiet prospect with fresh angle" },
  { value: "Neutral / General Check-in", label: "Neutral / General Check-in", suggestedAction: "General follow-up check-in" },
  { value: "N/A", label: "N/A", suggestedAction: "Scheduled follow-up reminder" },
  { value: "Other", label: "Other (Specify in Notes)", suggestedAction: "Custom follow-up action (see notes)" },
];

const PRIORITY_OPTIONS = [
  { value: "Urgent", label: "Urgent (Same Day / Hot Deal)" },
  { value: "High", label: "High (Active Negotiation)" },
  { value: "Normal", label: "Normal (Standard Cadence)" },
  { value: "Low", label: "Low (Long-Term Nurture)" },
  { value: "N/A", label: "N/A" },
];

const CAMPAIGN_SEGMENTS = [
  { value: "Ready to Close", label: "Ready to Close" },
  { value: "Evaluating Proposal / Quote", label: "Evaluating Proposal / Quote" },
  { value: "Price / Budget Sensitive", label: "Price / Budget Sensitive" },
  { value: "Awaiting Decision Maker", label: "Awaiting Spouse / Decision Maker" },
  { value: "Manuscript Still in Progress", label: "Manuscript Still in Progress" },
  { value: "Needs Samples / Proof", label: "Needs Work Samples / Social Proof" },
  { value: "Comparing Competitors", label: "Comparing Competitors" },
  { value: "Unresponsive / Needs Revival", label: "Unresponsive / Cold Revival" },
  { value: "Neutral / Undecided", label: "Neutral / Undecided" },
  { value: "N/A", label: "N/A" },
  { value: "Other", label: "Other (Specify in Notes)" },
];

type TimingPreset = "in_2h" | "tomorrow_am" | "in_3d" | "next_week" | "in_2w" | "next_month" | "custom";

function formatLocalDateTimeValue(d: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getPresetDate(preset: TimingPreset): Date {
  const now = new Date();
  if (preset === "in_2h") {
    return new Date(now.getTime() + 2 * 60 * 60 * 1000);
  }
  if (preset === "tomorrow_am") {
    const d = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    d.setHours(10, 0, 0, 0);
    return d;
  }
  if (preset === "in_3d") {
    const d = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    d.setHours(11, 0, 0, 0);
    return d;
  }
  if (preset === "next_week") {
    const d = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    d.setHours(11, 0, 0, 0);
    return d;
  }
  if (preset === "in_2w") {
    const d = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    d.setHours(11, 0, 0, 0);
    return d;
  }
  if (preset === "next_month") {
    return new Date(now.getFullYear(), now.getMonth() + 1, 1, 10, 0, 0, 0);
  }
  return new Date(now.getTime() + 24 * 60 * 60 * 1000);
}

export function LogFollowupModal({
  isOpen,
  onClose,
  lead,
  onScheduleFollowup,
}: LogFollowupModalProps) {
  const currentStep = lead?.nextStep;

  const [channel, setChannel] = useState<FollowupChannel>("Phone Call (Outbound)");
  const [purpose, setPurpose] = useState<string>("Proposal & Pricing Review");
  const [priority, setPriority] = useState<string>("High");
  const [campaignTag, setCampaignTag] = useState<string>("Evaluating Proposal / Quote");
  const [timingPreset, setTimingPreset] = useState<TimingPreset>("tomorrow_am");
  const [customDateTime, setCustomDateTime] = useState<string>(() =>
    formatLocalDateTimeValue(getPresetDate("tomorrow_am"))
  );
  const [plannedAction, setPlannedAction] = useState<string>(
    "Review proposal package and pricing with lead"
  );
  const [actionEditedManually, setActionEditedManually] = useState(false);
  const [notes, setNotes] = useState<string>("");
  const [markExistingDone, setMarkExistingDone] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && lead) {
      setChannel("Phone Call (Outbound)");
      setPurpose("Proposal & Pricing Review");
      setPriority("High");
      setCampaignTag("Evaluating Proposal / Quote");
      setTimingPreset("tomorrow_am");
      setCustomDateTime(formatLocalDateTimeValue(getPresetDate("tomorrow_am")));
      setPlannedAction("Review proposal package and pricing with lead");
      setActionEditedManually(false);
      setNotes("");
      setMarkExistingDone(Boolean(lead.nextStep));
    }
  }, [isOpen, lead?.id]);

  if (!isOpen || !lead) return null;

  const handlePurposeChange = (val: string) => {
    setPurpose(val);
    if (!actionEditedManually) {
      const found = FOLLOWUP_PURPOSES.find((p) => p.value === val);
      if (found) setPlannedAction(found.suggestedAction);
    }
  };

  const handleTimingPresetChange = (preset: TimingPreset) => {
    setTimingPreset(preset);
    if (preset !== "custom") {
      setCustomDateTime(formatLocalDateTimeValue(getPresetDate(preset)));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const targetDate =
        timingPreset === "custom"
          ? new Date(customDateTime)
          : getPresetDate(timingPreset);
      const isoScheduled = !isNaN(targetDate.getTime())
        ? targetDate.toISOString()
        : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

      await Promise.resolve(
        onScheduleFollowup(lead.id, {
          channel,
          purpose,
          priority,
          campaignTag,
          scheduledAt: isoScheduled,
          plannedAction: plannedAction.trim() || purpose || "Scheduled Follow-up",
          notes: notes.trim() || undefined,
          markExistingDone: Boolean(currentStep && markExistingDone),
        })
      );
      onClose();
    } catch (err) {
      console.error("Failed to schedule follow-up:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full flex flex-col text-left animate-in zoom-in-95 max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                <CalendarClock className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 truncate">
                  Schedule Follow-up &mdash; {lead.authorName}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs chat-scrollbar">
            {/* Optional active reminder notice */}
            {currentStep && (
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>Currently Scheduled Reminder</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-800 mt-0.5 truncate">
                    {currentStep.channel} &bull; {currentStep.scheduledAt} &bull; {currentStep.plannedAction}
                  </p>
                </div>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-950 shrink-0 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={markExistingDone}
                    onChange={(e) => setMarkExistingDone(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-amber-400 text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                  <span>Replace current</span>
                </label>
              </div>
            )}

            {/* 1. Structured Segmentation Dropdowns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Follow-up Channel *
                </label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as FollowupChannel)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                >
                  {FOLLOWUP_CHANNELS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Follow-up Purpose / Goal *
                </label>
                <select
                  value={purpose}
                  onChange={(e) => handlePurposeChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                >
                  {FOLLOWUP_PURPOSES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Priority Tier
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                >
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Lead Segment / Campaign Tag
                </label>
                <select
                  value={campaignTag}
                  onChange={(e) => setCampaignTag(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                >
                  {CAMPAIGN_SEGMENTS.map((seg) => (
                    <option key={seg.value} value={seg.value}>
                      {seg.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 2. Scheduling Window & Exact Date/Time */}
            <div className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Timing Preset
                  </label>
                  <select
                    value={timingPreset}
                    onChange={(e) => handleTimingPresetChange(e.target.value as TimingPreset)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  >
                    <option value="in_2h">In 2 Hours (Same Day)</option>
                    <option value="tomorrow_am">Tomorrow Morning (10:00 AM)</option>
                    <option value="in_3d">In 3 Days (11:00 AM)</option>
                    <option value="next_week">Next Week (+7 Days)</option>
                    <option value="in_2w">In 2 Weeks (+14 Days)</option>
                    <option value="next_month">First of Next Month</option>
                    <option value="custom">Custom Date &amp; Time</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Reminder Date &amp; Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={customDateTime}
                    onChange={(e) => {
                      setTimingPreset("custom");
                      setCustomDateTime(e.target.value);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  />
                </div>
              </div>
            </div>

            {/* 3. Planned Action */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                What to Remember (Reminder Title) *
              </label>
              <input
                type="text"
                required
                value={plannedAction}
                onChange={(e) => {
                  setActionEditedManually(true);
                  setPlannedAction(e.target.value);
                }}
                placeholder="e.g. Call to review hardcover quote and confirm deposit timeline"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>

            {/* 4. Flexible Notes */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Reminder Notes &amp; Custom Context (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any custom reminder context, especially if Other / N/A / Neutral was chosen above..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 leading-relaxed"
              />
            </div>

            {/* Footer */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !plannedAction.trim()}
                className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>{isSubmitting ? "Scheduling..." : "Save Follow-up Reminder"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
}
