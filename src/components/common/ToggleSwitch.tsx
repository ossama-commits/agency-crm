"use client";

import React from "react";

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: "sm" | "md";
  ariaLabel?: string;
  className?: string;
}

export function ToggleSwitch({
  checked,
  onChange,
  disabled = false,
  size = "md",
  ariaLabel,
  className = "",
}: ToggleSwitchProps) {
  const isSm = size === "sm";

  // Mathematically balanced track and thumb dimensions with p-0.5 (2px) padding
  const trackClass = isSm ? "h-4 w-7" : "h-6 w-11";
  const thumbClass = isSm ? "h-3 w-3" : "h-5 w-5";
  const translateChecked = isSm ? "translate-x-3" : "translate-x-5";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={e => {
        e.stopPropagation();
        if (!disabled) onChange(!checked);
      }}
      className={`group relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${trackClass} ${
        checked
          ? "bg-indigo-600 hover:bg-indigo-700"
          : "bg-slate-300 hover:bg-slate-400 border border-slate-300"
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block rounded-full bg-white shadow-xs transform ring-0 transition-transform duration-200 ease-in-out ${thumbClass} ${
          checked ? translateChecked : "translate-x-0"
        }`}
      />
    </button>
  );
}
