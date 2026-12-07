import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/context/ToastContext";
import { AuthProvider } from "@/context/AuthContext";
import { TabNavigationProvider } from "@/context/TabNavigationContext";
import { RealtimeProvider } from "@/context/RealtimeContext";
import { RadarNotificationProvider } from "@/context/RadarNotificationContext";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "OmniPublish BPO Cockpit | Multi-Brand Sales Floor",
  description: "Sales cockpit and employee management for multi-brand eBook & ghostwriting agencies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="bg-slate-50 text-slate-900 h-screen overflow-hidden flex flex-col antialiased">
        <ToastProvider>
          <AuthProvider>
            <RealtimeProvider>
              <TabNavigationProvider>
                <RadarNotificationProvider>
                  <AppShell>{children}</AppShell>
                </RadarNotificationProvider>
              </TabNavigationProvider>
            </RealtimeProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
