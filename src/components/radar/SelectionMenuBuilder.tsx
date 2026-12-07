"use client";

import React, { useState } from "react";
import { Plus, X, ListChecks } from "lucide-react";

const QUICK_PUBLISHING_OPTIONS = [
  "Ghostwriting",
  "Publishing",
  "Marketing",
  "Illustration",
  "Editing",
  "Cover Design",
];

interface SelectionMenuBuilderProps {
  question: string;
  onQuestionChange: (q: string) => void;
  options: string[];
  onOptionsChange: (opts: string[]) => void;
  allowMultiple: boolean;
  onAllowMultipleChange: (val: boolean) => void;
  compact?: boolean;
}

export function SelectionMenuBuilder({
  question,
  onQuestionChange,
  options,
  onOptionsChange,
  allowMultiple,
  onAllowMultipleChange,
  compact = false,
}: SelectionMenuBuilderProps) {
  const [optionInput, setOptionInput] = useState("");

  const addOption = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (options.some((o) => o.toLowerCase() === trimmed.toLowerCase())) {
      setOptionInput("");
      return;
    }
    onOptionsChange([...options, trimmed]);
    setOptionInput("");
  };

  const removeOption = (opt: string) => {
    onOptionsChange(options.filter((o) => o !== opt));
  };

  const unusedPresets = QUICK_PUBLISHING_OPTIONS.filter(
    (p) => !options.some((o) => o.toLowerCase() === p.toLowerCase())
  );

  return (
    <div className={compact ? "space-y-2.5" : "space-y-3"}>
      <div>
        <label className="block text-[11px] font-bold text-slate-700 mb-1">
          Menu Question / Prompt *
        </label>
        <input
          type="text"
          value={question}
          onChange={(e) => onQuestionChange(e.target.value)}
          placeholder="e.g. What services are you looking for?"
          className="w-full py-1.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
        />
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-700 mb-1">
          Clickable Options ({options.length}) *
        </label>

        {options.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {options.map((opt) => (
              <span
                key={opt}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-[11px] font-bold"
              >
                <span>{opt}</span>
                <button
                  type="button"
                  onClick={() => removeOption(opt)}
                  className="p-0.5 rounded hover:bg-indigo-200/70 text-indigo-600 cursor-pointer"
                  title={`Remove ${opt}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={optionInput}
            onChange={(e) => setOptionInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addOption(optionInput);
              }
            }}
            placeholder="Type an option and press Enter (e.g. Ghostwriting)"
            className="flex-1 py-1.5 px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
          />
          <button
            type="button"
            onClick={() => addOption(optionInput)}
            disabled={!optionInput.trim()}
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        {unusedPresets.length > 0 && (
          <div className="flex items-center flex-wrap gap-1 mt-2">
            <span className="text-[10px] font-semibold text-slate-400 mr-0.5">Quick add:</span>
            {unusedPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => addOption(preset)}
                className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 text-[10px] font-semibold text-slate-600 transition cursor-pointer"
              >
                + {preset}
              </button>
            ))}
          </div>
        )}
      </div>

      <label className="inline-flex items-center gap-2 cursor-pointer select-none pt-0.5">
        <input
          type="checkbox"
          checked={allowMultiple}
          onChange={(e) => onAllowMultipleChange(e.target.checked)}
          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
        />
        <span className="text-[11px] font-semibold text-slate-700 flex items-center gap-1">
          <ListChecks className="w-3.5 h-3.5 text-indigo-600" />
          <span>Allow customer to select multiple options</span>
        </span>
      </label>
    </div>
  );
}
