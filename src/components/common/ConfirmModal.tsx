"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Trash2,
  RotateCcw,
  Info,
  X,
  Check,
  AlertCircle,
  Loader2,
} from "lucide-react";

export type ConfirmVariant = "danger" | "warning" | "info";

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void | Promise<unknown>;
  title: string;
  message: string;
  confirmText?: string;
  loadingText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
  icon?: "trash" | "warning" | "reset" | "info";
  details?: React.ReactNode;
  isAlertOnly?: boolean;
  isLoading?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  loadingText,
  cancelText = "Cancel",
  variant = "danger",
  icon = "trash",
  details,
  isAlertOnly = false,
  isLoading = false,
}: ConfirmModalProps) {
  const [internalPending, setInternalPending] = useState(false);
  const busy = Boolean(isLoading || internalPending);

  useEffect(() => {
    if (!isOpen) setInternalPending(false);
  }, [isOpen]);

  // Close on Esc key (unless confirmation action is currently in flight)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, busy]);

  if (!isOpen) return null;

  const getHeaderStyles = () => {
    switch (variant) {
      case "danger":
        return {
          headerBg: "bg-rose-950 text-white",
          iconBg: "bg-rose-500/20 text-rose-300 border border-rose-500/30",
          confirmBtn:
            "bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/30",
        };
      case "warning":
        return {
          headerBg: "bg-slate-900 text-white",
          iconBg: "bg-amber-500/20 text-amber-300 border border-amber-500/30",
          confirmBtn:
            "bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-600/30",
        };
      case "info":
      default:
        return {
          headerBg: "bg-slate-900 text-white",
          iconBg: "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30",
          confirmBtn:
            "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/30",
        };
    }
  };

  const styles = getHeaderStyles();

  const renderIcon = () => {
    switch (icon) {
      case "trash":
        return <Trash2 className="w-5 h-5" />;
      case "reset":
        return <RotateCcw className="w-5 h-5" />;
      case "info":
        return <Info className="w-5 h-5" />;
      case "warning":
      default:
        return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const handleConfirmClick = async () => {
    if (busy) return;
    if (!onConfirm) {
      onClose();
      return;
    }
    const result = onConfirm();
    if (result && typeof (result as Promise<unknown>).then === "function") {
      setInternalPending(true);
      try {
        await result;
        onClose();
      } finally {
        setInternalPending(false);
      }
    } else {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={e => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8 text-left">
        {/* Header */}
        <div className={`p-4 ${styles.headerBg} flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-2xl ${styles.iconBg} flex items-center justify-center font-bold shrink-0`}>
              {renderIcon()}
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white tracking-tight">
                {title}
              </h3>
              <p className="text-[11px] text-slate-300">
                Action confirmation required
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 text-xs">
          <p className="text-slate-600 leading-relaxed font-medium">
            {message}
          </p>

          {/* Optional Details Box (e.g. brand details preview) */}
          {details && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-slate-800">
              {details}
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2">
            {!isAlertOnly && (
              <button
                type="button"
                disabled={busy}
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cancelText}
              </button>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handleConfirmClick}
              className={`px-4 py-2 rounded-xl ${styles.confirmBtn} font-extrabold text-xs transition cursor-pointer flex items-center gap-1.5 disabled:opacity-75 disabled:cursor-wait`}
            >
              {busy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isAlertOnly ? (
                <Check className="w-3.5 h-3.5" />
              ) : null}
              <span>{busy ? loadingText || "Processing..." : confirmText}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
