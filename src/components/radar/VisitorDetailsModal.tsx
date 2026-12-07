"use client";

import React, { useState, useMemo } from "react";
import { LiveVisitor, ChatMessage } from "@/types/radar";
import { Portal } from "@/components/common/Portal";
import { useAuth } from "@/context/AuthContext";
import { getVisitorDisplayName, resolveVisitTrafficAttribution } from "@/utils/visitorUtils";
import { formatRepFromStaffList } from "@/utils/repDisplay";
import { formatLeadLocationDisplay } from "@/lib/locations";
import { formatClientLocalTime } from "@/utils/timezoneWindow";
import {
  Info,
  X,
  UserPlus,
  Download,
  BookOpen,
  History,
  UserCheck,
  AlertCircle,
  Clock,
  Globe,
  Search,
} from "lucide-react";

interface VisitorDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  visitor: LiveVisitor | null;
  messages?: ChatMessage[];
  onOpenLeadModal?: () => void;
  onExportTranscript?: () => void;
}

interface ActivityLogItem {
  id: string;
  dateTimeLabel: string;
  title: string;
  detail?: string;
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function VisitorDetailsModal({
  isOpen,
  onClose,
  visitor,
  messages = [],
  onOpenLeadModal,
  onExportTranscript,
}: VisitorDetailsModalProps) {
  const { users } = useAuth();
  const [activeTab, setActiveTab] = useState<"lead" | "logs">("lead");

  const activityLogs = useMemo<ActivityLogItem[]>(() => {
    if (!visitor) return [];
    const items: ActivityLogItem[] = [];

    if (visitor.createdAt) {
      items.push({
        id: "session-arrived",
        dateTimeLabel: formatDateTime(visitor.createdAt),
        title: "Visitor arrived on website",
        detail: [
          visitor.currentUrl ? `Page: ${visitor.currentUrl}` : null,
          visitor.referralSource ? `Source: ${visitor.referralSource}` : null,
        ]
          .filter(Boolean)
          .join(" • "),
      });
    }

    if (Array.isArray(visitor.pastSessions)) {
      visitor.pastSessions.forEach((ps, idx) => {
        items.push({
          id: `past-${ps.id || idx}`,
          dateTimeLabel: formatDateTime(ps.createdAt),
          title: `Previous visit (${ps.brandName || visitor.brandName || "Website"})`,
          detail: [
            `Last active: ${formatDateTime(ps.lastActive)}`,
            ps.assignedRepName
              ? `Handled by ${formatRepFromStaffList(ps.assignedRepName, users, ps.brandName || visitor.brandName)}`
              : null,
            ps.resolutionDisposition ? `Outcome: ${ps.resolutionDisposition}` : null,
          ]
            .filter(Boolean)
            .join(" • "),
        });
      });
    }

    if (Array.isArray(visitor.pagePathHistory)) {
      visitor.pagePathHistory.forEach((p, idx) => {
        items.push({
          id: `path-${idx}-${p.timestamp}`,
          dateTimeLabel: formatDateTime(p.timestamp),
          title: p.title ? `Viewed ${p.title}` : "Viewed page",
          detail: `${p.url}${p.dwellSeconds ? ` (${p.dwellSeconds}s)` : ""}`,
        });
      });
    }

    // Include lifecycle / arrival / departure / claim activities from messages
    messages.forEach(m => {
      if (m.senderType === "system") {
        items.push({
          id: `msg-sys-${m.id}`,
          dateTimeLabel: m.timestamp || formatDateTime(visitor.lastActive),
          title: m.content,
        });
      }
    });

    if (visitor.lastActive) {
      items.push({
        id: "last-active",
        dateTimeLabel: formatDateTime(visitor.lastActive),
        title: visitor.isOnline ? "Currently active on website" : "Last recorded website activity",
        detail: visitor.lastActivityDescription || visitor.currentSection || visitor.currentUrl || undefined,
      });
    }

    return items;
  }, [visitor, messages]);

  if (!isOpen || !visitor) return null;

  const displayName = getVisitorDisplayName(visitor);
  const brandColor = visitor.brandColor || "#4f46e5";
  const lead = visitor.leadRecord;
  const leadBooks = Array.isArray(lead?.books) ? lead.books : [];

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full flex flex-col max-h-[85vh] text-left animate-in zoom-in-95 overflow-hidden">
          {/* Header */}
          <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                style={{
                  backgroundColor: `${brandColor}20`,
                  color: brandColor,
                }}
              >
                <Info className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 truncate">Details</h3>
                  <span
                    className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.2 rounded border shrink-0"
                    style={{
                      backgroundColor: `${brandColor}15`,
                      color: brandColor,
                      borderColor: `${brandColor}35`,
                    }}
                  >
                    {visitor.brandName || "Brand"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  {displayName}
                </p>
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

          {/* Section Switcher: Lead Details | Logs */}
          <div className="px-5 border-b border-slate-200 bg-slate-50 flex items-center gap-2 shrink-0 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("lead")}
              className={`px-3 py-2 font-semibold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === "lead"
                  ? "border-indigo-600 text-indigo-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Lead Details</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("logs")}
              className={`px-3 py-2 font-semibold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === "logs"
                  ? "border-indigo-600 text-indigo-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Logs ({activityLogs.length})</span>
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
            {activeTab === "lead" ? (
              (() => {
                const traffic = resolveVisitTrafficAttribution({
                  searchKeyword: lead?.searchKeyword || visitor.searchKeyword,
                  referralSource: lead?.referralSource || visitor.referralSource,
                  leadSource: lead?.leadSource,
                  landingUrl: lead?.landingUrl || visitor.currentUrl,
                  currentUrl: visitor.currentUrl,
                  firstVisitAt: lead?.firstVisitAt || visitor.createdAt,
                  createdAt: visitor.createdAt,
                  manuscript: visitor.manuscript,
                  genre: lead?.genre,
                });
                const visitClientLocal = traffic.visitTimeIso
                  ? formatClientLocalTime(traffic.visitTimeIso, {
                      timeZone: lead?.timeZone || visitor.localTimeZone,
                      locationState: lead?.locationState,
                      locationCountry: lead?.locationCountry,
                      locationStateOrCountry: visitor.locationStateOrCountry,
                      phoneNumber: lead?.phoneNumber || visitor.phone,
                    }).clientTimeLabel
                  : "";
                let parsedMeta: any = null;
                if (lead?.visitMetadataJson) {
                  try {
                    parsedMeta = JSON.parse(lead.visitMetadataJson);
                  } catch {}
                }
                const dwellSec = parsedMeta?.dwellTimeSeconds ?? visitor.dwellTimeSeconds ?? 0;
                const scrollPct = parsedMeta?.scrollDepthPercentage ?? visitor.scrollDepthPercentage ?? 0;
                const intentLvl = parsedMeta?.intentLevel ?? visitor.intentLevel;
                const sectionName = parsedMeta?.currentSection ?? visitor.currentSection;

                const visitCard = (
                  <div className="p-3.5 rounded-xl border border-indigo-200/80 bg-indigo-50/40 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
                        <Search className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Visit Origin, Search / Ad Term &amp; Timing</span>
                      </span>
                      {intentLvl && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-indigo-700 border border-indigo-200 capitalize">
                          Intent: {intentLvl}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-500 block">Search Engine / Ad Source</span>
                        <span className="font-bold text-slate-900 break-words">
                          {traffic.referralSource} ({traffic.engine})
                        </span>
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-500 block">Search / Ad Term</span>
                        <span className="font-bold text-indigo-800 break-words">
                          {traffic.term}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-500 block">First Visit Date &amp; Time</span>
                        <span className="font-semibold text-slate-800 break-words">
                          {traffic.visitTimeIso ? formatDateTime(traffic.visitTimeIso) : "Not recorded"}
                          {visitClientLocal ? (
                            <span className="block text-[10px] text-indigo-700 font-medium">
                              (Client: {visitClientLocal})
                            </span>
                          ) : null}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-500 block">Landing / Visited Page</span>
                        <span className="font-mono text-[11px] text-slate-700 break-all block">
                          {traffic.landingUrl || "/"}
                          {sectionName ? ` • ${sectionName}` : ""}
                        </span>
                      </div>
                    </div>

                    {(dwellSec > 0 || scrollPct > 0) && (
                      <div className="pt-1.5 border-t border-indigo-100 flex flex-wrap items-center gap-3 text-[10px] text-slate-600">
                        {dwellSec > 0 && (
                          <span>
                            Dwell Time: <strong className="text-slate-800">{dwellSec}s</strong>
                          </span>
                        )}
                        {scrollPct > 0 && (
                          <span>
                            Scroll Depth: <strong className="text-slate-800">{scrollPct}%</strong>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );

                return !lead ? (
                  <div className="space-y-3.5">
                    {visitCard}
                    <div className="py-8 px-6 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 space-y-2.5">
                      <AlertCircle className="w-8 h-8 text-slate-300 mx-auto" />
                      <h4 className="text-sm font-bold text-slate-800">Lead not added</h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                        No CRM lead record has been added for this visitor yet. Visit &amp; search details above will transfer automatically when converted.
                      </p>
                      {onOpenLeadModal && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenLeadModal();
                          }}
                          className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-2xs transition cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Add Lead</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {/* Lead Summary Banner */}
                    <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 block">
                          Lead Record
                        </span>
                        <strong className="text-sm font-extrabold text-slate-900 break-words">{lead.fullName}</strong>
                      </div>
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-indigo-600 text-white shrink-0">
                        {lead.pipelineStage}
                      </span>
                    </div>

                    {visitCard}

                    {/* Lead Contact & Assignment Grid */}
                    <div className="p-3.5 rounded-xl border border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-400 block">Email Address</span>
                        <span className="font-semibold text-slate-800 break-all block">{lead.emailAddress || "Not provided"}</span>
                        {lead.alternateEmails && lead.alternateEmails.length > 0 && (
                          <span className="block text-[10px] text-slate-500 mt-0.5 break-all">
                            Alt: {lead.alternateEmails.join(", ")}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-400 block">Phone Number</span>
                        <span className="font-mono font-semibold text-slate-800 break-all block">{lead.phoneNumber || "Not provided"}</span>
                      {lead.alternatePhones && lead.alternatePhones.length > 0 && (
                        <span className="block text-[10px] text-slate-500 mt-0.5">
                          Alt: {lead.alternatePhones.join(", ")}
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Assigned Rep / Persona</span>
                      <span className="font-semibold text-slate-800">
                        {lead.assignedPersona || visitor.assignedRepName
                          ? formatRepFromStaffList(
                              lead.assignedPersona || visitor.assignedRepName,
                              users,
                              lead.targetBrand || visitor.brandName,
                              visitor.assignedRepId
                            )
                          : "Unassigned"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Target Brand</span>
                      <span className="font-semibold text-slate-800">{lead.targetBrand || visitor.brandName}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Location &amp; Time Zone</span>
                      <span className="font-medium text-slate-800">
                        {formatLeadLocationDisplay(
                          lead.locationCity,
                          lead.locationState,
                          lead.locationCountry,
                          lead.timeZone,
                          lead.phoneNumber
                        )}
                        {lead.timeZone ? ` (${lead.timeZone})` : ""}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Role / Actual Author / Business</span>
                      <span className="font-medium text-slate-800 block">
                        {lead.clientRole || (lead.isAuthor !== false ? "Author" : "Representative")}
                        {lead.contactRelationDetail ? ` (${lead.contactRelationDetail})` : ""}
                        {lead.authorNameActual ? ` • Author: ${lead.authorNameActual}` : ""}
                      </span>
                      {(lead.businessName || lead.contactDesignation) && (
                        <span className="block text-[10px] text-slate-600 mt-0.5">
                          {[lead.businessName, lead.contactDesignation].filter(Boolean).join(" • ")}
                        </span>
                      )}
                      {lead.secondaryContactName && (
                        <span className="block text-[10px] text-indigo-700 mt-0.5">
                          Other: {lead.secondaryContactName}{lead.secondaryContactRelation ? ` (${lead.secondaryContactRelation})` : ""}
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Deal Value &amp; Payment Structure</span>
                      <strong className="text-slate-900">
                        {lead.dealValueStatus === "tbd"
                          ? "TBD"
                          : lead.dealValueStatus === "na"
                          ? "N/A"
                          : `$${(lead.dealValue ?? 0).toLocaleString()}`}
                      </strong>
                      <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {lead.paymentType === "plan" ? "Payment Plan" : lead.paymentType === "full" ? "Full Payment" : "TBD"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Upfront / Payment Plan Terms</span>
                      <strong className="text-slate-900">
                        {lead.paymentPlanTbd ? "To Be Decided" : `$${(lead.depositRequirement ?? 0).toLocaleString()}`}
                      </strong>
                      {(lead.paymentPlanTenure || lead.paymentPlanMilestones) && (
                        <span className="block text-[10px] text-slate-600 mt-0.5">
                          {[lead.paymentPlanTenure, lead.paymentPlanMilestones].filter(Boolean).join(" • ")}
                        </span>
                      )}
                    </div>
                    {(lead.purchaseIntent || lead.expectedPurchaseDate || lead.expectedPurchaseNote) && (
                      <div className="sm:col-span-2">
                        <span className="text-[10px] text-slate-400 block">Purchase Intent &amp; Timeline</span>
                        <span className="font-medium text-slate-800">
                          {[lead.purchaseIntent, lead.expectedPurchaseDate, lead.expectedPurchaseNote].filter(Boolean).join(" — ")}
                        </span>
                      </div>
                    )}
                    {lead.publishingPlatforms && lead.publishingPlatforms.length > 0 && (
                      <div className="sm:col-span-2">
                        <span className="text-[10px] text-slate-400 block">Publishing Platforms</span>
                        <div className="flex flex-wrap gap-1 mt-0.5">
                          {lead.publishingPlatforms.map((plat) => (
                            <span key={plat} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200">
                              {plat}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {lead.servicesSelected && lead.servicesSelected.length > 0 && (
                      <div className="sm:col-span-2">
                        <span className="text-[10px] text-slate-400 block">Services</span>
                        <div className="flex flex-wrap gap-1 mt-0.5">
                          {lead.servicesSelected.map((srv) => (
                            <span key={srv} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                              {srv}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {lead.keyHurdleNote && (
                      <div className="sm:col-span-2">
                        <span className="text-[10px] text-slate-400 block">Notes / Key Hurdle</span>
                        <p className="text-slate-700 mt-0.5 whitespace-pre-wrap">{lead.keyHurdleNote}</p>
                      </div>
                    )}
                  </div>

                  {/* Book Projects on Lead */}
                  {leadBooks.length > 0 && (
                    <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Book Projects ({leadBooks.length})</span>
                      </span>
                      <div className="space-y-2">
                        {leadBooks.map((b, idx) => (
                          <div key={b.id || idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 truncate">{b.title || `Book #${idx + 1}`}</p>
                                <p className="text-[10px] text-slate-500">
                                  {[b.genre, b.currentStage].filter(Boolean).join(" • ")}
                                </p>
                              </div>
                              {Boolean(b.estimatedWordCount || b.targetWordCount) && (
                                <span className="text-[10px] font-mono font-bold text-indigo-600 shrink-0">
                                  {(b.estimatedWordCount || b.targetWordCount || 0).toLocaleString()} words
                                </span>
                              )}
                            </div>
                            {b.bookStages && Object.keys(b.bookStages).length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-200/70">
                                {Object.entries(b.bookStages).map(([cat, val]) => (
                                  <span key={cat} className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200">
                                    {cat}: {val}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
              })()
            ) : (
              /* LOGS SECTION: Dates visitor arrived & activity timeline */
              <div className="space-y-3">
                {activityLogs.length === 0 ? (
                  <div className="py-10 px-6 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 space-y-1.5">
                    <Clock className="w-7 h-7 text-slate-300 mx-auto" />
                    <p className="text-xs font-semibold text-slate-600">No activity logs recorded yet.</p>
                  </div>
                ) : (
                  <div className="relative pl-4 space-y-3 before:content-[''] before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                    {activityLogs.map(log => (
                      <div key={log.id} className="relative p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                        <span className="absolute -left-[13px] top-3.5 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-2 ring-white" />
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-xs text-slate-900">{log.title}</strong>
                          <span className="text-[10px] font-mono text-slate-500 shrink-0">{log.dateTimeLabel}</span>
                        </div>
                        {log.detail && (
                          <p className="text-[11px] text-slate-600 flex items-center gap-1 break-all">
                            <Globe className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{log.detail}</span>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0 text-xs">
            <div className="flex items-center gap-2">
              {onOpenLeadModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLeadModal();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{lead ? "View / Edit Lead" : "Add Lead"}</span>
                </button>
              )}
              {onExportTranscript && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onExportTranscript();
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold transition flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Transcript</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
