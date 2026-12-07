"use client";

import React, { useState, useMemo } from "react";
import { Portal } from "@/components/common/Portal";
import { MessageSquare, Search, Copy, Check, X } from "lucide-react";

interface LeadTranscriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  authorName: string;
  brandName?: string;
  transcript?: string | null;
}

interface ParsedTranscriptLine {
  id: number;
  time?: string;
  speaker?: string;
  text: string;
  isSystem?: boolean;
}

function parseTranscriptLines(raw: string): ParsedTranscriptLine[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, idx) => {
      // Match format: "[10:25 AM] Visitor #37417: hello"
      const match = line.match(/^\[([^\]]+)\]\s+([^:]+):\s*(.*)$/);
      if (match) {
        const speaker = match[2].trim();
        const isSystem = /system|bot|intake|floor/i.test(speaker);
        return {
          id: idx,
          time: match[1].trim(),
          speaker,
          text: match[3].trim(),
          isSystem,
        };
      }
      return {
        id: idx,
        text: line,
      };
    });
}

export function LeadTranscriptModal({
  isOpen,
  onClose,
  authorName,
  brandName,
  transcript,
}: LeadTranscriptModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => {
    if (!transcript?.trim()) return [];
    return parseTranscriptLines(transcript);
  }, [transcript]);

  const filteredLines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return lines;
    return lines.filter(
      (l) =>
        l.text.toLowerCase().includes(q) ||
        (l.speaker && l.speaker.toLowerCase().includes(q))
    );
  }, [lines, searchQuery]);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (!transcript) return;
    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full flex flex-col text-left animate-in zoom-in-95 max-h-[86vh] overflow-hidden">
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 bg-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 truncate">
                  Conversation Transcript &mdash; {authorName}
                </h3>
                <p className="text-[11px] text-slate-500 truncate">
                  {brandName ? `${brandName} • ` : ""}
                  {lines.length} {lines.length === 1 ? "message line" : "message lines"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {transcript?.trim() && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search bar */}
          {lines.length > 5 && (
            <div className="px-5 py-2.5 border-b border-slate-100 bg-slate-50/70 shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search inside conversation transcript..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          {/* Transcript Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-2.5 bg-slate-50/40 chat-scrollbar">
            {!transcript?.trim() ? (
              <div className="py-12 px-6 text-center bg-white rounded-xl border border-dashed border-slate-200 text-slate-500 text-xs">
                No conversation transcript is attached to this lead yet.
              </div>
            ) : filteredLines.length === 0 ? (
              <div className="py-10 px-6 text-center bg-white rounded-xl border border-dashed border-slate-200 text-slate-500 text-xs">
                No messages matched &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              filteredLines.map((line) => {
                if (line.isSystem) {
                  return (
                    <div
                      key={line.id}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200/80 text-[11px] text-slate-600 flex items-center justify-between gap-2"
                    >
                      <span className="font-medium">{line.text}</span>
                      {line.time && (
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">
                          {line.time}
                        </span>
                      )}
                    </div>
                  );
                }

                return (
                  <div
                    key={line.id}
                    className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-1"
                  >
                    {line.speaker && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-900">
                          {line.speaker}
                        </span>
                        {line.time && (
                          <span className="text-[10px] font-mono text-slate-400">
                            {line.time}
                          </span>
                        )}
                      </div>
                    )}
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                      {line.text}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-3 border-t border-slate-200 flex items-center justify-end bg-white shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
