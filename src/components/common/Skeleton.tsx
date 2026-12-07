"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

/**
 * Base shimmering pulse block
 */
export function Skeleton({ className = "", ...props }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-slate-200/80 rounded ${className}`}
      {...props}
    />
  );
}

/**
 * Skeleton card matching the exact dimensions of items in VisitorRadarList
 */
export function VisitorCardSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div
      className="px-3 py-2.5 rounded-lg border border-slate-200/80 bg-white shadow-2xs space-y-2 animate-pulse"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Line 1: Avatar initials / Name + Status dot */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Skeleton className="w-5 h-5 rounded-full bg-slate-200" />
          <Skeleton className="h-3.5 w-24 bg-slate-200 rounded" />
          <Skeleton className="h-3 w-10 bg-slate-100 rounded-full" />
        </div>
        <div className="flex items-center gap-1">
          <Skeleton className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          <Skeleton className="h-3 w-10 bg-slate-100 rounded" />
        </div>
      </div>

      {/* Line 2: Brand pill + search term + claim button */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <Skeleton className="h-4 w-16 rounded bg-slate-200" />
          <Skeleton className="h-3 w-28 rounded bg-slate-100" />
        </div>
        <Skeleton className="h-5 w-14 rounded-md bg-slate-200" />
      </div>
    </div>
  );
}

/**
 * Skeleton avatar circle for collapsed sidebar view
 */
export function CollapsedAvatarSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div
      className="w-8.5 h-8.5 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center animate-pulse"
      style={{ animationDelay: `${index * 120}ms` }}
    >
      <Skeleton className="w-4 h-4 rounded bg-slate-200" />
    </div>
  );
}

/**
 * Shimmering chat message bubble skeleton (alternating author and rep bubbles)
 */
export function ChatMessageSkeleton() {
  return (
    <div className="space-y-4 py-4 px-2">
      {/* Center status pill */}
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-indigo-100 text-[10px] font-semibold text-slate-600 shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
          <span>Syncing conversation messages...</span>
        </div>
      </div>

      {/* Author Message (Left) */}
      <div className="flex items-start gap-2 max-w-sm animate-pulse">
        <Skeleton className="w-6 h-6 rounded-full bg-slate-300 shrink-0" />
        <div className="space-y-1.5 flex-1">
          <Skeleton className="h-12 w-48 rounded-2xl rounded-tl-xs bg-slate-200" />
          <Skeleton className="h-2.5 w-20 rounded bg-slate-100" />
        </div>
      </div>

      {/* Rep Message (Right) */}
      <div className="flex items-start justify-end gap-2 max-w-sm ml-auto animate-pulse">
        <div className="space-y-1.5 flex flex-col items-end flex-1">
          <Skeleton className="h-10 w-56 rounded-2xl rounded-tr-xs bg-indigo-100" />
          <Skeleton className="h-2.5 w-24 rounded bg-slate-100" />
        </div>
      </div>

      {/* Author Message 2 (Left) */}
      <div className="flex items-start gap-2 max-w-md animate-pulse">
        <Skeleton className="w-6 h-6 rounded-full bg-slate-300 shrink-0" />
        <div className="space-y-1.5 flex-1">
          <Skeleton className="h-14 w-64 rounded-2xl rounded-tl-xs bg-slate-200" />
          <Skeleton className="h-2.5 w-24 rounded bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

/**
 * Complete Chat Arena Skeleton for smooth seamless transitions
 */
export function ArenaSkeleton() {
  return (
    <div className="w-full max-w-xl h-full flex flex-col min-w-0 bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs animate-in fade-in duration-150">
      {/* Header Skeleton */}
      <div className="h-12 border-b border-slate-200 px-3 flex items-center justify-between shrink-0 bg-white">
        <div className="flex items-center gap-2">
          <Skeleton className="w-7.5 h-7.5 rounded-full bg-slate-200" />
          <div className="space-y-1">
            <Skeleton className="h-3.5 w-28 bg-slate-200 rounded" />
            <Skeleton className="h-2.5 w-20 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-6 w-16 bg-slate-100 rounded-lg" />
          <Skeleton className="h-6 w-6 bg-slate-100 rounded-lg" />
        </div>
      </div>

      {/* Message Area Skeleton */}
      <div className="flex-1 p-4 bg-slate-50/50 overflow-hidden flex flex-col justify-end">
        <ChatMessageSkeleton />
      </div>

      {/* Composer Skeleton */}
      <div className="p-2 border-t border-slate-200 bg-white shrink-0">
        <div className="h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center px-3 justify-between">
          <Skeleton className="h-3.5 w-48 bg-slate-200 rounded" />
          <Skeleton className="w-6 h-6 rounded-lg bg-slate-300" />
        </div>
      </div>
    </div>
  );
}

/**
 * Reusable Error State with Retry Button
 */
export function ErrorStateCard({
  title = "Connection Error",
  message = "Unable to sync data with the server.",
  onRetry,
  className = "",
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      className={`p-6 text-center bg-white rounded-2xl border border-rose-200 shadow-2xs space-y-3 animate-in fade-in ${className}`}
    >
      <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 mx-auto flex items-center justify-center">
        <AlertCircle className="w-5 h-5" />
      </div>
      <div className="space-y-1">
        <h4 className="text-xs font-black text-rose-950 uppercase tracking-wide">
          {title}
        </h4>
        <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
          {message}
        </p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition shadow-xs cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Connection</span>
        </button>
      )}
    </div>
  );
}
