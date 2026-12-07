"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw, X } from "lucide-react";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[OmniErrorBoundary caught an error]:", error, errorInfo);
    this.setState({ error, errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-rose-200 text-slate-900 space-y-4 animate-in zoom-in-95">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-base text-rose-900">
                    {this.props.fallbackTitle || "An unexpected error occurred"}
                  </h4>
                  <button
                    type="button"
                    onClick={this.handleReset}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                    title="Close error modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  The application caught this exception to prevent crashing the page.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-200 text-rose-900 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block">
                Error Details:
              </span>
              <p className="font-mono text-xs font-semibold break-all bg-white p-2 rounded-xl border border-rose-200/80">
                {this.state.error?.message || "Unknown client error"}
              </p>
            </div>

            {this.state.error?.stack && (
              <details className="text-[11px] text-slate-600 font-mono">
                <summary className="cursor-pointer font-bold text-slate-700 hover:text-indigo-600">
                  Show Call Stack
                </summary>
                <pre className="mt-2 p-3 bg-slate-900 text-slate-100 rounded-xl overflow-x-auto max-h-40 text-[10px] whitespace-pre-wrap leading-relaxed">
                  {this.state.error.stack}
                </pre>
              </details>
            )}

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={this.handleReset}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
