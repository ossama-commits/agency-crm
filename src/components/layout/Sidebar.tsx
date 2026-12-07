"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTabNavigation } from "@/context/TabNavigationContext";
import { useRadarNotifications } from "@/context/RadarNotificationContext";
import { UserRole } from "@/types/auth";
import { SellerPersonaModal } from "@/components/employees/SellerPersonaModal";
import { isAudioReady, subscribeAudioReady, unlockAudioManually } from "@/utils/audioAlerts";
import {
  Users,
  MessageSquare,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  LogOut,
  UserCheck,
  Sparkles,
  Crown,
  Shield,
  Zap,
  Megaphone,
  Building2,
  Snowflake,
  Settings,
  Mail,
  BarChart3,
  ShieldCheck,
  Volume2,
  VolumeX,
  FileSignature,
  CreditCard,
  Bell,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  badgeColor?: string;
  activeMatch: (path: string) => boolean;
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { navigateToTab, isTabActive } = useTabNavigation();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isPersonaModalOpen, setIsPersonaModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [soundReady, setSoundReady] = useState(false);

  useEffect(() => {
    setMounted(true);
    setSoundReady(isAudioReady());
    const unsub = subscribeAudioReady(setSoundReady);
    return unsub;
  }, []);

  const {
    users,
    currentUser,
    canAccessTab,
    logout,
    agencyName,
    isMainSidebarCollapsed: collapsed,
    setIsMainSidebarCollapsed: setCollapsed,
  } = useAuth();
  const { totalNotificationCount, activeChatsCount, unreadAppNotificationsCount, todayFollowupsCount } = useRadarNotifications();
  const approvedCount = users.filter(u => u.approvalStatus === "approved").length;

  const navItems: NavItem[] = [
    {
      label: "Chats",
      href: "/dashboard/radar",
      icon: MessageSquare,
      badge: `${activeChatsCount} Active`,
      badgeColor: "bg-sky-100 text-sky-800 border border-sky-200",
      activeMatch: (path: string) => path.startsWith("/dashboard/radar"),
    },
    {
      label: "Notifications",
      href: "/dashboard/notifications",
      icon: Bell,
      badge: unreadAppNotificationsCount > 0 ? `${unreadAppNotificationsCount}` : undefined,
      badgeColor: "bg-rose-500 text-white",
      activeMatch: (path: string) => path.startsWith("/dashboard/notifications"),
    },
    {
      label: "Follow-ups",
      href: "/dashboard/followups",
      icon: CalendarClock,
      badge: `${todayFollowupsCount} Today`,
      badgeColor: "bg-amber-100 text-amber-800 border border-amber-200",
      activeMatch: (path: string) => path.startsWith("/dashboard/followups"),
    },
    {
      label: "Email",
      href: "/dashboard/emails",
      icon: Mail,
      activeMatch: (path: string) => path.startsWith("/dashboard/emails"),
    },
    {
      label: "Contracts",
      href: "/dashboard/contracts",
      icon: FileSignature,
      activeMatch: (path: string) => path.startsWith("/dashboard/contracts"),
    },
    {
      label: "Payments",
      href: "/dashboard/payments",
      icon: CreditCard,
      activeMatch: (path: string) => path.startsWith("/dashboard/payments"),
    },
    {
      label: "Lead Pool",
      href: "/dashboard/lead-pool",
      icon: Snowflake,
      activeMatch: (path: string) => path.startsWith("/dashboard/lead-pool"),
    },
    {
      label: "Campaigns",
      href: "/dashboard/campaigns",
      icon: Megaphone,
      activeMatch: (path: string) => path.startsWith("/dashboard/campaigns"),
    },
    {
      label: "Analytics",
      href: "/dashboard/analytics",
      icon: BarChart3,
      activeMatch: (path: string) => path.startsWith("/dashboard/analytics"),
    },
    {
      label: "Quality Assurance",
      href: "/dashboard/qa",
      icon: ShieldCheck,
      badge: "Coming Soon",
      badgeColor: "bg-slate-100 text-slate-600 border border-slate-200",
      activeMatch: (path: string) => path.startsWith("/dashboard/qa"),
    },
    {
      label: "Team",
      href: "/dashboard/employees",
      icon: Users,
      badge: `${approvedCount}`,
      badgeColor: "bg-indigo-100 text-indigo-800 border border-indigo-200",
      activeMatch: (path: string) => path.startsWith("/dashboard/employees"),
    },
    {
      label: "Settings",
      href: "/dashboard/settings",
      icon: Settings,
      activeMatch: (path: string) => path.startsWith("/dashboard/settings"),
    },
  ];

  const getRoleBadge = (role: UserRole | "unassigned") => {
    switch (role) {
      case "owner":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <Crown className="w-2.5 h-2.5 text-amber-600" />
            Owner
          </span>
        );
      case "sales_lead":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[9px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
            <Shield className="w-2.5 h-2.5 text-sky-600" />
            Lead
          </span>
        );
      case "sales_rep":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[9px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
            <Zap className="w-2.5 h-2.5 text-indigo-600" />
            Rep
          </span>
        );
      case "marketer":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[9px] font-bold bg-purple-50 text-purple-800 border border-purple-200">
            <Megaphone className="w-2.5 h-2.5 text-purple-600" />
            Marketer
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <aside
      className={`h-dvh overflow-hidden border-r border-slate-200 bg-white flex flex-col justify-between transition-all duration-300 select-none z-30 shrink-0 shadow-xs relative ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      {/* 1. Top Section: Logo & Brand + Collapse Button */}
      <div className="px-3 py-[clamp(6px,1.1vh,12px)] border-b border-slate-100 flex items-center justify-between shrink-0">
        {!collapsed ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-[clamp(26px,3.8vh,32px)] h-[clamp(26px,3.8vh,32px)] rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center shadow-md shadow-indigo-500/20 text-white font-black text-xs shrink-0">
              OP
            </div>
            <div className="min-w-0 truncate">
              <span className="font-extrabold text-sm tracking-tight text-slate-900 block leading-none truncate">
                OmniPublish
              </span>
              <span className="text-[10px] text-slate-400 font-medium truncate block mt-0.5">
                {agencyName}
              </span>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="w-[clamp(26px,3.8vh,32px)] h-[clamp(26px,3.8vh,32px)] rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center shadow-md shadow-indigo-500/20 text-white font-black text-xs mx-auto cursor-pointer hover:ring-2 hover:ring-indigo-400/40 transition"
            title="Expand sidebar"
          >
            OP
          </button>
        )}

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className={`p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer ${
            collapsed ? "hidden" : "block"
          }`}
          title="Collapse sidebar"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Middle Navigation Items - Responsive flex distribution without scrollbars */}
      <nav className="py-[clamp(4px,0.9vh,10px)] px-2 flex-1 flex flex-col justify-between gap-[clamp(1px,0.35vh,4px)] min-h-0 overflow-hidden">
        {navItems
          .filter(item => (!mounted ? item.href !== "/dashboard/employees" : canAccessTab(item.href)))
          .map(item => {
          const isActive = isTabActive(item.href);

          return (
            <a
              key={item.href}
              href={item.href}
              onClick={e => {
                if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                navigateToTab(item.href);
              }}
              title={collapsed ? `${item.label}${item.href === "/dashboard/radar" && totalNotificationCount > 0 ? ` (${totalNotificationCount} new)` : ""}` : undefined}
              className={`flex-1 min-h-0 max-h-[46px] flex items-center rounded-xl text-[clamp(11px,1.5vh,12px)] font-semibold transition-all group cursor-pointer ${
                collapsed ? "justify-center px-1" : "px-3 gap-2.5"
              } ${
                isActive
                  ? "bg-indigo-50/90 text-indigo-700 shadow-2xs border border-indigo-200/80 font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
              }`}
            >
              <div className="relative flex items-center justify-center shrink-0">
                <item.icon
                  className={`w-[clamp(14px,2.1vh,18px)] h-[clamp(14px,2.1vh,18px)] shrink-0 transition-colors ${
                    collapsed ? "mx-auto" : ""
                  } ${
                    isActive ? "text-indigo-600" : "text-slate-500 group-hover:text-slate-800"
                  }`}
                />
                {item.href === "/dashboard/radar" && totalNotificationCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[15px] h-3.5 px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center shadow-xs ring-1 ring-white animate-pulse">
                    {totalNotificationCount > 9 ? "9+" : totalNotificationCount}
                  </span>
                )}
                {item.href === "/dashboard/notifications" && unreadAppNotificationsCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[15px] h-3.5 px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center shadow-xs ring-1 ring-white animate-pulse">
                    {unreadAppNotificationsCount > 9 ? "9+" : unreadAppNotificationsCount}
                  </span>
                )}
              </div>
              {!collapsed && (
                <div className="flex-1 flex items-center justify-between min-w-0 gap-1">
                  <span className="truncate">{item.label}</span>
                  {item.href === "/dashboard/radar" && totalNotificationCount > 0 ? (
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-rose-500 text-white shadow-2xs animate-pulse shrink-0">
                      {totalNotificationCount} new
                    </span>
                  ) : item.badge && (
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${item.badgeColor}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </a>
          );
        })}
      </nav>

      {/* Audio Alert Status / Unlock Bar */}
      {mounted && (
        <div className="px-2 pb-[clamp(3px,0.6vh,6px)] shrink-0">
          <button
            type="button"
            onClick={() => unlockAudioManually()}
            title={soundReady ? "Notification sound active (click to test chime)" : "Browser blocked autoplay sound — click once to enable ring alerts"}
            className={`w-full flex items-center rounded-xl text-[11px] font-semibold transition cursor-pointer ${
              collapsed ? "justify-center p-[clamp(5px,0.9vh,8px)]" : "px-3 py-[clamp(4px,0.8vh,6px)] gap-2"
            } ${
              soundReady
                ? "text-emerald-700 bg-emerald-50/70 hover:bg-emerald-100/80 border border-emerald-200/70"
                : "text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 animate-pulse"
            }`}
          >
            {soundReady ? (
              <Volume2 className="w-[clamp(13px,1.9vh,15px)] h-[clamp(13px,1.9vh,15px)] text-emerald-600 shrink-0" />
            ) : (
              <VolumeX className="w-[clamp(13px,1.9vh,15px)] h-[clamp(13px,1.9vh,15px)] text-amber-600 shrink-0" />
            )}
            {!collapsed && (
              <span className="truncate">
                {soundReady ? "Sound Alerts On" : "Enable Sound Alerts"}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Collapse button when collapsed */}
      {collapsed && (
        <div className="px-2 py-[clamp(3px,0.7vh,8px)] border-t border-slate-100 text-center shrink-0">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition mx-auto cursor-pointer"
            title="Expand sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3. Bottom Section: Logged-in User Account Card & Profile Menu */}
      {mounted && currentUser ? (
        <div className="px-2 py-[clamp(4px,0.9vh,10px)] border-t border-slate-100 relative shrink-0">
          <button
            type="button"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className={`w-full flex items-center gap-2.5 p-1 rounded-2xl hover:bg-slate-100 transition cursor-pointer text-left ${
              collapsed ? "justify-center" : ""
            } ${
              userMenuOpen ? "bg-slate-100" : ""
            }`}
          >
            <div className="w-[clamp(26px,3.8vh,32px)] h-[clamp(26px,3.8vh,32px)] rounded-full bg-gradient-to-tr from-indigo-600 to-sky-500 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-2xs">
              {currentUser.realFullName
                .split(" ")
                .map(n => n[0])
                .join("")
                .slice(0, 2)}
            </div>

            {!collapsed && (
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-xs truncate">
                    {currentUser.realFullName}
                  </span>
                  <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {getRoleBadge(currentUser.role)}
                  <span className="text-[10px] text-slate-400 font-mono truncate">
                    {currentUser.westernPersonaName || "No alias"}
                  </span>
                </div>
              </div>
            )}
          </button>

          {/* User Popover Menu (Opens Above the user card) */}
          {userMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
              <div
                className={`absolute bottom-full mb-2 bg-white border border-slate-200 shadow-2xl rounded-2xl p-2 z-50 text-xs animate-in fade-in slide-in-from-bottom-2 ${
                  collapsed ? "left-14 w-64" : "left-2 right-2 w-64"
                }`}
              >
                {/* User Info Header */}
                <div className="p-2 border-b border-slate-100">
                  <p className="font-bold text-slate-900">{currentUser.realFullName}</p>
                  <p className="text-[11px] text-slate-500 font-mono truncate">
                    {currentUser.loginEmail}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    {getRoleBadge(currentUser.role)}
                    <span className="text-[10px] text-indigo-600 font-medium truncate">
                      Persona: {currentUser.westernPersonaName || "Not configured"}
                    </span>
                  </div>
                </div>

                {/* Self-service Persona Setup Button */}
                {currentUser.role !== "marketer" && (
                  <div className="pt-1.5 px-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsPersonaModalOpen(true);
                        setUserMenuOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold transition flex items-center gap-2 cursor-pointer border border-indigo-100 text-xs"
                    >
                      <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                      <div className="truncate">
                        <span>My Sales Persona & DID</span>
                        <span className="block text-[10px] text-indigo-500 font-normal truncate">
                          {currentUser.westernPersonaName
                            ? `${currentUser.westernPersonaName} (${currentUser.virtualPhoneDid || "No DID"})`
                            : "Click to set up alias & phone"}
                        </span>
                      </div>
                    </button>
                  </div>
                )}


                {/* Sign Out */}
                <div className="pt-2 mt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setUserMenuOpen(false);
                      router.push("/login");
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 font-bold transition flex items-center gap-2 cursor-pointer text-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="p-2.5 border-t border-slate-100">
          <div className="flex items-center gap-2.5 p-1.5 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-slate-200 shrink-0" />
            {!collapsed && (
              <div className="flex-1 space-y-1.5">
                <div className="h-2.5 bg-slate-200 rounded w-20" />
                <div className="h-2 bg-slate-100 rounded w-14" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Western Persona Modal */}
      {currentUser && (
        <SellerPersonaModal
          user={currentUser}
          isOpen={isPersonaModalOpen}
          onClose={() => setIsPersonaModalOpen(false)}
        />
      )}
    </aside>
  );
}
