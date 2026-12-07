"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";

interface TabNavigationContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  navigateToTab: (href: string) => void;
  isTabActive: (href: string) => boolean;
}

const TabNavigationContext = createContext<TabNavigationContextType | undefined>(undefined);

// Normalize path to base tab key, e.g. "/dashboard/radar?visitorId=123" -> "/dashboard/radar"
export function normalizeTabKey(path: string | null | undefined): string {
  if (!path) return "/dashboard/radar";
  const base = path.split("?")[0].split("#")[0];
  if (!base.startsWith("/dashboard")) return base;
  const parts = base.split("/");
  return "/" + parts.slice(1, 3).join("/");
}

export function TabNavigationProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const [activeTab, setActiveTabState] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return normalizeTabKey(window.location.pathname);
    }
    return normalizeTabKey(pathname);
  });

  // Keep activeTab in sync with pathname when browser navigates externally or on initial mount
  useEffect(() => {
    const currentBase = normalizeTabKey(pathname);
    setActiveTabState(prev => (prev !== currentBase ? currentBase : prev));
  }, [pathname]);

  // Handle browser Back / Forward buttons (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const current = normalizeTabKey(window.location.pathname);
      setActiveTabState(current);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigateToTab = useCallback((href: string) => {
    const targetBase = normalizeTabKey(href);

    // 1. Immediately update React state (0ms) - causes instant sidebar highlight and tab switch
    setActiveTabState(targetBase);

    // 2. Immediately update browser URL without triggering slow Next.js server compilation
    if (typeof window !== "undefined") {
      if (window.location.pathname + window.location.search !== href) {
        window.history.pushState(null, "", href);
        // Dispatch popstate so components listening to query params (e.g. radar's ?visitorId=) react immediately
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
    }
  }, []);

  const isTabActive = useCallback(
    (href: string) => {
      const targetBase = normalizeTabKey(href);
      return activeTab === targetBase;
    },
    [activeTab]
  );

  return (
    <TabNavigationContext.Provider
      value={{
        activeTab,
        setActiveTab: setActiveTabState,
        navigateToTab,
        isTabActive,
      }}
    >
      {children}
    </TabNavigationContext.Provider>
  );
}

export function useTabNavigation() {
  const context = useContext(TabNavigationContext);
  if (!context) {
    throw new Error("useTabNavigation must be used within a TabNavigationProvider");
  }
  return context;
}
