"use client";

import React, { useState } from "react";
import { StaffUser } from "@/types/auth";
import { LiveVisitor } from "@/types/radar";
import { useAuth } from "@/context/AuthContext";
import { Portal } from "@/components/common/Portal";
import { getVisitorDisplayName } from "@/utils/visitorUtils";
import {
  Users,
  X,
  Shield,
  ArrowRight,
  Check,
  UserCheck,
  Building2,
  FileText,
} from "lucide-react";

interface TransferChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  visitor: LiveVisitor;
  currentUser: StaffUser | null;
  onTransfer: (visitorId: string, targetMember: StaffUser, note: string) => void;
}

export function TransferChatModal({
  isOpen,
  onClose,
  visitor,
  currentUser,
  onTransfer,
}: TransferChatModalProps) {
  const { users } = useAuth();
  const [selectedStaffId, setSelectedStaffId] = useState<string>("");
  const [transferNote, setTransferNote] = useState<string>("");

  if (!isOpen) return null;

  // Filter out current assigned rep and unassigned users
  const eligibleStaff = users.filter(
    u => u.approvalStatus === "approved" && u.id !== visitor.assignedRepId && u.role !== "unassigned"
  );

  const handleConfirmTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const targetMember = users.find(u => u.id === selectedStaffId);
    if (!targetMember) return;

    onTransfer(visitor.id, targetMember, transferNote.trim());
    onClose();
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full flex flex-col max-h-[85vh] text-left animate-in zoom-in-95 overflow-hidden">
        {/* Header */}
        <div className="h-16 px-6 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 shadow-xs">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Transfer Chat Handover
              </h3>
              <p className="text-xs text-slate-500">
                Reassign <strong>{visitor.authorName || getVisitorDisplayName(visitor)}</strong> to any sales closer or team lead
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
        <form onSubmit={handleConfirmTransfer} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {/* Target Staff Selection */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-2">
              Select Destination Team Member *
            </label>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {eligibleStaff.map(member => {
                const isSelected = selectedStaffId === member.id;
                const persona =
                  (member.westernPersonaName && member.westernPersonaName !== "Pending Assignment"
                    ? member.westernPersonaName
                    : null) || member.realFullName;

                return (
                  <div
                    key={member.id}
                    onClick={() => setSelectedStaffId(member.id)}
                    className={`p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? "bg-sky-50/80 border-sky-300 ring-2 ring-sky-500/20 shadow-xs"
                        : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {persona
                          .split(" ")
                          .map(n => n[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <strong className="text-xs font-bold text-slate-900 truncate">
                            {persona}
                          </strong>
                          <span className="text-[10px] text-slate-400 font-mono">
                            ({member.realFullName})
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-500">
                          <span
                            className={`px-1.5 py-0.2 rounded font-bold uppercase tracking-wider text-[9px] ${
                              member.role === "owner"
                                ? "bg-purple-100 text-purple-800"
                                : member.role === "sales_lead"
                                ? "bg-amber-100 text-amber-800"
                                : member.role === "marketer"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-sky-100 text-sky-800"
                            }`}
                          >
                            {member.role.replace("_", " ")}
                          </span>
                          <span>&bull;</span>
                          <span className="truncate">{member.assignedBrandName}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-lg">
                        {member.virtualPhoneDid || "No DID"}
                      </span>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center border transition ${
                          isSelected
                            ? "bg-sky-600 border-sky-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Handover Note */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Handover Context / Reason for Transfer (Internal handoff note)
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Author is asking for 500 hardcover prints and special discount authorization. Ready to close today."
              value={transferNote}
              onChange={e => setTransferNote(e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 placeholder:text-slate-400 leading-relaxed"
            />
          </div>

          {/* Action Buttons */}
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
              disabled={!selectedStaffId}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs cursor-pointer ${
                !selectedStaffId
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : "bg-sky-600 hover:bg-sky-700 text-white shadow-sky-500/20"
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Transfer Chat Now</span>
            </button>
          </div>
        </form>
      </div>
    </div>
    </Portal>
  );
}
