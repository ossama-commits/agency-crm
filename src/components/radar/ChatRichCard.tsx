"use client";

import React, { useState } from "react";
import type { ChatFileAttachment } from "@/types/radar";
import {
  Package,
  Check,
  ListChecks,
  Send,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

interface ChatRichCardProps {
  attachment: ChatFileAttachment;
  viewerRole: "rep" | "visitor";
  brandColor?: string;
  /** Optional already-submitted options matched by menuId from later visitor messages */
  alreadySubmittedOptions?: string[];
  /** Visitor-side callback when submitting selected menu items */
  onSubmitSelection?: (params: {
    menuId: string;
    question: string;
    selectedOptions: string[];
  }) => void | Promise<unknown>;
  /** Visitor-side quick action on package proposal cards */
  onPackageAction?: (actionMessage: string) => void;
}

export function ChatRichCard({
  attachment,
  viewerRole,
  brandColor = "#4f46e5",
  alreadySubmittedOptions,
  onSubmitSelection,
  onPackageAction,
}: ChatRichCardProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Rich Package Proposal Card UI
  if (attachment.cardType === "package_quote" && attachment.packageData) {
    const pkg = attachment.packageData;
    const total = Number(pkg.totalAmount || 0);
    return (
      <div className="w-[270px] sm:w-[300px] rounded-2xl bg-white border border-slate-200/95 shadow-sm overflow-hidden text-slate-900 text-left">
        {/* Card Header */}
        <div
          className="px-3.5 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2"
          style={{ backgroundColor: `${brandColor}12` }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-7 h-7 rounded-xl flex items-center justify-center text-white shrink-0 shadow-2xs"
              style={{ backgroundColor: brandColor }}
            >
              <Package className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className="text-[9px] font-black uppercase tracking-wider"
                  style={{ color: brandColor }}
                >
                  Package Proposal
                </span>
                {pkg.category && (
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-white/90 border border-slate-200 text-slate-600">
                    {pkg.category}
                  </span>
                )}
              </div>
              <h4 className="text-xs font-extrabold text-slate-900 truncate mt-0.5">
                {pkg.packageName}
              </h4>
            </div>
          </div>
        </div>

        {/* Brand line */}
        {pkg.brandName && (
          <div className="px-3.5 py-1 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
            <span>Prepared by</span>
            <strong className="text-slate-700 font-bold">{pkg.brandName}</strong>
          </div>
        )}

        {/* Itemized Services Breakdown */}
        <div className="divide-y divide-slate-100 px-3.5">
          {pkg.items.map((item, idx) => (
            <div key={item.id || `${item.service}-${idx}`} className="py-2 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-slate-800 leading-snug flex items-center gap-1.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: brandColor }}
                  />
                  <span className="truncate">{item.service}</span>
                </div>
                {item.description && (
                  <p className="text-[10px] text-slate-500 mt-0.5 pl-3 leading-snug">
                    {item.description}
                  </p>
                )}
              </div>
              <span className="text-[11px] font-extrabold text-slate-900 tabular-nums shrink-0">
                ${Number(item.price || 0).toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        {/* Optional Notes */}
        {pkg.notes && (
          <div className="mx-3.5 mb-2.5 p-2 rounded-xl bg-amber-50/70 border border-amber-200/80 text-[10px] text-amber-900 leading-relaxed">
            <span className="font-bold">Note: </span>
            {pkg.notes}
          </div>
        )}

        {/* Total Investment Footer */}
        <div className="px-3.5 py-2.5 bg-emerald-50/90 border-t border-emerald-200/70 flex items-center justify-between gap-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-900">
            Total Investment
          </span>
          <span className="text-sm font-black text-emerald-700 tabular-nums">
            ${total.toLocaleString()} <span className="text-[10px] font-bold">USD</span>
          </span>
        </div>

        {/* Visitor Interactive Action */}
        {viewerRole === "visitor" && onPackageAction && (
          <div className="px-3.5 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onPackageAction(
                  `I'd like to move forward with "${pkg.packageName}" ($${total.toLocaleString()} USD). Please share the payment link or next steps.`
                )
              }
              className="flex-1 py-1.5 px-2.5 rounded-xl text-white text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-2xs hover:opacity-95 transition cursor-pointer"
              style={{ backgroundColor: brandColor }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Proceed with Package</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onPackageAction(
                  `I have a quick question about the "${pkg.packageName}" package.`
                )
              }
              className="py-1.5 px-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold transition cursor-pointer"
            >
              Ask Question
            </button>
          </div>
        )}
      </div>
    );
  }

  // 2. Interactive Selection Menu Card
  if (attachment.cardType === "selection_menu" && attachment.selectionMenu) {
    const menu = attachment.selectionMenu;
    const isAnswered = Array.isArray(alreadySubmittedOptions) && alreadySubmittedOptions.length > 0;
    const effectiveSelected = isAnswered ? alreadySubmittedOptions! : selected;

    const toggleOption = (opt: string) => {
      if (viewerRole !== "visitor" || isAnswered || isSubmitting) return;
      if (menu.allowMultiple) {
        setSelected((prev) =>
          prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt]
        );
      } else {
        setSelected([opt]);
      }
    };

    const handleSubmit = async () => {
      if (
        viewerRole !== "visitor" ||
        isAnswered ||
        isSubmitting ||
        selected.length === 0 ||
        !onSubmitSelection
      ) {
        return;
      }
      setIsSubmitting(true);
      try {
        await onSubmitSelection({
          menuId: menu.menuId,
          question: menu.question,
          selectedOptions: selected,
        });
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <div className="w-[260px] sm:w-[295px] rounded-2xl bg-white border border-slate-200/95 shadow-sm overflow-hidden text-slate-900 text-left">
        {/* Header */}
        <div
          className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between gap-2"
          style={{ backgroundColor: `${brandColor}10` }}
        >
          <span
            className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider"
            style={{ color: brandColor }}
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>{menu.allowMultiple ? "Select One or More" : "Choose an Option"}</span>
          </span>
          {isAnswered && (
            <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              <Check className="w-2.5 h-2.5" />
              <span>Submitted</span>
            </span>
          )}
        </div>

        {/* Question + Interactive Options */}
        <div className="p-3.5 space-y-2.5">
          <p className="text-xs font-extrabold text-slate-900 leading-snug">
            {menu.question}
          </p>

          <div className="flex flex-wrap gap-1.5">
            {menu.options.map((opt) => {
              const isChosen = effectiveSelected.includes(opt);
              const clickable = viewerRole === "visitor" && !isAnswered && !isSubmitting;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={!clickable}
                  onClick={() => toggleOption(opt)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition text-left ${
                    clickable ? "cursor-pointer" : "cursor-default"
                  } ${
                    isChosen
                      ? "text-white shadow-2xs"
                      : clickable
                      ? "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                  style={
                    isChosen
                      ? { backgroundColor: brandColor, borderColor: brandColor }
                      : undefined
                  }
                >
                  <span
                    className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border ${
                      isChosen
                        ? "bg-white/25 border-white/50 text-white"
                        : "bg-white border-slate-300 text-transparent"
                    }`}
                  >
                    <Check className="w-2.5 h-2.5" />
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {viewerRole === "visitor" ? (
            isAnswered ? (
              <div className="pt-1 border-t border-slate-100 text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                <span>Sent: {effectiveSelected.join(", ")}</span>
              </div>
            ) : (
              <button
                type="button"
                disabled={selected.length === 0 || isSubmitting}
                onClick={handleSubmit}
                className="w-full py-2 px-3 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shadow-2xs"
                style={{ backgroundColor: brandColor }}
              >
                <Send className="w-3 h-3" />
                <span>
                  {isSubmitting
                    ? "Sending..."
                    : selected.length > 0
                    ? `Send Selection (${selected.length})`
                    : "Tap options above to select"}
                </span>
              </button>
            )
          ) : (
            <div className="pt-1 border-t border-slate-100 text-[10px] text-slate-500 flex items-center justify-between gap-2">
              {isAnswered ? (
                <span className="font-semibold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  Visitor selected: {effectiveSelected.join(", ")}
                </span>
              ) : (
                <span className="italic flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-500 shrink-0" />
                  Clickable options sent to visitor
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. Visitor Selection Response Card
  if (attachment.cardType === "selection_response" && attachment.selectionResponse) {
    const resp = attachment.selectionResponse;
    return (
      <div className="space-y-1.5 text-left">
        <div className="text-[10px] font-semibold opacity-80 flex items-center gap-1">
          <ListChecks className="w-3 h-3 shrink-0" />
          <span>{resp.question}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {resp.selectedOptions.map((opt) => (
            <span
              key={opt}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold border ${
                viewerRole === "visitor"
                  ? "bg-white/20 border-white/35 text-white"
                  : "bg-indigo-50 border-indigo-200 text-indigo-800"
              }`}
            >
              <Check className="w-3 h-3 shrink-0" />
              <span>{opt}</span>
            </span>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
